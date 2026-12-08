package handler

import (
	"errors"
	"net/http"
	"strconv"
	"strings"

	"github.com/gin-gonic/gin"
	"github.com/lysonmnk/securesign/backend/internal/middleware"
	"github.com/lysonmnk/securesign/backend/internal/response"
	"github.com/lysonmnk/securesign/backend/internal/service"
)

type CryptoHandler struct {
	svc     *service.CryptoMetadataService
	authSvc *service.AuthService
}

func NewCryptoHandler(svc *service.CryptoMetadataService, authSvc *service.AuthService) *CryptoHandler {
	return &CryptoHandler{svc: svc, authSvc: authSvc}
}

// Public Keys
func (h *CryptoHandler) ListPublicKeys(c *gin.Context) {
	var ownerID *int64
	if strings.EqualFold(c.Query("mine"), "true") {
		token := middleware.ExtractToken(c)
		user, _, err := h.authSvc.AuthenticateToken(token)
		if err != nil {
			response.Err(c, http.StatusUnauthorized, "UNAUTHORIZED", "Authentication required to filter your own keys.")
			return
		}
		ownerID = &user.ID
	}

	keys, err := h.svc.ListPublicKeys(ownerID, c.Query("status"), c.Query("q"))
	if err != nil {
		response.Err(c, http.StatusInternalServerError, "INTERNAL_ERROR", "Failed to list public keys.")
		return
	}
	response.OK(c, http.StatusOK, keys)
}

func (h *CryptoHandler) RegisterPublicKey(c *gin.Context) {
	user := middleware.CurrentUser(c)
	var req service.RegisterPublicKeyInput
	if err := c.ShouldBindJSON(&req); err != nil {
		response.Err(c, http.StatusBadRequest, "INVALID_JSON", "Invalid JSON payload.")
		return
	}

	pk, err := h.svc.RegisterPublicKey(user.ID, req)
	if err != nil {
		switch {
		case errors.Is(err, service.ErrPrivateKeyRejected):
			response.Err(c, http.StatusBadRequest, "PRIVATE_KEY_REJECTED", "Private key material ('d') must never be sent to the backend.")
		case errors.Is(err, service.ErrInvalidInput):
			response.Err(c, http.StatusBadRequest, "VALIDATION_ERROR", "Valid key name (2-100 chars) and EC P-256 public JWK (kty, crv, x, y) are required.")
		case errors.Is(err, service.ErrDuplicateResource):
			response.Err(c, http.StatusConflict, "DUPLICATE_PUBLIC_KEY", "A public key with this RFC 7638 fingerprint is already registered.")
		default:
			response.Err(c, http.StatusInternalServerError, "INTERNAL_ERROR", "Failed to register public key.")
		}
		return
	}
	response.OK(c, http.StatusCreated, pk)
}

func (h *CryptoHandler) GetPublicKey(c *gin.Context) {
	id, err := strconv.ParseInt(c.Param("id"), 10, 64)
	if err != nil || id <= 0 {
		response.Err(c, http.StatusBadRequest, "INVALID_ID", "Invalid public key ID.")
		return
	}
	pk, err := h.svc.GetPublicKey(id)
	if err != nil {
		if errors.Is(err, service.ErrNotFound) {
			response.Err(c, http.StatusNotFound, "NOT_FOUND", "Public key not found.")
			return
		}
		response.Err(c, http.StatusInternalServerError, "INTERNAL_ERROR", "Failed to fetch public key.")
		return
	}
	response.OK(c, http.StatusOK, pk)
}

func (h *CryptoHandler) GetPublicKeyByFingerprint(c *gin.Context) {
	fp := c.Param("fingerprint")
	pk, err := h.svc.GetPublicKeyByFingerprint(fp)
	if err != nil {
		switch {
		case errors.Is(err, service.ErrInvalidInput):
			response.Err(c, http.StatusBadRequest, "INVALID_FINGERPRINT", "Fingerprint must be a 64-character SHA-256 hex string.")
		case errors.Is(err, service.ErrNotFound):
			response.Err(c, http.StatusNotFound, "NOT_FOUND", "No registered public key matched this fingerprint.")
		default:
			response.Err(c, http.StatusInternalServerError, "INTERNAL_ERROR", "Failed to look up fingerprint.")
		}
		return
	}
	response.OK(c, http.StatusOK, pk)
}

func (h *CryptoHandler) RevokePublicKey(c *gin.Context) {
	user := middleware.CurrentUser(c)
	id, err := strconv.ParseInt(c.Param("id"), 10, 64)
	if err != nil || id <= 0 {
		response.Err(c, http.StatusBadRequest, "INVALID_ID", "Invalid public key ID.")
		return
	}
	pk, err := h.svc.RevokePublicKey(id, user.ID)
	if err != nil {
		switch {
		case errors.Is(err, service.ErrNotFound):
			response.Err(c, http.StatusNotFound, "NOT_FOUND", "Public key not found.")
		case errors.Is(err, service.ErrForbidden):
			response.Err(c, http.StatusForbidden, "FORBIDDEN", "You can only revoke your own public keys.")
		default:
			response.Err(c, http.StatusInternalServerError, "INTERNAL_ERROR", "Failed to revoke public key.")
		}
		return
	}
	response.OK(c, http.StatusOK, pk)
}

// Signatures
func (h *CryptoHandler) CreateSignature(c *gin.Context) {
	user := middleware.CurrentUser(c)
	var req service.CreateSignatureInput
	if err := c.ShouldBindJSON(&req); err != nil {
		response.Err(c, http.StatusBadRequest, "INVALID_JSON", "Invalid JSON payload.")
		return
	}
	rec, err := h.svc.CreateSignatureRecord(user.ID, req)
	if err != nil {
		switch {
		case errors.Is(err, service.ErrInvalidInput):
			response.Err(c, http.StatusBadRequest, "VALIDATION_ERROR", "Valid public_key_id, document metadata, 64-char SHA-256 hex, and signature r/s are required.")
		case errors.Is(err, service.ErrNotFound):
			response.Err(c, http.StatusNotFound, "PUBLIC_KEY_NOT_FOUND", "Referenced public key was not found.")
		case errors.Is(err, service.ErrForbidden):
			response.Err(c, http.StatusForbidden, "FORBIDDEN", "You can only record signatures using your own registered public keys.")
		default:
			response.Err(c, http.StatusInternalServerError, "INTERNAL_ERROR", "Failed to save signature metadata.")
		}
		return
	}
	response.OK(c, http.StatusCreated, rec)
}

func (h *CryptoHandler) ListSignatures(c *gin.Context) {
	user := middleware.CurrentUser(c)
	limit, offset := service.ParsePagination(c.Query("limit"), c.Query("offset"))
	items, total, err := h.svc.ListSignatures(user.ID, limit, offset)
	if err != nil {
		response.Err(c, http.StatusInternalServerError, "INTERNAL_ERROR", "Failed to list signature records.")
		return
	}
	response.OKWithMeta(c, http.StatusOK, items, gin.H{"total": total, "limit": limit, "offset": offset})
}

func (h *CryptoHandler) GetSignature(c *gin.Context) {
	user := middleware.CurrentUser(c)
	id, err := strconv.ParseInt(c.Param("id"), 10, 64)
	if err != nil || id <= 0 {
		response.Err(c, http.StatusBadRequest, "INVALID_ID", "Invalid signature record ID.")
		return
	}
	rec, err := h.svc.GetSignature(id, user.ID)
	if err != nil {
		if errors.Is(err, service.ErrNotFound) {
			response.Err(c, http.StatusNotFound, "NOT_FOUND", "Signature record not found.")
			return
		}
		response.Err(c, http.StatusInternalServerError, "INTERNAL_ERROR", "Failed to fetch signature record.")
		return
	}
	response.OK(c, http.StatusOK, rec)
}

// Verifications
func (h *CryptoHandler) CreateVerification(c *gin.Context) {
	user := middleware.CurrentUser(c)
	var req service.CreateVerificationInput
	if err := c.ShouldBindJSON(&req); err != nil {
		response.Err(c, http.StatusBadRequest, "INVALID_JSON", "Invalid JSON payload.")
		return
	}
	rec, err := h.svc.CreateVerificationRecord(user.ID, req)
	if err != nil {
		switch {
		case errors.Is(err, service.ErrInvalidInput):
			response.Err(c, http.StatusBadRequest, "VALIDATION_ERROR", "Document name and valid verification result (VALID, INVALID, INDETERMINATE) are required.")
		case errors.Is(err, service.ErrNotFound):
			response.Err(c, http.StatusNotFound, "PUBLIC_KEY_NOT_FOUND", "Referenced public key was not found.")
		default:
			response.Err(c, http.StatusInternalServerError, "INTERNAL_ERROR", "Failed to save verification report.")
		}
		return
	}
	response.OK(c, http.StatusCreated, rec)
}

func (h *CryptoHandler) ListVerifications(c *gin.Context) {
	user := middleware.CurrentUser(c)
	limit, offset := service.ParsePagination(c.Query("limit"), c.Query("offset"))
	items, total, err := h.svc.ListVerifications(user.ID, limit, offset)
	if err != nil {
		response.Err(c, http.StatusInternalServerError, "INTERNAL_ERROR", "Failed to list verification records.")
		return
	}
	response.OKWithMeta(c, http.StatusOK, items, gin.H{"total": total, "limit": limit, "offset": offset})
}

func (h *CryptoHandler) GetVerification(c *gin.Context) {
	user := middleware.CurrentUser(c)
	id, err := strconv.ParseInt(c.Param("id"), 10, 64)
	if err != nil || id <= 0 {
		response.Err(c, http.StatusBadRequest, "INVALID_ID", "Invalid verification record ID.")
		return
	}
	rec, err := h.svc.GetVerification(id, user.ID)
	if err != nil {
		if errors.Is(err, service.ErrNotFound) {
			response.Err(c, http.StatusNotFound, "NOT_FOUND", "Verification record not found.")
			return
		}
		response.Err(c, http.StatusInternalServerError, "INTERNAL_ERROR", "Failed to fetch verification record.")
		return
	}
	response.OK(c, http.StatusOK, rec)
}

// Dashboard & Audit Logs
func (h *CryptoHandler) DashboardSummary(c *gin.Context) {
	user := middleware.CurrentUser(c)
	summary, err := h.svc.GetDashboardSummary(user.ID)
	if err != nil {
		response.Err(c, http.StatusInternalServerError, "INTERNAL_ERROR", "Failed to build dashboard summary.")
		return
	}
	response.OK(c, http.StatusOK, summary)
}

func (h *CryptoHandler) ListAuditLogs(c *gin.Context) {
	user := middleware.CurrentUser(c)
	limit, offset := service.ParsePagination(c.Query("limit"), c.Query("offset"))
	logs, total, err := h.svc.ListAuditLogs(user.ID, c.Query("action"), c.Query("q"), limit, offset)
	if err != nil {
		response.Err(c, http.StatusInternalServerError, "INTERNAL_ERROR", "Failed to list audit logs.")
		return
	}
	response.OKWithMeta(c, http.StatusOK, logs, gin.H{"total": total, "limit": limit, "offset": offset})
}

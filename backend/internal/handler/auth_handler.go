package handler

import (
	"errors"
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
	"github.com/lysonmnk/securesign/backend/internal/config"
	"github.com/lysonmnk/securesign/backend/internal/middleware"
	"github.com/lysonmnk/securesign/backend/internal/response"
	"github.com/lysonmnk/securesign/backend/internal/service"
)

type AuthHandler struct {
	authSvc *service.AuthService
	cfg     config.Config
}

func NewAuthHandler(authSvc *service.AuthService, cfg config.Config) *AuthHandler {
	return &AuthHandler{authSvc: authSvc, cfg: cfg}
}

type registerRequest struct {
	FullName string `json:"full_name"`
	Email    string `json:"email"`
	Password string `json:"password"`
}

type loginRequest struct {
	Email    string `json:"email"`
	Password string `json:"password"`
}

type updateProfileRequest struct {
	FullName string `json:"full_name"`
}

func (h *AuthHandler) Register(c *gin.Context) {
	var req registerRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.Err(c, http.StatusBadRequest, "INVALID_JSON", "Invalid JSON payload.")
		return
	}

	user, token, err := h.authSvc.Register(req.FullName, req.Email, req.Password)
	if err != nil {
		switch {
		case errors.Is(err, service.ErrInvalidInput):
			response.Err(c, http.StatusBadRequest, "VALIDATION_ERROR", "Full name (min 2 chars), valid email, and password (min 8 chars) are required.")
		case errors.Is(err, service.ErrEmailTaken):
			response.Err(c, http.StatusConflict, "EMAIL_EXISTS", "An account with this email already exists.")
		default:
			response.Err(c, http.StatusInternalServerError, "INTERNAL_ERROR", "Failed to create account.")
		}
		return
	}

	h.setSessionCookie(c, token)
	response.OK(c, http.StatusCreated, gin.H{
		"user":          user,
		"session_token": token,
	})
}

func (h *AuthHandler) Login(c *gin.Context) {
	var req loginRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.Err(c, http.StatusBadRequest, "INVALID_JSON", "Invalid JSON payload.")
		return
	}

	user, token, err := h.authSvc.Login(req.Email, req.Password)
	if err != nil {
		switch {
		case errors.Is(err, service.ErrInvalidCredentials):
			response.Err(c, http.StatusUnauthorized, "INVALID_CREDENTIALS", "Invalid email or password.")
		case errors.Is(err, service.ErrForbidden):
			response.Err(c, http.StatusForbidden, "ACCOUNT_INACTIVE", "Account is not active.")
		default:
			response.Err(c, http.StatusInternalServerError, "INTERNAL_ERROR", "Failed to sign in.")
		}
		return
	}

	h.setSessionCookie(c, token)
	response.OK(c, http.StatusOK, gin.H{
		"user":          user,
		"session_token": token,
	})
}

func (h *AuthHandler) cookieSameSite() http.SameSite {
	if h.cfg.CookieSecure {
		return http.SameSiteNoneMode
	}
	return http.SameSiteLaxMode
}

func (h *AuthHandler) Logout(c *gin.Context) {
	user := middleware.CurrentUser(c)
	token := middleware.CurrentToken(c)
	if user != nil {
		_ = h.authSvc.Logout(token, user.ID)
	}
	c.SetSameSite(h.cookieSameSite())
	c.SetCookie(middleware.SessionCookieName, "", -1, "/", "", h.cfg.CookieSecure, true)
	response.OK(c, http.StatusOK, gin.H{"logged_out": true})
}

func (h *AuthHandler) Me(c *gin.Context) {
	user := middleware.CurrentUser(c)
	session := middleware.CurrentSession(c)
	response.OK(c, http.StatusOK, gin.H{
		"user":               user,
		"current_session_id": session.ID,
	})
}

func (h *AuthHandler) UpdateProfile(c *gin.Context) {
	user := middleware.CurrentUser(c)
	var req updateProfileRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.Err(c, http.StatusBadRequest, "INVALID_JSON", "Invalid JSON payload.")
		return
	}
	updated, err := h.authSvc.UpdateProfile(user.ID, req.FullName)
	if err != nil {
		if errors.Is(err, service.ErrInvalidInput) {
			response.Err(c, http.StatusBadRequest, "VALIDATION_ERROR", "Full name must be between 2 and 150 characters.")
			return
		}
		response.Err(c, http.StatusInternalServerError, "INTERNAL_ERROR", "Failed to update profile.")
		return
	}
	response.OK(c, http.StatusOK, updated)
}

func (h *AuthHandler) ListSessions(c *gin.Context) {
	user := middleware.CurrentUser(c)
	current := middleware.CurrentSession(c)
	sessions, err := h.authSvc.ListSessions(user.ID)
	if err != nil {
		response.Err(c, http.StatusInternalServerError, "INTERNAL_ERROR", "Failed to list sessions.")
		return
	}
	response.OK(c, http.StatusOK, gin.H{
		"sessions":           sessions,
		"current_session_id": current.ID,
	})
}

func (h *AuthHandler) RevokeSession(c *gin.Context) {
	user := middleware.CurrentUser(c)
	id, err := strconv.ParseInt(c.Param("id"), 10, 64)
	if err != nil || id <= 0 {
		response.Err(c, http.StatusBadRequest, "INVALID_ID", "Invalid session ID.")
		return
	}
	if err := h.authSvc.RevokeSession(user.ID, id); err != nil {
		if errors.Is(err, service.ErrNotFound) {
			response.Err(c, http.StatusNotFound, "NOT_FOUND", "Active session not found.")
			return
		}
		response.Err(c, http.StatusInternalServerError, "INTERNAL_ERROR", "Failed to revoke session.")
		return
	}
	response.OK(c, http.StatusOK, gin.H{"revoked": true, "session_id": id})
}

func (h *AuthHandler) setSessionCookie(c *gin.Context, token string) {
	maxAge := h.cfg.SessionTTLHours * 3600
	c.SetSameSite(h.cookieSameSite())
	c.SetCookie(middleware.SessionCookieName, token, maxAge, "/", "", h.cfg.CookieSecure, true)
}

package service

import (
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"regexp"
	"strconv"
	"strings"
	"time"

	"github.com/lysonmnk/securesign/backend/internal/model"
	"github.com/lysonmnk/securesign/backend/internal/repository"
	"gorm.io/gorm"
)

var hex64Pattern = regexp.MustCompile(`^[0-9a-fA-F]{64}$`)

type CryptoMetadataService struct {
	repo *repository.Repository
}

func NewCryptoMetadataService(repo *repository.Repository) *CryptoMetadataService {
	return &CryptoMetadataService{repo: repo}
}

type RegisterPublicKeyInput struct {
	KeyName   string         `json:"key_name"`
	PublicJWK map[string]any `json:"public_jwk"`
}

// ComputeRFC7638Thumbprint computes SHA-256 hex digest of canonical P-256 EC JWK per RFC 7638.
func ComputeRFC7638Thumbprint(jwk map[string]any) (string, json.RawMessage, error) {
	if jwk == nil {
		return "", nil, ErrInvalidInput
	}
	// Strictly reject any private key material ("d" parameter)
	if _, hasPrivate := jwk["d"]; hasPrivate {
		return "", nil, ErrPrivateKeyRejected
	}

	kty, _ := jwk["kty"].(string)
	crv, _ := jwk["crv"].(string)
	x, _ := jwk["x"].(string)
	y, _ := jwk["y"].(string)

	if kty != "EC" || crv != "P-256" || strings.TrimSpace(x) == "" || strings.TrimSpace(y) == "" {
		return "", nil, ErrInvalidInput
	}

	// RFC 7638 lexicographical order for EC keys: crv, kty, x, y
	type canonicalECJWK struct {
		Crv string `json:"crv"`
		Kty string `json:"kty"`
		X   string `json:"x"`
		Y   string `json:"y"`
	}
	canonical := canonicalECJWK{
		Crv: crv,
		Kty: kty,
		X:   x,
		Y:   y,
	}
	canonicalBytes, err := json.Marshal(canonical)
	if err != nil {
		return "", nil, err
	}
	sum := sha256.Sum256(canonicalBytes)
	return hex.EncodeToString(sum[:]), json.RawMessage(canonicalBytes), nil
}

func (s *CryptoMetadataService) RegisterPublicKey(userID int64, in RegisterPublicKeyInput) (*model.PublicKey, error) {
	keyName := strings.TrimSpace(in.KeyName)
	if len(keyName) < 2 || len(keyName) > 100 {
		return nil, ErrInvalidInput
	}

	fingerprint, cleanJWK, err := ComputeRFC7638Thumbprint(in.PublicJWK)
	if err != nil {
		return nil, err
	}

	if existing, err := s.repo.FindPublicKeyByFingerprint(fingerprint); err == nil && existing != nil {
		return nil, ErrDuplicateResource
	}

	pk := &model.PublicKey{
		UserID:            userID,
		KeyName:           keyName,
		Algorithm:         "ECDSA",
		Curve:             "P-256",
		PublicJWK:         cleanJWK,
		FingerprintSHA256: fingerprint,
		Status:            model.PublicKeyStatusActive,
	}
	if err := s.repo.CreatePublicKey(pk); err != nil {
		return nil, err
	}

	_ = s.repo.CreateAuditLog(&userID, "PUBLIC_KEY_REGISTERED", "public_key", strconv.FormatInt(pk.ID, 10), map[string]any{
		"key_name":    pk.KeyName,
		"fingerprint": pk.FingerprintSHA256,
		"algorithm":   pk.Algorithm,
		"curve":       pk.Curve,
	})

	return s.repo.FindPublicKeyByID(pk.ID)
}

func (s *CryptoMetadataService) ListPublicKeys(ownerUserID *int64, status, query string) ([]model.PublicKey, error) {
	return s.repo.ListPublicKeys(ownerUserID, status, query)
}

func (s *CryptoMetadataService) GetPublicKey(id int64) (*model.PublicKey, error) {
	pk, err := s.repo.FindPublicKeyByID(id)
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, ErrNotFound
		}
		return nil, err
	}
	return pk, nil
}

func (s *CryptoMetadataService) GetPublicKeyByFingerprint(fp string) (*model.PublicKey, error) {
	if !hex64Pattern.MatchString(strings.TrimSpace(fp)) {
		return nil, ErrInvalidInput
	}
	pk, err := s.repo.FindPublicKeyByFingerprint(fp)
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, ErrNotFound
		}
		return nil, err
	}
	return pk, nil
}

func (s *CryptoMetadataService) RevokePublicKey(id, ownerID int64) (*model.PublicKey, error) {
	pk, err := s.repo.FindPublicKeyByID(id)
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, ErrNotFound
		}
		return nil, err
	}
	if pk.UserID != ownerID {
		return nil, ErrForbidden
	}
	revoked, err := s.repo.RevokePublicKey(id, ownerID)
	if err != nil {
		return nil, err
	}
	_ = s.repo.CreateAuditLog(&ownerID, "PUBLIC_KEY_REVOKED", "public_key", strconv.FormatInt(revoked.ID, 10), map[string]any{
		"key_name":    revoked.KeyName,
		"fingerprint": revoked.FingerprintSHA256,
	})
	return revoked, nil
}

type CreateSignatureInput struct {
	PublicKeyID        int64     `json:"public_key_id"`
	DocumentName       string    `json:"document_name"`
	DocumentSize       int64     `json:"document_size"`
	DocumentSHA256     string    `json:"document_sha256"`
	HashAlgorithm      string    `json:"hash_algorithm"`
	SignatureAlgorithm string    `json:"signature_algorithm"`
	Curve              string    `json:"curve"`
	SignatureR         string    `json:"signature_r"`
	SignatureS         string    `json:"signature_s"`
	SignatureEncoding  string    `json:"signature_encoding"`
	ClientSignedAt     time.Time `json:"client_signed_at"`
}

func (s *CryptoMetadataService) CreateSignatureRecord(userID int64, in CreateSignatureInput) (*model.SignatureRecord, error) {
	docName := strings.TrimSpace(in.DocumentName)
	docHash := strings.ToLower(strings.TrimSpace(in.DocumentSHA256))
	if in.PublicKeyID <= 0 || docName == "" || len(docName) > 255 || in.DocumentSize < 0 {
		return nil, ErrInvalidInput
	}
	if !hex64Pattern.MatchString(docHash) {
		return nil, ErrInvalidInput
	}
	if strings.TrimSpace(in.SignatureR) == "" || strings.TrimSpace(in.SignatureS) == "" {
		return nil, ErrInvalidInput
	}

	pk, err := s.repo.FindPublicKeyByID(in.PublicKeyID)
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, ErrNotFound
		}
		return nil, err
	}
	if pk.UserID != userID {
		return nil, ErrForbidden
	}

	signedAt := in.ClientSignedAt
	if signedAt.IsZero() {
		signedAt = time.Now().UTC()
	}

	hashAlg := in.HashAlgorithm
	if hashAlg == "" {
		hashAlg = "SHA-256"
	}
	sigAlg := in.SignatureAlgorithm
	if sigAlg == "" {
		sigAlg = "ECDSA"
	}
	curve := in.Curve
	if curve == "" {
		curve = "P-256"
	}
	encoding := in.SignatureEncoding
	if encoding == "" {
		encoding = "IEEE-P1363"
	}

	rec := &model.SignatureRecord{
		SignerUserID:       userID,
		PublicKeyID:        pk.ID,
		DocumentName:       docName,
		DocumentSize:       in.DocumentSize,
		DocumentSHA256:     docHash,
		HashAlgorithm:      hashAlg,
		SignatureAlgorithm: sigAlg,
		Curve:              curve,
		SignatureR:         strings.TrimSpace(in.SignatureR),
		SignatureS:         strings.TrimSpace(in.SignatureS),
		SignatureEncoding:  encoding,
		ClientSignedAt:     signedAt.UTC(),
	}

	if err := s.repo.CreateSignatureRecord(rec); err != nil {
		return nil, err
	}

	_ = s.repo.CreateAuditLog(&userID, "DOCUMENT_SIGNED", "signature_record", strconv.FormatInt(rec.ID, 10), map[string]any{
		"document_name":   rec.DocumentName,
		"document_sha256": rec.DocumentSHA256,
		"public_key_id":   rec.PublicKeyID,
		"fingerprint":     pk.FingerprintSHA256,
	})

	return s.repo.FindSignatureRecordByID(rec.ID, userID)
}

func (s *CryptoMetadataService) ListSignatures(userID int64, limit, offset int) ([]model.SignatureRecord, int64, error) {
	return s.repo.ListSignatureRecords(userID, limit, offset)
}

func (s *CryptoMetadataService) GetSignature(id, userID int64) (*model.SignatureRecord, error) {
	rec, err := s.repo.FindSignatureRecordByID(id, userID)
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, ErrNotFound
		}
		return nil, err
	}
	return rec, nil
}

type CreateVerificationInput struct {
	PublicKeyID       *int64 `json:"public_key_id"`
	SignatureRecordID *int64 `json:"signature_record_id"`
	DocumentName      string `json:"document_name"`
	ExpectedSHA256    string `json:"expected_sha256"`
	ActualSHA256      string `json:"actual_sha256"`
	Result            string `json:"result"`
	FailureCode       string `json:"failure_code"`
}

func (s *CryptoMetadataService) CreateVerificationRecord(userID int64, in CreateVerificationInput) (*model.VerificationRecord, error) {
	docName := strings.TrimSpace(in.DocumentName)
	result := strings.ToUpper(strings.TrimSpace(in.Result))
	if docName == "" || len(docName) > 255 {
		return nil, ErrInvalidInput
	}
	switch result {
	case model.VerificationValid, model.VerificationInvalid, model.VerificationIndeterminate:
	default:
		return nil, ErrInvalidInput
	}

	expectedHash := strings.ToLower(strings.TrimSpace(in.ExpectedSHA256))
	actualHash := strings.ToLower(strings.TrimSpace(in.ActualSHA256))
	if len(expectedHash) > 64 || len(actualHash) > 64 {
		return nil, ErrInvalidInput
	}

	if in.PublicKeyID != nil {
		if _, err := s.repo.FindPublicKeyByID(*in.PublicKeyID); err != nil {
			if errors.Is(err, gorm.ErrRecordNotFound) {
				return nil, ErrNotFound
			}
			return nil, err
		}
	}

	rec := &model.VerificationRecord{
		VerifierUserID:    userID,
		PublicKeyID:       in.PublicKeyID,
		SignatureRecordID: in.SignatureRecordID,
		DocumentName:      docName,
		ExpectedSHA256:    expectedHash,
		ActualSHA256:      actualHash,
		Result:            result,
		FailureCode:       strings.TrimSpace(in.FailureCode),
	}

	if err := s.repo.CreateVerificationRecord(rec); err != nil {
		return nil, err
	}

	action := "SIGNATURE_VERIFIED"
	if result != model.VerificationValid {
		action = "VERIFICATION_FAILED"
	}

	_ = s.repo.CreateAuditLog(&userID, action, "verification_record", strconv.FormatInt(rec.ID, 10), map[string]any{
		"document_name": rec.DocumentName,
		"result":        rec.Result,
		"failure_code":  rec.FailureCode,
		"actual_sha256": rec.ActualSHA256,
	})

	return s.repo.FindVerificationRecordByID(rec.ID, userID)
}

func (s *CryptoMetadataService) ListVerifications(userID int64, limit, offset int) ([]model.VerificationRecord, int64, error) {
	return s.repo.ListVerificationRecords(userID, limit, offset)
}

func (s *CryptoMetadataService) GetVerification(id, userID int64) (*model.VerificationRecord, error) {
	rec, err := s.repo.FindVerificationRecordByID(id, userID)
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, ErrNotFound
		}
		return nil, err
	}
	return rec, nil
}

func (s *CryptoMetadataService) GetDashboardSummary(userID int64) (*repository.DashboardSummary, error) {
	return s.repo.GetDashboardSummary(userID)
}

func (s *CryptoMetadataService) ListAuditLogs(userID int64, actionFilter, search string, limit, offset int) ([]model.AuditLog, int64, error) {
	return s.repo.ListAuditLogs(userID, actionFilter, search, limit, offset)
}

func ParsePagination(limitStr, offsetStr string) (int, int) {
	limit, err := strconv.Atoi(limitStr)
	if err != nil || limit <= 0 {
		limit = 20
	}
	if limit > 100 {
		limit = 100
	}
	offset, err := strconv.Atoi(offsetStr)
	if err != nil || offset < 0 {
		offset = 0
	}
	return limit, offset
}

func FormatSecurityError(err error) string {
	return fmt.Sprintf("security guardrail violation: %v", err)
}

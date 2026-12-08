package tests

import (
	"bytes"
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/lysonmnk/securesign/backend/internal/config"
	"github.com/lysonmnk/securesign/backend/internal/database"
	"github.com/lysonmnk/securesign/backend/internal/handler"
)

func setupTestRouter(t *testing.T) *gin.Engine {
	t.Helper()
	cfg := config.Config{
		AppEnv:          "test",
		Port:            "8080",
		CORSOrigins:     []string{"http://localhost:3000"},
		DBDriver:        "sqlite",
		DBSQLitePath:    ":memory:",
		SessionTTLHours: 24,
	}
	db, err := database.Connect(cfg)
	if err != nil {
		t.Fatalf("failed to open test db: %v", err)
	}
	return handler.NewRouter(db, cfg)
}

func doJSON(r http.Handler, method, path string, body any, token string) *httptest.ResponseRecorder {
	var buf bytes.Buffer
	if body != nil {
		_ = json.NewEncoder(&buf).Encode(body)
	}
	req := httptest.NewRequest(method, path, &buf)
	req.Header.Set("Content-Type", "application/json")
	if token != "" {
		req.Header.Set("Authorization", "Bearer "+token)
	}
	w := httptest.NewRecorder()
	r.ServeHTTP(w, req)
	return w
}

func TestHealthAndFullLifecycle(t *testing.T) {
	r := setupTestRouter(t)

	// 1. Health check
	w := doJSON(r, http.MethodGet, "/health", nil, "")
	if w.Code != http.StatusOK {
		t.Fatalf("expected 200 on /health, got %d: %s", w.Code, w.Body.String())
	}

	// 2. Register user A
	w = doJSON(r, http.MethodPost, "/api/v1/auth/register", map[string]any{
		"full_name": "Alice Signer",
		"email":     "alice@securesign.test",
		"password":  "StrongPass123!",
	}, "")
	if w.Code != http.StatusCreated {
		t.Fatalf("expected 201 on register, got %d: %s", w.Code, w.Body.String())
	}
	var regResp struct {
		Data struct {
			SessionToken string `json:"session_token"`
			User         struct {
				ID int64 `json:"id"`
			} `json:"user"`
		} `json:"data"`
	}
	_ = json.Unmarshal(w.Body.Bytes(), &regResp)
	tokenA := regResp.Data.SessionToken
	if tokenA == "" {
		t.Fatalf("expected non-empty session token")
	}

	// 3. Reject private key field 'd'
	w = doJSON(r, http.MethodPost, "/api/v1/public-keys", map[string]any{
		"key_name": "Leaky Key",
		"public_jwk": map[string]any{
			"kty": "EC",
			"crv": "P-256",
			"x":   "f83OJ3D2xF1Bg8vub9tLe1gHMzV76e8Tus9uPHvRVEU",
			"y":   "x_FEzRu9m36HLN_tue659LNpXW6pCyStikYjKIWI5a0",
			"d":   "SECRET_PRIVATE_KEY_MUST_REJECT",
		},
	}, tokenA)
	if w.Code != http.StatusBadRequest {
		t.Fatalf("expected 400 when private key 'd' is sent, got %d: %s", w.Code, w.Body.String())
	}

	// 4. Register valid public key
	w = doJSON(r, http.MethodPost, "/api/v1/public-keys", map[string]any{
		"key_name": "Primary Signing Key",
		"public_jwk": map[string]any{
			"kty": "EC",
			"crv": "P-256",
			"x":   "f83OJ3D2xF1Bg8vub9tLe1gHMzV76e8Tus9uPHvRVEU",
			"y":   "x_FEzRu9m36HLN_tue659LNpXW6pCyStikYjKIWI5a0",
		},
	}, tokenA)
	if w.Code != http.StatusCreated {
		t.Fatalf("expected 201 registering public key, got %d: %s", w.Code, w.Body.String())
	}
	var pkResp struct {
		Data struct {
			ID                int64  `json:"id"`
			FingerprintSHA256 string `json:"fingerprint_sha256"`
			Status            string `json:"status"`
		} `json:"data"`
	}
	_ = json.Unmarshal(w.Body.Bytes(), &pkResp)
	if len(pkResp.Data.FingerprintSHA256) != 64 || pkResp.Data.Status != "ACTIVE" {
		t.Fatalf("unexpected public key response: %+v", pkResp.Data)
	}

	// 5. Fingerprint lookup
	w = doJSON(r, http.MethodGet, "/api/v1/public-keys/fingerprint/"+pkResp.Data.FingerprintSHA256, nil, "")
	if w.Code != http.StatusOK {
		t.Fatalf("expected 200 on fingerprint lookup, got %d: %s", w.Code, w.Body.String())
	}

	// 6. Save signature metadata
	docHash := "2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824"
	w = doJSON(r, http.MethodPost, "/api/v1/signatures", map[string]any{
		"public_key_id":       pkResp.Data.ID,
		"document_name":       "contract.pdf",
		"document_size":       102400,
		"document_sha256":     docHash,
		"hash_algorithm":      "SHA-256",
		"signature_algorithm": "ECDSA",
		"curve":               "P-256",
		"signature_r":         "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=",
		"signature_s":         "BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB=",
		"signature_encoding":  "IEEE-P1363",
		"client_signed_at":    time.Now().UTC().Format(time.RFC3339),
	}, tokenA)
	if w.Code != http.StatusCreated {
		t.Fatalf("expected 201 creating signature metadata, got %d: %s", w.Code, w.Body.String())
	}

	// 7. Save verification record
	w = doJSON(r, http.MethodPost, "/api/v1/verifications", map[string]any{
		"public_key_id":   pkResp.Data.ID,
		"document_name":   "contract.pdf",
		"expected_sha256": docHash,
		"actual_sha256":   docHash,
		"result":          "VALID",
		"failure_code":    "",
	}, tokenA)
	if w.Code != http.StatusCreated {
		t.Fatalf("expected 201 creating verification record, got %d: %s", w.Code, w.Body.String())
	}

	// 8. Dashboard summary reflects real counts
	w = doJSON(r, http.MethodGet, "/api/v1/dashboard/summary", nil, tokenA)
	if w.Code != http.StatusOK {
		t.Fatalf("expected 200 on dashboard summary, got %d: %s", w.Code, w.Body.String())
	}
	var sumResp struct {
		Data struct {
			DocumentsSigned         int64 `json:"documents_signed"`
			SuccessfulVerifications int64 `json:"successful_verifications"`
			ActivePublicKeys        int64 `json:"active_public_keys"`
			TotalActivities         int64 `json:"total_activities"`
		} `json:"data"`
	}
	_ = json.Unmarshal(w.Body.Bytes(), &sumResp)
	if sumResp.Data.DocumentsSigned != 1 || sumResp.Data.SuccessfulVerifications != 1 || sumResp.Data.ActivePublicKeys != 1 || sumResp.Data.TotalActivities < 4 {
		t.Fatalf("unexpected dashboard summary: %+v", sumResp.Data)
	}

	// 9. Register user B and verify user B cannot revoke user A's key
	w = doJSON(r, http.MethodPost, "/api/v1/auth/register", map[string]any{
		"full_name": "Bob Other",
		"email":     "bob@securesign.test",
		"password":  "StrongPass123!",
	}, "")
	var regB struct {
		Data struct {
			SessionToken string `json:"session_token"`
		} `json:"data"`
	}
	_ = json.Unmarshal(w.Body.Bytes(), &regB)

	w = doJSON(r, http.MethodPost, fmt.Sprintf("/api/v1/public-keys/%d/revoke", pkResp.Data.ID), nil, regB.Data.SessionToken)
	if w.Code != http.StatusForbidden {
		t.Fatalf("expected 403 when non-owner tries to revoke key, got %d", w.Code)
	}

	// 10. User A revokes own key
	w = doJSON(r, http.MethodPost, fmt.Sprintf("/api/v1/public-keys/%d/revoke", pkResp.Data.ID), nil, tokenA)
	if w.Code != http.StatusOK {
		t.Fatalf("expected 200 when owner revokes key, got %d: %s", w.Code, w.Body.String())
	}

	// 11. Logout invalidates token
	w = doJSON(r, http.MethodPost, "/api/v1/auth/logout", nil, tokenA)
	if w.Code != http.StatusOK {
		t.Fatalf("expected 200 on logout, got %d", w.Code)
	}
	w = doJSON(r, http.MethodGet, "/api/v1/auth/me", nil, tokenA)
	if w.Code != http.StatusUnauthorized {
		t.Fatalf("expected 401 after logout, got %d", w.Code)
	}
}

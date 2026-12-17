package middleware

import (
	"bytes"
	"encoding/json"
	"io"
	"net/http"
	"strings"

	"github.com/gin-gonic/gin"
	"github.com/lysonmnk/securesign/backend/internal/model"
	"github.com/lysonmnk/securesign/backend/internal/response"
	"github.com/lysonmnk/securesign/backend/internal/service"
)

const (
	SessionCookieName = "ss_session"
	ContextUserKey    = "auth_user"
	ContextSessionKey = "auth_session"
	ContextTokenKey   = "auth_token"
)

func CORS(allowedOrigins []string) gin.HandlerFunc {
	allowed := make(map[string]bool, len(allowedOrigins))
	for _, o := range allowedOrigins {
		allowed[o] = true
	}

	return func(c *gin.Context) {
		origin := c.GetHeader("Origin")
		if origin != "" && (allowed[origin] || allowed["*"]) {
			c.Header("Access-Control-Allow-Origin", origin)
			c.Header("Access-Control-Allow-Credentials", "true")
			c.Header("Access-Control-Allow-Headers", "Authorization, Content-Type, Accept")
			c.Header("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS")
			c.Header("Vary", "Origin")
		}
		if c.Request.Method == http.MethodOptions {
			c.AbortWithStatus(http.StatusNoContent)
			return
		}
		c.Next()
	}
}

func ExtractToken(c *gin.Context) string {
	authHeader := c.GetHeader("Authorization")
	if strings.HasPrefix(strings.ToLower(authHeader), "bearer ") {
		return strings.TrimSpace(authHeader[7:])
	}
	if cookie, err := c.Cookie(SessionCookieName); err == nil && cookie != "" {
		return cookie
	}
	return ""
}

func RequireAuth(authSvc *service.AuthService) gin.HandlerFunc {
	return func(c *gin.Context) {
		token := ExtractToken(c)
		user, session, err := authSvc.AuthenticateToken(token)
		if err != nil {
			response.Err(c, http.StatusUnauthorized, "UNAUTHORIZED", "Authentication required.")
			c.Abort()
			return
		}
		c.Set(ContextUserKey, user)
		c.Set(ContextSessionKey, session)
		c.Set(ContextTokenKey, token)
		c.Next()
	}
}

func CurrentUser(c *gin.Context) *model.User {
	val, exists := c.Get(ContextUserKey)
	if !exists {
		return nil
	}
	u, _ := val.(*model.User)
	return u
}

func CurrentSession(c *gin.Context) *model.UserSession {
	val, exists := c.Get(ContextSessionKey)
	if !exists {
		return nil
	}
	s, _ := val.(*model.UserSession)
	return s
}

func CurrentToken(c *gin.Context) string {
	val, exists := c.Get(ContextTokenKey)
	if !exists {
		return ""
	}
	s, _ := val.(string)
	return s
}

var forbiddenPayloadKeys = map[string]bool{
	"private_jwk":           true,
	"private_key":           true,
	"encrypted_private_key": true,
	"sskey_password":        true,
	"key_password":          true,
	"document_bytes":        true,
	"document_content":      true,
}

// RejectSensitiveCryptoPayloads enforces the SecureSign invariant that private keys,
// .sskey passwords, and original document bytes are never accepted by the backend.
func RejectSensitiveCryptoPayloads() gin.HandlerFunc {
	return func(c *gin.Context) {
		switch c.Request.Method {
		case http.MethodGet, http.MethodHead, http.MethodOptions, http.MethodDelete:
			c.Next()
			return
		}
		if c.Request.Body == nil || !strings.Contains(strings.ToLower(c.GetHeader("Content-Type")), "application/json") {
			c.Next()
			return
		}
		bodyBytes, err := io.ReadAll(io.LimitReader(c.Request.Body, 2<<20))
		if err != nil {
			response.Err(c, http.StatusBadRequest, "INVALID_BODY", "Could not read request payload.")
			c.Abort()
			return
		}
		c.Request.Body = io.NopCloser(bytes.NewBuffer(bodyBytes))

		if len(bytes.TrimSpace(bodyBytes)) > 0 {
			var parsed any
			if err := json.Unmarshal(bodyBytes, &parsed); err == nil {
				if key, found := findForbiddenKey(parsed); found {
					response.Err(c, http.StatusBadRequest, "FORBIDDEN_SECRET_MATERIAL",
						"Backend does not accept private key material, .sskey passwords, or document contents (rejected field: "+key+").")
					c.Abort()
					return
				}
			}
		}
		c.Next()
	}
}

func findForbiddenKey(node any) (string, bool) {
	switch v := node.(type) {
	case map[string]any:
		for k, val := range v {
			lower := strings.ToLower(k)
			if forbiddenPayloadKeys[lower] {
				return k, true
			}
			if lower == "public_jwk" {
				if jwkMap, ok := val.(map[string]any); ok {
					if _, hasD := jwkMap["d"]; hasD {
						return "public_jwk.d", true
					}
				}
			}
			if nestedKey, found := findForbiddenKey(val); found {
				return nestedKey, true
			}
		}
	case []any:
		for _, item := range v {
			if nestedKey, found := findForbiddenKey(item); found {
				return nestedKey, true
			}
		}
	}
	return "", false
}

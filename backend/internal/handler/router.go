package handler

import (
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/lysonmnk/securesign/backend/internal/config"
	"github.com/lysonmnk/securesign/backend/internal/middleware"
	"github.com/lysonmnk/securesign/backend/internal/repository"
	"github.com/lysonmnk/securesign/backend/internal/response"
	"github.com/lysonmnk/securesign/backend/internal/service"
	"gorm.io/gorm"
)

func NewRouter(db *gorm.DB, cfg config.Config) *gin.Engine {
	if cfg.AppEnv == "production" || cfg.AppEnv == "test" {
		gin.SetMode(gin.ReleaseMode)
	}

	r := gin.New()
	_ = r.SetTrustedProxies(nil)
	r.Use(gin.Recovery())
	if cfg.AppEnv != "test" {
		r.Use(gin.Logger())
	}
	r.Use(middleware.CORS(cfg.CORSOrigins))
	r.Use(middleware.RejectSensitiveCryptoPayloads())

	repo := repository.New(db)
	authSvc := service.NewAuthService(repo, cfg.SessionTTLHours)
	cryptoSvc := service.NewCryptoMetadataService(repo)

	authH := NewAuthHandler(authSvc, cfg)
	cryptoH := NewCryptoHandler(cryptoSvc, authSvc)

	r.GET("/health", func(c *gin.Context) {
		sqlDB, err := db.DB()
		dbStatus := "ok"
		if err != nil || sqlDB.Ping() != nil {
			dbStatus = "degraded"
		}
		response.OK(c, http.StatusOK, gin.H{
			"status":    "ok",
			"service":   "securesign-api",
			"database":  dbStatus,
			"timestamp": time.Now().UTC().Format(time.RFC3339),
		})
	})

	v1 := r.Group("/api/v1")
	{
		// Public auth endpoints
		v1.POST("/auth/register", authH.Register)
		v1.POST("/auth/login", authH.Login)

		// Public key directory lookups (read-only)
		v1.GET("/public-keys", cryptoH.ListPublicKeys)
		v1.GET("/public-keys/fingerprint/:fingerprint", cryptoH.GetPublicKeyByFingerprint)
		v1.GET("/public-keys/:id", cryptoH.GetPublicKey)

		// Protected endpoints
		protected := v1.Group("")
		protected.Use(middleware.RequireAuth(authSvc))
		{
			protected.POST("/auth/logout", authH.Logout)
			protected.GET("/auth/me", authH.Me)
			protected.PATCH("/auth/profile", authH.UpdateProfile)
			protected.GET("/auth/sessions", authH.ListSessions)
			protected.POST("/auth/sessions/:id/revoke", authH.RevokeSession)

			protected.POST("/public-keys", cryptoH.RegisterPublicKey)
			protected.POST("/public-keys/:id/revoke", cryptoH.RevokePublicKey)

			protected.POST("/signatures", cryptoH.CreateSignature)
			protected.GET("/signatures", cryptoH.ListSignatures)
			protected.GET("/signatures/:id", cryptoH.GetSignature)

			protected.POST("/verifications", cryptoH.CreateVerification)
			protected.GET("/verifications", cryptoH.ListVerifications)
			protected.GET("/verifications/:id", cryptoH.GetVerification)

			protected.GET("/dashboard/summary", cryptoH.DashboardSummary)
			protected.GET("/audit-logs", cryptoH.ListAuditLogs)
		}
	}

	return r
}

package main

import (
	"log"
	"net/http"
	"time"

	"github.com/lysonmnk/securesign/backend/internal/config"
	"github.com/lysonmnk/securesign/backend/internal/database"
	"github.com/lysonmnk/securesign/backend/internal/handler"
)

func main() {
	cfg := config.Load()

	db, err := database.Connect(cfg)
	if err != nil {
		log.Fatalf("database initialization failed: %v", err)
	}

	router := handler.NewRouter(db, cfg)
	srv := &http.Server{
		Addr:              ":" + cfg.Port,
		Handler:           router,
		ReadHeaderTimeout: 10 * time.Second,
		ReadTimeout:       20 * time.Second,
		WriteTimeout:      30 * time.Second,
		IdleTimeout:       60 * time.Second,
	}

	log.Printf("SecureSign API listening on %s (driver=%s, env=%s)", srv.Addr, cfg.DBDriver, cfg.AppEnv)
	if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
		log.Fatalf("server exited: %v", err)
	}
}

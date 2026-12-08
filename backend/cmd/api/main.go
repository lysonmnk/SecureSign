package main

import (
	"log"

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
	addr := ":" + cfg.Port
	log.Printf("SecureSign API listening on %s (driver=%s, env=%s)", addr, cfg.DBDriver, cfg.AppEnv)
	if err := router.Run(addr); err != nil {
		log.Fatalf("server exited: %v", err)
	}
}

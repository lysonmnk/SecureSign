package database

import (
	"fmt"

	"github.com/glebarez/sqlite"
	"github.com/lysonmnk/securesign/backend/internal/config"
	"github.com/lysonmnk/securesign/backend/internal/model"
	"gorm.io/driver/mysql"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"
)

func Connect(cfg config.Config) (*gorm.DB, error) {
	var dialector gorm.Dialector

	switch cfg.DBDriver {
	case "sqlite":
		dialector = sqlite.Open(cfg.DBSQLitePath)
	case "mysql", "":
		dialector = mysql.Open(cfg.MySQLDSN())
	default:
		return nil, fmt.Errorf("unsupported DB_DRIVER %q (use mysql or sqlite)", cfg.DBDriver)
	}

	logLevel := logger.Warn
	if cfg.AppEnv == "test" {
		logLevel = logger.Silent
	}

	db, err := gorm.Open(dialector, &gorm.Config{
		Logger: logger.Default.LogMode(logLevel),
	})
	if err != nil {
		return nil, fmt.Errorf("failed to open database: %w", err)
	}

	if err := AutoMigrate(db); err != nil {
		return nil, err
	}

	return db, nil
}

func AutoMigrate(db *gorm.DB) error {
	return db.AutoMigrate(
		&model.User{},
		&model.PublicKey{},
		&model.SignatureRecord{},
		&model.VerificationRecord{},
		&model.UserSession{},
		&model.AuditLog{},
	)
}

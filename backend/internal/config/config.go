package config

import (
	"fmt"
	"os"
	"strconv"
	"strings"
)

type Config struct {
	AppEnv          string
	Port            string
	CORSOrigins     []string
	DBDriver        string
	DBHost          string
	DBPort          string
	DBUser          string
	DBPassword      string
	DBName          string
	DBSQLitePath    string
	SessionTTLHours int
	CookieSecure    bool
}

func Load() Config {
	ttl, err := strconv.Atoi(getEnv("SESSION_TTL_HOURS", "168"))
	if err != nil || ttl <= 0 {
		ttl = 168
	}

	rawOrigins := getEnv("CORS_ORIGIN", "http://localhost:3000,http://127.0.0.1:3000")
	var origins []string
	for _, o := range strings.Split(rawOrigins, ",") {
		trimmed := strings.TrimSpace(o)
		if trimmed != "" {
			origins = append(origins, trimmed)
		}
	}

	return Config{
		AppEnv:          getEnv("APP_ENV", "development"),
		Port:            getEnv("PORT", "8080"),
		CORSOrigins:     origins,
		DBDriver:        strings.ToLower(getEnv("DB_DRIVER", "mysql")),
		DBHost:          getEnv("DB_HOST", "127.0.0.1"),
		DBPort:          getEnv("DB_PORT", "3306"),
		DBUser:          getEnv("DB_USER", "securesign"),
		DBPassword:      getEnv("DB_PASSWORD", "securesign_dev_password"),
		DBName:          getEnv("DB_NAME", "securesign"),
		DBSQLitePath:    getEnv("DB_SQLITE_PATH", "./securesign_dev.db"),
		SessionTTLHours: ttl,
		CookieSecure:    strings.EqualFold(getEnv("COOKIE_SECURE", "false"), "true"),
	}
}

func (c Config) MySQLDSN() string {
	return fmt.Sprintf(
		"%s:%s@tcp(%s:%s)/%s?charset=utf8mb4&parseTime=True&loc=UTC",
		c.DBUser, c.DBPassword, c.DBHost, c.DBPort, c.DBName,
	)
}

func getEnv(key, fallback string) string {
	if val := os.Getenv(key); val != "" {
		return val
	}
	return fallback
}

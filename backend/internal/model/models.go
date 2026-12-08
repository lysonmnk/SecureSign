package model

import (
	"encoding/json"
	"time"
)

const (
	AccountStatusActive    = "ACTIVE"
	AccountStatusSuspended = "SUSPENDED"

	PublicKeyStatusActive  = "ACTIVE"
	PublicKeyStatusRevoked = "REVOKED"

	VerificationValid         = "VALID"
	VerificationInvalid       = "INVALID"
	VerificationIndeterminate = "INDETERMINATE"
)

type User struct {
	ID            int64     `gorm:"primaryKey;autoIncrement" json:"id"`
	FullName      string    `gorm:"size:150;not null" json:"full_name"`
	Email         string    `gorm:"size:191;uniqueIndex;not null" json:"email"`
	PasswordHash  string    `gorm:"size:255;not null" json:"-"`
	AccountStatus string    `gorm:"size:20;not null;default:ACTIVE" json:"account_status"`
	CreatedAt     time.Time `gorm:"autoCreateTime" json:"created_at"`
	UpdatedAt     time.Time `gorm:"autoUpdateTime" json:"updated_at"`
}

type PublicKey struct {
	ID                int64           `gorm:"primaryKey;autoIncrement" json:"id"`
	UserID            int64           `gorm:"index;not null" json:"user_id"`
	User              *User           `gorm:"foreignKey:UserID" json:"owner,omitempty"`
	KeyName           string          `gorm:"size:100;not null" json:"key_name"`
	Algorithm         string          `gorm:"size:30;not null;default:ECDSA" json:"algorithm"`
	Curve             string          `gorm:"size:30;not null;default:P-256" json:"curve"`
	PublicJWK         json.RawMessage `gorm:"type:text;not null" json:"public_jwk"`
	FingerprintSHA256 string          `gorm:"size:64;uniqueIndex;not null" json:"fingerprint_sha256"`
	Status            string          `gorm:"size:20;index;not null;default:ACTIVE" json:"status"`
	CreatedAt         time.Time       `gorm:"autoCreateTime" json:"created_at"`
	RevokedAt         *time.Time      `json:"revoked_at"`
}

type SignatureRecord struct {
	ID                 int64      `gorm:"primaryKey;autoIncrement" json:"id"`
	SignerUserID       int64      `gorm:"index;not null" json:"signer_user_id"`
	PublicKeyID        int64      `gorm:"index;not null" json:"public_key_id"`
	PublicKey          *PublicKey `gorm:"foreignKey:PublicKeyID" json:"public_key,omitempty"`
	DocumentName       string     `gorm:"size:255;not null" json:"document_name"`
	DocumentSize       int64      `gorm:"not null" json:"document_size"`
	DocumentSHA256     string     `gorm:"size:64;index;not null" json:"document_sha256"`
	HashAlgorithm      string     `gorm:"size:30;not null;default:SHA-256" json:"hash_algorithm"`
	SignatureAlgorithm string     `gorm:"size:30;not null;default:ECDSA" json:"signature_algorithm"`
	Curve              string     `gorm:"size:30;not null;default:P-256" json:"curve"`
	SignatureR         string     `gorm:"size:100;not null" json:"signature_r"`
	SignatureS         string     `gorm:"size:100;not null" json:"signature_s"`
	SignatureEncoding  string     `gorm:"size:30;not null;default:IEEE-P1363" json:"signature_encoding"`
	ClientSignedAt     time.Time  `gorm:"not null" json:"client_signed_at"`
	CreatedAt          time.Time  `gorm:"autoCreateTime" json:"created_at"`
}

type VerificationRecord struct {
	ID                int64      `gorm:"primaryKey;autoIncrement" json:"id"`
	VerifierUserID    int64      `gorm:"index;not null" json:"verifier_user_id"`
	PublicKeyID       *int64     `gorm:"index" json:"public_key_id"`
	PublicKey         *PublicKey `gorm:"foreignKey:PublicKeyID" json:"public_key,omitempty"`
	SignatureRecordID *int64     `gorm:"index" json:"signature_record_id"`
	DocumentName      string     `gorm:"size:255;not null" json:"document_name"`
	ExpectedSHA256    string     `gorm:"size:64;not null" json:"expected_sha256"`
	ActualSHA256      string     `gorm:"size:64;not null" json:"actual_sha256"`
	Result            string     `gorm:"size:20;index;not null" json:"result"`
	FailureCode       string     `gorm:"size:100;not null;default:''" json:"failure_code"`
	VerifiedAt        time.Time  `gorm:"autoCreateTime" json:"verified_at"`
}

type UserSession struct {
	ID          int64      `gorm:"primaryKey;autoIncrement" json:"id"`
	UserID      int64      `gorm:"index;not null" json:"user_id"`
	SessionHash string     `gorm:"size:64;uniqueIndex;not null" json:"-"`
	ExpiresAt   time.Time  `gorm:"not null" json:"expires_at"`
	RevokedAt   *time.Time `json:"revoked_at"`
	CreatedAt   time.Time  `gorm:"autoCreateTime" json:"created_at"`
}

type AuditLog struct {
	ID          int64           `gorm:"primaryKey;autoIncrement" json:"id"`
	ActorUserID *int64          `gorm:"index" json:"actor_user_id"`
	Action      string          `gorm:"size:100;index;not null" json:"action"`
	TargetType  string          `gorm:"size:100;not null" json:"target_type"`
	TargetID    string          `gorm:"size:100;not null" json:"target_id"`
	Details     json.RawMessage `gorm:"type:text" json:"details"`
	CreatedAt   time.Time       `gorm:"autoCreateTime;index" json:"created_at"`
}

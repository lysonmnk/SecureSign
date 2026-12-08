-- SecureSign MySQL 8.4 Initial Schema
-- Note: Private keys and original documents are NEVER stored in the database.

CREATE TABLE IF NOT EXISTS users (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(150) NOT NULL,
  email VARCHAR(191) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  account_status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  UNIQUE KEY uq_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS public_keys (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NOT NULL,
  key_name VARCHAR(100) NOT NULL,
  algorithm VARCHAR(30) NOT NULL DEFAULT 'ECDSA',
  curve VARCHAR(30) NOT NULL DEFAULT 'P-256',
  public_jwk JSON NOT NULL,
  fingerprint_sha256 VARCHAR(64) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  revoked_at DATETIME(6) NULL,
  UNIQUE KEY uq_public_keys_fingerprint (fingerprint_sha256),
  KEY idx_public_keys_user_id (user_id),
  KEY idx_public_keys_status (status),
  CONSTRAINT fk_public_keys_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS signature_records (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  signer_user_id BIGINT NOT NULL,
  public_key_id BIGINT NOT NULL,
  document_name VARCHAR(255) NOT NULL,
  document_size BIGINT NOT NULL,
  document_sha256 VARCHAR(64) NOT NULL,
  hash_algorithm VARCHAR(30) NOT NULL DEFAULT 'SHA-256',
  signature_algorithm VARCHAR(30) NOT NULL DEFAULT 'ECDSA',
  curve VARCHAR(30) NOT NULL DEFAULT 'P-256',
  signature_r VARCHAR(100) NOT NULL,
  signature_s VARCHAR(100) NOT NULL,
  signature_encoding VARCHAR(30) NOT NULL DEFAULT 'IEEE-P1363',
  client_signed_at DATETIME(6) NOT NULL,
  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  KEY idx_signature_records_signer (signer_user_id),
  KEY idx_signature_records_pubkey (public_key_id),
  KEY idx_signature_records_sha256 (document_sha256),
  CONSTRAINT fk_signature_records_user FOREIGN KEY (signer_user_id) REFERENCES users(id) ON DELETE RESTRICT,
  CONSTRAINT fk_signature_records_pubkey FOREIGN KEY (public_key_id) REFERENCES public_keys(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS verification_records (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  verifier_user_id BIGINT NOT NULL,
  public_key_id BIGINT NULL,
  signature_record_id BIGINT NULL,
  document_name VARCHAR(255) NOT NULL,
  expected_sha256 VARCHAR(64) NOT NULL,
  actual_sha256 VARCHAR(64) NOT NULL,
  result VARCHAR(20) NOT NULL,
  failure_code VARCHAR(100) NOT NULL DEFAULT '',
  verified_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  KEY idx_verification_records_verifier (verifier_user_id),
  KEY idx_verification_records_result (result),
  CONSTRAINT fk_verification_records_user FOREIGN KEY (verifier_user_id) REFERENCES users(id) ON DELETE RESTRICT,
  CONSTRAINT fk_verification_records_pubkey FOREIGN KEY (public_key_id) REFERENCES public_keys(id) ON DELETE SET NULL,
  CONSTRAINT fk_verification_records_sig FOREIGN KEY (signature_record_id) REFERENCES signature_records(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS user_sessions (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NOT NULL,
  session_hash VARCHAR(64) NOT NULL,
  expires_at DATETIME(6) NOT NULL,
  revoked_at DATETIME(6) NULL,
  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  UNIQUE KEY uq_user_sessions_hash (session_hash),
  KEY idx_user_sessions_user (user_id),
  CONSTRAINT fk_user_sessions_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS audit_logs (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  actor_user_id BIGINT NULL,
  action VARCHAR(100) NOT NULL,
  target_type VARCHAR(100) NOT NULL,
  target_id VARCHAR(100) NOT NULL,
  details JSON NULL,
  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  KEY idx_audit_logs_actor (actor_user_id),
  KEY idx_audit_logs_action (action),
  KEY idx_audit_logs_created_at (created_at),
  CONSTRAINT fk_audit_logs_user FOREIGN KEY (actor_user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

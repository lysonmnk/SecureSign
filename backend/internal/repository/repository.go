package repository

import (
	"encoding/json"
	"strings"
	"time"

	"github.com/lysonmnk/securesign/backend/internal/model"
	"gorm.io/gorm"
)

type Repository struct {
	DB *gorm.DB
}

func New(db *gorm.DB) *Repository {
	return &Repository{DB: db}
}

// Users
func (r *Repository) CreateUser(u *model.User) error {
	return r.DB.Create(u).Error
}

func (r *Repository) FindUserByEmail(email string) (*model.User, error) {
	var u model.User
	if err := r.DB.Where("LOWER(email) = ?", strings.ToLower(strings.TrimSpace(email))).First(&u).Error; err != nil {
		return nil, err
	}
	return &u, nil
}

func (r *Repository) FindUserByID(id int64) (*model.User, error) {
	var u model.User
	if err := r.DB.First(&u, id).Error; err != nil {
		return nil, err
	}
	return &u, nil
}

func (r *Repository) UpdateUserFullName(id int64, fullName string) (*model.User, error) {
	if err := r.DB.Model(&model.User{}).Where("id = ?", id).Update("full_name", fullName).Error; err != nil {
		return nil, err
	}
	return r.FindUserByID(id)
}

// Sessions
func (r *Repository) CreateSession(s *model.UserSession) error {
	return r.DB.Create(s).Error
}

func (r *Repository) FindActiveSessionByHash(hash string) (*model.UserSession, error) {
	var s model.UserSession
	now := time.Now().UTC()
	err := r.DB.Where("session_hash = ? AND revoked_at IS NULL AND expires_at > ?", hash, now).First(&s).Error
	if err != nil {
		return nil, err
	}
	return &s, nil
}

func (r *Repository) ListUserSessions(userID int64) ([]model.UserSession, error) {
	var sessions []model.UserSession
	err := r.DB.Where("user_id = ?", userID).Order("created_at DESC").Limit(50).Find(&sessions).Error
	return sessions, err
}

func (r *Repository) RevokeSessionByHash(hash string) error {
	now := time.Now().UTC()
	return r.DB.Model(&model.UserSession{}).Where("session_hash = ? AND revoked_at IS NULL", hash).Update("revoked_at", &now).Error
}

func (r *Repository) RevokeSessionByID(userID, sessionID int64) (int64, error) {
	now := time.Now().UTC()
	res := r.DB.Model(&model.UserSession{}).
		Where("id = ? AND user_id = ? AND revoked_at IS NULL", sessionID, userID).
		Update("revoked_at", &now)
	return res.RowsAffected, res.Error
}

// Public Keys
func (r *Repository) CreatePublicKey(pk *model.PublicKey) error {
	return r.DB.Create(pk).Error
}

func (r *Repository) ListPublicKeys(ownerUserID *int64, statusFilter, query string) ([]model.PublicKey, error) {
	var keys []model.PublicKey
	tx := r.DB.Preload("User").Model(&model.PublicKey{})
	if ownerUserID != nil {
		tx = tx.Where("user_id = ?", *ownerUserID)
	}
	if statusFilter != "" {
		tx = tx.Where("status = ?", strings.ToUpper(statusFilter))
	}
	if q := strings.TrimSpace(query); q != "" {
		like := "%" + strings.ToLower(q) + "%"
		tx = tx.Where("LOWER(key_name) LIKE ? OR LOWER(fingerprint_sha256) LIKE ?", like, like)
	}
	err := tx.Order("created_at DESC").Find(&keys).Error
	return keys, err
}

func (r *Repository) FindPublicKeyByID(id int64) (*model.PublicKey, error) {
	var pk model.PublicKey
	if err := r.DB.Preload("User").First(&pk, id).Error; err != nil {
		return nil, err
	}
	return &pk, nil
}

func (r *Repository) FindPublicKeyByFingerprint(fp string) (*model.PublicKey, error) {
	var pk model.PublicKey
	if err := r.DB.Preload("User").Where("LOWER(fingerprint_sha256) = ?", strings.ToLower(strings.TrimSpace(fp))).First(&pk).Error; err != nil {
		return nil, err
	}
	return &pk, nil
}

func (r *Repository) RevokePublicKey(id, ownerID int64) (*model.PublicKey, error) {
	pk, err := r.FindPublicKeyByID(id)
	if err != nil {
		return nil, err
	}
	if pk.UserID != ownerID {
		return nil, gorm.ErrRecordNotFound
	}
	if pk.Status == model.PublicKeyStatusRevoked {
		return pk, nil
	}
	now := time.Now().UTC()
	if err := r.DB.Model(pk).Updates(map[string]any{
		"status":     model.PublicKeyStatusRevoked,
		"revoked_at": &now,
	}).Error; err != nil {
		return nil, err
	}
	pk.Status = model.PublicKeyStatusRevoked
	pk.RevokedAt = &now
	return pk, nil
}

// Signatures
func (r *Repository) CreateSignatureRecord(rec *model.SignatureRecord) error {
	return r.DB.Create(rec).Error
}

func (r *Repository) ListSignatureRecords(userID int64, limit, offset int) ([]model.SignatureRecord, int64, error) {
	var total int64
	tx := r.DB.Model(&model.SignatureRecord{}).Where("signer_user_id = ?", userID)
	if err := tx.Count(&total).Error; err != nil {
		return nil, 0, err
	}
	var records []model.SignatureRecord
	err := r.DB.Preload("PublicKey").Where("signer_user_id = ?", userID).
		Order("created_at DESC").Limit(limit).Offset(offset).Find(&records).Error
	return records, total, err
}

func (r *Repository) FindSignatureRecordByID(id, userID int64) (*model.SignatureRecord, error) {
	var rec model.SignatureRecord
	if err := r.DB.Preload("PublicKey").Where("id = ? AND signer_user_id = ?", id, userID).First(&rec).Error; err != nil {
		return nil, err
	}
	return &rec, nil
}

// Verifications
func (r *Repository) CreateVerificationRecord(rec *model.VerificationRecord) error {
	return r.DB.Create(rec).Error
}

func (r *Repository) ListVerificationRecords(userID int64, limit, offset int) ([]model.VerificationRecord, int64, error) {
	var total int64
	tx := r.DB.Model(&model.VerificationRecord{}).Where("verifier_user_id = ?", userID)
	if err := tx.Count(&total).Error; err != nil {
		return nil, 0, err
	}
	var records []model.VerificationRecord
	err := r.DB.Preload("PublicKey").Where("verifier_user_id = ?", userID).
		Order("verified_at DESC").Limit(limit).Offset(offset).Find(&records).Error
	return records, total, err
}

func (r *Repository) FindVerificationRecordByID(id, userID int64) (*model.VerificationRecord, error) {
	var rec model.VerificationRecord
	if err := r.DB.Preload("PublicKey").Where("id = ? AND verifier_user_id = ?", id, userID).First(&rec).Error; err != nil {
		return nil, err
	}
	return &rec, nil
}

// Audit Logs
func (r *Repository) CreateAuditLog(actorUserID *int64, action, targetType, targetID string, details map[string]any) error {
	var raw json.RawMessage
	if details != nil {
		b, err := json.Marshal(details)
		if err == nil {
			raw = b
		}
	}
	return r.DB.Create(&model.AuditLog{
		ActorUserID: actorUserID,
		Action:      action,
		TargetType:  targetType,
		TargetID:    targetID,
		Details:     raw,
	}).Error
}

func (r *Repository) ListAuditLogs(userID int64, actionFilter, search string, limit, offset int) ([]model.AuditLog, int64, error) {
	tx := r.DB.Model(&model.AuditLog{}).Where("actor_user_id = ?", userID)
	if actionFilter != "" && strings.ToUpper(actionFilter) != "ALL" {
		tx = tx.Where("action = ?", strings.ToUpper(actionFilter))
	}
	if s := strings.TrimSpace(search); s != "" {
		like := "%" + strings.ToLower(s) + "%"
		tx = tx.Where("LOWER(action) LIKE ? OR LOWER(target_type) LIKE ? OR LOWER(target_id) LIKE ? OR LOWER(details) LIKE ?", like, like, like, like)
	}
	var total int64
	if err := tx.Count(&total).Error; err != nil {
		return nil, 0, err
	}
	var logs []model.AuditLog
	err := tx.Order("created_at DESC").Limit(limit).Offset(offset).Find(&logs).Error
	return logs, total, err
}

// Dashboard Summary
type DashboardSummary struct {
	DocumentsSigned         int64            `json:"documents_signed"`
	SuccessfulVerifications int64            `json:"successful_verifications"`
	TotalVerifications      int64            `json:"total_verifications"`
	ActivePublicKeys        int64            `json:"active_public_keys"`
	RevokedPublicKeys       int64            `json:"revoked_public_keys"`
	TotalActivities         int64            `json:"total_activities"`
	RecentActivities        []model.AuditLog `json:"recent_activities"`
}

func (r *Repository) GetDashboardSummary(userID int64) (*DashboardSummary, error) {
	summary := &DashboardSummary{}

	if err := r.DB.Model(&model.SignatureRecord{}).Where("signer_user_id = ?", userID).Count(&summary.DocumentsSigned).Error; err != nil {
		return nil, err
	}
	if err := r.DB.Model(&model.VerificationRecord{}).Where("verifier_user_id = ?", userID).Count(&summary.TotalVerifications).Error; err != nil {
		return nil, err
	}
	if err := r.DB.Model(&model.VerificationRecord{}).Where("verifier_user_id = ? AND result = ?", userID, model.VerificationValid).Count(&summary.SuccessfulVerifications).Error; err != nil {
		return nil, err
	}
	if err := r.DB.Model(&model.PublicKey{}).Where("user_id = ? AND status = ?", userID, model.PublicKeyStatusActive).Count(&summary.ActivePublicKeys).Error; err != nil {
		return nil, err
	}
	if err := r.DB.Model(&model.PublicKey{}).Where("user_id = ? AND status = ?", userID, model.PublicKeyStatusRevoked).Count(&summary.RevokedPublicKeys).Error; err != nil {
		return nil, err
	}
	if err := r.DB.Model(&model.AuditLog{}).Where("actor_user_id = ?", userID).Count(&summary.TotalActivities).Error; err != nil {
		return nil, err
	}

	var recent []model.AuditLog
	if err := r.DB.Where("actor_user_id = ?", userID).Order("created_at DESC").Limit(8).Find(&recent).Error; err != nil {
		return nil, err
	}
	summary.RecentActivities = recent
	return summary, nil
}

package service

import (
	"crypto/rand"
	"crypto/sha256"
	"encoding/hex"
	"errors"
	"net/mail"
	"strconv"
	"strings"
	"time"

	"github.com/lysonmnk/securesign/backend/internal/model"
	"github.com/lysonmnk/securesign/backend/internal/repository"
	"golang.org/x/crypto/bcrypt"
	"gorm.io/gorm"
)

var (
	ErrInvalidInput       = errors.New("invalid input")
	ErrEmailTaken         = errors.New("email already registered")
	ErrInvalidCredentials = errors.New("invalid email or password")
	ErrUnauthorized       = errors.New("unauthorized")
	ErrNotFound           = errors.New("resource not found")
	ErrForbidden          = errors.New("forbidden")
	ErrPrivateKeyRejected = errors.New("private key material is forbidden on the backend")
	ErrDuplicateResource  = errors.New("resource already exists")
)

type AuthService struct {
	repo       *repository.Repository
	sessionTTL time.Duration
}

func NewAuthService(repo *repository.Repository, sessionTTLHours int) *AuthService {
	return &AuthService{
		repo:       repo,
		sessionTTL: time.Duration(sessionTTLHours) * time.Hour,
	}
}

func (s *AuthService) Register(fullName, email, password string) (*model.User, string, error) {
	fullName = strings.TrimSpace(fullName)
	email = strings.ToLower(strings.TrimSpace(email))

	if len(fullName) < 2 || len(fullName) > 150 {
		return nil, "", ErrInvalidInput
	}
	if _, err := mail.ParseAddress(email); err != nil || len(email) > 191 {
		return nil, "", ErrInvalidInput
	}
	if len(password) < 8 || len(password) > 128 {
		return nil, "", ErrInvalidInput
	}

	if existing, err := s.repo.FindUserByEmail(email); err == nil && existing != nil {
		return nil, "", ErrEmailTaken
	}

	hash, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	if err != nil {
		return nil, "", err
	}

	user := &model.User{
		FullName:      fullName,
		Email:         email,
		PasswordHash:  string(hash),
		AccountStatus: model.AccountStatusActive,
	}
	if err := s.repo.CreateUser(user); err != nil {
		return nil, "", err
	}

	token, err := s.issueSession(user.ID)
	if err != nil {
		return nil, "", err
	}

	_ = s.repo.CreateAuditLog(&user.ID, "USER_REGISTERED", "user", strconv.FormatInt(user.ID, 10), map[string]any{
		"email": user.Email,
	})

	return user, token, nil
}

func (s *AuthService) Login(email, password string) (*model.User, string, error) {
	email = strings.ToLower(strings.TrimSpace(email))
	if email == "" || password == "" {
		return nil, "", ErrInvalidCredentials
	}

	user, err := s.repo.FindUserByEmail(email)
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, "", ErrInvalidCredentials
		}
		return nil, "", err
	}

	if user.AccountStatus != model.AccountStatusActive {
		return nil, "", ErrForbidden
	}

	if err := bcrypt.CompareHashAndPassword([]byte(user.PasswordHash), []byte(password)); err != nil {
		return nil, "", ErrInvalidCredentials
	}

	token, err := s.issueSession(user.ID)
	if err != nil {
		return nil, "", err
	}

	_ = s.repo.CreateAuditLog(&user.ID, "USER_LOGGED_IN", "user", strconv.FormatInt(user.ID, 10), nil)
	return user, token, nil
}

func (s *AuthService) AuthenticateToken(rawToken string) (*model.User, *model.UserSession, error) {
	if rawToken == "" {
		return nil, nil, ErrUnauthorized
	}
	sessionHash := HashSessionToken(rawToken)
	session, err := s.repo.FindActiveSessionByHash(sessionHash)
	if err != nil {
		return nil, nil, ErrUnauthorized
	}
	user, err := s.repo.FindUserByID(session.UserID)
	if err != nil || user.AccountStatus != model.AccountStatusActive {
		return nil, nil, ErrUnauthorized
	}
	return user, session, nil
}

func (s *AuthService) Logout(rawToken string, userID int64) error {
	if rawToken == "" {
		return nil
	}
	err := s.repo.RevokeSessionByHash(HashSessionToken(rawToken))
	if err == nil {
		_ = s.repo.CreateAuditLog(&userID, "USER_LOGGED_OUT", "user", strconv.FormatInt(userID, 10), nil)
	}
	return err
}

func (s *AuthService) UpdateProfile(userID int64, fullName string) (*model.User, error) {
	fullName = strings.TrimSpace(fullName)
	if len(fullName) < 2 || len(fullName) > 150 {
		return nil, ErrInvalidInput
	}
	u, err := s.repo.UpdateUserFullName(userID, fullName)
	if err != nil {
		return nil, err
	}
	_ = s.repo.CreateAuditLog(&userID, "PROFILE_UPDATED", "user", strconv.FormatInt(userID, 10), map[string]any{
		"full_name": fullName,
	})
	return u, nil
}

func (s *AuthService) ListSessions(userID int64) ([]model.UserSession, error) {
	return s.repo.ListUserSessions(userID)
}

func (s *AuthService) RevokeSession(userID, sessionID int64) error {
	affected, err := s.repo.RevokeSessionByID(userID, sessionID)
	if err != nil {
		return err
	}
	if affected == 0 {
		return ErrNotFound
	}
	_ = s.repo.CreateAuditLog(&userID, "SESSION_REVOKED", "user_session", strconv.FormatInt(sessionID, 10), nil)
	return nil
}

func (s *AuthService) issueSession(userID int64) (string, error) {
	buf := make([]byte, 32)
	if _, err := rand.Read(buf); err != nil {
		return "", err
	}
	rawToken := hex.EncodeToString(buf)
	session := &model.UserSession{
		UserID:      userID,
		SessionHash: HashSessionToken(rawToken),
		ExpiresAt:   time.Now().UTC().Add(s.sessionTTL),
	}
	if err := s.repo.CreateSession(session); err != nil {
		return "", err
	}
	return rawToken, nil
}

func HashSessionToken(rawToken string) string {
	sum := sha256.Sum256([]byte(rawToken))
	return hex.EncodeToString(sum[:])
}

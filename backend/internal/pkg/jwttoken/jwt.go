package jwttoken

import (
	"errors"
	"fmt"
	"time"

	"github.com/golang-jwt/jwt/v5"
	"github.com/google/uuid"
	"github.com/kraftedhq/build-crm/crm/config"
)

// ENUM(access,refresh)
type Purpose uint8

type JWTokenData struct {
	Token     string
	Purpose   Purpose
	Audience  string
	UserID    uuid.UUID
	ExpiresAt time.Time
}

type jwtokenManager struct {
	signingKey string
}

type JWTokenManager interface {
	GenerateJWToken(JWTokenData) (JWTokenData, error)
	ParseJWToken(string) (JWTokenData, error)
	GeneratePasswordResetToken(JWTokenData) (JWTokenData, error)
	ParsePasswordResetToken(string) (JWTokenData, error)
}

func New(cfg *config.Config) JWTokenManager {
	return &jwtokenManager{
		signingKey: cfg.Auth.JWT.Key,
	}
}

func (t *jwtokenManager) GenerateJWToken(data JWTokenData) (JWTokenData, error) {
	expiresAt := time.Now().Add(time.Hour * 168)
	claims := jwt.MapClaims{
		"signer": "crm",
		"id":     data.UserID.String(),
		"aud":    "crm",
		"exp":    expiresAt.Unix(),
	}
	jwtoken := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)

	token, err := jwtoken.SignedString([]byte(t.signingKey))
	if err != nil {
		return JWTokenData{}, fmt.Errorf("GenerateJWToken/SignedString: sign jwtoken failed: %w", err)
	}

	data.Token = token
	data.ExpiresAt = expiresAt

	return data, nil
}

func (t *jwtokenManager) ParseJWToken(rawToken string) (JWTokenData, error) {
	parsedJWToken, err := jwt.Parse(rawToken, func(token *jwt.Token) (any, error) {
		if token.Method != jwt.SigningMethodHS256 {
			return nil, fmt.Errorf("ParseJWToken/Parse: unexpected signing method: %v", token.Method.Alg())
		}

		return []byte(t.signingKey), nil
	})
	if err != nil {
		return JWTokenData{}, fmt.Errorf("ParseJWToken/Parse: parse JWToken failed: %w", err)
	}

	if !parsedJWToken.Valid {
		return JWTokenData{}, errors.New("ParseJWToken/Parse: invalid JWT token")
	}

	claims, ok := parsedJWToken.Claims.(jwt.MapClaims)
	if !ok {
		return JWTokenData{}, errors.New("ParseJWToken/parsedJWToken.Claims: invalid JWT claims")
	}

	id, ok := claims["id"].(string)
	if !ok || id == "" {
		return JWTokenData{}, errors.New("user_id does not exist")
	}

	audience, err := claims.GetAudience()
	if err != nil || len(audience) != 1 || audience[0] != "crm" {
		return JWTokenData{}, errors.New("incorrect audience")
	}

	expiresAt, err := claims.GetExpirationTime()
	if err != nil || expiresAt == nil {
		return JWTokenData{}, errors.New("ParseJWToken/parseJWTokenClaim/exp: expiration date not found")
	}

	userID, err := uuid.Parse(id)
	if err != nil {
		return JWTokenData{}, fmt.Errorf("ParseJWToken: invalid user_id: %w", err)
	}

	return JWTokenData{
		UserID:    userID,
		ExpiresAt: expiresAt.Time,
	}, nil
}

func (t *jwtokenManager) GeneratePasswordResetToken(data JWTokenData) (JWTokenData, error) {
	expiresAt := time.Now().Add(time.Hour)
	claims := jwt.MapClaims{
		"signer":  "crm",
		"id":      data.UserID.String(),
		"aud":     "crm",
		"purpose": "password_reset",
		"exp":     expiresAt.Unix(),
	}

	jwtoken := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)

	token, err := jwtoken.SignedString([]byte(t.signingKey))
	if err != nil {
		return JWTokenData{}, fmt.Errorf("GeneratePasswordResetToken/SignedString: %w", err)
	}

	data.Token = token
	data.ExpiresAt = expiresAt

	return data, nil
}

func (t *jwtokenManager) ParsePasswordResetToken(rawToken string) (JWTokenData, error) {
	parsed, err := jwt.Parse(rawToken, func(token *jwt.Token) (any, error) {
		if token.Method != jwt.SigningMethodHS256 {
			return nil, fmt.Errorf("ParsePasswordResetToken: unexpected signing method: %v", token.Method.Alg())
		}

		return []byte(t.signingKey), nil
	})
	if err != nil {
		return JWTokenData{}, fmt.Errorf("ParsePasswordResetToken/Parse: %w", err)
	}

	if !parsed.Valid {
		return JWTokenData{}, errors.New("ParsePasswordResetToken: invalid JWT token")
	}

	claims, ok := parsed.Claims.(jwt.MapClaims)
	if !ok {
		return JWTokenData{}, errors.New("ParsePasswordResetToken: invalid claims")
	}

	purpose, ok := claims["purpose"].(string)
	if !ok || purpose != "password_reset" {
		return JWTokenData{}, errors.New("ParsePasswordResetToken: invalid token purpose")
	}

	expiresAt, err := claims.GetExpirationTime()
	if err != nil || expiresAt == nil {
		return JWTokenData{}, errors.New("ParsePasswordResetToken: expiration date not found")
	}

	id, ok := claims["id"].(string)
	if !ok || id == "" {
		return JWTokenData{}, errors.New("ParsePasswordResetToken: user_id not found")
	}

	userID, err := uuid.Parse(id)
	if err != nil {
		return JWTokenData{}, fmt.Errorf("ParsePasswordResetToken: invalid user_id: %w", err)
	}

	return JWTokenData{
		UserID:    userID,
		ExpiresAt: expiresAt.Time,
	}, nil
}

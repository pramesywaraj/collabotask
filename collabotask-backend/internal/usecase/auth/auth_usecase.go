package auth

import (
	"regexp"

	"collabotask/internal/domain/repository"

	"github.com/google/uuid"
)

const (
	minPasswordLen = 8
	maxNameLen     = 255 // users.name and users.email are varchar(255)
	maxEmailLen    = 255
	// bcrypt's own limit, counted in bytes (SRS UC-01, ADR-064 §3).
	maxPasswordBytes = 72
)

var emailRegex = regexp.MustCompile(`^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$`)

type PasswordHasher interface {
	Hash(password string) (string, error)
	Check(password, hash string) bool
}

type TokenGenerator interface {
	Generate(userID uuid.UUID, role string) (string, error)
}

type AuthUseCase struct {
	userRepo repository.UserRepository
	hasher   PasswordHasher
	tokens   TokenGenerator
}

func NewAuthUseCase(
	userRepo repository.UserRepository,
	hasher PasswordHasher,
	tokens TokenGenerator,
) *AuthUseCase {
	return &AuthUseCase{
		userRepo: userRepo,
		hasher:   hasher,
		tokens:   tokens,
	}
}

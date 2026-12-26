package auth

import (
	"collabotask/internal/domain"
	"fmt"
	"strings"
	"unicode/utf8"
)

func normalizeEmail(email string) string {
	return strings.TrimSpace(strings.ToLower(email))
}

func ValidateLoginInput(input LoginInput) error {
	if input.Email == "" {
		return fmt.Errorf("%w: email is required", domain.ErrInvalidInput)
	}
	if input.Password == "" {
		return fmt.Errorf("%w: password is required", domain.ErrInvalidInput)
	}
	return nil
}

func ValidateRegisterInput(input RegisterInput) error {
	if input.Email == "" {
		return fmt.Errorf("%w: email is required", domain.ErrInvalidInput)
	}
	if !emailRegex.MatchString(input.Email) {
		return fmt.Errorf("%w: invalid email format", domain.ErrInvalidInput)
	}
	if len(input.Email) > maxEmailLen { // the regex allows ASCII only: bytes are characters
		return fmt.Errorf("%w: email must be at most %d characters", domain.ErrInvalidInput, maxEmailLen)
	}
	name := strings.TrimSpace(input.Name)
	if name == "" {
		return fmt.Errorf("%w: name is required", domain.ErrInvalidInput)
	}
	if utf8.RuneCountInString(name) > maxNameLen {
		return fmt.Errorf("%w: name must be at most %d characters", domain.ErrInvalidInput, maxNameLen)
	}
	// Before the rules, so a too-long password always gets this error (bcrypt refuses it anyway).
	if len(input.Password) > maxPasswordBytes {
		return domain.ErrPasswordTooLong
	}
	if !CheckPasswordRules(input.Password).AllMet() {
		return domain.ErrWeakPassword
	}
	return nil
}

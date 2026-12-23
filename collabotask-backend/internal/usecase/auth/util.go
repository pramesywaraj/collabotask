package auth

import (
	"collabotask/internal/domain"
	"fmt"
	"strings"
)

func normalizeEmail(email string) string {
	return strings.TrimSpace(strings.ToLower(email))
}

func ValidateLoginInput(input LoginInput) error {
	if input.Email == "" {
		return fmt.Errorf("email is required")
	}
	if input.Password == "" {
		return fmt.Errorf("password is required")
	}
	return nil
}

func ValidateRegisterInput(input RegisterInput) error {
	if input.Email == "" {
		return fmt.Errorf("email is required")
	}
	if !emailRegex.MatchString(input.Email) {
		return fmt.Errorf("invalid email format")
	}
	name := strings.TrimSpace(input.Name)
	if name == "" {
		return fmt.Errorf("name is required")
	}
	if len(name) > 255 {
		return fmt.Errorf("name must be at most 255 characters")
	}
	if len(input.Password) < minPasswordLen {
		return fmt.Errorf("password must be at least %d characters", minPasswordLen)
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

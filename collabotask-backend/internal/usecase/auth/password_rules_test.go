package auth_test

import (
	"encoding/json"
	"errors"
	"fmt"
	"os"
	"strings"
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"collabotask/internal/domain"
	"collabotask/internal/usecase/auth"
)

// The same file the frontend's password-rules test reads (ADR-065 §8). A case that
// fails here but passes there is drift: fix the code that disagrees with the SRS.
const passwordRuleCases = "../../../../docs/spesifications/001-password-rule-cases.json"

type passwordRuleCasesFile struct {
	Rules []struct {
		Password string `json:"password"`
		Length   bool   `json:"length"`
		Upper    bool   `json:"upper"`
		Lower    bool   `json:"lower"`
		Number   bool   `json:"number"`
		Symbol   bool   `json:"symbol"`
	} `json:"rules"`
	Limit []struct {
		Unit    string `json:"unit"`
		Times   int    `json:"times"`
		TooLong bool   `json:"tooLong"`
	} `json:"limit"`
}

func loadPasswordRuleCases(t *testing.T) passwordRuleCasesFile {
	t.Helper()
	raw, err := os.ReadFile(passwordRuleCases)
	require.NoError(t, err)
	var f passwordRuleCasesFile
	require.NoError(t, json.Unmarshal(raw, &f))
	require.NotEmpty(t, f.Rules)
	require.NotEmpty(t, f.Limit)
	return f
}

func TestCheckPasswordRules_SharedCases(t *testing.T) {
	for _, c := range loadPasswordRuleCases(t).Rules {
		t.Run(c.Password, func(t *testing.T) {
			want := auth.PasswordRules{Length: c.Length, Upper: c.Upper, Lower: c.Lower, Number: c.Number, Symbol: c.Symbol}
			assert.Equal(t, want, auth.CheckPasswordRules(c.Password))
		})
	}
}

func TestValidateRegisterInput_PasswordLimit_SharedCases(t *testing.T) {
	for _, c := range loadPasswordRuleCases(t).Limit {
		password := strings.Repeat(c.Unit, c.Times)
		t.Run(fmt.Sprintf("%q×%d", c.Unit, c.Times), func(t *testing.T) {
			err := auth.ValidateRegisterInput(auth.RegisterInput{Email: "alice@example.com", Name: "Alice", Password: password})
			assert.Equal(t, c.TooLong, errors.Is(err, domain.ErrPasswordTooLong), "len=%d bytes, err=%v", len(password), err)
		})
	}
}

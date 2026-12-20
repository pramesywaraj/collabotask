package auth

import (
	"unicode"
	"unicode/utf8"
)

// PasswordRules holds the five SRS UC-01 checks. The browser's checkPasswordRules
// must give the same answers; both are tested on docs/spesifications/001-password-rule-cases.json.
type PasswordRules struct {
	Length, Upper, Lower, Number, Symbol bool
}

func (r PasswordRules) AllMet() bool {
	return r.Length && r.Upper && r.Lower && r.Number && r.Symbol
}

func CheckPasswordRules(password string) PasswordRules {
	r := PasswordRules{Length: utf8.RuneCountInString(password) >= minPasswordLen}
	for _, c := range password {
		switch {
		case unicode.IsUpper(c):
			r.Upper = true
		case unicode.IsLower(c):
			r.Lower = true
		case unicode.IsDigit(c):
			r.Number = true
		case !unicode.IsLetter(c) && !unicode.IsSpace(c):
			r.Symbol = true
		}
	}
	return r
}

package errors_test

import (
	"net/http"
	"testing"

	"github.com/stretchr/testify/assert"

	apperrors "collabotask/internal/delivery/http/errors"
	"collabotask/internal/domain"
)

func TestMapDomainError_InputErrorsAre400(t *testing.T) {
	for _, err := range []error{domain.ErrInvalidInput, domain.ErrWeakPassword, domain.ErrPasswordTooLong} {
		t.Run(err.Error(), func(t *testing.T) {
			got := apperrors.MapDomainError(err)
			assert.Equal(t, http.StatusBadRequest, got.StatusCode)
			assert.Equal(t, apperrors.ErrCodeValidation, got.Code)
		})
	}
}

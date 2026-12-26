package helper_test

import (
	"bytes"
	"context"
	"errors"
	"fmt"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/gin-gonic/gin"
	"github.com/rs/zerolog"
	"github.com/rs/zerolog/log"
	"github.com/stretchr/testify/assert"

	"collabotask/internal/delivery/http/helper"
	"collabotask/internal/domain"
)

// Not parallel: it swaps the global logger.
func TestHandleUseCaseError_500_HidesTheDetailAndLogsIt(t *testing.T) {
	var logged bytes.Buffer
	old := log.Logger
	log.Logger = zerolog.New(&logged)
	defer func() { log.Logger = old }()

	respond := func(err error) *httptest.ResponseRecorder {
		w := httptest.NewRecorder()
		c, _ := gin.CreateTestContext(w)
		c.Request = httptest.NewRequest(http.MethodPost, "/api/v1/auth/register", nil)
		helper.HandleUseCaseError(c, err)
		return w
	}

	w := respond(fmt.Errorf("failed to check email: %w", errors.New("dial host=db")))
	assert.Equal(t, http.StatusInternalServerError, w.Code)
	assert.Contains(t, w.Body.String(), "Internal server error")
	assert.NotContains(t, w.Body.String(), "host=db")
	assert.Contains(t, logged.String(), "host=db")
	assert.Contains(t, logged.String(), "/api/v1/auth/register")

	logged.Reset()
	w = respond(domain.ErrEmailAlreadyExists)
	assert.Equal(t, http.StatusConflict, w.Code)
	assert.Contains(t, w.Body.String(), "email already exists")
	assert.Empty(t, logged.String(), "an expected error is not logged")

	logged.Reset()
	w = respond(fmt.Errorf("failed to get user: %w", context.Canceled))
	assert.Equal(t, http.StatusInternalServerError, w.Code)
	assert.Empty(t, logged.String(), "a cancelled request is not logged")

	logged.Reset()
	respond(fmt.Errorf("failed to get user: %w", context.DeadlineExceeded))
	assert.Contains(t, logged.String(), "context deadline exceeded", "a timeout is still logged")
}

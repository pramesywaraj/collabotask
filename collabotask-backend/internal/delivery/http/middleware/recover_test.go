package middleware_test

import (
	"bytes"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/gin-gonic/gin"
	"github.com/rs/zerolog"
	"github.com/stretchr/testify/assert"

	"collabotask/internal/delivery/http/middleware"
	"collabotask/pkg/logger"
)

func panickingHandler(*gin.Context) { panic("dial host=db") }

func TestRecover_AnswersAGeneric500AndLogsThePanic(t *testing.T) {
	var logged bytes.Buffer
	zl := zerolog.New(&logged)

	gin.SetMode(gin.TestMode)
	r := gin.New()
	r.Use(middleware.Recover(&logger.Logger{Logger: &zl}))
	r.GET("/boom", panickingHandler)

	w := httptest.NewRecorder()
	r.ServeHTTP(w, httptest.NewRequest(http.MethodGet, "/boom", nil))

	assert.Equal(t, http.StatusInternalServerError, w.Code)
	assert.Contains(t, w.Body.String(), "Internal server error")
	assert.NotContains(t, w.Body.String(), "host=db")

	assert.Contains(t, logged.String(), `"method":"GET"`)
	assert.Contains(t, logged.String(), `"path":"/boom"`)
	assert.Contains(t, logged.String(), "dial host=db")
	assert.Contains(t, logged.String(), "recover_test.go")
	// The test function is in this file too, so the file name alone doesn't prove the stack reaches the panic.
	assert.Contains(t, logged.String(), "panickingHandler")
}

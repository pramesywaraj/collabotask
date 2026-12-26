package middleware

import (
	"fmt"
	"net/http"
	"runtime/debug"

	apperrors "collabotask/internal/delivery/http/errors"
	"collabotask/internal/delivery/http/response"
	"collabotask/pkg/logger"

	"github.com/gin-gonic/gin"
)

func Recover(log *logger.Logger) gin.HandlerFunc {
	return func(c *gin.Context) {
		defer func() {
			if r := recover(); r != nil {
				log.WithFields(map[string]any{
					"method": c.Request.Method,
					"path":   c.Request.URL.Path,
					"stack":  string(debug.Stack()),
				}).ErrorWithErr("panic recovered", fmt.Errorf("%v", r))
				response.GenerateErrorResponse(c, apperrors.NewAppError(http.StatusInternalServerError, apperrors.ErrCodeInternal, "Internal server error"))
				c.Abort()
			}
		}()

		c.Next()
	}
}

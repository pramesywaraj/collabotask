package helper

import (
	apperrors "collabotask/internal/delivery/http/errors"
	"collabotask/internal/delivery/http/response"
	"context"
	"errors"
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/go-playground/validator/v10"
	"github.com/rs/zerolog/log"
)

func HandleUseCaseError(ctx *gin.Context, err error) {
	var validationErrs validator.ValidationErrors
	if errors.As(err, &validationErrs) {
		response.HandleValidationError(ctx, err)
		return
	}

	appErr := apperrors.MapDomainError(err)
	// A cancelled request is the client leaving (closed or reloaded tab), not a server fault.
	if appErr.StatusCode == http.StatusInternalServerError && !errors.Is(err, context.Canceled) {
		// The client gets no detail, so the log is the only place it is kept.
		log.Error().Err(err).
			Str("method", ctx.Request.Method).
			Str("path", ctx.Request.URL.Path).
			Msg("request failed")
	}
	response.GenerateErrorResponse(ctx, appErr)
}

package server

import (
	"context"
	"errors"
	"net/http"

	"github.com/go-chi/render"
	"github.com/kraftedhq/build-crm/crm"
	"go.opentelemetry.io/otel/trace"
	"go.uber.org/zap"
)

type personnelTitleHandler struct {
	repo crm.PersonnelTitleRepository
}

type personnelTitleRequest struct {
	GenericRequest
	Name string `json:"name"`
}

func (r *personnelTitleRequest) Validate() error {
	r.Name = sanitizeText(r.Name)
	return validateRequired("personnel title", r.Name)
}

// @Description List personnel titles.
// @Tags Personnel Titles
// @Produce json
// @Security ApiKeyAuth
// @Success 200 {object} personnelTitleListResponse "Personnel titles fetched"
// @Failure 500 {object} APIStatus "Could not fetch personnel titles"
// @Router /v1/personnel-titles/ [get]
func (h *personnelTitleHandler) listAll(
	ctx context.Context,
	_ trace.Span,
	logger *zap.Logger,
	_ http.ResponseWriter,
	_ *http.Request,
) (render.Renderer, Status) {
	titles, err := h.repo.ListAll(ctx)
	if err != nil {
		logger.Error("could not fetch personnel titles", zap.Error(err))
		return newAPIStatus(http.StatusInternalServerError, "could not fetch personnel titles"), StatusFailed
	}

	return personnelTitleListResponse{
		PersonnelTitles: titles,
		APIStatus:       newAPIStatus(http.StatusOK, "personnel titles fetched"),
	}, StatusSuccess
}

// @Description Create a personnel title.
// @Tags Personnel Titles
// @Accept json
// @Produce json
// @Security ApiKeyAuth
// @Param title body personnelTitleRequest true "Personnel title"
// @Success 201 {object} personnelTitleResponse "Personnel title created"
// @Failure 400 {object} APIStatus "Invalid request body"
// @Failure 409 {object} APIStatus "Personnel title already exists"
// @Failure 500 {object} APIStatus "Could not create personnel title"
// @Router /v1/personnel-titles/ [post]
func (h *personnelTitleHandler) create(
	ctx context.Context,
	_ trace.Span,
	logger *zap.Logger,
	_ http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	request := new(personnelTitleRequest)
	if err := render.Bind(r, request); err != nil {
		logger.Error("invalid personnel title request", zap.Error(err))
		return newAPIStatus(http.StatusBadRequest, "invalid request body"), StatusFailed
	}

	if err := request.Validate(); err != nil {
		return newAPIStatus(http.StatusBadRequest, err.Error()), StatusFailed
	}

	title, err := h.repo.Create(ctx, &crm.PersonnelTitle{Name: request.Name})
	if err != nil {
		if errors.Is(err, crm.ErrPersonnelTitleExists) {
			return newAPIStatus(http.StatusConflict, err.Error()), StatusFailed
		}

		logger.Error("could not create personnel title", zap.Error(err))

		return newAPIStatus(http.StatusInternalServerError, "could not create personnel title"), StatusFailed
	}

	return personnelTitleResponse{
		PersonnelTitle: title,
		APIStatus:      newAPIStatus(http.StatusCreated, "personnel title created"),
	}, StatusSuccess
}

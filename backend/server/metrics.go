package server

import (
	"context"
	"net/http"

	"github.com/go-chi/render"
	"github.com/kraftedhq/build-crm/crm"
	"go.opentelemetry.io/otel/trace"
	"go.uber.org/zap"
)

type metricsHandler struct {
	repo crm.DashboardMetricsRepository
}

type dashboardMetricsResponse struct {
	Data crm.DashboardMetrics `json:"data"`
	APIStatus
}

// @Description Fetch aggregate metrics for the dashboard.
// @Tags Dashboard
// @Produce json
// @Security ApiKeyAuth
// @Success 200 {object} dashboardMetricsResponse "Dashboard metrics fetched"
// @Failure 401 {object} APIStatus "Unauthorized"
// @Failure 500 {object} APIStatus "Could not fetch dashboard metrics"
// @Router /v1/metrics [get]
func (h *metricsHandler) getDashboardMetrics(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	metrics, err := h.repo.GetDashboardMetrics(ctx)
	if err != nil {
		logger.Error("could not fetch dashboard metrics", zap.Error(err))
		return newAPIStatus(http.StatusInternalServerError, "could not fetch dashboard metrics"), StatusFailed
	}

	return dashboardMetricsResponse{
		Data:      metrics,
		APIStatus: newAPIStatus(http.StatusOK, "dashboard metrics fetched"),
	}, StatusSuccess
}

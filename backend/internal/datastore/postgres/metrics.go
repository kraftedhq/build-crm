package postgres

import (
	"context"

	"github.com/kraftedhq/build-crm/crm"
	"github.com/uptrace/bun"
)

type dashboardMetricsRepo struct {
	inner *bun.DB
}

func NewDashboardMetricsRepository(db *bun.DB) crm.DashboardMetricsRepository {
	return &dashboardMetricsRepo{
		inner: db,
	}
}

func (r *dashboardMetricsRepo) GetDashboardMetrics(
	ctx context.Context,
) (crm.DashboardMetrics, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	var metrics crm.DashboardMetrics

	err := r.inner.NewRaw(`
		SELECT
			(SELECT COUNT(*) FROM quotations WHERE deleted_at IS NULL AND status = 'DRAFT') AS draft_quotations,
			0::bigint AS pending_review_quotations,
			0::bigint AS deposit_required_quotations,
			0::bigint AS pending_approval_quotations,
			(SELECT COUNT(*) FROM warehouses WHERE deleted_at IS NULL) AS warehouses,
			(SELECT COUNT(*) FROM departments WHERE deleted_at IS NULL) AS departments,
			(SELECT COUNT(*) FROM customers WHERE deleted_at IS NULL) AS customers,
			(SELECT COUNT(*) FROM suppliers WHERE deleted_at IS NULL) AS suppliers,
			(SELECT COUNT(*) FROM materials WHERE deleted_at IS NULL) AS materials,
			(SELECT COUNT(*) FROM bids WHERE deleted_at IS NULL) AS bids,
			(SELECT COUNT(*) FROM requisitions WHERE deleted_at IS NULL) AS requisitions,
			(SELECT COUNT(*) FROM purchase_orders WHERE deleted_at IS NULL) AS purchase_orders,
			(SELECT COUNT(*) FROM subcontracts WHERE deleted_at IS NULL) AS subcontracts,
			(SELECT COUNT(*) FROM payroll WHERE deleted_at IS NULL) AS payroll,
			(SELECT COUNT(*) FROM inventory_items WHERE deleted_at IS NULL) AS inventory_items,
			(SELECT COUNT(*) FROM stock_movements WHERE deleted_at IS NULL AND movement_type = 'IN') AS stock_in,
			(SELECT COUNT(*) FROM stock_movements WHERE deleted_at IS NULL AND movement_type = 'OUT') AS stock_out,
			(SELECT COUNT(*) FROM inventory_items WHERE deleted_at IS NULL AND quantity <= reorder_level) AS low_stock_items,
			(SELECT COUNT(*) FROM personnel WHERE deleted_at IS NULL) AS personnel,
			(SELECT COUNT(*) FROM personnel WHERE deleted_at IS NULL AND status = 'ACTIVE') AS active_personnel,
			(SELECT COUNT(*) FROM work_activities WHERE deleted_at IS NULL) AS work_activities,
			(SELECT COUNT(*) FROM work_activities WHERE deleted_at IS NULL AND stage = 'PLANNED') AS planned_activities,
			(SELECT COUNT(*) FROM work_activities WHERE deleted_at IS NULL AND stage = 'IN_PROGRESS') AS in_progress_activities
	`).Scan(ctx, &metrics)

	return metrics, err
}

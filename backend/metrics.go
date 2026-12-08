package crm

import "context"

type Metrics struct {
	Name string `json:"name"`
}

type DashboardMetrics struct {
	DraftQuotations           int64 `json:"draft_quotations"`
	PendingReviewQuotations   int64 `json:"pending_review_quotations"`
	DepositRequiredQuotations int64 `json:"deposit_required_quotations"`
	PendingApprovalQuotations int64 `json:"pending_approval_quotations"`
	Warehouses                int64 `json:"warehouses"`
	Departments               int64 `json:"departments"`
	Customers                 int64 `json:"customers"`
	Suppliers                 int64 `json:"suppliers"`
	Materials                 int64 `json:"materials"`
	Bids                      int64 `json:"bids"`
	Requisitions              int64 `json:"requisitions"`
	PurchaseOrders            int64 `json:"purchase_orders"`
	Subcontracts              int64 `json:"subcontracts"`
	Payroll                   int64 `json:"payroll"`
	InventoryItems            int64 `json:"inventory_items"`
	StockIn                   int64 `json:"stock_in"`
	StockOut                  int64 `json:"stock_out"`
	LowStockItems             int64 `json:"low_stock_items"`
	Personnel                 int64 `json:"personnel"`
	ActivePersonnel           int64 `json:"active_personnel"`
	WorkActivities            int64 `json:"work_activities"`
	PlannedActivities         int64 `json:"planned_activities"`
	InProgressActivities      int64 `json:"in_progress_activities"`
}

type DashboardMetricsRepository interface {
	GetDashboardMetrics(context.Context) (DashboardMetrics, error)
}

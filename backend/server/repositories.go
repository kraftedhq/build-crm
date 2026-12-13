package server

import (
	"net/http"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
	"github.com/kraftedhq/build-crm/crm"
)

type ResourceRepositories struct {
	User               crm.UserRepository
	EmailVerification  crm.EmailVerificationRepository
	Password           crm.PasswordRepository
	Customer           crm.CustomerRepository
	Material           crm.MaterialRepository
	Supplier           crm.SupplierRepository
	Personnel          crm.PersonnelRepository
	PersonnelTitle     crm.PersonnelTitleRepository
	Department         crm.DepartmentRepository
	Quotation          crm.QuotationRepository
	QuotationLine      crm.QuotationLineRepository
	WorkActivity       crm.WorkActivityRepository
	WorkActivityColumn crm.WorkActivityColumnRepository
	Warehouse          crm.WarehouseRepository
	InventoryItem      crm.InventoryItemRepository
	StockMovement      crm.StockMovementRepository
	MaterialAllocation crm.MaterialAllocationRepository
	Requisition        crm.RequisitionRepository
	PurchaseOrder      crm.PurchaseOrderRepository
	Bid                crm.BidRepository
	Project            crm.ProjectRepository
	Contract           crm.ContractRepository
	Payroll            crm.PayrollRepository
	DashboardMetrics   crm.DashboardMetricsRepository
}

func parseResourceID(r *http.Request) (uuid.UUID, error) {
	if ref := chi.URLParam(r, "reference"); ref != "" {
		return uuid.Parse(ref)
	}

	return uuid.Parse(chi.URLParam(r, "id"))
}

func pagingMeta(p crm.Paginator, total int64) meta {
	return meta{Paging: pagingInfo{Total: total, PerPage: p.PerPage, Page: p.Page}}
}

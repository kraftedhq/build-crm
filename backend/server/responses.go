package server

import (
	"fmt"
	"net/http"
	"time"

	"github.com/go-chi/render"
	"github.com/kraftedhq/build-crm/crm"
)

type GenericRequest struct{}

func (g GenericRequest) Bind(_ *http.Request) error { return nil }

type pagingInfo struct {
	Total   int64 `json:"total"    validate:"required"`
	PerPage int64 `json:"per_page" validate:"required"`
	Page    int64 `json:"page"     validate:"required"`
}

type meta struct {
	Paging pagingInfo `json:"paging" validate:"required"`
}

type APIStatus struct {
	statusCode int
	Message    string `json:"message" validate:"required"`
}

func (a APIStatus) Render(w http.ResponseWriter, r *http.Request) error {
	render.Status(r, a.statusCode)
	return nil
}

type APIError struct {
	APIStatus
}

func newAPIStatus(code int, s string, args ...any) APIStatus {
	if len(args) > 0 {
		s = fmt.Sprintf(s, args...)
	}

	return APIStatus{
		statusCode: code,
		Message:    s,
	}
}

type fetchUserResponse struct {
	User  User   `json:"user"`
	Token string `json:"token"`
	APIStatus
}

type userManagementListResponse struct {
	Data  []managedUserData `json:"data"`
	Total int64             `json:"total"`
	APIStatus
}

type userManagementResponse struct {
	Data managedUserData `json:"data"`
	APIStatus
}

type User struct {
	ID          string            `json:"id"`
	Username    string            `json:"username"`
	Email       string            `json:"email"`
	FullName    string            `json:"full_name"`
	Phone       string            `json:"phone"`
	CreatedAt   time.Time         `json:"created_at"`
	LastLoginAt time.Time         `json:"last_login_at"`
	Metadata    *crm.UserMetadata `json:"metadata"`
	RoleName    string            `json:"role_name"`
}

type UserResponse struct {
	User *crm.User `json:"user"`
	APIStatus
}

type deletedAPIResponse struct {
	APIStatus
}

type customerResponse struct {
	Customer *crm.Customer `json:"customer"`
	APIStatus
}

type customerListResponse struct {
	Customers []*crm.Customer `json:"customers"`
	Meta      meta            `json:"meta"`
	APIStatus
}

type materialResponse struct {
	Material *crm.Material `json:"material"`
	APIStatus
}

type materialListResponse struct {
	Materials []*crm.Material `json:"materials"`
	Meta      meta            `json:"meta"`
	APIStatus
}

type materialPrice struct {
	ID        string    `json:"id"`
	Number    string    `json:"number"`
	Name      string    `json:"name"`
	UnitCost  float64   `json:"unit_cost"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

type materialPriceListResponse struct {
	Data  []materialPrice `json:"data"`
	Total int64           `json:"total"`
	APIStatus
}

type supplierResponse struct {
	Supplier *crm.Supplier `json:"supplier"`
	APIStatus
}

type supplierListResponse struct {
	Suppliers []*crm.Supplier `json:"suppliers"`
	Meta      meta            `json:"meta"`
	APIStatus
}

type personnelResponse struct {
	Personnel *crm.Personnel `json:"personnel"`
	APIStatus
}

type personnelListResponse struct {
	Personnel []*crm.Personnel `json:"personnel"`
	Meta      meta             `json:"meta"`
	APIStatus
}

type personnelTitleResponse struct {
	PersonnelTitle *crm.PersonnelTitle `json:"personnel_title"`
	APIStatus
}

type personnelTitleListResponse struct {
	PersonnelTitles []*crm.PersonnelTitle `json:"personnel_titles"`
	APIStatus
}

type departmentResponse struct {
	Department *crm.Department `json:"department"`
	APIStatus
}

type departmentListResponse struct {
	Departments []*crm.Department `json:"departments"`
	Meta        meta              `json:"meta"`
	APIStatus
}

type quotationResponse struct {
	Quotation *crm.Quotation `json:"quotation"`
	APIStatus
}

type quotationListResponse struct {
	Quotations []*crm.Quotation `json:"quotations"`
	Meta       meta             `json:"meta"`
	APIStatus
}

type workActivityResponse struct {
	WorkActivity *crm.WorkActivity `json:"work_activity"`
	APIStatus
}

type workActivityListResponse struct {
	WorkActivities []*crm.WorkActivity `json:"work_activities"`
	Meta           meta                `json:"meta"`
	APIStatus
}

type projectResponse struct {
	Project *crm.Project `json:"project"`
	APIStatus
}

type projectListResponse struct {
	Projects []*crm.Project `json:"projects"`
	Meta     meta           `json:"meta"`
	APIStatus
}

type warehouseResponse struct {
	Warehouse *crm.Warehouse `json:"warehouse"`
	APIStatus
}

type warehouseListResponse struct {
	Warehouses []*crm.Warehouse `json:"warehouses"`
	Meta       meta             `json:"meta"`
	APIStatus
}

type inventoryItemListResponse struct {
	Data  []inventoryItemData `json:"data"`
	Total int64               `json:"total"`
	APIStatus
}

type inventoryItemResponse struct {
	Data inventoryItemData `json:"data"`
	APIStatus
}

type stockMovementResponse struct {
	Data *crm.StockMovement `json:"data"`
	APIStatus
}

type materialAllocationResponse struct {
	Data *crm.MaterialAllocation `json:"data"`
	APIStatus
}

type inventoryWarehouseListResponse struct {
	Data  []inventoryWarehouseData `json:"data"`
	Total int64                    `json:"total"`
	APIStatus
}

type inventoryMovementListResponse struct {
	Data  []inventoryMovementData `json:"data"`
	Total int64                   `json:"total"`
	APIStatus
}

type inventoryAllocationListResponse struct {
	Data  []inventoryAllocationData `json:"data"`
	Total int64                     `json:"total"`
	APIStatus
}

// Procurement module responses.
type requisitionResponse struct {
	Requisition *crm.Requisition `json:"requisition"`
	APIStatus
}

type requisitionListResponse struct {
	Requisitions []*crm.Requisition `json:"requisitions"`
	Meta         meta               `json:"meta"`
	APIStatus
}

type purchaseOrderResponse struct {
	PurchaseOrder *crm.PurchaseOrder `json:"purchase_order"`
	APIStatus
}

type purchaseOrderListResponse struct {
	PurchaseOrders []*crm.PurchaseOrder `json:"purchase_orders"`
	Meta           meta                 `json:"meta"`
	APIStatus
}

type bidResponse struct {
	Bid *crm.Bid `json:"bid"`
	APIStatus
}

type bidListResponse struct {
	Bids []*crm.Bid `json:"bids"`
	Meta meta       `json:"meta"`
	APIStatus
}

type contractResponse struct {
	Contract *crm.Contract `json:"contract"`
	APIStatus
}

type contractListResponse struct {
	Contracts []*crm.Contract `json:"contracts"`
	Meta      meta            `json:"meta"`
	APIStatus
}

type payrollResponse struct {
	Payroll *crm.Payroll `json:"payroll"`
	APIStatus
}

type payrollListResponse struct {
	Payroll []*crm.Payroll `json:"payroll"`
	Meta    meta           `json:"meta"`
	APIStatus
}

type materialPriceResponse struct {
	MaterialPrices *materialPrice `json:"data"`
	APIStatus
}

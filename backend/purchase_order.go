package crm

import (
	"context"
	"time"

	"github.com/google/uuid"
	"github.com/uptrace/bun"
)

const (
	ErrPurchaseOrderNotFound = CRMError("purchase order not found")
	ErrPurchaseOrderExists   = CRMError("purchase order already exists")
)

// ENUM(DRAFT, SENT, ACKNOWLEDGED, PARTIALLY_RECEIVED, RECEIVED, CANCELLED, CLOSED)
type PurchaseOrderStatus string

type PurchaseOrder struct {
	ID              uuid.UUID           `json:"id"               bun:"type:uuid,default:uuid_generate_v4(),pk"`
	ProjectID       uuid.UUID           `json:"project_id"       bun:"project_id,type:uuid"`
	Project         *Project            `json:"project"          bun:"rel:belongs-to,join:project_id=id"`
	RequisitionID   *uuid.UUID          `json:"requisition_id"   bun:"requisition_id,type:uuid"`
	Requisition     *Requisition        `json:"requisition"      bun:"rel:belongs-to,join:requisition_id=id"`
	SupplierID      uuid.UUID           `json:"supplier_id"      bun:"supplier_id,type:uuid"`
	Supplier        *Supplier           `json:"supplier"         bun:"rel:belongs-to,join:supplier_id=id"`
	Number          string              `json:"number"           bun:"number,notnull,type:varchar(50)"`
	Status          PurchaseOrderStatus `json:"status"           bun:"status,notnull,type:varchar(20),default:'DRAFT'"`
	OrderDate       *time.Time          `json:"order_date"       bun:"order_date,type:date"`
	ExpectedDate    *time.Time          `json:"expected_date"    bun:"expected_date,type:date"`
	Subtotal        float64             `json:"subtotal"         bun:"subtotal,type:numeric(18,2),notnull,default:0"`
	TaxTotal        float64             `json:"tax_total"        bun:"tax_total,type:numeric(18,2),notnull,default:0"`
	GrandTotal      float64             `json:"grand_total"      bun:"grand_total,type:numeric(18,2),notnull,default:0"`
	PaymentTerms    string              `json:"payment_terms"    bun:"payment_terms,type:text"`
	DeliveryAddress string              `json:"delivery_address" bun:"delivery_address,type:text"`
	Notes           string              `json:"notes"            bun:"notes,type:text"`
	CreatedBy       string              `json:"created_by"       bun:"created_by,notnull,type:varchar(36)"`
	CreatedAt       time.Time           `json:"created_at"       bun:"default:current_timestamp,notnull"`
	UpdatedAt       time.Time           `json:"updated_at"       bun:"default:current_timestamp,notnull"`
	DeletedAt       *time.Time          `json:"-"                bun:",soft_delete,nullzero"`
	bun.BaseModel   `json:"-" bun:"table:purchase_orders"`
}

type PurchaseOrderLine struct {
	ID              uuid.UUID  `json:"id"                bun:"type:uuid,default:uuid_generate_v4(),pk"`
	PurchaseOrderID uuid.UUID  `json:"purchase_order_id" bun:"purchase_order_id,notnull,type:uuid"`
	LineNumber      int        `json:"line_number"       bun:"line_number,notnull"`
	ProductID       *string    `json:"product_id"        bun:"product_id,type:varchar(36)"`
	Description     string     `json:"description"       bun:"description,notnull,type:text"`
	ItemCode        string     `json:"item_code"         bun:"item_code,type:varchar(100)"`
	UnitOfMeasure   string     `json:"unit_of_measure"   bun:"unit_of_measure,type:varchar(50)"`
	Quantity        float64    `json:"quantity"          bun:"quantity,type:numeric(18,4),notnull,default:0"`
	UnitPrice       float64    `json:"unit_price"        bun:"unit_price,type:numeric(18,2),notnull,default:0"`
	TaxRate         float64    `json:"tax_rate"          bun:"tax_rate,type:numeric(18,4),notnull,default:0"`
	LineTotal       float64    `json:"line_total"        bun:"line_total,type:numeric(18,2),notnull,default:0"`
	CreatedAt       time.Time  `json:"created_at"        bun:"default:current_timestamp,notnull"`
	UpdatedAt       time.Time  `json:"updated_at"        bun:"default:current_timestamp,notnull"`
	DeletedAt       *time.Time `json:"-"                 bun:",soft_delete,nullzero"`
	bun.BaseModel   `json:"-" bun:"table:purchase_order_lines"`
}

type FindPurchaseOrderOptions struct {
	ID         uuid.UUID
	ProjectID  uuid.UUID
	SupplierID uuid.UUID
	Status     PurchaseOrderStatus
	Paginator  Paginator
}

type PurchaseOrderRepository interface {
	Create(context.Context, *PurchaseOrder) (*PurchaseOrder, error)
	List(context.Context, *FindPurchaseOrderOptions) (*PurchaseOrder, error)
	ListAll(context.Context, *FindPurchaseOrderOptions) ([]*PurchaseOrder, int64, error)
	Update(context.Context, *PurchaseOrder) (*PurchaseOrder, error)
	Delete(context.Context, uuid.UUID) error
}

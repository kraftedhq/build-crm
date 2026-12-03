package crm

import (
	"context"
	"time"

	"github.com/google/uuid"
	"github.com/uptrace/bun"
)

const (
	ErrSubcontractNotFound = CRMError("subcontract not found")
	ErrSubcontractExists   = CRMError("subcontract already exists")
)


// ENUM(DRAFT, ACTIVE, SUSPENDED, COMPLETED, TERMINATED, CANCELLED)
type SubcontractStatus string

type Subcontract struct {
	ID               uuid.UUID         `json:"id"                bun:"type:uuid,default:uuid_generate_v4(),pk"`
	TenantID         string            `json:"tenant_id"         bun:"tenant_id,notnull,type:varchar(36)"`
	ProjectID        uuid.UUID         `json:"project_id"        bun:"project_id,type:uuid"`
	SupplierID       uuid.UUID         `json:"supplier_id"       bun:"supplier_id,type:uuid"`
	Number           string            `json:"number"            bun:"number,notnull,type:varchar(50)"`
	Title            string            `json:"title"             bun:"title,notnull,type:varchar(255)"`
	Description      string            `json:"description"       bun:"description,type:text"`
	Status           SubcontractStatus `json:"status"            bun:"status,notnull,type:varchar(20),default:'DRAFT'"`
	CurrencyCode     string            `json:"currency_code"     bun:"currency_code,notnull,type:char(3),default:'USD'"`
	ContractDate     *time.Time        `json:"contract_date"     bun:"contract_date,type:date"`
	StartDate        *time.Time        `json:"start_date"        bun:"start_date,type:date"`
	EndDate          *time.Time        `json:"end_date"          bun:"end_date,type:date"`
	ContractValue    float64           `json:"contract_value"    bun:"contract_value,type:numeric(18,2),notnull,default:0"`
	RetentionPercent float64           `json:"retention_percent" bun:"retention_percent,type:numeric(5,2),notnull,default:0"`
	PaymentTerms     string            `json:"payment_terms"     bun:"payment_terms,type:text"`
	ScopeOfWork      string            `json:"scope_of_work"     bun:"scope_of_work,type:text"`
	Notes            string            `json:"notes"             bun:"notes,type:text"`
	CreatedBy        string            `json:"created_by"        bun:"created_by,notnull,type:varchar(36)"`
	CreatedAt        time.Time         `json:"created_at"        bun:"default:current_timestamp,notnull"`
	UpdatedAt        time.Time         `json:"updated_at"        bun:"default:current_timestamp,notnull"`
	DeletedAt        *time.Time        `json:"-"                 bun:",soft_delete,nullzero"`
	bun.BaseModel    `json:"-" bun:"table:subcontracts"`
}

type FindSubcontractOptions struct {
	ID         uuid.UUID
	TenantID   string
	ProjectID  uuid.UUID
	SupplierID uuid.UUID
	Status     SubcontractStatus
	Paginator  Paginator
}

type SubcontractRepository interface {
	Create(context.Context, *Subcontract) (*Subcontract, error)
	List(context.Context, *FindSubcontractOptions) (*Subcontract, error)
	ListAll(context.Context, *FindSubcontractOptions) ([]*Subcontract, int64, error)
	Update(context.Context, *Subcontract) (*Subcontract, error)
	Delete(context.Context, uuid.UUID) error
}


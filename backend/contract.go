package crm

import (
	"context"
	"time"

	"github.com/google/uuid"
	"github.com/uptrace/bun"
)

const (
	ErrContractNotFound = CRMError("contract not found")
	ErrContractExists   = CRMError("contract already exists")
)

// ENUM(DRAFT, ACTIVE, SUSPENDED, COMPLETED, TERMINATED, CANCELLED)
type ContractStatus string

type Contract struct {
	ID               uuid.UUID      `json:"id"                bun:"type:uuid,default:uuid_generate_v4(),pk"`
	Number           string         `json:"number"            bun:"number,notnull,type:varchar(50)"`
	Title            string         `json:"title"             bun:"title,notnull,type:varchar(255)"`
	Description      string         `json:"description"       bun:"description,type:text"`
	Status           ContractStatus `json:"status"            bun:"status,notnull,type:varchar(20),default:'DRAFT'"`
	CurrencyCode     string         `json:"currency_code"     bun:"currency_code,notnull,type:char(3),default:'USD'"`
	ContractDate     *time.Time     `json:"contract_date"     bun:"contract_date,type:date"`
	StartDate        *time.Time     `json:"start_date"        bun:"start_date,type:date"`
	EndDate          *time.Time     `json:"end_date"          bun:"end_date,type:date"`
	ContractValue    float64        `json:"contract_value"    bun:"contract_value,type:numeric(18,2),notnull,default:0"`
	RetentionPercent float64        `json:"retention_percent" bun:"retention_percent,type:numeric(5,2),notnull,default:0"`
	PaymentTerms     string         `json:"payment_terms"     bun:"payment_terms,type:text"`
	ScopeOfWork      string         `json:"scope_of_work"     bun:"scope_of_work,type:text"`
	CustomerID       uuid.UUID      `json:"customer_id"       bun:"customer_id,type:uuid,nullzero"`
	Customer         *Customer      `json:"customer"          bun:"rel:belongs-to,join:customer_id=id"`
	ProjectID        uuid.UUID      `json:"project_id"        bun:"project_id,type:uuid,nullzero"`
	Project          *Project       `json:"project"           bun:"rel:belongs-to,join:project_id=id"`
	SupplierID       uuid.UUID      `json:"supplier_id"       bun:"supplier_id,type:uuid,nullzero"`
	Supplier         *Supplier      `json:"supplier"          bun:"rel:belongs-to,join:supplier_id=id"`
	Notes            string         `json:"notes"             bun:"notes,type:text"`
	CreatedBy        string         `json:"created_by"        bun:"created_by,notnull,type:varchar(36)"`
	CreatedAt        time.Time      `json:"created_at"        bun:"default:current_timestamp,notnull"`
	UpdatedAt        time.Time      `json:"updated_at"        bun:"default:current_timestamp,notnull"`
	DeletedAt        *time.Time     `json:"-"                 bun:",soft_delete,nullzero"`
	bun.BaseModel    `json:"-" bun:"table:contracts"`
}

type FindContractOptions struct {
	ID         uuid.UUID      `json:"id"`
	TenantID   string         `json:"tenant_id"`
	ProjectID  uuid.UUID      `json:"project_id"`
	SupplierID uuid.UUID      `json:"supplier_id"`
	Status     ContractStatus `json:"status"`
	Paginator  Paginator
}

type ContractRepository interface {
	Create(context.Context, *Contract) (*Contract, error)
	List(context.Context, *FindContractOptions) (*Contract, error)
	ListAll(context.Context, *FindContractOptions) ([]*Contract, int64, error)
	Update(context.Context, *Contract) (*Contract, error)
	Delete(context.Context, uuid.UUID) error
}

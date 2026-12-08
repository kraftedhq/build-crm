package crm

import (
	"context"
	"time"

	"github.com/google/uuid"
	"github.com/uptrace/bun"
)

const (
	ErrRequisitionNotFound = CRMError("requisition not found")
	ErrRequisitionExists   = CRMError("requisition already exists")
)

// ENUM(DRAFT, PENDING, APPROVED, REJECTED, CANCELLED, COMPLETED)
type RequisitionStatus string

type Requisition struct {
	ID            uuid.UUID         `json:"id"            bun:"type:uuid,default:uuid_generate_v4(),pk"`
	TenantID      string            `json:"tenant_id"     bun:"tenant_id,notnull,type:varchar(36)"`
	ProjectID     uuid.UUID         `json:"project_id"    bun:"project_id,type:uuid"`
	Number        string            `json:"number"        bun:"number,notnull,type:varchar(50)"`
	Title         string            `json:"title"         bun:"title,notnull,type:varchar(255)"`
	Description   string            `json:"description"   bun:"description,type:text"`
	Status        RequisitionStatus `json:"status"        bun:"status,notnull,type:varchar(20),default:'DRAFT'"`
	RequestedBy   string            `json:"requested_by"  bun:"requested_by,notnull,type:varchar(36)"`
	ApprovedBy    string            `json:"approved_by"   bun:"approved_by,type:varchar(36)"`
	Department    string            `json:"department"    bun:"department,type:varchar(100)"`
	RequiredDate  *time.Time        `json:"required_date" bun:"required_date,type:date"`
	SubmittedAt   *time.Time        `json:"submitted_at"  bun:"submitted_at"`
	ApprovedAt    *time.Time        `json:"approved_at"   bun:"approved_at"`
	Notes         string            `json:"notes"         bun:"notes,type:text"`
	CreatedAt     time.Time         `json:"created_at"    bun:"default:current_timestamp,notnull"`
	UpdatedAt     time.Time         `json:"updated_at"    bun:"default:current_timestamp,notnull"`
	DeletedAt     *time.Time        `json:"-"             bun:",soft_delete,nullzero"`
	bun.BaseModel `json:"-" bun:"table:requisitions"`
}

type FindRequisitionOptions struct {
	ID        uuid.UUID         `json:"id"`
	TenantID  string            `json:"tenant_id"`
	ProjectID uuid.UUID         `json:"project_id"`
	Status    RequisitionStatus `json:"status"`
	Paginator Paginator
}

type RequisitionRepository interface {
	Create(context.Context, *Requisition) (*Requisition, error)
	List(context.Context, *FindRequisitionOptions) (*Requisition, error)
	ListAll(context.Context, *FindRequisitionOptions) ([]*Requisition, int64, error)
	Update(context.Context, *Requisition) (*Requisition, error)
	Delete(context.Context, uuid.UUID) error
}

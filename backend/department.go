package crm

import (
	"context"
	"time"

	"github.com/google/uuid"
	"github.com/uptrace/bun"
)

const ErrDepartmentNotFound = CRMError("department not found")

// ENUM(active, inactive)
type DepartmentStatus string

type Department struct {
	ID             uuid.UUID        `json:"id"              bun:"type:uuid,default:uuid_generate_v4(),pk"`
	Number         string           `json:"number"          bun:"number,notnull,unique,type:varchar(20)"`
	Name           string           `json:"name"            bun:"name,notnull,type:varchar(255)"`
	Status         DepartmentStatus `json:"status"          bun:"status,notnull,type:varchar(20),default:'active'"`
	Description    string           `json:"description"     bun:"description,type:text"`
	HeadedBy       *uuid.UUID       `json:"headed_by"       bun:"headed_by,type:uuid"`
	Head           *Personnel       `json:"head,omitempty"  bun:"rel:belongs-to,join:headed_by=id"`
	Personnel      []Personnel      `json:"personnel"       bun:"rel:has-many,join:id=department_id"`
	PersonnelCount int64            `json:"personnel_count" bun:"-"`
	CreatedAt      time.Time        `json:"created_at"      bun:"default:current_timestamp,notnull"`
	UpdatedAt      time.Time        `json:"updated_at"      bun:"default:current_timestamp,notnull"`
	DeletedAt      *time.Time       `json:"-"               bun:",soft_delete,nullzero"`
	bun.BaseModel  `json:"-" bun:"table:departments"`
}

type FindDepartmentOptions struct {
	ID        uuid.UUID        `json:"id,omitempty"`
	Name      string           `json:"name,omitempty"`
	Status    DepartmentStatus `json:"status,omitempty"`
	HeadedBy  uuid.UUID        `json:"headed_by,omitempty"`
	Number    string           `json:"number,omitempty"`
	Paginator Paginator
}

type DepartmentRepository interface {
	Create(context.Context, *Department) (*Department, error)
	List(context.Context, *FindDepartmentOptions) (*Department, error)
	ListAll(context.Context, *FindDepartmentOptions) ([]*Department, int64, error)
	Update(context.Context, *Department) (*Department, error)
	Delete(context.Context, uuid.UUID) error
}

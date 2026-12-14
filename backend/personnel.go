package crm

import (
	"context"
	"time"

	"github.com/google/uuid"
	"github.com/uptrace/bun"
)

const (
	ErrPersonnelNotFound = CRMError("personnel not found")
	ErrPersonnelExists   = CRMError("personnel with the same email already exists")
)

// ENUM(ACTIVE, INACTIVE, SUSPENDED, ON_LEAVE, TERMINATED)
type PersonnelStatus string

type Personnel struct {
	ID            uuid.UUID       `json:"id"                           bun:"type:uuid,default:uuid_generate_v4(),pk"`
	Name          string          `json:"name"                         bun:"name,notnull,type:varchar(255)"`
	Email         string          `json:"email"                        bun:"email,type:varchar(255)"`
	Phone         string          `json:"phone"                        bun:"phone,type:varchar(50)"`
	Gender        string          `json:"gender"                       bun:"gender,type:varchar(20)"`
	Number        string          `json:"number"                       bun:"number,notnull,type:varchar(50),unique"`
	JobTitle      string          `json:"job_title"                    bun:"job_title,type:varchar(100)"`
	Department    string          `json:"department"                   bun:"department,type:varchar(100)"`
	DepartmentID  *uuid.UUID      `json:"department_id,omitempty"      bun:"department_id,type:uuid"`
	DepartmentRef *Department     `json:"department_details,omitempty" bun:"rel:belongs-to,join:department_id=id"`
	Address       string          `json:"address"                      bun:"address,type:varchar(500)"`
	Status        PersonnelStatus `json:"status"                       bun:"status,notnull,type:varchar(20),default:'ACTIVE'"`
	Notes         string          `json:"notes"                        bun:"notes,type:text"`
	CreatedAt     time.Time       `json:"created_at"                   bun:"default:current_timestamp,notnull"`
	UpdatedAt     time.Time       `json:"updated_at"                   bun:"default:current_timestamp,notnull"`
	DeletedAt     *time.Time      `json:"-"                            bun:",soft_delete,nullzero"`
	bun.BaseModel `json:"-" bun:"table:personnel"`
}

type FindPersonnelOptions struct {
	ID        uuid.UUID       `json:"id"`
	Email     string          `json:"email"`
	Name      string          `json:"name"`
	Status    PersonnelStatus `json:"status"`
	Gender    string          `json:"gender"`
	Paginator Paginator
}

type PersonnelRepository interface {
	Create(context.Context, *Personnel) (*Personnel, error)
	List(context.Context, *FindPersonnelOptions) (*Personnel, error)
	ListAll(context.Context, *FindPersonnelOptions) ([]*Personnel, int64, error)
	Update(context.Context, *Personnel) (*Personnel, error)
	Delete(context.Context, uuid.UUID) error
}

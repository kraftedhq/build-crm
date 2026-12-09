package crm

import (
	"context"
	"time"

	"github.com/google/uuid"
	"github.com/uptrace/bun"
)

const (
	ErrProjectNotFound = CRMError("project not found")
	ErrProjectExists   = CRMError("project already exists")
)

type Project struct {
	ID            uuid.UUID  `json:"id"               bun:"type:uuid,default:uuid_generate_v4(),pk"`
	CustomerID    *uuid.UUID `json:"customer_id"      bun:"customer_id,type:uuid"`
	Number        string     `json:"number"           bun:"number,notnull,type:varchar(50)"`
	Name          string     `json:"name"             bun:"name,notnull,type:varchar(255)"`
	Description   string     `json:"description"      bun:"description,type:text"`
	Status        string     `json:"status"           bun:"status,notnull,type:varchar(20),default:'PLANNED'"`
	Address       string     `json:"address"          bun:"address,type:varchar(500)"`
	StartDate     *time.Time `json:"start_date"       bun:"start_date,type:date"`
	EndDate       *time.Time `json:"end_date"         bun:"end_date,type:date"`
	Budget        float64    `json:"budget"           bun:"budget,type:numeric(18,2),notnull,default:0"`
	CreatedBy     string     `json:"created_by"       bun:"created_by,type:varchar(36)"`
	Customer      *Customer  `json:"customer_details" bun:"rel:belongs-to,join:customer_id=id"`
	CreatedAt     time.Time  `json:"created_at"       bun:"created_at,default:current_timestamp,notnull"`
	UpdatedAt     time.Time  `json:"updated_at"       bun:"updated_at,default:current_timestamp,notnull"`
	DeletedAt     *time.Time `json:"-"                bun:",soft_delete,nullzero"`
	bun.BaseModel `json:"-" bun:"table:projects"`
}

type FindProjectOptions struct {
	ID         uuid.UUID `json:"id,omitempty"`
	CustomerID uuid.UUID `json:"customer_id,omitempty"`
	Status     string    `json:"status,omitempty"`
	Paginator  Paginator
}

type ProjectRepository interface {
	Create(context.Context, *Project) (*Project, error)
	List(context.Context, *FindProjectOptions) (*Project, error)
	ListAll(context.Context, *FindProjectOptions) ([]*Project, int64, error)
	Update(context.Context, *Project) (*Project, error)
	Delete(context.Context, uuid.UUID) error
}

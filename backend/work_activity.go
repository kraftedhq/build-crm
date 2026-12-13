package crm

import (
	"context"
	"time"

	"github.com/google/uuid"
	"github.com/uptrace/bun"
)

// ENUM(PLANNED, IN_PROGRESS, DONE, ON_HOLD)
type WorkActivityStage string

type WorkActivity struct {
	ID                  uuid.UUID         `json:"id"                             bun:"type:uuid,default:uuid_generate_v4(),pk"`
	Title               string            `json:"title"                          bun:"title,notnull,type:varchar(255)"`
	Number              string            `json:"number"                         bun:"number,notnull,type:varchar(50),unique"`
	Stage               WorkActivityStage `json:"stage"                          bun:"stage,notnull,type:varchar(50),default:'PLANNED'"`
	Position            int               `json:"position"                       bun:"position,notnull,default:0"`
	ProjectID           *uuid.UUID        `json:"project_id,omitempty"           bun:"project_id,type:uuid"`
	ProjectName         string            `json:"project_name,omitempty"         bun:"project_name,scanonly"`
	CustomerID          uuid.UUID         `json:"customer_id"                    bun:"customer_id,type:uuid,nullzero"`
	CustomerName        string            `json:"customer_name,omitempty"        bun:"customer_name,scanonly"`
	Address             string            `json:"address"                        bun:"address,type:varchar(500)"`
	Description         string            `json:"description"                    bun:"description,type:text"`
	AssignedPerson      string            `json:"assigned_person"                bun:"assigned_person,notnull,type:varchar(36)"`
	AssignedPersonName  string            `json:"assigned_person_name,omitempty" bun:"assigned_person_name,scanonly"`
	Estimate            float64           `json:"estimate"                       bun:"estimate,type:numeric,notnull,default:0"`
	Notes               string            `json:"notes"                          bun:"notes,type:text"`
	PeopleInvolved      string            `json:"people_involved"                bun:"people_involved,type:text"`
	ToolsNeeded         string            `json:"tools_needed"                   bun:"tools_needed,type:text"`
	InCharge            string            `json:"in_charge"                      bun:"in_charge,notnull,type:varchar(36)"`
	InChargeName        string            `json:"in_charge_name,omitempty"       bun:"in_charge_name,scanonly"`
	StartDate           time.Time         `json:"start_date"                     bun:"start_date,notnull"`
	EstimatedCompletion time.Time         `json:"estimated_completion_date"      bun:"estimated_completion,notnull"`
	CreatedAt           time.Time         `json:"created_at"                     bun:"default:current_timestamp,notnull"`
	UpdatedAt           time.Time         `json:"updated_at"                     bun:"default:current_timestamp,notnull"`
	DeletedAt           *time.Time        `json:"-"                              bun:",soft_delete,nullzero"`
	bun.BaseModel       `json:"-" bun:"table:work_activities"`
}

type WorkActivityColumn struct {
	ID            uuid.UUID         `json:"id"         bun:"type:uuid,default:uuid_generate_v4(),pk"`
	Name          string            `json:"name"       bun:"name,notnull,type:varchar(100)"`
	Stage         WorkActivityStage `json:"stage"      bun:"stage,notnull,type:varchar(50),unique"`
	Position      int               `json:"position"   bun:"position,notnull,default:0"`
	CreatedAt     time.Time         `json:"created_at" bun:"default:current_timestamp,notnull"`
	UpdatedAt     time.Time         `json:"updated_at" bun:"default:current_timestamp,notnull"`
	DeletedAt     *time.Time        `json:"-"          bun:",soft_delete,nullzero"`
	bun.BaseModel `json:"-" bun:"table:work_activity_columns"`
}

type WorkActivityRepository interface {
	Create(context.Context, *WorkActivity) (*WorkActivity, error)
	List(context.Context, uuid.UUID) (*WorkActivity, error)
	ListAll(context.Context) ([]*WorkActivity, int64, error)
	Update(context.Context, *WorkActivity) (*WorkActivity, error)
	Delete(context.Context, uuid.UUID) error
}

type WorkActivityColumnRepository interface {
	Create(context.Context, *WorkActivityColumn) (*WorkActivityColumn, error)
	List(context.Context, uuid.UUID) (*WorkActivityColumn, error)
	ListAll(context.Context) ([]*WorkActivityColumn, int64, error)
	Update(context.Context, *WorkActivityColumn) (*WorkActivityColumn, error)
	Delete(context.Context, uuid.UUID) error
}

const (
	ErrWorkActivityNotFound = CRMError("work activity not found")
	ErrWorkActivityExists   = CRMError("work activity already exists")
)

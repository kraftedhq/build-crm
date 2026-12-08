package crm

import (
	"context"
	"time"

	"github.com/google/uuid"
	"github.com/uptrace/bun"
)

const (
	ErrBidNotFound = CRMError("bid not found")
	ErrBidExists   = CRMError("bid already exists")
)

// ENUM(DRAFT, OPEN, CLOSED, EVALUATION, AWARDED, CANCELLED)
type BidStatus string

type Bid struct {
	ID                 uuid.UUID  `json:"id"                  bun:"type:uuid,default:uuid_generate_v4(),pk"`
	TenantID           string     `json:"tenant_id"           bun:"tenant_id,notnull,type:varchar(36)"`
	ProjectID          uuid.UUID  `json:"project_id"          bun:"project_id,type:uuid"`
	Title              string     `json:"title"               bun:"title,notnull,type:varchar(255)"`
	Description        string     `json:"description"         bun:"description,type:text"`
	Status             BidStatus  `json:"status"              bun:"status,notnull,type:varchar(20),default:'DRAFT'"`
	PublishedAt        *time.Time `json:"published_at"        bun:"published_at"`
	SubmissionDeadline *time.Time `json:"submission_deadline" bun:"submission_deadline"`
	OpeningDate        *time.Time `json:"opening_date"        bun:"opening_date"`
	AwardedTo          *uuid.UUID `json:"awarded_to"          bun:"awarded_to,type:uuid"`
	CurrencyCode       string     `json:"currency_code"       bun:"currency_code,notnull,type:char(3),default:'USD'"`
	EstimatedValue     float64    `json:"estimated_value"     bun:"estimated_value,type:numeric(18,2),notnull,default:0"`
	Documents          []string   `json:"documents"           bun:"documents,type:jsonb,notnull,default:'[]'"`
	Notes              string     `json:"notes"               bun:"notes,type:text"`
	CreatedBy          string     `json:"created_by"          bun:"created_by,notnull,type:varchar(36)"`
	CreatedAt          time.Time  `json:"created_at"          bun:"default:current_timestamp,notnull"`
	UpdatedAt          time.Time  `json:"updated_at"          bun:"default:current_timestamp,notnull"`
	DeletedAt          *time.Time `json:"-"                   bun:",soft_delete,nullzero"`
	bun.BaseModel      `json:"-" bun:"table:bids"`
}

type FindBidOptions struct {
	ID        uuid.UUID `json:"id,omitempty"`
	TenantID  string    `json:"tenant_id,omitempty"`
	ProjectID uuid.UUID `json:"project_id,omitempty"`
	Status    BidStatus `json:"status,omitempty"`
	Paginator Paginator
}

type BidRepository interface {
	Create(context.Context, *Bid) (*Bid, error)
	List(context.Context, *FindBidOptions) (*Bid, error)
	ListAll(context.Context, *FindBidOptions) ([]*Bid, int64, error)
	Update(context.Context, *Bid) (*Bid, error)
	Delete(context.Context, uuid.UUID) error
}

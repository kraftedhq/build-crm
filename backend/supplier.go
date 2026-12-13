package crm

import (
	"context"
	"time"

	"github.com/google/uuid"
	"github.com/uptrace/bun"
)

// ENUM(ACTIVE, INACTIVE)
type SupplierStatus string

type Supplier struct {
	ID            uuid.UUID      `json:"id"             bun:"type:uuid,default:uuid_generate_v4(),pk"`
	Number        string         `json:"number"         bun:"number,notnull,type:varchar(50)"`
	Name          string         `json:"name"           bun:"name,notnull,type:varchar(255)"`
	ContactName   string         `json:"contact_name"   bun:"contact_name,type:varchar(255)"`
	EmailAddress  string         `json:"email_address"  bun:"email_address,type:varchar(100)"`
	PhoneNumber   string         `json:"phone_number"   bun:"phone_number,type:varchar(20)"`
	StreetAddress string         `json:"street_address" bun:"street_address,type:varchar(255)"`
	City          string         `json:"city"           bun:"city,type:varchar(100)"`
	Province      string         `json:"province"       bun:"province,type:varchar(100)"`
	PostalCode    string         `json:"postal_code"    bun:"postal_code,type:varchar(20)"`
	TaxNumber     string         `json:"tax_number"     bun:"tax_number,type:varchar(100)"`
	Status        SupplierStatus `json:"status"         bun:"status,notnull,type:varchar(20),default:'ACTIVE'"`
	Notes         string         `json:"notes"          bun:"notes,type:text"`
	CreatedAt     time.Time      `json:"created_at"     bun:"default:current_timestamp,notnull"`
	UpdatedAt     time.Time      `json:"updated_at"     bun:"default:current_timestamp,notnull"`
	DeletedAt     *time.Time     `json:"-"              bun:",soft_delete,nullzero"`
	bun.BaseModel `json:"-" bun:"table:suppliers"`
}

type FindSupplierOptions struct {
	ID           uuid.UUID      `json:"id"`
	Name         string         `json:"name"`
	EmailAddress string         `json:"email_address"`
	PhoneNumber  string         `json:"phone_number"`
	Number       string         `json:"number"`
	Status       SupplierStatus `json:"status"`
	Paginator    Paginator
}

type SupplierRepository interface {
	Create(context.Context, *Supplier) (*Supplier, error)
	List(context.Context, *FindSupplierOptions) (*Supplier, error)
	ListAll(context.Context, *FindSupplierOptions) ([]*Supplier, int64, error)
	Update(context.Context, *Supplier) (*Supplier, error)
	Delete(context.Context, uuid.UUID) error
}

const (
	ErrSupplierNotFound = CRMError("supplier not found")
	ErrSupplierExists   = CRMError("supplier with the same details already exists")
)

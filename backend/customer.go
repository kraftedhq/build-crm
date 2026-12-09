package crm

import (
	"context"
	"time"

	"github.com/google/uuid"
	"github.com/uptrace/bun"
)

const (
	ErrCustomerNotFound = CRMError("customer not found")
	ErrCustomerExists   = CRMError("customer with the same email already exists")
)

// ENUM(ACTIVE, INACTIVE)
type CustomerStatus string

type Customer struct {
	ID                      uuid.UUID      `json:"id"                        bun:"type:uuid,default:uuid_generate_v4(),pk"`
	GeneratedCustomerNumber string         `json:"generated_customer_number" bun:"generated_customer_number,notnull,type:varchar(50)"`
	FirstName               string         `json:"first_name"                bun:"first_name,type:varchar(50)"`
	OtherName               string         `json:"other_name"                bun:"other_name,type:varchar(50)"`
	PhoneNumber             string         `json:"phone_number"              bun:"phone_number,type:varchar(20)"`
	StreetAddress           string         `json:"street_address"            bun:"street_address,type:varchar(255)"`
	Status                  CustomerStatus `json:"status"                    bun:"status,type:varchar(20),default:'ACTIVE',notnull"`
	PostalCode              string         `json:"postal_code"               bun:"postal_code,type:varchar(255)"`
	EmailAddress            string         `json:"email_address"             bun:"email_address,type:varchar(100)"`
	City                    string         `json:"city"                      bun:"city,type:varchar(100)"`
	Province                string         `json:"province"                  bun:"province,type:varchar(100)"`
	CreatedAt               time.Time      `json:"created_at"                bun:"default:current_timestamp,notnull"`
	UpdatedAt               time.Time      `json:"updated_at"                bun:"default:current_timestamp,notnull"`
	DeletedAt               *time.Time     `json:"-"                         bun:",soft_delete,nullzero"`
	bun.BaseModel           `json:"-" bun:"table:customers"`
}

type FindCustomerOptions struct {
	ID        uuid.UUID      `json:"id"`
	Email     string         `json:"email"`
	Search    string         `json:"search"`
	Status    CustomerStatus `json:"status"`
	Paginator Paginator
}

type CustomerRepository interface {
	Create(context.Context, *Customer) (*Customer, error)
	List(context.Context, *FindCustomerOptions) (*Customer, error)
	ListAll(context.Context, *FindCustomerOptions) ([]*Customer, int64, error)
	Update(context.Context, *Customer) (*Customer, error)
	Delete(context.Context, uuid.UUID) error
}

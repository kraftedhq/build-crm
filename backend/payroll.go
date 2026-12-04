package crm

import (
	"context"
	"time"

	"github.com/google/uuid"
	"github.com/uptrace/bun"
)

const (
	ErrPayrollNotFound = CRMError("payroll not found")
	ErrPayrollExists   = CRMError("payroll already exists for this personnel and period")
)

// ENUM(DRAFT, APPROVED, PAID, CANCELLED)
type PayrollStatus string

type Payroll struct {
	ID            uuid.UUID     `json:"id"             bun:"type:uuid,default:uuid_generate_v4(),pk"`
	TenantID      string        `json:"tenant_id"      bun:"tenant_id,notnull,type:varchar(36)"`
	PersonnelID   uuid.UUID     `json:"personnel_id"   bun:"personnel_id,notnull,type:uuid"`
	PeriodStart   time.Time     `json:"period_start"   bun:"period_start,notnull,type:date"`
	PeriodEnd     time.Time     `json:"period_end"     bun:"period_end,notnull,type:date"`
	Status        PayrollStatus `json:"status"         bun:"status,notnull,type:varchar(20),default:'DRAFT'"`
	CurrencyCode  string        `json:"currency_code"  bun:"currency_code,notnull,type:char(3),default:'USD'"`
	BasicSalary   float64       `json:"basic_salary"   bun:"basic_salary,type:numeric(18,2),notnull,default:0"`
	Allowances    float64       `json:"allowances"     bun:"allowances,type:numeric(18,2),notnull,default:0"`
	Deductions    float64       `json:"deductions"     bun:"deductions,type:numeric(18,2),notnull,default:0"`
	NetPay        float64       `json:"net_pay"        bun:"net_pay,type:numeric(18,2),notnull,default:0"`
	PaidAt        *time.Time    `json:"paid_at"        bun:"paid_at"`
	Notes         string        `json:"notes"          bun:"notes,type:text"`
	CreatedBy     string        `json:"created_by"     bun:"created_by,notnull,type:varchar(36)"`
	CreatedAt     time.Time     `json:"created_at"     bun:"default:current_timestamp,notnull"`
	UpdatedAt     time.Time     `json:"updated_at"     bun:"default:current_timestamp,notnull"`
	DeletedAt     *time.Time    `json:"-"              bun:",soft_delete,nullzero"`
	bun.BaseModel `json:"-" bun:"table:payroll"`
}

type FindPayrollOptions struct {
	ID          uuid.UUID
	TenantID    string
	PersonnelID uuid.UUID
	Status      PayrollStatus
	Paginator   Paginator
}

type PayrollRepository interface {
	Create(context.Context, *Payroll) (*Payroll, error)
	List(context.Context, *FindPayrollOptions) (*Payroll, error)
	ListAll(context.Context, *FindPayrollOptions) ([]*Payroll, int64, error)
	Update(context.Context, *Payroll) (*Payroll, error)
	Delete(context.Context, uuid.UUID) error
}

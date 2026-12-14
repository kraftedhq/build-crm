package crm

import (
	"context"
	"time"

	"github.com/google/uuid"
	"github.com/uptrace/bun"
)

type CodeSequence struct {
	bun.BaseModel `bun:"table:code_sequences" json:"-"`

	ID           uuid.UUID  `bun:"id,pk,type:uuid,default:uuid_generate_v4()"`
	Entity       string     `bun:"entity,notnull,unique"                        json:"entity"`
	Prefix       string     `bun:"prefix,notnull"                               json:"prefix"`
	CurrentValue int64      `bun:"current_value,notnull,default:0"              json:"current_value"`
	Padding      int        `bun:"padding,notnull,default:4"                    json:"padding"`
	UpdatedAt    time.Time  `bun:"updated_at,notnull,default:current_timestamp" json:"updated_at"`
	DeletedAt    *time.Time `bun:"deleted_at,soft_delete,nullzero"              json:"-"`
}

type CodeSequenceRepository interface {
	NextCode(context.Context, string) (string, error)
	NextCustomerCode(context.Context) (string, error)
	NextWorkActivityCode(context.Context) (string, error)
	NextQuotationCode(context.Context) (string, error)
	NextRequisitionCode(context.Context) (string, error)
	NextProjectCode(context.Context) (string, error)
	NextContractCode(context.Context) (string, error)
	NextPurchaseOrderCode(context.Context) (string, error)
	NextSupplierCode(context.Context) (string, error)
	NextStockMovementCode(context.Context) (string, error)
	NextPersonnelCode(context.Context) (string, error)
	NextDepartmentCode(context.Context) (string, error)
}

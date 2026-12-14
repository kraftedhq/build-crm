package crm

import (
	"context"
	"time"

	"github.com/google/uuid"
	"github.com/uptrace/bun"
)

type StockMovement struct {
	ID            uuid.UUID  `json:"id"            bun:"type:uuid,default:uuid_generate_v4(),pk"`
	MaterialID    uuid.UUID  `json:"material_id"   bun:"material_id,notnull,type:uuid"`
	WarehouseID   uuid.UUID  `json:"warehouse_id"  bun:"warehouse_id,notnull,type:uuid"`
	Number        string     `json:"number"        bun:"number,notnull,type:varchar(50)"`
	MovementType  string     `json:"movement_type" bun:"movement_type,notnull,type:varchar(20)"`
	Quantity      float64    `json:"quantity"      bun:"quantity,type:numeric,notnull"`
	Notes         string     `json:"notes"         bun:"notes,type:varchar(500)"`
	MovementDate  time.Time  `json:"movement_date" bun:"movement_date,notnull"`
	CreatedAt     time.Time  `json:"created_at"    bun:"default:current_timestamp,notnull"`
	UpdatedAt     time.Time  `json:"updated_at"    bun:"default:current_timestamp,notnull"`
	DeletedAt     *time.Time `json:"-"             bun:",soft_delete,nullzero"`
	bun.BaseModel `json:"-" bun:"table:stock_movements"`
}

type FindStockMovementOptions struct {
	ID        uuid.UUID `json:"id"`
	Number    string    `json:"number"`
	Paginator Paginator
}

type StockMovementRepository interface {
	Create(context.Context, *StockMovement) (*StockMovement, error)
	List(context.Context, uuid.UUID) (*StockMovement, error)
	ListAll(context.Context) ([]*StockMovement, int64, error)
}

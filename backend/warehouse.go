package crm

import (
	"context"
	"time"

	"github.com/google/uuid"
	"github.com/uptrace/bun"
)

type Warehouse struct {
	ID                uuid.UUID  `json:"id"                  bun:"type:uuid,default:uuid_generate_v4(),pk"`
	Name              string     `json:"name"                bun:"name,unique,notnull,type:varchar(100)"`
	Location          string     `json:"location"            bun:"location,type:varchar(255)"`
	TotalSquareMetres float64    `json:"total_square_metres" bun:"total_square_metres,type:numeric,notnull,default:0"`
	CreatedAt         time.Time  `json:"created_at"          bun:"default:current_timestamp,notnull"`
	UpdatedAt         time.Time  `json:"updated_at"          bun:"default:current_timestamp,notnull"`
	DeletedAt         *time.Time `json:"-"                   bun:",soft_delete,nullzero"`
	bun.BaseModel     `json:"-" bun:"table:warehouses"`
}

type WarehouseRepository interface {
	Create(context.Context, *Warehouse) (*Warehouse, error)
	List(context.Context, uuid.UUID) (*Warehouse, error)
	ListAll(context.Context) ([]*Warehouse, int64, error)
	Update(context.Context, *Warehouse) (*Warehouse, error)
	Delete(context.Context, uuid.UUID) error
}

const (
	ErrWarehouseNotFound = CRMError("warehouse not found")
	ErrWarehouseExists   = CRMError("warehouse with the same name already exists")
)

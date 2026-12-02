package crm

import (
	"context"
	"time"

	"github.com/google/uuid"
	"github.com/uptrace/bun"
)

// ENUM(ALLOCATED)
type MaterialAllocationStatus string

// InventoryItem stores the stock quantity for a material at a warehouse.
// WarehouseID must reference crm.Warehouse; there is no separate Inventory entity.
type InventoryItem struct {
	ID            uuid.UUID  `json:"id"            bun:"type:uuid,default:uuid_generate_v4(),pk"`
	MaterialID    uuid.UUID  `json:"material_id"   bun:"material_id,notnull,type:uuid,unique:inventory_items_material_warehouse"`
	WarehouseID   uuid.UUID  `json:"warehouse_id"  bun:"warehouse_id,notnull,type:uuid,unique:inventory_items_material_warehouse"`
	Quantity      float64    `json:"quantity"      bun:"quantity,type:numeric,notnull,default:0"`
	ReorderLevel  float64    `json:"reorder_level" bun:"reorder_level,type:numeric,notnull,default:0"`
	CreatedAt     time.Time  `json:"created_at"    bun:"default:current_timestamp,notnull"`
	UpdatedAt     time.Time  `json:"updated_at"    bun:"default:current_timestamp,notnull"`
	DeletedAt     *time.Time `json:"-"             bun:",soft_delete,nullzero"`
	bun.BaseModel `json:"-" bun:"table:inventory_items"`
}

type MaterialAllocation struct {
	ID             uuid.UUID                `json:"id"              bun:"type:uuid,default:uuid_generate_v4(),pk"`
	ProjectID      uuid.UUID                `json:"project_id"      bun:"project_id,notnull,type:uuid"`
	MaterialID     uuid.UUID                `json:"material_id"     bun:"material_id,notnull,type:uuid"`
	WarehouseID    uuid.UUID                `json:"warehouse_id"    bun:"warehouse_id,notnull,type:uuid"`
	Quantity       float64                  `json:"quantity"        bun:"quantity,type:numeric,notnull"`
	Status         MaterialAllocationStatus `json:"status"          bun:"status,notnull,type:varchar(20),default:'ALLOCATED'"`
	AllocationDate time.Time                `json:"allocation_date" bun:"allocation_date,notnull"`
	CreatedAt      time.Time                `json:"created_at"      bun:"default:current_timestamp,notnull"`
	UpdatedAt      time.Time                `json:"updated_at"      bun:"default:current_timestamp,notnull"`
	DeletedAt      *time.Time               `json:"-"               bun:",soft_delete,nullzero"`
	bun.BaseModel  `json:"-" bun:"table:material_allocations"`
}

type InventoryItemRepository interface {
	Create(context.Context, *InventoryItem) (*InventoryItem, error)
	List(context.Context, uuid.UUID) (*InventoryItem, error)
	ListAll(context.Context) ([]*InventoryItem, int64, error)
	Update(context.Context, *InventoryItem) (*InventoryItem, error)
	Delete(context.Context, uuid.UUID) error
}

type MaterialAllocationRepository interface {
	Create(context.Context, *MaterialAllocation) (*MaterialAllocation, error)
	List(context.Context, uuid.UUID) (*MaterialAllocation, error)
	ListAll(context.Context) ([]*MaterialAllocation, int64, error)
	Update(context.Context, *MaterialAllocation) (*MaterialAllocation, error)
}

package models

import (
	"time"

	"gorm.io/gorm"
)

type Warehouse struct {
	gorm.Model
	Number            string  `gorm:"primaryKey;type:varchar(36);not null;unique" json:"number"`
	Name              string  `gorm:"type:varchar(100);not null;unique" json:"name"`
	Location          string  `gorm:"type:varchar(255)" json:"location"`
	TotalSquareMetres float64 `gorm:"not null;default:0" json:"total_square_metres"`
}

type InventoryItem struct {
	gorm.Model
	Number          string  `gorm:"primaryKey;type:varchar(36);not null;unique" json:"number"`
	MaterialNumber  string  `gorm:"type:varchar(36);not null;index" json:"material_number"`
	WarehouseNumber string  `gorm:"type:varchar(36);not null;index" json:"warehouse_number"`
	Quantity        float64 `gorm:"not null;default:0" json:"quantity"`
	ReorderLevel    float64 `gorm:"not null;default:0" json:"reorder_level"`
}

type StockMovement struct {
	gorm.Model
	Number          string    `gorm:"primaryKey;type:varchar(36);not null;unique" json:"number"`
	MaterialNumber  string    `gorm:"type:varchar(36);not null;index" json:"material_number"`
	WarehouseNumber string    `gorm:"type:varchar(36);not null;index" json:"warehouse_number"`
	MovementType    string    `gorm:"type:varchar(20);not null;index" json:"movement_type"` // IN, OUT
	Quantity        float64   `gorm:"not null" json:"quantity"`
	Reference       string    `gorm:"type:varchar(100)" json:"reference"`
	Notes           string    `gorm:"type:varchar(500)" json:"notes"`
	MovementDate    time.Time `gorm:"not null" json:"movement_date"`
}

type MaterialAllocation struct {
	gorm.Model
	Number          string    `gorm:"primaryKey;type:varchar(36);not null;unique" json:"number"`
	ProjectNumber   string    `gorm:"type:varchar(36);not null;index" json:"project_number"`
	MaterialNumber  string    `gorm:"type:varchar(36);not null;index" json:"material_number"`
	WarehouseNumber string    `gorm:"type:varchar(36);not null;index" json:"warehouse_number"`
	Quantity        float64   `gorm:"not null" json:"quantity"`
	Status          string    `gorm:"type:varchar(20);not null;default:'ALLOCATED'" json:"status"`
	AllocationDate  time.Time `gorm:"not null" json:"allocation_date"`
}

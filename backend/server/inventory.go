package server

import (
	"context"
	"net/http"
	"time"

	"github.com/go-chi/render"
	"github.com/google/uuid"
	"github.com/kraftedhq/build-crm/crm"
	"go.opentelemetry.io/otel/trace"
	"go.uber.org/zap"
)

type inventoryHandler struct {
	items       crm.InventoryItemRepository
	allocations crm.MaterialAllocationRepository
	movements   crm.StockMovementRepository
	materials   crm.MaterialRepository
	warehouses  crm.WarehouseRepository
}

type inventoryItemData struct {
	ID              uuid.UUID `json:"id"`
	MaterialNumber  string    `json:"material_number"`
	MaterialName    string    `json:"material_name"`
	WarehouseNumber string    `json:"warehouse_number"`
	WarehouseName   string    `json:"warehouse_name"`
	Quantity        float64   `json:"quantity"`
	ReorderLevel    float64   `json:"reorder_level"`
	LowStock        bool      `json:"low_stock"`
}

type inventoryWarehouseData struct {
	ID                uuid.UUID `json:"id"`
	Name              string    `json:"name"`
	Location          string    `json:"location"`
	TotalSquareMetres float64   `json:"total_square_metres"`
}

type inventoryMovementData struct {
	ID            uuid.UUID `json:"id"`
	MovementDate  time.Time `json:"movement_date"`
	MaterialName  string    `json:"material_name"`
	WarehouseName string    `json:"warehouse_name"`
	MovementType  string    `json:"movement_type"`
	Quantity      float64   `json:"quantity"`
	Reference     string    `json:"reference"`
	Notes         string    `json:"notes"`
}

type inventoryAllocationData struct {
	ID             uuid.UUID `json:"id"`
	ProjectID      string    `json:"project_id"`
	MaterialID     string    `json:"material_id"`
	MaterialName   string    `json:"material_name"`
	WarehouseID    string    `json:"warehouse_id"`
	WarehouseName  string    `json:"warehouse_name"`
	Quantity       float64   `json:"quantity"`
	Status         string    `json:"status"`
	AllocationDate time.Time `json:"allocation_date"`
}

// @Description List inventory items with material and warehouse names.
// @Tags Inventory
// @Produce json
// @Security ApiKeyAuth
// @Success 200 {object} inventoryItemListResponse "Inventory fetched"
// @Failure 401 {object} APIStatus "Unauthorized"
// @Failure 500 {object} APIStatus "Could not fetch inventory"
// @Router /v1/inventory [get]
func (h *inventoryHandler) listItems(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	items, total, err := h.items.ListAll(ctx)
	if err != nil {
		logger.Error("could not list inventory", zap.Error(err))
		return newAPIStatus(http.StatusInternalServerError, "could not fetch inventory"), StatusFailed
	}

	materialNames, warehouseNames, err := h.referenceNames(ctx)
	if err != nil {
		logger.Error("could not load inventory references", zap.Error(err))
		return newAPIStatus(http.StatusInternalServerError, "could not fetch inventory"), StatusFailed
	}

	data := make([]inventoryItemData, 0, len(items))
	for _, item := range items {
		data = append(data, inventoryItemData{
			ID:              item.ID,
			MaterialNumber:  item.MaterialID.String(),
			MaterialName:    lookupName(materialNames, item.MaterialID),
			WarehouseNumber: item.WarehouseID.String(),
			WarehouseName:   lookupName(warehouseNames, item.WarehouseID),
			Quantity:        item.Quantity,
			ReorderLevel:    item.ReorderLevel,
			LowStock:        item.ReorderLevel > 0 && item.Quantity <= item.ReorderLevel,
		})
	}

	return inventoryItemListResponse{
		Data:      data,
		Total:     total,
		APIStatus: newAPIStatus(http.StatusOK, "inventory fetched"),
	}, StatusSuccess
}

// @Description List warehouses for inventory forms.
// @Tags Inventory
// @Produce json
// @Security ApiKeyAuth
// @Success 200 {object} inventoryWarehouseListResponse "Inventory warehouses fetched"
// @Failure 401 {object} APIStatus "Unauthorized"
// @Failure 500 {object} APIStatus "Could not fetch inventory warehouses"
// @Router /v1/inventory/warehouses [get]
func (h *inventoryHandler) listWarehouses(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	warehouses, total, err := h.warehouses.ListAll(ctx)
	if err != nil {
		logger.Error("could not list inventory warehouses", zap.Error(err))
		return newAPIStatus(http.StatusInternalServerError, "could not fetch inventory warehouses"), StatusFailed
	}

	data := make([]inventoryWarehouseData, 0, len(warehouses))
	for _, warehouse := range warehouses {
		data = append(data, inventoryWarehouseData{
			ID:                warehouse.ID,
			Name:              warehouse.Name,
			Location:          warehouse.Location,
			TotalSquareMetres: warehouse.TotalSquareMetres,
		})
	}

	return inventoryWarehouseListResponse{
		Data:      data,
		Total:     total,
		APIStatus: newAPIStatus(http.StatusOK, "inventory warehouses fetched"),
	}, StatusSuccess
}

// @Description List stock movements with material and warehouse names.
// @Tags Inventory
// @Produce json
// @Security ApiKeyAuth
// @Success 200 {object} inventoryMovementListResponse "Stock movements fetched"
// @Failure 401 {object} APIStatus "Unauthorized"
// @Failure 500 {object} APIStatus "Could not fetch stock movements"
// @Router /v1/inventory/movements [get]
func (h *inventoryHandler) listMovements(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	movements, total, err := h.movements.ListAll(ctx)
	if err != nil {
		logger.Error("could not list stock movements", zap.Error(err))
		return newAPIStatus(http.StatusInternalServerError, "could not fetch stock movements"), StatusFailed
	}

	materialNames, warehouseNames, err := h.referenceNames(ctx)
	if err != nil {
		logger.Error("could not load stock movement references", zap.Error(err))
		return newAPIStatus(http.StatusInternalServerError, "could not fetch stock movements"), StatusFailed
	}

	data := make([]inventoryMovementData, 0, len(movements))
	for _, movement := range movements {
		data = append(data, inventoryMovementData{
			ID:            movement.ID,
			MovementDate:  movement.MovementDate,
			MaterialName:  lookupName(materialNames, movement.MaterialID),
			WarehouseName: lookupName(warehouseNames, movement.WarehouseID),
			MovementType:  movement.MovementType,
			Quantity:      movement.Quantity,
			Reference:     movement.Reference,
			Notes:         movement.Notes,
		})
	}

	return inventoryMovementListResponse{
		Data:      data,
		Total:     total,
		APIStatus: newAPIStatus(http.StatusOK, "stock movements fetched"),
	}, StatusSuccess
}

// @Description List material allocations with material and warehouse names.
// @Tags Inventory
// @Produce json
// @Security ApiKeyAuth
// @Success 200 {object} inventoryAllocationListResponse "Material allocations fetched"
// @Failure 401 {object} APIStatus "Unauthorized"
// @Failure 500 {object} APIStatus "Could not fetch material allocations"
// @Router /v1/inventory/allocations [get]
func (h *inventoryHandler) listAllocations(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	allocations, total, err := h.allocations.ListAll(ctx)
	if err != nil {
		logger.Error("could not list material allocations", zap.Error(err))
		return newAPIStatus(http.StatusInternalServerError, "could not fetch material allocations"), StatusFailed
	}

	materialNames, warehouseNames, err := h.referenceNames(ctx)
	if err != nil {
		logger.Error("could not load allocation references", zap.Error(err))
		return newAPIStatus(http.StatusInternalServerError, "could not fetch material allocations"), StatusFailed
	}

	data := make([]inventoryAllocationData, 0, len(allocations))
	for _, allocation := range allocations {
		data = append(data, inventoryAllocationData{
			ID:             allocation.ID,
			ProjectID:      allocation.ProjectID.String(),
			MaterialID:     allocation.MaterialID.String(),
			MaterialName:   lookupName(materialNames, allocation.MaterialID),
			WarehouseID:    allocation.WarehouseID.String(),
			WarehouseName:  lookupName(warehouseNames, allocation.WarehouseID),
			Quantity:       allocation.Quantity,
			Status:         string(allocation.Status),
			AllocationDate: allocation.AllocationDate,
		})
	}

	return inventoryAllocationListResponse{
		Data:      data,
		Total:     total,
		APIStatus: newAPIStatus(http.StatusOK, "material allocations fetched"),
	}, StatusSuccess
}

func (h *inventoryHandler) referenceNames(ctx context.Context) (map[uuid.UUID]string, map[uuid.UUID]string, error) {
	materials, _, err := h.materials.ListAll(ctx, &crm.FindMaterialOptions{})
	if err != nil {
		return nil, nil, err
	}

	warehouses, _, err := h.warehouses.ListAll(ctx)
	if err != nil {
		return nil, nil, err
	}

	materialNames := make(map[uuid.UUID]string, len(materials))
	for _, material := range materials {
		materialNames[material.ID] = material.Name
	}

	warehouseNames := make(map[uuid.UUID]string, len(warehouses))
	for _, warehouse := range warehouses {
		warehouseNames[warehouse.ID] = warehouse.Name
	}

	return materialNames, warehouseNames, nil
}

func lookupName(names map[uuid.UUID]string, id uuid.UUID) string {
	if name, ok := names[id]; ok {
		return name
	}

	return id.String()
}

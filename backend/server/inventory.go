package server

import (
	"context"
	"errors"
	"net/http"
	"strings"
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
	projects    crm.ProjectRepository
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
	Number        string    `json:"number"`
	MovementDate  time.Time `json:"movement_date"`
	MaterialName  string    `json:"material_name"`
	WarehouseName string    `json:"warehouse_name"`
	MovementType  string    `json:"movement_type"`
	Quantity      float64   `json:"quantity"`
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
	ProjectName    string    `json:"project_name"`
}

type inventoryItemRequest struct {
	GenericRequest
	MaterialNumber  string  `json:"material_number"`
	WarehouseNumber string  `json:"warehouse_number"`
	Quantity        float64 `json:"quantity"`
	ReorderLevel    float64 `json:"reorder_level"`

	materialID  uuid.UUID
	warehouseID uuid.UUID
}

func (r *inventoryItemRequest) Validate() error {
	materialID, err := uuid.Parse(strings.TrimSpace(r.MaterialNumber))
	if err != nil {
		return errors.New("material number must be a valid UUID")
	}

	warehouseID, err := uuid.Parse(strings.TrimSpace(r.WarehouseNumber))
	if err != nil {
		return errors.New("warehouse number must be a valid UUID")
	}

	if r.Quantity < 0 {
		return errors.New("quantity cannot be negative")
	}

	if r.ReorderLevel < 0 {
		return errors.New("reorder level cannot be negative")
	}

	r.materialID = materialID
	r.warehouseID = warehouseID

	return nil
}

type stockMovementRequest struct {
	GenericRequest
	MaterialID   string  `json:"material_id"`
	WarehouseID  string  `json:"warehouse_id"`
	MovementType string  `json:"movement_type"`
	Quantity     float64 `json:"quantity"`
	Notes        string  `json:"notes"`

	materialID  uuid.UUID
	warehouseID uuid.UUID
}

func (r *stockMovementRequest) Validate() error {
	materialID, err := uuid.Parse(strings.TrimSpace(r.MaterialID))
	if err != nil {
		return errors.New("material id must be a valid UUID")
	}

	warehouseID, err := uuid.Parse(strings.TrimSpace(r.WarehouseID))
	if err != nil {
		return errors.New("warehouse id must be a valid UUID")
	}

	r.MovementType = strings.ToUpper(strings.TrimSpace(r.MovementType))
	if r.MovementType != "IN" && r.MovementType != "OUT" {
		return errors.New("movement type must be IN or OUT")
	}

	if r.Quantity <= 0 {
		return errors.New("quantity must be greater than zero")
	}

	r.Notes = sanitizeText(r.Notes)
	if len(r.Notes) > 500 {
		return errors.New("notes exceed the maximum length")
	}

	r.materialID = materialID
	r.warehouseID = warehouseID

	return nil
}

type materialAllocationRequest struct {
	GenericRequest
	ProjectID   string  `json:"project_id"`
	MaterialID  string  `json:"material_id"`
	WarehouseID string  `json:"warehouse_id"`
	Quantity    float64 `json:"quantity"`

	projectID   uuid.UUID
	materialID  uuid.UUID
	warehouseID uuid.UUID
}

func (r *materialAllocationRequest) Validate() error {
	var err error
	if r.projectID, err = uuid.Parse(strings.TrimSpace(r.ProjectID)); err != nil {
		return errors.New("project id must be a valid UUID")
	}

	if r.materialID, err = uuid.Parse(strings.TrimSpace(r.MaterialID)); err != nil {
		return errors.New("material id must be a valid UUID")
	}

	if r.warehouseID, err = uuid.Parse(strings.TrimSpace(r.WarehouseID)); err != nil {
		return errors.New("warehouse id must be a valid UUID")
	}

	if r.Quantity <= 0 {
		return errors.New("quantity must be greater than zero")
	}

	return nil
}

func (h *inventoryHandler) createItem(
	ctx context.Context,
	_ trace.Span,
	logger *zap.Logger,
	_ http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	req := new(inventoryItemRequest)
	if err := render.Bind(r, req); err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid request body"), StatusFailed
	}

	if err := req.Validate(); err != nil {
		return newAPIStatus(http.StatusBadRequest, err.Error()), StatusFailed
	}

	item, err := h.items.Create(ctx, &crm.InventoryItem{
		MaterialID: req.materialID, WarehouseID: req.warehouseID,
		Quantity: req.Quantity, ReorderLevel: req.ReorderLevel,
	})
	if err != nil {
		logger.Error("could not create inventory item", zap.Error(err))
		return newAPIStatus(http.StatusInternalServerError, "could not create inventory item"), StatusFailed
	}

	data, err := h.itemData(ctx, item)
	if err != nil {
		logger.Error("could not load inventory item references", zap.Error(err))
		return newAPIStatus(http.StatusInternalServerError, "could not fetch inventory item"), StatusFailed
	}

	return inventoryItemResponse{
		Data:      data,
		APIStatus: newAPIStatus(http.StatusCreated, "inventory item created"),
	}, StatusSuccess
}

func (h *inventoryHandler) listItem(
	ctx context.Context,
	_ trace.Span,
	logger *zap.Logger,
	_ http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	id, err := parseResourceID(r)
	if err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid inventory item id"), StatusFailed
	}

	item, err := h.items.List(ctx, id)
	if err != nil {
		return newAPIStatus(http.StatusNotFound, "inventory item not found"), StatusFailed
	}

	data, err := h.itemData(ctx, item)
	if err != nil {
		logger.Error("could not load inventory item references", zap.Error(err))
		return newAPIStatus(http.StatusInternalServerError, "could not fetch inventory item"), StatusFailed
	}

	return inventoryItemResponse{
		Data:      data,
		APIStatus: newAPIStatus(http.StatusOK, "inventory item fetched"),
	}, StatusSuccess
}

func (h *inventoryHandler) updateItem(
	ctx context.Context,
	_ trace.Span,
	logger *zap.Logger,
	_ http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	id, err := parseResourceID(r)
	if err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid inventory item id"), StatusFailed
	}

	req := new(inventoryItemRequest)
	if err := render.Bind(r, req); err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid request body"), StatusFailed
	}

	if err := req.Validate(); err != nil {
		return newAPIStatus(http.StatusBadRequest, err.Error()), StatusFailed
	}

	if _, err := h.items.List(ctx, id); err != nil {
		return newAPIStatus(http.StatusNotFound, "inventory item not found"), StatusFailed
	}

	item, err := h.items.Update(ctx, &crm.InventoryItem{
		ID: id, MaterialID: req.materialID, WarehouseID: req.warehouseID,
		Quantity: req.Quantity, ReorderLevel: req.ReorderLevel,
	})
	if err != nil {
		logger.Error("could not update inventory item", zap.Error(err))
		return newAPIStatus(http.StatusInternalServerError, "could not update inventory item"), StatusFailed
	}

	data, err := h.itemData(ctx, item)
	if err != nil {
		logger.Error("could not load inventory item references", zap.Error(err))
		return newAPIStatus(http.StatusInternalServerError, "could not fetch inventory item"), StatusFailed
	}

	return inventoryItemResponse{
		Data:      data,
		APIStatus: newAPIStatus(http.StatusOK, "inventory item updated"),
	}, StatusSuccess
}

func (h *inventoryHandler) deleteItem(
	ctx context.Context,
	_ trace.Span,
	logger *zap.Logger,
	_ http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	id, err := parseResourceID(r)
	if err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid inventory item id"), StatusFailed
	}

	if _, err := h.items.List(ctx, id); err != nil {
		return newAPIStatus(http.StatusNotFound, "inventory item not found"), StatusFailed
	}

	if err := h.items.Delete(ctx, id); err != nil {
		logger.Error("could not delete inventory item", zap.Error(err))
		return newAPIStatus(http.StatusInternalServerError, "could not delete inventory item"), StatusFailed
	}

	return deletedAPIResponse{APIStatus: newAPIStatus(http.StatusOK, "inventory item deleted")}, StatusSuccess
}

func (h *inventoryHandler) createMovement(
	ctx context.Context,
	_ trace.Span,
	logger *zap.Logger,
	_ http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	req := new(stockMovementRequest)
	if err := render.Bind(r, req); err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid request body"), StatusFailed
	}

	if err := req.Validate(); err != nil {
		return newAPIStatus(http.StatusBadRequest, err.Error()), StatusFailed
	}

	movement, err := h.movements.Create(ctx, &crm.StockMovement{
		MaterialID: req.materialID, WarehouseID: req.warehouseID, MovementType: req.MovementType,
		Quantity: req.Quantity, Notes: req.Notes, MovementDate: time.Now(),
	})
	if err != nil {
		logger.Error("could not record stock movement", zap.Error(err))
		return newAPIStatus(http.StatusConflict, err.Error()), StatusFailed
	}

	return stockMovementResponse{
		Data:      movement,
		APIStatus: newAPIStatus(http.StatusCreated, "stock movement recorded"),
	}, StatusSuccess
}

func (h *inventoryHandler) createAllocation(
	ctx context.Context,
	_ trace.Span,
	logger *zap.Logger,
	_ http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	req := new(materialAllocationRequest)
	if err := render.Bind(r, req); err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid request body"), StatusFailed
	}

	if err := req.Validate(); err != nil {
		return newAPIStatus(http.StatusBadRequest, err.Error()), StatusFailed
	}

	allocation, err := h.allocations.Create(ctx, &crm.MaterialAllocation{
		ProjectID: req.projectID, MaterialID: req.materialID, WarehouseID: req.warehouseID,
		Quantity: req.Quantity, Status: crm.MaterialAllocationStatus("ALLOCATED"), AllocationDate: time.Now(),
	})
	if err != nil {
		logger.Error("could not allocate materials", zap.Error(err))
		return newAPIStatus(http.StatusConflict, err.Error()), StatusFailed
	}

	return materialAllocationResponse{
		Data:      allocation,
		APIStatus: newAPIStatus(http.StatusCreated, "materials allocated"),
	}, StatusSuccess
}

func (h *inventoryHandler) itemData(ctx context.Context, item *crm.InventoryItem) (inventoryItemData, error) {
	materialNames, warehouseNames, err := h.referenceNames(ctx)
	if err != nil {
		return inventoryItemData{}, err
	}

	return inventoryItemData{
		ID: item.ID, MaterialNumber: item.MaterialID.String(), MaterialName: lookupName(materialNames, item.MaterialID),
		WarehouseNumber: item.WarehouseID.String(), WarehouseName: lookupName(warehouseNames, item.WarehouseID),
		Quantity: item.Quantity, ReorderLevel: item.ReorderLevel,
		LowStock: item.ReorderLevel > 0 && item.Quantity <= item.ReorderLevel,
	}, nil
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
			Number:        movement.Number,
			MovementDate:  movement.MovementDate,
			MaterialName:  lookupName(materialNames, movement.MaterialID),
			WarehouseName: lookupName(warehouseNames, movement.WarehouseID),
			MovementType:  movement.MovementType,
			Quantity:      movement.Quantity,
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

	projectNames := make(map[uuid.UUID]string)

	if h.projects != nil {
		projects, _, err := h.projects.ListAll(ctx, &crm.FindProjectOptions{})
		if err != nil {
			logger.Error("could not load allocation projects", zap.Error(err))
			return newAPIStatus(http.StatusInternalServerError, "could not fetch material allocations"), StatusFailed
		}

		for _, project := range projects {
			projectNames[project.ID] = project.Name
		}
	}

	data := make([]inventoryAllocationData, 0, len(allocations))
	for _, allocation := range allocations {
		data = append(data, inventoryAllocationData{
			ID:             allocation.ID,
			ProjectID:      allocation.ProjectID.String(),
			ProjectName:    lookupName(projectNames, allocation.ProjectID),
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

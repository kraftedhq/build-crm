package server

import (
	"context"
	"fmt"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/google/uuid"
	"github.com/kraftedhq/build-crm/crm"
	crm_mocks "github.com/kraftedhq/build-crm/crm/mocks"
	"go.uber.org/mock/gomock"
	"go.uber.org/zap"
)

type testStockMovementRepository struct {
	create func(context.Context, *crm.StockMovement) (*crm.StockMovement, error)
}

func (r testStockMovementRepository) Create(
	ctx context.Context,
	movement *crm.StockMovement,
) (*crm.StockMovement, error) {
	return r.create(ctx, movement)
}

func (testStockMovementRepository) List(context.Context, uuid.UUID) (*crm.StockMovement, error) {
	return nil, nil
}

func (testStockMovementRepository) ListAll(context.Context) ([]*crm.StockMovement, int64, error) {
	return nil, 0, nil
}

func TestCreateStockMovementEndpoint(t *testing.T) {
	materialID := uuid.New()
	warehouseID := uuid.New()
	repository := testStockMovementRepository{
		create: func(_ context.Context, movement *crm.StockMovement) (*crm.StockMovement, error) {
			if movement.MaterialID != materialID || movement.WarehouseID != warehouseID ||
				movement.MovementType != "IN" || movement.Quantity != 12.5 {
				t.Errorf("unexpected stock movement payload: %#v", movement)
			}

			return movement, nil
		},
	}

	body := fmt.Sprintf(
		`{"material_id":%q,"warehouse_id":%q,"movement_type":"IN","quantity":12.5,"notes":"delivery"}`,
		materialID, warehouseID,
	)
	request := httptest.NewRequest("POST", "/v1/inventory/movements", strings.NewReader(body))
	request.Header.Set("Content-Type", "application/json")

	response, status := (&inventoryHandler{movements: repository}).createMovement(
		context.Background(), nil, zap.NewNop(), httptest.NewRecorder(), request,
	)
	if status != StatusSuccess {
		t.Fatalf("expected successful status, got %v", status)
	}

	if _, ok := response.(stockMovementResponse); !ok {
		t.Fatalf("expected stockMovementResponse, got %T", response)
	}
}

func TestCreateAllocationRejectsInvalidQuantity(t *testing.T) {
	controller := gomock.NewController(t)
	repository := crm_mocks.NewMockMaterialAllocationRepository(controller)
	body := fmt.Sprintf(
		`{"project_id":%q,"material_id":%q,"warehouse_id":%q,"quantity":0}`,
		uuid.New(), uuid.New(), uuid.New(),
	)
	request := httptest.NewRequest("POST", "/v1/inventory/allocations", strings.NewReader(body))
	request.Header.Set("Content-Type", "application/json")

	_, status := (&inventoryHandler{allocations: repository}).createAllocation(
		context.Background(), nil, zap.NewNop(), httptest.NewRecorder(), request,
	)
	if status != StatusFailed {
		t.Fatalf("expected failed status for zero quantity, got %v", status)
	}
}

func TestInventoryItemRequestValidatesIdentifiersAndQuantities(t *testing.T) {
	request := inventoryItemRequest{
		MaterialNumber:  uuid.NewString(),
		WarehouseNumber: uuid.NewString(),
		Quantity:        0,
		ReorderLevel:    0,
	}
	if err := request.Validate(); err != nil {
		t.Fatalf("expected zero quantities to be valid, got %v", err)
	}

	if request.materialID == uuid.Nil || request.warehouseID == uuid.Nil {
		t.Fatal("expected validated UUIDs to be parsed")
	}

	request.Quantity = -1
	if err := request.Validate(); err == nil {
		t.Fatal("expected negative quantity to be rejected")
	}
}

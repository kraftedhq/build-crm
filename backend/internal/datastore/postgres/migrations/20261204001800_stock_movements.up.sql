CREATE TABLE stock_movements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    material_id UUID NOT NULL REFERENCES materials (id),
    warehouse_id UUID NOT NULL REFERENCES warehouses (id),
    movement_type VARCHAR(20) NOT NULL,
    quantity NUMERIC NOT NULL,
    reference VARCHAR(100),
    notes VARCHAR(500),
    movement_date TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMPTZ
);

CREATE INDEX idx_stock_movements_material_id ON stock_movements (material_id);
CREATE INDEX idx_stock_movements_warehouse_id ON stock_movements (warehouse_id);
CREATE INDEX idx_stock_movements_movement_date ON stock_movements (movement_date);
CREATE INDEX idx_stock_movements_deleted_at ON stock_movements (deleted_at);
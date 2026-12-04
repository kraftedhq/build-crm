CREATE TABLE inventory_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    material_id UUID NOT NULL REFERENCES materials (id),
    warehouse_id UUID NOT NULL REFERENCES warehouses (id),
    quantity NUMERIC NOT NULL DEFAULT 0,
    reorder_level NUMERIC NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMPTZ,
    CONSTRAINT inventory_items_material_warehouse UNIQUE (material_id, warehouse_id)
);

CREATE INDEX idx_inventory_items_warehouse_id ON inventory_items (warehouse_id);
CREATE INDEX idx_inventory_items_deleted_at ON inventory_items (deleted_at);
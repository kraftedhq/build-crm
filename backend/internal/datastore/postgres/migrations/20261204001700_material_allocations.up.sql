CREATE TABLE material_allocations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL,
    material_id UUID NOT NULL REFERENCES materials (id),
    warehouse_id UUID NOT NULL REFERENCES warehouses (id),
    quantity NUMERIC NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'ALLOCATED',
    allocation_date TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMPTZ
);

CREATE INDEX idx_material_allocations_project_id ON material_allocations (project_id);
CREATE INDEX idx_material_allocations_material_id ON material_allocations (material_id);
CREATE INDEX idx_material_allocations_warehouse_id ON material_allocations (warehouse_id);
CREATE INDEX idx_material_allocations_allocation_date ON material_allocations (allocation_date);
CREATE INDEX idx_material_allocations_deleted_at ON material_allocations (deleted_at);
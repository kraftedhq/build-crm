CREATE TABLE subcontracts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id VARCHAR(36) NOT NULL,
    project_id UUID,
    supplier_id UUID REFERENCES suppliers (id),
    number VARCHAR(50) NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'DRAFT',
    currency_code CHAR(3) NOT NULL DEFAULT 'USD',
    contract_date DATE,
    start_date DATE,
    end_date DATE,
    contract_value NUMERIC(18,2) NOT NULL DEFAULT 0,
    retention_percent NUMERIC(5,2) NOT NULL DEFAULT 0,
    payment_terms TEXT,
    scope_of_work TEXT,
    notes TEXT,
    created_by VARCHAR(36) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMPTZ
);

CREATE INDEX idx_subcontracts_supplier_id ON subcontracts (supplier_id);
CREATE INDEX idx_subcontracts_tenant_status ON subcontracts (tenant_id, status);
CREATE INDEX idx_subcontracts_deleted_at ON subcontracts (deleted_at);
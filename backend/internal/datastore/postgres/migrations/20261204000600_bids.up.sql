CREATE TABLE bids (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id VARCHAR(36) NOT NULL,
    project_id UUID,
    number VARCHAR(50) NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'DRAFT',
    published_at TIMESTAMPTZ,
    submission_deadline TIMESTAMPTZ,
    opening_date TIMESTAMPTZ,
    awarded_to UUID,
    currency_code CHAR(3) NOT NULL DEFAULT 'USD',
    estimated_value NUMERIC(18,2) NOT NULL DEFAULT 0,
    documents JSONB NOT NULL DEFAULT '[]'::JSONB,
    notes TEXT,
    created_by VARCHAR(36) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMPTZ
);

CREATE INDEX idx_bids_tenant_project_status ON bids (tenant_id, project_id, status);
CREATE INDEX idx_bids_deleted_at ON bids (deleted_at);
CREATE TABLE requisitions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id VARCHAR(36) NOT NULL,
    project_id UUID,
    number VARCHAR(50) NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'DRAFT',
    requested_by VARCHAR(36) NOT NULL,
    approved_by VARCHAR(36),
    department VARCHAR(100),
    required_date DATE,
    submitted_at TIMESTAMPTZ,
    approved_at TIMESTAMPTZ,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMPTZ
);

CREATE INDEX idx_requisitions_tenant_project_status ON requisitions (tenant_id, project_id, status);
CREATE INDEX idx_requisitions_requested_by ON requisitions (requested_by);
CREATE INDEX idx_requisitions_deleted_at ON requisitions (deleted_at);
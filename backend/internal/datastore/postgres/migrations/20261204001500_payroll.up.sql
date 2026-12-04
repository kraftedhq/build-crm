CREATE TABLE payroll (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id VARCHAR(36) NOT NULL,
    personnel_id UUID NOT NULL REFERENCES personnel (id),
    period_start DATE NOT NULL,
    period_end DATE NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'DRAFT',
    currency_code CHAR(3) NOT NULL DEFAULT 'USD',
    basic_salary NUMERIC(18,2) NOT NULL DEFAULT 0,
    allowances NUMERIC(18,2) NOT NULL DEFAULT 0,
    deductions NUMERIC(18,2) NOT NULL DEFAULT 0,
    net_pay NUMERIC(18,2) NOT NULL DEFAULT 0,
    paid_at TIMESTAMPTZ,
    notes TEXT,
    created_by VARCHAR(36) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMPTZ
);

CREATE INDEX idx_payroll_personnel_id ON payroll (personnel_id);
CREATE INDEX idx_payroll_tenant_period ON payroll (tenant_id, period_start, period_end);
CREATE INDEX idx_payroll_tenant_status ON payroll (tenant_id, status);
CREATE INDEX idx_payroll_deleted_at ON payroll (deleted_at);
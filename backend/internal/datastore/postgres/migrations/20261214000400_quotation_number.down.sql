DROP INDEX IF EXISTS idx_quotations_tenant_number;
ALTER TABLE quotations RENAME COLUMN number TO quotation_number;
CREATE UNIQUE INDEX IF NOT EXISTS idx_quotations_tenant_quotation_number
    ON quotations (tenant_id, quotation_number);
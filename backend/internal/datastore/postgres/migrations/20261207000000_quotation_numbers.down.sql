DROP INDEX IF EXISTS idx_quotations_salesperson_id;
DROP INDEX IF EXISTS idx_quotations_tenant_quotation_number;
ALTER TABLE quotations
    DROP COLUMN IF EXISTS salesperson_id,
    DROP COLUMN IF EXISTS quotation_number;
ALTER TABLE quotation_sequences
    DROP COLUMN IF EXISTS reset_period,
    DROP COLUMN IF EXISTS include_year,
    DROP COLUMN IF EXISTS padding,
    DROP COLUMN IF EXISTS start_number;

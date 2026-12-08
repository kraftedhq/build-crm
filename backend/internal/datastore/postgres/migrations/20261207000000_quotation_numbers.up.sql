ALTER TABLE quotations
    ADD COLUMN IF NOT EXISTS quotation_number VARCHAR(50),
    ADD COLUMN IF NOT EXISTS salesperson_id VARCHAR(36);

ALTER TABLE quotation_sequences
    ADD COLUMN IF NOT EXISTS start_number BIGINT NOT NULL DEFAULT 1,
    ADD COLUMN IF NOT EXISTS padding INTEGER NOT NULL DEFAULT 6,
    ADD COLUMN IF NOT EXISTS include_year BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN IF NOT EXISTS reset_period VARCHAR(20) NOT NULL DEFAULT 'YEARLY';

WITH ranked AS (
    SELECT id, 'QT-' || LPAD((ROW_NUMBER() OVER (ORDER BY created_at, id))::TEXT, 6, '0') AS number
    FROM quotations
    WHERE quotation_number IS NULL
)
UPDATE quotations q
SET quotation_number = ranked.number
FROM ranked
WHERE q.id = ranked.id;

ALTER TABLE quotations ALTER COLUMN quotation_number SET NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS idx_quotations_tenant_quotation_number
    ON quotations (tenant_id, quotation_number);
CREATE INDEX IF NOT EXISTS idx_quotations_salesperson_id ON quotations (salesperson_id);

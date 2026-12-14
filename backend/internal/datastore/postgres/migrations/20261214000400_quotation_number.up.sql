ALTER TABLE quotations RENAME COLUMN quotation_number TO number;

DROP INDEX IF EXISTS idx_quotations_tenant_quotation_number;
CREATE UNIQUE INDEX IF NOT EXISTS idx_quotations_tenant_number
    ON quotations (tenant_id, number);

INSERT INTO code_sequences (entity, prefix, current_value, padding)
SELECT
    'quotation',
    'QT',
    COALESCE(MAX((regexp_match(number, '^QT-([0-9]+)$'))[1]::BIGINT), 0),
    6
FROM quotations
ON CONFLICT (entity) DO UPDATE SET
    prefix = EXCLUDED.prefix,
    current_value = GREATEST(code_sequences.current_value, EXCLUDED.current_value),
    padding = EXCLUDED.padding,
    updated_at = CURRENT_TIMESTAMP;
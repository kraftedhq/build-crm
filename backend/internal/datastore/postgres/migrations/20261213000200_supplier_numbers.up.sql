ALTER TABLE suppliers
    ADD COLUMN number VARCHAR(50);

WITH numbered_suppliers AS (
    SELECT id, ROW_NUMBER() OVER (ORDER BY created_at, id) AS sequence_number
    FROM suppliers
)
UPDATE suppliers AS supplier
SET number = 'SUP-' || numbered_suppliers.sequence_number::TEXT
FROM numbered_suppliers
WHERE supplier.id = numbered_suppliers.id;

ALTER TABLE suppliers
    ALTER COLUMN number SET NOT NULL;

CREATE UNIQUE INDEX idx_suppliers_number
    ON suppliers (number);

INSERT INTO code_sequences (entity, prefix, current_value, padding)
VALUES ('supplier', 'SUP', (SELECT COUNT(*) FROM suppliers), 0)
ON CONFLICT (entity) DO UPDATE SET
    prefix = EXCLUDED.prefix,
    current_value = GREATEST(code_sequences.current_value, EXCLUDED.current_value),
    padding = EXCLUDED.padding,
    updated_at = CURRENT_TIMESTAMP;

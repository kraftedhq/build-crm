ALTER TABLE stock_movements
    ADD COLUMN number VARCHAR(50);

WITH numbered_movements AS (
    SELECT id, ROW_NUMBER() OVER (ORDER BY created_at, id) AS sequence_number
    FROM stock_movements
)
UPDATE stock_movements AS movement
SET number = 'SM-' || numbered_movements.sequence_number::TEXT
FROM numbered_movements
WHERE movement.id = numbered_movements.id;

ALTER TABLE stock_movements
    ALTER COLUMN number SET NOT NULL;

CREATE UNIQUE INDEX idx_stock_movements_number
    ON stock_movements (number);

ALTER TABLE stock_movements
    DROP COLUMN IF EXISTS reference;

INSERT INTO code_sequences (entity, prefix, current_value, padding)
VALUES ('stock_movement', 'SM', (SELECT COUNT(*) FROM stock_movements), 0)
ON CONFLICT (entity) DO UPDATE SET
    prefix = EXCLUDED.prefix,
    current_value = GREATEST(code_sequences.current_value, EXCLUDED.current_value),
    padding = EXCLUDED.padding,
    updated_at = CURRENT_TIMESTAMP;

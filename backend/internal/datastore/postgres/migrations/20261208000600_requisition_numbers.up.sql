WITH numbered_requisitions AS (
    SELECT id, ROW_NUMBER() OVER (ORDER BY created_at, id) AS sequence_number
    FROM requisitions
)
UPDATE requisitions AS requisition
SET number = 'REQ-' || numbered_requisitions.sequence_number::TEXT
FROM numbered_requisitions
WHERE requisition.id = numbered_requisitions.id;

ALTER TABLE requisitions
    ALTER COLUMN number SET NOT NULL;

CREATE UNIQUE INDEX idx_requisitions_number
    ON requisitions (number);

INSERT INTO code_sequences (entity, prefix, current_value, padding)
VALUES ('requisition', 'REQ', (SELECT COUNT(*) FROM requisitions), 0)
ON CONFLICT (entity) DO UPDATE SET
    prefix = EXCLUDED.prefix,
    current_value = GREATEST(code_sequences.current_value, EXCLUDED.current_value),
    padding = EXCLUDED.padding,
    updated_at = CURRENT_TIMESTAMP;

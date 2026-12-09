WITH numbered_requisitions AS (
    SELECT id, ROW_NUMBER() OVER (ORDER BY created_at, id) AS sequence_number
    FROM requisitions
)
UPDATE requisitions AS requisition
SET number = 'REQ-' || LPAD(numbered_requisitions.sequence_number::TEXT, 4, '0')
FROM numbered_requisitions
WHERE requisition.id = numbered_requisitions.id;

UPDATE code_sequences
SET prefix = 'REQ', padding = 4, updated_at = CURRENT_TIMESTAMP
WHERE entity = 'requisition';

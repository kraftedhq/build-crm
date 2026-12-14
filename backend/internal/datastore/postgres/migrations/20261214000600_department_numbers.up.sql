ALTER TABLE departments
    ADD COLUMN number VARCHAR(20);

WITH numbered_departments AS (
    SELECT id, ROW_NUMBER() OVER (ORDER BY created_at, id) AS sequence_number
    FROM departments
)
UPDATE departments AS department
SET number = 'DEPARTMENT-' || LPAD(numbered_departments.sequence_number::TEXT, 4, '0')
FROM numbered_departments
WHERE department.id = numbered_departments.id;

ALTER TABLE departments
    ALTER COLUMN number SET NOT NULL;

CREATE UNIQUE INDEX idx_departments_number ON departments (number);

INSERT INTO code_sequences (entity, prefix, current_value, padding)
VALUES ('department', 'DPT', (SELECT COUNT(*) FROM departments), 0)
ON CONFLICT (entity) DO UPDATE SET
    prefix = EXCLUDED.prefix,
    current_value = GREATEST(code_sequences.current_value, EXCLUDED.current_value),
    padding = EXCLUDED.padding,
    updated_at = CURRENT_TIMESTAMP;
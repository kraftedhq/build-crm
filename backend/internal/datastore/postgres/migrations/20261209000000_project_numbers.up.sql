ALTER TABLE projects
    ADD COLUMN number VARCHAR(50);

WITH numbered_projects AS (
    SELECT id, ROW_NUMBER() OVER (ORDER BY created_at, id) AS sequence_number
    FROM projects
)
UPDATE projects AS project
SET number = 'PRJ-' || numbered_projects.sequence_number::TEXT
FROM numbered_projects
WHERE project.id = numbered_projects.id;

ALTER TABLE projects
    ALTER COLUMN number SET NOT NULL;

CREATE UNIQUE INDEX idx_projects_number
    ON projects (number);

INSERT INTO code_sequences (entity, prefix, current_value, padding)
VALUES ('project', 'PRJ', (SELECT COUNT(*) FROM projects), 0)
ON CONFLICT (entity) DO UPDATE SET
    prefix = EXCLUDED.prefix,
    current_value = GREATEST(code_sequences.current_value, EXCLUDED.current_value),
    padding = EXCLUDED.padding,
    updated_at = CURRENT_TIMESTAMP;

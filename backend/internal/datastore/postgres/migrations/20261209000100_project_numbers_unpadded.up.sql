WITH numbered_projects AS (
    SELECT id, ROW_NUMBER() OVER (ORDER BY created_at, id) AS sequence_number
    FROM projects
)
UPDATE projects AS project
SET number = 'PRJ-' || numbered_projects.sequence_number::TEXT
FROM numbered_projects
WHERE project.id = numbered_projects.id;

UPDATE code_sequences
SET prefix = 'PRJ', padding = 0, updated_at = CURRENT_TIMESTAMP
WHERE entity = 'project';

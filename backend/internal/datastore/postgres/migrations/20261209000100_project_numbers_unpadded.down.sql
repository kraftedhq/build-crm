WITH numbered_projects AS (
    SELECT id, ROW_NUMBER() OVER (ORDER BY created_at, id) AS sequence_number
    FROM projects
)
UPDATE projects AS project
SET number = 'PRJ-' || LPAD(numbered_projects.sequence_number::TEXT, 4, '0')
FROM numbered_projects
WHERE project.id = numbered_projects.id;

UPDATE code_sequences
SET prefix = 'PRJ', padding = 4, updated_at = CURRENT_TIMESTAMP
WHERE entity = 'project';

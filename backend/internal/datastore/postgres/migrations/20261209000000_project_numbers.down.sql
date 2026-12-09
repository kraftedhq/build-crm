DELETE FROM code_sequences WHERE entity = 'project';
DROP INDEX IF EXISTS idx_projects_number;
ALTER TABLE projects DROP COLUMN IF EXISTS number;

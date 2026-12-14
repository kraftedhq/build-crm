DROP INDEX IF EXISTS idx_departments_number;
ALTER TABLE departments
    DROP COLUMN IF EXISTS number;
DELETE FROM code_sequences WHERE entity = 'department';
DROP INDEX IF EXISTS idx_personnel_department_id;

ALTER TABLE personnel
    DROP COLUMN IF EXISTS department_id;

DROP TABLE IF EXISTS departments;

DROP INDEX IF EXISTS idx_work_activities_project_id;

ALTER TABLE work_activities
    DROP COLUMN IF EXISTS project_id;
DROP INDEX IF EXISTS idx_work_activities_number;

ALTER TABLE work_activities
    DROP COLUMN IF EXISTS number;

DROP TABLE IF EXISTS code_sequences;
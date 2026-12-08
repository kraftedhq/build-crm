CREATE TABLE code_sequences (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    entity VARCHAR(100) NOT NULL UNIQUE,
    prefix VARCHAR(20) NOT NULL,
    current_value BIGINT NOT NULL DEFAULT 0,
    padding INTEGER NOT NULL DEFAULT 4,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMPTZ
);

ALTER TABLE work_activities
    ADD COLUMN number VARCHAR(50);

WITH numbered_activities AS (
    SELECT id, ROW_NUMBER() OVER (ORDER BY created_at, id) AS sequence_number
    FROM work_activities
)
UPDATE work_activities AS activity
SET number = 'ERP-' || numbered_activities.sequence_number::TEXT
FROM numbered_activities
WHERE activity.id = numbered_activities.id;

ALTER TABLE work_activities
    ALTER COLUMN number SET NOT NULL;

CREATE UNIQUE INDEX idx_work_activities_number ON work_activities (number);

INSERT INTO code_sequences (entity, prefix, current_value, padding)
VALUES ('work_activity', 'ERP', (SELECT COUNT(*) FROM work_activities), 0);
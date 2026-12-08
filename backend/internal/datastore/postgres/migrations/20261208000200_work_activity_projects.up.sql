ALTER TABLE work_activities
    ADD COLUMN project_id UUID REFERENCES projects (id) ON DELETE SET NULL;

CREATE INDEX idx_work_activities_project_id ON work_activities (project_id);
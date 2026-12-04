CREATE TABLE work_activities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    stage VARCHAR(50) NOT NULL DEFAULT 'PLANNED',
    position INTEGER NOT NULL DEFAULT 0,
    customer_id UUID REFERENCES customers (id),
    address VARCHAR(500),
    description TEXT,
    assigned_person VARCHAR(36) NOT NULL,
    estimate NUMERIC NOT NULL DEFAULT 0,
    notes TEXT,
    people_involved TEXT,
    tools_needed TEXT,
    in_charge VARCHAR(36) NOT NULL,
    start_date TIMESTAMPTZ NOT NULL,
    estimated_completion TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMPTZ
);

CREATE INDEX idx_work_activities_customer_id ON work_activities (customer_id);
CREATE INDEX idx_work_activities_stage ON work_activities (stage);
CREATE INDEX idx_work_activities_assigned_person ON work_activities (assigned_person);
CREATE INDEX idx_work_activities_start_date ON work_activities (start_date);
CREATE INDEX idx_work_activities_deleted_at ON work_activities (deleted_at);
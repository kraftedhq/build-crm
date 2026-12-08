CREATE TABLE departments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    headed_by UUID REFERENCES personnel (id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMPTZ
);

CREATE INDEX idx_departments_deleted_at ON departments (deleted_at);

ALTER TABLE personnel
    ADD COLUMN department_id UUID REFERENCES departments (id) ON DELETE SET NULL;

CREATE INDEX idx_personnel_department_id ON personnel (department_id);

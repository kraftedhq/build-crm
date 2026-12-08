ALTER TABLE projects ADD COLUMN tenant_id VARCHAR(36) NOT NULL DEFAULT '';
ALTER TABLE projects ALTER COLUMN tenant_id DROP DEFAULT;
CREATE INDEX idx_projects_tenant_status ON projects (tenant_id, status);
DROP INDEX IF EXISTS idx_projects_tenant_status;
ALTER TABLE projects DROP COLUMN IF EXISTS tenant_id;
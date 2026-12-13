UPDATE personnel
SET job_title = role
WHERE (job_title IS NULL OR BTRIM(job_title) = '')
  AND role IS NOT NULL
  AND BTRIM(role) <> '';

ALTER TABLE personnel DROP COLUMN role;
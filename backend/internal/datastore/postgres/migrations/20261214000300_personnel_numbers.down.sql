DELETE FROM code_sequences WHERE entity = 'personnel';

DROP INDEX IF EXISTS idx_personnel_number;

ALTER TABLE personnel
    DROP COLUMN IF EXISTS number;

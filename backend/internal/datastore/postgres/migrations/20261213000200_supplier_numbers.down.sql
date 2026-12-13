DELETE FROM code_sequences WHERE entity = 'supplier';

DROP INDEX IF EXISTS idx_suppliers_number;

ALTER TABLE suppliers
    DROP COLUMN IF EXISTS number;

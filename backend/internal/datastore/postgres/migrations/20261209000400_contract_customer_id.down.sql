DROP INDEX IF EXISTS idx_contracts_customer_id;

ALTER TABLE contracts
    DROP COLUMN IF EXISTS customer_id;

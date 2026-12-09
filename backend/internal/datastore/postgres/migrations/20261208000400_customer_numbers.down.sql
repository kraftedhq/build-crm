DELETE FROM code_sequences
WHERE entity = 'customer';

DROP INDEX IF EXISTS idx_customers_generated_customer_number;

ALTER TABLE customers
    DROP COLUMN IF EXISTS generated_customer_number;
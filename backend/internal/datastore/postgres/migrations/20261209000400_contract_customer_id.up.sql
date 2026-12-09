ALTER TABLE contracts
    ADD COLUMN IF NOT EXISTS customer_id UUID REFERENCES customers (id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_contracts_customer_id
    ON contracts (customer_id);

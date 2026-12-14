UPDATE customers
SET generated_customer_number = 'CST-' || generated_customer_number::BIGINT::TEXT
WHERE generated_customer_number ~ '^[0-9]+$';

UPDATE code_sequences
SET prefix = 'CST',
    padding = 0,
    updated_at = CURRENT_TIMESTAMP
WHERE entity = 'customer';
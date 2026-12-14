UPDATE customers
SET generated_customer_number = SPLIT_PART(generated_customer_number, '-', 2)::BIGINT::TEXT
WHERE generated_customer_number LIKE 'CST-%';

UPDATE code_sequences
SET prefix = '',
    padding = 0,
    updated_at = CURRENT_TIMESTAMP
WHERE entity = 'customer';
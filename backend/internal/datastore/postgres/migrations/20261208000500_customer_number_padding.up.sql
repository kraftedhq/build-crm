UPDATE customers
SET generated_customer_number = 'CST-' || SPLIT_PART(generated_customer_number, '-', 2)::BIGINT::TEXT
WHERE generated_customer_number LIKE 'CST-%';

UPDATE code_sequences
SET padding = 0,
    updated_at = CURRENT_TIMESTAMP
WHERE entity = 'customer';
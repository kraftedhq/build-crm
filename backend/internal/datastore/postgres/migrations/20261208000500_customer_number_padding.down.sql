UPDATE customers
SET generated_customer_number = 'CST-' || LPAD(SPLIT_PART(generated_customer_number, '-', 2)::BIGINT::TEXT, 4, '0')
WHERE generated_customer_number LIKE 'CST-%';

UPDATE code_sequences
SET padding = 4,
    updated_at = CURRENT_TIMESTAMP
WHERE entity = 'customer';
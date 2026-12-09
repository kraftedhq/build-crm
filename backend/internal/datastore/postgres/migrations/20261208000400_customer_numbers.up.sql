ALTER TABLE customers
    ADD COLUMN generated_customer_number VARCHAR(50);

WITH numbered_customers AS (
    SELECT id, ROW_NUMBER() OVER (ORDER BY created_at, id) AS sequence_number
    FROM customers
)
UPDATE customers AS customer
SET generated_customer_number = 'CST-' || LPAD(numbered_customers.sequence_number::TEXT, 4, '0')
FROM numbered_customers
WHERE customer.id = numbered_customers.id;

ALTER TABLE customers
    ALTER COLUMN generated_customer_number SET NOT NULL;

CREATE UNIQUE INDEX idx_customers_generated_customer_number
    ON customers (generated_customer_number);

INSERT INTO code_sequences (entity, prefix, current_value, padding)
VALUES ('customer', 'CST', (SELECT COUNT(*) FROM customers), 4);
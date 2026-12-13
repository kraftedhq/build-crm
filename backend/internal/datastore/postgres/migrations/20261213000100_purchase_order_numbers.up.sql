WITH numbered_purchase_orders AS (
    SELECT id, ROW_NUMBER() OVER (ORDER BY created_at, id) AS sequence_number
    FROM purchase_orders
)
UPDATE purchase_orders AS purchase_order
SET number = 'PO-' || numbered_purchase_orders.sequence_number::TEXT
FROM numbered_purchase_orders
WHERE purchase_order.id = numbered_purchase_orders.id
  AND purchase_order.number = '';

CREATE UNIQUE INDEX IF NOT EXISTS idx_purchase_orders_number
    ON purchase_orders (number);

INSERT INTO code_sequences (entity, prefix, current_value, padding)
VALUES ('purchase_order', 'PO', (SELECT COUNT(*) FROM purchase_orders), 0)
ON CONFLICT (entity) DO UPDATE SET
    prefix = EXCLUDED.prefix,
    current_value = GREATEST(code_sequences.current_value, EXCLUDED.current_value),
    padding = EXCLUDED.padding,
    updated_at = CURRENT_TIMESTAMP;

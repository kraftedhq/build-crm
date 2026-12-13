DELETE FROM code_sequences WHERE entity = 'purchase_order';

DROP INDEX IF EXISTS idx_purchase_orders_number;

DELETE FROM code_sequences WHERE entity = 'stock_movement';

ALTER TABLE stock_movements
    ADD COLUMN IF NOT EXISTS reference VARCHAR(100);

DROP INDEX IF EXISTS idx_stock_movements_number;

ALTER TABLE stock_movements
    DROP COLUMN IF EXISTS number;

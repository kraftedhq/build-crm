ALTER TABLE quotation_lines
    DROP COLUMN IF EXISTS kind;

ALTER TABLE quotations
    DROP COLUMN IF EXISTS adjustment,
    DROP COLUMN IF EXISTS shipping_charges,
    DROP COLUMN IF EXISTS discount_value,
    DROP COLUMN IF EXISTS discount_type;

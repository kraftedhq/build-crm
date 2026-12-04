CREATE TABLE quotation_lines (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    quotation_id UUID NOT NULL REFERENCES quotations (id) ON DELETE CASCADE,
    line_number INTEGER NOT NULL,
    product_id VARCHAR(36),
    description TEXT NOT NULL,
    item_code VARCHAR(100),
    unit_of_measure VARCHAR(50),
    quantity NUMERIC(18,4) NOT NULL DEFAULT 0,
    unit_price NUMERIC(18,2) NOT NULL DEFAULT 0,
    discount_type VARCHAR(20) NOT NULL DEFAULT 'NONE',
    discount_value NUMERIC(18,4) NOT NULL DEFAULT 0,
    discount_amount NUMERIC(18,2) NOT NULL DEFAULT 0,
    tax_rate NUMERIC(18,4) NOT NULL DEFAULT 0,
    tax_amount NUMERIC(18,2) NOT NULL DEFAULT 0,
    line_subtotal NUMERIC(18,2) NOT NULL DEFAULT 0,
    line_total NUMERIC(18,2) NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMPTZ
);

CREATE INDEX idx_quotation_lines_quotation_id ON quotation_lines (quotation_id);
CREATE INDEX idx_quotation_lines_deleted_at ON quotation_lines (deleted_at);
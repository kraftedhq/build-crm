CREATE TABLE quotations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id VARCHAR(36) NOT NULL,
    customer_id UUID REFERENCES customers (id),
    status VARCHAR(20) NOT NULL DEFAULT 'DRAFT',
    currency_code CHAR(3) NOT NULL DEFAULT 'USD',
    issue_date DATE,
    valid_until DATE,
    title VARCHAR(255),
    reference VARCHAR(255),
    subtotal NUMERIC(18,2) NOT NULL DEFAULT 0,
    discount_total NUMERIC(18,2) NOT NULL DEFAULT 0,
    tax_total NUMERIC(18,2) NOT NULL DEFAULT 0,
    grand_total NUMERIC(18,2) NOT NULL DEFAULT 0,
    notes TEXT,
    terms_and_conditions TEXT,
    delivery_period VARCHAR(255),
    payment_terms TEXT,
    converted_invoice_id VARCHAR(36),
    created_by VARCHAR(36) NOT NULL,
    sent_at TIMESTAMPTZ,
    converted_at TIMESTAMPTZ,
    first_name VARCHAR,
    other_name VARCHAR,
    email_address VARCHAR,
    phone_number VARCHAR,
    alternative_street_address VARCHAR,
    street_address VARCHAR,
    city VARCHAR,
    province VARCHAR,
    postal_code VARCHAR,
     created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMPTZ
);

CREATE INDEX idx_quotations_customer_id ON quotations (customer_id);
CREATE INDEX idx_quotations_tenant_status ON quotations (tenant_id, status);
CREATE INDEX idx_quotations_deleted_at ON quotations (deleted_at);
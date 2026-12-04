CREATE TABLE customers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    first_name VARCHAR(50),
    other_name VARCHAR(50),
    phone_number VARCHAR(20),
    street_address VARCHAR(255),
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    postal_code VARCHAR(255),
    email_address VARCHAR(100),
    city VARCHAR(100),
    province VARCHAR(100),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMPTZ
);

CREATE INDEX idx_customers_email_address ON customers (email_address);
CREATE INDEX idx_customers_status ON customers (status);
CREATE INDEX idx_customers_deleted_at ON customers (deleted_at);
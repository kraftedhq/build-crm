CREATE TABLE quotation_parties (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    quotation_id UUID NOT NULL REFERENCES quotations (id) ON DELETE CASCADE,
    party_id VARCHAR(36) NOT NULL,
    role VARCHAR(20) NOT NULL,
    legal_name_snapshot VARCHAR(255),
    tax_id_snapshot VARCHAR(100),
    email_snapshot VARCHAR(255),
    phone_snapshot VARCHAR(50),
    address_snapshot TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMPTZ
);

CREATE INDEX idx_quotation_parties_quotation_id ON quotation_parties (quotation_id);
CREATE INDEX idx_quotation_parties_party_id ON quotation_parties (party_id);
CREATE INDEX idx_quotation_parties_deleted_at ON quotation_parties (deleted_at);
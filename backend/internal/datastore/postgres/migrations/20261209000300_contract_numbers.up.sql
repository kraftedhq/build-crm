CREATE UNIQUE INDEX IF NOT EXISTS idx_contracts_number
    ON contracts (number);

INSERT INTO code_sequences (entity, prefix, current_value, padding)
VALUES ('contract', 'CON', (SELECT COUNT(*) FROM contracts), 0)
ON CONFLICT (entity) DO UPDATE SET
    prefix = EXCLUDED.prefix,
    current_value = GREATEST(code_sequences.current_value, EXCLUDED.current_value),
    padding = EXCLUDED.padding,
    updated_at = CURRENT_TIMESTAMP;

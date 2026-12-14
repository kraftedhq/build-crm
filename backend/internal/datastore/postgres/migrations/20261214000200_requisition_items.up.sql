ALTER TABLE requisitions
    ADD COLUMN items JSONB NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE personnel
    ADD COLUMN number VARCHAR(50);

WITH numbered_personnel AS (
    SELECT
        id,
        CASE
            WHEN UPPER(gender) IN ('MALE', 'M') THEN 'M'
            WHEN UPPER(gender) IN ('FEMALE', 'F') THEN 'F'
            ELSE 'X'
        END AS gender_code,
        EXTRACT(YEAR FROM created_at)::INTEGER AS employment_year,
        ROW_NUMBER() OVER (ORDER BY created_at, id) AS sequence_number
    FROM personnel
)
UPDATE personnel AS person
SET number = numbered_personnel.gender_code || '-' || numbered_personnel.employment_year::TEXT || '-' || numbered_personnel.sequence_number::TEXT
FROM numbered_personnel
WHERE person.id = numbered_personnel.id;

ALTER TABLE personnel
    ALTER COLUMN number SET NOT NULL;

CREATE UNIQUE INDEX idx_personnel_number ON personnel (number);

INSERT INTO code_sequences (entity, prefix, current_value, padding)
VALUES ('personnel', 'PERSONNEL', (SELECT COUNT(*) FROM personnel), 0)
ON CONFLICT (entity) DO UPDATE SET
    prefix = EXCLUDED.prefix,
    current_value = GREATEST(code_sequences.current_value, EXCLUDED.current_value),
    padding = EXCLUDED.padding,
    updated_at = CURRENT_TIMESTAMP;

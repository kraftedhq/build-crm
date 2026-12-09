DELETE FROM code_sequences WHERE entity = 'requisition';

DROP INDEX IF EXISTS idx_requisitions_number;

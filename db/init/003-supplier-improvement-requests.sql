BEGIN;

CREATE TABLE IF NOT EXISTS supplier_improvement_requests (
  batch_id integer PRIMARY KEY CHECK (batch_id > 0) REFERENCES production_batches(batch_id),
  request_text text NOT NULL CHECK (request_text ~ '[^[:space:]]')
);

REVOKE SELECT ON TABLE supplier_improvement_requests FROM app_readonly;

COMMIT;

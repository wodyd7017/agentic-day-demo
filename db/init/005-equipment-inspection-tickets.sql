CREATE TABLE IF NOT EXISTS equipment_inspection_tickets (
  batch_id integer NOT NULL REFERENCES production_batches(batch_id),
  inspection_type text NOT NULL CHECK (inspection_type IN ('downtime', 'safety')),
  inspection_text text NOT NULL CHECK (inspection_text ~ '[^[:space:]]'),
  PRIMARY KEY (batch_id, inspection_type)
);

REVOKE ALL ON TABLE equipment_inspection_tickets FROM app_readonly;

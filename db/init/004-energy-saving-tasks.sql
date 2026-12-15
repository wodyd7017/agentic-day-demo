CREATE TABLE IF NOT EXISTS energy_saving_tasks (
  batch_id integer PRIMARY KEY REFERENCES production_batches(batch_id),
  task_text text NOT NULL CHECK (task_text ~ '[^[:space:]]'),
  status text NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed'))
);

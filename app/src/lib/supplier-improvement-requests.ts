import { database } from './db';

export async function getImprovementRequest(batchId: number) {
  const { rows } = await database().query<{ request_text: string | null }>(
    `SELECT r.request_text FROM production_batches b
     LEFT JOIN supplier_improvement_requests r USING (batch_id) WHERE b.batch_id = $1`,
    [batchId],
  );
  return rows[0];
}

export async function saveImprovementRequest(batchId: number, requestText: string) {
  const { rowCount } = await database().query(
    `INSERT INTO supplier_improvement_requests (batch_id, request_text)
     SELECT batch_id, $2 FROM production_batches WHERE batch_id = $1
     ON CONFLICT (batch_id) DO UPDATE SET request_text = EXCLUDED.request_text`,
    [batchId, requestText],
  );
  return rowCount === 1;
}

import { database } from './db';

export type CorrectiveAction = {
  action_text: string;
  status: 'in_progress' | 'completed';
};

export async function getCorrectiveAction(batchId: number) {
  const { rows } = await database().query<{
    action_text: string | null;
    status: CorrectiveAction['status'] | null;
  }>(
    `SELECT a.action_text, a.status FROM production_batches b
     LEFT JOIN corrective_actions a USING (batch_id) WHERE b.batch_id = $1`, [batchId],
  );
  const row = rows[0];
  if (!row) return { error: '해당 배치가 없습니다.' };
  return { action: row.action_text !== null && row.status ? { action_text: row.action_text, status: row.status } : null };
}

export async function saveCorrectiveAction(batchId: number, actionText: string, status: CorrectiveAction['status']) {
  const { rowCount } = await database().query(
    `INSERT INTO corrective_actions (batch_id, action_text, status)
     SELECT batch_id, $2, $3 FROM production_batches WHERE batch_id = $1
     ON CONFLICT (batch_id) DO UPDATE SET action_text = EXCLUDED.action_text, status = EXCLUDED.status`,
    [batchId, actionText, status],
  );
  return rowCount === 1;
}

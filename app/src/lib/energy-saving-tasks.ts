import { database } from './db';
import { lowEfficiencyCutoffSql } from './energy-report';

export const taskStatuses = ['in_progress', 'completed'] as const;

export type EnergySavingTask = {
  task_text: string;
  status: (typeof taskStatuses)[number];
};

const eligibleBatch = `b.batch_id = $1 AND b.energy_efficiency <= (${lowEfficiencyCutoffSql})`;

export async function getEnergySavingTask(batchId: number) {
  const { rows: [row] } = await database().query<{
    task: EnergySavingTask | null;
  }>(
    `SELECT CASE WHEN t.batch_id IS NOT NULL THEN
       jsonb_build_object('task_text', t.task_text, 'status', t.status) END AS task
     FROM production_batches b LEFT JOIN energy_saving_tasks t USING (batch_id)
     WHERE ${eligibleBatch}`,
    [batchId],
  );
  return row;
}

export async function saveEnergySavingTask(batchId: number, taskText: string, status: EnergySavingTask['status']) {
  const { rowCount } = await database().query(
    `INSERT INTO energy_saving_tasks (batch_id, task_text, status)
     SELECT b.batch_id, $2, $3 FROM production_batches b WHERE ${eligibleBatch}
     ON CONFLICT (batch_id) DO UPDATE SET task_text = EXCLUDED.task_text, status = EXCLUDED.status`,
    [batchId, taskText, status],
  );
  return rowCount === 1;
}

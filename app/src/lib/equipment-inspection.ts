import { database } from './db';
import { pageSize } from './production-batches';

export type InspectionType = 'downtime' | 'safety';

const sortColumn = {
  downtime: 'b.downtime_percentage',
  safety: 'b.safety_incidents',
} satisfies Record<InspectionType, string>;

type EquipmentBatch = {
  batch_id: number;
  downtime_percentage: string;
  safety_incidents: number;
  has_downtime_ticket: boolean;
  has_safety_ticket: boolean;
};

export async function getEquipmentBatches(sort: InspectionType, requestedPage: number) {
  const { rows: [{ total }] } = await database().query<{ total: number }>(
    'SELECT count(*)::int AS total FROM production_batches',
  );
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(requestedPage, pages);
  const { rows } = await database().query<EquipmentBatch>(
    `SELECT b.batch_id, b.downtime_percentage, b.safety_incidents,
       d.batch_id IS NOT NULL AS has_downtime_ticket, s.batch_id IS NOT NULL AS has_safety_ticket
     FROM production_batches b
     LEFT JOIN equipment_inspection_tickets d ON d.batch_id = b.batch_id AND d.inspection_type = 'downtime'
     LEFT JOIN equipment_inspection_tickets s ON s.batch_id = b.batch_id AND s.inspection_type = 'safety'
     ORDER BY ${sortColumn[sort]} DESC, b.batch_id
     LIMIT $1 OFFSET $2`,
    [pageSize, (page - 1) * pageSize],
  );
  return { rows, total, page, pages };
}

export async function getInspectionTicket(batchId: number, type: InspectionType) {
  const { rows } = await database().query<{ inspection_text: string | null }>(
    `SELECT t.inspection_text FROM production_batches b
     LEFT JOIN equipment_inspection_tickets t ON t.batch_id = b.batch_id AND t.inspection_type = $2
     WHERE b.batch_id = $1`,
    [batchId, type],
  );
  return rows[0];
}

export async function insertInspectionTicket(batchId: number, type: InspectionType, text: string) {
  const { rows } = await database().query<{ saved: boolean }>(
    `WITH batch AS (
       SELECT batch_id FROM production_batches WHERE batch_id = $1
     ), created AS (
       INSERT INTO equipment_inspection_tickets (batch_id, inspection_type, inspection_text)
       SELECT batch_id, $2, $3 FROM batch
       ON CONFLICT (batch_id, inspection_type) DO NOTHING
       RETURNING batch_id
     )
     SELECT EXISTS (SELECT 1 FROM created) AS saved FROM batch`,
    [batchId, type, text],
  );
  return rows[0];
}

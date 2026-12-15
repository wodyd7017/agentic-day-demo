import { database } from './db';
import { type BatchRisk, riskSql } from './quality-standards';

export const pageSize = 20;

type Batch = {
  batch_id: number;
  production_volume: number;
  defect_rate: string;
  quality_score: string;
  is_risky: boolean | null;
  has_action: boolean;
};

export async function getProductionBatches(risk: BatchRisk | null, onlyRisky: boolean, requestedPage: number) {
  if (onlyRisky && !risk) throw new Error('Risk filter requires quality standards');

  const condition = risk ? riskSql(risk) : 'NULL::boolean';
  const where = onlyRisky ? `WHERE ${condition}` : '';
  const params = risk ? [risk.threshold] : [];
  const { rows: [{ total }] } = await database().query<{ total: number }>(
    `SELECT count(*)::int AS total FROM production_batches b ${where}`,
    onlyRisky ? params : [],
  );
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(requestedPage, pages);
  const { rows } = await database().query<Batch>(
    `SELECT b.batch_id, b.production_volume, b.defect_rate, b.quality_score,
       (${condition}) AS is_risky, a.batch_id IS NOT NULL AS has_action
     FROM production_batches b LEFT JOIN corrective_actions a USING (batch_id)
     ${where} ORDER BY b.batch_id LIMIT ${pageSize} OFFSET $${params.length + 1}`,
    [...params, (page - 1) * pageSize],
  );
  return { rows, total, page, pages };
}

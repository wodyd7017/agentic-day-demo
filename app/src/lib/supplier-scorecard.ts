import { database } from './db';
import { pageSize } from './production-batches';

export const supplierThresholds = { quality: 85, delay: 4 };

export type ScorecardBatch = {
  batch_id: number;
  supplier_quality: string;
  delivery_delay: number;
  low_quality: boolean;
  long_delay: boolean;
};

export async function getSupplierScorecard(requestedPage: number) {
  const { rows: [{ total }] } = await database().query<{ total: number }>(
    'SELECT count(*)::int AS total FROM production_batches',
  );
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(requestedPage, pages);
  const { rows } = await database().query<ScorecardBatch>(
    `SELECT batch_id, supplier_quality, delivery_delay,
       supplier_quality < $1 AS low_quality, delivery_delay >= $2 AS long_delay
     FROM production_batches ORDER BY batch_id LIMIT $3 OFFSET $4`,
    [supplierThresholds.quality, supplierThresholds.delay, pageSize, (page - 1) * pageSize],
  );
  return { rows, total, page, pages };
}

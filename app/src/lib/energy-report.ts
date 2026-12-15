import { database } from './db';
import type { EnergySavingTask } from './energy-saving-tasks';

const pageSize = 20;

export const lowEfficiencyCutoffSql = `
  SELECT percentile_disc(0.25) WITHIN GROUP (ORDER BY energy_efficiency) FROM production_batches
`;

type EnergyReportRow = {
  batch_id: number;
  unit_cost: string | null;
  energy_efficiency: string;
  status: EnergySavingTask['status'] | null;
};

type EnergyReport = {
  rows: EnergyReportRow[];
  total: number;
  page: number;
  pages: number;
};

export async function getEnergyReport(requestedPage: number) {
  const { rows: [report] } = await database().query<EnergyReport>(
    `WITH eligible AS (
       SELECT batch_id, production_cost, production_volume, energy_efficiency
       FROM production_batches WHERE energy_efficiency <= (${lowEfficiencyCutoffSql})
     ), totals AS (
       SELECT count(*)::int AS total,
         greatest(1, ceil(count(*)::numeric / $2::int)::int) AS pages
       FROM eligible
     ), pagination AS (
       SELECT total, pages, least($1::int, pages) AS page FROM totals
     ), page_rows AS (
       SELECT b.batch_id, round(b.production_cost / nullif(b.production_volume, 0), 2)::text AS unit_cost,
         b.energy_efficiency::text AS energy_efficiency, t.status
       FROM eligible b LEFT JOIN energy_saving_tasks t USING (batch_id)
       ORDER BY b.energy_efficiency, b.batch_id
       LIMIT $2::int OFFSET (SELECT (page - 1) * $2::int FROM pagination)
     )
     SELECT total, pages, page,
       coalesce((SELECT jsonb_agg(r ORDER BY r.energy_efficiency::numeric, r.batch_id) FROM page_rows r), '[]') AS rows
     FROM pagination`,
    [requestedPage, pageSize],
  );
  return report;
}

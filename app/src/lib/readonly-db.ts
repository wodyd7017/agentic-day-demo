import { Pool, type PoolClient } from 'pg';
import { z } from 'zod';

import { config } from '@/config/env';

import { pageSize } from './production-batches';
import { aggregation, batchFields, comparison, operators, riskSql, type BatchRisk } from './quality-standards';

const fields = z.enum([...batchFields, 'batch_id']);
export const queryInput = z.object({
  risk: z.enum(['all', 'risky', 'normal']),
  filters: z.array(comparison.extend({ field: fields })).max(8),
  kind: z.enum(['metric', 'table']),
  aggregation: aggregation.optional(),
  field: z.enum(batchFields).nullable().optional(),
  sort: z.object({ field: fields, direction: z.enum(['asc', 'desc']) }).nullable().optional(),
});

type Locale = 'ko' | 'en';
const labels = {
  ko: {
    batch_id: '배치 번호', production_volume: '생산량 (개)', defect_rate: '불량률 (1,000개당 개수)', quality_score: '품질 점수',
    is_risky: '위험 여부', risky: '위험', normal: '정상', count: '배치', production_unit: '개', defect_unit: '1,000개당 개수',
  },
  en: {
    batch_id: 'Batch', production_volume: 'Production (units)', defect_rate: 'Defects per 1,000', quality_score: 'Quality score',
    is_risky: 'Risk', risky: 'At risk', normal: 'Normal', count: 'batches', production_unit: 'units', defect_unit: 'per 1,000 units',
  },
};

export type SavedQuery = { sql: string; params: number[]; locale: Locale };
const globals: typeof globalThis & { qualityReadonlyPool?: Pool } = globalThis;
function readonlyPool() {
  return globals.qualityReadonlyPool ??= new Pool({
    connectionString: config('READONLY_DATABASE_URL'),
    connectionTimeoutMillis: 5_000,
  });
}

async function readOnly<T>(run: (client: PoolClient) => Promise<T>) {
  const db = await readonlyPool().connect();
  try {
    await db.query('BEGIN READ ONLY');
    const result = await run(db);
    await db.query('COMMIT');
    return result;
  } catch (error) {
    await db.query('ROLLBACK');
    throw error;
  } finally {
    db.release();
  }
}

export async function queryBatches(input: z.infer<typeof queryInput>, risk: BatchRisk, locale: Locale) {
  const params = [risk.threshold];
  const riskCondition = riskSql(risk);
  const predicates = input.filters.map(({ field, operator, threshold }) => {
    params.push(threshold);
    return `b.${field} ${operators[operator]} $${params.length}::numeric`;
  });
  if (input.risk !== 'all') predicates.push(input.risk === 'risky' ? riskCondition : `NOT (${riskCondition})`);
  const source = `FROM production_batches b${predicates.length ? ` WHERE ${predicates.join(' AND ')}` : ''}`;

  if (input.kind === 'table') {
    const order = input.sort ? `b.${input.sort.field} ${input.sort.direction}, b.batch_id` : 'b.batch_id';
    const query: SavedQuery = {
      sql: `SELECT b.batch_id, b.production_volume, b.defect_rate, b.quality_score, (${riskCondition}) AS is_risky ${source} ORDER BY ${order}`,
      params,
      locale,
    };
    const { total } = await readTable(query, 0, true);
    return { kind: 'table' as const, query, total };
  }

  if (!input.aggregation || (input.aggregation !== 'count' && !input.field)) {
    throw new Error('Metric requires a supported aggregation and average/sum require a numeric field');
  }
  // Keep the first parameter typed even when the metric has no risk filter.
  const sql = `SELECT ${input.aggregation}(${input.field ? `b.${input.field}` : '*'})::text AS value
               ${source}${predicates.length ? ' AND' : ' WHERE'} $1::numeric IS NOT NULL`;
  const value = await readOnly(async (db) => {
    const { rows } = await db.query<{ value: string | null }>(sql, params);
    return rows[0].value;
  });
  const words = labels[locale];
  const unit = input.aggregation === 'count' ? words.count : input.field === 'defect_rate' ? words.defect_unit :
    input.field === 'production_volume' ? words.production_unit : null;
  return { kind: 'metric' as const, value, unit };
}

export function readTable(query: SavedQuery, page: number, countOnly = false) {
  const { sql, params, locale } = query;
  const words = labels[locale];
  return readOnly(async (db) => {
    const { rows: [{ total }] } = await db.query<{ total: number }>(`SELECT count(*)::int AS total FROM (${sql}) q`, params);
    const { rows } = countOnly ? { rows: [] } : await db.query<{
      batch_id: number; production_volume: number; defect_rate: string; quality_score: string; is_risky: boolean;
    }>(
      `SELECT * FROM (${sql}) q LIMIT ${pageSize} OFFSET $${params.length + 1}`,
      [...params, page * pageSize],
    );
    return {
      columns: [words.batch_id, words.production_volume, words.defect_rate, words.quality_score, words.is_risky],
      rows: rows.map((row) => [row.batch_id, row.production_volume, Number(row.defect_rate), Number(row.quality_score), row.is_risky ? words.risky : words.normal]),
      total, pageSize, locale,
    };
  });
}

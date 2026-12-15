import { z } from 'zod';

import { config } from '@/config/env';

export const batchFields = ['production_volume', 'defect_rate', 'quality_score'] as const;
export const operators = {
  gte: '>=', gt: '>', lte: '<=', lt: '<', eq: '=',
} as const;
export const comparison = z.object({ operator: z.enum(['gte', 'gt', 'lte', 'lt', 'eq']), threshold: z.number() });
const batchRisk = comparison.extend({ field: z.literal('defect_rate') });
export const aggregation = z.enum(['avg', 'count', 'sum']);
const metric = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  unit: z.string().min(1),
  aggregation,
  field: z.enum(batchFields).nullable(),
  filter: z.literal('batchRisk').optional(),
  warning: comparison.optional(),
}).refine(({ aggregation, field }) => aggregation === 'count' || field !== null, {
  message: 'Average and sum require a field',
});

const standards = z.object({ batchRisk, metrics: z.array(metric).min(1) })
  .refine(({ metrics }) => new Set(metrics.map(({ id }) => id)).size === metrics.length);

export type BatchRisk = z.infer<typeof batchRisk>;
export type QualityStandards = z.infer<typeof standards>;

export function riskSql(risk: BatchRisk) {
  return `b.defect_rate ${operators[risk.operator]} $1::numeric`;
}

export async function getQualityStandards() {
  const response = await fetch(new URL('/quality-standards', config('API_BASE_URL')), {
    cache: 'no-store',
    signal: AbortSignal.timeout(5_000),
  });
  if (!response.ok) throw new Error(`Quality standards HTTP ${response.status}`);
  return standards.parse(await response.json());
}

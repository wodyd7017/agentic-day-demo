import { database } from './db';
import { operators, type QualityStandards, riskSql } from './quality-standards';

export async function getQualityMetrics({ batchRisk, metrics }: QualityStandards) {
  const params = metrics.some(({ filter }) => filter) ? [batchRisk.threshold] : [];
  const projections = metrics.map(({ aggregation, field, filter }, index) =>
    `${aggregation}(${field ? `b.${field}` : '*'})${filter ? ` FILTER (WHERE ${riskSql(batchRisk)})` : ''} AS m${index}`,
  );
  const flags = metrics.flatMap(({ warning }, index) => {
    if (!warning) return [];
    params.push(warning.threshold);
    return [`m${index} ${operators[warning.operator]} $${params.length}::numeric AS w${index}`];
  });
  const { rows: [result] } = await database().query<Record<string, string | boolean | null>>(
    `SELECT metrics.*${flags.length ? `, ${flags.join(', ')}` : ''}
     FROM (SELECT ${projections.join(', ')} FROM production_batches b) metrics`,
    params,
  );

  return metrics.map(({ id, name, unit, warning }, index) => {
    const value = result[`m${index}`];
    return { id, name, unit, warning, value: typeof value === 'string' ? value : null, isWarning: result[`w${index}`] === true };
  });
}

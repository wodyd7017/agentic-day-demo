export const uiNotes = [
  'Each row is one production batch. batch_id is its display number, not a date.',
  'production_volume is units produced; defect_rate is defects per 1,000 units, not a percentage.',
  'Average defect rate is the simple average across batches. quality_score is the original quality score.',
  'is_risky is derived from the current quality standard for defect_rate. Use risk=risky for risky batches and risk=normal for non-risky batches; do not guess the threshold.',
  'Do not answer from CAPA, other original fields, dates, lines, or products. They are out of scope.',
];

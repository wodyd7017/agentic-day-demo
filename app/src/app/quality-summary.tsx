import { Badge } from '@repo/ui/badge';
import { Card, CardContent, CardHeader } from '@repo/ui/card';

import type { getQualityMetrics } from '@/lib/quality-metrics';

export const formatNumber = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 2 }).format;
export const comparisonLabel = { gte: '이상', gt: '초과', lte: '이하', lt: '미만', eq: '일 때' };

export function QualitySummary({ metrics }: { metrics: Awaited<ReturnType<typeof getQualityMetrics>> | null }) {
  return (
    <section aria-labelledby="summary-heading" className="space-y-4">
      <h2 id="summary-heading">품질 현황</h2>
      {metrics ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {metrics.map(({ id, name, unit, value, warning, isWarning }) => (
            <Card key={id}>
              <CardHeader className="pb-2">
                <h3 className="text-sm text-muted-foreground">{name}</h3>
              </CardHeader>
              <CardContent className="space-y-2">
                {value === null ? <p>집계할 값 없음</p> : (
                  <p className="flex flex-wrap items-baseline gap-x-2">
                    <strong className="text-2xl tabular-nums">{formatNumber(Number(value))}</strong>
                    <span className="text-sm text-muted-foreground">{unit}</span>
                  </p>
                )}
                {warning && (
                  <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <Badge variant={isWarning ? 'destructive' : 'outline'}>
                      {value === null ? '판정 없음' : isWarning ? '경고' : '기준 미충족'}
                    </Badge>
                    <span>경고 기준: {formatNumber(warning.threshold)} {comparisonLabel[warning.operator]}</span>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      ) : <p role="alert" className="text-destructive">품질 지표를 계산할 수 없습니다. 잠시 후 다시 열어 주세요.</p>}
    </section>
  );
}

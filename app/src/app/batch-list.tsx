import { Badge } from '@repo/ui/badge';
import { Button } from '@repo/ui/button';
import { Card, CardContent, CardHeader } from '@repo/ui/card';
import { Link } from '@repo/ui/link';
import { TableBody, TableCell, TableElement, TableHead, TableHeader, TableRow } from '@repo/ui/table';

import type { getProductionBatches } from '@/lib/production-batches';
import type { BatchRisk } from '@/lib/quality-standards';

import { CapaForm } from './capa-form';
import { comparisonLabel, formatNumber } from './quality-summary';

export function BatchList({ data, onlyRisky, risk }: {
  data: Awaited<ReturnType<typeof getProductionBatches>> | null;
  onlyRisky: boolean;
  risk: BatchRisk | null;
}) {
  const href = (risky: boolean, page = 1) => `/?risk=${risky ? 'risky' : 'all'}&page=${page}#batches`;
  return (
    <Card id="batches">
      <CardHeader className="gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <h2>생산 배치</h2>
          {risk ? (
            <p className="text-sm text-muted-foreground">
              위험 기준: 불량률 1,000개당 {formatNumber(risk.threshold)}개 {comparisonLabel[risk.operator]}
              {' · 시제품 기준'}
            </p>
          ) : <p role="alert" className="text-sm text-destructive">품질 기준을 읽을 수 없어 위험을 판정할 수 없습니다.</p>}
        </div>
        <div className="flex flex-wrap gap-2" aria-label="배치 필터">
          <Button asChild size="sm" variant={onlyRisky ? 'outline' : 'default'}>
            <Link href={href(false)} aria-current={!onlyRisky ? 'true' : undefined}>전체 배치</Link>
          </Button>
          {risk ? (
            <Button asChild size="sm" variant={onlyRisky ? 'default' : 'outline'}>
              <Link href={href(true)} aria-current={onlyRisky ? 'true' : undefined}>위험 배치만</Link>
            </Button>
          ) : <Button size="sm" variant="outline" disabled>위험 배치만</Button>}
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {!data ? <p role="alert">{onlyRisky && !risk ? '위험 필터를 적용할 수 없습니다.' : '배치 목록을 읽을 수 없습니다.'}</p> : (
          <>
            <p className="text-sm text-muted-foreground">총 {formatNumber(data.total)}건</p>
            {data.rows.length ? (
              <>
                <div className="rounded-md border">
                  <TableElement aria-label="생산 배치 목록" className="whitespace-nowrap">
                    <TableHeader>
                      <TableRow className="bg-muted/50">
                        {['배치 번호', '생산량 (개)', '불량률 (1,000개당 개수)', '품질 점수', '위험 여부', '시정조치'].map((label) => (
                          <TableHead key={label} scope="col">{label}</TableHead>
                        ))}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {data.rows.map((row) => (
                        <TableRow key={row.batch_id} className="tabular-nums">
                          <TableCell className="font-medium">#{row.batch_id}</TableCell>
                          <TableCell>{formatNumber(row.production_volume)}</TableCell>
                          <TableCell>{formatNumber(Number(row.defect_rate))}</TableCell>
                          <TableCell>{formatNumber(Number(row.quality_score))}</TableCell>
                          <TableCell>
                            <Badge variant={row.is_risky ? 'destructive' : 'secondary'}>
                              {row.is_risky === null ? '판정 불가' : row.is_risky ? '위험' : '정상'}
                            </Badge>
                          </TableCell>
                          <TableCell><CapaForm batchId={row.batch_id} hasAction={row.has_action} /></TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </TableElement>
                </div>
                <nav aria-label="배치 페이지" className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm text-muted-foreground">{data.page} / {data.pages} 페이지</span>
                  <div className="flex gap-2">
                    {data.page > 1 && <Button asChild size="sm" variant="outline"><Link href={href(onlyRisky, data.page - 1)}>이전</Link></Button>}
                    {data.page < data.pages && <Button asChild size="sm" variant="outline"><Link href={href(onlyRisky, data.page + 1)}>다음</Link></Button>}
                  </div>
                </nav>
              </>
            ) : <p>조건에 맞는 배치가 없습니다.</p>}
          </>
        )}
      </CardContent>
    </Card>
  );
}

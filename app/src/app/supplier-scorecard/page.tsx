import { Badge } from '@repo/ui/badge';
import { Button } from '@repo/ui/button';
import { Card, CardContent, CardHeader } from '@repo/ui/card';
import { Link } from '@repo/ui/link';
import { TableBody, TableCell, TableElement, TableHead, TableHeader, TableRow } from '@repo/ui/table';

import { getSupplierScorecard, supplierThresholds, type ScorecardBatch } from '@/lib/supplier-scorecard';

import { ImprovementForm } from './improvement-form';

const title = '공급사 품질·납기 스코어카드';
export const metadata = { title };

function WarningReasons({ low_quality, long_delay }: ScorecardBatch) {
  return (
    <div className="flex flex-wrap gap-1">
      {low_quality && <Badge variant="destructive">품질 주의</Badge>}
      {long_delay && <Badge variant="destructive">납기 지연 주의</Badge>}
      {!low_quality && !long_delay && <span className="text-muted-foreground">정상</span>}
    </div>
  );
}

export default async function SupplierScorecardPage({ searchParams }: {
  searchParams: Promise<{ page?: string | string[] }>;
}) {
  const { page: rawPage } = await searchParams;
  const requestedPage = typeof rawPage === 'string' && /^[1-9]\d*$/.test(rawPage) ? Number(rawPage) : 1;
  const data = await getSupplierScorecard(Number.isSafeInteger(requestedPage) ? requestedPage : 1).catch((error: unknown) => {
    console.error('Supplier scorecard unavailable', error);
    return null;
  });
  const href = (page: number) => `/supplier-scorecard?page=${page}#scorecard`;

  return (
    <main className="pb-24">
      <header className="space-y-2">
        <Link href="/">생산 품질 대시보드로 돌아가기</Link>
        <h1 className="text-3xl">{title}</h1>
        <p className="text-sm text-muted-foreground">생산 배치별 공급사 품질과 납기 지연을 확인하고 개선 요청을 남기세요.</p>
      </header>
      <Card id="scorecard">
        <CardHeader>
          <h2>배치별 품질·납기</h2>
          <p className="text-sm text-muted-foreground">
            시제품 주의 기준: 공급사 품질 {supplierThresholds.quality} 미만 또는 납기 지연 {supplierThresholds.delay} 이상
          </p>
        </CardHeader>
        <CardContent className="space-y-3">
          {!data ? <p role="alert" className="text-destructive">스코어카드 배치를 읽을 수 없습니다. 다시 시도해 주세요.</p> :
            !data.rows.length ? <p>표시할 배치가 없습니다.</p> : (
              <>
                <p className="text-sm text-muted-foreground">총 {data.total.toLocaleString('ko-KR')}건</p>
                <div className="hidden rounded-md border md:block">
                  <TableElement aria-label="공급사 품질·납기 배치 목록">
                    <TableHeader>
                      <TableRow className="bg-muted/50">
                        {['배치 번호', '공급사 품질', '납기 지연', '주의 이유', '개선 요청'].map((label) => (
                          <TableHead key={label} scope="col">{label}</TableHead>
                        ))}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {data.rows.map((row) => (
                        <TableRow key={row.batch_id} className="tabular-nums">
                          <TableHead scope="row" className="text-foreground">#{row.batch_id}</TableHead>
                          <TableCell>{row.supplier_quality}</TableCell>
                          <TableCell>{row.delivery_delay}</TableCell>
                          <TableCell><WarningReasons {...row} /></TableCell>
                          <TableCell><ImprovementForm batchId={row.batch_id} /></TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </TableElement>
                </div>
                <ul role="list" className="space-y-3 md:hidden">
                  {data.rows.map((row) => (
                    <li key={row.batch_id}>
                      <Card>
                        <CardContent className="space-y-3 p-4 text-sm">
                          <h3>배치 #{row.batch_id}</h3>
                          <dl className="space-y-1 tabular-nums">
                            <div><dt className="inline text-muted-foreground">공급사 품질</dt>{' '}<dd className="inline">{row.supplier_quality}</dd></div>
                            <div><dt className="inline text-muted-foreground">납기 지연</dt>{' '}<dd className="inline">{row.delivery_delay}</dd></div>
                          </dl>
                          <WarningReasons {...row} />
                          <ImprovementForm batchId={row.batch_id} />
                        </CardContent>
                      </Card>
                    </li>
                  ))}
                </ul>
                <nav aria-label="스코어카드 페이지" className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm text-muted-foreground">{data.page} / {data.pages} 페이지</span>
                  <div className="flex gap-2">
                    {data.page > 1 && <Button asChild size="sm" variant="outline"><Link href={href(data.page - 1)}>이전</Link></Button>}
                    {data.page < data.pages && <Button asChild size="sm" variant="outline"><Link href={href(data.page + 1)}>다음</Link></Button>}
                  </div>
                </nav>
              </>
            )}
        </CardContent>
      </Card>
    </main>
  );
}

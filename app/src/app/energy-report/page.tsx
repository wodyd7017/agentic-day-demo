import { Badge } from '@repo/ui/badge';
import { Button } from '@repo/ui/button';
import { Card, CardContent, CardHeader } from '@repo/ui/card';
import { Link } from '@repo/ui/link';
import { TableBody, TableCell, TableElement, TableHead, TableHeader, TableRow } from '@repo/ui/table';

import { getEnergyReport } from '@/lib/energy-report';

import { TaskForm } from './task-form';

export const metadata = { title: '생산단가 vs 에너지 효율 리포트' };

export default async function EnergyReportPage({ searchParams }: {
  searchParams: Promise<{ page?: string | string[] }>;
}) {
  const { page: rawPage } = await searchParams;
  const requestedPage = typeof rawPage === 'string' && /^[1-9]\d*$/.test(rawPage)
    ? Math.min(Number(rawPage), 2147483647)
    : 1;
  const report = await getEnergyReport(requestedPage).catch((error: unknown) => {
    console.error('Energy report unavailable', error);
    return null;
  });
  const href = (page: number) => `/energy-report?page=${page}`;

  return (
    <main className="space-y-6 pb-24">
      <header className="space-y-2">
        <Link href="/" className="inline-block text-sm underline">생산 품질 대시보드로 돌아가기</Link>
        <h1 className="text-3xl">생산단가 vs 에너지 효율 리포트</h1>
        <p className="text-sm text-muted-foreground">
          총비용을 생산량으로 나눈 개당 단가와 원본 에너지 효율을 비교하고, 배치별 절감 과제를 기록하세요.
        </p>
      </header>
      <Card>
        <CardHeader>
          <h2>에너지 효율이 낮은 배치</h2>
          <p className="text-sm text-muted-foreground">전체 배치의 효율 하위 25%를 낮은 순서로 표시합니다. 경계값과 같은 배치도 포함합니다.</p>
        </CardHeader>
        <CardContent className="space-y-3">
          {!report ? <p role="alert" className="text-destructive">리포트를 읽을 수 없습니다. 다시 시도해 주세요.</p> : (
            <>
              <p className="text-sm text-muted-foreground">총 {report.total.toLocaleString('ko-KR')}건</p>
              {report.rows.length ? (
                <>
                  <div className="rounded-md border">
                    <TableElement aria-label="저효율 배치 목록" className="whitespace-nowrap">
                      <TableHeader>
                        <TableRow className="bg-muted/50">
                          {['배치 번호', '개당 생산단가', '에너지 효율', '절감 과제 상태', '에너지 절감 과제'].map((label) => (
                            <TableHead key={label} scope="col">{label}</TableHead>
                          ))}
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {report.rows.map((row) => (
                          <TableRow key={row.batch_id} className="tabular-nums">
                            <TableCell className="font-medium">#{row.batch_id}</TableCell>
                            <TableCell>{row.unit_cost ?? '계산 불가'}</TableCell>
                            <TableCell>{row.energy_efficiency}</TableCell>
                            <TableCell>
                              <Badge variant={row.status === 'completed' ? 'default' : 'secondary'}>
                                {row.status === 'completed' ? '완료' : row.status === 'in_progress' ? '진행 중' : '미등록'}
                              </Badge>
                            </TableCell>
                            <TableCell><TaskForm batchId={row.batch_id} hasTask={row.status !== null} /></TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </TableElement>
                  </div>
                  <nav aria-label="리포트 페이지" className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm text-muted-foreground">{report.page} / {report.pages} 페이지</span>
                    <div className="flex gap-2">
                      {report.page > 1 && <Button asChild size="sm" variant="outline"><Link href={href(report.page - 1)}>이전</Link></Button>}
                      {report.page < report.pages && <Button asChild size="sm" variant="outline"><Link href={href(report.page + 1)}>다음</Link></Button>}
                    </div>
                  </nav>
                </>
              ) : <p>조건에 맞는 배치가 없습니다.</p>}
            </>
          )}
        </CardContent>
      </Card>
    </main>
  );
}

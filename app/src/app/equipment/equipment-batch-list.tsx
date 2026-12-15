import { Button } from '@repo/ui/button';
import { Card, CardContent, CardHeader } from '@repo/ui/card';
import { Link } from '@repo/ui/link';
import { TableBody, TableCell, TableElement, TableHead, TableHeader, TableRow } from '@repo/ui/table';

import type { getEquipmentBatches, InspectionType } from '@/lib/equipment-inspection';

import { TicketDialog } from './ticket-dialog';

const formatNumber = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 4 }).format;
const sortOptions = [
  { type: 'downtime', label: '다운타임 비율 높은 순' },
  { type: 'safety', label: '안전사고 건수 많은 순' },
] as const;

function href(sort: InspectionType, page = 1) {
  return `/equipment?sort=${sort}&page=${page}#equipment-batches`;
}

export function EquipmentBatchList({ data, sort }: {
  data: Awaited<ReturnType<typeof getEquipmentBatches>> | null;
  sort: InspectionType;
}) {
  return (
    <Card id="equipment-batches">
      <CardHeader className="gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <h2>생산 배치</h2>
          <p className="text-sm text-muted-foreground">배치마다 다운타임과 안전사고에 설비 점검 티켓을 한 건씩 남길 수 있습니다.</p>
        </div>
        <nav className="flex flex-wrap gap-2" aria-label="설비 배치 정렬">
          {sortOptions.map(({ type, label }) => (
            <Button key={type} asChild size="sm" variant={sort === type ? 'default' : 'outline'}>
              <Link href={href(type)} aria-current={sort === type ? 'true' : undefined}>{label}</Link>
            </Button>
          ))}
        </nav>
      </CardHeader>
      <CardContent className="space-y-3">
        {!data ? <p role="alert">설비 배치 목록을 읽을 수 없습니다.</p> : (
          <>
            <p className="text-sm text-muted-foreground">총 {formatNumber(data.total)}건</p>
            {data.rows.length ? (
              <>
                <div className="rounded-md border">
                  <TableElement aria-label="설비 배치 목록" className="table-fixed">
                    <TableHeader>
                      <TableRow className="bg-muted/50">
                        <TableHead scope="col" className="w-1/4 px-2">배치 번호</TableHead>
                        <TableHead scope="col" className="px-2" aria-sort={sort === 'downtime' ? 'descending' : undefined}>다운타임 비율</TableHead>
                        <TableHead scope="col" className="px-2" aria-sort={sort === 'safety' ? 'descending' : undefined}>안전사고 건수</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {data.rows.map((row) => (
                        <TableRow key={row.batch_id} className="tabular-nums">
                          <TableCell className="px-2 font-medium">#{row.batch_id}</TableCell>
                          <TableCell className="px-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <span>{formatNumber(Number(row.downtime_percentage))}%</span>
                              <TicketDialog batchId={row.batch_id} type="downtime" hasTicket={row.has_downtime_ticket} />
                            </div>
                          </TableCell>
                          <TableCell className="px-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <span>{formatNumber(row.safety_incidents)}건</span>
                              <TicketDialog batchId={row.batch_id} type="safety" hasTicket={row.has_safety_ticket} />
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </TableElement>
                </div>
                <nav aria-label="설비 배치 페이지" className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm text-muted-foreground">{data.page} / {data.pages} 페이지</span>
                  <div className="flex gap-2">
                    {data.page > 1 && <Button asChild size="sm" variant="outline"><Link href={href(sort, data.page - 1)}>이전</Link></Button>}
                    {data.page < data.pages && <Button asChild size="sm" variant="outline"><Link href={href(sort, data.page + 1)}>다음</Link></Button>}
                  </div>
                </nav>
              </>
            ) : <p>표시할 배치가 없습니다.</p>}
          </>
        )}
      </CardContent>
    </Card>
  );
}

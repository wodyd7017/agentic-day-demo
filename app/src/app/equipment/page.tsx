import { Button } from '@repo/ui/button';
import { Link } from '@repo/ui/link';

import { getEquipmentBatches } from '@/lib/equipment-inspection';

import { EquipmentBatchList } from './equipment-batch-list';

const title = '설비 다운타임·안전 현황판';
export const metadata = { title };

export default async function EquipmentPage({ searchParams }: {
  searchParams: Promise<{ sort?: string | string[]; page?: string | string[] }>;
}) {
  const { sort: rawSort, page: rawPage } = await searchParams;
  const sort = rawSort === 'safety' ? 'safety' : 'downtime';
  const requestedPage = typeof rawPage === 'string' && /^[1-9]\d*$/.test(rawPage) ? Number(rawPage) : 1;
  const data = await getEquipmentBatches(sort, Number.isSafeInteger(requestedPage) ? requestedPage : 1).catch((error: unknown) => {
    console.error('Equipment batches unavailable', error);
    return null;
  });

  return (
    <main className="pb-24">
      <header className="space-y-2">
        <p className="text-sm font-medium text-muted-foreground">제조 운영 · 설비 점검</p>
        <h1 className="text-3xl">{title}</h1>
        <p className="text-sm text-muted-foreground">배치별로 설비가 멈춘 비율과 안전사고 건수를 보고, 점검할 내용을 남기세요.</p>
        <Button asChild size="sm" variant="outline"><Link href="/">생산 품질 대시보드로 돌아가기</Link></Button>
      </header>
      <EquipmentBatchList data={data} sort={sort} />
    </main>
  );
}

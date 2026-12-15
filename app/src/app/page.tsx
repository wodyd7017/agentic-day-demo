import { Link } from '@repo/ui/link';

import { getProductionBatches } from '@/lib/production-batches';
import { getQualityMetrics } from '@/lib/quality-metrics';
import { getQualityStandards } from '@/lib/quality-standards';

import { BatchList } from './batch-list';
import { QualitySummary } from './quality-summary';

function logFailure(label: string) {
  return (error: unknown) => {
    console.error(label, error);
    return null;
  };
}

export default async function HomePage({ searchParams }: {
  searchParams: Promise<{ risk?: string | string[]; page?: string | string[] }>;
}) {
  const { risk, page: rawPage } = await searchParams;
  const onlyRisky = risk === 'risky';
  const requestedPage = typeof rawPage === 'string' && /^[1-9]\d*$/.test(rawPage) ? Number(rawPage) : 1;
  const standards = await getQualityStandards().catch(logFailure('Quality standards unavailable'));
  const batchRisk = standards?.batchRisk ?? null;
  const [metrics, batches] = await Promise.all([
    standards && getQualityMetrics(standards).catch(logFailure('Quality metrics unavailable')),
    (!onlyRisky || batchRisk) && getProductionBatches(
      batchRisk, onlyRisky, Number.isSafeInteger(requestedPage) ? requestedPage : 1,
    ).catch(logFailure('Production batches unavailable')),
  ]);
  return (
    <main className="pb-24">
      <header className="space-y-2">
        <p className="text-sm font-medium text-muted-foreground">제조 운영 · 품질 관리</p>
        <h1 className="text-3xl">생산 품질 대시보드</h1>
        <p className="text-sm text-muted-foreground">품질 현황을 확인하고 문제 배치의 시정조치를 기록하세요.</p>
        <nav className="flex flex-wrap gap-4 text-sm">
          <Link href="/supplier-scorecard" className="underline">공급사 품질·납기 스코어카드</Link>
          <Link href="/energy-report" className="underline">생산단가 vs 에너지 효율 리포트</Link>
          <Link href="/equipment" className="underline">설비 다운타임·안전 현황판</Link>
        </nav>
      </header>
      <QualitySummary metrics={metrics} />
      <BatchList data={batches} onlyRisky={onlyRisky} risk={batchRisk} />
    </main>
  );
}

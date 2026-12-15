import { z } from 'zod';

import { readTable } from '@/lib/readonly-db';
import { getSavedQuery } from '@/lib/saved-queries';

export const runtime = 'nodejs';

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const page = z.string().regex(/^\d+$/).transform(Number).pipe(z.int().min(0).max(1_000_000)).safeParse(params.get('page') ?? '0');
  if (!page.success) return Response.json({ error: '올바른 페이지 번호가 아닙니다.' }, { status: 400 });
  const query = getSavedQuery(params.get('id') ?? '');
  if (!query) return Response.json({ error: '표가 만료되었습니다. 다시 질문해 주세요.' }, { status: 404 });
  try {
    return Response.json(await readTable(query, page.data), { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error('Unable to read chat table', error);
    return Response.json({ error: '표를 불러올 수 없습니다.' }, { status: 503 });
  }
}

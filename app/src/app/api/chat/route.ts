import { z } from 'zod';

import { generateUi } from '@/lib/generate-ui';

export const runtime = 'nodejs';

const questionText = z.string().trim().min(1).max(500);
const requestSchema = z.object({ question: questionText, history: z.array(questionText).max(6).default([]) });

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: '질문 형식이 올바르지 않습니다.' }, { status: 400 });
  }
  const input = requestSchema.safeParse(body);
  if (!input.success) return Response.json({ error: '질문은 1자 이상 500자 이하로 입력해 주세요.' }, { status: 400 });

  try {
    const spec = await generateUi(input.data.question, input.data.history);
    return Response.json({ spec }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error('Unable to answer quality question', error);
    return Response.json({ error: '지금은 데이터에 답할 수 없습니다. 잠시 후 다시 시도해 주세요.' }, { status: 503 });
  }
}

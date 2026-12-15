'use server';

import { z } from 'zod';

import { getImprovementRequest, saveImprovementRequest } from '@/lib/supplier-improvement-requests';

const batchNumber = z.int().positive().max(2147483647);
const requestContent = z.string().trim().min(1);

export async function loadRequest(batchId: number) {
  if (!batchNumber.safeParse(batchId).success) return { error: '올바른 배치 번호가 아닙니다.' };
  try {
    const request = await getImprovementRequest(batchId);
    return request ? { text: request.request_text } : { error: '해당 배치가 없습니다.' };
  } catch (error) {
    console.error('Unable to read supplier improvement request', error);
    return { error: '공급사 개선 요청을 읽을 수 없습니다. 다시 열어 주세요.' };
  }
}

export async function saveRequest(batchId: number, form: FormData) {
  if (!batchNumber.safeParse(batchId).success) return { error: '올바른 배치 번호가 아닙니다.' };
  const input = requestContent.safeParse(form.get('requestText'));
  if (!input.success) return { error: '요청 내용을 입력해 주세요.' };
  try {
    if (!await saveImprovementRequest(batchId, input.data)) return { error: '해당 배치가 없습니다.' };
    return { saved: true };
  } catch (error) {
    console.error('Unable to save supplier improvement request', error);
    return { error: '공급사 개선 요청을 저장할 수 없습니다. 다시 시도해 주세요.' };
  }
}

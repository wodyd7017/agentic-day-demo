'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { getCorrectiveAction, saveCorrectiveAction } from '@/lib/corrective-actions';

const id = z.int().positive().max(2147483647);
const actionInput = z.object({
  actionText: z.string().trim().min(1, '조치 내용을 입력해 주세요.'),
  status: z.enum(['in_progress', 'completed'], { error: '올바른 상태를 선택해 주세요.' }),
});

export async function loadCapa(batchId: number) {
  if (!id.safeParse(batchId).success) return { error: '올바른 배치 번호가 아닙니다.' };
  try {
    return await getCorrectiveAction(batchId);
  } catch (error) {
    console.error('Unable to read CAPA', error);
    return { error: '시정조치를 읽을 수 없습니다.' };
  }
}

export async function saveCapa(batchId: number, form: FormData) {
  if (!id.safeParse(batchId).success) return { error: '올바른 배치 번호가 아닙니다.' };
  const input = actionInput.safeParse({ actionText: form.get('actionText'), status: form.get('status') ?? 'in_progress' });
  if (!input.success) return { error: input.error.issues[0].message };
  try {
    const { actionText, status } = input.data;
    if (!await saveCorrectiveAction(batchId, actionText, status)) return { error: '해당 배치가 없습니다.' };
  } catch (error) {
    console.error('Unable to save CAPA', error);
    return { error: '시정조치를 저장할 수 없습니다. 다시 시도해 주세요.' };
  }
  revalidatePath('/');
  return { saved: true };
}

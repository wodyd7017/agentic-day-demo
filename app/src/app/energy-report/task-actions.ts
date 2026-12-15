'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { getEnergySavingTask, saveEnergySavingTask, taskStatuses, type EnergySavingTask } from '@/lib/energy-saving-tasks';

const id = z.int().positive().max(2147483647);
const taskInput = z.object({
  taskText: z.string({ error: '과제 내용을 입력해 주세요.' }).trim().min(1, '과제 내용을 입력해 주세요.'),
  status: z.enum(taskStatuses, { error: '올바른 상태를 선택해 주세요.' }),
});
const ineligible = '에너지 절감 과제를 기록할 수 있는 저효율 배치가 아닙니다.';

export async function loadTask(batchId: number): Promise<{ error: string } | { task: EnergySavingTask | null }> {
  if (!id.safeParse(batchId).success) return { error: '올바른 배치 번호가 아닙니다.' };
  try {
    return await getEnergySavingTask(batchId) ?? { error: ineligible };
  } catch (error) {
    console.error('Unable to read energy-saving task', error);
    return { error: '에너지 절감 과제를 읽을 수 없습니다. 다시 열어 주세요.' };
  }
}

export async function saveTask(batchId: number, form: FormData): Promise<{ error: string } | { saved: true }> {
  if (!id.safeParse(batchId).success) return { error: '올바른 배치 번호가 아닙니다.' };
  const input = taskInput.safeParse({ taskText: form.get('taskText'), status: form.get('status') ?? 'in_progress' });
  if (!input.success) return { error: input.error.issues[0].message };
  try {
    const { taskText, status } = input.data;
    if (!await saveEnergySavingTask(batchId, taskText, status)) return { error: ineligible };
  } catch (error) {
    console.error('Unable to save energy-saving task', error);
    return { error: '에너지 절감 과제를 저장할 수 없습니다. 다시 시도해 주세요.' };
  }
  revalidatePath('/energy-report');
  return { saved: true };
}

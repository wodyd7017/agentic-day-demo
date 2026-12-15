'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { getInspectionTicket, insertInspectionTicket } from '@/lib/equipment-inspection';

const batchNumber = z.int().positive().max(2147483647);
const inspectionType = z.enum(['downtime', 'safety']);
const inspectionText = z.string().trim().min(1);

export async function loadTicket(batchId: number, type: string) {
  if (!batchNumber.safeParse(batchId).success) return { error: '올바른 배치 번호가 아닙니다.' };
  const item = inspectionType.safeParse(type);
  if (!item.success) return { error: '올바른 점검 항목이 아닙니다.' };

  try {
    const ticket = await getInspectionTicket(batchId, item.data);
    if (!ticket) return { error: '해당 배치가 없습니다.' };
    return { text: ticket.inspection_text };
  } catch (error) {
    console.error('Unable to read inspection ticket', error);
    return { error: '점검 티켓을 읽을 수 없습니다. 다시 열어 주세요.' };
  }
}

export async function saveTicket(batchId: number, type: string, form: FormData) {
  if (!batchNumber.safeParse(batchId).success) return { error: '올바른 배치 번호가 아닙니다.' };
  const item = inspectionType.safeParse(type);
  if (!item.success) return { error: '올바른 점검 항목이 아닙니다.' };
  const text = inspectionText.safeParse(form.get('inspectionText'));
  if (!text.success) return { error: '점검 내용을 입력해 주세요.' };

  try {
    const result = await insertInspectionTicket(batchId, item.data, text.data);
    if (!result) return { error: '해당 배치가 없습니다.' };
    if (!result.saved) return { error: '이미 등록된 티켓입니다. 창을 다시 열어 내용을 확인해 주세요.' };
  } catch (error) {
    console.error('Unable to save inspection ticket', error);
    return { error: '점검 티켓을 저장할 수 없습니다. 다시 시도해 주세요.' };
  }

  revalidatePath('/equipment');
  return { text: text.data };
}

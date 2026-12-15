'use client';

import { useState, useTransition, type FormEvent } from 'react';

import { Button } from '@repo/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@repo/ui/dialog';
import { Label, Select } from '@repo/ui/form';
import { Textarea } from '@repo/ui/textarea';

import type { EnergySavingTask } from '@/lib/energy-saving-tasks';

import { loadTask, saveTask } from './task-actions';

export function TaskForm({ batchId, hasTask }: { batchId: number; hasTask: boolean }) {
  const [task, setTask] = useState<EnergySavingTask | null>();
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [loading, startLoading] = useTransition();
  const [saving, startSaving] = useTransition();
  const textId = `energy-task-${batchId}`;

  function openChange(open: boolean) {
    if (!open) return;
    setTask(undefined);
    setError('');
    setSaved(false);
    startLoading(async () => {
      try {
        const result = await loadTask(batchId);
        if ('error' in result) setError(result.error);
        else setTask(result.task);
      } catch {
        setError('에너지 절감 과제를 읽을 수 없습니다. 다시 열어 주세요.');
      }
    });
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError('');
    setSaved(false);
    startSaving(async () => {
      try {
        const result = await saveTask(batchId, form);
        if ('error' in result) setError(result.error);
        else setSaved(true);
      } catch {
        setError('저장 결과를 확인할 수 없습니다. 다시 열어 확인해 주세요.');
      }
    });
  }

  return (
    <Dialog onOpenChange={openChange}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline" aria-label={`배치 ${batchId} 에너지 절감 과제 ${hasTask ? '수정' : '등록'}`}>
          {hasTask ? '과제 수정' : '과제 등록'}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-dvh w-11/12 overflow-y-auto rounded-lg">
        <DialogHeader>
          <DialogTitle>배치 #{batchId} 에너지 절감 과제</DialogTitle>
          <DialogDescription>배치당 한 건의 절감 과제 내용과 상태를 기록합니다.</DialogDescription>
        </DialogHeader>
        {loading && <p role="status">에너지 절감 과제를 불러오는 중입니다.</p>}
        {task !== undefined && !loading && (
          <form onSubmit={submit} onChange={() => setSaved(false)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor={textId}>과제 내용 (필수)</Label>
              <Textarea id={textId} name="taskText" required rows={4} defaultValue={task?.task_text} disabled={saving} />
            </div>
            <Select
              label="상태"
              registration={{ name: 'status', disabled: saving }}
              defaultValue={task?.status ?? 'in_progress'}
              options={[{ value: 'in_progress', label: '진행 중' }, { value: 'completed', label: '완료' }]}
            />
            <DialogFooter><Button type="submit" disabled={saving} isLoading={saving}>저장</Button></DialogFooter>
          </form>
        )}
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        {saved && <p role="status" className="text-sm">에너지 절감 과제를 저장했습니다.</p>}
      </DialogContent>
    </Dialog>
  );
}

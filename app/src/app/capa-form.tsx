'use client';

import { useState, useTransition, type FormEvent } from 'react';

import { Button } from '@repo/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@repo/ui/dialog';
import { Label, Select } from '@repo/ui/form';
import { Textarea } from '@repo/ui/textarea';

import type { CorrectiveAction } from '@/lib/corrective-actions';

import { loadCapa, saveCapa } from './capa-actions';

export function CapaForm({ batchId, hasAction }: { batchId: number; hasAction: boolean }) {
  const [action, setAction] = useState<CorrectiveAction | null>();
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [loading, startLoading] = useTransition();
  const [saving, startSaving] = useTransition();
  const prefix = `capa-${batchId}`;

  function openChange(open: boolean) {
    if (!open) return;
    setAction(undefined);
    setError('');
    setSaved(false);
    startLoading(async () => {
      try {
        const result = await loadCapa(batchId);
        if (result.error) setError(result.error);
        else setAction(result.action);
      } catch {
        setError('시정조치를 읽을 수 없습니다. 다시 열어 주세요.');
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
        const result = await saveCapa(batchId, form);
        if (result.error) setError(result.error);
        else setSaved(true);
      } catch {
        setError('저장 결과를 확인할 수 없습니다. 다시 열어 확인해 주세요.');
      }
    });
  }

  return (
    <Dialog onOpenChange={openChange}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline" aria-label={`배치 ${batchId} 시정조치 ${hasAction ? '수정' : '등록'}`}>
          {hasAction ? '조치 수정' : '조치 등록'}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-dvh w-11/12 overflow-y-auto rounded-lg">
        <DialogHeader>
          <DialogTitle>배치 #{batchId} 시정조치</DialogTitle>
          <DialogDescription>배치당 한 건의 조치 내용과 상태를 기록합니다.</DialogDescription>
        </DialogHeader>
        {loading && <p role="status">시정조치를 불러오는 중입니다.</p>}
        {action !== undefined && !loading && (
          <form onSubmit={submit} onChange={() => setSaved(false)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor={`${prefix}-text`}>조치 내용 (필수)</Label>
              <Textarea id={`${prefix}-text`} name="actionText" required rows={4} defaultValue={action?.action_text} />
            </div>
            <Select
              label="상태"
              registration={{ name: 'status' }}
              defaultValue={action?.status ?? 'in_progress'}
              options={[{ value: 'in_progress', label: '진행 중' }, { value: 'completed', label: '완료' }]}
            />
            <DialogFooter><Button type="submit" disabled={saving} isLoading={saving}>저장</Button></DialogFooter>
          </form>
        )}
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        {saved && <p role="status" className="text-sm">시정조치를 저장했습니다.</p>}
      </DialogContent>
    </Dialog>
  );
}

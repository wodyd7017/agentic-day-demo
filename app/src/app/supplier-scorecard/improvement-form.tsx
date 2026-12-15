'use client';

import { useId, useRef, useState, useTransition, type FormEvent } from 'react';

import { Button } from '@repo/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@repo/ui/dialog';
import { Label } from '@repo/ui/form';
import { Textarea } from '@repo/ui/textarea';

import { loadRequest, saveRequest } from './actions';

export function ImprovementForm({ batchId }: { batchId: number }) {
  const fieldId = useId();
  const loadVersion = useRef(0);
  const [open, setOpen] = useState(false);
  const [text, setText] = useState<string>();
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [loading, startLoading] = useTransition();
  const [saving, startSaving] = useTransition();

  function openChange(nextOpen: boolean) {
    if (saving) return;
    const version = ++loadVersion.current;
    setOpen(nextOpen);
    if (!nextOpen) return;
    setText(undefined);
    setError('');
    setSaved(false);
    startLoading(async () => {
      try {
        const result = await loadRequest(batchId);
        if (version !== loadVersion.current) return;
        if (result.error) setError(result.error);
        else setText(result.text ?? '');
      } catch {
        if (version === loadVersion.current) setError('공급사 개선 요청을 읽을 수 없습니다. 다시 열어 주세요.');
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
        const result = await saveRequest(batchId, form);
        if (result.error) setError(result.error);
        else setSaved(true);
      } catch {
        setError('저장 결과를 확인할 수 없습니다. 다시 열어 확인해 주세요.');
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={openChange}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline" aria-label={`공급사 개선 요청 — 배치 ${batchId}`}>공급사 개선 요청</Button>
      </DialogTrigger>
      <DialogContent className="max-h-dvh w-11/12 overflow-y-auto rounded-lg">
        <DialogHeader className="pr-4">
          <DialogTitle>배치 #{batchId} 공급사 개선 요청</DialogTitle>
          <DialogDescription>배치당 한 건을 내부에 기록합니다. 공급사에 발송되지 않습니다.</DialogDescription>
        </DialogHeader>
        {loading && <p role="status">공급사 개선 요청을 불러오는 중입니다.</p>}
        {!loading && text !== undefined && (
          <form onSubmit={submit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor={fieldId}>요청 내용 (필수)</Label>
              <Textarea id={fieldId} name="requestText" required rows={4} value={text} readOnly={saving}
                onChange={(event) => {
                  setText(event.target.value);
                  setSaved(false);
                }} />
            </div>
            <DialogFooter><Button type="submit" disabled={saving} isLoading={saving}>저장</Button></DialogFooter>
          </form>
        )}
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        {saved && <p role="status" className="text-sm">공급사 개선 요청을 저장했습니다.</p>}
      </DialogContent>
    </Dialog>
  );
}

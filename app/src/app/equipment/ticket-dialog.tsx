'use client';

import { useId, useRef, useState, useTransition, type FormEvent } from 'react';

import { Button } from '@repo/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@repo/ui/dialog';
import { Label } from '@repo/ui/form';
import { Textarea } from '@repo/ui/textarea';

import type { InspectionType } from '@/lib/equipment-inspection';

import { loadTicket, saveTicket } from './ticket-actions';

const labels = { downtime: '다운타임', safety: '안전사고' } satisfies Record<InspectionType, string>;

export function TicketDialog({ batchId, type, hasTicket }: { batchId: number; type: InspectionType; hasTicket: boolean }) {
  const inputId = useId();
  const readRequest = useRef(0);
  const [text, setText] = useState<string | null>();
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [loading, startLoading] = useTransition();
  const [saving, startSaving] = useTransition();
  const label = labels[type];
  const registered = hasTicket || typeof text === 'string';

  function openChange(open: boolean) {
    const request = ++readRequest.current;
    if (!open) return;
    setText(undefined);
    setError('');
    setSaved(false);
    startLoading(async () => {
      try {
        const result = await loadTicket(batchId, type);
        if (request !== readRequest.current) return;
        if (result.error) setError(result.error);
        else setText(result.text);
      } catch {
        if (request === readRequest.current) setError('점검 티켓을 읽을 수 없습니다. 다시 열어 주세요.');
      }
    });
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const request = readRequest.current;
    setError('');
    startSaving(async () => {
      try {
        const result = await saveTicket(batchId, type, form);
        if (request !== readRequest.current) return;
        if (result.error) setError(result.error);
        else {
          setText(result.text);
          setSaved(true);
        }
      } catch {
        if (request === readRequest.current) setError('저장 결과를 확인할 수 없습니다. 다시 열어 확인해 주세요.');
      }
    });
  }

  return (
    <Dialog onOpenChange={openChange}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline" aria-label={`배치 ${batchId} ${label} 티켓 ${registered ? '보기' : '등록'}`}>
          {registered ? '티켓 보기' : '티켓 등록'}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-dvh w-11/12 overflow-y-auto rounded-lg">
        <DialogHeader className="pr-4">
          <DialogTitle>배치 #{batchId} {label} 점검 티켓</DialogTitle>
          <DialogDescription>등록한 점검 내용은 다시 볼 수 있지만 수정할 수 없습니다.</DialogDescription>
        </DialogHeader>
        {loading && <p role="status">점검 티켓을 불러오는 중입니다.</p>}
        {!loading && text === null && (
          <form onSubmit={submit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor={inputId}>점검 내용 (필수)</Label>
              <Textarea id={inputId} name="inspectionText" required rows={4} readOnly={saving} />
            </div>
            <DialogFooter><Button type="submit" disabled={saving} isLoading={saving}>{saving ? '등록 중' : '등록'}</Button></DialogFooter>
          </form>
        )}
        {!loading && typeof text === 'string' && <p className="whitespace-pre-wrap [overflow-wrap:anywhere]">{text}</p>}
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        {saved && <p role="status" className="text-sm">설비 점검 티켓을 등록했습니다.</p>}
      </DialogContent>
    </Dialog>
  );
}

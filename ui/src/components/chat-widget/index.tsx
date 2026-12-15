'use client';

import type { Spec } from '@json-render/core';
import { MessageCircle } from 'lucide-react';
import { type FormEvent, useEffect, useRef, useState } from 'react';

import { Button } from '../button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../dialog';
import { GenerativeView } from '../generative-view';
import { Input } from '../input';

type Turn = { question: string; spec?: Spec; error?: string };

export function ChatWidget() {
  const [question, setQuestion] = useState('');
  const [turns, setTurns] = useState<Turn[]>([]);
  const [pending, setPending] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (scroller.current) scroller.current.scrollTop = scroller.current.scrollHeight;
  }, [turns, pending]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = question.trim();
    if (!text || pending) return;
    const history = turns.filter((turn) => turn.spec).slice(-6).map((turn) => turn.question);
    setPending(true);
    setQuestion('');
    setTurns([...turns, { question: text }]);
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: text, history }),
      });
      const answer: { spec?: Spec; error?: string } = await response.json();
      if (!response.ok || !answer.spec) throw new Error(answer.error ?? '답변을 읽을 수 없습니다.');
      setTurns([...turns, { question: text, spec: answer.spec }]);
    } catch (error) {
      const message = error instanceof Error && error.message.startsWith('지금은') ? error.message : '답변을 불러올 수 없습니다. 다시 시도해 주세요.';
      setTurns([...turns, { question: text, error: message }]);
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button type="button" className="fixed right-4 bottom-4 z-40 size-12 rounded-full shadow-lg" aria-label="품질 챗봇 열기">
          <MessageCircle className="size-5" aria-hidden="true" />
        </Button>
      </DialogTrigger>
      <DialogContent
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          input.current?.focus();
        }}
        className="top-auto right-4 bottom-4 left-auto flex max-h-[85dvh] w-11/12 max-w-lg translate-x-0 translate-y-0 flex-col rounded-lg p-4"
      >
        <DialogHeader className="pr-8">
          <DialogTitle>품질 챗봇</DialogTitle>
          <DialogDescription>예: “평균 불량률은 얼마야?” 또는 “위험 배치를 보여줘”.</DialogDescription>
        </DialogHeader>
        <div ref={scroller} role="log" aria-label="대화" className="min-h-20 min-w-0 space-y-3 overflow-y-auto">
          {turns.map((turn, index) => (
            <div key={index} className="min-w-0 space-y-2">
              <p className="ml-auto w-fit max-w-full break-words rounded-lg bg-secondary px-3 py-2 text-sm">{turn.question}</p>
              {turn.spec && <GenerativeView spec={turn.spec} />}
              {turn.error && <p role="alert" className="text-sm text-destructive">{turn.error}</p>}
            </div>
          ))}
          {pending && <p role="status" className="text-sm text-muted-foreground">배치 데이터를 확인하는 중입니다.</p>}
        </div>
        <form className="flex items-center gap-2" onSubmit={submit}>
          <Input ref={input} aria-label="데이터 질문" placeholder="질문을 입력하세요" maxLength={500}
            className="min-w-0" value={question} onChange={(event) => setQuestion(event.target.value)} />
          <Button type="submit" disabled={pending || !question.trim()}>보내기</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

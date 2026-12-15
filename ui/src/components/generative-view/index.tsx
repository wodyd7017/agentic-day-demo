'use client';

import type { Spec } from '@json-render/core';
import { defineRegistry, JSONUIProvider, Renderer } from '@json-render/react';
import { useEffect, useState } from 'react';
import { z } from 'zod';

import { Badge } from '../badge';
import { Button } from '../button';
import { Card, CardContent, CardHeader, CardTitle } from '../card';
import { catalog } from '../generative-catalog';
import { TableBody, TableCell, TableElement, TableHead, TableHeader, TableRow } from '../table';

const resultSchema = z.object({
  columns: z.array(z.string()),
  rows: z.array(z.array(z.union([z.string(), z.number()]))),
  total: z.number(),
  pageSize: z.number(),
  locale: z.enum(['ko', 'en']),
});
const messages = {
  ko: { loading: '표를 불러오는 중입니다.', error: '표를 불러오지 못했습니다.', expired: '표가 만료되었습니다. 다시 질문해 주세요.', empty: '조건에 맞는 배치가 없습니다.', previous: '이전', next: '다음', total: '총', unit: '건' },
  en: { loading: 'Loading table.', error: 'Could not load the table.', expired: 'This table expired. Ask the question again.', empty: 'No matching batches.', previous: 'Previous', next: 'Next', total: 'Total', unit: '' },
};

function DataTable({ query }: { query: string }) {
  const [page, setPage] = useState(0);
  const [result, setResult] = useState<{
    page: number;
    data?: z.infer<typeof resultSchema>;
    error?: 'expired' | 'error';
  }>();

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({ id: query, page: String(page) });
    async function readPage() {
      try {
        const response = await fetch(`/api/rows?${params}`, { signal: controller.signal });
        if (response.status === 404) {
          setResult({ page, error: 'expired' });
          return;
        }
        if (!response.ok) throw new Error('Rows unavailable');
        const data = resultSchema.parse(await response.json());
        if (!controller.signal.aborted) setResult({ page, data });
      } catch {
        if (!controller.signal.aborted) setResult({ page, error: 'error' });
      }
    }
    void readPage();
    return () => controller.abort();
  }, [page, query]);

  const words = messages[result?.data?.locale ?? 'ko'];
  if (!result || result.page !== page) return <p role="status">{words.loading}</p>;
  if (result.error) return <p role="alert" className="text-destructive">{words[result.error]}</p>;
  const data = result.data;
  if (!data) return <p role="alert">{words.error}</p>;
  if (!data.total) return <p>{words.empty}</p>;
  const number = new Intl.NumberFormat(data.locale, { maximumFractionDigits: 2 });
  return (
    <div className="min-w-0 space-y-2">
      <TableElement className="whitespace-nowrap">
        <TableHeader>
          <TableRow>{data.columns.map((column) => <TableHead key={column} scope="col">{column}</TableHead>)}</TableRow>
        </TableHeader>
        <TableBody>
          {data.rows.map((row) => (
            <TableRow key={row[0]}>
              {row.map((cell, index) => <TableCell key={data.columns[index]}>{typeof cell === 'number' ? number.format(cell) : cell}</TableCell>)}
            </TableRow>
          ))}
        </TableBody>
      </TableElement>
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <span>{words.total} {number.format(data.total)}{words.unit} · {page + 1} / {Math.ceil(data.total / data.pageSize)}</span>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" disabled={page === 0} onClick={() => setPage(page - 1)}>{words.previous}</Button>
          <Button size="sm" variant="outline" disabled={(page + 1) * data.pageSize >= data.total} onClick={() => setPage(page + 1)}>{words.next}</Button>
        </div>
      </div>
    </div>
  );
}

const { registry } = defineRegistry(catalog, {
  components: {
    Stack: ({ children }) => <div className="grid min-w-0 gap-3">{children}</div>,
    Card: ({ props, children }) => (
      <Card className="min-w-0">
        <CardHeader className="p-3"><CardTitle>{props.title}</CardTitle></CardHeader>
        <CardContent className="space-y-2 p-3 pt-0">{children}</CardContent>
      </Card>
    ),
    Metric: ({ props }) => (
      <div className="rounded-md border bg-background p-3">
        <p className="text-sm text-muted-foreground">{props.label}</p>
        <p className="break-words"><strong className="text-lg tabular-nums">{props.value}</strong>{props.unit && ` ${props.unit}`}</p>
      </div>
    ),
    Badge: ({ props }) => <Badge variant="secondary">{props.label}</Badge>,
    Text: ({ props }) => <p className="break-words text-sm">{props.text}</p>,
    DataTable: ({ props }) => <DataTable key={props.query} query={props.query} />,
  },
});

export function GenerativeView({ spec }: { spec: Spec }) {
  return <JSONUIProvider registry={registry} initialState={spec.state ?? {}}><Renderer spec={spec} registry={registry} /></JSONUIProvider>;
}

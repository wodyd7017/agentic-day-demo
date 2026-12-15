import { defineCatalog } from '@json-render/core';
import { schema } from '@json-render/react/schema';
import { z } from 'zod';

const label = z.string().min(1).max(160);
const answerNumber = z.union([z.string().max(80), z.null()]);

export const catalog = defineCatalog(schema, {
  components: {
    Stack: { props: z.strictObject({}), description: 'Vertically groups answer blocks' },
    Card: { props: z.strictObject({ title: label }), description: 'Groups blocks under a short title' },
    Metric: {
      props: z.strictObject({ label, value: answerNumber, unit: label.nullable() }),
      description: 'A queried number. Put the tool reference in value, not a number; use null for unit.',
    },
    Badge: { props: z.strictObject({ label }), description: 'A short nonnumeric label' },
    Text: { props: z.strictObject({ text: label }), description: 'Short nonnumeric text' },
    DataTable: {
      props: z.strictObject({ query: z.string().max(80) }),
      description: 'A paged table. Put the tool reference in query, never SQL.',
    },
  },
  actions: {},
});

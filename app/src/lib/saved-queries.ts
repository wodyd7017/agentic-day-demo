import { createHash, randomBytes } from 'node:crypto';

import type { SavedQuery } from './readonly-db';

const ttl = 30 * 60 * 1000;
const limit = 256;
const globals: typeof globalThis & { qualityQueries?: Map<string, { query: SavedQuery; expires: number }> } = globalThis;
const queries = globals.qualityQueries ??= new Map();

export function saveQuery(query: SavedQuery) {
  const id = createHash('sha256').update(randomBytes(32)).digest('hex').slice(0, 24);
  const now = Date.now();
  for (const [key, entry] of queries) if (entry.expires <= now) queries.delete(key);
  for (const key of queries.keys()) {
    if (queries.size < limit) break;
    queries.delete(key);
  }
  queries.set(id, { query, expires: now + ttl });
  return id;
}

export function getSavedQuery(id: string) {
  const entry = queries.get(id);
  if (!entry || entry.expires <= Date.now()) {
    queries.delete(id);
    return undefined;
  }
  return entry.query;
}

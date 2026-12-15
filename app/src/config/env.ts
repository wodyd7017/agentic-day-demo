import { z } from 'zod';

const envSchema = z.object({
  DATABASE_URL: z.url(),
  API_BASE_URL: z.url(),
  READONLY_DATABASE_URL: z.url(),
  GENERATIVE_UI_MODEL: z.string().min(1),
});

export function config<K extends keyof typeof envSchema.shape>(key: K) {
  return envSchema.shape[key].parse(process.env[key]);
}

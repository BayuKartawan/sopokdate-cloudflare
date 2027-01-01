// types.ts
export interface Env {
  DB: D1Database;
  API_KEY: string;
  R2: R2Bucket;
  MYBROWSER: Fetcher;
  ALLOWED_ORIGINS?: string;
}


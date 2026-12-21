import { neon, type NeonQueryFunction } from '@neondatabase/serverless';

export function getSql(): NeonQueryFunction<false, false> {
  const url =
    process.env.DATABASE_URL?.trim() ||
    process.env.POSTGRES_URL?.trim();

  if (!url) {
    throw new Error(
      'DATABASE_URL is not configured. Connect a Neon Postgres database to your environment.'
    );
  }

  return neon(url);
}

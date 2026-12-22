import crypto from 'node:crypto';
import { SignJWT, jwtVerify } from 'jose';
import { getSql } from './db';

function getChallengeSecret(): Uint8Array {
  const secret =
    process.env.AUTH_SECRET?.trim() ||
    (process.env.NODE_ENV !== 'production'
      ? 'dev-secret-christmas-connect-celebration-2026'
      : '');
  if (!secret) {
    throw new Error(
      'AUTH_SECRET environment variable is required in production.'
    );
  }
  return new TextEncoder().encode(secret);
}

/**
 * Protects state-mutating cookie-authenticated endpoints against Cross-Site
 * Request Forgery (CSRF) by verifying Origin / Referer matches Host.
 */
export function verifySameOrigin(req: Request): boolean {
  const host =
    req.headers.get('x-forwarded-host') || req.headers.get('host') || '';
  if (!host) return true;

  const allowedHost = host.split(',')[0].trim().toLowerCase();
  const origin = req.headers.get('origin');
  if (origin) {
    try {
      return new URL(origin).host.toLowerCase() === allowedHost;
    } catch {
      return false;
    }
  }

  const referer = req.headers.get('referer');
  if (referer) {
    try {
      return new URL(referer).host.toLowerCase() === allowedHost;
    } catch {
      return false;
    }
  }

  // Non-browser API clients without cookies or same-site fetch without Origin
  const secFetchSite = req.headers.get('sec-fetch-site');
  if (secFetchSite && secFetchSite !== 'same-origin' && secFetchSite !== 'none') {
    return false;
  }

  return true;
}

export function getClientIp(req: Request): string {
  const xff = req.headers.get('x-forwarded-for');
  if (xff) {
    return xff.split(',')[0].trim().slice(0, 64) || 'unknown';
  }
  return (req.headers.get('x-real-ip') || 'unknown').trim().slice(0, 64);
}

let securityTablesPromise: Promise<void> | null = null;

async function ensureSecurityTables(): Promise<void> {
  if (securityTablesPromise) return securityTablesPromise;
  securityTablesPromise = (async () => {
    const sql = getSql();
    await sql.transaction([
      sql`
        CREATE TABLE IF NOT EXISTS auth_rate_limits (
          bucket_key TEXT PRIMARY KEY,
          hit_count INTEGER NOT NULL DEFAULT 1,
          window_expires_at TIMESTAMPTZ NOT NULL
        )
      `,
      sql`
        CREATE TABLE IF NOT EXISTS used_math_challenges (
          jti TEXT PRIMARY KEY,
          expires_at TIMESTAMPTZ NOT NULL
        )
      `
    ]);
  })().catch((err) => {
    securityTablesPromise = null;
    throw err;
  });
  return securityTablesPromise;
}

/**
 * Serverless-safe Postgres sliding/fixed window rate limiter.
 * Returns true if allowed, false if rate limit exceeded.
 */
export async function checkRateLimit(
  bucketKey: string,
  maxHits: number,
  windowSeconds: number
): Promise<boolean> {
  await ensureSecurityTables();
  const sql = getSql();
  const rows = await sql`
    INSERT INTO auth_rate_limits (bucket_key, hit_count, window_expires_at)
    VALUES (
      ${bucketKey},
      1,
      NOW() + (${windowSeconds} * INTERVAL '1 second')
    )
    ON CONFLICT (bucket_key) DO UPDATE
    SET
      hit_count = CASE
        WHEN auth_rate_limits.window_expires_at <= NOW() THEN 1
        ELSE auth_rate_limits.hit_count + 1
      END,
      window_expires_at = CASE
        WHEN auth_rate_limits.window_expires_at <= NOW()
          THEN NOW() + (${windowSeconds} * INTERVAL '1 second')
        ELSE auth_rate_limits.window_expires_at
      END
    RETURNING hit_count
  `;
  const count = Number(rows[0]?.hit_count ?? 1);
  return count <= maxHits;
}

/**
 * Generates a server-signed arithmetic human verification challenge
 * (e.g. "What is 8 + 5 ?") valid for 10 minutes and single-use.
 */
export async function createMathChallenge(): Promise<{
  question: string;
  challengeToken: string;
}> {
  const a = crypto.randomInt(3, 15);
  const b = crypto.randomInt(2, 12);
  const sum = a + b;
  const jti = crypto.randomUUID();

  const challengeToken = await new SignJWT({
    purpose: 'human_math_challenge',
    sum
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setJti(jti)
    .setIssuedAt()
    .setExpirationTime('10m')
    .sign(getChallengeSecret());

  return {
    question: `${a} + ${b}`,
    challengeToken
  };
}

/**
 * Verifies a signed math challenge answer and marks its token JTI as consumed
 * so automated scripts cannot replay a solved challenge token.
 */
export async function verifyMathChallenge(
  challengeToken: string,
  userAnswerRaw: string | number
): Promise<{ valid: boolean; reason?: string }> {
  if (!challengeToken) {
    return {
      valid: false,
      reason: 'Please complete the human verification sum.'
    };
  }

  const parsedAnswer = Number(String(userAnswerRaw).trim());
  if (!Number.isFinite(parsedAnswer) || String(userAnswerRaw).trim() === '') {
    return {
      valid: false,
      reason: 'Please enter the number answer for the human verification.'
    };
  }

  try {
    const { payload } = await jwtVerify(challengeToken, getChallengeSecret());
    if (
      payload.purpose !== 'human_math_challenge' ||
      typeof payload.sum !== 'number' ||
      typeof payload.jti !== 'string'
    ) {
      return {
        valid: false,
        reason: 'Invalid verification token. Please try a fresh question.'
      };
    }

    if (parsedAnswer !== payload.sum) {
      return {
        valid: false,
        reason: 'Incorrect sum in Human Verification. Please check the numbers and try again.'
      };
    }

    await ensureSecurityTables();
    const sql = getSql();

    // Purge expired tokens opportunistically and atomically claim this JTI once
    await sql`DELETE FROM used_math_challenges WHERE expires_at < NOW()`;
    const claimed = await sql`
      INSERT INTO used_math_challenges (jti, expires_at)
      VALUES (${payload.jti}, NOW() + INTERVAL '12 minutes')
      ON CONFLICT (jti) DO NOTHING
      RETURNING jti
    `;

    if (claimed.length === 0) {
      return {
        valid: false,
        reason: 'This verification question was already used. Please solve the new numbers.'
      };
    }

    return { valid: true };
  } catch {
    return {
      valid: false,
      reason: 'Verification question expired. Please solve the refreshed numbers.'
    };
  }
}

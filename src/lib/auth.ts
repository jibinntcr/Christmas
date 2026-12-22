import bcrypt from 'bcryptjs';
import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { findUserById, type UserRecord } from './models';

export const SESSION_COOKIE_NAME = 'christmas_connect_session';

// Precomputed bcrypt hash used for constant-time dummy verification when a user record does not exist
const DUMMY_PASSWORD_HASH =
  '$2b$10$CwTycUXWue0Thq9StjUM0uJ8p9rF6G8O8rQvP5q1C4tH5e6sL2y2a';

function getJwtSecret(): Uint8Array {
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

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 10);
}

export async function verifyPassword(
  plain: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

export async function verifyPasswordConstantTime(
  plain: string,
  hash: string | null | undefined
): Promise<boolean> {
  if (!hash) {
    await bcrypt.compare(plain, DUMMY_PASSWORD_HASH);
    return false;
  }
  return bcrypt.compare(plain, hash);
}

export async function createSessionToken(payload: {
  userId: string;
  email: string;
  role: 'participant' | 'admin';
}): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(getJwtSecret());
}

export async function setSessionCookie(token: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 7
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function getSessionUser(): Promise<UserRecord | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!token) return null;

    const { payload } = await jwtVerify(token, getJwtSecret());
    const userId = typeof payload.userId === 'string' ? payload.userId : null;
    const tokenRole = payload.role;
    if (!userId) return null;

    const user = await findUserById(userId);
    if (!user || user.role !== tokenRole) return null;
    return user;
  } catch {
    return null;
  }
}

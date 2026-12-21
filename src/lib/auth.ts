import bcrypt from 'bcryptjs';
import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { connectDB } from './db';
import { User, type IUser } from './models';

export const SESSION_COOKIE_NAME = 'christmas_connect_session';

function getJwtSecret(): Uint8Array {
  const secret =
    process.env.AUTH_SECRET?.trim() ||
    (process.env.NODE_ENV !== 'production'
      ? 'dev-secret-christmas-connect-celebration-2026'
      : '');
  if (!secret) {
    throw new Error('AUTH_SECRET environment variable is required in production.');
  }
  return new TextEncoder().encode(secret);
}

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 11);
}

export async function verifyPassword(
  plain: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

export function isAdminEmail(email: string): boolean {
  const raw = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (!raw) return false;
  return raw
    .split(',')
    .map((e) => e.trim())
    .filter(Boolean)
    .includes(email.trim().toLowerCase());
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

export async function getSessionUser(): Promise<IUser | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!token) return null;

    const { payload } = await jwtVerify(token, getJwtSecret());
    const userId = typeof payload.userId === 'string' ? payload.userId : null;
    if (!userId) return null;

    await connectDB();
    const user = await User.findById(userId);
    return user || null;
  } catch {
    return null;
  }
}

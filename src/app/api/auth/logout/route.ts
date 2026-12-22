import { NextResponse } from 'next/server';
import { clearSessionCookie } from '@/lib/auth';
import { verifySameOrigin } from '@/lib/security';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: 'Blocked.' }, { status: 403 });
  }
  await clearSessionCookie();
  return NextResponse.json({ success: true });
}

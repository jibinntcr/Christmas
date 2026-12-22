import { NextResponse } from 'next/server';
import { createMathChallenge } from '@/lib/security';

export const dynamic = 'force-dynamic';

export async function GET() {
  const challenge = await createMathChallenge();
  return NextResponse.json(challenge, {
    headers: {
      'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0'
    }
  });
}

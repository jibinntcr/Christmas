import { NextResponse } from 'next/server';
import {
  createUser,
  findUserByEmail,
  getOrCreateSettings,
  serializeUserPublic
} from '@/lib/models';
import {
  createSessionToken,
  hashPassword,
  setSessionCookie
} from '@/lib/auth';
import {
  checkRateLimit,
  getClientIp,
  verifyMathChallenge,
  verifySameOrigin
} from '@/lib/security';
import { minimalRegisterSchema, sanitizeInput } from '@/lib/validation';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    if (!verifySameOrigin(req)) {
      return NextResponse.json(
        { error: 'Cross-origin registration request blocked.' },
        { status: 403 }
      );
    }

    const ip = getClientIp(req);
    const allowed = await checkRateLimit(`register:${ip}`, 10, 900);
    if (!allowed) {
      return NextResponse.json(
        {
          error:
            'Too many registration attempts from this network. Please wait a few minutes and try again.'
        },
        { status: 429 }
      );
    }

    const raw = await req.json();
    const parsed = minimalRegisterSchema.safeParse(sanitizeInput(raw));

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Please check your details.' },
        { status: 400 }
      );
    }

    const {
      name,
      email,
      password,
      deliveryAddress,
      wishlist,
      challengeToken,
      challengeAnswer,
      website
    } = parsed.data;

    // Silent honeypot trap against automated form bots
    if (website && website.trim() !== '') {
      return NextResponse.json(
        { error: 'Automated submission rejected.' },
        { status: 400 }
      );
    }

    if (email === 'admin') {
      return NextResponse.json(
        { error: 'Please register with your valid official email address.' },
        { status: 400 }
      );
    }

    // Verify server-signed, single-use human math challenge
    const challengeCheck = await verifyMathChallenge(
      challengeToken,
      challengeAnswer
    );
    if (!challengeCheck.valid) {
      return NextResponse.json(
        {
          error:
            challengeCheck.reason ||
            'Human verification failed. Please solve the new numbers.',
          refreshChallenge: true
        },
        { status: 400 }
      );
    }

    const [settings, exists] = await Promise.all([
      getOrCreateSettings(),
      findUserByEmail(email)
    ]);

    if (!settings.registrationOpen) {
      return NextResponse.json(
        { error: 'Registration is currently closed by the organizer.' },
        { status: 403 }
      );
    }

    if (exists) {
      return NextResponse.json(
        {
          error:
            'Unable to complete registration with these details. If you already have an account, please use Member Login.'
        },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);
    const user = await createUser({
      name,
      email,
      passwordHash,
      deliveryAddress,
      wishlist: wishlist || '',
      role: 'participant',
      lastLoginAt: new Date()
    });

    const token = await createSessionToken({
      userId: user.id,
      email: user.email,
      role: 'participant'
    });
    await setSessionCookie(token);

    return NextResponse.json(
      {
        success: true,
        user: serializeUserPublic(user)
      },
      { status: 201 }
    );
  } catch (err: unknown) {
    const code = (err as { code?: string | number })?.code;
    if (code === '23505' || code === 11000) {
      return NextResponse.json(
        {
          error:
            'Unable to complete registration with these details. If you already have an account, please use Member Login.'
        },
        { status: 409 }
      );
    }
    console.error('[api/auth/register] Failed:', err);
    return NextResponse.json(
      { error: 'Unable to complete registration right now.' },
      { status: 500 }
    );
  }
}

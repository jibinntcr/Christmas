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
import { minimalRegisterSchema, sanitizeInput } from '@/lib/validation';

export async function POST(req: Request) {
  try {
    const raw = await req.json();
    const parsed = minimalRegisterSchema.safeParse(sanitizeInput(raw));

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Please check your details.' },
        { status: 400 }
      );
    }

    const { name, email, password, deliveryAddress, wishlist } = parsed.data;
    if (email === 'admin') {
      return NextResponse.json(
        { error: 'Please register with your valid email address.' },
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
            'This Email ID is already registered. Please switch to Member Login instead.'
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
        { error: 'This Email ID is already registered. Please log in.' },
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

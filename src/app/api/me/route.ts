import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import {
  getOrCreateSettings,
  serializeUserPublic,
  updateUserProfile
} from '@/lib/models';
import { verifySameOrigin } from '@/lib/security';
import { profileUpdateSchema, sanitizeInput } from '@/lib/validation';

export const dynamic = 'force-dynamic';

export async function GET() {
  const [sessionUser, settings] = await Promise.all([
    getSessionUser(),
    getOrCreateSettings()
  ]);

  const user =
    sessionUser && sessionUser.email !== 'admin' ? sessionUser : null;

  return NextResponse.json({
    settings: {
      welcomeTitle: settings.welcomeTitle,
      welcomeMessage: settings.welcomeMessage,
      budgetNote: settings.budgetNote,
      registrationOpen: settings.registrationOpen,
      drawGenerated: settings.drawGenerated,
      drawGeneratedAt: settings.drawGeneratedAt
    },
    user: user ? serializeUserPublic(user) : null
  });
}

export async function PATCH(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json(
      { error: 'Cross-origin profile update blocked.' },
      { status: 403 }
    );
  }

  const user = await getSessionUser();
  if (!user || user.email === 'admin') {
    return NextResponse.json({ error: 'Please sign in first.' }, { status: 401 });
  }

  try {
    const raw = await req.json();
    const parsed = profileUpdateSchema.safeParse(sanitizeInput(raw));
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Validation error.' },
        { status: 400 }
      );
    }

    const updated = await updateUserProfile(user.id, parsed.data);
    if (!updated) {
      return NextResponse.json({ error: 'User not found.' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: 'Your profile has been updated!',
      user: serializeUserPublic(updated)
    });
  } catch (err) {
    console.error('[api/me] PATCH failed:', err);
    return NextResponse.json(
      { error: 'Could not save profile changes.' },
      { status: 500 }
    );
  }
}

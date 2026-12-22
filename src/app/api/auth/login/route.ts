import { NextResponse } from 'next/server';
import {
  ensureDatabaseReady,
  findUserByEmail,
  serializeUserPublic,
  touchUserLastLogin
} from '@/lib/models';
import {
  createSessionToken,
  setSessionCookie,
  verifyPasswordConstantTime
} from '@/lib/auth';
import {
  checkRateLimit,
  getClientIp,
  verifyMathChallenge,
  verifySameOrigin
} from '@/lib/security';
import {
  adminLoginSchema,
  memberLoginSchema,
  sanitizeInput
} from '@/lib/validation';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    if (!verifySameOrigin(req)) {
      return NextResponse.json(
        { error: 'Cross-origin sign-in request blocked.' },
        { status: 403 }
      );
    }

    const ip = getClientIp(req);
    await ensureDatabaseReady();
    const raw = sanitizeInput(await req.json()) as Record<string, unknown>;

    // Dedicated /admin login flow ONLY
    if (raw.adminPortal === true) {
      const allowedAdmin = await checkRateLimit(`admin_login:${ip}`, 8, 600);
      if (!allowedAdmin) {
        return NextResponse.json(
          {
            error:
              'Too many admin sign-in attempts. Please wait 10 minutes before trying again.'
          },
          { status: 429 }
        );
      }

      const parsedAdmin = adminLoginSchema.safeParse(raw);
      if (!parsedAdmin.success) {
        return NextResponse.json(
          { error: parsedAdmin.error.issues[0]?.message || 'Invalid admin login.' },
          { status: 400 }
        );
      }

      const { username, password } = parsedAdmin.data;
      const adminUser =
        username === 'admin' ? await findUserByEmail('admin') : null;
      const ok = await verifyPasswordConstantTime(
        password,
        adminUser?.passwordHash
      );

      if (!adminUser || adminUser.role !== 'admin' || !ok) {
        return NextResponse.json(
          { error: 'Invalid admin credentials.' },
          { status: 401 }
        );
      }

      await touchUserLastLogin(adminUser.id);

      const token = await createSessionToken({
        userId: adminUser.id,
        email: adminUser.email,
        role: 'admin'
      });
      await setSessionCookie(token);

      return NextResponse.json({
        success: true,
        admin: {
          id: adminUser.id,
          name: adminUser.name
        }
      });
    }

    // Public Member Login flow — strictly rejects system 'admin' account
    const allowedMember = await checkRateLimit(`member_login:${ip}`, 15, 600);
    if (!allowedMember) {
      return NextResponse.json(
        {
          error:
            'Too many sign-in attempts. Please wait a few minutes and try again.'
        },
        { status: 429 }
      );
    }

    const parsedMember = memberLoginSchema.safeParse(raw);
    if (!parsedMember.success) {
      return NextResponse.json(
        {
          error:
            parsedMember.error.issues[0]?.message ||
            'Please enter a valid official email address and password.'
        },
        { status: 400 }
      );
    }

    const { email, password, challengeToken, challengeAnswer } =
      parsedMember.data;

    // Verify password BEFORE consuming the single-use captcha token, OR verify captcha first & return refreshChallenge
    const captchaCheck = await verifyMathChallenge(
      challengeToken,
      challengeAnswer
    );
    if (!captchaCheck.valid) {
      return NextResponse.json(
        {
          error: captchaCheck.reason || 'Incorrect captcha answer.',
          refreshChallenge: true
        },
        { status: 400 }
      );
    }

    const candidate = email === 'admin' ? null : await findUserByEmail(email);
    const ok = await verifyPasswordConstantTime(
      password,
      candidate?.passwordHash
    );

    if (!candidate || candidate.role !== 'participant' || !ok) {
      return NextResponse.json(
        { error: 'Invalid official email address or password.' },
        { status: 401 }
      );
    }

    await touchUserLastLogin(candidate.id);

    const token = await createSessionToken({
      userId: candidate.id,
      email: candidate.email,
      role: candidate.role
    });
    await setSessionCookie(token);

    return NextResponse.json({
      success: true,
      user: serializeUserPublic(candidate)
    });
  } catch (err) {
    console.error('[api/auth/login] Failed:', err);
    return NextResponse.json(
      { error: 'Unable to sign in right now.' },
      { status: 500 }
    );
  }
}

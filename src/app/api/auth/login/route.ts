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
  verifyPassword
} from '@/lib/auth';
import {
  adminLoginSchema,
  memberLoginSchema,
  sanitizeInput
} from '@/lib/validation';

export async function POST(req: Request) {
  try {
    await ensureDatabaseReady();
    const raw = sanitizeInput(await req.json()) as Record<string, unknown>;

    // Dedicated /admin login flow ONLY
    if (raw.adminPortal === true) {
      const parsedAdmin = adminLoginSchema.safeParse(raw);
      if (!parsedAdmin.success) {
        return NextResponse.json(
          { error: parsedAdmin.error.issues[0]?.message || 'Invalid admin login.' },
          { status: 400 }
        );
      }

      const { username, password } = parsedAdmin.data;
      if (username !== 'admin') {
        return NextResponse.json(
          { error: 'Invalid admin credentials.' },
          { status: 401 }
        );
      }

      const adminUser = await findUserByEmail('admin');
      if (
        !adminUser ||
        !(await verifyPassword(password, adminUser.passwordHash))
      ) {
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
    const parsedMember = memberLoginSchema.safeParse(raw);
    if (!parsedMember.success) {
      return NextResponse.json(
        {
          error:
            parsedMember.error.issues[0]?.message ||
            'Please enter a valid Mail ID and password.'
        },
        { status: 400 }
      );
    }

    const { email, password } = parsedMember.data;
    if (email === 'admin') {
      return NextResponse.json(
        { error: 'Invalid Mail ID or password.' },
        { status: 401 }
      );
    }

    const user = await findUserByEmail(email);
    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      return NextResponse.json(
        { error: 'Invalid Mail ID or password.' },
        { status: 401 }
      );
    }

    await touchUserLastLogin(user.id);

    const token = await createSessionToken({
      userId: user.id,
      email: user.email,
      role: user.role
    });
    await setSessionCookie(token);

    return NextResponse.json({
      success: true,
      user: serializeUserPublic(user)
    });
  } catch (err) {
    console.error('[api/auth/login] Failed:', err);
    return NextResponse.json(
      { error: 'Unable to sign in right now.' },
      { status: 500 }
    );
  }
}

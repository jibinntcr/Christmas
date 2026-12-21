import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { User } from '@/lib/models';
import {
  createSessionToken,
  hashPassword,
  setSessionCookie,
  verifyPassword
} from '@/lib/auth';
import {
  adminLoginSchema,
  memberLoginSchema,
  sanitizeInput
} from '@/lib/validation';

async function ensureSystemAdminAccount() {
  const targetPassword = process.env.ADMIN_PASSWORD?.trim() || 'admin123';
  const existing = await User.findOne({ email: 'admin' }).select('+passwordHash');

  if (!existing) {
    const passwordHash = await hashPassword(targetPassword);
    return User.create({
      name: 'Event Organizer',
      email: 'admin',
      passwordHash,
      deliveryAddress: 'Organizer Console',
      wishlist: '',
      role: 'admin'
    });
  }

  // Keep admin password synced with configured default ('admin123')
  const matchesTarget = await verifyPassword(targetPassword, existing.passwordHash);
  if (!matchesTarget) {
    existing.passwordHash = await hashPassword(targetPassword);
    existing.role = 'admin';
    await existing.save();
  }
  return existing;
}

export async function POST(req: Request) {
  try {
    await connectDB();
    const raw = sanitizeInput(await req.json()) as Record<string, unknown>;

    // Dedicated /admin login flow ONLY
    if (raw.adminPortal === true) {
      await ensureSystemAdminAccount();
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

      const adminUser = await User.findOne({ email: 'admin' }).select(
        '+passwordHash'
      );
      if (
        !adminUser ||
        !(await verifyPassword(password, adminUser.passwordHash))
      ) {
        return NextResponse.json(
          { error: 'Invalid admin credentials.' },
          { status: 401 }
        );
      }

      adminUser.lastLoginAt = new Date();
      await adminUser.save();

      const token = await createSessionToken({
        userId: adminUser._id.toString(),
        email: adminUser.email,
        role: 'admin'
      });
      await setSessionCookie(token);

      return NextResponse.json({
        success: true,
        admin: {
          id: adminUser._id.toString(),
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

    const user = await User.findOne({ email }).select('+passwordHash');
    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      return NextResponse.json(
        { error: 'Invalid Mail ID or password.' },
        { status: 401 }
      );
    }

    user.lastLoginAt = new Date();
    await user.save();

    const token = await createSessionToken({
      userId: user._id.toString(),
      email: user.email,
      role: user.role
    });
    await setSessionCookie(token);

    return NextResponse.json({
      success: true,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        deliveryAddress: user.deliveryAddress,
        wishlist: user.wishlist,
        photoUrl: user.photoUrl,
        department: user.department,
        city: user.city,
        state: user.state,
        phone: user.phone,
        hobbies: user.hobbies,
        favoriteColorsOrSizes: user.favoriteColorsOrSizes,
        bio: user.bio,
        role: user.role,
        hasRevealedFriend: user.hasRevealedFriend
      }
    });
  } catch {
    return NextResponse.json(
      { error: 'Unable to sign in right now.' },
      { status: 500 }
    );
  }
}

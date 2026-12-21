import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { getOrCreateSettings, User } from '@/lib/models';
import {
  createSessionToken,
  hashPassword,
  setSessionCookie
} from '@/lib/auth';
import { minimalRegisterSchema, sanitizeInput } from '@/lib/validation';

export async function POST(req: Request) {
  try {
    await connectDB();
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

    const settings = await getOrCreateSettings();
    if (!settings.registrationOpen) {
      return NextResponse.json(
        { error: 'Registration is currently closed by the organizer.' },
        { status: 403 }
      );
    }

    const exists = await User.findOne({ email }).lean();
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
    const user = await User.create({
      name,
      email,
      passwordHash,
      deliveryAddress,
      wishlist: wishlist || '',
      role: 'participant',
      lastLoginAt: new Date()
    });

    const token = await createSessionToken({
      userId: user._id.toString(),
      email: user.email,
      role: 'participant'
    });
    await setSessionCookie(token);

    return NextResponse.json(
      {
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
      },
      { status: 201 }
    );
  } catch (err: unknown) {
    const code = (err as { code?: number })?.code;
    if (code === 11000) {
      return NextResponse.json(
        { error: 'This Email ID is already registered. Please log in.' },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: 'Unable to complete registration right now.' },
      { status: 500 }
    );
  }
}

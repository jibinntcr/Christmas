import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { getOrCreateSettings } from '@/lib/models';
import { profileUpdateSchema, sanitizeInput } from '@/lib/validation';

export async function GET() {
  const [user, settings] = await Promise.all([
    getSessionUser(),
    getOrCreateSettings()
  ]);

  return NextResponse.json({
    settings: {
      welcomeTitle: settings.welcomeTitle,
      welcomeMessage: settings.welcomeMessage,
      budgetNote: settings.budgetNote,
      registrationOpen: settings.registrationOpen,
      drawGenerated: settings.drawGenerated,
      drawGeneratedAt: settings.drawGeneratedAt
    },
    user: user
      ? {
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
      : null
  });
}

export async function PATCH(req: Request) {
  const user = await getSessionUser();
  if (!user) {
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

    const d = parsed.data;
    user.name = d.name;
    user.deliveryAddress = d.deliveryAddress;
    user.wishlist = d.wishlist;
    user.photoUrl = d.photoUrl;
    user.department = d.department;
    user.city = d.city;
    user.state = d.state;
    user.phone = d.phone;
    user.hobbies = d.hobbies;
    user.favoriteColorsOrSizes = d.favoriteColorsOrSizes;
    user.bio = d.bio;
    await user.save();

    return NextResponse.json({
      success: true,
      message: 'Your profile has been updated!',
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
      { error: 'Could not save profile changes.' },
      { status: 500 }
    );
  }
}

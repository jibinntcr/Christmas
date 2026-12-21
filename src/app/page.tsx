import React from 'react';
import { getSessionUser } from '@/lib/auth';
import { getOrCreateSettings } from '@/lib/models';
import {
  ChristmasConnectApp,
  type EventSettingsData
} from '@/components/ChristmasConnectApp';

export const dynamic = 'force-dynamic';

const FALLBACK_SETTINGS: EventSettingsData = {
  welcomeTitle: 'Welcome to Secret Santa 2026',
  welcomeMessage:
    'Unwrap your Secret Santa match, explore a quick festive game if you like, and keep your delivery address and gift preferences up to date in My Profile.',
  budgetNote:
    'Note: Gifts other than wishlist may also be selected by the respective Secret Santa.',
  registrationOpen: true,
  drawGenerated: false,
  drawGeneratedAt: null
};

export default async function HomePage() {
  try {
    const [sessionUser, settings] = await Promise.all([
      getSessionUser(),
      getOrCreateSettings()
    ]);

    const user = sessionUser?.email === 'admin' ? null : sessionUser;

    return (
      <ChristmasConnectApp
        initialUser={
          user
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
        }
        initialSettings={{
          welcomeTitle: settings.welcomeTitle,
          welcomeMessage: settings.welcomeMessage,
          budgetNote: settings.budgetNote,
          registrationOpen: settings.registrationOpen,
          drawGenerated: settings.drawGenerated,
          drawGeneratedAt: settings.drawGeneratedAt
            ? settings.drawGeneratedAt.toISOString()
            : null
        }}
      />
    );
  } catch {
    return (
      <ChristmasConnectApp
        initialUser={null}
        initialSettings={FALLBACK_SETTINGS}
      />
    );
  }
}

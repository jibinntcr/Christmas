import React from 'react';
import type { Metadata } from 'next';
import { getSessionUser } from '@/lib/auth';
import { getOrCreateSettings, serializeUserPublic } from '@/lib/models';
import { createMathChallenge } from '@/lib/security';
import { StandaloneRegisterApp } from '@/components/StandaloneRegisterApp';
import type { EventSettingsData } from '@/components/ChristmasConnectApp';

export const dynamic = 'force-dynamic';

const APP_BASE_URL =
  process.env.NEXT_PUBLIC_APP_URL?.trim() ||
  'https://secret-santa-2026-gamma-seven.vercel.app';

const OG_IMAGE_URL = `${APP_BASE_URL}/og-secret-santa-2026.jpg?v=2026`;

export const metadata: Metadata = {
  title: 'Register — Secret Santa 2026',
  description:
    'Official participant registration for Secret Santa 2026. Different Cities. Wonderful People. One Festive Surprise.',
  openGraph: {
    type: 'website',
    url: `${APP_BASE_URL}/register`,
    siteName: 'Secret Santa 2026',
    title: 'Secret Santa 2026 — Official Registration',
    description:
      'Different Cities. Wonderful People. One Festive Surprise. Complete your 1-minute registration to join Secret Santa 2026.',
    images: [
      {
        url: OG_IMAGE_URL,
        secureUrl: OG_IMAGE_URL,
        width: 1200,
        height: 630,
        type: 'image/jpeg',
        alt: 'Secret Santa 2026 — Join the Celebration'
      }
    ]
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Secret Santa 2026 — Official Registration',
    description:
      'Different Cities. Wonderful People. One Festive Surprise. Join Secret Santa 2026 in under a minute.',
    images: [OG_IMAGE_URL]
  }
};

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

export default async function RegisterPage() {
  const initialChallenge = await createMathChallenge().catch(() => null);

  try {
    const [sessionUser, settings] = await Promise.all([
      getSessionUser(),
      getOrCreateSettings()
    ]);

    const user = sessionUser?.email === 'admin' ? null : sessionUser;

    return (
      <StandaloneRegisterApp
        initialUser={user ? serializeUserPublic(user) : null}
        initialChallenge={initialChallenge}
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
      <StandaloneRegisterApp
        initialUser={null}
        initialChallenge={initialChallenge}
        initialSettings={FALLBACK_SETTINGS}
      />
    );
  }
}

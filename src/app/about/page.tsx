import React from 'react';
import type { Metadata } from 'next';
import { getSessionUser } from '@/lib/auth';
import { getOrCreateSettings, serializeUserPublic } from '@/lib/models';
import { createMathChallenge } from '@/lib/security';
import {
  ChristmasConnectApp,
  type EventSettingsData
} from '@/components/ChristmasConnectApp';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'About — Secret Santa 2026',
  description:
    'Learn how Secret Santa 2026 works, explore thoughtful gift inspiration, and meet the organiser behind our colleague gift exchange.'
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

export default async function AboutPage() {
  const initialChallenge = await createMathChallenge().catch(() => null);

  try {
    const [sessionUser, settings] = await Promise.all([
      getSessionUser(),
      getOrCreateSettings()
    ]);

    const user = sessionUser?.email === 'admin' ? null : sessionUser;

    return (
      <ChristmasConnectApp
        initialUser={user ? serializeUserPublic(user) : null}
        initialChallenge={initialChallenge}
        initialPublicPage="about"
        initialView={user ? 'about' : 'overview'}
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
        initialChallenge={initialChallenge}
        initialPublicPage="about"
        initialSettings={FALLBACK_SETTINGS}
      />
    );
  }
}

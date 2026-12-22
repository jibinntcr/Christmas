import React from 'react';
import type { Metadata } from 'next';
import { getSessionUser } from '@/lib/auth';
import { getOrCreateSettings, serializeUserPublic } from '@/lib/models';
import { StandaloneRegisterApp } from '@/components/StandaloneRegisterApp';
import type { EventSettingsData } from '@/components/ChristmasConnectApp';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Register — Secret Santa 2026',
  description:
    'Official participant registration for Secret Santa 2026. Join our festive gift exchange across cities in under a minute.'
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
  try {
    const [sessionUser, settings] = await Promise.all([
      getSessionUser(),
      getOrCreateSettings()
    ]);

    const user = sessionUser?.email === 'admin' ? null : sessionUser;

    return (
      <StandaloneRegisterApp
        initialUser={user ? serializeUserPublic(user) : null}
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
        initialSettings={FALLBACK_SETTINGS}
      />
    );
  }
}

import React from 'react';
import { getSessionUser } from '@/lib/auth';
import { getOrCreateSettings, serializeUserPublic } from '@/lib/models';
import { createMathChallenge } from '@/lib/security';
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

export default async function HomePage({
  searchParams
}: {
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  type SearchMap = { [key: string]: string | string[] | undefined };
  const [initialChallenge, resolvedParams] = await Promise.all([
    createMathChallenge().catch(() => null),
    searchParams
      ? searchParams.catch((): SearchMap => ({}))
      : Promise.resolve<SearchMap>({})
  ]);

  const pageParam =
    typeof resolvedParams?.page === 'string' ? resolvedParams.page : undefined;
  const tabParam =
    typeof resolvedParams?.tab === 'string' ? resolvedParams.tab : undefined;

  const initialPublicPage: 'home' | 'about' =
    pageParam === 'about' ? 'about' : 'home';
  const initialAuthTab: 'register' | 'login' =
    tabParam === 'login' ? 'login' : 'register';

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
        initialPublicPage={initialPublicPage}
        initialAuthTab={initialAuthTab}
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
        initialPublicPage={initialPublicPage}
        initialAuthTab={initialAuthTab}
        initialSettings={FALLBACK_SETTINGS}
      />
    );
  }
}

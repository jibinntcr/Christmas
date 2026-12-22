import type { Metadata, Viewport } from 'next';
import { Playfair_Display, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-playfair',
  display: 'swap'
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-sans',
  display: 'swap'
});

const APP_BASE_URL =
  process.env.NEXT_PUBLIC_APP_URL?.trim() ||
  'https://secret-santa-2026-gamma-seven.vercel.app';

const OG_IMAGE_URL = `${APP_BASE_URL}/og-secret-santa-2026.jpg?v=2026`;

export const metadata: Metadata = {
  metadataBase: new URL(APP_BASE_URL),
  title: 'Secret Santa 2026',
  description:
    'Different Cities. Wonderful People. One Festive Surprise. Join the Secret Santa 2026 gift exchange.',
  openGraph: {
    type: 'website',
    url: APP_BASE_URL,
    siteName: 'Secret Santa 2026',
    title: 'Secret Santa 2026 — Join the Celebration',
    description:
      'Different Cities. Wonderful People. One Festive Surprise. Register or sign in for the Secret Santa 2026 gift exchange.',
    images: [
      {
        url: OG_IMAGE_URL,
        secureUrl: OG_IMAGE_URL,
        width: 1200,
        height: 630,
        type: 'image/jpeg',
        alt: 'Secret Santa 2026 — Festive Gift Exchange'
      }
    ]
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Secret Santa 2026 — Join the Celebration',
    description:
      'Different Cities. Wonderful People. One Festive Surprise. Join the Secret Santa 2026 gift exchange.',
    images: [OG_IMAGE_URL]
  },
  icons: {
    icon: [
      { url: '/gift-favicon.svg?v=2026', type: 'image/svg+xml' },
      { url: '/icon?v=2026', type: 'image/png', sizes: '64x64' }
    ],
    shortcut: '/gift-favicon.svg?v=2026',
    apple: '/icon?v=2026'
  }
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#123D32'
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${playfair.variable} ${jakarta.variable}`}>
      <body>{children}</body>
    </html>
  );
}

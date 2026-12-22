import type { Metadata, Viewport } from 'next';
import { Playfair_Display } from 'next/font/google';
import './globals.css';

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-playfair',
  display: 'swap'
});

export const metadata: Metadata = {
  title: 'Secret Santa 2026',
  description:
    'Different Cities. Wonderful People. One Festive Surprise. Join the Secret Santa gift exchange.',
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
    <html lang="en" className={playfair.variable}>
      <body>{children}</body>
    </html>
  );
}

import type { Metadata, Viewport } from 'next';
import './globals.css';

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
  themeColor: '#0F2940'
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

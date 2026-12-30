import type { Metadata, Viewport } from 'next';
import { JetBrains_Mono, Manrope, Sora } from 'next/font/google';
import './globals.css';
import { AppProviders } from '@/components/providers/AppProviders';

const sora = Sora({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-sora',
  display: 'swap',
});

const manrope = Manrope({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-manrope',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'Office Arena — Make Every Break a Battle',
    template: '%s · Office Arena',
  },
  description:
    'Office Arena turns ordinary office breaks into multiplayer game shows. Create a room, share a code or QR, and battle your colleagues in Speed Quiz, Guess the Emoji and Word Scramble — straight from mobile browsers.',
  applicationName: 'Office Arena',
  keywords: [
    'office games',
    'team building games',
    'multiplayer quiz',
    'workplace gaming',
    'office tournament',
    'emoji game',
    'word scramble',
  ],
  openGraph: {
    title: 'Office Arena — Make Every Break a Battle',
    description:
      'Create a room, share the code, and turn the next 15 minutes into a team showdown. No downloads. Just add coworkers.',
    siteName: 'Office Arena',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Office Arena — Make Every Break a Battle',
    description: 'Multiplayer office games for teams that like to win. No downloads. Just add coworkers.',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#080B18',
  colorScheme: 'dark',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${sora.variable} ${manrope.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-dvh bg-ink-950 font-sans text-snow antialiased">
        <a href="#main" className="skip-link">
          Skip to main content
        </a>
        <AppProviders>{children}</AppProviders>
        <div className="noise-layer" aria-hidden="true" />
      </body>
    </html>
  );
}

// SPDX-License-Identifier: Apache-2.0
// Root layout for every page: loads the Auth0 session, gates on terms acceptance, renders the header and optional analytics.
import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { cookies } from 'next/headers';
import './globals.css';
import { AppHeader } from '@/components/layout/AppHeader';
import { auth0 } from '@/lib/auth0';
import { isDemoSession } from '@/services/demo/session';
import { ConsentGate } from '@/components/legal/ConsentGate';
import { CONSENT_COOKIE, hasAcceptedTerms } from '@/lib/consent';
import { gaMeasurementId } from '@/lib/analytics';
import { GoogleAnalytics } from '@/components/analytics/GoogleAnalytics';

const siteTitle = 'Vedcraft · Agentic AI Advisor';
const siteDescription = 'Vedcraft’s advisor for agentic AI business cases, capability maturity, architecture decisions and technology choices.';
const siteUrl = 'https://agentic-advisor.vedcraft.com';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: siteTitle,
  description: siteDescription,
  openGraph: {
    title: siteTitle,
    description: siteDescription,
    url: siteUrl,
    siteName: siteTitle,
    type: 'website',
    images: [
      {
        // Served to signed-out crawlers; src/proxy.ts redirects other public files.
        url: '/icon.png',
        width: 512,
        height: 512,
        alt: siteTitle,
      },
    ],
  },
  twitter: {
    card: 'summary',
    title: siteTitle,
    description: siteDescription,
    images: ['/icon.png'],
  },
};

const spaceGrotesk = localFont({
  src: '../../public/fonts/space-grotesk-latin.woff2',
  variable: '--font-space-grotesk',
  display: 'swap',
  weight: '300 700',
});

const inter = localFont({
  src: '../../public/fonts/inter-latin.woff2',
  variable: '--font-inter',
  display: 'swap',
  weight: '100 900',
});

const jetbrainsMono = localFont({
  src: '../../public/fonts/jetbrains-mono-latin.woff2',
  variable: '--font-jetbrains-mono',
  display: 'swap',
  weight: '100 800',
});

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await auth0.getSession();
  const accepted = !session || await hasAcceptedTerms(session.user.sub, (await cookies()).get(CONSENT_COOKIE)?.value);
  const demo = Boolean(session) && await isDemoSession();
  const gaId = gaMeasurementId();
  return (
    // Font variables go on <html>: the theme tokens in globals.css resolve them at :root.
    <html lang="en" data-account={session?.user.sub} className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable}`}>
      <body className="antialiased">
        {session?.user && <AppHeader account={session.user.name || session.user.email} demo={demo} />}
        <ConsentGate accepted={accepted}>{children}</ConsentGate>
        {gaId && <GoogleAnalytics measurementId={gaId} />}
      </body>
    </html>
  );
}

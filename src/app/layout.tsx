import type { Metadata } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import { AppHeader } from '@/components/layout/AppHeader';
import { auth0 } from '@/lib/auth0';

const siteTitle = 'Vedcraft · Agentic AI Advisory';
const siteDescription = 'Vedcraft’s publication-grade advisor for agentic AI business cases, capability maturity, and technology choices.';
const siteUrl = 'https://vedcraft.ai';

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
        url: '/advisor-architecture.svg',
        width: 1200,
        height: 360,
        alt: siteTitle,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: siteTitle,
    description: siteDescription,
    images: ['/advisor-architecture.svg'],
  },
};

const lexendDeca = localFont({
  src: '../../public/fonts/lexend-deca-latin.woff2',
  variable: '--font-lexend-deca',
  display: 'swap',
  weight: '400 700',
});

const roboto = localFont({
  src: '../../public/fonts/roboto-latin.woff2',
  variable: '--font-roboto',
  display: 'swap',
  weight: '400 700',
});

const robotoMono = localFont({
  src: '../../public/fonts/roboto-mono-latin.woff2',
  variable: '--font-roboto-mono',
  display: 'swap',
  weight: '400 700',
});

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await auth0.getSession();
  return (
    <html lang="en" data-account={session?.user.sub}>
      <body className={`${lexendDeca.variable} ${roboto.variable} ${robotoMono.variable} antialiased`}>
        {session?.user && <AppHeader account={session.user.name || session.user.email} />}
        {children}
      </body>
    </html>
  );
}

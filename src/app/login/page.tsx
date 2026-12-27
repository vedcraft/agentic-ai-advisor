// SPDX-License-Identifier: Apache-2.0
// Route "/login": sign-in page. `returnTo` is restricted to same-origin paths.
import Link from 'next/link';
import { VedcraftBrand } from '@/components/layout/VedcraftBrand';
import { auth0 } from '@/lib/auth0';

function safeReturnTo(value?: string) {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.includes('\\')) return '/dashboard';
  try {
    const destination = new URL(value, 'http://local.invalid');
    return destination.origin === 'http://local.invalid' ? `${destination.pathname}${destination.search}${destination.hash}` : '/dashboard';
  } catch {
    return '/dashboard';
  }
}

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ returnTo?: string }> }) {
  const { returnTo } = await searchParams;
  const destination = safeReturnTo(returnTo);
  const session = await auth0.getSession();

  if (session) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[var(--color-surface)] px-6 text-[var(--color-text-primary)]">
        <section className="w-full max-w-md rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] p-8 shadow-sm">
          <a href="https://vedcraft.com" aria-label="Vedcraft home"><VedcraftBrand /></a>
          <h1 className="mt-4 font-[family-name:var(--font-heading)] text-2xl font-semibold">You’re signed in</h1>
          <p className="mt-2 text-sm text-[var(--color-text-secondary)]">Continue to your workspace.</p>
          <Link href={destination} className="mt-6 inline-flex rounded-lg bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-white">Open workspace</Link>
        </section>
      </main>
    );
  }

  const returnParam = encodeURIComponent(destination);
  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--color-surface)] px-6 text-[var(--color-text-primary)]">
      <section className="w-full max-w-md rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] p-8 shadow-sm">
        <a href="https://vedcraft.com" aria-label="Vedcraft home"><VedcraftBrand /></a>
        <h1 className="mt-4 font-[family-name:var(--font-heading)] text-2xl font-semibold">Sign in to your workspace</h1>
        <p className="mt-2 text-sm leading-6 text-[var(--color-text-secondary)]">Use your account to continue, or create one to get started.</p>
        <div className="mt-7 grid gap-3 sm:grid-cols-2">
          <a href={`/auth/login?returnTo=${returnParam}`} className="inline-flex justify-center rounded-lg bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-white">Sign in</a>
          <a href={`/auth/login?screen_hint=signup&returnTo=${returnParam}`} className="inline-flex justify-center rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-4 py-2.5 text-sm font-semibold text-[var(--color-text-primary)]">Create account</a>
        </div>
        <p className="mt-6 text-xs leading-5 text-[var(--color-text-muted)]">
          Free, open-source demo for experimentation only. We collect your name, email and whatever you enter, to run the app; third-party providers process and may store it. Don’t enter sensitive or confidential data.
          See the <Link href="/terms" className="underline">Terms</Link> and <Link href="/privacy" className="underline">Privacy Policy</Link>.
        </p>
      </section>
    </main>
  );
}

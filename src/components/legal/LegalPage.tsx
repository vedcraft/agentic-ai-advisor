// SPDX-License-Identifier: Apache-2.0
// Layout and shared parts of the Terms and Privacy pages.
import Link from 'next/link';
import { LEGAL_ENTITY, PRIVACY_EMAIL, TERMS_VERSION, THIRD_PARTY_PROVIDERS } from '@/lib/legal';
import { gaMeasurementId } from '@/lib/analytics';

export function LegalPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="min-h-screen bg-[var(--color-surface)] px-6 py-10 text-[var(--color-text-primary)]">
      <article className="mx-auto max-w-3xl text-sm leading-7 [&_h2]:mt-8 [&_h2]:font-[family-name:var(--font-heading)] [&_h2]:text-lg [&_h2]:font-semibold [&_p]:mt-3 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5 [&_a]:underline">
        <p><Link href="/dashboard">← Back to the app</Link></p>
        <h1 className="mt-4 font-[family-name:var(--font-heading)] text-3xl font-semibold">{title}</h1>
        <p className="text-[var(--color-text-muted)]">{LEGAL_ENTITY} · Version {TERMS_VERSION}</p>
        {children}
      </article>
    </main>
  );
}

export function Providers() {
  const providers: readonly (readonly [string, string])[] = gaMeasurementId() ? [...THIRD_PARTY_PROVIDERS, ['Google Analytics', 'Usage measurement, only if you allow it']] : THIRD_PARTY_PROVIDERS;
  return <ul>{providers.map(([name, purpose]) => <li key={name}><strong>{name}</strong>: {purpose}</li>)}</ul>;
}

export function Contact() {
  return PRIVACY_EMAIL
    ? <a href={`mailto:${PRIVACY_EMAIL}`}>{PRIVACY_EMAIL}</a>
    : <span>{LEGAL_ENTITY} through <a href="https://vedcraft.com/contact-us/">vedcraft.com</a></span>;
}

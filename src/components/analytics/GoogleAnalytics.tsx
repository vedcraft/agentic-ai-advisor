'use client';

import Link from 'next/link';
import Script from 'next/script';
import { useEffect } from 'react';
import { setAnalyticsChoice, useAnalyticsChoice } from './analytics-choice';

/** Stops tracking that already started in this page and removes this site's Google Analytics cookies. */
function stopTracking(measurementId: string) {
  (window as unknown as Record<string, unknown>)[`ga-disable-${measurementId}`] = true;
  for (const cookie of document.cookie.split(';')) {
    const name = cookie.split('=')[0].trim();
    if (name === '_ga' || name.startsWith('_ga_')) document.cookie = `${name}=; Max-Age=0; path=/`;
  }
}

/** Asks first: nothing is requested from Google until the visitor allows it. */
export function GoogleAnalytics({ measurementId }: { measurementId: string }) {
  const choice = useAnalyticsChoice();

  useEffect(() => {
    if (choice === 'granted') (window as unknown as Record<string, unknown>)[`ga-disable-${measurementId}`] = false;
    else if (choice) stopTracking(measurementId);
  }, [choice, measurementId]);

  if (choice === 'granted') {
    // Host-only cookies (cookie_domain) stay separate from other sites on the same parent domain.
    return <>
      <Script id="ga-init" strategy="afterInteractive">{`
        window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        gtag('js', new Date());
        gtag('config', '${measurementId}', { cookie_domain: 'none', allow_google_signals: false, allow_ad_personalization_signals: false });
      `}</Script>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`} strategy="afterInteractive" />
    </>;
  }

  if (choice !== 'unset') return null;

  const button = 'rounded-lg px-3 py-1.5 text-xs font-semibold';
  return (
    <div role="region" aria-label="Analytics cookies" className="fixed bottom-4 left-4 right-4 z-[90] rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] p-4 text-[var(--color-text-primary)] shadow-xl sm:right-auto sm:max-w-sm print:hidden">
      <p className="text-xs leading-5">May we use Google Analytics cookies to see which pages are used? <Link href="/privacy" className="underline">Privacy Policy</Link></p>
      <div className="mt-3 flex gap-2">
        <button type="button" onClick={() => setAnalyticsChoice('granted')} className={`${button} bg-[var(--color-primary)] text-white`}>Allow</button>
        <button type="button" onClick={() => setAnalyticsChoice('denied')} className={`${button} border border-[var(--color-border)]`}>Decline</button>
      </div>
    </div>
  );
}

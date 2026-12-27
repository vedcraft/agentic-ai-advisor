// SPDX-License-Identifier: Apache-2.0
// Stores the visitor's analytics choice in the browser.
'use client';

import { useSyncExternalStore } from 'react';

export type AnalyticsChoice = 'granted' | 'denied' | 'unset';

const KEY = 'vc-analytics';
const CHANGED = 'vc-analytics-change';
// Used when browser storage is blocked, so that the choice still holds until the page is left.
let fallback: AnalyticsChoice = 'unset';

function read(): AnalyticsChoice {
  try {
    const value = localStorage.getItem(KEY);
    return value === 'granted' || value === 'denied' ? value : fallback;
  } catch { return fallback; }
}

export function setAnalyticsChoice(choice: AnalyticsChoice) {
  fallback = choice;
  try {
    if (choice === 'unset') localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, choice);
  } catch {}
  window.dispatchEvent(new Event(CHANGED));
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGED, onChange);
  window.addEventListener('storage', onChange);
  return () => {
    window.removeEventListener(CHANGED, onChange);
    window.removeEventListener('storage', onChange);
  };
}

/** null during server rendering and hydration, when the browser's choice is not known yet. */
export function useAnalyticsChoice(): AnalyticsChoice | null {
  return useSyncExternalStore<AnalyticsChoice | null>(subscribe, read, () => null);
}

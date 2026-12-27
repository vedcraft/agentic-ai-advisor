// SPDX-License-Identifier: Apache-2.0
// Remembers in browser storage whether the guided journey was completed.
'use client';

import { accountStorageKey } from '@/lib/account-storage';

import { useEffect } from 'react';
import { useAdvisorStore } from '@/store/advisor-store';
import { decodeJourneyPersistence, encodeJourneyPersistence, JOURNEY_STORAGE_KEY } from '@/services/journey';

export function JourneyPersistence() {
  const hydrate = useAdvisorStore((s) => s.hydrateJourney);
  const hydrated = useAdvisorStore((s) => s.journeyHydrated);
  const completed = useAdvisorStore((s) => s.journeyCompleted);
  useEffect(() => {
    if (useAdvisorStore.getState().journeyHydrated) return;
    let value = false;
    try { value = decodeJourneyPersistence(window.localStorage.getItem(accountStorageKey(JOURNEY_STORAGE_KEY)))?.completed ?? false; } catch { value = false; }
    hydrate(value);
  }, [hydrate]);
  useEffect(() => {
    if (!hydrated) return;
    try { window.localStorage.setItem(accountStorageKey(JOURNEY_STORAGE_KEY), encodeJourneyPersistence({ completed })); } catch { /* storage is optional */ }
  }, [completed, hydrated]);
  return null;
}

// SPDX-License-Identifier: Apache-2.0
// Light and dark theme switch.
'use client';

import { useEffect, useState } from 'react';
import { applyTheme, getStoredTheme, THEME_STORAGE_KEY, type Theme } from '@/services/theme';

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>('light');

  useEffect(() => {
    const stored = getStoredTheme(window.localStorage);
    // Hydrate the client-only preference after the server-rendered light default.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTheme(stored);
    applyTheme(stored, document.documentElement);
    // A page can hold two toggles (app header and journey header): follow changes made by the other.
    const observer = new MutationObserver(() => setTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => observer.disconnect();
  }, []);

  function toggleTheme() {
    const next: Theme = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    applyTheme(next, document.documentElement);
    window.localStorage.setItem(THEME_STORAGE_KEY, next);
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
      aria-pressed={theme === 'dark'}
      className="rounded-[6px] border border-[var(--color-border)] bg-[var(--color-card)] px-2.5 py-1.5 font-[family-name:var(--font-mono)] text-[10px] font-medium uppercase tracking-[0.06em] text-[var(--color-foreground)] transition-colors hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-ring)]"
    >
      {theme === 'light' ? 'Dark mode' : 'Light mode'}
    </button>
  );
}

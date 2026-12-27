// SPDX-License-Identifier: Apache-2.0
// Signed-in header with navigation and the settings panel.
'use client';

import Link from 'next/link';
import { useModelSettingsStore } from '@/store/model-settings-store';
import { ModelSettingsPanel } from './ModelSettingsPanel';
import { ThemeToggle } from './ThemeToggle';
import { VedcraftBrand } from './VedcraftBrand';

const action = 'inline-flex min-h-10 items-center rounded-md px-1 text-[13px] sm:px-2 sm:text-sm font-medium hover:bg-[var(--color-surface-alt)] focus-visible:outline-2 focus-visible:outline-[var(--color-primary)]';

export function AppHeader({ account, demo }: { account?: string; demo?: boolean }) {
  const openSettings = useModelSettingsStore((state) => state.openSettings);
  const closeSettings = useModelSettingsStore((state) => state.closeSettings);
  const settingsOpen = useModelSettingsStore((state) => state.open);
  return <>
    <header className="sticky top-0 z-50 h-14 border-b border-[var(--color-border)] bg-[var(--color-card)] text-[var(--color-text-primary)] print:hidden">
      <nav aria-label="Main navigation" className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-2 px-3 sm:px-8">
        <Link href="/dashboard" aria-label="Vedcraft Agentic AI Advisor dashboard" onClick={closeSettings} className="flex min-w-0 flex-none items-center">
          <VedcraftBrand compact />
        </Link>
        <div className="flex shrink-0 items-center sm:gap-3">
          {demo && <span role="status" title="Simulated AI, no model costs" className="rounded-full bg-amber-300 px-2 py-0.5 text-xs font-semibold text-black">Demo mode</span>}
          <Link href="/dashboard#workspaces" onClick={closeSettings} className={action}>Workspaces</Link>
          <button type="button" aria-haspopup="dialog" onClick={openSettings} className={`${action} ${settingsOpen ? 'border-b-2 border-[var(--color-primary)] font-semibold' : ''}`}>Settings</button>
          <Link href="/account" onClick={closeSettings} className={action}>Privacy</Link>
          {account && <span title={`Signed in as ${account}`} className="hidden max-w-48 truncate border-l border-[var(--color-border)] pl-3 text-xs text-[var(--color-text-muted)] lg:block">{account}</span>}
          <a href="/auth/logout" className={action}>Log out</a>
          <span className="hidden sm:block"><ThemeToggle /></span>
        </div>
      </nav>
    </header>
    <ModelSettingsPanel />
  </>;
}

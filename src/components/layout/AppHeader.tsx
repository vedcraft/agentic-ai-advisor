'use client';

import Link from 'next/link';
import { useModelSettingsStore } from '@/store/model-settings-store';
import { ModelSettingsPanel } from './ModelSettingsPanel';
import { ThemeToggle } from './ThemeToggle';

const action = 'inline-flex min-h-10 items-center rounded-md px-2 text-sm font-medium hover:bg-[var(--color-surface-alt)] focus-visible:outline-2 focus-visible:outline-[var(--color-primary)]';

export function AppHeader({ account }: { account?: string }) {
  const openSettings = useModelSettingsStore((state) => state.openSettings);
  const closeSettings = useModelSettingsStore((state) => state.closeSettings);
  const settingsOpen = useModelSettingsStore((state) => state.open);
  return <>
    <header className="sticky top-0 z-50 h-14 border-b border-[var(--color-border)] bg-[var(--color-card)] text-[var(--color-text-primary)] print:hidden">
      <nav aria-label="Main navigation" className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-2 px-3 sm:px-8">
        <Link href="/dashboard" aria-label="Vedcraft dashboard" onClick={closeSettings} className="truncate font-[family-name:var(--font-heading)] font-semibold">
          Vedcraft<span className="hidden sm:inline"> · Agentic AI Advisory</span>
        </Link>
        <div className="flex shrink-0 items-center gap-1 sm:gap-3">
          <Link href="/dashboard#workspaces" onClick={closeSettings} className={action}>Workspaces</Link>
          {account && <span className="hidden max-w-48 truncate text-sm text-[var(--color-text-secondary)] lg:block">{account}</span>}
          <button type="button" aria-haspopup="dialog" onClick={openSettings} className={`${action} ${settingsOpen ? 'border-b-2 border-[var(--color-primary)] font-semibold' : ''}`}>Settings</button>
          <Link href="/account" onClick={closeSettings} className={action}>Privacy</Link>
          <a href="/auth/logout" className={action}>Log out</a>
          <span className="hidden sm:block"><ThemeToggle /></span>
        </div>
      </nav>
    </header>
    <ModelSettingsPanel />
  </>;
}

// SPDX-License-Identifier: Apache-2.0
// Route "/workspace": opens the advisor. `?tab=` picks a tab and `?journey=use-cases` starts the guided journey.
import { AdvisorShell } from '@/components/layout/AdvisorShell';
import type { TabId } from '@/types';

const tabs = new Set<TabId>(['case', 'assess', 'stack', 'adr', 'agents', 'architecture', 'summary']);

export default async function WorkspacePage({ searchParams }: { searchParams: Promise<{ tab?: string; journey?: string }> }) {
  const { tab, journey } = await searchParams;
  return <AdvisorShell initialTab={tab && tabs.has(tab as TabId) ? tab as TabId : undefined} startUseCaseJourney={journey === 'use-cases'} />;
}

// SPDX-License-Identifier: Apache-2.0
// Shows the Mem0 memories recalled for this workspace.
'use client';

import { useEffect, useState } from 'react';
import { useAdvisorStore } from '@/store/advisor-store';
import { useModelSettingsStore } from '@/store/model-settings-store';
import { sessionAiKeyHeaders } from '@/services/session-ai-keys';

export function RetrievedMemoryInsights() {
  const insights = useAdvisorStore((state) => state.retrievedMemoryInsights);
  const workspaceId = useAdvisorStore((state) => state.workspaceId);
  const setInsights = useAdvisorStore((state) => state.setRetrievedMemoryInsights);
  const orgName = useAdvisorStore((state) => state.orgName);
  const industry = useAdvisorStore((state) => state.industry);
  const priorities = useAdvisorStore((state) => state.goalsText);
  const constraints = useAdvisorStore((state) => state.constraintText);
  const useCases = useAdvisorStore((state) => state.useCases);
  const planIncluded = useAdvisorStore((state) => state.planIncluded);
  const recommendationStatus = useAdvisorStore((state) => state.recommendationStatus);
  const mem0ApiKey = useModelSettingsStore((state) => state.mem0ApiKey);
  const mem0Saved = useModelSettingsStore((state) => state.savedKeys.mem0);
  const mem0ProjectId = useModelSettingsStore((state) => state.mem0ProjectId);
  const isGenerating = recommendationStatus === 'generating';
  const [status, setStatus] = useState<'loading' | 'ready' | 'disabled' | 'unavailable' | 'project-mismatch'>('loading');
  const [expanded, setExpanded] = useState(true);
  const [visible, setVisible] = useState(true);
  const [refresh, setRefresh] = useState(0);
  const [syncing, setSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState('');
  const [synced, setSynced] = useState(false);

  useEffect(() => {
    const onSaved = () => setRefresh((value) => value + 1);
    window.addEventListener('advisor-memory-saved', onSaved);
    return () => window.removeEventListener('advisor-memory-saved', onSaved);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const recall = async () => {
      if (!workspaceId) return;
      try {
        const response = await fetch('/api/advisor/memory', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', ...sessionAiKeyHeaders('memory') },
          body: JSON.stringify({ workspaceId }),
          signal: controller.signal,
        });
        if (!response.ok) throw new Error('Memory recall failed.');
        const body = await response.json() as { status: 'ready' | 'disabled' | 'unavailable' | 'project-mismatch'; insights: typeof insights };
        if (controller.signal.aborted) return;
        setStatus(body.status);
        if (body.status === 'ready') setInsights(body.insights);
        else setInsights([]);
      } catch {
        if (!controller.signal.aborted) setStatus('unavailable');
      }
    };
    void recall();
    return () => controller.abort();
  }, [workspaceId, setInsights, mem0ApiKey, mem0Saved, mem0ProjectId, refresh]);

  if (status === 'disabled') return null;

  const canSync = status === 'ready' && insights.length === 0 && recommendationStatus === 'ready' && useCases.some((item) => item.discovery) && !synced;
  const savePortfolio = async () => {
    if (!workspaceId) return;
    setSyncing(true);
    setSyncMessage('');
    try {
      const response = await fetch('/api/advisor/memory', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', ...sessionAiKeyHeaders('memory') },
        body: JSON.stringify({ workspaceId, portfolio: {
          organization: orgName, industry, priorities, constraints,
          selectedCases: (useCases.some((_, index) => planIncluded[index]) ? useCases.filter((_, index) => planIncluded[index]) : useCases).map((item) => item.title),
        } }),
      });
      if (!response.ok) throw new Error('Mem0 could not save this portfolio.');
      setSynced(true);
      setSyncMessage('Portfolio saved to Mem0. New memories may take a moment to become searchable.');
      setRefresh((value) => value + 1);
    } catch {
      setSyncMessage('Mem0 could not save this portfolio. Check its project key and try again.');
    } finally {
      setSyncing(false);
    }
  };

  if (!visible) {
    return (
      <div className="mt-5 flex justify-end">
        <button type="button" onClick={() => setVisible(true)} className="text-[10px] font-semibold text-[var(--color-text-muted)] underline decoration-dotted underline-offset-4 hover:text-[var(--color-primary)]">
          Show retrieved memory insights
        </button>
      </div>
    );
  }

  return (
    <section className="mt-5 rounded-[12px] border border-[#D8D5F0] bg-[#F8F7FF] p-5" aria-labelledby="retrieved-memory-insights-title">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="font-[family-name:var(--font-mono)] text-[8.5px] font-bold uppercase tracking-[0.1em] text-[#6558B5]">
            Mem0 workspace memory
          </div>
          <h3 id="retrieved-memory-insights-title" className="mt-1.5 font-[family-name:var(--font-heading)] text-[15px] font-semibold text-[var(--color-text-primary)]">
            Retrieved Memory Insights
          </h3>
          <p className="mt-1 text-[11px] leading-[1.45] text-[var(--color-text-dim)]">
            {status === 'project-mismatch'
              ? 'The configured Mem0 key belongs to a different project. Enter an API key for the selected project in Settings.'
              : status === 'unavailable'
              ? 'Mem0 could not be reached. Check its project key and endpoint in Settings.'
              : status === 'loading' || isGenerating
              ? 'We are checking earlier sessions for helpful details that can make this portfolio more relevant.'
              : insights.length > 0
                ? 'These details are stored for this workspace. Your latest answers always take priority.'
                : 'No memories were found for this workspace in the configured Mem0 project. An earlier project has separate memory.'}
          </p>
          {canSync && <button type="button" onClick={() => void savePortfolio()} disabled={syncing} className="mt-3 rounded-full border border-[#6558B5] px-3 py-1.5 text-[10px] font-semibold text-[#6558B5] disabled:opacity-50">{syncing ? 'Saving to Mem0…' : 'Save this portfolio to Mem0'}</button>}
          {syncMessage && insights.length === 0 && <p role="status" className="mt-2 text-[11px] text-[#6558B5]">{syncMessage}</p>}
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex w-fit rounded-full border border-[#CFC9EF] bg-white px-2 py-[3px] font-[family-name:var(--font-mono)] text-[8.5px] font-bold uppercase tracking-[0.04em] text-[#6558B5]">
            {status === 'loading' || isGenerating ? 'Checking memory' : status === 'project-mismatch' ? 'Wrong project' : status === 'unavailable' ? 'Unavailable' : `${insights.length} remembered`}
          </span>
          <button type="button" onClick={() => { setStatus('loading'); setRefresh((value) => value + 1); }} className="text-[9px] font-semibold text-[#6558B5] underline decoration-dotted underline-offset-4">Refresh</button>
          <button type="button" onClick={() => setExpanded((value) => !value)} aria-expanded={expanded} aria-controls="retrieved-memory-insights-content" className="rounded-full border border-[#CFC9EF] bg-white px-2.5 py-1 font-[family-name:var(--font-heading)] text-[9px] font-semibold text-[#6558B5] hover:bg-[#EEEAFB]">
            {expanded ? 'Collapse' : 'Expand'}
          </button>
          <button type="button" onClick={() => setVisible(false)} className="text-[9px] font-semibold text-[var(--color-text-muted)] underline decoration-dotted underline-offset-4 hover:text-[var(--color-primary)]">
            Hide
          </button>
        </div>
      </div>
      {expanded && <div id="retrieved-memory-insights-content">{status === 'unavailable' || status === 'project-mismatch' ? (
        <div className="mt-4 rounded-[9px] border border-amber-200 bg-amber-50 p-3.5 text-[11px] text-amber-900">{status === 'project-mismatch' ? 'Mem0 memory is paused until the API key matches the project ID in Settings.' : 'Memory recall is unavailable. Your saved workspace remains usable.'}</div>
      ) : status === 'loading' || isGenerating ? (
        <div className="mt-4 flex items-center gap-2.5 rounded-[9px] border border-[#E2DFF4] bg-white p-3.5 text-[11px] text-[var(--color-text-secondary)]">
          <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-[#6558B5] border-r-transparent" />
          Looking for useful context from earlier sessions…
        </div>
      ) : insights.length > 0 ? (
        <ol className="mt-4 grid gap-2.5 md:grid-cols-2">
          {insights.map((insight, index) => (
            <li key={insight.id} className="flex gap-3 rounded-[9px] border border-[#E2DFF4] bg-white p-3.5">
              <span className="flex h-6 w-6 flex-none items-center justify-center rounded-full bg-[#EEEAFB] font-[family-name:var(--font-mono)] text-[8px] font-bold text-[#6558B5]">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className="text-[11px] leading-[1.5] text-[var(--color-text-secondary)]">{insight.text}</span>
            </li>
          ))}
        </ol>
      ) : (
        <div className="mt-4 rounded-[9px] border border-dashed border-[#D8D5F0] bg-white/70 p-3.5 text-[11px] leading-[1.5] text-[var(--color-text-dim)]">
          This workspace has no memories in the configured Mem0 project yet. Generating a portfolio can create the first memory here.
        </div>
      )}</div>}
    </section>
  );
}

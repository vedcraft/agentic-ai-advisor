// SPDX-License-Identifier: Apache-2.0
// Selected product for each capability layer. Each row opens its layer.
'use client';

import { useAdvisorStore } from '@/store/advisor-store';
import { LAYERS } from '@/data';
import { selectedOptions } from '@/services/calculations';

export function StackOverview() {
  const { stackChoices, extraFrameworks, selectedItemIndex, setSelectedItem } = useAdvisorStore();

  return (
    <section className="mt-7 mb-2">
      <h3 className="mb-3 font-[family-name:var(--font-heading)] text-[15px] font-semibold text-[var(--color-text-primary)]">Selected stack</h3>
      <ul className="divide-y divide-[var(--color-border-light)] overflow-hidden rounded-[12px] border border-[var(--color-border)] bg-[var(--color-card)]">
        {LAYERS.map((layer, index) => {
          const picks = selectedOptions(LAYERS, index, stackChoices, extraFrameworks);
          return (
            <li key={layer.num}>
              <button
                type="button"
                onClick={() => setSelectedItem(index)}
                aria-current={index === selectedItemIndex ? 'true' : undefined}
                className={`grid w-full cursor-pointer grid-cols-[24px_1fr] gap-x-2 gap-y-1 px-4 py-3 text-left transition-colors sm:grid-cols-[24px_240px_1fr] ${index === selectedItemIndex ? 'bg-[var(--color-primary-bg)]' : 'hover:bg-[var(--color-surface-alt)]'}`}
              >
                <span className="font-[family-name:var(--font-mono)] text-[10px] font-bold leading-[18px] text-[var(--color-text-muted)]">{layer.num}</span>
                <span className="text-[12.5px] font-semibold leading-[18px] text-[var(--color-text-primary)]">{layer.name}</span>
                <span className="col-start-2 text-[12px] leading-[18px] text-[var(--color-text-secondary)] sm:col-start-3">
                  {picks.map((pick) => `${pick.vendor}: ${pick.name}`).join('; ') || 'Not selected'}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

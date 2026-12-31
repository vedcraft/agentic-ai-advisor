// SPDX-License-Identifier: Apache-2.0
// One layer's checklist, the maturity level it gives, and a manual override.
'use client';

import { LEVEL_LABELS } from '@/data';
import { checklistItems, checklistScore, firstChecklistGaps, withAnswer } from '@/services/maturity-checklist';

interface MaturityChecklistProps {
  layerNum: string;
  level: number;
  levelDescription?: string;
  /** Undefined until the user answers. */
  checked?: string[];
  onCheck: (checked: string[] | null) => void;
  onSetLevel: (level: number) => void;
  nextLayer?: string;
  onNext: () => void;
}

const eyebrow = 'font-[family-name:var(--font-mono)] text-[9px] font-bold uppercase tracking-[0.1em]';
const secondaryButton = 'rounded-full border border-[var(--color-border)] bg-[var(--color-card)] px-3.5 py-2 text-[11px] font-semibold text-[var(--color-text-primary)] hover:border-[var(--color-primary)]';

export function MaturityChecklist({ layerNum, level, levelDescription, checked, onCheck, onSetLevel, nextLayer, onNext }: MaturityChecklistProps) {
  const items = checklistItems(layerNum);
  const ticked = checked ?? [];
  const { score, level: result } = checklistScore(layerNum, ticked);
  const missing = firstChecklistGaps(layerNum, ticked);
  const overridden = checked !== undefined && result !== level;
  // Ticks above the first gap do not count yet, which would otherwise look like a mistake.
  const toggle = (id: string) => onCheck(withAnswer(ticked, id, !ticked.includes(id)));
  const source = checked === undefined ? 'Not answered yet: starting value or set by hand' : overridden ? 'Set by hand' : 'From your checklist';

  return (
    <section id="maturity-rating" aria-labelledby="checklist-title" className="mt-6 scroll-mt-5 rounded-[13px] border border-[var(--color-primary)] bg-[var(--color-card)] p-4 sm:p-5">
      <div className={`${eyebrow} text-[var(--color-primary)]`}>You answer</div>
      <h3 id="checklist-title" className="mt-1 font-[family-name:var(--font-heading)] text-[17px] font-semibold text-[var(--color-text-primary)]">Which of these are true today?</h3>
      <p className="mt-1 text-[12px] leading-[1.5] text-[var(--color-text-secondary)]">
        Each level is worth one point. Tick what is in place today. Every tick adds its share, even when earlier levels have gaps.
      </p>

      <div className="mt-4 flex flex-col gap-4">
        {LEVEL_LABELS.slice(1).map((label, index) => {
          const group = items.filter((item) => item.level === index + 1);
          const count = group.filter((item) => ticked.includes(item.id)).length;
          return (
            <fieldset key={label}>
              <legend className="flex w-full items-baseline justify-between gap-3">
                <span className={`${eyebrow} text-[var(--color-text-label)]`}>Level {index + 1} · {label}</span>
                <span className={`font-[family-name:var(--font-mono)] text-[9.5px] font-bold ${count === group.length ? 'text-[var(--color-success)]' : 'text-[var(--color-text-label)]'}`}>{count} of {group.length}</span>
              </legend>
              <div className="mt-1.5 flex flex-col gap-1.5">
                {group.map((item) => (
                  <label key={item.id} className="flex cursor-pointer items-start gap-2.5 rounded-[9px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2.5 text-[12.5px] leading-[1.45] text-[var(--color-text-primary)] hover:border-[var(--color-primary)]">
                    <input type="checkbox" checked={ticked.includes(item.id)} onChange={() => toggle(item.id)} className="mt-px h-4 w-4 flex-none accent-[var(--color-primary)]" />
                    <span>{item.text}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          );
        })}
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {!ticked.length && <button type="button" aria-pressed={checked !== undefined} onClick={() => onCheck([])} className={secondaryButton}>{checked ? '✓ ' : ''}None of these</button>}
        {checked !== undefined && <button type="button" onClick={() => onCheck(null)} className={secondaryButton}>Clear answers and use the industry level</button>}
      </div>

      <div aria-live="polite" className="mt-5 border-t border-[var(--color-border)] pt-4">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <div className={`${eyebrow} text-[var(--color-text-label)]`}>Maturity level · {source}</div>
          <div className="font-[family-name:var(--font-heading)] text-[19px] font-semibold text-[var(--color-primary)]">{level} · {LEVEL_LABELS[level]}</div>
        </div>
        {checked !== undefined && (
          <p className="mt-1 text-[12px] text-[var(--color-text-secondary)]">
            Checklist score {score.toFixed(2)} / 4 · Rounded to the nearest level. Optimized requires all statements.
          </p>
        )}
        {levelDescription && <p className="mt-1 text-[12px] leading-[1.5] text-[var(--color-text-secondary)]">{levelDescription}</p>}
        {overridden && (
          <p className="mt-2 text-[12px] leading-[1.5] text-[var(--color-text-secondary)]">
            Your checklist gives {result} · {LEVEL_LABELS[result]}.{' '}
            <button type="button" onClick={() => onCheck(ticked)} className="font-semibold text-[var(--color-primary)] underline">Use the checklist level</button>
          </p>
        )}
        {checked !== undefined && missing.length > 0 && (
          <div className="mt-3 text-[12px] leading-[1.5] text-[var(--color-text-secondary)]">
            <p className="font-semibold text-[var(--color-text-primary)]">Gaps to review · {LEVEL_LABELS[missing[0].level]}</p>
            <ul className="mt-1 list-disc pl-4">{missing.map((item) => <li key={item.id}>{item.text}</li>)}</ul>
          </div>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-start justify-between gap-3">
        <details className="min-w-0 flex-1 basis-[320px]">
          <summary className="cursor-pointer py-2 text-[11.5px] font-semibold text-[var(--color-text-secondary)]">Set the level by hand instead</summary>
          <div className="mt-1 flex flex-wrap gap-1.5">
            {LEVEL_LABELS.map((label, index) => (
              <button key={label} type="button" aria-pressed={index === level} onClick={() => onSetLevel(index)}
                className={`rounded-[9px] border px-3 py-2 text-[11px] font-medium ${index === level ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-[var(--color-primary-foreground)]' : 'border-[var(--color-border)] bg-[var(--color-card)] text-[var(--color-text-secondary)] hover:border-[var(--color-primary)]'}`}>
                {label}
              </button>
            ))}
          </div>
        </details>
        {nextLayer && <button type="button" onClick={onNext} className="rounded-full bg-[var(--color-primary)] px-4 py-2.5 text-[11px] font-semibold text-[var(--color-primary-foreground)] hover:bg-[var(--color-signal-dark)]">Next: {nextLayer} →</button>}
      </div>
    </section>
  );
}

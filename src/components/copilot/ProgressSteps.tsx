// SPDX-License-Identifier: Apache-2.0
// Progress steps shown in the chat while an answer is prepared.
'use client';

import type { ReactActivityMessageRenderer } from '@copilotkit/react-core/v2';
import { z } from 'zod';
import { PROGRESS_ACTIVITY, type ProgressStep } from '@/services/chat-progress';

const content = z.object({ steps: z.array(z.object({ label: z.string(), done: z.boolean() })) });

function ProgressSteps({ steps }: { steps: ProgressStep[] }) {
  if (!steps.length) return null;
  return <div role="status" className="my-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-3 text-xs leading-5">
    <p className="font-medium">Working on your answer</p>
    <progress value={steps.filter((step) => step.done).length} max={steps.length} aria-label="Answer progress" className="my-1.5 h-1.5 w-full accent-[var(--color-primary)]" />
    <ul>
      {steps.map((step, index) => <li key={index} className={`flex gap-2 ${step.done ? 'text-[var(--color-text-secondary)]' : ''}`}>
        <span aria-hidden="true" className={`w-3 ${step.done ? '' : 'animate-pulse text-[var(--color-primary)]'}`}>{step.done ? '✓' : '●'}</span>
        {step.label}{step.done ? '' : '…'}
      </li>)}
    </ul>
  </div>;
}

/** CopilotKit draws these activity messages inside the chat. */
export const PROGRESS_RENDERERS: ReactActivityMessageRenderer<z.infer<typeof content>>[] = [
  { activityType: PROGRESS_ACTIVITY, content, render: ({ content: { steps } }) => <ProgressSteps steps={steps} /> },
];

// SPDX-License-Identifier: Apache-2.0
// Lets the assistant propose form values, applied only after the user approves.
'use client';

import { useAgentContext, useHumanInTheLoop } from '@copilotkit/react-core/v2';
import { z } from 'zod';
import { describeFields, planChanges, type Change } from '@/services/screen-fields';
import { screenFields, useScreenFieldsStore } from '@/store/screen-fields-store';

const parameters = z.object({
  changes: z.array(z.object({
    field: z.string().describe('Field id from Screen fields'),
    value: z.string().describe('New value; for a list, the whole list separated by ";"'),
  })),
  reason: z.string().describe('One sentence on the choice'),
});

type CardProps = { changes: Array<Partial<Change> | undefined>; reason?: string; status: string; respond?: (result: unknown) => Promise<void> | void; result?: unknown };

function Card({ changes, reason, status, respond, result }: CardProps) {
  // Subscribed here so the card follows the screen even though the tool is registered once.
  const plan = planChanges(screenFields(useScreenFieldsStore((state) => state.screens)), changes);
  const usable = plan.flatMap((item) => 'apply' in item ? [item] : []);
  const decide = (approved: boolean) => {
    if (approved) usable.forEach((item) => item.apply());
    const skipped = plan.flatMap((item) => 'error' in item ? [{ field: item.id, error: item.error }] : []);
    void respond?.({ approved, applied: approved ? usable.map((item) => item.id) : [], skipped });
  };
  const done = status === 'complete';
  return <div className="my-2 rounded-xl border border-[var(--color-primary)] bg-[var(--color-primary-bg)] p-3 text-xs leading-5">
    <p className="font-semibold">{status === 'inProgress' ? 'Preparing form changes…' : 'Proposed form changes'}</p>
    <dl className="mt-1 max-h-60 overflow-y-auto">
      {plan.map((item) => <div key={item.id} className="mt-2">
        <dt className="font-semibold">{item.label}</dt>
        {'apply' in item ? <>
          {!done && item.from && item.from !== item.to && <dd className="whitespace-pre-wrap text-[var(--color-text-muted)] line-through">{item.from}</dd>}
          <dd className="whitespace-pre-wrap">{item.to || 'Cleared'}</dd>
        </> : status === 'executing' && <dd className="text-[var(--color-warning)]">Skipped. {item.error}</dd>}
      </div>)}
    </dl>
    {reason && <p className="mt-2 text-[var(--color-text-secondary)]">{reason}</p>}
    {status === 'executing' && <div className="mt-2 flex gap-2">
      {usable.length > 0 && <button type="button" onClick={() => decide(true)} className="rounded-lg bg-[var(--color-primary)] px-3 py-1.5 font-semibold text-white">Approve</button>}
      <button type="button" onClick={() => decide(false)} className="rounded-lg border border-[var(--color-border)] bg-[var(--color-card)] px-3 py-1.5">Reject</button>
    </div>}
    {done && <p className="mt-2 font-semibold">{String(result).includes('"approved":true') ? 'Approved' : 'Not applied'}</p>}
  </div>;
}

/** Lets the assistant propose values for the current screen's form. Nothing changes until the user approves. */
export function FillApproval() {
  const fields = screenFields(useScreenFieldsStore((state) => state.screens));
  useAgentContext({ description: 'Screen fields', value: describeFields(fields) || 'This screen has no fillable fields.' });
  useHumanInTheLoop<z.infer<typeof parameters>>({
    name: 'fillFields',
    description: 'Fill or change form fields on the current screen. The user approves or rejects before anything changes.',
    parameters,
    // Also drawn while the arguments stream in, so the card fills up as the model writes.
    render: ({ args, status, respond, result }) => <Card changes={args.changes ?? []} reason={args.reason} status={status} respond={respond} result={result} />,
  });
  return null;
}

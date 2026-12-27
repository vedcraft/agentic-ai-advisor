// SPDX-License-Identifier: Apache-2.0
// Lets the assistant propose an ADR option that the user approves or rejects.
'use client';

import { useAgentContext, useHumanInTheLoop } from '@copilotkit/react-core/v2';
import { z } from 'zod';
import { ADRS } from '@/data';
import { useAdvisorStore } from '@/store/advisor-store';

const parameters = z.object({
  adrNumber: z.string().describe('ADR number from the list, such as "01"'),
  optionId: z.string().describe('Option id of that ADR from the list'),
  reason: z.string().describe('One or two sentences on why this option fits'),
});

function find(adrNumber?: string, optionId?: string) {
  const index = ADRS.findIndex((item) => Number(item.num) === Number(adrNumber));
  const option = ADRS[index]?.options.findIndex((item) => item.id === optionId) ?? -1;
  return { index, option, adr: ADRS[index], choice: ADRS[index]?.options[option] };
}

/** Lets the assistant propose an ADR option. Nothing changes until the user approves it. */
export function AdrApproval() {
  useAgentContext({
    description: 'Architecture decision records and their options (number, title, option id and name)',
    value: ADRS.map((item) => `${item.num} ${item.title}: ${item.options.map((option) => `${option.id}=${option.name}`).join(' | ')}`).join('\n'),
  });
  useHumanInTheLoop<z.infer<typeof parameters>>({
    name: 'proposeAdrChoice',
    description: 'Propose an option for one architecture decision record. The user approves or rejects it before the workspace changes.',
    parameters,
    render: ({ args, status, respond, result }) => {
      const { index, option, adr, choice } = find(args.adrNumber, args.optionId);
      if (status === 'inProgress') return <p className="text-xs text-[var(--color-text-muted)]">Preparing a proposal…</p>;
      const decide = (approved: boolean) => {
        if (approved) useAdvisorStore.getState().setAdrChoice(index, option);
        void respond?.({ approved, adr: args.adrNumber, option: args.optionId });
      };
      return <div className="my-2 rounded-xl border border-[var(--color-primary)] bg-[var(--color-primary-bg)] p-3 text-xs leading-5">
        <p className="font-semibold">{choice ? `ADR ${adr.num} ${adr.title}` : 'Unknown ADR option'}</p>
        {choice && <p>Proposed: {choice.id} {choice.name}</p>}
        <p className="mt-1 text-[var(--color-text-secondary)]">{args.reason}</p>
        {status === 'executing'
          ? <div className="mt-2 flex gap-2">
            {choice && <button type="button" onClick={() => decide(true)} className="rounded-lg bg-[var(--color-primary)] px-3 py-1.5 font-semibold text-white">Approve</button>}
            <button type="button" onClick={() => decide(false)} className="rounded-lg border border-[var(--color-border)] bg-[var(--color-card)] px-3 py-1.5">Reject</button>
          </div>
          : <p className="mt-2 font-semibold">{String(result).includes('"approved":true') ? 'Approved' : 'Not applied'}</p>}
      </div>;
    },
  });
  return null;
}

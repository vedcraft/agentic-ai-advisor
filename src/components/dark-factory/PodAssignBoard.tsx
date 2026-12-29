// SPDX-License-Identifier: Apache-2.0
// Assigns POD stages to personas by drag and drop, on @pixpilot/shadcn-kanban.
'use client';

import { useReducer } from 'react';
import { KanbanBoard } from '@pixpilot/shadcn-kanban';

type Stage = { key: string; title: string; ownerId: string; done: boolean };
const UNASSIGNED = 'unassigned';

export default function PodAssignBoard({ stages, personas, disabled, onAssign }: { stages: Stage[]; personas: { id: string; name: string }[]; disabled: boolean; onAssign: (key: string, personaId: string) => void }) {
  // The board keeps its own copy of the items. Rendering again hands it a fresh list, which undoes a rejected drop.
  const [, undoDrop] = useReducer((count: number) => count + 1, 0);
  return <div className="mt-6"><p className="mb-2 text-[11px] text-[var(--color-text-secondary)]">Drag a stage to the persona who should run it. Completed stages stay where they are.</p>
    <KanbanBoard
      columns={[{ id: UNASSIGNED, title: 'Unassigned' }, ...personas.map((persona) => ({ id: persona.id, title: persona.name }))]}
      items={stages.map((stage, index) => ({ id: stage.key, name: `${String(index + 1).padStart(2, '0')} ${stage.title}${stage.done ? ' ✓' : ''}`, columnId: personas.some((persona) => persona.id === stage.ownerId) ? stage.ownerId : UNASSIGNED }))}
      onChange={({ item, previousColumnId, nextColumnId }) => { if (previousColumnId === nextColumnId || stages.find((stage) => stage.key === item.id)?.done) undoDrop(); else onAssign(item.id, nextColumnId === UNASSIGNED ? '' : nextColumnId); }}
      dragDisabled={disabled}
      columnOverflow="expand"
      columnSnap={false}
      columnClassName="min-w-[180px] flex-1 rounded-xl bg-[var(--color-surface)]"
      itemClassName="bg-white text-[11px]"
    />
  </div>;
}

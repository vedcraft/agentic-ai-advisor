// SPDX-License-Identifier: Apache-2.0
// POD stages by status, on ReUI Kanban. Dragging the Ready card to Running (or Done) runs that stage.
import { Kanban, KanbanBoard, KanbanColumn, KanbanColumnContent, KanbanItem, KanbanItemHandle, KanbanOverlay } from '@/components/reui/kanban';
import { Markdown } from '@/components/ui/markdown';

export type KanbanCard = { key: string; title: string; owner: string; column: 'Waiting' | 'Blocked' | 'Ready' | 'Running' | 'Done'; output?: string };
const columns: KanbanCard['column'][] = ['Waiting', 'Blocked', 'Ready', 'Running', 'Done'];
type Item = KanbanCard & { id: string; number: number };

export function PodKanban({ cards, onRun }: { cards: KanbanCard[]; onRun: (key: string) => void }) {
  const items: Item[] = cards.map((card, index) => ({ ...card, id: card.key, number: index + 1 }));
  const value = Object.fromEntries(columns.map((column) => [column, items.filter((item) => item.column === column)]));
  // Positions come from the run state, so a drop never moves a card by itself.
  return <Kanban className="mt-6" value={value} onValueChange={() => {}} getItemValue={(item: Item) => item.id} onMove={({ event, activeContainer, overContainer }) => { if (activeContainer === 'Ready' && (overContainer === 'Running' || overContainer === 'Done')) onRun(String(event.active.id)); }}>
    <KanbanBoard className="flex gap-3 overflow-x-auto pb-2">{columns.map((column) => <KanbanColumn key={column} value={column} className="min-w-[180px] flex-1 rounded-xl bg-[var(--color-surface)] p-2">
      <h3 className="px-1 text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--color-text-dim)]">{column} · {value[column].length}</h3>
      <KanbanColumnContent value={column} className="mt-2 flex min-h-[80px] flex-col gap-2">{value[column].map((card) => <KanbanItem key={card.id} value={card.id} disabled={column !== 'Ready'} className="rounded-lg border border-[var(--color-border)] bg-white p-3 data-[disabled=true]:opacity-100">
        <KanbanItemHandle cursor={column === 'Ready'}><p className="text-[11px] font-semibold">{String(card.number).padStart(2, '0')} {card.title}</p><p className="mt-1 text-[10px] text-[var(--color-text-muted)]">{card.owner}</p></KanbanItemHandle>
        {card.output && <details className="mt-2"><summary className="cursor-pointer text-[10px] font-semibold">Artifact</summary><div className="mt-2 max-h-[320px] overflow-auto"><Markdown>{card.output}</Markdown></div></details>}
      </KanbanItem>)}</KanbanColumnContent>
    </KanbanColumn>)}</KanbanBoard>
    <KanbanOverlay>{({ value: id }) => <div className="rounded-lg border border-[var(--color-primary)] bg-white p-3 text-[11px] font-semibold shadow-lg">{items.find((item) => item.id === id)?.title}</div>}</KanbanOverlay>
  </Kanban>;
}

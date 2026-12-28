// SPDX-License-Identifier: Apache-2.0
// Capability Assessment, layer 07: what an enterprise context graph is built from.

const card = 'rounded-[10px] border p-3 text-center';
const title = 'block font-[family-name:var(--font-heading)] font-semibold text-[13px]';
const note = 'block text-[11px] leading-[1.45] mt-1';
const plain = 'border-[var(--color-border)] bg-[var(--color-card)] text-[var(--color-text-secondary)]';
const accent = 'border-[var(--color-primary)] bg-[var(--color-primary-bg)] text-[var(--color-text-primary)]';
const sign = 'text-center text-lg font-bold text-[var(--color-text-muted)]';

function Box({ name, children, highlight }: { name: string; children: string; highlight?: boolean }) {
  return (
    <div className={`${card} ${highlight ? accent : plain}`}>
      <span className={title}>{name}</span>
      <span className={note}>{children}</span>
    </div>
  );
}

export function ContextGraphView() {
  return (
    <figure className="mt-6 rounded-[13px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
      <figcaption className="flex items-center justify-between gap-3">
        <span className="font-[family-name:var(--font-mono)] text-[9px] font-bold tracking-[0.1em] uppercase text-[var(--color-text-label)]">
          What to build
        </span>
        <span className="rounded-full border border-[var(--color-border)] px-2 py-[2px] font-[family-name:var(--font-mono)] text-[9px] font-bold uppercase text-[var(--color-text-muted)]">
          Optional layer
        </span>
      </figcaption>

      <div className="mt-3 max-w-[560px] mx-auto">
        <Box name="Semantics">Shared meaning of business terms, such as what counts as an active client.</Box>
        <div aria-hidden className={sign}>↓</div>
        <Box name="Ontology (Enterprise Specific)" highlight>Your entities, their relationships and the rules that hold between them.</Box>
        <div aria-hidden className={sign}>↓</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Box name="Semantic Layer" highlight>Governed metrics and definitions. Answers: what were net new assets by region last month?</Box>
          <Box name="Graph Database" highlight>Knowledge graph of connected facts. Answers: which clients are exposed if this counterparty fails?</Box>
        </div>
      </div>

      <div className="mt-5 border-t border-[var(--color-border)] pt-4">
        <div className="font-[family-name:var(--font-mono)] text-[9px] font-bold tracking-[0.1em] uppercase text-[var(--color-text-label)]">
          Where it fits in agent context
        </div>
        <div className="mt-3 max-w-[560px] mx-auto flex flex-col gap-2">
          <Box name="Intent">What is asked</Box>
          <div aria-hidden className={sign}>×</div>
          <span className="sr-only">multiplied by the sum of:</span>
          <div className="flex flex-col gap-2 rounded-[14px] border-x-2 border-[var(--color-text-muted)] px-3">
            <Box name="General knowledge">What the model knows</Box>
            <div aria-hidden className={sign}>+</div>
            <div className="rounded-[10px] border border-dashed border-[var(--color-border)] p-2">
              <span className="block text-center text-[10px] text-[var(--color-text-muted)] mb-1.5">Recorded organisation knowledge</span>
              <ul className="grid grid-cols-2 gap-1.5 text-center text-[11px]">
                <li className={`${card} ${accent}`}>Semantic structures</li>
                <li className={`${card} ${plain}`}>Stored data</li>
                <li className={`${card} ${plain}`}>Live state</li>
                <li className={`${card} ${plain}`}>Interaction history</li>
              </ul>
            </div>
            <div aria-hidden className={sign}>+</div>
            <Box name="Tacit knowledge">Unwritten know-how, hardest to capture</Box>
          </div>
          <div aria-hidden className={sign}>=</div>
          <Box name="Context" highlight>What the agent works from</Box>
        </div>
      </div>
    </figure>
  );
}

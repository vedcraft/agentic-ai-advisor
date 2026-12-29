// SPDX-License-Identifier: Apache-2.0
// Toggle with the technical log of the current or last POD run, and the text being generated.
'use client';

import { useState } from 'react';

export function TechInsights({ log, live }: { log: string[]; live: string }) {
  const [open, setOpen] = useState(false);
  return <div className="mt-2 font-[family-name:var(--font-mono)]">
    <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="rounded-full border border-[var(--color-border)] bg-white px-3 py-1.5 text-[11px] font-semibold text-[var(--color-primary)]">{open ? 'Hide' : 'Show'} tech insights</button>
    {open && <div className="mt-2 rounded-xl border border-[var(--color-border)] bg-white p-3 text-[11px] leading-5 text-[var(--color-text-primary)]">
      <ol className="max-h-[200px] overflow-auto">{log.map((line, index) => <li key={index} className="whitespace-pre-wrap">{line}</li>)}</ol>
      {live && <pre aria-label="Text being generated" className="mt-2 flex max-h-[160px] flex-col-reverse overflow-auto whitespace-pre-wrap border-t border-[var(--color-border)] pt-2 text-[var(--color-text-secondary)]">{live}</pre>}
    </div>}
  </div>;
}

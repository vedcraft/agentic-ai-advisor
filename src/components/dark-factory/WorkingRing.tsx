// SPDX-License-Identifier: Apache-2.0
// Spinning particle ring shown while a POD stage runs, with the latest progress messages.
'use client';

import { useEffect, useRef, useState } from 'react';

import { drawParticleRing } from '../../../interactive-maturity-model/particles.mjs';

const SIZE = 560;

export function WorkingRing({ title, steps, onStop }: { title: string; steps: string[]; onStop: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [seconds, setSeconds] = useState(0);
  const panel = useRef<HTMLDivElement>(null);

  // The ring mounts when a run starts, from the button or a board drop, so bring it into view.
  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    panel.current?.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' });
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (canvas.current) return drawParticleRing(canvas.current);
  }, []);

  const shown = steps.slice(-6);
  return <div ref={panel} className="relative mt-5 overflow-hidden rounded-xl border border-[var(--color-border)] bg-white font-[family-name:var(--font-mono)] text-[var(--color-text-primary)]">
    <p className="absolute left-4 top-3 text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--color-text-secondary)]">{title} · {seconds}s</p>
    <button type="button" onClick={onStop} className="absolute right-3 top-2 z-10 rounded-full border border-[var(--color-border)] bg-white px-3 py-1.5 text-[11px] font-semibold text-[var(--color-primary)]">Stop run</button>
    <canvas ref={canvas} width={SIZE} height={SIZE} aria-hidden="true" className="mx-auto block aspect-square w-full max-w-[560px] text-[var(--color-primary)]" />
    <div role="status" className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-[18%] text-center">
      {shown.map((step, index) => <p key={`${steps.length}-${index}`} className={index === shown.length - 1 ? 'text-[16px] font-bold' : 'text-[12px] text-[var(--color-text-secondary)]'}>{step}</p>)}
    </div>
  </div>;
}

// SPDX-License-Identifier: Apache-2.0
// Spinning particle ring shown while a POD stage runs, with the latest progress messages.
'use client';

import { useEffect, useRef, useState } from 'react';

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
    const context = canvas.current?.getContext('2d');
    if (!context) return;
    const spread = () => Math.random() + Math.random() + Math.random() - 1.5; // Dense middle, thin edges.
    const dots = Array.from({ length: 4000 }, () => ({ angle: Math.random() * Math.PI * 2, radius: SIZE * 0.4 + spread() * 30, speed: 0.04 + Math.random() * 0.14, size: 1.2 + Math.random() * 2, phase: Math.random() * Math.PI * 2 }));
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0;
    const draw = (time: number) => {
      const t = still ? 0 : time / 1000;
      context.clearRect(0, 0, SIZE, SIZE);
      context.fillStyle = getComputedStyle(canvas.current!).color; // Follows the theme, light or dark.
      for (const dot of dots) {
        const angle = dot.angle + t * dot.speed;
        const radius = dot.radius + Math.sin(t * 1.5 + dot.phase) * 4;
        context.fillRect(SIZE / 2 + Math.cos(angle) * radius, SIZE / 2 + Math.sin(angle) * radius, dot.size, dot.size);
      }
      if (!still) frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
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

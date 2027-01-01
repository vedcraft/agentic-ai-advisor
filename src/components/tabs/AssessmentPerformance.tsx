// SPDX-License-Identifier: Apache-2.0
'use client';

import { useEffect, useRef, useState, type RefObject } from 'react';
import { benchmarkAssessment } from '@/services/assessment-benchmark';

type Report = Awaited<ReturnType<typeof benchmarkAssessment>>;
type Props = {
  engine: string;
  binaryBytes: number;
  memoryBytes: () => number;
  lastUpdate: RefObject<number | null>;
};

const action = 'rounded-lg border border-[var(--color-border)] px-3 py-2 text-xs font-semibold hover:bg-[var(--color-primary-bg)] disabled:opacity-50';
const kib = (bytes: number) => (bytes / 1024).toFixed(1) + ' KiB';

function download(report: Report) {
  const link = document.createElement('a');
  link.download = 'assessment-benchmark.json';
  link.href = URL.createObjectURL(new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' }));
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

export default function AssessmentPerformance({ engine, binaryBytes, memoryBytes, lastUpdate }: Props) {
  const [samples, setSamples] = useState<number[]>([]);
  const [last, setLast] = useState<number | null>(null);
  const [report, setReport] = useState<Report>();
  const [progress, setProgress] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);
  const request = useRef<AbortController | null>(null);
  const running = progress !== null;

  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => {
    if (running) return;
    let start = performance.now();
    let frames = 0;
    let id: number;
    function frame(now: number) {
      frames++;
      if (now - start >= 1000) {
        const fps = Math.round(frames * 1000 / (now - start));
        setSamples(prev => [...prev.slice(-29), fps]);
        setLast(lastUpdate.current);
        reset();
      }
      id = requestAnimationFrame(frame);
    }
    function reset() {
      frames = 0;
      start = performance.now();
    }
    id = requestAnimationFrame(frame);
    document.addEventListener('visibilitychange', reset);
    return () => {
      cancelAnimationFrame(id);
      document.removeEventListener('visibilitychange', reset);
    };
  }, [lastUpdate, running]);

  async function run() {
    const controller = new AbortController();
    request.current = controller;
    setProgress(0);
    setFailed(false);
    setReport(undefined);
    try {
      const data = await benchmarkAssessment(controller.signal, setProgress);
      if (!controller.signal.aborted) setReport(data);
    } catch {
      if (!controller.signal.aborted) setFailed(true);
    } finally {
      if (!controller.signal.aborted) setProgress(null);
    }
  }

  const metrics = [
    ['Page FPS', running ? 'Paused' : samples.at(-1) ?? '—'],
    ['Last view update', last === null ? '—' : last.toFixed(2) + ' ms'],
    ['WASM memory', (memoryBytes() / 1048576).toFixed(2) + ' MiB'],
    ['Binary', kib(binaryBytes)],
  ];
  const peak = Math.max(60, ...samples);
  return (
    <section aria-label="Assessment performance" className="mb-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-alt)] p-4 text-[var(--color-text-primary)]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold">{engine} · Performance</h3>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={action} onClick={run} disabled={running}>{running ? 'Running ' + progress + '%' : 'Run benchmark'}</button>
          {report && <button type="button" className={action} onClick={() => download(report)}>Export JSON</button>}
        </div>
      </div>
      <dl className="my-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {metrics.map(([name, value]) => <div key={name}>
          <dt className="text-xs text-[var(--color-text-secondary)]">{name}</dt>
          <dd className="font-[family-name:var(--font-mono)] text-lg font-bold tabular-nums">{value}</dd>
        </div>)}
      </dl>
      <div className="flex h-9 items-end gap-1" role="img" aria-label="Page frame rate over the last 30 samples">
        {samples.map((fps, i) => <span key={i} title={fps + ' FPS'} className="w-[3.33%] rounded-t bg-[var(--color-primary)]" style={{ height: (100 * fps / peak) + '%' }} />)}
      </div>
      <p className="mt-2 text-xs text-[var(--color-text-secondary)]">Live updates measure host work before paint. The benchmark compares both engines on sample data without saving changes.</p>
      {failed && <p role="alert">Benchmark failed. Check that both WASM modules are available and try again.</p>}
      {report && <div className="mt-3 overflow-x-auto">
        <table className="w-full whitespace-nowrap text-right text-sm tabular-nums">
          <caption className="pb-2 text-left text-xs">132 layer updates per engine including layout. Paint, animation, network and saves are excluded.</caption>
          <thead><tr>{['Engine', 'Markup median', 'Layer median', 'Layer p95', 'WASM memory', 'Binary'].map(title => <th key={title} className="p-2 first:text-left">{title}</th>)}</tr></thead>
          <tbody>{report.results.map(row => <tr key={row.name} className="border-t border-[var(--color-border)]">
            <th className="p-2 text-left">{row.name}</th>
            {[row.markupMedianMs, row.layerMedianMs, row.layerP95Ms].map((ms, i) => <td className="p-2" key={i}>{ms.toFixed(3)} ms</td>)}
            <td className="p-2">{(row.memoryBytes / 1048576).toFixed(2)} MiB</td>
            <td className="p-2">{kib(row.binaryBytes)}</td>
          </tr>)}</tbody>
        </table>
      </div>}
    </section>
  );
}

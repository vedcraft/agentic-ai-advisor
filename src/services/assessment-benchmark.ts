// SPDX-License-Identifier: Apache-2.0
import { createView, mount } from '../../interactive-maturity-model/host.mjs';

const ratings = [3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2];
const rounds = 12;
const noop = () => {};

function percentile(values: number[], fraction: number) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.ceil(fraction * sorted.length) - 1];
}

async function prepare(name: string, url: string, stage: HTMLElement, signal: AbortSignal) {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error(name + ' module unavailable');
  const render = await createView(await response.arrayBuffer());
  signal.throwIfAborted();
  const host = document.createElement('div');
  stage.append(host);
  // Callbacks keep the host away from standalone storage and the workspace store.
  const update = mount(host, render, noop, noop, () => ({}), false);
  update(ratings, 0, false, {});
  const root = host.shadowRoot!;
  root.querySelector<HTMLButtonElement>('[data-mode="wheel"]')!.click();
  const style = document.createElement('style');
  style.textContent = '* { animation: none !important; transition: none !important }';
  root.append(style);
  return { name, render, update, host, markup: [] as number[], layers: [] as number[] };
}

export async function benchmarkAssessment(signal: AbortSignal, progress: (n: number) => void) {
  const stage = document.createElement('div');
  stage.style.cssText = 'position:fixed;left:-3000px;top:0;width:1080px;visibility:hidden;pointer-events:none';
  stage.inert = true;
  document.body.append(stage);
  try {
    const engines = await Promise.all([
      prepare('Blood', '/maturity.wasm', stage, signal),
      prepare('Rust', '/maturity-rust.wasm', stage, signal),
    ]);
    // Warm both engines, alternate order and yield between batches.
    for (let round = -2; round < rounds; round++) {
      for (const engine of round % 2 ? [...engines].reverse() : engines) {
        await new Promise<void>(resolve => setTimeout(resolve, 0));
        signal.throwIfAborted();
        const start = performance.now();
        const count = ratings.length * 10;
        for (let i = 0; i < count; i++) engine.render(ratings, i % ratings.length);
        if (round >= 0) engine.markup.push((performance.now() - start) / count);
        for (let i = 1; i <= ratings.length; i++) {
          if (i % 4 === 1) await new Promise<void>(resolve => setTimeout(resolve, 0));
          signal.throwIfAborted();
          const t = performance.now();
          engine.update(ratings, i % ratings.length, false, {});
          void engine.host.offsetHeight; // Include synchronous layout, exclude paint.
          if (round >= 0) engine.layers.push(performance.now() - t);
        }
      }
      if (round >= 0) progress(Math.round(100 * (round + 1) / rounds));
    }
    return {
      timestamp: new Date().toISOString(),
      rounds, warmupRounds: 2, widthPx: 1080, layersPerRound: ratings.length,
      results: engines.map(({ name, render, markup, layers }) => ({
        name, binaryBytes: render.binaryBytes, memoryBytes: render.memoryBytes(),
        markupMedianMs: percentile(markup, 0.5),
        layerMedianMs: percentile(layers, 0.5),
        layerP95Ms: percentile(layers, 0.95),
        markupBatchMeansMs: markup, layerSamplesMs: layers,
      })),
    };
  } finally {
    stage.remove();
  }
}

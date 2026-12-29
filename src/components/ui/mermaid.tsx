// SPDX-License-Identifier: Apache-2.0
// Draws a Mermaid block from model output. Shows the source until it parses, or if it loads anything external.
'use client';

import { useEffect, useId, useState } from 'react';

export function Mermaid({ source }: { source: string }) {
  const id = `mermaid-${useId().replace(/\W/g, '')}`;
  const [svg, setSvg] = useState('');

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const { default: mermaid } = await import('mermaid');
      // strict: model text cannot add scripts or click handlers to the diagram.
      mermaid.initialize({ startOnLoad: false, securityLevel: 'strict' });
      // parse first: render() leaves an error graphic in the page on bad input.
      const next = await mermaid.parse(source, { suppressErrors: true }) ? (await mermaid.render(id, source)).svg : '';
      // strict still allows images and Markdown here has none: they would fetch a URL chosen by the model.
      if (!cancelled) setSvg(/<image\b|@import|url\((?!\s*["']?#)/i.test(next) ? '' : next);
    })().catch(() => { if (!cancelled) setSvg(''); });
    return () => { cancelled = true; };
  }, [id, source]);

  return svg
    ? <div className="overflow-x-auto rounded-lg bg-[#fff] p-2" dangerouslySetInnerHTML={{ __html: svg }} />
    : <pre><code>{source}</code></pre>;
}

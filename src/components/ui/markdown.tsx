// SPDX-License-Identifier: Apache-2.0
// Safe Markdown rendering for model output: no images and no raw HTML.
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { isValidElement } from 'react';
import { Mermaid } from './mermaid';

type Node = { type: string; value?: string; children?: Node[] };
// Models put <br> in table cells. Turn only that into a line break; all other raw HTML stays unrendered.
const lineBreaks = () => function walk(node: Node) {
  if (node.type === 'html' && /^<br\s*\/?>$/i.test(node.value || '')) { node.type = 'break'; delete node.value; }
  node.children?.forEach(walk);
};

// Defined once: a new function on each render would remount every diagram.
const components: Components = {
  a: ({ href, children }) => <a href={href} title={href} target="_blank" rel="noopener noreferrer">{children}</a>,
  table: ({ children }) => <div className="overflow-x-auto"><table className="w-full border-collapse">{children}</table></div>,
  pre: ({ children }) => isValidElement<{ className?: string; children?: unknown }>(children) && children.props.className === 'language-mermaid'
    ? <Mermaid source={String(children.props.children)} />
    : <pre>{children}</pre>,
};

export function Markdown({ children }: { children: string }) {
  return <div className="space-y-2 break-words text-xs leading-5 [&_a]:text-[var(--color-primary)] [&_a]:underline [&_code]:font-[family-name:var(--font-mono)] [&_h1]:font-semibold [&_h2]:font-semibold [&_h3]:font-semibold [&_ol]:list-decimal [&_ol]:pl-5 [&_pre]:overflow-x-auto [&_td]:border [&_td]:border-[var(--color-border)] [&_td]:p-2 [&_td]:align-top [&_th]:border [&_th]:border-[var(--color-border)] [&_th]:p-2 [&_th]:text-left [&_ul]:list-disc [&_ul]:pl-5">
    <ReactMarkdown disallowedElements={['img']} remarkPlugins={[remarkGfm, lineBreaks]} components={components}>{children}</ReactMarkdown>
  </div>;
}

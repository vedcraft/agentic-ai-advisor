// SPDX-License-Identifier: Apache-2.0
// Server side of a streamed answer: decides what can be shown now and what must wait for the Sources check.

const heading = /(^|\n)[#*_ ]*sources[*_ ]*(:|\r?\n|$)/gi;
const listItem = /^\s*(?:(?:[-*+•]|\d+[.)])\s.*)?$/;
// A last line that may still grow into a list item.
const listStart = /^\s*(?:[-*+•]|\d+[.)]?)?$/;

/** Where a "Sources" heading starts that has nothing but list items after it, or -1. */
function sourcesAt(text: string, streaming: boolean): number {
  for (const found of text.matchAll(heading)) {
    const start = found.index + found[1].length;
    const end = text.indexOf('\n', start);
    const lines = end < 0 ? [] : text.slice(end + 1).split('\n');
    if (lines.every((line, index) => listItem.test(line) || (streaming && index === lines.length - 1 && listStart.test(line)))) return found.index;
  }
  return -1;
}

/** Text that is safe to stream now. Holds back anything that is, or may become, a closing "Sources" list. */
export function safeLength(text: string): number {
  const found = sourcesAt(text, true);
  if (found >= 0) return found;
  const start = text.lastIndexOf('\n') + 1;
  const word = text.slice(start).replace(/^[#*_ ]+/, '').toLowerCase();
  return 'sources'.startsWith(word) ? start : text.length;
}

/** The end of the answer: the held text, plus the real source links if the model did not write them. */
export function finishAnswer(held: string, pages: Map<string, string>, said = ''): string {
  if (!pages.size) return held;
  const at = sourcesAt(held, false);
  // A closing list without links is replaced; anything else the model wrote stays.
  const text = at >= 0 && !held.slice(at).includes('https://') ? held.slice(0, at) : held;
  const whole = said + text;
  if ([...pages.keys()].some((url) => whole.includes(url)) || (at >= 0 && text.slice(at).includes('https://'))) return text;
  return text + '\n\nSources:\n' + [...pages].slice(0, 3).map(([url, title]) => `- ${title}: ${url}`).join('\n');
}

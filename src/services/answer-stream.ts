// Server side of a streamed answer: decides what can be shown now and what must wait for the Sources check.

const stripUrlless = /(^|\n)[#*_ ]*sources[*_ :]*\n(?![\s\S]*https:\/\/)[\s\S]*$/i;
const heading = /(^|\n)[#*_ ]*sources[*_ ]*(:|\r?\n|$)/i;

/** Text that is safe to stream now. Holds back anything that is, or may become, a "Sources" heading. */
export function safeLength(text: string): number {
  const found = heading.exec(text);
  if (found) return found.index;
  const start = text.lastIndexOf('\n') + 1;
  const word = text.slice(start).replace(/^[#*_ ]+/, '').toLowerCase();
  return 'sources'.startsWith(word) ? start : text.length;
}

/** The end of the answer: the held text, plus the real source links if the model did not write them. */
export function finishAnswer(held: string, pages: Map<string, string>): string {
  if (!pages.size) return held;
  const text = held.replace(stripUrlless, '');
  if ([...pages.keys()].some((url) => text.includes(url)) || (heading.test(text) && text.includes('https://'))) return text;
  return text + '\n\nSources:\n' + [...pages].slice(0, 3).map(([url, title]) => `- ${title}: ${url}`).join('\n');
}

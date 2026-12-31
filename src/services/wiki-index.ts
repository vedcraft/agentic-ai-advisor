// SPDX-License-Identifier: Apache-2.0
// Full-text search over a downloaded MkDocs search index (search_index.json). Uses no network.
import { readFile, stat } from 'node:fs/promises';

type Section = { url: string; page: string; title: string; text: string; lowerTitle: string; lowerText: string };
let cached: { path: string; modified: number; sections: Section[] } | undefined;

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", nbsp: ' ' };
const plain = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (_, name: string) => ENTITIES[name]).replace(/\s+/g, ' ').trim();

/** The parsed index, read again only when the file changes. */
async function load(path: string): Promise<Section[]> {
  const modified = (await stat(path)).mtimeMs;
  if (cached?.path === path && cached.modified === modified) return cached.sections;
  const { docs } = JSON.parse(await readFile(path, 'utf8')) as { docs: { location: string; title: string; text: string }[] };
  // The change log mentions every topic but explains none.
  const sections = docs.filter(({ location }) => !location.startsWith('ingest-log/')).map(({ location, title, text }) => {
    const [heading, body] = [plain(title), plain(text)];
    return { url: location, page: location.split('#')[0], title: heading, text: body, lowerTitle: heading.toLowerCase(), lowerText: body.toLowerCase() };
  });
  cached = { path, modified, sections };
  return sections;
}

const STOP = new Set(['what', 'which', 'when', 'where', 'who', 'why', 'how', 'the', 'and', 'for', 'with', 'about', 'are', 'can', 'does', 'have', 'our', 'should', 'would', 'know', 'tell', 'show', 'explain', 'there', 'from', 'this', 'that', 'use', 'work']);

/** The best pages for a question, each with its best sections. Rare words count for more, and words in headings most. */
export async function searchWikiIndex(query: string, path: string, site: string): Promise<{ title: string; detail: string; source: string }[]> {
  const sections = await load(path);
  const words = [...new Set((query.toLowerCase().match(/[a-z0-9]{2,}/g) ?? []).filter((word) => !STOP.has(word)).map((word) => word.replace(/(?<=.{3})(ing|ed|s)$/, '')))].slice(0, 12);
  // Match at the start of a word, so that "rag" does not find "storage".
  const terms = words.map((word) => {
    const pattern = new RegExp(`\\b${word}`);
    const hits = sections.map((section) => (pattern.test(section.lowerTitle) ? 3 : 0) + (pattern.test(section.lowerText) ? 1 : 0));
    return { hits, weight: Math.log(1 + sections.length / (1 + hits.filter(Boolean).length)) };
  });
  const pages = new Map<string, { section: Section; score: number }[]>();
  sections.forEach((section, index) => {
    const score = terms.reduce((total, { hits, weight }) => total + hits[index] * weight, 0);
    if (score) pages.set(section.page, [...pages.get(section.page) ?? [], { section, score }]);
  });
  return [...pages.values()]
    .map((matches) => matches.sort((a, b) => b.score - a.score).slice(0, 4))
    .sort((a, b) => total(b) - total(a))
    .slice(0, 4)
    .map((matches) => ({
      title: sections.find((section) => section.url === matches[0].section.page)?.title || matches[0].section.title,
      detail: matches.map(({ section }) => `${section.title}: ${section.text.slice(0, 1200)}`).join('\n\n').slice(0, 4000),
      source: site + matches[0].section.url,
    }));
}

/** The best section decides; the others only break near ties. */
const total = (matches: { score: number }[]) => matches.reduce((sum, { score }, index) => sum + score / 4 ** index, 0);

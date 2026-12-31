// SPDX-License-Identifier: Apache-2.0
// The POD delivery flow: fixed stages, a breakdown into stories, and developer work per story. Pure, client and server safe.
import { z } from 'zod';

// Limits shared by the browser, which trims to them, and /api/software-ai-factory/pod-run, which enforces them.
export const MAX_OUTPUT = 12000;
export const MAX_BREAKDOWN_OUTPUT = 30000;
export const MAX_PRIOR = 30000;
export const MAX_TASK = 3000;
/** Groq allows few tokens a minute (8,000 for its default model), prompt and reply together. */
export const TIGHT_PRIOR = 12000;

export type Layer = 'frontend' | 'backend';
export type Story = { id: string; ref: string; title: string; description: string; acceptance: string[]; layers: Layer[] };
export type Run = { key: string; step?: number; output: string; harness: 'claude' | 'codex' | 'hosted-model'; model?: string; context?: string[]; /** Placeholders the user's edited prompt left out. */ omitted?: string[] };
export type Flow = { runs: Run[]; stories?: Story[] };

type Stage = { role: string; title: string; task: string; perStory?: Layer };
export const stages: Stage[] = [
  { role: 'Business Analyst', title: 'Discover the need', task: 'Write user journeys, functional requirements, and measurable acceptance criteria for this use case.' },
  { role: 'PM', title: 'Set product scope', task: 'Prioritize an MVP, define success metrics, and identify decisions requiring human approval.' },
  { role: 'Architect', title: 'Design the system', task: 'Define the system components, data flow, integration boundaries, and architecture decisions.' },
  { role: 'Front end developer', title: 'Design the experience', task: 'Define screens, form behavior, accessibility checks, and frontend acceptance tests.', perStory: 'frontend' },
  { role: 'Backend developer', title: 'Design the services', task: 'Define API contracts, data model, audit events, and backend verification checks.', perStory: 'backend' },
  { role: 'Security reviewer', title: 'Review controls', task: 'Threat-model the proposed solution and identify security controls, evidence, and release blockers.' },
  { role: 'PM', title: 'Release decision', task: 'Synthesize the handoffs into a release recommendation, open risks, and a human approval checklist.' },
];
export const BREAKDOWN = 'breakdown';

export type Task = { key: string; title: string; role: string; task: string; stage: number; story?: Story; storyIndex: number };

/** PODs that designed front or back end before stories existed keep the original seven stages. */
const legacy = (flow: Flow) => !flow.stories && flow.runs.some((run) => Number(run.key) >= 3);

export function tasksFor(flow: Flow): Task[] {
  const stage = (index: number): Task => ({ key: String(index), title: stages[index].title, role: stages[index].role, task: stages[index].task, stage: index, storyIndex: 0 });
  if (legacy(flow)) return stages.map((_, index) => stage(index));
  const breakdown: Task = { key: BREAKDOWN, title: 'Break into stories', role: 'Business Analyst', task: 'Break the work into small, independently deliverable user stories.', stage: -1, storyIndex: 0 };
  const perStory = (flow.stories ?? []).flatMap((story) => stages.flatMap((item, index) => item.perStory && story.layers.includes(item.perStory)
    ? [{ key: `${index}:${story.id}`, title: `${story.ref} ${item.title}: ${story.title}`, role: item.role, task: item.task, stage: index, story, storyIndex: Number(story.ref.slice(1)) - 1 }] : []));
  return [stage(0), stage(1), stage(2), breakdown, ...perStory, stage(5), stage(6)];
}

/** Who produced a run. A hosted deployment has no local CLI, so older runs saved with a harness name were hosted too. */
export function runnerName(run: Run, hosted: boolean): string {
  if (!hosted && run.harness !== 'hosted-model') return run.harness === 'claude' ? 'Claude Code' : 'Codex';
  return `Hosted model${run.model ? ` (${run.model})` : ''}`;
}

export const runOf = (flow: Flow, key: string) => flow.runs.find((run) => run.key === key);
export const isDone = (flow: Flow, key: string) => key === BREAKDOWN ? Boolean(flow.stories) : Boolean(runOf(flow, key));

export function isReady(flow: Flow, task: Task): boolean {
  if (isDone(flow, task.key)) return false;
  if (legacy(flow)) return task.stage === 0 || isDone(flow, String(task.stage - 1));
  if (task.key === BREAKDOWN) return isDone(flow, '2');
  // Within a story the front end comes first; stories are independent of each other.
  if (task.story) return !task.story.layers.includes('frontend') || task.stage === 3 || isDone(flow, `3:${task.story.id}`);
  if (task.stage === 5) return Boolean(flow.stories) && tasksFor(flow).filter((item) => item.story).every((item) => isDone(flow, item.key));
  if (task.stage === 6) return isDone(flow, '5');
  return task.stage === 0 || isDone(flow, String(task.stage - 1));
}

const storyText = (story: Story) => `Story ${story.ref}: ${story.title}\n${story.description}\nAcceptance criteria:\n${story.acceptance.map((item) => `- ${item}`).join('\n')}`;
export const taskText = (task: Task) => (task.story ? `${task.task}\nDeliver only this story. Start with a "## Summary" section of at most 10 lines.\n\n${storyText(task.story)}` : task.task).slice(0, MAX_TASK);

const summaryOf = (output: string) => /## Summary\s*([\s\S]*?)(?=\n## |$)/.exec(output)?.[1].trim() || output.slice(0, 1500);
const section = (title: string, text: string, limit: number) => text ? `### ${title}\n${text.slice(0, limit)}` : '';

/** What a task is handed: only the earlier work it needs, within `max` characters. */
export function priorFor(flow: Flow, task: Task, max = MAX_PRIOR): string {
  const output = (key: string) => runOf(flow, key)?.output ?? '';
  if (legacy(flow) || (task.stage >= 0 && task.stage < 3)) return task.stage ? output(String(task.stage - 1)).slice(0, max) : '';
  const share = (characters: number) => Math.floor(characters * max / MAX_PRIOR);
  if (task.stage >= 5) {
    // Share what is left after the headings, so the last story is never cut off.
    const first = section(task.stage === 5 ? 'Architecture' : 'Security review', output(task.stage === 5 ? '2' : '5'), share(10000));
    const designs = tasksFor(flow).filter((item) => item.story);
    const room = max - first.length - designs.reduce((total, item) => total + item.title.length + '### \n\n\n'.length, 0);
    return [first, ...designs.map((item) => section(item.title, summaryOf(output(item.key)), Math.floor(room / designs.length)))].filter(Boolean).join('\n\n');
  }
  const parts = task.key === BREAKDOWN ? [0, 1, 2].map((index) => section(stages[index].title, output(String(index)), share(9500)))
    : [section('Architecture', output('2'), share(16000)), task.story && task.stage === 4 ? section(`Front end design for ${task.story.ref}`, output(`3:${task.story.id}`), share(12000)) : ''];
  return parts.filter(Boolean).join('\n\n').slice(0, max);
}

const text = (max: number) => z.string().trim().min(1).transform((value) => value.slice(0, max));
const MAX_STORIES = 10;
// One odd layer must not discard a paid breakdown. A story always keeps a layer, or it would get no developer task.
const layers = z.array(z.string()).catch([]).transform((list): Layer[] => {
  const known = (['frontend', 'backend'] as const).filter((layer) => list.some((item) => item.toLowerCase().replace(/[^a-z]/g, '') === layer));
  return known.length ? known : ['backend'];
});
const storiesSchema = z.object({ stories: z.array(z.object({ title: text(120), description: text(800), acceptance: z.array(text(300)).catch([]).transform((list) => list.slice(0, 6)), layers })).min(1) });

/** Read the model's story list, tolerating prose or code fences around the JSON. `dropped` has the titles over the limit. */
export function parseStories(output: string, newId: () => string): { stories: Story[]; dropped: string[] } {
  let value: unknown;
  // Prose before or after may contain braces too, so start at the list and try each closing brace from the end.
  const start = Math.max(output.search(/\{\s*"stories"/), output.indexOf('{'));
  for (let end = output.lastIndexOf('}'); value === undefined && end > start; end = output.lastIndexOf('}', end - 1)) {
    try { value = JSON.parse(output.slice(start, end + 1)); } catch { /* Try an earlier brace. */ }
  }
  const parsed = storiesSchema.safeParse(value);
  if (!parsed.success) throw new Error('The model did not return a usable story list. Run the breakdown again.');
  return {
    stories: parsed.data.stories.slice(0, MAX_STORIES).map((story, index) => ({ ...story, id: newId(), ref: `S${index + 1}` })),
    dropped: parsed.data.stories.slice(MAX_STORIES).map((story) => story.title),
  };
}

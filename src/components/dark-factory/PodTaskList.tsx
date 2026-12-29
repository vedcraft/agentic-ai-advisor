// SPDX-License-Identifier: Apache-2.0
// The delivery flow as a list, with the stories under the breakdown step.
import { Markdown } from '@/components/ui/markdown';
import { BREAKDOWN, isDone, isReady, runnerName, runOf, type Flow, type Task } from '@/services/pod-tasks';

export function PodTaskList({ flow, tasks, ownerName, runningKey, busy, hosted, onRun, onRemove }: { hosted: boolean; flow: Flow; tasks: Task[]; ownerName: (task: Task) => string | undefined; runningKey?: string; busy: boolean; onRun: (key: string) => void; onRemove: (storyId: string) => void }) {
  return <ol className="mt-6 space-y-2">{tasks.map((task, index) => {
    const run = runOf(flow, task.key);
    const owner = ownerName(task);
    const ready = isReady(flow, task);
    return <li key={task.key} className={`rounded-xl border p-4 ${ready ? 'border-[var(--color-primary)] bg-[var(--color-primary-bg)]' : 'border-[var(--color-border)]'} ${task.story ? 'ml-5' : ''}`}>
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-[family-name:var(--font-mono)] text-[10px] font-bold text-[var(--color-primary)]">{String(index + 1).padStart(2, '0')}</span>
        <strong className="text-[12px]">{task.title}</strong>
        <span className="text-[10px] text-[var(--color-text-muted)]">{owner ?? `Unassigned: ${task.role}`}</span>
        {isDone(flow, task.key) ? <span className="ml-auto rounded-full bg-[var(--color-success-bg)] px-2 py-1 text-[9px] font-bold text-[var(--color-success)]">Completed{run ? ` · ${runnerName(run, hosted)}` : ''}</span>
          : ready && <button type="button" disabled={busy || !owner} onClick={() => onRun(task.key)} className="ml-auto rounded-full bg-[var(--color-primary)] px-3 py-1 text-[10px] font-semibold text-white disabled:opacity-40">{runningKey === task.key ? 'Running…' : 'Run'}</button>}
      </div>
      <p className="mt-1 text-[11px] leading-5 text-[var(--color-text-secondary)]">{task.story ? task.story.description : task.task}</p>
      {task.story && <ul className="mt-1 list-disc pl-5 text-[10px] leading-4 text-[var(--color-text-secondary)]">{task.story.acceptance.map((item, position) => <li key={position}>{item}</li>)}</ul>}
      {task.key === BREAKDOWN && flow.stories && <ul className="mt-2 space-y-1">{flow.stories.map((story) => {
        const started = flow.runs.some((item) => item.key.endsWith(`:${story.id}`)) || runningKey?.endsWith(`:${story.id}`) || isDone(flow, '5');
        return <li key={story.id} className="flex flex-wrap items-center gap-2 rounded-lg border border-[var(--color-border)] bg-white px-3 py-2 text-[11px]"><strong>{story.ref}</strong> {story.title}<span className="text-[10px] text-[var(--color-text-muted)]">{story.layers.join(' + ')}</span>{!started && !busy && flow.stories!.length > 1 && <button type="button" onClick={() => onRemove(story.id)} className="ml-auto text-[10px] underline">Remove</button>}</li>;
      })}</ul>}
      {run?.context && <details className="mt-3 rounded-lg bg-white p-3"><summary className="cursor-pointer text-[11px] font-semibold">Context used ({run.context.length || 'none retrieved'})</summary><ul className="mt-2 list-disc pl-5 text-[11px] leading-5">{run.context.map((item, position) => <li key={position}>{item}</li>)}</ul></details>}
      {run?.omitted && <p className="mt-3 text-[11px] text-[var(--color-warning)]">Your saved prompt does not include {run.omitted.map((name) => `{{${name}}}`).join(', ')}, so the model did not receive it. Add it to the prompt in Settings to send it.</p>}
      {run && <details className="mt-3 rounded-lg bg-white p-3"><summary className="cursor-pointer text-[11px] font-semibold">View handoff artifact</summary><div className="mt-3 text-[var(--color-text-secondary)]"><Markdown>{run.output}</Markdown></div></details>}
    </li>;
  })}</ol>;
}

// SPDX-License-Identifier: Apache-2.0
// Sends progress steps on the chat stream before the answer starts.
export const PROGRESS_ACTIVITY = 'advisor-progress';
export type ProgressStep = { label: string; done: boolean };

/**
 * Opens the chat's event stream before the answer exists, so the user sees what is being worked on.
 * Steps are sent as one AG-UI activity message, emptied when the answer starts. The answer's own
 * stream is then passed through; it holds one event in each chunk.
 */
export function openProgress(threadId: string, runId: string) {
  const messageId = crypto.randomUUID();
  const steps: ProgressStep[] = [];
  const encoder = new TextEncoder();
  const decoder = new TextDecoder();
  let controller!: ReadableStreamDefaultController<Uint8Array>;
  let closed = false, showing = false;
  let inner: ReadableStreamDefaultReader<Uint8Array> | undefined;
  const stream = new ReadableStream<Uint8Array>({
    start(value) { controller = value; },
    cancel() { closed = true; void inner?.cancel(); },
  });
  const send = (event: object) => { if (!closed) controller.enqueue(encoder.encode('data: ' + JSON.stringify(event) + '\n\n')); };
  const snapshot = (list: ProgressStep[]) => { showing = list.length > 0; send({ type: 'ACTIVITY_SNAPSHOT', messageId, activityType: PROGRESS_ACTIVITY, content: { steps: list }, replace: true }); };
  const close = () => { if (!closed) { closed = true; controller.close(); } };
  const fail = (message: string) => { if (showing) snapshot([]); send({ type: 'RUN_ERROR', message }); close(); };
  send({ type: 'RUN_STARTED', threadId, runId });

  return {
    response: new Response(stream, { headers: { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache, no-transform' } }),
    fail,
    /** Show a step as running; call the result when it is done. */
    step(label: string) {
      const step = { label, done: false };
      steps.push(step);
      snapshot(steps);
      return () => { step.done = true; if (showing) snapshot(steps); };
    },
    async pipe(response: Response) {
      try {
        if (!response.ok || !response.body) {
          const body = await response.json().catch(() => null) as { error?: string } | null;
          return fail(body?.error || 'The advisor is unavailable.');
        }
        inner = response.body.getReader();
        if (closed) return void inner.cancel();
        for (;;) {
          const { done, value } = await inner.read();
          if (done) return close();
          const { type } = JSON.parse(decoder.decode(value).slice('data: '.length)) as { type: string };
          if (type === 'RUN_STARTED') continue;
          if (showing && /^(TEXT_MESSAGE|RUN_FINISHED|RUN_ERROR)/.test(type)) snapshot([]);
          if (!closed) controller.enqueue(value);
        }
      } catch (error) {
        console.error('Chat stream failed:', error instanceof Error ? error.message : error);
        fail('The advisor is unavailable.');
      }
    },
  };
}

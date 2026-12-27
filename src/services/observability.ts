// SPDX-License-Identifier: Apache-2.0
// Optional Langfuse or Braintrust tracing.
import 'server-only';
import { AsyncLocalStorage } from 'node:async_hooks';
import { ROOT_CONTEXT, SpanStatusCode, trace, type Attributes, type Context, type Span } from '@opentelemetry/api';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';
import { BasicTracerProvider, BatchSpanProcessor } from '@opentelemetry/sdk-trace-base';
import { LangfuseSpanProcessor } from '@langfuse/otel';
import { createObservationAttributes, type LangfuseObservationType } from '@langfuse/tracing';

export type ObservabilityProvider = 'none' | 'langfuse' | 'braintrust';
export type ObservabilityConfig = { provider: ObservabilityProvider; publicKey?: string; secretKey?: string; baseUrl: string; apiKey?: string; projectId?: string; captureContent: boolean };
type ActiveTrace = { provider: BasicTracerProvider; tracer: ReturnType<BasicTracerProvider['getTracer']>; context: Context; captureContent: boolean; sharedAttributes: Attributes; backend: ObservabilityProvider };
const active = new AsyncLocalStorage<ActiveTrace>();
const MAX_TRACE_CONTENT = 100_000;

function traceContent(value: unknown): string {
  try {
    const json = JSON.stringify(value) ?? 'null';
    return json.length <= MAX_TRACE_CONTENT ? json : JSON.stringify({ truncated: true, preview: json.slice(0, MAX_TRACE_CONTENT - 100) });
  } catch { return JSON.stringify({ error: 'Trace content could not be serialized.' }); }
}

function limitedContent(value: unknown): unknown {
  try {
    const json = JSON.stringify(value);
    return !json ? null : json.length <= MAX_TRACE_CONTENT ? value : { truncated: true, preview: json.slice(0, MAX_TRACE_CONTENT - 100) };
  } catch { return { error: 'Trace content could not be serialized.' }; }
}

function observationType(attributes: Attributes): LangfuseObservationType {
  const value = attributes['langfuse.observation.type'];
  return value === 'generation' || value === 'agent' || value === 'tool' || value === 'chain' || value === 'retriever' || value === 'embedding' || value === 'evaluator' || value === 'guardrail' || value === 'event' ? value : 'span';
}

function setObservationContent(span: Span, backend: ObservabilityProvider, type: LangfuseObservationType, field: 'input' | 'output', value: unknown) {
  if (backend === 'langfuse') span.setAttributes(createObservationAttributes(type, { [field]: limitedContent(value) }));
  else {
    const content = traceContent(value);
    span.setAttribute(`braintrust.${field}_json`, content);
    if (type === 'generation') span.setAttribute(`gen_ai.${field}.messages`, content);
  }
}

export function observabilityConfig(headers?: Headers, env: Record<string, string | undefined> = process.env): ObservabilityConfig {
  const requested = headers?.get('x-observability-provider') || env.OBSERVABILITY_PROVIDER || (env.LANGFUSE_PUBLIC_KEY && env.LANGFUSE_SECRET_KEY ? 'langfuse' : env.BRAINTRUST_API_KEY && env.BRAINTRUST_PROJECT_ID ? 'braintrust' : 'none');
  const provider: ObservabilityProvider = requested === 'langfuse' || requested === 'braintrust' ? requested : 'none';
  return {
    provider,
    publicKey: headers?.get('x-langfuse-public-key') || env.LANGFUSE_PUBLIC_KEY,
    secretKey: headers?.get('x-langfuse-secret-key') || env.LANGFUSE_SECRET_KEY,
    baseUrl: env.LANGFUSE_BASE_URL?.trim() || 'https://us.cloud.langfuse.com',
    apiKey: headers?.get('x-braintrust-api-key') || env.BRAINTRUST_API_KEY,
    projectId: headers?.get('x-braintrust-project-id') || env.BRAINTRUST_PROJECT_ID,
    captureContent: (headers?.get('x-observability-capture-content') || env.OBSERVABILITY_CAPTURE_CONTENT) === 'true',
  };
}

export function observabilityReady(config: ObservabilityConfig): boolean {
  return config.provider === 'langfuse' ? Boolean(config.publicKey && config.secretKey)
    : config.provider === 'braintrust' ? Boolean(config.apiKey && config.projectId) : false;
}

function exporter(config: ObservabilityConfig): OTLPTraceExporter {
  return new OTLPTraceExporter({
    url: 'https://api.braintrust.dev/otel/v1/traces',
    headers: { Authorization: 'Bearer ' + config.apiKey, 'x-bt-parent': 'project_id:' + config.projectId },
  });
}

export async function observeRequest<T>(headers: Headers, name: string, attributes: Attributes, run: () => Promise<T>, content?: { input?: unknown; output?: (result: T) => unknown | Promise<unknown> }): Promise<T> {
  const config = observabilityConfig(headers);
  if (!observabilityReady(config)) return run();
  const processor = config.provider === 'langfuse'
    ? new LangfuseSpanProcessor({ publicKey: config.publicKey, secretKey: config.secretKey, baseUrl: config.baseUrl, mediaUploadEnabled: false })
    : new BatchSpanProcessor(exporter(config));
  const provider = new BasicTracerProvider({ spanProcessors: [processor] });
  const tracer = provider.getTracer('agentic-ai-advisor');
  const sharedAttributes: Attributes = Object.fromEntries(Object.entries(attributes).filter(([key]) => key.startsWith('langfuse.trace.') || key === 'langfuse.session.id' || key === 'session.id'));
  const root = tracer.startSpan(name, { attributes: { 'service.name': 'agentic-ai-advisor', 'observability.provider': config.provider, ...attributes } });
  if (config.captureContent && content?.input !== undefined) setObservationContent(root, config.provider, observationType(attributes), 'input', content.input);
  try {
    const result = await active.run({ provider, tracer, context: trace.setSpan(ROOT_CONTEXT, root), captureContent: config.captureContent, sharedAttributes, backend: config.provider }, run);
    if (config.captureContent && content?.output) {
      try {
        const output = await content.output(result);
        if (output !== undefined) setObservationContent(root, config.provider, observationType(attributes), 'output', output);
      } catch { /* Trace enrichment must not affect the response. */ }
    }
    if (result && typeof result === 'object' && 'status' in result && typeof result.status === 'number' && result.status >= 400) root.setStatus({ code: SpanStatusCode.ERROR, message: 'HTTP ' + result.status });
    return result;
  } catch (error) {
    root.recordException(error instanceof Error ? error : new Error(String(error)));
    root.setStatus({ code: SpanStatusCode.ERROR });
    throw error;
  } finally {
    root.end();
    // Export is optional; ingestion failures must not break user requests.
    await provider.forceFlush().catch(() => undefined);
    await provider.shutdown().catch(() => undefined);
  }
}

export async function observe<T>(name: string, attributes: Attributes, run: () => Promise<T>, content?: { input?: unknown; output?: (result: T) => unknown }): Promise<T> {
  const current = active.getStore();
  if (!current) return run();
  const span = current.tracer.startSpan(name, { attributes: { ...current.sharedAttributes, ...attributes } }, current.context);
  if (current.captureContent && content?.input !== undefined) setObservationContent(span, current.backend, observationType(attributes), 'input', content.input);
  try {
    const result = await active.run({ ...current, context: trace.setSpan(current.context, span) }, run);
    if (current.captureContent && content?.output) setObservationContent(span, current.backend, observationType(attributes), 'output', content.output(result));
    return result;
  } catch (error) {
    span.recordException(error instanceof Error ? error : new Error(String(error)));
    span.setStatus({ code: SpanStatusCode.ERROR });
    throw error;
  } finally { span.end(); }
}

export function observeUsage(usage: { inputTokens?: number; outputTokens?: number; totalTokens?: number; costUsd?: number; latencyMs?: number; model?: string }) {
  const span = active.getStore() && trace.getSpan(active.getStore()!.context);
  if (!span) return;
  if (usage.model) span.setAttribute('gen_ai.response.model', usage.model);
  if (usage.inputTokens !== undefined) {
    span.setAttribute('gen_ai.usage.input_tokens', usage.inputTokens);
    span.setAttribute('gen_ai.usage.prompt_tokens', usage.inputTokens);
  }
  if (usage.outputTokens !== undefined) {
    span.setAttribute('gen_ai.usage.output_tokens', usage.outputTokens);
    span.setAttribute('gen_ai.usage.completion_tokens', usage.outputTokens);
  }
  if (usage.totalTokens !== undefined) span.setAttribute('gen_ai.usage.total_tokens', usage.totalTokens);
  if (usage.costUsd !== undefined) span.setAttribute('gen_ai.usage.cost_usd', usage.costUsd);
  if (usage.latencyMs !== undefined) span.setAttribute('gen_ai.response.latency_ms', usage.latencyMs);
}

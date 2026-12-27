// SPDX-License-Identifier: Apache-2.0
// Records real model and web search answers for the demo account into src/services/demo/recorded.json.
// This costs money, once per run: node --env-file=.env scripts/record-demo.mjs
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createJiti } from 'jiti';

const jiti = createJiti(import.meta.url, { alias: { '@': fileURLToPath(new URL('../src', import.meta.url)) } });
const demo = await jiti.import('../src/services/demo/scenario.ts');
const model = process.env.GEMINI_MODEL_ID || 'gemini-3.5-flash-lite';
const key = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
if (!key) throw new Error('Set GOOGLE_GENERATIVE_AI_API_KEY.');

async function ask(prompt, json = false) {
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key }, signal: AbortSignal.timeout(180_000),
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], ...(json ? { generationConfig: { responseMimeType: 'application/json' } } : {}) }),
  });
  const body = await response.json();
  if (!response.ok) throw new Error(body.error?.message || `Request failed (${response.status})`);
  const text = body.candidates?.[0]?.content?.parts?.map((part) => part.text ?? '').join('').trim();
  if (!text) throw new Error('Empty answer.');
  return text;
}

const LAYER_NAMES = ['entry and triggers', 'LLM gateway and control plane', 'agent reasoning', 'context, retrieval and memory', 'orchestration', 'tools and integration', 'enterprise context graph', 'data platform', 'security and guardrails', 'observability and evals', 'execution fabric'];
const seed = demo.advisorSnapshot();
const context = JSON.stringify({ organization: demo.ORG, context: seed.organizationContext, automations: seed.automateText, goals: seed.goalsText, constraints: seed.constraintText, useCases: seed.useCases.map((item) => item.title), capabilityMaturity_0to4: Object.fromEntries(LAYER_NAMES.map((name, index) => [name, seed.maturityLevels[index]])) });
const system = 'You are an enterprise agentic AI advisor. The organization is fictitious and this is a product demo. Answer in concise markdown with headings and tables, under 450 words. The platform assesses 11 capability layers: entry and triggers; LLM gateway and control plane; agent reasoning; context, retrieval and memory; orchestration; tools and integration; enterprise context graph; data platform; security and guardrails; observability and evals; execution fabric. Do not state money figures, savings or payback: a calculated table is added separately. Do not cite documents or URLs, and never give a rule, regulation or section number: name the obligation instead, such as supervision or recordkeeping. Use the maturity levels exactly as given. Say what a compliance team must confirm. Never recommend a consulting company.';

const QUESTIONS = {
  starter: 'Design a reusable enterprise agentic architecture, ADR recommendations, a maturity roadmap across the 11 capability layers, and a 6-stage AI SDLC plan so we can deliver the whole 10+ use-case catalog efficiently with strong ROI and FINRA/SEC compliance.',
  architecture: 'What reusable architecture and architecture decisions do you recommend?',
  roadmap: 'What are our biggest capability gaps, and what maturity roadmap closes them?',
  governance: 'Which FINRA and SEC related controls should the platform build in?',
  sdlc: 'Give a 6-stage AI SDLC plan with the evidence gate for each stage.',
  first: 'Which use case should we do first, and why?',
};

const chat = {};
for (const [id, question] of Object.entries(QUESTIONS)) {
  chat[id] = await ask(`${system}\n\nWorkspace: ${context}\n\nQuestion: ${question}`);
  console.log('recorded', id);
}

const useCases = JSON.parse(await ask(`${system}\n\nWorkspace: ${context}\n\nFor each use case in the workspace, in the same order, return JSON {"useCases":[{"title","headline","problem","signal","opportunity","steps":[3 to 5 short strings]}],"narrative":"2-4 sentences on priorities and uncertainty"}. Keep titles unchanged.`, true));
console.log('recorded portfolio');

let sources = [];
if (process.env.TAVILY_API_KEY) {
  const response = await fetch('https://api.tavily.com/search', {
    method: 'POST', headers: { Authorization: `Bearer ${process.env.TAVILY_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: 'FINRA guidance generative AI agents supervision wealth management', max_results: 4 }), signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) throw new Error(`Web search failed (${response.status})`);
  sources = (await response.json()).results.map(({ title, url, content }) => ({ title, url, content: content.slice(0, 600) }));
  console.log('recorded web search');
}

writeFileSync(new URL('../src/services/demo/recorded.json', import.meta.url), JSON.stringify({ model, recordedAt: new Date().toISOString().slice(0, 10), chat, portfolio: useCases, sources }, null, 2) + '\n');

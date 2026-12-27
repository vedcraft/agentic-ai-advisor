// SPDX-License-Identifier: Apache-2.0
// Tests that model credentials only go to their own destination.
import assert from 'node:assert/strict';
import test from 'node:test';
import { resolveChatProvider } from '../src/services/chat-provider.ts';

test('Azure-only server configuration routes chat to the configured deployment', () => {
  const result = resolveChatProvider({
    AZURE_OPENAI_API_KEY: 'azure-key',
    AZURE_OPENAI_ENDPOINT: 'https://example.openai.azure.com/',
    AZURE_OPENAI_DEPLOYMENT: 'advisor chat',
    AZURE_OPENAI_API_VERSION: '2024-10-21',
  });
  assert.equal(result.provider, 'azure-openai');
  assert.equal(result.url, 'https://example.openai.azure.com/openai/deployments/advisor%20chat/chat/completions?api-version=2024-10-21');
  assert.equal(result.headers['api-key'], 'azure-key');
  assert.equal(result.model, undefined);
});

test('existing OPENAI_MODEL_ID can name the Azure deployment', () => {
  const result = resolveChatProvider({
    AZURE_OPENAI_API_KEY: 'azure-key',
    AZURE_OPENAI_ENDPOINT: 'https://example.openai.azure.com',
    OPENAI_MODEL_ID: 'advisor-deployment',
  });
  assert.match(result.url, /deployments\/advisor-deployment\/chat\/completions/);
});

test('explicit provider selection chooses Azure when both providers are configured', () => {
  const result = resolveChatProvider({
    AI_PROVIDER: 'azure-openai', OPENAI_API_KEY: 'openai-key',
    AZURE_OPENAI_API_KEY: 'azure-key', AZURE_OPENAI_ENDPOINT: 'https://example.openai.azure.com',
    AZURE_OPENAI_DEPLOYMENT: 'advisor',
  });
  assert.equal(result.provider, 'azure-openai');
});

test('OpenAI configuration keeps the existing chat path', () => {
  const result = resolveChatProvider({ OPENAI_API_KEY: 'openai-key', OPENAI_MODEL_ID: 'gpt-4.1-mini' });
  assert.equal(result.provider, 'openai');
  assert.equal(result.model, 'gpt-4.1-mini');
  assert.equal(result.headers.Authorization, 'Bearer openai-key');
});

test('missing Azure endpoint reports the actual setup gap', () => {
  assert.throws(() => resolveChatProvider({ AZURE_OPENAI_API_KEY: 'azure-key', AZURE_OPENAI_DEPLOYMENT: 'advisor' }), /AZURE_OPENAI_ENDPOINT/);
});

test('Settings can override the server chat provider and deployment', () => {
  const result = resolveChatProvider({ OPENAI_API_KEY: 'server-openai' }, 'session-azure', { provider: 'azure-openai', modelId: 'advisor-deployment', endpoint: 'https://example.openai.azure.com' });
  assert.equal(result.provider, 'azure-openai');
  assert.match(result.url, /deployments\/advisor-deployment\/chat\/completions/);
  assert.equal(result.headers['api-key'], 'session-azure');
});

test('Gemini Settings resolve without an OpenAI key', () => {
  const result = resolveChatProvider({}, 'session-gemini', { provider: 'gemini', modelId: 'gemini-2.5-flash' });
  assert.equal(result.provider, 'gemini');
  assert.match(result.url, /gemini-2\.5-flash:generateContent/);
});

test('Bedrock resolves a selected Anthropic model with server AWS credentials', () => {
  const result = resolveChatProvider({ AWS_REGION: 'us-east-1', AWS_ACCESS_KEY_ID: 'access', AWS_SECRET_ACCESS_KEY: 'secret' }, '', { provider: 'bedrock', modelId: 'anthropic.claude-opus-4-1-20250805-v1:0' });
  assert.equal(result.provider, 'bedrock');
  assert.equal(result.model, 'anthropic.claude-opus-4-1-20250805-v1:0');
});

test('Bedrock session key and region can be set in Settings', () => {
  const result = resolveChatProvider({}, 'bedrock-token', { provider: 'bedrock', modelId: 'us.anthropic.claude-opus-4-1-20250805-v1:0', region: 'us-west-2' });
  assert.equal(result.provider, 'bedrock');
  assert.match(result.url, /us-west-2/);
});

test('a deployment key uses the deployment endpoint', () => {
  const result = resolveChatProvider({
    AZURE_OPENAI_API_KEY: 'fixture',
    AZURE_OPENAI_ENDPOINT: 'https://deployment.example',
    AZURE_OPENAI_DEPLOYMENT: 'advisor',
  }, '', { endpoint: 'https://session.example' });
  assert.equal(new URL(result.url).origin, 'https://deployment.example');
});

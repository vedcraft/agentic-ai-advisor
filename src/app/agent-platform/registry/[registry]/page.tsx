// SPDX-License-Identifier: Apache-2.0
// Route "/agent-platform/registry/[registry]": illustrative agent, MCP, skills or prompt registry.
import { notFound } from 'next/navigation';
import { PromptRegistry } from '@/components/agent-platform/PromptRegistry';
import { RegistryIllustration, type RegistryKind } from '@/components/agent-platform/RegistryIllustration';

const registryKinds: RegistryKind[] = ['agents', 'mcp', 'skills'];

export default async function RegistryPage({ params }: { params: Promise<{ registry: string }> }) {
  const { registry } = await params;
  if (registry === 'prompts') return <PromptRegistry />;
  if (!registryKinds.includes(registry as RegistryKind)) notFound();
  return <RegistryIllustration kind={registry as RegistryKind} />;
}

'use client';

import { SharedKeyNotice } from '@/components/layout/SharedKeyNotice';
import { useModelSettingsStore } from '@/store/model-settings-store';

export function ModelSetupBanner() {
  const needsModel = useModelSettingsStore((settings) => settings.loaded && !settings.configured && !settings.credential);
  const openSettings = useModelSettingsStore((settings) => settings.openSettings);
  if (!needsModel) return <SharedKeyNotice className="mt-8" />;
  return <section role="status" className="mt-8 rounded-2xl border-2 border-[var(--color-primary)] bg-[var(--color-primary-bg)] p-5">
    <h2 className="font-[family-name:var(--font-heading)] text-base font-semibold">Set up your AI model to use the Copilot and recommendations</h2>
    <p className="mt-2 text-sm leading-6">No AI key is set. Choose OpenAI, Azure OpenAI, Google Gemini, Amazon Bedrock, Groq or OpenRouter and add your key.</p>
    <button type="button" aria-haspopup="dialog" onClick={openSettings} className="mt-3 rounded-lg bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-white">Open Settings</button>
    <p className="mt-3 text-xs leading-5 text-[var(--color-text-secondary)]"><strong>How your key is handled:</strong> it is held only in this page’s memory, not in browser storage, cookies or our database. It is sent to this app’s server with your AI requests, only to call your chosen provider. Reloading, closing the tab or opening a saved workspace clears it.</p>
  </section>;
}

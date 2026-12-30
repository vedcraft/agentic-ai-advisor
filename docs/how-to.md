# How to make common changes

Recipes for the changes contributors make most often. Paths are relative to the repository root.

## Read this first: saved data

Users' workspaces are saved in the browser and, optionally, in the database. Several choices are stored **by position in a list**, so editing a catalog can silently change what someone already chose.

| Data | Stored as | Safe | Unsafe |
| --- | --- | --- | --- |
| ADRs (`src/data/adrs.ts`) | ADR position → option position | Append ADRs or options at the end; edit wording | Reorder, insert or remove |
| Capability layers (`src/data/layers.ts`) | layer position → level, and option position | Edit wording; append options | Reorder or remove layers or options |
| Maturity checklist (`src/data/maturity-checklist.ts`) | layer number → level and position of each ticked statement | Edit wording without changing the meaning; append a statement to a level (this can lower saved results) | Reorder or remove statements |
| Extra orchestration frameworks (layer 05) | `extraFrameworks`: option positions | Append options | Reorder or remove options |
| Memory types (`src/data/memory.ts`) | type `id` → option position | Append options | Rename ids; reorder options |
| Sandbox catalog (`src/data/sandboxes.ts`) | sandbox `id` | Add, reorder or edit options | Rename ids |
| Architecture layers (`src/data/architecture-layers.ts`) | layer `num` + option `id` | Add options; change labels | Rename `num` or `id` |

## Edit text or catalog content

| What you see | File |
| --- | --- |
| Reference use cases | `src/data/use-cases.ts` |
| Capability layers and vendor options | `src/data/layers.ts` |
| Architecture decision records | `src/data/adrs.ts` |
| Architecture layers and options | `src/data/architecture-layers.ts` |
| Agent sandbox options | `src/data/sandboxes.ts` |
| Platforms and framework radar | `src/data/platforms.ts` |
| Industry presets and dropdown choices | `src/data/presets.ts` |
| Intake preset choices | `src/components/layout/HybridChoiceField.tsx` |
| Guided journey step text | `src/services/journey.ts` |

## Add an architecture decision record

Append an entry to the end of `ADRS`, following the shape of the one before it. `defaultChoice` is the preselected option position. Older saved workspaces show the new ADR as open. To show it in the architecture diagram, add its `num` to a layer's `adrRefs`. Then update the ADR count in `README.md`.

## Change or add an app prompt

Edit the template in `src/services/prompts.ts`. To add a placeholder, declare it in the slot and pass its value where the route calls `renderPrompt`; TypeScript reports a missing value. Mark it `required` if the route depends on it. That makes earlier user edits without it invalid, so they fall back to the default until the user fixes them.

To add a sample to the Approved Prompt Registry, edit `src/data/prompt-registry.ts`, using only the placeholders of its `slot`. Leave out `slot` for a reference prompt that this app does not use; it cannot be pinned. Run `node --test --experimental-strip-types tests/prompts.test.ts`.

## Change the financial model

Formulas are in `src/services/calculations.ts`. The ambition and confidence multipliers exist both there (used by the formulas) and in `src/data/presets.ts`; change both. Assumption ranges appear in `src/components/layout/AssumptionsStrip.tsx` and `src/store/assumption-fields.ts`.

## Add a field to the advisor workspace

1. Add it to `AppState` in `src/types/index.ts`.
2. In `src/store/advisor-store.ts`, set its initial value, set the same value in `resetForNewWorkspace`, and add a setter.
3. Add its name to `snapshot()` in `src/components/layout/WorkspacePersistence.tsx`, or it is lost on reload.
4. If users can edit it, add it to `ADVISOR_FIELDS` in `src/app/api/workspaces/[workspaceId]/route.ts`.
5. If it shapes the generated portfolio, include it in the recommendation request from `IntakeWizard.tsx`.

No database migration is needed: the whole snapshot is one JSON document. Workspaces saved earlier do not have the field, so keep a sensible default.

## Add a workspace tab

1. Add the id to `TabId` in `src/types/index.ts`.
2. Create the component in `src/components/tabs/`.
3. Render it in `src/components/layout/AdvisorShell.tsx`.
4. Add it to `TABS` in `Header.tsx`, and to `tabs` in `src/app/workspace/page.tsx` so `?tab=` works.
5. If it lists items at the side, add a branch in `Sidebar.tsx`.
6. To offer it from the assistant panel, add it to `tabs` in `AdvisorCopilot.tsx`.

## Let the assistant fill a form

Call `useScreenFields()` in the screen with each field's `id`, `label`, current `value`, allowed `options` or `min`/`max`, and `set`. See `src/components/dark-factory/DarkFactoryControlsStep.tsx`. The user approves every change before it is applied.

## Add an API route

Create `src/app/api/<area>/<name>/route.ts`. `src/proxy.ts` already requires sign-in and accepted terms for it.

```ts
// SPDX-License-Identifier: Apache-2.0
// /api/advisor/example: what it does.
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { withSavedKeys } from '@/services/saved-keys';

export const runtime = 'nodejs';
const bodySchema = z.object({ text: z.string().max(5000) });

async function handlePost(request: NextRequest) {
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  return NextResponse.json({ length: parsed.data.text.length });
}

export const POST = withSavedKeys(handlePost);
```

- Wrap every route that reads user credentials or makes a paid call in `withSavedKeys`. It fills in saved keys and switches on demo mode.
- A new kind of paid call must check `isDemo()` (`src/services/demo/context.ts`) and return simulated data.
- Never send a server key to an address chosen by the browser.
- Do not return secrets or provider error details that contain them.
- To send a user's keys from the browser, use `sessionAiKeyHeaders()` with a scope in `src/services/session-ai-keys.ts`.

## Add a provider

**Decision model:** add an entry to `DECISION_PROVIDERS` in `src/services/decision-providers.ts`. Add request handling in `decision-model.ts` only if its wire format differs.

**Web search:** add it to `WEB_SEARCH_PROVIDERS` and `ADAPTERS` in `src/services/web-search.ts`, to `CONNECTIONS` in `connections.ts`, to the settings in `src/store/model-settings-store.ts`, and to the `chat` and `factory-chat` scopes in `session-ai-keys.ts`. Also check `provider-config.ts` and the two status routes.

**Model:** start with `PortfolioProvider` in `src/services/provider-config.ts`, then `chat-provider.ts`, `generate-text.ts`, the chat route's `agentModel`, the `pod-run` request schema and `ModelSettingsPanel.tsx`. Extend `tests/chat-provider.test.ts`.

For every provider also update `.env.example`, `docs/wiki/Configuration.md` and `THIRD_PARTY_PROVIDERS` in `src/lib/legal.ts`. A new recipient of user data means bumping `TERMS_VERSION`.

## Change the database schema

Add `migrations/NNNN_description.sql` with the next number. See [migrations/README.md](../migrations/README.md).

## Change the look

Colors and fonts are CSS variables in `src/app/globals.css`, with a dark theme. Use the variables instead of literal colors. [DESIGN.md](../DESIGN.md) describes the visual system. Diagram exports need literal colors: see `HEX` in `src/services/architecture-export.ts`.

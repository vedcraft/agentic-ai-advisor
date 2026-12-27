# Graph Report - agentic-ai-advisor  (2026-12-26)

## Corpus Check
- 215 files · ~142,890 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 1576 nodes · 3435 edges · 101 communities (70 shown, 31 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 28 edges (avg confidence: 0.53)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a1129212`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- enterprise-context-graph.ts
- typesafe-advisor.ts
- mock.ts
- env
- MemoryArchitectureBuilder.tsx
- properties
- calculations.ts
- Coding agent instructions
- GeneratedArchitectureDiagram.tsx
- advisor/chat/route.ts
- dependencies
- observability.ts
- useAdvisorStore
- types/index.ts
- PrioritizationMatrix.tsx
- Configuration
- IntakeWizard.tsx
- AdvisorCopilot.tsx
- CopilotThread.tsx
- steps
- MaturitySunburst.tsx
- steps
- advisor-memory.ts
- compilerOptions
- components.json
- layout.tsx
- FactoryPodDemo.tsx
- account-data.ts
- Agentic AI Advisor (for Engineering Leaders)
- organization-context/route.ts
- typesafe-opportunities.ts
- sessionAiKeyHeaders
- workflow-advisor-recommendation.schema.json
- GovernanceDeepDive.tsx
- saved-keys/route.ts
- devDependencies
- provider-config.ts
- DarkFactoryControlsStep.tsx
- required
- model-settings-store.ts
- AdvisorRequest
- $defs
- enum
- @ai-sdk/azure
- decision-model.ts
- journey-state.ts
- ModelSettingsPanel.tsx
- assumptionNotes
- vercel.json
- StackDetail.tsx
- ADRWorkspace.tsx
- auth0
- next.config.ts
- postcss.config.mjs
- updates
- priorityMatches
- wiki/README.md
- discovery
- saved-keys.ts
- @opentelemetry/api
- react-dom
- zustand
- Vedcraft Agentic AI Advisor
- enum
- getDecisionModelConfig
- suggestedPlan
- properties
- record-demo.mjs
- @ai-sdk/openai
- Security Policy
- recommend/route.ts
- chat-budget.test.ts
- @copilotkit/react-core
- web-search.ts
- @opentelemetry/exporter-trace-otlp-http
- DarkFactoryCharterStep.tsx
- TypeSafeDecisionTrace.tsx
- ai
- intake-normalize/route.ts
- eslint.config.mjs
- @langfuse/tracing
- @auth0/nextjs-auth0
- class-variance-authority
- clsx
- @neondatabase/serverless
- next
- react-markdown
- recharts
- remark-gfm
- tailwind-merge
- @typesafe-ai/sdk
- mem0ai
- ref:stylesheet:src/app/globals.css
- ref_node_assert
- @ai-sdk/amazon-bedrock
- @modelcontextprotocol/sdk
- neo4j-driver
- @opentelemetry/sdk-trace-base
- zod
- steps

## God Nodes (most connected - your core abstractions)
1. `useAdvisorStore` - 53 edges
2. `sessionAiKeyHeaders()` - 33 edges
3. `handlePost()` - 30 edges
4. `useModelSettingsStore` - 27 edges
5. `accountStorageKey()` - 25 edges
6. `observeRequest()` - 23 edges
7. `getDecisionModelConfig()` - 21 edges
8. `isDemo()` - 21 edges
9. `useScreenFields()` - 19 edges
10. `scopedId()` - 18 edges

## Surprising Connections (you probably didn't know these)
- `queryEnterpriseContextGraph()` --references--> `falkordb`  [EXTRACTED]
  src/services/enterprise-context-graph.ts → package.json
- `ChartContainer()` --references--> `react`  [EXTRACTED]
  src/components/ui/chart.tsx → package.json
- `ChartTooltipContent()` --references--> `react`  [EXTRACTED]
  src/components/ui/chart.tsx → package.json
- `useChart()` --references--> `react`  [EXTRACTED]
  src/components/ui/chart.tsx → package.json
- `connectGraphMcp()` --references--> `client`  [EXTRACTED]
  src/services/enterprise-context-graph.ts → scripts/migrate.mjs

## Import Cycles
- None detected.

## Communities (101 total, 31 thin omitted)

### Community 0 - "enterprise-context-graph.ts"
Cohesion: 0.14
Nodes (26): client, dynamic, GET, getRequest(), runtime, demo, connectGraphMcp(), graphConfig (+18 more)

### Community 1 - "typesafe-advisor.ts"
Cohesion: 0.17
Nodes (14): DecisionModelId, AdvisorJudgments, applyTypeSafePortfolioRanking(), buildTypeSafeQuestions(), CandidateJudgment, candidateKey(), candidateState(), evaluateAdvisorWithTypeSafe() (+6 more)

### Community 2 - "mock.ts"
Cohesion: 0.06
Nodes (62): handlePost(), POST, postRequest(), GET(), kind(), PUT(), runtime, ADVISOR_FIELDS (+54 more)

### Community 3 - "env"
Cohesion: 0.07
Nodes (27): concurrency, cancel-in-progress, group, APP_BASE_URL, AUTH0_CLIENT_ID, AUTH0_CLIENT_SECRET, AUTH0_DOMAIN, AUTH0_SECRET (+19 more)

### Community 4 - "MemoryArchitectureBuilder.tsx"
Cohesion: 0.12
Nodes (25): registryKinds, BuildingBlock, BuildingBlockCard(), BuildingBlockGroup, EnterpriseAgentPlatform(), groups, operatingFlow, RegistryConfig (+17 more)

### Community 5 - "properties"
Cohesion: 0.04
Nodes (47): properties, $ref, maxLength, minLength, type, $ref, $ref, maxLength (+39 more)

### Community 6 - "calculations.ts"
Cohesion: 0.18
Nodes (23): Header(), TABS, Sidebar(), SidebarItem, BusinessCaseDetail(), BusinessCaseTable(), BusinessCaseWorkspaceProps, ExecSummary() (+15 more)

### Community 7 - "Coding agent instructions"
Cohesion: 0.06
Nodes (31): Authentication and configuration, Before finishing, Coding agent instructions, graphify, Next.js upgrade reminders, Project overview, Repository conventions, This is NOT the Next.js you know (+23 more)

### Community 8 - "GeneratedArchitectureDiagram.tsx"
Cohesion: 0.14
Nodes (22): ArchitectureBand(), ArchitectureBandProps, ArchitectureDetail(), ArchitectureDiagram(), ArchitectureGapPanel(), BillOfMaterials(), ArchitectureFlow(), PLANES (+14 more)

### Community 9 - "advisor/chat/route.ts"
Cohesion: 0.13
Nodes (27): agentModel(), ChatBody, CLIENT_TOOLS, Envelope, handlePost(), Message, ModelSettings, parse() (+19 more)

### Community 10 - "dependencies"
Cohesion: 0.22
Nodes (9): @ag-ui/client, @copilotkit/runtime, falkordb, @langfuse/otel, dependencies, @ag-ui/client, @copilotkit/runtime, falkordb (+1 more)

### Community 11 - "observability.ts"
Cohesion: 0.15
Nodes (18): ref_node_async_hooks, bodySchema, handlePost(), POST, postRequest(), runtime, active, ActiveTrace (+10 more)

### Community 12 - "useAdvisorStore"
Cohesion: 0.14
Nodes (19): tabs, AdvisorShell(), GuidedJourney(), IntakeWizard(), formatLabel(), formatScalar(), TechnicalDetailsPanel(), VisualValue() (+11 more)

### Community 13 - "types/index.ts"
Cohesion: 0.07
Nodes (37): MEMORY_TYPES, REFERENCE_USE_CASES, USE_CASES, applyReferenceFallback(), presentRecommendationError(), recommendationFailed(), recommendationStarted(), recommendationSucceeded() (+29 more)

### Community 14 - "PrioritizationMatrix.tsx"
Cohesion: 0.13
Nodes (20): react, react, AXIS_LABEL, AXIS_VALUE, BUBBLE_SIZE, BubbleShape(), jitter(), MatrixPoint (+12 more)

### Community 15 - "Configuration"
Cohesion: 0.06
Nodes (35): Advisor workflow, API boundaries, Architecture, Authentication and account ownership, Further reading, Integrations, Main runtime paths, Runtime overview (+27 more)

### Community 16 - "IntakeWizard.tsx"
Cohesion: 0.11
Nodes (18): AssumptionsStrip(), AUTOMATION_OPTIONS, Choice, CONSTRAINT_OPTIONS, HybridChoiceField(), OUTCOME_OPTIONS, SCOPE_OPTIONS, SliderField() (+10 more)

### Community 17 - "AdvisorCopilot.tsx"
Cohesion: 0.07
Nodes (43): public_vedcraft_logo, journeys, LoginPage(), safeReturnTo(), CopilotThread(), SearchToggles(), ModelSetupBanner(), AdrApproval (+35 more)

### Community 18 - "CopilotThread.tsx"
Cohesion: 0.07
Nodes (32): abortRequest(), awaitingApproval(), Chat(), CopilotThreadProps, latestTurn(), readable(), Request, show() (+24 more)

### Community 19 - "steps"
Cohesion: 0.06
Nodes (33): name, permissions, runs-on, steps, strategy, build-mode, language, jobs (+25 more)

### Community 20 - "MaturitySunburst.tsx"
Cohesion: 0.15
Nodes (19): arcPath(), averageForLayers(), buildGeometry(), DARK_FACTORY_CAPABILITIES, DARK_FACTORY_STEPS, DomainArc, DomainDef, DOMAINS (+11 more)

### Community 21 - "steps"
Cohesion: 0.10
Nodes (20): runs-on, steps, jobs, build-and-publish-wiki, name, on, push, workflow_dispatch (+12 more)

### Community 22 - "advisor-memory.ts"
Cohesion: 0.16
Nodes (24): GET, getRequest(), POST, postRequest(), PUT, putRequest(), runtime, GET (+16 more)

### Community 23 - "compilerOptions"
Cohesion: 0.07
Nodes (29): dom, dom.iterable, esnext, **/*.mts, .next/dev/types/**/*.ts, next-env.d.ts, .next/types/**/*.ts, node_modules (+21 more)

### Community 24 - "components.json"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 25 - "layout.tsx"
Cohesion: 0.10
Nodes (28): POST(), runtime, inter, jetbrainsMono, metadata, RootLayout(), spaceGrotesk, metadata (+20 more)

### Community 26 - "FactoryPodDemo.tsx"
Cohesion: 0.12
Nodes (13): CopilotThread, DarkFactoryCopilot(), Message, DemoState, departments, OrgUnit, Persona, Pod (+5 more)

### Community 27 - "account-data.ts"
Cohesion: 0.21
Nodes (22): ref_node_crypto, DELETE(), handle(), POST(), runtime, scopedId(), Account, databases() (+14 more)

### Community 28 - "Agentic AI Advisor (for Engineering Leaders)"
Cohesion: 0.11
Nodes (17): About, Agentic AI Advisor (for Engineering Leaders), AI Agent Assistant & Integrations, AI Software Factory, Core Application, Data & Memory, Enterprise Control Plane Blueprint, Enterprise Reference Architecture Formulation (+9 more)

### Community 29 - "organization-context/route.ts"
Cohesion: 0.17
Nodes (13): handlePost(), maxDuration, POST, postRequest(), requestSchema, runtime, mockSearchFetch, OrganizationResearchResult (+5 more)

### Community 30 - "typesafe-opportunities.ts"
Cohesion: 0.16
Nodes (16): AgentSearchCandidate, findPortfolioReviewCases(), FIT_LEVELS, fragments(), IntakeGroup, IntakeNormalizationInput, IntakeNormalizationResult, IntakeOption (+8 more)

### Community 31 - "sessionAiKeyHeaders"
Cohesion: 0.19
Nodes (17): metadata, FactoryPodDemo(), Workspace, WorkspaceManager(), hasPendingSave(), pendingKey(), SavedWorkspace, saveRemote() (+9 more)

### Community 32 - "workflow-advisor-recommendation.schema.json"
Cohesion: 0.17
Nodes (11): additionalProperties, description, $id, required, $schema, title, type, narrative (+3 more)

### Community 33 - "GovernanceDeepDive.tsx"
Cohesion: 0.22
Nodes (7): awsPractices, googleCapabilities, GovernanceDeepDive(), identities, lifecycle, pillars, toolkit

### Community 34 - "saved-keys/route.ts"
Cohesion: 0.20
Nodes (17): ref_server_only, GET(), runtime, savedKeys(), connection(), PUT(), requestSchema, runtime (+9 more)

### Community 35 - "devDependencies"
Cohesion: 0.06
Nodes (32): eslint, eslint-config-next, jiti, devDependencies, eslint, eslint-config-next, jiti, tailwindcss (+24 more)

### Community 36 - "provider-config.ts"
Cohesion: 0.15
Nodes (28): ref_node_child_process, ref_node_os, ref_node_path, GET(), handlePost(), handlePost(), POST, postRequest() (+20 more)

### Community 37 - "DarkFactoryControlsStep.tsx"
Cohesion: 0.12
Nodes (17): ArtifactHandoff(), Stage, stageNames, DarkFactoryCharterStep(), DarkFactoryControlsStep(), guardrailOptions, steps, content (+9 more)

### Community 38 - "required"
Cohesion: 0.12
Nodes (16): required, businessValue, dept, discovery, feasibility, headline, investBase, kind (+8 more)

### Community 39 - "model-settings-store.ts"
Cohesion: 0.25
Nodes (18): SettingsForm(), CONNECTION_IDS, destinationFields(), enteredSecrets(), rowKey(), applySavedKeys(), createSettingsDraft(), draftWithSavedKeys() (+10 more)

### Community 40 - "AdvisorRequest"
Cohesion: 0.43
Nodes (3): AdvisorApiService, AdvisorRequest, AdvisorResponse

### Community 41 - "$defs"
Cohesion: 0.22
Nodes (9): type, allOf, unevaluatedProperties, $defs, baseUseCase, costUseCase, revenueUseCase, allOf (+1 more)

### Community 42 - "enum"
Cohesion: 0.33
Nodes (6): priorityRating, enum, type, High, Low, Medium

### Community 44 - "decision-model.ts"
Cohesion: 0.19
Nodes (17): createDecisionModel(), destination(), DECISION_PROVIDERS, DecisionModelConfig, defaultDecisionProvider(), Env, fromOpenAiDecisions(), isDecisionModelId() (+9 more)

### Community 45 - "journey-state.ts"
Cohesion: 0.16
Nodes (23): JourneyPersistence(), decodeJourneyPersistence(), encodeJourneyPersistence(), JOURNEY_STEPS, JOURNEY_STORAGE_KEY, JourneyPersistence, journeyStepToTab(), nextJourneyStep() (+15 more)

### Community 46 - "ModelSettingsPanel.tsx"
Cohesion: 0.09
Nodes (30): KeyStorageSection(), label(), Props, Credential, graphLabels, IntegrationKey, integrations, providerLabels (+22 more)

### Community 47 - "assumptionNotes"
Cohesion: 0.13
Nodes (15): maxItems, minItems, type, uniqueItems, properties, enum, type, assumptionNotes (+7 more)

### Community 48 - "vercel.json"
Cohesion: 0.50
Nodes (3): buildCommand, framework, $schema

### Community 49 - "StackDetail.tsx"
Cohesion: 0.13
Nodes (12): CELL_MAP, EfficiencyFramework(), FrameworkCell, getVendorClass(), PILLAR_LABELS, TIER_LABELS, VENDOR_COLORS, RING_CONFIG (+4 more)

### Community 50 - "ADRWorkspace.tsx"
Cohesion: 0.12
Nodes (16): AdrApproval(), find(), parameters, ADRDetail(), EFFORT_CONFIG, IMPACT_CONFIG, ADRWorkspace(), IMPACT_STYLE (+8 more)

### Community 51 - "auth0"
Cohesion: 0.50
Nodes (3): npx, auth0, @auth0/auth0-mcp-server

### Community 54 - "updates"
Cohesion: 0.13
Nodes (14): patterns, actions, minor-and-patch, dependency-name, update-types, update-types, interval, updates (+6 more)

### Community 55 - "priorityMatches"
Cohesion: 0.25
Nodes (11): items, maxLength, minLength, type, items, maxItems, type, uniqueItems (+3 more)

### Community 57 - "discovery"
Cohesion: 0.25
Nodes (8): discovery, additionalProperties, required, type, assumptionNotes, origin, priorityMatches, rationale

### Community 58 - "saved-keys.ts"
Cohesion: 0.22
Nodes (16): headerNames(), isConnectionId(), runAsDemo(), context(), decrypt(), encrypt(), fillSavedKeys(), load() (+8 more)

### Community 62 - "Vedcraft Agentic AI Advisor"
Cohesion: 0.17
Nodes (11): Colors, Components, Do's and Don'ts, Elevation & Depth, Layout, Motion & Micro-interaction, Overview, Shapes (+3 more)

### Community 63 - "enum"
Cohesion: 0.25
Nodes (8): valueArea, enum, type, Business growth, Customer experience, Marketing, Productivity, Security

### Community 64 - "getDecisionModelConfig"
Cohesion: 0.22
Nodes (12): bodySchema, handlePost(), POST, postRequest(), runtime, bodySchema, handlePost(), POST (+4 more)

### Community 65 - "suggestedPlan"
Cohesion: 0.29
Nodes (7): const, suggestedPlan, contains, maxItems, minContains, minItems, type

### Community 66 - "properties"
Cohesion: 0.15
Nodes (13): oneOf, maxLength, minLength, type, properties, narrative, schemaVersion, useCases (+5 more)

### Community 67 - "record-demo.mjs"
Cohesion: 0.13
Nodes (12): ref_node_fs, directory, parsed, url, chat, context, jiti, LAYER_NAMES (+4 more)

### Community 69 - "Security Policy"
Cohesion: 0.40
Nodes (4): Reporting a Vulnerability, Security Policy, Supported Versions, What to expect

### Community 70 - "recommend/route.ts"
Cohesion: 0.19
Nodes (11): areas, fraction(), investment(), normalize(), POST, postRequest(), rating(), ratings (+3 more)

### Community 71 - "chat-budget.test.ts"
Cohesion: 0.27
Nodes (7): ref_node_test, boundedHistory(), COMMON, cut(), relevantDecisions(), size(), textOf()

### Community 73 - "web-search.ts"
Cohesion: 0.22
Nodes (7): dynamic, runtime, Adapter, ADAPTERS, Hit, WEB_SEARCH_PROVIDERS, WebPage

### Community 75 - "DarkFactoryCharterStep.tsx"
Cohesion: 0.22
Nodes (6): AutonomyLevel, autonomyOptions, constraintOptions, scopeOptions, APP_BASE_PATH, appPath()

### Community 76 - "TypeSafeDecisionTrace.tsx"
Cohesion: 0.29
Nodes (7): DecisionTrace(), formatCost(), formatLatency(), percent(), providerLabel(), whole, DecisionTrace

### Community 78 - "intake-normalize/route.ts"
Cohesion: 0.29
Nodes (7): bodySchema, group, handlePost(), option, POST, postRequest(), runtime

### Community 100 - "steps"
Cohesion: 0.40
Nodes (5): steps, maxItems, minItems, type, uniqueItems

## Knowledge Gaps
- **602 isolated node(s):** `npx`, `@auth0/auth0-mcp-server`, `$schema`, `style`, `rsc` (+597 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **31 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `dependencies` connect `dependencies` to `PrioritizationMatrix.tsx`, `devDependencies`, `@ai-sdk/azure`, `@opentelemetry/api`, `react-dom`, `zustand`, `@ai-sdk/openai`, `@copilotkit/react-core`, `@opentelemetry/exporter-trace-otlp-http`, `ai`, `@langfuse/tracing`, `@auth0/nextjs-auth0`, `class-variance-authority`, `clsx`, `@neondatabase/serverless`, `next`, `react-markdown`, `recharts`, `remark-gfm`, `tailwind-merge`, `@typesafe-ai/sdk`, `mem0ai`, `@ai-sdk/amazon-bedrock`, `@modelcontextprotocol/sdk`, `neo4j-driver`, `@opentelemetry/sdk-trace-base`, `zod`?**
  _High betweenness centrality (0.085) - this node is a cross-community bridge._
- **Why does `queryEnterpriseContextGraph()` connect `enterprise-context-graph.ts` to `advisor/chat/route.ts`, `dependencies`?**
  _High betweenness centrality (0.045) - this node is a cross-community bridge._
- **Why does `falkordb` connect `dependencies` to `enterprise-context-graph.ts`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._
- **What connects `npx`, `@auth0/auth0-mcp-server`, `$schema` to the rest of the system?**
  _602 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `enterprise-context-graph.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.13793103448275862 - nodes in this community are weakly interconnected._
- **Should `mock.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05997778600518327 - nodes in this community are weakly interconnected._
- **Should `env` be split into smaller, more focused modules?**
  _Cohesion score 0.07142857142857142 - nodes in this community are weakly interconnected._
# Graph Report - agentic-ai-advisor  (2026-12-26)

## Corpus Check
- 216 files · ~147,297 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 1588 nodes · 3467 edges · 96 communities (65 shown, 31 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 28 edges (avg confidence: 0.53)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `6a25e230`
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
- dark-factory-store.ts
- compilerOptions
- components.json
- layout.tsx
- FactoryPodDemo.tsx
- advisor-store.ts
- Agentic AI Advisor (for Engineering Leaders)
- organization-context/route.ts
- typesafe-opportunities.ts
- sessionAiKeyHeaders
- workflow-advisor-recommendation.schema.json
- GovernanceDeepDive.tsx
- getDecisionModelConfig
- devDependencies
- provider-config.ts
- DarkFactoryJourneyStep.tsx
- required
- pod-run/route.ts
- @ag-ui/client
- enum
- decision-model.ts
- journey-state.ts
- saved-keys.ts
- properties
- vercel.json
- ADRWorkspace.tsx
- auth0
- next.config.ts
- postcss.config.mjs
- updates
- steps
- wiki/README.md
- discovery
- advisor-memory.ts
- @opentelemetry/api
- react-dom
- zustand
- Vedcraft Agentic AI Advisor
- $defs
- assumptionNotes
- suggestedPlan
- useCases
- Security Policy
- recommend/route.ts
- chat-budget.test.ts
- @copilotkit/react-core
- @opentelemetry/exporter-trace-otlp-http
- DarkFactoryCharterStep.tsx
- TypeSafeDecisionTrace.tsx
- ai
- EfficiencyFramework.tsx
- eslint.config.mjs
- @langfuse/tracing
- @auth0/nextjs-auth0
- class-variance-authority
- architecture-fit/route.ts
- @neondatabase/serverless
- next
- react-markdown
- recharts
- remark-gfm
- @typesafe-ai/sdk
- mem0ai
- ref:stylesheet:src/app/globals.css
- ref_node_assert
- @ai-sdk/amazon-bedrock
- @modelcontextprotocol/sdk
- neo4j-driver
- @opentelemetry/sdk-trace-base
- zod
- @ai-sdk/azure
- @ai-sdk/openai
- clsx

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

## Communities (96 total, 31 thin omitted)

### Community 0 - "enterprise-context-graph.ts"
Cohesion: 0.08
Nodes (36): ref_node_fs, client, directory, parsed, url, chat, context, jiti (+28 more)

### Community 1 - "typesafe-advisor.ts"
Cohesion: 0.17
Nodes (14): DecisionModelId, AdvisorJudgments, applyTypeSafePortfolioRanking(), buildTypeSafeQuestions(), CandidateJudgment, candidateKey(), candidateState(), evaluateAdvisorWithTypeSafe() (+6 more)

### Community 2 - "mock.ts"
Cohesion: 0.06
Nodes (69): ref_node_crypto, ref_server_only, DELETE(), handle(), POST(), runtime, GET(), kind() (+61 more)

### Community 3 - "env"
Cohesion: 0.07
Nodes (27): concurrency, cancel-in-progress, group, APP_BASE_URL, AUTH0_CLIENT_ID, AUTH0_CLIENT_SECRET, AUTH0_DOMAIN, AUTH0_SECRET (+19 more)

### Community 4 - "MemoryArchitectureBuilder.tsx"
Cohesion: 0.11
Nodes (27): registryKinds, BuildingBlock, BuildingBlockCard(), BuildingBlockGroup, EnterpriseAgentPlatform(), groups, operatingFlow, RegistryConfig (+19 more)

### Community 5 - "properties"
Cohesion: 0.04
Nodes (47): properties, $ref, maxLength, minLength, type, $ref, $ref, maxLength (+39 more)

### Community 6 - "calculations.ts"
Cohesion: 0.17
Nodes (24): Header(), TABS, Sidebar(), SidebarItem, BusinessCaseDetail(), BusinessCaseTable(), BusinessCaseWorkspaceProps, ExecSummary() (+16 more)

### Community 7 - "Coding agent instructions"
Cohesion: 0.06
Nodes (31): Authentication and configuration, Before finishing, Coding agent instructions, graphify, Next.js upgrade reminders, Project overview, Repository conventions, This is NOT the Next.js you know (+23 more)

### Community 8 - "GeneratedArchitectureDiagram.tsx"
Cohesion: 0.10
Nodes (34): ArchitectureBand(), ArchitectureBandProps, ArchitectureDetail(), ArchitectureDiagram(), ArchitectureGapPanel(), BillOfMaterials(), ArchitectureFlow(), download() (+26 more)

### Community 9 - "advisor/chat/route.ts"
Cohesion: 0.11
Nodes (30): agentModel(), ChatBody, CLIENT_TOOLS, Envelope, handlePost(), Message, ModelSettings, parse() (+22 more)

### Community 10 - "dependencies"
Cohesion: 0.22
Nodes (9): @copilotkit/runtime, falkordb, @langfuse/otel, dependencies, @copilotkit/runtime, falkordb, @langfuse/otel, tailwind-merge (+1 more)

### Community 11 - "observability.ts"
Cohesion: 0.26
Nodes (11): active, ActiveTrace, exporter(), limitedContent(), observabilityConfig, ObservabilityProvider, observabilityReady(), observationType() (+3 more)

### Community 12 - "useAdvisorStore"
Cohesion: 0.11
Nodes (22): tabs, AdvisorShell(), AssumptionsStrip(), GuidedJourney(), IntakeWizard(), formatLabel(), formatScalar(), TechnicalDetailsPanel() (+14 more)

### Community 13 - "types/index.ts"
Cohesion: 0.06
Nodes (29): ENTERPRISE_PLATFORMS, FRAMEWORK_RADAR, AdvisorApiService, ADR, ADRStatus, AdvisorGenerationRequest, AdvisorRequest, AdvisorResponse (+21 more)

### Community 14 - "PrioritizationMatrix.tsx"
Cohesion: 0.13
Nodes (20): react, react, AXIS_LABEL, AXIS_VALUE, BUBBLE_SIZE, BubbleShape(), jitter(), MatrixPoint (+12 more)

### Community 15 - "Configuration"
Cohesion: 0.06
Nodes (35): Advisor workflow, API boundaries, Architecture, Authentication and account ownership, Further reading, Integrations, Main runtime paths, Runtime overview (+27 more)

### Community 16 - "IntakeWizard.tsx"
Cohesion: 0.13
Nodes (15): AUTOMATION_OPTIONS, Choice, CONSTRAINT_OPTIONS, HybridChoiceField(), OUTCOME_OPTIONS, SCOPE_OPTIONS, SliderField(), AMBITION_MULTIPLIERS (+7 more)

### Community 17 - "AdvisorCopilot.tsx"
Cohesion: 0.10
Nodes (30): journeys, SearchToggles(), ModelSetupBanner(), AdrApproval, AdvisorCopilot(), chatKey(), Chats, CopilotThread (+22 more)

### Community 18 - "CopilotThread.tsx"
Cohesion: 0.07
Nodes (33): abortRequest(), awaitingApproval(), Chat(), CopilotThread(), CopilotThreadProps, latestTurn(), readable(), Request (+25 more)

### Community 19 - "steps"
Cohesion: 0.06
Nodes (33): name, permissions, runs-on, steps, strategy, build-mode, language, jobs (+25 more)

### Community 20 - "MaturitySunburst.tsx"
Cohesion: 0.15
Nodes (19): arcPath(), averageForLayers(), buildGeometry(), DARK_FACTORY_CAPABILITIES, DARK_FACTORY_STEPS, DomainArc, DomainDef, DOMAINS (+11 more)

### Community 21 - "steps"
Cohesion: 0.10
Nodes (20): runs-on, steps, jobs, build-and-publish-wiki, name, on, push, workflow_dispatch (+12 more)

### Community 22 - "dark-factory-store.ts"
Cohesion: 0.24
Nodes (16): handlePost(), POST, postRequest(), evaluateDarkFactoryCharter(), normalizedScore(), READINESS_LEVELS, DarkFactoryState, DarkFactorySnapshot (+8 more)

### Community 23 - "compilerOptions"
Cohesion: 0.07
Nodes (29): dom, dom.iterable, esnext, **/*.mts, .next/dev/types/**/*.ts, next-env.d.ts, .next/types/**/*.ts, node_modules (+21 more)

### Community 24 - "components.json"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 25 - "layout.tsx"
Cohesion: 0.07
Nodes (39): public_vedcraft_logo, POST(), runtime, inter, jetbrainsMono, metadata, RootLayout(), spaceGrotesk (+31 more)

### Community 26 - "FactoryPodDemo.tsx"
Cohesion: 0.14
Nodes (12): DemoState, departments, FactoryPodDemo(), OrgUnit, Persona, Pod, Run, seed (+4 more)

### Community 27 - "advisor-store.ts"
Cohesion: 0.15
Nodes (17): REFERENCE_USE_CASES, USE_CASES, exitJourneyState(), applyReferenceFallback(), presentRecommendationError(), recommendationFailed(), recommendationStarted(), recommendationSucceeded() (+9 more)

### Community 28 - "Agentic AI Advisor (for Engineering Leaders)"
Cohesion: 0.11
Nodes (17): About, Agentic AI Advisor (for Engineering Leaders), AI Agent Assistant & Integrations, AI Software Factory, Core Application, Data & Memory, Enterprise Control Plane Blueprint, Enterprise Reference Architecture Formulation (+9 more)

### Community 29 - "organization-context/route.ts"
Cohesion: 0.15
Nodes (15): ref_node_async_hooks, handlePost(), maxDuration, POST, postRequest(), requestSchema, runtime, demo (+7 more)

### Community 30 - "typesafe-opportunities.ts"
Cohesion: 0.14
Nodes (18): bodySchema, handlePost(), POST, postRequest(), runtime, AgentSearchCandidate, findPortfolioReviewCases(), FIT_LEVELS (+10 more)

### Community 31 - "sessionAiKeyHeaders"
Cohesion: 0.20
Nodes (16): metadata, Workspace, WorkspaceManager(), hasPendingSave(), pendingKey(), SavedWorkspace, saveRemote(), snapshot() (+8 more)

### Community 32 - "workflow-advisor-recommendation.schema.json"
Cohesion: 0.11
Nodes (18): additionalProperties, description, $id, maxLength, minLength, type, properties, narrative (+10 more)

### Community 33 - "GovernanceDeepDive.tsx"
Cohesion: 0.22
Nodes (7): awsPractices, googleCapabilities, GovernanceDeepDive(), identities, lifecycle, pillars, toolkit

### Community 34 - "getDecisionModelConfig"
Cohesion: 0.18
Nodes (14): bodySchema, handlePost(), POST, postRequest(), runtime, bodySchema, group, handlePost() (+6 more)

### Community 35 - "devDependencies"
Cohesion: 0.06
Nodes (32): eslint, eslint-config-next, jiti, devDependencies, eslint, eslint-config-next, jiti, tailwindcss (+24 more)

### Community 36 - "provider-config.ts"
Cohesion: 0.17
Nodes (24): dynamic, GET(), runtime, handlePost(), ChatEnvironment, ChatProvider, resolveChatProvider(), DECISION_PROVIDERS (+16 more)

### Community 37 - "DarkFactoryJourneyStep.tsx"
Cohesion: 0.18
Nodes (5): Stage, stageNames, content, DarkFactoryJourneyStep(), steps

### Community 38 - "required"
Cohesion: 0.11
Nodes (18): required, type, baseUseCase, businessValue, dept, discovery, feasibility, headline (+10 more)

### Community 39 - "pod-run/route.ts"
Cohesion: 0.19
Nodes (13): ref_node_child_process, ref_node_os, ref_node_path, runAgent(), handlePost(), POST, postRequest(), requestSchema (+5 more)

### Community 42 - "enum"
Cohesion: 0.33
Nodes (6): priorityRating, enum, type, High, Low, Medium

### Community 44 - "decision-model.ts"
Cohesion: 0.21
Nodes (14): createDecisionModel(), destination(), DecisionModelConfig, Env, fromOpenAiDecisions(), OpenAiAnswer, Question, resolveDecisionConfig() (+6 more)

### Community 45 - "journey-state.ts"
Cohesion: 0.17
Nodes (23): ref_node_test, JourneyPersistence(), decodeJourneyPersistence(), encodeJourneyPersistence(), JOURNEY_STEPS, JOURNEY_STORAGE_KEY, JourneyPersistence, journeyStepToTab() (+15 more)

### Community 46 - "saved-keys.ts"
Cohesion: 0.06
Nodes (79): GET(), runtime, savedKeys(), connection(), PUT(), requestSchema, runtime, value() (+71 more)

### Community 47 - "properties"
Cohesion: 0.14
Nodes (14): properties, enum, type, maxItems, type, uniqueItems, origin, priorityMatches (+6 more)

### Community 48 - "vercel.json"
Cohesion: 0.50
Nodes (3): buildCommand, framework, $schema

### Community 50 - "ADRWorkspace.tsx"
Cohesion: 0.13
Nodes (15): AdrApproval(), find(), parameters, ADRDetail(), EFFORT_CONFIG, IMPACT_CONFIG, ADRWorkspace(), IMPACT_STYLE (+7 more)

### Community 51 - "auth0"
Cohesion: 0.50
Nodes (3): npx, auth0, @auth0/auth0-mcp-server

### Community 54 - "updates"
Cohesion: 0.13
Nodes (14): patterns, actions, minor-and-patch, dependency-name, update-types, update-types, interval, updates (+6 more)

### Community 55 - "steps"
Cohesion: 0.23
Nodes (12): items, maxLength, minLength, type, items, steps, items, maxItems (+4 more)

### Community 57 - "discovery"
Cohesion: 0.25
Nodes (8): discovery, additionalProperties, required, type, assumptionNotes, origin, priorityMatches, rationale

### Community 58 - "advisor-memory.ts"
Cohesion: 0.16
Nodes (24): GET, getRequest(), POST, postRequest(), PUT, putRequest(), runtime, GET (+16 more)

### Community 62 - "Vedcraft Agentic AI Advisor"
Cohesion: 0.17
Nodes (11): Colors, Components, Do's and Don'ts, Elevation & Depth, Layout, Motion & Micro-interaction, Overview, Shapes (+3 more)

### Community 63 - "$defs"
Cohesion: 0.13
Nodes (15): allOf, unevaluatedProperties, $defs, costUseCase, revenueUseCase, valueArea, allOf, unevaluatedProperties (+7 more)

### Community 64 - "assumptionNotes"
Cohesion: 0.40
Nodes (5): maxItems, minItems, type, uniqueItems, assumptionNotes

### Community 65 - "suggestedPlan"
Cohesion: 0.29
Nodes (7): const, suggestedPlan, contains, maxItems, minContains, minItems, type

### Community 66 - "useCases"
Cohesion: 0.33
Nodes (6): oneOf, useCases, items, maxItems, minItems, type

### Community 69 - "Security Policy"
Cohesion: 0.40
Nodes (4): Reporting a Vulnerability, Security Policy, Supported Versions, What to expect

### Community 70 - "recommend/route.ts"
Cohesion: 0.21
Nodes (10): areas, fraction(), investment(), normalize(), POST, postRequest(), rating(), ratings (+2 more)

### Community 71 - "chat-budget.test.ts"
Cohesion: 0.29
Nodes (7): boundedHistory(), COMMON, cut(), fitContext(), relevantDecisions(), size(), textOf()

### Community 75 - "DarkFactoryCharterStep.tsx"
Cohesion: 0.14
Nodes (20): ArtifactHandoff(), AutonomyLevel, autonomyOptions, constraintOptions, DarkFactoryCharterStep(), scopeOptions, DarkFactoryControlsStep(), guardrailOptions (+12 more)

### Community 76 - "TypeSafeDecisionTrace.tsx"
Cohesion: 0.27
Nodes (8): DecisionTrace(), formatCost(), formatLatency(), percent(), providerLabel(), whole, isDecisionModelId(), DecisionTrace

### Community 78 - "EfficiencyFramework.tsx"
Cohesion: 0.32
Nodes (7): CELL_MAP, EfficiencyFramework(), FrameworkCell, getVendorClass(), PILLAR_LABELS, TIER_LABELS, VENDOR_COLORS

### Community 83 - "architecture-fit/route.ts"
Cohesion: 0.38
Nodes (6): bodySchema, handlePost(), POST, postRequest(), runtime, evaluateArchitectureFit()

## Knowledge Gaps
- **604 isolated node(s):** `npx`, `@auth0/auth0-mcp-server`, `$schema`, `style`, `rsc` (+599 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **31 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `dependencies` connect `dependencies` to `PrioritizationMatrix.tsx`, `devDependencies`, `@ag-ui/client`, `@opentelemetry/api`, `react-dom`, `zustand`, `@copilotkit/react-core`, `@opentelemetry/exporter-trace-otlp-http`, `ai`, `@langfuse/tracing`, `@auth0/nextjs-auth0`, `class-variance-authority`, `@neondatabase/serverless`, `next`, `react-markdown`, `recharts`, `remark-gfm`, `@typesafe-ai/sdk`, `mem0ai`, `@ai-sdk/amazon-bedrock`, `@modelcontextprotocol/sdk`, `neo4j-driver`, `@opentelemetry/sdk-trace-base`, `zod`, `@ai-sdk/azure`, `@ai-sdk/openai`, `clsx`?**
  _High betweenness centrality (0.086) - this node is a cross-community bridge._
- **Why does `queryEnterpriseContextGraph()` connect `enterprise-context-graph.ts` to `advisor/chat/route.ts`, `dependencies`, `provider-config.ts`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._
- **Why does `falkordb` connect `dependencies` to `enterprise-context-graph.ts`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._
- **What connects `npx`, `@auth0/auth0-mcp-server`, `$schema` to the rest of the system?**
  _604 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `enterprise-context-graph.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07781649245063879 - nodes in this community are weakly interconnected._
- **Should `mock.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05740740740740741 - nodes in this community are weakly interconnected._
- **Should `env` be split into smaller, more focused modules?**
  _Cohesion score 0.07142857142857142 - nodes in this community are weakly interconnected._
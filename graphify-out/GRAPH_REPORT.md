# Graph Report - agentic-ai-advisor  (2026-12-26)

## Corpus Check
- 206 files · ~135,323 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 1518 nodes · 3230 edges · 95 communities (64 shown, 31 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 28 edges (avg confidence: 0.53)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `2c1eca73`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- enterprise-context-graph.ts
- typesafe-advisor.ts
- account-data.ts
- env
- DarkFactoryPilotStep.tsx
- properties
- calculations.ts
- Coding agent instructions
- GeneratedArchitectureDiagram.tsx
- journey-state.ts
- dependencies
- observability.ts
- AdvisorShell.tsx
- types/index.ts
- PrioritizationMatrix.tsx
- Configuration
- useAdvisorStore
- AdvisorCopilot.tsx
- CopilotThread.tsx
- steps
- MaturitySunburst.tsx
- steps
- advisor-store.ts
- compilerOptions
- components.json
- useModelSettingsStore
- FactoryPodDemo.tsx
- dark-factory-store.ts
- Agentic AI Advisor (for Engineering Leaders)
- organization-context/route.ts
- typesafe-opportunities.ts
- accountStorageKey
- workflow-advisor-recommendation.schema.json
- GovernanceDeepDive.tsx
- TypeSafeDecisionTrace.tsx
- devDependencies
- provider-config.ts
- DarkFactoryCharterStep.tsx
- required
- recommend/route.ts
- getDecisionModelConfig
- @ai-sdk/azure
- $defs
- advisor/chat/route.ts
- decision-model.ts
- AdvisorRequest
- model-settings-store.ts
- properties
- vercel.json
- StackDetail.tsx
- data/index.ts
- auth0
- next.config.ts
- postcss.config.mjs
- updates
- steps
- wiki/README.md
- discovery
- chat-budget.test.ts
- @opentelemetry/api
- react-dom
- zustand
- Vedcraft Agentic AI Advisor
- enum
- DarkFactoryControlsStep.tsx
- suggestedPlan
- useCases
- migrate.mjs
- @ai-sdk/openai
- Security Policy
- @auth0/nextjs-auth0
- clsx
- @copilotkit/react-core
- assumptionNotes
- @opentelemetry/exporter-trace-otlp-http
- @opentelemetry/sdk-trace-base
- @ag-ui/client
- ai
- class-variance-authority
- eslint.config.mjs
- @langfuse/tracing
- mem0ai
- @modelcontextprotocol/sdk
- neo4j-driver
- @neondatabase/serverless
- next
- react-markdown
- recharts
- remark-gfm
- tailwind-merge
- @typesafe-ai/sdk
- zod
- ref:stylesheet:src/app/globals.css
- ref_node_assert

## God Nodes (most connected - your core abstractions)
1. `useAdvisorStore` - 52 edges
2. `sessionAiKeyHeaders()` - 33 edges
3. `handlePost()` - 28 edges
4. `useModelSettingsStore` - 27 edges
5. `accountStorageKey()` - 25 edges
6. `observeRequest()` - 23 edges
7. `getDecisionModelConfig()` - 20 edges
8. `useScreenFields()` - 19 edges
9. `scopedId()` - 18 edges
10. `cn()` - 18 edges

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

## Communities (95 total, 31 thin omitted)

### Community 0 - "enterprise-context-graph.ts"
Cohesion: 0.12
Nodes (31): client, dynamic, GET, getRequest(), runtime, dynamic, GET(), runtime (+23 more)

### Community 1 - "typesafe-advisor.ts"
Cohesion: 0.18
Nodes (13): DecisionModelId, AdvisorJudgments, buildTypeSafeQuestions(), CandidateJudgment, candidateKey(), candidateState(), evaluateAdvisorWithTypeSafe(), IntakeJudgments (+5 more)

### Community 2 - "account-data.ts"
Cohesion: 0.07
Nodes (61): ref_node_crypto, ref_server_only, DELETE(), handle(), POST(), runtime, GET, getRequest() (+53 more)

### Community 3 - "env"
Cohesion: 0.07
Nodes (27): concurrency, cancel-in-progress, group, APP_BASE_URL, AUTH0_CLIENT_ID, AUTH0_CLIENT_SECRET, AUTH0_DOMAIN, AUTH0_SECRET (+19 more)

### Community 4 - "DarkFactoryPilotStep.tsx"
Cohesion: 0.11
Nodes (26): registryKinds, BuildingBlock, BuildingBlockCard(), BuildingBlockGroup, EnterpriseAgentPlatform(), groups, operatingFlow, RegistryConfig (+18 more)

### Community 5 - "properties"
Cohesion: 0.04
Nodes (47): properties, $ref, maxLength, minLength, type, $ref, $ref, maxLength (+39 more)

### Community 6 - "calculations.ts"
Cohesion: 0.17
Nodes (23): Header(), TABS, Sidebar(), SidebarItem, BusinessCaseDetail(), ExecSummary(), LAYERS, AMBITION_MULTIPLIERS (+15 more)

### Community 7 - "Coding agent instructions"
Cohesion: 0.06
Nodes (31): Authentication and configuration, Before finishing, Coding agent instructions, graphify, Next.js upgrade reminders, Project overview, Repository conventions, This is NOT the Next.js you know (+23 more)

### Community 8 - "GeneratedArchitectureDiagram.tsx"
Cohesion: 0.14
Nodes (22): ArchitectureBand(), ArchitectureBandProps, ArchitectureDiagram(), ArchitectureGapPanel(), BillOfMaterials(), ArchitectureFlow(), GeneratedArchitectureDiagram(), PLANES (+14 more)

### Community 9 - "journey-state.ts"
Cohesion: 0.14
Nodes (24): ref_node_test, JourneyPersistence(), buildADRDecisionRows(), decodeJourneyPersistence(), encodeJourneyPersistence(), JOURNEY_STEPS, JOURNEY_STORAGE_KEY, JourneyPersistence (+16 more)

### Community 10 - "dependencies"
Cohesion: 0.22
Nodes (9): @ai-sdk/amazon-bedrock, @copilotkit/runtime, falkordb, @langfuse/otel, dependencies, @ai-sdk/amazon-bedrock, @copilotkit/runtime, falkordb (+1 more)

### Community 11 - "observability.ts"
Cohesion: 0.14
Nodes (19): ref_node_async_hooks, bodySchema, group, handlePost(), option, POST, postRequest(), runtime (+11 more)

### Community 12 - "AdvisorShell.tsx"
Cohesion: 0.12
Nodes (14): tabs, AdvisorShell(), GuidedJourney(), formatLabel(), formatScalar(), TechnicalDetailsPanel(), VisualValue(), ADRWorkspace() (+6 more)

### Community 13 - "types/index.ts"
Cohesion: 0.08
Nodes (27): ADRDecisionRow, ADRRowInput, ADR, ADRImpact, ADROption, ADRStatus, AdvisorGenerationRequest, DecisionCall (+19 more)

### Community 14 - "PrioritizationMatrix.tsx"
Cohesion: 0.13
Nodes (20): react, react, AXIS_LABEL, AXIS_VALUE, BUBBLE_SIZE, BubbleShape(), jitter(), MatrixPoint (+12 more)

### Community 15 - "Configuration"
Cohesion: 0.06
Nodes (35): Advisor workflow, API boundaries, Architecture, Authentication and account ownership, Further reading, Integrations, Main runtime paths, Runtime overview (+27 more)

### Community 16 - "useAdvisorStore"
Cohesion: 0.13
Nodes (20): AssumptionsStrip(), AUTOMATION_OPTIONS, Choice, CONSTRAINT_OPTIONS, HybridChoiceField(), OUTCOME_OPTIONS, IntakeWizard(), SCOPE_OPTIONS (+12 more)

### Community 17 - "AdvisorCopilot.tsx"
Cohesion: 0.10
Nodes (30): journeys, SearchToggles(), ModelSetupBanner(), AdrApproval, AdvisorCopilot(), chatKey(), Chats, CopilotThread (+22 more)

### Community 18 - "CopilotThread.tsx"
Cohesion: 0.07
Nodes (34): abortRequest(), awaitingApproval(), Chat(), CopilotThreadProps, latestTurn(), readable(), Request, show() (+26 more)

### Community 19 - "steps"
Cohesion: 0.06
Nodes (33): name, permissions, runs-on, steps, strategy, build-mode, language, jobs (+25 more)

### Community 20 - "MaturitySunburst.tsx"
Cohesion: 0.15
Nodes (19): arcPath(), averageForLayers(), buildGeometry(), DARK_FACTORY_CAPABILITIES, DARK_FACTORY_STEPS, DomainArc, DomainDef, DOMAINS (+11 more)

### Community 21 - "steps"
Cohesion: 0.10
Nodes (20): runs-on, steps, jobs, build-and-publish-wiki, name, on, push, workflow_dispatch (+12 more)

### Community 22 - "advisor-store.ts"
Cohesion: 0.18
Nodes (16): applyReferenceFallback(), presentRecommendationError(), recommendationFailed(), recommendationStarted(), recommendationSucceeded(), AdvisorActions, AdvisorStore, AdvisorRecommendation (+8 more)

### Community 23 - "compilerOptions"
Cohesion: 0.07
Nodes (29): dom, dom.iterable, esnext, **/*.mts, .next/dev/types/**/*.ts, next-env.d.ts, .next/types/**/*.ts, node_modules (+21 more)

### Community 24 - "components.json"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 25 - "useModelSettingsStore"
Cohesion: 0.07
Nodes (42): public_vedcraft_logo, POST(), runtime, inter, jetbrainsMono, metadata, RootLayout(), spaceGrotesk (+34 more)

### Community 26 - "FactoryPodDemo.tsx"
Cohesion: 0.14
Nodes (12): DemoState, departments, FactoryPodDemo(), OrgUnit, Persona, Pod, Run, seed (+4 more)

### Community 27 - "dark-factory-store.ts"
Cohesion: 0.22
Nodes (17): handlePost(), POST, postRequest(), evaluateDarkFactoryCharter(), normalizedScore(), READINESS_LEVELS, DarkFactoryState, DEFAULT_DARK_FACTORY_SNAPSHOT (+9 more)

### Community 28 - "Agentic AI Advisor (for Engineering Leaders)"
Cohesion: 0.11
Nodes (17): About, Agentic AI Advisor (for Engineering Leaders), AI Agent Assistant & Integrations, AI Software Factory, Core Application, Data & Memory, Enterprise Control Plane Blueprint, Enterprise Reference Architecture Formulation (+9 more)

### Community 29 - "organization-context/route.ts"
Cohesion: 0.19
Nodes (12): handlePost(), maxDuration, POST, postRequest(), requestSchema, runtime, OrganizationResearchResult, OrganizationResearchSource (+4 more)

### Community 30 - "typesafe-opportunities.ts"
Cohesion: 0.16
Nodes (17): AgentSearchCandidate, findPortfolioReviewCases(), FIT_LEVELS, fragments(), IntakeGroup, IntakeNormalizationInput, IntakeNormalizationResult, IntakeOption (+9 more)

### Community 31 - "accountStorageKey"
Cohesion: 0.20
Nodes (15): metadata, Workspace, WorkspaceManager(), hasPendingSave(), pendingKey(), SavedWorkspace, saveRemote(), snapshot() (+7 more)

### Community 32 - "workflow-advisor-recommendation.schema.json"
Cohesion: 0.11
Nodes (18): additionalProperties, description, $id, maxLength, minLength, type, properties, narrative (+10 more)

### Community 33 - "GovernanceDeepDive.tsx"
Cohesion: 0.22
Nodes (7): awsPractices, googleCapabilities, GovernanceDeepDive(), identities, lifecycle, pillars, toolkit

### Community 34 - "TypeSafeDecisionTrace.tsx"
Cohesion: 0.29
Nodes (7): DecisionTrace(), formatCost(), formatLatency(), percent(), providerLabel(), whole, DecisionTrace

### Community 35 - "devDependencies"
Cohesion: 0.06
Nodes (30): eslint, eslint-config-next, devDependencies, eslint, eslint-config-next, tailwindcss, @tailwindcss/postcss, @types/node (+22 more)

### Community 36 - "provider-config.ts"
Cohesion: 0.15
Nodes (27): ref_node_child_process, ref_node_os, ref_node_path, agentModel(), handlePost(), POST, postRequest(), requestSchema (+19 more)

### Community 37 - "DarkFactoryCharterStep.tsx"
Cohesion: 0.12
Nodes (20): ArtifactHandoff(), Stage, stageNames, AutonomyLevel, autonomyOptions, constraintOptions, DarkFactoryCharterStep(), scopeOptions (+12 more)

### Community 38 - "required"
Cohesion: 0.12
Nodes (16): required, businessValue, dept, discovery, feasibility, headline, investBase, kind (+8 more)

### Community 39 - "recommend/route.ts"
Cohesion: 0.22
Nodes (12): areas, fraction(), handlePost(), investment(), normalize(), POST, postRequest(), rating() (+4 more)

### Community 40 - "getDecisionModelConfig"
Cohesion: 0.15
Nodes (17): bodySchema, handlePost(), POST, postRequest(), runtime, bodySchema, handlePost(), POST (+9 more)

### Community 42 - "$defs"
Cohesion: 0.13
Nodes (15): type, allOf, unevaluatedProperties, $defs, baseUseCase, costUseCase, priorityRating, revenueUseCase (+7 more)

### Community 43 - "advisor/chat/route.ts"
Cohesion: 0.16
Nodes (22): ChatBody, CLIENT_TOOLS, Envelope, handlePost(), Message, ModelSettings, parse(), POST() (+14 more)

### Community 44 - "decision-model.ts"
Cohesion: 0.21
Nodes (15): createDecisionModel(), destination(), DECISION_PROVIDERS, DecisionModelConfig, defaultDecisionProvider(), Env, fromOpenAiDecisions(), isDecisionModelId() (+7 more)

### Community 45 - "AdvisorRequest"
Cohesion: 0.43
Nodes (3): AdvisorApiService, AdvisorRequest, AdvisorResponse

### Community 46 - "model-settings-store.ts"
Cohesion: 0.06
Nodes (79): GET(), runtime, savedKeys(), connection(), PUT(), requestSchema, runtime, value() (+71 more)

### Community 47 - "properties"
Cohesion: 0.14
Nodes (14): properties, enum, type, maxItems, type, uniqueItems, origin, priorityMatches (+6 more)

### Community 48 - "vercel.json"
Cohesion: 0.50
Nodes (3): buildCommand, framework, $schema

### Community 49 - "StackDetail.tsx"
Cohesion: 0.13
Nodes (13): CELL_MAP, EfficiencyFramework(), FrameworkCell, getVendorClass(), PILLAR_LABELS, TIER_LABELS, VENDOR_COLORS, RING_CONFIG (+5 more)

### Community 50 - "data/index.ts"
Cohesion: 0.18
Nodes (9): AdrApproval(), find(), parameters, ADRDetail(), EFFORT_CONFIG, IMPACT_CONFIG, ADRS, REFERENCE_USE_CASES (+1 more)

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

### Community 58 - "chat-budget.test.ts"
Cohesion: 0.29
Nodes (7): boundedHistory(), COMMON, cut(), fitContext(), relevantDecisions(), size(), textOf()

### Community 62 - "Vedcraft Agentic AI Advisor"
Cohesion: 0.17
Nodes (11): Colors, Components, Do's and Don'ts, Elevation & Depth, Layout, Motion & Micro-interaction, Overview, Shapes (+3 more)

### Community 63 - "enum"
Cohesion: 0.25
Nodes (8): valueArea, enum, type, Business growth, Customer experience, Marketing, Productivity, Security

### Community 64 - "DarkFactoryControlsStep.tsx"
Cohesion: 0.20
Nodes (8): DarkFactoryControlsStep(), guardrailOptions, steps, DarkFactoryPilotStep(), MemoryArchitectureBuilder(), MEMORY_TYPES, toggleTo(), useScreenFields()

### Community 65 - "suggestedPlan"
Cohesion: 0.29
Nodes (7): const, suggestedPlan, contains, maxItems, minContains, minItems, type

### Community 66 - "useCases"
Cohesion: 0.33
Nodes (6): oneOf, useCases, items, maxItems, minItems, type

### Community 67 - "migrate.mjs"
Cohesion: 0.40
Nodes (4): ref_node_fs, directory, parsed, url

### Community 69 - "Security Policy"
Cohesion: 0.40
Nodes (4): Reporting a Vulnerability, Security Policy, Supported Versions, What to expect

### Community 73 - "assumptionNotes"
Cohesion: 0.40
Nodes (5): maxItems, minItems, type, uniqueItems, assumptionNotes

## Knowledge Gaps
- **583 isolated node(s):** `npx`, `@auth0/auth0-mcp-server`, `$schema`, `style`, `rsc` (+578 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **31 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `dependencies` connect `dependencies` to `PrioritizationMatrix.tsx`, `devDependencies`, `@ai-sdk/azure`, `@opentelemetry/api`, `react-dom`, `zustand`, `@ai-sdk/openai`, `@auth0/nextjs-auth0`, `clsx`, `@copilotkit/react-core`, `@opentelemetry/exporter-trace-otlp-http`, `@opentelemetry/sdk-trace-base`, `@ag-ui/client`, `ai`, `class-variance-authority`, `@langfuse/tracing`, `mem0ai`, `@modelcontextprotocol/sdk`, `neo4j-driver`, `@neondatabase/serverless`, `next`, `react-markdown`, `recharts`, `remark-gfm`, `tailwind-merge`, `@typesafe-ai/sdk`, `zod`?**
  _High betweenness centrality (0.083) - this node is a cross-community bridge._
- **Why does `queryEnterpriseContextGraph()` connect `enterprise-context-graph.ts` to `dependencies`, `advisor/chat/route.ts`?**
  _High betweenness centrality (0.042) - this node is a cross-community bridge._
- **Why does `falkordb` connect `dependencies` to `enterprise-context-graph.ts`?**
  _High betweenness centrality (0.041) - this node is a cross-community bridge._
- **What connects `npx`, `@auth0/auth0-mcp-server`, `$schema` to the rest of the system?**
  _583 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `enterprise-context-graph.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11596638655462185 - nodes in this community are weakly interconnected._
- **Should `account-data.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07002012072434607 - nodes in this community are weakly interconnected._
- **Should `env` be split into smaller, more focused modules?**
  _Cohesion score 0.07142857142857142 - nodes in this community are weakly interconnected._
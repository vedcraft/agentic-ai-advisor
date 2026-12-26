# Graph Report - agentic-ai-advisor  (2026-12-26)

## Corpus Check
- 210 files · ~127,784 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 8 file(s) not represented in the graph (top: (none) 3, .woff2 3, .example 1)

## Summary
- 1463 nodes · 3590 edges · 76 communities (62 shown, 14 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 35 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `f1367d9b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- enterprise-context-graph.ts
- typesafe-advisor.ts
- account-data.ts
- env
- Card
- DarkFactoryJourneyStep
- calculations.ts
- Coding agent instructions
- GeneratedArchitectureDiagram.tsx
- journey-state.ts
- dependencies
- observability.ts
- react
- types/index.ts
- PrioritizationMatrix.tsx
- Configuration
- IntakeWizard.tsx
- AdvisorCopilot.tsx
- CopilotThread.tsx
- steps
- MaturitySunburst.tsx
- steps
- useAdvisorStore
- compilerOptions
- components.json
- consent.ts
- FactoryPodDemo.tsx
- dark-factory-store.ts
- Agentic AI Advisor (for Engineering Leaders)
- organization-context/route.ts
- typesafe-opportunities.ts
- model-settings-store.ts
- pod-run/route.ts
- GovernanceDeepDive.tsx
- TypeSafeDecisionTrace.tsx
- devDependencies
- provider-config.ts
- DarkFactoryCharterStep.tsx
- scripts
- recommend/route.ts
- getDecisionModelConfig
- @ai-sdk/azure
- ModelSettings
- advisor/chat/route.ts
- decision-model.ts
- AdvisorRequest
- ModelSettingsPanel.tsx
- saved-keys.ts
- vercel.json
- StackDetail.tsx
- BusinessCaseWorkspace.tsx
- auth0
- next
- postcss.config.mjs
- updates
- @copilotkit/runtime
- wiki/README.md
- sessionAiKeyHeaders
- chat-budget.test.ts
- @opentelemetry/api
- react-dom@19.3.1
- zustand
- Vedcraft Agentic AI Advisor
- web-search.ts
- DarkFactoryPilotStep.tsx
- saved-keys/route.ts
- KeyStorageSection.tsx
- @neondatabase/serverless
- package.json
- Security Policy
- @auth0/nextjs-auth0
- clsx
- @copilotkit/react-core
- @langfuse/otel
- @opentelemetry/exporter-trace-otlp-http
- @opentelemetry/sdk-trace-base

## God Nodes (most connected - your core abstractions)
1. `useAdvisorStore` - 62 edges
2. `next` - 50 edges
3. `react` - 39 edges
4. `sessionAiKeyHeaders()` - 35 edges
5. `handlePost()` - 31 edges
6. `accountStorageKey()` - 27 edges
7. `useModelSettingsStore` - 27 edges
8. `observeRequest()` - 25 edges
9. `Card()` - 24 edges
10. `AdvisorCopilot()` - 22 edges

## Surprising Connections (you probably didn't know these)
- `In-Wizard AI Assistant (CopilotKit)` --references--> `queryEnterpriseContextGraph()`  [INFERRED]
  README.md → src/services/enterprise-context-graph.ts
- `Store boundaries` --references--> `darkFactorySnapshot()`  [INFERRED]
  docs/codebase-guide.md → src/store/dark-factory-store.ts
- `API route conventions` --references--> `accountScope()`  [INFERRED]
  docs/codebase-guide.md → src/lib/account-scope.ts
- `Workspace persistence details` --references--> `accountScope()`  [INFERRED]
  docs/codebase-guide.md → src/lib/account-scope.ts
- `External integrations` --references--> `withSavedKeys()`  [INFERRED]
  docs/architecture.md → src/services/saved-keys.ts

## Import Cycles
- None detected.

## Communities (76 total, 14 thin omitted)

### Community 0 - "enterprise-context-graph.ts"
Cohesion: 0.10
Nodes (30): @modelcontextprotocol/sdk@^1.32.2, @modelcontextprotocol/sdk, searchKnowledge(), dynamic, GET, getRequest(), runtime, connectGraphMcp() (+22 more)

### Community 1 - "typesafe-advisor.ts"
Cohesion: 0.16
Nodes (14): DecisionModelId, AdvisorJudgments, buildTypeSafeQuestions(), CandidateJudgment, candidateKey(), candidateState(), evaluateAdvisorWithDecisionModel(), evaluateAdvisorWithTypeSafe() (+6 more)

### Community 2 - "account-data.ts"
Cohesion: 0.06
Nodes (64): API route conventions, Codebase guide, Find behavior by concern, Start at the route, Store boundaries, Tests and source of truth, User-facing routes, Workspace persistence details (+56 more)

### Community 3 - "env"
Cohesion: 0.07
Nodes (27): concurrency, cancel-in-progress, group, APP_BASE_URL, AUTH0_CLIENT_ID, AUTH0_CLIENT_SECRET, AUTH0_DOMAIN, AUTH0_SECRET (+19 more)

### Community 4 - "Card"
Cohesion: 0.21
Nodes (21): AgentPlatformPage(), Page(), BuildingBlock, BuildingBlockCard(), BuildingBlockGroup, EnterpriseAgentPlatform(), groups, operatingFlow (+13 more)

### Community 5 - "DarkFactoryJourneyStep"
Cohesion: 0.36
Nodes (5): Page(), Page(), Page(), DarkFactoryJourneyStep(), continueJourney()

### Community 6 - "calculations.ts"
Cohesion: 0.14
Nodes (26): context(), Header(), TABS, Sidebar(), SidebarItem, BusinessCaseDetail(), ExecSummary(), LAYERS (+18 more)

### Community 7 - "Coding agent instructions"
Cohesion: 0.09
Nodes (19): Authentication and configuration, Before finishing, Coding agent instructions, graphify, Next.js upgrade reminders, Project overview, Repository conventions, This is NOT the Next.js you know (+11 more)

### Community 8 - "GeneratedArchitectureDiagram.tsx"
Cohesion: 0.12
Nodes (25): ArchitectureBand(), ArchitectureBandProps, ArchitectureDetail(), ArchitectureDiagram(), ArchitectureGapPanel(), BillOfMaterials(), generatePlainText(), handleCopy() (+17 more)

### Community 9 - "journey-state.ts"
Cohesion: 0.15
Nodes (22): JourneyPersistence(), decodeJourneyPersistence(), encodeJourneyPersistence(), JOURNEY_STEPS, JOURNEY_STORAGE_KEY, JourneyPersistence, journeyStepToTab(), nextJourneyStep() (+14 more)

### Community 10 - "dependencies"
Cohesion: 0.11
Nodes (19): dependencies, @ag-ui/client@1.0.5, ai@5, @ai-sdk/amazon-bedrock@3, class-variance-authority@^0.7.1, falkordb@^7, @langfuse/tracing@^6.1.1, next@16.5.3 (+11 more)

### Community 11 - "observability.ts"
Cohesion: 0.13
Nodes (20): AI providers, Domain calculations, Memory, graph, research, and traces, Service responsibilities, searchPublicWeb(), runAgent(), active, ActiveTrace (+12 more)

### Community 12 - "react"
Cohesion: 0.16
Nodes (23): react, tabs, WorkspacePage(), AdvisorShell(), AssumptionsStrip(), Guidance(), GuidedArchitectureWorkspace(), GuidedJourney() (+15 more)

### Community 13 - "types/index.ts"
Cohesion: 0.07
Nodes (27): ADRS, MEMORY_TYPES, ADRDecisionRow, ADRRowInput, ADR, ADRImpact, ADROption, ADRStatus (+19 more)

### Community 14 - "PrioritizationMatrix.tsx"
Cohesion: 0.13
Nodes (22): recharts@^3.9.1, recharts, AXIS_LABEL, AXIS_VALUE, BUBBLE_SIZE, BubbleShape(), chartConfig, jitter() (+14 more)

### Community 15 - "Configuration"
Cohesion: 0.06
Nodes (35): Advisor workflow, API boundaries, Architecture, Authentication and account ownership, Further reading, Integrations, Main runtime paths, Runtime overview (+27 more)

### Community 16 - "IntakeWizard.tsx"
Cohesion: 0.17
Nodes (13): AUTOMATION_OPTIONS, Choice, CONSTRAINT_OPTIONS, HybridChoiceField(), OUTCOME_OPTIONS, IntakeWizard(), PillButton(), SCOPE_OPTIONS (+5 more)

### Community 17 - "AdvisorCopilot.tsx"
Cohesion: 0.06
Nodes (59): AccountPage(), metadata, DashboardPage(), journeys, ModelSetupBanner(), Workspace, WorkspaceManager(), open() (+51 more)

### Community 18 - "CopilotThread.tsx"
Cohesion: 0.05
Nodes (42): abortRequest(), awaitingApproval(), Chat(), ask(), CopilotThread(), CopilotThreadProps, latestTurn(), readable() (+34 more)

### Community 19 - "steps"
Cohesion: 0.06
Nodes (33): name, permissions, runs-on, steps, strategy, build-mode, language, jobs (+25 more)

### Community 20 - "MaturitySunburst.tsx"
Cohesion: 0.14
Nodes (19): arcPath(), averageForLayers(), buildGeometry(), DARK_FACTORY_CAPABILITIES, DARK_FACTORY_STEPS, DomainArc, DomainDef, DOMAINS (+11 more)

### Community 21 - "steps"
Cohesion: 0.10
Nodes (20): runs-on, steps, jobs, build-and-publish-wiki, name, on, push, workflow_dispatch (+12 more)

### Community 22 - "useAdvisorStore"
Cohesion: 0.14
Nodes (23): AdrApproval(), find(), parameters, ADRDetail(), Badge(), EFFORT_CONFIG, IMPACT_CONFIG, exitJourneyState() (+15 more)

### Community 23 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 24 - "components.json"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 25 - "consent.ts"
Cohesion: 0.07
Nodes (42): POST(), runtime, inter, jetbrainsMono, metadata, RootLayout(), spaceGrotesk, LoginPage() (+34 more)

### Community 26 - "FactoryPodDemo.tsx"
Cohesion: 0.11
Nodes (15): Page(), DemoState, departments, FactoryPodDemo(), runStage(), toggleActiveMember(), updatePod(), OrgUnit (+7 more)

### Community 27 - "dark-factory-store.ts"
Cohesion: 0.20
Nodes (19): handlePost(), POST, postRequest(), createDecisionModel(), destination(), evaluateDarkFactoryCharter(), normalizedScore(), READINESS_LEVELS (+11 more)

### Community 28 - "Agentic AI Advisor (for Engineering Leaders)"
Cohesion: 0.11
Nodes (17): About, Agentic AI Advisor (for Engineering Leaders), AI Agent Assistant & Integrations, AI Software Factory, Core Application, Data & Memory, Enterprise Control Plane Blueprint, Enterprise Reference Architecture Formulation (+9 more)

### Community 29 - "organization-context/route.ts"
Cohesion: 0.17
Nodes (14): handlePost(), maxDuration, POST, postRequest(), requestSchema, runtime, DecisionModelConfig, OrganizationResearchResult (+6 more)

### Community 30 - "typesafe-opportunities.ts"
Cohesion: 0.11
Nodes (22): @typesafe-ai/sdk@^0.6.0, @typesafe-ai/sdk, bodySchema, group, handlePost(), option, POST, postRequest() (+14 more)

### Community 31 - "model-settings-store.ts"
Cohesion: 0.11
Nodes (20): save(), CONNECTION_IDS, ConnectionField, ConnectionValues, destinationFields(), rowKey(), applySavedKeys(), createSettingsDraft() (+12 more)

### Community 32 - "pod-run/route.ts"
Cohesion: 0.21
Nodes (8): handlePost(), POST, postRequest(), requestSchema, runHarness(), runtime, Execution, sharedKeyLimitMessage()

### Community 33 - "GovernanceDeepDive.tsx"
Cohesion: 0.24
Nodes (8): GovernancePage(), awsPractices, googleCapabilities, GovernanceDeepDive(), identities, lifecycle, pillars, toolkit

### Community 34 - "TypeSafeDecisionTrace.tsx"
Cohesion: 0.33
Nodes (9): DecisionTrace(), formatCost(), formatLatency(), percent(), providerLabel(), TraceDirection(), TraceMetric(), whole (+1 more)

### Community 35 - "devDependencies"
Cohesion: 0.11
Nodes (18): eslintConfig, devDependencies, eslint@^9, eslint-config-next@16.5.3, tailwindcss@^4, @tailwindcss/postcss@^4, @types/node@^20, @types/react@^19 (+10 more)

### Community 36 - "provider-config.ts"
Cohesion: 0.17
Nodes (23): agentModel(), dynamic, GET(), runtime, GET(), runtime, savedKeys(), ChatEnvironment (+15 more)

### Community 37 - "DarkFactoryCharterStep.tsx"
Cohesion: 0.13
Nodes (25): Page(), Page(), ArtifactHandoff(), HandoffCard(), Stage, stageNames, AutonomyLevel, autonomyOptions (+17 more)

### Community 38 - "scripts"
Cohesion: 0.25
Nodes (8): scripts, build, db:migrate, dev, lint, start, test:adrs, test:journey

### Community 39 - "recommend/route.ts"
Cohesion: 0.21
Nodes (12): areas, fraction(), handlePost(), investment(), normalize(), POST, postRequest(), rating() (+4 more)

### Community 40 - "getDecisionModelConfig"
Cohesion: 0.13
Nodes (21): zod@^4.4.3, zod, bodySchema, handlePost(), POST, postRequest(), runtime, bodySchema (+13 more)

### Community 43 - "advisor/chat/route.ts"
Cohesion: 0.13
Nodes (21): ChatBody, CLIENT_TOOLS, Envelope, handlePost(), Message, ModelSettings, parse(), POST() (+13 more)

### Community 44 - "decision-model.ts"
Cohesion: 0.22
Nodes (12): DECISION_PROVIDERS, defaultDecisionProvider(), Env, fromOpenAiDecisions(), isDecisionModelId(), OpenAiAnswer, Question, resolveDecisionConfig() (+4 more)

### Community 45 - "AdvisorRequest"
Cohesion: 0.43
Nodes (3): AdvisorApiService, AdvisorRequest, AdvisorResponse

### Community 46 - "ModelSettingsPanel.tsx"
Cohesion: 0.13
Nodes (20): Credential, graphLabels, IntegrationKey, integrations, providerLabels, searchCredentials, traceLabels, connectionHeaders() (+12 more)

### Community 47 - "saved-keys.ts"
Cohesion: 0.24
Nodes (19): scopedId(), headerNames(), isConnectionId(), variantField(), context(), decrypt(), encrypt(), fillSavedKeys() (+11 more)

### Community 48 - "vercel.json"
Cohesion: 0.50
Nodes (3): buildCommand, framework, $schema

### Community 49 - "StackDetail.tsx"
Cohesion: 0.14
Nodes (16): CELL_MAP, EfficiencyFramework(), FrameworkCell, getVendorClass(), PILLAR_LABELS, TIER_LABELS, VENDOR_COLORS, PlatformCard() (+8 more)

### Community 50 - "BusinessCaseWorkspace.tsx"
Cohesion: 0.19
Nodes (14): BusinessCaseTable(), BusinessCaseWorkspace(), openDetails(), setDetailIndex(), BusinessCaseWorkspaceProps, Pill(), RetrievedMemoryInsights(), REFERENCE_USE_CASES (+6 more)

### Community 51 - "auth0"
Cohesion: 0.50
Nodes (3): npx, auth0, @auth0/auth0-mcp-server

### Community 52 - "next"
Cohesion: 0.17
Nodes (11): nextConfig, next, registryKinds, RegistryPage(), RegistryConfig, registryConfig, RegistryIllustration(), RegistryItem (+3 more)

### Community 54 - "updates"
Cohesion: 0.13
Nodes (14): patterns, actions, minor-and-patch, dependency-name, update-types, update-types, interval, updates (+6 more)

### Community 57 - "sessionAiKeyHeaders"
Cohesion: 0.23
Nodes (12): SearchToggles(), CopilotThread, DarkFactoryCopilot(), Message, generateCases(), researchOrganization(), refreshArchitecture(), evaluateFit() (+4 more)

### Community 58 - "chat-budget.test.ts"
Cohesion: 0.22
Nodes (7): boundedHistory(), COMMON, cut(), fitContext(), relevantDecisions(), size(), textOf()

### Community 62 - "Vedcraft Agentic AI Advisor"
Cohesion: 0.17
Nodes (11): Colors, Components, Do's and Don'ts, Elevation & Depth, Layout, Motion & Micro-interaction, Overview, Shapes (+3 more)

### Community 63 - "web-search.ts"
Cohesion: 0.17
Nodes (7): Adapter, ADAPTERS, Hit, resolveWebSearch(), WEB_SEARCH_IDS, WebPage, WebSearchProvider

### Community 64 - "DarkFactoryPilotStep.tsx"
Cohesion: 0.29
Nodes (7): Page(), DarkFactoryPilotStep(), save(), Metric(), steps, toggleTo(), useScreenFields()

### Community 65 - "saved-keys/route.ts"
Cohesion: 0.42
Nodes (8): connection(), PUT(), requestSchema, runtime, value(), secretFields(), settingFields(), listSavedKeys()

### Community 66 - "KeyStorageSection.tsx"
Cohesion: 0.28
Nodes (5): KeyStorageSection(), label(), Props, CONNECTIONS, rowConnection()

### Community 67 - "@neondatabase/serverless"
Cohesion: 0.25
Nodes (6): @neondatabase/serverless@^1.1.0, @neondatabase/serverless, client, directory, parsed, url

### Community 68 - "package.json"
Cohesion: 0.14
Nodes (13): @ai-sdk/openai@^3.0.36, mem0ai@^3.3.0, neo4j-driver@^6, tailwind-merge@^3.6.0, engines, node, name, private (+5 more)

### Community 69 - "Security Policy"
Cohesion: 0.40
Nodes (4): Reporting a Vulnerability, Security Policy, Supported Versions, What to expect

## Knowledge Gaps
- **2 isolated node(s):** `npx`, `@auth0/auth0-mcp-server`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 514 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `enterprise-context-graph.ts`, `account-data.ts`, `Card`, `calculations.ts`, `dependencies`, `react`, `AdvisorCopilot.tsx`, `consent.ts`, `FactoryPodDemo.tsx`, `dark-factory-store.ts`, `organization-context/route.ts`, `typesafe-opportunities.ts`, `pod-run/route.ts`, `GovernanceDeepDive.tsx`, `provider-config.ts`, `DarkFactoryCharterStep.tsx`, `recommend/route.ts`, `getDecisionModelConfig`, `advisor/chat/route.ts`, `saved-keys.ts`, `sessionAiKeyHeaders`, `DarkFactoryPilotStep.tsx`, `saved-keys/route.ts`, `package.json`?**
  _High betweenness centrality (0.156) - this node is a cross-community bridge._
- **What connects `npx`, `@auth0/auth0-mcp-server` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `enterprise-context-graph.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1021021021021021 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `Card`, `calculations.ts`, `GeneratedArchitectureDiagram.tsx`, `journey-state.ts`, `dependencies`, `PrioritizationMatrix.tsx`, `IntakeWizard.tsx`, `AdvisorCopilot.tsx`, `CopilotThread.tsx`, `MaturitySunburst.tsx`, `consent.ts`, `FactoryPodDemo.tsx`, `TypeSafeDecisionTrace.tsx`, `DarkFactoryCharterStep.tsx`, `ModelSettingsPanel.tsx`, `StackDetail.tsx`, `BusinessCaseWorkspace.tsx`, `next`, `sessionAiKeyHeaders`, `DarkFactoryPilotStep.tsx`, `KeyStorageSection.tsx`, `package.json`?**
  _High betweenness centrality (0.081) - this node is a cross-community bridge._
- **Should `account-data.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.056842105263157895 - nodes in this community are weakly interconnected._
- **Why does `useAdvisorStore` connect `useAdvisorStore` to `Card`, `calculations.ts`, `GeneratedArchitectureDiagram.tsx`, `journey-state.ts`, `react`, `IntakeWizard.tsx`, `AdvisorCopilot.tsx`, `DarkFactoryCharterStep.tsx`, `StackDetail.tsx`, `BusinessCaseWorkspace.tsx`?**
  _High betweenness centrality (0.026) - this node is a cross-community bridge._
- **Should `env` be split into smaller, more focused modules?**
  _Cohesion score 0.07142857142857142 - nodes in this community are weakly interconnected._
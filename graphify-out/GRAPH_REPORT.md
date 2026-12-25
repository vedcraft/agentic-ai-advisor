# Graph Report - agentic-ai-advisor  (2026-12-25)

## Corpus Check
- 178 files · ~106,846 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 7 file(s) not represented in the graph (top: .woff2 3, (none) 2, .example 1)

## Summary
- 1156 nodes · 2698 edges · 65 communities (51 shown, 14 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 9 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `8d617cac`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- enterprise-context-graph.ts
- typesafe-advisor.ts
- account-data.ts
- env
- Card
- react
- calculations.ts
- Coding agent instructions
- WorkspacePersistence.tsx
- journey-state.ts
- dependencies
- observability.ts
- useAdvisorStore
- types/index.ts
- PrioritizationMatrix.tsx
- Configuration
- IntakeWizard.tsx
- sessionAiKeyHeaders
- ADRWorkspace.tsx
- 0000_robust_cyclops.sql
- MaturitySunburst.tsx
- steps
- advisor-store.ts
- compilerOptions
- components.json
- next
- FactoryPodDemo.tsx
- dark-factory-store.ts
- Agentic AI Maturity Framework
- organization-context/route.ts
- typesafe-opportunities.ts
- advisor-memory.ts
- pod-run/route.ts
- GovernanceDeepDive.tsx
- TechnicalDetailsPanel.tsx
- devDependencies
- AdvisorCopilot.tsx
- react
- scripts
- recommend/route.ts
- architecture-fit/route.ts
- @ai-sdk/azure
- ModelSettings
- intake-normalize/route.ts
- decision-model.ts
- AdvisorRequest
- agent-search/route.ts
- reference-architecture/route.ts
- vercel.json
- 0005_terms_and_privacy.sql
- 0004_snapshot_compat.sql
- auth0
- eslint.config.mjs
- postcss.config.mjs
- @ai-sdk/amazon-bedrock
- @copilotkit/runtime
- wiki/README.md
- falkordb
- neo4j-driver
- @opentelemetry/api
- react-dom@19.2.4
- zustand
- tailwind-merge
- package.json

## God Nodes (most connected - your core abstractions)
1. `useAdvisorStore` - 59 edges
2. `next` - 46 edges
3. `react` - 35 edges
4. `sessionAiKeyHeaders()` - 32 edges
5. `observeRequest()` - 25 edges
6. `Card()` - 24 edges
7. `accountStorageKey()` - 24 edges
8. `CardContent()` - 22 edges
9. `CardHeader()` - 20 edges
10. `CardTitle()` - 20 edges

## Surprising Connections (you probably didn't know these)
- `In-Wizard AI Assistant (CopilotKit)` --references--> `queryEnterpriseContextGraph()`  [INFERRED]
  README.md → src/services/enterprise-context-graph.ts
- `Store boundaries` --references--> `darkFactorySnapshot()`  [INFERRED]
  docs/codebase-guide.md → src/store/dark-factory-store.ts
- `API route conventions` --references--> `accountScope()`  [INFERRED]
  docs/codebase-guide.md → src/lib/account-scope.ts
- `Workspace persistence details` --references--> `accountScope()`  [INFERRED]
  docs/codebase-guide.md → src/lib/account-scope.ts
- `Memory, graph, research, and traces` --references--> `observeRequest()`  [INFERRED]
  docs/codebase-guide.md → src/services/observability.ts

## Import Cycles
- None detected.

## Communities (65 total, 14 thin omitted)

### Community 0 - "enterprise-context-graph.ts"
Cohesion: 0.07
Nodes (47): agentModel(), ChatBody, handlePost(), Message, ModelSettings, POST(), read(), recentMessages() (+39 more)

### Community 1 - "typesafe-advisor.ts"
Cohesion: 0.17
Nodes (13): AdvisorJudgments, buildTypeSafeQuestions(), CandidateJudgment, candidateKey(), candidateState(), evaluateAdvisorWithDecisionModel(), evaluateAdvisorWithTypeSafe(), IntakeJudgments (+5 more)

### Community 2 - "account-data.ts"
Cohesion: 0.07
Nodes (53): AI providers, API route conventions, Codebase guide, Domain calculations, Find behavior by concern, Service responsibilities, Start at the route, Store boundaries (+45 more)

### Community 3 - "env"
Cohesion: 0.07
Nodes (27): concurrency, cancel-in-progress, group, APP_BASE_URL, AUTH0_CLIENT_ID, AUTH0_CLIENT_SECRET, AUTH0_DOMAIN, AUTH0_SECRET (+19 more)

### Community 4 - "Card"
Cohesion: 0.14
Nodes (30): AgentPlatformPage(), registryKinds, RegistryPage(), Page(), BuildingBlock, BuildingBlockCard(), BuildingBlockGroup, EnterpriseAgentPlatform() (+22 more)

### Community 5 - "react"
Cohesion: 0.12
Nodes (25): Page(), Page(), Page(), Page(), Page(), ArtifactHandoff(), HandoffCard(), Stage (+17 more)

### Community 6 - "calculations.ts"
Cohesion: 0.14
Nodes (30): send(), Header(), TABS, Sidebar(), SidebarItem, BusinessCaseDetail(), BusinessCaseTable(), BusinessCaseWorkspace() (+22 more)

### Community 7 - "Coding agent instructions"
Cohesion: 0.10
Nodes (18): Authentication and configuration, Before finishing, Coding agent instructions, graphify, Next.js upgrade reminders, Project overview, Repository conventions, This is NOT the Next.js you know (+10 more)

### Community 8 - "WorkspacePersistence.tsx"
Cohesion: 0.09
Nodes (34): hasPendingSave(), pendingKey(), SavedWorkspace, saveRemote(), snapshot(), snapshotKey(), WorkspacePersistence(), ArchitectureBand() (+26 more)

### Community 9 - "journey-state.ts"
Cohesion: 0.12
Nodes (27): JourneyPersistence(), ThemeToggle(), toggleTheme(), decodeJourneyPersistence(), encodeJourneyPersistence(), JOURNEY_STEPS, JOURNEY_STORAGE_KEY, JourneyPersistence (+19 more)

### Community 10 - "dependencies"
Cohesion: 0.11
Nodes (18): dependencies, ai@5, @auth0/nextjs-auth0@^4, class-variance-authority@^0.7.1, clsx@^2.1.1, @langfuse/tracing@^6.1.1, mem0ai@^3.3.0, @neondatabase/serverless@^1.1.0 (+10 more)

### Community 11 - "observability.ts"
Cohesion: 0.21
Nodes (14): Memory, graph, research, and traces, active, ActiveTrace, exporter(), limitedContent(), ObservabilityConfig, observabilityConfig(), ObservabilityProvider (+6 more)

### Community 12 - "useAdvisorStore"
Cohesion: 0.14
Nodes (26): tabs, WorkspacePage(), AdvisorShell(), AssumptionsStrip(), Guidance(), GuidedArchitectureWorkspace(), GuidedJourney(), StepRail() (+18 more)

### Community 13 - "types/index.ts"
Cohesion: 0.06
Nodes (32): MEMORY_TYPES, ENTERPRISE_PLATFORMS, FRAMEWORK_RADAR, REFERENCE_USE_CASES, USE_CASES, ADRDecisionRow, ADRRowInput, ADR (+24 more)

### Community 14 - "PrioritizationMatrix.tsx"
Cohesion: 0.13
Nodes (22): recharts@^3.9.1, recharts, AXIS_LABEL, AXIS_VALUE, BUBBLE_SIZE, BubbleShape(), chartConfig, jitter() (+14 more)

### Community 15 - "Configuration"
Cohesion: 0.06
Nodes (35): Advisor workflow, API boundaries, Architecture, Authentication and account ownership, Further reading, Integrations, Main runtime paths, Runtime overview (+27 more)

### Community 16 - "IntakeWizard.tsx"
Cohesion: 0.11
Nodes (21): AUTOMATION_OPTIONS, Choice, CONSTRAINT_OPTIONS, HybridChoiceField(), OUTCOME_OPTIONS, IntakeWizard(), generateCases(), researchOrganization() (+13 more)

### Community 17 - "sessionAiKeyHeaders"
Cohesion: 0.19
Nodes (15): AccountPage(), metadata, DashboardPage(), journeys, Workspace, WorkspaceManager(), open(), browserData() (+7 more)

### Community 18 - "ADRWorkspace.tsx"
Cohesion: 0.31
Nodes (9): ADRDetail(), Badge(), EFFORT_CONFIG, IMPACT_CONFIG, ADRWorkspace(), DecisionTable(), IMPACT_STYLE, Pill() (+1 more)

### Community 19 - "0000_robust_cyclops.sql"
Cohesion: 0.07
Nodes (35): "adr_decisions", "advisor_workspaces", advisor_workspaces_organization_idx, advisor_workspaces_owner_idx, "architecture_selections", "capability_assessments", "generation_runs", generation_runs_workspace_created_idx (+27 more)

### Community 20 - "MaturitySunburst.tsx"
Cohesion: 0.14
Nodes (19): arcPath(), averageForLayers(), buildGeometry(), DARK_FACTORY_CAPABILITIES, DARK_FACTORY_STEPS, DomainArc, DomainDef, DOMAINS (+11 more)

### Community 21 - "steps"
Cohesion: 0.10
Nodes (20): runs-on, steps, jobs, build-and-publish-wiki, name, on, push, workflow_dispatch (+12 more)

### Community 22 - "advisor-store.ts"
Cohesion: 0.19
Nodes (15): exitJourneyState(), applyReferenceFallback(), presentRecommendationError(), recommendationFailed(), recommendationStarted(), recommendationSucceeded(), AdvisorActions, AdvisorStore (+7 more)

### Community 23 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 24 - "components.json"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 25 - "next"
Cohesion: 0.07
Nodes (42): nextConfig, next, DELETE(), handle(), POST(), runtime, POST(), runtime (+34 more)

### Community 26 - "FactoryPodDemo.tsx"
Cohesion: 0.13
Nodes (14): Page(), DemoState, departments, FactoryPodDemo(), toggleActiveMember(), updatePod(), OrgUnit, Persona (+6 more)

### Community 27 - "dark-factory-store.ts"
Cohesion: 0.24
Nodes (16): handlePost(), POST(), evaluateDarkFactoryCharter(), normalizedScore(), READINESS_LEVELS, DarkFactoryState, DEFAULT_DARK_FACTORY_SNAPSHOT, DarkFactorySnapshot (+8 more)

### Community 28 - "Agentic AI Maturity Framework"
Cohesion: 0.12
Nodes (16): About, Agentic AI Maturity Framework, AI Agent Assistant & Integrations, AI Software Factory, Core Application, Data & Memory, Enterprise Control Plane Blueprint, Enterprise Reference Architecture Formulation (+8 more)

### Community 29 - "organization-context/route.ts"
Cohesion: 0.36
Nodes (8): handlePost(), maxDuration, POST(), requestSchema, runtime, getTavilyApiKey(), getTypeSafeApiKey(), sessionKey()

### Community 30 - "typesafe-opportunities.ts"
Cohesion: 0.14
Nodes (16): OrganizationResearchResult, OrganizationResearchSource, researchOrganization(), TavilySearchResponse, AgentSearchCandidate, findPortfolioReviewCases(), FIT_LEVELS, IntakeGroup (+8 more)

### Community 31 - "advisor-memory.ts"
Cohesion: 0.23
Nodes (17): GET(), POST(), PUT(), runtime, GET(), POST(), recordMemoryScope(), client() (+9 more)

### Community 32 - "pod-run/route.ts"
Cohesion: 0.15
Nodes (9): client, directory, parsed, url, handlePost(), POST(), requestSchema, runHarness() (+1 more)

### Community 33 - "GovernanceDeepDive.tsx"
Cohesion: 0.24
Nodes (8): GovernancePage(), awsPractices, googleCapabilities, GovernanceDeepDive(), identities, lifecycle, pillars, toolkit

### Community 34 - "TechnicalDetailsPanel.tsx"
Cohesion: 0.20
Nodes (14): formatLabel(), formatScalar(), TraceBlock(), VisualValue(), DecisionTrace(), formatCost(), formatLatency(), percent() (+6 more)

### Community 35 - "devDependencies"
Cohesion: 0.15
Nodes (13): devDependencies, tailwindcss@^4, @tailwindcss/postcss@^4, @types/node@^20, @types/react@^19, @types/react-dom@^19, typescript@^5, tailwindcss (+5 more)

### Community 36 - "AdvisorCopilot.tsx"
Cohesion: 0.26
Nodes (11): AdvisorCopilot(), newChat(), chatKey(), Chats, legacyKey(), loadChats(), Message, newThread() (+3 more)

### Community 37 - "react"
Cohesion: 0.18
Nodes (18): react, Page(), AutonomyLevel, autonomyOptions, constraintOptions, DarkFactoryCharterStep(), evaluateCharter(), saveCharter() (+10 more)

### Community 38 - "scripts"
Cohesion: 0.25
Nodes (8): scripts, build, db:migrate, dev, lint, start, test:adrs, test:journey

### Community 39 - "recommend/route.ts"
Cohesion: 0.20
Nodes (14): areas, Execution, fraction(), generate(), handlePost(), investment(), normalize(), POST() (+6 more)

### Community 40 - "architecture-fit/route.ts"
Cohesion: 0.32
Nodes (7): zod@^4.4.3, zod, bodySchema, handlePost(), POST(), runtime, evaluateArchitectureFit()

### Community 43 - "intake-normalize/route.ts"
Cohesion: 0.28
Nodes (8): bodySchema, group, handlePost(), option, POST(), runtime, fragments(), normalizeIntake()

### Community 44 - "decision-model.ts"
Cohesion: 0.25
Nodes (6): createDecisionModel(), DecisionModelConfig, DecisionModelId, getDecisionModelConfig(), SystemOneInput, SystemOneResult

### Community 45 - "AdvisorRequest"
Cohesion: 0.43
Nodes (3): AdvisorApiService, AdvisorRequest, AdvisorResponse

### Community 46 - "agent-search/route.ts"
Cohesion: 0.47
Nodes (5): bodySchema, handlePost(), POST(), runtime, rankAgentsSemantically()

### Community 47 - "reference-architecture/route.ts"
Cohesion: 0.47
Nodes (5): bodySchema, handlePost(), POST(), runtime, recommendReferenceArchitecture()

### Community 48 - "vercel.json"
Cohesion: 0.50
Nodes (3): buildCommand, framework, $schema

### Community 49 - "0005_terms_and_privacy.sql"
Cohesion: 0.50
Nodes (4): data_deletion_requests, terms_acceptances, terms_acceptances_active_unique, user_memory_scopes

### Community 51 - "auth0"
Cohesion: 0.50
Nodes (3): npx, auth0, @auth0/auth0-mcp-server

### Community 52 - "eslint.config.mjs"
Cohesion: 0.33
Nodes (5): eslintConfig, eslint@^9, eslint-config-next@16.5.3, eslint, eslint-config-next

### Community 68 - "package.json"
Cohesion: 0.14
Nodes (13): @langfuse/otel@^6.1.1, @modelcontextprotocol/sdk@^1.32.2, @opentelemetry/sdk-trace-base@^2.2.0, @typesafe-ai/sdk@^0.6.0, engines, node, name, private (+5 more)

## Knowledge Gaps
- **2 isolated node(s):** `npx`, `@auth0/auth0-mcp-server`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 392 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `enterprise-context-graph.ts`, `account-data.ts`, `Card`, `react`, `calculations.ts`, `dependencies`, `useAdvisorStore`, `IntakeWizard.tsx`, `sessionAiKeyHeaders`, `FactoryPodDemo.tsx`, `dark-factory-store.ts`, `organization-context/route.ts`, `advisor-memory.ts`, `pod-run/route.ts`, `GovernanceDeepDive.tsx`, `react`, `recommend/route.ts`, `architecture-fit/route.ts`, `intake-normalize/route.ts`, `agent-search/route.ts`, `reference-architecture/route.ts`, `package.json`?**
  _High betweenness centrality (0.205) - this node is a cross-community bridge._
- **What connects `npx`, `@auth0/auth0-mcp-server` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `enterprise-context-graph.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06939890710382514 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `enterprise-context-graph.ts`, `Card`, `react`, `calculations.ts`, `WorkspacePersistence.tsx`, `journey-state.ts`, `dependencies`, `useAdvisorStore`, `PrioritizationMatrix.tsx`, `IntakeWizard.tsx`, `sessionAiKeyHeaders`, `ADRWorkspace.tsx`, `MaturitySunburst.tsx`, `next`, `FactoryPodDemo.tsx`, `TechnicalDetailsPanel.tsx`, `AdvisorCopilot.tsx`, `package.json`?**
  _High betweenness centrality (0.110) - this node is a cross-community bridge._
- **Should `account-data.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07192460317460317 - nodes in this community are weakly interconnected._
- **Why does `useAdvisorStore` connect `useAdvisorStore` to `Card`, `calculations.ts`, `WorkspacePersistence.tsx`, `journey-state.ts`, `IntakeWizard.tsx`, `ADRWorkspace.tsx`, `advisor-store.ts`, `TechnicalDetailsPanel.tsx`, `AdvisorCopilot.tsx`, `react`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._
- **Should `env` be split into smaller, more focused modules?**
  _Cohesion score 0.07142857142857142 - nodes in this community are weakly interconnected._
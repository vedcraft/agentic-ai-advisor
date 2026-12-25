# Graph Report - agentic-ai-advisor  (2026-12-24)

## Corpus Check
- 163 files · ~101,855 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 1094 nodes · 2169 edges · 69 communities (50 shown, 19 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 3 edges (avg confidence: 0.5)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `2a0867ec`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- enterprise-context-graph.ts
- typesafe-advisor.ts
- AdvisorCopilot.tsx
- properties
- card.tsx
- DarkFactoryCharterStep.tsx
- calculations.ts
- Coding agent instructions
- GeneratedArchitectureDiagram.tsx
- journey-state.ts
- dependencies
- observability.ts
- useAdvisorStore
- types/index.ts
- PrioritizationMatrix.tsx
- Configuration
- IntakeWizard.tsx
- recommend/route.ts
- data/index.ts
- StackDetail.tsx
- MaturitySunburst.tsx
- journey.ts
- advisor-store.ts
- compilerOptions
- components.json
- advisor-memory.ts
- FactoryPodDemo.tsx
- required
- Agentic AI Maturity Framework
- organization-context/route.ts
- typesafe-opportunities.ts
- assumptionNotes
- chart.tsx
- GovernanceDeepDive.tsx
- TypeSafeDecisionTrace.tsx
- devDependencies
- ThemeToggle.tsx
- workflow-advisor-recommendation.schema.json
- scripts
- cn
- RegistryIllustration.tsx
- UseCase
- agent-search/route.ts
- intake-normalize/route.ts
- services/adrs.ts
- AdvisorRequest
- TabId
- reference-architecture/route.ts
- vercel.json
- @auth0/nextjs-auth0
- clsx
- auth0
- eslint.config.mjs
- postcss.config.mjs
- @copilotkit/runtime
- wiki/README.md
- @langfuse/tracing
- mem0ai
- @modelcontextprotocol/sdk
- neo4j-driver
- next.config.ts
- @opentelemetry/api
- @opentelemetry/exporter-trace-otlp-http
- react-dom
- tailwind-merge
- @typesafe-ai/sdk
- zod
- zustand

## God Nodes (most connected - your core abstractions)
1. `useAdvisorStore` - 49 edges
2. `sessionAiKeyHeaders()` - 25 edges
3. `observeRequest()` - 23 edges
4. `accountStorageKey()` - 19 edges
5. `cn()` - 18 edges
6. `useModelSettingsStore` - 17 edges
7. `required` - 16 edges
8. `compilerOptions` - 16 edges
9. `useDarkFactoryStore` - 15 edges
10. `LAYERS` - 14 edges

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

## Communities (69 total, 19 thin omitted)

### Community 0 - "enterprise-context-graph.ts"
Cohesion: 0.07
Nodes (48): client, directory, parsed, url, agentModel(), ChatBody, handlePost(), Message (+40 more)

### Community 1 - "typesafe-advisor.ts"
Cohesion: 0.13
Nodes (19): createDecisionModel(), DecisionModelConfig, DecisionModelId, getDecisionModelConfig(), SystemOneInput, SystemOneResult, AdvisorJudgments, buildTypeSafeQuestions() (+11 more)

### Community 2 - "AdvisorCopilot.tsx"
Cohesion: 0.11
Nodes (36): GET(), kind(), PUT(), runtime, GET(), kind(), PUT(), runtime (+28 more)

### Community 3 - "properties"
Cohesion: 0.04
Nodes (47): properties, $ref, maxLength, minLength, type, $ref, $ref, maxLength (+39 more)

### Community 4 - "card.tsx"
Cohesion: 0.24
Nodes (11): controlLoop, DarkFactoryKickoff(), journeySteps, AdoptionRoadmap(), phaseIndexForReadiness(), PHASES, Card(), CardContent() (+3 more)

### Community 5 - "DarkFactoryCharterStep.tsx"
Cohesion: 0.06
Nodes (52): handlePost(), POST(), journeys, ArtifactHandoff(), Stage, stageNames, AutonomyLevel, autonomyOptions (+44 more)

### Community 6 - "calculations.ts"
Cohesion: 0.21
Nodes (20): Header(), TABS, Sidebar(), SidebarItem, BusinessCaseDetail(), BusinessCaseTable(), BusinessCaseWorkspace(), BusinessCaseWorkspaceProps (+12 more)

### Community 7 - "Coding agent instructions"
Cohesion: 0.06
Nodes (30): Authentication and configuration, Before finishing, Coding agent instructions, graphify, Next.js upgrade reminders, Project overview, Repository conventions, This is NOT the Next.js you know (+22 more)

### Community 8 - "GeneratedArchitectureDiagram.tsx"
Cohesion: 0.14
Nodes (22): ArchitectureBand(), ArchitectureBandProps, ArchitectureDiagram(), ArchitectureGapPanel(), BillOfMaterials(), ArchitectureFlow(), GeneratedArchitectureDiagram(), PLANES (+14 more)

### Community 9 - "journey-state.ts"
Cohesion: 0.33
Nodes (12): advanceJourneyState(), backJourneyState(), finishJourneyState(), JourneyNavigationState, markVisited(), setJourneyStepState(), startJourneyState(), withStep() (+4 more)

### Community 10 - "dependencies"
Cohesion: 0.10
Nodes (21): ai, @ai-sdk/amazon-bedrock, @ai-sdk/azure, class-variance-authority, falkordb, @langfuse/otel, @neondatabase/serverless, next (+13 more)

### Community 11 - "observability.ts"
Cohesion: 0.17
Nodes (18): runAgent(), handlePost(), POST(), requestSchema, runHarness(), runtime, active, ActiveTrace (+10 more)

### Community 12 - "useAdvisorStore"
Cohesion: 0.16
Nodes (17): AdvisorShell(), GuidedJourney(), IntakeWizard(), formatLabel(), formatScalar(), TechnicalDetailsPanel(), VisualValue(), ADRWorkspace() (+9 more)

### Community 13 - "types/index.ts"
Cohesion: 0.08
Nodes (22): MEMORY_TYPES, ADRStatus, AdvisorGenerationRequest, DecisionCall, DecisionCandidateTrace, JourneyAgentHandoff, Layer, LayerOption (+14 more)

### Community 14 - "PrioritizationMatrix.tsx"
Cohesion: 0.25
Nodes (9): AXIS_LABEL, AXIS_VALUE, BUBBLE_SIZE, BubbleShape(), jitter(), MatrixPoint, PrioritizationMatrix(), radiusFor() (+1 more)

### Community 15 - "Configuration"
Cohesion: 0.06
Nodes (35): Advisor workflow, API boundaries, Architecture, Authentication and account ownership, Further reading, Integrations, Main runtime paths, Runtime overview (+27 more)

### Community 16 - "IntakeWizard.tsx"
Cohesion: 0.11
Nodes (17): AssumptionsStrip(), AUTOMATION_OPTIONS, Choice, CONSTRAINT_OPTIONS, HybridChoiceField(), OUTCOME_OPTIONS, SCOPE_OPTIONS, SliderField() (+9 more)

### Community 17 - "recommend/route.ts"
Cohesion: 0.20
Nodes (14): areas, Execution, fraction(), generate(), handlePost(), investment(), normalize(), POST() (+6 more)

### Community 18 - "data/index.ts"
Cohesion: 0.24
Nodes (5): ADRDetail(), EFFORT_CONFIG, IMPACT_CONFIG, IMPACT_STYLE, ADRS

### Community 19 - "StackDetail.tsx"
Cohesion: 0.13
Nodes (12): CELL_MAP, EfficiencyFramework(), FrameworkCell, getVendorClass(), PILLAR_LABELS, TIER_LABELS, VENDOR_COLORS, RING_CONFIG (+4 more)

### Community 20 - "MaturitySunburst.tsx"
Cohesion: 0.15
Nodes (19): arcPath(), averageForLayers(), buildGeometry(), DARK_FACTORY_CAPABILITIES, DARK_FACTORY_STEPS, DomainArc, DomainDef, DOMAINS (+11 more)

### Community 21 - "journey.ts"
Cohesion: 0.29
Nodes (10): JourneyPersistence(), decodeJourneyPersistence(), encodeJourneyPersistence(), JOURNEY_STEPS, JOURNEY_STORAGE_KEY, JourneyPersistence, journeyStepToTab(), nextJourneyStep() (+2 more)

### Community 22 - "advisor-store.ts"
Cohesion: 0.23
Nodes (14): exitJourneyState(), applyReferenceFallback(), presentRecommendationError(), recommendationFailed(), recommendationStarted(), recommendationSucceeded(), AdvisorActions, AdvisorStore (+6 more)

### Community 23 - "compilerOptions"
Cohesion: 0.07
Nodes (29): dom, dom.iterable, esnext, **/*.mts, .next/dev/types/**/*.ts, next-env.d.ts, .next/types/**/*.ts, node_modules (+21 more)

### Community 24 - "components.json"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 25 - "advisor-memory.ts"
Cohesion: 0.10
Nodes (27): GET(), POST(), PUT(), runtime, GET(), POST(), lexendDeca, metadata (+19 more)

### Community 26 - "FactoryPodDemo.tsx"
Cohesion: 0.15
Nodes (9): DemoState, departments, OrgUnit, Persona, Pod, Run, seed, seedPersonas (+1 more)

### Community 27 - "required"
Cohesion: 0.05
Nodes (39): required, type, allOf, unevaluatedProperties, $defs, baseUseCase, costUseCase, priorityRating (+31 more)

### Community 28 - "Agentic AI Maturity Framework"
Cohesion: 0.12
Nodes (15): About, Agentic AI Maturity Framework, AI Agent Assistant & Integrations, AI Software Factory, Core Application, Data & Memory, Enterprise Control Plane Blueprint, Enterprise Reference Architecture Formulation (+7 more)

### Community 29 - "organization-context/route.ts"
Cohesion: 0.21
Nodes (13): handlePost(), maxDuration, POST(), requestSchema, runtime, OrganizationResearchResult, OrganizationResearchSource, researchOrganization() (+5 more)

### Community 30 - "typesafe-opportunities.ts"
Cohesion: 0.15
Nodes (17): bodySchema, handlePost(), POST(), runtime, AgentSearchCandidate, evaluateArchitectureFit(), findPortfolioReviewCases(), FIT_LEVELS (+9 more)

### Community 31 - "assumptionNotes"
Cohesion: 0.06
Nodes (39): items, maxItems, minItems, type, uniqueItems, discovery, additionalProperties, properties (+31 more)

### Community 32 - "chart.tsx"
Cohesion: 0.26
Nodes (10): react, react, ChartConfig, ChartContainer(), ChartContext, ChartContextProps, ChartLegendContent(), ChartTooltipContent() (+2 more)

### Community 33 - "GovernanceDeepDive.tsx"
Cohesion: 0.22
Nodes (7): awsPractices, googleCapabilities, GovernanceDeepDive(), identities, lifecycle, pillars, toolkit

### Community 34 - "TypeSafeDecisionTrace.tsx"
Cohesion: 0.29
Nodes (7): DecisionTrace(), formatCost(), formatLatency(), percent(), providerLabel(), whole, DecisionTrace

### Community 35 - "devDependencies"
Cohesion: 0.12
Nodes (17): eslint, eslint-config-next, devDependencies, eslint, eslint-config-next, tailwindcss, @tailwindcss/postcss, @types/node (+9 more)

### Community 36 - "ThemeToggle.tsx"
Cohesion: 0.54
Nodes (5): ThemeToggle(), applyTheme(), getStoredTheme(), Theme, THEME_STORAGE_KEY

### Community 37 - "workflow-advisor-recommendation.schema.json"
Cohesion: 0.06
Nodes (31): additionalProperties, const, description, $id, oneOf, maxLength, minLength, type (+23 more)

### Community 38 - "scripts"
Cohesion: 0.14
Nodes (13): engines, node, name, private, scripts, build, db:migrate, dev (+5 more)

### Community 39 - "cn"
Cohesion: 0.23
Nodes (8): BuildingBlock, BuildingBlockCard(), BuildingBlockGroup, EnterpriseAgentPlatform(), groups, operatingFlow, MemoryArchitectureBuilder(), cn()

### Community 40 - "RegistryIllustration.tsx"
Cohesion: 0.27
Nodes (7): registryKinds, RegistryConfig, RegistryIllustration(), RegistryItem, RegistryKind, registryTabs, statusTone()

### Community 41 - "UseCase"
Cohesion: 0.28
Nodes (7): REFERENCE_USE_CASES, USE_CASES, BusinessCaseRow, ReferenceArchitectureInput, FinancialAssumptions, UseCase, UseCaseMetrics

### Community 42 - "agent-search/route.ts"
Cohesion: 0.47
Nodes (5): bodySchema, handlePost(), POST(), runtime, rankAgentsSemantically()

### Community 43 - "intake-normalize/route.ts"
Cohesion: 0.33
Nodes (6): bodySchema, group, handlePost(), option, POST(), runtime

### Community 44 - "services/adrs.ts"
Cohesion: 0.36
Nodes (6): ADRDecisionRow, ADRRowInput, buildADRDecisionRows(), ADR, ADRImpact, ADROption

### Community 45 - "AdvisorRequest"
Cohesion: 0.43
Nodes (3): AdvisorApiService, AdvisorRequest, AdvisorResponse

### Community 47 - "reference-architecture/route.ts"
Cohesion: 0.47
Nodes (5): bodySchema, handlePost(), POST(), runtime, recommendReferenceArchitecture()

### Community 48 - "vercel.json"
Cohesion: 0.50
Nodes (3): buildCommand, framework, $schema

### Community 51 - "auth0"
Cohesion: 0.50
Nodes (3): npx, auth0, @auth0/auth0-mcp-server

## Knowledge Gaps
- **449 isolated node(s):** `npx`, `@auth0/auth0-mcp-server`, `$schema`, `style`, `rsc` (+444 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **19 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `dependencies` connect `dependencies` to `chart.tsx`, `react-dom`, `tailwind-merge`, `@typesafe-ai/sdk`, `zod`, `zustand`, `scripts`, `@auth0/nextjs-auth0`, `clsx`, `@copilotkit/runtime`, `@langfuse/tracing`, `mem0ai`, `@modelcontextprotocol/sdk`, `neo4j-driver`, `@opentelemetry/api`, `@opentelemetry/exporter-trace-otlp-http`?**
  _High betweenness centrality (0.112) - this node is a cross-community bridge._
- **Why does `react` connect `chart.tsx` to `dependencies`?**
  _High betweenness centrality (0.068) - this node is a cross-community bridge._
- **Why does `ChartContainer()` connect `chart.tsx` to `PrioritizationMatrix.tsx`, `cn`?**
  _High betweenness centrality (0.053) - this node is a cross-community bridge._
- **What connects `npx`, `@auth0/auth0-mcp-server`, `$schema` to the rest of the system?**
  _449 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `enterprise-context-graph.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06721215663354763 - nodes in this community are weakly interconnected._
- **Should `typesafe-advisor.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12648221343873517 - nodes in this community are weakly interconnected._
- **Should `AdvisorCopilot.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.10852713178294573 - nodes in this community are weakly interconnected._
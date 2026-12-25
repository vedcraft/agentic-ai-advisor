# Graph Report - agentic-ai-advisor  (2026-12-24)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 1008 nodes · 2138 edges · 55 communities (51 shown, 3 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 3 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a5652e62`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Community 0
- Community 1
- Community 2
- Community 3
- Community 4
- Community 5
- Community 6
- Community 7
- Community 8
- Community 9
- Community 10
- Community 11
- Community 12
- Community 13
- Community 14
- Community 15
- Community 16
- Community 17
- Community 18
- Community 19
- Community 20
- Community 21
- Community 22
- Community 23
- Community 24
- Community 25
- Community 26
- Community 27
- Community 28
- Community 29
- Community 30
- Community 31
- Community 32
- Community 33
- Community 34
- Community 35
- Community 36
- Community 37
- Community 38
- Community 39
- Community 40
- Community 41
- Community 42
- Community 43
- Community 44
- Community 45
- Community 46
- Community 47
- Community 48
- Community 49
- Community 50
- Community 51
- Community 52
- Community 53

## God Nodes (most connected - your core abstractions)
1. `useAdvisorStore` - 59 edges
2. `react` - 32 edges
3. `sessionAiKeyHeaders()` - 25 edges
4. `observeRequest()` - 23 edges
5. `accountStorageKey()` - 19 edges
6. `cn()` - 18 edges
7. `useModelSettingsStore` - 17 edges
8. `compilerOptions` - 16 edges
9. `useDarkFactoryStore` - 15 edges
10. `observe()` - 14 edges

## Surprising Connections (you probably didn't know these)
- `SliderField()` --calls--> `useAdvisorStore`  [EXTRACTED]
  src/components/layout/IntakeWizard.tsx → src/store/advisor-store.ts
- `ReferenceArchitectureInput` --references--> `UseCase`  [EXTRACTED]
  src/services/typesafe-opportunities.ts → src/types/index.ts
- `handlePost()` --calls--> `getTypeSafeApiKey()`  [EXTRACTED]
  src/app/api/advisor/agent-search/route.ts → src/services/request-ai-keys.ts
- `POST()` --calls--> `observeRequest()`  [EXTRACTED]
  src/app/api/advisor/agent-search/route.ts → src/services/observability.ts
- `handlePost()` --calls--> `getTypeSafeApiKey()`  [EXTRACTED]
  src/app/api/advisor/architecture-fit/route.ts → src/services/request-ai-keys.ts

## Import Cycles
- None detected.

## Communities (55 total, 3 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.06
Nodes (52): @ai-sdk/amazon-bedrock, @ai-sdk/azure, falkordb, neo4j-driver, agentModel(), ChatBody, handlePost(), Message (+44 more)

### Community 1 - "Community 1"
Cohesion: 0.06
Nodes (52): ai, @typesafe-ai/sdk, GET(), POST(), PUT(), runtime, areas, Execution (+44 more)

### Community 2 - "Community 2"
Cohesion: 0.09
Nodes (41): @neondatabase/serverless, GET(), kind(), PUT(), runtime, GET(), kind(), PUT() (+33 more)

### Community 3 - "Community 3"
Cohesion: 0.04
Nodes (45): properties, $ref, maxLength, minLength, type, $ref, $ref, maxLength (+37 more)

### Community 4 - "Community 4"
Cohesion: 0.11
Nodes (26): registryKinds, BuildingBlock, BuildingBlockCard(), BuildingBlockGroup, EnterpriseAgentPlatform(), groups, operatingFlow, RegistryConfig (+18 more)

### Community 5 - "Community 5"
Cohesion: 0.12
Nodes (19): ArtifactHandoff(), Stage, stageNames, AutonomyLevel, autonomyOptions, constraintOptions, DarkFactoryCharterStep(), DarkFactoryControlsStep() (+11 more)

### Community 6 - "Community 6"
Cohesion: 0.16
Nodes (26): Header(), TABS, Sidebar(), SidebarItem, BusinessCaseDetail(), BusinessCaseTable(), BusinessCaseWorkspace(), BusinessCaseWorkspaceProps (+18 more)

### Community 7 - "Community 7"
Cohesion: 0.06
Nodes (30): Authentication and configuration, Before finishing, Coding agent instructions, graphify, Next.js upgrade reminders, Project overview, Repository conventions, This is NOT the Next.js you know (+22 more)

### Community 8 - "Community 8"
Cohesion: 0.14
Nodes (20): zustand, ArchitectureBand(), ArchitectureBandProps, ArchitectureDetail(), ArchitectureDiagram(), ArchitectureGapPanel(), BillOfMaterials(), ARCHITECTURE_LAYERS (+12 more)

### Community 9 - "Community 9"
Cohesion: 0.17
Nodes (22): JourneyPersistence(), decodeJourneyPersistence(), encodeJourneyPersistence(), JOURNEY_STEPS, JOURNEY_STORAGE_KEY, JourneyPersistence, journeyStepToTab(), nextJourneyStep() (+14 more)

### Community 10 - "Community 10"
Cohesion: 0.08
Nodes (26): dependencies, ai, @ai-sdk/amazon-bedrock, @ai-sdk/azure, @auth0/nextjs-auth0, class-variance-authority, clsx, @copilotkit/runtime (+18 more)

### Community 11 - "Community 11"
Cohesion: 0.13
Nodes (24): @langfuse/otel, @langfuse/tracing, @opentelemetry/api, @opentelemetry/exporter-trace-otlp-http, @opentelemetry/sdk-trace-base, runAgent(), handlePost(), POST() (+16 more)

### Community 12 - "Community 12"
Cohesion: 0.14
Nodes (13): tabs, AdvisorShell(), AssumptionsStrip(), GuidedJourney(), IntakeWizard(), formatLabel(), formatScalar(), TechnicalDetailsPanel() (+5 more)

### Community 13 - "Community 13"
Cohesion: 0.08
Nodes (20): REFERENCE_USE_CASES, USE_CASES, ADRStatus, AdvisorGenerationRequest, DecisionCall, DecisionCandidateTrace, JourneyAgentHandoff, LayerOption (+12 more)

### Community 14 - "Community 14"
Cohesion: 0.13
Nodes (19): recharts, AXIS_LABEL, AXIS_VALUE, BUBBLE_SIZE, BubbleShape(), chartConfig, jitter(), MatrixPoint (+11 more)

### Community 15 - "Community 15"
Cohesion: 0.09
Nodes (21): engines, node, name, private, version, @auth0/nextjs-auth0, class-variance-authority, clsx (+13 more)

### Community 16 - "Community 16"
Cohesion: 0.14
Nodes (14): AUTOMATION_OPTIONS, Choice, CONSTRAINT_OPTIONS, HybridChoiceField(), OUTCOME_OPTIONS, SCOPE_OPTIONS, SliderField(), AMBITION_MULTIPLIERS (+6 more)

### Community 17 - "Community 17"
Cohesion: 0.24
Nodes (16): handlePost(), POST(), evaluateDarkFactoryCharter(), normalizedScore(), READINESS_LEVELS, DarkFactoryState, DEFAULT_DARK_FACTORY_SNAPSHOT, DarkFactorySnapshot (+8 more)

### Community 18 - "Community 18"
Cohesion: 0.15
Nodes (12): ADRDetail(), EFFORT_CONFIG, IMPACT_CONFIG, ADRWorkspace(), IMPACT_STYLE, ADRS, ADRDecisionRow, ADRRowInput (+4 more)

### Community 19 - "Community 19"
Cohesion: 0.12
Nodes (13): CELL_MAP, EfficiencyFramework(), FrameworkCell, getVendorClass(), PILLAR_LABELS, TIER_LABELS, VENDOR_COLORS, RING_CONFIG (+5 more)

### Community 20 - "Community 20"
Cohesion: 0.14
Nodes (19): arcPath(), averageForLayers(), buildGeometry(), DARK_FACTORY_CAPABILITIES, DARK_FACTORY_STEPS, DomainArc, DomainDef, DOMAINS (+11 more)

### Community 21 - "Community 21"
Cohesion: 0.21
Nodes (13): react, journeys, Message, Workspace, WorkspaceManager(), hasPendingSave(), pendingKey(), SavedWorkspace (+5 more)

### Community 22 - "Community 22"
Cohesion: 0.22
Nodes (16): RetrievedMemoryInsights(), exitJourneyState(), applyReferenceFallback(), presentRecommendationError(), recommendationFailed(), recommendationStarted(), recommendationSucceeded(), AdvisorActions (+8 more)

### Community 23 - "Community 23"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 24 - "Community 24"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 25 - "Community 25"
Cohesion: 0.15
Nodes (10): nextConfig, next, lexendDeca, metadata, roboto, robotoMono, LoginPage(), safeReturnTo() (+2 more)

### Community 26 - "Community 26"
Cohesion: 0.14
Nodes (12): DemoState, departments, FactoryPodDemo(), OrgUnit, Persona, Pod, Run, seed (+4 more)

### Community 27 - "Community 27"
Cohesion: 0.12
Nodes (16): required, type, allOf, unevaluatedProperties, $defs, baseUseCase, costUseCase, priorityRating (+8 more)

### Community 28 - "Community 28"
Cohesion: 0.12
Nodes (15): About, Agentic AI Maturity Framework, AI Agent Assistant & Integrations, AI Software Factory, Core Application, Data & Memory, Enterprise Control Plane Blueprint, Enterprise Reference Architecture Formulation (+7 more)

### Community 29 - "Community 29"
Cohesion: 0.21
Nodes (13): handlePost(), maxDuration, POST(), requestSchema, runtime, OrganizationResearchResult, OrganizationResearchSource, researchOrganization() (+5 more)

### Community 30 - "Community 30"
Cohesion: 0.18
Nodes (13): AgentSearchCandidate, findPortfolioReviewCases(), FIT_LEVELS, fragments(), IntakeGroup, IntakeNormalizationInput, IntakeNormalizationResult, IntakeOption (+5 more)

### Community 31 - "Community 31"
Cohesion: 0.23
Nodes (12): items, maxLength, minLength, type, items, steps, items, maxItems (+4 more)

### Community 32 - "Community 32"
Cohesion: 0.17
Nodes (12): discovery, additionalProperties, properties, required, type, enum, type, origin (+4 more)

### Community 33 - "Community 33"
Cohesion: 0.22
Nodes (7): awsPractices, googleCapabilities, GovernanceDeepDive(), identities, lifecycle, pillars, toolkit

### Community 34 - "Community 34"
Cohesion: 0.29
Nodes (7): DecisionTrace(), formatCost(), formatLatency(), percent(), providerLabel(), whole, DecisionTrace

### Community 35 - "Community 35"
Cohesion: 0.22
Nodes (9): devDependencies, eslint, eslint-config-next, tailwindcss, @tailwindcss/postcss, @types/node, @types/react, @types/react-dom (+1 more)

### Community 36 - "Community 36"
Cohesion: 0.47
Nodes (6): ThemeToggle(), toggleTheme(), applyTheme(), getStoredTheme(), Theme, THEME_STORAGE_KEY

### Community 37 - "Community 37"
Cohesion: 0.25
Nodes (7): additionalProperties, description, $id, required, $schema, title, type

### Community 38 - "Community 38"
Cohesion: 0.25
Nodes (8): scripts, build, db:migrate, dev, lint, start, test:adrs, test:journey

### Community 39 - "Community 39"
Cohesion: 0.29
Nodes (6): ArchitectureFlow(), GeneratedArchitectureDiagram(), PLANES, truncate(), LAYERS, Layer

### Community 40 - "Community 40"
Cohesion: 0.29
Nodes (7): const, suggestedPlan, contains, maxItems, minContains, minItems, type

### Community 41 - "Community 41"
Cohesion: 0.29
Nodes (7): maxLength, minLength, type, properties, narrative, schemaVersion, const

### Community 42 - "Community 42"
Cohesion: 0.38
Nodes (6): zod, bodySchema, handlePost(), POST(), runtime, rankAgentsSemantically()

### Community 43 - "Community 43"
Cohesion: 0.33
Nodes (6): bodySchema, group, handlePost(), option, POST(), runtime

### Community 44 - "Community 44"
Cohesion: 0.33
Nodes (6): oneOf, useCases, items, maxItems, minItems, type

### Community 45 - "Community 45"
Cohesion: 0.33
Nodes (4): applied, env, parsed, url

### Community 46 - "Community 46"
Cohesion: 0.47
Nodes (5): bodySchema, handlePost(), POST(), runtime, evaluateArchitectureFit()

### Community 47 - "Community 47"
Cohesion: 0.47
Nodes (5): bodySchema, handlePost(), POST(), runtime, recommendReferenceArchitecture()

### Community 49 - "Community 49"
Cohesion: 0.40
Nodes (5): maxItems, minItems, type, uniqueItems, assumptionNotes

### Community 50 - "Community 50"
Cohesion: 0.50
Nodes (4): maxItems, type, uniqueItems, priorityMatches

### Community 51 - "Community 51"
Cohesion: 0.50
Nodes (3): npx, auth0, @auth0/auth0-mcp-server

## Knowledge Gaps
- **398 isolated node(s):** `npx`, `@auth0/auth0-mcp-server`, `$schema`, `style`, `rsc` (+393 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 451 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `Community 21` to `Community 0`, `Community 2`, `Community 4`, `Community 5`, `Community 6`, `Community 8`, `Community 9`, `Community 12`, `Community 14`, `Community 15`, `Community 16`, `Community 18`, `Community 19`, `Community 20`, `Community 22`, `Community 26`, `Community 34`, `Community 36`, `Community 39`, `Community 48`?**
  _High betweenness centrality (0.136) - this node is a cross-community bridge._
- **Why does `dependencies` connect `Community 10` to `Community 15`?**
  _High betweenness centrality (0.033) - this node is a cross-community bridge._
- **Why does `devDependencies` connect `Community 35` to `Community 15`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._
- **What connects `npx`, `@auth0/auth0-mcp-server`, `$schema` to the rest of the system?**
  _398 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.058384547848990345 - nodes in this community are weakly interconnected._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.05576923076923077 - nodes in this community are weakly interconnected._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.08862745098039215 - nodes in this community are weakly interconnected._
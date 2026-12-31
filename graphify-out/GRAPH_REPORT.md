# Graph Report - agentic-ai-advisor  (2026-12-30)

## Corpus Check
- 264 files · ~225,126 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 18 file(s) not represented in the graph (top: (none) 5, .blood 5, .woff2 3)

## Summary
- 1809 nodes · 4356 edges · 102 communities (92 shown, 8 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 45 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `4786fdcc`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- enterprise-context-graph.ts
- typesafe-advisor.ts
- mock.ts
- kanban.tsx
- DarkFactoryControlsStep.tsx
- properties
- calculations.ts
- Codebase guide
- GeneratedArchitectureDiagram.tsx
- advisor/chat/route.ts
- dependencies
- observability.ts
- useAdvisorStore
- types/index.ts
- PrioritizationMatrix.tsx
- Configuration.md
- StackDetail.tsx
- AdvisorCopilot.tsx
- screen-fields-store.ts
- GoogleAnalytics.tsx
- MaturitySunburst.tsx
- account-data.ts
- dark-factory-store.ts
- compilerOptions
- components.json
- layout.tsx
- FactoryPodDemo.tsx
- advisor-store.ts
- Agentic AI Advisor (for Engineering Leaders)
- organization-context/route.ts
- typesafe-opportunities.ts
- prompts.ts
- workflow-advisor-recommendation.schema.json
- GovernanceDeepDive.tsx
- intake-normalize/route.ts
- devDependencies
- provider-config.ts
- DarkFactoryJourneyStep.tsx
- saved-prompts.ts
- build.mjs
- ModelSettingsPanel.tsx
- AssessDetail.tsx
- host.mjs
- cn
- decision-model.ts
- journey-state.ts
- model-settings-store.ts
- discovery
- vercel.json
- scripts
- ADRS
- auth0
- package.json
- postcss.config.mjs
- How to make common changes
- assumptionNotes
- wiki/README.md
- Desktop
- advisor-memory.ts
- Architecture
- Configuration
- createGlobe
- Vedcraft Agentic AI Advisor
- $defs
- markdown.tsx
- suggestedPlan
- useCases
- Coding agent instructions
- AdvancedAssessment
- Security Policy
- recommend/route.ts
- Contributing to Agentic AI Advisor
- Architecture
- EnterpriseAgentPlatform.tsx
- ThemeToggle.tsx
- DarkFactoryCharterStep.tsx
- TechnicalDetailsPanel.tsx
- Code of Conduct
- CONTRIBUTING.md
- eslint.config.mjs
- OrgContextCard.tsx
- Getting Started
- bindChecklist
- getDecisionModelConfig
- @neondatabase/serverless
- agent-search/route.ts
- ProgressSteps.tsx
- AdvisorRequest
- Developer Guide
- steps
- dept
- headline
- ref:stylesheet:src/app/globals.css
- ref_node_assert
- metricLabel
- opportunity
- problem
- pull_request_template.md
- ContextGraphView.tsx
- OpenDataStackView.tsx

## God Nodes (most connected - your core abstractions)
1. `useAdvisorStore` - 74 edges
2. `react` - 50 edges
3. `sessionAiKeyHeaders()` - 37 edges
4. `cn()` - 35 edges
5. `handlePost()` - 33 edges
6. `useModelSettingsStore` - 32 edges
7. `accountStorageKey()` - 27 edges
8. `isDemo()` - 26 edges
9. `scopedId()` - 23 edges
10. `observeRequest()` - 23 edges

## Surprising Connections (you probably didn't know these)
- `draw()` --indirect_call--> `size()`  [INFERRED]
  particles.mjs → src/services/chat-budget.ts
- `render()` --calls--> `renderPrompt()`  [EXTRACTED]
  tests/prompts.test.ts → src/services/prompts.ts
- `mount()` --calls--> `bindChecklist()`  [EXTRACTED]
  host.mjs → detail.mjs
- `showQuestions()` --calls--> `bindChecklist()`  [EXTRACTED]
  host.mjs → detail.mjs
- `mount()` --calls--> `createGlobe()`  [EXTRACTED]
  host.mjs → globe.mjs

## Import Cycles
- None detected.

## Communities (102 total, 8 thin omitted)

### Community 0 - "enterprise-context-graph.ts"
Cohesion: 0.10
Nodes (28): falkordb, falkordb, neo4j-driver, dynamic, GET, getRequest(), runtime, connectGraphMcp() (+20 more)

### Community 1 - "typesafe-advisor.ts"
Cohesion: 0.17
Nodes (14): @typesafe-ai/sdk, DecisionModelId, AdvisorJudgments, buildTypeSafeQuestions(), CandidateJudgment, candidateKey(), candidateState(), evaluateAdvisorWithTypeSafe() (+6 more)

### Community 2 - "mock.ts"
Cohesion: 0.05
Nodes (60): jiti, chat, context, jiti, LAYER_NAMES, QUESTIONS, seed, sources (+52 more)

### Community 3 - "kanban.tsx"
Cohesion: 0.07
Nodes (35): @dnd-kit/sortable, react-dom, columns, Item, animateLayoutChanges(), ColumnContext, dropAnimationConfig, getIsMounted() (+27 more)

### Community 4 - "DarkFactoryControlsStep.tsx"
Cohesion: 0.18
Nodes (14): guardrailOptions, steps, DarkFactoryKickoff(), journeySteps, notYet, podFlow, AdoptionRoadmap(), phaseIndexForReadiness() (+6 more)

### Community 5 - "properties"
Cohesion: 0.08
Nodes (25): properties, $ref, $ref, $ref, description, type, enum, type (+17 more)

### Community 6 - "calculations.ts"
Cohesion: 0.16
Nodes (25): Header(), TABS, Sidebar(), SidebarItem, BusinessCaseDetail(), ExecSummary(), StackOverview(), LAYERS (+17 more)

### Community 7 - "Codebase guide"
Cohesion: 0.15
Nodes (13): AI providers, API route conventions, Codebase guide, Domain calculations, Features that cut across files, Find behavior by concern, Memory, graph, research, and traces, Service responsibilities (+5 more)

### Community 8 - "GeneratedArchitectureDiagram.tsx"
Cohesion: 0.11
Nodes (34): ArchitectureBand(), ArchitectureBandProps, ArchitectureDetail(), ArchitectureDiagram(), ArchitectureGapPanel(), BillOfMaterials(), ArchitectureFlow(), download() (+26 more)

### Community 9 - "advisor/chat/route.ts"
Cohesion: 0.08
Nodes (37): @ag-ui/client, @ai-sdk/amazon-bedrock, ref_node_test, ChatBody, CLIENT_TOOLS, Envelope, handlePost(), Message (+29 more)

### Community 10 - "dependencies"
Cohesion: 0.06
Nodes (36): dependencies, @ag-ui/client, ai, @ai-sdk/amazon-bedrock, @ai-sdk/azure, @ai-sdk/openai, @auth0/nextjs-auth0, class-variance-authority (+28 more)

### Community 11 - "observability.ts"
Cohesion: 0.11
Nodes (23): @langfuse/otel, @langfuse/tracing, ref_node_async_hooks, @opentelemetry/api, @opentelemetry/exporter-trace-otlp-http, @opentelemetry/sdk-trace-base, handlePost(), POST (+15 more)

### Community 12 - "useAdvisorStore"
Cohesion: 0.11
Nodes (25): react, tabs, AdvisorShell(), AssumptionsStrip(), GuidedJourney(), AUTOMATION_OPTIONS, Choice, CONSTRAINT_OPTIONS (+17 more)

### Community 13 - "types/index.ts"
Cohesion: 0.06
Nodes (35): REFERENCE_USE_CASES, USE_CASES, ADRDecisionRow, ADRRowInput, buildADRDecisionRows(), buildBusinessCaseRows(), BusinessCaseRow, ADR (+27 more)

### Community 14 - "PrioritizationMatrix.tsx"
Cohesion: 0.12
Nodes (21): react, recharts, AXIS_LABEL, AXIS_VALUE, BUBBLE_SIZE, BubbleShape(), chartConfig, jitter() (+13 more)

### Community 15 - "Configuration.md"
Cohesion: 0.29
Nodes (5): Agentic AI Advisor, Application map, Source of truth, Start here, What the application provides

### Community 16 - "StackDetail.tsx"
Cohesion: 0.17
Nodes (11): SandboxSelector(), PlatformReferencePanel(), RING_CONFIG, VENDOR_MAP, ENTERPRISE_PLATFORMS, FRAMEWORK_RADAR, SANDBOX_NEEDS, SANDBOX_OPTIONS (+3 more)

### Community 17 - "AdvisorCopilot.tsx"
Cohesion: 0.05
Nodes (68): zustand, metadata, journeys, abortRequest(), awaitingApproval(), Chat(), CopilotThread(), CopilotThreadProps (+60 more)

### Community 18 - "screen-fields-store.ts"
Cohesion: 0.19
Nodes (16): Card(), CardProps, FillApproval(), parameters, Change, describeFields(), match(), parse() (+8 more)

### Community 19 - "GoogleAnalytics.tsx"
Cohesion: 0.11
Nodes (25): metadata, PrivacyPage(), metadata, AnalyticsChoice, read(), setAnalyticsChoice(), subscribe(), useAnalyticsChoice() (+17 more)

### Community 20 - "MaturitySunburst.tsx"
Cohesion: 0.24
Nodes (12): arcPath(), buildGeometry(), DomainArc, DomainDef, DOMAINS, levelColor(), MaturitySunburst(), MaturitySunburstProps (+4 more)

### Community 21 - "account-data.ts"
Cohesion: 0.19
Nodes (24): ref_node_crypto, DELETE(), handle(), POST(), runtime, scopedId(), Account, databases() (+16 more)

### Community 22 - "dark-factory-store.ts"
Cohesion: 0.36
Nodes (11): READINESS_LEVELS, DarkFactoryState, DarkFactorySnapshot, FactoryAutonomyLevel, FactoryCharterAssessment, FactoryJevStatus, FactoryJourneyStep, FactoryPersistenceStatus (+3 more)

### Community 23 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 24 - "components.json"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 25 - "layout.tsx"
Cohesion: 0.19
Nodes (16): POST(), runtime, inter, jetbrainsMono, metadata, RootLayout(), spaceGrotesk, CONSENT_COOKIE (+8 more)

### Community 26 - "FactoryPodDemo.tsx"
Cohesion: 0.08
Nodes (40): fflate, @pixpilot/shadcn-kanban, DemoState, departments, FactoryPodDemo(), OrgUnit, Persona, personaTexts (+32 more)

### Community 27 - "advisor-store.ts"
Cohesion: 0.20
Nodes (14): applyReferenceFallback(), presentRecommendationError(), recommendationFailed(), recommendationStarted(), recommendationSucceeded(), AdvisorActions, AdvisorStore, AdvisorRecommendation (+6 more)

### Community 28 - "Agentic AI Advisor (for Engineering Leaders)"
Cohesion: 0.05
Nodes (35): Appearance and loading, Architecture, Assessment flow, Browser and static hosting, Build and run, Capability maturity, Domains and layers, How the suggested level is determined (+27 more)

### Community 29 - "organization-context/route.ts"
Cohesion: 0.16
Nodes (15): handlePost(), maxDuration, POST, postRequest(), requestSchema, runtime, DecisionModelConfig, mockSearchFetch (+7 more)

### Community 30 - "typesafe-opportunities.ts"
Cohesion: 0.16
Nodes (14): AgentSearchCandidate, findPortfolioReviewCases(), FIT_LEVELS, fragments(), Inspection, IntakeGroup, IntakeNormalizationInput, IntakeNormalizationResult (+6 more)

### Community 31 - "prompts.ts"
Cohesion: 0.18
Nodes (21): categories, PromptRegistry(), pinned(), PromptEditor(), Props, REGISTRY_PROMPTS, RegistryPrompt, addedLength() (+13 more)

### Community 32 - "workflow-advisor-recommendation.schema.json"
Cohesion: 0.13
Nodes (14): additionalProperties, description, $id, maxLength, minLength, type, properties, narrative (+6 more)

### Community 33 - "GovernanceDeepDive.tsx"
Cohesion: 0.22
Nodes (7): awsPractices, googleCapabilities, GovernanceDeepDive(), identities, lifecycle, pillars, toolkit

### Community 34 - "intake-normalize/route.ts"
Cohesion: 0.29
Nodes (7): bodySchema, group, handlePost(), option, POST, postRequest(), runtime

### Community 35 - "devDependencies"
Cohesion: 0.20
Nodes (10): devDependencies, eslint, eslint-config-next, jiti, tailwindcss, @tailwindcss/postcss, @types/node, @types/react (+2 more)

### Community 36 - "provider-config.ts"
Cohesion: 0.15
Nodes (20): agentModel(), dynamic, GET(), runtime, ChatEnvironment, ChatProvider, resolveChatProvider(), DECISION_PROVIDERS (+12 more)

### Community 37 - "DarkFactoryJourneyStep.tsx"
Cohesion: 0.27
Nodes (3): content, DarkFactoryJourneyStep(), steps

### Community 38 - "saved-prompts.ts"
Cohesion: 0.18
Nodes (17): ref_server_only, PUT(), runtime, GET(), runtime, savedKeys(), savedPrompts(), LoginPage() (+9 more)

### Community 39 - "build.mjs"
Cohesion: 0.22
Nodes (8): bytes, env, fonts, host, initial, ref_node_child_process, ref_node_os, ref_node_path

### Community 40 - "ModelSettingsPanel.tsx"
Cohesion: 0.13
Nodes (16): public_vedcraft_logo, AppHeader(), Credential, graphLabels, IntegrationKey, integrations, ModelSettingsPanel(), providerLabels (+8 more)

### Community 41 - "AssessDetail.tsx"
Cohesion: 0.23
Nodes (17): AssessDetail(), AssessmentView(), RESPONSIBILITIES, ResponsibilityGuide(), MaturityChecklist(), MaturityChecklistProps, MATURITY_CHECKLISTS, LEVEL_LABELS (+9 more)

### Community 42 - "host.mjs"
Cohesion: 0.18
Nodes (12): checklists, maturityChecklist(), animatePanel(), animateWheel(), mount(), loadAnswers(), showQuestions(), updateMarks() (+4 more)

### Community 43 - "cn"
Cohesion: 0.17
Nodes (12): clsx, tailwind-merge, registryKinds, Status(), RegistryConfig, RegistryIllustration(), RegistryItem, RegistryKind (+4 more)

### Community 44 - "decision-model.ts"
Cohesion: 0.25
Nodes (12): createDecisionModel(), destination(), Env, fromOpenAiDecisions(), OpenAiAnswer, Question, SystemOneInput, SystemOneResult (+4 more)

### Community 45 - "journey-state.ts"
Cohesion: 0.16
Nodes (24): JourneyPersistence(), decodeJourneyPersistence(), encodeJourneyPersistence(), JOURNEY_STEPS, JOURNEY_STORAGE_KEY, JourneyPersistence, journeyStepToTab(), nextJourneyStep() (+16 more)

### Community 46 - "model-settings-store.ts"
Cohesion: 0.07
Nodes (68): connection(), PUT(), requestSchema, runtime, value(), KeyStorageSection(), label(), Props (+60 more)

### Community 47 - "discovery"
Cohesion: 0.12
Nodes (16): discovery, additionalProperties, properties, required, type, enum, type, maxItems (+8 more)

### Community 48 - "vercel.json"
Cohesion: 0.29
Nodes (6): buildCommand, framework, functions, src/app/api/software-ai-factory/pod-run/route.ts, $schema, supportsCancellation

### Community 49 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, build:all, build:mac, build:wasm, ci, db:migrate, dev (+7 more)

### Community 50 - "ADRS"
Cohesion: 0.25
Nodes (7): AdrApproval(), find(), parameters, ADRDetail(), EFFORT_CONFIG, IMPACT_CONFIG, ADRS

### Community 51 - "auth0"
Cohesion: 0.50
Nodes (3): npx, auth0, @auth0/auth0-mcp-server

### Community 52 - "package.json"
Cohesion: 0.07
Nodes (28): nextConfig, engines, node, license, name, private, version, ai (+20 more)

### Community 54 - "How to make common changes"
Cohesion: 0.15
Nodes (13): Add a field to the advisor workspace, Add a provider, Add a workspace tab, Add an API route, Add an architecture decision record, Change or add an app prompt, Change the database schema, Change the financial model (+5 more)

### Community 55 - "assumptionNotes"
Cohesion: 0.23
Nodes (12): items, maxItems, minItems, type, uniqueItems, maxLength, minLength, type (+4 more)

### Community 57 - "Desktop"
Cohesion: 0.18
Nodes (9): Bool, Cocoa, Desktop, Notification, NSApplication, NSApplicationDelegate, NSObject, NSWindow (+1 more)

### Community 58 - "advisor-memory.ts"
Cohesion: 0.11
Nodes (34): GET, getRequest(), POST, postRequest(), PUT, putRequest(), runtime, GET (+26 more)

### Community 59 - "Architecture"
Cohesion: 0.18
Nodes (11): Adding an API route, Advisor request flow, API route map, Architecture, Authentication and account scoping, Checks, Database schema, External integrations (+3 more)

### Community 60 - "Configuration"
Cohesion: 0.18
Nodes (11): AI model providers, Authentication, Configuration, Configuration safety, Data and optional services, Decision models, Enterprise context graph, Google Analytics (optional) (+3 more)

### Community 61 - "createGlobe"
Cohesion: 0.33
Nodes (8): createGlobe(), aim(), attach(), controls(), draw(), hit(), schedule(), syncPalette()

### Community 62 - "Vedcraft Agentic AI Advisor"
Cohesion: 0.17
Nodes (11): Colors, Components, Do's and Don'ts, Elevation & Depth, Layout, Motion & Micro-interaction, Overview, Shapes (+3 more)

### Community 63 - "$defs"
Cohesion: 0.12
Nodes (16): required, type, allOf, unevaluatedProperties, $defs, baseUseCase, costUseCase, priorityRating (+8 more)

### Community 64 - "markdown.tsx"
Cohesion: 0.22
Nodes (8): mermaid, react-markdown, remark-gfm, components, lineBreaks(), Markdown(), Node, Mermaid()

### Community 65 - "suggestedPlan"
Cohesion: 0.29
Nodes (7): const, suggestedPlan, contains, maxItems, minContains, minItems, type

### Community 66 - "useCases"
Cohesion: 0.33
Nodes (6): oneOf, useCases, items, maxItems, minItems, type

### Community 67 - "Coding agent instructions"
Cohesion: 0.20
Nodes (9): Authentication and configuration, Before finishing, Coding agent instructions, graphify, Next.js upgrade reminders, Project overview, Repository conventions, This is NOT the Next.js you know (+1 more)

### Community 68 - "AdvancedAssessment"
Cohesion: 0.27
Nodes (8): createView(), showLoading(), remove(), drawParticleRing(), draw(), WorkingRing(), AdvancedAssessment(), wheelAnswers()

### Community 69 - "Security Policy"
Cohesion: 0.40
Nodes (4): Reporting a Vulnerability, Security Policy, Supported Versions, What to expect

### Community 70 - "recommend/route.ts"
Cohesion: 0.11
Nodes (37): areas, fraction(), handlePost(), investment(), normalize(), POST, postRequest(), rating() (+29 more)

### Community 71 - "Contributing to Agentic AI Advisor"
Cohesion: 0.22
Nodes (9): Check before you push, Code conventions, Contributing to Agentic AI Advisor, Find your way around, License of contributions, Make a change, Open a pull request, Set up (+1 more)

### Community 72 - "Architecture"
Cohesion: 0.22
Nodes (9): Advisor workflow, API boundaries, Architecture, Authentication and account ownership, Further reading, Integrations, Main runtime paths, Runtime overview (+1 more)

### Community 73 - "EnterpriseAgentPlatform.tsx"
Cohesion: 0.25
Nodes (6): BuildingBlock, BuildingBlockCard(), BuildingBlockGroup, EnterpriseAgentPlatform(), groups, operatingFlow

### Community 74 - "ThemeToggle.tsx"
Cohesion: 0.47
Nodes (6): ThemeToggle(), toggleTheme(), applyTheme(), getStoredTheme(), Theme, THEME_STORAGE_KEY

### Community 75 - "DarkFactoryCharterStep.tsx"
Cohesion: 0.16
Nodes (19): ArtifactHandoff(), Stage, stageNames, AutonomyLevel, autonomyOptions, constraintOptions, DarkFactoryCharterStep(), scopeOptions (+11 more)

### Community 76 - "TechnicalDetailsPanel.tsx"
Cohesion: 0.20
Nodes (12): formatLabel(), formatScalar(), TechnicalDetailsPanel(), VisualValue(), DecisionTrace(), formatCost(), formatLatency(), percent() (+4 more)

### Community 77 - "Code of Conduct"
Cohesion: 0.25
Nodes (7): Attribution, Code of Conduct, Enforcement, Our pledge, Our standards, Reporting, Scope

### Community 80 - "OrgContextCard.tsx"
Cohesion: 0.32
Nodes (6): Entry, kinds, OrgContextCard(), problems, APP_BASE_PATH, appPath()

### Community 81 - "Getting Started"
Cohesion: 0.29
Nodes (7): Add database-backed persistence (optional), Enable AI features (optional), Getting Started, Install and configure, Prerequisites, Production build, Run the app

### Community 82 - "bindChecklist"
Cohesion: 0.52
Nodes (5): bindChecklist(), go(), pick(), refresh(), scoreGroups()

### Community 83 - "getDecisionModelConfig"
Cohesion: 0.20
Nodes (14): zod, bodySchema, handlePost(), POST, postRequest(), runtime, bodySchema, handlePost() (+6 more)

### Community 84 - "@neondatabase/serverless"
Cohesion: 0.29
Nodes (6): @neondatabase/serverless, ref_node_fs, client, directory, parsed, url

### Community 85 - "agent-search/route.ts"
Cohesion: 0.38
Nodes (6): bodySchema, handlePost(), POST, postRequest(), runtime, rankAgentsSemantically()

### Community 86 - "ProgressSteps.tsx"
Cohesion: 0.38
Nodes (4): content, PROGRESS_RENDERERS, PROGRESS_ACTIVITY, ProgressStep

### Community 87 - "AdvisorRequest"
Cohesion: 0.43
Nodes (3): AdvisorApiService, AdvisorRequest, AdvisorResponse

### Community 88 - "Developer Guide"
Cohesion: 0.33
Nodes (6): API and provider conventions, Checks, Common implementation entry points, Developer Guide, Repository map, State and persistence changes

### Community 89 - "steps"
Cohesion: 0.40
Nodes (5): steps, maxItems, minItems, type, uniqueItems

### Community 90 - "dept"
Cohesion: 0.50
Nodes (4): maxLength, minLength, type, dept

### Community 91 - "headline"
Cohesion: 0.50
Nodes (4): maxLength, minLength, type, headline

### Community 95 - "metricLabel"
Cohesion: 0.50
Nodes (4): maxLength, minLength, type, metricLabel

### Community 96 - "opportunity"
Cohesion: 0.50
Nodes (4): maxLength, minLength, type, opportunity

### Community 97 - "problem"
Cohesion: 0.50
Nodes (4): maxLength, minLength, type, problem

### Community 98 - "pull_request_template.md"
Cohesion: 0.50
Nodes (3): Checks, What changed, Why

## Knowledge Gaps
- **629 isolated node(s):** `npx`, `@auth0/auth0-mcp-server`, `$schema`, `style`, `rsc` (+624 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 715 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `useAdvisorStore` to `kanban.tsx`, `DarkFactoryControlsStep.tsx`, `calculations.ts`, `GeneratedArchitectureDiagram.tsx`, `PrioritizationMatrix.tsx`, `StackDetail.tsx`, `AdvisorCopilot.tsx`, `screen-fields-store.ts`, `GoogleAnalytics.tsx`, `MaturitySunburst.tsx`, `FactoryPodDemo.tsx`, `prompts.ts`, `ModelSettingsPanel.tsx`, `AssessDetail.tsx`, `cn`, `journey-state.ts`, `model-settings-store.ts`, `package.json`, `markdown.tsx`, `AdvancedAssessment`, `ThemeToggle.tsx`, `DarkFactoryCharterStep.tsx`, `TechnicalDetailsPanel.tsx`, `OrgContextCard.tsx`?**
  _High betweenness centrality (0.116) - this node is a cross-community bridge._
- **Why does `useAdvisorStore` connect `useAdvisorStore` to `mock.ts`, `AdvancedAssessment`, `DarkFactoryControlsStep.tsx`, `calculations.ts`, `GeneratedArchitectureDiagram.tsx`, `AssessDetail.tsx`, `DarkFactoryCharterStep.tsx`, `TechnicalDetailsPanel.tsx`, `journey-state.ts`, `types/index.ts`, `StackDetail.tsx`, `AdvisorCopilot.tsx`, `ADRS`, `GoogleAnalytics.tsx`, `advisor-store.ts`?**
  _High betweenness centrality (0.033) - this node is a cross-community bridge._
- **Why does `dependencies` connect `dependencies` to `enterprise-context-graph.ts`, `package.json`, `PrioritizationMatrix.tsx`?**
  _High betweenness centrality (0.031) - this node is a cross-community bridge._
- **What connects `npx`, `@auth0/auth0-mcp-server`, `$schema` to the rest of the system?**
  _629 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `enterprise-context-graph.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10252100840336134 - nodes in this community are weakly interconnected._
- **Should `mock.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.053923541247484906 - nodes in this community are weakly interconnected._
- **Should `kanban.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06882591093117409 - nodes in this community are weakly interconnected._
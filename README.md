![Agentic AI Advisor](public/advisor-architecture.svg)

# Agentic AI Advisor

> Agentic and Generative AI maturity assessment, vendor-neutral technology selection, 14-layer reference architecture, and CFO-grade ROI modeling in one workspace.

## Overview

The **Agentic AI Advisor** turns a small set of business inputs into a defensible business case and target architecture for adopting Agentic and Generative AI. The app lands on `/dashboard`, with starting points for business case modeling, readiness, architecture, the enterprise agent platform, and an AI software factory.

- **Business case & ROI:** Per-use-case ROI, 3-year NPV, payback period, and capacity freed, all recomputed live from your assumptions.
- **Capability maturity assessment:** An 11-layer evaluation of current architecture and readiness.
- **Technology stack picker:** Vendor-neutral guidance across cloud providers and tooling.
- **Executive one-pager:** A printable, share-ready summary for leadership.
- **Tailored portfolio:** Optional OpenAI, Gemini, or Azure OpenAI generation from business context, priorities, and constraints.
- **Reference architecture:** A 14-layer builder with maturity-gap analysis, generated diagram, and bill of materials.

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack), React 19, TypeScript
- **Styling:** Tailwind CSS v4
- **State:** Zustand 5
- **Agent Runtime:** CopilotKit Built-in Agent with Zod-defined tools (`saveMemory`, `retrieveMemory`, `queryEnterpriseContextGraph`)

## Getting Started

```bash
yarn install   # install dependencies
yarn dev       # start dev server on http://localhost:3000
yarn build     # production build
yarn start     # serve production build
```
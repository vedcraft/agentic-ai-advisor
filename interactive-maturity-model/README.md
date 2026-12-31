# Capability maturity

Assess 11 AI architecture layers across four domains. Explore the globe or wheel, answer the checklist for a layer, then choose its maturity rating. The dashboard recalculates domain scores, overall maturity and readiness after each rating change.

**The standalone application runs offline.** Distribute `build/index.html` by itself, open it in a modern browser or serve it from any static host. It embeds the WebAssembly (WASM) module, JavaScript and styles. No Vercel account, Node.js server, Blood installation or network connection is required at runtime.

## Build and run

Run commands from `interactive-maturity-model/`. Building requires Node.js 24, Blood and `wasm-ld`. [build.mjs](build.mjs) honors `BLOOD_WASM_LD`, looks for Rust’s bundled linker, then lets Blood search the system path. To specify a linker explicitly, set `BLOOD_WASM_LD` to its absolute path.

| Target | Build command | What to distribute | Runtime |
| --- | --- | --- | --- |
| Standalone browser | `node build.mjs` | `build/index.html` | Browser with JavaScript and WebAssembly |
| macOS desktop | `node build.mjs --mac` | `build/Capability Maturity.app` | macOS with AppKit and WebKit |
| Workspace | `node build.mjs --next` | Parent Next.js app including `public/maturity.wasm` | Existing app server, authentication and workspace services |

### Browser and static hosting

```sh
node build.mjs
open build/index.html
```

`open` is the macOS launch command. On other systems, open the file in your browser. For static hosting, upload just `index.html`. Append `#layer-07` to its URL to open the enterprise context graph directly.

The build also produces `build/maturity.wasm` for integration with a separate host. **The WASM file alone is not a complete application.** It needs a host to supply ratings, display the view and handle user input.

### Appearance and loading

The build embeds the site’s Space Grotesk, Inter and JetBrains Mono fonts from `../public/fonts/`. The browser and desktop app default to **System**. Choose **Light** or **Dark** to override the operating system. The preference is stored locally under `maturity.theme`. The embedded view follows the workspace theme switch. The assessment and Pods use the same [particle ring](particles.mjs) while loading. Reduced motion displays a still ring.

### Native macOS window

Building the desktop bundle also requires Swift and the macOS SDK. Quit any running copy before reopening a rebuilt app.

```sh
node build.mjs --mac
open "build/Capability Maturity.app"
```

[Desktop.swift](Desktop.swift) creates an AppKit window. Its `WKWebView` loads the bundled HTML from disk, so the desktop and browser share the same UI and scoring logic. Copy the entire app bundle to Applications to run it outside the project directory.

### Next.js workspace

Install the parent application’s dependencies with Yarn Classic and configure its authentication first. From this folder, run

```sh
node build.mjs --next
yarn --cwd .. dev
```

Sign in and open [the assessment tab](http://localhost:3000/workspace?tab=assess). **Advanced** opens by default with the WASM globe, wheel and checklist. Select **Simple** for the original React chart, collapsible checklist and rating controls. Both views share the selected layer, ratings and answers. Switching to Simple cancels any pending module download. If Advanced cannot load, the tab shows Simple and lets you retry by selecting Advanced.

The build copies the module into `../public/maturity.wasm`. The workspace imports the JavaScript host from this folder and fetches the module from `/maturity.wasm` in the browser.

The repository includes `public/maturity.wasm` for deployment. After changing Blood sources, run `yarn build:wasm` from the repository root and commit the updated module. The local `build/` directory stays ignored. The workspace falls back to its React chart if the module cannot load or render. If the globe is missing, check that the deployed app includes the module.

## Architecture

```mermaid
flowchart TD
    Source["Blood model, checklists and view"] -->|Blood compiler and wasm-ld| Wasm["maturity.wasm"]
    Wasm -->|Embed| HTML["Self-contained index.html"]
    Host["JavaScript host, Canvas, SVG and CSS"] -->|Inline| HTML
    HTML --> Browser["Browser or static site"]
    HTML --> Desktop["macOS AppKit and WebKit"]
    Wasm -->|Copy to public| Asset["/maturity.wasm"]
    Asset -->|Fetch in browser| Client["Next.js assessment client"]
    Host -->|Import| Client
    Client <-->|Selected layer, ratings and answers| Store["Zustand workspace store"]
```

[build.mjs](build.mjs) compiles Blood for `wasm32-unknown-unknown` and packages the selected target. Each mounted view creates its own WASM instance. The host owns the assessment state and passes it into the module on each render.

| Component | Responsibility |
| --- | --- |
| [main.blood](main.blood) | Layer order, domain membership, rating validation, averages and readiness |
| [checklists.mjs](checklists.mjs), [questions.blood](questions.blood) and [guidance.blood](guidance.blood) | Ordered checklist statements, short labels and descriptions of the five ratings per layer |
| [view.blood](view.blood) | Generate dashboard HTML, SVG wheel geometry, checklist controls and score displays |
| [host.mjs](host.mjs) | Instantiate WASM, isolate styles in a shadow root, handle input, animate updates and store answers |
| [globe.mjs](globe.mjs) | Project and animate capability clusters on a Canvas globe |
| [detail.mjs](detail.mjs) | Expand the layer graph, track answers, summarize confirmed statements and suggest a rating |
| [AssessDetail.tsx](../src/components/tabs/AssessDetail.tsx) | Connect the browser view to the workspace store and provide the React fallback |

### Render and update cycle

1. The host validates 11 integer ratings from 0 to 4 and writes them to an 11-byte buffer in WASM memory.
2. It calls `imm_render` with the ratings buffer, zero-based layer index and a reusable output buffer. Blood returns the byte length of the UTF-8 markup. Zero indicates invalid input or insufficient output space.
3. The host displays the markup, restores checklist answers from the active host and connects the globe, wheel and detail controls.
4. Answering a statement updates the checklist and suggestion. Choosing a rating updates the host’s ratings and triggers a new render. A hover preview is temporary.

## Maturity model design

The model separates **evidence** from **judgment**. The checklist records which capabilities exist. A suggested level summarizes that evidence. The user chooses the rating that contributes to the dashboard, including when a manual override is appropriate.

### Domains and layers

Layer numbers are stable identifiers. The wheel groups related layers together, so its clockwise order differs from the stored rating array.

| Domain | Layers |
| --- | --- |
| AI control plane | 01 Entry & triggers · 02 LLM gateway & control plane · 03 Agent intelligence & reasoning |
| Enterprise context | 04 Context, retrieval & agent memory · 07 Enterprise context graph · 08 Data platform |
| Agent runtime | 05 Agent orchestration & framework · 06 Tools & integration · 11 Execution fabric |
| Governance | 09 Security & guardrails · 10 Observability & evals |

### Assessment flow

- **Globe** — Drag to rotate (on touch screens swipe sideways, because vertical swipes scroll the page), pause motion or select a numbered node to expand its layer. The clusters represent capabilities. Their positions have no geographic meaning.
- **Wheel** — Read levels 1 through 4 from the inside out. Colored ring fills show the chosen rating. Each statement has a green check for Yes, a red cross for No or a hollow circle for unanswered. Select a marker to open the corresponding statement.
- **Layer detail** — Four branches represent the four levels above zero. Select a branch or statement, then answer Yes or No. Branch counts show Yes answers. The progress counter includes both Yes and No. Select an answer again to clear it.
- **Review** — Answered statements collapse to short labels. Expand a label to read the original wording. The summary groups Yes answers by level. Select an item to revisit it. Choose a rating manually at any time or review the live suggestion as you answer.

Use **Overview** to return. Keyboard users can Tab to wheel sectors and graph nodes and press Enter or Space.

### How the suggested level is determined

The 101 statements span 11 layers. [The shared scorer](scoring.mjs) gives each of the four groups one point. A group contributes its Yes count divided by its statement count. No and unanswered statements contribute zero. Higher groups contribute immediately even when earlier groups have gaps.

The interface shows the sum to two decimals. The layer rating rounds the sum to the nearest whole level, with ties going up. Level 4 requires all statements. The dashboard uses the whole layer ratings.

**Example — layer 02, gateway.** Confirming 1 of 1, 2 of 3, 1 of 3 and 0 of 3 gives 1 + 2/3 + 1/3 + 0 = **2.00 · Defined**. Standalone builds wait for the user to select a level. The signed-in workspace recalculates on each edit and allows manual overrides.

### Scoring and readiness

Every layer has equal weight regardless of its statement count. Zero ratings count toward the average.

| Metric | Calculation |
| --- | --- |
| Domain score | Sum of chosen ratings in the domain divided by its layer count |
| Overall score | Sum of all 11 chosen ratings divided by 11 |
| Readiness | Sum of chosen ratings divided by 44, multiplied by 100 and rounded to the nearest integer |

The display rounds averages to two decimal places. Readiness uses the unrounded score. Averaging the four domain scores would give the two governance layers extra weight.

The standalone sample starts with layer 01 at 3 and the other ten layers at 2. Its total is 23, giving **2.09 / 4** and **52% readiness**. These sample ratings can appear alongside unanswered checklists. Readiness measures chosen maturity, while checklist progress measures how much evidence has been recorded.

## Persistence and compatibility

### Signed-in workspace

Advanced and Simple share the same Zustand store. Checklist edits call `setMaturityChecks`, which recalculates the level from confirmed statements. Unanswered statements cannot earn credit. Users can override that level with `setMaturityLevel` until the next checklist edit. In Simple, both No and unanswered appear unchecked. Advanced distinguishes them.

[WorkspacePersistence](../src/components/layout/WorkspacePersistence.tsx) writes the account-scoped browser snapshot immediately. After the initial remote check, it debounces pending edits for 700 ms and sends a PUT to `/api/workspaces/{workspaceId}?kind=advisor`. The server stores the snapshot in the existing PostgreSQL `workspaces.snapshot` JSONB column. The guided link resumes an unfinished journey at its saved step and layer. An explicit tab link takes priority over the saved step.

Choose **Save** in the header to send pending changes immediately. The button is disabled when there are no pending edits or a request is in progress. The header shows **Saving…** while a write is pending and **Saved to account** after the server confirms it. **Saved in this browser only** means the account copy could be out of date. Choose **Save** to sync again. If the header says **Changes not saved**, keep the page open until the save succeeds. The app retries pending changes when connectivity returns or the workspace reopens. It sends one write at a time and keeps edits made during a request for the next write.

Layer 07 below has one unanswered statement, `4.3`. IDs use the one-based level and statement position. Confirmed statements appear in `maturityChecks`, explicit No responses in `maturityNo`, and unanswered IDs in neither.

```json
{
  "advisor": {
    "maturityLevels": [3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2],
    "maturityChecks": { "07": ["1.1", "2.1", "2.2", "3.1", "3.3", "4.2"] },
    "maturityNo": { "07": ["3.2", "4.1"] }
  }
}
```

Older snapshots default to an empty answer map. Opening an editable workspace imports legacy `maturity.checklist.v1.workspace.<id>.<layer>` data for missing layers from that browser. Existing snapshot answers take precedence. Legacy keys are removed only after the account-scoped browser copy is saved. No SQL migration is required.

### Standalone HTML and macOS

Ratings use `maturity.v1` and answers use `maturity.checklist.v1.standalone.<layer>` in local storage. The standalone builds never contact the workspace API. Browser and WebKit storage are separate. Storage for files opened directly depends on the browser. If storage is unavailable, changes remain in memory for the session.

**Preserve saved positions.** Append statements at the end of the same level in [checklists.mjs](checklists.mjs) and [the workspace checklist](../src/data/maturity-checklist.ts). Keep the short caption and full statement together. Reordering layers or statements changes the meaning of existing data and requires a migration. Rebuild each distributed target after changes so the host and WASM module stay in sync.

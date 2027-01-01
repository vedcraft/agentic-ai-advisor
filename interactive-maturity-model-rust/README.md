# Capability Maturity Assessment in Rust

This package builds a Rust WebAssembly renderer alongside the [Blood assessment](../interactive-maturity-model/README.md). The website keeps Blood as the default. Both implementations support Globe, Wheel, Heatmap, Blueprint, the 11 interactive layer checklists, manual ratings, dark and light themes, and Save.

## Build and run

Use Node 24, Yarn Classic and the repository dependencies. Rebuilding the Rust module requires Rust with the 2024 edition and the WebAssembly target. Install the target once with `rustup target add wasm32-unknown-unknown`. Cargo has no external crate dependencies. The Rust build runs independently of the Blood compiler.

To expose the engine picker and performance tools in Next.js, set `NEXT_PUBLIC_ASSESSMENT_DEV_MODE=true` in the project root’s ignored `.env.local` and restart the dev server. Deployment builds read this public flag at build time. Leaving it unset or false hides both controls and keeps Advanced on Blood even with a Rust URL. The flag controls the UI only. Both compiled modules remain public assets.

Run these from the repository root.

| Task | Yarn equivalent | Result |
| --- | --- | --- |
| `task wasm-rust` | `yarn build:wasm-rust` | Build the offline HTML and copy the module to `public/maturity-rust.wasm` |
| `task dev:wasm-rust` | `yarn dev:wasm-rust` | Build Rust WASM and start Next.js |
| `task mac-rust` | `yarn build:mac-rust` | Build the standalone macOS app using Swift and WebKit |

- Open [Rust Advanced](http://localhost:3000/workspace?tab=assess-rust) or [the guided journey with Rust](http://localhost:3000/workspace?journey=use-cases&engine=rust). Sign in as usual. Select **Blood** or **Rust** in the Engine control above the assessment. The active engine is highlighted and the URL updates without reloading. Simple uses React. Choosing an engine returns to Advanced.
- Compare with [Blood Advanced](http://localhost:3000/workspace?tab=assess). Both URLs edit the same workspace. Switching engines does not copy, reset or isolate saved answers.
- Open `interactive-maturity-model-rust/build/index.html` for offline use. Append `#layer-7` to focus the enterprise context graph.
- On macOS, install the Xcode command line tools and run `open "interactive-maturity-model-rust/build/Capability Maturity-rust.app"` after building.

From this folder, `node build.mjs --mac --next` builds all three outputs. Omit both flags for offline HTML only. Commit the refreshed `public/maturity-rust.wasm` with Rust source changes. The app and Cargo build directories are local.

## Developer performance panel

With the flag enabled, open [Performance](http://localhost:3000/workspace?tab=assess&perf=true) or select **Performance** in Advanced. The panel shows the page frame rate and its recent history, the last synchronous host update, WASM linear memory capacity and uncompressed binary size. Frame rate sampling pauses during a comparison.

**Run benchmark** mounts both engines offscreen using fixed ratings. It alternates their order, discards two warm-up rounds and measures 12 rounds of 11 layer updates each. Layer times include forced layout. The markup median uses 12 batches of 110 renders each. These timings exclude network, painting, animations and workspace writes. Use **Export JSON** to keep summary metrics and samples. No workspace content is exported.

## Architecture

- [lib.rs](src/lib.rs) validates the 11 ratings and calculates readiness, domain scores and proportional checklist suggestions. Each group contributes its fraction of confirmed statements. Ratings round to the nearest level and level 4 requires all statements.
- [catalog.rs](src/catalog.rs) defines the layer order, domains and guidance. Keep this aligned with the workspace layer data. [view.rs](src/view.rs) generates the SVG geometry and assessment markup with two compile-time HTML templates.
- [wasm.rs](src/wasm.rs) exposes fixed per-instance input and output buffers. The shared host passes 11 rating bytes to `imm_render` and decodes the returned UTF-8 byte count. The checklist function reuses the input for four Yes/total pairs and returns the score with the level in byte 8.
- The [shared host](../interactive-maturity-model/host.mjs) handles the DOM, canvas, animations, theme, input and persistence callbacks for both engines. [The packager](../interactive-maturity-model/package-assessment.mjs) embeds the selected module, scripts and fonts in offline HTML. The macOS build uses the same WebKit shell as Blood with its own bundle identifier.
- In Next.js, the existing Zustand store remains authoritative for changes and saved ratings. It uses the same scoring rule in Simple and Advanced. The API saves ratings, checked IDs and explicit No answers in the existing JSONB workspace. No schema changes are needed. Standalone builds use device storage only.

## Local checks

Run `cargo fmt --check`, `cargo check --locked` and `cargo clippy --locked --target wasm32-unknown-unknown -- -D warnings` here. Run `yarn typecheck` from the project root.

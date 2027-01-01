// SPDX-License-Identifier: Apache-2.0
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync, copyFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const source = name => readFileSync(new URL(name, import.meta.url), 'utf8');

// Called from either package directory. Each engine bundles its own offline HTML.
export function packageAssessment(wasm, suffix = '') {
  const bytes = readFileSync(wasm);
  const fonts = ['space-grotesk','inter','jetbrains-mono'].map(name => {
    const data = readFileSync('../public/fonts/' + name + '-latin.woff2').toString('base64');
    return '@font-face{font-family:' + name + ';src:url(data:font/woff2;base64,' + data + ') format("woff2");font-weight:100 900;font-display:swap}';
  }).join('\n');
  const initial = [3,2,2,2,2,2,2,2,2,2,2];
  const host = source('host.mjs')
    .replace("import { maturityChecklist } from './checklists.mjs';", () => source('checklists.mjs'))
    .replace("import { drawParticleRing } from './particles.mjs';", () => source('particles.mjs'))
    .replace("import { bindOverviews } from './overviews.mjs';", () => source('overviews.mjs'))
    .replace("import { createGlobe } from './globe.mjs';", () => source('globe.mjs'))
    .replace("import { bindChecklist } from './detail.mjs';", () => source('detail.mjs'))
    .replace("import { scoreGroups } from './scoring.mjs';", () => source('scoring.mjs'))
    .replaceAll('export function','function').replace('export async','async');
  writeFileSync('build/index.html', `<!doctype html>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Capability Maturity Assessment (Current State)</title>
<style>
${fonts}
:root{--font-space-grotesk:space-grotesk;--font-inter:inter;--font-jetbrains-mono:jetbrains-mono;--bg:white;--fg:#12151c;--accent:#2454ff;--paper:#e8e9ec;--edge:#cbcdd4;color-scheme:light}
:root[data-theme=dark]{--bg:#141922;--fg:#eceef2;--accent:#6d92ff;--paper:#0d1016;--edge:#344156;color-scheme:dark}
body{margin:clamp(6px,1.3vw,18px) auto;padding:0 10px;max-width:1180px;background:var(--paper);color:var(--fg)}
#theme{display:flex;gap:4px;justify-content:flex-end;margin:0 0 10px}
#theme button{font:600 12px var(--font-inter),sans-serif;background:var(--bg);color:var(--fg);padding:7px 12px;cursor:pointer;border:1px solid var(--edge);border-radius:8px}
#theme button[aria-pressed=true]{border-color:var(--accent);color:var(--accent)}
</style>
<div id="theme" role="group" aria-label="Appearance">
<button value="system">System</button><button value="light">Light</button><button value="dark">Dark</button>
</div>
<div id="stage" style="position:relative;min-height:min(560px,95vw)"><div id="assessment"></div></div>
<script>
${host}
const element = document.querySelector('#assessment');
const scheme = matchMedia('(prefers-color-scheme: dark)');
const buttons = document.querySelectorAll('#theme button');
const themeKey = 'maturity.theme';
let preference = 'system';
try {
  const stored = localStorage.getItem(themeKey);
  if (['light','dark'].includes(stored)) preference = stored;
} catch {}
function syncTheme() {
  const theme = preference === 'system' ? (scheme.matches ? 'dark' : 'light') : preference;
  document.documentElement.dataset.theme = theme;
  element.dataset.scheme = theme;
  for (const button of buttons) button.setAttribute('aria-pressed',String(button.value === preference));
}
for (const button of buttons) button.onclick = () => {
  preference = button.value;
  syncTheme();
  try { localStorage.setItem(themeKey,preference); } catch {}
};
scheme.addEventListener('change',syncTheme);
syncTheme();
const loading = showLoading(document.querySelector('#stage'));
const key = 'maturity.v1';
let ratings = ${JSON.stringify(initial)};
let selected = 0;
try {
  const saved = JSON.parse(localStorage.getItem(key));
  if (Array.isArray(saved) && saved.length === 11 && saved.every(n => Number.isInteger(n) && n >= 0 && n <= 4)) ratings = saved;
} catch {}
createView(Uint8Array.from(atob('${bytes.toString('base64')}'), c => c.charCodeAt(0))).then(render => {
  const update = mount(element, render, i => {
    selected = i;
    update(ratings, selected);
  }, level => {
    ratings[selected] = level;
    update(ratings, selected);
  });
  const layer = Number(location.hash.slice(7));
  const expand = location.hash.startsWith('#layer-') && Number.isInteger(layer) && layer >= 1 && layer <= ratings.length;
  if (expand) selected = layer - 1;
  update(ratings, selected, expand);
  loading.finish();
}).catch(error => { loading.remove(); document.body.textContent = error.message; });
</script>`);
  if (process.argv.includes('--next')) copyFileSync(wasm, '../public/maturity' + suffix + '.wasm');
  if (process.argv.includes('--mac')) {
    const app = 'build/Capability Maturity' + suffix + '.app/Contents';
    mkdirSync(app+'/MacOS',{recursive:true});
    mkdirSync(app+'/Resources',{recursive:true});
    copyFileSync('build/index.html',app+'/Resources/index.html');
    writeFileSync(app+'/Info.plist',source('Info.plist').replace('local.advisor.maturity', 'local.advisor.maturity'+suffix).replace('Capability Maturity', 'Capability Maturity'+suffix));
    execFileSync('swiftc',['-module-cache-path',join(tmpdir(), 'advisor-swift-modules'),fileURLToPath(new URL('Desktop.swift',import.meta.url)),'-o',app+'/MacOS/Maturity'],{stdio:'inherit'});
  }
}

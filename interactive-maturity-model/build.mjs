import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync, copyFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

process.chdir(fileURLToPath(new URL('.', import.meta.url)));
mkdirSync('build', {recursive:true});
const wasm = 'build/maturity.wasm';
const env = {...process.env};
if (!env.BLOOD_WASM_LD) {
  try {
    const lib = execFileSync('rustc', ['--print','target-libdir'], {encoding:'utf8'}).trim();
    const ld = join(lib, '../bin/gcc-ld/wasm-ld');
    if (existsSync(ld)) env.BLOOD_WASM_LD = ld;
  } catch { /* Blood searches PATH for wasm-ld. */ }
}
execFileSync('blood', ['build','--emit','cdylib','--target','wasm32-unknown-unknown','-o',wasm], {env,stdio:'inherit'});
const bytes = readFileSync(wasm);
const fonts = ['space-grotesk','inter','jetbrains-mono'].map(name => {
  const data = readFileSync('../public/fonts/' + name + '-latin.woff2').toString('base64');
  return '@font-face{font-family:' + name + ';src:url(data:font/woff2;base64,' + data + ') format("woff2");font-weight:100 900;font-display:swap}';
}).join('\n');
const initial = [3,2,2,2,2,2,2,2,2,2,2];
const host = readFileSync('host.mjs','utf8')
  .replace("import { maturityChecklist } from './checklists.mjs';", () => readFileSync('checklists.mjs','utf8'))
  .replace("import { drawParticleRing } from './particles.mjs';", () => readFileSync('particles.mjs','utf8'))
  .replace("import { bindOverviews } from './overviews.mjs';", () => readFileSync('overviews.mjs','utf8'))
  .replace("import { createGlobe } from './globe.mjs';", () => readFileSync('globe.mjs','utf8'))
  .replace("import { bindChecklist } from './detail.mjs';", () => readFileSync('detail.mjs','utf8'))
  .replace("import { scoreGroups } from './scoring.mjs';", () => readFileSync('scoring.mjs','utf8'))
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
    try { localStorage.setItem(key, JSON.stringify(ratings)); } catch {}
  });
  const layer = Number(location.hash.slice(7));
  const expand = location.hash.startsWith('#layer-') && Number.isInteger(layer) && layer >= 1 && layer <= ratings.length;
  if (expand) selected = layer - 1;
  update(ratings, selected, expand);
  loading.finish();
}).catch(error => { loading.remove(); document.body.textContent = error.message; });
</script>`);
if (process.argv.includes('--next')) copyFileSync(wasm,'../public/maturity.wasm');
if (process.argv.includes('--mac')) {
  const app = 'build/Capability Maturity.app/Contents';
  mkdirSync(app+'/MacOS',{recursive:true});
  mkdirSync(app+'/Resources',{recursive:true});
  copyFileSync('build/index.html',app+'/Resources/index.html');
  copyFileSync('Info.plist',app+'/Info.plist');
  execFileSync('swiftc',['-module-cache-path',join(tmpdir(), 'advisor-swift-modules'),'Desktop.swift','-o',app+'/MacOS/Maturity'],{stdio:'inherit'});
}

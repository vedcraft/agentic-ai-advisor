import { maturityChecklist } from './checklists.mjs';
import { drawParticleRing } from './particles.mjs';
import { bindChecklist } from './detail.mjs';
import { bindOverviews } from './overviews.mjs';
import { createGlobe } from './globe.mjs';

export function showLoading(container) {
  const overlay = document.createElement('div');
  overlay.setAttribute('role', 'status');
  overlay.style.cssText = 'position:absolute;inset:0;z-index:2;display:grid;justify-items:center;align-content:start;background:var(--bg,#fff);color:var(--fg,#14161c);border-radius:12px;pointer-events:none';
  overlay.innerHTML = '<div style="position:relative;width:min(100%,560px);display:grid;place-items:center"><canvas width="560" height="560" aria-hidden="true" style="width:100%;color:var(--accent,#2454ff)"></canvas><span style="position:absolute;font:600 clamp(12px,2vw,16px) var(--font-jetbrains-mono,ui-monospace),monospace">Loading assessment</span></div>';
  container.append(overlay);
  const stop = drawParticleRing(overlay.querySelector('canvas'));
  function remove() {
    stop();
    overlay.remove();
  }
  return {
    remove,
    finish() {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return remove();
      const fade = overlay.animate([{opacity:1}, {opacity:1,offset:.25}, {opacity:0}],
        {duration:600, easing:'ease-out', fill:'forwards'});
      fade.onfinish = remove;
    },
  };
}

// Each mounted view owns its WASM instance and two reusable buffers.
export async function createView(bytes) {
  const { instance } = await WebAssembly.instantiate(bytes);
  const api = instance.exports;
  api.__wasm_call_ctors?.();
  const capacity = 131072;
  // Rust owns fixed buffers. Blood supplies an allocator for the same render ABI.
  const input = (api.imm_input?.() ?? api.blood_alloc(11, 16)) >>> 0;
  const output = (api.imm_output?.() ?? api.blood_alloc(capacity, 16)) >>> 0;
  if (!input || !output) throw new Error('Cannot allocate assessment buffers');
  const decoder = new TextDecoder();
  function render(ratings, selected) {
    if (ratings.length !== 11 || !ratings.every(n => Number.isInteger(n) && n >= 0 && n <= 4))
      throw new Error('Expected eleven ratings from 0 to 4');
    new Uint8Array(api.memory.buffer, input, 11).set(ratings);
    const size = api.imm_render(input, 11, selected, output, capacity);
    if (!size) throw new Error('Cannot render assessment');
    return decoder.decode(new Uint8Array(api.memory.buffer, output, size));
  }
  if (api.imm_checklist) {
    render.scoreGroups = groups => {
      const counts = new Uint8Array(api.memory.buffer, input, 9);
      groups.forEach((rows,k) => {
        counts[k*2] = rows.filter(Boolean).length;
        counts[k*2+1] = rows.length;
      });
      const score = api.imm_checklist();
      return {score, level: counts[8]};
    };
  }
  render.binaryBytes = bytes.byteLength;
  render.memoryBytes = () => api.memory.buffer.byteLength;
  return render;
}

// Keep transitions local to the changed layer so the wheel stays readable.
function animateWheel(wheel, previous, first = false) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const duration = first ? 950 : 380;
  const ease = 'cubic-bezier(.2,.8,.25,1)';
  const gauge = wheel.querySelector('.gauge');
  const oldGauge = previous?.querySelector('.gauge');
  const from = oldGauge ? oldGauge.getAttribute('stroke-dasharray') : '0px, 100px';
  gauge.animate([{ strokeDasharray: from }, { strokeDasharray: getComputedStyle(gauge).strokeDasharray }],
    { duration, easing: ease });
  const score = wheel.querySelector('.score');
  const start = Number(previous?.querySelector('.score').textContent ?? 0);
  const end = Number(score.textContent);
  if (start !== end) {
    const time = performance.now();
    function count(now) {
      if (!score.isConnected) { score.textContent = end.toFixed(2); return; }
      const t = Math.min(1, Math.max(0, (now - time) / duration));
      score.textContent = (end + (start - end) * (1 - t) ** 3).toFixed(2);
      if (t < 1) requestAnimationFrame(count);
    }
    count(time);
  }
  wheel.querySelectorAll('.sector').forEach((sector, i) => {
    const old = previous?.querySelector('.sector[data-layer="' + sector.dataset.layer + '"]');
    const active = sector.matches('[aria-pressed=true]');
    if (first || (active && !old?.matches('[aria-pressed=true]'))) {
      sector.animate([
        { opacity: first ? 0 : .7, transform: first ? 'scale(.78)' : 'scale(.975)' },
        { opacity: 1, transform: 'scale(1.012)', offset: .72 },
        { opacity: 1, transform: 'scale(1)' }
      ], { duration: 500, delay: first ? i * 43 : 0, fill: 'backwards', easing: ease });
    }
    sector.querySelectorAll('.ring path').forEach((path, k) => {
      const prior = old?.querySelectorAll('.ring path')[k];
      if (!first && prior?.getAttribute('fill') === path.getAttribute('fill')) return;
      const filling = path.getAttribute('fill').startsWith('url');
      path.animate([{ opacity: .12 }, { opacity: 1 }], {
        delay: first ? i * 43 + k * 75 : (filling ? k : 3 - k) * 45,
        duration: 340, fill: 'backwards', easing: ease
      });
    });
  });
}

function animatePanel(panel, previous, changedLayer) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  animateWheel(panel.querySelector('.wheel'), previous?.querySelector('.wheel'), !previous);
  const easing = 'cubic-bezier(.2,.8,.25,1)';
  if (!previous || changedLayer) {
    panel.querySelectorAll('h3,.category,.choice').forEach((node, i) => {
      node.animate([{opacity: 0, transform:'translateX(14px)'}, {opacity:1, transform:'none'}],
        {duration:320, delay:i * 32, fill:'backwards', easing});
    });
  }
  panel.querySelectorAll('.track div').forEach((bar, i) => {
    const old = previous?.querySelectorAll('.track div')[i];
    if (old?.style.width === bar.style.width) return;
    bar.animate([{width:old?.style.width ?? '0%'}, {width:bar.style.width}],
      {duration:620, delay:previous ? 0 : 200 + i * 80, fill:'backwards', easing});
  });
  const readiness = panel.querySelector('.stats div:last-child b');
  if (previous && readiness.textContent !== previous.querySelector('.stats div:last-child b').textContent) {
    readiness.animate([{ transform:'translateY(5px)', opacity:.35 }, { transform:'none', opacity:1 }],
      { duration:350, easing });
  }
}

// The workspace callback returns the updated immutable snapshot. Standalone
// builds keep their original local-storage format and never call a server.
/**
 * @typedef {Record<string, (boolean|null)[][]>} Answers
 * @param {((num: string, level: number, item: number, value: boolean|null) => Answers) | null} [onAnswer]
 */
export function mount(element, render, select, rate, onAnswer = null, animate = true) {
  const root = element.shadowRoot ?? element.attachShadow({ mode: 'open' });
  root.innerHTML = '<style>' + styles + '</style><article></article>';
  const panel = root.querySelector('article');
  const state = {open:false, step:0, review:false};
  let lastLayer, reopen, refreshOverviews;
  let pending;
  function openLayer(index, step, item) {
    state.open=true;
    state.review=false;
    if (index === lastLayer) reopen(step, item);
    else pending = {step, item};
    select(index);
  }
  const drafts = new Map();
  let lastRatings, lastAnswers;
  const saveBar = document.createElement('div');
  saveBar.className = 'save-bar';
  const localStatus = document.createElement('span');
  localStatus.setAttribute('role', 'status');
  const unsaved = new Set();
  function saveLocal() {
    try {
      localStorage.setItem('maturity.v1', JSON.stringify(lastRatings));
      for (const num of unsaved) {
        localStorage.setItem('maturity.checklist.v1.standalone.' + num, JSON.stringify(drafts.get(num)));
      }
      unsaved.clear();
      localStatus.textContent = '✓ Saved on this device';
    } catch {
      localStatus.textContent = 'Save failed · Try again';
    }
  }
  if (onAnswer) {
    const slot = document.createElement('slot');
    slot.name = 'save';
    saveBar.append(slot);
  } else {
    const button = document.createElement('button');
    button.type = 'button';
    button.innerHTML = '<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 3h12l5 5v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z M8 3v6h8V3 M7 21v-8h10v8"/></svg>Save';
    button.onclick = saveLocal;
    localStatus.textContent = 'Autosaves on this device';
    saveBar.append(button, localStatus);
  }
  function loadAnswers(index) {
    const num = String(index+1).padStart(2,'0');
    const key = 'maturity.checklist.v1.standalone.' + num;
    if (!drafts.has(num)) {
      let saved;
      if (onAnswer) {
        saved = maturityChecklist(index).map((rows,k) => rows.map((_,j) => {
          const value = lastAnswers?.[num]?.[k]?.[j];
          return value === true ? 'yes' : value === false ? 'no' : '';
        }));
      } else {
        try { saved = JSON.parse(localStorage.getItem(key)); } catch {}
      }
      drafts.set(num, Array.isArray(saved) && saved.every(a => !a || Array.isArray(a)) ? saved : []);
    }
    return {key, num, answers:drafts.get(num)};
  }
  function updateMarks(wheel) {
    for (const sector of wheel.querySelectorAll('.sector')) {
      const index = Number(sector.dataset.layer);
      const {answers} = loadAnswers(index);
      for (const ring of sector.querySelectorAll('.ring')) {
        if (ring.querySelector('.mark')) continue;
        const group = maturityChecklist(index)[Number(ring.dataset.step)];
        group.forEach(({caption},j) => {
          const angle = Number(ring.dataset.angle) + (j - (group.length-1)/2)*6;
          const mark = document.createElementNS('http://www.w3.org/2000/svg','g');
          mark.setAttribute('class','mark');
          mark.dataset.item=String(j);
          mark.setAttribute('transform','rotate('+angle+' 330 330) translate(330 '+(330-Number(ring.dataset.radius))+') rotate('+(-angle)+')');
          mark.innerHTML='<title></title><circle r="5.6"/>';
          mark.querySelector('title').textContent=caption;
          ring.append(mark);
        });
      }
      const counts = {yes:0, no:0, unanswered:0};
      for (const mark of sector.querySelectorAll('.mark')) {
        const value = answers[Number(mark.parentElement.dataset.step)]?.[Number(mark.dataset.item)];
        const status = value === 'yes' || value === 'no' ? value : 'unanswered';
        counts[status]++;
        if (mark.dataset.status === status) continue;
        mark.dataset.status = status;
        mark.classList.toggle('lit',mark.parentElement.querySelector('path').getAttribute('fill').startsWith('url'));
        const title = mark.querySelector('title');
        mark.dataset.caption ??= title.textContent;
        title.textContent = mark.dataset.caption + ' · ' + status;
        mark.querySelector('polyline')?.remove();
        if (status !== 'unanswered') {
          const glyph = document.createElementNS('http://www.w3.org/2000/svg','polyline');
          glyph.setAttribute('points', status === 'yes' ? '-3,0 -1,2 3,-2' : '-2,-2 2,2 0,0 2,-2 -2,2');
          mark.append(glyph);
        }
      }
      const label = sector.querySelector('title').textContent;
      sector.setAttribute('aria-label',label + ', ' + counts.yes + ' yes, ' + counts.no + ' no, ' + counts.unanswered + ' unanswered');
    }
  }
  function showQuestions(index) {
    const {num, answers} = loadAnswers(index);
    const template=panel.querySelector('template.statement');
    panel.querySelectorAll('.group').forEach((group,k) => {
      maturityChecklist(index)[k].forEach(({caption, statement},j) => {
        const row=template.content.firstElementChild.cloneNode(true);
        row.dataset.caption=caption;
        row.firstElementChild.textContent=statement;
        row.firstElementChild.id='q'+k+'-'+j;
        row.setAttribute('aria-labelledby',row.firstElementChild.id);
        group.append(row);
      });
    });
    reopen=bindChecklist(panel,index,answers,(k,j,value)=>{
      updateMarks(panel.querySelector('.wheel'));
      refreshOverviews();
      if (onAnswer) {
        lastAnswers=onAnswer(num,k,j,value === 'yes' ? true : value === 'no' ? false : null);
        return;
      }
      unsaved.add(num);
      saveLocal();
    },state,render.scoreGroups);
    updateMarks(panel.querySelector('.wheel'));
    if (pending) {
      reopen(pending.step, pending.item);
      pending = undefined;
    }
  }
  const globe = createGlobe(openLayer, element);

  let preview;
  function clearPreview() {
    if (!preview) return;
    panel.querySelector(preview.matches('.readout') ? '.readout' : '.wheel').replaceWith(preview);
    preview = null;
  }
  panel.onclick = event => {
    clearPreview();
    const target = event.target.closest('[data-layer], [data-level]');
    if (target?.hasAttribute('data-layer')) {
      const ring = event.target.closest('.ring');
      const mark = event.target.closest('.mark');
      openLayer(Number(target.dataset.layer), ring ? Number(ring.dataset.step) : undefined,
        mark ? Number(mark.dataset.item) : undefined);
    }
    else if (target) {
      rate(Number(target.dataset.level));
      if (!onAnswer) saveLocal();
    }
  };
  panel.onkeydown = event => {
    if (event.target.matches('[data-layer]') && ['Enter', ' '].includes(event.key)) {
      event.preventDefault();
      openLayer(Number(event.target.dataset.layer));
    }
  };

  /** @param {Answers|null} [saved] */
  return (ratings, selected, expand = false, saved = null) => {
    // A local click already refreshed the checklist. Preserve focus and animation.
    if (onAnswer && lastRatings === ratings && lastLayer === selected && lastAnswers === saved) return;
    lastRatings=ratings;
    lastAnswers=saved;
    if (onAnswer) drafts.clear();
    if (expand) state.open = true;
    const controls = '[data-layer], [data-level], [data-action], [data-mode]';
    const index = [...panel.querySelectorAll(controls)].indexOf(root.activeElement);
    clearPreview();
    const previous = panel.firstChild ? panel.cloneNode(true) : null;
    panel.innerHTML = render(ratings, selected);
    panel.querySelector('aside').append(saveBar);
    if (lastLayer !== selected) {
      state.step=0;
      state.review=false;
      if (lastLayer !== undefined) state.open=true;
    }
    showQuestions(selected);
    refreshOverviews = bindOverviews(panel, ratings, selected, loadAnswers, openLayer, maturityChecklist, state);
    globe(panel, ratings, selected);
    if (animate) animatePanel(panel, previous, lastLayer !== selected);
    lastLayer = selected;
    for (const button of panel.querySelectorAll('.choice')) {
      const showPreview = () => {
        clearPreview();
        if (['heatmap','blueprint'].includes(panel.dataset.mode)) return;
        const level = Number(button.dataset.level);
        if (ratings[selected] === level) return;
        const proposed = ratings.slice();
        proposed[selected] = level;
        const template = document.createElement('template');
        template.innerHTML = render(proposed, selected);
        if (panel.dataset.mode === 'globe') {
          preview = panel.querySelector('.readout');
          const readout = template.content.querySelector('.readout');
          readout.querySelector('small').textContent = 'Preview';
          preview.replaceWith(readout);
          return;
        }
        preview = panel.querySelector('.wheel');
        const wheel = template.content.querySelector('.wheel');
        updateMarks(wheel);
        wheel.querySelector('text[x="330"]').textContent = 'PREVIEW';
        preview.replaceWith(wheel);
        animateWheel(wheel, preview);
      };
      // iOS drops the first tap when an emulated hover changes the page.
      if (matchMedia('(hover: hover)').matches) {
        button.onmouseenter = showPreview;
        button.onmouseleave = clearPreview;
      }
      button.onfocus = showPreview;
      button.onblur = clearPreview;
    }
    const restore = panel.querySelectorAll(controls)[index];
    if (restore) {
      const focus = restore.onfocus;
      restore.onfocus = null;
      restore.focus({ preventScroll: true });
      restore.onfocus = focus;
    }
    clearPreview();
  };
}

const styles = `
:host{display:block;container-type:inline-size;color-scheme:light}
:host{
  color-scheme:light;
  --surface:var(--color-surface-alt,#f7f8fa);
  --shade:var(--color-surface-alt,#f7f8fa);
  --card:var(--color-surface,#e8e9ec);
  --edge:var(--color-border,#cbcdd4);
  --text:var(--color-text-primary,#12151c);
  --secondary:var(--color-text-secondary,#565a66);
  --blue:var(--color-primary,#2454ff);
  --context:var(--color-text-primary,#12151c);
  --runtime:var(--color-text-secondary,#565a66);
  --governance:var(--color-text-muted,#7b808d);
  --tint:var(--color-border-light,#dfe1e6);
  --strong:var(--color-text-primary,#12151c);
  --yes:var(--color-success,#0e9384);
  --positive:var(--color-success-bg,#dff3ef);
  --contrast:var(--color-surface-alt,#f7f8fa);
  --overlay:#ffffffbd;--glass:#ffffffef;--no:#b73131;--negative:#fff0ee;
}
:host([data-scheme=dark]){
  color-scheme:dark;
  --surface:var(--color-surface-alt,#141922);
  --shade:var(--color-surface-alt,#141922);
  --card:var(--color-surface,#0d1016);
  --edge:var(--color-border,#262b36);
  --text:var(--color-text-primary,#eceef2);
  --secondary:var(--color-text-secondary,#c3c8d3);
  --blue:var(--color-primary,#6d92ff);
  --context:var(--color-text-primary,#eceef2);
  --runtime:var(--color-text-secondary,#c3c8d3);
  --governance:var(--color-text-muted,#98a0b0);
  --tint:var(--color-border-light,#303744);
  --strong:var(--color-text-primary,#eceef2);
  --yes:var(--color-success,#35b5a4);
  --positive:var(--color-success-bg,#123e3a);
  --contrast:var(--color-surface,#0d1016);
  --overlay:#0a101bbd;--glass:#141922ef;--no:#ff9689;--negative:#4a2225;
}
*{box-sizing:border-box}
article{--line:var(--edge);--tone:var(--blue);background:var(--surface);color:var(--text);border:1px solid var(--edge);border-radius:12px;font:14px/1.5 var(--font-inter,system-ui),sans-serif;overflow:hidden;box-shadow:0 8px 28px #1f33550a}
header,main,nav,.stats,.choice{display:flex;align-items:center}
header{padding:20px 28px;border-bottom:1px solid var(--line);gap:16px;background:var(--surface)}
.logo{width:42px;color:var(--tone);filter:drop-shadow(0 0 12px #2454ff15)}
small,.wheel text,.category{font:600 11px/1.4 var(--font-jetbrains-mono,ui-monospace),monospace;letter-spacing:1.35px;text-transform:uppercase;color:var(--tone)}
h2,h3,b,.wheel .score{font-family:var(--font-space-grotesk,system-ui),sans-serif}
h2,h3{margin:3px 0 0;font-size:clamp(22px,2.65cqw,32px);line-height:1.15;letter-spacing:-.035em;font-weight:600}
.stats{margin-left:auto}
.stats div{padding:0 24px;border-left:1px solid var(--line)}
.stats div:last-child{padding-right:0;color:var(--tone)}
.stats small,.prompt{color:var(--secondary);font-size:10px}
b{font-size:25px;font-weight:580;display:block;font-variant-numeric:tabular-nums}
main{align-items:stretch}
.plot{flex:1;min-width:0;display:grid;place-items:center;background:var(--surface)}
.wheel{position:relative;width:98%;max-width:680px;padding:6px}
.wheel svg{width:100%;display:block;text-anchor:middle}
.wheel text{font-size:13px;pointer-events:none}
.wheel .sector text,.wheel .domain text{font:550 14px var(--font-inter,system-ui),sans-serif;letter-spacing:0;text-transform:none}
.wheel .domain text{font-size:15px}
.wheel .score{font:600 58px var(--font-space-grotesk,system-ui),sans-serif;letter-spacing:-3px}
.gauge{filter:drop-shadow(0 0 6px #2454ff26)}
.domain,.sector,button{cursor:pointer}
.domain path:first-child{opacity:.095}
.domain:hover path:first-child{opacity:.22}
.sector>path:first-child{stroke:var(--tone);stroke-opacity:.18}
.sector[aria-pressed=true]>path:first-child,.sector:hover>path:first-child,.sector:focus-visible>path:first-child{stroke-opacity:1;stroke-width:2}
.sector[aria-pressed=true]{filter:drop-shadow(0 0 7px color-mix(in srgb,var(--tone) 45%,transparent))}
.sector:hover{filter:brightness(.95)}
button{font:inherit;text-align:left;color:inherit;background:none;border:none;transition:background .16s,border-color .16s}
button:focus-visible{outline:2px solid var(--blue);outline-offset:-3px}
aside{width:39%;padding:clamp(16px,2.3cqw,30px);border-left:1px solid var(--line);background:var(--shade)}
.save-bar{display:grid;gap:7px;margin-top:16px;padding-top:14px;border-top:1px solid var(--line);font-size:12px;text-align:center;color:var(--secondary)}
.save-bar button{display:flex;align-items:center;justify-content:center;gap:9px;background:color-mix(in srgb,var(--blue) 9%,var(--surface));color:var(--blue);border:1px solid var(--blue);font-weight:650;font-size:14px;border-radius:9px;padding:12px;cursor:pointer}
.save-bar button:hover{background:color-mix(in srgb,var(--blue) 16%,var(--surface))}
.save-bar button:focus-visible{outline:2px solid var(--text);outline-offset:3px}
nav{gap:8px}
nav small{margin-right:auto}
nav button{width:32px;height:32px;border-radius:9px;border:1px solid var(--edge);text-align:center;font:24px/24px var(--font-inter,system-ui),sans-serif;padding:0 0 4px}
nav button:hover,.choice:hover,footer button:hover{background:var(--tint)}
h3{font-size:24px;margin:9px 0}
.category{font:500 13px var(--font-inter,system-ui),sans-serif;letter-spacing:0;text-transform:none}
.category:before{content:"";display:inline-block;width:7px;height:7px;background:currentColor;box-shadow:0 0 9px currentColor;border-radius:50%;margin-right:8px}
.prompt{display:block;margin:20px 0 10px;border-top:1px solid var(--line);padding-top:16px}
.choice{width:100%;gap:12px;border-radius:11px;background:var(--card);border:1px solid var(--edge);padding:11px 12px;font-size:12px;line-height:1.4;color:var(--secondary)}
.choice+.choice{margin-top:7px}
.choice span{display:grid;place-items:center;border-radius:8px;background:var(--tint);color:var(--strong);font:600 15px var(--font-jetbrains-mono,ui-monospace),monospace;flex:0 0 31px;height:32px}
.choice strong{display:block;font-size:14px;color:var(--text);margin-bottom:2px}
.choice i{margin-left:auto;flex:0 0 15px;height:15px;border:1px solid #8191ac;border-radius:50%}
.choice[aria-pressed=true]{background:color-mix(in srgb,var(--tone) 10%,var(--card));border-color:var(--tone);color:var(--strong)}
.choice[aria-pressed=true] span,.choice[aria-pressed=true] i{background:var(--tone);color:var(--contrast);border-color:var(--tone)}
.choice[aria-pressed=true] i{box-shadow:inset 0 0 0 3px var(--surface)}
.choice[aria-pressed=true] strong{color:var(--tone)}
footer{display:grid;grid-template-columns:repeat(4,1fr);gap:1px;background:var(--line);border-top:1px solid var(--line)}
footer button{background:var(--surface);padding:17px 2.1cqw;font-size:13px;font-weight:550}
footer svg{width:18px;vertical-align:middle;margin-right:8px;fill:none;stroke:var(--tone);stroke-width:1.7;stroke-linejoin:round}
footer button>div{color:var(--secondary);font:12px var(--font-jetbrains-mono,ui-monospace),monospace;margin-top:8px}
footer b{display:inline;color:var(--tone);font:600 23px var(--font-space-grotesk,system-ui),sans-serif}
.track{background:var(--tint);border-radius:3px;overflow:hidden}
.track div{background:var(--tone);height:5px}
@media(prefers-reduced-motion:no-preference){
.sector[aria-pressed=true] .ring{animation:light .35s ease-out}
.choice[aria-pressed=true] span{animation:light .35s ease-out}
.sector{transform-origin:330px 330px}
.wheel:after{content:"";position:absolute;inset:2.4%;border-radius:50%;pointer-events:none;background:conic-gradient(transparent 88%,#2454ff77 99%,var(--blue) 100%);mask:radial-gradient(closest-side,transparent 97%,black 97.4%);animation:sweep 18s linear infinite}
@keyframes sweep{to{transform:rotate(360deg)}}
.logo{animation:float 5s ease-in-out infinite}
@keyframes float{50%{transform:translateY(-3px);filter:drop-shadow(0 0 10px #2454ff26)}}
.category:before{animation:pulse 3s ease-in-out infinite}
@keyframes pulse{50%{opacity:.55}}
.choice{transition:transform .2s,background .2s,border-color .2s}
.choice:hover{transform:translateX(-3px);border-color:var(--tone)}
.choice[aria-pressed=true] i{animation:confirm .42s ease-out}
@keyframes confirm{from{transform:scale(.3)}65%{transform:scale(1.25)}}
@keyframes light{from{filter:brightness(1.7)}to{filter:brightness(1)}}
}
@container(max-width:850px){aside{width:42%;padding:15px}.choice{gap:8px;padding:9px}.stats div{padding:0 14px}footer button{font-size:12px}.wheel .sector text{font-size:15px}}
@container(max-width:730px){main{display:block}aside{width:100%;border:0;border-top:1px solid var(--line)}header{flex-wrap:wrap;padding:16px}.stats{width:100%;justify-content:space-between}.stats div{padding:0;border:none}footer{grid-template-columns:1fr 1fr}footer button{padding:13px}.wheel{width:100%;padding:0;max-width:540px}.logo{width:30px}.wheel .domain text{font-size:17px}}
@container(max-width:410px){footer svg{display:none}header{gap:10px}.wheel .sector text{font-size:14px}}

.plot{position:relative;background:var(--surface)}
.scene{position:absolute;inset:0;background:var(--surface)}
.scene canvas{width:100%;height:100%;touch-action:pan-y;cursor:grab}
article:not([data-mode=wheel]) .wheel,article:not([data-mode=globe]) .scene,.matrix,.blueprint{display:none}
article[data-mode=heatmap]:not(.expanded) .matrix,article[data-mode=blueprint]:not(.expanded) .blueprint{display:block}
.matrix,.blueprint{width:100%;min-width:0;padding:76px 16px 16px;font-size:12px}
.matrix p,.blueprint p{color:var(--secondary);margin:12px 0}
.grid{display:grid;grid-template-columns:1.65fr repeat(4,1fr);gap:5px;align-items:center}
.grid span,.cell,.drill button{text-align:center;font-variant-numeric:tabular-nums}
.grid em,.drill span{display:block;font:500 11px var(--font-inter,system-ui),sans-serif}
.grid button,.drill button,.evidence button{border-radius:7px;padding:8px 4px}
.grid button:hover,.evidence button:hover,.drill button:hover{color:var(--blue);background-color:var(--tint)}
.lenses,.heat-key{display:flex;align-items:center;gap:4px}
.lenses button{border:1px solid var(--edge);border-radius:8px;padding:6px 9px}
.lenses button[aria-pressed=true]{background:var(--blue);color:var(--contrast)}
.lenses .next-gap{margin-left:auto;color:var(--blue)}
.lenses button:hover{border-color:var(--blue)}
.heat-key{justify-content:space-between;color:var(--secondary);margin:6px 0 14px;font-size:11px}
.progress-line{background:var(--tint);height:4px;border-radius:4px;margin-top:12px;overflow:hidden}
.progress-line span{display:block;background:linear-gradient(90deg,var(--blue),var(--yes));height:100%}
.grid .cell{background:var(--card);transition:background .2s,transform .18s,box-shadow .18s}
.grid .rated{background:color-mix(in srgb,var(--blue) var(--depth),var(--surface))}
.grid .current{box-shadow:inset 0 -3px var(--blue)}
.by-evidence .cell{background:color-mix(in srgb,var(--yes) var(--fill),var(--card));box-shadow:none}
.grid .axis{color:var(--blue);font-weight:650;background:var(--tint);border-radius:6px}
.grid .cell.cross{box-shadow:inset 0 0 0 1px var(--blue)}
.grid .cell span{display:flex;justify-content:center;gap:clamp(1px,.3cqw,4px)}
.cell i{display:grid;place-items:center;width:15px;height:16px;border-radius:5px;color:var(--secondary);font:600 12px/1 system-ui}
.cell [data-result=yes]{background:var(--positive);color:var(--yes)}
.cell [data-result=no]{background:var(--negative);color:var(--no)}
@media(prefers-reduced-motion:no-preference){
  .matrix .cell{animation:revealMap .28s var(--delay) backwards}
  .progress-line span{transition:width .35s}
}
.grid .examined,.grid .cell:focus-visible{outline:2px solid var(--blue);outline-offset:-2px}
.evidence,.drill{padding:12px;border:1px solid var(--edge);border-radius:12px}
.evidence small,.drill small{display:block;margin-bottom:6px;grid-column:1/-1}
.evidence button{margin:3px;background:var(--card);padding:6px 10px}
.evidence [data-result=yes]{color:var(--yes);background:var(--positive)}
.evidence [data-result=no]{color:var(--no);background:var(--negative)}
.blocks{display:grid;position:relative;grid-template-columns:repeat(6,1fr);grid-auto-rows:106px;background:radial-gradient(var(--edge) .8px,transparent 1px) 0 0/12px 12px}
.blocks svg{position:absolute;width:100%;height:100%;pointer-events:none;stroke:var(--edge);stroke-width:1.5}
.blocks .flow{stroke:var(--blue);stroke-width:2;stroke-dasharray:6 4}
.blocks button{position:relative;min-width:0;margin:10px 7px;padding:8px;border:1px solid var(--edge);border-radius:10px;background:var(--surface);font-weight:600;transition:transform .2s,background .2s;overflow-wrap:anywhere}
.blocks span{display:block;font:500 11px var(--font-jetbrains-mono,monospace);margin-bottom:5px;color:var(--secondary)}
.blocks i{display:block;height:4px;border-radius:3px;margin-top:8px;background:linear-gradient(to right,var(--blue) var(--rating),var(--tint) var(--rating))}
.blocks .distant{color:var(--secondary);background:var(--card)}
.blocks button:hover,.blocks [aria-pressed=true]{color:var(--blue);border-color:var(--blue);background:color-mix(in srgb,var(--blue) 9%,var(--surface));box-shadow:0 3px 12px #2454ff20}
.drill{display:grid;grid-template-columns:repeat(4,1fr);gap:5px}
.drill button{background:var(--card);font-weight:600}
.drill span{margin-top:6px;color:var(--secondary)}
@media(prefers-reduced-motion:no-preference){
  .blocks .flow{animation:trace 1s linear infinite}
  .blocks button:hover,.grid .cell:hover{transform:translateY(-2px)}
  .matrix,.blueprint,.drill button{animation:revealMap .25s ease-out}
}
@keyframes trace{to{stroke-dashoffset:-20}}
@keyframes revealMap{from{opacity:0;transform:translateY(6px)}}
@container(max-width:960px){
  .plot .modes button{padding:7px 8px}
  .grid em{display:none}
  .grid .cell{padding-inline:1px}
  .cell i{min-width:0;font-size:10px}
  .lenses button{padding:6px 5px}
  .matrix,.blueprint{padding-inline:8px;font-size:11px}
  .grid{gap:4px;grid-template-columns:2fr repeat(4,1fr)}
  .blocks button{margin:10px 4px;padding:5px}
  .drill{grid-template-columns:repeat(2,1fr)}
  .plot .readout{top:66px}
}
@container(max-width:370px){
  .plot .modes{left:5px;right:5px;justify-content:space-between}
  .plot .modes button{padding:7px 4px;font-size:11px}
  .grid button{overflow-wrap:anywhere}
}
.modes,.flight{display:flex;gap:3px;background:var(--glass);border:1px solid var(--edge);padding:4px;border-radius:12px;position:absolute;z-index:1;backdrop-filter:blur(12px)}
.modes{top:16px;left:16px}
.flight{bottom:16px;right:16px}
.modes button,.flight button,.hint,.review,.advance,.return{font-family:var(--font-inter,system-ui),sans-serif}
.modes button,.flight button{border-radius:8px;padding:7px 13px;color:var(--secondary);font-size:12px;font-weight:550}
.modes button:hover,.flight button:hover,.modes button[aria-pressed=true]{background:var(--blue);color:var(--contrast)}
.readout{position:absolute;top:18px;right:22px;text-align:right}
.readout small{font-size:10px}
.hint{position:absolute;left:18px;bottom:29px;color:var(--secondary);font-size:12px;pointer-events:none}
[data-mode=wheel] .wheel{margin-top:52px}
[data-mode=globe] .plot{min-height:530px}
@container(max-width:850px){.hint{display:none}.readout{right:14px}.flight{bottom:10px;right:10px}}
@container(max-width:730px){[data-mode=globe] .plot{min-height:clamp(400px,100cqw,580px)}}

.guide-head,.question,.answers{display:flex;align-items:center;gap:8px}
.guide-head,.question{justify-content:space-between}
.guide-head{margin-top:20px;padding-bottom:8px}
.progress{font:12px var(--font-jetbrains-mono,ui-monospace),monospace;color:var(--secondary)}
.question{padding:15px 0;border-top:1px solid var(--line);font-size:13px;line-height:1.6;color:var(--text)}
.answers{gap:4px}
.answers button,.review{border:1px solid var(--edge);border-radius:8px;background:var(--card);font-size:12px;padding:8px 10px}
.answers button:hover,.review:hover{border-color:var(--tone)}
.answers button[aria-pressed=true],.review.complete{background:var(--blue);border-color:var(--blue);color:var(--contrast);font-weight:650}
.answers button[data-answer=no][aria-pressed=true]{color:var(--no);background:var(--negative);border-color:#d14242}
.result,.suggestion{color:var(--secondary);font-size:13px;margin:12px 0;line-height:1.45}
.review{width:100%;text-align:center;font-weight:600;padding:12px}
.back{color:var(--tone);padding:15px 0 0;font-size:13px}
.suggestion:empty{display:none}
.suggestion{color:var(--tone)}
.suggested strong:after{content:' · Suggested';color:var(--tone);font-size:11px}
@media(prefers-reduced-motion:no-preference){
.guide:not([hidden]),.ratings:not([hidden]){animation:enter .3s ease-out}
@keyframes enter{from{opacity:0;transform:translateY(8px)}}
}
@container(max-width:880px){.answers button{padding:7px}.question{font-size:12px}}
.detail{display:none}
.expanded .detail{position:absolute;inset:0;display:grid;align-items:center;background:var(--overlay)}
.expanded .modes,.expanded .scene>*:not(canvas),.expanded .wheel{display:none}
.expanded .plot{min-height:510px;overflow:hidden}
.expanded .scene{display:block;transform:scale(1.58) translateY(12%);opacity:.33;pointer-events:none}
.expanded .scene canvas{filter:blur(1px)}
.expanded .readout{display:none}
.return{position:absolute;top:15px;left:14px;border-radius:9px;padding:8px 12px;background:var(--tint);z-index:1}
.return:hover{background:var(--tint)}
.detail svg{width:100%;overflow:visible}
.detail text{font:500 15px var(--font-inter,system-ui),sans-serif;fill:var(--text)}
.detail .num{font:600 30px var(--font-jetbrains-mono,ui-monospace),monospace;fill:var(--blue)}
.branch path{fill:none;stroke:var(--ink);stroke-width:1.6}
.core ellipse{fill:none;stroke-width:1.3;opacity:.8}
.branch{opacity:.92}
.branch.active,.branch:hover{opacity:1}
.hub,.leaf{cursor:pointer}
.hub text{text-anchor:middle;font-weight:600;fill:var(--ink)}
.hub text:first-of-type{font-size:23px;fill:var(--ink)}
.hub path,.leaf circle{fill:color-mix(in srgb,var(--ink) 10%,var(--card));stroke:var(--ink);stroke-width:2}
.active .hub path,.hub:hover path,.leaf:hover circle{filter:drop-shadow(0 0 8px var(--ink));stroke-width:3}
.leaf rect{fill:var(--surface);stroke:var(--edge)}
.leaf:hover rect,.leaf:focus rect{stroke:var(--ink)}
.leaf[data-value=yes] circle{fill:var(--yes);stroke:#bcffec}
.leaf[data-value=no] circle{fill:#ff796e;stroke:#ffb4a8}
.legend{position:absolute;bottom:18px;width:100%;text-align:center;font-size:12px;color:var(--secondary)}
.legend span{margin-left:12px;color:var(--yes)}
.legend span:last-child{color:var(--no)}
.detail .tally{font-size:13px;paint-order:stroke;stroke:var(--surface);stroke-width:5px}
.steps{display:grid;grid-template-columns:repeat(4,1fr);gap:5px;margin-bottom:12px}
.steps button{text-align:center;font-weight:650;padding:8px 0;border:1px solid var(--edge);border-radius:8px;color:var(--ink)}
.steps span{display:block;font-size:11px;font-weight:500}
.steps button[aria-pressed=true]{border-color:var(--blue);color:var(--blue);background:color-mix(in srgb,var(--blue) 10%,transparent)}
.advance{width:100%;padding:11px;background:var(--blue);border-radius:8px;color:var(--contrast);text-align:center;font-weight:600;margin-bottom:8px}
.group:not([hidden]){display:block}
@media(prefers-reduced-motion:no-preference){
.expanded .scene{animation:approach .8s ease-out}
@keyframes approach{from{opacity:1;transform:scale(1)}}
.branch{transform-origin:360px 260px;animation:unpack .6s var(--delay) backwards}
@keyframes unpack{from{opacity:0;transform:scale(.2)}}
.core{transform-origin:360px 260px;animation:sweep 25s linear infinite}
.group:not([hidden]){animation:enter .25s ease-out}
}
@container(max-width:730px){.expanded .plot{min-height:clamp(350px,92cqw,540px)}.legend{font-size:10px}.detail text{font-size:16px}}

.question:not([data-value=""]) summary{color:var(--text);font-weight:600;cursor:pointer}
.question[data-value=""] summary{display:none}
.question:not([data-value=""]) details[open] div{margin-top:5px;color:var(--secondary)}
.confirmed:not([hidden]){display:flex;gap:14px 26px;flex-wrap:wrap;padding:15px 22px;background:var(--tint);border-top:1px solid var(--line)}
.confirmed small{display:block;color:var(--ink);font-size:10px;margin-bottom:4px}
.confirmed button{font-size:12px;color:var(--strong);background:var(--tint);border-radius:6px;margin:3px 5px 0 0;padding:6px 9px}
.confirmed button:hover{color:var(--ink)}
.leaf[data-value=yes] rect{stroke:var(--yes);fill:var(--positive)}
.leaf[data-value=no] rect{stroke:#d14242}

.wheel-key{display:none}
[data-mode=wheel]:not(.expanded) .wheel-key{display:flex;position:absolute;right:15px;top:32px;gap:12px;font-size:12px;color:var(--secondary)}
.wheel-key span:first-child{color:var(--yes)}
.wheel-key span:nth-child(2){color:var(--no)}
.mark circle{fill:transparent;stroke:#99afc8;stroke-width:1.2}
.mark.lit[data-status=unanswered] circle{stroke:var(--contrast);stroke-width:1.6}
.mark[data-status=yes] circle{fill:#63f2bf;stroke:#09242a}
.mark[data-status=no] circle{fill:#ff9185;stroke:#321623}
.mark polyline{fill:none;stroke:#071728;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
.mark:hover circle{stroke:var(--text);stroke-width:2}
@container(max-width:1050px){
[data-mode=wheel]:not(.expanded) .wheel-key{top:65px;left:16px;right:auto}
[data-mode=wheel] .wheel{margin-top:86px}
}

/* Phones: finger-sized controls, legible labels and a cropped layer map. */
@container(max-width:560px){
aside,.question{scroll-margin-top:60px}
header{padding:12px 14px;gap:8px 12px}
header{flex-wrap:nowrap}
header>div:not(.stats){flex:1;min-width:0}
.logo,header small:not(.stats small),.stats div:not(:last-child){display:none}
.stats{width:auto}
h2{font-size:18px;margin:0}
b{font-size:21px}
.plot .modes{top:10px;left:10px;right:10px}
.plot .modes button{flex:1;min-height:40px;padding:6px 2px;text-align:center;font-size:13px}
.plot .readout{top:68px;right:14px}
.flight button{min-height:40px}
.hint{display:block;left:14px;bottom:17px;max-width:135px;line-height:1.35}
.expanded .hint{display:none}
[data-mode=globe] .plot{min-height:clamp(430px,125cqw,560px)}
.scene canvas{height:calc(100% - 50px);margin-top:30px}
[data-mode=wheel]:not(.expanded) .wheel-key{top:66px;left:14px}
.wheel .sector text{font-size:19px}
.wheel .domain text{font-size:21px}
.wheel text{font-size:16px}
.wheel .score{font-size:64px}
.matrix,.blueprint{padding-top:68px}
.lenses{flex-wrap:wrap}
.lenses button{min-height:40px;padding:6px 12px}
.lenses .next-gap{margin-left:0}
.grid button{min-height:44px;font-size:12px}
.evidence button,.confirmed button{min-height:40px}
.drill button{min-height:48px}
nav button{width:44px;height:44px}
.question{display:block;font-size:14px}
.question .answers{margin-top:10px}
.answers button{flex:1;min-height:44px;text-align:center;font-size:14px}
.steps button{min-height:48px}
.advance,.review{min-height:46px}
.back{min-height:44px}
.choice{font-size:13px}
.return{min-height:40px}
.expanded .plot{min-height:clamp(330px,112cqw,520px)}
.detail{overflow:hidden}
.detail svg{width:164%;margin-left:-32%}
.leaf text{display:none}
.leaf rect{opacity:0}
.level-name{transform:translateY(-14px)}
.detail text{font-size:18px}
.legend{bottom:8px;font-size:12px}
}
`;

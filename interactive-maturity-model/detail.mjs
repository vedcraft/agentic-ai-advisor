import { scoreGroups } from './scoring.mjs';

// The graph and the questionnaire share the same ordered Blood-rendered statements.
export function bindChecklist(panel, index, answers, save, state, scoreChecklist = scoreGroups) {
  const groups = [...panel.querySelectorAll('.group')].map(group => [...group.children]);
  const choices = [...panel.querySelectorAll('.choice')];
  const names = choices.slice(1).map(b => b.querySelector('strong').textContent);
  const colors = ['var(--blue)','var(--context)','var(--runtime)','var(--governance)'];
  const number = String(index+1).padStart(2,'0');
  const guide = panel.querySelector('.guide');
  const review = guide.querySelector('.review');
  const advance = guide.querySelector('.advance');
  const detail = document.createElement('div');
  detail.className = 'detail';
  const branches = groups.map((group,k) => {
    const side = k%2 ? 1 : -1;
    const x=360+side*128, y=k<2?151:369;
    const dots=group.map((row,j)=>{
      const offset=(j-(group.length-1)/2)*45;
      const dx=x+side*(77-Math.abs(offset)*.18), dy=y+offset;
      return `<g class="leaf" data-step="${k}" data-item="${j}" role="button" tabindex="0">
        <path d="M${x} ${y} L${dx} ${dy}"/>
        <rect x="${side<0?dx-150:dx+13}" y="${dy-16}" width="137" height="32" rx="12"/>
        <circle cx="${dx}" cy="${dy}" r="8"/>
        <text x="${dx+side*24}" y="${dy+5}" text-anchor="${side<0?'end':'start'}"></text></g>`;
    }).join('');
    return `<g class="branch" style="--ink:${colors[k]};--delay:${k*95}ms">
      <path d="M360 260 L${x} ${y}"/>${dots}
      <g role="button" tabindex="0" data-step="${k}" class="hub" transform="translate(${x} ${y})">
        <path d="M0 -34L30 -17V17L0 34L-30 17V-17Z"/>
        <text y="8">${k+1}</text><text class="level-name" x="${side*19}" y="-49"></text><text class="tally" x="${side*26}" y="54"></text>
      </g></g>`;
  }).join('');
  detail.innerHTML = `<button class="return">‹ Overview</button>
    <svg viewBox="0 0 720 520" aria-label="Layer ${number} checklist map">
      ${branches}
      <g class="core">${Array.from({length:12},(_,i)=>`<ellipse cx="360" cy="260" rx="71" ry="43" transform="rotate(${15*i} 360 260)" stroke="${colors[i%4]}"/>`).join('')}</g>
      <circle cx="360" cy="260" r="39" fill="var(--surface)" stroke="var(--blue)"/>
      <text x="360" y="271" text-anchor="middle" class="num">${number}</text>
    </svg><div class="legend">Select a branch or statement <span>● Yes</span><span>● No</span></div>`;
  // Keep display text out of the SVG markup, including quotes and angle brackets.
  detail.querySelectorAll('.branch').forEach((branch,k)=>{
    branch.querySelector('.level-name').textContent=names[k];
    branch.querySelectorAll('.leaf text').forEach((text,j)=>{
      text.textContent=groups[k][j].dataset.caption;
    });
  });
  panel.querySelector('.plot').append(detail);
  const steps=guide.querySelector('.steps');
  steps.replaceChildren(...names.map((name,k)=>{
    const button=document.createElement('button');
    button.dataset.step=String(k);
    button.style.setProperty('--ink',colors[k]);
    const label=document.createElement('span');
    label.textContent=name;
    button.append(String(k+1),label);
    return button;
  }));
  const all = groups.flat();
  const summaryBar=document.createElement('section');
  summaryBar.className='confirmed';
  summaryBar.setAttribute('aria-label','Confirmed statements');
  panel.querySelector('footer').before(summaryBar);
  const chips=groups.map((rows,k)=>{
    const block=document.createElement('div');
    block.style.setProperty('--ink',colors[k]);
    const heading=document.createElement('small');
    heading.textContent=(k+1)+' · '+names[k];
    block.append(heading);
    summaryBar.append(block);
    return rows.map((row,j)=>{
      const full=row.firstElementChild;
      const chip=document.createElement('button');
      chip.textContent='✓ '+row.dataset.caption;
      chip.title=full.textContent;
      chip.setAttribute('aria-label','Review: '+full.textContent);
      chip.onclick=()=>{
        go(k,j);
        row.scrollIntoView({block:'nearest'});
      };
      block.append(chip);
      const disclosure=document.createElement('details');
      const caption=document.createElement('summary');
      caption.textContent=row.dataset.caption;
      full.before(disclosure);
      disclosure.append(caption,full);
      return chip;
    });
  });
  function refresh() {
    const total = all.filter(row => row.dataset.value).length;
    const complete = total===all.length;
    summaryBar.hidden=!all.some(row=>row.dataset.value==='yes');
    const { score, level } = scoreChecklist(groups.map(rows => rows.map(row => row.dataset.value === 'yes')));
    groups.forEach((rows,k)=>{
      const yes=rows.filter(r=>r.dataset.value==='yes').length;
      summaryBar.children[k].hidden=!yes;
      const active=k===state.step;
      const branch=detail.querySelectorAll('.branch')[k];
      branch.classList.toggle('active',active);
      branch.querySelector('.tally').textContent=yes+' / '+rows.length;
      steps.children[k].setAttribute('aria-pressed',String(active));
      rows[0].parentElement.hidden=!active;
      rows.forEach((row,j)=>{
        const dot=branch.querySelectorAll('.leaf')[j];
        dot.dataset.value=row.dataset.value;
        chips[k][j].hidden=row.dataset.value!=='yes';
        if(row.dataset.value) dot.setAttribute('aria-label',row.dataset.caption+' · '+row.dataset.value);
        else dot.setAttribute('aria-label',row.dataset.caption);
        dot.querySelector('circle').setAttribute('r',row.dataset.value?10:7);
        for(const b of row.querySelectorAll('button')) {
          b.setAttribute('aria-pressed',String(row.dataset.value===b.dataset.answer));
        }
      });
    });
    panel.classList.toggle('expanded',state.open);
    guide.hidden=state.review;
    panel.querySelector('.ratings').hidden=!state.review;
    guide.querySelector('.progress').textContent=total+' / '+all.length+' answered';
    const summary=score.toFixed(2)+' / 4 · '+choices[level].querySelector('strong').textContent;
    guide.querySelector('.result').textContent=total
      ? summary+' · '+total+' of '+all.length+' answered'
      : 'Each level is worth one point. Every Yes adds its share, even across levels.';
    panel.querySelector('.suggestion').textContent=total ? 'Suggested level '+level+' · '+summary : '';
    choices.forEach((b,i)=>b.classList.toggle('suggested',total>0 && i===level));
    advance.hidden=complete;
    advance.textContent=state.step<3?'Next · '+names[state.step+1]+' →':'Find unanswered statement →';
    review.classList.toggle('complete',complete);
    review.textContent=complete ? 'Review & choose rating →' : 'Choose level manually →';
  }
  function go(k,j) {
    state.step=k;
    state.review=false;
    state.open=true;
    refresh();
    if(j!==undefined) {
      const row=groups[k][j];
      row.querySelector('details').open=true;
      row.querySelector('button').focus({preventScroll:true});
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
        row.animate([{background:'var(--tint)'}, {background:'transparent'}],{duration:700});
    }
    // In the stacked layout the questions sit below the plot. Bring them up only when they are out of view.
    if(panel.clientWidth<=730) {
      const target=j===undefined ? panel.querySelector('aside') : groups[k][j];
      const {top}=target.getBoundingClientRect();
      if(top<60 || top>innerHeight*.6) target.scrollIntoView({block:'start',
        behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
    }
  }
  function pick(event) {
    const target=event.target.closest('[data-step]');
    if(target) go(Number(target.dataset.step),target.hasAttribute('data-item')?Number(target.dataset.item):undefined);
  }
  detail.onclick=pick;
  steps.onclick=pick;
  detail.onkeydown=e=>{
    if (['Enter',' '].includes(e.key) && e.target.hasAttribute('data-step')) {
      e.preventDefault();
      pick(e);
    }
  };
  detail.querySelector('.return').onclick=()=>{
    state.open=false;
    state.review=false;
    refresh();
    panel.querySelector('.modes button[aria-pressed=true]').focus({preventScroll:true});
  };
  groups.forEach((rows,k)=>rows.forEach((row,j)=>{
    const value=answers[k]?.[j];
    row.dataset.value=['yes','no'].includes(value)?value:'';
    row.querySelector('details').open=!row.dataset.value;
    row.onclick=e=>{
      const answer=e.target.dataset.answer;
      if(!answer) return;
      row.dataset.value=row.dataset.value===answer?'':answer;
      row.querySelector('details').open=!row.dataset.value;
      answers[k] ??= [];
      answers[k][j]=row.dataset.value;
      save(k, j, row.dataset.value);
      refresh();
    };
  }));
  advance.onclick=()=>{
    if(state.step<3) go(state.step+1);
    else {
      const k=groups.findIndex(rows=>rows.some(r=>!r.dataset.value));
      if(k>=0) go(k,groups[k].findIndex(r=>!r.dataset.value));
    }
  };
  review.onclick=()=>{
    state.review=true;
    refresh();
    panel.querySelector('.back').focus({preventScroll:true});
  };
  panel.querySelector('.back').onclick=()=>go(state.step);
  refresh();
  return (step = state.step, item) => go(step, item);
}

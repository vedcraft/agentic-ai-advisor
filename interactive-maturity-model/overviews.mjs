// Keep the labels, ordering and ratings consistent with the WASM overview.
export function bindOverviews(panel, ratings, selected, loadAnswers, openLayer, maturityChecklist, state) {
  const plot = panel.querySelector('.plot');
  const modes = plot.querySelector('.modes');
  for (const name of ['Heatmap', 'Blueprint']) {
    const button = document.createElement('button');
    button.dataset.mode = name.toLowerCase();
    button.textContent = name;
    modes.append(button);
  }
  const layers = [];
  for (const sector of plot.querySelectorAll('.sector')) {
    const i = Number(sector.dataset.layer);
    layers[i] = sector.dataset.name;
  }
  const levels = [...panel.querySelectorAll('.choice strong')].slice(1).map(el => el.textContent);
  const number = i => String(i+1).padStart(2,'0');
  const matrix = document.createElement('div');
  matrix.className = 'matrix';
  matrix.innerHTML = `
    <div class="lenses"><button>Ratings</button><button>Evidence</button><button class="next-gap">Next unanswered →</button></div>
    <div class="progress-line"><span></span></div>
    <div class="heat-key"><span></span><span>✓ Yes &nbsp; × No &nbsp; ○ Open</span></div>
    <div class="grid"><small>Layer</small></div>
    <p></p><div class="evidence" aria-live="polite"></div>`;
  const [ratingLens, evidenceLens, next] = matrix.querySelectorAll('.lenses button');
  function lens(evidence) {
    state.evidence = evidence;
    matrix.classList.toggle('by-evidence',evidence);
    ratingLens.setAttribute('aria-pressed',String(!evidence));
    evidenceLens.setAttribute('aria-pressed',String(evidence));
    matrix.querySelector('p').textContent = evidence
      ? 'Darker teal means more Yes answers. Select a cell to review its statements.'
      : 'Blue shows the chosen rating. Each symbol represents one statement.';
  }
  ratingLens.onclick = () => lens(false);
  evidenceLens.onclick = () => lens(true);
  lens(Boolean(state.evidence));
  const labels = [], headings = [];
  const grid = matrix.querySelector('.grid');
  const evidence = matrix.querySelector('.evidence');
  for (const [k,name] of levels.entries()) {
    const heading = document.createElement('span');
    const label = document.createElement('em');
    label.textContent = name;
    heading.append(String(k+1), label);
    headings.push(heading);
    grid.append(heading);
  }
  let inspected = selected, step = Math.max(0, ratings[selected]-1);
  function inspect(i,k) {
    inspected=i;
    step=k;
    const {answers} = loadAnswers(i);
    evidence.replaceChildren();
    const title = document.createElement('small');
    title.textContent = number(i)+' '+layers[i]+' · '+levels[k];
    evidence.append(title);
    maturityChecklist(i)[k].forEach(({caption,statement},j) => {
      const item = document.createElement('button');
      const value = answers[k]?.[j];
      item.dataset.result = value || '';
      item.textContent = (value==='yes'?'✓ ':value==='no'?'× ':'○ ')+caption;
      item.title = statement;
      item.onclick = () => openLayer(i,k,j);
      evidence.append(item);
    });
    labels.forEach((label,n) => label.classList.toggle('axis',n===i));
    headings.forEach((heading,n) => heading.classList.toggle('axis',n===k));
    cells.forEach((row,n) => row.forEach((cell,m) => cell.classList.toggle('cross',n===i || m===k)));
    grid.querySelector('.examined')?.classList.remove('examined');
    cells[i][k].classList.add('examined');
  }
  const cells = layers.map((name,i) => {
    const label = document.createElement('button');
    label.textContent = number(i)+' '+name;
    label.onclick = () => openLayer(i);
    labels.push(label);
    grid.append(label);
    return levels.map((level,k) => {
      const cell = document.createElement('button');
      cell.className = 'cell';
      cell.style.setProperty('--delay',(i*22+k*30)+'ms');
      cell.onfocus = () => inspect(i,k);
      // iOS drops the first tap when an emulated hover changes the page.
      if (matchMedia('(hover: hover)').matches) cell.onmouseenter = cell.onfocus;
      cell.onkeydown = event => {
        const move = {ArrowLeft:[0,-1], ArrowRight:[0,1], ArrowUp:[-1,0], ArrowDown:[1,0]}[event.key];
        if (!move) return;
        event.preventDefault();
        cells[i+move[0]]?.[k+move[1]]?.focus();
      };
      cell.onclick = () => openLayer(i,k);
      grid.append(cell);
      return cell;
    });
  });

  // Schematic links illustrate typical interactions, not measured traffic.
  const blueprint = document.createElement('div');
  blueprint.className = 'blueprint';
  blueprint.innerHTML = '<div class="blocks"><svg viewBox="0 0 300 400" preserveAspectRatio="none" aria-hidden="true"></svg></div><p>Choose a block to trace illustrative links, then select a level.</p><div class="drill"></div>';
  const blocks = blueprint.querySelector('.blocks');
  const drill = blueprint.querySelector('.drill');
  const wires = blocks.querySelector('svg');
  const rows = [[0,1,2],[10,4,5],[3,6,7],[8,9]];
  const position = [];
  const nodes = [];
  rows.forEach((row,y) => row.forEach((i,x) => {
    position[i] = [(x+.5)*300/row.length, y*100+50];
    const node = document.createElement('button');
    node.style.gridArea = (y+1)+' / '+(1+x*6/row.length)+' / span 1 / span '+6/row.length;
    const rating = document.createElement('span');
    rating.textContent = number(i)+' · '+ratings[i]+'/4';
    node.append(rating, layers[i], document.createElement('i'));
    node.style.setProperty('--rating',ratings[i]*25+'%');
    node.onclick = () => trace(i);
    blocks.append(node);
    nodes[i] = node;
  }));
  const links = [[0,1],[1,2],[2,5],[1,4],[4,5],[4,10],[10,3],[4,6],[5,7],[3,6],[6,7],[3,8],[6,8],[6,9],[7,9],[8,9]];
  const paths = links.map(([a,b]) => {
    const path = document.createElementNS('http://www.w3.org/2000/svg','path');
    path.setAttribute('d','M'+position[a]+' L'+position[b]);
    wires.append(path);
    return path;
  });
  let active = selected;
  function trace(i) {
    active = i;
    const related = new Set([i]);
    links.forEach((pair,j) => {
      paths[j].classList.toggle('flow',pair.includes(i));
      if (pair.includes(i)) pair.forEach(n => related.add(n));
    });
    nodes.forEach((node,n) => {
      node.setAttribute('aria-pressed',String(i===n));
      node.classList.toggle('distant',!related.has(n));
    });
    drill.replaceChildren();
    const heading = document.createElement('small');
    heading.textContent = number(i)+' '+layers[i]+' · '+ratings[i]+'/4';
    drill.append(heading);
    const {answers} = loadAnswers(i);
    maturityChecklist(i).forEach((rows,k) => {
      const button = document.createElement('button');
      const count = rows.filter((_,j)=>answers[k]?.[j]==='yes').length;
      const tally = document.createElement('span');
      tally.textContent = count+'/'+rows.length+' yes';
      button.append((k+1)+' · '+levels[k], tally);
      button.onclick = () => openLayer(i,k);
      drill.append(button);
    });
  }
  plot.append(matrix,blueprint);
  function refresh() {
    let total = 0, answered = 0;
    const gaps = [];
    cells.forEach((row,i) => {
      const {answers} = loadAnswers(i);
      maturityChecklist(i).forEach((items,k) => {
        const cell = row[k];
        let yes = 0, no = 0;
        const marks = document.createElement('span');
        items.forEach(({caption},j) => {
          const value = answers[k]?.[j];
          const mark = document.createElement('i');
          mark.dataset.result = value || '';
          mark.title = caption;
          if (value==='yes') { yes++; mark.textContent = '✓'; }
          else if (value==='no') { no++; mark.textContent = '×'; }
          else { gaps.push([i,k,j]); mark.textContent = '○'; }
          marks.append(mark);
        });
        total += items.length;
        answered += yes+no;
        cell.replaceChildren(marks);
        cell.style.setProperty('--fill',yes/items.length*46+'%');
        cell.style.setProperty('--depth', (14+k*10)+'%');
        cell.classList.toggle('rated',ratings[i]>k);
        cell.classList.toggle('current',ratings[i]===k+1);
        cell.setAttribute('aria-label',layers[i]+', '+levels[k]+', '+yes+' yes, '+no+' no, '+(items.length-yes-no)+' unanswered, rating '+ratings[i]);
      });
    });
    matrix.querySelector('.progress-line span').style.width = answered/total*100+'%';
    matrix.querySelector('.heat-key span').textContent = answered+' / '+total+' answered';
    next.disabled = !gaps.length;
    next.textContent = gaps.length ? 'Next unanswered →' : 'All answered ✓';
    next.onclick = () => {
      const gap = gaps.find(([i,k]) => i>inspected || (i===inspected && k>=step)) || gaps[0];
      if (gap) openLayer(...gap);
    };
    inspect(inspected,step);
    trace(active);
  }
  refresh();
  return refresh;
}

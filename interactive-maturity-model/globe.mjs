// Orthographic projection. Each cluster is one capability, not a geographic location.
export function createGlobe(select, element) {
  const {sin, cos, PI} = Math;
  const tau = 2 * PI;
  const clamp = n => Math.max(0, Math.min(1, n));
  const ease = t => t*t*(3-2*t);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const coarse = matchMedia('(pointer: coarse)');
  let seed = 89;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const stars = Array.from({length: 840}, () => [random(),random(),random()]);
  // Two staggered pentagons around the initial front-facing layer.
  const nodes = Array.from({length:11}, (_,i) => {
    if (!i) return {lon:0,lat:0};
    const angle = (i-1)*tau/5 + (i>5 ? PI/5 : 0);
    const z = i>5 ? -.55 : .47;
    const radius = Math.sqrt(1-z*z);
    return {lon:Math.atan2(radius*sin(angle),z),lat:Math.asin(radius*cos(angle))};
  });
  const points = [];
  for (const [index,node] of nodes.entries()) {
    for (let i=0;i<590;i++) {
      const t = random()*tau;
      const r = random()**.66;
      const lat = node.lat + sin(t)*r*.51;
      const lon = node.lon + (cos(t)*.54 + sin(t*3)*.08)*r/cos(node.lat);
      points.push({index, x:sin(lon)*cos(lat), y:sin(lat), z:cos(lon)*cos(lat),
        dx:random()-.5,dy:random()-.5, brightness:random(), r});
    }
  }
  // Short edges form a separate, fixed mesh around each layer.
  const edges = [];
  for (let i=0;i<points.length;i+=4) {
    const a = points[i];
    for (let j=i+4;j<points.length && points[j].index===a.index;j+=4) {
      const b = points[j];
      if ((a.x-b.x)**2+(a.y-b.y)**2+(a.z-b.z)**2<.005) edges.push([a,b]);
    }
  }
  let panel, canvas, ctx, selected, ratings, drag, hover, frame;
  let yaw=0, pitch=.15, zoom=0, time=0, previous=0, travel;
  let focused=false, paused=reduced.matches, mode='globe';
  function aim(index) {
    const diff = nodes[index].lon-yaw;
    travel = {start:time, y:yaw, p:pitch, turn:Math.atan2(sin(diff),cos(diff))};
  }
  function schedule() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(draw);
  }
  function controls() {
    panel.dataset.mode = mode;
    panel.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
    panel.querySelector('[data-action=zoom]').textContent = focused ? 'Overview' : 'Focus layer';
    panel.querySelector('[data-action=pause]').textContent = paused ? 'Play' : 'Pause';
    panel.querySelector('.hint').textContent = focused ? 'Column height shows the selected rating' : coarse.matches ? 'Swipe sideways to rotate · Tap a number' : 'Drag to rotate · Select a node to explore';
    schedule();
  }
  function hit(event) {
    const rect = canvas.getBoundingClientRect();
    // Fingers are less precise than a pointer, so touch takes the nearest node in a wider radius.
    let nearest=-1, reach=event.pointerType==='touch' ? 32 : 21;
    nodes.forEach((n,i) => {
      const distance=Math.hypot(event.clientX-rect.left-n.sx,event.clientY-rect.top-n.sy);
      if (n.visible && distance<reach) { nearest=i; reach=distance; }
    });
    return nearest;
  }
  const resize = new ResizeObserver(schedule);
  let dark=false, mono='monospace', body='system-ui';
  function syncPalette() {
    dark=element.dataset.scheme==='dark';
    const palette=getComputedStyle(element);
    mono=palette.getPropertyValue('--font-jetbrains-mono').trim() || 'monospace';
    body=palette.getPropertyValue('--font-inter').trim() || 'system-ui';
    for (const sector of panel.querySelectorAll('.sector')) {
      const node=nodes[Number(sector.dataset.layer)];
      node.color=palette.getPropertyValue(sector.dataset.color.slice(4,-1)).trim();
      node.name=sector.dataset.name;
    }
    schedule();
  }
  const themeObserver=new MutationObserver(syncPalette);
  themeObserver.observe(element,{attributes:true, attributeFilter:['data-scheme']});
  function attach(root, values, index) {
    panel=root;
    ratings=values;
    canvas=panel.querySelector('canvas');
    hover=-1;
    panel.querySelector('.return').addEventListener('click',schedule);
    resize.disconnect();
    resize.observe(canvas);
    ctx=canvas.getContext('2d');
    syncPalette();
    if (selected!==index) {
      selected=index;
      aim(index);
    }
    panel.querySelectorAll('[data-mode],[data-action]').forEach(b => {
      b.onclick = () => {
        if (b.dataset.mode) mode=b.dataset.mode;
        if (b.dataset.action==='pause') paused=!paused;
        if (b.dataset.action==='zoom') {
          focused=!focused;
          if (focused) aim(selected);
        }
        controls();
      };
    });
    canvas.onpointerdown=e=>{
      canvas.setPointerCapture(e.pointerId);
      drag={x:e.clientX,y:e.clientY,yaw,pitch};
    };
    canvas.onpointermove=e=>{
      if (drag) {
        if (!drag.moved && Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<(e.pointerType==='touch' ? 8 : 4)) return;
        if (focused) { focused=false; controls(); }
        drag.moved=true;
        travel=null;
        yaw=drag.yaw-(e.clientX-drag.x)*.006;
        pitch=Math.min(1.4,Math.max(-1.4,drag.pitch+(e.clientY-drag.y)*.006));
      }
      // A finger has no hover: a tap would otherwise leave the globe stopped.
      hover=e.pointerType==='touch' ? -1 : hit(e);
      canvas.style.cursor=drag?'grabbing':hover>=0?'pointer':'grab';
      schedule();
    };
    canvas.onpointerleave=()=>{hover=-1; schedule();};
    // The browser cancels the pointer when a vertical swipe becomes a page scroll.
    canvas.onpointercancel=()=>{drag=null; hover=-1; schedule();};
    canvas.onpointerup=e=>{
      const i=hit(e);
      if (drag && !drag.moved && i>=0) {
        focused=false;
        if (i===selected) aim(i);
        select(i);
        controls();
      }
      drag=null;
      canvas.style.cursor='grab';
    };
    previous=0;
    controls();
  }

  function draw(now) {
    if (!canvas.isConnected || mode!=='globe') return;
    const dt=previous ? Math.min(.05,(now-previous)/1000) : 0;
    previous=now;
    const instant=paused || reduced.matches;
    if (!paused) time+=dt;
    const intro=instant ? 1 : ease(clamp(time/1.65));
    if (travel) {
      const t=instant ? 1 : ease(clamp((time-travel.start)/1.1));
      yaw=travel.y+t*travel.turn;
      pitch=travel.p+t*(nodes[selected].lat-travel.p);
      if (t===1) travel=null;
    } else if (!focused && !drag && !(hover>=0) && !paused) yaw+=dt*.14;
    const target=focused && !travel ? 1 : 0;
    zoom=instant ? target : zoom+(target-zoom)*(1-Math.exp(-dt*4));
    const w=canvas.clientWidth,h=canvas.clientHeight;
    const scale=Math.min(devicePixelRatio,2);
    if (!w || !h) return;
    if (canvas.width!==Math.round(w*scale)||canvas.height!==Math.round(h*scale)) {
      canvas.width=Math.round(w*scale); canvas.height=Math.round(h*scale);
    }
    const c=ctx, x=w/2,y=h/2, radius=Math.min(w*.396,h*.369)*(1+zoom*1.95);
    c.setTransform(scale,0,0,scale,0,0);
    c.clearRect(0,0,w,h);
    const cy=cos(yaw),sy=sin(yaw),cp=cos(pitch),sp=sin(pitch);
    function project(a,b,d,out) {
      const z=a*sy+d*cy;
      out.sx=x+radius*(a*cy-d*sy);
      out.sy=y-radius*(b*cp-z*sp);
      out.depth=z*cp+b*sp;
    }
    function circle(a,b,r,color,stroke=false) {
      c.beginPath();c.arc(a,b,r,0,tau);
      if(stroke){c.strokeStyle=color;c.stroke();}
      else {c.fillStyle=color;c.fill();}
    }
    function glow(a,b,r,color) {
      const g=c.createRadialGradient(a,b,0,a,b,r);
      g.addColorStop(0,color);g.addColorStop(1,'transparent');
      c.fillStyle=g;c.fillRect(a-r,b-r,r*2,r*2);
    }
    c.fillStyle='#2454ff';
    for (const [a,b,v] of stars) {
      c.globalAlpha=.12+sin(time*1.2+a*500)*.08;
      c.fillRect(a*w,b*h,v*1.6,v*1.6);
    }
    c.globalAlpha=intro;
    const paper=dark?'#141922':'#ffffff';
    const blue=dark?'#86a5ff':'#2454ff';
    const sphere=c.createRadialGradient(x-radius*.32,y-radius*.4,0,x,y,radius);
    sphere.addColorStop(0,paper);
    sphere.addColorStop(.76,dark?'#10172e':'#f3f6ff');
    sphere.addColorStop(.96,dark?'#202c52':'#e2ebff');
    sphere.addColorStop(1,blue);
    glow(x,y,radius*1.34,'#2454ff24');
    circle(x,y,radius,sphere);
    c.lineWidth=.7;
    circle(x,y,radius,'#2454ff88',true);
    for (const node of nodes) {
      project(sin(node.lon)*cos(node.lat),sin(node.lat),cos(node.lon)*cos(node.lat),node);
      node.visible=node.depth>.08 && intro>.7;
      if(node.visible) glow(node.sx,node.sy,radius*.36,node.color+'14');
    }
    c.globalCompositeOperation=dark?'lighter':'source-over';
    // Fine graticule underneath the clusters, projected on the same sphere.
    c.lineWidth=.55;
    c.strokeStyle=blue;
    c.globalAlpha=intro*.14;
    c.beginPath();
    const grid={};
    for(let line=0; line<23; line++) {
      let drawing=false;
      for(let step=0;step<=96;step++) {
        const lon=line<12 ? line*PI/12 : step*tau/96;
        const lat=line<12 ? step*tau/96 : (line-17)*PI/12;
        project(sin(lon)*cos(lat),sin(lat),cos(lon)*cos(lat),grid);
        if(grid.depth<=0) { drawing=false; continue; }
        if(drawing) c.lineTo(grid.sx,grid.sy);
        else c.moveTo(grid.sx,grid.sy);
        drawing=true;
      }
    }
    c.stroke();
    for (const p of points) {
      project(p.x,p.y,p.z,p);
      p.sx+=(1-intro)*p.dx*w*1.6;
      p.sy+=(1-intro)*p.dy*h*1.6;
    }
    c.lineWidth=.52;
    c.globalAlpha=intro*.14;
    c.strokeStyle=blue;
    c.beginPath();
    for(const [a,b] of edges) {
      if(a.depth<0 || b.depth<0) continue;
      c.moveTo(a.sx,a.sy);c.lineTo(b.sx,b.sy);
    }
    c.stroke();
    for(const p of points) {
      if(p.depth<0 && intro===1) continue;
      const level=ratings[p.index];
      const size=.7+p.brightness**4*1.8;
      c.fillStyle=nodes[p.index].color;
      c.globalAlpha=(.4+level*.15)*(.72+.28*sin(p.dx*100+time*2));
      c.fillRect(p.sx,p.sy,size,size);
      if(p.brightness>.965) glow(p.sx,p.sy,6,nodes[p.index].color+'88');
      if(zoom>.04 && p.index===selected && p.brightness>.75 && p.r<.68) {
        const height=zoom*level*(1-p.r)*h*.047;
        c.fillRect(p.sx,p.sy-height,2,height);
        c.fillStyle='#fff';c.fillRect(p.sx,p.sy-height,2,2);
      }
    }
    c.globalAlpha=intro;
    for(const [i,a] of nodes.entries()) {
      if(!a.visible) continue;
      for(const b of nodes.slice(i+1)) {
        if(!b.visible || Math.hypot(a.sx-b.sx,a.sy-b.sy)>radius*1.48) continue;
        const mx=(a.sx+b.sx)/2+(b.sy-a.sy)*.18,my=(a.sy+b.sy)/2-(b.sx-a.sx)*.18;
        c.strokeStyle=a.color+'65';
        c.beginPath();c.moveTo(a.sx,a.sy);c.quadraticCurveTo(mx,my,b.sx,b.sy);c.stroke();
        const t=(time*.26+i*.21)%1,u=1-t;
        const ax=u*u*a.sx+2*u*t*mx+t*t*b.sx,ay=u*u*a.sy+2*u*t*my+t*t*b.sy;
        glow(ax,ay,9,a.color);circle(ax,ay,1.6,'#fff');
      }
    }
    c.globalCompositeOperation='source-over';
    c.textAlign='center';c.textBaseline='middle';
    if(panel.classList.contains("expanded")) {
      if(!paused) schedule();
      return;
    }
    for(const [i,n] of nodes.entries()) {
      if(!n.visible) continue;
      const active=i===selected || i===hover;
      const r=active?17:13;
      c.lineWidth=1.1;
      if(active) {
        const t=(time*.65)%1;
        c.globalAlpha=1-t;circle(n.sx,n.sy,20+t*23,n.color,true);c.globalAlpha=1;
      }
      circle(n.sx,n.sy,r,active?n.color:paper);
      circle(n.sx,n.sy,r,n.color,true);
      c.fillStyle=active?paper:n.color;c.font='bold 12px '+mono;
      c.fillText(String(i+1).padStart(2,'0'),n.sx,n.sy);
      if(active || n.depth>.35) {
        c.font='600 12px '+body;
        const label=n.name+' · '+ratings[i];
        const width=c.measureText(label).width+14;
        const left=Math.max(2,Math.min(w-width-2,n.sx-width/2));
        c.fillStyle=paper+'f2';c.fillRect(left,n.sy+r+5,width,21);
        c.fillStyle=active?n.color:(dark?'#e8f0ff':'#152346');c.fillText(label,left+width/2,n.sy+r+15);
      }
    }
    c.globalAlpha=1;
    if(!paused) schedule();
  }
  return attach;
}

/* One continuous glass surface per control. No duplicate DOM or hover overlays. */
(() => {
  'use strict';
  if (!CSS.supports('clip-path', 'path("M0 0L1 1Z")')) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const bodies = new WeakMap();
  const moving = new Set();
  const pill = document.querySelector('.nav-pill');
  const nav = pill?.parentElement;
  let frame = 0, last = 0, hoverLink, focusLink;

  // Sample a closed perimeter. Each point moves along its surface normal.
  // Neighbour tension spreads a local pull, while pressure resists area loss.
  function perimeter(el,w) {
    const h = el.offsetHeight;
    const css = getComputedStyle(el);
    const nodes = [];
    const radii = [css.borderTopRightRadius,css.borderBottomRightRadius,
      css.borderBottomLeftRadius,css.borderTopLeftRadius].map(r=>Math.min(h/2,w/2,parseFloat(r)));
    for (let i=0;i<4;i++) {
      const r = radii[i], cx = i<2?w-r:r, cy = i===0||i===3?r:h-r;
      const angle = (i-1)*Math.PI/2;
      const nx = Math.cos(angle), ny = Math.sin(angle);
      const length = Math.max(0,(i%2?h:w)-r-radii[(i+3)%4]);
      const count = Math.ceil(length/6);
      for (let j=0;j<count;j++) {
        const d = length*(1-j/count);
        nodes.push({x:cx+r*nx+ny*d,y:cy+r*ny-nx*d,nx,ny});
      }
      const segments = Math.max(2,Math.ceil(r*.34));
      for (let j=0;j<segments;j++) {
        const a = angle+j*Math.PI/(2*segments);
        nodes.push({x:cx+r*Math.cos(a),y:cy+r*Math.sin(a),nx:Math.cos(a),ny:Math.sin(a)});
      }
    }
    for (const n of nodes) { n.d=0; n.v=0; }
    return {nodes,w,h};
  }

  function flow(b,dt) {
    const {nodes,w,h} = b.surface;
    const t = b.target;
    const x = w*t.light/100, y = h*(.5+t.y/5);
    const mean = nodes.reduce((a,n)=>a+n.d,0)/nodes.length;
    const lag = Math.tanh(b.vx/530);
    for (let i=0;i<nodes.length;i++) {
      const n = nodes[i];
      const bend = nodes[(i+1)%nodes.length].d+nodes[(i+nodes.length-1)%nodes.length].d-2*n.d;
      const distance = ((x-n.x)**2+(y-n.y)**2)/(h*h);
      const pull = Math.exp(-distance*3.6);
      const motion = Math.tanh(b.vl/400)*n.nx;
      const waist = Math.sin(Math.PI*n.x/w)**2;
      const load = b.el === pill
        ? Math.abs(lag)*(4-11*waist)+lag*n.nx*3 + t.pressure*(6*pull-1)
        : t.pressure*(1+pull*(11+6*motion)-3*Math.exp(-distance*.9));
      n.v += (230*(load-n.d)-19*n.v+670*bend-120*mean)*dt;
    }
    for (const n of nodes) n.d = Math.min(16,Math.max(-6,n.d+n.v*dt));
  }

  function paint(b,width) {
    const {nodes,w} = b.surface;
    const points = nodes.map(n=>[17+n.x*width/w+n.nx*n.d,17+n.y+n.ny*n.d]);
    const mid = (a,c)=>((a[0]+c[0])/2).toFixed(2)+' '+((a[1]+c[1])/2).toFixed(2);
    let path = 'M'+mid(points.at(-1),points[0]);
    points.forEach((p,i)=>{
      path += 'Q'+p[0].toFixed(2)+' '+p[1].toFixed(2)+' '+mid(p,points[(i+1)%points.length]);
    });
    b.el.style.setProperty('--outline', 'path("'+path+'Z")');
    // Mask the filtered pixels with the exact same moving contour as the tint.
    if (!b.el.matches('.clip-label, .clip-play')) {
      const mask = '<svg xmlns="http://www.w3.org/2000/svg" width="'+(width+34)+'" height="'+(b.surface.h+34)+'"><path fill="white" d="'+path+'Z"/></svg>';
      b.el.style.setProperty('--lens-mask', 'url("data:image/svg+xml,'+encodeURIComponent(mask)+'")');
    }
    b.el.classList.add('flowing');
  }

  function body(el,w) {
    if (!bodies.has(el)) {
      const b = { el, surface:perimeter(el,w), x:0,y:0,w,pressure:0,light:50,
        vx:0,vy:0,vw:0,vp:0,vl:0 };
      bodies.set(el,b);
    }
    return bodies.get(el);
  }


  function aim(el, x, y, w, pressure, light, snap = false) {
    const b = body(el,w);
    if (Math.abs(w-b.surface.w)>1) b.surface=perimeter(el,w);
    b.target = { x, y, w, pressure, light };
    if (snap || reduced.matches) {
      Object.assign(b, b.target, { vx: 0, vy: 0, vw: 0, vp: 0, vl: 0 });
      moving.delete(b);
      draw(b);
      return;
    }
    moving.add(b);
    if (!frame) {
      last = performance.now();
      frame = requestAnimationFrame(advance);
    }
  }

  // Integrate in small steps. Horizontal momentum stretches the surface,
  // and the cross section contracts as it lengthens to conserve area.
  function stepLens(b, dt) {
    const t = b.target;
    flow(b,dt);
    b.vx += ((t.x-b.x)*280 - b.vx*27)*dt;
    b.vy += ((t.y-b.y)*310 - b.vy*25)*dt;
    b.vp += ((t.pressure-b.pressure)*355 - b.vp*23)*dt;
    const extension = Math.min(t.w*.85, Math.abs(b.vx)*.065);
    b.vw += ((t.w+extension-b.w)*330 - b.vw*24)*dt;
    b.vl += ((t.light-b.light)*170 - b.vl*21)*dt;
    b.x += b.vx*dt;
    b.y += b.vy*dt;
    b.w += b.vw*dt;
    b.pressure += b.vp*dt;
    b.light += b.vl*dt;
  }

  function draw(b) {
    const { el, target, pressure } = b;
    const width = Math.max(1,b.w);
    const h = Math.min(1.09, Math.max(.78, (target.w/width)**.55));
    const style = el.style;
    if (el === pill) {
      const lag = Math.tanh(b.vx/560);
      style.width = width + 'px';
      style.translate = (b.x-width/2-lag*Math.max(0,width-target.w)*.32) + 'px ' + b.y + 'px';
    } else {
      style.translate = b.x + 'px ' + b.y + 'px';
    }
    const stretch = el === pill ? 1 : width/target.w;
    style.scale = (stretch*(1+.026*pressure)) + ' ' + h*(1+.042*pressure);
    style.setProperty('--glint', Math.max(0,Math.min(100,b.light-b.vx*.014)) + '%');
    if (!reduced.matches) paint(b,width);
    else el.classList.remove('flowing');
  }

  function advance(now) {
    const elapsed = Math.min(.05, (now-last)/1000);
    last = now;
    const steps = Math.max(1, Math.ceil(elapsed*120));
    for (const b of moving) {
      if (!b.el.isConnected) { moving.delete(b); continue; }
      for (let i=0; i<steps; i++) stepLens(b,elapsed/steps);
      const t = b.target;
      const error = Math.abs(t.x-b.x)+Math.abs(t.y-b.y)+Math.abs(t.w-b.w)
        + Math.abs(t.light-b.light)+10*Math.abs(t.pressure-b.pressure);
      const rimSpeed = b.surface.nodes.reduce((max,n)=>Math.max(max,Math.abs(n.v)),0);
      const speed = rimSpeed+Math.abs(b.vx)+Math.abs(b.vy)+Math.abs(b.vw)+Math.abs(b.vp)+Math.abs(b.vl);
      if (reduced.matches || (error < .04 && speed < .6)) {
        Object.assign(b, t, { vx:0, vy:0, vw:0, vp:0, vl:0 });
        moving.delete(b);
      }
      draw(b);
      if (!moving.has(b) && !t.pressure && b.el !== pill) {
        for (const name of ['translate','scale','--glint','--outline','--lens-mask']) b.el.style.removeProperty(name);
        b.el.classList.remove('flowing');
        bodies.delete(b.el);
      }
    }
    frame = moving.size ? requestAnimationFrame(advance) : 0;
  }

  function updatePill() {
    const link = hoverLink || focusLink || nav.querySelector('.active');
    if (!link || !link.offsetWidth) { pill.style.opacity = '0'; return; }
    const w = link.offsetWidth;
    aim(pill,link.offsetLeft+w/2,0,w,hoverLink ? 1 : 0,50,pill.style.opacity !== '1');
    pill.style.opacity = '1';
  }
  if (nav) {
    nav.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('pointerenter', e => {
        if (e.pointerType !== 'touch') { hoverLink = link; updatePill(); }
      });
      link.addEventListener('pointermove', e => {
        if (hoverLink !== link || reduced.matches) return;
        const rect = link.getBoundingClientRect();
        const w = link.offsetWidth;
        aim(pill,link.offsetLeft+w/2,((e.clientY-rect.top)/rect.height-.5)*4,
          w,e.buttons ? -1 : 1,100*(e.clientX-rect.left)/rect.width);
      });
      link.addEventListener('focus', () => {
        if (link.matches(':focus-visible')) { focusLink = link; updatePill(); }
      });
      link.addEventListener('blur', () => { focusLink = null; updatePill(); });
    });
    nav.addEventListener('pointerleave', () => { hoverLink = null; updatePill(); });
    new MutationObserver(updatePill).observe(nav, { subtree:true, attributes:true, attributeFilter:['aria-current'] });
    new ResizeObserver(updatePill).observe(nav);
    updatePill();
  }

  const selector = '.btn, .chip, .clip-label, button.ui-float';
  let current;
  function release() {
    if (current) {
      aim(current,0,0,Math.max(1,current.offsetWidth),0,50);
      const play = current.querySelector('.clip-play');
      if (play) aim(play,0,0,play.offsetWidth,0,50);
    }
    current = null;
  }
  function interact(e) {
    if (reduced.matches) return;
    const clip = e.target.closest?.('[data-clip]');
    const el = clip ? clip.querySelector('.clip-label') : e.target.closest?.(selector);
    if (el !== current) release();
    if (!el || el.matches(':disabled')) return;
    current = el;
    const r = el.getBoundingClientRect();
    const clamp = n => Math.max(-.5,Math.min(.5,n));
    const u = clamp((e.clientX-r.left)/r.width-.5);
    const v = clamp((e.clientY-r.top)/r.height-.5);
    if (clip) {
      const play = el.querySelector('.clip-play');
      const icon = play.getBoundingClientRect();
      const dx = clamp((e.clientX-icon.left)/icon.width-.5);
      const dy = clamp((e.clientY-icon.top)/icon.height-.5);
      aim(play,dx*4,dy*4,play.offsetWidth,e.buttons ? -.8 : .72,50+dx*90);
    }
    const pull = el.hasAttribute('data-magnetic') ? 12 : 5;
    aim(el,u*pull,v*5,Math.max(1,el.offsetWidth),e.buttons ? -1.4 : 1,50+u*95);
  }
  document.addEventListener('pointermove', interact, { passive:true });
  document.addEventListener('pointerdown', interact);
  document.addEventListener('pointerout', e => {
    if (current && !(current.closest('[data-clip]') || current).contains(e.relatedTarget)) release();
  });
  document.addEventListener('pointerup', e => e.pointerType === 'touch' ? release() : interact(e));
  document.addEventListener('pointercancel', release);
  window.addEventListener('blur', release);
  // Keep the same pool across cards, including the gaps between them.
  {
    let card;
    let pool, drops, frame, previous, x, y, target, active, pressed;
    let source;
    const ns = 'http://www.w3.org/2000/svg';

    // Two views of one particle field. Only the part between the rounded
    // panels loses focus. Recompute while the cards lift or settle.
    function crossingMask() {
      const box = card.getBoundingClientRect();
      const sx = w / box.width, sy = h / box.height;
      function outline(panel) {
        const rect = panel.getBoundingClientRect(), css = getComputedStyle(panel);
        const l = (rect.left-box.left)*sx, t = (rect.top-box.top)*sy;
        const r = l+rect.width*sx, b = t+rect.height*sy;
        const [tl,tr,br,bl] = [css.borderTopLeftRadius,css.borderTopRightRadius,
          css.borderBottomRightRadius,css.borderBottomLeftRadius].map(parseFloat);
        return 'M'+(l+tl)+' '+t+'H'+(r-tr)+'Q'+r+' '+t+' '+r+' '+(t+tr)+
          'V'+(b-br)+'Q'+r+' '+b+' '+(r-br)+' '+b+'H'+(l+bl)+
          'Q'+l+' '+b+' '+l+' '+(b-bl)+'V'+(t+tl)+'Q'+l+' '+t+' '+(l+tl)+' '+t+'Z';
      }
      const inside = outline(source)+outline(card);
      pool.querySelector('#water-sharp path').setAttribute('d',inside);
      pool.querySelector('#water-soft path').setAttribute('d',
        'M'+(-2*w)+' '+(-2*h)+'h'+5*w+'v'+5*h+'h'+(-5*w)+'Z'+inside);
    }
    function endCrossing() {
      card.classList.remove('water-crossing');
      source = null;
    }
    let w, h, corners, px, py, burst = false, coast = 0;
    function enter(e) {
      if (reduced.matches) return;
      const next = e.currentTarget;
      const box = next.getBoundingClientRect();
      const link = e.target.closest('.service-proof, a, button');
      const r = link?.getBoundingClientRect();
      const switching = next !== card;
      if (switching && pool) {
        const old = card.getBoundingClientRect();
        endCrossing();
        // Convert local coordinates through screen space. No respawn or teleport.
        const nearby = Math.abs(old.left-box.left)<Math.max(old.width,box.width)*1.8 &&
          Math.abs(old.top-box.top)<Math.max(old.height,box.height)*1.8;
        if (nearby) {
          for (const p of drops) {
            p.x = old.left-box.left + p.x*old.width/w;
            p.y = old.top-box.top + p.y*old.height/h;
            p.travelling = true;
          }
          source = card;
          next.classList.add('water-crossing');
          next.append(pool);
        } else {
          pool.remove();
          pool=null;
        }
      }
      card = next;
      w = card.clientWidth;
      h = card.clientHeight;
      x = (e.clientX-box.left)*w/box.width;
      y = (e.clientY-box.top)*h/box.height;
      target = link && r.width < box.width*.94 ? {
        x:(r.left-box.left)*w/box.width, y:(r.top-box.top+r.height/2)*h/box.height,
        w:r.width*w/box.width
      } : null;
      active = true;
      coast = 0;
      if (!pool || switching) {
        px=x; py=y;
        const css = getComputedStyle(card);
        corners = [css.borderTopLeftRadius,css.borderTopRightRadius,
          css.borderBottomLeftRadius,css.borderBottomRightRadius].map(v=>parseFloat(v));
      }
      if (!pool) {
        pool = document.createElementNS(ns,'svg');
        pool.setAttribute('class','service-water');
        pool.setAttribute('aria-hidden','true');
        pool.innerHTML = '<defs><clipPath id="water-sharp"><path/></clipPath>' +
          '<clipPath id="water-soft"><path clip-rule="evenodd"/></clipPath></defs>' +
          '<g class="water-focus"><g id="water-field" filter="url(#service-liquid)"></g></g>' +
          '<g class="water-gap" clip-path="url(#water-soft)"><use href="#water-field" filter="blur(7px)"/></g>';
        const field = pool.querySelector('#water-field');
        px=x; py=y;
        drops = Array.from({length:22},(_,i)=>{
          const el = document.createElementNS(ns,'circle');
          field.append(el);
          const a = i*2.4, distance = 12*Math.sqrt(i+1);
          return {el,x:Math.max(45,Math.min(w-45,x))+distance*Math.cos(a),
            y:Math.max(45,Math.min(h-45,y))+distance*Math.sin(a),
            vx:Math.cos(a)*3,vy:Math.sin(a)*3,r:0,size:6+(i*7%9)};
        });
        card.append(pool);
      }
      pool.setAttribute('viewBox', '0 0 '+w+' '+h);
      if (!frame) {
        previous = performance.now();
        frame = requestAnimationFrame(tick);
      }
    }

    // Project each centre onto the rounded card inset by the bead radius.
    // Reflect normal momentum, retaining tangential motion along the wall.
    function collide(p, adhesion) {
      const inset = p.r+3-adhesion*(3+p.r*.2);
      const corner = Math.max(inset,corners[(p.x>w/2?1:0)+(p.y>h/2?2:0)]);
      const cx = Math.max(corner,Math.min(w-corner,p.x));
      const cy = Math.max(corner,Math.min(h-corner,p.y));
      const dx = p.x-cx, dy = p.y-cy, dist = Math.hypot(dx,dy);
      if (!dist || dist<=corner-inset) return;
      const nx=dx/dist, ny=dy/dist;
      p.x = cx+nx*(corner-inset);
      p.y = cy+ny*(corner-inset);
      const impact = Math.max(0,p.vx*nx+p.vy*ny);
      p.vx -= (1.76-.76*adhesion)*impact*nx;
      p.vy -= (1.76-.76*adhesion)*impact*ny;
    }

    function stepPool(dt) {
      // Project the pointer onto the nearest straight side or rounded arc.
      const r = corners[(x>w/2?1:0)+(y>h/2?2:0)];
      const cx = Math.max(r,Math.min(w-r,x)), cy = Math.max(r,Math.min(h-r,y));
      const distance = Math.hypot(x-cx,y-cy);
      const nearest = Math.min(x,w-x,y,h-y);
      const ex = distance ? cx+r*(x-cx)/distance : nearest===x ? 0 : nearest===w-x ? w : x;
      const ey = distance ? cy+r*(y-cy)/distance : nearest===y ? 0 : nearest===h-y ? h : y;
      const proximity = Math.max(0,Math.min(1,(42-Math.hypot(ex-x,ey-y))/28));
      const edge = active && !target && !pressed ? proximity*proximity*(3-2*proximity) : 0;
      const focusX = x+(ex-x)*edge, focusY = y+(ey-y)*edge;
      const ux = (focusX-px)*.38, uy = (focusY-py)*.38;
      px += ux*dt; py += uy*dt;
      coast = Math.max(0,coast-dt);
      const damping = (target ? .63 : .97-.21*edge)**dt;
      for (let i=0;i<drops.length;i++) {
        const p=drops[i];
        const radius = active || coast ? (target ? 18 : p.size*(1-.19*edge)) : 0;
        p.r += (radius-p.r)*(1-.77**dt);
        if (p.travelling) {
          // Vary arrival times so the stream stretches across the gutter.
          const pull=.029+(i%7)*.005;
          // Enter the destination before attaching to its rim.
          const tx=Math.max(24,Math.min(w-24,focusX));
          const ty=Math.max(24,Math.min(h-24,focusY));
          p.vx += ((tx-p.x)*pull-p.vx*.23)*dt;
          p.vy += ((ty-p.y)*pull-p.vy*.23)*dt;
          if (p.x>p.r && p.x<w-p.r && p.y>p.r && p.y<h-p.r) p.travelling=false;
        } else if (target) {
          const tx=target.x+7+(target.w-14)*i/(drops.length-1);
          p.vx += (tx-p.x)*.19*dt;
          p.vy += (target.y-p.y)*.19*dt;
        } else if (active) {
          const dx=p.x-px, dy=p.y-py, d=Math.hypot(dx,dy)||1;
          const influence = Math.exp(-d*d/6400);
          const push = (burst ? 16 : 0)*influence + dt*(1-edge)*((pressed?2:.8)*Math.max(0,1-d/34)-.18*Math.min(1,d/110));
          const drag = .19*influence*dt/(1+Math.hypot(ux,uy)/26);
          p.vx += dx/d*push + (ux-p.vx)*drag - dx*.086*edge*dt;
          p.vy += dy/d*push + (uy-p.vy)*drag - dy*.086*edge*dt;
        }
        // Equal and opposite pressure, surface tension and viscous drag.
        if (!target) for (let j=0;j<i;j++) {
          const q=drops[j], dx=p.x-q.x, dy=p.y-q.y;
          const d=Math.hypot(dx,dy), gap=(p.r+q.r)*(1-.16*edge);
          if (!d || d>gap*1.55) continue;
          const f=(gap-d)*(d<gap ? .22 : .014)/d;
          const fx=(dx*f+(q.vx-p.vx)*.035)*dt;
          const fy=(dy*f+(q.vy-p.vy)*.035)*dt;
          p.vx+=fx; p.vy+=fy; q.vx-=fx; q.vy-=fy;
        }
      }
      burst=false;
      for (const p of drops) {
        const drag = p.travelling ? 1 : damping;
        p.x+=(p.vx*=drag)*dt;
        p.y+=(p.vy*=drag)*dt;
        if (!p.travelling) collide(p,edge);
      }
    }

    function tick(now) {
      const elapsed=Math.min(3,(now-previous)*.06);
      previous=now;
      const steps=Math.max(1,Math.ceil(elapsed*2));
      for (let i=0;i<steps;i++) stepPool(elapsed/steps);
      if (source) {
        if (drops.some(p=>p.travelling)) crossingMask();
        else endCrossing();
      }
      let speed=0;
      for (const p of drops) {
        p.el.setAttribute('cx',p.x);
        p.el.setAttribute('cy',p.y);
        p.el.setAttribute('r',p.r);
        speed=Math.max(speed,Math.hypot(p.vx,p.vy));
      }
      if (reduced.matches || (!active && !coast && drops[0].r<.1)) {
        endCrossing();
        pool.remove();
        pool=null;
        frame=0;
      } else frame = active && speed<.025 && drops[0].r>5 ? 0 : requestAnimationFrame(tick);
    }

    function leave() {
      active = pressed = burst = false;
      target=null; coast=14;
      if (pool && !frame) { previous=performance.now(); frame=requestAnimationFrame(tick); }
    }
    for (const panel of document.querySelectorAll('.service, .card')) {
      if (panel.matches('a, .lab-panel, [data-tilt]') || panel.querySelector('form, video, .card')) continue;
      panel.classList.add('water-panel');
      panel.addEventListener('pointerenter',enter);
      panel.addEventListener('pointermove',enter);
      panel.addEventListener('pointerdown',e=>{ pressed=burst=true; enter(e); });
      panel.addEventListener('pointerup',()=>{ pressed=false; });
      panel.addEventListener('pointerleave',leave);
      panel.addEventListener('pointercancel',leave);
    }
    window.addEventListener('blur',leave);
  }
})();

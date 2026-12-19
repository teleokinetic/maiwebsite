/* The way down, on the pages the Recent cards open into.
   Their first screen is kept clean: the animation starts below it. So the site's alligator is dropped onto the page near
   the bottom centre of that screen (legs spread as it falls, taking the landing), shakes itself like a dog shaking off
   water, turns its head down the page, holds that look, then walks round and down and slips under the bottom edge.
   Once it has gone a small chevron comes up where it went: pressed, it scrolls to the animation; it fades as the page is
   scrolled and comes back at the top. The alligator is drawn a third larger here than on the main page, so it is not missed.
   (An earlier way in, walking on from the left edge, is kept and can be seen with ?cue=side.)
   Only where the first screen really does hide the animation and has room for it (so not on a short phone, where the
   page runs on in one piece).
   With Reduce Motion (or if the first screen has already been scrolled away) there is the chevron and no alligator.
   The drawing and the legs below are the alligator's own, copied unchanged from index.html (the part between the DRAW
   markers, the gaits, and the track, body and feet): change them there and copy them across. Only what it decides to do
   is written here. */
(() => {
  const arriveEl = document.getElementById('arrive'), topEl = document.querySelector('.top'); if(!arriveEl || !topEl) return;
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), R = (a, b) => a + Math.random() * (b - a), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), PI2 = Math.PI * 2;
  const K = 1.35;   /* how much larger than life it is drawn; everything it does is worked out in its own size and scaled up */
  const css = document.createElement('style'); css.textContent = `
.gq{position:absolute;left:50%;top:calc(100svh - 62px);z-index:31;width:44px;height:44px;margin-left:-22px;padding:0;display:grid;place-items:center;border:0;border-radius:50%;background:none;color:#8e8e93;cursor:pointer;opacity:0;pointer-events:none;transform:translateY(-6px);transition:opacity .9s,color .16s,transform .9s cubic-bezier(.2,.8,.2,1);-webkit-tap-highlight-color:transparent}
.gq.on{opacity:1;pointer-events:auto;transform:none}
.gq[hidden]{display:none}
.gq svg{display:block;width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
@media (hover:hover){.gq.on:hover{color:#fff;transform:translateY(2px);transition-duration:.3s,.16s,.3s}}
.gq:focus-visible{outline:2px solid #fff;outline-offset:2px}
.gcue{position:absolute;left:0;top:0;width:100%;height:100svh;overflow:hidden;pointer-events:none;z-index:30}
.gsp{position:absolute;left:0;top:0;transform:scale(${K});transform-origin:0 0}
.gbox{position:absolute;left:0;top:0;display:none;will-change:transform}
.gbox.on{display:block}
.gbox canvas{display:block;filter:drop-shadow(0 0 .7px #ece7cc) drop-shadow(0 0 .7px #ece7cc)}
/* dropped: it comes down at the page from nearer the eye (large, then its own size), lands a little squashed and settles */
@keyframes gplop{0%{transform:scale(2.5);opacity:0;animation-timing-function:cubic-bezier(.55,0,1,.7)}18%{opacity:1}52%{transform:scale(1);animation-timing-function:ease-out}63%{transform:scale(.87);animation-timing-function:ease-in-out}82%{transform:scale(1.05);animation-timing-function:ease-in-out}100%{transform:scale(1)}}
.gbox.plop canvas{animation:gplop .56s linear both}`; document.head.appendChild(css);

  /* the chevron: there only while the first screen hides the animation and has room for it; it comes on once the alligator has gone */
  const chev = document.createElement('button'); chev.type = 'button'; chev.className = 'gq'; chev.setAttribute('aria-label', 'Scroll down to the breakdown');
  chev.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4.5 7.5 10 13l5.5-5.5"/></svg>'; document.body.appendChild(chev);
  const fits = () => { const H = innerHeight, low = Math.max(...[...topEl.children].map(e => e.getBoundingClientRect().bottom + scrollY)); return arriveEl.getBoundingClientRect().top + scrollY >= H - 8 && low < H - 96; };
  const place = () => { chev.hidden = !fits(); }; place(); addEventListener('resize', place);
  /* once the page is scrolled it has done its job: it fades over the first 120px, and comes back at the top */
  const fade = () => { const k = clamp(1 - scrollY / 120), on = chev.classList.contains('on'); chev.style.opacity = on && k < 1 ? k.toFixed(2) : ''; chev.style.pointerEvents = on && k < .3 ? 'none' : ''; chev.style.transitionDuration = on && scrollY > 0 ? '.15s' : ''; };
  addEventListener('scroll', fade, {passive: true});
  const showChev = () => { chev.classList.add('on'); fade(); };
  chev.addEventListener('click', () => { const y = arriveEl.getBoundingClientRect().top + scrollY - 28; scrollTo({top: y, behavior: RM ? 'auto' : 'smooth'}); });
  if(RM || chev.hidden){ setTimeout(showChev, 700); return; }

  const wrapEl = document.createElement('div'); wrapEl.className = 'gcue'; wrapEl.setAttribute('aria-hidden', 'true');
  const space = document.createElement('div'); space.className = 'gsp';
  const box = document.createElement('div'); box.className = 'gbox';   /* the box travels; the canvas inside it can be squashed where it stands */
  const cv = document.createElement('canvas'); box.appendChild(cv); space.append(box); wrapEl.appendChild(space); document.body.appendChild(wrapEl); const g = cv.getContext('2d');
/*DRAW-BEGIN*/
// Top-down alligator drawn with Canvas 2D (version 2). Spine: 17 points, snout tip (0) to tail tip (16).
const GATOR_SHAPE = {
  // half-width at each spine point: bulb snout (cap is built in), eyes, skull, neck, belly, tapering tail
  WID: [0, 3.0, 3.9, 4.9, 5.1, 6.2, 6.9, 7.2, 7.2, 7.0, 6.3, 5.4, 4.5, 3.6, 2.7, 1.8, 0.5],
  HIPS: [5, 10],
  REACH: 9.5
};

function drawGator(g, pose) {
  const sp = pose.sp, W = GATOR_SHAPE.WID, R = GATOR_SHAPE.REACH, N = 16;
  const C = { // colours sampled from the reference (olive bronze), lifted a little so it reads on black
    rim: 'rgba(235,225,185,0.17)', edge: '#13110a', flank: '#2c2817', base: '#3d3820', back: '#4b4428',
    sc0: '#625934', sc1: '#4e4729', sc2: '#38331d', scLit: 'rgba(160,148,92,0.4)', seam: '#16140b',
    keel: '#c8b46a', keel2: '#8e8050', pebble: 'rgba(140,128,86,0.55)',
    head: '#4f4730', headHi: '#857756', headLo: '#2f2a1b', leg: '#433d26', legHi: 'rgba(130,120,80,0.45)',
    claw: '#d4cab2', eye: '#d8962e', pupil: '#120a03', shadow: 'rgba(0,0,0,0.11)'
  };
  const lift = pose.lift === undefined ? 0.5 : pose.lift;

  // Smooth position + forward direction at any u in [0,16] (Catmull-Rom through the spine).
  function frame(u) {
    u = Math.max(0, Math.min(N, u));
    const i = Math.min(N - 1, Math.floor(u)), t = u - i, t2 = t * t, t3 = t2 * t;
    const p0 = sp[Math.max(0, i - 1)], p1 = sp[i], p2 = sp[i + 1], p3 = sp[Math.min(N, i + 2)];
    const cr = (a, b, c, d) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (3 * b - a - 3 * c + d) * t3);
    const dr = (a, b, c, d) => 0.5 * ((c - a) + 2 * (2 * a - 5 * b + 4 * c - d) * t + 3 * (3 * b - a - 3 * c + d) * t2);
    const fx = -dr(p0.x, p1.x, p2.x, p3.x), fy = -dr(p0.y, p1.y, p2.y, p3.y), l = Math.hypot(fx, fy) || 1;
    return { x: cr(p0.x, p1.x, p2.x, p3.x), y: cr(p0.y, p1.y, p2.y, p3.y), fx: fx / l, fy: fy / l };
  }
  const P = (f, v) => [f.x - f.fy * v, f.y + f.fx * v];   // frame + sideways offset -> canvas point
  const at = (u, v) => P(frame(u), v);
  const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  // Half-width at any u: round bulb at the nostrils, slight pinch behind it, then the WID table.
  function hw(u) {
    if (u < 0.6) return 3.3 * Math.sqrt(Math.max(0, 1 - ((0.6 - u) / 0.6) ** 2));
    if (u < 1) return 3.3 + (W[1] - 3.3) * sstep(0.6, 1, u);
    const i = Math.min(N - 1, Math.floor(u));
    return W[i] + (W[i + 1] - W[i]) * sstep(0, 1, u - i);
  }
  // Spine samples, dense at the snout, computed once per frame.
  const S = [];
  for (const u of [0, 0.1, 0.27, 0.5, 0.8, 1.2, 1.75, 2.35, 2.95, 3.5]) S.push(u);
  for (let u = 4; u <= 16.001; u += 1) S.push(u);
  const SF = S.map(frame), SW = S.map(hw);
  // Closed smooth curve through a point list (corners rounded via midpoint quadratics).
  function smooth(pts, T = g) {
    const n = pts.length, a = pts[n - 1], b = pts[0];
    T.moveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      T.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
    }
    T.closePath();
  }
  // Body outline between u0 and u1 at fraction k of the half-width (adds to the current path).
  function band(u0, u1, k, add, tEnd, T) { // add: taper the front end; tEnd: taper to a point after this u
    const L = [], Rt = [];
    for (let j = 0; j < S.length; j++) if (S[j] >= u0 - 1e-6 && S[j] <= u1 + 1e-6) {
      const w = SW[j] * k * (add ? sstep(u0, u0 + 1, S[j]) * 0.6 + 0.4 : 1) * (tEnd ? 1 - 0.75 * sstep(tEnd, u1, S[j]) : 1);
      L.push(P(SF[j], w)); Rt.unshift(P(SF[j], -w));
    }
    smooth(L.concat(Rt), T);
  }
  const fill = (c, a) => { g.fillStyle = c; g.globalAlpha = a || 1; g.fill(); g.globalAlpha = 1; };
  const stroke = (c, w, a) => { g.strokeStyle = c; g.lineWidth = w; g.globalAlpha = a || 1; g.stroke(); g.globalAlpha = 1; };
  g.save();
  g.lineJoin = g.lineCap = 'round';

  // ---- Soft contact shadow: two offset translucent copies, further away when the body is carried high ----
  const sx = 0.5 + lift * 1.1, sy = 0.8 + lift * 1.5;
  const sil = new Path2D(); band(0, N, 1, 0, 0, sil); // the outline, built once and reused below
  g.fillStyle = C.shadow;
  for (const m of [1.25, 0.6]) { g.translate(sx * m, sy * m); g.fill(sil); g.translate(-sx * m, -sy * m); }

  // ---- Legs: two chunky bones with a round elbow/knee, then a splayed foot with clawed toes ----
  function cap(a, ra, b, rb) { // tapered capsule from a (radius ra) to b (radius rb)
    const t = Math.atan2(b[1] - a[1], b[0] - a[0]);
    g.moveTo(a[0] + Math.cos(t + 1.5708) * ra, a[1] + Math.sin(t + 1.5708) * ra);
    g.arc(a[0], a[1], ra, t + 1.5708, t + 4.7124);
    g.arc(b[0], b[1], rb, t - 1.5708, t + 1.5708);
    g.closePath();
  }
  for (const ft of pose.feet) {
    const front = ft.i === GATOR_SHAPE.HIPS[0], up = ft.lift || 0, k = 1 + up * 0.14;
    const H = [ft.hx, ft.hy], dx = ft.x - ft.hx, dy = ft.y - ft.hy;
    const d = Math.max(0.3 * R, Math.min(Math.hypot(dx, dy), R * 0.995)), dl = Math.hypot(dx, dy) || 1;
    const ux = dx / dl, uy = dy / dl, L = R * 0.54, h = Math.sqrt(Math.max(0, L * L - d * d / 4));
    const tx = sp[ft.i + 1].x - sp[ft.i].x, ty = sp[ft.i + 1].y - sp[ft.i].y, tl = Math.hypot(tx, ty) || 1;
    let px = -uy, py = ux; // front elbows bend toward the tail, rear knees toward the head
    if ((px * tx + py * ty > 0) !== front) { px = -px; py = -py; }
    const E = [ft.hx + ux * d / 2 + px * h, ft.hy + uy * d / 2 + py * h], F = [ft.hx + ux * d, ft.hy + uy * d];
    // toes fan outward; front feet reach forward, hind feet point back
    let ox = ft.hx - sp[ft.i].x, oy = ft.hy - sp[ft.i].y; const ol = Math.hypot(ox, oy) || 1;
    const fw = front ? 0.75 : -0.45, a0 = Math.atan2(oy / ol - ty / tl * fw, ox / ol - tx / tl * fw);
    const nt = front ? 5 : 4, spread = front ? 2.3 : 1.7, toes = [];
    const Pm = [F[0] + Math.cos(a0) * 0.6 * k, F[1] + Math.sin(a0) * 0.6 * k]; // palm sits just past the wrist
    for (let j = 0; j < nt; j++) {
      const a = a0 + (j / (nt - 1) - 0.5) * spread, mid = 1 - Math.abs(j / (nt - 1) - 0.5) * 0.6;
      const ln = (front ? 3.4 : 3.9) * mid * k, c = Math.cos(a), s = Math.sin(a);
      toes.push([[Pm[0] + c * 0.5, Pm[1] + s * 0.5], [Pm[0] + c * ln, Pm[1] + s * ln], c, s, ln]);
    }
    // shadow under the foot, pushed further out when the foot is lifted
    g.beginPath(); g.ellipse(Pm[0] + sx * (0.7 + up * 0.7), Pm[1] + sy * (0.7 + up * 0.7), 2.5 * (1 - up * 0.25), 2.1 * (1 - up * 0.25), 0, 0, 7); fill(C.shadow);
    const body = (grow, col) => { // limb + palm as filled shapes, toes as round-capped strokes
      g.beginPath();
      cap(H, 2.6 + grow, E, 1.95 + grow); cap(E, 1.85 + grow, F, 1.3 * k + grow);
      g.moveTo(Pm[0] + 1.1 * k + grow, Pm[1]); g.arc(Pm[0], Pm[1], 1.1 * k + grow, 0, 7);
      fill(col);
      g.beginPath(); for (const t of toes) { g.moveTo(t[0][0], t[0][1]); g.lineTo(t[1][0], t[1][1]); }
      stroke(col, (0.78 + grow * 2) * k);
    };
    body(0.4, C.edge); // dark outline
    body(0, C.leg);
    if (up) { fill('#bfb184', up * 0.18); } // lifted foot catches more light
    g.beginPath(); // light along the top of each bone, and a knob on the joint
    cap(H, 1.1, E, 0.85); cap(E, 0.8, F, 0.55);
    g.moveTo(E[0] + 1, E[1]); g.arc(E[0], E[1], 1, 0, 7);
    fill(C.legHi);
    g.beginPath(); // scaly bands across the bones
    for (const [A, B, r] of [[H, E, 2.2], [E, F, 1.6]]) {
      const bx = B[0] - A[0], by = B[1] - A[1], bl = Math.hypot(bx, by) || 1, nx = -by / bl, ny = bx / bl;
      for (let q = 0.22; q < 0.86; q += 0.21) {
        const cx = A[0] + bx * q, cy = A[1] + by * q, rr = r * (1 - q * 0.3);
        g.moveTo(cx + nx * rr, cy + ny * rr);
        g.quadraticCurveTo(cx + bx / bl * 0.6, cy + by / bl * 0.6, cx - nx * rr, cy - ny * rr);
      }
    }
    stroke(C.edge, 0.22, 0.75);
    g.beginPath(); // pale pointed claws
    for (const t of toes) {
      const [x, y] = t[1], c = t[2], s = t[3], cl = 1.15 * k;
      g.moveTo(x - s * 0.3, y + c * 0.3); g.lineTo(x + c * cl, y + s * cl); g.lineTo(x + s * 0.3, y - c * 0.3);
    }
    fill(C.claw);
  }

  // ---- Body: pale rim, dark edge, darker flanks with lighter bands toward the back ----
  g.fillStyle = C.flank; g.fill(sil); g.strokeStyle = C.rim; g.lineWidth = 1.1; g.stroke(sil);
  g.beginPath(); // small scales on the neck: little arcs opening toward the tail
  for (let u = 3.95; u < 5.1; u += 0.38) for (const s of [-1, 1]) for (const kk of [0.5, 0.72, 0.92]) {
    const f = frame(u), v = s * hw(u) * (kk + (Math.round(u / 0.36) % 2) * 0.03), a = P(f, v - 0.36), c = P(frame(u - 0.09), v), b = P(f, v + 0.36);
    g.moveTo(a[0], a[1]); g.quadraticCurveTo(c[0], c[1], b[0], b[1]);
  }
  stroke(C.headHi, 0.22, 0.5);

  // ---- Head: lighter skull, bright snout bridge, jaw line, pebbled skin ----
  g.beginPath(); band(0, 4.5, 0.86, 0, 3.5); fill(C.head);
  g.beginPath(); band(0.35, 2.9, 0.42); fill(C.headHi, 0.4);
  g.beginPath(); // jaw line just inside the edge, both sides
  for (const s of [-1, 1]) for (let u = 0.75; u < 3.7; u += 0.35) { const p = at(u, s * (hw(u) - 0.5)); u < 0.8 ? g.moveTo(p[0], p[1]) : g.lineTo(p[0], p[1]); }
  stroke(C.headLo, 0.35, 0.9);
  g.beginPath(); // pebbled skin
  for (let j = 0; j < 22; j++) {
    const h1 = Math.sin(j * 12.99) * 43758 % 1, h2 = Math.sin(j * 78.23) * 24634 % 1;
    const u = 0.7 + Math.abs(h1) * 3.0, p = at(u, h2 * hw(u) * 0.72);
    g.moveTo(p[0] + 0.2, p[1]); g.arc(p[0], p[1], 0.2, 0, 7);
  }
  fill(C.pebble);
  g.beginPath(); // back edge of the skull and the crease between the eyes
  for (let v = -3.4; v <= 3.41; v += 0.85) { const p = at(3.95 + 0.04 * Math.abs(v), v); v < -3.3 ? g.moveTo(p[0], p[1]) : g.lineTo(p[0], p[1]); }
  for (const s of [-1, 1]) { const a = at(2.5, 1.3 * s), b = at(3.9, 1.5 * s); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); }
  stroke(C.headLo, 0.3, 0.8);
  // ---- Scutes: rounded raised plates in rows; lighter in the middle columns, each with a bright keel ----
  const tiers = [[], [], []], lit = [], shade = [], keels = [[], []];
  const row = (u, edges, du) => { // edges: column borders from the midline outward, mirrored on both sides
    const fa = frame(u - du), fm = frame(u), fb = frame(u + du), n = edges.length - 1;
    for (let c = 0; c < 2 * n; c++) {
      const j = c < n ? c : c - n, sg = c < n ? 1 : -1, cw = edges[j + 1] - edges[j];
      const v0 = sg * (edges[j] + cw * 0.05), v1 = sg * (edges[j + 1] - cw * 0.05), vm = (v0 + v1) / 2;
      const tier = n > 2 ? Math.min(2, j > 2 ? 2 : j > 1 ? 1 : 0) : Math.min(2, j);
      tiers[tier].push([P(fa, v0), P(fm, v0), P(fb, v0), P(fb, vm), P(fb, v1), P(fm, v1), P(fa, v1), P(fa, vm)]);
      const fl = frame(u + du * 0.1), fs = frame(u + du * 0.45), i0 = v0 + sg * cw * 0.14, i1 = v1 - sg * cw * 0.14;
      lit.push([P(fa, i0), P(fa, i1), P(fl, i1), P(fl, i0)]);           // domed front catches light
      shade.push([P(fs, v0 + sg * cw * 0.08), P(fs, v1 - sg * cw * 0.08), P(fb, v1 - sg * cw * 0.1), P(fb, v0 + sg * cw * 0.1)]); // back edge in shadow
      const ka = frame(u - du * 0.55), km = frame(u + du * 0.1), kb = frame(u + du * 0.8), kw = cw * 0.13;
      keels[tier > 1 || u > 10.8 ? 1 : 0].push([P(ka, vm), P(km, vm + kw), P(kb, vm), P(km, vm - kw), P(km, vm + sg * kw * 1.4), P(km, vm)]);
    }
  };
  row(4.2, [0, 1.35, 2.7], 0.17); row(4.6, [0, 1.7, 3.4], 0.17); // nuchal plates on the neck
  for (let u = 5.05; u < 10.7; u += 0.46) { const w = hw(u); row(u, [0, w * 0.25, w * 0.5, w * 0.74, w * 0.94], 0.2); } // 6 big + 2 small flank rows
  for (let u = 10.95; u < 15.6; u += 0.42) { const w = hw(u) * 0.92; row(u, u < 13.2 ? [0, w * 0.5, w] : [0, w], 0.18); }
  tiers.forEach((list, j) => { g.beginPath(); for (const p of list) smooth(p); fill([C.sc0, C.sc1, C.sc2][j]); stroke(C.seam, 0.3); });
  g.beginPath(); for (const p of lit) smooth(p); fill(C.scLit);
  g.beginPath(); for (const p of shade) smooth(p); fill('rgba(10,8,2,0.35)');
  const lens = (k, o) => { // pointed lens along the scute's crest; o shifts it (for the shadowed side)
    const ox = o ? k[4][0] - k[5][0] : 0, oy = o ? k[4][1] - k[5][1] : 0;
    g.moveTo(k[0][0] + ox, k[0][1] + oy); g.quadraticCurveTo(k[1][0] + ox, k[1][1] + oy, k[2][0] + ox, k[2][1] + oy);
    g.quadraticCurveTo(k[3][0] + ox, k[3][1] + oy, k[0][0] + ox, k[0][1] + oy);
  };
  g.beginPath(); for (const list of keels) for (const k of list) lens(k, 1); fill('#0e0c06', 0.55);
  keels.forEach((list, j) => { g.beginPath(); for (const k of list) lens(k, 0); fill(j ? C.keel2 : C.keel); });

  // ---- Volume over the plates: a soft light band down the back, darker flanks (both follow the spine) ----
  g.beginPath(); band(4.6, 15.2, 0.3, 1); fill("#f0e2a8", 0.12);
  g.save(); g.clip(sil); g.strokeStyle = 'rgba(8,6,0,0.3)'; g.lineWidth = 3.4; g.stroke(sil); g.restore(); // flanks turn away
  g.strokeStyle = C.edge; g.lineWidth = 0.55; g.stroke(sil);

  // ---- Tail crests: two rows of tall pointed scutes (kites, lit inner face, dark outer face) merging into one ----
  const litK = [], darkK = [], castK = [], ridge = [];
  for (let u = 11.0; u < 15.9; u += 0.42) {
    const m = sstep(12.7, 13.6, u), sides = m > 0.6 ? [0] : [-1, 1], wd = Math.min(1.25, hw(u) * 0.24 + 0.3);
    for (const s of sides) {
      const v = s * hw(u) * 0.33 * (1 - m), o = s || 1;
      const F = at(u - 0.2, v), T = at(u + 0.17, v), I = at(u - 0.13, v - o * wd), O = at(u - 0.13, v + o * wd);
      litK.push([F, I, T]); darkK.push([F, O, T]); ridge.push([at(u - 0.08, v), T]);
      castK.push([O, T, at(u + 0.12, v + o * wd * 1.5)]); // tip throws a short shadow outward
    }
  }
  const tri = (list) => { for (const t of list) { g.moveTo(t[0][0], t[0][1]); g.lineTo(t[1][0], t[1][1]); g.lineTo(t[2][0], t[2][1]); g.closePath(); } };
  g.beginPath(); tri(castK); fill('#0b0904', 0.45);
  g.beginPath(); tri(litK); tri(darkK); stroke(C.edge, 0.45);
  g.beginPath(); tri(darkK); fill('#2e2a17');
  g.beginPath(); tri(litK); fill('#8a7c4a');
  g.beginPath(); for (const r of ridge) { g.moveTo(r[0][0], r[0][1]); g.lineTo(r[1][0], r[1][1]); } stroke(C.keel, 0.24, 0.8);

  // ---- Eyes and nostrils on top of everything ----
  const ang = (u) => { const f = frame(u); return Math.atan2(f.fy, f.fx); };
  const blink = (pose.t % 5.3) < 0.15, ea = ang(2.8);
  for (const s of [-1, 1]) {
    // raised eye socket with a bony ridge running back and outward
    const e = at(2.8, 2.35 * s), br = [at(2.85, 1.75 * s), at(3.15, 3.3 * s), at(3.8, 4.05 * s), at(3.45, 2.6 * s)];
    g.beginPath(); g.ellipse(e[0] , e[1], 1.6, 1.25, ea, 0, 7); fill(C.headLo);
    g.beginPath(); g.translate(0.3 * Math.cos(ea + 3.14), 0.3 * Math.sin(ea + 3.14)); smooth(br); g.translate(-0.3 * Math.cos(ea + 3.14), -0.3 * Math.sin(ea + 3.14)); fill(C.headLo);
    g.beginPath(); g.ellipse(e[0], e[1], 1.3, 0.98, ea, 0, 7); fill(C.headHi);
    g.beginPath(); smooth(br); fill(C.headHi, 0.75);
    const hl = at(2.55, 2.2 * s); g.beginPath(); g.ellipse(hl[0], hl[1], 0.6, 0.38, ea, 0, 7); fill('#b3a476', 0.8);
    // amber eye on the outer side, slit pupil, specular dot
    const ey = at(2.72, 2.8 * s);
    g.beginPath(); g.ellipse(ey[0], ey[1], 0.72, blink ? 0.12 : 0.48, ea, 0, 7); fill(blink ? C.headLo : C.eye); stroke(C.pupil, 0.22);
    if (!blink) {
      g.beginPath(); g.ellipse(ey[0], ey[1], 0.13, 0.44, ea, 0, 7); fill(C.pupil);
      const sd = at(2.6, 2.68 * s); g.beginPath(); g.arc(sd[0], sd[1], 0.13, 0, 7); fill('#fff4d6');
    }
    // nostril bump with a dark opening
    const n = at(0.42, 0.98 * s);
    g.beginPath(); g.arc(n[0], n[1], 0.72, 0, 7); fill(C.headHi);
    g.beginPath(); g.ellipse(n[0], n[1], 0.38, 0.28, ea, 0, 7); fill(C.edge);
  }
  g.restore();
}
/*DRAW-END*/
  const N = 17, GAP = 4.25, WID = GATOR_SHAPE.WID, REACH = GATOR_SHAPE.REACH, STAND = 30, ACC = 260, DEC = 110;
  // per gait: speed (px/s), stride (px per full cycle), duty factor, limb phase (hind-to-same-side-fore lag),
  // how far out the foot is set from the hip (share of REACH), body lift, trunk bend (rad), tail sweep (rad), 4-beat and 2-beat surge
  const GAITS = {
    plod: {v: 10,  S: 11, duty: .88, lp: .25, out: .68, lift: .15, bend: .24, tail: .22, p4: 1, p2: 0},
    walk: {v: 36,  S: 19, duty: .68, lp: .40, out: .5, lift: .85, bend: .21, tail: .30, p4: 0, p2: .3},
    run:  {v: 150, S: 25, duty: .50, lp: .50, out: .52, lift: .55, bend: .24, tail: .55, p4: 0, p2: .22}
  };
  const gp = {...GAITS.plod}; let gait = 'plod';
  const pt = {x: 0, y: 0}, home = false, steps = {}, SNAP = false, EX = 1;   /* SNAP and EX: the main page's pointer-following trial; not used here */
  let yaw = 0, sp = [], feet = [], track = [], hd = {x: 0, y: 0}, sHead = 0, th = 0, clk = 0, vBase = 0, vDes = 0, spd = 0, lift = 0, act = 0, look = 0;
  let st = 'off', until = 0, plan = null, then = null, still = 0, stepCool = 0, raf = 0, last = 0;
  const BOX = 150; let DPR = 1;   /* the canvas is a small square that travels with the animal */
  const size = () => { DPR = Math.min((devicePixelRatio || 1) * K, 4); cv.width = cv.height = BOX * DPR; cv.style.width = cv.style.height = BOX + 'px'; g.setTransform(DPR, 0, 0, DPR, 0, 0); };

  /* ---- what it does: walk to a point, stand a while, or step round to look at a point; each ends by calling what comes next ---- */
  /* pass: a point to go by without stopping (how near counts as there) */
  const go = (x, y, v, next, pass) => { plan = {x, y, v, pass}; then = next || null; st = 'go'; };
  const wait = (secs, next) => { pt.x = hd.x + Math.cos(th) * 40; pt.y = hd.y + Math.sin(th) * 40; until = last + secs; then = next || null; st = 'watch'; };
  /* turning to look: it steps round, creeping, until it faces the point, then holds there for a while */
  /* after a drop: it shakes itself the way a dog shakes off water. The neck does most of it: head and neck whip from side
     to side about five times a second, each joint a little behind the one in front, and the wave runs on down the trunk
     (less) and out along the tail (more again); it starts at the head, reaches the tail a moment later, and dies away.
     Then it turns its head and neck to its own right, which is down the page, the way it is about to go, holds that
     look for a beat, and goes: the head stays on where it is headed and the body follows it round. */
  let wob = () => 0;
  const SHAKE = 1.1, ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  let t0 = -9, gl = 0, glTo = 0, lead = false;
  wob = u => { let d = u < H0 ? gl * (1 - u / (H0 + 2.5)) : 0;
    const t = last - t0 - u * .018; if(t > 0 && t < SHAKE){ const env = ss(0, .1, t) * (1 - ss(.5, SHAKE, t)), w = u < H0 ? .66 : u < H1 ? .2 : .2 + .34 * (u - H1) / (N - 1 - H1);
      d += env * w * Math.sin(PI2 * 5.2 * t - .5 * u); }
    return d; };
  const shake = next => { t0 = last; until = last + SHAKE + .1; then = next || null; st = 'shake'; };
  const glance = (secs, next) => { glTo = .82; until = last + secs; then = next || null; st = 'glance'; };
  let hold = 0; const lookAt = (x, y, secs, next) => { pt.x = x; pt.y = y; hold = secs; until = last + 4; then = next || null; st = 'turn'; };
  const turnTo = (off, dt) => { const w = spd / (20 + .25 * spd), a = clamp(off, -w * dt, w * dt); th += a; yaw = a / dt; };   // it turns by stepping: the faster it goes, the wider the curve
  function steer(dt, now){ const h = sp[0]; gl += (glTo - gl) * Math.min(1, dt * (glTo ? 8 : 4));
    if(st === 'go'){ const dx = plan.x - hd.x, dy = plan.y - hd.y, d = Math.hypot(dx, dy), off = wrap(Math.atan2(dy, dx) - th);
      look += (0 - look) * Math.min(1, dt * 3);
      if(lead) glTo = clamp(off, -.82, .82);   /* it keeps looking where it is going: the head holds on the way down while the body comes round under it, and never turns back */
      if(d < (plan.pass || 3) || (Math.abs(off) > 2 && d < 25)){ const by = plan.pass; plan = null; if(!by) vDes = 0; st = 'rest'; until = now; const n = then; then = null; if(n) n(now); return; }
      turnTo(off, dt); vDes = (plan.pass ? plan.v : Math.min(plan.v, Math.sqrt(2 * DEC * d) + 3)) * clamp(1.4 - .6 * Math.abs(off), .3, 1); return; }
    vDes = 0;
    if(st === 'shake' || st === 'glance'){ if(now >= until){ const n = then; then = null; if(n) n(now); } return; }
    const off = wrap(Math.atan2(pt.y - h.y, pt.x - h.x) - th);
    if(st === 'turn'){ vDes = 22; turnTo(off, dt); look += (clamp(off, -.5, .5) - look) * Math.min(1, dt * 3); if(Math.abs(off) < .2 || now > until){ st = 'watch'; until = now + hold; } return; }
    look += (clamp(st === 'watch' ? off : 0, -.5, .5) - look) * Math.min(1, dt * 3);   // swing the head toward it
    if(now >= until && vBase < .5){ const n = then; then = null; if(n) n(now); } }

  /* the track: where the snout has been; the body lies along it */
  function trackAt(s){ let k = track.length - 1;
    if(s >= track[k].s){ const a = track[k], u = (s - a.s) / Math.max(1e-6, sHead - a.s); return {x: a.x + (hd.x - a.x) * u, y: a.y + (hd.y - a.y) * u}; }
    while(k > 0 && track[k].s > s) k--;
    const a = track[k], b = track[k + 1] || hd, bs = track[k + 1] ? b.s : sHead, u = (s - a.s) / Math.max(1e-6, bs - a.s);
    return {x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u}; }

  function move(dt, now){
    steer(dt, now); if(st === 'off') return;
    /* gait: chosen from the wanted speed when speeding up, from the actual speed when slowing */
    const v = vDes >= vBase ? vDes : vBase;
    gait = v > (gait === 'run' ? 80 : 95) ? 'run' : v > (gait === 'plod' ? 22 : 16) ? 'walk' : 'plod';
    const G = GAITS[gait], k = Math.min(1, dt * 3); for(const key in G) gp[key] += (G[key] - gp[key]) * k;
    /* lift first, then go; settle onto the belly once it has been still a while */
    still = vBase < .5 ? still + dt : 0;
    const liftTo = vDes > 0 ? gp.lift : still > .6 ? 0 : lift; lift += clamp(liftTo - lift, -dt * 1.1, dt * (SNAP ? 6 : 2.6));
    const ready = vDes === 0 || lift >= gp.lift * (SNAP ? .3 : .8) || vBase > 1;
    vBase += clamp((ready ? vDes : 0) - vBase, -DEC * 1.6 * dt, ACC * (home ? 2.4 : 1) * dt); vBase = Math.max(0, vBase);
    /* the body moves only as the planted feet push: a surge after each footfall */
    // stride grows with speed, but a whole stance must fit inside the leg's reach
    const out = gp.out * REACH, S = Math.min(gp.S * clamp(Math.sqrt(vBase / gp.v), .75, 1.15), 2 * Math.sqrt((.86 * REACH) ** 2 - out * out) / gp.duty), ph = clk % 1;
    const p4 = (1 + Math.cos(PI2 * 4 * (ph - .07))) ** 2 / 1.5, p2 = 1 + gp.p2 * Math.cos(PI2 * 2 * (ph - (gp.duty + 1) / 2));
    spd = vBase * (1 + (gp.p4 * p4 + (1 - gp.p4) * p2 - 1) * EX);
    hd.x += Math.cos(th) * spd * dt; hd.y += Math.sin(th) * spd * dt; sHead += spd * dt;
    if(sHead - track[track.length - 1].s >= 1){ track.push({x: hd.x, y: hd.y, s: sHead}); if(track[1].s < sHead - 110) track.shift(); }
    // the legs step for the ground the hips cover: forward travel plus the sideways swing of a turn
    const vLeg = vBase + Math.abs(yaw) * 2.5 * GAP; yaw = 0; const old = clk; clk += dt * vLeg / S;
    act += (clamp(vBase / 8) - act) * Math.min(1, dt * 4);
    body();
    stepFeet(dt, old, S, out, vLeg); }

  /* the spine: along the track, plus a standing wave in the trunk, a steadier head and a travelling wave in the tail */
  const [H0, H1] = GATOR_SHAPE.HIPS, base = [...Array(N)].map(() => ({x: 0, y: 0})), turn = new Float32Array(N - 1);
  function body(){
    for(let j = 0; j < N; j++){ const p = trackAt(sHead - j * GAP); base[j].x = p.x; base[j].y = p.y; }
    const psi = PI2 * clk, B = gp.bend * act * EX, Bt = B * Math.cos(psi), T = gp.tail * act * EX;
    for(let j = 0; j < N - 1; j++){ const u = j + .5;
      // at left-front touchdown the shoulders turn right and the hips left: the trunk bows out on the left
      const d = u < H0 ? Bt * (-.35 + 1.35 * u / H0) + look * Math.max(0, 1 - u / (H0 - .5)) / 2.2
              : u < H1 ? Bt * (1 - 2 * (u - H0) / (H1 - H0))
              : -(B + T * (u - H1) / (N - 1 - H1)) * Math.cos(psi - 1.7 * (u - H1) / (N - 1 - H1));
      turn[j] = Math.atan2(base[j].y - base[j + 1].y, base[j].x - base[j + 1].x) + d + wob(u); }   /* wob: this script's own bends, the shake and the glance */
    const A = Math.round((H0 + H1) / 2); sp[A].x = base[A].x; sp[A].y = base[A].y;           // chain out from mid-trunk, exactly 4.25 apart
    for(let j = A - 1; j >= 0; j--){ sp[j].x = sp[j + 1].x + Math.cos(turn[j]) * GAP; sp[j].y = sp[j + 1].y + Math.sin(turn[j]) * GAP; }
    for(let j = A + 1; j < N; j++){ sp[j].x = sp[j - 1].x - Math.cos(turn[j - 1]) * GAP; sp[j].y = sp[j - 1].y - Math.sin(turn[j - 1]) * GAP; }
    let mx = 0, my = 0; for(let j = 2; j <= H1 + 2; j++){ mx += base[j].x - sp[j].x; my += base[j].y - sp[j].y; }
    for(const p of sp){ p.x += mx / (H1 + 1); p.y += my / (H1 + 1); } }      // keep the body centred on its path

  /* feet: a planted foot never moves; a swinging foot arcs forward faster than the body */
  // lateral sequence: each fore foot lands lp of a cycle after the hind foot on its own side (LH, LF, RH, RF)
  const OFF = [() => .5, () => gp.lp, () => 0, () => .5 + gp.lp];  // RF, LH, LF, RH (left-front is the clock)
  function stepFeet(dt, old, S, out, vLeg){ stepCool -= dt; let swinging = feet.some(f => f.sw);
    feet.forEach((f, k) => { const a = sp[f.i - 1], b = sp[f.i], ang = Math.atan2(a.y - b.y, a.x - b.x), nx = -Math.sin(ang) * f.s, ny = Math.cos(ang) * f.s;
      f.hx = b.x + nx * WID[f.i] * .8; f.hy = b.y + ny * WID[f.i] * .8;
      const ba = Math.atan2(base[f.i - 1].y - base[f.i].y, base[f.i - 1].x - base[f.i].x), cx = Math.cos(ba), cy2 = Math.sin(ba);
      // where it lands: out to the side, and ahead of the hip by half the ground the hip covers in stance
      const lead = .5 * gp.duty * S * clamp(vBase / 5), front = f.i === GATOR_SHAPE.HIPS[0] ? .5 : -.3;
      const tx = f.hx - cy2 * f.s * out + cx * (lead + front), ty = f.hy + cx * f.s * out + cy2 * (lead + front);
      const dist = Math.hypot(f.x - f.hx, f.y - f.hy);
      if(!f.sw){ const p0 = (old + OFF[k]()) % 1, p1 = (clk + OFF[k]()) % 1, d = gp.duty;
        const due = vLeg > .5 && (p0 < d ? p1 >= d || p1 < p0 : p1 >= d && p1 < p0);
        const far = dist > REACH * .97, fidget = vBase < .5 && !swinging && stepCool <= 0 && Math.hypot(f.x - tx, f.y - ty) > (still > 1 ? 4.5 : 3.2);
        if(due || far || fidget){ f.sw = true; f.u = 0; f.x0 = f.x; f.y0 = f.y; swinging = true;
          f.dur = due ? clamp((1 - d) * S / Math.max(vLeg, 1), .07, .3) : far ? .12 : .3; if(fidget) stepCool = .45; const c = gait + (due ? ' due' : far ? ' far' : ' fidget'); steps[c] = (steps[c] || 0) + 1; } }
      if(f.sw){ f.u = Math.min(1, f.u + dt / f.dur); const e = f.u * f.u * (3 - 2 * f.u);
        f.x = f.x0 + (tx - f.x0) * e; f.y = f.y0 + (ty - f.y0) * e; f.lift = Math.max(.02, Math.sin(Math.PI * f.u));
        const lx = f.x - f.hx, ly = f.y - f.hy, ll = Math.hypot(lx, ly); if(ll > REACH * .99){ f.x = f.hx + lx / ll * REACH * .99; f.y = f.hy + ly / ll * REACH * .99; }
        if(f.u >= 1){ f.sw = false; f.lift = 0; } } }); }

  let H = 0, out = false, tm = 0;   /* H: the foot of the first screen, in its own size; out: on its way under the edge */
  function paint(){ const c = sp[8], ox = Math.round((c.x - BOX / 2) * DPR) / DPR, oy = Math.round((c.y - BOX / 2) * DPR) / DPR;
    box.style.transform = `translate3d(${ox}px, ${oy}px, 0)`; g.clearRect(0, 0, BOX, BOX); g.save(); g.translate(-ox, -oy);
    drawGator(g, {sp, feet, t: last, spd, lift, gait: vBase < .5 && !feet.some(f => f.sw) ? 'rest' : gait}); g.restore(); }
  function stop(quiet){ st = 'off'; cancelAnimationFrame(raf); clearTimeout(tm); box.classList.remove('on', 'plop'); tL = t0 = -9; gl = glTo = 0; lead = false; if(!quiet) showChev(); }
  /* the landing: in the air its legs are spread; as it hits (about .29s into the drop) they are driven flat out to the
     sides, fore feet forward and hind feet back, then spring back under it and settle. tL: when the drop began */
  let tL = -9; const LAND = .29, SETTLE = 1.0;
  function landing(now){ const t = now - tL; if(t < 0 || t > SETTLE) return;
    const k = t < LAND ? .55 : t < LAND + .07 ? .55 + .45 * (t - LAND) / .07 : Math.exp(-(t - LAND - .07) * 5.5) * Math.cos((t - LAND - .07) * 10.5);
    const ux = Math.cos(th), uy = Math.sin(th);
    feet.forEach((f, i) => { const fore = f.i === GATOR_SHAPE.HIPS[0] ? 1 : -1, b = sp[f.i], lat = 11 + 4.6 * k, along = fore * 3.4 * k;
      f.x = b.x - uy * f.s * lat + ux * along; f.y = b.y + ux * f.s * lat + uy * along; f.sw = false; f.lift = 0; f.u = 1;
      const lx = f.x - f.hx, ly = f.y - f.hy, ll = Math.hypot(lx, ly); if(f.hx && ll > REACH * .985){ f.x = f.hx + lx / ll * REACH * .985; f.y = f.hy + ly / ll * REACH * .985; } }); }
  function frame(t){ const now = t / 1000, dt = Math.min(.05, now - last || .016); last = now; move(dt, now); if(st === 'off') return; landing(now);
    /* under the edge, tail and all, or the first screen has been scrolled away: done */
    if((out && sp.every(q => q.y > H + 8)) || scrollY > innerHeight){ stop(); return; }
    paint(); raf = requestAnimationFrame(frame); }
  /* stand it at a place, facing a way, body laid out straight behind its snout */
  function put(x0, y0, th0){ const ux = Math.cos(th0), uy = Math.sin(th0); th = th0; vBase = vDes = spd = lift = act = look = clk = 0;
    hd = {x: x0, y: y0}; sHead = 120; track = [{x: x0 - ux * 120, y: y0 - uy * 120, s: 0}, {x: x0 - ux, y: y0 - uy, s: 119}];
    sp = [...Array(N)].map((_, i) => ({x: x0 - ux * i * GAP, y: y0 - uy * i * GAP})); Object.assign(gp, GAITS.walk); gait = 'walk'; body();
    feet = [[GATOR_SHAPE.HIPS[0], 1], [GATOR_SHAPE.HIPS[1], -1], [GATOR_SHAPE.HIPS[0], -1], [GATOR_SHAPE.HIPS[1], 1]].map(([i, s]) => ({i, s, x: sp[i].x - uy * s * 11, y: sp[i].y + ux * s * 11, hx: 0, hy: 0, lift: 0, sw: false, u: 1, dur: .2, x0: 0, y0: 0})); }
  const mode = /[?&]cue=side/.test(location.search) ? 'side' : 'plop';
  function start(){ if(chev.hidden || scrollY > 40 || document.hidden){ showChev(); return; } size(); H = innerHeight / K; out = false;
    const cx = document.documentElement.clientWidth / 2 / K, yc = H - 40 / K, y = yc - 60;   /* where the chevron will be, and the line it stands on above it */
    /* from the side it ends by stepping round to look down at where the chevron will be, holding that, then walking down under the edge */
    const leave = () => lookAt(cx - 2, yc - 2, .8, () => { out = true; go(cx + 2, H + 150, mode === 'plop' ? 44 : 58); });
    if(mode === 'plop'){ /* dropped just above the spot, lying across the page; it takes a moment to gather itself */
      put(cx - 22, y, 0); last = performance.now() / 1000; tL = last; landing(last); paint(); box.classList.add('on', 'plop');
      st = 'rest'; until = last + 9; tm = setTimeout(() => { box.classList.remove('plop'); shake(() => glance(.6, () => { lead = true; out = true; go(cx + 2, H + 150, 80); })); }, 720); }
    else { /* from the left edge: quick at first (quicker on a wide screen, so it is there in about five seconds whatever the width), then an amble for the last stretch */
      put(-30, y, 0); last = performance.now() / 1000; box.classList.add('on');
      go(cx - 150, y, clamp((cx - 120) / 2.6, 70, 170), () => go(cx - 34, y, 64, leave), 30); }
    raf = requestAnimationFrame(frame); }
  window.GCUE = {get st(){ return st; }, get mode(){ return mode; }, get gator(){ return gator; }, get head(){ return sp[0] && {x: sp[0].x * K, y: sp[0].y * K}; }, get th(){ return th; }, get look(){ return look; }, start, stop};
  /* trial, on the preview only (Dec 18, late): Tanner is leaning toward no alligator landing on these two pages ("a little
     too much... makes the page feel more like a joke"). Off the live site the pages open without it: the chevron comes up
     by itself 1.2 seconds after the page opens (the sheet has risen and the top has faded in by then). A small switch puts
     the alligator back to compare; it is not on the live site, which is unchanged. */
  const TRIAL = location.hostname !== 'tannerholman.space'; let gator = true;
  if(TRIAL){ let v = (location.search.match(/[?&]gator=(on|off)/) || [])[1]; try{ v = v || localStorage.getItem('pf-gator'); }catch(e){} gator = v === 'on';
    const st2 = document.createElement('style'); st2.textContent = `.gsw{position:absolute;left:14px;top:calc(100svh - 46px);z-index:61;display:flex;align-items:center;gap:5px;font:500 11.5px/1 -apple-system,system-ui,Inter,sans-serif;color:#77777c}
.gsw span{margin-right:3px}.gsw button{border:1px solid #2e2e31;background:none;color:#9c9ca1;border-radius:999px;padding:5px 10px;font:inherit;cursor:pointer}
.gsw button[aria-pressed=true]{background:#e9e9ea;border-color:#e9e9ea;color:#111}
@media (max-width:759.98px){.gsw{left:auto;right:14px;top:38px}}`; document.head.appendChild(st2);   /* on a phone: clear of the chevron, and below the sheet's handle */
    const sw = document.createElement('div'); sw.className = 'gsw'; sw.setAttribute('role', 'group'); sw.setAttribute('aria-label', 'Preview only: the alligator'); sw.innerHTML = '<span>Preview</span>';
    const go = () => { stop(true); chev.classList.remove('on'); fade(); clearTimeout(tm); scrollTo(0, 0); tm = setTimeout(gator ? start : showChev, gator ? 500 : 1200); sw.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', (b.dataset.k === 'on') === gator)); };
    [['off', 'No alligator'], ['on', 'Alligator (live now)']].forEach(([k, l]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = l; b.dataset.k = k; b.setAttribute('aria-pressed', (k === 'on') === gator);
      b.onclick = () => { gator = k === 'on'; try{ localStorage.setItem('pf-gator', k); }catch(e){} go(); }; sw.appendChild(b); });
    document.body.appendChild(sw); }
  tm = setTimeout(gator ? start : showChev, gator ? 700 : 1200);
})();

/* Most Asked Questions Part 2: what plays in the portfolio's "Recent" card, and the story it opens into.
   v5. Made from the review page of Dec 18, 2026 (round 29, approved 10:14 pm) with the Dec 19 fixes and, of Dec 21, the sound taken off the videos: they are always muted, and raw.wav, punch.wav and final.wav, beside the clips in o.base, play with Web Audio from the story's clock. Do not edit by hand: change the source page and rebuild.

   Part2.card(canvas)      the little card. Draws itself on a canvas of any size; no footage, no sound. Returns a function that stops it.
   Part2.story(element, o) the opened story. Fills the element with a 16:9 panel and plays the eight steps in a loop. Needs part2.css.
       o.base   the folder the four clips and the three sounds are in (default "media/")
       o.hold   true: it waits on its first frame until go() is called
       o.play   true: it plays even when Reduce Motion is on (for a page that has already asked, with a Watch button say)
       o.nav    false: no step buttons and no taps to step (they are on by default)
     It returns the function that stops it, as before. That function also carries:
       go()  held()  step() (0 to 7)  into() (seconds into the step)  seek(i) (to the start of step i; with Reduce Motion, to its last moment)
       starts (the eight start times)  heads (the eight titles)  el (the panel)  moving (false when Reduce Motion keeps it still) */
(() => {
const esc = s => String(s);
/* ================= Question 1, measured ================= */
const SPAN = 452, SW = 92, X0 = 4, BH = 5, G = .16;                  /* seconds of recording; stage width, left edge, block height and gap in cqw */
/* Take Sifter: ideas in the order of the argument; each take [start, end, 1 if in the cut locked Dec 4]; the last entry is crew talk and asides */
const T = [["question",[[4.7,13.2,0],[14.7,20.1,1]]],["both",[[21.0,24.0,1]]],["makers",[[73.1,74.8,0],[76.2,89.4,1],[89.6,110.8,0]]],["excuse",[[131.8,142.3,1]]],["charges",[[142.3,145.5,1],[113.9,115.8,0]]],["nolaw",[[257.6,271.6,0]]],["huang",[[145.5,177.4,0],[272.0,284.6,1]]],["chips",[[284.6,289.4,1],[289.4,293.3,0]]],["standing",[[296.3,305.1,0]]],["jab",[[308.7,316.9,1]]],["pivot",[[116.5,129.4,1],[186.2,192.6,0],[317.8,337.9,0]]],["bothtrue",[[192.9,212.2,0],[338.1,357.1,0],[385.3,388.4,0]]],["bigdeal",[[216.0,224.2,1]]],["closer",[[224.2,233.3,0],[357.4,374.7,0],[388.4,396.1,0],[399.8,407.7,1],[408.6,421.6,0],[421.7,428.9,1]]],["asides",[[0,4.7,0],[13.2,14.5,0],[24.6,48.2,0],[71.1,73.1,0],[112.2,113.9,0],[178.5,185.3,0],[236.2,248.3,0],[250.0,257.6,0],[307.0,308.7,0],[379.6,381.4,0],[396.3,399.3,0],[438.3,446.3,0]]]];
const ORDER = T.map(t => t[0]);
const PART = {question:0,both:0,makers:0,excuse:0,charges:0,nolaw:1,huang:1,chips:1,standing:1,jab:1,pivot:2,bothtrue:2,bigdeal:2,closer:3};   /* which of his four parts each Take Sifter idea belongs to: my sorting */
const DROPPED = new Set(['nolaw','standing','bothtrue']);
const NAMES = ['Frontier labs are responsible despite autonomy', 'No lawsuit ≠ not liable', 'Rogue AI is a real danger', 'Hold labs liable; don’t build smarter'];   /* his labels, Dec 18 */
const COL = ['#e8c93a', '#ff7a2f', '#2bb3a3', '#c8407a'];
const LOUD = '3122853544231320064452220100000001024140553636644634354263353545326777654544644543525434335125353454544354444664545520111111189789664664654555465542645323586626564656543766585757477478736112322474746388545656765676101102111001';   /* loudness, one value per 2 s */

/* the recording as blocks in order. out: 0 kept, 1 crew talk and dead air (bloopers), 2 a take not picked (mistakes), 3 an idea dropped (tangents) */
const BL = (() => { const a = []; for(const [id, takes] of T) for(const t of takes) a.push({a: t[0], b: t[1], id, a0: t[0], out: id === 'asides' ? 1 : DROPPED.has(id) ? 3 : t[2] ? 0 : 2, part: id in PART ? PART[id] : -1});
  a.sort((x, y) => x.a - y.a); const res = []; let at = 0;
  for(const s of a){ const st = Math.max(s.a, at); if(st - at > .3) res.push({a: at, b: st, id: 'air', out: 1, part: -1}); if(s.b > st){ res.push({...s, a: st}); at = s.b; } }
  if(SPAN - at > .3) res.push({a: at, b: SPAN, id: 'air', out: 1, part: -1}); res.forEach((s, i) => { s.i = i; s.d = s.b - s.a; }); return res; })();
const S0 = SW / SPAN;
/* layouts: where each block sits [x, w] in cqw. raw; after each clear-out, closed up toward the middle at the same zoom; zoomed to fit only for the reorder */
const closed = (k, scale, order) => { const live = (order || BL).filter(s => s.out === 0 || s.out > k), L = {}; let c = 0; live.forEach((s, n) => { L[s.i] = [X0 + c * scale + n * G, s.d * scale]; c += s.d; }); return L; };
const fitScale = k => { const live = BL.filter(s => s.out === 0 || s.out > k); return (SW - (live.length - 1) * G) / live.reduce((a, s) => a + s.d, 0); };
const total = k => BL.filter(s => s.out === 0 || s.out > k).reduce((a, s) => a + s.d, 0);
const RAW = {}; BL.forEach(s => RAW[s.i] = [X0 + s.a * S0, Math.max(.3, s.d * S0 - .12)]);
const mid = L => { const ks = Object.keys(L), lo = Math.min(...ks.map(k => L[k][0])), hi = Math.max(...ks.map(k => L[k][0] + L[k][1])), dx = 50 - (lo + hi) / 2; ks.forEach(k => L[k][0] += dx); return L; };
const Z = [S0, S0, S0, fitScale(3)];
const C1 = mid(closed(1, S0)), C2 = mid(closed(2, S0)), C3 = mid(closed(3, S0)), Z3 = closed(3, Z[3]);
/* the reorder: the kept takes in the order of the argument (Take Sifter's order of ideas) */
const kept = BL.filter(s => s.out === 0), inArg = [...kept].sort((x, y) => ORDER.indexOf(x.id) - ORDER.indexOf(y.id) || x.a - y.a), RE = closed(3, Z[3], inArg);
const movers = new Set(kept.filter(s => Math.abs(RE[s.i][0] - Z3[s.i][0]) > 6 && s.part === 2).map(s => s.i));

/* ================= the clock: when each thing happens, in seconds ================= */
const START = 155.975;   /* where the real-time play begins: 2:36 into the answer */
const K = {wave: [0, .6], shotIn: [.15, .65], play: [.7, 4.215], fold: [7.1, 7.6], headOut: [7.4, 7.75],
  b2: 9.5, row0: 9.9, rowGap: .38, part0: 11.7, partGap: .78, air: [17.1, 17.4], waveOut: [17.1, 17.6],
  b3: 16.5, prep: [16.5, 17.4], bin: [17.1, 17.65],
  st: [{lift: [17.7, 18.4], fly: [18.5, 19.7], word: [19.6, 20.05], close: [20.05, 20.8]}, {lift: [21.0, 21.7], fly: [21.8, 22.9], word: [22.8, 23.25], close: [23.25, 24.0]}, {lift: [24.2, 24.8], fly: [24.9, 25.8], word: [25.7, 26.15], close: [26.15, 26.85]}],
  binOut: [27.0, 27.5], b4: 27.8, open: [27.8, 28.8], re: {up: [29.0, 29.4], go: [29.4, 30.3], down: [30.3, 30.7]},
  c0: 30.75, b5: 31.7, prep5: [31.7, 32.5], ps: [[32.7, 34.4], [34.7, 35.9], [36.1, 37.3], [37.4, 38.3], [38.4, 39.3]],
  b6: 42.9, burr: [43.0, 43.5], za: {in: [43.7, 44.6], out: [48.1, 48.9]}, pc: {in: [44.5, 45.0], er: [45.0, 45.8], flip: [45.8, 46.25], d1: [46.25, 46.75], d2: [46.85, 47.35], seal: [47.5, 48.05], out: [47.4, 48.0], run: [49.0, 49.8], fade: [50.2, 50.8]},
  b7: 51.0, zb: {in: [51.3, 52.2], pv: [52.05, 52.4], p1: 52.4, cur0: 53.9, c1: 54.45, press: 55.05, drag: [55.05, 55.75], rel: 55.8, c2: 56.45, p2: 56.6, end: 59.1, pvOut: [59.15, 59.45], out: [59.55, 60.35]}, sty: [60.5, 61.9],
  b8: 64.2, fin: {in: [64.3, 65.0], vin: [64.75, 65.2], p0: 65.2, end: 67.077, fold: [67.0, 68.2], rec0: 121 * 1001 / 24000}, dur: 70.8};   /* rec0: where the line starts in the finished cut, seconds */
/* The times above are as first written. Since then (Dec 18): the footage starts at 0.7 s and plays 3.515 s ("I just made the UltraHacker nine thousand and hit go",
   his pick; it was 1.8 s and 5.2 s, then 4 s, 2.4 s, 1.6 s), so everything after it happens 2.785 s sooner; "Understand the shape" is a second shorter; and "Take out the obvious"
   (b3 to b4) runs a quarter faster. This block moves every later time to where it now is */
{ const S1 = 7 - K.play[1], E1 = 1.7, S2 = 2.8, A = 16.5 - S1 - E1 - S2, B = 27.8 - S1 - E1 - S2, F = .8;   /* E1: step 1 lost its run across (Dec 18, 6:59 pm); S2: step 2 is 4.2 s, its numbers 0.6 s apart (his pick, 10:10 pm) */
  const mv = v => { if(v < 6.9) return v; let x = v - S1 - (v >= 9.5 ? E1 : 0) - (v >= 16.5 ? S2 : 0); if(x > B) x -= (B - A) * (1 - F); else if(x > A) x = A + (x - A) * F; return +x.toFixed(3); };
  const sh = v => Array.isArray(v) ? v.map(sh) : v && typeof v === 'object' ? (Object.keys(v).forEach(k => v[k] = sh(v[k])), v) : typeof v === 'number' ? mv(v) : v;
  Object.keys(K).forEach(k => { if(k !== 'play') K[k] = sh(K[k]); }); }
/* "Take out the obvious", his pick (Dec 18): the timeline closes up while each group is in the air and finishes closing just as the last piece
   drops into the bin; the next group follows sooner. Everything after the step moves earlier by what that saves */
{ const end = K.st[2].close[1]; let a = K.st[0].lift[0];
  const st = K.st.map(q => { const L = q.lift[1] - q.lift[0], F = q.fly[1] - q.fly[0], f0 = a + L + (q.fly[0] - q.lift[1]), f1 = f0 + F,
    r = {lift: [a, a + L], fly: [f0, f1], close: [f0 + .1, f1], word: [f1 - (q.fly[1] - q.word[0]), f1 - (q.fly[1] - q.word[1])]}; a = r.word[1] + .12; return r; });
  const D = +(end - st[2].word[1]).toFixed(3), sh = v => Array.isArray(v) ? v.map(sh) : v && typeof v === 'object' ? (Object.keys(v).forEach(k => v[k] = sh(v[k])), v) : typeof v === 'number' && v > end ? +(v - D).toFixed(3) : v;
  Object.keys(K).forEach(k => { if(k !== 'st' && k !== 'play') K[k] = sh(K[k]); }); K.st = st; }
/* into "Reorder clips" (his note, Dec 18): the timeline grows and moves up while the bin shrinks away, as one move, and the title changes with it */
{ const b4 = K.b4, D = +(b4 - K.binOut[0]).toFixed(3), sh = v => Array.isArray(v) ? v.map(sh) : v && typeof v === 'object' ? (Object.keys(v).forEach(k => v[k] = sh(v[k])), v) : typeof v === 'number' && v >= b4 ? +(v - D).toFixed(3) : v;
  Object.keys(K).forEach(k => { if(k !== 'play') K[k] = sh(K[k]); }); }
/* the cutting itself runs a little quicker (his note, Dec 18): the five playhead runs are squeezed into 85% of their time and everything after them
   moves earlier. The little guy's speed is untouched, so he falls a little further behind */
{ const a = K.ps[0][0], e = K.ps[4][1], F = .85, D = +((e - a) * (1 - F)).toFixed(3), sh = v => Array.isArray(v) ? v.map(sh) : v && typeof v === 'object' ? (Object.keys(v).forEach(k => v[k] = sh(v[k])), v) : typeof v === 'number' && v > e ? +(v - D).toFixed(3) : v;
  Object.keys(K).forEach(k => { if(k !== 'play' && k !== 'ps') K[k] = sh(K[k]); }); K.ps = K.ps.map(q => q.map(v => +(a + (v - a) * F).toFixed(3))); }
const WORDS = ['bloopers', 'mistakes', 'tangents'];
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, ph = (t, q) => cl((t - q[0]) / (q[1] - q[0]));
const eio = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, eout = t => 1 - Math.pow(1 - t, 3), ein = t => t * t * t, eback = t => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);
const mmss = s => { const r = Math.round(s); return Math.floor(r / 60) + ':' + String(r % 60).padStart(2, '0'); };
/* beat 1: Nate's frame rests just over the timeline. The playhead takes off, runs along under the frame's bottom edge and hooks its bottom-right corner;
   from then on the corner is held to the playhead's tip by a short, stiff, invisible link, so the frame is tugged along behind it, swinging and leaning back
   with the pull, and is then drawn into the playhead. Worked out once in small steps (cqw, seconds) so any moment can be drawn */
const FW = 30, FH = FW * 9 / 16, YP = 42, GAP = 1.4;
const headAt = t => START + cl(t - K.play[0], 0, K.fold[1] - K.play[0]);   /* the playhead keeps real time under the frame until the frame has gone */
const HEAD = ['Watch the raw footage', 'Understand the shape of the argument', 'Take out the obvious', 'Reorder clips', 'Then you get truly aggressive (AKA cut like crazy)', 'Clean audio', 'Style picture', 'And you end up with the edited cut, ready for graphics'];

/* ================= "cut like crazy": Question 1 through five of his saved cuts =================
   Each atom is a stretch of the recording [start s into the answer, length s, bits]. The bits say which cuts it is in:
   the cut locked in Take Sifter, joins round 7, round 9 (lines put back), round 17, round 20, and the one sent to Nate.
   They are in timeline order. Each run of the playhead goes from one cut to the next. */
const AT = [[14.7,5.06,63],[19.76,0.34,56],[20.1,0.62,24],[20.72,0.28,30],[21.0,0.18,62],[21.18,0.88,63],[22.05,0.42,32],[22.47,1.08,63],[23.55,0.45,62],[73.27,1.21,31],[76.2,0.2,32],[76.4,1.21,62],[77.61,2.71,32],[80.32,4.25,63],[84.57,0.75,32],[85.32,3.71,63],[89.03,0.29,62],[131.8,0.15,32],[131.95,9.93,63],[141.88,0.42,56],[142.3,1.46,56],[143.76,0.5,32],[144.26,1.24,56],[265.13,6.42,12],[271.55,0.42,30],[271.97,3.0,63],[274.97,0.42,32],[275.39,1.84,63],[277.22,0.29,32],[277.51,2.13,63],[279.64,0.21,62],[279.85,0.33,32],[280.18,0.38,56],[280.56,2.21,63],[282.77,0.5,32],[283.27,1.25,63],[284.52,4.88,56],[308.38,0.32,30],[308.7,0.18,62],[308.88,3.42,63],[312.3,0.17,62],[312.47,1.04,63],[313.51,0.17,62],[313.68,2.42,63],[316.09,0.81,32],[116.5,0.19,60],[116.69,3.63,62],[120.32,0.75,56],[121.07,3.88,32],[124.95,0.5,56],[125.45,0.54,32],[125.99,0.5,56],[126.49,2.84,62],[345.54,3.46,8],[349.38,4.46,8],[354.13,2.84,8],[216.0,0.16,32],[216.16,1.08,63],[217.25,0.46,32],[217.7,2.67,63],[220.37,0.17,62],[220.54,3.0,63],[223.54,0.66,32],[399.76,1.5,62],[401.26,0.96,63],[402.22,0.21,56],[402.43,1.67,63],[404.1,0.29,62],[404.39,3.17,63],[407.56,0.17,62],[408.85,4.55,15],[413.4,2.59,14],[421.62,0.21,44],[421.83,1.5,61],[423.33,0.75,32],[424.08,0.5,61],[415.99,1.04,15],[417.03,0.58,8],[417.61,1.75,15],[419.36,0.17,11],[419.53,2.09,8],[424.58,4.32,63],[428.9,0.43,30]].map(([a, d, bits], i) => ({a, d, bits, i, ev: [], u: {}}));
const has = (o, k) => (o.bits >> (5 - k)) & 1;
AT.forEach(o => { const m = o.a + o.d / 2, s = BL.find(s => s.a <= m && m < s.b); o.part = s ? s.part : -1; o.bl = s && s.out === 0 ? s.i : -1; });
AT.forEach((o, n) => { if(o.part >= 0) return; const pv = AT[n - 1], nx = AT[n + 1]; o.part = pv && Math.abs(pv.a + pv.d - o.a) < .06 && pv.part >= 0 ? pv.part : nx && nx.part >= 0 ? nx.part : 0; });
const gapB = (p, q) => Math.abs(p.a + p.d - q.a) < .06 && !(p.bl >= 0 && q.bl >= 0 && p.bl !== q.bl) ? 0 : G;
const still = k => { let sum = 0, gaps = 0, prev = null; AT.forEach(o => { if(!has(o, k)) return; if(prev) gaps += gapB(prev, o); sum += o.d; prev = o; }); return {sum, gaps}; };
const STILL = [0, 1, 2, 3, 4, 5].map(still), SA = (SW - STILL[0].gaps) / STILL[0].sum, SB = (SW - STILL[2].gaps) / STILL[2].sum;
const REAL = [total(3), 87.0, 117.2, 92.7, 84.0, 69.0];   /* the real length of each of those cuts, seconds */
const UT = K.ps.map((q, k) => { const un = AT.filter(o => has(o, k) || has(o, k + 1)), tot = un.reduce((a, o) => a + o.d, 0); let c = 0;
  un.forEach(o => { o.u[k] = c; if(has(o, k) !== has(o, k + 1)) o.ev.push({k, c}); c += o.d; }); un.forEach(o => o.ev.forEach(e => { if(e.k === k){ e.te = lerp(q[0], q[1], e.c / tot); e.dir = has(o, k + 1) ? 1 : -1; } })); return tot; });
const atomAt = (o, t) => { let p = has(o, 0), mode = 0, q = 1; for(const e of o.ev){ if(t < e.te) break; if(e.dir > 0){ q = cl((t - e.te) / .34); p = eout(q); mode = q < 1 ? 1 : 0; } else { q = cl((t - e.te) / .2); p = 1 - eout(q); mode = -1; } } return {p, mode, q}; };
const lay = t => { const S = lerp(SA, SB, eio(ph(t, K.prep5))), v = []; let x = 0, prev = null, sum = 0;
  for(const o of AT){ const s = atomAt(o, t); if(s.p <= 0) continue; if(prev) x += gapB(prev, o); const w = o.d * S * s.p; v.push({o, x, w, p: s.p, mode: s.mode, q: s.q}); x += w; sum += o.d * s.p; prev = o; }
  const x0 = 50 - x / 2; v.forEach(e => e.x += x0); return {v, x0, w: x, sum}; };
AT.forEach(o => o.ev.forEach(e => { if(e.dir < 0){ const it = lay(e.te - 1e-4).v.find(z => z.o === o); e.x = it ? it.x : 50; e.w = it ? it.w : 0; } }));
const rnd = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
/* every cut piece is thrown: up, then down under gravity (cqw and seconds). Where and when each comes down is known ahead */
const Y5 = 31, GND = 51.6, RIMY = GND - 8.55, GRAV = 94;
const SCR = []; AT.forEach(o => o.ev.forEach(e => { if(e.dir > 0) return; const heavy = cl(e.w / 6); e.o = o; e.vy = -(lerp(38, 27, heavy) + 12 * rnd(o.i * 7 + e.k)); e.vx = (rnd(o.i * 13 + e.k + 3) - .35) * 16; e.spin = (rnd(o.i * 5 + 1) - .5) * lerp(9, 2.5, heavy);
  const fall = d => (-e.vy + Math.sqrt(e.vy * e.vy + 2 * GRAV * d)) / GRAV; e.al = fall(RIMY - Y5 - BH / 2); e.ag = fall(GND - .7 - Y5 - BH / 2); e.tl = e.te + e.al; e.xl = e.x + e.w / 2 + e.vx * e.al; SCR.push(e); }));
SCR.sort((a, b) => a.tl - b.tl);
/* the little guy with the little bin: he runs for wherever the next piece he can see is coming down. He is much slower than the cutting, so he is always behind.
   His path is worked out once, in small steps, so any moment can be drawn */
const VG = 42;   /* his top speed, cqw a second: the cuts cross the stage at 60 to 90 */
const GUY = (() => { const dt = 1 / 120, t0 = K.prep5[0], n = Math.ceil((K.dur - t0) / dt) + 2, xs = new Float32Array(n), vs = new Float32Array(n), lastTl = SCR[SCR.length - 1].tl; let x = -9, v = 0, si = 0, dir = 1;
  for(let i = 0; i < n; i++){ const t = t0 + i * dt; xs[i] = x; vs[i] = v;
    while(si < SCR.length && SCR[si].tl < t){ SCR[si].caught = Math.abs(x - SCR[si].xl) < 2.3; SCR[si].bx = x; si++; }
    const fin = t > K.ps[4][1]; let tx = x; const nx = SCR.find((e, j) => j >= si && e.te <= t + .12 && (!fin || e.xl > x - 1.5));   /* after the last run he only looks ahead of him (his note, Dec 18) */   /* always the next one down, however far off it is */
    if(nx) tx = nx.xl + 3 * Math.sin((nx.tl - t) * 9);   /* waiting under a piece he shuffles from foot to foot, and is under it as it lands */
    else if(fin) tx = 116; else if(t < K.ps[0][0]) tx = lay(t).x0 + 2;
    else { const f = SCR[si]; if(f && Math.abs(f.xl - x) > 8) dir = f.xl > x ? 1 : -1; if(x > 90) dir = -1; if(x < 10) dir = 1; tx = x + dir * 14; }   /* nothing in the air: he keeps scurrying, towards where the next piece will come down and on past it */
    const acc = cl(60 * (tx - x) - 12 * v, -170, 170); v = cl(v + acc * dt, -VG, VG); x += v * dt; }
  return {t0, dt, n, xs, vs, at: t => { const f = cl((t - t0) / dt, 0, n - 1.001), i = Math.floor(f), u = f - i; return [lerp(xs[i], xs[i + 1], u), lerp(vs[i], vs[i + 1], u)]; }}; })();

/* "cut like crazy" ends a moment after the little guy has run off (his note, Dec 18); everything after it moves earlier by the wait that saves */
{ let off = K.b6; for(let t = K.ps[4][1]; t < K.b6; t += .02){ const x = GUY.at(t)[0]; if(x < -8 || x > 108){ off = t; break; } }
  const b6 = K.b6, down = Math.max(...SCR.map(e => e.te + (e.caught ? e.al : e.ag + .32))), D = +Math.max(0, b6 - Math.max(off + .35, down + .1)).toFixed(3),   /* and not before the last piece has landed and gone */ sh = v => Array.isArray(v) ? v.map(sh) : v && typeof v === 'object' ? (Object.keys(v).forEach(k => v[k] = sh(v[k])), v) : typeof v === 'number' && v >= b6 ? +(v - D).toFixed(3) : v;
  Object.keys(K).forEach(k => { if(k !== 'play') K[k] = sh(K[k]); }); }

/* ================= "Clean and style": the cut sent to Nate, piece by piece =================
   FIN: the 33 pieces of q1_final2 in order [start s into the answer, length s, punch-in size, crop corner if set].
   PCS lays them over the blocks step 5 ends on. join: 'cut' = a gap already showing; 'trim' = a cut too small to have been drawn; 'punch' = the picture changes size there, nothing removed */
const FIN = [[14.71,5.05,1.1],[21.18,0.88,1.0],[22.55,1.0,1.0],[73.31,1.17,1.1],[80.44,4.13,1.0],[85.45,3.59,1.1],[131.99,3.59,1.0],[135.58,1.54,1.25],[137.17,3.67,1.25],[140.84,1.04,1.5,[480,179]],[272.05,0.92,1.0],[273.09,1.88,1.0],[275.43,1.79,1.0],[277.56,2.09,1.1],[280.56,2.21,1.0],[283.27,1.29,1.0],[308.88,3.42,1.1],[312.47,1.04,1.1],[313.68,2.42,1.0],[216.16,1.08,1.1],[217.7,2.67,1.1],[220.54,3.0,1.1],[401.26,0.96,1.0],[402.43,1.67,1.0],[404.39,1.96,1.0],[406.48,1.08,1.0],[408.9,4.5,1.1],[421.91,1.42,1.0],[424.08,0.5,1.0],[415.99,0.54,1.0],[416.53,0.5,1.9,[792,275]],[417.61,1.92,1.1],[424.58,4.46,1.25]];
const VIV = ['#ffd21a', '#ff6410', '#0fcbb3', '#e62a7e'];
const PCS = (() => { const runs = []; let run = null;
  lay(K.b6).v.forEach(e => { if(run && run.part === e.o.part && Math.abs(run.x + run.w - e.x) < .01){ run.w += e.w; run.b = e.o.a + e.o.d; } else { run = {x: e.x, w: e.w, part: e.o.part, a: e.o.a, b: e.o.a + e.o.d}; runs.push(run); } });
  const out = []; let fi = 0;
  runs.forEach(r => { const mine = []; while(fi < FIN.length){ const m = FIN[fi][0] + FIN[fi][1] / 2; if(m >= r.a - .2 && m <= r.b + .2){ mine.push(FIN[fi]); fi++; } else break; }
    const tot = mine.reduce((a, f) => a + f[1], 0) || 1;
    (mine.length ? mine : [[r.a, r.b - r.a, 1]]).forEach((f, k) => { const pv = mine[k - 1]; out.push({w: r.w * (mine.length ? f[1] / tot : 1), part: r.part, a: f[0], d: f[1], zoom: f[2], join: !k ? 'cut' : Math.abs(pv[0] + pv[1] - f[0]) < .02 ? 'punch' : 'trim'}); }); });
  let c = 0; const tot = out.reduce((a, p) => a + p.w, 0); out.forEach((p, i) => { p.i = i; p.f = c / tot; c += p.w; }); return out; })();
/* the join the close-up goes to: a cut between two pieces of the same part, both wide enough, nearest the middle */
const JX = (() => { let best = 1, bd = 9; PCS.forEach((p, i) => { if(!i || p.join !== 'cut') return; const q = PCS[i - 1]; if(q.part !== p.part || q.w < 1.2 || p.w < 1.2) return; const d = Math.abs(p.f - .5); if(d < bd){ bd = d; best = i; } }); return best; })();
const PB = PCS.findIndex(p => Math.abs(p.a - 424.08) < .05), PCLIP = [12, 25, 37, 83].map(f => f * 1001 / 24000), CROP = [.458 * (1 - 1 / 1.9), .283 * (1 - 1 / 1.9), 1 / 1.9];   /* the four pieces the punch-in clip plays through and when each ends in the clip; the 1.9 punch's crop as left, top, size (fractions of the frame) */
const styT = p => K.sty[0] + p.f * 1.1;   /* when the style sweep reaches a piece */
/* the few punch-ins shown as small previews when the style wave passes: which piece (by its start), which quarter of minis.mp4, its real size and crop origin */
const MINIS = [[14.71, 0, 1.1, .5, .5], [140.84, 1, 1.5, .5, .331], [217.7, 2, 1.1, .5, .5], [424.58, 3, 1.25, .5, .5]].map(([a, q, zm, ox, oy]) => ({i: PCS.findIndex(p => Math.abs(p.a - a) < .05), q, zm, ox, oy}));
PCS.forEach(p => { p.mini = MINIS.some(m => m.i === p.i); });
const JF = PCS.filter((p, i) => i && p.join !== 'punch').map(p => p.f), JF0 = JF[0], JF1 = JF[JF.length - 1];   /* first and last cut along the timeline */
PCS.forEach((p, i) => { p.th = i === JX ? K.pc.seal[0] : i === PB + 2 ? K.zb.rel : p.join === 'punch' ? styT(p) : lerp(K.pc.run[0], K.pc.run[1], (p.f - JF0) / (JF1 - JF0)) + .14; });
/* the punched-in pieces that get no preview take their marks afterwards, one after another */
{ let r = 0; PCS.forEach(p => { if(p.zoom > 1){ p.mt = p.mini ? styT(p) + .85 : K.sty[0] + 2.15 + .055 * r++; } }); }
const ZA = 9, ZB = 20;

const lay6 = t => { const xs = [], hs = []; let x = 0; PCS.forEach((p, i) => { const h = i ? eio(cl((t - p.th) / (i === JX ? K.pc.seal[1] - K.pc.seal[0] : .3))) : 0; if(i && p.join === 'cut') x += G * (1 - h); xs.push(x); hs.push(h); x += p.w; }); const x0 = 50 - x / 2; return {xs: xs.map(v => v + x0), hs, x0, w: x}; };
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), mix = (a, b, u) => { const p = hex(a), q = hex(b); return `rgb(${p.map((v, i) => Math.round(lerp(v, q[i], u))).join(',')})`; };
const wav = st => (.3 + .7 * rnd(Math.floor(st / .07))) * (.45 + .55 * Math.abs(Math.sin(st * 2.1)));

/* ================= the little card: what plays in the "Recent" row. Question 1's timeline; no footage, no words, no sound =================
   It opens from the finished bar back out to the raw recording, the bin takes bloopers, mistakes and tangents, two clips hop into place,
   and it gathers to the middle as the finished bar again, which is also where the opened page ends. */
function runCard(cv){ const STEP = 1.2, CUT = 1.05;   /* rounds 1.2 s apart; the row closes while the pieces are in the air (his pick, Dec 18) */ const g = cv.getContext('2d'); let W = 0, Hc = 0, U = 1, t = 0, last = 0, raf = 0, hatch = null, seen = true;
  const X0c = 7, SWc = 86, Sc = SWc / SPAN, BHc = 6, RAWc = {}; BL.forEach(s => RAWc[s.i] = [X0c + s.a * Sc, Math.max(.3, s.d * Sc - .12)]);
  const D1 = mid(closed(1, Sc)), D2 = mid(closed(2, Sc)), D3 = mid(closed(3, Sc)), SBc = (SWc * .66 - 11 * G) / total(3), BAR = mid(closed(3, SBc, inArg)), LAY = [RAWc, D1, D2, D3];
  const BAR0 = (() => { const L = {}; let c = 0; inArg.forEach(s => { L[s.i] = [c, s.d * SBc]; c += s.d * SBc; }); Object.keys(L).forEach(k => L[k][0] += 50 - c / 2); return L; })();   /* the bar with no gaps */
  const CK = {open: [0, .9], bin: [.9, 1.3], st: [0, 1, 2].map(k => { const t0 = 1.4 + k * STEP; return {lift: [t0, t0 + .45], fly: [t0 + .4, t0 + 1.1], close: [t0 + .5, t0 + 1.1]}; }), binOut: [6.0 - CUT, 6.4 - CUT], grow: [6.3 - CUT, 7.3 - CUT], hop: [6.5 - CUT, 7.3 - CUT], seal: [7.3 - CUT, 8.0 - CUT], dur: 10.4 - CUT};
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches, first = inArg[0].i, lastI = inArg[inArg.length - 1].i;
  const fit = () => { const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); W = r.width; Hc = r.height; U = W / 100; cv.width = Math.round(W * d); cv.height = Math.round(Hc * d); g.setTransform(d, 0, 0, d, 0, 0);
    const p = document.createElement('canvas'); p.width = p.height = 12; const c = p.getContext('2d'); c.fillStyle = '#e6e6ea'; c.fillRect(0, 0, 12, 12); c.strokeStyle = '#b4b4ba'; c.lineWidth = 2.2; for(let i = -12; i < 24; i += 6){ c.beginPath(); c.moveTo(i, 12); c.lineTo(i + 12, 0); c.stroke(); } hatch = g.createPattern(p, 'repeat'); };
  const BX = 50, BT = 18.6, BW = 6.6, BB = 4.3, BHt = 6.3, RY = 1.0;
  const bin = (front, sc, gulp, held) => { if(sc <= 0) return; g.save(); g.translate(BX * U, (BT + BHt) * U); g.scale(sc * (1 + .07 * gulp), sc * (1 - .1 * gulp)); g.translate(-BX * U, -(BT + BHt) * U);
    const by = BT + BHt - .55, side = d => { g.bezierCurveTo((BX + d * (BW / 2 - .05)) * U, (BT + BHt * .55) * U, (BX + d * (BB / 2 + .25)) * U, (by - .2) * U, (BX + d * BB / 2) * U, by * U); };
    const body = () => { g.beginPath(); g.ellipse(BX * U, BT * U, BW / 2 * U, RY * U, 0, 0, Math.PI); g.bezierCurveTo((BX - BW / 2 + .05) * U, (BT + BHt * .55) * U, (BX - BB / 2 - .25) * U, (by - .2) * U, (BX - BB / 2) * U, by * U);
      g.ellipse(BX * U, by * U, BB / 2 * U, .7 * U, 0, Math.PI, 0, true); g.bezierCurveTo((BX + BB / 2 + .25) * U, (by - .2) * U, (BX + BW / 2 - .05) * U, (BT + BHt * .55) * U, (BX + BW / 2) * U, BT * U); g.closePath(); };
    const mesh = (alpha, shift) => { g.save(); body(); g.clip(); g.lineWidth = Math.max(.6, .15 * U); g.strokeStyle = `rgba(122,128,138,${alpha})`; const st = .92 * U, x0 = (BX - BW) * U + shift * st, y0 = (BT - 1.5) * U, y1 = (BT + BHt + 1) * U, h = y1 - y0;
      for(let x = x0; x < (BX + BW) * U; x += st){ g.beginPath(); g.moveTo(x, y0); g.lineTo(x + h * .6, y1); g.moveTo(x + h * .6, y0); g.lineTo(x, y1); g.stroke(); } g.restore(); };
    if(!front){ if(!held){ g.beginPath(); g.ellipse(BX * U, (BT + BHt + .35) * U, BB * .72 * U, .62 * U, 0, 0, 7); g.fillStyle = 'rgba(28,28,30,.08)'; g.fill(); }
      body(); g.fillStyle = 'rgba(214,218,224,.36)'; g.fill(); mesh(.28, .5);
      g.beginPath(); g.ellipse(BX * U, BT * U, BW / 2 * U, RY * U, 0, Math.PI, 2 * Math.PI); g.lineWidth = .62 * U; g.lineCap = 'round'; g.strokeStyle = '#a9aeb7'; g.stroke(); }
    else { mesh(.6, 0); const gl = g.createLinearGradient((BX - BW / 2) * U, 0, (BX + BW / 2) * U, 0); gl.addColorStop(0, 'rgba(255,255,255,0)'); gl.addColorStop(.28, 'rgba(255,255,255,.4)'); gl.addColorStop(.46, 'rgba(255,255,255,0)'); body(); g.fillStyle = gl; g.fill();
      g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo((BX - BW / 2) * U, BT * U); g.bezierCurveTo((BX - BW / 2 + .05) * U, (BT + BHt * .55) * U, (BX - BB / 2 - .25) * U, (by - .2) * U, (BX - BB / 2) * U, by * U);
      g.ellipse(BX * U, by * U, BB / 2 * U, .7 * U, 0, Math.PI, 0, true); g.bezierCurveTo((BX + BB / 2 + .25) * U, (by - .2) * U, (BX + BW / 2 - .05) * U, (BT + BHt * .55) * U, (BX + BW / 2) * U, BT * U); g.lineWidth = .42 * U; g.strokeStyle = '#959aa3'; g.stroke();
      g.beginPath(); g.ellipse(BX * U, BT * U, BW / 2 * U, RY * U, 0, 0, Math.PI); g.lineWidth = .95 * U; g.strokeStyle = '#8b9099'; g.stroke();
      g.beginPath(); g.ellipse(BX * U, (BT - .12) * U, (BW / 2 - .1) * U, (RY - .1) * U, 0, .25, 1.15); g.lineWidth = .3 * U; g.strokeStyle = 'rgba(255,255,255,.75)'; g.stroke(); }
    g.restore(); };
  const frame = () => { g.clearRect(0, 0, W, Hc); const cy = Hc / U / 2, op = eio(ph(t, CK.open)), grow = eio(ph(t, CK.grow)), row = cy - BHc / 2 + 4.6 * op * (1 - grow), viv = Math.max(1 - eio(ph(t, [0, .5])), eio(ph(t, CK.seal))), hop = ph(t, CK.hop);
    const binTop = row - 12.2, binS = eback(ph(t, CK.bin)) * (1 - ein(ph(t, CK.binOut))); let gulp = 0; CK.st.forEach(q => { const gq = cl((t - q.fly[1] + .25) / .45); if(gq > 0 && gq < 1) gulp = Math.max(gulp, Math.sin(gq * Math.PI)); });
    const drawBin = front => { if(binS <= 0) return; g.save(); g.translate(0, (binTop - BT) * U); g.translate(BX * U, (BT + BHt) * U); g.scale(.82, .82); g.translate(-BX * U, -(BT + BHt) * U); bin(front, binS, gulp); g.restore(); };
    drawBin(false);
    BL.forEach(s => { let x, w, y = row, alpha = 1, sc = 1;
      if(s.out){ const born = cl((t - (.12 + s.a / SPAN * .45)) / .4); if(born <= 0) return; [x, w] = RAWc[s.i]; alpha = born;
        CK.st.forEach((q, k) => { if(s.out <= k + 1) return; const c = LAY[k + 1]; if(!c[s.i] || t < q.close[0]) return; const pc = eio(ph(t, q.close)); x = lerp(LAY[k][s.i][0], c[s.i][0], pc); w = lerp(LAY[k][s.i][1], c[s.i][1], pc); });
        const q = CK.st[s.out - 1], dl = (x - X0c) / SWc * .4, up = eout(cl((ph(t, q.lift) - dl) / .6)), fl = eio(cl((ph(t, q.fly) - dl) / .6)); if(fl >= 1) return; y = row - 4.2 * up;
        if(fl > 0){ const tx = 50 - w * .12, ty = binTop + 1.6, mx = lerp(x, tx, .55), my = binTop - 6, u = fl; x = (1 - u) * (1 - u) * x + 2 * u * (1 - u) * mx + u * u * tx; y = (1 - u) * (1 - u) * y + 2 * u * (1 - u) * my + u * u * ty; sc = 1 - .8 * u; alpha *= 1 - cl((u - .9) / .1); } }
      else { const b0 = BAR0[s.i], b1 = BAR[s.i]; [x, w] = [lerp(b0[0], RAWc[s.i][0], op), lerp(b0[1], RAWc[s.i][1], op)];
        CK.st.forEach((q, k) => { if(t < q.close[0]) return; const pc = eio(ph(t, q.close)); x = lerp(LAY[k][s.i][0], LAY[k + 1][s.i][0], pc); w = lerp(LAY[k][s.i][1], LAY[k + 1][s.i][1], pc); });
        if(t >= CK.grow[0]){ const sv = eio(ph(t, CK.seal)), tx = lerp(b1[0], b0[0], sv), tw = lerp(b1[1], b0[1], sv), mv = movers.has(s.i); x = lerp(D3[s.i][0], tx, mv ? eio(hop) : grow); w = lerp(D3[s.i][1], tw, grow); if(mv) y = row - BHc * 1.2 * Math.sin(hop * Math.PI); } }
      const inner = .8 * (1 - (s.out ? 0 : viv)), rl = !s.out && s.i !== first ? inner : .8, rr2 = !s.out && s.i !== lastI ? inner : .8, ww = w * sc, hh = BHc * sc, xx = x + w * (1 - sc) / 2, yy = y + BHc * (1 - sc) / 2, R = [rl, rr2, rr2, rl].map(r => Math.min(r * sc * U, ww * U / 2, hh * U / 2));
      g.globalAlpha = alpha; g.beginPath(); if(g.roundRect) g.roundRect(xx * U, yy * U, ww * U + (!s.out && viv > .98 && s.i !== lastI ? .7 : 0), hh * U, R); else g.rect(xx * U, yy * U, ww * U, hh * U); g.fillStyle = s.part < 0 ? hatch : mix(COL[s.part], VIV[s.part], s.out ? 0 : viv); g.fill(); g.globalAlpha = 1; });
    drawBin(true); };
  const loop = now => { if(seen){ t += Math.min(.1, (now - last) / 1000); if(t >= CK.dur) t = 0; frame(); } last = now; raf = requestAnimationFrame(loop); };
  fit(); const ro = new ResizeObserver(() => { fit(); frame(); }); ro.observe(cv); const io = new IntersectionObserver(es => { seen = es[0].isIntersecting; }); io.observe(cv);
  if(still){ t = CK.dur - .5; frame(); } else { last = performance.now(); raf = requestAnimationFrame(loop); }
  cv.__seek = v => { t = v; frame(); };   /* for checking a moment by screenshot */
  return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); }; }

function runPanel(root, opts){
  const el = root.querySelector('.pn'), cv = el.querySelector('canvas'), g = cv.getContext('2d'), vid = el.querySelector('video'), pvw = el.querySelector('.pv'), pv = pvw.querySelector('video'), cb = pvw.querySelector('.cb'), cur = el.querySelector('.cur'), ring = cur.querySelector('b'), mn = el.querySelector('.mn'), sb = el.querySelector('.sb'), fvw = el.querySelector('.fv'), fv = fvw.querySelector('video'), hd = el.querySelector('.hd'), dash = [...el.querySelectorAll('.dash i')];
  const pp = root.querySelector('.pp'), sk = root.querySelector('.sk'), tl = root.querySelector('.tl'), T0 = opts.from || 0, T1 = opts.to || K.dur;
  const rowT = i => K.b2 + .3 + i * .6, partT = p => rowT(p) + .8;   /* Dec 18, 6:59 pm: each number is tossed up from the recording, and as it lands (0.82 s later) every piece of that part takes its colour and number at once */
  const ST = K.st, BO = K.binOut, still = !opts.play && matchMedia('(prefers-reduced-motion:reduce)').matches;   /* still: Reduce Motion is on and nobody has asked to play ({play: true}) */
  const HOP = NAMES.map((_, i) => { const b = BL.find(s => s.part === i); return RAW[b.i][0] + RAW[b.i][1] / 2; });   /* where each part first turns up in the recording */
  let hdT = 0, W = 0, U = 1, t = T0, tc = T0, playing = !still, last = 0, raf = 0, beat = -1, hatch = null;
  /* ---- stepping by hand (his picks in the animation-cards chat, Dec 18): each dash is a button that replays its step; a tap on the left third goes back, the rest goes on ---- */
  const STARTS = [0, K.b2, K.b3, K.b4, K.b5, K.b6, K.b7, K.b8], step = () => Math.max(0, beat), into = () => tc - STARTS[step()];
  const seek = i => { i = Math.max(0, Math.min(7, i)); held = false; tc = still ? (i < 7 ? STARTS[i + 1] : K.dur) - .06 : STARTS[i]; snd.sync(); };
  let layNav = () => {}, navOff = () => {};
  if(opts.nav){ const row = el.querySelector('.dash'), box = el.querySelector('.dbt'), btns = [...box.children], fl = el.querySelector('.nvf.l'), fr = el.querySelector('.nvf.r'); let dn = null;
    el.classList.add('nav'); el.tabIndex = 0; el.setAttribute('role', 'group'); el.setAttribute('aria-label', 'The animation, in eight steps. Left and right arrows move between them.');
    /* each dash's button covers the dash and half the gap either side, 44 px tall under a finger and 30 under a mouse */
    layNav = () => { const pr = el.getBoundingClientRect(), k = el.offsetWidth / (pr.width || 1), tall = matchMedia('(pointer:coarse)').matches ? 44 : 30, R = dash.map(d => d.getBoundingClientRect());
      R.forEach((r, i) => { const gap = R[1] ? R[1].left - R[0].right : 0, x0 = i ? (R[i - 1].right + r.left) / 2 : r.left - gap / 2, x1 = R[i + 1] ? (r.right + R[i + 1].left) / 2 : r.right + gap / 2, b = btns[i].style;
        b.left = (x0 - pr.left) * k + 'px'; b.width = (x1 - x0) * k + 'px'; b.top = ((r.top + r.bottom) / 2 - pr.top) * k - tall / 2 + 'px'; b.height = tall + 'px'; }); };
    const flash = a => { a.classList.remove('go'); void a.offsetWidth; a.classList.add('go'); };
    const back = () => { const i = step(); seek(into() > 1.2 || i === 0 ? i : i - 1); flash(fl); }, fwd = () => { const i = step(); seek(i >= 7 ? 0 : i + 1); flash(fr); };   /* back: to this step's start if it is more than 1.2 s in, else to the step before */
    btns.forEach((b, i) => { b.setAttribute('aria-label', `Replay step ${i + 1}: ${HEAD[i]}`); b.onclick = e => { e.stopPropagation(); seek(i); }; b.onpointerenter = () => dash[i].classList.add('hov'); b.onpointerleave = () => dash[i].classList.remove('hov'); });
    /* not a step: a tap on a link or button, within 10 px of the sound button, in the dashes' band, or a press that moved more than 10 px (a drag, a scroll, a pull on a sheet) */
    const quiet = e => { if(e.target.closest('a,button,input,textarea,select,summary')) return true; if(dn && Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) > 10) return true;
      const q = sb.getBoundingClientRect(); if(e.clientX > q.left - 10 && e.clientX < q.right + 10 && e.clientY > q.top - 10 && e.clientY < q.bottom + 10) return true;
      const d = row.getBoundingClientRect(); return e.clientY > d.top - 22 && e.clientY < d.bottom + 22 && e.clientX > d.left - 10 && e.clientX < d.right + 10; };
    const onDown = e => { dn = [e.clientX, e.clientY]; }, onTap = e => { if(quiet(e)) return; const r = el.getBoundingClientRect(); (e.clientX - r.left < r.width * .34 ? back : fwd)(); };
    const onKey = e => { if(e.key === 'ArrowLeft'){ e.preventDefault(); back(); } else if(e.key === 'ArrowRight'){ e.preventDefault(); fwd(); } };
    el.addEventListener('pointerdown', onDown); el.addEventListener('click', onTap); el.addEventListener('keydown', onKey);
    navOff = () => { el.removeEventListener('pointerdown', onDown); el.removeEventListener('click', onTap); el.removeEventListener('keydown', onKey); }; }
  const fit = () => { const r = {width: el.offsetWidth, height: el.offsetHeight}, d = Math.min(2, devicePixelRatio || 1); if(!r.width) return;   /* the layout size, so a scaled parent changes nothing */
    layNav(); W = r.width; U = W / 100; cv.width = Math.round(W * d); cv.height = Math.round(r.height * d); g.setTransform(d, 0, 0, d, 0, 0);
    const p = document.createElement('canvas'); p.width = p.height = 12; const c = p.getContext('2d'); c.fillStyle = '#e6e6ea'; c.fillRect(0, 0, 12, 12); c.strokeStyle = '#b4b4ba'; c.lineWidth = 2.2; for(let i = -12; i < 24; i += 6){ c.beginPath(); c.moveTo(i, 12); c.lineTo(i + 12, 0); c.stroke(); } hatch = g.createPattern(p, 'repeat'); };
  const rr = (x, y, w, h, r) => { g.beginPath(); const R = Math.min(r * U, w * U / 2, h * U / 2); if(g.roundRect) g.roundRect(x * U, y * U, w * U, h * U, R); else g.rect(x * U, y * U, w * U, h * U); };
  const text = (s, x, y, size, color, align = 'left', weight = 500) => { g.font = `${weight} ${(size * U).toFixed(1)}px Inter, -apple-system, system-ui, sans-serif`; g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(s, x * U, y * U); };
  const block = (s, x, y, w, h, alpha, sy = 1) => { if(alpha <= 0 || w <= 0) return; g.globalAlpha = alpha; const hh = h * sy; rr(x, y + (h - hh), w, hh, .8); g.fillStyle = s.part < 0 ? hatch : COL[s.part]; g.fill();
    if(s.part < 0){ g.lineWidth = 1; g.strokeStyle = '#c9c9ce'; g.stroke(); } else if(w > 2.1 && sy > .8) text(String(s.part + 1), x + w / 2, y + h / 2 + .05, 1.75, '#fff', 'center', 600); g.globalAlpha = 1; };
  /* the wastepaper bin: a small, round-shouldered steel mesh one you can see through. The back half first, then (after whatever is falling in) the front half */
  const BX = 50, BT = 18.6, BW = 6.6, BB = 4.3, BHt = 6.3, RY = 1.0;
  const bin = (front, sc, gulp, held) => { if(sc <= 0) return; g.save(); g.translate(BX * U, (BT + BHt) * U); g.scale(sc * (1 + .07 * gulp), sc * (1 - .1 * gulp)); g.translate(-BX * U, -(BT + BHt) * U);
    const by = BT + BHt - .55, side = d => { g.bezierCurveTo((BX + d * (BW / 2 - .05)) * U, (BT + BHt * .55) * U, (BX + d * (BB / 2 + .25)) * U, (by - .2) * U, (BX + d * BB / 2) * U, by * U); };
    const body = () => { g.beginPath(); g.ellipse(BX * U, BT * U, BW / 2 * U, RY * U, 0, 0, Math.PI); g.bezierCurveTo((BX - BW / 2 + .05) * U, (BT + BHt * .55) * U, (BX - BB / 2 - .25) * U, (by - .2) * U, (BX - BB / 2) * U, by * U);
      g.ellipse(BX * U, by * U, BB / 2 * U, .7 * U, 0, Math.PI, 0, true); g.bezierCurveTo((BX + BB / 2 + .25) * U, (by - .2) * U, (BX + BW / 2 - .05) * U, (BT + BHt * .55) * U, (BX + BW / 2) * U, BT * U); g.closePath(); };
    const mesh = (alpha, shift) => { g.save(); body(); g.clip(); g.lineWidth = Math.max(.6, .15 * U); g.strokeStyle = `rgba(122,128,138,${alpha})`; const st = .92 * U, x0 = (BX - BW) * U + shift * st, y0 = (BT - 1.5) * U, y1 = (BT + BHt + 1) * U, h = y1 - y0;
      for(let x = x0; x < (BX + BW) * U; x += st){ g.beginPath(); g.moveTo(x, y0); g.lineTo(x + h * .6, y1); g.moveTo(x + h * .6, y0); g.lineTo(x, y1); g.stroke(); } g.restore(); };
    if(!front){ if(!held){ g.beginPath(); g.ellipse(BX * U, (BT + BHt + .35) * U, BB * .72 * U, .62 * U, 0, 0, 7); g.fillStyle = 'rgba(28,28,30,.08)'; g.fill(); }
      body(); g.fillStyle = 'rgba(214,218,224,.36)'; g.fill(); mesh(.28, .5);
      g.beginPath(); g.ellipse(BX * U, BT * U, BW / 2 * U, RY * U, 0, Math.PI, 2 * Math.PI); g.lineWidth = .62 * U; g.lineCap = 'round'; g.strokeStyle = '#a9aeb7'; g.stroke(); }
    else { mesh(.6, 0); const gl = g.createLinearGradient((BX - BW / 2) * U, 0, (BX + BW / 2) * U, 0); gl.addColorStop(0, 'rgba(255,255,255,0)'); gl.addColorStop(.28, 'rgba(255,255,255,.4)'); gl.addColorStop(.46, 'rgba(255,255,255,0)'); body(); g.fillStyle = gl; g.fill();
      g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo((BX - BW / 2) * U, BT * U); g.bezierCurveTo((BX - BW / 2 + .05) * U, (BT + BHt * .55) * U, (BX - BB / 2 - .25) * U, (by - .2) * U, (BX - BB / 2) * U, by * U);
      g.ellipse(BX * U, by * U, BB / 2 * U, .7 * U, 0, Math.PI, 0, true); g.bezierCurveTo((BX + BB / 2 + .25) * U, (by - .2) * U, (BX + BW / 2 - .05) * U, (BT + BHt * .55) * U, (BX + BW / 2) * U, BT * U); g.lineWidth = .42 * U; g.strokeStyle = '#959aa3'; g.stroke();
      g.beginPath(); g.ellipse(BX * U, BT * U, BW / 2 * U, RY * U, 0, 0, Math.PI); g.lineWidth = .95 * U; g.strokeStyle = '#8b9099'; g.stroke();
      g.beginPath(); g.ellipse(BX * U, (BT - .12) * U, (BW / 2 - .1) * U, (RY - .1) * U, 0, .25, 1.15); g.lineWidth = .3 * U; g.strokeStyle = 'rgba(255,255,255,.75)'; g.stroke(); }
    g.restore(); };

  /* the little guy, from the side, in the alligator's colours and flat shapes. Drawn facing right in cqw with his feet at the origin */
  const guy = (x, v, gulp) => { const f = v >= 0 ? 1 : -1, sp = Math.abs(v) / VG, p = x * 1.5, run = cl(sp * 4), bob = Math.abs(Math.sin(p)) * .22 * run, C = {body: '#4b4428', dark: '#38331d', belly: '#9a8c5c', keel: '#c8b46a', eye: '#d8962e'};
    const el = (cx, cy, rx, ry, col, rot = 0) => { g.beginPath(); g.ellipse(cx, cy, rx, ry, rot, 0, 7); g.fillStyle = col; g.fill(); }, ln = (x0, y0, x1, y1, w, col) => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.lineWidth = w; g.lineCap = 'round'; g.strokeStyle = col; g.stroke(); };
    g.save(); g.translate(x * U, GND * U); g.scale(f * U, U);
    el(0, .12, 2.2, .3, 'rgba(28,28,30,.09)');
    const leg = (ph0, col) => { const s = Math.sin(p + ph0) * run, c = Math.max(0, Math.cos(p + ph0)) * run, fx = s * 1.05, fy = -.2 - c * .6; ln(.05, -1.35 - bob, fx, fy, .62, col); ln(fx, fy, fx + .55, fy + .05, .5, col); };
    leg(Math.PI, C.dark);
    g.save(); g.translate(0, -bob); g.rotate(.05 + .2 * sp);
    g.beginPath(); g.moveTo(-.45, -2.3); g.quadraticCurveTo(-2.5, -2.0 - sp * 1.0, -3.8, -.55 - sp * 1.5 + Math.sin(p) * .14 * run); g.quadraticCurveTo(-2.1, -.75 - sp * .5, -.15, -.95); g.closePath(); g.fillStyle = C.body; g.fill();
    ln(-.35, -3.5, -.8, -5.5, .42, C.dark);
    el(.05, -2.55, .98, 1.45, C.body); el(.42, -2.4, .46, 1.0, C.belly);
    for(const ky of [-3.35, -2.7, -2.05]){ g.beginPath(); g.moveTo(-.78, ky - .22); g.lineTo(-1.28, ky + .05); g.lineTo(-.82, ky + .25); g.closePath(); g.fillStyle = C.keel; g.fill(); }
    g.save(); g.translate(.2, -4.15); g.rotate(-.5);
    g.save(); g.translate(.3, .16); g.rotate(.26 + .1 * Math.sin(p * 2) * run); g.beginPath(); g.roundRect(0, -.05, 1.7, .32, .16); g.fillStyle = C.dark; g.fill(); g.restore();
    el(0, 0, .78, .66, C.body); g.beginPath(); g.roundRect(.2, -.44, 2.05, .66, .33); g.fillStyle = C.body; g.fill(); el(2.02, -.42, .17, .15, C.body);
    el(.02, -.6, .36, .34, C.body); el(.1, -.66, .21, .21, C.eye); el(.16, -.68, .09, .09, '#120a03'); g.restore();
    /* the little bin, held up over his head */
    g.save(); g.translate(-.1, -5.45); g.rotate(-.1 - .14 * sp + Math.sin(p * 2) * .05 * run); g.scale(.5 / U, .5 / U); g.translate(-BX * U, -(BT + BHt) * U); bin(false, 1, gulp, true); bin(true, 1, gulp, true); g.restore();
    ln(.5, -3.5, .62, -5.5, .42, C.body); g.restore();
    leg(0, C.body); g.restore(); };

  /* a school pencil: yellow body, pink eraser. Drawn about its middle; rho is the direction from its tip to its eraser */
  const pencil = (cx, cy, rho, sc, alpha) => { if(alpha <= 0) return; const Lp = 15 * sc, w = 2.5 * sc, x0 = -Lp / 2, x1 = Lp / 2, cone = 2.7 * sc, er = 1.9 * sc, fe = 1.2 * sc, bl = Lp - cone - er - fe;
    g.save(); g.globalAlpha = alpha; g.translate(cx * U, cy * U); g.rotate(rho); g.scale(U, U);
    g.shadowColor = 'rgba(30,30,40,.24)'; g.shadowBlur = 1.3 * U; g.shadowOffsetY = .55 * U; g.fillStyle = '#f7c62f'; g.fillRect(x0 + cone, -w / 2, bl + fe + er * .6, w); g.shadowColor = 'transparent';
    g.fillStyle = '#fbdb62'; g.fillRect(x0 + cone, -w / 2, bl, w * .3); g.fillStyle = '#e2ab1b'; g.fillRect(x0 + cone, w * .18, bl, w * .32);
    g.fillStyle = '#edcaa2'; g.beginPath(); g.moveTo(x0 + cone + .02, -w / 2); g.lineTo(x0, 0); g.lineTo(x0 + cone + .02, w / 2); g.closePath(); g.fill();
    g.fillStyle = '#34343a'; g.beginPath(); g.moveTo(x0 + cone * .38, -w * .19); g.lineTo(x0, 0); g.lineTo(x0 + cone * .38, w * .19); g.closePath(); g.fill();
    g.fillStyle = '#c7cbd2'; g.fillRect(x1 - er - fe, -w / 2 - .07 * sc, fe, w + .14 * sc); g.fillStyle = '#9ba1aa'; g.fillRect(x1 - er - fe * .75, -w / 2 - .07 * sc, fe * .15, w + .14 * sc); g.fillRect(x1 - er - fe * .38, -w / 2 - .07 * sc, fe * .15, w + .14 * sc);
    g.fillStyle = '#f39ab0'; g.beginPath(); if(g.roundRect) g.roundRect(x1 - er - .03, -w / 2, er + .03, w, [0, w * .42, w * .42, 0]); else g.rect(x1 - er, -w / 2, er, w); g.fill(); g.restore(); };

  /* ---- beats 6 and 7. Clean audio: every cut starts with a burr; a close-up lays a crossfade over one, then every cut gets one.
     Style picture: a close-up plays the real footage, a pointer goes back to one spot and draws a crop, and it plays again with the punch-in; then the punch-ins go on across the cut ---- */
  const step6 = () => { const L = lay6(t), Z = K.zb, a = eio(ph(t, K.za.in)) * (1 - eio(ph(t, K.za.out))), b = eio(ph(t, Z.in)) * (1 - eio(ph(t, Z.out)));
    const jx = L.xs[JX] - G * (1 - L.hs[JX]) / 2, bx = (L.xs[PB] + L.xs[PB + 3] + PCS[PB + 3].w) / 2, F8 = K.fin, f8 = eio(ph(t, F8.in)), fo = eio(ph(t, F8.fold)), CY = 32.4, z = Math.pow(ZA, a) * Math.pow(ZB, b) * lerp(1, .68, fo), cx = lerp(lerp(50, jx, a), bx, b), H = lerp(BH + 6 * a + 2.5 * b, 3.4, fo), yc = lerp(31 + BH / 2 + 9.5 * b + 13 * f8, CY, fo), top = yc - H / 2, sx = x => 50 + (x - cx) * z;
    const P6 = K.pc, xfP = eio(ph(t, P6.seal)), markOut = 1 - eio(ph(t, P6.fade)), erP = ph(t, P6.er);
    /* the card everything folds into at the end (a stand-in: the little card's own design is not settled) */
    const CW = 56, CH = 26; if(fo > 0){ g.save(); g.globalAlpha = fo; g.shadowColor = 'rgba(35,61,56,.16)'; g.shadowBlur = 3 * U; g.shadowOffsetY = 1.2 * U; g.fillStyle = '#fff'; rr(50 - CW / 2, CY - CH / 2, CW, CH, 2.4); g.fill(); g.restore(); }
    /* the pieces */
    PCS.forEach((p, i) => { const X0p = sx(L.xs[i]), W0 = p.w * z; if(X0p > 101 || X0p + W0 < -1) return; const hl = i ? L.hs[i] : 0, hr = i < PCS.length - 1 ? L.hs[i + 1] : 0, nxt = PCS[i + 1];
      const ts = styT(p), v = eio(cl((t - ts) / .4)), pop = 0, mt = p.mt || ts, X = X0p - W0 * pop / 2, Wd = W0 * (1 + pop), Hh = H * (1 + pop), tp = top - H * pop / 2 - .25 * v;
      const rl = !i || p.join === 'cut' ? .8 * (1 - hl) : 0, rr2 = !nxt || nxt.join === 'cut' ? .8 * (1 - hr) : 0, R = [rl, rr2, rr2, rl].map(r => Math.min(r * U, Wd * U / 2));
      g.save(); if(v > 0){ g.shadowColor = `rgba(20,20,24,${.2 * v})`; g.shadowBlur = 1.3 * U * v; g.shadowOffsetY = .5 * U * v; } const ov = hr > .99 && nxt && nxt.part === p.part ? .8 : 0;   /* healed neighbours overlap a hair so no light shows between them */
      g.beginPath(); if(g.roundRect) g.roundRect(X * U, tp * U, Wd * U + ov, Hh * U, R); else g.rect(X * U, tp * U, Wd * U + ov, Hh * U); g.fillStyle = mix(COL[p.part], VIV[p.part], v); g.fill(); g.restore();
      if(z < 1.4 && Wd > 2.1){ g.globalAlpha = (1 - cl((z - 1) / .4)) * (1 - ph(t, [Z.in[0], Z.in[0] + .3]));   /* the part numbers go for good when the picture close-up starts */ text(String(p.part + 1), X + Wd / 2, tp + Hh / 2 + .05, 1.75, '#fff', 'center', 600); g.globalAlpha = 1; }
      /* in the audio close-up the blocks show their sound */
      if(a > .05){ g.save(); g.beginPath(); g.rect(X * U, top * U, Wd * U, H * U); g.clip(); g.fillStyle = '#fff'; const stp = .07, k0 = Math.max(0, Math.floor((-X) / Wd * p.d / stp)), k1 = Math.min(Math.ceil(p.d / stp), Math.ceil((100 - X) / Wd * p.d / stp));
        for(let k = k0; k <= k1; k++){ const bxs = X + (k + .5) * stp / p.d * Wd; let gn = 1; if((i === JX || i === JX - 1) && xfP > 0){ const wb = 6.2 * z / ZA, xj = sx(jx), u = cl((bxs - (xj - wb)) / (2 * wb)); gn = lerp(1, i === JX ? Math.sin(u * 1.5708) : Math.cos(u * 1.5708), xfP); }
          const hh = wav(p.a + k * stp) * (H - 1.8) * gn; g.globalAlpha = a * .5; g.fillRect((bxs - .11) * U, (top + (H - hh) / 2) * U, .22 * U, hh * U); } g.restore(); g.globalAlpha = 1; }
      /* a punch-in shows as a frame inside the block: the tighter the punch, the smaller the frame */
      if(p.zoom > 1 && Wd > .5){ const on = i === PB + 2 ? Math.max(cl((t - Z.rel) / .3) * b, cl((t - mt) / .14)) : cl((t - mt) / .14); if(on > 0){ const m = Math.min(Wd, Hh) / 2 * Math.min(.8, (1 - 1 / p.zoom) * .9 + .14); g.globalAlpha = on * .85 * (1 - fo); g.strokeStyle = '#fff'; g.lineWidth = Math.max(1, .17 * U); g.beginPath();
          if(g.roundRect) g.roundRect((X + m) * U, (tp + m) * U, (Wd - 2 * m) * U, (Hh - 2 * m) * U, Math.min(.4 * U, (Wd - 2 * m) * U / 2)); else g.rect((X + m) * U, (tp + m) * U, (Wd - 2 * m) * U, (Hh - 2 * m) * U); g.stroke(); g.globalAlpha = 1; } } });
    /* the joins: a burr where a cut has not been cleaned yet; the eraser takes it off and the pencil draws the join (the two fade lines); then a hairline seam is left */
    PCS.forEach((p, i) => { if(!i) return; const h = L.hs[i], X = sx(L.xs[i] - (p.join === 'cut' ? G * (1 - h) / 2 : 0)); if(X < -8 || X > 108) return;
      if(p.join !== 'punch'){ const bp = eback(cl((t - (K.burr[0] + p.f * (K.burr[1] - K.burr[0]))) / .25)) * (i === JX ? (t < P6.er[1] ? 1 : 0) : 1 - cl((t - p.th + .04) / .08)); if(bp > 0){ const wB = Math.max(1.5, .24 * U) * (1 + .6 * a), y0b = top - .95 * bp, hB = H + 1.9 * bp, cutY = i === JX ? hB * erP : 0; g.fillStyle = '#1c1c1e'; g.fillRect(X * U - wB / 2, (y0b + cutY) * U, wB, (hB - cutY) * U); } }
      if(h > 0){ const sv = (1 - .4 * eio(cl((t - styT(p)) / .4))) * (1 - b) * (Math.min(p.w, PCS[i - 1].w) * z < 1 ? .6 : 1);   /* soft, and softer still where cuts crowd together */
        g.globalAlpha = .26 * h * sv * (1 - fo); g.fillStyle = '#fff'; g.fillRect(X * U - .5, (top + .3) * U, 1, (H - .6) * U); g.globalAlpha = 1; }
      /* the join itself: the two fade lines in pencil. In the close-up the pencil draws them; at every other cut the same mark simply appears. Then the cut seals and the mark fades to a trace */
      if(p.join === 'punch' || markOut <= 0) return; const r0 = p.th - .14, s1 = i === JX ? ph(t, P6.d1) : cl((t - r0) / .08), s2 = i === JX ? ph(t, P6.d2) : cl((t - r0 - .03) / .08); if(s1 <= 0) return;
      const sealF = i === JX ? eio(ph(t, [P6.seal[0] + .15, P6.seal[1] + .25])) : eio(cl((t - p.th - .1) / .35)), wb = lerp(.45, 6.2, (z - 1) / (ZA - 1)) * (1 - .12 * (i === JX ? xfP : h)), hb = H - 1.6, y0 = top + .8, wob = u => .1 * (1 + a) * Math.sin(u * 15 + i * 1.7);
      g.save(); g.strokeStyle = '#34343a'; g.lineCap = g.lineJoin = 'round'; g.globalAlpha = markOut * (1 - .72 * sealF); g.lineWidth = Math.max(1.3, .3 * U * lerp(.55, 1, a));
      [[s1, u => 1 - Math.cos(u * 1.5708)], [s2, u => 1 - Math.sin(u * 1.5708)]].forEach(([sp, f]) => { if(sp <= 0) return; g.beginPath(); for(let k = 0; k <= 14; k++){ const u = k / 14 * sp, xx = (X - wb + 2 * wb * u) * U, yy = (y0 + hb * f(u) + wob(u)) * U; k ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.stroke(); }); g.restore(); });
    /* eraser crumbs, and the pencil itself */
    if(t >= P6.in[0] && t < P6.out[1]){ const xj = sx(jx), wb = lerp(.45, 6.2, (z - 1) / (ZA - 1)), hb = H - 1.6, y0 = top + .8, sc = lerp(.62, 1, a), Lp = 15 * sc, DIR = -1.02, e0 = [Math.cos(DIR), Math.sin(DIR)];
      for(let k = 0; k < 9; k++){ const tc = lerp(P6.er[0], P6.er[1], (k + .5) / 9), ag = t - tc; if(ag < 0 || ag > .75) continue; const r1 = rnd(k * 3 + 1), r2 = rnd(k * 5 + 2); g.globalAlpha = (1 - ag / .75) * a; g.fillStyle = k % 3 ? '#e9a4b4' : '#8d8d95'; g.beginPath(); g.arc((xj + (r1 - .5) * 1.2 + ((r2 - .5) * 7 + 2) * ag) * U, (lerp(top - .95, top + H + .95, (k + .5) / 9) - 2 * ag + 24 * ag * ag) * U, (.16 + .14 * r2) * U, 0, 7); g.fill(); } g.globalAlpha = 1;
      const c1 = u => [xj - wb + 2 * wb * u, y0 + hb * (1 - Math.cos(u * 1.5708))], c2 = u => [xj - wb + 2 * wb * u, y0 + hb * (1 - Math.sin(u * 1.5708))], mixP = (A, B, q) => [lerp(A[0], B[0], q), lerp(A[1], B[1], q)];
      let P, flip = 1, lift = 0, al = 1;
      if(t < P6.er[0]){ const q = eout(ph(t, P6.in)); P = mixP([xj + 24, top - 24], [xj, top - .95], q); flip = 0; al = cl(q * 3); }
      else if(t < P6.er[1]){ P = [xj + .6 * Math.sin((t - P6.er[0]) * 44), lerp(top - .95, top + H + .95, erP)]; flip = 0; }
      else if(t < P6.d1[0]){ const q = eio(ph(t, P6.flip)); P = mixP([xj, top + H + .95], c1(0), q); flip = q; lift = 4.5 * Math.sin(q * Math.PI); }
      else if(t < P6.d1[1]) P = c1(ph(t, P6.d1));
      else if(t < P6.d2[0]){ const q = eio(ph(t, [P6.d1[1], P6.d2[0]])); P = mixP(c1(1), c2(0), q); lift = 1.6 * Math.sin(q * Math.PI); }
      else if(t < P6.d2[1]) P = c2(ph(t, P6.d2));
      else { const q = ein(ph(t, P6.out)); P = mixP(c2(1), [xj + 20, top - 26], q); lift = 2 * Math.sin(Math.min(1, q * 2) * 1.5708); al = 1 - cl((q - .6) / .4); }
      const rho = DIR + Math.PI * (1 - flip) + .035 * Math.sin(t * 31) * (lift ? 0 : 1); pencil(P[0] + e0[0] * Lp / 2, P[1] - lift + e0[1] * Lp / 2, rho, sc, al); }
    /* across the video: as the wave reaches them, a few punched-in pieces put up a small preview of their footage, which crops in to its real size and drops back into the piece */
    const tau = t - K.sty[0];
    if(tau > -.05 && tau < 2.3 && b < .05){ const want = cl(tau, 0, (mn.duration || 2.1) - .04); if(playing && tau >= 0 && tau < 2.1){ if(mn.paused) mn.play().catch(() => {}); if(Math.abs(mn.currentTime - want) > .25) mn.currentTime = want; } else { if(!mn.paused) mn.pause(); if(Math.abs(mn.currentTime - want) > .04) mn.currentTime = want; }
      MINIS.forEach(m => { const p = PCS[m.i], u = t - styT(p); if(u <= 0 || u >= 1) return; const sc = eback(cl(u / .22)) * (1 - ein(cl((u - .8) / .2))), zc = lerp(1, m.zm, eio(cl((u - .42) / .2))), mw = 13, mh = mw * 9 / 16, px0 = cl(sx(L.xs[m.i] + p.w / 2), 8, 92);
        const qw = 320, qh = 180, sw = qw / zc, sh = qh / zc, sxq = (m.q % 2) * qw + m.ox * (qw - sw), syq = Math.floor(m.q / 2) * qh + m.oy * (qh - sh);
        g.save(); g.translate(px0 * U, (top - .4) * U); g.scale(sc, sc); const x0 = -mw / 2 * U, y0 = (-1.6 - mh) * U;
        g.shadowColor = 'rgba(35,61,56,.28)'; g.shadowBlur = 1.6 * U; g.shadowOffsetY = .6 * U; g.beginPath(); if(g.roundRect) g.roundRect(x0, y0, mw * U, mh * U, .9 * U); else g.rect(x0, y0, mw * U, mh * U); g.fillStyle = '#111'; g.fill(); g.shadowColor = 'transparent'; g.clip();
        try { if(mn.readyState >= 2) g.drawImage(mn, sxq, syq, sw, sh, x0, y0, mw * U, mh * U); } catch(e){}
        const ba = cl((u - .2) / .12) * (1 - cl((u - .6) / .1)); if(ba > 0){ const k = zc / m.zm, bw = mw * k, bh = mh * k, bl = (m.ox * (1 - 1 / m.zm) - m.ox * (1 - 1 / zc)) * mw * zc, bt = (m.oy * (1 - 1 / m.zm) - m.oy * (1 - 1 / zc)) * mh * zc;
          g.globalAlpha = ba; g.strokeStyle = '#fff'; g.lineWidth = Math.max(1.2, .22 * U); g.strokeRect(x0 + bl * U, y0 + bt * U, bw * U, bh * U); g.globalAlpha = 1; }
        g.restore(); }); }
    else rest(mn);
    /* the picture close-up. It plays wide; the pointer clicks back to the spot and draws the crop; then it plays again */
    const pin = eout(ph(t, Z.pv)) * (1 - ein(ph(t, Z.pvOut)));
    if(pin > 0){ const fw = 34, fh = fw * 9 / 16, fl = 50 - fw / 2, fy = top - 2.6 - fh, going = (t >= Z.p1 && t < Z.c1) || (t >= Z.p2 && t < Z.end);
      const ct = t < Z.p1 ? 0 : t < Z.c1 ? t - Z.p1 : t < Z.c2 ? PCLIP[1] : t < Z.p2 ? 0 : Math.min(t - Z.p2, Z.end - Z.p2), ap = eio(cl((t - Z.rel) / .25)), dr = eio(ph(t, Z.drag));
      const zz = t < Z.rel ? 1 : t < Z.c2 ? lerp(1, 1.9, ap) : ct >= PCLIP[1] && ct < PCLIP[2] ? 1.9 : 1;
      pvw.style.width = fw * U + 'px'; pvw.style.height = fh * U + 'px'; pvw.style.transform = `translate(${fl * U}px,${fy * U}px) scale(${lerp(.9, 1, pin).toFixed(3)})`; pvw.style.opacity = pin;
     
      pv.style.transformOrigin = '45.8% 28.3%'; pv.style.transform = `scale(${zz.toFixed(3)})`;
      cb.style.opacity = t >= Z.press && t < Z.c2 ? 1 - ap : 0; cb.style.left = CROP[0] * (1 - ap) * 100 + '%'; cb.style.top = CROP[1] * (1 - ap) * 100 + '%'; cb.style.width = lerp(CROP[2] * dr, 1, ap) * 100 + '%'; cb.style.height = lerp(CROP[2] * dr, 1, ap) * 100 + '%';
      const want = cl(ct, 0, (pv.duration || 3.5) - .04); if(playing && (going || (t > Z.p1 - early(pv) && t < Z.p1) || (t > Z.p2 - early(pv) && t < Z.p2))) chase(pv, want); else { rest(pv); if(Math.abs(pv.currentTime - want) > .04) pv.currentTime = want; }
      const at6 = c => { const k = PCLIP.findIndex(e => c < e), kk = k < 0 ? 3 : k, s0 = kk ? PCLIP[kk - 1] : 0; return sx(L.xs[PB + kk] + (c - s0) / (PCLIP[kk] - s0) * PCS[PB + kk].w); }, hx = at6(ct);
      g.globalAlpha = cl(pin * 2); g.fillStyle = '#e5322d'; g.fillRect(hx * U - .75, (top - 1.2) * U, 1.5, (H + 2.4) * U); g.beginPath(); g.moveTo((hx - .55) * U, (top - 1.9) * U); g.lineTo((hx + .55) * U, (top - 1.9) * U); g.lineTo(hx * U, (top - 1.1) * U); g.fill(); g.globalAlpha = 1;
      /* the pointer */
      const ty = top + H * .6, A = [86, 54], B = [at6(PCLIP[1]), ty], C = [fl + CROP[0] * fw, fy + CROP[1] * fh], D = [C[0] + CROP[2] * fw, C[1] + CROP[2] * fh], E = [at6(0) + .2, ty], go = (P, Q, q) => [lerp(P[0], Q[0], q), lerp(P[1], Q[1], q)];
      const pos = t < Z.c1 ? go(A, B, eio(ph(t, [Z.cur0, Z.c1 - .08]))) : t < Z.press ? go(B, C, eio(ph(t, [Z.c1 + .1, Z.press - .06]))) : t < Z.rel ? go(C, D, dr) : go(D, E, eio(ph(t, [Z.rel + .1, Z.c2 - .08])));
      const ca = cl((t - Z.cur0) / .15) * (1 - cl((t - Z.c2 - .08) / .25)), held = t >= Z.press && t < Z.rel, tap = [Z.c1, Z.press, Z.c2].map(c => (t - c) / .32).find(q => q >= 0 && q < 1);
      cur.style.opacity = ca; cur.style.transform = `translate(${(pos[0] - 3.4 * .125) * U}px,${(pos[1] - 3.4 * .083) * U}px) scale(${held ? .88 : 1})`; ring.style.opacity = tap === undefined ? 0 : .7 * (1 - tap); ring.style.transform = `scale(${tap === undefined ? 0 : .25 + .75 * eout(tap)})`; }
    else { pvw.style.opacity = 0; cur.style.opacity = 0; rest(pv); }
    /* beat 8: the finished cut plays for a few seconds over its own timeline, then the frame and the timeline fold into the card */
    const out8 = eio(ph(t, [F8.fold[0], F8.fold[0] + .6])), pin8 = t >= K.b8 ? eout(ph(t, F8.vin)) * (1 - out8) : 0;
    if(pin8 > 0){ const fw = 36, fh = fw * 9 / 16, fl = 50 - fw / 2, fy = lerp(31 + 13 - 2.6 - fh, top - 2.6 - fh, fo), c8 = cl(t - F8.p0, 0, F8.end - F8.p0), going = t >= F8.p0 && t < F8.end;
      fvw.style.width = fw * U + 'px'; fvw.style.height = fh * U + 'px'; fvw.style.transform = `translate(${fl * U}px,${fy * U}px) scale(${(lerp(.9, 1, eout(ph(t, F8.vin))) * (1 - .75 * out8)).toFixed(3)})`; fvw.style.opacity = pin8;
      const want = cl(c8, 0, (fv.duration || 1.87) - .04); if(playing && (going || (t > F8.p0 - early(fv) && t < F8.p0))) chase(fv, want); else { rest(fv); if(Math.abs(fv.currentTime - want) > .04) fv.currentTime = want; }
      const hx = sx(L.x0 + (F8.rec0 + c8) / REAL[5] * L.w); g.globalAlpha = cl(pin8 * 2); g.fillStyle = '#e5322d'; g.fillRect(hx * U - .75, (top - 1.2) * U, 1.5, (H + 2.4) * U); g.beginPath(); g.moveTo((hx - .55) * U, (top - 1.9) * U); g.lineTo((hx + .55) * U, (top - 1.9) * U); g.lineTo(hx * U, (top - 1.1) * U); g.fill(); g.globalAlpha = 1;
      }
    else { fvw.style.opacity = 0; rest(fv); }
    if(fo > .3){ const ta = cl((fo - .3) / .6); g.globalAlpha = ta; text('Most Asked Questions', 50 - CW / 2 + .4, CY + CH / 2 + 3.6, 2.9, '#1c1c1e', 'left', 600); text('In progress', 50 - CW / 2 + .4, CY + CH / 2 + 7.2, 2.2, '#8b8b8f'); g.globalAlpha = 1; } };

  /* ---- the videos carry no sound (v5, Dec 21): they are muted always, and since a browser can lose the mute (Safari's engine did, on a change of
     speed), their files have no sound track either. A clip with Nate talking is kept to the story's clock, and so to the sound, with as few touches as
     possible, because every touch makes a player stumble: each start is measured, and the clip's next start is made that much sooner (early()); a clip
     found more than 0.1 s off once it has settled jumps, at most every 1.2 s, landing ahead by what the last jump cost. Otherwise it is left alone ---- */
  const early = v => v._lag || 0, SETTLE = 350;
  const chase = (v, want) => { const now = performance.now(), end = (v.duration || 99) - .06; if(v.paused){ if(want < end){ v._look = now + SETTLE + 1000 * early(v); v._first = true; v.play().catch(() => {}); } return; }
    if(v.seeking || v.readyState < 2 || now < v._look || want <= 0 || want >= end) return; const d = want - v.currentTime;
    if(v._first){ v._first = false; v._lag = cl(early(v) + d, 0, .25); } else if(v._after){ v._after = false; v._cost = cl((v._cost || 0) + d, 0, .4); }
    if(Math.abs(d) > .1){ v._look = now + 1200; v._after = true; if(v._cost === undefined) v._cost = .08; v.currentTime = cl(want + (d > 0 ? v._cost : 0), 0, end); } };
  const rest = v => { if(!v.paused) v.pause(); };
  /* an iPhone loads a clip only once it has been asked to play, so each stalled as it first came on. The three that come later are fetched whole now and handed
     to their players from memory; if that fails they load the ordinary way */
  const urls = [], ahead = v => { const u = v.dataset.src; if(!u) return; v.removeAttribute('data-src'); const plain = () => { if(!v.getAttribute('src')) v.src = u; };
    if(still){ plain(); return; } fetch(u).then(r => { if(!r.ok) throw new Error(r.status); return r.blob(); }).then(b => { if(gone) return; const x = URL.createObjectURL(b.type.startsWith('video/') ? b : new Blob([b], {type: 'video/mp4'})); urls.push(x); v.src = x; }).catch(() => { if(!gone) plain(); }); };
  let gone = false;

  /* ================= the sound (v5) =================
     Three sounds, the clips' own, held in memory and played with Web Audio. Each frame, sync() works out from the story's clock what should be heard
     and how far into it, and does something only when that is not what is playing: so a step, a tap, the loop, a scroll or a stop are all the same case.
     A sound is booked up to LEAD s ahead, so it starts on its first sample. Once it plays it is left alone unless it is SLIP s out. */
  const CUES = [['raw', K.play[0], K.fold[1]], ['punch', K.zb.p1, K.zb.c1], ['punch', K.zb.p2, K.zb.end], ['final', K.fin.p0, K.fin.end]].map(([name, from, to]) => ({name, from, to}));
  const snd = (() => { const AC = window.AudioContext || window.webkitAudioContext, dir = (vid.getAttribute('src') || '').replace(/raw\.mp4.*$/, ''), LEAD = .35, SLIP = .15, PATIENCE = 2500;
    const pcm = {}, bufs = {}, busy = {}; let on = false, dead = false, ctx = null, cur = null, okAt = 0, clock = -1, nudged = false, tuned = false, idle = 0, beat0 = performance.now();
    /* the files are plain 16-bit WAVs, read here rather than by the browser's decoder: no decoder means no added delay to guess at, and no need of a tap first */
    const wav = ab => { const d = new DataView(ab); let p = 12, rate = 48000; while(p + 8 <= d.byteLength){ const id = d.getUint32(p), n = d.getUint32(p + 4, true); if(id === 0x666d7420) rate = d.getUint32(p + 12, true);
      if(id === 0x64617461){ const c = Math.min(n, d.byteLength - p - 8) >> 1, f = new Float32Array(c); for(let i = 0; i < c; i++) f[i] = d.getInt16(p + 8 + 2 * i, true) / 32768; return {f, rate}; } p += 8 + n + (n & 1); } throw new Error('wav'); };
    const load = () => ['raw', 'punch', 'final'].forEach(n => { if(pcm[n] || busy[n]) return; busy[n] = true; let left = 3;
      const go = () => fetch(dir + n + '.wav').then(r => { if(!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(ab => { pcm[n] = wav(ab); busy[n] = false; })
        .catch(() => { if(dead) return; if(--left) setTimeout(go, 1500); else { busy[n] = false; if(on) turn(false); } }); go(); });
    /* The iPhone's silent switch mutes Web Audio but not a video. Sound here is only ever on because someone tapped for it, so it should play either way, as it
       did from the videos. Safari (16.4 on) lets a page say so: 'playback'. It does not listen inside another site's frame (the preview on claude.ai), and there the
       switch does silence the story. (Tried and dropped: an audio element looping silence, the usual way round that. In Safari's engine it froze the pictures) */
    const session = v => { const a = navigator.audioSession; try { if(a) a.type = v ? 'playback' : 'auto'; } catch(e){} };
    /* cut: gone at once (the page is going away). drop: gone in 12 ms, so it does not click */
    const cut = () => { if(!cur) return; const c = cur; cur = null; try { c.src.stop(); } catch(e){} c.src.disconnect(); c.g.disconnect(); };
    const drop = () => { if(!cur) return; if(ctx.state !== 'running'){ cut(); return; } const c = cur, n = ctx.currentTime, a = c.g.gain; cur = null; if(n < c.at){ try { c.src.stop(); } catch(e){} c.src.disconnect(); c.g.disconnect(); return; }
      const v = a.value; a.cancelScheduledValues(0); a.setValueAtTime(v, n); a.linearRampToValueAtTime(0, n + .012); try { c.src.stop(n + .015); } catch(e){} };
    const delay = () => cl(+ctx.outputLatency || 0, 0, .3);
    const start = c => { const S = pcm[c.name]; if(!S) return; const b = bufs[c.name] || (() => { const x = ctx.createBuffer(1, S.f.length, S.rate); x.getChannelData(0).set(S.f); return bufs[c.name] = x; })();
      const n = ctx.currentTime, lat = delay(), len = c.to - c.from;   /* lat: what the phone says lies between here and the ear; long with wireless earphones, which a video allows for by itself */
      let into = tc - c.from + lat, at = n; if(into < 0){ at = n - into; into = 0; } else if(into < .045) into = 0;   /* a hair late at the very start: play it whole rather than lose the first sound */
      at = Math.ceil(at * ctx.sampleRate) / ctx.sampleRate; into = Math.round(into * S.rate) / S.rate;   /* on whole samples, so the sound is the clip's own and not one worked out between samples */
      if(into >= Math.min(len, b.duration)) return;
      const src = ctx.createBufferSource(), g = ctx.createGain(), t0 = at - into; src.buffer = b; src.connect(g); g.connect(ctx.destination);
      if(into > 0){ g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(1, at + .01); } else g.gain.setValueAtTime(1, n);
      if(len < b.duration - .02){ const e = t0 + len; if(e - .012 > at + .01){ g.gain.setValueAtTime(1, e - .012); g.gain.linearRampToValueAtTime(0, e); } src.start(at, into); src.stop(e + .003); } else src.start(at, into);
      cur = {c, src, g, at, t0, lat}; };
    const sync = () => { if(!ctx) return; const live = on && playing && !held && vis && !document.hidden && ctx.state === 'running', c = live ? CUES.find(q => tc >= q.from - LEAD && tc < q.to - .01) : null;
      if(!cur){ if(c) start(c); return; }
      if(live && !c && tc >= cur.c.to - .011 && tc < cur.c.to + .1) return;   /* its time is up: it ends by itself, on the sample */
      const learnt = !tuned && ctx.currentTime - cur.at > .25 && Math.abs(delay() - cur.lat) > .05;   /* a phone may not know its delay until sound has been running a moment: placed again, once */
      if(cur.c === c && !learnt && Math.abs(ctx.currentTime - cur.t0 - cur.lat - (tc - c.from)) < SLIP) return;
      if(learnt) tuned = true; drop(); if(c) start(c); };
    /* on, but the sound's own clock is not moving (a call, or a phone that will not give the sound back): try once more, then show the button as off, so it never says on over silence and one tap brings it back */
    const check = now => { const gone = now - beat0 > 1000; beat0 = now; if(!on || document.hidden || still) return; if(gone) wake();   /* a second with no frames: the phone was away without saying so */
      const k = ctx ? ctx.currentTime : -1; if(ctx && ctx.state === 'running' && k !== clock){ clock = k; okAt = now; nudged = false; return; }
      if(now - okAt > 700 && !nudged && ctx){ nudged = true; const c = ctx; (c.state === 'running' ? c.suspend() : Promise.resolve()).then(() => c.resume()).catch(() => {}); }
      if(now - okAt > PATIENCE){ turn(false); if(ctx){ const c = ctx; ctx = null; c.close().catch(() => {}); } } };
    const wake = () => { clearTimeout(idle); okAt = performance.now(); clock = -1; nudged = tuned = false; session(true); if(ctx && ctx.state !== 'running') ctx.resume().catch(() => {}); };
    const sleep = () => { if(ctx) ctx.suspend().catch(() => {}); };
    const turn = v => { on = v; sb.setAttribute('aria-pressed', String(on)); if(still) return;
      if(on){ load(); if(!ctx && AC) ctx = new AC(); wake(); sync(); } else { drop(); clearTimeout(idle); idle = setTimeout(() => { if(!on && !dead){ session(false); sleep(); } }, 400); } };
    const seen = () => { if(dead) return; if(document.hidden){ cut(); sleep(); } else if(on) wake(); };
    document.addEventListener('visibilitychange', seen);
    return {load, sync, check, toggle: () => turn(!on), busy: () => !!cur,
      stop: () => { dead = true; on = false; clearTimeout(idle); document.removeEventListener('visibilitychange', seen); cut(); session(false); if(ctx){ const c = ctx; ctx = null; c.close().catch(() => {}); } }}; })();

  const frame = () => { t = tc;
    g.clearRect(0, 0, W, W * 9 / 16);

    const nb = t < K.b2 ? 0 : t < K.b3 ? 1 : t < K.b4 ? 2 : t < K.b5 ? 3 : t < K.b6 ? 4 : t < K.b7 ? 5 : t < K.b8 ? 6 : 7; if(nb !== beat){ const first = beat < 0; beat = nb; dash.forEach((d, i) => d.classList.toggle('on', i === nb)); clearTimeout(hdT);
      const put = () => { hd.textContent = HEAD[nb]; hd.classList.remove('out', 'sw'); void hd.offsetWidth; hd.classList.add('sw'); };
      if(first || !playing) put(); else { hd.classList.remove('sw'); hd.classList.add('out'); hdT = setTimeout(put, 190); } }   /* the old title leaves to the left, the new one arrives from the right */
    const prep = eio(ph(t, K.prep)), open = eio(ph(t, K.open)), Y = lerp(lerp(42, 40, prep), 31, open);

    /* ---- beat 1: the recording as the editor shows it. The footage plays; then the frame drops into the playhead and both go ---- */
    const wIn = ph(t, K.wave), wOut = 1 - ph(t, K.waveOut);
    if(wOut > 0) for(let i = 0; i < LOUD.length; i++){ const a = cl(wIn * 1.25 - i / LOUD.length) * 4; if(a <= 0) continue; const v = Math.max(.5, +LOUD[i] / 9 * BH) * cl(a); g.globalAlpha = wOut; g.fillStyle = '#b9b9bd'; rr(X0 + i / LOUD.length * SW, Y + (BH - v) / 2, .26, v, .2); g.fill(); }
    g.globalAlpha = 1;
    const sIn = eout(ph(t, K.shotIn)), fold = ph(t, K.fold), at = headAt(t), px = X0 + at * S0, headA = cl((t - (K.play[0] - .5)) / .3) * (1 - eio(ph(t, K.headOut)));
    const FL = X0 + (START + (K.play[1] - K.play[0]) / 2) * S0 - FW / 2, va = sIn * (1 - cl((fold - .8) / .2));
    if(headA > 0 && t < K.b2){ g.globalAlpha = headA; g.fillStyle = '#e5322d'; g.fillRect(px * U - .75, (Y - 1.2) * U, 1.5, (BH + 2.4) * U); g.beginPath(); g.moveTo((px - .55) * U, (Y - 1.9) * U); g.lineTo((px + .55) * U, (Y - 1.9) * U); g.lineTo(px * U, (Y - 1.1) * U); g.fill();
      const ta = headA * (1 - cl(fold * 5)); if(ta > 0 && px < X0 + SW - 13){ g.globalAlpha = ta; text(mmss(at), px + 1, Y + BH + 2.4, 1.9, '#8b8b8f'); } g.globalAlpha = 1; }
    /* Nate's frame. Once the line is said it sinks into the playhead's tip, gathering speed, and is gone */
    if(va > 0 && t < K.b2){ const dn = ein(fold), sc = lerp(.9, 1, sIn) * (1 - .94 * dn);
      vid.style.width = FW * U + 'px'; vid.style.height = FH * U + 'px'; vid.style.transformOrigin = `${(px - FL) * U}px ${FH * U}px`;
      vid.style.transform = `translate(${FL * U}px,${(YP - 1.9 - GAP - FH + (GAP + .6) * dn) * U}px) scale(${sc.toFixed(3)})`;
      const bl = dn * .5 * U; vid.style.filter = bl > .15 ? `blur(${bl.toFixed(1)}px)` : 'none'; vid.style.opacity = va;
      const want = cl(t - K.play[0], 0, (vid.duration || 4.3) - .05); if(playing && t >= K.play[0] - early(vid) && t < K.fold[1]) chase(vid, want); else { rest(vid); if(Math.abs(vid.currentTime - want) > .05) vid.currentTime = want; } }
    else { vid.style.opacity = 0; rest(vid); }

    /* ---- beat 2: one sentence, then the four parts; the timeline takes their colours ---- */
    const oOut = 1 - prep;
    if(t >= K.b2 && oOut > 0){
      NAMES.forEach((nm, i) => { const y0 = 18.4 + i * 4.6;
        { const tp = t - rowT(i); if(tp <= 0) return;   /* the numbered dot pops up where the part begins, is tossed up to its row and settles; then its label */
          const pop = eback(cl(tp / .22)), u = cl((tp - .22) / .6), k = 2.3 * u - 1.3 * u * u, sy = Y + BH / 2, x = lerp(HOP[i], X0 + 1.6, u), y = sy + (y0 - sy) * k, land = cl((tp - .82) / .3);
          g.globalAlpha = oOut; g.beginPath(); g.arc(x * U, y * U, 1.6 * pop * (1 + .14 * Math.sin(land * Math.PI)) * U, 0, 7); g.fillStyle = COL[i]; g.fill(); text(String(i + 1), x, y + .05, 1.7, '#fff', 'center', 600);
          const r2 = cl((tp - .76) / .45); if(r2 > 0){ g.globalAlpha = cl(r2 * 1.4 - .3) * oOut; text(nm, X0 + 4.4, y0 + (1 - eout(r2)) * .8, 2.15, '#1c1c1e'); } return; }
      }); g.globalAlpha = 1; }

    /* ---- beat 3: the bin, then the blocks; what's cleared out goes in, the timeline closes up and zooms to fit ---- */
    const binS = eback(ph(t, K.bin)) * (1 - ein(ph(t, BO)));
    let gulp = 0, len = SPAN;
    ST.forEach((q, k) => { const gq = cl((t - q.fly[1] + .3) / .5); if(gq > 0 && gq < 1) gulp = Math.max(gulp, Math.sin(gq * Math.PI)); const gw = ph(t, [q.word[1] - .12, q.word[1] + .3]); if(gw > 0 && gw < 1) gulp = Math.max(gulp, .7 * Math.sin(gw * Math.PI)); len = lerp(len, total(k + 1), eio(ph(t, q.close))); });
    bin(false, binS, gulp);
    let right = X0 + SW;
    const reUp = eout(ph(t, K.re.up)), reGo = eio(ph(t, K.re.go)), reDown = eio(ph(t, K.re.down));
    if(t >= K.b2) BL.forEach(s => {
      if(!s.out && t >= K.c0) return;
      const born = s.part < 0 ? K.air[0] + s.a / SPAN * .3 : partT(s.part), grow = cl((t - born) / (s.part < 0 ? .4 : .24)); if(grow <= 0) return;
      let [x, w] = RAW[s.i], y = Y, alpha = 1, sc = 1;
      const L = [RAW, C1, C2, C3];
      ST.forEach((q, k) => { if(s.out && s.out <= k + 1) return; const a = L[k], c = L[k + 1]; if(!c[s.i] || t < q.close[0]) return; const pc = eio(ph(t, q.close)); x = lerp(a[s.i][0], c[s.i][0], pc); w = lerp(a[s.i][1], c[s.i][1], pc); });
      if(!s.out && open > 0){ x = lerp(C3[s.i][0], Z3[s.i][0], open); w = lerp(C3[s.i][1], Z3[s.i][1], open); }
      if(s.out){ const q = ST[s.out - 1], dl = (x - X0) / SW * .45, up = eout(cl((ph(t, q.lift) - dl) / .55)), fl = eio(cl((ph(t, q.fly) - dl) / .55));
        if(fl >= 1) return; y = Y - 6.5 * up; if(fl > 0){ const tx = BX - w * .12, ty = BT + .9, mx = lerp(x, tx, .55), my = BT - 7.5, u = fl; x = (1 - u) * (1 - u) * x + 2 * u * (1 - u) * mx + u * u * tx; y = (1 - u) * (1 - u) * y + 2 * u * (1 - u) * my + u * u * ty; sc = 1 - .76 * u; alpha = 1 - cl((u - .9) / .1); }
        if(s.out === 2 && up > 0) alpha *= lerp(1, .72, up); }
      else if(t >= K.re.up[0]){ const to = RE[s.i]; if(movers.has(s.i)){ y = Y - 6.2 * reUp * (1 - reDown); x = lerp(x, to[0], reGo); } else x = lerp(x, to[0], eio(cl((ph(t, K.re.go) - .1) / .8))); }
      if(!s.out) right = s.i === kept[kept.length - 1].i ? x + w : right;
      block(s, x + w * (1 - sc) / 2, y + BH * (1 - sc) / 2, w * sc, BH * sc, alpha, eback(grow)); });
    /* the word for what's going in: it sits above the bin, then drops in too */
    ST.forEach((q, k) => { if(t < q.lift[0] - .1 || t >= q.word[1]) return; const a = cl((t - q.lift[0] + .1) / .3), d = ein(ph(t, q.word)); g.save(); g.globalAlpha = a * (1 - cl((d - .8) / .2)); g.translate(BX * U, lerp(BT - 3.6, BT + 1, d) * U); g.scale(1 - .7 * d, 1 - .7 * d);
      g.font = `500 ${(2.3 * U).toFixed(1)}px Inter, -apple-system, system-ui, sans-serif`; g.fillStyle = '#55565c'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(WORDS[k], 0, 0); g.restore(); });
    bin(true, binS, gulp);
    /* ---- beat 5: cut like crazy. Each run of the playhead is a round of cuts: pieces fly off as it reaches them, a few lines drop back in ---- */
    if(t >= K.b6) step6(); else { pvw.style.opacity = 0; fvw.style.opacity = 0; cur.style.opacity = 0; rest(mn); rest(fv); rest(pv); }
    if(t >= K.c0 && t < K.b6){ const L = lay(t); right = L.x0 + L.w;
      let ki = -1; K.ps.forEach((q, k) => { if(t >= q[0]) ki = k; }); len = ki < 0 ? REAL[0] : lerp(REAL[ki], REAL[ki + 1], cl((L.sum - STILL[ki].sum) / (STILL[ki + 1].sum - STILL[ki].sum)));
      let run = null; const flush = () => { if(run){ block(run, run.x, Y, run.w, BH, 1); run = null; } };
      L.v.forEach(e => { if(e.mode){ flush(); if(e.mode > 0) block(e.o, e.x, Y - 9 * (1 - eout(e.q)), e.w, BH, cl(e.q * 2.5)); return; }
        if(run && run.part === e.o.part && Math.abs(run.x + run.w - e.x) < .01) run.w += e.w; else { flush(); run = {x: e.x, w: e.w, part: e.o.part}; } }); flush();
      const [gx, gv] = GUY.at(t); let gg = 0;
      SCR.forEach(e => { const a = t - e.te; if(a < 0) return; const o = e.o, w0 = Math.max(e.w, .3), end = e.caught ? e.al : e.ag;
        if(e.caught){ const q = (t - e.tl) / .28; if(q > 0 && q < 1) gg = Math.max(gg, Math.sin(q * Math.PI)); }
        if(a > end + (e.caught ? .05 : .32)) return; const af = Math.min(a, end), u = cl(a / e.al), sc = 1 - (1 - Math.min(.55, 2.6 / w0)) * u;
        let cx = e.x + e.w / 2 + e.vx * af, cy = Y5 + BH / 2 + e.vy * af + GRAV / 2 * af * af; if(e.caught) cx = lerp(cx, gx - .1, ein(cl((u - .65) / .35)));
        g.save(); g.globalAlpha = e.caught ? 1 - cl((a - e.al + .03) / .08) : 1 - cl((a - e.ag) / .32); g.translate(cx * U, cy * U); g.rotate(e.spin * af); g.scale(sc, sc); g.fillStyle = COL[o.part];
        g.beginPath(); const R = Math.min(.8 * U, w0 * U / 2); if(g.roundRect) g.roundRect(-w0 / 2 * U, -BH / 2 * U, w0 * U, BH * U, R); else g.rect(-w0 / 2 * U, -BH / 2 * U, w0 * U, BH * U); g.fill(); g.restore(); });
      if(t >= K.prep5[0]) guy(gx, gv, gg);
      K.ps.forEach((q, k) => { if(t < q[0] || t > q[1] + .08) return; const c = ph(t, q) * UT[k]; let hx = L.x0 + L.w;
        for(const e of L.v){ const c0 = e.o.u[k]; if(c0 === undefined) continue; if(c < c0 + e.o.d){ hx = e.x + cl((c - c0) / e.o.d) * e.w; break; } }
        g.globalAlpha = cl((t - q[0]) / .06) * (1 - cl((t - q[1]) / .08)); g.fillStyle = '#e5322d'; g.fillRect(hx * U - .75, (Y - 1.2) * U, 1.5, (BH + 2.4) * U);
        g.beginPath(); g.moveTo((hx - .55) * U, (Y - 1.9) * U); g.lineTo((hx + .55) * U, (Y - 1.9) * U); g.lineTo(hx * U, (Y - 1.1) * U); g.fill(); g.globalAlpha = 1; }); }
    /* how much footage there is */
    const la = cl((t - .3) / .4) * (t >= K.b6 ? 1 - Math.max(eio(ph(t, K.za.in)) * (1 - eio(ph(t, K.za.out))), eio(ph(t, K.zb.in)) * (1 - eio(ph(t, K.zb.out)))) : 1); if(t >= K.b6){ len = REAL[5]; const L6 = lay6(t); right = L6.x0 + L6.w; } const yR = t >= K.b8 ? Y + 13 * eio(ph(t, K.fin.in)) : Y, laF = la * (t >= K.b8 ? 1 - eio(ph(t, [K.fin.fold[0], K.fin.fold[0] + .4])) : 1); if(laF > 0){ g.globalAlpha = laF; text(mmss(len), t >= K.re.up[0] && t < K.c0 ? X0 + SW : right, yR + BH + 2.4, 1.9, '#8b8b8f', 'right'); g.globalAlpha = 1; }
  };
  const ui = () => { if(!sk) return; sk.value = tc; tl.textContent = (tc - T0).toFixed(1) + ' / ' + (T1 - T0).toFixed(1) + ' s'; pp.textContent = playing ? 'Pause' : 'Play'; };
  let held = !!opts.hold && playing; if(held) tc = K.play[0] - .01;   /* {hold: true}: it waits until go() on step 1's first whole picture, just before the line starts to play (Dec 19); go() carries on from there */
  const loop = now => { if(playing && vis && !held){ tc += Math.min(snd.busy() ? 9 : .1, (now - last) / 1000); if(tc >= T1) tc = T0; } last = now; snd.sync(); snd.check(performance.now()); if(vis) frame(); ui(); raf = requestAnimationFrame(loop); };   /* off screen it neither moves nor draws (Dec 19) */
  let vis = true; const io = new IntersectionObserver(es => { vis = es[0].isIntersecting; if(!vis){ snd.sync(); [vid, pv, mn, fv].forEach(rest); } }); io.observe(el);
  if(sk){ sk.min = T0; sk.max = T1; sk.step = .05; pp.onclick = () => { playing = !playing; }; sk.oninput = () => { playing = false; tc = +sk.value; }; }
  sb.onclick = snd.toggle; [vid, pv, mn, fv].forEach(v => { v.muted = true; v.onvolumechange = () => { if(!v.muted) v.muted = true; }; }); [pv, mn, fv].forEach(ahead); if(playing) snd.load();
  fit(); const ro = new ResizeObserver(fit); ro.observe(el); if(!playing) t = T1 - .5; last = performance.now(); raf = requestAnimationFrame(loop);
  /* what comes back stops it, as before, and also says where it is and goes to a step (0 to 7). With Reduce Motion nothing plays: a step shows its last moment */
  const stop = () => { cancelAnimationFrame(raf); clearTimeout(hdT); ro.disconnect(); io.disconnect(); navOff(); snd.stop(); gone = true; [vid, pv, mn, fv].forEach(v => v.pause()); urls.forEach(u => URL.revokeObjectURL(u)); };
  stop.el = el; stop.starts = STARTS; stop.heads = HEAD; stop.moving = !still; stop.step = step; stop.into = into; stop.held = () => held; stop.go = () => { held = false; }; stop.seek = seek;
  return stop;
}
const livePanel = (attrs = '', bare = false, base = '') => `<div class="live" ${attrs}><div class="pn"><canvas></canvas><div class="dash"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><div class="dbt" role="group" aria-label="Steps">${'<button type="button"></button>'.repeat(8)}</div><span class="hd"></span><video muted playsinline preload="auto" src="${base}raw.mp4"></video><video class="mn" muted playsinline preload="auto" data-src="${base}minis.mp4"></video><div class="pv"><video muted playsinline preload="auto" data-src="${base}punch.mp4"></video><i class="cb"></i></div><div class="pv fv"><video muted playsinline preload="auto" data-src="${base}final.mp4"></video></div><button type="button" class="sb" aria-pressed="false" aria-label="Sound"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.2L12 5.6v12.8l-4.8-3.9H4z" fill="currentColor"/><path class="on" d="M15 9.2a4 4 0 010 5.6M17.4 6.9a7.3 7.3 0 010 10.2" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path class="off" d="M15.2 9.6l5 4.8m0-4.8l-5 4.8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg></button><i class="cur"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 2v17l4.6-4.2 3 6.6 2.8-1.3-3-6.5 6.2-.2z" fill="#1c1c1e" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg><b></b></i><i class="nvf l" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M14.5 5.5 8 12l6.5 6.5"/></svg></i><i class="nvf r" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M9.5 5.5 16 12l-6.5 6.5"/></svg></i></div>
  ${bare ? '' : `<div class="ctl"><button type="button" class="pp">Pause</button><input class="sk" type="range" min="0" value="0" aria-label="Move through the animation"><span class="tl"></span></div>`}</div>`;

window.Part2 = {
  card: canvas => runCard(canvas),
  story: (element, o = {}) => { element.innerHTML = livePanel('', true, o.base === undefined ? 'media/' : o.base); return runPanel(element.firstElementChild, {hold: o.hold, play: o.play, nav: o.nav !== false}); }
};
})();

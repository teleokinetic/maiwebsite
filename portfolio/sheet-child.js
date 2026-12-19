/* For a page opened from a "Recent" card on the portfolio (from the animation-cards chat, Dec 18, 2026).
   When the portfolio opens the page as a sheet it says so ({sheet: 'on'}). From then on this page reports being pulled
   down from its own top, so the portfolio can move the sheet:
   - a finger: the page is at its top and the finger goes down. The page itself does not rubber-band; the sheet follows.
   - a wheel or trackpad: the page is resting at its top and a new scroll goes up. (A scroll that only arrives at the top
     does not carry on into the sheet: it takes a fresh one, as on marvinschwaibold.com.)
   On its own address it does nothing. */
(() => {
  if(window.parent === window) return;
  let on = false; const say = m => { try{ parent.postMessage(Object.assign({sheet: 1}, m), '*'); }catch(e){} };
  addEventListener('message', e => { const m = e.data; if(e.source !== parent || !m || m.sheet !== 'on' || on) return; on = true;
    const c = document.documentElement.classList; c.add('in-sheet'); if(m.handle) c.add('sheet-handle'); start(); });
  say({k: 'hello'});
  const atTop = () => (window.scrollY || document.documentElement.scrollTop || 0) <= 0;
  const FORCE = (/[?&]touch=(screen|frame)/.exec(location.search) || [])[1] || '';   /* for testing one measure alone */
  function start(){
    /* ---- a finger ---- */
    { let live = false, sx = 0, s0 = 0, c0 = 0, d = 0, mode = FORCE, last = [], armed = false;
      /* How far the finger has gone down. This frame moves with the sheet, so the finger's place in the frame is not
         enough by itself. Two measures: its place on the screen (exact, where the phone reports it), and its place in the
         frame plus how far the sheet has been moved so far. They are compared once, 40px into the pull, and the screen's
         is used only if the two agree; some browsers report the frame's place under the screen's name. */
      const reset = () => { armed = false; live = false; d = 0; last = []; mode = FORCE; };
      addEventListener('touchstart', e => { reset(); if(e.touches.length !== 1 || !atTop()) return; const t = e.touches[0]; armed = true; sx = t.clientX; s0 = t.screenY; c0 = t.clientY; }, {passive: true});
      addEventListener('touchmove', e => { if(!armed) return; const t = e.touches[0];
        if(!live){ const dy = t.clientY - c0, dx = t.clientX - sx;
          if(dy < 0 || !atTop() || Math.abs(dx) > dy){ if(Math.abs(dy) > 6 || Math.abs(dx) > 6) reset(); return; }
          if(e.cancelable) e.preventDefault(); if(dy < 8) return; live = true; s0 = t.screenY; c0 = t.clientY; d = 0; last = []; }
        if(e.cancelable) e.preventDefault();
        const byFrame = t.clientY - c0 + d, byScreen = t.screenY - s0;
        if(!mode && d > 40) mode = Math.abs(byScreen - byFrame) < 20 ? 'screen' : 'frame';
        d = Math.max(0, mode === 'screen' ? byScreen : byFrame); say({k: 'pull', d});
        last.push({y: d, t: e.timeStamp}); if(last.length > 5) last.shift(); }, {passive: false});
      const end = e => { if(!armed) return; const was = live, dd = d, a = last[0], b = last[last.length - 1]; reset(); if(!was) return;
        say({k: 'end', by: 'touch', d: e.type === 'touchcancel' ? 0 : dd, v: a && b && b.t > a.t ? (b.y - a.y) / (b.t - a.t) : 0}); };
      addEventListener('touchend', end); addEventListener('touchcancel', end); }
    /* ---- a wheel or trackpad ---- */
    { const QUIET = 150; let pulling = false, acc = 0, lastT = -1e9, timer = 0;
      const done = () => { if(!pulling) return; pulling = false; say({k: 'end', by: 'wheel', d: acc, v: 0}); acc = 0; };
      addEventListener('wheel', e => { const now = performance.now(), fresh = now - lastT > QUIET; lastT = now; if(e.ctrlKey) return;
        const dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1);
        if(!pulling){ if(!(fresh && atTop() && dy < 0 && Math.abs(dy) >= Math.abs(e.deltaX))) return; pulling = true; acc = 0; }
        e.preventDefault(); acc = Math.max(0, acc - dy); say({k: 'pull', d: acc}); clearTimeout(timer);
        if(acc === 0 && dy > 0){ done(); return; }
        timer = setTimeout(done, QUIET); }, {passive: false}); }
  }
})();

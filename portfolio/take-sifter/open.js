/* The Take Sifter card on the portfolio page: draws its small moving figure, and opens the page full screen from the card,
   the way "Anatomy of a Reel" opens. The card grows to fill the screen, then the page loads in place; its back
   button (or the browser's) returns you to where you were. The page also works on its own at /portfolio/take-sifter/,
   and that is what the address bar shows while it is open, so a link copied then is the one to share. */
(() => {
  const card = document.getElementById('tcard'); if(!card) return;
  const here = document.currentScript ? document.currentScript.src.replace(/open\.js.*$/, '') : 'take-sifter/';
  const RM = matchMedia('(prefers-reduced-motion:reduce)').matches, ease = 'cubic-bezier(.3,.9,.2,1)', D = RM ? 0 : 480, BG = '#ffffff';

  /* the figure: the takes where they sit in the recording, then stacked under the 8 ideas of the cut.
     [idea (0 = footage the cut leaves out), row, start, length, colour] */
  const TK = [[1,0,0,.0144,0],[1,1,.0752,.0194,0],[2,0,.0971,.0184,1],[2,1,.1296,.0226,1],[3,0,.1546,.0525,2],[3,1,.2099,.0261,2],[4,0,.2382,.0541,-1],[5,0,.293,.0515,-1],[6,0,.3445,.0676,-1],[0,0,.4187,.0499,-2],[0,0,.4698,.0334,-2],[0,0,.5041,.0177,-2],[0,0,.5303,.0878,-2],[0,0,.63,.0568,-2],[7,0,.6971,.0783,-1],[8,0,.7754,.0548,3],[8,1,.8526,.1474,3]];
  const N = 8, PAL = ['#e8c93a', '#ff7a2f', '#7b6cf6', '#c8407a', '#2bb3a3'], fig = card.querySelector('.tsv');
  if(fig){
    const els = TK.map((t, i) => { const e = document.createElement('i'); e.style.cssText = `position:absolute;left:0;top:0;border-radius:3px;background:${t[4] === -2 ? '#d4d4d9' : t[4] < 0 ? '#3f3f44' : PAL[t[4]]};` + (RM ? '' : `transition:transform .9s cubic-bezier(.2,.85,.2,1) ${i * 18}ms,width .9s cubic-bezier(.2,.85,.2,1) ${i * 18}ms,opacity .45s`); fig.appendChild(e); return e; });
    let by = RM, tm = 0, seen = false;
    const lay = () => { const W = fig.clientWidth, H = fig.clientHeight; if(!W) return; const g = W < 420 ? 4 : 10, cw = (W - g * (N - 1)) / N, bh = Math.min(12, (H - 8) / 3);
      TK.forEach((t, i) => { const e = els[i]; let x, y, w;
        if(by && t[0]){ x = (t[0] - 1) * (cw + g); y = t[1] * (bh + 4); w = cw; } else { x = t[2] * W; y = bh + 4; w = Math.max(3, t[3] * W - 1); }
        e.style.opacity = by && !t[0] ? 0 : 1;
        e.style.height = bh + 'px'; e.style.width = w.toFixed(1) + 'px'; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; }); };
    const tick = () => { by = !by; lay(); };
    lay(); addEventListener('resize', lay);
    if(!RM && 'IntersectionObserver' in window) new IntersectionObserver(es => es.forEach(e => { seen = e.isIntersecting; clearInterval(tm); if(seen) tm = setInterval(tick, 2600); }), {threshold: .4}).observe(card);
  }

  let flood, frame, open = false, pushed = false;
  function show(fromPop){
    if(open) return; open = true;
    const r = card.getBoundingClientRect(), radius = getComputedStyle(card).borderRadius;
    flood = document.createElement('div');
    flood.style.cssText = `position:fixed;z-index:2147483000;background:${BG};left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;border-radius:${radius};transition:left ${D}ms ${ease},top ${D}ms ${ease},width ${D}ms ${ease},height ${D}ms ${ease},border-radius ${D}ms`;
    frame = document.createElement('iframe'); frame.title = 'Take Sifter'; frame.setAttribute('allow', 'autoplay; fullscreen');
    frame.style.cssText = `position:fixed;z-index:2147483001;inset:0;width:100%;height:100%;border:0;opacity:0;transition:opacity 300ms;background:${BG}`;
    document.body.append(flood, frame); flood.getBoundingClientRect();
    Object.assign(flood.style, {left: 0, top: 0, width: '100%', height: '100%', borderRadius: 0});
    frame.src = here + 'index.html';
    setTimeout(() => { if(frame){ frame.style.opacity = 1; frame.focus(); } }, D * .85);
    document.documentElement.style.overflow = 'hidden';
    if(fromPop){ pushed = true; return; }   /* the browser's Forward brought us here: the entry is already there */
    /* the address bar takes the page's own address. Relative addresses on this page follow the address bar, so this page's
       address is pinned as its base first: what it loads later still comes from where it always did */
    try{ if(!document.querySelector('base')){ const b = document.createElement('base'); b.href = location.href.split('#')[0]; document.head.prepend(b); }
      history.pushState({sift: 1}, '', new URL(here, document.baseURI).href); pushed = true; }
    catch(e){ try{ history.pushState({sift: 1}, ''); pushed = true; }catch(e2){ pushed = false; } }   /* where the address cannot change (a preview frame), only the back button is wired */
  }
  function hide(fromPop){
    if(!open) return; open = false;
    const r = card.getBoundingClientRect(), f = frame, fl = flood; frame = flood = null;
    document.documentElement.style.overflow = '';
    f.style.opacity = 0;
    setTimeout(() => { f.remove(); Object.assign(fl.style, {left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', borderRadius: getComputedStyle(card).borderRadius, opacity: 0, transition: fl.style.transition + `,opacity ${D}ms`}); setTimeout(() => fl.remove(), D + 40); }, RM ? 0 : 220);
    if(pushed && !fromPop){ pushed = false; try{ history.back(); }catch(e){} }
    card.focus({preventScroll: true});
  }
  document.addEventListener('click', e => { if(!e.target.closest || !e.target.closest('#tcard')) return; if(document.body.classList.contains('cmode')) return; e.preventDefault(); e.stopPropagation(); show(); }, true);
  /* the page asks to be closed; only listen to the page this card opened */
  addEventListener('message', e => { if(open && frame && e.source === frame.contentWindow && e.data && e.data.story === 'close') hide(); });
  addEventListener('popstate', e => { const on = !!(e.state && e.state.sift); if(on && !open) show(true); else if(!on && open){ pushed = false; hide(true); } });
  addEventListener('keydown', e => { if(e.key === 'Escape' && open) hide(); });
})();

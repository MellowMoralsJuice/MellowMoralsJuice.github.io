// Shared motion for every page. Load at the end of <body>, after the page's own scripts have rendered.
(function(){
  const $$ = s => [...document.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;

  // Reading progress
  const pg = document.createElement('div'); pg.className = 'prog'; pg.innerHTML = '<i></i>'; document.body.append(pg);
  let busy = false;
  const prog = () => { pg.firstChild.style.transform = `scaleX(${root.scrollTop / Math.max(1, root.scrollHeight - root.clientHeight)})`; busy = false; };
  addEventListener('scroll', () => { if (!busy){ busy = true; requestAnimationFrame(prog); } }, {passive:true});

  // What fades in. Groups stagger their children; everything else rises on its own.
  const GROUPS = '.two,.fin,.flow,.noise,.gl-grid,.gl-below,.grid2,.art,.values,.chips,.papers,.method,.ideas,.nx,.team,.gl-feat,.lk,.steps,.stops,.tabs,.checks,.dirs';
  const SINGLES = [
    'main section > *',                 // case studies
    '.cw-main section > .wrap > *',     // HOLO-FIT
    '.block > .wrap > *',               // home page sections
    '.proj', '.job', '.resume .side'
  ].join(',');
  const skip = el => el.closest('.hero,header,aside,.cw-side,.topnav') || el.matches('script,style,.rv-off');
  $$(GROUPS).forEach(g => { if (skip(g)) return; [...g.children].forEach((c,i) => { c.classList.add('rv'); c.style.setProperty('--i', Math.min(i, 8)); }); g.dataset.group = ''; });
  $$(SINGLES).forEach(e => { if (skip(e) || e.closest('.rv') || e.hasAttribute('data-group')) return; e.classList.add('rv'); });
  $$('.proj').forEach((p,i) => p.style.setProperty('--i', i % 2));
  $$('.rv-scale, .vid, video').forEach(e => { if (skip(e)) return; e.classList.remove('rv'); e.classList.add('rv-s'); });

  // Count numbers up the first time they are seen (whole numbers only)
  const countUp = el => {
    if (!el || RM) return;
    const m = el.textContent.trim().match(/^(\d+)(?![.,]\d)(.*)$/s); if (!m) return;
    const end = +m[1], rest = m[2], t0 = performance.now(), d = 1100;
    const f = now => { const k = Math.min(1, (now - t0) / d), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(end * e) + rest; if (k < 1) requestAnimationFrame(f); };
    requestAnimationFrame(f);
  };
  const NUM = '.stat .n, .tbox .n, .method b, #bigN';

  // Reveal by vertical position, so items in sideways scrollers and at the very bottom still appear
  const pending = new Set($$('.rv,.rv-s,.bars,.hist,.lk,.big'));
  const reveal = t => { t.classList.add('in'); pending.delete(t); t.querySelectorAll(NUM).forEach(countUp); if (t.matches(NUM)) countUp(t); };
  let queued = false;
  const check = () => {
    queued = false;
    const line = innerHeight * .9, atEnd = scrollY + innerHeight >= root.scrollHeight - 4;
    pending.forEach(t => { const r = t.getBoundingClientRect(); if (r.top < (atEnd ? innerHeight : line) && (r.height || r.width)) reveal(t); });
  };
  const ask = () => { if (!queued){ queued = true; requestAnimationFrame(check); } };
  addEventListener('scroll', ask, {passive:true}); addEventListener('resize', ask); addEventListener('load', ask);
  setTimeout(ask, 60);

  // Images fade in as they load
  $$('main img, .cw-main img, .art img, .thumb img').forEach(img => {
    if (img.complete && img.naturalWidth) return;
    img.classList.add('fade'); const done = () => img.classList.add('ld');
    img.addEventListener('load', done, {once:true}); img.addEventListener('error', done, {once:true});
  });
  root.classList.add('js');

  // Section list: a marker that slides to the current section
  $$('.map, .cw-map').forEach(map => {
    const mk = document.createElement('span'); mk.className = 'mk'; map.prepend(mk); map.classList.add('has-mk');
    const place = () => {
      const a = map.querySelector('a.on'); if (!a){ mk.style.opacity = 0; return; }
      mk.style.opacity = 1; mk.style.height = a.offsetHeight + 'px';
      mk.style.transform = `translateY(${a.offsetTop}px)`;
    };
    new MutationObserver(place).observe(map, {subtree:true, attributes:true, attributeFilter:['class']});
    addEventListener('resize', place); place();
  });
})();

// Fit display text to its container by measuring the real rendered glyph width.
function fitText(){
  document.querySelectorAll('[data-fit]').forEach(el=>{
    const box = el.parentElement.getBoundingClientRect().width;
    el.style.fontSize = '100px';
    const r = document.createRange(); r.selectNodeContents(el);
    const w = r.getBoundingClientRect().width;
    if (w > 0) el.style.fontSize = (100 * box / w * 0.995) + 'px';
  });
  // Like the slide: the photo's top edge comes up over the bottom fifth of CORRINE.
  const name = document.querySelector('h1.name .fit'), card = document.querySelector('.photo-card');
  if (name && card && innerWidth > 900) card.style.marginTop = (-0.2 * parseFloat(name.style.fontSize || 0)) + 'px';
  else if (card) card.style.marginTop = '';
  // WU: the top of its letters lines up with the top of the gradient card behind the photo.
  const wu = document.querySelector('.name.wu'), wuFit = wu && wu.querySelector('.fit'), bg = document.querySelector('.photo-bg');
  if (wu && wuFit && bg && innerWidth > 900){
    wu.style.marginTop = '0px';
    const fs = parseFloat(wuFit.style.fontSize || getComputedStyle(wuFit).fontSize);
    const cs = getComputedStyle(wuFit), ctx = document.createElement('canvas').getContext('2d');
    ctx.font = `${cs.fontWeight} ${fs}px ${cs.fontFamily}`;
    const m = ctx.measureText('WU');
    const lh = wuFit.getBoundingClientRect().height;
    const inkTop = wuFit.getBoundingClientRect().top + (lh - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)) / 2 + m.fontBoundingBoxAscent - m.actualBoundingBoxAscent;
    wu.style.marginTop = (bg.getBoundingClientRect().top - inkTop) + 'px';
  } else if (wu) wu.style.marginTop = '';
}
if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitText);
window.addEventListener('load', fitText);
window.addEventListener('resize', fitText);
fitText();

// Lightbox for images marked .zoom
(function(){
  const lb = document.createElement('div'); lb.className = 'lb';
  const im = document.createElement('img'); lb.appendChild(im);
  document.body.appendChild(lb);
  lb.addEventListener('click', ()=>lb.classList.remove('open'));
  document.addEventListener('keydown', e=>{ if(e.key==='Escape') lb.classList.remove('open'); });
  document.querySelectorAll('img.zoom').forEach(img=>{
    img.addEventListener('click', ()=>{
      im.src = img.dataset.full || img.currentSrc || img.src;
      im.alt = img.alt; lb.classList.add('open');
    });
  });
})();

// Scrollspy for the case study table of contents
(function(){
  const links = [...document.querySelectorAll('.toc a')];
  if (!links.length) return;
  const map = new Map(links.map(a=>[a.getAttribute('href').slice(1), a]));
  const io = new IntersectionObserver(entries=>{
    entries.forEach(en=>{
      if (en.isIntersecting){
        links.forEach(l=>l.classList.remove('on'));
        const a = map.get(en.target.id); if (a) a.classList.add('on');
      }
    });
  }, {rootMargin:'-30% 0px -60% 0px'});
  map.forEach((_, id)=>{ const s = document.getElementById(id); if (s) io.observe(s); });
})();

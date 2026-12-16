{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;

// mobile menu
const mb = $('.menu');
if (mb) mb.addEventListener('click', () => { const o = document.body.classList.toggle('open'); mb.textContent = o ? 'close' : 'menu'; mb.setAttribute('aria-expanded', o); });

// fade in
const fio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); fio.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
$$('.fade, .slide').forEach(el => fio.observe(el));

// home: rotating word + header colour follow the slide in view
const word = $('.word');
if (word) {
  const span = $('span', word), slides = $$('.slide'), intro = $('.intro');
  let cur = null;
  const set = s => {
    if (s === cur) return; cur = s;
    if (!s) { word.classList.add('gone'); return; }
    word.classList.remove('gone');
    word.style.setProperty('--wc', s.dataset.ink);
    if (span.textContent !== s.dataset.word) {
      word.classList.add('swap');
      setTimeout(() => { span.textContent = s.dataset.word; word.classList.remove('swap'); }, 380);
    }
  };
  const at = y => slides.find(x => { const r = x.getBoundingClientRect(); return r.top <= y && r.bottom > y; });
  const pick = () => {
    const mid = at(innerHeight / 2), last = slides[slides.length - 1].getBoundingClientRect();
    if (mid) set(mid); else if (last.bottom < innerHeight / 2 || slides[0].getBoundingClientRect().top > innerHeight / 2) set(null);
    const t = at(34);
    if (t) root.style.setProperty('--hd', t.dataset.hd || t.dataset.ink); else root.style.removeProperty('--hd');
  };
  addEventListener('scroll', pick, { passive: true }); addEventListener('resize', pick); pick();
}

// work: filters, views, hover preview
const tabs = $$('[data-f]'), views = $$('[data-v]');
if (tabs.length) {
  let f = 'all', v = 'grid';
  try { v = localStorage.getItem('teron-view') || 'grid'; } catch (e) {}
  const draw = () => {
    tabs.forEach(b => b.setAttribute('aria-pressed', b.dataset.f === f));
    views.forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v));
    $$('[data-s]').forEach(el => el.hidden = !(f === 'all' || el.dataset.s === f));
    $('.grid').hidden = v !== 'grid'; $('.index').hidden = v !== 'index';
  };
  tabs.forEach(b => b.addEventListener('click', () => { f = b.dataset.f; draw(); }));
  views.forEach(b => b.addEventListener('click', () => { v = b.dataset.v; try { localStorage.setItem('teron-view', v); } catch (e) {} draw(); }));
  draw();
  const peek = $('.peek'), pimg = $('img', peek);
  $$('.row').forEach(r => {
    r.addEventListener('mouseenter', () => { pimg.src = r.dataset.img; peek.classList.add('on'); });
    r.addEventListener('mouseleave', () => peek.classList.remove('on'));
    r.addEventListener('mousemove', e => { peek.style.left = e.clientX + 'px'; peek.style.top = e.clientY + 'px'; });
  });
}

// contact form: sent by FormSubmit to info@teronstudio.com when live, a note anywhere else
const form = $('form[name=contact]');
if (form) form.addEventListener('submit', async e => {
  e.preventDefault();
  const note = $('.note', form), btn = $('button', form), live = /teronstudio\.com$|github\.io$/.test(location.hostname);
  if (!live) { note.textContent = 'This is a preview: the form starts sending once the site is live on teronstudio.com. Until then, email info@teronstudio.com.'; return; }
  btn.disabled = true; note.textContent = 'Sending…';
  try {
    const ac = new AbortController(), t = setTimeout(() => ac.abort(), 20000);
    const data = Object.fromEntries(new FormData(form));
    const r = await fetch('https://formsubmit.co/ajax/info@teronstudio.com', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data), signal: ac.signal });
    clearTimeout(t);
    const j = await r.json().catch(() => ({}));
    if (!r.ok || String(j.success) !== 'true') throw 0;
    form.reset(); note.textContent = 'Thank you. We will be in touch shortly.';
  } catch (err) { note.textContent = 'Something went wrong. Please email info@teronstudio.com.'; }
  btn.disabled = false;
});
}

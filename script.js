/* EDIT: WhatsApp number confirmed by the doctor, digits only with country code, e.g. 9198XXXXXXXX.
   WhatsApp buttons stay hidden while this is empty. */
const WHATSAPP_NUMBER = '';
const WHATSAPP_MESSAGE = 'Hello, I would like to enquire about a SuperPATH hip replacement consultation with Dr. Gazanfar Patel.';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.classList.add('js');

// WhatsApp
if (/^\d{10,15}$/.test(WHATSAPP_NUMBER)) {
  $$('[data-wa]').forEach(a => {
    a.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;
    a.hidden = false;
  });
}

// Missing photographs show a labelled placeholder
$$('.photo img').forEach(img => {
  const fail = () => img.closest('.photo').classList.add('empty');
  img.addEventListener('error', fail);
  if (img.complete && !img.naturalWidth) fail();
});

// Photos settle into place when they scroll into view
if ('IntersectionObserver' in window && !reduced) {
  const seen = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('seen'); seen.unobserve(e.target); }
  }), { threshold: 0.2 });
  $$('.photo:not(.portrait)').forEach(p => seen.observe(p));
}

// Mobile menu
const burger = $('.burger'), menu = $('#menu');
const setMenu = open => { menu.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); };
burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); burger.focus(); }
});

// Reveal on scroll (smooth anchor scrolling is handled in CSS)
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  $$('.reveal').forEach(el => io.observe(el));

  // Counter for the verified experience figure
  const counter = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    counter.unobserve(e.target);
    if (reduced) return;
    const end = Number(e.target.dataset.count), start = performance.now();
    const tick = now => {
      const p = Math.min((now - start) / 900, 1);
      e.target.textContent = Math.round(end * p);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }), { threshold: 1 });
  $$('[data-count]').forEach(el => counter.observe(el));
} else {
  $$('.reveal').forEach(el => el.classList.add('in'));
}

// Active navigation and back to top
const links = $$('#menu a');
const targets = links.map(a => $(a.getAttribute('href')));
const totop = $('.totop');
let queued = false;
const onScroll = () => {
  queued = false;
  let current = null;
  [...targets].sort((a, b) => a.offsetTop - b.offsetTop).forEach(t => {
    if (t.getBoundingClientRect().top < innerHeight * 0.4) current = t.id;
  });
  links.forEach(a => {
    const on = a.hash === '#' + current;
    a.classList.toggle('active', on);
    on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
  });
  totop.hidden = scrollY < 900;
};
addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } }, { passive: true });
onScroll();
totop.addEventListener('click', () => scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }));

// FAQ accordion
$$('.q button').forEach(btn => btn.addEventListener('click', () => {
  const open = btn.getAttribute('aria-expanded') !== 'true';
  btn.setAttribute('aria-expanded', open);
  document.getElementById(btn.getAttribute('aria-controls')).classList.toggle('open', open);
}));

// Lightbox
const box = $('.lightbox'), big = $('img', box), caption = $('p', box);
let set = [], index = 0;
const show = i => {
  index = (i + set.length) % set.length;
  const img = $('img', set[index]);
  big.src = img.currentSrc || img.src;
  big.alt = caption.textContent = img.alt;
};
$$('.photo[data-zoom]').forEach(fig => {
  const open = () => {
    if (fig.classList.contains('empty')) return;
    set = $$('.photo[data-zoom]:not(.empty)');
    show(set.indexOf(fig));
    box.showModal();
  };
  fig.tabIndex = 0;
  fig.setAttribute('role', 'button');
  fig.addEventListener('click', open);
  fig.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
});
$('.close', box).addEventListener('click', () => box.close());
$('.prev', box).addEventListener('click', () => show(index - 1));
$('.next', box).addEventListener('click', () => show(index + 1));
box.addEventListener('click', e => { if (e.target === box) box.close(); });
box.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') show(index - 1);
  if (e.key === 'ArrowRight') show(index + 1);
});

// Swipe between photographs on touch screens
let startX = null;
big.addEventListener('touchstart', e => { startX = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
big.addEventListener('touchend', e => {
  if (startX === null) return;
  const moved = e.changedTouches[0].clientX - startX;
  if (Math.abs(moved) > 50) show(index + (moved < 0 ? 1 : -1));
  startX = null;
}, { passive: true });

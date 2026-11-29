// Operose Industries: small enhancements only. The page still works if JS is off.
// ('js' class is added by an inline script in <head>)

// Loading screen: hide once everything has loaded, but show for at least ~0.7s so it never
// just flickers; a 5s fallback guarantees it can never get stuck.
const loader = document.querySelector('.loader');
const shownAt = performance.now();
const hideLoader = () => loader.classList.add('done');
window.scrollTo({ top: 0, behavior: 'instant' });         // start at Home, hidden behind the loader
addEventListener('load', () => window.scrollTo({ top: 0, behavior: 'instant' }));
addEventListener('load', () => setTimeout(hideLoader, Math.max(0, 700 - (performance.now() - shownAt))));
setTimeout(hideLoader, 5000);

// Header background + top progress bar on scroll
const header = document.querySelector('.site-header');
const progress = document.querySelector('.progress');
function onScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  header.classList.toggle('scrolled', scrollY > 20);
  progress.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Mobile menu
const toggle = document.querySelector('.nav-toggle');
const menu = document.getElementById('menu');
function setMenu(open) {
  toggle.setAttribute('aria-expanded', open);
  toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  menu.classList.toggle('open', open);
}
toggle.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

// Fade elements in as they scroll into view; siblings cascade one after another
const io = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
}, { rootMargin: '0px 0px -8% 0px' });
document.querySelectorAll('.reveal').forEach(el => {
  const siblings = [...el.parentElement.children].filter(c => c.classList.contains('reveal'));
  el.style.setProperty('--d', `${siblings.indexOf(el) * 0.09}s`);
  io.observe(el);
});

// Highlight the menu link for the section currently on screen
const links = [...menu.querySelectorAll('a[href^="#"]')];
const sections = [...document.querySelectorAll('main > section[id]')];
function updateCurrent() {
  const line = scrollY + innerHeight * 0.35;          // a point 35% down the screen
  const atBottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 4;
  let id = 'top';                                     // the hero counts as Home
  sections.forEach(s => { if (s.offsetTop <= line) id = s.id; });
  if (atBottom) id = sections[sections.length - 1].id;
  links.forEach(a => a.classList.toggle('current', a.getAttribute('href') === `#${id}`));
}
addEventListener('scroll', updateCurrent, { passive: true });
addEventListener('resize', updateCurrent);
updateCurrent();

// Once the footer is fully visible, the floating contact pill glides into its centre
const dock = document.querySelector('.dock');
const footer = document.querySelector('.footer');
function placeDock() {
  const r = footer.getBoundingClientRect();
  const docked = r.top >= 0 && r.bottom <= innerHeight + 1;
  dock.classList.toggle('docked', docked);
  // centre the pill on the footer (phones: in the space reserved under the stacked footer text)
  const offset = innerWidth <= 600 ? 20 : (r.height - dock.offsetHeight) / 2;
  dock.style.bottom = docked ? `${innerHeight - r.bottom + offset}px` : '';
}
addEventListener('scroll', placeDock, { passive: true });
addEventListener('resize', placeDock);
new ResizeObserver(placeDock).observe(document.body);   // page grows as images load
placeDock();

// Image carousels: arrows, dots and swipe
const icon = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
document.querySelectorAll('[data-carousel]').forEach(car => {
  const slides = [...car.querySelectorAll(':scope > img')];
  let index = 0;

  const dots = document.createElement('div');
  dots.className = 'dots';
  slides.forEach((_, n) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', `Show image ${n + 1}`);
    b.onclick = () => show(n);
    dots.append(b);
  });

  const arrow = (cls, label, path, step) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `arrow ${cls}`;
    b.setAttribute('aria-label', label);
    b.innerHTML = icon(path);
    b.onclick = () => show(index + step);
    return b;
  };
  car.append(arrow('prev', 'Previous image', 'm15 18-6-6 6-6', -1),
             arrow('next', 'Next image', 'm9 18 6-6-6-6', 1), dots);

  function show(n) {
    index = (n + slides.length) % slides.length;
    slides.forEach((img, k) => {
      img.classList.toggle('active', k === index);
      if (k === index) img.loading = 'eager';
    });
    [...dots.children].forEach((d, k) => d.setAttribute('aria-current', k === index));
  }

  let startX = null;
  car.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
  car.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - startX;
    if (startX !== null && Math.abs(dx) > 40) show(index + (dx < 0 ? 1 : -1));
    startX = null;
  });

  show(0);
});

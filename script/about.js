// The desktop collage follows page scroll. On small screens use the dots or swipe.
const aboutSection = document.getElementById('abouts');
const collage = document.getElementById('aboutCollage');
const tiles = [...collage.children];
const dots = document.querySelectorAll('.collage-dot');
const stickyCollage = matchMedia('(min-width: 961px) and (min-height: 680px) and (prefers-reduced-motion: no-preference)');
let lastScrollGroup;

function showGroup(group) {
  tiles.forEach((tile, index) => { tile.hidden = Math.floor(index / 4) !== group; });
  dots.forEach((dot, index) => dot.setAttribute('aria-pressed', group === index));
}

function updateCollage() {
  if (!stickyCollage.matches) return;
  const rect = aboutSection.getBoundingClientRect();
  const group = -rect.top > (rect.height - innerHeight) * .45 ? 1 : 0;
  if (lastScrollGroup === group) return;
  lastScrollGroup = group;
  showGroup(group);
}

dots.forEach((dot, index) => dot.addEventListener('click', () => showGroup(index)));
let startPoint;
collage.addEventListener('touchstart', event => {
  startPoint = event.touches.length === 1 ? event.touches[0] : null;
}, { passive: true });
collage.addEventListener('touchend', event => {
  if (!startPoint) return;
  const end = event.changedTouches[0];
  const dx = end.clientX - startPoint.clientX;
  const dy = end.clientY - startPoint.clientY;
  if (Math.abs(dx) > Math.max(45, Math.abs(dy))) showGroup(dx < 0 ? 1 : 0);
  startPoint = null;
}, { passive: true });

window.addEventListener('scroll', updateCollage, { passive: true });
window.addEventListener('resize', updateCollage);
new ResizeObserver(updateCollage).observe(aboutSection);

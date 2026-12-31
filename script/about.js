// The desktop collage follows page scroll. On small screens use the dots or swipe.
const aboutSection = document.getElementById('abouts');
const collage = document.getElementById('aboutCollage');
const tiles = [...collage.children];
const captions = [
  ['hrmax', 'I traced payroll bugs from a form to its SQL query.'],
  ['adventure', 'I reused scene IDs so replay skips the AI call.'],
  ['energy', 'I tied each switch in the app to a circuit.'],
  ['energy', 'I sent relay commands through Realtime Database.'],
  ['casa', 'I kept rooms separate from the stays booked in them.'],
  ['energy', 'I kept the app’s metadata in Cloud Firestore.'],
  ['hrmax', 'I tracked desktop changes in GitLab at Nexen.'],
  ['adventure', 'I returned a job ID while the story was being written.']
];
tiles.forEach((tile, i) => {
  const [key, text] = captions[i];
  const label = tile.querySelector('strong').textContent;
  const flip = document.createElement('button');
  flip.type = 'button';
  flip.title = 'Flip ' + label + ' card';
  flip.setAttribute('aria-expanded', 'false');
  const face = document.createElement('span');
  face.append(...tile.childNodes);
  const note = document.createElement('span');
  note.textContent = text;
  note.hidden = true;
  const link = document.createElement('a');
  link.href = '#case-' + key;
  link.textContent = key === 'adventure' ? 'Story game ↗' : document.querySelector('#featured-' + key + ' h3').textContent + ' ↗';
  link.setAttribute('aria-haspopup', 'dialog');
  link.hidden = true;
  flip.append(face, note);
  tile.append(flip, link);
  flip.addEventListener('click', () => {
    flip.setAttribute('aria-expanded', note.hidden);
    for (const part of flip.children) part.hidden = !part.hidden;
    link.hidden = note.hidden;
  });
});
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

// Global & reusable portfolio logic: icons, nav scroll-spy, mobile drawer, theme toggle, and scroll-reveal.

// ── Scroll-spy active nav link (top-level sections only) ──
const sections = [...document.querySelectorAll('main > section[id], main > div[id]')];
const links = document.querySelectorAll('.navigations a');
let currentSection;

function updateActiveNav() {
  const triggerY = window.innerHeight * 0.35;
  const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;

  let activeId = sections[0]?.id;
  if (atBottom) {
    activeId = sections[sections.length - 1]?.id;
  } else {
    for (const section of sections) {
      if (section.getBoundingClientRect().top > triggerY) break;
      activeId = section.id;
    }
  }

  if (activeId === currentSection) return;
  currentSection = activeId;
  links.forEach(link => {
    if (link.hash.slice(1) === activeId) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}

window.addEventListener('scroll', updateActiveNav, { passive: true });
window.addEventListener('resize', updateActiveNav, { passive: true });
// Wait for layout and refresh when fonts or skill examples change section heights.
new ResizeObserver(updateActiveNav).observe(document.body);

// ── Theme toggle (light / system / dark) ──
const themeBtns = document.querySelectorAll('.theme-tooltip button');
const systemDark = window.matchMedia('(prefers-color-scheme: dark)');
let themeMode = 'system';

// Keep both controls usable when the browser blocks site storage.
function savePreference(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch { /* The choice still applies to this page. */ }
}

function applyTheme(mode) {
  themeMode = mode;
  const isDark = mode === 'dark' || (mode === 'system' && systemDark.matches);
  document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
  savePreference('theme', mode);

  themeBtns.forEach(btn => {
    btn.setAttribute('aria-pressed', btn.dataset.theme === mode);
  });

  // Sync Cloudflare Turnstile widget if contacts.js is loaded
  if (typeof window.renderTurnstile === 'function') window.renderTurnstile();
}

// Expose globally so overlays.js terminal `theme` command can reuse it
window.applyTheme = applyTheme;

const picker = document.querySelector('.palette-picker');
const paletteToggle = picker.querySelector('summary');
const swatches = [...picker.querySelectorAll('input')];

function applyPalette(swatch) {
  document.documentElement.dataset.palette = swatch.value;
  paletteToggle.setAttribute('aria-label', `Choose color theme, current theme ${swatch.title}`);
}

try {
  themeMode = localStorage.getItem('theme') || themeMode;
  const saved = localStorage.getItem('palette');
  const match = swatches.find(swatch => swatch.value === saved);
  if (match) match.checked = true;
} catch { /* Use the defaults. */ }

applyTheme(themeMode);
applyPalette(picker.querySelector('input:checked'));

picker.addEventListener('toggle', () => {
  if (picker.open) {
    picker.querySelector('fieldset').scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }
});

picker.addEventListener('change', event => {
  applyPalette(event.target);
  savePreference('palette', event.target.value);
});

picker.addEventListener('keydown', event => {
  if (event.key === 'Escape' && picker.open) {
    picker.open = false;
    paletteToggle.focus();
  }
});

function dismissPicker(event) {
  if (picker.open && !picker.contains(event.target)) picker.open = false;
}

document.addEventListener('pointerdown', dismissPicker);
document.addEventListener('focusin', dismissPicker);

themeBtns.forEach(btn => {
  btn.addEventListener('click', () => applyTheme(btn.dataset.theme));
});

systemDark.addEventListener('change', () => {
  if (themeMode === 'system') applyTheme('system');
});

// ── Global staggered scroll-reveal (.reveal in style/general.css) ──
const revealSelectors = [
  '.f-header',
  '.featured',
  '.project-header',
  '.project-wrapper .box',
  '.experience-header',
  '.skill-workbench',
  '.timeline .box',
  '.education-card',
  '.about-card',
  '.about-collage',
  '.contact-intro',
  '.contact-card'
].join(', ');

const revealEls = document.querySelectorAll(revealSelectors);
revealEls.forEach(el => {
  el.classList.add('reveal');
  const siblings = [...el.parentElement.children].filter(child => child.matches(revealSelectors));
  const idx = siblings.indexOf(el);
  if (idx > 0) el.style.setProperty('--reveal-delay', `${Math.min(idx * 80, 320)}ms`);
});

const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    el.classList.add('in-view');
    el.addEventListener('transitionend', () => {
      el.style.removeProperty('--reveal-delay');
      el.style.willChange = 'auto';
    }, { once: true });
    revealObserver.unobserve(el);
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

revealEls.forEach(el => revealObserver.observe(el));

// Mobile drawer stays out of the tab order whenever it is offscreen.
const mobileNav = window.matchMedia('(max-width: 640px)');
const navToggle = document.getElementById('toggleAbsolute');
const navMenu = document.getElementById('navMenu');
const mainContent = document.querySelector('main');
const skipLink = document.querySelector('.skip-link');

function setDrawer(open) {
  document.body.classList.toggle('nav-open', open);
  navToggle.setAttribute('aria-expanded', open);
  navToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  navMenu.inert = mobileNav.matches && !open;
  mainContent.inert = open;
  skipLink.inert = open;
  if (open) {
    navMenu.scrollTop = 0;
    const current = navMenu.querySelector('[aria-current]') || links[0];
    current.focus({ preventScroll: true });
    current.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }
}

function closeDrawer() {
  if (!document.body.classList.contains('nav-open')) return;
  setDrawer(false);
  navToggle.focus({ preventScroll: true });
}

setDrawer(false);
mobileNav.addEventListener('change', () => setDrawer(false));
navToggle.addEventListener('click', () => {
  if (navMenu.inert) setDrawer(true);
  else closeDrawer();
});
document.getElementById('navOverlay').addEventListener('click', closeDrawer);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') closeDrawer();
});
links.forEach(link => link.addEventListener('click', closeDrawer));

// Dynamic results use the same local SVG sprite as static controls.
function portfolioIcon(name) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  const use = document.createElementNS(ns, 'use');
  use.setAttribute('href', 'src/icons.svg#' + name);
  svg.classList.add('icon');
  svg.setAttribute('aria-hidden', 'true');
  svg.append(use);
  return svg;
}

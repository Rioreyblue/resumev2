// Global & reusable portfolio logic: icons, nav scroll-spy, mobile drawer, theme toggle, and scroll-reveal.

// ── Scroll-spy active nav link (top-level sections only) ──
const sections = [...document.querySelectorAll('main > section[id], main > div[id]')];
const links = document.querySelectorAll('.navigations a');
let currentSection;
let previousSection, settledSection, settleTimer;

// Anchor one progress line to the sidebar edge or the active sticky header.
const mobileNav = window.matchMedia('(max-width: 640px)');
const sidebar = window.matchMedia('(min-width: 1025px)');
const navMenu = document.getElementById('navMenu');
const progressLine = document.createElement('div');
progressLine.className = 'reading-progress';
progressLine.setAttribute('aria-hidden', 'true');

function placeProgress() {
  const parent = sidebar.matches ? document.body :
    mobileNav.matches ? document.querySelector('.header-mobile') : navMenu;
  parent.append(progressLine);
  // The body observer below measures the initial layout once the page is ready.
}

function updateActiveNav() {
  const triggerY = window.innerHeight * 0.35;
  const range = document.documentElement.scrollHeight - window.innerHeight;
  const atBottom = window.scrollY >= range - 4;

  let activeId = sections[0]?.id;
  if (atBottom) {
    activeId = sections[sections.length - 1]?.id;
  } else {
    for (const section of sections) {
      if (section.getBoundingClientRect().top > triggerY) break;
      activeId = section.id;
    }
  }

  const progress = range > 0 ? Math.max(0, Math.min(1, window.scrollY / range)) : 0;
  progressLine.style.transform = sidebar.matches ? `scaleY(${progress})` : `scaleX(${progress})`;

  if (activeId === currentSection) return;
  currentSection = activeId;
  // Ignore sections crossed in passing during a long scroll.
  clearTimeout(settleTimer);
  settleTimer = setTimeout(() => {
    if (settledSection !== activeId) {
      previousSection = settledSection;
      settledSection = activeId;
    }
  }, 350);
  links.forEach(link => {
    if (link.hash.slice(1) === activeId) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}

placeProgress();
sidebar.addEventListener('change', placeProgress);
mobileNav.addEventListener('change', placeProgress);
window.addEventListener('scroll', updateActiveNav, { passive: true });
window.addEventListener('resize', updateActiveNav, { passive: true });
// Wait for layout and refresh when fonts or skill examples change section heights.
new ResizeObserver(updateActiveNav).observe(document.body);

// ── Theme toggle (light / system / dark) ──
const themeBtns = document.querySelectorAll('.theme-tooltip button');
const systemDark = window.matchMedia('(prefers-color-scheme: dark)');
const root = document.documentElement;

// Keep both controls usable when the browser blocks site storage.
function savePreference(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch { /* The choice still applies to this page. */ }
}

function applyTheme(mode) {
  root.dataset.mode = mode;
  const isDark = mode === 'dark' || (mode === 'system' && systemDark.matches);
  root.dataset.theme = isDark ? 'dark' : 'light';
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

const initialSwatch = swatches.find(swatch => swatch.value === root.dataset.palette) || swatches[0];
initialSwatch.checked = true;
applyTheme(root.dataset.mode || 'system');
applyPalette(initialSwatch);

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
  if (root.dataset.mode === 'system') applyTheme('system');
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
    }, { once: true });
    revealObserver.unobserve(el);
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

revealEls.forEach(el => revealObserver.observe(el));

// Mobile drawer stays out of the tab order whenever it is offscreen.
const navToggle = document.getElementById('toggleAbsolute');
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
navMenu.querySelectorAll('a[href^="#"]').forEach(link => link.addEventListener('click', closeDrawer));

// Dynamic results use the same local SVG sprite as static controls.
function portfolioIcon(name) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  const use = document.createElementNS(ns, 'use');
  use.setAttribute('href', 'src/icons.svg#' + name);
  svg.classList.add('icon');
  svg.setAttribute('aria-hidden', 'true');
  svg.append(use);
  if (name === 'watch') {
    svg.setAttribute('viewBox', '0 0 24 24');
    const hand = document.createElementNS(ns, 'path');
    hand.classList.add('watch-hand');
    hand.setAttribute('d', 'M12 14V9');
    svg.append(hand);
  }
  return svg;
}

function setCopyFeedback(button, copied) {
  const icon = button.querySelector('svg');
  icon.querySelector('use').setAttribute('href', copied ? 'src/icons.svg#check' : 'src/icons.svg#copy');
  icon.classList.toggle('success-check', copied);
}

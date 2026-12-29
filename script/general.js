// Global & reusable portfolio logic: icons, nav scroll-spy, mobile drawer, theme toggle, and scroll-reveal.

// ── Scroll-spy active nav link (top-level sections only) ──
const sections = [...document.querySelectorAll('main > section[id], main > div[id]')];
const links = document.querySelectorAll('.navigations a');

function updateActiveNav() {
  const triggerY = window.innerHeight * 0.35;
  const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;

  let activeId = sections[0]?.id;
  if (atBottom) {
    activeId = sections[sections.length - 1]?.id;
  } else {
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= triggerY) {
        activeId = section.id;
      }
    }
  }

  links.forEach(link => {
    link.classList.toggle('active', link.getAttribute('href') === `#${activeId}`);
  });
}

window.addEventListener('scroll', updateActiveNav, { passive: true });
window.addEventListener('resize', updateActiveNav, { passive: true });
updateActiveNav();

// ── Theme toggle (light / system / dark) ──
const themeBtns = document.querySelectorAll('.theme-tooltip div');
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
    btn.classList.toggle('active', btn.dataset.theme === mode);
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
  'project-header',
  '.project-wrapper .box',
  '.experience-header',
  '.experience-wrapper .box',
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

// ── Icons & mobile navigation drawer ──
document.addEventListener('DOMContentLoaded', () => {
  if (window.lucide) lucide.createIcons();

  const toggle = document.getElementById('toggleAbsolute');
  const navOverlay = document.getElementById('navOverlay');

  const closeNav = () => {
    document.body.classList.remove('nav-open');
    toggle?.setAttribute('aria-expanded', 'false');
  };

  if (toggle) {
    toggle.addEventListener('click', () => {
      document.body.classList.toggle('nav-open');
      toggle.setAttribute('aria-expanded', document.body.classList.contains('nav-open'));
    });
  }

  navOverlay?.addEventListener('click', closeNav);
  document.querySelectorAll('.navigations a').forEach(link => {
    link.addEventListener('click', closeNav);
  });
});

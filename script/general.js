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

function applyTheme(mode) {
  const isDark = mode === 'dark' || (mode === 'system' && systemDark.matches);
  document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
  localStorage.setItem('theme', mode);

  themeBtns.forEach(btn => {
    btn.classList.toggle('active', btn.dataset.theme === mode);
  });

  // Sync Cloudflare Turnstile widget if contacts.js is loaded
  if (typeof window.renderTurnstile === 'function') window.renderTurnstile();
}

// Expose globally so overlays.js terminal `theme` command can reuse it
window.applyTheme = applyTheme;

applyTheme(localStorage.getItem('theme') || 'system');

themeBtns.forEach(btn => {
  btn.addEventListener('click', () => applyTheme(btn.dataset.theme));
});

systemDark.addEventListener('change', () => {
  if ((localStorage.getItem('theme') || 'system') === 'system') {
    applyTheme('system');
  }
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

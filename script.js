// highlight the nav link whose section is in view
const sections = document.querySelectorAll('main section[id], main div[id]');
const links    = document.querySelectorAll('.navigations a');

const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (!entry.isIntersecting) return;

        links.forEach(link => {
            link.classList.toggle(
                'active',
                link.getAttribute('href') === `#${entry.target.id}`
            );
        });
    });
}, {
    rootMargin: '-40% 0px -55% 0px',
    threshold: 0
});

sections.forEach(s => observer.observe(s));


// click

document.addEventListener('DOMContentLoaded', () => {
  // Render all [data-lucide] elements
  if (window.lucide) lucide.createIcons();

  // Now wire up your listeners — safely
  const toggle = document.getElementById('toggleAbsolute');
  const navOverlay = document.getElementById('navOverlay');

  if (toggle) {
    toggle.addEventListener('click', () => {
      document.body.classList.toggle('nav-open');
      toggle.setAttribute('aria-expanded',
        document.body.classList.contains('nav-open'));
    });
  }

  if (navOverlay) {
    navOverlay.addEventListener('click', () => {
      document.body.classList.remove('nav-open');
      toggle?.setAttribute('aria-expanded', 'false');
    });
  }
});

// ADDED: theme toggle (light / system / dark)
const themeBtns = document.querySelectorAll('.theme-tooltip div');
const systemDark = window.matchMedia('(prefers-color-scheme: dark)');

function applyTheme(mode) {
  const isDark = mode === 'dark' || (mode === 'system' && systemDark.matches);
  document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
  localStorage.setItem('theme', mode);

  themeBtns.forEach(btn => {
    btn.classList.toggle('active', btn.dataset.theme === mode);
  });

  // ADDED: keep Cloudflare Turnstile synced with light/dark theme
  if (typeof renderTurnstile === 'function') renderTurnstile();
}

// Apply saved theme on load (defaults to system)
applyTheme(localStorage.getItem('theme') || 'system');

// Switch theme when a button is clicked
themeBtns.forEach(btn => {
  btn.addEventListener('click', () => applyTheme(btn.dataset.theme));
});

// Follow OS theme changes when system mode is selected
systemDark.addEventListener('change', () => {
  if ((localStorage.getItem('theme') || 'system') === 'system') {
    applyTheme('system');
  }
});

// CHANGED: global staggered scroll-reveal across all sections (matches eugenebadato.com fade-up feel)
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
  // Stagger sibling items inside the same grid/section (max 320ms so scrolling feels snappy)
  const siblings = [...el.parentElement.children].filter(child => child.matches(revealSelectors));
  const idx = siblings.indexOf(el);
  if (idx > 0) el.style.transitionDelay = `${Math.min(idx * 80, 320)}ms`;
});

const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    el.classList.add('in-view');
    // Clear entrance delay after finishing so card hover effects respond immediately
    el.addEventListener('transitionend', () => {
      el.style.transitionDelay = '';
      el.style.willChange = 'auto';
    }, { once: true });
    revealObserver.unobserve(el);
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

revealEls.forEach(el => revealObserver.observe(el));

// ADDED: copy email button in Contacts section
const copyEmailBtn = document.getElementById('copyEmailBtn');
const contactEmail = document.getElementById('contactEmail');
if (copyEmailBtn && contactEmail) {
  copyEmailBtn.addEventListener('click', async () => {
    await navigator.clipboard.writeText(contactEmail.textContent.trim());
    const status = document.getElementById('contactStatus');
    if (status) {
      status.textContent = 'Email copied!';
      setTimeout(() => (status.textContent = ''), 2000);
    }
  });
}

// CHANGED: updated to your real Cloudflare Turnstile Site Key (keep Secret Key strictly on your backend!)
const TURNSTILE_SITE_KEY = '0x4AAAAAAHF1z57hGJ9i92IG';
const CONTACT_ENDPOINT = ''; // Paste your backend / Cloudflare Worker / Formspree URL here
let turnstileWidgetId = null;
let turnstileToken = '';

function renderTurnstile() {
  const container = document.getElementById('turnstileWidget');
  if (!window.turnstile || !container) return;

  if (turnstileWidgetId !== null) {
    turnstile.remove(turnstileWidgetId);
    turnstileWidgetId = null;
    turnstileToken = '';
  }

  turnstileWidgetId = turnstile.render(container, {
    sitekey: TURNSTILE_SITE_KEY,
    theme: document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light',
    callback: token => { turnstileToken = token; },
    'expired-callback': () => { turnstileToken = ''; },
    'error-callback': () => { turnstileToken = ''; }
  });
}

// Called automatically by Cloudflare api.js (?onload=initTurnstile&render=explicit)
window.initTurnstile = renderTurnstile;

// ADDED: selectable service pills in Contacts form
const serviceChips = document.querySelectorAll('.service-chip');
const contactService = document.getElementById('contactService');
serviceChips.forEach(chip => {
  chip.addEventListener('click', () => {
    const isActive = chip.classList.contains('active');
    serviceChips.forEach(c => c.classList.remove('active'));
    chip.classList.toggle('active', !isActive);
    if (contactService) contactService.value = isActive ? '' : chip.dataset.value;
  });
});

// CHANGED: Contacts form submit handler wired with Turnstile token check + optional backend fetch
const contactForm = document.getElementById('contactForm');
if (contactForm) {
  contactForm.addEventListener('submit', async e => {
    e.preventDefault();
    const status = document.getElementById('contactStatus');

    if (!turnstileToken) {
      if (status) status.textContent = 'Please complete the Cloudflare verification first.';
      return;
    }

    const payload = {
      name: contactForm.name.value.trim(),
      email: contactForm.email.value.trim(),
      service: contactService?.value || '',
      message: contactForm.message.value.trim(),
      turnstileToken
    };

    if (!CONTACT_ENDPOINT) {
      if (status) status.textContent = 'Verified! Add your CONTACT_ENDPOINT in script.js to send emails.';
      contactForm.reset();
      serviceChips.forEach(c => c.classList.remove('active'));
      if (window.turnstile && turnstileWidgetId !== null) turnstile.reset(turnstileWidgetId);
      turnstileToken = '';
      return;
    }

    try {
      if (status) status.textContent = 'Sending...';
      const res = await fetch(CONTACT_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Request failed');
      if (status) status.textContent = 'Message sent! I will reply soon.';
      contactForm.reset();
      serviceChips.forEach(c => c.classList.remove('active'));
    } catch {
      if (status) status.textContent = 'Failed to send. Please email me directly.';
    } finally {
      if (window.turnstile && turnstileWidgetId !== null) turnstile.reset(turnstileWidgetId);
      turnstileToken = '';
    }
  });
}

// resume
// smooth scroll for in-page anchor links only
// document.querySelectorAll('a[href^="#"]').forEach(a => {
//     a.addEventListener('click', e => {
//         const href = a.getAttribute('href');
//         if (!href || href === '#') return;              // skip empty anchors
//         const target = document.querySelector(href);
//         if (!target) return;
//         e.preventDefault();
//         target.scrollIntoView({ behavior: 'smooth' });
//     });
// });
// CHANGED: match only top-level sections (main > ...) so inner IDs like #aboutCollage, #serviceChips, and #turnstileWidget don't clear the active nav link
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

  // ADDED: close mobile nav drawer when a nav link is tapped
  document.querySelectorAll('.navigations a').forEach(link => {
    link.addEventListener('click', () => {
      document.body.classList.remove('nav-open');
      toggle?.setAttribute('aria-expanded', 'false');
    });
  });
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
  if (idx > 0) el.style.setProperty('--reveal-delay', `${Math.min(idx * 80, 320)}ms`);
});

const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    el.classList.add('in-view');
    // Clear entrance delay after finishing so card hover effects respond immediately
    el.addEventListener('transitionend', () => {
      el.style.removeProperty('--reveal-delay');
      el.style.willChange = 'auto';
    }, { once: true });
    revealObserver.unobserve(el);
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

revealEls.forEach(el => revealObserver.observe(el));

// ADDED: About collage — driven strictly by global page scroll through sticky #abouts (4 photos at a time)
const aboutCollage = document.getElementById('aboutCollage');
const aboutSection = document.getElementById('abouts');
const collageDots = document.querySelectorAll('.collage-dot');

if (aboutCollage && aboutSection) {
  const aboutPhotoSets = [
    [
      { src: 'src/imgs/about-1.png', alt: 'Photo 1 — workshop / class' },
      { src: 'src/imgs/about-2.png', alt: 'Photo 2 — candid / friends' },
      { src: 'src/imgs/about-3.png', alt: 'Photo 3 — team / event' },
      { src: 'src/imgs/about-4.png', alt: 'Photo 4 — workspace / demo' }
    ],
    [
      { src: 'src/imgs/about-5.png', alt: 'Photo 5 — hackathon / build' },
      { src: 'src/imgs/about-6.png', alt: 'Photo 6 — hardware / iot' },
      { src: 'src/imgs/about-7.png', alt: 'Photo 7 — coffee / coding' },
      { src: 'src/imgs/about-8.png', alt: 'Photo 8 — demo day' }
    ]
  ];

  // Preload second set so the swap doesn't flicker
  aboutPhotoSets[1].forEach(({ src }) => { new Image().src = src; });

  const collageImgs = aboutCollage.querySelectorAll('img');
  let activeSet = 0;
  let swapTimer = null;

  function setAboutPhotoSet(nextSet) {
    if (nextSet === activeSet) return;
    activeSet = nextSet;

    collageDots.forEach((dot, i) => dot.classList.toggle('active', i === activeSet));
    aboutCollage.classList.add('swapping');

    clearTimeout(swapTimer);
    swapTimer = setTimeout(() => {
      aboutPhotoSets[activeSet].forEach((item, i) => {
        if (!collageImgs[i]) return;
        collageImgs[i].src = item.src;
        collageImgs[i].alt = item.alt;
      });
      aboutCollage.classList.remove('swapping');
    }, 300);
  }

  function updateAboutPhotosOnScroll() {
    const rect = aboutSection.getBoundingClientRect();
    const scrollable = aboutSection.offsetHeight - window.innerHeight;
    let targetSet = 0;

    if (scrollable > 0) {
      const progress = -rect.top / scrollable;
      targetSet = progress >= 0.45 ? 1 : 0;
    } else {
      targetSet = rect.top < window.innerHeight * 0.15 ? 1 : 0;
    }
    setAboutPhotoSet(targetSet);
  }

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      updateAboutPhotosOnScroll();
      ticking = false;
    });
  }, { passive: true });
  updateAboutPhotosOnScroll();
}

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
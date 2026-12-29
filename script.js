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

  // Also wire up Bot & Terminal triggers (both header and hero buttons)
  const chatOverlay = document.getElementById('chatOverlay');
  const chatInput = document.getElementById('chatInput');
  const chatResponse = document.getElementById('chatResponse');
  const terminalOverlay = document.getElementById('terminalOverlay');
  const terminalInput = document.getElementById('terminalInput');
  const terminalOutput = document.getElementById('terminalOutput');
  const terminalBody = document.getElementById('terminalBody');

  function closeAllOverlays() {
    chatOverlay?.classList.remove('open');
    terminalOverlay?.classList.remove('open');
    document.body.classList.remove('overlay-open');
  }

  function openChat() {
    document.body.classList.remove('nav-open');
    toggle?.setAttribute('aria-expanded', 'false');
    closeAllOverlays();
    chatOverlay?.classList.add('open');
    document.body.classList.add('overlay-open');
    setTimeout(() => chatInput?.focus(), 80);
  }

  function openTerminal() {
    document.body.classList.remove('nav-open');
    toggle?.setAttribute('aria-expanded', 'false');
    closeAllOverlays();
    terminalOverlay?.classList.add('open');
    document.body.classList.add('overlay-open');
    if (terminalOutput && !terminalOutput.children.length) {
      printLine('Welcome to Rey Francisco\'s portfolio terminal.', 'accent');
      printLine('Type "help" to see available commands.', 'muted');
    }
    setTimeout(() => terminalInput?.focus(), 80);
  }

  document.querySelectorAll('[aria-label="Bot"]').forEach(el => {
    el.addEventListener('click', e => {
      e.preventDefault();
      openChat();
    });
  });

  document.querySelectorAll('[aria-label="Terminal"]').forEach(el => {
    el.addEventListener('click', e => {
      e.preventDefault();
      openTerminal();
    });
  });

  // Close controls & Escape key
  document.getElementById('chatClose')?.addEventListener('click', closeAllOverlays);
  document.getElementById('chatDismiss')?.addEventListener('click', closeAllOverlays);
  document.getElementById('terminalClose')?.addEventListener('click', closeAllOverlays);
  document.getElementById('terminalDotClose')?.addEventListener('click', closeAllOverlays);
  chatOverlay?.addEventListener('click', e => { if (e.target === chatOverlay) closeAllOverlays(); });
  terminalOverlay?.addEventListener('click', e => { if (e.target === terminalOverlay) closeAllOverlays(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeAllOverlays();
  });

  // ── Bot assistant responses (local keyword matcher — no API key required) ──
  const botReplies = [
    {
      match: /project|build|portfolio|app|hrmax|energy|adventure|casa/i,
      html: 'Rey has 4 featured builds: <strong>HRMAX</strong> (VB.NET/PHP/PostgreSQL), <strong>Energy Smart</strong> (Flutter + ESP32 IoT), <strong>Choose Your Own Adventure</strong> (Python/FastAPI/React/LLM), and <strong>Casa De Pensiones</strong> (PHP/MySQL). Check <a href="#projects" data-close>projects</a>.'
    },
    {
      match: /skill|stack|tech|lang|framework|tool/i,
      html: 'Core stack: JavaScript, PHP, Python, VB.NET, Dart/Flutter, React, PostgreSQL, MySQL, Firebase/Firestore, FastAPI, and ESP32/Arduino IoT.'
    },
    {
      match: /exp|work|intern|nexen|oasis|freelance|job|history/i,
      html: 'Rey interned as a Full-Stack Software Engineer at <strong>Nexen Innovation Inc.</strong> (HRMAX), led <strong>Energy Smart IoT</strong> (Team Oasis) and <strong>Casa De Pensiones</strong>, and builds scoped Flutter/Firebase freelance projects. See <a href="#experience" data-close>experience</a>.'
    },
    {
      match: /resume|cv|pdf/i,
      html: 'You can view or download Rey\'s resume here: <a href="src/rey_resume.pdf" target="_blank" rel="noopener noreferrer">rey_resume.pdf</a>.'
    },
    {
      match: /contact|email|hire|reach|freelance|mail|github|social/i,
      html: 'Email <a href="mailto:franciscorey702@gmail.com">franciscorey702@gmail.com</a>, check <a href="https://github.com/Rioreyblue" target="_blank" rel="noopener noreferrer">GitHub</a>, or use the <a href="#contacts" data-close>contact form</a>.'
    },
    {
      match: /who|about|rey|where|philippines|location/i,
      html: 'Rey Francisco is a Full-Stack Engineer based in the Philippines, focused on practical web, desktop, mobile, and IoT software. Read more in <a href="#abouts" data-close>about</a>.'
    },
    {
      match: /^(hi|hello|hey|yo|sup)\b/i,
      html: 'Hey! Try asking about Rey\'s <em>projects</em>, <em>skills</em>, <em>experience</em>, <em>resume</em>, or <em>contact</em> info.'
    }
  ];

  function showBotReply(query) {
    if (!chatResponse) return;
    const hit = botReplies.find(r => r.match.test(query));
    const reply = hit
      ? hit.html
      : 'Not sure about that one — try asking about <em>projects</em>, <em>skills</em>, <em>experience</em>, <em>resume</em>, or <em>contact</em>.';

    chatResponse.classList.remove('visible');
    setTimeout(() => {
      chatResponse.innerHTML = reply;
      chatResponse.querySelectorAll('[data-close]').forEach(a => a.addEventListener('click', closeAllOverlays));
      chatResponse.classList.add('visible');
    }, 120);
  }

  document.getElementById('chatForm')?.addEventListener('submit', e => {
    e.preventDefault();
    const q = chatInput.value.trim();
    if (!q) return;
    showBotReply(q);
    chatInput.value = '';
  });

  document.querySelectorAll('.chat-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      const q = chip.dataset.q || chip.textContent.trim();
      showBotReply(q);
      chatInput?.focus();
    });
  });

  // ── Interactive Terminal logic ──
  const commandList = ['help', 'whoami', 'about', 'skills', 'projects', 'experience', 'contact', 'resume', 'goto', 'theme', 'clear', 'exit'];
  const history = [];
  let historyIndex = 0;

  function printLine(text, variant = '', isHtml = false) {
    if (!terminalOutput) return;
    const line = document.createElement('div');
    line.className = variant ? `terminal-line terminal-line--${variant}` : 'terminal-line';
    if (isHtml) line.innerHTML = text;
    else line.textContent = text;
    terminalOutput.appendChild(line);
    if (terminalBody) terminalBody.scrollTop = terminalBody.scrollHeight;
  }

  function runCommand(raw) {
    const trimmed = raw.trim();
    if (!trimmed) return;

    history.push(trimmed);
    historyIndex = history.length;
    printLine(`visitor@rey:~$ ${trimmed}`, 'muted');

    const [cmd, arg] = trimmed.toLowerCase().split(/\s+/);

    switch (cmd) {
      case 'help':
        printLine([
          'Available commands:',
          '  whoami / about     — who is Rey',
          '  skills             — core tech stack',
          '  projects           — featured builds & GitHub',
          '  experience         — work & project history',
          '  contact            — email, GitHub & availability',
          '  resume             — open rey_resume.pdf',
          '  goto <section>     — intro | featured | projects | experience | abouts | contacts',
          '  theme <mode>       — light | dark | system',
          '  clear              — clear terminal',
          '  exit               — close terminal'
        ].join('\n'));
        break;
      case 'whoami':
      case 'about':
        printLine('Rey Francisco — Full-Stack Engineer based in the Philippines.');
        printLine('Builds practical web, desktop, mobile, and ESP32/IoT software.');
        break;
      case 'skills':
        printLine('JavaScript, PHP, Python, VB.NET, Dart, Flutter, React, FastAPI, PostgreSQL, MySQL, Firebase, Firestore, ESP32, Arduino, C++.');
        break;
      case 'projects':
        printLine('1. HRMAX | Desktop & Web (VB.NET, PHP, PostgreSQL)');
        printLine('2. Energy Smart | Mobile IoT (Flutter, Dart, Firebase, ESP32)');
        printLine('3. Choose Your Own Adventure | Web (Python, FastAPI, React, LLM)');
        printLine('4. Casa De Pensiones | Web (HTML, CSS, JS, PHP, MySQL)');
        printLine('GitHub: <a href="https://github.com/Rioreyblue" target="_blank" rel="noopener noreferrer">github.com/Rioreyblue</a>', '', true);
        break;
      case 'experience':
        printLine('• Jan 2026 – May 2026 | Software Engineer Intern @ Nexen Innovation Inc. (HRMAX)');
        printLine('• Oct 2024 – Jan 2026 | Lead Developer @ Team Oasis (Energy Smart IoT)');
        printLine('• Sep 2022 – Feb 2023 | Lead Developer @ Not so Coder (Casa De Pensiones)');
        printLine('• Ongoing             | Freelance Full-Stack Developer (Flutter / Firebase)');
        break;
      case 'contact':
        printLine('Email: <a href="mailto:franciscorey702@gmail.com">franciscorey702@gmail.com</a>', '', true);
        printLine('GitHub: <a href="https://github.com/Rioreyblue" target="_blank" rel="noopener noreferrer">github.com/Rioreyblue</a>', '', true);
        printLine('Status: Available for freelance & software engineering roles.');
        break;
      case 'resume':
        printLine('Opening src/rey_resume.pdf...', 'accent');
        window.open('src/rey_resume.pdf', '_blank', 'noopener,noreferrer');
        break;
      case 'goto': {
        const valid = ['intro', 'featured', 'projects', 'experience', 'abouts', 'contacts'];
        const alias = arg === 'about' ? 'abouts' : arg === 'contact' ? 'contacts' : arg;
        if (!valid.includes(alias)) {
          printLine(`Usage: goto <${valid.join('|')}>`, 'error');
          break;
        }
        closeAllOverlays();
        document.getElementById(alias)?.scrollIntoView({ behavior: 'smooth' });
        break;
      }
      case 'theme':
        if (!['light', 'dark', 'system'].includes(arg)) {
          printLine('Usage: theme <light|dark|system>', 'error');
          break;
        }
        applyTheme(arg);
        printLine(`Theme switched to ${arg}.`, 'accent');
        break;
      case 'clear':
        if (terminalOutput) terminalOutput.innerHTML = '';
        break;
      case 'exit':
      case 'quit':
        closeAllOverlays();
        break;
      default:
        printLine(`Command not found: ${cmd}. Type "help" for a list of commands.`, 'error');
    }
  }

  terminalBody?.addEventListener('click', e => {
    if (e.target.tagName !== 'A') terminalInput?.focus();
  });

  terminalInput?.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      runCommand(terminalInput.value);
      terminalInput.value = '';
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (historyIndex > 0) {
        historyIndex -= 1;
        terminalInput.value = history[historyIndex];
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex < history.length - 1) {
        historyIndex += 1;
        terminalInput.value = history[historyIndex];
      } else {
        historyIndex = history.length;
        terminalInput.value = '';
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const val = terminalInput.value.trim().toLowerCase();
      const match = commandList.find(c => c.startsWith(val));
      if (match) terminalInput.value = match;
    }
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
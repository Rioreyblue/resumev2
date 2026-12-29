// Contacts section: copy email, service chips, Cloudflare Turnstile, and form submission.

// ── Copy email button ──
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

// ── Cloudflare Turnstile (keep Secret Key strictly on your backend!) ──
const TURNSTILE_SITE_KEY = '0x4AAAAAAHF1z57hGJ9i92IG';
const CONTACT_ENDPOINT = ''; // Paste your Cloudflare Worker URL here after deploying worker/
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

// Exposed globally for general.js theme sync and Cloudflare api.js onload callback
window.renderTurnstile = renderTurnstile;
window.initTurnstile = renderTurnstile;

// ── Selectable service chips ──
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

// ── Form submit handler ──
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
      if (status) status.textContent = 'Verified! Add your CONTACT_ENDPOINT in script/contacts.js to send emails.';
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

// Set the public Worker URL after deployment. GitHub Pages can use mailto on its own.
const CONTACT_ENDPOINT = '';
const TURNSTILE_SITE_KEY = '0x4AAAAAAHF1z57hGJ9i92IG';

const contactForm = document.getElementById('contactForm');
const emailLink = document.getElementById('contactEmail');
const copyButton = document.getElementById('copyEmailBtn');
const copyStatus = document.getElementById('copyStatus');
const contactStatus = document.getElementById('contactStatus');
const submitButton = contactForm.querySelector('[type="submit"]');
const serviceChips = contactForm.querySelectorAll('.service-chip');
const service = contactForm.elements.namedItem('service');
const widget = document.getElementById('turnstileWidget');
let copyTimer;

copyButton.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(emailLink.textContent.trim());
    copyStatus.textContent = 'Email copied!';
  } catch {
    window.getSelection().selectAllChildren(emailLink);
    copyStatus.textContent = 'Address selected. Use Copy to save it.';
  }
  clearTimeout(copyTimer);
  copyTimer = setTimeout(() => { copyStatus.textContent = ''; }, 3000);
});

function selectService(value) {
  service.value = value;
  serviceChips.forEach(chip => {
    chip.setAttribute('aria-pressed', chip.dataset.value === value);
  });
}

serviceChips.forEach(chip => {
  chip.addEventListener('click', () => {
    selectService(service.value === chip.dataset.value ? '' : chip.dataset.value);
  });
});

let widgetId;
let token = '';
let useWorker = false;

function useEmailDraft() {
  useWorker = false;
  widget.hidden = true;
  submitButton.textContent = 'Open email draft';
  contactStatus.textContent = 'Review and send in your email app.';
}

if (CONTACT_ENDPOINT) {
  window.renderTurnstile = () => {
    if (!window.turnstile) return;
    if (widgetId != null) window.turnstile.remove(widgetId);
    token = '';
    widget.hidden = false;
    useWorker = true;
    submitButton.textContent = 'Send message';
    contactStatus.textContent = '';
    widgetId = window.turnstile.render(widget, {
      sitekey: TURNSTILE_SITE_KEY,
      theme: document.documentElement.dataset.theme,
      size: 'flexible',
      callback: value => { token = value; },
      'expired-callback': () => { token = ''; },
      'error-callback': useEmailDraft
    });
  };
  const script = document.createElement('script');
  script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?onload=renderTurnstile&render=explicit';
  script.onerror = useEmailDraft;
  document.head.append(script);
}

contactForm.addEventListener('submit', async event => {
  event.preventDefault();
  const data = new FormData(contactForm);
  const name = data.get('name').trim();
  const email = data.get('email').trim();
  const message = data.get('message').trim();
  if (!name || !message) {
    contactStatus.textContent = 'Enter your name and a message.';
    contactForm.elements.namedItem(!name ? 'name' : 'message').focus();
    return;
  }

  if (!useWorker) {
    const topic = contactForm.querySelector('[aria-pressed="true"]')?.textContent || 'Portfolio inquiry';
    const subject = encodeURIComponent(`${topic} from ${name}`);
    const body = encodeURIComponent(`${message}\n\n${name}\n${email}`);
    contactStatus.textContent = 'Send the draft in your email app. If it didn’t open, copy my address above.';
    window.location.href = `${emailLink.href}?subject=${subject}&body=${body}`;
    return;
  }

  if (!token) {
    contactStatus.textContent = 'Complete the verification first.';
    return;
  }

  submitButton.disabled = true;
  contactStatus.textContent = 'Sending…';
  try {
    const response = await fetch(CONTACT_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, message, service: service.value, turnstileToken: token })
    });
    if (!response.ok || !(await response.json()).ok) throw new Error('Delivery failed');
    contactForm.reset();
    selectService('');
    contactStatus.textContent = 'Message sent. Thanks for getting in touch!';
  } catch {
    contactStatus.textContent = 'Couldn’t send your message. Try again or email me directly.';
  } finally {
    submitButton.disabled = false;
    token = '';
    window.turnstile.reset(widgetId);
  }
});

const CONTACT_ENDPOINT = 'https://portfolio-contact-worker.rioreyblue.workers.dev';
const TURNSTILE_SITE_KEY = '0x4AAAAAAHF1z57hGJ9i92IG';

const contactForm = document.getElementById('contactForm');
const emailLink = document.getElementById('contactEmail');
const copyButton = document.getElementById('copyEmailBtn');
const copyStatus = document.getElementById('copyStatus');
const contactStatus = document.getElementById('contactStatus');
const messageField = document.getElementById('contactMessage');
const messageCount = document.getElementById('messageCount');
const submitButton = contactForm.querySelector('[type="submit"]');
const serviceChips = contactForm.querySelectorAll('.service-chip');
const service = contactForm.elements.namedItem('service');
const widget = document.getElementById('turnstileWidget');
let copyTimer;

function updateCount() {
  messageCount.textContent = messageField.value.length.toLocaleString('en-US') + ' / ' +
    messageField.maxLength.toLocaleString('en-US');
}

copyButton.addEventListener('click', async () => {
  setCopyFeedback(copyButton, false);
  try {
    await navigator.clipboard.writeText(emailLink.textContent.trim());
    setCopyFeedback(copyButton, true);
    copyStatus.textContent = 'Email copied!';
  } catch {
    window.getSelection().selectAllChildren(emailLink);
    copyStatus.textContent = 'Address selected. Use Copy to save it.';
  }
  clearTimeout(copyTimer);
  copyTimer = setTimeout(() => {
    setCopyFeedback(copyButton, false);
    copyStatus.textContent = '';
  }, 3000);
});

function selectService(value) {
  service.value = value;
  serviceChips.forEach(chip => {
    chip.setAttribute('aria-pressed', chip.dataset.value === value);
  });
}

// Replace only our own greeting when a visitor switches projects.
let inquiryPrefix = '';
document.querySelector('.study-inquiry').addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || sending) return;
  const key = document.getElementById('caseStudy').dataset.project;
  const title = document.getElementById('studyTitle').textContent;
  const original = messageField.value;
  const draft = original.startsWith(inquiryPrefix) ? original.slice(inquiryPrefix.length) : original;
  const prefix = 'Hi Rey, I’d like to build something similar to ' + title + '.\n\n';
  if (prefix.length + draft.length > messageField.maxLength) {
    contactStatus.textContent = 'Your draft is full. Shorten it to add a project reference.';
    return;
  }
  inquiryPrefix = prefix;
  messageField.value = prefix + draft;
  selectService(caseStudies[key].service);
  clearStatus();
  updateCount();
});

serviceChips.forEach(chip => {
  chip.addEventListener('click', () => {
    clearStatus();
    selectService(service.value === chip.dataset.value ? '' : chip.dataset.value);
  });
});

let widgetId;
let token = '';
let sending = false;
let loading = false;
let loadTimer;
let verificationFailed = false;

function clearStatus() {
  if (!sending) contactStatus.textContent = '';
}
contactForm.addEventListener('input', () => {
  clearStatus();
  updateCount();
});
window.addEventListener('pageshow', updateCount);
updateCount();

function verificationError() {
  verificationFailed = true;
  token = '';
  if (!sending) contactStatus.textContent = 'Verification unavailable. Try again or email me directly.';
  return true;
}

function renderVerification() {
  const size = widget.clientWidth < 300 ? 'compact' : 'flexible';
  const theme = document.documentElement.dataset.theme;
  const changed = size !== widget.dataset.size || theme !== widget.dataset.theme;
  if (sending) return;
  widget.dataset.size = size;
  widget.dataset.theme = theme;
  if (!window.turnstile || (!changed && widgetId != null)) return;
  if (widgetId != null) window.turnstile.remove(widgetId);
  token = '';
  widgetId = window.turnstile.render(widget, {
    sitekey: TURNSTILE_SITE_KEY,
    action: 'contact',
    theme, size,
    'response-field': false,
    callback: value => {
      verificationFailed = false;
      token = value;
      if (contactStatus.textContent.startsWith('Verif')) clearStatus();
    },
    'expired-callback': () => { token = ''; },
    'error-callback': verificationError
  });
}
window.renderTurnstile = renderVerification;
new ResizeObserver(renderVerification).observe(widget);

// Load the challenge only when the contact form is near the viewport.
function loadVerification() {
  if (loading || window.turnstile) return;
  loading = true;
  const script = document.createElement('script');
  script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
  script.onload = () => {
    clearTimeout(loadTimer);
    loading = false;
    renderVerification();
  };
  script.onerror = () => {
    clearTimeout(loadTimer);
    loading = false;
    script.remove();
    verificationError();
  };
  loadTimer = setTimeout(script.onerror, 15000);
  document.head.append(script);
}

const contactObserver = new IntersectionObserver(entries => {
  if (entries.some(entry => entry.isIntersecting)) {
    contactObserver.disconnect();
    loadVerification();
  }
}, { rootMargin: '400px' });
contactObserver.observe(contactForm);

contactForm.addEventListener('submit', async event => {
  event.preventDefault();
  if (sending) return;
  const data = new FormData(contactForm);
  const name = data.get('name').trim();
  const email = data.get('email').trim();
  const message = data.get('message').trim();
  if (!name || !message) {
    contactStatus.textContent = 'Enter your name and a message.';
    contactForm.elements.namedItem(!name ? 'name' : 'message').focus();
    return;
  }
  if (!token) {
    contactStatus.textContent = 'Verify you’re human before sending.';
    if (!window.turnstile) loadVerification();
    else if (widgetId != null && (verificationFailed || window.turnstile.isExpired(widgetId))) {
      window.turnstile.reset(widgetId);
    }
    widget.scrollIntoView({ block: 'nearest' });
    return;
  }

  sending = true;
  submitButton.disabled = true;
  contactForm.querySelectorAll('input, textarea').forEach(field => { field.readOnly = true; });
  serviceChips.forEach(chip => { chip.disabled = true; });
  contactStatus.textContent = 'Sending…';
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 25000);
  try {
    const response = await fetch(CONTACT_ENDPOINT, {
      method: 'POST',
      signal: controller.signal,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, message, service: service.value, turnstileToken: token })
    });
    if (response.status === 403) {
      contactStatus.textContent = 'Verification failed. Please verify again and retry.';
    } else if (response.ok && (await response.json()).ok === true) {
      contactForm.reset();
      inquiryPrefix = '';
      updateCount();
      selectService('');
      const check = portfolioIcon('check');
      check.classList.add('success-check');
      contactStatus.replaceChildren(check, 'Message sent. Thanks for getting in touch!');
    } else {
      contactStatus.textContent = 'Couldn’t send your message. Try again or email me directly.';
    }
  } catch {
    contactStatus.textContent = 'Couldn’t confirm delivery. Your message is still here.';
  } finally {
    clearTimeout(timer);
    sending = false;
    submitButton.disabled = false;
    contactForm.querySelectorAll('input, textarea').forEach(field => { field.readOnly = false; });
    serviceChips.forEach(chip => { chip.disabled = false; });
    token = '';
    const previous = widgetId;
    renderVerification();
    if (previous === widgetId) window.turnstile.reset(widgetId);
  }
});

submitButton.disabled = false;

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
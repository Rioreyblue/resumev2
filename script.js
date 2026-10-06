// script.js

// document.addEventListener('DOMContentLoaded', () => {
//     // Render all Lucide icons (including the hamburger)
//     lucide.createIcons();

//     const toggle   = document.querySelector('.nav-toggle');
//     const overlay  = document.querySelector('.nav-overlay');
//     const navLinks = document.querySelectorAll('.navigations a');

//     // Guard: bail out if elements aren't on the page
//     if (!toggle || !overlay) return;

//     function openNav() {
//         document.body.classList.add('nav-open');
//         toggle.setAttribute('aria-expanded', 'true');
//         toggle.innerHTML = '<i data-lucide="chevrons-right"></i>';
//         lucide.createIcons();
//     }

//     function closeNav() {
//         document.body.classList.remove('nav-open');
//         toggle.setAttribute('aria-expanded', 'false');
//         toggle.innerHTML = '<i data-lucide="chevrons-left"></i>';
//         lucide.createIcons();
//     }

//     toggle.addEventListener('click', () => {
//         document.body.classList.contains('nav-open') ? closeNav() : openNav();
//     });

//     overlay.addEventListener('click', closeNav);

//     // Auto-close when a nav link is clicked (mobile)
//     navLinks.forEach(link => link.addEventListener('click', closeNav));

//     // Close on Escape
//     document.addEventListener('keydown', e => {
//         if (e.key === 'Escape') closeNav();
//     });

//     // Reset if the user resizes back to desktop
//     window.addEventListener('resize', () => {
//         if (window.innerWidth > 640) closeNav();
//     });
// });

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
// Intro section: cycling hero headline animation matching eugenebadato.com (fade + slide Y).

const quoteEl = document.querySelector('.intro-container .quotes');

if (quoteEl && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const quotes = [
    'You bring <span>Problem</span>, I write <span>solution</span>.',
    'From <span>idea</span> to working <span>software</span>.',
    'Clean <span>code</span>, simple <span>interfaces</span>.',
    'Web, <span>mobile</span>, and <span>IoT</span> — built to last.'
  ];

  // Wrap inner text in a dedicated span so it doesn't fight .quotes' initial fadeOut animation
  let textSpan = quoteEl.querySelector('.quote-text');
  if (!textSpan) {
    textSpan = document.createElement('span');
    textSpan.className = 'quote-text';
    textSpan.innerHTML = quotes[0];
    quoteEl.innerHTML = '';
    quoteEl.appendChild(textSpan);
  }

  let index = 0;

  setInterval(() => {
    if (document.hidden) return;

    // Exit upward: opacity 1 -> 0, translateY(0 -> -10px)
    textSpan.classList.add('is-exiting');

    setTimeout(() => {
      index = (index + 1) % quotes.length;
      textSpan.innerHTML = quotes[index];

      // Jump to enter start below: translateY(10px) with transition disabled
      textSpan.classList.remove('is-exiting');
      textSpan.classList.add('is-entering');
      void textSpan.offsetWidth; // force reflow so transition runs cleanly

      // Animate into place: opacity 0 -> 1, translateY(10px -> 0)
      textSpan.classList.remove('is-entering');
    }, 400);
  }, 3800);
}

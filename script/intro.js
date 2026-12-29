// Each headline occupies the same grid cell, including while hidden.
const headlines = [...document.querySelectorAll('.quotes .quote-text')];
const quoteToggle = document.querySelector('.quote-toggle');
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
let headlineIndex = 0;
let headlineTimer;
let paused = false;

function updateHeadlines() {
  clearInterval(headlineTimer);
  quoteToggle.hidden = motionPreference.matches;
  quoteToggle.classList.toggle('paused', paused);
  quoteToggle.setAttribute('aria-label', paused ? 'Resume headlines' : 'Pause headlines');
  if (paused || motionPreference.matches) return;
  headlineTimer = setInterval(() => {
    if (document.hidden) return;
    headlines[headlineIndex].hidden = true;
    headlineIndex = (headlineIndex + 1) % headlines.length;
    headlines[headlineIndex].hidden = false;
  }, 4500);
}

quoteToggle.addEventListener('click', () => {
  paused = !paused;
  updateHeadlines();
});
motionPreference.addEventListener('change', updateHeadlines);
updateHeadlines();

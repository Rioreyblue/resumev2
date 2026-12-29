// About section: global-scroll sticky 4-photo collage swapper (photos 1–4 <-> 5–8).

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

  // Preload second set so swapping doesn't flicker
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

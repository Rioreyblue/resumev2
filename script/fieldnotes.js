// Show Rey's time without waking an inactive tab every minute.
(() => {
  // The tablet header has no room for the sidebar footer.
  const tablet = matchMedia('(min-width: 641px) and (max-width: 1024px)');
  const status = document.querySelector('.dev-status');
  const locationRow = document.querySelector('.contact-item .ph-time').closest('.contact-item');
  function placeStatus() {
    if (tablet.matches) locationRow.before(status);
    else document.querySelector('.nav-footer .description').before(status);
  }
  tablet.addEventListener('change', placeStatus);
  if (tablet.matches) placeStatus();

  const clocks = document.querySelectorAll('.ph-time');
  const clock = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Manila', hour: 'numeric', minute: '2-digit'
  });
  let timer;
  function tick() {
    clearTimeout(timer);
    if (document.hidden) return;
    const now = new Date();
    clocks.forEach(el => {
      el.dateTime = now.toISOString();
      el.textContent = clock.format(now);
    });
    timer = setTimeout(tick, 60000 - Date.now() % 60000);
  }
  document.addEventListener('visibilitychange', tick);
  tick();
})();

// These are bookmarks in the page. Opening a file or leaving the site is optional.
(() => {
  const picker = document.getElementById('tourPicker');
  const start = document.querySelector('.tour-start');
  const bar = document.getElementById('tourBar');
  const [back, next, exit] = bar.querySelectorAll('button');
  const label = bar.querySelector('span');
  const routes = {
    recruiter: [['skills', 'Skills'], ['experience', 'Experience'], ['abouts', 'Résumé']],
    client: [['featured', 'Projects'], ['role-freelance', 'Services'], ['contacts', 'Contact']],
    developer: [['featured-energy', 'Architecture'], ['skills', 'Stack'], ['projects', 'GitHub']]
  };
  let route, step, target;

  const download = document.querySelector('.page-end a[download]').cloneNode(true);
  download.className = 'download-note';
  const architecture = document.createElement('button');
  architecture.className = 'flow-note';
  architecture.type = 'button';
  architecture.textContent = caseStudies.energy.system.join(' ⇄ ') + ' ↗';
  architecture.setAttribute('aria-haspopup', 'dialog');
  architecture.title = 'Open the Energy Smart architecture diagram';
  architecture.addEventListener('click', () => {
    document.querySelector('a[href="#case-energy"]').click();
    document.querySelectorAll('.study-views button')[1].click();
  });

  function visit(index) {
    step = index;
    const [id, title] = route[step];
    target = document.getElementById(id);
    architecture.remove();
    download.remove();
    if (id === 'featured-energy') {
      target.querySelector('.left-section').append(architecture);
    }
    if (id === 'abouts') target.querySelector('.about-heading-group').append(download);
    if (route === routes.developer && step === 1) skillExplorer.select('mobile', 'Realtime Database');
    label.textContent = (step + 1) + '/3 · ' + title;
    back.disabled = step === 0;
    next.textContent = step < 2 ? 'Next →' :
      id === 'abouts' ? 'View PDF ↗' : id === 'projects' ? 'Profile ↗' : 'Done';
    bar.hidden = false;
    if (!bar.contains(document.activeElement) || back.disabled) next.focus({ preventScroll: true });
    target.scrollIntoView({ block: id === 'role-freelance' ? 'center' : 'start' });
  }

  function end() {
    if (bar.contains(document.activeElement)) target.focus({ preventScroll: true });
    architecture.remove();
    download.remove();
    bar.hidden = true;
  }

  start.addEventListener('click', () => {
    picker.returnValue = '';
    picker.showModal();
  });
  picker.addEventListener('close', () => {
    if (!picker.returnValue) return;
    route = routes[picker.returnValue];
    visit(0);
  });
  back.addEventListener('click', () => visit(step - 1));
  next.addEventListener('click', () => {
    if (step < 2) return visit(step + 1);
    if (route === routes.recruiter) portfolioGuide.resume.click();
    if (route === routes.developer) document.querySelector('.nav-footer .github').click();
    end();
  });
  exit.addEventListener('click', end);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !bar.hidden && !document.querySelector('dialog[open]') &&
        !document.body.classList.contains('nav-open')) end();
  }, true);
  document.querySelector('.study-inquiry').addEventListener('click', event => {
    if (!bar.hidden && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) end();
  });
})();

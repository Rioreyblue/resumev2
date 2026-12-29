// Search public portfolio content in memory. No network requests or saved queries.
(() => {
  const dialog = document.getElementById('portfolioSearch');
  const input = document.getElementById('portfolioQuery');
  const list = document.getElementById('searchResults');
  const status = dialog.querySelector('.search-status');
  const entries = [];
  let matches = [];
  let active = -1;

  function normalize(text) {
    return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
  }

  function add(title, type, icon, keywords, open) {
    const name = normalize(title);
    entries.push({ title, type, icon, name, text: normalize([title, type, keywords].join(' ')), open });
  }

  function jump(target) {
    target.focus({ preventScroll: true });
    if (location.hash === '#' + target.id) target.scrollIntoView();
    else location.hash = target.id;
  }

  const resume = document.querySelector('#intro a[href$=".pdf"]');
  add('View résumé', 'PDF', 'file-text', 'cv download', () => resume.click());
  const sections = {
    featured: ['Notable projects', 'featured builds'],
    projects: ['All projects', 'portfolio'],
    skills: ['Skills Explorer', 'technologies stack tools'],
    experience: ['Career Timeline', 'work experience history'],
    education: ['Education', document.querySelector('.education-card').textContent + ' USTP Oroquieta'],
    abouts: ['About Rey', 'bio Philippines'],
    contacts: ['Contact Rey', 'email hire availability'],
    intro: ['Introduction', 'home top']
  };
  for (const [id, [title, keywords]] of Object.entries(sections)) {
    const icon = document.querySelector('.navigations a[href="#' + id + '"] [data-lucide]');
    add(title, 'Section', icon.dataset.lucide, keywords, () => jump(document.getElementById(id)));
  }
  const shortcuts = entries.slice();

  const technologies = Object.values(skillExplorer.groups).flatMap(group => Object.entries(group));
  for (const card of document.querySelectorAll('.featured[id]')) {
    const link = card.querySelector('a[href^="#case-"]');
    const key = link.hash.slice('#case-'.length);
    const stack = technologies.filter(([, projects]) => projects[key]).map(([skill]) => skill);
    const details = [...card.querySelectorAll('.project-platform, .general-subtitle, .general-summary, .tech-used')];
    add(card.querySelector('h3').textContent, 'Case study', 'blocks',
      [...stack, ...details.map(el => el.textContent)].join(' '), () => link.click());
  }
  for (const [category, skills] of Object.entries(skillExplorer.groups)) {
    const label = document.querySelector('.skill-groups input[value="' + category + '"]').parentElement;
    for (const [skill, examples] of Object.entries(skills)) {
      const projects = Object.keys(examples).map(key => document.querySelector('#role-' + key + ' h3').textContent);
      add(skill, 'Skill', label.querySelector('[data-lucide]').dataset.lucide,
        [label.textContent, ...projects].join(' '), () => {
          skillExplorer.select(category, skill);
          jump(document.getElementById('skills'));
        });
    }
  }
  for (const role of document.querySelectorAll('.timeline article')) {
    add(role.querySelector('h3').textContent, 'Experience', 'milestone',
      role.parentElement.textContent, () => jump(role));
  }

  function select(index, scroll = true) {
    list.children[active]?.setAttribute('aria-selected', 'false');
    active = index;
    const item = list.children[index];
    if (!item) {
      input.removeAttribute('aria-activedescendant');
      return;
    }
    input.setAttribute('aria-activedescendant', item.id);
    item.setAttribute('aria-selected', 'true');
    if (scroll) item.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }

  function render() {
    const query = normalize(input.value);
    const words = query.split(/\s+/);
    function rank(entry) {
      if (entry.name === query) return 0;
      if (entry.name.startsWith(query)) return 1;
      if (entry.name.includes(query)) return 2;
      return 3;
    }
    matches = query ? entries.filter(entry => words.every(word => entry.text.includes(word)))
      .sort((a, b) => rank(a) - rank(b)) : shortcuts;
    status.textContent = !query ? 'Jump to' : !matches.length ? 'No matches. Try Flutter, payroll, or résumé.'
      : matches.length + (matches.length === 1 ? ' result' : ' results');

    list.replaceChildren(...matches.map((entry, index) => {
      const item = document.createElement('li');
      item.id = 'search-result-' + index;
      item.setAttribute('role', 'option');
      item.setAttribute('aria-selected', 'false');
      const icon = document.createElement('i');
      icon.dataset.lucide = entry.icon;
      const type = document.createElement('small');
      type.textContent = entry.type;
      item.append(icon, entry.title, type);
      item.addEventListener('pointermove', event => {
        if (event.pointerType === 'mouse' && active !== index) select(index, false);
      });
      item.addEventListener('click', () => openResult(entry));
      return item;
    }));
    window.lucide?.createIcons({ root: list, attrs: { 'aria-hidden': 'true' } });
    list.scrollTop = 0;
    select(matches.length ? 0 : -1, false);
  }

  function openResult(entry) {
    dialog.close();
    entry.open();
  }

  // Some mobile keyboards resize only the visual viewport.
  function fitKeyboard() {
    const height = window.visualViewport?.height ?? window.innerHeight;
    dialog.style.setProperty('--visible-height', height + 'px');
  }

  function openSearch() {
    closeDrawer();
    input.value = '';
    render();
    fitKeyboard();
    window.visualViewport?.addEventListener('resize', fitKeyboard);
    dialog.showModal();
  }

  dialog.addEventListener('close', () => window.visualViewport?.removeEventListener('resize', fitKeyboard));
  if (/Mac|iPhone|iPad/.test(navigator.platform)) document.querySelector('.search-trigger kbd').textContent = '⌘ K';
  document.querySelectorAll('.search-trigger').forEach(button => button.addEventListener('click', openSearch));
  document.addEventListener('keydown', event => {
    if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'k' || event.altKey || event.shiftKey ||
        event.isComposing || event.repeat || document.querySelector('dialog[open]') ||
        event.target.closest('input, textarea, select, [contenteditable]')) return;
    event.preventDefault();
    openSearch();
  });
  dialog.querySelector('button').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  input.addEventListener('input', render);
  input.addEventListener('keydown', event => {
    if (event.isComposing || !matches.length) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      openResult(matches[active]);
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      select((active + step + matches.length) % matches.length);
    }
  });
})();

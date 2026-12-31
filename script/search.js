// Search public portfolio content in memory. No network requests or saved queries.
(() => {
  const dialog = document.getElementById('portfolioSearch');
  const input = document.getElementById('portfolioQuery');
  const list = document.getElementById('searchResults');
  const status = dialog.querySelector('.search-status');
  const filters = dialog.querySelectorAll('[data-scope]');
  const clear = dialog.querySelector('.search-clear');
  const empty = dialog.querySelector('.search-empty');
  const reset = empty.querySelector('button');
  const pinFilter = dialog.querySelector('[data-scope="pins"]');
  const copyPins = dialog.querySelector('.copy-pins');
  const fallback = dialog.querySelector('.study-url');
  const storageKey = 'portfolio-pins';
  function parsePins(value) {
    return new Set(value.split(',').filter(key => Object.hasOwn(caseStudies, key)));
  }
  let pins = new Set();
  try { pins = parsePins(localStorage.getItem(storageKey) || ''); } catch { /* Session only. */ }
  let shared;
  const entries = [];
  let scope = 'all';
  let matches = [];
  let active = -1;

  function normalize(text) {
    return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
  }

  function add(title, group, icon, detail, keywords, open, key) {
    const name = normalize(title);
    const text = normalize([title, group, detail, keywords].join(' '));
    entries.push({ title, group, icon, detail, name, text, open, key });
  }

  function jump(target) {
    target.focus({ preventScroll: true });
    if (location.hash === '#' + target.id) target.scrollIntoView();
    else location.hash = target.id;
  }

  const resume = document.querySelector('#intro a[href$=".pdf"]');
  const cards = document.querySelectorAll('.featured[id]');
  const technologies = Object.values(skillExplorer.groups).flatMap(group => Object.entries(group));
  add('View résumé', 'shortcut', 'file-text', 'PDF', 'cv download', () => resume.click());
  const sections = {
    featured: ['Notable projects', cards.length + ' interactive demos', 'featured builds'],
    projects: ['All projects', 'Code & case studies', 'portfolio'],
    skills: ['Skills Explorer', technologies.length + ' technologies', 'stack tools'],
    experience: ['Career Timeline', '2022 – present', 'work experience history'],
    education: ['Education', 'BS Information Technology', document.querySelector('.education-card').textContent + ' USTP Oroquieta'],
    abouts: ['About Rey', 'Philippines', 'bio meet the dev'],
    contacts: ['Contact Rey', 'Start a project', 'email hire availability'],
    intro: ['Introduction', 'Back to top', 'home']
  };
  const iconName = el => el.querySelector('use').getAttribute('href').split('#')[1];
  for (const [id, [title, detail, keywords]] of Object.entries(sections)) {
    const link = document.querySelector('.navigations a[href="#' + id + '"]');
    add(title, 'shortcut', iconName(link), detail, keywords, () => jump(document.getElementById(id)));
  }

  const pinButtons = [];
  const viewPins = document.createElement('button');
  viewPins.className = 'view-pins';
  viewPins.type = 'button';
  viewPins.addEventListener('click', () => openSearch('pins'));
  document.querySelector('.project-header .subtitle').append(viewPins);
  function refreshPins() {
    viewPins.textContent = 'View pins (' + pins.size + ')';
    viewPins.hidden = !pins.size;
    for (const button of pinButtons) {
      const pinned = pins.has(button.dataset.pin);
      button.setAttribute('aria-pressed', pinned);
      button.title = pinned ? 'Remove from shortlist' : 'Pin to shortlist';
      button.setAttribute('aria-label', button.title + ' · ' + button.dataset.title);
      if (button.previousElementSibling?.matches('.view-pins')) button.previousElementSibling.hidden = !pinned;
    }
  }

  function addPin(container, key, title) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.pin = key;
    button.dataset.title = title;
    button.append(portfolioIcon('pin'));
    button.addEventListener('click', () => {
      if (!pins.delete(key)) pins.add(key);
      savePreference(storageKey, [...pins].join(','));
      refreshPins();
    });
    container.append(button);
    pinButtons.push(button);
  }

  for (const card of cards) {
    const link = card.querySelector('a[href^="#case-"]');
    const key = link.hash.slice('#case-'.length);
    const stack = technologies.filter(([, projects]) => projects[key]).map(([skill]) => skill);
    const details = [...card.querySelectorAll('.general-subtitle, .general-summary, .tech-used')];
    const platform = card.querySelector('.project-platform').textContent;
    const marker = document.getElementById('role-' + key).parentElement;
    const title = card.querySelector('h3').textContent;
    add(title, 'project', iconName(marker), platform + ' · Case study',
      [caseStudies[key].flow, ...stack, ...details.map(el => el.textContent)].join(' '), () => link.click(), key);
    const bar = card.querySelector('.project-platform');
    const view = viewPins.cloneNode();
    view.textContent = 'View pins';
    view.addEventListener('click', () => openSearch('pins'));
    bar.append(view);
    addPin(bar, key, title);
    addPin(document.querySelector('.project-wrapper a[href="#case-' + key + '"]').closest('.project-btn'), key, title);
  }
  refreshPins();
  for (const [category, skills] of Object.entries(skillExplorer.groups)) {
    const label = document.querySelector('.skill-groups input[value="' + category + '"]').parentElement;
    for (const [skill, examples] of Object.entries(skills)) {
      const projects = Object.keys(examples).map(key => document.querySelector('#role-' + key + ' h3').textContent);
      add(skill, 'skill', iconName(label), projects.join(' · '),
        [label.textContent, ...projects, ...Object.values(examples)].join(' '), () => {
          skillExplorer.select(category, skill);
          jump(document.getElementById('skills'));
        });
    }
  }
  for (const stop of document.querySelectorAll('.timeline > li')) {
    const role = stop.querySelector('article');
    const title = stop.querySelector('h3, .timeline-degree a').textContent.trim();
    const date = stop.querySelector('.timeline-date').textContent;
    add(title, 'timeline', iconName(stop), date, 'experience ' + stop.textContent,
      () => jump(role || document.getElementById('education')));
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

  function searchQuery() {
    return normalize(input.value).replace(/\b(rtdb|real[ -]?time (db|database))\b/g, 'realtime database')
      .replace(/\bmeta data\b/g, 'metadata');
  }

  function findEntries(query) {
    if (!query) return entries;
    const words = query.split(/\s+/);
    return entries.filter(entry => words.every(word => entry.text.includes(word)));
  }

  function render() {
    const query = searchQuery();
    function rank(entry) {
      if (entry.name === query) return 0;
      if (entry.name.startsWith(query)) return 1;
      if (entry.name.includes(query)) return 2;
      return 3;
    }
    const shortcuts = !query && scope === 'all';
    const pool = findEntries(query);
    const group = shortcuts ? 'shortcut' : scope;
    const collection = shared || pins;
    const pinned = scope === 'pins';
    matches = pool.filter(entry => pinned ? collection.has(entry.key) : group === 'all' || entry.group === group);
    const last = previousSection;
    if (scope === 'all' && sections[last] && last !== currentSection && normalize('Where was I? rewind ' + sections[last][0]).includes(query)) {
      matches.unshift({ title: 'Where was I?', detail: sections[last][0], icon: 'watch', name: 'where was i?',
        open: () => jump(document.getElementById(last)) });
    }
    if (query) matches.sort((a, b) => rank(a) - rank(b));
    pinFilter.querySelector('span').textContent = collection.size;
    pinFilter.setAttribute('aria-label', (shared ? 'Shared shortlist' : 'Pinned projects') + ', ' + collection.size);
    fallback.hidden = true;
    copyPins.hidden = !pinned || !collection.size;
    copyPins.textContent = 'Copy shortlist link';
    clear.hidden = !input.value;
    empty.hidden = matches.length > 0;
    const noPins = pinned && !collection.size;
    empty.querySelector('p').textContent = noPins ? 'Use the pin on a project card to save it here.' : 'No matches here.';
    reset.textContent = noPins ? 'Browse project cards' : pool.length ? 'Search all categories' : 'Back to shortcuts';
    status.textContent = matches.length + (shortcuts ? ' shortcuts' : matches.length === 1 ? ' result' : ' results');
    if (pinned) status.textContent = (shared ? 'Shared' : 'My') + ' shortlist · ' + matches.length;

    list.replaceChildren(...matches.map((entry, index) => {
      const item = document.createElement('li');
      item.id = 'search-result-' + index;
      item.setAttribute('role', 'option');
      item.setAttribute('aria-selected', 'false');
      const icon = portfolioIcon(entry.icon);
      const label = document.createElement('span');
      label.textContent = entry.title;
      const detail = document.createElement('small');
      detail.textContent = entry.detail;
      item.append(icon, label, detail, portfolioIcon('corner-down-left'));
      item.addEventListener('pointermove', event => {
        if (event.pointerType === 'mouse' && active !== index) select(index, false);
      });
      item.addEventListener('click', () => openResult(entry));
      return item;
    }));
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
    dialog.classList.toggle('compact', height < 460);
  }

  function setScope(next) {
    scope = next;
    filters.forEach(button => button.setAttribute('aria-pressed', button.dataset.scope === scope));
    render();
  }

  function openSearch(initial = 'all') {
    closeDrawer();
    input.value = '';
    setScope(initial);
    fitKeyboard();
    window.visualViewport?.addEventListener('resize', fitKeyboard);
    dialog.showModal();
  }

  function readShared() {
    if (!location.hash.startsWith('#pins=')) return;
    const incoming = parsePins(location.hash.slice(6));
    if (!incoming.size) return;
    shared = incoming;
    openSearch('pins');
  }
  window.addEventListener('hashchange', readShared);
  window.addEventListener('DOMContentLoaded', readShared);
  dialog.addEventListener('close', () => {
    window.visualViewport?.removeEventListener('resize', fitKeyboard);
    if (shared && location.hash.startsWith('#pins=')) history.replaceState(null, '', location.pathname + location.search);
    shared = null;
  });
  copyPins.addEventListener('click', async () => {
    const url = new URL(location.href);
    url.search = '';
    url.hash = 'pins=' + [...(shared || pins)].join(',');
    try {
      await navigator.clipboard.writeText(url.href);
      copyPins.textContent = 'Link copied!';
    } catch {
      fallback.value = url.href;
      fallback.hidden = false;
      fallback.select();
    }
  });
  if (/Mac|iPhone|iPad/.test(navigator.platform)) document.querySelector('.search-trigger kbd').textContent = '⌘ K';
  document.querySelectorAll('.search-trigger').forEach(button => button.addEventListener('click', () => openSearch()));
  document.addEventListener('keydown', event => {
    if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'k' || event.altKey || event.shiftKey ||
        event.isComposing || event.repeat || document.querySelector('dialog[open]') ||
        event.target.closest('input:not([type="radio"]), textarea, select, [contenteditable]')) return;
    event.preventDefault();
    openSearch();
  });
  dialog.querySelector('.search-close').addEventListener('click', () => dialog.close());
  filters.forEach(button => button.addEventListener('click', () => {
    setScope(button.dataset.scope);
    input.focus({ preventScroll: true });
  }));
  clear.addEventListener('click', () => {
    input.value = '';
    render();
    input.focus();
  });
  reset.addEventListener('click', () => {
    if (scope === 'pins' && !pins.size && !shared) {
      dialog.close();
      jump(document.getElementById('projects'));
      return;
    }
    if (!findEntries(searchQuery()).length) input.value = '';
    setScope('all');
    input.focus();
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const { left, right, top, bottom } = dialog.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) dialog.close();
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

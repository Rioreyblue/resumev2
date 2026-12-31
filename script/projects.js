// Shared by the featured cards and the expanded case studies.
const caseStudies = (() => {
  const studies = {
    hrmax: {
      service: 'other',
      marginNote: 'I traced payroll bugs from the VB.NET form down to the query. Earnings minus deductions here should give you ₱23,200.',
      context: 'Nexen Innovation Technology Inc. · Desktop',
      role: 'Software engineer intern · Jan – May 2026',
      system: ['VB.NET desktop', 'PHP endpoints', 'PostgreSQL'],
      flow: 'A desktop form calls a PHP endpoint. The endpoint reads or updates PostgreSQL records and returns the result to the form.',
      notes: [
        ['The challenge', 'HRMAX brings hiring, payroll, and other HR tasks into one application. A value that looks wrong on a payroll screen can come from the form, the API, or the query behind it.'],
        ['My contribution', 'During my internship I fixed bugs and updated features across VB.NET forms, PHP endpoints, and PostgreSQL queries. I used GitLab for version control and FileZilla for deployments.'],
        ['From earnings to take-home pay', 'The preview illustrates how two modules contribute to one result. In the sample pay period, ₱25,200 in earnings less ₱2,000 in deductions leaves ₱23,200. A change to either input affects the same payslip.'],
        ['Engineering takeaway', 'Trace a field across the whole request before changing the screen. A display fix alone can leave a calculation or data problem in place.']
      ]
    },
    energy: {
      service: 'mobile-iot',
      marginNote: 'Tap the fan to send a switch command through Realtime Database to the ESP32. I used Firestore for metadata.',
      context: 'Team Oasis · Mobile & IoT',
      role: 'Lead developer · Oct 2024 – Jan 2026',
      system: ['Flutter app', 'Realtime DB', 'ESP32'],
      icons: ['smartphone', 'database', 'cpu'],
      flow: 'When you tap a switch in Flutter, Firebase Realtime Database sends the command to the ESP32, which switches the relay. Cloud Firestore stores the app’s metadata.',
      notes: [
        ['The challenge', 'A household can see its total consumption on a bill, but that tells very little about what is drawing power right now.'],
        ['My contribution', 'I led development of the Flutter app for live monitoring and consumption trends. I used Firebase Realtime Database for real-time circuit control and Cloud Firestore for metadata.'],
        ['What it delivers', 'People can check power draw and switch connected circuits on Android and iOS. In the preview, turning off the 80 W fan leaves only the 12 W lights. All readings here are simulated.'],
        ['Engineering takeaway', 'Keep power and energy distinct. Watts describe the load at one instant. Kilowatt-hours accumulate across a period, which is what a usage report needs.']
      ]
    },
    adventure: {
      service: 'web-development',
      marginNote: 'I let the server write the whole story first. Each choice here just jumps to a scene ID. Two different paths can meet at the same ending.',
      context: 'Web game · React and FastAPI',
      role: 'Full-stack developer · Sep 2026',
      system: ['React player', 'FastAPI + LLM', 'SQLite'],
      flow: 'FastAPI starts a generation job and returns its ID. React checks the job status, then fetches the completed story and its connected scenes from the API.',
      notes: [
        ['The challenge', 'Generating an entire story takes time. Once the story is ready, the player expects each choice to lead to the next scene immediately.'],
        ['How it works', 'I separated story generation from play. The server builds a branching story in the background and saves it in SQLite. Each option points to the ID of another scene.'],
        ['What it delivers', 'React follows the selected scene ID locally. Players can return to the first scene, try another path, or generate a new story. The short preview here uses a fixed story so it works without an API key.'],
        ['Engineering takeaway', 'Making the initial wait explicit lets each later choice stay fast. It also makes restarting the same story a simple return to its first scene.']
      ]
    },
    casa: {
      service: 'web-development',
      marginNote: 'I kept rooms and stays separate. Reserve 101, switch to 102, then come back. Your booking stays with 101.',
      context: 'Not so Coder · Web',
      role: 'Lead developer · Sep 2022 – Feb 2023',
      system: ['Booking form', 'PHP', 'MySQL'],
      flow: 'Hotel staff enter room and guest details in the browser. PHP handles booking requests and reads or writes records in MySQL.',
      notes: [
        ['The challenge', 'At the front desk, a room number, bed type, booking, and guest contact all need to be easy to find together.'],
        ['My contribution', 'I led development of the web application using PHP, MySQL, and browser-based forms. I built the room booking, bed type, and guest contact workflows.'],
        ['What it delivers', 'Staff can manage bookings and guest information in one place. The sample planner keeps a separate reservation for each room so you can switch between rooms and check their status.'],
        ['Engineering takeaway', 'A room is a physical space. A reservation describes a stay. Keeping those concepts separate makes it possible to change a booking without changing the room’s details.'],
        ['Repository note', 'The public repository contains a separate FastAPI starter. The original PHP and MySQL hotel application is not included there.']
      ]
    }
  };

  const modules = [
    [['Applicant list', '12 candidates'], ['Interviews', '4 scheduled'], ['Selection', '2 shortlisted']],
    [['Base pay', '₱24,000'], ['Overtime', '₱1,200'], ['Total earnings', '₱25,200']],
    [['Contributions', '₱1,600'], ['Loan payment', '₱400'], ['Total deductions', '₱2,000']]
  ];

  const story = [
    ['The lighthouse goes dark. A bell rings below the pier.', ['Climb the tower', 1], ['Follow the bell', 2]],
    ['A cracked lens catches the moon. A boat drifts toward the reef.', ['Turn the lens', 3], ['Ring the alarm', 4]],
    ['A buoy is tangled in the ropes. A light flickers inside it.', ['Free the buoy', 4], ['Take the light', 5]],
    ['Moonlight flashes across the bay. The boat turns just in time.'],
    ['The crew hears the bell and steers into the quiet harbor.'],
    ['You return the light to the tower. A second beacon answers from the sea.']
  ];

  // The preview and case study share one story, including branches that converge.
  const trail = [0];
  function showScene(preview, index) {
    const heading = preview.querySelector('small');
    heading.querySelector('svg')?.remove();
    if (index === -1) {
      heading.prepend(portfolioIcon('watch'));
      trail.pop();
    } else if (index === 0) trail.length = 1;
    else trail.push(index);
    index = trail[trail.length - 1];
    const [text, ...paths] = story[index];
    preview.querySelector('p').textContent = text;
    if (!paths.length) paths.push(['Play again', 0]);
    const actions = preview.querySelector('.story-actions');
    actions.replaceChildren(...paths.map(([label, next]) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.scene = next;
      button.textContent = label;
      return button;
    }));
    if (trail.length > 1) {
      const back = element('button', 'Rewind');
      back.type = 'button';
      back.dataset.scene = '-1';
      back.prepend(portfolioIcon('watch'));
      actions.append(back);
    }
    actions.firstElementChild.focus({ preventScroll: true });
  }

  function selectButton(selected) {
    const options = [...selected.parentElement.children];
    options.forEach(item => item.setAttribute('aria-pressed', item === selected));
    return options.indexOf(selected);
  }

  const fan = document.querySelector('.trace-fan');
  function syncSignal(preview) {
    const path = preview.querySelector('.signal');
    find('.project-diagram').replaceChildren(...path.cloneNode(true).children);
    fan.textContent = preview.querySelector('.fan-switch').getAttribute('aria-pressed') === 'true'
      ? 'Switch fan off' : 'Switch fan on';
    fan.nextElementSibling.textContent = preview.querySelector('.signal-note').textContent;
  }

  function trace(preview, button, changed = true) {
    const path = preview.querySelector('.signal');
    const device = button.textContent;
    const on = button.getAttribute('aria-pressed') === 'true';
    const command = device + (on ? ' on' : ' off');
    const nodes = [...studies.energy.system, device].map((label, i) => {
      const step = element('span', i === 0 ? 'Flutter' : label);
      if (changed) step.style.setProperty('--step', i);
      step.prepend(i === 3 ? button.querySelector('svg').cloneNode(true) : portfolioIcon(studies.energy.icons[i]));
      return step;
    });
    path.replaceChildren(...nodes);
    const watts = button.dataset.watts;
    const caption = preview.querySelector('.signal-note');
    if (changed) caption.textContent = command + ' · ' + (on ? '+' : '−') + watts + ' W at the relay';
    if (preview.closest('.study-demo')) syncSignal(preview);
  }

  const energy = document.querySelector('.energy');
  const path = element('div', '');
  path.className = 'signal';
  const caption = element('small', 'Switch a circuit to follow the signal.');
  caption.className = 'signal-note';
  caption.setAttribute('role', 'status');
  energy.append(path, caption);
  trace(energy, energy.querySelector('.fan-switch'), false);
  fan.addEventListener('click', () => {
    const preview = find('.study-demo .energy');
    updateMeter(preview, preview.querySelector('.fan-switch'));
  });

  function updateMeter(preview, button) {
    button.setAttribute('aria-pressed', button.getAttribute('aria-pressed') !== 'true');
    const watts = [...preview.querySelectorAll('[aria-pressed="true"]')]
      .reduce((sum, item) => sum + Number(item.dataset.watts), 0);
    preview.querySelector('.meter strong').textContent = watts + ' W';
    updateCalculation(preview);
    trace(preview, button);
    const line = preview.querySelector('polyline');
    const readings = line.getAttribute('points').split(' ').slice(1).map(pair => pair.split(',')[1]);
    readings.push(69 - Math.round(watts * 0.25));
    line.setAttribute('points', readings.map((y, i) => i * 16 + ',' + y).join(' '));
  }

  function updateCalculation(preview) {
    const equation = preview.parentElement.querySelector('.margin-note strong');
    if (!equation) return;
    const loads = [...preview.querySelectorAll('[data-watts][aria-pressed="true"]')];
    const terms = loads.map(button => button.dataset.watts).join(' + ');
    const total = preview.querySelector('.meter strong').textContent;
    equation.textContent = loads.length > 1 ? terms + ' = ' + total : 'Power draw · ' + total;
  }

  function updateRoom(preview, button) {
    if (button.closest('.room-menu')) selectButton(button);
    const room = preview.querySelector('[aria-pressed="true"]');
    if (button.matches('.reserve')) room.classList.toggle('reserved');
    const booked = room.classList.contains('reserved');
    preview.querySelector('.room-details strong').textContent = room.textContent + ' · ' + room.dataset.bed;
    preview.querySelector('.room-details span').textContent = booked ? 'Reserved' : 'Available';
    preview.querySelector('.reserve').textContent = booked ? 'Cancel reservation' : 'Reserve room';
  }

  document.addEventListener('click', event => {
    const button = event.target.closest('.preview button');
    if (!button) return;
    const preview = button.closest('.preview');
    if (preview.matches('.payroll')) {
      const rows = modules[selectButton(button)].flat();
      [...preview.querySelector('.module-rows').children].forEach((cell, i) => {
        cell.textContent = rows[i];
      });
    } else if (preview.matches('.energy')) {
      updateMeter(preview, button);
    } else if (preview.matches('.story')) {
      showScene(preview, Number(button.dataset.scene));
    } else if (preview.matches('.lodging')) {
      updateRoom(preview, button);
    }
  });

  const dialog = document.getElementById('caseStudy');
  const find = selector => dialog.querySelector(selector);
  const close = find('.study-close');
  const copy = find('.study-copy');
  const copyLabel = copy.querySelector('span');
  const studyUrl = find('.study-url');
  let copyTimer;

  function resetCopy() {
    clearTimeout(copyTimer);
    setCopyFeedback(copy, false);
    copyLabel.textContent = 'Copy link';
    studyUrl.hidden = true;
  }

  copy.addEventListener('click', async () => {
    const url = new URL(location.href);
    url.search = '';
    const key = dialog.dataset.project;
    resetCopy();
    try {
      await navigator.clipboard.writeText(url.href);
      if (!dialog.open || dialog.dataset.project !== key) return;
      setCopyFeedback(copy, true);
      copyLabel.textContent = 'Copied!';
      copyTimer = setTimeout(resetCopy, 2400);
    } catch {
      if (!dialog.open || dialog.dataset.project !== key) return;
      studyUrl.value = url.href;
      studyUrl.hidden = false;
      dialog.scrollTop = 0;
      studyUrl.focus({ preventScroll: true });
      studyUrl.select();
    }
  });
  const gallery = find('.study-gallery');
  const panels = [...find('.study-panels').children];
  const views = [...find('.study-views').children];
  const keys = Object.keys(studies);

  function showView(index) {
    if (!views[index] || views[index].hidden) return;
    selectButton(views[index]);
    panels.forEach((panel, i) => { panel.hidden = i !== index; });
  }

  views.forEach((view, index) => view.addEventListener('click', () => showView(index)));
  let start;
  gallery.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  gallery.addEventListener('touchend', event => {
    if (!start) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX;
    const dy = end.clientY - start.clientY;
    start = null;
    if (Math.abs(dx) < Math.max(50, Math.abs(dy) * 1.5)) return;
    const current = views.findIndex(view => view.getAttribute('aria-pressed') === 'true');
    showView(current + (dx < 0 ? 1 : -1));
  }, { passive: true });

  const getCard = key => document.getElementById('featured-' + key);
  const titleFor = key => getCard(key).querySelector('h3').textContent;

  const notesToggle = document.getElementById('notesToggle');
  notesToggle.addEventListener('click', () => {
    const open = notesToggle.getAttribute('aria-pressed') !== 'true';
    notesToggle.setAttribute('aria-pressed', open);
    for (const key of keys) {
      const card = getCard(key);
      let note = card.querySelector('.margin-note');
      if (!note) {
        note = element('p', studies[key].marginNote);
        note.className = 'margin-note';
        note.prepend(portfolioIcon('note-arrow'));
        card.querySelector('.left-section').append(note);
        if (key === 'energy') {
          note.append(document.createElement('strong'));
          updateCalculation(card.querySelector('.preview'));
        }
      }
      note.hidden = !open;
    }
  });

  function element(tag, text) {
    const el = document.createElement(tag);
    el.textContent = text;
    return el;
  }

  // Preserve demo choices when returning to the card or opening the next study.
  function savePreview() {
    const key = dialog.dataset.project;
    if (!key) return;
    const demo = find('.study-demo .preview');
    const preview = demo.cloneNode(true);
    getCard(key).querySelector('.preview').replaceWith(preview);
    if (key === 'energy') updateCalculation(preview);
    delete dialog.dataset.project;
  }

  function showStudy(key) {
    savePreview();
    resetCopy();
    const study = studies[key];
    dialog.dataset.project = key;
    const card = getCard(key);
    find('#studyTitle').textContent = titleFor(key);
    find('.study-context').textContent = study.context;
    find('.study-role').textContent = study.role;
    find('.study-demo').replaceChildren(card.querySelector('.preview').cloneNode(true));
    views[2].hidden = key !== 'adventure';
    showView(0);

    const diagram = find('.project-diagram');
    fan.hidden = key !== 'energy';
    diagram.classList.toggle('signal', !fan.hidden);
    fan.nextElementSibling.textContent = '';
    if (!fan.hidden) syncSignal(find('.study-demo .energy'));
    else diagram.replaceChildren(...study.system.map((label, i) => {
      const step = element('span', label);
      step.prepend(portfolioIcon((study.icons || ['panels-top-left', 'server', 'database'])[i]));
      return step;
    }));
    find('.study-system p').textContent = study.flow;
    find('.study-stack').replaceChildren(card.querySelector('.tech-list').cloneNode(true));
    find('.study-notes').replaceChildren(...study.notes.map(([heading, body]) => {
      const section = document.createElement('section');
      section.append(element('h3', heading), element('p', body));
      return section;
    }));

    const links = [...card.querySelectorAll('.circle-code a')].map(source => {
      const link = source.cloneNode(true);
      link.removeAttribute('aria-label');
      link.append(source.title || 'View on GitHub', ' ↗');
      return link;
    });
    const role = document.getElementById('role-' + key);
    if (role) {
      const experience = element('a', 'View experience ↓');
      experience.href = '#' + role.id;
      links.push(experience);
    }
    find('.study-links').replaceChildren(...links);
    const next = keys[(keys.indexOf(key) + 1) % keys.length];
    find('.study-next').href = '#case-' + next;
    find('.study-next').textContent = 'Next project · ' + titleFor(next) + ' →';
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    close.focus({ preventScroll: true });
  }

  // Hash links work on a static host and allow the browser Back button to close the study.
  function syncStudy() {
    const key = location.hash.slice('#case-'.length);
    if (location.hash.startsWith('#case-') && keys.includes(key)) showStudy(key);
    else if (dialog.open) dialog.close();
  }

  function dismiss() {
    if (history.state?.study) history.back();
    else {
      const card = getCard(dialog.dataset.project);
      history.replaceState(null, '', '#' + card.id);
      dialog.close();
      card.focus({ preventScroll: true });
      card.scrollIntoView({ behavior: 'instant', block: 'center' });
    }
  }

  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#case-"]');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (dialog.open) history.replaceState(history.state, '', link.hash);
    else history.pushState({ study: true }, '', link.hash);
    syncStudy();
  });
  dialog.addEventListener('close', () => {
    if (!dialog.open) {
      resetCopy();
      savePreview();
    }
  });
  close.addEventListener('click', dismiss);
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    dismiss();
  });
  dialog.addEventListener('click', event => {
    if (event.target.closest('.study-links a[href^="#"], .study-inquiry') && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) dialog.close();
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dismiss();
  });
  window.addEventListener('hashchange', syncStudy);
  window.addEventListener('DOMContentLoaded', syncStudy);
  return studies;
})();

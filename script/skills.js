// Each skill points to specific project work, using the same keys as the case studies.
const skillExplorer = (() => {
  const groups = {
    mobile: {
      Flutter: {
        energy: 'Built the Android and iOS interface for monitoring power and switching circuits.',
        freelance: 'Built mobile prototypes and sign-in flows for clients.'
      },
      Dart: {
        energy: 'Connected live power readings to the Flutter dashboard.',
        freelance: 'Handled sign-in and real-time updates in client apps.'
      },
      ESP32: { energy: 'Connected the mobile app to sensors and relays for live readings and remote switching.' },
      Arduino: { energy: 'Used the Arduino toolchain for the ESP32 side of the energy monitor.' },
      'C++': { energy: 'Worked on the device side of the ESP32 monitoring and control system.' },
      Firebase: {
        energy: 'Used Firebase Realtime Database for live circuit control and Cloud Firestore for metadata.',
        freelance: 'Implemented authentication and live data syncing for client apps.'
      },
      'Realtime Database': { energy: 'Sent switch commands from Flutter to the ESP32 through Firebase Realtime Database (RTDB).' },
      Firestore: { energy: 'Stored the app’s metadata in Cloud Firestore.' }
    },
    web: {
      React: { adventure: 'Built a player that moves between scenes and restarts the story without regenerating it.' },
      JavaScript: {
        adventure: 'Used scene IDs to move through a branching story in the browser.',
        casa: 'Handled guest and reservation forms for front-desk staff.'
      },
      HTML: { casa: 'Structured the booking forms and room and guest details.' },
      CSS: { casa: 'Styled room availability and guest management screens.' },
      Tailwind: { casa: 'Styled the web interface for hotel staff with utility classes.' },
      Vite: { adventure: 'Ran the React development server and proxied API calls to FastAPI.' }
    },
    backend: {
      PHP: {
        hrmax: 'Updated API endpoints used by the desktop payroll application.',
        casa: 'Handled reservation requests and guest records in the hotel management system.'
      },
      Python: { adventure: 'Generated branching stories in the background and tracked each job’s progress.' },
      FastAPI: { adventure: 'Built endpoints to start generation, check progress, and retrieve a completed story.' },
      'C#': { hrmax: 'Worked on payroll calculations during my software engineering internship at Nexen.' },
      '.NET': { hrmax: 'Built a payslip amortization module with salary breakdowns, tax deductions, and payment schedules.' },
      'VB.NET': { hrmax: 'Updated desktop forms and helped move legacy code to modern .NET.' }
    },
    data: {
      SQL: {
        hrmax: 'Updated PostgreSQL queries for HR and payroll data.',
        casa: 'Connected room availability and reservation records in a shared MySQL database.',
        adventure: 'Stored stories, scenes, and generation jobs in SQLite.'
      },
      PostgreSQL: { hrmax: 'Updated queries behind the PHP endpoints used by desktop forms.' },
      MySQL: { casa: 'Kept guest, room, and booking information in a central database.' },
      SQLite: { adventure: 'Stored the generated scenes and their connections so players could revisit a story.' },
      GitLab: { hrmax: 'Used version control to coordinate feature updates and bug fixes during my internship.' },
      FileZilla: { hrmax: 'Deployed application updates as part of the Nexen development team.' }
    }
  };

  const explorer = document.getElementById('skills');
  const categories = explorer.querySelector('.skill-groups');
  const options = explorer.querySelector('.skill-options');
  const evidence = explorer.querySelector('.skill-evidence');
  // Each connection works in both directions, within its own project.
  const connections = {
    energy: [
      ['Flutter', 'Realtime Database', 'A tap in Flutter writes a switch command to Firebase Realtime Database.'],
      ['Flutter', 'ESP32', 'The ESP32 receives the command through Realtime Database and switches the relay.'],
      ['Dart', 'Flutter', 'Dart updates the Flutter meter as new readings arrive.'],
      ['ESP32', 'Realtime Database', 'The ESP32 listens for switch commands in Realtime Database.'],
      ['Realtime Database', 'Firestore', 'Realtime Database handles live controls. Firestore stores metadata.'],
      ['Firebase', 'Firestore', 'Cloud Firestore is the Firebase service I used for app metadata.'],
      ['ESP32', 'Arduino', 'I used the Arduino toolchain to program the ESP32.'],
      ['Arduino', 'C++', 'Arduino compiles the C++ code that runs on the board.']
    ],
    freelance: [
      ['Flutter', 'Firebase', 'Firebase handles sign-in behind the Flutter screens.'],
      ['Dart', 'Firebase', 'Dart listens for changes to keep client apps up to date.']
    ],
    adventure: [
      ['React', 'FastAPI', 'React checks the job ID from FastAPI, then loads the finished story.'],
      ['JavaScript', 'React', 'JavaScript follows the chosen scene ID and React displays the next passage.'],
      ['Vite', 'FastAPI', 'During development Vite proxies requests to the Python server.'],
      ['Python', 'FastAPI', 'FastAPI returns the job ID while Python generates the story in the background.'],
      ['SQLite', 'SQL', 'SQL links each scene in SQLite to the story it belongs to.']
    ],
    casa: [
      ['PHP', 'MySQL', 'PHP checks the room records in MySQL when handling a reservation.'],
      ['MySQL', 'SQL', 'SQL connects stays to rooms without duplicating the room details.'],
      ['JavaScript', 'HTML', 'JavaScript handles the guest details entered in the booking form.'],
      ['Tailwind', 'CSS', 'Tailwind utilities style the room list alongside the form CSS.']
    ],
    hrmax: [
      ['PHP', 'PostgreSQL', 'A PHP endpoint queries PostgreSQL for the payroll form.'],
      ['SQL', 'PostgreSQL', 'I updated the SQL that pulls payroll data from PostgreSQL.'],
      ['VB.NET', 'PHP', 'The desktop form calls the PHP endpoint to load a record.'],
      ['C#', '.NET', 'I worked on payroll calculations in C# and the payslip module in .NET.'],
      ['GitLab', 'FileZilla', 'I used GitLab to track changes and FileZilla for deployments.']
    ]
  };

  function pairings(skill, key) {
    const row = document.createElement('div');
    row.className = 'pairings';
    row.append('Pair with');
    const note = document.createElement('p');
    for (const [left, right, text] of connections[key]) {
      if (skill !== left && skill !== right) continue;
      const name = skill === left ? right : left;
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = name;
      button.setAttribute('aria-pressed', 'false');
      button.addEventListener('click', () => {
        const show = button.getAttribute('aria-pressed') === 'false';
        for (const el of row.children) el.setAttribute('aria-pressed', show && el === button);
        note.textContent = show ? text : '';
      });
      row.append(button);
    }
    return [row, note];
  }

  function showExamples(skill) {
    const category = categories.querySelector(':checked').value;
    const projects = groups[category][skill];
    const items = Object.entries(projects).map(([key, example]) => {
      const card = document.getElementById('featured-' + key);
      const item = document.createElement('li');
      const link = document.createElement('a');
      const description = document.createElement('p');

      if (card) {
        link.href = '#case-' + key;
        link.textContent = card.querySelector('h3').textContent;
        link.setAttribute('aria-haspopup', 'dialog');
        link.setAttribute('aria-controls', 'caseStudy');
      } else {
        link.href = '#role-' + key;
        link.textContent = 'Freelance work';
      }
      description.textContent = example;
      item.append(link, description, ...pairings(skill, key));
      return item;
    });
    evidence.querySelector('h3').textContent = skill;
    evidence.querySelector('ul').replaceChildren(...items);
  }

  function showCategory(selected) {
    const category = categories.querySelector(':checked').value;
    const skills = Object.keys(groups[category]);
    const current = selected || skills[0];
    options.replaceChildren(...skills.map(skill => {
      const label = document.createElement('label');
      const input = document.createElement('input');
      input.type = 'radio';
      input.name = 'technology';
      input.value = skill;
      input.checked = skill === current;
      label.append(input, skill);
      return label;
    }));
    showExamples(current);
  }

  categories.addEventListener('change', () => showCategory());
  options.addEventListener('change', event => showExamples(event.target.value));
  showCategory();

  // Search uses the same catalogue and selection flow as the radio controls.
  return {
    groups,
    select(category, skill) {
      categories.querySelector('input[value="' + category + '"]').checked = true;
      showCategory(skill);
    }
  };
})();

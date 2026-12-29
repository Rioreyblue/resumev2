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
        energy: 'Synced measurements and control requests between the phone and the ESP32.',
        freelance: 'Implemented authentication and live data syncing for client apps.'
      },
      Firestore: { energy: 'Stored energy monitoring data for the Flutter app.' }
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
      item.append(link, description);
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

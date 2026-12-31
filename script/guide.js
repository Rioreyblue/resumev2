// Both interfaces read the site's own project notes and skill examples.
const portfolioGuide = (() => {
  const aliases = {
    hrmax: /\b(hrmax|nexen|payroll|payslips?)\b/,
    energy: /\b(energy(?:smart)?|oasis|electricity|iot)\b/,
    adventure: /\b(adventure|game|story|llm)\b/,
    casa: /\b(casa|hotel|booking|pensiones)\b/
  };
  const projects = Object.entries(caseStudies).map(([key, study]) => {
    const card = document.getElementById('featured-' + key);
    return {
      key, study,
      title: card.querySelector('h3').textContent,
      summary: card.querySelector('.general-summary').textContent,
      stack: [...card.querySelectorAll('.tech-used')].map(el => el.textContent),
      repo: card.querySelector('a[href^="https://github.com/"]').href,
      demo: card.querySelector('.circle-code a:not([href^="https://github.com/"])')
    };
  });
  const skills = Object.entries(skillExplorer.groups).flatMap(([category, group]) =>
    Object.entries(group).map(([name, examples]) => ({ category, name, examples }))
  );
  const github = document.querySelector('.nav-footer .github').href;
  const email = document.getElementById('contactEmail');
  const resume = document.querySelector('#intro a[href$=".pdf"]');

  function normalize(value) {
    return value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').trim();
  }

  function findSkill(query) {
    // Keep C++, C#, and .NET intact and avoid matching SQL inside MySQL.
    const text = normalize(query);
    if (/\b(rtdb|real[ -]?time (db|database))\b/.test(text)) return skills.find(skill => skill.name === 'Realtime Database');
    if (/\bfirestore\b/.test(text)) return skills.find(skill => skill.name === 'Firestore');
    const words = text.replace(/\.(?![a-z])/g, ' ').split(/[^a-z0-9+.#]+/);
    const names = words.map(word => ({ js: 'javascript', dotnet: '.net', postgres: 'postgresql' })[word] || word);
    return skills.find(skill => names.includes(skill.name.toLowerCase()));
  }

  function findProject(query) {
    return projects.find(project => aliases[project.key].test(normalize(query)));
  }

  const energyData = /\b(databases?|db|firebase|rtdb|firestore|meta ?data|controls?)\b/;
  function projectAnswer(project, query = '') {
    const { key, title, stack, study, summary, repo, demo } = project;
    let details = summary;
    if (key === 'energy' && energyData.test(query)) {
      details = study.flow;
    } else if (/\b(stack|tech|technologies|tools|languages|frameworks|built with|used)\b/.test(query)) {
      details = stack.join(' · ');
    } else if (/\b(role|contribution|when|dates?|team|responsibilities)\b/.test(query)) {
      details = study.role + ' · ' + study.context + '\n' + study.notes[1][1];
    } else if (/\b(how|architecture|flow|system)\b/.test(query)) {
      details = study.flow;
    } else if (/\b(challenges?|problem)\b/.test(query)) {
      details = study.notes[0][1];
    }
    if (key === 'casa' && /\b(repo|repository|github|code)\b/.test(query)) details = study.notes.at(-1)[1];
    return {
      project,
      text: title + '\n' + details,
      links: [['Case study', '#case-' + key], ['Timeline', '#role-' + key],
        [key === 'casa' ? 'Starter repository' : 'GitHub', repo],
        ...(demo ? [[demo.title, demo.href]] : [])],
      prompts: ['Tech stack', 'Rey’s role', 'How it works', 'Challenge']
    };
  }

  function skillAnswer(skill) {
    const examples = Object.entries(skill.examples);
    return {
      skill,
      text: examples.map(([key, detail]) => {
        const name = document.querySelector('#role-' + key + ' h3').textContent;
        return name + ' — ' + detail;
      }).join('\n\n'),
      links: [['Explore ' + skill.name, '#skills']],
      prompts: projects.filter(p => p.key in skill.examples).map(p => p.title)
    };
  }

  function answer(value, currentProject) {
    const q = normalize(value);
    const project = findProject(q);
    const skill = findSkill(q);
    if (/\b(resume|cv|pdf)\b/.test(q)) {
      return { text: 'Rey’s résumé covers his experience, education, and technical skills.',
        links: [['View résumé (PDF)', resume.href], ['Download PDF', resume.href, 'download']] };
    }
    const context = project || currentProject;
    if (context?.key === 'energy' && energyData.test(q)) {
      return projectAnswer(context, q);
    }
    if (skill && (!project || project.key in skill.examples)) return skillAnswer(skill);
    if (project) return projectAnswer(project, q);
    if (currentProject && /\b(case study|repo|repository|source code|github)\b/.test(q)) {
      return projectAnswer(currentProject, q);
    }
    if (/\b(contact|email|hire|hiring|reach|mail|available|availability|github|socials?|linkedin)\b/.test(q)) {
      return { text: 'Rey is available for freelance work. Send him a message about your project.',
        links: [[email.textContent, email.href], ['Contact form', '#contacts'], ['GitHub', github],
          ['LinkedIn', document.querySelector('.nav-footer [aria-label="LinkedIn"]').href]] };
    }
    if (/\b(education|degree|university|college|coursework|school|ustp|capstone|studied)\b/.test(q) ||
        (/\bstudy\b/.test(q) && !q.includes('case study'))) {
      return { text: 'BS in Information Technology · USTP, Oroquieta City · Jul 2022 – Jun 2026\nRey led a four-person team on Energy Smart for his capstone.',
        links: [['Education and coursework', '#education'], ['Capstone case study', '#case-energy']] };
    }
    if (currentProject && /\b(stack|tech|technologies|tools|role|when|dates?|team|how|architecture|challenges?|contribution|built with|used|repo)\b/.test(q)) {
      return projectAnswer(currentProject, q);
    }
    if (/\b(experience|work|internship|intern|freelance|jobs?|history|career|timeline)\b/.test(q)) {
      return { text: 'Rey worked on HRMAX as a software engineering intern at Nexen. He also builds Flutter and Firebase apps for freelance clients.',
        links: [['Career timeline', '#experience'], ['Freelance work', '#role-freelance']], prompts: ['HRMAX', 'Flutter'] };
    }
    if (/\b(skills?|stack|tech|technologies|languages?|frameworks?|tools?)\b/.test(q)) {
      return { text: 'Choose a technology to see how Rey used it, or explore all ' + skills.length + ' skills.',
        links: [['Skills Explorer', '#skills']], prompts: ['Flutter', 'React', 'PHP', 'C#', 'Python', 'SQL'] };
    }
    if (/\b(projects?|builds?|built|portfolio|apps?|mobile|web|desktop|case stud(y|ies))\b/.test(q)) {
      return { text: 'Pick a project to explore its technology, design decisions, and Rey’s role.',
        links: [['All projects', '#projects']], prompts: projects.map(p => p.title) };
    }
    if (/\b(who|about|rey|where|philippines|location|whoami|hello|hey|hi)\b/.test(q)) {
      return { text: 'Rey Francisco is a full-stack engineer in the Philippines. He builds web, desktop, mobile, and IoT applications.',
        links: [['Meet Rey', '#abouts']], prompts: ['Projects', 'Experience'] };
    }
    return { text: 'I couldn’t match that to Rey’s portfolio. Try a project name, a skill, or a question like “What did Rey build at Nexen?”',
      prompts: ['Energy Smart', 'PHP', 'Contact'] };
  }

  return { projects, skills, findProject, findSkill, projectAnswer, skillAnswer, answer, resume, github };
})();

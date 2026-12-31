// Two local interfaces to the same portfolio content. User text stays plain text.
(() => {
  const guide = portfolioGuide;
  const chat = document.getElementById('chatOverlay');
  const chatInput = document.getElementById('chatInput');
  const conversation = document.getElementById('chatResponse');
  const reset = document.getElementById('chatReset');
  const terminal = document.getElementById('terminalOverlay');
  const input = document.getElementById('terminalInput');
  const output = document.getElementById('terminalOutput');
  const body = document.getElementById('terminalBody');
  let currentProject;

  function fitKeyboard() {
    const height = window.visualViewport?.height ?? window.innerHeight;
    for (const dialog of [chat, terminal]) {
      dialog.style.setProperty('--overlay-height', height + 'px');
      dialog.classList.toggle('compact', height < 540);
    }
  }

  for (const dialog of [chat, terminal]) {
    document.querySelectorAll('[aria-controls="' + dialog.id + '"]').forEach(button => {
      button.addEventListener('click', () => {
        closeDrawer();
        fitKeyboard();
        // Let touch visitors try a topic without first dismissing the keyboard.
        dialog.querySelector('input').autofocus = !window.matchMedia('(pointer: coarse)').matches;
        window.visualViewport?.addEventListener('resize', fitKeyboard);
        dialog.showModal();
      });
    });
    dialog.addEventListener('close', () => window.visualViewport?.removeEventListener('resize', fitKeyboard));
    dialog.addEventListener('click', event => {
      // Close the current modal before the page's case-study handler opens another.
      if (event.target === dialog || event.target.matches('.chat-overlay__inner') || event.target.closest('a[href^="#"]')) dialog.close();
    });
  }
  document.getElementById('chatClose').addEventListener('click', () => chat.close());
  for (const id of ['terminalClose', 'terminalDotClose']) {
    document.getElementById(id).addEventListener('click', () => terminal.close());
  }

  function element(tag, text, className) {
    const el = document.createElement(tag);
    el.textContent = text;
    if (className) el.className = className;
    return el;
  }

  function response(reply, followUp) {
    const block = element('div', '', 'guide-reply');
    if (reply.text) block.append(element('p', reply.text));
    if (reply.links?.length) {
      const links = element('div', '', 'guide-links');
      for (const [label, href, action] of reply.links) {
        const link = element('a', label);
        link.href = href;
        if (action === 'download') link.download = 'Rey_Francisco_Resume.pdf';
        else if (href.startsWith('#case-')) link.setAttribute('aria-haspopup', 'dialog');
        else if (href === '#skills' && reply.skill) {
          link.addEventListener('click', () => skillExplorer.select(reply.skill.category, reply.skill.name));
        } else if (!href.startsWith('#') && !href.startsWith('mailto:')) {
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
        }
        links.append(link);
      }
      block.append(links);
    }
    if (reply.prompts?.length) {
      const choices = element('div', '', 'guide-prompts');
      for (const prompt of reply.prompts) {
        const button = element('button', prompt, 'chat-chip');
        button.type = 'button';
        button.addEventListener('click', () => followUp(prompt));
        choices.append(button);
      }
      block.append(choices);
    }
    return block;
  }

  function ask(question, project = currentProject) {
    const reply = guide.answer(question, project);
    currentProject = reply.project;
    const turn = element('div', '', 'chat-turn');
    turn.append(element('p', question, 'chat-question'),
      response(reply, prompt => ask(prompt, reply.project)));
    conversation.append(turn);
    reset.hidden = false;
    conversation.scrollTop = turn.offsetTop;
  }

  document.getElementById('chatForm').addEventListener('submit', event => {
    event.preventDefault();
    const question = chatInput.value.trim();
    if (question) ask(question);
    chatInput.value = '';
  });
  chat.querySelectorAll('[data-q]').forEach(button => {
    button.addEventListener('click', () => ask(button.textContent, null));
  });
  reset.addEventListener('click', () => {
    conversation.replaceChildren();
    currentProject = undefined;
    chatInput.value = '';
    reset.hidden = true;
    chatInput.focus();
  });

  // Terminal commands and tap shortcuts share a single command history.
  const commands = ['help', 'whoami', 'about', 'projects', 'project', 'skills', 'skill', 'ask',
    'experience', 'education', 'contact', 'resume', 'goto', 'theme', 'history', 'clear', 'exit',
    'neofetch', 'journey', 'favorites', 'coffee', 'credits'];
  const destinations = [...document.querySelectorAll('.navigations a')].map(a => a.hash.slice(1));
  const modes = ['light', 'dark', 'system'];
  const history = [];
  let cursor = 0;
  let draft = '';

  function print(text, variant) {
    output.append(element('div', text, 'terminal-line' + (variant ? ' terminal-line--' + variant : '')));
  }

  function showReply(reply) {
    output.append(response(reply, prompt => {
      const context = reply.project ? reply.project.title + ' ' : '';
      run('ask ' + context + prompt);
    }));
  }

  function execute(command, arg) {
    switch (command) {
      case 'help':
        print([
          'projects  · project energy  · project hrmax',
          'skills    · skill Flutter   · skill C#',
          'ask <question>  e.g. ask How does Energy Smart work?',
          'about / whoami · experience · education · contact',
          'resume          Open the résumé PDF',
          'goto <section>  ' + destinations.join(', '),
          'theme <mode>    ' + modes.join(', ') + ', random',
          'neofetch · journey · favorites · coffee · credits',
          'history · clear · exit',
          'Tab completes a command. ↑ and ↓ recall earlier commands.'
        ].join('\n'));
        break;
      case 'neofetch':
        print([
          ' ___    rey@portfolio',
          '| _ \\   Rey Francisco',
          '|   /   Full-stack engineer',
          '|_|_\\   PH · ' + document.querySelector('.ph-time').textContent,
          '',
          guide.skills.length + ' skills · ' + guide.projects.length + ' builds · ' + root.dataset.palette
        ].join('\n'), 'accent');
        break;
      case 'journey':
        execute('goto', 'experience');
        break;
      case 'favorites':
        showReply({ text: 'My three picks. Tap one to see where I used it.',
          prompts: ['React', 'FastAPI', 'Flutter'] });
        break;
      case 'coffee':
        print('    ( (  )\n   .------.\n   | </>  |]\n   \\______/\n  ----------\nOne JavaScript, no frameworks.', 'accent');
        break;
      case 'credits':
        showReply({ text: 'Built by Rey Francisco with HTML, CSS and JavaScript. Kanit type, Lucide and Remix icons. Hosted on GitHub Pages. Contact powered by Cloudflare and Resend.',
          links: [['Source code', guide.github + '/resumev2']] });
        break;
      case 'whoami':
      case 'about':
      case 'education':
      case 'contact':
        showReply(guide.answer(command));
        break;
      case 'ask':
        if (arg) showReply(guide.answer(arg));
        else print('Try “ask Where did Rey use PHP?”', 'error');
        break;
      case 'projects':
      case 'project': {
        if (!arg) {
          showReply({ text: 'Select a build or type “project <name>”.',
            prompts: guide.projects.map(p => p.title), links: [['All projects', '#projects'], ['GitHub', guide.github]] });
          break;
        }
        const project = guide.findProject(arg);
        if (project) showReply(guide.projectAnswer(project, arg.toLowerCase()));
        else print('Unknown project. Try ' + guide.projects.map(p => p.key).join(', ') + '.', 'error');
        break;
      }
      case 'skills':
      case 'skill': {
        if (!arg) {
          for (const [category, group] of Object.entries(skillExplorer.groups)) {
            const label = document.querySelector('.skill-groups input[value="' + category + '"]').parentElement;
            print(label.textContent + ' — ' + Object.keys(group).join(', '));
          }
          showReply(guide.answer('skills'));
          break;
        }
        const skill = guide.findSkill(arg);
        if (skill) showReply(guide.skillAnswer(skill));
        else print('Unknown skill. Type “skills” for the full list.', 'error');
        break;
      }
      case 'experience':
        for (const item of document.querySelectorAll('.timeline > li')) {
          const title = item.querySelector('h3, .timeline-degree a').textContent.trim();
          print(item.querySelector('.timeline-date').textContent + ' · ' + title + ' — ' + item.querySelector('.position').textContent);
        }
        showReply({ text: '', links: [['Career timeline', '#experience']] });
        break;
      case 'resume':
        guide.resume.click();
        showReply(guide.answer('resume'));
        break;
      case 'goto': {
        const aliases = new Map([['about', 'abouts'], ['contact', 'contacts'], ['career', 'experience'], ['timeline', 'experience']]);
        const id = aliases.get(arg.toLowerCase()) || arg.toLowerCase();
        if (!destinations.includes(id)) {
          print('Try goto ' + destinations.join(' | '), 'error');
          break;
        }
        terminal.close();
        document.querySelector('.navigations a[href="#' + id + '"]').click();
        break;
      }
      case 'theme':
        if (arg.toLowerCase() === 'random') {
          const choices = swatches.filter(swatch => !swatch.checked);
          const chosen = choices[Math.floor(Math.random() * choices.length)];
          chosen.checked = true;
          applyPalette(chosen);
          savePreference('palette', chosen.value);
          print('Palette switched to ' + chosen.title + '.', 'accent');
        } else if (!modes.includes(arg.toLowerCase())) print('Try theme light, dark, system, or random.', 'error');
        else {
          window.applyTheme(arg.toLowerCase());
          print('Theme switched to ' + arg.toLowerCase() + '.', 'accent');
        }
        break;
      case 'history':
        print(history.map((line, i) => (i + 1) + '  ' + line).join('\n'));
        break;
      case 'clear':
        output.replaceChildren();
        break;
      case 'exit':
      case 'quit':
        terminal.close();
        break;
      default:
        print('Unknown command “' + command + '”. Try “help” or “ask ' + command + '”.', 'error');
    }
  }

  function run(raw) {
    const line = raw.trim();
    if (!line) return;
    history.push(line);
    cursor = history.length;
    draft = '';
    print('visitor@rey:~$ ' + line, 'muted');
    const prompt = output.lastElementChild;
    const [cmd, ...parts] = line.split(/\s+/);
    execute(cmd.toLowerCase(), parts.join(' '));
    // Long answers start at the command even with the on-screen keyboard open.
    body.scrollTop = Math.max(0, prompt.offsetTop - 10);
  }

  print('Welcome to Rey Francisco’s portfolio terminal.', 'accent');
  print('Try “project energy” or “skill Flutter”. Type “help” for all commands.', 'muted');
  document.getElementById('terminalForm').addEventListener('submit', event => {
    event.preventDefault();
    run(input.value);
    input.value = '';
  });
  terminal.querySelectorAll('.terminal-shortcuts button').forEach(button => {
    button.addEventListener('click', () => run(button.textContent));
  });

  const completions = [
    ...commands,
    ...destinations.map(dest => 'goto ' + dest),
    ...modes.map(mode => 'theme ' + mode),
    'theme random',
    ...guide.projects.map(project => 'project ' + project.title),
    ...guide.skills.map(skill => 'skill ' + skill.name)
  ];
  input.addEventListener('keydown', event => {
    if (event.isComposing) return;
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      if (cursor === history.length) draft = input.value;
      const step = event.key === 'ArrowUp' ? -1 : 1;
      cursor = Math.max(0, Math.min(history.length, cursor + step));
      input.value = history[cursor] ?? draft;
    } else if (event.key === 'Tab' && !event.shiftKey && input.value) {
      const prefix = input.value.toLowerCase();
      const match = completions.find(entry => entry.toLowerCase().startsWith(prefix));
      if (match && match.toLowerCase() !== prefix) {
        event.preventDefault();
        input.value = match;
      }
    }
  });
})();

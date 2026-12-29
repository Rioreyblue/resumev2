// Overlays: Bot assistant overlay and interactive Terminal CLI modal.

document.addEventListener('DOMContentLoaded', () => {
  const chatOverlay = document.getElementById('chatOverlay');
  const chatInput = document.getElementById('chatInput');
  const chatResponse = document.getElementById('chatResponse');
  const terminalOverlay = document.getElementById('terminalOverlay');
  const terminalInput = document.getElementById('terminalInput');
  const terminalOutput = document.getElementById('terminalOutput');
  const terminalBody = document.getElementById('terminalBody');

  function closeAllOverlays() {
    chatOverlay.close();
    terminalOverlay.close();
  }

  function openChat() {
    closeDrawer();
    chatOverlay.showModal();
  }

  function openTerminal() {
    closeDrawer();
    terminalOverlay.showModal();
    if (terminalOutput && !terminalOutput.children.length) {
      printLine('Welcome to Rey Francisco\'s portfolio terminal.', 'accent');
      printLine('Type "help" to see available commands.', 'muted');
    }
  }

  document.querySelectorAll('[aria-controls="chatOverlay"]').forEach(el => {
    el.addEventListener('click', e => {
      e.preventDefault();
      openChat();
    });
  });

  document.querySelectorAll('[aria-controls="terminalOverlay"]').forEach(el => {
    el.addEventListener('click', e => {
      e.preventDefault();
      openTerminal();
    });
  });

  document.getElementById('chatClose')?.addEventListener('click', closeAllOverlays);
  document.getElementById('chatDismiss')?.addEventListener('click', closeAllOverlays);
  document.getElementById('terminalClose')?.addEventListener('click', closeAllOverlays);
  document.getElementById('terminalDotClose')?.addEventListener('click', closeAllOverlays);
  chatOverlay?.addEventListener('click', e => { if (e.target === chatOverlay) closeAllOverlays(); });
  terminalOverlay?.addEventListener('click', e => { if (e.target === terminalOverlay) closeAllOverlays(); });

  // ── Bot assistant (local keyword matcher — no API key required) ──
  const botReplies = [
    {
      match: /education|degree|university|college|coursework|school|ustp|capstone/i,
      html: 'Rey studied Information Technology at USTP in Oroquieta City and led a four-person team on Energy Smart. See his <a href="#education" data-close>education and capstone</a>.'
    },
    {
      match: /project|build|portfolio|app|hrmax|energy|adventure|casa/i,
      html: 'Rey has 4 featured builds: <strong>HRMAX</strong> (VB.NET/PHP/PostgreSQL), <strong>Energy Smart</strong> (Flutter + ESP32 IoT), <strong>Choose Your Own Adventure</strong> (Python/FastAPI/React/LLM), and <strong>Casa de Pensiones</strong> (PHP/MySQL). Check <a href="#projects" data-close>projects</a>.'
    },
    {
      match: /skill|stack|tech|lang|framework|tool/i,
      html: 'Rey works with Flutter, ESP32, .NET, React, PHP, Python, and SQL. Open the <a href="#skills" data-close>skills explorer</a> to see how he used each technology.'
    },
    {
      match: /exp|work|intern|nexen|oasis|freelance|job|history|career|timeline/i,
      html: 'Rey interned as a Full-Stack Software Engineer at <strong>Nexen Innovation Technology Inc.</strong> (HRMAX), led <strong>Energy Smart IoT</strong> (Team Oasis) and <strong>Casa de Pensiones</strong>, and builds scoped Flutter/Firebase freelance projects. See <a href="#experience" data-close>career timeline</a>.'
    },
    {
      match: /resume|cv|pdf/i,
      html: 'You can view or download Rey\'s resume here: <a href="src/rey_resume.pdf" target="_blank" rel="noopener noreferrer">rey_resume.pdf</a>.'
    },
    {
      match: /contact|email|hire|reach|freelance|mail|github|social/i,
      html: 'Email <a href="mailto:franciscorey702@gmail.com">franciscorey702@gmail.com</a>, check <a href="https://github.com/Rioreyblue" target="_blank" rel="noopener noreferrer">GitHub</a>, or use the <a href="#contacts" data-close>contact form</a>.'
    },
    {
      match: /who|about|rey|where|philippines|location/i,
      html: 'Rey Francisco is a Full-Stack Engineer based in the Philippines, focused on practical web, desktop, mobile, and IoT software. Read more in <a href="#abouts" data-close>about</a>.'
    },
    {
      match: /^(hi|hello|hey|yo|sup)\b/i,
      html: 'Hey! Try asking about Rey\'s <em>projects</em>, <em>skills</em>, <em>experience</em>, <em>education</em>, <em>resume</em>, or <em>contact</em> info.'
    }
  ];

  function showBotReply(query) {
    if (!chatResponse) return;
    const hit = botReplies.find(r => r.match.test(query));
    const reply = hit
      ? hit.html
      : 'Not sure about that one — try asking about <em>projects</em>, <em>skills</em>, <em>experience</em>, <em>education</em>, <em>resume</em>, or <em>contact</em>.';

    chatResponse.classList.remove('visible');
    setTimeout(() => {
      chatResponse.innerHTML = reply;
      chatResponse.querySelectorAll('[data-close]').forEach(a => a.addEventListener('click', closeAllOverlays));
      chatResponse.classList.add('visible');
    }, 120);
  }

  document.getElementById('chatForm')?.addEventListener('submit', e => {
    e.preventDefault();
    const q = chatInput.value.trim();
    if (!q) return;
    showBotReply(q);
    chatInput.value = '';
  });

  document.querySelectorAll('.chat-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      showBotReply(chip.dataset.q || chip.textContent.trim());
      chatInput?.focus();
    });
  });

  // ── Interactive Terminal CLI ──
  const commandList = ['help', 'whoami', 'about', 'skills', 'projects', 'experience', 'education', 'contact', 'resume', 'goto', 'theme', 'clear', 'exit'];
  const history = [];
  let historyIndex = 0;

  function printLine(text, variant = '', isHtml = false) {
    if (!terminalOutput) return;
    const line = document.createElement('div');
    line.className = variant ? `terminal-line terminal-line--${variant}` : 'terminal-line';
    if (isHtml) line.innerHTML = text;
    else line.textContent = text;
    terminalOutput.appendChild(line);
    if (terminalBody) terminalBody.scrollTop = terminalBody.scrollHeight;
  }

  function runCommand(raw) {
    const trimmed = raw.trim();
    if (!trimmed) return;

    history.push(trimmed);
    historyIndex = history.length;
    printLine(`visitor@rey:~$ ${trimmed}`, 'muted');

    const [cmd, arg] = trimmed.toLowerCase().split(/\s+/);

    switch (cmd) {
      case 'help':
        printLine([
          'Available commands:',
          '  whoami / about     — who is Rey',
          '  skills             — core tech stack',
          '  projects           — featured builds & GitHub',
          '  experience         — work & project history',
          '  education          — degree and capstone',
          '  contact            — email, GitHub & availability',
          '  resume             — open rey_resume.pdf',
          '  goto <section>     — intro | featured | projects | skills | experience | education | abouts | contacts',
          '  theme <mode>       — light | dark | system',
          '  clear              — clear terminal',
          '  exit               — close terminal'
        ].join('\n'));
        break;
      case 'whoami':
      case 'about':
        printLine('Rey Francisco — Full-Stack Engineer based in the Philippines.');
        printLine('Builds practical web, desktop, mobile, and ESP32/IoT software.');
        break;
      case 'skills':
        printLine('C#, .NET, VB.NET, JavaScript, PHP, Python, Dart, Flutter, React, FastAPI, PostgreSQL, MySQL, Firebase, Firestore, ESP32, Arduino, C++.');
        printLine('Type "goto skills" to explore the projects behind each technology.', 'accent');
        break;
      case 'projects':
        printLine('1. HRMAX | Desktop & Web (VB.NET, PHP, PostgreSQL)');
        printLine('2. Energy Smart | Mobile IoT (Flutter, Dart, Firebase, ESP32)');
        printLine('3. Choose Your Own Adventure | Web (Python, FastAPI, React, LLM)');
        printLine('4. Casa de Pensiones | Web (HTML, CSS, JS, PHP, MySQL)');
        printLine('GitHub: <a href="https://github.com/Rioreyblue" target="_blank" rel="noopener noreferrer">github.com/Rioreyblue</a>', '', true);
        break;
      case 'education':
        printLine('BS in Information Technology · USTP, Oroquieta City · Jul 2022 – Jun 2026');
        printLine('Capstone — Energy Smart Automation, team lead for a group of four.');
        printLine('Type "goto education" to see coursework and the capstone.', 'accent');
        break;
      case 'experience':
        printLine('• Ongoing             | Freelance Full-Stack Developer (Flutter / Firebase)');
        printLine('• Sep 2026            | Choose Your Own Adventure (React / FastAPI)');
        printLine('• Jun 2026            | BS in Information Technology, USTP');
        printLine('• Jan 2026 – May 2026 | Software Engineer Intern @ Nexen Innovation Technology Inc. (HRMAX)');
        printLine('• Oct 2024 – Jan 2026 | Lead Developer @ Team Oasis (Energy Smart IoT)');
        printLine('• Sep 2022 – Feb 2023 | Lead Developer @ Not so Coder (Casa de Pensiones)');
        break;
      case 'contact':
        printLine('Email: <a href="mailto:franciscorey702@gmail.com">franciscorey702@gmail.com</a>', '', true);
        printLine('GitHub: <a href="https://github.com/Rioreyblue" target="_blank" rel="noopener noreferrer">github.com/Rioreyblue</a>', '', true);
        printLine('Status: Available for freelance & software engineering roles.');
        break;
      case 'resume':
        printLine('Opening src/rey_resume.pdf...', 'accent');
        window.open('src/rey_resume.pdf', '_blank', 'noopener,noreferrer');
        break;
      case 'goto': {
        const valid = [...document.querySelectorAll('.navigations a')].map(link => link.hash.slice(1));
        const aliases = new Map([['about', 'abouts'], ['contact', 'contacts'], ['career', 'experience'], ['timeline', 'experience']]);
        const alias = aliases.get(arg) || arg;
        if (!valid.includes(alias)) {
          printLine(`Usage: goto <${valid.join('|')}>`, 'error');
          break;
        }
        closeAllOverlays();
        document.getElementById(alias).focus({ preventScroll: true });
        document.getElementById(alias).scrollIntoView();
        break;
      }
      case 'theme':
        if (!['light', 'dark', 'system'].includes(arg)) {
          printLine('Usage: theme <light|dark|system>', 'error');
          break;
        }
        if (typeof window.applyTheme === 'function') window.applyTheme(arg);
        printLine(`Theme switched to ${arg}.`, 'accent');
        break;
      case 'clear':
        if (terminalOutput) terminalOutput.innerHTML = '';
        break;
      case 'exit':
      case 'quit':
        closeAllOverlays();
        break;
      default:
        printLine(`Command not found: ${cmd}. Type "help" for a list of commands.`, 'error');
    }
  }

  terminalBody?.addEventListener('click', e => {
    if (e.target.tagName !== 'A') terminalInput?.focus();
  });

  terminalInput?.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      runCommand(terminalInput.value);
      terminalInput.value = '';
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (historyIndex > 0) {
        historyIndex -= 1;
        terminalInput.value = history[historyIndex];
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex < history.length - 1) {
        historyIndex += 1;
        terminalInput.value = history[historyIndex];
      } else {
        historyIndex = history.length;
        terminalInput.value = '';
      }
    } else if (e.key === 'Tab' && !e.shiftKey) {
      const val = terminalInput.value.trim().toLowerCase();
      const match = val && commandList.find(c => c.startsWith(val) && c !== val);
      if (match) {
        e.preventDefault();
        terminalInput.value = match;
      }
    }
  });
});

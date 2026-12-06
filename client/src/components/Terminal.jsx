
import { useState, useRef, useEffect } from 'react';

const popupEffects = {
  about: {
    title: 'DEVELOPER PROFILE',
    message: 'Loading developer information...',
    detail: 'PROFILE DATABASE ACCESSED',
    icon: '◈',
    color: '#22d3ee'
  },
  whoami: {
    title: 'IDENTITY VERIFIED',
    message: 'Developer identity successfully authenticated.',
    detail: 'ANIKET // DEVELOPER 001',
    icon: '✓',
    color: '#00ff66'
  },
  skills: {
    title: 'SKILL DATABASE ACCESSED',
    message: 'Loading technical skills and capabilities...',
    detail: 'SKILL RECORDS SYNCHRONIZED',
    icon: '⌘',
    color: '#38bdf8'
  },
  projects: {
    title: 'PROJECT ARCHIVE UNLOCKED',
    message: 'Accessing the developer project repository...',
    detail: 'PROJECT DATABASE CONNECTED',
    icon: '▣',
    color: '#a78bfa'
  },
  education: {
    title: 'ACADEMIC RECORDS LOADED',
    message: 'Retrieving educational information...',
    detail: 'EDUCATION DATABASE ACCESSED',
    icon: '◆',
    color: '#60a5fa'
  },
  certs: {
    title: 'CERTIFICATES VERIFIED',
    message: 'Validating professional achievements...',
    detail: 'CREDENTIAL ARCHIVE ACCESSED',
    icon: '★',
    color: '#fbbf24'
  },
  contact: {
    title: 'COMMUNICATION CHANNEL OPENED',
    message: 'Loading contact information...',
    detail: 'COMMUNICATION SYSTEM READY',
    icon: '✉',
    color: '#22d3ee'
  },
  social: {
    title: 'SOCIAL NETWORK CONNECTED',
    message: 'Synchronizing social media profiles...',
    detail: 'NETWORK CONNECTION ESTABLISHED',
    icon: '◎',
    color: '#f472b6'
  },
  resume: {
    title: 'ACCESSING RESUME',
    message: 'Preparing professional credentials...',
    detail: 'RESUME FILE REQUESTED',
    icon: '▤',
    color: '#fbbf24'
  },
  date: {
    title: 'SYSTEM CLOCK SYNCHRONIZED',
    message: 'Retrieving current system date and time...',
    detail: 'TIME SERVICE ONLINE',
    icon: '◷',
    color: '#00ff66'
  },
  scan: {
    title: 'SYSTEM DIAGNOSTICS INITIATED',
    message: 'Scanning developer system...',
    detail: 'RUNNING SYSTEM CHECKS',
    icon: '⌕',
    color: '#22d3ee'
  },
  matrix: {
    title: 'ACCESS GRANTED',
    message: 'Identity verified. Root access enabled.',
    detail: 'INITIALIZING MATRIX MODE',
    icon: '✓',
    color: '#00ff66'
  },
  deploy: {
    title: 'DEPLOYMENT INITIALIZED',
    message: 'Preparing deployment simulation...',
    detail: 'DEPLOYMENT MODULE ACTIVATED',
    icon: '▲',
    color: '#a78bfa'
  },
  clear: {
    title: 'TERMINAL PURGED',
    message: 'Terminal history successfully cleared.',
    detail: 'SESSION RESET COMPLETE',
    icon: '⌫',
    color: '#fb7185'
  },
  error: {
    title: 'COMMAND NOT FOUND',
    message: 'The requested command does not exist.',
    detail: 'ACCESS DENIED // INVALID INPUT',
    icon: '✕',
    color: '#ff3b5c'
  }
};

export default function Terminal({ site }) {
  const s = site.settings;

  const [lines, setLines] = useState([
    {
      t: 'out',
      v: `Welcome to ${s.name || 'Aniket'}'s developer command center. Type "help" to see commands.`
    }
  ]);

  const [input, setInput] = useState('');
  const [hist, setHist] = useState([]);
  const [hi, setHi] = useState(-1);
  const [mode, setMode] = useState('idle');
  const [matrixStage, setMatrixStage] = useState('idle');
  const [activePopup, setActivePopup] = useState(null);

  const box = useRef(null);
  const inp = useRef(null);

  useEffect(() => {
    box.current?.scrollTo({
      top: box.current.scrollHeight,
      behavior: 'smooth'
    });
  }, [lines]);

  // Activate Matrix rain while its popup is active.
  useEffect(() => {
    if (activePopup?.command === 'matrix') {
      setMatrixStage('active');
    }
  }, [activePopup]);

  const commands = {
    help: () => [
      'ANIKET.DEV // COMMAND DIRECTORY',
      '--------------------------------',
      'about      who I am',
      'whoami     developer identity',
      'skills     my tech stack',
      'projects   things I built',
      'education  academic background',
      'certs      certificates',
      'contact    how to reach me',
      'social     my social links',
      'resume     open my resume',
      'date       current date',
      'scan       system diagnostics',
      'matrix     activate matrix mode',
      'deploy     deployment simulator',
      'clear      clear the screen',
      '--------------------------------',
      'Navigate the developer system using commands.'
    ],

    about: () => [
      s.about || 'No information available.'
    ],

    whoami: () => [
      `NAME       : ${s.name || 'Aniket Abhang Patil'}`,
      `ROLE       : ${s.title || 'Software Developer'}`,
      'IDENTITY   : DEVELOPER // 001',
      'SYSTEM     : ANIKET.DEV'
    ],

    skills: () => {
      const groups = {};

      site.skills.forEach((k) => {
        (groups[k.category] ||= []).push(
          `${k.name} (${k.level}%)`
        );
      });

      return Object.entries(groups).map(
        ([category, items]) =>
          `${category}: ${items.join(', ')}`
      );
    },

    projects: () =>
      site.projects.length
        ? site.projects.map((p, i) =>
            `${i + 1}. ${p.title}\n   ${p.description || ''}`
          )
        : ['No projects available.'],

    education: () =>
      site.education.length
        ? site.education.map((e) =>
            `${e.degree} - ${e.institution} (${e.period})`
          )
        : ['No education records available.'],

    certs: () =>
      site.certificates.length
        ? site.certificates.map(
            (c) =>
              `${c.title} - ${c.issuer || ''} ${c.issue_date || ''}`
          )
        : ['No certificates available.'],

    contact: () => [
      `EMAIL    : ${s.email || 'Not available'}`,
      `LOCATION : ${s.location || 'Not available'}`
    ],

    social: () =>
      site.social_links.length
        ? site.social_links.map(
            (l) => `${l.platform}: ${l.url}`
          )
        : ['No social links available.'],

    resume: () => {
      if (s.resume_url) {
        window.open(s.resume_url, '_blank', 'noopener');
        return ['Opening resume...'];
      }

      return ['Resume has not been uploaded yet.'];
    },

    date: () => [new Date().toString()],

    scan: () => [
      'ANIKET.DEV // PORTFOLIO DIAGNOSTICS',
      '-----------------------------------',
      'Developer identity    : LOADED',
      `Project records       : ${site.projects.length} LOADED`,
      `Skill records         : ${site.skills.length} LOADED`,
      `Certificate records   : ${site.certificates.length} LOADED`,
      'Portfolio interface   : ACTIVE',
      'System status         : OPERATIONAL',
      '-----------------------------------',
      'Diagnostics completed.'
    ],

    matrix: () => [
      'MATRIX MODE ACTIVATED',
      'Digital environment initialized...',
      'Developer interface synchronized.',
      'Visual simulation active.',
      'Type "clear" to reset the terminal.'
    ],

    deploy: () => [
      'ANIKET.DEV // DEPLOYMENT SIMULATOR',
      '----------------------------------',
      'Usage: deploy skyrush',
      'Usage: deploy telesearch',
      'Visual simulation only.',
      'No actual deployment performed.'
    ]
  };

  commands.certificates = commands.certs;

  const run = (raw) => {
    const cmd = raw.trim().toLowerCase();

    if (!cmd) return;

    // CLEAR COMMAND
    if (cmd === 'clear') {
      setLines([]);
      setHist((h) => [raw, ...h]);
      setHi(-1);
      setMode('idle');
      setMatrixStage('idle');

      setActivePopup({
        ...popupEffects.clear,
        command: 'clear'
      });

      return;
    }

    const fn = commands[cmd];

    const output = fn
      ? fn()
      : [`Command not found: ${cmd}. Type "help" for available commands.`];

    // Set command-specific visual mode
    if (cmd === 'scan') {
      setMode('scan');
    } else if (cmd === 'matrix') {
      setMode('matrix');
    } else if (cmd === 'deploy') {
      setMode('deploy');
    } else {
      setMode(fn ? 'idle' : 'error');
    }

    // Reset Matrix rain before the next command
    setMatrixStage('idle');

    // Select the matching popup.
    // Invalid commands use the red error popup.
    const effect = popupEffects[cmd];

    setActivePopup(
      effect
        ? { ...effect, command: cmd }
        : !fn
          ? { ...popupEffects.error, command: 'error' }
          : null
    );

    setLines((prev) => [
      ...prev,
      { t: 'in', v: raw },
      ...output.map((v) => ({
        t: !fn ? 'err' : cmd === 'help' ? 'help' : 'out',
        v
      }))
    ]);

    setHist((h) => [raw, ...h]);
    setHi(-1);
  };

  const onKey = (e) => {
    if (e.key === 'Enter') {
      run(input);
      setInput('');
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      const n = Math.min(hi + 1, hist.length - 1);

      if (hist[n] !== undefined) {
        setHi(n);
        setInput(hist[n]);
      }
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const n = hi - 1;
      setHi(n);
      setInput(n >= 0 ? hist[n] : '');
    }

    if (e.key === 'Tab') {
      e.preventDefault();

      const matches = Object.keys(commands).filter((c) =>
        c.startsWith(input.toLowerCase())
      );

      if (input && matches.length === 1) {
        setInput(matches[0]);
      }
    }
  };

  return (
    <div className={`quantum-console mode-${mode}`}>

      <div className="quantum-layout">

        {/* DEVELOPER CORE VISUALIZATION */}
        <div className="quantum-visual">

          <div className="quantum-grid-bg" />

          {/* MATRIX DIGITAL RAIN */}
          {matrixStage === 'active' && (
            <div className="matrix-rain" aria-hidden="true">
              {Array.from({ length: 24 }, (_, i) => (
                <div
                  className="matrix-column"
                  key={i}
                  style={{
                    left: `${(i / 24) * 100}%`,
                    animationDelay: `${-(i % 8) * 0.7}s`,
                    animationDuration: `${3 + (i % 5)}s`
                  }}
                >
                  {Array.from({ length: 22 }, (_, j) => (
                    <span key={j}>
                      {(i * 7 + j * 3) % 2}
                    </span>
                  ))}
                </div>
              ))}
            </div>
          )}

          {/* COMMAND ACTIVATION POPUP */}
          {activePopup && (
            <div
              className="command-access-overlay"
              style={{
                '--popup-accent': activePopup.color
              }}
            >
              <div className="command-access-popup">

                <div className="command-access-top">
                  <span>ANIKET.DEV // SYSTEM SECURITY</span>
                  <span className="command-secure-dot">● LIVE</span>
                </div>

                <div className="command-access-icon">
                  {activePopup.icon}
                </div>

                <h2>{activePopup.title}</h2>

                <div className="command-access-line" />

                <p>{activePopup.message}</p>

                <div className="command-initializing">
                  {activePopup.detail}
                  <span className="command-loading-dots">...</span>
                </div>

                <div className="command-progress">
                  <span />
                </div>

                <small>DEVELOPER ID // 001</small>

              </div>
            </div>
          )}

          <div className="quantum-label">
            <span>ANIKET.DEV</span>
            <span className="quantum-live">● LIVE</span>
          </div>

          <div className="quantum-reactor">

            <div className="quantum-ring" />
            <div className="quantum-ring ring-two" />

            <div className="quantum-orbit orbit-one" />
            <div className="quantum-orbit orbit-two" />
            <div className="quantum-orbit orbit-three" />

            <div className="quantum-energy energy-one" />
            <div className="quantum-energy energy-two" />

            <div className="quantum-core">
              <div className="quantum-core-inner">
                <span>A</span>
                <small>SOFTWARE DEVELOPER</small>
              </div>
            </div>

          </div>

          <div className="quantum-core-info">
            <strong>ANIKET ABHANG PATIL</strong>
            <span>PERSONAL DEVELOPER COMMAND CENTER</span>
          </div>

          <div className="quantum-readouts">
            <div>
              <span>DEVELOPER STATUS</span>
              <strong>ACTIVE</strong>
            </div>

            <div>
              <span>PROJECT ARCHIVE</span>
              <strong>{site.projects.length} PROJECTS</strong>
            </div>

            <div>
              <span>SKILL RECORDS</span>
              <strong>{site.skills.length} SKILLS</strong>
            </div>
          </div>

        </div>

        {/* DEVELOPER TERMINAL */}
        <div
          className="terminal quantum-terminal"
          onClick={() => inp.current?.focus()}
        >

          <div className="term-bar">
            <span />
            <span />
            <span />
            <em>aniket@developer-core: ~</em>
            <small className="terminal-mode">DEVELOPER TERMINAL</small>
          </div>

          <div className="term-body" ref={box}>

            {lines.map((line, i) => (
              <pre key={i} className={`term-${line.t}`}>
                {line.t === 'in' ? `$ ${line.v}` : line.v}
              </pre>
            ))}

            <div className="term-input">
              <span>$</span>
              <input
                ref={inp}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={onKey}
                spellCheck="false"
                autoComplete="off"
                aria-label="Terminal input"
              />
            </div>

          </div>
        </div>

      </div>

      <div className="quantum-footer">
        <span>ANIKET.DEV</span>
        <span>DEVELOPER ID // 001</span>
        <span>BUILDING DIGITAL PRODUCTS</span>
      </div>

    </div>
  );
}

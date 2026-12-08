/* ==========================================================================
   MAYANK KATRODIA — GAME DEVELOPER PORTFOLIO
   Main Interactive Engine: 3D Viewport, Physics & Pooling Lab, Case Studies & HUD
   ========================================================================== */

(() => {
  'use strict';

  // ==================== 0. MK LOGO ====================
  // Fills every [data-mk-logo] placeholder. Default colours follow the active theme (text colour + --accent);
  // data-fg / data-accent pin fixed brand colours (the printed card). data-mk-logo="outline" gives the outline version.
  document.querySelectorAll('[data-mk-logo]').forEach((el, i) => {
    if (!window.MKLogo) return;
    el.innerHTML = window.MKLogo.buildLogo({
      style: el.dataset.mkLogo || 'filled',
      fg: el.dataset.fg || 'currentColor',
      accent: el.dataset.accent || 'var(--accent)',
      id: `mk${i}`,
    });
  });

  // ==================== 1. UTILITIES & GLOBAL STATE ====================
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const yearSpan = document.getElementById('yearSpan');
  if (yearSpan) yearSpan.textContent = new Date().getFullYear();

  // Toast Notification
  let toastTimer = null;
  function showToast(msg) {
    const toast = document.getElementById('toast');
    const toastMsg = document.getElementById('toastMessage');
    if (!toast || !toastMsg) return;
    toastMsg.textContent = msg;
    toast.classList.remove('translate-y-20', 'opacity-0', 'pointer-events-none');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.add('translate-y-20', 'opacity-0', 'pointer-events-none');
    }, 2800);
  }

  // Modern Clipboard Copy with Graceful Fallback
  function copyText(text, msg) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(
        () => showToast(msg),
        () => fallbackCopy(text, msg)
      );
    } else {
      fallbackCopy(text, msg);
    }
  }

  function fallbackCopy(text, msg) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    try {
      document.execCommand('copy');
      showToast(msg);
    } catch {
      showToast(text);
    }
    document.body.removeChild(textarea);
  }
  window.copyText = copyText;

  // Theme Cycling (Studio / Mono / Blueprint)
  const THEMES = ['studio', 'mono', 'blueprint'];
  const THEME_LABELS = { studio: 'STUDIO', mono: 'MONO', blueprint: 'BLUEPRINT' };
  let currentThemeIdx = 0;

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const label = document.getElementById('themeLabel');
    if (label) label.textContent = THEME_LABELS[theme] || 'STUDIO';
    try { localStorage.setItem('mk_portfolio_theme', theme); } catch { }
  }

  function cycleTheme() {
    currentThemeIdx = (currentThemeIdx + 1) % THEMES.length;
    const next = THEMES[currentThemeIdx];
    applyTheme(next);
    showToast(`VIEWPORT THEME // ${THEME_LABELS[next]}`);
  }
  window.cycleTheme = cycleTheme;

  try {
    const savedTheme = localStorage.getItem('mk_portfolio_theme');
    if (savedTheme && THEMES.includes(savedTheme)) {
      currentThemeIdx = THEMES.indexOf(savedTheme);
      applyTheme(savedTheme);
    }
  } catch { }

  const themeToggleBtn = document.getElementById('themeToggleBtn');
  if (themeToggleBtn) themeToggleBtn.addEventListener('click', cycleTheme);

  // Blueprint Grid Overlay Toggle
  function toggleBlueprintGrid() {
    const root = document.documentElement;
    const next = root.getAttribute('data-grid') === 'on' ? 'off' : 'on';
    root.setAttribute('data-grid', next);
    showToast(`GRID OVERLAY // ${next.toUpperCase()}`);
  }
  window.toggleBlueprintGrid = toggleBlueprintGrid;

  // Live IST Clock in Contact Section
  function updateLocalTime() {
    const el = document.getElementById('localTimeDisplay');
    if (!el) return;
    try {
      const now = new Date();
      const ist = new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }).format(now);
      el.textContent = `${ist} IST`;
    } catch {
      el.textContent = 'IST (UTC+5:30)';
    }
  }
  updateLocalTime();
  setInterval(updateLocalTime, 30000);

  // ==================== 2. PROJECTS DATA & ANIMATED BLUEPRINTS ====================
  const projects = [
    {
      id: 1,
      index: '01',
      category: 'UNREAL ENGINE 5',
      filters: ['UNREAL ENGINE 5'],
      title: 'Real-Time Multiplayer Chat & Voice System',
      role: 'Senior Game Developer • JHK Infotech & Metaverse Development',
      shortDesc: 'Live player messaging, emoji, voice audio, and rich text tags engineered in Unreal Engine 5 using C++ networking foundations and modular Blueprints.',
      metrics: [
        { label: 'Engine', value: 'UE5 C++ / BP' },
        { label: 'Channels', value: 'Text + Voice' },
        { label: 'Architecture', value: 'Real-Time Sync' },
      ],
      highlights: [
        'Architected real-time text messaging, emoji rendering, and rich text tags between live connected players.',
        'Integrated low-latency live voice audio streaming inside Unreal Engine 5 multiplayer sessions.',
        'Combined C++ networking foundations with modular Blueprints for rapid UI and gameplay integration.',
      ],
      stack: ['Unreal Engine 5', 'C++', 'Blueprints', 'Multiplayer Networking', 'Voice & Audio'],
      svg: `<svg viewBox="0 0 280 100" class="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
        <line x1="20" y1="50" x2="260" y2="50" stroke="rgba(255,255,255,0.12)" stroke-dasharray="3 3"/>
        <circle cx="52" cy="50" r="18" stroke="rgba(255,255,255,0.38)" stroke-width="1"/>
        <circle cx="52" cy="50" r="9" stroke="var(--accent)" stroke-opacity="0.7" stroke-width="1" class="svg-pulse"/>
        <circle cx="52" cy="50" r="3" fill="#FAFAFA"/>
        <circle cx="228" cy="50" r="18" stroke="rgba(255,255,255,0.38)" stroke-width="1"/>
        <circle cx="228" cy="50" r="9" stroke="var(--accent)" stroke-opacity="0.7" stroke-width="1" class="svg-pulse"/>
        <circle cx="228" cy="50" r="3" fill="#FAFAFA"/>
        <path d="M78 50 L92 32 L104 66 L118 22 L134 78 L148 26 L162 64 L176 34 L190 56 L202 50" stroke="#FAFAFA" stroke-width="1.3" stroke-opacity="0.9"/>
        <path d="M78 50 L202 50" stroke="var(--accent)" stroke-width="1" class="svg-flow"/>
      </svg>`,
    },
    {
      id: 2,
      index: '02',
      category: 'UNREAL ENGINE 5 // AI',
      filters: ['UNREAL ENGINE 5', 'AI & WEB'],
      title: 'UE5 Car Showroom & AI-NPC Mobile App',
      role: 'Senior Game Developer • JHK Infotech & Metaverse Development',
      shortDesc: 'Interactive luxury car showcase mobile app featuring real-time 3D vehicle inspection, appointment booking, live staff chat, and context-aware AI NPC conversations via Convai.',
      metrics: [
        { label: 'Platform', value: 'UE5 Mobile' },
        { label: 'AI Engine', value: 'Convai NPC' },
        { label: 'Comms', value: 'Live Staff Chat' },
      ],
      highlights: [
        'Built real-time 3D luxury car showcases optimized for smooth mobile rendering in Unreal Engine 5.',
        'Integrated the Convai AI plugin for natural, context-aware AI NPC conversations.',
        'Engineered appointment booking workflows and live staff chat directly within the mobile application.',
      ],
      stack: ['Unreal Engine 5', 'Blueprints', 'C++', 'Convai AI Plugin', 'Mobile Builds'],
      svg: `<svg viewBox="0 0 280 100" class="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
        <polygon points="140,12 216,50 140,88 64,50" stroke="rgba(255,255,255,0.28)" stroke-width="1"/>
        <polygon points="140,24 190,50 140,76 90,50" stroke="#FAFAFA" stroke-width="1.1" stroke-opacity="0.8"/>
        <line x1="140" y1="12" x2="140" y2="88" stroke="rgba(255,255,255,0.14)" stroke-dasharray="2 2"/>
        <line x1="64" y1="50" x2="216" y2="50" stroke="rgba(255,255,255,0.14)" stroke-dasharray="2 2"/>
        <circle cx="140" cy="50" r="4" fill="var(--accent)" class="svg-pulse"/>
        <circle cx="216" cy="50" r="3" fill="#FAFAFA"/>
        <circle cx="64" cy="50" r="3" fill="#FAFAFA"/>
        <path d="M140 24 L216 50 L140 76" stroke="var(--accent)" stroke-width="1" stroke-opacity="0.7" class="svg-flow"/>
      </svg>`,
    },
    {
      id: 3,
      index: '03',
      category: 'UNITY // TOOLING',
      filters: ['UNITY'],
      title: 'Multi-Client Unity Build Pipeline',
      role: 'Senior Game Developer • JHK Infotech & Metaverse Development',
      shortDesc: 'Custom Unity Editor extension producing separate, fully configured builds per client from a single unified project, removing duplicate codebases and accelerating releases.',
      metrics: [
        { label: 'Codebase', value: 'Single Source' },
        { label: 'Output', value: 'Multi-Client' },
        { label: 'Tooling', value: 'C# Editor API' },
      ],
      highlights: [
        'Engineered a custom Unity Editor extension producing separate, fully configured client builds from one unified project.',
        'Eliminated duplicate codebases, reducing maintenance overhead and accelerating release cycles.',
        'Built with clean C# Editor APIs and automated asset/configuration switching.',
      ],
      stack: ['Unity', 'C#', 'Custom Editor Tooling', 'Build Automation'],
      svg: `<svg viewBox="0 0 280 100" class="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="30" y="36" width="28" height="28" stroke="#FAFAFA" stroke-width="1.3"/>
        <rect x="38" y="44" width="12" height="12" fill="var(--accent)" class="svg-pulse"/>
        <line x1="58" y1="50" x2="122" y2="50" stroke="rgba(255,255,255,0.65)" stroke-width="1.2"/>
        <path d="M122 50 L166 22 H214 M122 50 H214 M122 50 L166 78 H214" stroke="rgba(255,255,255,0.45)" stroke-width="1"/>
        <path d="M122 50 L166 22 H214 M122 50 L166 78 H214" stroke="var(--accent)" stroke-width="1" class="svg-flow"/>
        <rect x="214" y="14" width="16" height="16" stroke="#FAFAFA" stroke-width="1.1"/>
        <rect x="214" y="42" width="16" height="16" stroke="var(--accent)" stroke-width="1.2"/>
        <rect x="214" y="70" width="16" height="16" stroke="#FAFAFA" stroke-width="1.1"/>
      </svg>`,
    },
    {
      id: 4,
      index: '04',
      category: 'AI & WEB // UNITY',
      filters: ['AI & WEB', 'UNITY'],
      title: 'AI Chatbot & 3D Product Showcase Web Apps',
      role: 'Senior Game Developer • JHK Infotech & Metaverse Development',
      shortDesc: 'Real-time AI avatar chatbot web app integrating Heygen & D-ID APIs alongside a Unity 3D product showcase web app with optimized asset loading and full billing flow.',
      metrics: [
        { label: 'AI APIs', value: 'Heygen & D-ID' },
        { label: 'Blocker SLA', value: '2–4 Hours' },
        { label: 'Commerce', value: '3D + Billing' },
      ],
      highlights: [
        'Integrated Heygen and D-ID REST APIs to deliver an interactive real-time AI avatar chatbot web app.',
        'Developed a Unity 3D product showcase web application with optimized asset loading and complete billing flow.',
        'Resolved third-party API and plugin integration blockers within 2–4 hours.',
      ],
      stack: ['Heygen API', 'D-ID API', 'REST APIs', 'Unity', 'JavaScript', 'Blender'],
      svg: `<svg viewBox="0 0 280 100" class="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="84" cy="50" r="26" stroke="rgba(255,255,255,0.3)" stroke-dasharray="4 3"/>
        <circle cx="196" cy="50" r="26" stroke="rgba(255,255,255,0.3)" stroke-dasharray="4 3"/>
        <rect x="122" y="32" width="36" height="36" stroke="#FAFAFA" stroke-width="1.2"/>
        <rect x="135" y="45" width="10" height="10" fill="var(--accent)" class="svg-pulse"/>
        <circle cx="84" cy="50" r="3.5" fill="#FAFAFA"/>
        <circle cx="196" cy="50" r="3.5" fill="#FAFAFA"/>
        <line x1="88" y1="50" x2="122" y2="50" stroke="var(--accent)" stroke-width="1.1" class="svg-flow"/>
        <line x1="158" y1="50" x2="192" y2="50" stroke="var(--accent)" stroke-width="1.1" class="svg-flow"/>
      </svg>`,
    },
    {
      id: 5,
      index: '05',
      category: 'UNITY // MOBILE',
      filters: ['UNITY'],
      title: '40+ Hyper-Casual Titles at ZHAKAAS GAMES',
      role: 'Senior Game Developer • BooBoo Games / ZHAKAAS GAMES LLP',
      shortDesc: 'Shipped 40+ titles to Google Play & App Store across racing, puzzle, slicing, mesh deformation and physics genres, including Pendulum Rush, Ragdoll Escape, Wood Runner and Cop Chase. Footage below: Fix My Tattoo 3D, What The Slice, Wake Me Up, Super Jump.',
      metrics: [
        { label: 'Shipped', value: '40+ Titles' },
        { label: 'Metric Lift', value: '+30% Perf' },
        { label: 'Stores', value: 'iOS & Android' },
      ],
      highlights: [
        'Shipped 40+ hyper-casual Unity titles to Google Play and the App Store.',
        'Programmed gameplay across racing, puzzle, action, mesh deformation, and physics destruction genres, growing title performance metrics by 30% through rapid prototyping.',
        'Built mechanics shown in the footage: tattoo removal with laser, ointment and spray tools; knife slicing with per-piece percentage scoring; draw-a-shape physics puzzles.',
        'Led a team of 3D artists and animators to deliver optimized models and animation.',
      ],
      stack: ['Unity', 'C#', 'Physics', 'Mobile Optimization', 'Blender', 'Affinity Designer'],
      media: [
        { video: 'assets/work/fix-my-tattoo.mp4', src: 'assets/work/fix-my-tattoo.webp', caption: 'Fix My Tattoo 3D — laser removal tool' },
        { video: 'assets/work/what-the-slice-fruits.mp4', src: 'assets/work/what-the-slice-fruits.webp', caption: 'What The Slice — slice, blend, serve' },
        { video: 'assets/work/what-the-slice-soup.mp4', src: 'assets/work/what-the-slice-soup.webp', caption: 'What The Slice — soup mode' },
        { video: 'assets/work/wake-me-up.mp4', src: 'assets/work/wake-me-up.webp', caption: 'Wake Me Up — draw a shape to solve the level' },
        { video: 'assets/work/salad-slice.mp4', src: 'assets/work/salad-slice.webp', caption: 'Salad Slice — prototype' },
        { src: 'assets/work/super-jump-1.webp', caption: 'Super Jump — race against named rivals' },
        { src: 'assets/work/super-jump-2.webp', caption: 'Super Jump — wind and jump speed' },
        { src: 'assets/work/super-jump-3.webp', caption: 'Super Jump — island hopping' },
      ],
      svg: `<svg viewBox="0 0 280 100" class="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
        <g stroke="rgba(255,255,255,0.32)" stroke-width="1">
          <rect x="34" y="20" width="24" height="24"/><rect x="70" y="20" width="24" height="24"/><rect x="106" y="20" width="24" height="24"/>
          <rect x="142" y="20" width="24" height="24"/><rect x="178" y="20" width="24" height="24"/><rect x="214" y="20" width="24" height="24"/>
          <rect x="34" y="56" width="24" height="24"/><rect x="70" y="56" width="24" height="24"/><rect x="106" y="56" width="24" height="24"/>
          <rect x="142" y="56" width="24" height="24"/><rect x="178" y="56" width="24" height="24"/>
        </g>
        <rect x="214" y="56" width="24" height="24" fill="var(--accent)" class="svg-pulse"/>
      </svg>`,
    },
    {
      id: 6,
      index: '06',
      category: 'UNITY // PERSONAL',
      filters: ['UNITY'],
      title: 'Shaky Ballz — Solo Mobile Release',
      role: 'Solo Developer • Personal project, published as 9Dreamz Games (2019)',
      shortDesc: 'A Unity mobile game I designed, programmed and published on my own: keep a row of balls rolling down lanes that break apart beneath them, level after level.',
      metrics: [
        { label: 'Team', value: 'Solo' },
        { label: 'Store', value: 'Google Play' },
        { label: 'Year', value: '2019' },
      ],
      highlights: [
        'Built the whole game alone: gameplay, level progression, and the full UI flow (menu, fail, revive, level complete).',
        'Added rewarded-video revive and a "No Ads" option, plus rate, share and leaderboard buttons.',
        'Took it from first prototype to a public Google Play release under my own label, 9Dreamz Games.',
      ],
      stack: ['Unity', 'C#', 'Mobile Ads', 'Google Play'],
      media: [
        { src: 'assets/work/shaky-ballz-1.webp', caption: 'Four balls, four lanes' },
        { src: 'assets/work/shaky-ballz-2.webp', caption: 'Lanes breaking apart' },
        { src: 'assets/work/shaky-ballz-3.webp', caption: 'Level complete' },
        { src: 'assets/work/shaky-ballz-4.webp', caption: 'Splash — 9Dreamz Games' },
      ],
      svg: `<svg viewBox="0 0 280 100" class="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M118 8 L70 92 M134 8 L118 92 M146 8 L162 92 M162 8 L210 92" stroke="rgba(255,255,255,0.35)" stroke-width="1"/>
        <circle cx="96" cy="68" r="6" fill="#FAFAFA"/><circle cx="126" cy="68" r="6" fill="#FAFAFA"/>
        <circle cx="154" cy="68" r="6" fill="#FAFAFA"/><circle cx="184" cy="68" r="6" fill="var(--accent)" class="svg-pulse"/>
      </svg>`,
    },
  ];

  // ==================== 2B. INDIE PROJECTS SHOWCASE (EASY TO EDIT) ====================
  // HOW TO ADD YOUR SCREENSHOTS:
  // 1. Drop your images (.webp / .jpg / .png) into: assets/indie/
  // 2. Add or edit entries below with `screenshots: [{ src: 'assets/indie/your-shot.webp', caption: 'Gameplay' }]`
  const indieProjects = [
    {
      id: 'indie-01',
      workingTitle: true,
      index: 'GAME // 01',
      title: 'The Seed: Planet Destroyer',
      engine: 'CUSTOM ENGINE — ODIN + SDL3 + WGPU',
      status: 'ALPHA — PLANETS 1–100 BUILT',
      year: '2026',
      pitch:
        'Plant living seeds on a planet, press Play, and watch them breed, evolve and eat it layer by layer — triangles, squares, pentagons, hexagons — down to the core. Every planet you finish keeps paying while you play the next.',
      facts: [
        { label: 'Genre', value: 'Incremental + living simulation' },
        { label: 'Platform', value: 'Steam — Windows & Steam Deck' },
        { label: 'Tech', value: 'Own engine: Odin, SDL3, wgpu' },
        { label: 'Stage', value: 'Alpha — planets 1–100 built' },
        { label: 'Length', value: '4–6 h main game + post-game 101–1000' },
        { label: 'Price', value: '$2.99–4.99 (planned)' },
      ],
      loop: ['Build a seed loadout', 'Plant & press Play', 'Seeds breed and break layers', 'Crack the core & earn', 'Evolve seeds, next planet'],
      description:
        'Built without a commercial engine: a deterministic, multithreaded simulation in Odin (30 Hz, up to a million seeds), SDL3 for windowing and input, and wgpu compute and render shaders for the planets. Developed solo with a fully AI-assisted workflow, backed by written design docs, automated tests and performance budgets.',
      highlights: [
        'Seeds age, spend life on powers, breed (male / female), mutate and evolve; mixing elements sets off reactions such as Steam Burst.',
        'Meta-progression in place: galaxy map with 100 frontiers, Seed Lab crafting, Factory, Skill Tree, Generators with offline income, and a species Codex.',
        'Performance measured, not guessed: Steam Deck frames of 7–11 ms against a 22 ms budget, hot-reloadable game code, and saves of a million-seed run in about 83 KB.',
      ],
      tags: ['Odin', 'SDL3', 'wgpu / WGSL', 'Incremental', 'Simulation', 'Steamworks', 'AI-Assisted Workflow'],
      playUrl: '',
      videoUrl: '',
      repoUrl: '',
      screenshots: [
        { src: 'assets/indie/project-1-planetlevel.webp', caption: 'Seeds breaking through planet layers toward the core' },
        { src: 'assets/indie/project-1-galaxymap.webp', caption: 'Galaxy map — 100 frontiers, Seed Lab, Factory, Skill Tree' },
      ],
    },
    {
      id: 'indie-02',
      workingTitle: true,
      index: 'GAME // 02',
      title: 'Tidy Up: Knight Story',
      engine: 'UNITY 6 (C# / URP)',
      status: 'VERTICAL SLICE — HUT LEVEL',
      year: '2026',
      pitch:
        'A goddess brings her beloved knight back from another timeline, but he has lost his memories. Tidy a forgotten hut, town and castle back to how he remembers them — every restored set returns a little of her power and unlocks a memory of their story.',
      facts: [
        { label: 'Genre', value: 'First-person medieval tidying adventure' },
        { label: 'Platform', value: 'Steam — Windows PC' },
        { label: 'Tech', value: 'Unity 6, URP, C#' },
        { label: 'Stage', value: 'Vertical slice — Hut playable' },
        { label: 'Levels', value: 'Hut → Town → Castle' },
        { label: 'Fail state', value: 'None — cozy, no pressure' },
      ],
      loop: ['Enter a messy area', 'Read the clues', 'Pick up objects', 'Place them in their container', 'Complete a set → Goddess Power'],
      description:
        'Designed for a crowded genre by answering the common complaints about other tidy games: clear clues on every object, ghost previews when placing, a finder for lost items, and no fail state. The tidy rules and authoring tools are built as reusable Unity packages for future tidy-up games. Art: licensed Asset Store packs (Hivemind, Leartes Studios), restyled for the game.',
      highlights: [
        'Placement system: every object has a kind and a home spot in a container (shelf, table, chest); placing stardust previews the spot, and wrong placements are allowed and handled.',
        'Mess is scattered automatically from seeds by a settings-driven tool, so levels can be re-authored quickly.',
        'Goddess Power points from completed sets feed a skill tree (e.g. carry more objects, Goddess\'s Eye container hints) and unlock story cinematics.',
      ],
      tags: ['Unity 6', 'C#', 'URP', 'Cinemachine', 'Input System', 'Editor Tools', 'Reusable Packages'],
      playUrl: '',
      videoUrl: '',
      repoUrl: '',
      screenshots: [
        { src: 'assets/indie/project-2-gameplay1.webp', caption: 'Clearing a ruined loft — pick up and carry objects' },
        { src: 'assets/indie/project-2-gameplay2.webp', caption: 'Placing a candle stub — each set restores the Goddess' },
      ],
    },
  ];

  // Helper: normalize string or object screenshot entries safely
  function normalizeShots(list = []) {
    return list.map((entry, i) => {
      if (typeof entry === 'string') {
        const src = entry.includes('/') ? entry : `assets/indie/${entry}`;
        return { src, caption: `Screenshot ${String(i + 1).padStart(2, '0')}` };
      }
      const src = entry.src.includes('/') ? entry.src : `assets/indie/${entry.src}`;
      return { src, caption: entry.caption || `Screenshot ${String(i + 1).padStart(2, '0')}` };
    });
  }

  // ==================== 3. PROJECT GRID, FILTERS & SKILL HIGHLIGHTING ====================
  const projectsGrid = document.getElementById('projectsGrid');
  const indieShowcase = document.getElementById('indieShowcase');
  const filterButtons = document.querySelectorAll('.filter-btn');
  let activeCategoryFilter = 'ALL';
  let activeSkillFilter = null;

  // Track active slide state & timers for each Indie project slideshow
  const indieSlideState = {};
  let indieSlideTimers = [];

  function stopAllIndieSlideshows() {
    indieSlideTimers.forEach((t) => clearInterval(t));
    indieSlideTimers = [];
  }

  function updateIndieSlideUI(projectId, nextIdx) {
    const item = indieProjects.find((p) => p.id === projectId);
    if (!item) return;
    const shots = normalizeShots(item.screenshots);
    if (!shots.length) return;

    const idx = ((nextIdx % shots.length) + shots.length) % shots.length;
    if (!indieSlideState[projectId]) {
      indieSlideState[projectId] = { index: 0, paused: false, hovered: false };
    }
    indieSlideState[projectId].index = idx;

    const card = indieShowcase?.querySelector(`[data-indie-id="${projectId}"]`);
    if (!card) return;

    const imgEl = card.querySelector('.indie-main-img');
    const captionEl = card.querySelector('.indie-caption-text');
    const counterEl = card.querySelector('.indie-slide-counter');
    const thumbs = card.querySelectorAll('.indie-thumb-btn');
    const dots = card.querySelectorAll('.indie-dot-btn');
    const shot = shots[idx];

    if (imgEl) {
      imgEl.classList.add('is-fading');
      setTimeout(() => {
        imgEl.src = shot.src;
        imgEl.alt = `${item.title} — ${shot.caption}`;
        imgEl.classList.remove('is-fading');
      }, 150);
    }
    if (captionEl) captionEl.textContent = shot.caption;
    if (counterEl) {
      counterEl.textContent = `${String(idx + 1).padStart(2, '0')} / ${String(shots.length).padStart(2, '0')}`;
    }

    thumbs.forEach((btn, i) => {
      btn.classList.toggle('indie-thumb-active', i === idx);
      const thumbImg = btn.querySelector('img');
      if (thumbImg) {
        thumbImg.classList.toggle('opacity-100', i === idx);
        thumbImg.classList.toggle('opacity-60', i !== idx);
      }
    });

    dots.forEach((dot, i) => {
      dot.className =
        i === idx
          ? 'indie-dot-btn w-5 h-1.5 bg-accent transition-all'
          : 'indie-dot-btn w-2 h-1.5 bg-pure/35 hover:bg-pure/70 transition-all';
    });
  }

  function stepIndieSlide(projectId, delta) {
    const curr = indieSlideState[projectId]?.index || 0;
    updateIndieSlideUI(projectId, curr + delta);
  }
  window.stepIndieSlide = stepIndieSlide;

  function goToIndieSlide(projectId, idx) {
    updateIndieSlideUI(projectId, idx);
  }
  window.goToIndieSlide = goToIndieSlide;

  function toggleIndieAutoplay(projectId) {
    if (!indieSlideState[projectId]) {
      indieSlideState[projectId] = { index: 0, paused: false, hovered: false };
    }
    indieSlideState[projectId].paused = !indieSlideState[projectId].paused;
    const card = indieShowcase?.querySelector(`[data-indie-id="${projectId}"]`);
    const btn = card?.querySelector('.indie-play-btn');
    if (btn) {
      btn.textContent = indieSlideState[projectId].paused ? '▶ PLAY' : '❚❚ AUTO';
    }
  }
  window.toggleIndieAutoplay = toggleIndieAutoplay;

  function openCurrentIndieFullscreen(projectId) {
    const idx = indieSlideState[projectId]?.index || 0;
    openLightbox(projectId, idx);
  }
  window.openCurrentIndieFullscreen = openCurrentIndieFullscreen;

  function renderIndieShowcase() {
    if (!indieShowcase) return;
    stopAllIndieSlideshows();

    indieShowcase.innerHTML = indieProjects
      .map((item) => {
        const shots = normalizeShots(item.screenshots);
        const hasShots = shots.length > 0;
        const primaryShot = hasShots ? shots[0] : null;
        indieSlideState[item.id] = { index: 0, paused: false, hovered: false };

        const mediaHtml = hasShots
          ? `
            <div class="space-y-3 indie-carousel" data-carousel-id="${item.id}">
              <!-- 16:9 Interactive Slideshow Frame -->
              <div class="group relative w-full aspect-video border hairline bg-void overflow-hidden">
                <!-- Clickable Main Slide Image -->
                <img
                  src="${primaryShot.src}"
                  alt="${item.title} — ${primaryShot.caption}"
                  loading="lazy"
                  onclick="openCurrentIndieFullscreen('${item.id}')"
                  class="indie-main-img indie-slide-img w-full h-full object-cover cursor-zoom-in group-hover:scale-[1.02]"
                />

                <!-- Top HUD Controls: Slide Counter + Auto-Play + Explicit FULLSCREEN Button -->
                <div class="absolute top-3 left-3 right-3 z-10 flex items-center justify-between gap-2 font-mono text-[11.5px] uppercase tracking-widest">
                  <div class="flex items-center gap-1.5">
                    <span class="indie-slide-counter px-2 py-1 bg-void/85 backdrop-blur-sm border hairline text-pure tabular-nums">
                      01 / ${String(shots.length).padStart(2, '0')}
                    </span>
                    ${
                      shots.length > 1
                        ? `<button
                            type="button"
                            onclick="event.stopPropagation(); toggleIndieAutoplay('${item.id}')"
                            title="Pause or resume slideshow"
                            class="indie-play-btn px-2 py-1 bg-void/85 backdrop-blur-sm border hairline text-silver hover:border-accent hover:text-accent transition-colors"
                          >❚❚ AUTO</button>`
                        : ''
                    }
                  </div>

                  <button
                    type="button"
                    onclick="event.stopPropagation(); openCurrentIndieFullscreen('${item.id}')"
                    title="Open Fullscreen Lightbox"
                    class="px-2.5 py-1 bg-void/90 backdrop-blur-sm border border-accent/70 text-pure hover:bg-accent hover:text-void transition-colors font-semibold flex items-center gap-1.5"
                  >
                    <span>⛶</span>
                    <span>FULLSCREEN</span>
                  </button>
                </div>

                <!-- Left / Right Slideshow Arrows -->
                ${
                  shots.length > 1
                    ? `
                    <button
                      type="button"
                      onclick="event.stopPropagation(); stepIndieSlide('${item.id}', -1)"
                      aria-label="Previous slide"
                      class="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 bg-void/80 backdrop-blur-sm border hairline-strong text-pure hover:bg-accent hover:border-accent transition-colors font-mono text-sm flex items-center justify-center"
                    >←</button>
                    <button
                      type="button"
                      onclick="event.stopPropagation(); stepIndieSlide('${item.id}', 1)"
                      aria-label="Next slide"
                      class="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 bg-void/80 backdrop-blur-sm border hairline-strong text-pure hover:bg-accent hover:border-accent transition-colors font-mono text-sm flex items-center justify-center"
                    >→</button>
                  `
                    : ''
                }

                <!-- Bottom Caption + Slide Dots -->
                <div class="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-void/95 via-void/60 to-transparent flex items-center justify-between gap-3">
                  <span class="indie-caption-text font-mono text-[12.5px] text-pure truncate">${primaryShot.caption}</span>
                  ${
                    shots.length > 1
                      ? `
                      <div class="flex items-center gap-1.5 shrink-0">
                        ${shots
                          .map(
                            (_, idx) => `
                            <button
                              type="button"
                              onclick="event.stopPropagation(); goToIndieSlide('${item.id}', ${idx})"
                              aria-label="Go to slide ${idx + 1}"
                              class="indie-dot-btn ${idx === 0 ? 'w-5 h-1.5 bg-accent' : 'w-2 h-1.5 bg-pure/35 hover:bg-pure/70'} transition-all"
                            ></button>
                          `
                          )
                          .join('')}
                      </div>
                    `
                      : ''
                  }
                </div>
              </div>

              <!-- Interactive Thumbnail Strip (Switches Slide In-Place) -->
              ${
                shots.length > 1
                  ? `
                  <div class="grid grid-cols-4 gap-2">
                    ${shots
                      .map(
                        (shot, idx) => `
                        <button
                          type="button"
                          onclick="goToIndieSlide('${item.id}', ${idx})"
                          ondblclick="openLightbox('${item.id}', ${idx})"
                          class="indie-thumb-btn aspect-video border hairline hover:border-accent bg-void overflow-hidden transition-all ${idx === 0 ? 'indie-thumb-active' : ''}"
                          title="${shot.caption} (Click to switch, double-click for fullscreen)"
                        >
                          <img src="${shot.src}" alt="${shot.caption}" loading="lazy" class="w-full h-full object-cover ${idx === 0 ? 'opacity-100' : 'opacity-60'} hover:opacity-100 transition-opacity" />
                        </button>
                      `
                      )
                      .join('')}
                  </div>
                `
                  : ''
              }
            </div>
          `
          : `
            <div class="relative w-full aspect-video border hairline bg-void/90 flex flex-col items-center justify-center p-6 text-center overflow-hidden">
              <div class="absolute inset-0 pointer-events-none opacity-25" style="background-image: linear-gradient(to right, rgba(255,255,255,0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.07) 1px, transparent 1px); background-size: 32px 32px;"></div>
              <div class="relative z-10 space-y-2.5 max-w-xs">
                <span class="inline-block px-2.5 py-1 border border-accent/40 bg-accent-soft font-mono text-[11.5px] text-accent uppercase tracking-widest">
                  16:9 SCREENSHOT SLOT READY
                </span>
                <p class="font-mono text-xs text-pure uppercase tracking-wider">DROP IMAGES IN assets/indie/</p>
                <p class="font-mono text-[11.5px] text-muted leading-relaxed">
                  Add paths to <span class="text-silver">indieProjects</span> in <span class="text-silver">main.js</span> to enable slideshows &amp; fullscreen viewer.
                </p>
              </div>
            </div>
          `;

        const linksHtml = [
          item.playUrl
            ? `<a href="${item.playUrl}" target="_blank" rel="noopener noreferrer" class="px-3.5 py-2 bg-pure text-void font-mono text-[12.5px] font-semibold uppercase tracking-widest hover:bg-accent hover:text-pure transition-colors">PLAY BUILD ↗</a>`
            : '',
          item.videoUrl
            ? `<a href="${item.videoUrl}" target="_blank" rel="noopener noreferrer" class="px-3.5 py-2 border hairline-strong text-pure font-mono text-[12.5px] uppercase tracking-widest hover:border-accent hover:text-accent transition-colors">WATCH REEL ▶</a>`
            : '',
          item.repoUrl
            ? `<a href="${item.repoUrl}" target="_blank" rel="noopener noreferrer" class="px-3.5 py-2 border hairline text-silver font-mono text-[12.5px] uppercase tracking-widest hover:border-pure hover:text-pure transition-colors">SOURCE ↗</a>`
            : '',
        ]
          .filter(Boolean)
          .join('');

        return `
          <article data-indie-id="${item.id}" class="spotlight-card border hairline bg-surface p-6 sm:p-8 crosshair-box">
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
              <!-- Left: 16:9 Interactive Slideshow Gallery -->
              <div class="lg:col-span-6">
                ${mediaHtml}
              </div>

              <!-- Right: Details & Engineering Notes -->
              <div class="lg:col-span-6 flex flex-col justify-between space-y-5">
                <div>
                  <div class="flex flex-wrap items-center justify-between gap-2 font-mono text-[12.5px] uppercase tracking-widest mb-3">
                    <span class="text-accent font-semibold">${item.index} // ${item.engine}</span>
                    <span class="px-2 py-0.5 border border-accent/40 bg-accent-soft text-pure text-[11.5px]">${item.status} &bull; ${item.year}</span>
                  </div>

                  <h3 class="text-2xl sm:text-3xl font-bold text-pure leading-tight">
                    ${item.title}
                    ${item.workingTitle ? '<span class="align-middle ml-2 px-1.5 py-0.5 border hairline font-mono text-[11.5px] font-normal text-muted uppercase tracking-widest">Working title</span>' : ''}
                  </h3>
                  ${item.pitch ? `<p class="text-base sm:text-lg text-pure font-serif italic leading-relaxed mt-3">${item.pitch}</p>` : ''}

                  ${
                    item.facts
                      ? `<dl class="mt-5 grid grid-cols-2 sm:grid-cols-3 border-t border-l hairline">
                          ${item.facts
                            .map(
                              (f) => `<div class="p-3 border-r border-b hairline">
                                <dt class="font-mono text-[11.5px] text-muted uppercase tracking-widest">${f.label}</dt>
                                <dd class="text-sm text-pure mt-1">${f.value}</dd>
                              </div>`
                            )
                            .join('')}
                        </dl>`
                      : ''
                  }

                  ${
                    item.loop
                      ? `<div class="mt-5">
                          <p class="font-mono text-[11.5px] text-muted uppercase tracking-widest mb-2">Core loop</p>
                          <ol class="flex flex-wrap items-center gap-1.5 text-xs text-chalk">
                            ${item.loop
                              .map((step, i) => `<li class="flex items-center gap-1.5">${i ? '<span class="text-accent" aria-hidden="true">→</span>' : ''}<span class="px-2 py-1 border hairline bg-void">${step}</span></li>`)
                              .join('')}
                          </ol>
                        </div>`
                      : ''
                  }

                  <p class="text-sm sm:text-base text-silver leading-relaxed mt-5">
                    ${item.description}
                  </p>

                  <ul class="mt-4 space-y-2 text-sm text-chalk">
                    ${item.highlights
                      .map(
                        (h) => `
                        <li class="flex items-start gap-2.5">
                          <span class="font-mono text-accent mt-0.5">—</span>
                          <span>${h}</span>
                        </li>
                      `
                      )
                      .join('')}
                  </ul>
                </div>

                <div class="pt-4 border-t hairline space-y-4">
                  <div class="flex flex-wrap gap-1.5">
                    ${item.tags
                      .map(
                        (t) =>
                          `<span class="px-2.5 py-1 border hairline bg-void font-mono text-[11.5px] text-chalk uppercase">${t}</span>`
                      )
                      .join('')}
                  </div>

                  ${linksHtml ? `<div class="flex flex-wrap gap-2.5">${linksHtml}</div>` : ''}
                </div>
              </div>
            </div>
          </article>
        `;
      })
      .join('');

    // Start auto-play slideshows & bind hover-pause for each multi-image indie project
    indieProjects.forEach((item) => {
      const shots = normalizeShots(item.screenshots);
      if (shots.length <= 1 || prefersReducedMotion) return;

      const carousel = indieShowcase.querySelector(`[data-carousel-id="${item.id}"]`);
      carousel?.addEventListener('mouseenter', () => {
        if (indieSlideState[item.id]) indieSlideState[item.id].hovered = true;
      });
      carousel?.addEventListener('mouseleave', () => {
        if (indieSlideState[item.id]) indieSlideState[item.id].hovered = false;
      });

      const timer = setInterval(() => {
        const st = indieSlideState[item.id];
        if (!st || st.paused || st.hovered) return;
        if (lightboxModal && !lightboxModal.classList.contains('hidden')) return;
        updateIndieSlideUI(item.id, st.index + 1);
      }, 4500);
      indieSlideTimers.push(timer);
    });

    bindSpotlightCards();
  }

  function setFilterTabUI(selected) {
    filterButtons.forEach((b) => {
      const isSelected = b.getAttribute('data-filter') === selected;
      b.className = isSelected
        ? 'filter-btn px-3.5 py-2 border border-pure bg-pure text-void font-mono text-[12.5px] font-semibold uppercase tracking-widest transition-colors'
        : 'filter-btn px-3.5 py-2 border hairline bg-surface text-silver font-mono text-[12.5px] uppercase tracking-widest hover:border-pure hover:text-pure transition-colors';
    });
  }

  function openIndieTab() {
    document.getElementById('games')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  window.openIndieTab = openIndieTab;

  function renderProjects(filter = 'ALL') {
    activeCategoryFilter = filter;

    const list = filter === 'ALL' ? projects : projects.filter((p) => p.filters.includes(filter));

    projectsGrid.innerHTML = list
      .map((p) => {
        const isSkillMatch =
          activeSkillFilter &&
          p.stack.some((s) => s.toLowerCase().includes(activeSkillFilter.toLowerCase()));
        const highlightClass = isSkillMatch ? 'project-card-highlighted' : '';

        return `
          <article
            role="button"
            tabindex="0"
            data-project-id="${p.id}"
            onclick="openProjectModal(${p.id})"
            onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();openProjectModal(${p.id});}"
            class="spotlight-card group cursor-pointer border-r border-b hairline bg-surface hover:bg-surfaceElevated transition-colors duration-200 flex flex-col justify-between p-6 sm:p-7 ${highlightClass}"
          >
            <div>
              <div class="flex items-center justify-between font-mono text-[12.5px] tracking-widest uppercase mb-4">
                <span class="text-accent font-semibold">${p.index}</span>
                <span class="text-muted">${p.category}</span>
              </div>

              ${p.media
            ? `<div class="h-28 mb-5 border hairline bg-void/90 grid grid-cols-4 gap-1 overflow-hidden p-1">
                ${p.media.slice(0, 4).map((m) => `<img src="${m.src}" alt="${m.caption}" loading="lazy" class="w-full h-full object-cover" />`).join('')}
              </div>`
            : `<div class="h-28 mb-5 border hairline bg-void/90 flex items-center justify-center overflow-hidden p-2">
                ${p.svg}
              </div>`}

              <h3 class="text-lg sm:text-xl font-bold text-pure leading-snug mb-2.5 group-hover:text-accent transition-colors">
                ${p.title}
              </h3>
              <p class="text-sm text-silver leading-relaxed mb-5">
                ${p.shortDesc}
              </p>
            </div>

            <div>
              <div class="flex flex-wrap gap-1.5 mb-5">
                ${p.stack
            .slice(0, 3)
            .map(
              (t) =>
                `<span class="px-2 py-0.5 border hairline font-mono text-[11.5px] text-chalk uppercase">${t}</span>`
            )
            .join('')}
                ${p.stack.length > 3
            ? `<span class="px-2 py-0.5 font-mono text-[11.5px] text-muted uppercase">+${p.stack.length - 3}</span>`
            : ''
          }
              </div>

              <div class="pt-4 border-t hairline flex items-center justify-between font-mono text-[12.5px] tracking-widest uppercase text-pure">
                <span>INSPECT CASE STUDY</span>
                <span class="text-accent transform group-hover:translate-x-1.5 transition-transform">→</span>
              </div>
            </div>
          </article>
        `;
      })
      .join('');

    bindSpotlightCards();
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const selected = btn.getAttribute('data-filter');
      setFilterTabUI(selected);
      renderProjects(selected);
    });
  });

  // Skill Pill -> Highlight Projects
  document.querySelectorAll('.skill-pill[data-skill]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const skill = btn.getAttribute('data-skill');
      if (activeSkillFilter === skill) {
        clearSkillHighlight();
        return;
      }
      activeSkillFilter = skill;
      document.querySelectorAll('.skill-pill[data-skill]').forEach((p) => {
        p.classList.toggle('skill-active', p.getAttribute('data-skill') === skill);
      });

      // Reset category filter to ALL so all matching projects are visible
      filterButtons.forEach((b) => {
        const isAll = b.getAttribute('data-filter') === 'ALL';
        b.className = isAll
          ? 'filter-btn px-3.5 py-2 border border-pure bg-pure text-void font-mono text-[12.5px] font-semibold uppercase tracking-widest transition-colors'
          : 'filter-btn px-3.5 py-2 border hairline bg-surface text-silver font-mono text-[12.5px] uppercase tracking-widest hover:border-pure hover:text-pure transition-colors';
      });

      const banner = document.getElementById('activeSkillBanner');
      const nameEl = document.getElementById('activeSkillName');
      if (banner && nameEl) {
        nameEl.textContent = skill;
        banner.classList.remove('hidden');
      }

      renderProjects('ALL');
      document.getElementById('work')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      showToast(`FILTERED BY SKILL // ${skill.toUpperCase()}`);
    });
  });

  function clearSkillHighlight() {
    activeSkillFilter = null;
    document.querySelectorAll('.skill-pill[data-skill]').forEach((p) => p.classList.remove('skill-active'));
    document.getElementById('activeSkillBanner')?.classList.add('hidden');
    renderProjects(activeCategoryFilter);
  }
  window.clearSkillHighlight = clearSkillHighlight;

  renderProjects('ALL');
  renderIndieShowcase();

  // ==================== 4. TECHNICAL CASE STUDY MODAL ====================
  const modal = document.getElementById('projectModal');
  const closeModalBtn = document.getElementById('closeModalBtn');
  const modalPrevBtn = document.getElementById('modalPrevBtn');
  const modalNextBtn = document.getElementById('modalNextBtn');
  let currentModalProjectId = null;

  function openProjectModal(id) {
    const p = projects.find((item) => item.id === id);
    if (!p || !modal) return;
    currentModalProjectId = id;

    document.getElementById('modalIndex').textContent = `ARCHIVE // ${p.index}`;
    document.getElementById('modalCategory').textContent = p.category;
    document.getElementById('modalSvgContainer').innerHTML = p.svg;
    document.getElementById('modalTitle').textContent = p.title;
    document.getElementById('modalRole').textContent = p.role;
    document.getElementById('modalSummary').textContent = p.shortDesc;

    document.getElementById('modalMetrics').innerHTML = p.metrics
      .map(
        (m) => `
        <div class="p-3 border hairline bg-void/70">
          <p class="font-mono text-[11.5px] text-muted uppercase tracking-widest">${m.label}</p>
          <p class="font-mono text-sm font-semibold text-pure mt-1">${m.value}</p>
        </div>
      `
      )
      .join('');

    document.getElementById('modalHighlights').innerHTML = p.highlights
      .map(
        (h) => `
        <li class="flex items-start gap-3">
          <span class="font-mono text-accent mt-0.5">—</span>
          <span>${h}</span>
        </li>
      `
      )
      .join('');

    const mediaWrap = document.getElementById('modalMediaWrap');
    mediaWrap.classList.toggle('hidden', !p.media);
    document.getElementById('modalMedia').innerHTML = (p.media || [])
      .map(
        (m) => `
        <figure class="border hairline bg-void">
          ${m.video
            ? `<video src="${m.video}" poster="${m.src}" autoplay muted loop playsinline preload="metadata" aria-label="${m.caption}" class="w-full aspect-[3/4] object-cover"></video>`
            : `<img src="${m.src}" alt="${m.caption}" loading="lazy" class="w-full aspect-[3/4] object-cover" />`}
          <figcaption class="px-2 py-1.5 font-mono text-[11.5px] text-silver leading-snug">${m.caption}</figcaption>
        </figure>`
      )
      .join('');

    document.getElementById('modalStack').innerHTML = p.stack
      .map((t) => `<span class="px-2.5 py-1 border hairline bg-void font-mono text-xs text-pure">${t}</span>`)
      .join('');

    modal.classList.remove('hidden');
    modal.classList.add('flex');
    document.body.style.overflow = 'hidden';
  }
  window.openProjectModal = openProjectModal;

  function closeProjectModal() {
    if (!modal) return;
    modal.classList.add('hidden');
    modal.classList.remove('flex');
    document.body.style.overflow = '';
    currentModalProjectId = null;
    document.getElementById('modalMedia').innerHTML = ''; // stop the looping clips
  }

  function stepModalProject(delta) {
    if (currentModalProjectId == null) return;
    const idx = projects.findIndex((p) => p.id === currentModalProjectId);
    const nextIdx = (idx + delta + projects.length) % projects.length;
    openProjectModal(projects[nextIdx].id);
  }

  closeModalBtn?.addEventListener('click', closeProjectModal);
  modalPrevBtn?.addEventListener('click', () => stepModalProject(-1));
  modalNextBtn?.addEventListener('click', () => stepModalProject(1));
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeProjectModal();
  });

  // ==================== 5. COMMAND PALETTE (⌘K / Ctrl+K) ====================
  const cmdPalette = document.getElementById('commandPalette');
  const cmdInput = document.getElementById('cmdInput');
  const cmdResults = document.getElementById('cmdResults');
  const cmdPaletteBtn = document.getElementById('cmdPaletteBtn');
  let cmdActiveIndex = 0;
  let filteredCommands = [];

  const commands = [
    { group: 'NAVIGATE', label: '01. Selected Works', hint: '#work', action: () => scrollToSection('#work') },
    { group: 'NAVIGATE', label: '★ My Games (Original IP)', hint: 'GAMES', action: () => openIndieTab() },
    { group: 'NAVIGATE', label: '02. Engine Lab (Physics, Seed Swarm, Tidy Placement)', hint: '#sandbox', action: () => scrollToSection('#sandbox') },
    { group: 'NAVIGATE', label: '03. Technical Systems Matrix', hint: '#systems', action: () => scrollToSection('#systems') },
    { group: 'NAVIGATE', label: '04. Experience Timeline', hint: '#experience', action: () => scrollToSection('#experience') },
    { group: 'NAVIGATE', label: '05. Education & Certification', hint: '#credentials', action: () => scrollToSection('#credentials') },
    { group: 'NAVIGATE', label: '06. Contact & Resume', hint: '#contact', action: () => scrollToSection('#contact') },
    ...projects.map((p) => ({
      group: 'CASE STUDY',
      label: `${p.index}. ${p.title}`,
      hint: p.category,
      action: () => openProjectModal(p.id),
    })),
    { group: 'ACTION', label: 'Open Digital Business Card', hint: 'CARD', action: () => openBusinessCardModal() },
    { group: 'ACTION', label: 'Share Business Card on WhatsApp', hint: 'WHATSAPP ↗', action: () => shareWhatsAppCard() },
    { group: 'ACTION', label: 'Download Business Card PNG', hint: 'PNG ↓', action: () => downloadBusinessCardPng() },
    { group: 'ACTION', label: 'Save Contact (.vcf vCard)', hint: 'VCF ↓', action: () => downloadVCard() },
    { group: 'ACTION', label: 'Copy Email (mayankkatrodia@gmail.com)', hint: 'CLIPBOARD', action: () => copyText('mayankkatrodia@gmail.com', 'EMAIL COPIED // mayankkatrodia@gmail.com') },
    { group: 'ACTION', label: 'Copy Phone (+91 99094 00874)', hint: 'CLIPBOARD', action: () => copyText('+91 99094 00874', 'PHONE COPIED // +91 99094 00874') },
    { group: 'ACTION', label: 'Cycle Viewport Theme (Studio / Mono / Blueprint)', hint: 'THEME', action: () => cycleTheme() },
    { group: 'ACTION', label: 'Toggle Blueprint Grid Overlay', hint: 'GRID', action: () => toggleBlueprintGrid() },
    { group: 'ACTION', label: 'Download PDF Resume', hint: 'PDF', action: () => window.open('assets/Mayank-Katrodia-Resume.pdf', '_blank', 'noopener') },
    { group: 'EXTERNAL', label: 'Open GitHub Profile', hint: 'github.com ↗', action: () => window.open('https://github.com/mayankkatrodia', '_blank', 'noopener') },
    { group: 'EXTERNAL', label: 'Open LinkedIn Profile', hint: 'linkedin.com ↗', action: () => window.open('https://linkedin.com/in/mayank-katrodia-193161a7', '_blank', 'noopener') },
  ];

  function scrollToSection(hash) {
    const el = document.querySelector(hash);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function renderCmdResults(query = '') {
    const q = query.trim().toLowerCase();
    filteredCommands = q
      ? commands.filter((c) => c.label.toLowerCase().includes(q) || c.group.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q))
      : commands;
    cmdActiveIndex = 0;

    if (!filteredCommands.length) {
      cmdResults.innerHTML = `<div class="px-4 py-6 text-center font-mono text-xs text-muted uppercase">No matching commands</div>`;
      return;
    }

    cmdResults.innerHTML = filteredCommands
      .map(
        (c, i) => `
        <button
          type="button"
          data-cmd-idx="${i}"
          class="cmd-item w-full px-4 py-3 flex items-center justify-between gap-4 text-left transition-colors ${i === cmdActiveIndex ? 'bg-surfaceElevated text-pure' : 'text-chalk hover:bg-surfaceElevated/60'
          }"
        >
          <div class="flex items-center gap-3 min-w-0">
            <span class="font-mono text-[11.5px] px-1.5 py-0.5 border hairline text-accent shrink-0">${c.group}</span>
            <span class="text-sm truncate">${c.label}</span>
          </div>
          <span class="font-mono text-[11.5px] text-muted uppercase shrink-0">${c.hint}</span>
        </button>
      `
      )
      .join('');

    cmdResults.querySelectorAll('.cmd-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-cmd-idx'));
        executeCmd(idx);
      });
    });
  }

  function updateCmdSelection() {
    const items = cmdResults.querySelectorAll('.cmd-item');
    items.forEach((el, i) => {
      el.classList.toggle('bg-surfaceElevated', i === cmdActiveIndex);
      el.classList.toggle('text-pure', i === cmdActiveIndex);
      if (i === cmdActiveIndex) el.scrollIntoView({ block: 'nearest' });
    });
  }

  function executeCmd(idx) {
    const cmd = filteredCommands[idx];
    if (!cmd) return;
    closeCommandPalette();
    cmd.action();
  }

  function openCommandPalette() {
    if (!cmdPalette) return;
    if (modal && !modal.classList.contains('hidden')) closeProjectModal();
    cmdPalette.classList.remove('hidden');
    cmdPalette.classList.add('flex');
    document.body.style.overflow = 'hidden';
    cmdInput.value = '';
    renderCmdResults('');
    setTimeout(() => cmdInput.focus(), 20);
  }

  function closeCommandPalette() {
    if (!cmdPalette) return;
    cmdPalette.classList.add('hidden');
    cmdPalette.classList.remove('flex');
    document.body.style.overflow = '';
  }

  cmdPaletteBtn?.addEventListener('click', openCommandPalette);
  cmdPalette?.addEventListener('click', (e) => {
    if (e.target === cmdPalette) closeCommandPalette();
  });
  cmdInput?.addEventListener('input', (e) => renderCmdResults(e.target.value));

  // Global Keyboard Shortcuts
  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (cmdPalette.classList.contains('hidden')) openCommandPalette();
      else closeCommandPalette();
      return;
    }

    if (!cmdPalette.classList.contains('hidden')) {
      if (e.key === 'Escape') closeCommandPalette();
      else if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (filteredCommands.length) {
          cmdActiveIndex = (cmdActiveIndex + 1) % filteredCommands.length;
          updateCmdSelection();
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (filteredCommands.length) {
          cmdActiveIndex = (cmdActiveIndex - 1 + filteredCommands.length) % filteredCommands.length;
          updateCmdSelection();
        }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        executeCmd(cmdActiveIndex);
      }
      return;
    }

    if (modal && !modal.classList.contains('hidden')) {
      if (e.key === 'Escape') closeProjectModal();
      else if (e.key === 'ArrowRight') stepModalProject(1);
      else if (e.key === 'ArrowLeft') stepModalProject(-1);
    }

    if (bcardModal && !bcardModal.classList.contains('hidden')) {
      if (e.key === 'Escape') closeBusinessCardModal();
    }

    if (lightboxModal && !lightboxModal.classList.contains('hidden')) {
      if (e.key === 'Escape') closeLightbox();
      else if (e.key === 'ArrowRight') stepLightbox(1);
      else if (e.key === 'ArrowLeft') stepLightbox(-1);
      else if (e.key.toLowerCase() === 'f') toggleLightboxFullscreen();
      else if (e.key === '+' || e.key === '=') adjustLightboxZoom(0.35);
      else if (e.key === '-' || e.key === '_') adjustLightboxZoom(-0.35);
      else if (e.key === '0') resetLightboxZoom();
    }
  });

  // ==================== 5C. FULL-SCREEN SCREENSHOT LIGHTBOX + ZOOM/PAN ====================
  const lightboxModal = document.getElementById('lightboxModal');
  const lightboxStage = document.getElementById('lightboxStage');
  const closeLightboxBtn = document.getElementById('closeLightboxBtn');
  const lightboxPrevBtn = document.getElementById('lightboxPrevBtn');
  const lightboxNextBtn = document.getElementById('lightboxNextBtn');
  const lightboxStagePrev = document.getElementById('lightboxStagePrev');
  const lightboxStageNext = document.getElementById('lightboxStageNext');
  const lightboxAutoBtn = document.getElementById('lightboxAutoBtn');
  const lightboxFullscreenBtn = document.getElementById('lightboxFullscreenBtn');
  const lightboxZoomInBtn = document.getElementById('lightboxZoomInBtn');
  const lightboxZoomOutBtn = document.getElementById('lightboxZoomOutBtn');
  const lightboxZoomResetBtn = document.getElementById('lightboxZoomResetBtn');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxCounter = document.getElementById('lightboxCounter');
  let activeLightboxItem = null;
  let activeLightboxShots = [];
  let activeLightboxIdx = 0;
  let lightboxAutoTimer = null;

  // Zoom & Pan State
  let lbZoom = 1;
  let lbPanX = 0;
  let lbPanY = 0;
  const lbDrag = { active: false, startX: 0, startY: 0, origX: 0, origY: 0 };

  function applyLightboxTransform() {
    if (!lightboxImg) return;
    if (lbZoom <= 1) {
      lbZoom = 1;
      lbPanX = 0;
      lbPanY = 0;
    } else if (lightboxStage) {
      const maxX = (lightboxStage.clientWidth * (lbZoom - 1)) * 0.55;
      const maxY = (lightboxStage.clientHeight * (lbZoom - 1)) * 0.55;
      lbPanX = Math.max(-maxX, Math.min(maxX, lbPanX));
      lbPanY = Math.max(-maxY, Math.min(maxY, lbPanY));
    }
    lightboxImg.style.transform = `translate3d(${lbPanX}px, ${lbPanY}px, 0) scale(${lbZoom})`;
    lightboxImg.style.cursor = lbZoom > 1 ? 'grab' : 'zoom-in';
    if (lightboxZoomResetBtn) {
      lightboxZoomResetBtn.textContent = `${Math.round(lbZoom * 100)}%`;
    }
  }

  function adjustLightboxZoom(delta) {
    lbZoom = Math.max(1, Math.min(4, Number((lbZoom + delta).toFixed(2))));
    applyLightboxTransform();
  }

  function resetLightboxZoom() {
    lbZoom = 1;
    lbPanX = 0;
    lbPanY = 0;
    applyLightboxTransform();
  }

  function stopLightboxAuto() {
    if (lightboxAutoTimer) {
      clearInterval(lightboxAutoTimer);
      lightboxAutoTimer = null;
    }
    if (lightboxAutoBtn) {
      lightboxAutoBtn.textContent = '▶ SLIDESHOW';
      lightboxAutoBtn.classList.remove('border-accent', 'text-accent');
    }
  }

  function toggleLightboxAuto() {
    if (lightboxAutoTimer) {
      stopLightboxAuto();
      return;
    }
    if (activeLightboxShots.length <= 1) return;
    lightboxAutoTimer = setInterval(() => stepLightbox(1), 3500);
    if (lightboxAutoBtn) {
      lightboxAutoBtn.textContent = '❚❚ PAUSE';
      lightboxAutoBtn.classList.add('border-accent', 'text-accent');
    }
  }

  function toggleLightboxFullscreen() {
    if (!lightboxModal) return;
    if (!document.fullscreenElement) {
      lightboxModal.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  document.addEventListener('fullscreenchange', () => {
    if (!lightboxFullscreenBtn) return;
    lightboxFullscreenBtn.textContent = document.fullscreenElement ? '⛶ EXIT' : '⛶ FULL';
  });

  function renderLightboxSlide() {
    if (!activeLightboxItem || !activeLightboxShots.length) return;
    resetLightboxZoom();
    const total = activeLightboxShots.length;
    const shot = activeLightboxShots[activeLightboxIdx];
    if (lightboxImg) {
      lightboxImg.classList.add('is-fading');
      setTimeout(() => {
        lightboxImg.src = shot.src;
        lightboxImg.alt = `${activeLightboxItem.title} — ${shot.caption}`;
        lightboxImg.classList.remove('is-fading');
      }, 110);
    }
    if (lightboxTitle) lightboxTitle.textContent = activeLightboxItem.title;
    if (lightboxCaption) lightboxCaption.textContent = shot.caption;
    if (lightboxCounter) {
      lightboxCounter.textContent = `${String(activeLightboxIdx + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
    }
  }

  function openLightbox(projectId, startIndex = 0) {
    const item = indieProjects.find((p) => p.id === projectId);
    if (!item || !lightboxModal) return;
    const shots = normalizeShots(item.screenshots);
    if (!shots.length) return;
    activeLightboxItem = item;
    activeLightboxShots = shots;
    activeLightboxIdx = startIndex;
    stopLightboxAuto();
    renderLightboxSlide();
    lightboxModal.classList.remove('hidden');
    lightboxModal.classList.add('flex');
    document.body.style.overflow = 'hidden';
  }
  window.openLightbox = openLightbox;

  function closeLightbox() {
    if (!lightboxModal) return;
    stopLightboxAuto();
    resetLightboxZoom();
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    }
    lightboxModal.classList.add('hidden');
    lightboxModal.classList.remove('flex');
    document.body.style.overflow = '';
    activeLightboxItem = null;
    activeLightboxShots = [];
  }

  function stepLightbox(delta) {
    if (!activeLightboxItem || !activeLightboxShots.length) return;
    const total = activeLightboxShots.length;
    activeLightboxIdx = (activeLightboxIdx + delta + total) % total;
    renderLightboxSlide();
  }

  closeLightboxBtn?.addEventListener('click', closeLightbox);
  lightboxPrevBtn?.addEventListener('click', () => stepLightbox(-1));
  lightboxNextBtn?.addEventListener('click', () => stepLightbox(1));
  lightboxStagePrev?.addEventListener('click', () => stepLightbox(-1));
  lightboxStageNext?.addEventListener('click', () => stepLightbox(1));
  lightboxAutoBtn?.addEventListener('click', toggleLightboxAuto);
  lightboxFullscreenBtn?.addEventListener('click', toggleLightboxFullscreen);
  lightboxZoomInBtn?.addEventListener('click', () => adjustLightboxZoom(0.35));
  lightboxZoomOutBtn?.addEventListener('click', () => adjustLightboxZoom(-0.35));
  lightboxZoomResetBtn?.addEventListener('click', resetLightboxZoom);

  // Mouse Wheel Zoom inside Lightbox Stage
  lightboxStage?.addEventListener(
    'wheel',
    (e) => {
      if (!lightboxModal || lightboxModal.classList.contains('hidden')) return;
      e.preventDefault();
      adjustLightboxZoom(e.deltaY < 0 ? 0.25 : -0.25);
    },
    { passive: false }
  );

  // Double-Click Image to Toggle 100% <-> 225% Zoom
  lightboxImg?.addEventListener('dblclick', () => {
    if (lbZoom > 1) resetLightboxZoom();
    else {
      lbZoom = 2.25;
      applyLightboxTransform();
    }
  });

  // Click-and-Drag Panning when Zoomed In
  lightboxImg?.addEventListener('pointerdown', (e) => {
    if (lbZoom <= 1) return;
    e.preventDefault();
    lbDrag.active = true;
    lbDrag.startX = e.clientX;
    lbDrag.startY = e.clientY;
    lbDrag.origX = lbPanX;
    lbDrag.origY = lbPanY;
    lightboxImg.classList.add('is-panning');
    lightboxImg.setPointerCapture(e.pointerId);
  });

  lightboxImg?.addEventListener('pointermove', (e) => {
    if (!lbDrag.active) return;
    lbPanX = lbDrag.origX + (e.clientX - lbDrag.startX);
    lbPanY = lbDrag.origY + (e.clientY - lbDrag.startY);
    applyLightboxTransform();
  });

  function endLightboxPan() {
    if (!lbDrag.active) return;
    lbDrag.active = false;
    lightboxImg?.classList.remove('is-panning');
  }
  lightboxImg?.addEventListener('pointerup', endLightboxPan);
  lightboxImg?.addEventListener('pointercancel', endLightboxPan);

  lightboxModal?.addEventListener('click', (e) => {
    if (e.target === lightboxModal) closeLightbox();
  });

  // ==================== 5B. DIGITAL BUSINESS CARD & WHATSAPP SHARE ====================
  const bcardModal = document.getElementById('businessCardModal');
  const closeCardModalBtn = document.getElementById('closeCardModalBtn');
  const flipCardBtn = document.getElementById('flipCardBtn');
  const bcardInner = document.getElementById('bcardInner');

  const PORTFOLIO_URL =
    window.location.protocol === 'http:' || window.location.protocol === 'https:'
      ? window.location.href.split('#')[0]
      : 'https://mayankkatrodia.github.io/GameDev-Portfolio/';

  function openBusinessCardModal() {
    if (!bcardModal) return;
    if (modal && !modal.classList.contains('hidden')) closeProjectModal();
    if (cmdPalette && !cmdPalette.classList.contains('hidden')) closeCommandPalette();
    bcardModal.classList.remove('hidden');
    bcardModal.classList.add('flex');
    document.body.style.overflow = 'hidden';
    renderBusinessCardPng(); // warm up so Share can call navigator.share right after the tap
  }
  window.openBusinessCardModal = openBusinessCardModal;

  function closeBusinessCardModal() {
    if (!bcardModal) return;
    bcardModal.classList.add('hidden');
    bcardModal.classList.remove('flex');
    document.body.style.overflow = '';
  }

  function flipBusinessCard() {
    if (!bcardInner) return;
    bcardInner.classList.toggle('is-flipped');
  }

  closeCardModalBtn?.addEventListener('click', closeBusinessCardModal);
  flipCardBtn?.addEventListener('click', flipBusinessCard);
  bcardInner?.addEventListener('click', flipBusinessCard);
  bcardModal?.addEventListener('click', (e) => {
    if (e.target === bcardModal) closeBusinessCardModal();
  });

  // Subtle Spotlight Shine on Business Card Faces
  bcardInner?.addEventListener('mousemove', (e) => {
    const rect = bcardInner.getBoundingClientRect();
    const x = `${e.clientX - rect.left}px`;
    const y = `${e.clientY - rect.top}px`;
    bcardInner.querySelectorAll('.bcard-face').forEach((face) => {
      face.style.setProperty('--card-mx', x);
      face.style.setProperty('--card-my', y);
    });
  });

  // 1-Click WhatsApp Formatted Business Card Share
  function getWhatsAppCardText() {
    return [
      '*MAYANK KATRODIA*',
      '_Game Developer — Unreal Engine 5 (Blueprints & C++) • Unity (C#)_',
      '━━━━━━━━━━━━━━━━━━━━',
      '• 7+ Years in Games Industry | 40+ Shipped Titles',
      '• Real-Time Multiplayer, Physics, AI-NPC & Tooling',
      '• Location: Rajkot, Gujarat, India',
      '',
      '📞 Phone: +91 99094 00874',
      '✉️ Email: mayankkatrodia@gmail.com',
      `🌐 Portfolio: ${PORTFOLIO_URL}`,
      '💻 GitHub: https://github.com/mayankkatrodia',
      '🔗 LinkedIn: https://linkedin.com/in/mayank-katrodia-193161a7',
    ].join('\n');
  }

  function shareWhatsAppCard() {
    const text = encodeURIComponent(getWhatsAppCardText());
    window.open(`https://wa.me/?text=${text}`, '_blank', 'noopener,noreferrer');
    showToast('OPENING WHATSAPP SHARE...');
  }
  window.shareWhatsAppCard = shareWhatsAppCard;

  // 1-Click Direct WhatsApp Chat with Mayank
  function chatOnWhatsApp() {
    const msg = encodeURIComponent('Hi Mayank, I saw your Game Developer portfolio and would love to connect!');
    window.open(`https://wa.me/919909400874?text=${msg}`, '_blank', 'noopener,noreferrer');
    showToast('OPENING WHATSAPP CHAT...');
  }
  window.chatOnWhatsApp = chatOnWhatsApp;

  function saveBlob(blob, name) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = name;
    link.href = url;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function downloadBusinessCardPng() {
    const blob = await renderBusinessCardPng();
    saveBlob(blob, 'Mayank-Katrodia-Business-Card.png');
    showToast('BUSINESS CARD PNG DOWNLOADED');
  }
  window.downloadBusinessCardPng = downloadBusinessCardPng;

  // Share PNG Business Card natively on Mobile (WhatsApp / Share Sheet) with graceful desktop fallback
  async function shareBusinessCardImage() {
    const blob = await renderBusinessCardPng(); // pre-rendered when the modal opens, so the share keeps the tap's user activation
    if (!blob) {
      shareWhatsAppCard();
      return;
    }
    const file = new File([blob], 'Mayank-Katrodia-Business-Card.png', { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          title: 'Mayank Katrodia — Game Developer',
          text: getWhatsAppCardText(),
          files: [file],
        });
        showToast('BUSINESS CARD SHARED');
      } catch {
        // User cancelled or share failed; do not force fallback if cancelled
      }
      return;
    }
    // Desktop fallback: download PNG + open WhatsApp share
    saveBlob(blob, 'Mayank-Katrodia-Business-Card.png');
    showToast('PNG SAVED — ATTACH IN WHATSAPP OR USE SHARE BUTTON');
  }
  window.shareBusinessCardImage = shareBusinessCardImage;

  // 1-Click vCard (.vcf) Contact Export for iOS / Android Contacts
  function downloadVCard() {
    const vcard = [
      'BEGIN:VCARD',
      'VERSION:3.0',
      'N:Katrodia;Mayank;;;',
      'FN:Mayank Katrodia',
      'TITLE:Game Developer (Unreal Engine 5 & Unity)',
      'TEL;TYPE=CELL,VOICE:+919909400874',
      'EMAIL;TYPE=INTERNET:mayankkatrodia@gmail.com',
      `URL:${PORTFOLIO_URL}`,
      'ADR;TYPE=WORK:;;Rajkot;Gujarat;;India',
      'NOTE:7+ years in Games Industry (UE5 Blueprints & C++, Unity C#). 40+ shipped titles. GitHub: https://github.com/mayankkatrodia | LinkedIn: https://linkedin.com/in/mayank-katrodia-193161a7',
      'END:VCARD',
    ].join('\r\n');

    const blob = new Blob([vcard], { type: 'text/vcard;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Mayank-Katrodia.vcf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('CONTACT CARD (.VCF) DOWNLOADED');
  }
  window.downloadVCard = downloadVCard;

  // Print-ready card: 2 pages (front, back) at 3.5 × 2 in + 3 mm bleed; layout lives in #printCard + styles.css
  const PRINT_CARD_URL = 'https://mayankkatrodia.github.io/GameDev-Portfolio/'; // fixed: printing from localhost must not encode localhost
  async function printBusinessCard() {
    const qrBox = document.getElementById('printCardQr');
    if (qrBox && !qrBox.firstChild && window.qrcode) {
      const qr = window.qrcode(0, 'M');
      qr.addData(PRINT_CARD_URL);
      qr.make();
      qrBox.innerHTML = qr.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
    }
    if (document.fonts?.ready) await document.fonts.ready; // printed text must use the site fonts, not fallbacks
    document.body.classList.add('print-card');
    window.addEventListener('afterprint', () => document.body.classList.remove('print-card'), { once: true });
    window.print();
  }
  window.printBusinessCard = printBusinessCard;

  // Same design as #printCard, as standalone SVGs in mm: 94.9 × 56.8 = 3.5 × 2 in trim + 3 mm bleed.
  // Text stays live (fonts load from Google Fonts in browsers); outline it before sending to a print shop.
  // opts.trim: crop the bleed and fill the container (on-screen card and PNG). opts.fontCss: embedded @font-face rules.
  function businessCardSvg(side, opts = {}) {
    const W = 94.9, H = 56.8, L = 9, R = W - 6.5, T = 6.5, B = H - 6.5;
    const ORANGE = '#FF4D00', WHITE = '#FAFAFA', DIM = '#B8B8C0';
    const mono = (x, y, size, fill, text, extra = '') =>
      `<text x="${x}" y="${y}" font-family="'JetBrains Mono', monospace" font-size="${size}" letter-spacing="${(size * 0.06).toFixed(3)}" fill="${fill}"${extra}>${text}</text>`;
    let body = '';
    if (side === 'front') {
      const logoH = 9, logoW = logoH * window.MKLogo.ASPECT;
      body +=
        window.MKLogo.buildLogo({ fg: WHITE, accent: ORANGE, id: 'cardlogo', title: false })
          .replace('<svg ', `<svg x="${L}" y="${T}" width="${logoW.toFixed(2)}" height="${logoH}" `) +
        mono(R, T + 5.2, 2.117, ORANGE, 'RAJKOT, INDIA', ' text-anchor="end"') +
        `<text x="${L}" y="30" font-family="'Space Grotesk', system-ui, sans-serif" font-weight="700" font-size="4.94" fill="${WHITE}">MAYANK KATRODIA</text>` +
        `<text x="${L}" y="35.6" font-family="'Instrument Serif', Georgia, serif" font-style="italic" font-size="4.23" fill="${WHITE}">Game Developer</text>` +
        mono(L, 39.8, 2.117, DIM, 'Unreal Engine 5 · Unity · 7+ yrs · 40+ shipped titles') +
        mono(L, B - 0.4, 2.117, DIM, 'Building original games: The Seed · Tidy Up');
    } else {
      const contacts = [
        ['PHONE / WHATSAPP', '+91 99094 00874'],
        ['EMAIL', 'mayankkatrodia@gmail.com'],
        ['PORTFOLIO', 'mayankkatrodia.github.io/GameDev-Portfolio'],
        ['GITHUB', 'github.com/mayankkatrodia'],
        ['LINKEDIN', 'in/mayank-katrodia-193161a7'],
      ];
      contacts.forEach(([label, value], i) => {
        const y = 10.5 + i * 7.4;
        body += mono(L, y + 1.6, 1.764, ORANGE, label) + mono(L, y + 4.3, 2.117, WHITE, value);
      });
      const qrSize = 16, pad = 1.3, qx = R - qrSize, qy = 17;
      body += `<rect x="${qx}" y="${qy}" width="${qrSize}" height="${qrSize}" fill="#FFFFFF"/>`;
      if (window.qrcode) {
        const qr = window.qrcode(0, 'M');
        qr.addData(PRINT_CARD_URL);
        qr.make();
        const n = qr.getModuleCount(), cell = (qrSize - 2 * pad) / n;
        let d = '';
        for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) d += `M${c} ${r}h1v1h-1z`;
        body += `<path transform="translate(${qx + pad} ${qy + pad}) scale(${cell.toFixed(5)})" d="${d}" fill="#000000"/>`;
      }
      body += mono(R, qy + qrSize + 3.2, 2.117, ORANGE, 'SCAN · PORTFOLIO', ' text-anchor="end"');
    }
    const bg = `<rect width="${W}" height="${H}" fill="#0B0B0E"/><rect width="5" height="${H}" fill="${ORANGE}"/>`;
    if (opts.trim) {
      const size = opts.px ? `width="${opts.px[0]}" height="${opts.px[1]}"` : 'width="100%" height="100%"';
      return `<svg xmlns="http://www.w3.org/2000/svg" ${size} viewBox="3 3 ${W - 6} ${H - 6}" role="img" aria-label="Business card ${side}">` +
        (opts.fontCss ? `<style>${opts.fontCss}</style>` : '') + bg + body + '</svg>';
    }
    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}mm" height="${H}mm" viewBox="0 0 ${W} ${H}">
<title>Mayank Katrodia business card (${side}) - 3.5 x 2 in trim + 3 mm bleed</title>
<style>@import url('${CARD_FONT_CSS.replace(/&/g, '&amp;')}');</style>
${bg}
${body}
</svg>
`;
  }
  window.businessCardSvg = businessCardSvg;
  const CARD_FONT_CSS = 'https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@1&family=JetBrains+Mono&family=Space+Grotesk:wght@700&display=swap';

  // The on-screen flip card shows exactly the printed design.
  document.querySelectorAll('#bcardInner .bcard-face').forEach((face) => {
    face.innerHTML = businessCardSvg(face.classList.contains('bcard-back') ? 'back' : 'front', { trim: true });
  });

  // An SVG drawn into a canvas can't load web fonts, so the PNG embeds them (latin subset) as data URLs.
  async function cardFontCss() {
    try {
      const css = await (await fetch(CARD_FONT_CSS)).text();
      const latin = css.split('/*').filter((b) => b.startsWith(' latin */')).map((b) => b.slice(' latin */'.length)).join('');
      const urls = [...new Set(latin.match(/https:[^)'"]+/g) || [])];
      const data = await Promise.all(urls.map(async (u) => {
        const blob = await (await fetch(u)).blob();
        return new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(blob); });
      }));
      return urls.reduce((s, u, i) => s.split(u).join(data[i]), latin);
    } catch {
      return ''; // offline: PNG falls back to system fonts
    }
  }

  // PNG: front above back, 1050 px wide each (300 dpi at 3.5 in).
  let cardPngPromise = null;
  function renderBusinessCardPng() {
    cardPngPromise ||= (async () => {
      const fontCss = await cardFontCss();
      const w = 1050, h = 600, gap = 24;
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h * 2 + gap;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#050506';
      ctx.fillRect(0, 0, c.width, c.height);
      for (const [i, side] of ['front', 'back'].entries()) {
        const url = URL.createObjectURL(new Blob([businessCardSvg(side, { trim: true, px: [w, h], fontCss })], { type: 'image/svg+xml' }));
        const img = new Image();
        img.src = url;
        await img.decode();
        ctx.drawImage(img, 0, i * (h + gap), w, h);
        URL.revokeObjectURL(url);
      }
      return new Promise((res) => c.toBlob(res, 'image/png'));
    })();
    cardPngPromise.catch(() => { cardPngPromise = null; });
    return cardPngPromise;
  }

  function downloadBusinessCardSvg() {
    ['front', 'back'].forEach((side, i) => {
      setTimeout(() => {
        const url = URL.createObjectURL(new Blob([businessCardSvg(side)], { type: 'image/svg+xml' }));
        const link = document.createElement('a');
        link.download = `Mayank-Katrodia-Business-Card-${side}.svg`;
        link.href = url;
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      }, i * 400); // some browsers drop a second download fired in the same tick
    });
    showToast('BUSINESS CARD SVG DOWNLOADED');
  }
  window.downloadBusinessCardSvg = downloadBusinessCardSvg;

  // ==================== 6. MOBILE MENU, CONTACT FORM, SCROLL UX ====================
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileMenu = document.getElementById('mobileMenu');
  const menuIconOpen = document.getElementById('menuIconOpen');
  const menuIconClose = document.getElementById('menuIconClose');

  function toggleMobileMenu() {
    const isHidden = mobileMenu.classList.contains('hidden');
    mobileMenu.classList.toggle('hidden');
    menuIconOpen.classList.toggle('hidden', isHidden);
    menuIconClose.classList.toggle('hidden', !isHidden);
    mobileMenuBtn.setAttribute('aria-expanded', String(isHidden));
  }

  mobileMenuBtn?.addEventListener('click', toggleMobileMenu);
  document.querySelectorAll('.mobile-nav-link').forEach((link) => {
    link.addEventListener('click', () => {
      if (!mobileMenu.classList.contains('hidden')) toggleMobileMenu();
    });
  });

  // Mailto Contact Form
  document.getElementById('contactForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('senderName').value.trim();
    const subject = document.getElementById('senderSubject').value.trim();
    const message = document.getElementById('senderMessage').value.trim();
    const body = `Hi Mayank,%0D%0A%0D%0A${encodeURIComponent(message)}%0D%0A%0D%0ABest regards,%0D%0A${encodeURIComponent(name)}`;
    window.location.href = `mailto:mayankkatrodia@gmail.com?subject=${encodeURIComponent(subject)}&body=${body}`;
    showToast('OPENING EMAIL CLIENT...');
  });

  // Spotlight Hover Binding
  function bindSpotlightCards() {
    document.querySelectorAll('.spotlight-card').forEach((card) => {
      if (card.dataset.spotlightBound) return;
      card.dataset.spotlightBound = '1';
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
        card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
      });
    });
  }
  bindSpotlightCards();

  // Scroll Progress + Active Nav Highlight
  const scrollProgressEl = document.getElementById('scrollProgress');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = ['games', 'work', 'sandbox', 'systems', 'experience', 'credentials', 'contact']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  function onScroll() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (scrollProgressEl && docHeight > 0) {
      scrollProgressEl.style.width = `${Math.min((scrollTop / docHeight) * 100, 100)}%`;
    }

    let current = '';
    const offset = scrollTop + window.innerHeight * 0.35;
    for (const sec of sections) {
      if (sec.offsetTop <= offset) current = sec.id;
    }
    navLinks.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('data-section') === current);
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Scroll Reveal Observer
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08 }
  );
  document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

  // Animated Stat Counters
  if (!prefersReducedMotion) {
    document.querySelectorAll('.stat-counter').forEach((el) => {
      const target = Number(el.getAttribute('data-target')) || 0;
      const pad = Number(el.getAttribute('data-pad')) || 0;
      const duration = 1100;
      const start = performance.now();

      function tick(now) {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const val = Math.round(eased * target);
        el.textContent = String(val).padStart(pad, '0');
        if (progress < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  }

  // ==================== 7. REAL-TIME 3D ENGINE VIEWPORT (HERO) ====================
  (function initHeroViewport() {
    const canvas = document.getElementById('heroCanvas');
    const gizmoCanvas = document.getElementById('gizmoCanvas');
    const heroSection = document.getElementById('heroSection');
    if (!canvas || !heroSection) return;

    const ctx = canvas.getContext('2d');
    const gCtx = gizmoCanvas ? gizmoCanvas.getContext('2d') : null;
    const hudFps = document.getElementById('hudFps');
    const hudMs = document.getElementById('hudMs');
    const hudCam = document.getElementById('hudCam');
    const modeBtn = document.getElementById('viewportModeBtn');

    const MODES = ['WIREFRAME', 'HYBRID', 'POINTS'];
    let modeIdx = 0;

    modeBtn?.addEventListener('click', () => {
      modeIdx = (modeIdx + 1) % MODES.length;
      modeBtn.textContent = `[${MODES[modeIdx]}]`;
      showToast(`3D VIEWPORT // ${MODES[modeIdx]} MODE`);
    });

    let width = 0;
    let height = 0;
    let isVisible = true;
    let time = 0;
    let lastFrameTime = performance.now();
    let fpsAccum = 0;
    let fpsFrames = 0;
    let lastHudUpdate = performance.now();

    // Camera orbital state
    const targetCam = { yaw: 0.25, pitch: 0.34 };
    const cam = { yaw: 0.25, pitch: 0.34 };

    // Build Icosahedron Geometry (Focal 3D Engine Mesh)
    const phi = (1 + Math.sqrt(5)) / 2;
    const rawVerts = [
      [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
      [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
      [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1],
    ].map(([x, y, z]) => {
      const len = Math.hypot(x, y, z);
      return { x: x / len, y: y / len, z: z / len };
    });

    const icoEdges = [];
    for (let i = 0; i < rawVerts.length; i++) {
      for (let j = i + 1; j < rawVerts.length; j++) {
        const d = Math.hypot(
          rawVerts[i].x - rawVerts[j].x,
          rawVerts[i].y - rawVerts[j].y,
          rawVerts[i].z - rawVerts[j].z
        );
        if (d < 1.15) icoEdges.push([i, j]);
      }
    }

    function resize() {
      const rect = heroSection.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', (e) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      targetCam.yaw = 0.25 + nx * 0.42;
      targetCam.pitch = 0.34 + ny * 0.22;
    });

    // Pause when Hero is scrolled out of view
    const heroObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0].isIntersecting;
      },
      { threshold: 0.01 }
    );
    heroObserver.observe(heroSection);

    function rotate3D(x, y, z, yaw, pitch) {
      // Rotate Y (yaw)
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const x1 = x * cosY - z * sinY;
      const z1 = x * sinY + z * cosY;
      // Rotate X (pitch)
      const cosP = Math.cos(pitch);
      const sinP = Math.sin(pitch);
      const y2 = y * cosP - z1 * sinP;
      const z2 = y * sinP + z1 * cosP;
      return { x: x1, y: y2, z: z2 };
    }

    function drawGizmo(yaw, pitch) {
      if (!gCtx || !gizmoCanvas) return;
      const gw = gizmoCanvas.width;
      const gh = gizmoCanvas.height;
      gCtx.clearRect(0, 0, gw, gh);

      const cx = gw * 0.5;
      const cy = gh * 0.54;
      const scale = 30;
      const axes = [
        { label: 'X', v: { x: 1, y: 0, z: 0 }, color: '#FF4D00' },
        { label: 'Y', v: { x: 0, y: -1, z: 0 }, color: '#22C55E' },
        { label: 'Z', v: { x: 0, y: 0, z: 1 }, color: '#3B82F6' },
      ];

      const projected = axes
        .map((a) => {
          const r = rotate3D(a.v.x, a.v.y, a.v.z, yaw, pitch);
          return { ...a, rx: r.x, ry: r.y, rz: r.z };
        })
        .sort((a, b) => a.rz - b.rz);

      // Subtle origin ring
      gCtx.strokeStyle = 'rgba(255,255,255,0.14)';
      gCtx.lineWidth = 1;
      gCtx.beginPath();
      gCtx.arc(cx, cy, scale, 0, Math.PI * 2);
      gCtx.stroke();

      projected.forEach((a) => {
        const px = cx + a.rx * scale;
        const py = cy + a.ry * scale;
        gCtx.strokeStyle = a.color;
        gCtx.lineWidth = 1.6;
        gCtx.beginPath();
        gCtx.moveTo(cx, cy);
        gCtx.lineTo(px, py);
        gCtx.stroke();

        gCtx.fillStyle = a.color;
        gCtx.beginPath();
        gCtx.arc(px, py, 2.5, 0, Math.PI * 2);
        gCtx.fill();

        gCtx.font = '600 9px "JetBrains Mono", monospace';
        gCtx.fillText(a.label, px + (a.rx >= 0 ? 5 : -11), py + 3);
      });
    }

    function getAccentColor() {
      return getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#FF4D00';
    }

    function render(now) {
      requestAnimationFrame(render);
      if (!isVisible) {
        lastFrameTime = now;
        return;
      }

      const dt = Math.min((now - lastFrameTime) / 1000, 0.05);
      lastFrameTime = now;

      if (!prefersReducedMotion) {
        time += dt;
      }

      // Smooth camera interpolation
      cam.yaw += (targetCam.yaw - cam.yaw) * 0.06;
      cam.pitch += (targetCam.pitch - cam.pitch) * 0.06;

      // Update HUD telemetry every 250ms
      fpsFrames++;
      fpsAccum += dt;
      if (now - lastHudUpdate > 250) {
        const avgDt = fpsAccum / Math.max(fpsFrames, 1);
        const fps = Math.min(Math.round(1 / Math.max(avgDt, 0.001)), 144);
        if (hudFps) hudFps.textContent = String(fps);
        if (hudMs) hudMs.textContent = (avgDt * 1000).toFixed(1);
        if (hudCam) hudCam.textContent = `${cam.yaw.toFixed(2)}, ${cam.pitch.toFixed(2)}`;
        fpsAccum = 0;
        fpsFrames = 0;
        lastHudUpdate = now;
      }

      ctx.clearRect(0, 0, width, height);
      const accent = getAccentColor();
      const mode = MODES[modeIdx];
      const fov = Math.min(width, height) * 0.95;

      // --- A. 3D Procedural Wireframe Terrain Floor ---
      const cols = width < 768 ? 14 : 24;
      const rows = width < 768 ? 10 : 14;
      const spacing = 1.15;
      const gridPoints = [];

      for (let r = 0; r < rows; r++) {
        const rowArr = [];
        for (let c = 0; c < cols; c++) {
          const gx = (c - (cols - 1) / 2) * spacing;
          const gz = (r - rows * 0.35) * spacing + 4.5;
          const wave =
            Math.sin(gx * 0.55 + time * 0.85) * 0.42 +
            Math.cos(gz * 0.48 - time * 0.65) * 0.35;
          const gy = 2.6 + wave;

          const rot = rotate3D(gx, gy, gz, cam.yaw * 0.35, cam.pitch * 0.45);
          const depth = rot.z + 7.5;
          if (depth > 0.6) {
            const scale = fov / depth;
            rowArr.push({
              x: width * 0.56 + rot.x * scale,
              y: height * 0.52 + rot.y * scale,
              depth,
              wave,
            });
          } else {
            rowArr.push(null);
          }
        }
        gridPoints.push(rowArr);
      }

      // Draw Terrain Edges or Points
      if (mode === 'WIREFRAME' || mode === 'HYBRID') {
        ctx.lineWidth = 0.75;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const p = gridPoints[r][c];
            if (!p) continue;
            const alpha = Math.max(0.03, Math.min(0.24, (1 - p.depth / 22) * 0.28));
            ctx.strokeStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;

            if (c + 1 < cols && gridPoints[r][c + 1]) {
              const pRight = gridPoints[r][c + 1];
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(pRight.x, pRight.y);
              ctx.stroke();
            }
            if (r + 1 < rows && gridPoints[r + 1][c]) {
              const pDown = gridPoints[r + 1][c];
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(pDown.x, pDown.y);
              ctx.stroke();
            }
          }
        }
      }

      if (mode === 'POINTS' || mode === 'HYBRID') {
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const p = gridPoints[r][c];
            if (!p) continue;
            const alpha = Math.max(0.08, Math.min(0.65, (1 - p.depth / 20) * 0.75));
            ctx.fillStyle = p.wave > 0.45 ? accent : `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
            ctx.fillRect(p.x - 1.1, p.y - 1.1, 2.2, 2.2);
          }
        }
      }

      // --- B. Floating Geodesic Engine Core (Positioned Right of Headline) ---
      const coreCenterX = width < 1024 ? width * 0.78 : width * 0.76;
      const coreCenterY = height * 0.42;
      const coreRadius = width < 768 ? 85 : 138;
      const coreYaw = time * 0.32 + cam.yaw * 1.4;
      const corePitch = time * 0.21 + cam.pitch * 1.2;

      const projCore = rawVerts.map((v) => {
        const rot = rotate3D(v.x, v.y, v.z, coreYaw, corePitch);
        const perspective = 3.2 / (3.2 - rot.z);
        return {
          x: coreCenterX + rot.x * coreRadius * perspective,
          y: coreCenterY + rot.y * coreRadius * perspective,
          z: rot.z,
        };
      });

      // Outer wireframe edges
      if (mode !== 'POINTS') {
        icoEdges.forEach(([i, j]) => {
          const a = projCore[i];
          const b = projCore[j];
          const avgZ = (a.z + b.z) * 0.5;
          const alpha = Math.max(0.08, Math.min(0.52, (avgZ + 1.3) * 0.24));
          ctx.strokeStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
          ctx.lineWidth = avgZ > 0 ? 1.1 : 0.65;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        });
      }

      // Inner nested wireframe core with accent highlight
      const innerScale = 0.52;
      const projInner = rawVerts.map((v) => {
        const rot = rotate3D(v.x, v.y, v.z, -coreYaw * 1.35, corePitch * 0.8);
        const perspective = 3.2 / (3.2 - rot.z);
        return {
          x: coreCenterX + rot.x * coreRadius * innerScale * perspective,
          y: coreCenterY + rot.y * coreRadius * innerScale * perspective,
          z: rot.z,
        };
      });

      ctx.strokeStyle = accent;
      ctx.globalAlpha = 0.42;
      ctx.lineWidth = 0.85;
      icoEdges.forEach(([i, j]) => {
        const a = projInner[i];
        const b = projInner[j];
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      });
      ctx.globalAlpha = 1;

      // Vertices markers
      projCore.forEach((v, idx) => {
        const size = v.z > 0 ? 2.4 : 1.5;
        ctx.fillStyle = idx % 4 === 0 ? accent : 'rgba(255, 255, 255, 0.85)';
        ctx.fillRect(v.x - size * 0.5, v.y - size * 0.5, size, size);
      });

      // Draw Synchronized 3D Axis Gizmo
      drawGizmo(coreYaw, corePitch);
    }

    resize();
    requestAnimationFrame(render);
  })();

  // ==================== 8. INTERACTIVE PHYSICS & OBJECT POOLING LAB ====================
  (function initPhysicsLab() {
    const canvas = document.getElementById('physicsCanvas');
    const section = document.getElementById('sandbox');
    if (!canvas || !section) return;

    const ctx = canvas.getContext('2d');
    const simActiveEl = document.getElementById('simActive');
    const simReusedEl = document.getElementById('simReused');
    const simAllocsEl = document.getElementById('simAllocs');
    const simCollisionsEl = document.getElementById('simCollisions');
    const simPoolBadge = document.getElementById('simPoolBadge');
    const poolToggleBtn = document.getElementById('simPoolToggleBtn');
    const burstBtn = document.getElementById('simBurstBtn');
    const clearBtn = document.getElementById('simClearBtn');
    const gravitySlider = document.getElementById('gravitySlider');
    const bounceSlider = document.getElementById('bounceSlider');
    const gravityValEl = document.getElementById('gravityVal');
    const bounceValEl = document.getElementById('bounceVal');

    let width = 0;
    let height = 0;
    let isVisible = false;

    const MAX_BODIES = 42;
    let poolingEnabled = true;
    let gravity = 0.45;
    let restitution = 0.78;

    let activeBodies = [];
    const pool = [];
    let poolReused = 0;
    let heapAllocs = 0;
    let collisionCount = 0;

    // Slingshot Drag State
    const drag = { active: false, startX: 0, startY: 0, currX: 0, currY: 0 };

    // Pre-warm Object Pool
    for (let i = 0; i < MAX_BODIES; i++) {
      pool.push({
        x: 0, y: 0, vx: 0, vy: 0, r: 12, angle: 0, vAngle: 0, accent: false,
      });
    }
    heapAllocs = MAX_BODIES;

    function spawnBody(x, y, vx = (Math.random() - 0.5) * 7, vy = (Math.random() - 0.5) * 4 - 2) {
      let body = null;

      if (activeBodies.length >= MAX_BODIES) {
        const oldest = activeBodies.shift();
        if (poolingEnabled) {
          pool.push(oldest);
        }
      }

      if (poolingEnabled && pool.length > 0) {
        body = pool.pop();
        poolReused++;
      } else {
        body = {};
        heapAllocs++;
      }

      body.x = x;
      body.y = y;
      body.vx = vx;
      body.vy = vy;
      body.r = 9 + Math.random() * 11;
      body.angle = Math.random() * Math.PI * 2;
      body.vAngle = (Math.random() - 0.5) * 0.14;
      body.accent = Math.random() < 0.28;
      activeBodies.push(body);
      updateProfilerUI();
    }

    function updateProfilerUI() {
      if (simActiveEl) simActiveEl.textContent = String(activeBodies.length);
      if (simReusedEl) simReusedEl.textContent = String(poolReused);
      if (simAllocsEl) simAllocsEl.textContent = String(heapAllocs);
      if (simCollisionsEl) simCollisionsEl.textContent = String(collisionCount);
    }

    function resize() {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    window.addEventListener('resize', resize);

    // Controls
    gravitySlider?.addEventListener('input', (e) => {
      gravity = Number(e.target.value) / 100;
      if (gravityValEl) gravityValEl.textContent = `${gravity.toFixed(2)} G`;
    });

    bounceSlider?.addEventListener('input', (e) => {
      restitution = Number(e.target.value) / 100;
      if (bounceValEl) bounceValEl.textContent = restitution.toFixed(2);
    });

    poolToggleBtn?.addEventListener('click', () => {
      poolingEnabled = !poolingEnabled;
      poolToggleBtn.textContent = poolingEnabled ? 'POOL: ON' : 'POOL: OFF';
      if (simPoolBadge) {
        simPoolBadge.textContent = poolingEnabled ? 'POOLING: ENABLED' : 'POOLING: DISABLED (GC ALLOC)';
        simPoolBadge.className = poolingEnabled
          ? 'px-2.5 py-1 bg-accent-soft border border-accent text-pure'
          : 'px-2.5 py-1 bg-void/85 border hairline text-silver';
      }
      showToast(poolingEnabled ? 'OBJECT POOLING // ENABLED (ZERO GC)' : 'OBJECT POOLING // DISABLED (HEAP ALLOC)');
    });

    burstBtn?.addEventListener('click', () => {
      for (let i = 0; i < 12; i++) {
        spawnBody(
          width * (0.2 + Math.random() * 0.6),
          height * (0.15 + Math.random() * 0.25),
          (Math.random() - 0.5) * 10,
          (Math.random() - 0.5) * 5
        );
      }
    });

    clearBtn?.addEventListener('click', () => {
      while (activeBodies.length) {
        const b = activeBodies.pop();
        if (poolingEnabled) pool.push(b);
      }
      collisionCount = 0;
      updateProfilerUI();
      showToast('SIMULATION RESET');
    });

    // Pointer Interactions (Click or Drag-to-Slingshot)
    function getLocalCoords(e) {
      const rect = canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    }

    canvas.addEventListener('pointerdown', (e) => {
      const pos = getLocalCoords(e);
      drag.active = true;
      drag.startX = pos.x;
      drag.startY = pos.y;
      drag.currX = pos.x;
      drag.currY = pos.y;
      canvas.setPointerCapture(e.pointerId);
    });

    canvas.addEventListener('pointermove', (e) => {
      if (!drag.active) return;
      const pos = getLocalCoords(e);
      drag.currX = pos.x;
      drag.currY = pos.y;
    });

    canvas.addEventListener('pointerup', (e) => {
      if (!drag.active) return;
      const pos = getLocalCoords(e);
      const dx = drag.startX - pos.x;
      const dy = drag.startY - pos.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 8) {
        spawnBody(drag.startX, drag.startY, dx * 0.14, dy * 0.14);
      } else {
        spawnBody(pos.x, pos.y);
      }
      drag.active = false;
    });
    canvas.addEventListener('pointercancel', () => { drag.active = false; });

    // Observe visibility & seed initial bodies on first view
    let seeded = false;
    const labObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0].isIntersecting;
        if (isVisible && !seeded) {
          seeded = true;
          resize();
          for (let i = 0; i < 10; i++) {
            spawnBody(width * (0.2 + Math.random() * 0.6), height * (0.2 + Math.random() * 0.3));
          }
        }
      },
      { threshold: 0.05 }
    );
    labObserver.observe(section);

    function stepPhysics() {
      const n = activeBodies.length;

      // Integrate velocity & wall collisions
      for (let i = 0; i < n; i++) {
        const b = activeBodies[i];
        b.vy += gravity;
        b.x += b.vx;
        b.y += b.vy;
        b.angle += b.vAngle;

        // Air damping
        b.vx *= 0.996;
        b.vy *= 0.996;

        // Floor / Ceiling
        if (b.y + b.r > height) {
          b.y = height - b.r;
          b.vy = -b.vy * restitution;
          b.vx *= 0.96;
          if (Math.abs(b.vy) > 1.2) collisionCount++;
        } else if (b.y - b.r < 0) {
          b.y = b.r;
          b.vy = -b.vy * restitution;
        }

        // Left / Right walls
        if (b.x + b.r > width) {
          b.x = width - b.r;
          b.vx = -b.vx * restitution;
          collisionCount++;
        } else if (b.x - b.r < 0) {
          b.x = b.r;
          b.vx = -b.vx * restitution;
          collisionCount++;
        }
      }

      // Circle-Circle Elastic Collisions
      for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
          const a = activeBodies[i];
          const b = activeBodies[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy);
          const minDist = a.r + b.r;

          if (dist > 0 && dist < minDist) {
            const nx = dx / dist;
            const ny = dy / dist;
            const overlap = (minDist - dist) * 0.5;
            a.x -= nx * overlap;
            a.y -= ny * overlap;
            b.x += nx * overlap;
            b.y += ny * overlap;

            const rvx = b.vx - a.vx;
            const rvy = b.vy - a.vy;
            const velAlongNormal = rvx * nx + rvy * ny;
            if (velAlongNormal < 0) {
              const impulse = (-(1 + restitution) * velAlongNormal) * 0.5;
              a.vx -= impulse * nx;
              a.vy -= impulse * ny;
              b.vx += impulse * nx;
              b.vy += impulse * ny;
              collisionCount++;
            }
          }
        }
      }
    }

    let frameTick = 0;
    function renderPhysics() {
      requestAnimationFrame(renderPhysics);
      if (!isVisible || !canvas.offsetWidth) return; // paused while its lab tab is hidden

      stepPhysics();
      frameTick++;
      if (frameTick % 6 === 0) updateProfilerUI();

      ctx.clearRect(0, 0, width, height);
      const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#FF4D00';

      // Subtle Engineering Grid Backdrop
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
      ctx.lineWidth = 1;
      const step = 40;
      for (let x = step; x < width; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = step; y < height; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Draw Rigid Bodies
      for (let i = 0; i < activeBodies.length; i++) {
        const b = activeBodies[i];
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.angle);

        ctx.fillStyle = b.accent ? 'rgba(255, 77, 0, 0.14)' : 'rgba(255, 255, 255, 0.05)';
        ctx.strokeStyle = b.accent ? accent : 'rgba(255, 255, 255, 0.72)';
        ctx.lineWidth = 1.3;

        ctx.beginPath();
        ctx.arc(0, 0, b.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Orientation Radius Tick (shows rotation clearly)
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(b.r, 0);
        ctx.stroke();

        ctx.fillStyle = b.accent ? accent : '#FAFAFA';
        ctx.fillRect(-1.5, -1.5, 3, 3);
        ctx.restore();
      }

      // Draw Slingshot Vector when Dragging
      if (drag.active) {
        ctx.strokeStyle = accent;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(drag.startX, drag.startY);
        ctx.lineTo(drag.currX, drag.currY);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.arc(drag.startX, drag.startY, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    resize();
    requestAnimationFrame(renderPhysics);
  })();
  // ==================== 9. ENGINE LAB: TABS + SEED SWARM + TIDY PLACEMENT ====================
  (function initLabDemos() {
    const section = document.getElementById('sandbox');
    if (!section) return;

    // --- Tabs ---
    const tabs = section.querySelectorAll('.lab-tab');
    const ON = ['border-pure', 'bg-pure', 'text-void', 'font-semibold'];
    const OFF = ['hairline', 'bg-surface', 'text-silver'];
    function selectLabTab(id) {
      tabs.forEach((t) => {
        const on = t.dataset.labTab === id;
        t.setAttribute('aria-selected', String(on));
        t.classList.remove(...(on ? OFF : ON));
        t.classList.add(...(on ? ON : OFF));
      });
      section.querySelectorAll('.lab-panel').forEach((p) => {
        const on = p.id === id;
        p.classList.toggle('hidden', !on);
        p.classList.toggle('grid', on);
      });
      window.dispatchEvent(new Event('resize')); // canvases measure themselves once shown
    }
    tabs.forEach((t) => t.addEventListener('click', () => selectLabTab(t.dataset.labTab)));
    selectLabTab('labPhysics');

    let sectionVisible = false;
    new IntersectionObserver((e) => { sectionVisible = e[0].isIntersecting; }, { threshold: 0.05 }).observe(section);

    function fitCanvas(canvas, ctx) {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = r.width * dpr;
      canvas.height = r.height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { w: r.width, h: r.height };
    }
    const accentColor = () => getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#FF4D00';
    const localPos = (canvas, e) => {
      const r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };

    // --- Demo 02: Seed Swarm ---
    (function seedSwarm() {
      const canvas = document.getElementById('seedCanvas');
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      const els = ['seedAlive', 'seedBroken', 'seedDepth', 'seedCore'].map((id) => document.getElementById(id));
      const SEGS = [36, 30, 24, 18, 12, 8]; // tiles per layer, outer to inner
      const RINGS = SEGS.length;
      const MAX_SEEDS = 260;
      let size = { w: 0, h: 0 };
      let tiles, seeds, broken, deepest, coreHp;

      function newPlanet() {
        tiles = SEGS.map((n, k) => Array.from({ length: n }, () => 2 + k));
        seeds = [];
        broken = 0;
        deepest = 0;
        coreHp = 30;
      }
      const tileIndex = (k, a) => Math.floor((((a % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) / (2 * Math.PI) * SEGS[k]);
      function plant(a) {
        if (seeds.length < MAX_SEEDS) seeds.push({ k: 0, a, life: 12, cd: Math.random() * 6 });
      }

      function step() {
        const born = [];
        for (const s of seeds) {
          if (--s.cd > 0) continue;
          s.cd = 6;
          if (s.k >= RINGS) {
            if (coreHp > 0) coreHp--;
            s.life -= 2;
            continue;
          }
          const row = tiles[s.k];
          const i = tileIndex(s.k, s.a);
          if (row[i] > 0) {
            row[i]--;
            s.life--;
            if (row[i] === 0) {
              broken++;
              if (Math.random() < 0.5) born.push({ k: s.k, a: s.a + (Math.random() - 0.5) * 0.5, life: 10, cd: 6 });
            }
          } else {
            s.k++;
            s.a += (Math.random() - 0.5) * 0.12;
            deepest = Math.max(deepest, Math.min(s.k, RINGS));
          }
        }
        seeds = seeds.filter((s) => s.life > 0);
        for (const b of born) if (seeds.length < MAX_SEEDS) seeds.push(b);
      }

      function draw() {
        const { w, h } = size;
        const cx = w / 2, cy = h / 2;
        const R = Math.min(w, h) * 0.42;
        const t = (R * 0.78) / RINGS;
        const acc = accentColor();
        ctx.clearRect(0, 0, w, h);
        for (let k = 0; k < RINGS; k++) {
          const outer = R - k * t, inner = outer - t + 1.5;
          const n = SEGS[k], maxHp = 2 + k;
          for (let i = 0; i < n; i++) {
            const a0 = (i / n) * Math.PI * 2 + 0.01, a1 = ((i + 1) / n) * Math.PI * 2 - 0.01;
            ctx.beginPath();
            ctx.arc(cx, cy, outer, a0, a1);
            ctx.arc(cx, cy, inner, a1, a0, true);
            ctx.closePath();
            const hp = tiles[k][i];
            if (hp > 0) {
              ctx.fillStyle = `rgba(255,255,255,${0.05 + 0.13 * (hp / maxHp)})`;
              ctx.fill();
              ctx.strokeStyle = hp < maxHp ? acc : 'rgba(255,255,255,0.22)';
              ctx.lineWidth = 1;
              ctx.stroke();
            } else {
              ctx.strokeStyle = 'rgba(255,255,255,0.04)';
              ctx.stroke();
            }
          }
        }
        const coreR = R - RINGS * t;
        ctx.beginPath();
        ctx.arc(cx, cy, coreR - 2, 0, Math.PI * 2);
        ctx.fillStyle = coreHp > 0 ? 'rgba(255,255,255,0.10)' : acc;
        ctx.fill();
        ctx.strokeStyle = acc;
        ctx.stroke();
        ctx.fillStyle = acc;
        for (const s of seeds) {
          const r = s.k >= RINGS ? coreR + 2 : R - s.k * t - t / 2;
          ctx.fillRect(cx + Math.cos(s.a) * r - 2, cy + Math.sin(s.a) * r - 2, 4, 4);
        }
        els[0].textContent = String(seeds.length);
        els[1].textContent = String(broken);
        els[2].textContent = `${deepest} / ${RINGS}`;
        els[3].textContent = coreHp > 0 ? `${coreHp} HP` : 'CRACKED';
      }

      canvas.addEventListener('pointerdown', (e) => {
        const p = localPos(canvas, e);
        const R = Math.min(size.w, size.h) * 0.42;
        const dx = p.x - size.w / 2, dy = p.y - size.h / 2;
        if (Math.hypot(dx, dy) <= R + 24) plant(Math.atan2(dy, dx));
      });
      document.getElementById('seedPlantBtn')?.addEventListener('click', () => {
        for (let i = 0; i < 5; i++) plant(Math.random() * Math.PI * 2);
      });
      document.getElementById('seedResetBtn')?.addEventListener('click', newPlanet);
      window.addEventListener('resize', () => { if (canvas.offsetWidth) size = fitCanvas(canvas, ctx); });

      newPlanet();
      (function loop() {
        requestAnimationFrame(loop);
        if (!sectionVisible || !canvas.offsetWidth) return;
        step();
        draw();
      })();
    })();

    // --- Demo 03: Tidy Placement ---
    (function tidyPlacement() {
      const canvas = document.getElementById('tidyCanvas');
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      const setEl = document.getElementById('tidySet');
      const wrongEl = document.getElementById('tidyWrong');
      const powerVal = document.getElementById('tidyPowerVal');
      const powerBar = document.getElementById('tidyPowerBar');
      const KINDS = [
        { kind: 'Mug', w: 26, h: 26 },
        { kind: 'Candle', w: 12, h: 42 },
        { kind: 'Book', w: 20, h: 48 },
        { kind: 'Bottle', w: 16, h: 50 },
        { kind: 'Bowl', w: 42, h: 18 },
      ];
      let size = { w: 0, h: 0 };
      let items = [], spots = [], held = null, wrong = 0, sets = 0, flash = 0;

      const shelfY = () => size.h * 0.36;
      const floorY = () => size.h * (0.66 + Math.random() * 0.24);
      function layoutSpots() {
        const left = size.w * 0.15, span = size.w * 0.7;
        // Spots get a shuffled kind order so the shelf isn't the same each time
        const order = KINDS.map((k) => k.kind).sort(() => Math.random() - 0.5);
        spots = order.map((kind, i) => {
          const k = KINDS.find((d) => d.kind === kind);
          return { kind, w: k.w, h: k.h, x: left + span * ((i + 0.5) / order.length), filled: false };
        });
      }
      function scatter() {
        layoutSpots();
        items = KINDS.map((k) => {
          const x = size.w * (0.1 + Math.random() * 0.8), y = floorY();
          return { ...k, x, y, tx: x, ty: y, rot: (Math.random() - 0.5) * 1.4, locked: false };
        });
        held = null;
        updateUI();
      }
      function updateUI() {
        const done = items.filter((i) => i.locked).length;
        setEl.textContent = `${done} / ${items.length}`;
        wrongEl.textContent = String(wrong);
        const p = Math.min(100, sets * 20);
        powerVal.textContent = `${p}%`;
        powerBar.style.width = `${p}%`;
      }
      const spotNear = (x, y) => {
        let best = null, bestD = 46;
        for (const s of spots) {
          const d = Math.hypot(s.x - x, shelfY() - s.h / 2 - y);
          if (d < bestD) { best = s; bestD = d; }
        }
        return best;
      };

      canvas.addEventListener('pointerdown', (e) => {
        const p = localPos(canvas, e);
        for (let i = items.length - 1; i >= 0; i--) {
          const it = items[i];
          if (it.locked) continue;
          if (Math.abs(p.x - it.x) < it.w / 2 + 8 && Math.abs(p.y - it.y) < it.h / 2 + 8) {
            held = it;
            items.push(items.splice(i, 1)[0]); // draw on top
            canvas.setPointerCapture(e.pointerId);
            canvas.style.cursor = 'grabbing';
            break;
          }
        }
      });
      canvas.addEventListener('pointermove', (e) => {
        if (!held) return;
        const p = localPos(canvas, e);
        held.x = held.tx = p.x;
        held.y = held.ty = p.y;
      });
      function dropHeld() {
        if (!held) return;
        const it = held;
        held = null;
        canvas.style.cursor = '';
        const s = spotNear(it.x, it.y);
        if (s && !s.filled && s.kind === it.kind) {
          s.filled = true;
          it.locked = true;
          it.tx = s.x;
          it.ty = shelfY() - s.h / 2;
          if (items.every((i) => i.locked)) {
            sets++;
            flash = 60;
            showToast('SET COMPLETE // GODDESS POWER +1');
          }
        } else {
          if (s) {
            wrong++;
            showToast(`REFUSED // THAT SPOT TAKES A ${s.kind.toUpperCase()}`);
          }
          it.ty = floorY();
          it.tx = Math.max(30, Math.min(size.w - 30, it.x));
        }
        updateUI();
      }
      canvas.addEventListener('pointerup', dropHeld);
      canvas.addEventListener('pointercancel', () => {
        if (held) held.y = size.h; // a cancelled touch just drops the object, it never counts as a wrong placement
        dropHeld();
      });
      document.getElementById('tidyResetBtn')?.addEventListener('click', scatter);
      window.addEventListener('resize', () => {
        if (!canvas.offsetWidth) return;
        const prevW = size.w;
        size = fitCanvas(canvas, ctx);
        if (size.w !== prevW) scatter(); // layout depends on width; tab switches keep progress
      });

      function drawItem(it, ghost) {
        const { w, h } = it;
        ctx.beginPath();
        if (it.kind === 'Mug') { ctx.rect(-w / 2, -h / 2, w - 6, h); ctx.moveTo(w / 2 - 6, -h / 4); ctx.arc(w / 2 - 6, 0, h / 4, -Math.PI / 2, Math.PI / 2); }
        else if (it.kind === 'Bowl') { ctx.ellipse(0, -h / 2, w / 2, h, 0, 0, Math.PI); ctx.closePath(); }
        else if (it.kind === 'Bottle') { ctx.rect(-w / 2, -h / 2 + 16, w, h - 16); ctx.rect(-w / 5, -h / 2, (w * 2) / 5, 16); }
        else ctx.rect(-w / 2, -h / 2, w, h);
        if (ghost) {
          ctx.setLineDash([3, 3]);
          ctx.stroke();
          ctx.setLineDash([]);
        } else {
          ctx.fill();
          ctx.stroke();
        }
      }

      (function loop() {
        requestAnimationFrame(loop);
        if (!sectionVisible || !canvas.offsetWidth || !size.w) return;
        const { w, h } = size;
        const acc = accentColor();
        ctx.clearRect(0, 0, w, h);
        // floor + shelf
        ctx.fillStyle = 'rgba(255,255,255,0.03)';
        ctx.fillRect(0, h * 0.6, w, h * 0.4);
        ctx.fillStyle = flash > 0 ? acc : 'rgba(255,255,255,0.35)';
        ctx.fillRect(w * 0.1, shelfY(), w * 0.8, 6);
        if (flash > 0) flash--;
        // spots: ghost outlines; highlight the one the held object would take
        const target = held && spotNear(held.x, held.y);
        for (const s of spots) {
          if (s.filled) continue;
          ctx.save();
          ctx.translate(s.x, shelfY() - s.h / 2);
          ctx.strokeStyle = s === target ? acc : 'rgba(255,255,255,0.25)';
          ctx.lineWidth = s === target ? 1.6 : 1;
          drawItem(s, true);
          ctx.restore();
          ctx.fillStyle = 'rgba(255,255,255,0.35)';
          ctx.font = '9px ui-monospace, monospace';
          ctx.textAlign = 'center';
          ctx.fillText(s.kind.toUpperCase(), s.x, shelfY() + 20);
        }
        // items glide toward their target; rotation settles while carried or placed
        for (const it of items) {
          if (it !== held) {
            it.x += (it.tx - it.x) * 0.18;
            it.y += (it.ty - it.y) * 0.18;
          }
          if (it === held || it.locked) it.rot *= 0.8;
          ctx.save();
          ctx.translate(it.x, it.y);
          ctx.rotate(it.rot);
          ctx.fillStyle = it.locked ? 'rgba(255,77,0,0.18)' : 'rgba(255,255,255,0.08)';
          ctx.strokeStyle = it.locked ? acc : 'rgba(255,255,255,0.8)';
          ctx.lineWidth = 1.3;
          drawItem(it, false);
          ctx.restore();
        }
      })();
    })();
  })();
})();

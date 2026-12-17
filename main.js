/* ==========================================================================
   MAYANK KATRODIA — GAME DEVELOPER PORTFOLIO
   Main Interactive Engine: 3D Viewport, Game Mechanics Lab, Case Studies & HUD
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
      id: 2,
      index: '01',
      category: 'UNREAL ENGINE 5 // AI',
      filters: ['UNREAL ENGINE 5', 'AI & WEB'],
      title: '3D Vehicle Showroom with AI Assistance',
      role: 'Senior Game Developer • JHK Infotech in collaboration with Metaverse Development',
      shortDesc: 'I developed a mobile showroom in Unreal Engine 5 where customers can inspect vehicles, speak with an AI assistant and schedule appointments.',
      metrics: [
        { label: 'Platform', value: 'UE5 Mobile' },
        { label: 'AI Engine', value: 'Convai NPC' },
        { label: 'Communication', value: 'Live Staff Chat' },
      ],
      highlights: [
        'Optimized real-time 3D vehicle rendering for mobile devices.',
        'Integrated Convai so virtual assistants could respond to questions in the context of the conversation.',
        'Built appointment scheduling and live chat so customers could contact showroom staff directly.',
      ],
      stack: ['Unreal Engine 5', 'Blueprints', 'C++', 'Convai AI Plugin', 'Mobile Builds'],
      landscape: true,
      media: [
        { src: 'assets/work/showroom.webp', video: 'assets/work/showroom.mp4', caption: 'Orbiting the vehicle in the showroom' },
        { src: 'assets/work/cockpit.webp', caption: 'Interior view from the passenger side' },
      ],
    },
    {
      id: 3,
      index: '02',
      category: 'UNITY // TOOLING',
      filters: ['UNITY'],
      title: 'Chillin Cheetah — 3D Viewer & Client Build Tool',
      role: 'Senior Game Developer • JHK Infotech in collaboration with Metaverse Development',
      shortDesc: 'Chillin Cheetah lets visitors browse product categories and inspect 3D models. I built a Unity Editor tool that generates a branded version of the viewer for each client.',
      metrics: [
        { label: 'Codebase', value: 'Shared project' },
        { label: 'Output', value: 'Branded builds' },
        { label: 'Tooling', value: 'C# Editor API' },
      ],
      highlights: [
        'Created client profiles that define the color palette, typography and imagery for each build.',
        'Kept the viewer in a single Unity project so clients share the same codebase.',
        'Used the Unity Editor API in C# to apply the selected profile and switch assets during export.',
      ],
      stack: ['Unity', 'C#', 'Custom Editor Tooling', 'Build Automation'],
      landscape: true,
      media: [
        { src: 'assets/work/cheetah.webp', video: 'assets/work/cheetah.mp4', caption: 'Exploring the 3D showroom' },
        { src: 'assets/work/catalog.webp', video: 'assets/work/catalog.mp4', caption: 'Browsing the product catalog by type' },
        { src: 'assets/work/display.webp', caption: 'Category display inside the viewer' },
      ],
    },
    {
      id: 4,
      index: '03',
      category: 'AI & WEB // UNITY',
      filters: ['AI & WEB', 'UNITY'],
      title: 'Live AI Video Chat & 3D Product Showcase',
      role: 'Senior Game Developer • JHK Infotech in collaboration with Metaverse Development',
      shortDesc: 'I built a live video chat application with an AI avatar and a separate Unity application for exploring and purchasing products in 3D.',
      metrics: [
        { label: 'AI APIs', value: 'HeyGen & D-ID' },
        { label: 'Issue resolution', value: '2–4 Hours' },
        { label: 'Commerce', value: '3D catalog and billing' },
      ],
      highlights: [
        'Integrated the HeyGen and D-ID REST APIs to support real-time conversations with AI avatars.',
        'Optimized asset loading and implemented the billing workflow for the Unity product viewer.',
        'Resolved third-party API and plugin integration issues within two to four hours.',
      ],
      stack: ['HeyGen API', 'D-ID API', 'REST APIs', 'Unity', 'JavaScript', 'Blender'],
      landscape: true,
      media: [
        { src: 'assets/work/avatar.webp', preview: 'assets/work/avatar-idle.webp', video: 'assets/work/avatar.mp4?v=2', caption: 'AI avatar listening between responses' },
        { src: 'assets/work/chat.webp', caption: 'Video call interface and controls' },
      ],
    },
    {
      id: 5,
      index: '04',
      category: 'UNITY // MOBILE',
      filters: ['UNITY'],
      title: 'Mobile Game Development at ZHAKAAS GAMES',
      role: 'Senior Game Developer • BooBoo Games / ZHAKAAS GAMES LLP',
      shortDesc: 'I shipped more than 40 Unity games on Google Play and the App Store, including Pendulum Rush, Ragdoll Escape, Wood Runner and Cop Chase.',
      metrics: [
        { label: 'Shipped', value: '40+ Titles' },
        { label: 'Engine', value: 'Unity' },
        { label: 'Platforms', value: 'iOS & Android' },
      ],
      highlights: [
        'I used newer Unity features to refine the logic gates that control gameplay across racing, action and puzzle titles. I estimate these changes improved overall game quality by 60%.',
        'Reduced Android build sizes and integrated Google Play Asset Delivery to manage game assets across releases. These changes made the build and release workflow faster and more reliable.',
        'Implemented real-time mesh deformation and physics-based destruction for mobile devices.',
        'Built interactive tattoo removal tools, a slicing mechanic that scores each piece by percentage and physics puzzles where players draw shapes.',
        'Led a team of 3D artists and animators in optimizing assets for mobile devices.',
        'For a choice-driven life simulation game, I guided the animation workflow and worked directly with the animator to refine character movement. I estimate that these revisions improved animation quality by 30%.',
      ],
      stack: ['Unity', 'C#', 'Physics', 'Mobile Optimization', 'Google Play Asset Delivery', 'Blender', 'Affinity Designer'],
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
      index: '05',
      category: 'UNITY // PERSONAL',
      filters: ['UNITY'],
      title: 'Shaky Ballz — Independent Mobile Game',
      role: 'Solo Developer • 9Dreamz Games • 2019',
      shortDesc: 'I designed, programmed and published this Unity game under my own label, 9Dreamz Games. Players guide several balls along parallel lanes as the track breaks apart.',
      metrics: [
        { label: 'Team', value: 'Solo' },
        { label: 'Store', value: 'Google Play' },
        { label: 'Year', value: '2019' },
      ],
      highlights: [
        'Developed the core gameplay, level progression and interface, including menus, retries and level completion screens.',
        'Implemented rewarded video ads that let players continue a run, an ad removal option and controls for ratings, sharing and leaderboards.',
        'Managed development from the initial prototype through publication on Google Play.',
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
    {
      id: 7,
      index: '06',
      category: 'UNITY // AUTOMOTIVE',
      filters: ['UNITY'],
      title: 'Toyota — 3D Vehicle Configurator',
      role: 'Senior Game Developer • JHK Infotech in collaboration with Metaverse Development',
      shortDesc: 'I took over an existing Unity configurator from another developer, redesigned the interface and improved how customers inspect Toyota vehicles and compare models.',
      metrics: [
        { label: 'Engine', value: 'Unity' },
        { label: 'View', value: '3D exterior' },
        { label: 'Selection', value: 'Model & trim' },
      ],
      highlights: [
        'Redesigned the full user interface and reworked the underlying code for vehicle inspection and model selection.',
        'Improved the 3D exterior view and the model selector so customers could review trim specifications and pricing alongside the vehicle.',
        'Vehicle customization remained unfinished as project requirements changed.',
      ],
      stack: ['Unity', '3D Visualization', 'UI'],
      landscape: true,
      media: [
        { src: 'assets/work/toyota.webp', video: 'assets/work/toyota.mp4', caption: 'Exterior walkthrough in the 3D studio' },
        { src: 'assets/work/models.webp', caption: 'Toyota model and trim selector in Unity' },
      ],
    },
  ];

  // ==================== 2B. INDIE PROJECTS SHOWCASE (EASY TO EDIT) ====================
  // HOW TO ADD YOUR SCREENSHOTS:
  // 1. Drop your images (.webp / .jpg / .png) into: assets/indie/
  // 2. Add or edit entries below with `screenshots: [{ src: 'assets/indie/your-shot.webp', caption: 'Gameplay' }]`
  const indieProjects = [
    {
      id: 'indie-01',
      demo: 'labSeed', demoLabel: 'Try the seed swarm',
      workingTitle: true,
      index: 'GAME // 01',
      title: 'The Seed: Planet Destroyer',
      engine: 'CUSTOM ENGINE — ODIN + SDL3 + WGPU',
      status: 'ALPHA — PLANETS 1–100 BUILT',
      year: '2026',
      pitch:
        'Choose a mix of seeds and plant them on a planet. As the swarm reproduces and evolves, it breaks through successive layers to reach the core. Each planet you conquer continues to generate income as you explore the next.',
      facts: [
        { label: 'Genre', value: 'Incremental simulation' },
        { label: 'Platform', value: 'Steam — Windows & Steam Deck' },
        { label: 'Tech', value: 'Custom engine (Odin, SDL3, wgpu)' },
        { label: 'Stage', value: 'Alpha — planets 1–100 built' },
        { label: 'Length', value: '4–6 hours, plus planets 101–1,000 after the main game' },
        { label: 'Price', value: '$2.99–$4.99 (planned)' },
      ],
      loop: ['Select seeds', 'Plant the swarm', 'Break through layers', 'Capture the core', 'Evolve the next generation'],
      description:
        'I built a deterministic, multithreaded simulation in Odin. It updates up to a million seeds 30 times per second. SDL3 manages input and windowing. I use wgpu compute and rendering shaders to generate the planets.',
      highlights: [
        'I use unit tests to verify progression timing and automated bot playthroughs to compare how different seed status effects influence planet destruction.',
        'I can reload code while the simulation runs and compare gameplay before and after a tuning change. Automated checks review code quality and keep the documentation in sync.',
        'On Steam Deck, I measured frame times of 7–11 ms against a 22 ms budget. A saved simulation with one million seeds occupies about 83 KB.',
        'Activating an ability shortens a seed’s lifespan. Breeding and mutation change the swarm, while elemental combinations trigger reactions such as Steam Burst.',
        'Players explore 100 frontiers, craft seeds in the lab, upgrade their factory and collect income while offline.',
      ],
      tags: ['Odin', 'SDL3', 'wgpu / WGSL', 'Incremental', 'Simulation', 'Steamworks', 'AI-assisted development'],
      playUrl: '',
      videoUrl: 'assets/indie/seed.mp4',
      repoUrl: '',
      screenshots: [
        { src: 'assets/indie/project-1-planetlevel.webp', caption: 'Seeds breaking through planet layers toward the core' },
        { src: 'assets/indie/project-1-galaxymap.webp', caption: 'Galaxy map — 100 frontiers, Seed Lab, Factory, Skill Tree' },
      ],
    },
    {
      id: 'indie-02',
      demo: 'labTidy', demoLabel: 'Try object placement',
      workingTitle: true,
      index: 'GAME // 02',
      title: 'Tidy Up: Knight Story',
      engine: 'UNITY 6 (C# / URP)',
      status: 'VERTICAL SLICE — HUT LEVEL',
      year: '2026',
      pitch:
        'A goddess brings a knight back from another timeline, but he no longer remembers her. As you restore the rooms they once knew, each completed set of objects returns some of her power and reveals a memory of their life together.',
      facts: [
        { label: 'Genre', value: 'First-person medieval tidying adventure' },
        { label: 'Platform', value: 'Steam — Windows PC' },
        { label: 'Tech', value: 'Unity 6, URP, C#' },
        { label: 'Stage', value: 'Playable hut level' },
        { label: 'Levels', value: 'Hut → Town → Castle' },
        { label: 'Fail state', value: 'None' },
      ],
      loop: ['Explore the room', 'Follow clues', 'Return objects', 'Complete a set', 'Unlock a memory'],
      description:
        'I designed the game around observation and discovery. Each object offers a clue, a preview shows where it belongs, and a search tool helps players find missing items. I adapted licensed artwork from Hivemind and Leartes Studios for the game.',
      highlights: [
        'I packaged the placement rules and level design tools as reusable Unity components. Each object has a designated position on a shelf, table or other surface. Players can correct misplaced items without penalty.',
        'A custom Unity Editor tool uses a seed value to distribute objects throughout a room. Designers can reproduce a layout or generate a new one without moving each item by hand.',
        'Completing sets restores Goddess Power, unlocks story sequences and grants access to abilities such as carrying more objects or revealing placement hints.',
      ],
      tags: ['Unity 6', 'C#', 'URP', 'Cinemachine', 'Input System', 'Editor Tools', 'Reusable Packages'],
      playUrl: '',
      videoUrl: 'assets/indie/tidy.mp4',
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
          : 'indie-dot-btn w-2 h-1.5 bg-pure opacity-40 hover:opacity-80 transition-all';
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
                              class="indie-dot-btn ${idx === 0 ? 'w-5 h-1.5 bg-accent' : 'w-2 h-1.5 bg-pure opacity-40 hover:opacity-80'} transition-all"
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
            ? `<a data-reel href="${item.videoUrl}" target="_blank" rel="noopener noreferrer" class="px-3.5 py-2 border hairline-strong text-pure font-mono text-[12.5px] uppercase tracking-widest hover:border-accent hover:text-accent transition-colors">WATCH GAMEPLAY ▶</a>`
            : '',
          item.repoUrl
            ? `<a href="${item.repoUrl}" target="_blank" rel="noopener noreferrer" class="px-3.5 py-2 border hairline text-silver font-mono text-[12.5px] uppercase tracking-widest hover:border-pure hover:text-pure transition-colors">SOURCE ↗</a>`
            : '',
        ]
          .filter(Boolean)
          .join('');

        return `
          <article id="${item.id}" data-indie-id="${item.id}" class="spotlight-card border hairline bg-surface p-6 sm:p-8 crosshair-box">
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

                  <a href="#sandbox" data-demo="${item.demo}" class="inline-block mt-5 px-4 py-3 bg-pure text-void hover:bg-accent font-mono text-xs uppercase tracking-wider">${item.demoLabel} ↗</a>
                  <details class="mt-5">
                    <summary class="cursor-pointer text-chalk hover:text-accent font-mono text-sm">Gameplay &amp; engineering notes</summary>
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
                  </details>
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

    const list = filter === 'ALL' ? projects : projects.filter((p) => p.filters.includes(filter));

    projectsGrid.innerHTML = list
      .map((p) => {
        return `
          <article
            role="button"
            tabindex="0"
            data-project-id="${p.id}"
            onclick="openProjectModal(${p.id})"
            onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();openProjectModal(${p.id});}"
            class="spotlight-card group cursor-pointer border-r border-b hairline bg-surface hover:bg-surfaceElevated transition-colors duration-200 flex flex-col justify-between p-6 sm:p-7"
          >
            <div>
              <div class="flex items-center justify-between font-mono text-[12.5px] tracking-widest uppercase mb-4">
                <span class="text-accent font-semibold">${p.index}</span>
                <span class="text-muted">${p.category}</span>
              </div>

              ${p.landscape
            ? `<div class="relative h-28 mb-5 overflow-hidden border hairline"><img loading="lazy" src="${p.media[0].preview && !matchMedia('(prefers-reduced-motion: reduce)').matches ? p.media[0].preview : p.media[0].src}" alt="${p.media[0].caption}" class="w-full h-full object-cover">${mediaBadge(p.media[0])}</div>`
            : p.media
            ? `<div class="h-28 mb-5 border hairline bg-void/90 grid grid-cols-4 gap-1 overflow-hidden p-1">
                ${p.media.slice(0, 4).map((m) => `<div class="relative"><img src="${m.src}" alt="${m.caption}" loading="lazy" class="w-full h-full object-cover" />${mediaBadge(m, 'bottom-1 left-1')}</div>`).join('')}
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
                <span>VIEW CASE STUDY</span>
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
    const filter = btn.dataset.filter;
    const count = projects.filter((p) => filter === 'ALL' || p.filters.includes(filter)).length;
    btn.textContent = btn.textContent.replace(/\(\d+\)/, '(' + String(count).padStart(2, '0') + ')');
    btn.addEventListener('click', () => {
      const selected = btn.getAttribute('data-filter');
      setFilterTabUI(selected);
      renderProjects(selected);
    });
  });

  renderProjects('ALL');
  renderIndieShowcase();

  // Only attach the recording after an explicit play request.
  const reel = document.getElementById('reel');
  const player = reel.querySelector('video');
  document.querySelectorAll('[data-reel]').forEach((link) => {
    link.addEventListener('click', (event) => {
      if (!reel.showModal || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const game = indieProjects.find((item) => item.videoUrl === link.getAttribute('href'));
      if (!game) return;
      event.preventDefault();
      document.getElementById('reelTitle').textContent = game.title;
      player.poster = game.screenshots[0].src;
      player.src = link.href;
      reel.showModal();
      player.play().catch(() => {}); // Native controls remain available.
    });
  });
  reel.addEventListener('close', () => {
    player.removeAttribute('src');
    player.load();
  });

  // ==================== 4. TECHNICAL CASE STUDY MODAL ====================
  const modal = document.getElementById('projectModal');
  const closeModalBtn = document.getElementById('closeModalBtn');
  const modalPrevBtn = document.getElementById('modalPrevBtn');
  const modalNextBtn = document.getElementById('modalNextBtn');
  let currentModalProjectId = null;

  // Corner icon telling clips from stills; the full name slides out on hover.
  function mediaBadge(m, pos = 'top-1.5 left-1.5') {
    const MEDIA_ICONS = {
      video: '<path d="M4 2.5v11l9-5.5z" fill="currentColor"/>',
      shot: '<rect x="1.5" y="2.5" width="13" height="11" stroke="currentColor" stroke-width="1.5" fill="none"/><circle cx="5.5" cy="6" r="1.3" fill="currentColor"/><path d="M2 13l4-4.5 3 3 2-2 3.5 3.5z" fill="currentColor"/>',
    };
    const [icon, label, look] = m.video
      ? [MEDIA_ICONS.video, 'Video', 'bg-accent text-void']
      : [MEDIA_ICONS.shot, 'Screenshot', 'bg-void text-pure border hairline'];
    return `<span class="group/badge absolute ${pos} z-10 inline-flex items-center p-1 ${look} font-mono text-[11px] font-bold uppercase tracking-wider">
      <svg viewBox="0 0 16 16" class="w-3 h-3 shrink-0" aria-hidden="true">${icon}</svg>
      <span class="max-w-0 overflow-hidden whitespace-nowrap transition-all duration-200 group-hover/badge:max-w-[7rem] group-hover/badge:ml-1">${label}</span>
    </span>`;
  }

  function openProjectModal(id) {
    const p = projects.find((item) => item.id === id);
    if (!p || !modal) return;
    currentModalProjectId = id;

    document.getElementById('modalIndex').textContent = `ARCHIVE // ${p.index}`;
    document.getElementById('modalCategory').textContent = p.category;
    const diagram = document.getElementById('modalSvgContainer');
    diagram.style.display = p.svg ? '' : 'none';
    diagram.innerHTML = p.svg || '';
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
    const gallery = document.getElementById('modalMedia');
    gallery.classList.toggle('landscape', !!p.landscape);
    const autoplay = matchMedia('(prefers-reduced-motion: reduce)').matches ? '' : 'autoplay';
    gallery.innerHTML = (p.media || [])
      .map(
        (m) => `
        <figure class="relative border hairline bg-void">
          ${mediaBadge(m)}
          ${m.video
            ? `<video src="${m.video}" poster="${m.src}" ${autoplay} controls muted loop playsinline preload="metadata" aria-label="${m.caption}" class="w-full aspect-[3/4] object-cover"></video>`
            : `<a href="${m.src}" target="_blank" rel="noopener"><img src="${m.src}" alt="${m.caption}" loading="lazy" class="w-full aspect-[3/4] object-cover" /></a>`}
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
    { group: 'NAVIGATE', label: '02. Game & AI Solutions (Hire for a project)', hint: '#solutions', action: () => scrollToSection('#solutions') },
    { group: 'NAVIGATE', label: '03. Selected Projects', hint: '#work', action: () => scrollToSection('#work') },
    { group: 'NAVIGATE', label: '01. ★ My Games (Original IP)', hint: 'GAMES', action: () => openIndieTab() },
    { group: 'NAVIGATE', label: '04. Engine Lab (Seed Swarm, Tidy Placement)', hint: '#sandbox', action: () => scrollToSection('#sandbox') },
    { group: 'NAVIGATE', label: '05. Experience Timeline', hint: '#experience', action: () => scrollToSection('#experience') },
    { group: 'NAVIGATE', label: '06. Education & Certification', hint: '#credentials', action: () => scrollToSection('#credentials') },
    { group: 'NAVIGATE', label: '07. Contact & Résumé', hint: '#contact', action: () => scrollToSection('#contact') },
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
          class="cmd-item w-full px-4 py-3 flex items-center justify-between gap-4 text-left transition-colors ${i === cmdActiveIndex ? 'bg-surfaceElevated text-pure' : 'text-chalk hover:bg-surfaceElevated'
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
      '• 7+ years in game development | 40+ shipped mobile titles',
      '• Gameplay programming, simulation and developer tools',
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

  // Links like "Discuss a project" pre-fill the form subject (only if the visitor hasn't typed one).
  document.querySelectorAll('a[data-subject]').forEach((a) => a.addEventListener('click', () => {
    const field = document.getElementById('senderSubject');
    if (field && !field.value.trim()) field.value = a.dataset.subject;
  }));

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
  const sections = ['games', 'solutions', 'work', 'sandbox', 'experience', 'credentials', 'contact']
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
    const heroSection = document.getElementById('heroSection');
    if (!canvas || !heroSection) return;

    const ctx = canvas.getContext('2d');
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

    }

    resize();
    requestAnimationFrame(render);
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
        t.tabIndex = on ? 0 : -1;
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
    tabs.forEach((tab, index) => {
      const id = tab.dataset.labTab;
      tab.id = id + 'Tab';
      tab.setAttribute('aria-controls', id);
      document.getElementById(id).setAttribute('aria-labelledby', tab.id);
      tab.addEventListener('click', () => selectLabTab(id));
      tab.addEventListener('keydown', (event) => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 :
          (index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
        tabs[next].focus();
        selectLabTab(tabs[next].dataset.labTab);
      });
    });
    document.querySelectorAll('[data-demo]').forEach((link) => {
      link.addEventListener('click', () => selectLabTab(link.dataset.demo));
    });
    selectLabTab('labSeed');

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

    // --- Demo 01: Seed Swarm ---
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
      const timeline = document.getElementById('seedTime');
      const clock = document.getElementById('seedClock');
      const playback = document.getElementById('seedPlayback');
      const hz = 30;
      const frames = [];
      let cursor = 0, paused = false, lastTick = 0;

      // Keep snapshots independent so planting in the past can fork the run.
      function record() {
        frames.push({ tiles: tiles.map(row => row.slice()), seeds: seeds.map(s => ({ ...s })), broken, deepest, coreHp });
        if (frames.length > hz * 8 + 1) frames.shift();
        cursor = frames.length - 1;
      }

      function seek(index) {
        cursor = index;
        const frame = frames[cursor];
        tiles = frame.tiles.map(row => row.slice());
        seeds = frame.seeds.map(s => ({ ...s }));
        ({ broken, deepest, coreHp } = frame);
        draw();
      }

      timeline.addEventListener('input', () => {
        paused = true;
        seek(timeline.valueAsNumber);
      });
      playback.addEventListener('click', () => {
        if (finished()) {
          paused = false;
          seek(0);
        } else {
          paused = !paused;
          draw();
        }
      });
      function finished() {
        return cursor === frames.length - 1 && (!seeds.length || !coreHp);
      }

      function newPlanet() {
        tiles = SEGS.map((n, k) => Array.from({ length: n }, () => 2 + k));
        seeds = [];
        broken = 0;
        deepest = 0;
        coreHp = 30;
        frames.length = 0;
        paused = false;
        for (let i = 0; i < 10; i++) plant(i * Math.PI / 5);
        record();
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
        timeline.max = frames.length - 1;
        timeline.value = cursor;
        clock.value = (cursor / hz).toFixed(1) + ' s';
        playback.textContent = finished() ? 'Replay' : paused ? 'Resume' : 'Pause';
        const { w, h } = size;
        if (!w || !h) return;
        const cx = w / 2, cy = h / 2;
        const R = Math.min(w, h) * 0.42;
        const t = (R * 0.78) / RINGS;
        const acc = accentColor();
        ctx.clearRect(0, 0, w, h);
        const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.25);
        glow.addColorStop(0, acc);
        glow.addColorStop(1, 'transparent');
        ctx.globalAlpha = coreHp ? 0.33 : 0.7;
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, w, h);
        ctx.globalAlpha = 1;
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
              ctx.fillStyle = `rgba(255,255,255,${0.04 + (0.08 + k * 0.045) * (hp / maxHp)})`;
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
        ctx.fillStyle = coreHp ? '#fff' : '#111';
        ctx.textAlign = 'center';
        ctx.font = 'bold 13px monospace';
        ctx.fillText(coreHp ? coreHp + ' HP' : 'CLEAR', cx, cy + 4);
        ctx.shadowColor = acc;
        ctx.shadowBlur = 8;
        ctx.fillStyle = '#fff';
        for (const s of seeds) {
          const r = s.k >= RINGS ? coreR + 2 : R - s.k * t - t / 2;
          ctx.beginPath();
          ctx.arc(cx + Math.cos(s.a) * r, cy + Math.sin(s.a) * r, 3, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.shadowBlur = 0;
        els[0].textContent = String(seeds.length);
        els[1].textContent = String(broken);
        els[2].textContent = `${deepest} / ${RINGS}`;
        els[3].textContent = coreHp > 0 ? `${coreHp} HP` : 'CRACKED';
      }

      function addSeeds(count, angle) {
        if (!coreHp) newPlanet();
        frames.length = cursor + 1;
        frames.pop(); // Planting changes this tick without advancing the clock.
        for (let i = 0; i < count; i++) plant(angle + i * 0.04);
        paused = false;
        record();
        draw();
      }
      canvas.addEventListener('pointerdown', (e) => {
        const p = localPos(canvas, e);
        const R = Math.min(size.w, size.h) * 0.42;
        const dx = p.x - size.w / 2, dy = p.y - size.h / 2;
        if (Math.hypot(dx, dy) <= R + 24) addSeeds(1, Math.atan2(dy, dx));
      });
      document.getElementById('seedPlantBtn')?.addEventListener('click', () => {
        addSeeds(5, Math.random() * Math.PI * 2);
      });
      document.getElementById('seedResetBtn').addEventListener('click', () => { newPlanet(); draw(); });
      function resizePlanet() {
        if (canvas.offsetWidth) {
          size = fitCanvas(canvas, ctx);
          draw();
        }
      }
      window.addEventListener('resize', resizePlanet);

      newPlanet();
      resizePlanet();
      new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
      function loop(now) {
        requestAnimationFrame(loop);
        if (!sectionVisible || !canvas.offsetWidth || paused || finished()) {
          lastTick = now;
          return;
        }
        if (now - lastTick < 1000 / hz) return;
        lastTick = Math.max(lastTick + 1000 / hz, now - 1000 / hz);
        if (cursor < frames.length - 1) return seek(cursor + 1);
        step();
        record();
        draw();
      }
      requestAnimationFrame(loop);
    })();

    // --- Demo 02: Tidy Placement ---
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
            showToast(`RESERVED FOR THE ${s.kind.toUpperCase()}`);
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

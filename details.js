(() => {
  'use strict';
  const mount = document.getElementById('details');
  if (!mount) return;

  const scenes = [
    {
      id: 'headwear', label: 'Headwear', preview: 'assets/hats-large.webp',
      title: 'Soul,<br><em>sewn in.</em>',
      intro: 'A signature you can see in every stitch.',
      alt: 'Three Kool Skool caps on red velvet theater seats, with embroidered script and a scarlet patch.',
      details: [
        { name: 'The stitched script', copy: 'Raised red lettering across an ivory trucker.', x: 32, y: 24, zoom: 2.65 },
        { name: 'The scarlet patch', copy: 'Big ivory letters. A stitched edge. All attitude.', x: 49, y: 57, zoom: 2.25 },
        { name: 'The quiet signature', copy: 'Small ivory script on a washed black cap.', x: 74, y: 14, zoom: 2.85 }
      ]
    },
    {
      id: 'guitar', label: 'Guitar & picks', preview: 'assets/guitar-large.webp',
      title: 'Turn up<br><em>the red.</em>',
      intro: 'From the first pick to the last wah.',
      alt: 'A red Kool Skool guitar and matching wah pedal with three custom guitar picks in the foreground.',
      details: [
        { name: 'The guitar signature', copy: 'Ivory script across a deep red finish.', x: 49, y: 55, zoom: 2.3 },
        { name: 'The wah pedal', copy: 'Red underfoot. Black grip up top.', x: 76, y: 65, zoom: 3.1 },
        { name: 'The picks', copy: 'Two wordmarks and a nod to the pedal grille.', x: 49, y: 83, zoom: 2.3 }
      ]
    },
    {
      id: 'drums', label: 'Drums', preview: 'assets/drums-large.webp',
      title: 'Leave a<br><em>big impression.</em>',
      intro: 'The whole kit carries the name.',
      alt: 'A red Kool Skool drum kit with a large ivory bass drum head, gold badges, and branded drumsticks.',
      details: [
        { name: 'The bass drum', copy: 'The full wordmark, right at the heart of the kit.', x: 49, y: 63, zoom: 2.05 },
        { name: 'The red shells', copy: 'A warm sparkle finish and small signature badges.', x: 49, y: 39, zoom: 2.5 },
        { name: 'The drumsticks', copy: 'A little Kool Skool on the smallest details, too.', x: 73, y: 46, zoom: 3.15 }
      ]
    }
  ];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const loadedMasters = new Set();
  const pendingMasters = new Map();
  let activeScene = scenes[0];
  let activeDetail = -1;
  let lightFrame = 0;
  let pointer = { x: 50, y: 40 };

  mount.innerHTML = `
    <div class="ds-inner">
      <header class="ds-heading">
        <div><span class="ds-eyebrow">The closer you look</span><h2>Inside the <em>details.</em></h2></div>
        <div class="ds-scenes" role="group" aria-label="Choose a detail scene">
          ${scenes.map((scene, index) => `<button type="button" data-detail-scene="${scene.id}" aria-pressed="${index === 0}">${scene.label}</button>`).join('')}
        </div>
      </header>
      <div class="ds-layout">
        <figure class="ds-figure">
          <div class="ds-canvas">
            <img class="ds-image" src="${activeScene.preview}" width="1120" height="1400" alt="${activeScene.alt}" loading="lazy" decoding="async">
            <div class="ds-light" aria-hidden="true"></div>
            <span class="ds-resolution" aria-hidden="true">Campaign concept</span>
          </div>
          <figcaption><span class="ds-view-label">Full composition</span><button type="button" class="ds-reset" disabled>Full view</button></figcaption>
        </figure>
        <div class="ds-story">
          <h3>${activeScene.title}</h3>
          <p class="ds-intro">${activeScene.intro}</p>
          <p class="ds-instruction">Choose a detail to move closer.</p>
          <div class="ds-focus-list" role="group" aria-label="Choose a detail to magnify"></div>
          <a class="ds-open" href="#campaign-${activeScene.id}">Open full artwork</a>
          <p class="ds-status sr-only" role="status" aria-live="polite"></p>
        </div>
      </div>
    </div>`;

  const canvas = mount.querySelector('.ds-canvas');
  const image = mount.querySelector('.ds-image');
  const focusList = mount.querySelector('.ds-focus-list');
  const headline = mount.querySelector('.ds-story h3');
  const intro = mount.querySelector('.ds-intro');
  const viewLabel = mount.querySelector('.ds-view-label');
  const resolution = mount.querySelector('.ds-resolution');
  const reset = mount.querySelector('.ds-reset');
  const open = mount.querySelector('.ds-open');
  const status = mount.querySelector('.ds-status');
  const sceneButtons = [...mount.querySelectorAll('[data-detail-scene]')];
  const clamp = (value, limit) => Math.max(-limit, Math.min(limit, value));

  function revealCanvas() {
    if (!window.matchMedia('(max-width: 760px)').matches) return;
    const bounds = canvas.getBoundingClientRect();
    const headerBottom = document.getElementById('header')?.getBoundingClientRect().bottom || 0;
    const safeTop = Math.max(0, headerBottom) + 16;
    const safeBottom = window.innerHeight - 16;
    const fits = bounds.height <= safeBottom - safeTop;
    const inView = fits
      ? bounds.top >= safeTop && bounds.bottom <= safeBottom
      : bounds.top >= safeTop && bounds.top <= safeTop + 32;
    if (inView) return;
    // Only deliberate detail actions move the page. Keep the initiating
    // control focused, and leave ordinary touch and wheel scrolling native.
    window.scrollTo({
      top: Math.max(0, window.scrollY + bounds.top - safeTop),
      behavior: reduceMotion.matches ? 'instant' : 'smooth'
    });
  }

  function renderDetails() {
    focusList.replaceChildren(...activeScene.details.map((detail, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'ds-focus';
      button.dataset.detailIndex = String(index);
      button.setAttribute('aria-pressed', 'false');
      const name = document.createElement('span');
      name.className = 'ds-focus-name';
      name.textContent = detail.name;
      const copy = document.createElement('span');
      copy.className = 'ds-focus-copy';
      copy.textContent = detail.copy;
      const indicator = document.createElement('span');
      indicator.className = 'ds-focus-indicator';
      indicator.setAttribute('aria-hidden', 'true');
      indicator.textContent = '+';
      button.append(name, copy, indicator);
      button.addEventListener('click', () => focusDetail(index));
      return button;
    }));
  }

  function loadMaster(scene) {
    const path = `assets/campaign/masters/${scene.id}.jpg`;
    if (loadedMasters.has(scene.id)) return Promise.resolve(path);
    if (pendingMasters.has(scene.id)) return pendingMasters.get(scene.id);
    const request = new Promise((resolve, reject) => {
      const master = new Image();
      master.onload = () => { loadedMasters.add(scene.id); resolve(path); };
      master.onerror = () => reject(new Error('Artwork could not load'));
      master.decoding = 'async';
      master.src = path;
    });
    pendingMasters.set(scene.id, request);
    request.then(() => pendingMasters.delete(scene.id), () => pendingMasters.delete(scene.id));
    return request;
  }

  function fullView(announce = true) {
    activeDetail = -1;
    image.style.transform = '';
    canvas.classList.remove('is-close');
    reset.disabled = true;
    focusList.querySelectorAll('button').forEach(button => button.setAttribute('aria-pressed', 'false'));
    viewLabel.textContent = 'Full composition';
    resolution.textContent = 'Campaign concept';
    if (announce) {
      status.textContent = `${activeScene.label}, full composition.`;
      revealCanvas();
    }
  }

  function focusDetail(index) {
    if (activeDetail === index) { fullView(); return; }
    activeDetail = index;
    const scene = activeScene;
    const detail = scene.details[index];
    const limit = (detail.zoom - 1) * 50;
    const x = clamp((50 - detail.x) * detail.zoom, limit);
    const y = clamp((50 - detail.y) * detail.zoom, limit);
    image.style.transform = `translate3d(${x}%, ${y}%, 0) scale(${detail.zoom})`;
    canvas.classList.add('is-close');
    reset.disabled = false;
    viewLabel.textContent = detail.name;
    resolution.textContent = loadedMasters.has(scene.id) ? '4K detail' : 'Detail view';
    focusList.querySelectorAll('button').forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.detailIndex) === index)));
    status.textContent = `${detail.name}. ${detail.copy}`;
    revealCanvas();
    loadMaster(scene).then(path => {
      if (activeScene.id !== scene.id || activeDetail < 0) return;
      image.src = path;
      resolution.textContent = '4K detail';
    }).catch(() => {
      if (activeScene.id === scene.id && activeDetail === index) status.textContent = `${detail.name}. The preview is available; full resolution could not load.`;
    });
  }

  function selectScene(scene) {
    if (activeScene.id === scene.id) return;
    activeScene = scene;
    fullView(false);
    image.src = loadedMasters.has(scene.id) ? `assets/campaign/masters/${scene.id}.jpg` : scene.preview;
    image.alt = scene.alt;
    headline.innerHTML = scene.title;
    intro.textContent = scene.intro;
    open.href = `#campaign-${scene.id}`;
    sceneButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.detailScene === scene.id)));
    renderDetails();
    status.textContent = `${scene.label}. Choose a detail to move closer.`;
  }

  sceneButtons.forEach(button => button.addEventListener('click', () => selectScene(scenes.find(scene => scene.id === button.dataset.detailScene))));
  reset.addEventListener('click', () => fullView());
  mount.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || activeDetail < 0 || !mount.contains(document.activeElement)) return;
    event.preventDefault();
    fullView();
  });
  canvas.addEventListener('pointermove', event => {
    if (reduceMotion.matches || event.pointerType !== 'mouse') return;
    const bounds = canvas.getBoundingClientRect();
    pointer = { x: (event.clientX - bounds.left) / bounds.width * 100, y: (event.clientY - bounds.top) / bounds.height * 100 };
    if (lightFrame) return;
    lightFrame = requestAnimationFrame(() => {
      canvas.style.setProperty('--ds-light-x', `${pointer.x}%`);
      canvas.style.setProperty('--ds-light-y', `${pointer.y}%`);
      lightFrame = 0;
    });
  }, { passive: true });
  renderDetails();
})();

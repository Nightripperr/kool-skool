(() => {
  'use strict';
  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const wide = window.matchMedia('(min-width: 1000px)');
  const header = document.getElementById('header');
  const menu = document.querySelector('.menu-toggle');
  const navigation = document.getElementById('navigation');
  const stage = document.getElementById('stage');
  const record = document.getElementById('record');
  const lookbook = document.getElementById('stagewear');
  const lookWindow = document.querySelector('.lookbook-window');
  const rail = document.querySelector('.lookbook-rail');
  const looks = [...document.querySelectorAll('.look')];
  const notes = document.getElementById('notes');
  const previousLook = document.getElementById('lookbook-prev');
  const nextLook = document.getElementById('lookbook-next');
  const clamp = (value, minimum = 0, maximum = 1) => Math.min(maximum, Math.max(minimum, value));
  let pinned = false;
  let travel = 0;
  let scrollRange = 0;
  let currentLook = 0;
  let nativeTargets = [];
  let ticking = false;

  function closeMenu() {
    menu.setAttribute('aria-expanded', 'false');
    navigation.classList.remove('open');
  }
  menu.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    menu.setAttribute('aria-expanded', String(open));
    navigation.classList.toggle('open', open);
  });
  navigation.addEventListener('click', event => { if (event.target.closest('a')) closeMenu(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') { closeMenu(); menu.focus(); } });
  document.addEventListener('click', event => { if (!header.contains(event.target)) closeMenu(); });

  function measure() {
    pinned = wide.matches && window.innerHeight >= 700 && !reduceMotion.matches;
    root.classList.toggle('scroll-experience', pinned);
    rail.style.transform = '';
    travel = Math.max(0, rail.scrollWidth - lookWindow.clientWidth);
    const railLeft = rail.getBoundingClientRect().left;
    nativeTargets = looks.map(card => {
      const bounds = card.getBoundingClientRect();
      return clamp(bounds.left - railLeft + bounds.width / 2 - lookWindow.clientWidth / 2, 0, travel);
    });
    scrollRange = travel * 1.1;
    lookbook.style.height = pinned ? `${window.innerHeight + scrollRange}px` : '';
    if (pinned) lookWindow.scrollLeft = 0;
    update();
  }
  function update() {
    ticking = false;
    const height = window.innerHeight;
    const y = window.scrollY;
    root.style.setProperty('--page-progress', clamp(y / Math.max(1, document.documentElement.scrollHeight - height)));
    header.classList.toggle('scrolled', y > 45);
    const heroProgress = clamp(-stage.getBoundingClientRect().top / Math.max(1, stage.offsetHeight - height));
    if (!reduceMotion.matches) {
      root.style.setProperty('--hero-progress', heroProgress);
      root.style.setProperty('--record-progress', clamp((height - record.getBoundingClientRect().top) / (height + record.offsetHeight)));
      root.style.setProperty('--notes-progress', clamp((height - notes.getBoundingClientRect().top) / (height + notes.offsetHeight)));
    }
    const progress = pinned ? clamp(-lookbook.getBoundingClientRect().top / Math.max(1, scrollRange)) : clamp(lookWindow.scrollLeft / Math.max(1, travel));
    root.style.setProperty('--look-progress', progress);
    if (pinned) rail.style.transform = `translate3d(${-progress * travel}px,0,0)`;
    if (pinned) {
      currentLook = Math.round(progress * (looks.length - 1));
      previousLook.disabled = progress < 0.015;
      nextLook.disabled = travel === 0 || progress > 0.985;
    } else {
      const position = clamp(lookWindow.scrollLeft, 0, travel);
      currentLook = nativeTargets.reduce((nearest, target, index) =>
        Math.abs(target - position) < Math.abs(nativeTargets[nearest] - position) ? index : nearest, 0);
      previousLook.disabled = position <= 1;
      nextLook.disabled = travel - position <= 1;
    }
    let activeId = '';
    [record, lookbook, notes].forEach(section => { if (section.getBoundingClientRect().top < height * .45) activeId = section.id; });
    navigation.querySelectorAll('a').forEach(link => {
      if (link.hash === `#${activeId}`) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  function scheduleUpdate() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  function showLook(index) {
    const nextIndex = clamp(index, 0, looks.length - 1);
    const proportion = nextIndex / (looks.length - 1);
    const behavior = reduceMotion.matches ? 'instant' : 'smooth';
    if (pinned) window.scrollTo({ top: window.scrollY + lookbook.getBoundingClientRect().top + proportion * scrollRange, behavior });
    else lookWindow.scrollTo({ left: nativeTargets[nextIndex], behavior });
  }
  function stepLook(direction) {
    if (pinned) return showLook(currentLook + direction);
    let index = currentLook + direction;
    // Several visible cards can share a clamped end position on wide screens.
    // Advance to the next distinct snap target instead of requesting that same position.
    const position = clamp(lookWindow.scrollLeft, 0, travel);
    while (index >= 0 && index < nativeTargets.length &&
      (direction > 0 ? nativeTargets[index] <= position + 1 : nativeTargets[index] >= position - 1)) index += direction;
    showLook(clamp(index, 0, looks.length - 1));
  }
  previousLook.addEventListener('click', () => stepLook(-1));
  nextLook.addEventListener('click', () => stepLook(1));
  rail.addEventListener('focusin', event => {
    const card = event.target.closest('.look');
    if (card && pinned) {
      const rect = card.getBoundingClientRect();
      if (rect.left < 0 || rect.right > window.innerWidth) showLook(looks.indexOf(card));
    }
  });
  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  lookWindow.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', measure, { passive: true });
  reduceMotion.addEventListener('change', measure);
  wide.addEventListener('change', measure);
  document.fonts.ready.then(measure);
  window.addEventListener('load', measure, { once: true });
  measure();

  if (window.matchMedia('(hover: hover)').matches) stage.addEventListener('pointermove', event => {
    if (reduceMotion.matches) return;
    root.style.setProperty('--spot-x', `${event.clientX / window.innerWidth * 100}%`);
    root.style.setProperty('--spot-y', `${event.clientY / window.innerHeight * 100}%`);
  }, { passive: true });

  const tracks = {
    girl: { title: 'My Girl', label: 'Watch My Girl', id: 'vNKbYl4hFVw', external: true },
    love: { title: 'You Can’t Buy My Love', label: 'Watch the video', id: '3DAnB2kenC4', external: false },
    album: { title: 'Kool Skool — Full album', label: 'Play the full album', id: 'FAB_eYTcP0Q', external: false }
  };
  const trackLink = document.getElementById('selected-track');
  const trackLabel = document.getElementById('selected-label');
  const trackNote = document.getElementById('selection-note');
  let selected = tracks.girl;
  let recordTurn = 0;
  document.querySelectorAll('.track-choice').forEach(button => button.addEventListener('click', () => {
    selected = tracks[button.dataset.track];
    document.querySelectorAll('.track-choice').forEach(option => {
      const active = option === button;
      option.classList.toggle('active', active);
      option.setAttribute('aria-pressed', String(active));
    });
    trackLink.href = `https://www.youtube.com/watch?v=${selected.id}`;
    trackLabel.textContent = selected.label;
    trackNote.textContent = selected.external ? 'Opens on YouTube' : 'Opens the player';
    trackLink.setAttribute('aria-label', `${selected.label}: ${selected.title}`);
    recordTurn += 90;
    root.style.setProperty('--record-turn', `${recordTurn}deg`);
  }));

  const player = document.getElementById('player');
  const screen = document.getElementById('screen');
  const direct = document.getElementById('direct');
  let playerOpener;
  const plainClick = event => event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
  trackLink.addEventListener('click', event => {
    if (selected.external || !plainClick(event) || typeof player.showModal !== 'function') return;
    event.preventDefault();
    playerOpener = event.currentTarget;
    document.getElementById('player-title').textContent = selected.title;
    direct.href = trackLink.href;
    const iframe = document.createElement('iframe');
    iframe.src = `https://www.youtube-nocookie.com/embed/${selected.id}?autoplay=1&rel=0`;
    iframe.title = selected.title;
    iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    iframe.allowFullscreen = true;
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';
    screen.replaceChildren(iframe);
    player.showModal();
  });
  document.getElementById('player-close').addEventListener('click', () => player.close());
  player.addEventListener('close', () => { screen.replaceChildren(); playerOpener?.focus({ preventScroll: true }); });

  const gallery = document.getElementById('gallery');
  const galleryLinks = [...document.querySelectorAll('[data-gallery]')];
  const galleryImage = document.getElementById('gallery-image');
  const galleryTitle = document.getElementById('gallery-title');
  const galleryCaption = document.getElementById('gallery-caption');
  const galleryCount = document.getElementById('gallery-count');
  let galleryIndex = 0;
  let galleryOpener;
  function setGallery(index) {
    galleryIndex = (index + galleryLinks.length) % galleryLinks.length;
    const link = galleryLinks[galleryIndex];
    galleryImage.src = link.href;
    galleryImage.alt = link.querySelector('img').alt;
    galleryTitle.textContent = link.dataset.caption;
    galleryCount.textContent = `${galleryIndex + 1} / ${galleryLinks.length}`;
    galleryCaption.textContent = `${link.dataset.caption}, image ${galleryIndex + 1} of ${galleryLinks.length}`;
  }
  if (typeof gallery.showModal === 'function') galleryLinks.forEach((link, index) => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (!plainClick(event)) return;
      event.preventDefault();
      galleryOpener = link;
      setGallery(index);
      gallery.showModal();
    });
  });
  document.getElementById('gallery-close').addEventListener('click', () => gallery.close());
  document.getElementById('gallery-prev').addEventListener('click', () => setGallery(galleryIndex - 1));
  document.getElementById('gallery-next').addEventListener('click', () => setGallery(galleryIndex + 1));
  gallery.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') { event.preventDefault(); setGallery(galleryIndex + (event.key === 'ArrowRight' ? 1 : -1)); }
  });
  let touchStart = null;
  galleryImage.addEventListener('touchstart', event => { touchStart = event.touches.length === 1 ? { x: event.touches[0].clientX, y: event.touches[0].clientY } : null; }, { passive: true });
  galleryImage.addEventListener('touchend', event => {
    if (!touchStart) return;
    const dx = event.changedTouches[0].clientX - touchStart.x;
    const dy = event.changedTouches[0].clientY - touchStart.y;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) setGallery(galleryIndex + (dx < 0 ? 1 : -1));
    touchStart = null;
  }, { passive: true });
  gallery.addEventListener('close', () => galleryOpener?.focus({ preventScroll: true }));
  [player, gallery].forEach(dialog => dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  }));
})();

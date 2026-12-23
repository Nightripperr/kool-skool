/* Kool Skool — scroll film, setlist menu, wah-pedal player, lookbook, contact, cursor.
   Needs gsap + ScrollTrigger + Lenis loaded first; degrades to a plain page without them. */
(() => {
  'use strict';

  /* ---------- site config ---------- */
  const CONTACT_NAME = 'Kool Skool';
  const CONTACT_EMAIL = 'koolskoolmusic@gmail.com';
  const LIVE_URL = 'https://koolskoolmusic.com/';
  // Quiet numbers for the band's private stats page: page views, where visitors came from and songs played, kept in
  // a small database (the Supabase project "kool-skool-plays"). Nothing personal is sent or kept. The key is a
  // publishable one, made to be public: it can only add an event and read the play count of each song.
  const STATS_API = 'https://rwqhoytrcguehzykgivy.supabase.co/rest/v1/rpc/';
  const STATS_KEY = 'sb_publishable_HMGv_4YOxNzOZ91iZBnszA_w604Qwsz';
  const TRACKS = {
    girl: { id: 'vNKbYl4hFVw', title: 'My Girl', note: 'Single, 1990', ratio: '4 / 3' },
    love: { id: '3DAnB2kenC4', title: 'You Can’t Buy My Love', note: 'Single, 1990', ratio: '16 / 9' },
    album: { id: 'FAB_eYTcP0Q', title: 'The 1990 album', note: '11 tracks, 50 minutes', ratio: '16 / 9' },
    // The local audio cuts share one player. Stop at the end of a preview.
    ntsg: { src: 'assets/ntsg-pre-release.mp3', title: 'NTSG', note: 'Pre-release', by: 'Cam Deezy & C Dizzle', dur: 237, ratio: '16 / 7', line: 'It’s bubbl’n.' },
    ucul: { src: 'assets/ucul-preview.mp3', title: 'UCUL', note: 'New single', by: 'Kool Skool', dur: 17, ratio: '16 / 7', line: '17-second preview', excerpt: true },
    chica: { src: 'assets/mi-chica-verse.mp3?v=2a4f0354', title: 'Mi Mujer', note: 'Bonus cut', by: 'Noah S.', dur: 96, ratio: '16 / 7', line: 'Third verse', excerpt: true }
  };
  const DETAILS = {
    sweats: [
      { name: 'The jacket art', copy: 'The record sleeve, printed on washed cotton.', x: 45, y: 36, zoom: 2.2 },
      { name: 'The socks', copy: 'Knit wordmark at the cuff.', x: 27, y: 77, zoom: 2.7 },
      { name: 'The hem script', copy: 'Small ivory script on the sweatpants.', x: 79, y: 60, zoom: 2.8 }
    ],
    tees: [
      { name: 'The jacket tee', copy: 'Sleeve art across washed black.', x: 30, y: 40, zoom: 2.2 },
      { name: 'The pedal ringer', copy: 'The loafer on the wah, on ivory.', x: 66, y: 44, zoom: 2.4 }
    ],
    hats: [
      { name: 'The stitched script', copy: 'Raised red lettering across an ivory trucker.', x: 32, y: 24, zoom: 2.65 },
      { name: 'The scarlet patch', copy: 'Big ivory letters and a stitched edge.', x: 49, y: 57, zoom: 2.25 },
      { name: 'The quiet signature', copy: 'Small ivory script on a washed black cap.', x: 74, y: 14, zoom: 2.85 }
    ],
    guitar: [
      { name: 'The guitar signature', copy: 'Ivory script across a deep red finish.', x: 49, y: 55, zoom: 2.3 },
      { name: 'The wah pedal', copy: 'Red underfoot, black grip up top.', x: 76, y: 65, zoom: 3.1 },
      { name: 'The picks', copy: 'Two wordmarks and a nod to the pedal grille.', x: 49, y: 83, zoom: 2.3 }
    ],
    drums: [
      { name: 'The bass drum', copy: 'The Kool Skool mark on a cream head.', x: 48, y: 70, zoom: 1.8 },
      { name: 'The red sparkle', copy: 'One rack tom, one floor tom and a matching kick.', x: 39, y: 46, zoom: 2 },
      { name: 'The cymbals', copy: 'A ride above the floor tom, a crash and a pair of hi-hats.', x: 50, y: 30, zoom: 1.1 },
      { name: 'The drumsticks', copy: 'Kool Skool script and red grips on the pearl snare.', detail: 'assets/img/drums-sticks.webp?v=6a342140' }
    ]
  };

  const root = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hasGsap = typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined';
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const plainClick = e => e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
  const fmt = s => { s = Math.max(0, Math.floor(s || 0)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

  /* ---------- quiet numbers ----------
     One line to the database when the page opens and when a song has really played. Left out: the preview inside
     Claude, automated browsers, and any device that has opened the site once with ?nostats in the address. */
  let statsOff = !!window.KS_NO_EMBED || !window.fetch || navigator.webdriver;
  try {
    if (/[?&]nostats\b/.test(location.search)) localStorage.setItem('ks-nostats', '1');
    if (localStorage.getItem('ks-nostats')) statsOff = true;
  } catch (e) { /* storage blocked: carry on counting */ }
  function logEvent(kind, more) {
    if (statsOff) return;
    try {
      fetch(STATS_API + 'log_event', { method: 'POST', keepalive: true, headers: { apikey: STATS_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ p_kind: kind }, more)) }).catch(() => {});
    } catch (e) { /* never in the way of the page */ }
  }
  function visitSource() {                                // where this visitor came from, in plain words
    const q = new URLSearchParams(location.search), tagged = q.get('utm_source') || q.get('ref');
    if (tagged) return tagged.slice(0, 40);
    let host = '';
    try { host = new URL(document.referrer).hostname.replace(/^www\./, ''); } catch (e) { /* no referrer */ }
    if (!host || host === location.hostname.replace(/^www\./, '')) return 'Direct';
    const known = [[/(^|\.)google\./, 'Google'], [/facebook\.|(^|\.)fb\.(me|com)$/, 'Facebook'], [/instagram\./, 'Instagram'], [/youtube\.|youtu\.be/, 'YouTube'],
      [/(^|\.)t\.co$|twitter\.|(^|\.)x\.com$/, 'X'], [/tiktok\./, 'TikTok'], [/(^|\.)bing\./, 'Bing'], [/duckduckgo\./, 'DuckDuckGo'], [/yahoo\./, 'Yahoo'],
      [/linkedin\.|lnkd\.in/, 'LinkedIn'], [/reddit\./, 'Reddit'], [/chatgpt\.|openai\./, 'ChatGPT'], [/perplexity\./, 'Perplexity'], [/claude\.ai$/, 'Claude'],
      [/gemini\.google\./, 'Gemini'], [/copilot\.microsoft\./, 'Copilot']];
    const hit = known.find(([re]) => re.test(host));
    return hit ? hit[1] : host.slice(0, 40);
  }
  {
    let fresh = true;
    try { fresh = !sessionStorage.getItem('ks-visit'); sessionStorage.setItem('ks-visit', '1'); } catch (e) { /* private window: each view is a visit */ }
    const touch = matchMedia('(pointer: coarse)').matches, narrow = Math.min(screen.width, screen.height) < 600;
    logEvent('view', { p_source: visitSource(), p_device: touch ? (narrow ? 'Phone' : 'Tablet') : 'Computer', p_new_visit: fresh });
  }

  const pill = $('#pill');
  const pillToggle = $('#pill-toggle');
  const pillLinks = $('#pill-links');
  const pillWrap = $('#pill-wrap');
  const pillPlay = $('#pill-play');
  const pillBrandImg = $('#pill-brand img');

  if (hasGsap) { root.classList.add('js'); gsap.registerPlugin(ScrollTrigger); }

  /* ---------- scrolling ----------
     A trackpad already glides, so its scrolling is left to the browser: nothing sits between the fingers and the
     page. Only a notched mouse wheel is eased, and lightly. */
  let lenis = null;
  if (hasGsap && typeof Lenis !== 'undefined' && !reduce) {
    let glide = false, lastWheel = 0;
    lenis = new Lenis({
      lerp: 0.12, smoothWheel: true, syncTouch: false, wheelMultiplier: 1,
      virtualScroll: ({ event: e }) => {
        if (!e || e.type !== 'wheel' || e.ctrlKey) return true;
        const now = performance.now();
        // one call per gesture: a trackpad or Magic Mouse sends whole-pixel deltas, with wheelDelta exactly three times them
        if (now - lastWheel > 160) glide = e.deltaMode === 0 && (!e.wheelDeltaY || e.wheelDeltaY === -3 * e.deltaY);
        lastWheel = now;
        if (!glide || lenis.isStopped) return true;
        if (lenis.isScrolling === 'smooth') lenis.reset();   // a wheel glide still running hands over to the fingers
        return false;                                         // the browser scrolls; Lenis only follows along
      }
    });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis && lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  // Frame heartbeat. The glide and the pick cursor both ride the frame loop. If frames stop arriving while the page is
  // on screen (an embedded preview being throttled, a busy host app), hand the scroll and the pointer back to the
  // browser so the page can never sit there locked.
  let lastFrame = performance.now();
  if (hasGsap) gsap.ticker.add(() => { lastFrame = performance.now(); });
  const framesStalled = () => !document.hidden && performance.now() - lastFrame > 400;
  let stallTimer = 0;
  if (lenis) window.addEventListener('wheel', () => {
    if (!lenis || stallTimer || !framesStalled()) return;
    stallTimer = setTimeout(() => {
      stallTimer = 0;
      if (!lenis || !framesStalled()) return;
      lenis.destroy(); lenis = null;
      window.addEventListener('scroll', onScroll, { passive: true });
    }, 250);
  }, { passive: true, capture: true });
  const navClear = () => parseFloat(getComputedStyle(root).getPropertyValue('--nav-clear')) || 20;
  const scrollTo = (target, opts = {}) => {
    if (lenis) lenis.scrollTo(target, { duration: 1.4, easing: t => 1 - Math.pow(1 - t, 4), offset: typeof target === 'number' ? 0 : -navClear(), ...opts });
    else if (typeof target === 'number') window.scrollTo({ top: target, behavior: reduce ? 'auto' : 'smooth' });
    else target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  };

  /* ---------- anchors: a red wipe crosses the screen while the page jumps underneath ---------- */
  const wipe = $('#wipe');
  let wiping = false;
  function travel(target) {
    if (!hasGsap || reduce || !wipe || wiping) { scrollTo(target); return; }
    wiping = true;
    lenis && lenis.stop();
    const mark = $('.wipe-mark', wipe);
    gsap.timeline({ onComplete: () => { wiping = false; } })
      .set(wipe, { clipPath: 'polygon(0 0, 0 0, 0 100%, 0 100%)', visibility: 'visible' })
      .set(mark, { opacity: 0, scale: 0.9 })
      .to(wipe, { clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)', duration: 0.5, ease: 'power3.inOut' })
      .to(mark, { opacity: 1, scale: 1, duration: 0.35, ease: 'power2.out' }, 0.25)
      .add(() => {
        ScrollTrigger.refresh();
        const y = typeof target === 'number' ? target : target.getBoundingClientRect().top + window.scrollY - navClear();
        if (lenis) lenis.scrollTo(y, { immediate: true, force: true }); else window.scrollTo(0, y);
        ScrollTrigger.update();
        onScroll();
      }, 0.55)
      .to(mark, { opacity: 0, scale: 1.05, duration: 0.3, ease: 'power2.in' }, 0.8)
      .to(wipe, { clipPath: 'polygon(100% 0, 100% 0, 100% 100%, 100% 100%)', duration: 0.55, ease: 'power3.inOut' }, 0.85)
      .set(wipe, { visibility: 'hidden' })
      .add(() => { lenis && lenis.start(); });
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || !plainClick(e)) return;
    const id = a.getAttribute('href').slice(1);
    const target = id === 'stage' ? 0 : document.getElementById(id);
    if (target === null) return;
    e.preventDefault();
    setOpen(false);
    travel(target);
  });

  /* ---------- the menu: a glass pill that opens into the setlist ---------- */
  const pillBar = pill && $('.pill-bar', pill);
  const peeks = $$('.set-peek img');
  const showPeek = key => peeks.forEach(img => img.classList.toggle('is-on', img.dataset.peek === key));
  let open = false, openY = 0;
  function setOpen(next) {
    if (!pill || open === next) return;
    open = next;
    pill.classList.toggle('is-open', open);
    pillToggle.setAttribute('aria-expanded', String(open));
    pillToggle.setAttribute('aria-label', open ? 'Close the menu' : 'Open the menu');
    if (pillWrap) pillWrap.inert = !open;
    if (open) {
      openY = window.scrollY;
      const here = $('a[aria-current]', pillLinks);
      showPeek(here ? here.dataset.peek : 'stage');   // the picture starts on where you are
    }
  }
  if (pill) {
    if (pillWrap) pillWrap.inert = true;
    pillToggle.addEventListener('click', e => { e.stopPropagation(); setOpen(!open); });
    document.addEventListener('click', e => { if (open && !pill.contains(e.target)) setOpen(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && open) { setOpen(false); pillToggle.focus(); } });
    const peekFrom = e => { const a = e.target.closest && e.target.closest('a[data-peek]'); if (a) showPeek(a.dataset.peek); };
    pillLinks.addEventListener('pointerover', peekFrom);
    pillLinks.addEventListener('focusin', peekFrom);
    pill.addEventListener('focusout', e => { if (open && e.relatedTarget && !pill.contains(e.relatedTarget)) setOpen(false); });
    // closed, the pill is exactly as wide as its bar; the width is set in pixels so that it can spring open
    const fitBar = () => {
      const cs = getComputedStyle(pillBar);
      let w = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) + 2;
      Array.from(pillBar.children).forEach((el, i) => {
        w += el.offsetWidth + (i ? parseFloat(cs.columnGap) || 0 : 0) + (parseFloat(getComputedStyle(el).marginLeft) || 0);
      });
      pill.style.setProperty('--bar-w', `${Math.ceil(w)}px`);
    };
    fitBar();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitBar);
    window.addEventListener('resize', fitBar);
  }

  let currentSection = '';
  function setNow(id) {
    if (id === currentSection || !pillLinks) return;
    currentSection = id;
    $$('a[data-section]', pillLinks).forEach(a => {
      const active = a.dataset.section === id || (id === 'end' && a.dataset.section === 'stage');
      if (active) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
    });
  }

  /* ---------- page progress, section tracking, scroll velocity ---------- */
  const sectionEls = ['stage', 'record', 'stagewear', 'notes', 'next', 'lab', 'end'].map(id => document.getElementById(id)).filter(Boolean);
  let lastY = window.scrollY, rawVel = 0, vel = 0;
  function onScroll() {
    const y = window.scrollY;
    rawVel = y - lastY; lastY = y;
    const max = Math.max(1, root.scrollHeight - innerHeight);
    if (pill) pill.style.setProperty('--progress', clamp(y / max).toFixed(4));
    if (open && Math.abs(y - openY) > 140) setOpen(false);   // the menu gets out of the way once the page moves on
    const line = innerHeight * 0.45;
    let active = 'stage';
    sectionEls.forEach(s => { if (s.getBoundingClientRect().top <= line) active = s.id; });
    setNow(active);
  }
  if (lenis) lenis.on('scroll', onScroll); else window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- liquid fill buttons remember where the pointer came in ---------- */
  document.addEventListener('pointerenter', e => {
    const b = e.target.closest && e.target.closest('.btn-red');
    if (!b) return;
    const r = b.getBoundingClientRect();
    b.style.setProperty('--x', `${((e.clientX - r.left) / r.width * 100).toFixed(1)}%`);
    b.style.setProperty('--y', `${((e.clientY - r.top) / r.height * 100).toFixed(1)}%`);
  }, true);

  /* ---------- dialogs ---------- */
  let opener = null;
  function openDialog(d, from) {
    if (!d || typeof d.showModal !== 'function') return false;
    opener = from || document.activeElement;
    d.showModal();
    lenis && lenis.stop();
    root.classList.add('dialog-open');
    cursorRelease();
    return true;
  }
  function closeDialog(d) { d && d.open && d.close(); }
  $$('dialog').forEach(d => {
    d.addEventListener('close', () => {
      lenis && lenis.start();
      root.classList.remove('dialog-open');
      opener && opener.focus && opener.focus({ preventScroll: true });
    });
    d.addEventListener('click', e => {
      if (e.target !== d) return;
      const r = d.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) closeDialog(d);
    });
  });

  /* ================================================================== */
  /* The player: an amp with a wah pedal, fed by the YouTube player API  */
  /* ================================================================== */
  const amp = $('#amp');
  const ampPlay = $('#amp-play'), ampTitle = $('#amp-title'), ampSub = $('#amp-sub'), ampKicker = $('#amp-kicker');
  const ampCur = $('#amp-cur'), ampDur = $('#amp-dur'), ampScrub = $('#amp-scrub'), ampNote = $('#amp-note'), ampDirect = $('#amp-direct');
  const ampList = $('#amp-list'), ampDock = $('#amp-dock');
  let yt = null, ytState = 'idle', current = 'girl', playing = false, wantPlay = false, clock = null, sound = null;
  const isSound = () => !!TRACKS[current].src;          // true while the pre-release (a sound file) is the song on the amp
  const story = $('#story'), storyLinks = $$('.lab-cut');
  const storyVid = story ? $('.story-video', story) : null, storyFrame = story ? $('.story-frame', story) : null;
  const storySound = story ? $('.story-sound', story) : null, storyBar = story ? $('.story-bar i', story) : null;
  function storyState() {                               // the story's sound button says what it is doing
    if (!storyVid) return;
    story.classList.toggle('is-muted', storyVid.muted);
    storySound.setAttribute('aria-pressed', String(!storyVid.muted));
    storySound.lastElementChild.textContent = storyVid.muted ? 'Sound off' : 'Sound on';
  }
  function quietStory() { if (storyVid && !storyVid.muted) { storyVid.muted = true; storyState(); } }
  let heard = 0, lastAt = 0, counted = false;           // seconds of the song on the amp really played, and whether this play is counted
  const tallies = $$('[data-tally]');                   // the play counter on each song in the list
  const noEmbed = !!window.KS_NO_EMBED;

  /* Keep the audio in the main document, where the footer click can start it on iOS. */
  const stageDoor = $('.stage-door');
  if (stageDoor && !noEmbed && window.createStageAudio && typeof HTMLDialogElement !== 'undefined') {
    const audio = window.createStageAudio();
    const view = document.createElement('dialog');
    view.className = 'stage-door-view';
    view.setAttribute('aria-label', 'Stage door');
    document.body.append(view);
    const homeTitle = document.title;
    const exit = () => history.back();
    let doorKeyed = false;                              // the door was last opened from the keyboard, not with a tap or a click

    function showStageDoor() {
      const frame = document.createElement('iframe');
      frame.title = 'Kool Skool stage door';
      frame.src = stageDoor.href;
      frame.stageDoor = { audio, exit, setTitle: title => { document.title = title; } };
      view.append(frame);
      document.title = 'Stage Door — Kool Skool';
      view.showModal();
    }

    stageDoor.addEventListener('click', e => {
      if (!plainClick(e) || view.open) return;
      e.preventDefault();
      doorKeyed = e.detail === 0;
      wantPlay = false;
      if (yt && ytState === 'ready') { try { yt.pauseVideo(); } catch (err) { /* player gone */ } }
      if (sound) sound.pause();
      audio.play();
      history.pushState({ stageDoor: true }, '', stageDoor.href);
      showStageDoor();
    });
    view.addEventListener('cancel', e => { e.preventDefault(); exit(); });
    addEventListener('popstate', e => {
      if (e.state && e.state.stageDoor) {
        if (!view.open) showStageDoor();
      } else if (view.open) {
        view.close();
        view.replaceChildren();
        audio.mixer.pause();
        audio.mixer.currentTime = 0;
        audio.outside();
        document.title = homeTitle;
        /* Only a keyboard visitor is put back on the door. After a tap or a click it is left without the focus: Safari
           shows the keyboard outline on any focus a script sets, and that drew a gold ring round the hidden door. */
        if (doorKeyed) stageDoor.focus({ preventScroll: true }); else stageDoor.blur();
      }
    });
    addEventListener('pagehide', () => audio.mixer.pause());
  }

  function setCurrent(key) {
    const fromSound = isSound();
    current = key;
    const t = TRACKS[key];
    ampTitle.textContent = t.title;
    updateArtist();
    amp.classList.toggle('is-sound', !!t.src);            // the pre-release has no video: the screen shows its own gold card
    ampDirect.hidden = !!t.src;
    if (t.src) {
      ampNote.hidden = true;
      $('.amp-pre-tag', amp).textContent = t.note;
      $('.amp-pre-name', amp).textContent = t.title;
      $('.amp-pre-line', amp).textContent = key === 'chica' ? `${t.by} · ${t.line}` : t.line;
    }
    else {
      ampDirect.href = `https://www.youtube.com/watch?v=${t.id}`;
      if (fromSound && ytState === 'failed') { ampNote.hidden = false; ampKicker.textContent = 'Open on YouTube'; }
    }
    const screen = $('#amp-screen'); if (screen) screen.style.setProperty('--screen', t.ratio || '16 / 9');   // no black bars: the frame fits the video
    $$('button[data-track]', ampList).forEach(b => b.setAttribute('aria-current', String(b.dataset.track === key)));
    $$('.track, .lab-audio a, #hype').forEach(a => a.classList.toggle('is-current', a.dataset.play === key));
    ampScrub.style.setProperty('--p', 0);
    ampCur.textContent = '0:00'; ampDur.textContent = t.dur ? fmt(t.dur) : '–:––';
    heard = 0; lastAt = 0; counted = false;
    lab?.sync();
  }
  function setPlaying(next) {
    playing = next;
    lab?.sync();
    if (next) quietStory();                             // a song on the amp quiets the story
    root.classList.toggle('is-playing', playing);
    ampPlay.setAttribute('aria-pressed', String(playing));
    ampPlay.setAttribute('aria-label', playing ? 'Pause' : 'Play');
    ampPlay.dataset.cursor = playing ? 'Pause' : 'Play';
    const begun = isSound() ? !!(sound && sound.currentTime > 0) : ytState === 'ready';
    ampKicker.textContent = playing ? 'Now playing' : (begun ? 'Paused' : 'Press the pedal');
    if (pillPlay) {
      pillPlay.setAttribute('aria-pressed', String(playing));
      pillPlay.setAttribute('aria-label', playing ? 'Pause' : `Play ${TRACKS[current].title}`);
    }
    const t = $('#amp-toggle');
    if (t) { t.setAttribute('aria-pressed', String(playing)); t.setAttribute('aria-label', playing ? 'Pause' : 'Play'); }
  }
  const order = Object.keys(TRACKS);
  const step = d => order[(order.indexOf(current) + d + order.length) % order.length];
  function showNote(text) {
    ampNote.textContent = text || 'This preview inside Claude cannot play video. On the live site the song plays right here.';
    if (isSound()) return;                                // the pre-release is on: the note waits for the next video
    ampNote.hidden = false;
    ampKicker.textContent = 'Open on YouTube';
  }
  function updateArtist() {
    const t = TRACKS[current];
    ampSub.textContent = t.by || (amp.classList.contains('is-docked') ? 'Kool Skool' : `Kool Skool, ${t.note.toLowerCase()}`);
  }
  // One player and one clock. Folding the playlist keeps the pedal and playback live.
  function dockAmp(docked) {
    amp.classList.toggle('is-docked', docked);
    amp.toggleAttribute('data-lenis-prevent', !docked);
    ampDock.setAttribute('aria-expanded', String(!docked));
    ampDock.setAttribute('aria-label', docked ? 'Show playlist' : 'Minimize player');
    amp.scrollTop = 0;
    updateArtist();
    if (docked) {
      amp.classList.remove('is-wide');
      $('#amp-wide').setAttribute('aria-pressed', 'false');
    } else {
      amp.classList.add('is-booting');
      setTimeout(() => amp.classList.remove('is-booting'), 1000);
      rollTallies();
    }
  }
  function openAmp(from) {
    if (!amp) return;
    if (amp.classList.contains('is-docked')) dockAmp(false);
    if (from) opener = from;
  }
  function closeAmp() {
    if (!amp) return;
    wantPlay = false;
    if (yt && ytState === 'ready') { try { yt.pauseVideo(); } catch (e) { /* player gone */ } }
    if (sound) sound.pause();
    if (noEmbed) setPlaying(false);
    dockAmp(true);
    const focusBack = opener && opener.isConnected && !opener.closest('#amp, [inert]') ? opener : ampDock;
    focusBack.focus({ preventScroll: true });
  }
  function loadApi() {
    if (ytState !== 'idle') return;
    if (noEmbed) { ytState = 'failed'; showNote(); return; }
    ytState = 'loading';
    ampKicker.textContent = 'Warming up';
    window.onYouTubeIframeAPIReady = createPlayer;
    const s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    s.async = true;
    s.onerror = () => { ytState = 'failed'; showNote('The player did not load. Open the song on YouTube.'); };
    document.head.appendChild(s);
    setTimeout(() => { if (ytState === 'loading') { ytState = 'failed'; showNote('The player did not load. Open the song on YouTube.'); } }, 9000);
  }
  function createPlayer() {
    if (yt || typeof YT === 'undefined' || !YT.Player) return;
    yt = new YT.Player('yt-host', {
      host: 'https://www.youtube-nocookie.com',
      width: '100%', height: '100%',
      videoId: TRACKS[current].id || TRACKS.girl.id,
      playerVars: { rel: 0, playsinline: 1, modestbranding: 1, controls: 1, autoplay: wantPlay ? 1 : 0 },
      events: {
        onReady: e => {
          ytState = 'ready';
          if (!isSound()) ampKicker.textContent = playing ? 'Now playing' : 'Press the pedal';
          if (wantPlay && !isSound()) { try { e.target.playVideo(); } catch (err) { /* autoplay blocked: the pedal still works */ } }
          clock = setInterval(tick, 500);
        },
        onStateChange: e => {
          if (isSound()) return;                          // the pre-release is on: a video pausing underneath changes nothing
          const S = YT.PlayerState;
          if (e.data === S.PLAYING) setPlaying(true);
          else if (e.data === S.PAUSED || e.data === S.ENDED) setPlaying(false);
          if (e.data === S.ENDED) play(step(1));
          if (e.data === S.PLAYING) ampNote.hidden = true;
        },
        onError: () => showNote('This song can’t play here. Open it on YouTube.')
      }
    });
  }
  /* the level meter: the embed gives us no audio to analyse, so this is a performance. Fourteen columns
     from lows (left) to highs (right): a four-on-the-floor kick in the lows, a backbeat snare in the mids,
     eighth-note hats up top, a slow swell under it all, and peak ticks that fall away */
  const vuBars = $$('#vu i');
  const vuN = vuBars.length, vuLevel = new Float32Array(vuN), vuPeak = new Float32Array(vuN);
  const vuShape = Array.from({ length: vuN }, (_, i) => {
    const f = vuN > 1 ? i / (vuN - 1) : 0;
    return { lows: Math.exp(-f * 2.6), mids: Math.exp(-Math.pow((f - 0.45) / 0.22, 2)), highs: f * f };
  });
  let vuT = 0;
  function vuFrame(dt) {
    dt = Math.min(dt, 0.1);
    vuT += dt;
    const beats = vuT * 104 / 60;                                   // ~104 bpm
    const beat = beats % 1;
    const kick = Math.pow(1 - beat, 5);
    const snare = (Math.floor(beats) % 2) ? Math.pow(1 - beat, 4) : 0;   // on the 2 and the 4
    const hat = Math.pow(1 - ((beats * 2) % 1), 3);
    const swell = 0.5 + 0.5 * Math.sin(vuT * 0.45) * Math.sin(vuT * 0.13 + 1);
    const up = 1 - Math.exp(-dt * 40), down = 1 - Math.exp(-dt * 11);
    for (let i = 0; i < vuN; i++) {
      const { lows, mids, highs } = vuShape[i];
      let target = 0.1;
      if (playing) {
        target = 0.08 + 0.22 * swell * (0.4 + 0.6 * lows + 0.3 * mids)
          + 0.72 * kick * lows + 0.58 * snare * mids + 0.46 * hat * highs
          + 0.12 * Math.random() * (0.5 + highs);
        if (target > 1) target = 1;
      }
      vuLevel[i] += (target - vuLevel[i]) * (target > vuLevel[i] ? up : down);
      if (vuLevel[i] >= vuPeak[i]) vuPeak[i] = vuLevel[i];
      else vuPeak[i] = Math.max(playing ? 0.06 : 0, vuPeak[i] - dt * 0.45);
      const st = vuBars[i].style;
      st.setProperty('--l', vuLevel[i].toFixed(3));
      st.setProperty('--pk', vuPeak[i].toFixed(3));
    }
  }
  if (vuN) {
    if (hasGsap) gsap.ticker.add((t, delta) => vuFrame(delta / 1000));
    else { let last = performance.now(); setInterval(() => { const n = performance.now(); vuFrame((n - last) / 1000); last = n; }, 60); }
  }
  function tick() {
    let cur, dur;
    if (isSound()) {
      if (!sound) return;
      cur = sound.currentTime || 0;
      dur = sound.duration > 0 && isFinite(sound.duration) ? sound.duration : (TRACKS[current].dur || 0);
    } else {
      if (!yt || ytState !== 'ready' || typeof yt.getCurrentTime !== 'function') return;
      cur = yt.getCurrentTime() || 0; dur = yt.getDuration() || 0;
    }
    ampCur.textContent = fmt(cur);
    ampDur.textContent = dur ? fmt(dur) : '–:––';
    ampScrub.style.setProperty('--p', dur ? clamp(cur / dur).toFixed(4) : 0);
    lab?.draw();
    // a song counts as played once five seconds of it have really played (jumping along the bar adds nothing).
    // The play goes to the counter on the song, the band's stats page and Google Analytics.
    const moved = cur - lastAt; lastAt = cur;
    if (playing && moved > 0 && moved < 1.5) heard += moved;
    if (!counted && heard >= 5) {
      counted = true;
      if (tallies.some(el => el.dataset.tally === current)) countPlay(current);
      if (!statsOff && typeof window.gtag === 'function') window.gtag('event', 'song_play', { song: TRACKS[current].title });
    }
  }

  /* ---------- play counts: a tape counter on every song in the list ----------
     The numbers are shared by every visitor and kept in the same small database as the quiet numbers: a counted play
     is one line there, and the counters and the band's stats page both count those lines. Pausing and carrying on is
     the same play; stopping, or coming back to the song later, starts a new one. If the database cannot be reached
     the counters simply stay hidden and the player works as before. */
  function callPlays(fn, body) {
    return fetch(STATS_API + fn, body
      ? { method: 'POST', headers: { apikey: STATS_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body), keepalive: true }
      : { headers: { apikey: STATS_KEY } }).then(r => (r.ok ? r.json() : Promise.reject(new Error('play counts ' + r.status))));
  }
  function drawTally(el, n) {
    const text = String(n), digits = text.padStart(4, '0');
    if ($$('.tally-d', el).length !== digits.length) {     // one drum per digit: a strip of 0 to 9 that slides to the digit
      el.innerHTML = '<span class="tally-win" aria-hidden="true">' +
        Array.from(digits, (_, i) => `<span class="tally-d" style="--i:${digits.length - 1 - i}"><span class="tally-s">0<br>1<br>2<br>3<br>4<br>5<br>6<br>7<br>8<br>9</span></span>`).join('') +
        '</span><span class="tally-word" aria-hidden="true">Plays</span>';
      void el.offsetWidth;                                  // the drums start at zero, so the first number rolls in
    }
    $$('.tally-d', el).forEach((d, i) => {
      d.style.setProperty('--d', digits[i]);
      d.classList.toggle('is-lead', i < digits.length - text.length);
    });
    const label = `${n.toLocaleString('en-US')} ${n === 1 ? 'play' : 'plays'}`;
    el.setAttribute('role', 'img'); el.setAttribute('aria-label', label); el.title = `${label} on this site`;
  }
  function showPlays(counts, justCounted) {
    if (!amp || !counts || typeof counts !== 'object') return;
    tallies.forEach(el => {
      const n = Math.floor(Number(counts[el.dataset.tally]));
      if (!(n >= 0)) return;
      el.hidden = false;
      drawTally(el, n);
      if (el.dataset.tally === justCounted) { el.classList.remove('is-tick'); void el.offsetWidth; el.classList.add('is-tick'); }
    });
    amp.classList.add('has-plays');
  }
  function rollTallies() {                                  // spin the counters up from zero, each time the player opens
    tallies.forEach(el => { if (el.hidden) return; el.classList.add('is-zero'); void el.offsetWidth; el.classList.remove('is-zero'); });
  }
  function countPlay(key) {
    if (statsOff) return;                                 // the preview, automated browsers and ?nostats devices: shown, not counted
    callPlays('count_play', { p_song: key }).then(c => showPlays(c, key)).catch(() => { /* not counted: the player carries on */ });
  }
  function loadPlays() {
    if (!tallies.length) return;
    if (noEmbed) { showPlays(Object.fromEntries(Object.keys(TRACKS).map(k => [k, 0]))); return; }   // the preview cannot reach the database: the counters show at zero
    if (!window.fetch) return;
    const go = () => callPlays('get_plays').then(c => showPlays(c)).catch(() => { /* no counts: the counters stay hidden */ });
    if (document.readyState === 'complete') go(); else window.addEventListener('load', go, { once: true });
  }
  // Inside Claude's preview no video can be embedded, so the player shows what it does without the sound: the right
  // song comes up, the meter runs, the record turns, and the screen says where to hear it.
  const PREVIEW_KICKER = 'Preview: no sound here';
  function previewPlay(key, from) {
    openAmp(from);
    if (key && key !== current) setCurrent(key);
    ytState = 'failed';
    ampNote.replaceChildren('This preview inside Claude can’t play sound or video. On the live site the song plays right here. ');
    const live = document.createElement('a');
    live.href = LIVE_URL; live.target = '_blank'; live.rel = 'noopener'; live.textContent = 'Open the live site';
    ampNote.appendChild(live);
    ampNote.hidden = false;
    setPlaying(true);
    ampKicker.textContent = PREVIEW_KICKER;
  }
  /* The pre-release plays from a sound file on this site through one <audio> element. The same pedal, buttons, list
     and clock drive it; the file is only fetched when someone presses play. */
  function soundEl() {
    if (sound) return sound;
    sound = new Audio();
    sound.preload = 'none';
    sound.addEventListener('playing', () => { if (isSound() && !sound.paused) setPlaying(true); });
    sound.addEventListener('pause', () => { if (isSound() && sound.paused) setPlaying(false); });
    sound.addEventListener('ended', () => {
      if (!isSound()) return;
      setPlaying(false);
      if (TRACKS[current].excerpt) ampKicker.textContent = 'Play again';
      else play(current === 'ntsg' ? 'girl' : step(1));
    });
    sound.addEventListener('timeupdate', tick);
    sound.addEventListener('durationchange', tick);
    sound.addEventListener('error', () => { if (isSound()) { setPlaying(false); ampKicker.textContent = 'This song can’t play here'; lab?.error(); } });
    return sound;
  }
  function playSound(key, from) {
    openAmp(from);
    if (key && key !== current) {
      if (yt && ytState === 'ready') { try { yt.pauseVideo(); } catch (e) { /* player gone */ } }
      setPlaying(false);
      setCurrent(key);
    }
    wantPlay = false;                                     // a video that finishes loading now must not start under the song
    const el = soundEl();
    if (el.dataset.key !== current || el.error) { el.src = TRACKS[current].src; el.dataset.key = current; }
    if (el.paused) ampKicker.textContent = 'Warming up';
    if (el.ended || (el.duration > 0 && el.currentTime >= el.duration)) el.currentTime = 0;
    const started = el.play();
    if (started && started.catch) started.catch(() => { if (isSound() && el.paused && !el.error) setPlaying(false); });
  }
  function play(key, from) {
    if (noEmbed) { previewPlay(key, from); return; }
    if (TRACKS[key || current].src) { playSound(key, from); return; }
    openAmp(from);
    const changed = key && key !== current;
    if (sound && !sound.paused) { sound.pause(); setPlaying(false); }
    if (changed) setCurrent(key);
    wantPlay = true;
    if (ytState === 'ready' && yt) {
      if (changed) yt.loadVideoById(TRACKS[current].id); else yt.playVideo();
    } else loadApi();
  }
  function toggle(from) {
    if (noEmbed) { if (playing) { setPlaying(false); ampKicker.textContent = PREVIEW_KICKER; } else previewPlay(null, from); return; }
    if (isSound()) { if (sound && !sound.paused) sound.pause(); else play(null, from); return; }
    if (ytState === 'ready' && yt && playing) yt.pauseVideo();
    else play(null, from);
  }
  // The studio records share the amp's audio element, clock and pause state.
  function studioRecords() {
    const room = $('#lab');
    if (!room) return null;
    const status = $('.lab-status', room);
    const rows = $$('.lab-side', room).map(row => ({
      key: row.dataset.side, link: $('a', row), slider: $('input', row),
      meter: $('.lab-meter', row), label: $('.lab-time', row)
    }));
    // Local RMS levels from the published audio at 20 samples/second.
    const envelope = {
      ntsg: '222eb6777574a9ca89c878887db8788754a8ba3acbabb97b9887789bccbb9aba8875448bccb6bb77776ada7666349a5394eb7aec7bb758aab9aca964ca8899987bcbc9ab8778a9dc967aa889a994dda4ccb9b977847aba99aabb8889899cbcda9bb6768acd89cb8779b98b9cab9977bb79fda779accb8d99867878aaeb6ab778986e9aa9a635b879bbb99ccb9b866567aaaccbabb999b8946abc97ca77875aba99a548998a33fb3bee9ba63788a99eca86c99aa9b9989ca8ac8788abcc867787599962cfaacca8b87878b9c889caac9b9a89acbcf8aca688aabe78fa7788cababbb99baaba6afd889cbbcaba988676599aca8bb66778acc9798448a54a8bb9abc99b887587acbbab7cba75974697cc89ba78887dcb7669679a999afc8dda8c976878a7cda748bb9989965baca9bb8678bccc9879a7988877ed8abb9ab867776bbbaadcab9879abba9be99c988997ac78d8669bbab9adba99a9b97bfb768a9fabba87897543bbcaaba68999bd8989a536aab7acdaacc9aa87556799bbb75db876a644a4dba9b977878dc869a9459449abc95fc77c967767a8bca97ac9868c754acca6ba88877bda97ab849b9996fe9bad7ba87795aa98cb89bb967aba9babb7ac76697acbabe9768cbaa9ab99a989c98dea77a99daaba644544322ff87a743434cb76ba778876546eb56543b833aa98533aba9ca667555559eb69943344afb5cfa6b975787cd77667ab7675666776babdb877877655fd66b633434ee67dd88ba85548dc66653c7248a8998889bbd987677788cfb6a956687bda77778878aeb8cc76677aa777788999aa98c9555664222ff68a544443db68a9789777549ea66645b7269b97666adbab867aa5443bea5b824655be85ec89b857a88dd66998aa5398b97779898c9767633334fe59a534344fe8bcb7cb98743cea66789b6268987555bc9baa777899a9ffc9b977898cd766889788bea8cc77a85aa55688a9a9cb99ca999b63a76ea6ab878986c987aa5489643abb97cbb9b976557abca8a9bc99655879ccc97ca76774cba869538987889ec7cea8ba879a8988aa878ca89ca8546bba7ac879989cda99bc88a9573df8abb99c877666bcbab98cc897abcbabceb9ba6569acc89eca99a989bacbaab87ba7bec867b9ca8ab9787b98a9cb9abb77667bdb98774369aaa9cc98ba79b888878bbbaaa6cb9878b879abb87ca65666dca99996677886afd8dd85b977aa9a9bca98aba888786babbb8ab7787bbca678997a77b95dd78bd7ab87689aabbabcccca88a89bbbbea9b878999bd89f98788bbaa9cbba978c97cec99aa8ea9cb866764abaada9ba76896bb8bab996334444fd9dba79a875389acbaa97ca86668a66acc8ab965686dca988744565aabd7adc87b866a989bbbaa8bb9788c74a9bcaca96568abd9a978a67b986afc9bab8ba887756aaca9cbbb889999adcad99c88878abd9bc758a9a9a9cba8998ab97cfb99aabc9cba7788645cadc97c977895bdabbb798567657eebbcbaaa798889899bca9bb8775444bbb98bb758a8acba7896438a999cc9aca6ab857a799ccb995bb9889976babcb8ca778a9cd9677877aa778ad9abbb6c9777768cbbbb8aba878dc9abbbbabb67677bcaacb8679c88cccaaaa769b78dd879baada8b9445543322fe68a643434db67b978876654ad965545c6369b97433baaac966755655ce96a833344cf84fe97b966787ec76677ba6775667678babdb877877555fc58a543435fd59dc6a9a8554bda67646b52599899889abcc876677688ef97b756677cd887778778bda8db76677ba7777899aaa989c8656664226fe499544446da69a879887654bf866648a527ab96667bdaba858a94333de96a725655dd77eb8aa758a89dc67998b9349999778989ab976753343bfc5a9434449fc8dcb6da87633de86677aa526a886556db8ca9778998aaff9ab878888db767889788bdaacb68975b8557899978a838b845665322cfc4a944434ad85aa878876554dd765549a428aa86337bb8cb866655555fd77a533445fe59fc8aa75788ada67678c8766666676a9bcba77788656df85a833434cf94cea6ba86554dd66653a9427a8899889abcb775777788fe79a656777ec776888779dc9bd866779b877788989ba89ba655665322efa5b743434bb86aa878887644ed66654a9329b986759dc9b976a984335fc69a436657fb5bda8a974a98cd868999b63799a8778989ba776743343ff76b734343efa9cc9ac977535fc66777c92479875548eaabb77789999bff7aa77888bca76789888acbacd76a868a6567889979a52ffcaccb979a88a6fdbccca7699987345c9428daabccb69b843a9cca99abfdcbccb766cbbacedbbbb865578dc837434adecaccb94a97346228ca9aee98abb8755b978fbbbbbb6598aa6433b898afcbabcc9545796216bb88ccda9aaa7557a85fecbbba9a899aaa8987792fdbacbb933899921c99823cbaaaba78a8dc98bbb9bbaba5899942333d9abeaa99ab866799a976875acccbbba799bc98bbaabbaad7469ca98a8522fdbbabaa967755b9a86753ecaabb9658acb58bbbab99ca456aa73338a9acbcabbba7662379977633bcbcbacb7aacc64cbaabb9ad645a975458a82dcbabcba9778325cb628caaba9aa98657ba69bbbabbaa98bdbbaabaaa6accbbbaaa77bcc98bbacb8bcaaaba8999baa7cbaabdcac87db99b87678addaacdaa854ea888cbccbcca99ab98aaaba9ba9abbbac85cba8bb999aabdcbccbaa65ac97989bd9cbb89aaa8799dd88bababcabba885a654bcba9db8aacbb865c656a9789bcbc8aaaa7998a97ab9abbaacb89da6aca7596deccbbb9967bba86babc99cca9aba8677eb68caaabdacc8bd969b955bb9dda9ba8a767c9768aabd7abb99ba968bbb85bb99cdcacb9cc66c999a88ecbabcbb966cda88cbbc77ccbaacb98bab96aba9aabbcb89a8443aab87bccaacbba6333c889ab999bc99aaa9678bb64bbabbbaac9aba86c77bab9cccaaaca954bca78a9bba9caba8787679caa9aaaaa77ca6bba8aa8a9a8afbbaab9964ac975766fcbccaaabab997aca7caaaaabcc76ddbaa864795ebcabbaa966dc89989ccbcbbababbabbcdcbab9a9bcccaca7aab988cbacebcbacaa88ab87ba98999cc99aca98bcca76caaacdbbd89cb88bbbaaaaddbbaa7a866c9999aabba9bcb9876666bba8aa9b9989ba8bc89ca8acdbbdaba988977bba8799afcacbb9aaba79acc9ababbaaaba7ada79b9a9a98ebdabaab856f987ab6eccbba98accbabcdacca9bacbceaabab889ccdaadd9cbbbb9667aba9a99779668ba888632222595555443221110000000068455544100000000000000000000000000000000',
      ucul: '6b8fffffffdebabebcccabcbbbbbcca79ccaabcbb989969a976c8d999aa88aaa9baaacacccbabbbaac89baabb87898bffaa943bb9634346657aab7957a79bdeed9addcadd9b99a8a989a8baa9a9bbabfa9a8987a5444446a865b97a897a9aaa749976a996668aba9756bcaa999bccb98465657867787655cfffffca877665594444449dca987554443333323333432222222222222333222222222222222222222222222222222222222222',
      chica: '9c4001cb2000004ca100bb8b8000ac60084421754287fe9a8851642a7321dfb631984773238a997410aa65adff8b688743787530ef74a3d93778339b7862107977edfb9a7ca565798669ff6798c6288734aa88876685697fedc95a751196545cfd5a8ad5296924d7bbcdecabaacefaba56657594444cfb6c5bb488a745e9965547996baed8a789533595314ef83a6c93666246d8bcdedbcedeefebd968762697665ff65b6d98964375c9976548677bdfcce3b8572775469ee76b9c93a8cc48b8cb765cc8acdfc753c9841876679ef6849c5675655bc876568a859cefbdd59469797651bfd5a7ae3289712ca885654668cbffb87595741a7864cfc6c3cc1398914c7968775766bcdfcea59641596520dfa4a4cb3688516e5bb899aabbbcefceb56335774447ff87b6c97869557fa86667768aadfd96275885686537ef67c5db676a63a989bcdacbbccefecc868673775408ee5888d77746365c977744677acef88639736797851afe568bb96b6da456ac954100006efbabcdbabbcacd5dfc4b4652645973bb84333520168eecbb8a9ab7ab754dfa554ef4bbaedc45865455666eafc8979ccbaba9723ef98a6e83dc665327643336217cbfd6648aaaabc8aa5ffddeddedecebdcc8754434449adec754ddd9bbccd97ff5515655c7edcb784434653399ceb856cc8ab86566bfe4542118b9da121975434454b6eebccdb9bcf94323bfe45157698afff30843332003e5fc6669dcedebcc86efd875eed688cba76aab9aaaa878ed952aed7bb64321efcadbceeedabd926853347648daec842cddab764221ffcdccbedbcbc833775433b547ecfb952bea69754215ffcbbbbcaacbb342874335753b9cea432cb37d854218ffbbbabdcabca432bc9326dc496de8524dd8ae84421afd89baaadddca321964336753b7dd8426ec3ac85432cfdabcbbdccc9a644c9554ac43d9de9538bb3ab74411dfc7bbadcbecdb625853346637e9ec842adc57765310ffbba9bbb8cac3226999879879bbdb993600007bc213ff5b74b51729318c873213d517fcdb87272220984107ff4a79d53a4a41ac8741113318fedaaa384122984239fe4a9ad35a6831ba9655556329beecca391000a8310bfd4a3a82568942d5ddbacbdddbced99a573234b7343dfa7b3992674820d7842227820cdee985551105b7210ef85b6c81758723b8aacdccdddceed8b6652227a5211ef67a5b76849836f8853338523ccdb783741018b5122f9389795295a938b9aa214cd67ccba76150000952007a51534722426104653100131022773210100002000023102012000000010100000000001100000000000000100000000000000000000000000000'
    };
    const lamps = [], lights = $('.lab-lamps', room);
    let frame = 0, visible = false, moment = -1;
    function draw() {
      for (const row of rows) {
        const active = current === row.key && sound?.dataset.key === row.key;
        const seconds = active ? sound.currentTime : 0;
        const total = active && Number.isFinite(sound.duration) && sound.duration > 0 ? sound.duration : TRACKS[row.key].dur;
        if (row.seconds === seconds && row.total === total) continue;
        row.seconds = seconds;
        row.total = total;
        const p = clamp(seconds / total);
        row.meter.style.setProperty('--played', (p * 100).toFixed(2) + '%');
        row.slider.value = Math.round(p * 1000);
        const elapsed = fmt(seconds);
        row.slider.setAttribute('aria-valuetext', elapsed + ' of ' + fmt(total));
        row.label.textContent = active && seconds > 0 && p < 1 ? elapsed : fmt(total);
      }
    }
    function illuminate() {
      frame = 0;
      if (!visible || !playing || !envelope[current] || reduce || !sound) return;
      const sample = Math.floor(sound.currentTime * 20);
      if (sample !== moment) {
        moment = sample;
        const level = parseInt(envelope[current][sample] || '0', 16) / 15;
        lamps.forEach((lamp,i) => {
          const distance = Math.abs(i - (lamps.length - 1) / 2) / (lamps.length / 2);
          lamp.style.opacity = String(clamp((level - distance) * 3) * .84);
        });
      }
      frame = requestAnimationFrame(illuminate);
    }
    function sync() {
      status.textContent = '';
      for (const row of rows) {
        const on = current === row.key && playing;
        row.link.classList.toggle('playing-cut', on);
        // Keep the angular position when a slowly turning label comes up to 33⅓ rpm.
        if (!reduce) {
          const spin = $('.lab-label', row.link).getAnimations?.()[0];
          spin?.updatePlaybackRate?.(on ? 1 : .18);
        }
        row.link.dataset.cursor = on ? 'Pause' : 'Play';
        $('.sr-only', row.link).textContent = row.link.dataset.cursor + ' ';
      }
      draw();
      if (frame) cancelAnimationFrame(frame);
      moment = -1;
      lamps.forEach(lamp => lamp.style.removeProperty('opacity'));
      illuminate();
    }
    for (const { key, link, slider } of rows) {
      link.addEventListener('click', e => {
        if (!plainClick(e)) return;
        e.preventDefault();
        e.stopPropagation();
        if (current === key) toggle(link);
        else play(key, link);
      });
      slider.addEventListener('input', () => {
        const p = slider.valueAsNumber / 1000;
        const el = soundEl();
        if (current !== key) {
          if (ytState === 'ready') yt?.pauseVideo();
          el.pause();
          wantPlay = false;
          setPlaying(false);
          setCurrent(key);
        }
        if (el.dataset.key !== key || el.error) {
          el.preload = 'metadata';
          el.src = TRACKS[key].src;
          el.dataset.key = key;
        }
        el.currentTime = p * (Number.isFinite(el.duration) ? el.duration : TRACKS[key].dur);
        tick();
      });
    }
    if (!reduce) {
      // The same buoyancy and sideways drift as the gold bubbles on the bill.
      // Alternate heights and phase on each side so the records don't fizz in unison.
      rows.forEach(({ meter }, side) => {
        const bubbles = $('.fizz', meter.parentNode);
        for (let i = 0; i < 15; i++) {
          const bubble = document.createElement('i');
          const seed = i * 17 + side * 11;
          const props = {
            x: (4 + (i * 19 + side * 7) % 93) + '%', y: (seed % 35) + '%',
            s: (5 + seed % 8) + 'px', d: (3.7 + seed % 27 / 10) + 's',
            t: (-.2 - seed % 57 / 10) + 's', r: (55 + seed % 53) + 'px',
            w: (3 + seed % 6) + 'px', o: .45 + seed % 29 / 100
          };
          for (const [key, value] of Object.entries(props)) bubble.style.setProperty('--' + key, value);
          bubbles.append(bubble);
        }
      });
      // Register each lamp with the matching switch in the studio photograph.
      [57,112,170,225,284,343,405,467,530,594,658,722,787,851,917,983,1049,1115,1180,1246,1309,1374,1434,1496,1553,1611].forEach(x => {
        const lamp = document.createElement('i');
        lamp.style.left = (x / 16.72).toFixed(2) + '%';
        lights.append(lamp);
        lamps.push(lamp);
      });
      const shaft = $('.lab-light', room);
      for (let i = 0; i < 25; i++) {
        const speck = document.createElement('i');
        const top = (i * 17) % 46;
        speck.style.cssText = '--x:' + (24 + .4 * top + (i * 13 % 16)) + '%;--y:' + (top + 5) + '%;--sz:' + (1 + (i % 4) * .48) + 'px;--life:' + (5 + i % 7) + 's;--ago:-' + (i * .81) + 's';
        shaft.append(speck);
      }
      if (fine) {
        room.addEventListener('pointermove', e => {
          shaft.style.setProperty('--beam', ((e.clientX / innerWidth - .5) * 28).toFixed(1) + '%');
        }, { passive: true });
        room.addEventListener('pointerleave', () => shaft.style.removeProperty('--beam'));
        storyLinks.forEach(link => {
          const print = $('.lab-frame', link);
          link.addEventListener('pointermove', e => {
            const r = link.getBoundingClientRect();
            print.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 12 + 'deg');
            print.style.setProperty('--rx', (.5 - (e.clientY - r.top) / r.height) * 10 + 'deg');
          }, { passive: true });
          link.addEventListener('pointerleave', () => {
            print.style.removeProperty('--rx');
            print.style.removeProperty('--ry');
          });
        });
      }
    }
    function setVisible(on) {
      visible = on;
      room.classList.toggle('is-in', on);
      if (on) {
        room.classList.add('has-entered');
        if (!frame) illuminate();
      }
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: .08 }).observe(room);
    } else setVisible(true);
    room.classList.add('ready');
    return { sync, draw, error() { if (envelope[current]) status.textContent = 'Couldn’t load ' + TRACKS[current].title + '. Press Play to retry.'; } };
  }
  const lab = studioRecords();

  if (amp) {
    setCurrent('girl');
    loadPlays();
    ampPlay.addEventListener('click', () => toggle(ampPlay));
    $('#amp-toggle').addEventListener('click', e => toggle(e.currentTarget));
    $('#amp-prev').addEventListener('click', e => play(step(-1), e.currentTarget));
    $('#amp-next').addEventListener('click', e => play(step(1), e.currentTarget));
    $('#amp-stop').addEventListener('click', () => {
      if (isSound()) { if (sound) { sound.pause(); try { sound.currentTime = 0; } catch (e) { /* not loaded yet */ } } }
      else if (yt && ytState === 'ready') { try { yt.pauseVideo(); yt.seekTo(0, true); } catch (e) { /* player gone */ } }
      setPlaying(false); ampScrub.style.setProperty('--p', 0); ampCur.textContent = '0:00';
      heard = 0; lastAt = 0; counted = false;
    });
    ampDock.addEventListener('click', () => {
      if (amp.classList.contains('is-docked')) openAmp(ampDock);
      else dockAmp(true);
    });
    $('#amp-close').addEventListener('click', closeAmp);
    $('#amp-wide').addEventListener('click', e => {
      const wide = amp.classList.toggle('is-wide');
      e.currentTarget.setAttribute('aria-pressed', String(wide));
    });
    ampList.addEventListener('click', e => {
      const b = e.target.closest('button[data-track]');
      if (!b) return;
      if (b.dataset.track === current && (isSound() || ytState === 'ready')) toggle(b); else play(b.dataset.track, b);
    });
    ampScrub.addEventListener('click', e => {
      const r = ampScrub.getBoundingClientRect();
      if (isSound()) {
        if (sound && sound.duration > 0 && isFinite(sound.duration)) { sound.currentTime = clamp((e.clientX - r.left) / r.width) * sound.duration; tick(); }
        return;
      }
      if (!yt || ytState !== 'ready') return;
      const dur = yt.getDuration() || 0;
      if (dur) { yt.seekTo(clamp((e.clientX - r.left) / r.width) * dur, true); tick(); }
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && !amp.classList.contains('is-docked') && !$('dialog[open]')) closeAmp();
    });
    pillPlay && pillPlay.addEventListener('click', () => {
      toggle(pillPlay);
    });
    document.addEventListener('click', e => {
      const a = e.target.closest('[data-play]');
      if (!a || !plainClick(e)) return;
      if (pill && pill.contains(a)) setOpen(false);
      if (ytState === 'failed' && !noEmbed && !TRACKS[a.dataset.play].src) return; // the link opens YouTube
      e.preventDefault();
      if (noEmbed) { previewPlay(a.dataset.play, a); return; } // the preview cannot embed video: the player opens and says so
      if (a.dataset.play === current && playing && (isSound() || ytState === 'ready')) { openAmp(a); return; }
      play(a.dataset.play, a);
      if (a.id === 'pedal-hot' && hasGsap && !reduce) {
        gsap.fromTo('#stage-sticky', { scale: 1 }, { scale: 0.985, duration: 0.12, yoyo: true, repeat: 1, ease: 'power2.inOut', clearProps: 'scale' });
      }
    });
    if (noEmbed && $('#record-note')) $('#record-note').textContent = 'The video player runs on the live site.';
    if (noEmbed) $$('a[download]').forEach(a => a.remove()); // the preview sandbox cannot hand out files
  }

  /* ---------- contact ---------- */
  const contact = $('#contact');
  const emailText = $('#copy-email-text');
  if (emailText) emailText.textContent = CONTACT_EMAIL;
  if ($('#contact-who')) $('#contact-who').textContent = `Or reach ${CONTACT_NAME}`;
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-contact]');
    if (!b) return;
    e.preventDefault();
    setOpen(false);
    if (!openDialog(contact, b)) location.href = `mailto:${CONTACT_EMAIL}`;
    else {
      if (b.dataset.topic && $('#c-topic')) $('#c-topic').value = b.dataset.topic;
      setTimeout(() => $('#c-name') && $('#c-name').focus(), 60);
    }
  });
  if (contact) {
    $('#contact-close').addEventListener('click', () => closeDialog(contact));
    const form = $('#contact-form'), err = $('#c-error');
    form.addEventListener('submit', e => {
      e.preventDefault();
      const name = $('#c-name'), email = $('#c-email'), msg = $('#c-msg'), topic = $('#c-topic');
      const okEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
      let bad = false;
      [[name, !!name.value.trim()], [email, okEmail], [msg, !!msg.value.trim()]].forEach(([el, ok]) => {
        el.closest('.field').classList.toggle('is-bad', !ok); if (!ok) bad = true;
      });
      err.hidden = !bad;
      if (bad) return;
      const subject = `Kool Skool: ${topic.value} from ${name.value.trim()}`;
      const body = `${msg.value.trim()}\n\n— ${name.value.trim()}\n${email.value.trim()}`;
      location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    });
    const copyBtn = $('#copy-email'), copyState = $('#copy-state');
    copyBtn.addEventListener('click', () => {
      const done = () => { copyState.textContent = 'Copied'; setTimeout(() => { copyState.textContent = ''; }, 1800); };
      const fallback = () => {
        const range = document.createRange(); range.selectNodeContents(emailText);
        const sel = getSelection(); sel.removeAllRanges(); sel.addRange(range);
        copyState.textContent = 'Selected';
      };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(CONTACT_EMAIL).then(done, fallback);
      else fallback();
    });
  }

  /* ---------- gallery with a closer look ---------- */
  const gallery = $('#gallery');
  const galleryLinks = $$('[data-gallery]');
  const detail = $('#stick-detail');
  const gFig = $('#gallery-figure'), gImg = $('#gallery-image'), gTitle = $('#gallery-title'), gCap = $('#gallery-caption'), gCount = $('#gallery-count'), gDetails = $('#gallery-details');
  let gIndex = 0, zoomed = false;
  const hiRes = new Set();
  function galleryKey() { return galleryLinks[gIndex].dataset.gallery; }
  function resetZoom() {
    detail.hidden = true;
    zoomed = false;
    gFig.classList.remove('is-zoomed');
    gImg.style.transform = '';
    $$('button', gDetails).forEach(b => b.setAttribute('aria-pressed', 'false'));
  }
  function zoomTo(x, y, z, btn) {
    detail.hidden = true;
    const key = galleryKey();
    if (!hiRes.has(key)) {
      hiRes.add(key);
      const hi = new Image();
      hi.onload = () => { if (galleryKey() === key) gImg.src = hi.src; };
      hi.src = galleryLinks[gIndex].href;
    }
    zoomed = true;
    gFig.classList.add('is-zoomed');
    gImg.style.transformOrigin = `${x}% ${y}%`;
    gImg.style.transform = `scale(${z})`;
    $$('button', gDetails).forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
  }
  function setGallery(i) {
    gIndex = (i + galleryLinks.length) % galleryLinks.length;
    const link = galleryLinks[gIndex], key = link.dataset.gallery;
    resetZoom();
    gImg.src = hiRes.has(key) ? link.href : (link.dataset.preview || link.href.replace('-2400.webp', '-1600.webp'));
    gallery.dataset.look = key;
    gImg.alt = link.querySelector('img').alt;
    gTitle.textContent = link.dataset.caption;
    gCount.textContent = `${gIndex + 1} / ${galleryLinks.length}`;
    gCap.textContent = `${link.dataset.caption}, image ${gIndex + 1} of ${galleryLinks.length}`;
    gDetails.replaceChildren(...(DETAILS[key] || []).map(d => {
      const b = document.createElement('button');
      b.type = 'button'; b.setAttribute('aria-pressed', 'false');
      b.innerHTML = `<strong></strong><span></span>`;
      b.firstChild.textContent = d.name; b.lastChild.textContent = d.copy;
      b.addEventListener('click', () => {
        if (b.getAttribute('aria-pressed') === 'true') return resetZoom();
        if (!d.detail) return zoomTo(d.x, d.y, d.zoom, b);
        resetZoom();
        zoomed = true;
        gFig.classList.add('is-zoomed');
        if (!detail.hasAttribute('src')) detail.src = d.detail;
        detail.hidden = false;
        b.setAttribute('aria-pressed', 'true');
      });
      return b;
    }));
  }
  if (gallery && typeof gallery.showModal === 'function') {
    galleryLinks.forEach((link, i) => {
      link.setAttribute('aria-haspopup', 'dialog');
      link.addEventListener('click', e => {
        if (!plainClick(e)) return;
        e.preventDefault();
        setGallery(i);
        openDialog(gallery, link);
      });
    });
    $('#gallery-close').addEventListener('click', () => closeDialog(gallery));
    $('#gallery-prev').addEventListener('click', () => setGallery(gIndex - 1));
    $('#gallery-next').addEventListener('click', () => setGallery(gIndex + 1));
    detail.addEventListener('click', resetZoom);
    detail.addEventListener('error', resetZoom);
    gImg.addEventListener('click', e => {
      if (zoomed) { resetZoom(); return; }
      const r = gImg.getBoundingClientRect();
      zoomTo(((e.clientX - r.left) / r.width * 100).toFixed(1), ((e.clientY - r.top) / r.height * 100).toFixed(1), 2.4, null);
    });
    gallery.addEventListener('keydown', e => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); setGallery(gIndex + (e.key === 'ArrowRight' ? 1 : -1)); }
    });
    let touch = null;
    gImg.addEventListener('touchstart', e => { touch = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null; }, { passive: true });
    gImg.addEventListener('touchend', e => {
      if (!touch) return;
      const dx = e.changedTouches[0].clientX - touch.x, dy = e.changedTouches[0].clientY - touch.y;
      if (!zoomed && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) setGallery(gIndex + (dx < 0 ? 1 : -1));
      touch = null;
    }, { passive: true });
  }

  /* ---------- cursor ---------- */
  const cursor = $('#cursor');
  let cursorLocked = false;
  function cursorRelease() { cursorLocked = true; root.classList.remove('has-cursor'); }
  if (hasGsap && fine && !reduce && cursor) {
    let x = innerWidth / 2, y = innerHeight / 2, shown = false, stallCheck = 0;
    const dot = $('.cursor-dot', cursor);
    const setDot = gsap.quickSetter(dot, 'css');
    window.addEventListener('pointermove', e => {
      x = e.clientX; y = e.clientY;
      if (root.classList.contains('dialog-open')) return;
      cursorLocked = false;
      shown = true;
      setDot({ x, y }); // follow the pointer directly as well, so the pick never waits on a frame
      if (framesStalled()) {
        // no frames to draw the pick with: the browser's own pointer comes back until they return
        if (!stallCheck) stallCheck = setTimeout(() => { stallCheck = 0; if (framesStalled()) root.classList.remove('has-cursor'); }, 150);
        return;
      }
      root.classList.add('has-cursor');
    }, { passive: true });
    document.addEventListener('pointerleave', () => root.classList.remove('has-cursor'));
    document.addEventListener('pointerdown', () => cursor.classList.add('is-down'));
    document.addEventListener('pointerup', () => cursor.classList.remove('is-down'));
    gsap.ticker.add(() => {
      if (cursorLocked) return;
      setDot({ x, y });
    });
    document.addEventListener('pointerover', e => {
      const labelled = e.target.closest('[data-cursor]');
      const link = e.target.closest('a, button');
      cursor.classList.toggle('is-hover', !!labelled);
      cursor.classList.toggle('is-text', !labelled && !!link);
      cursor.classList.toggle('is-away', e.target.tagName === 'IFRAME'); // inside the video the browser's pointer takes over
    });
  }

  /* ---------- magnetic controls ---------- */
  function magnetic(el, strength = 0.3, reach = 70) {
    if (!el || !hasGsap || !fine || reduce) return;
    const xTo = gsap.quickTo(el, 'x', { duration: 0.7, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.7, ease: 'power3.out' });
    window.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      if (!r.width) return;
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      const inside = Math.hypot(dx, dy) < reach + r.width / 2;
      xTo(inside ? dx * strength : 0); yTo(inside ? dy * strength : 0);
    }, { passive: true });
  }
  magnetic($('#finale-cta'), 0.28, 60);
  magnetic($('#look-prev'), 0.4, 40);
  magnetic($('#look-next'), 0.4, 40);

  // Keep the portrait player available even if a motion library fails to load.
  initStudioPlayer();
  if (!hasGsap) return;

  /* ================================================================== */
  /* Motion                                                              */
  /* ================================================================== */
  ScrollTrigger.config({ ignoreMobileResize: true });

  // Split display lines into letters that stand up out of the baseline.
  function splitChars(el) {
    const walk = (node, into) => {
      Array.from(node.childNodes).forEach(n => {
        if (n.nodeType === 3) {
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { into.appendChild(document.createTextNode(' ')); return; }
            const w = document.createElement('span'); w.className = 'wd';
            Array.from(part).forEach(c => { const s = document.createElement('span'); s.className = 'ch'; s.textContent = c; w.appendChild(s); });
            into.appendChild(w);
          });
        } else if (n.nodeType === 1) {
          const clone = n.cloneNode(false); into.appendChild(clone); walk(n, clone);
        }
      });
    };
    const frag = document.createDocumentFragment();
    walk(el, frag);
    el.replaceChildren(frag);
    return $$('.ch', el);
  }
  const splitSets = new Map();
  // The finale remains readable even on a direct jump to the footer.
  if (!reduce) $$('.split').forEach(el => {
    if (!el.closest('.finale-copy')) splitSets.set(el, splitChars(el));
  });

  const reveals = $$('.reveal-mask > .reveal-in:not(.split):not(.stage-title)');
  // y: 0 clears the pixel offset GSAP reads back from the stylesheet's translateY(110%).
  if (!reduce) gsap.set(reveals, { yPercent: 110, y: 0 });
  const heroLine = $$('#stage-copy .reveal-in:not(.split):not(.stage-title)');
  const heroPlay = $$('#stage-copy .play, #stage-copy .play-label');
  if (!reduce) gsap.set(heroPlay, { scale: 0, opacity: 0 });
  const heroHype = $('#hype .hype-drop');
  if (!reduce && heroHype) gsap.set(heroHype, { opacity: 0 });
  const heroTitle = $('#hero-title');
  if (!reduce && heroTitle) gsap.set(heroTitle, { clipPath: 'inset(-12% 100% -12% -4%)' });
  if (!reduce) {
    reveals.filter(el => !heroLine.includes(el)).forEach(el => {
      gsap.to(el, { yPercent: 0, duration: 1.15, ease: 'power4.out', scrollTrigger: { trigger: el.parentNode, start: 'top 92%', once: true } });
    });
    splitSets.forEach((chars, el) => {
      gsap.set(chars, { yPercent: 110, rotationX: -70, opacity: 0 });
      gsap.to(chars, {
        yPercent: 0, rotationX: 0, opacity: 1, duration: 1.1, ease: 'power4.out', stagger: 0.024,
        scrollTrigger: { trigger: el.closest('.reveal-mask') || el, start: 'top 90%', once: true }
      });
    });
  }
  const revealHero = () => {
    if (reduce) return;
    // the title is painted on from the left, the way the brush went, and the pick drops in after it
    if (heroTitle) gsap.to(heroTitle, { clipPath: 'inset(-12% -6% -12% -4%)', duration: 1.25, ease: 'power2.inOut', clearProps: 'clipPath' });
    gsap.to(heroPlay, { scale: 1, opacity: 1, duration: 0.9, ease: 'back.out(1.7)', delay: 0.8, stagger: 0.08 });
    gsap.to(heroLine, { yPercent: 0, duration: 1.2, ease: 'power4.out', stagger: 0.09, delay: 0.3 });
    // the hype sticker goes on last: it comes at the glass, lands and settles
    if (heroHype) gsap.timeline({ delay: 1.75 })
      .fromTo(heroHype, { scale: 1.55, rotation: -16, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: 0.3, ease: 'power3.in' })
      .to(heroHype, { scale: 0.95, duration: 0.07, ease: 'power1.out' })
      .to(heroHype, { scale: 1, duration: 0.55, ease: 'elastic.out(1, 0.45)', clearProps: 'transform' });
  };

  /* ---------- the stage ---------- */
  const stageArt = $('#stage-art'), stageImg = $('#stage-img'), stageSticky = $('#stage-sticky');
  if (fine && stageSticky && !reduce) {
    const artX = gsap.quickTo(stageArt, 'x', { duration: 1.2, ease: 'power3.out' });
    const artY = gsap.quickTo(stageArt, 'y', { duration: 1.2, ease: 'power3.out' });
    stageSticky.addEventListener('pointermove', e => {
      const r = stageSticky.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      stageSticky.style.setProperty('--spot-x', `${(px * 100).toFixed(1)}%`);
      stageSticky.style.setProperty('--spot-y', `${(py * 100).toFixed(1)}%`);
      artX((0.5 - px) * 22); artY((0.5 - py) * 14);
    }, { passive: true });
  }

  /* ---------- shared velocity loop: ticker speed, vinyl spin, image skew, parallax ---------- */
  // each record is a still pressing under a fixed light with one layer that turns: the label and the dust
  const spin1 = $('#vinyl .vinyl-spin');
  const setVinyl = spin1 ? gsap.quickSetter(spin1, 'rotation', 'deg') : null;
  const setDisc2 = $$('#gf-rig .vinyl-spin').map(el => gsap.quickSetter(el, 'rotation', 'deg'));
  const lookImgs = $$('.look-img');
  const setSkews = lookImgs.map(el => gsap.quickSetter(el, 'skewX', 'deg'));
  const shifts = $$('.look-shift');
  const fixedFrames = shifts.map(el => el.closest('[data-gallery="drums"]'));
  const setShifts = shifts.map(el => gsap.quickSetter(el, 'xPercent'));
  const setFocus = lookImgs.map(el => gsap.quickSetter(el, 'scale'));
  let vinylRot = 0, winVel = 0, lastWinX = 0;
  const lookWin = $('#look-window');
  if (!reduce) gsap.ticker.add((time, delta) => {
    vel += (rawVel - vel) * 0.12;
    rawVel *= 0.82;
    if (lookWin) { const x = lookWin.scrollLeft; winVel += ((x - lastWinX) - winVel) * 0.2; lastWinX = x; }
    const speed = Math.min(Math.abs(vel) + Math.abs(winVel), 90);
    // idling it barely turns; with a song on it runs at 33 and a third; scrolling gives it a shove
    vinylRot = (vinylRot + (playing ? 200 : 22) * Math.min(delta, 100) / 1000 + speed * 0.22) % 360;
    if (setVinyl) setVinyl(vinylRot);
    setDisc2.forEach(set => set(vinylRot));
    const skew = clamp((vel + winVel) * 0.09, -7, 7);
    setSkews.forEach(s => s(skew));
    const vw = innerWidth;
    shifts.forEach((el, i) => {
      const r = el.parentNode.getBoundingClientRect();
      if (r.right < 0 || r.left > vw) return;
      const p = clamp((r.left + r.width / 2) / vw);
      if (!fixedFrames[i]) setShifts[i]((p - 0.5) * 9);
      setFocus[i](1 - Math.abs(p - 0.5) * 0.09);
    });
  });

  /* ---------- the record: a 3D jacket you can turn ---------- */
  const recordObject = $('#record-object'), scene = $('#record-scene');
  if (scene && !reduce) {
    gsap.set('#vinyl', { z: -24 }); gsap.set('#inner-sleeve', { z: -12, x: 0, xPercent: -58 }); gsap.set('#sleeve', { z: 0 });
    const setRY = gsap.quickSetter(scene, 'rotationY', 'deg'), setRX = gsap.quickSetter(scene, 'rotationX', 'deg');
    let hover = false, tx = 0, ty = 0, cx = 0, cy = 0, scrollRY = 0;
    if (fine) {
      recordObject.addEventListener('pointerenter', () => { hover = true; });
      recordObject.addEventListener('pointerleave', () => { hover = false; });
      recordObject.addEventListener('pointermove', e => {
        const r = recordObject.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        tx = (px - 0.5) * 22; ty = (0.5 - py) * 14;
        $('#sleeve').style.setProperty('--sheen-rot', `${((px - 0.5) * 40).toFixed(1)}deg`);
      }, { passive: true });
    }
    ScrollTrigger.create({ trigger: '#record', start: 'top bottom', end: 'bottom top', onUpdate: self => { scrollRY = (self.progress - 0.5) * (fine ? 10 : 22); } });
    gsap.ticker.add(t => {
      const ry = hover ? tx : scrollRY + Math.sin(t * 0.6) * 4;
      const rx = hover ? ty : Math.sin(t * 0.45 + 1) * 2.5;
      cx += (ry - cx) * 0.08; cy += (rx - cy) * 0.08;
      setRY(cx); setRX(cy);
    });
  }

  const mm = gsap.matchMedia();

  mm.add({ desktop: '(min-width: 768px)', phone: '(max-width: 767px)', motion: '(prefers-reduced-motion: no-preference)' }, ctx => {
    const { desktop, motion } = ctx.conditions;
    const win = $('#look-window'), rail = $('#look-rail'), looks = $$('.look');
    const idx = $('#look-index'), track = $('#look-track'), prev = $('#look-prev'), next = $('#look-next'), hint = $('#lookbook-hint');
    const setLook = p => {
      track && track.style.setProperty('transform', `scaleX(${(0.05 + clamp(p) * 0.95).toFixed(3)})`);
      const i = Math.round(clamp(p) * (looks.length - 1));
      if (idx) idx.textContent = String(i + 1).padStart(2, '0');
      if (prev) prev.disabled = p < 0.02;
      if (next) next.disabled = p > 0.98;
      return i;
    };
    const nativeLooks = () => {
      const update = () => setLook(win.scrollLeft / Math.max(1, win.scrollWidth - win.clientWidth));
      const go = dir => win.scrollBy({ left: dir * (looks[1].offsetLeft - looks[0].offsetLeft), behavior: motion ? 'smooth' : 'instant' });
      const back = () => go(-1), forward = () => go(1);
      win.addEventListener('scroll', update, { passive: true });
      prev.addEventListener('click', back);
      next.addEventListener('click', forward);
      update();
      if (hint) hint.textContent = desktop ? 'Use the arrows to see the collection' : 'Swipe through the collection';
      return () => {
        win.removeEventListener('scroll', update);
        prev.removeEventListener('click', back);
        next.removeEventListener('click', forward);
      };
    };
    if (!motion) return nativeLooks();

    // Push in on the pedal while the record section slides over the stage.
    const stageTL = gsap.timeline({ scrollTrigger: { trigger: '#stage', start: 'top top', end: 'bottom bottom', scrub: true } });
    if (desktop) {
      stageTL.to(stageArt, { scale: 1.24, ease: 'none', duration: 1 }, 0);
    } else {
      // Open on the sign, pan across the stage to the pedal.
      const panStart = () => -Math.max(0, stageImg.clientWidth * 0.3 - stageSticky.clientWidth / 2);
      const panEnd = () => -Math.max(0, stageImg.clientWidth - stageSticky.clientWidth);
      gsap.set(stageImg, { x: panStart });
      stageTL.fromTo(stageImg, { x: panStart }, { x: panEnd, ease: 'none', duration: 1 }, 0)
        .to(stageArt, { scale: 1.08, ease: 'none', duration: 1 }, 0);
    }
    stageTL
      .to('#stage-copy', { yPercent: -28, opacity: 0, ease: 'none', duration: 0.42 }, 0)
      .to('#stage-foot', { opacity: 0, ease: 'none', duration: 0.3 }, 0)
      .to('#hype', { yPercent: -34, autoAlpha: 0, ease: 'none', duration: 0.42 }, 0)   // autoAlpha: once it has faded it cannot be clicked
      .to('#stage-dim', { opacity: 0.72, ease: 'none', duration: 0.5 }, 0.5);

    // The record comes out of its jacket. On desktop the section holds while the disc slides out, turning as it goes;
    // the paper inner sleeve only shows its edge. On phones it slides out as the record arrives.
    let pulled = 0;
    const spinWithPull = self => { vinylRot = (vinylRot + (self.progress - pulled) * 300 + 360) % 360; pulled = self.progress; };
    if (desktop) {
      const rtl = gsap.timeline({ scrollTrigger: { trigger: '#record', start: 'top top', end: '+=80%', pin: true, scrub: 0.7, anticipatePin: 1, invalidateOnRefresh: true, onUpdate: spinWithPull } });
      rtl.fromTo('#vinyl', { xPercent: 0 }, { xPercent: 66, ease: 'power2.inOut', duration: 1 }, 0.04)
        .fromTo('#inner-sleeve', { xPercent: -58 }, { xPercent: -26, ease: 'power2.inOut', duration: 0.7 }, 0.1)
        .fromTo('.slot-shade', { opacity: 0.4 }, { opacity: 1, ease: 'none', duration: 0.6 }, 0.1);
    } else {
      gsap.fromTo('#vinyl', { xPercent: 0 }, { xPercent: 62, ease: 'none', scrollTrigger: { trigger: '#record-object', start: 'top 88%', end: 'top 12%', scrub: 0.5, onUpdate: spinWithPull } });
      gsap.fromTo('#inner-sleeve', { xPercent: -58 }, { xPercent: -26, ease: 'none', scrollTrigger: { trigger: '#record-object', start: 'top 85%', end: 'top 15%', scrub: 0.5 } });
    }

    // The finale cuts in over the liner notes on a slant.
    gsap.fromTo('#end', { clipPath: 'polygon(0 0, 100% 16%, 100% 100%, 0 100%)' }, { clipPath: 'polygon(0 0, 100% 0%, 100% 100%, 0 100%)', ease: 'none', scrollTrigger: { trigger: '#end', start: 'top bottom', end: 'top 30%', scrub: 0.4 } });

    // Liner notes: the album arrives closed and centred. Pinned, the record slides out from inside the man's jacket,
    // across the lining and on past the edge of the sleeve, turning as it comes; then the album settles beside the
    // notes and the words light up. On phones the album sits above the notes and the record comes out as it arrives.
    const rig = $('#gf-rig'), words = $$('#notes-body .w');
    const record2 = $('#gf-disc'), recShade = $('#gf-shade');
    if (words.length) gsap.set(words, { opacity: 0.28 });
    if (rig && record2 && recShade) {
      // where the record sits, in cover widths: tucked inside the jacket, and at rest. The record is 96% of the cover
      // wide and the jacket's shadow is a full cover wide, so the same move is two different percentages.
      const IN = -0.8, OUT = 0.74;
      const disc = tx => ({ x: 0, xPercent: tx / 0.96 * 100 }), shade = tx => ({ x: 0, xPercent: -tx * 100 });
      gsap.set(record2, disc(IN)); gsap.set(recShade, shade(IN));
      let pulled2 = 0;
      const spinWithPull2 = self => { vinylRot = (vinylRot + (self.progress - pulled2) * 260 + 360) % 360; pulled2 = self.progress; };
      // the record and the jacket's shadow on it move in step: the shadow stays with the cover while the record slides under it
      const slideOut = (tl, at, dur) => tl
        .fromTo(record2, disc(IN), { ...disc(OUT), ease: 'sine.inOut', duration: dur }, at)
        .fromTo(recShade, shade(IN), { ...shade(OUT), ease: 'sine.inOut', duration: dur }, at);
      if (desktop) {
        const page = () => rig.offsetWidth;
        const restX = () => -(0.235 * innerWidth + 0.2052 * page());   // the same place the stylesheet rests it
        gsap.set(rig, { x: 0, y: 0, scale: 1 });
        gsap.set('.notes-copy', { opacity: 0, x: 28 });
        // the album settles onto the table as the spread rises into view
        gsap.fromTo('#gatefold', { y: () => innerHeight * 0.1, scale: 0.92 }, { y: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: '#notes', start: 'top bottom', end: 'top top', scrub: 0.5, invalidateOnRefresh: true } });
        const ntl = gsap.timeline({ scrollTrigger: { trigger: '#notes', start: 'top top', end: '+=160%', pin: true, scrub: 0.7, anticipatePin: 1, invalidateOnRefresh: true, onUpdate: spinWithPull2 } });
        slideOut(ntl, 0.02, 1)
          .fromTo(rig, { x: 0, scale: 1 }, { x: restX, scale: 0.57, ease: 'power2.inOut', duration: 0.7, immediateRender: false }, 0.56)
          .to('.notes-copy', { opacity: 1, x: 0, ease: 'power2.out', duration: 0.4 }, 1.1);
        if (words.length) ntl.to(words, { opacity: 1, ease: 'none', stagger: 0.004, duration: 0.3 }, 1.2);
        ntl.from('#facts > div', { y: 24, opacity: 0, ease: 'power3.out', stagger: 0.05, duration: 0.3 }, 1.42)
          .from('.notes-actions', { y: 16, opacity: 0, ease: 'power3.out', duration: 0.26 }, 1.56);
      } else {
        slideOut(gsap.timeline({ scrollTrigger: { trigger: '#notes', start: 'top 80%', end: 'top 6%', scrub: 0.5, onUpdate: spinWithPull2 } }), 0, 1);
        if (words.length) gsap.to(words, { opacity: 1, ease: 'none', stagger: 0.02, scrollTrigger: { trigger: '#notes-body', start: 'top 78%', end: 'bottom 42%', scrub: 0.4 } });
        gsap.from('#facts > div', { y: 26, opacity: 0, duration: 0.9, ease: 'power3.out', stagger: 0.08, scrollTrigger: { trigger: '#facts', start: 'top 88%', once: true } });
      }
    }

    // The bill steps in, name by name, and the gold on each name catches the light as it lands (.is-lit starts the glint).
    gsap.from('#bill li', { y: 22, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.07, scrollTrigger: { trigger: '#bill', start: 'top 88%', once: true, onEnter: () => $('#bill').classList.add('is-lit') } });

    // Finale: the pedal rises with his foot held over the treadle, toe up. Once you have arrived (the page has come to
    // rest with the pedal on screen) the foot comes down in one smooth, timed press; it lifts again if you go back up
    // the page. Once it is down he keeps working the wah: slowly, or in time when a song is on.
    gsap.fromTo('#stomp', { yPercent: 16, scale: 0.9 }, { yPercent: -4, scale: 1, ease: 'none', scrollTrigger: { trigger: '#end', start: 'top bottom', end: 'bottom bottom', scrub: 0.6 } });
    const foot = $('#stomp-foot'), stompGlow = $('.stomp-glow');
    const press = { p: 0, lean: 0 };
    if (foot) {
      if (foot._off) foot._off();   // this block runs again when the window crosses the phone width: drop the last run's listeners
      // degrees about the hinge. UP: the toe lifted. DOWN: exactly as the artwork draws it, the treadle resting on top of the
      // base, just above the L of the name. Any further and it sinks into the metal, so the foot is never let past it.
      const UP = -9, DOWN = 0;
      const setFoot = gsap.quickSetter(foot, 'rotation', 'deg');
      const setGlow = stompGlow ? gsap.quickSetter(stompGlow, 'opacity') : null;
      gsap.set(foot, { rotation: UP });
      const pressDown = gsap.to(press, { p: 1, duration: 1.25, ease: 'power2.inOut', paused: true });
      // the press waits for you: it plays once scrolling has stopped with most of the pedal on screen, so it is seen whole
      const pedal = $('#stomp');
      const pedalOnScreen = () => { const r = pedal.getBoundingClientRect(); return (Math.min(r.bottom, innerHeight) - Math.max(r.top, 0)) / (r.height || 1); };
      const arrive = gsap.delayedCall(0.18, () => { if (pedalOnScreen() > 0.75) pressDown.play(); }).pause();
      const onScroll = () => arrive.restart(true);
      window.addEventListener('scroll', onScroll, { passive: true });
      ScrollTrigger.create({ trigger: '#end', start: 'top 62%', onLeaveBack: () => pressDown.reverse() });
      arrive.restart(true);   // the page may have loaded already there
      gsap.from('.finale-copy', { y: 24, ease: 'power2.out', scrollTrigger: { trigger: '#end', start: 'top 34%', end: 'bottom bottom', scrub: 0.6 } });
      let phase = 0;
      const tick = (time, delta) => {
        if (press.p <= 0.001 && press.lean === 0) { setFoot(UP); if (setGlow) setGlow(0); return; }
        // the rock waits until the press has landed, then starts from the bottom of it
        const settled = clamp((press.p - 0.86) / 0.14);
        if (!settled) phase = 0;
        else if (press.p >= 1) phase += Math.min(delta, 100) / 1000 * (playing ? Math.PI * 2 * 104 / 120 : Math.PI * 2 * 0.3);
        const lift = settled * settled * (0.5 - 0.5 * Math.cos(phase));       // 0 toe down .. 1 eased back
        setFoot(Math.min(DOWN, UP + (DOWN - UP) * press.p - 2.3 * lift + press.lean));   // the base is a hard stop
        if (setGlow) setGlow(0.72 * press.p * (1 - 0.3 * lift));
      };
      gsap.ticker.add(tick);
      foot._off = () => { window.removeEventListener('scroll', onScroll); gsap.ticker.remove(tick); };
    }
    if (fine) {
      const fin = $('#end'), art = $('#finale-art');
      const ryTo = gsap.quickTo(art, 'rotationY', { duration: 0.9, ease: 'power3.out' });
      const rxTo = gsap.quickTo(art, 'rotationX', { duration: 0.9, ease: 'power3.out' });
      fin.addEventListener('pointermove', e => {
        const r = fin.getBoundingClientRect();
        ryTo(((e.clientX - r.left) / r.width - 0.5) * 16); rxTo((0.5 - (e.clientY - r.top) / r.height) * 10);
      }, { passive: true });
      fin.addEventListener('pointerleave', () => { ryTo(0); rxTo(0); });
      const cta = $('#finale-cta');
      cta.addEventListener('pointerenter', () => gsap.to(press, { lean: 0.8, duration: 0.45, ease: 'power2.out' }));   // he leans in on Play
      cta.addEventListener('pointerleave', () => gsap.to(press, { lean: 0, duration: 0.7, ease: 'sine.inOut' }));
    }
    gsap.fromTo('#footer-mark', { scale: 0.9, opacity: 0.5 }, { scale: 1, opacity: 1, ease: 'none', scrollTrigger: { trigger: '.footer', start: 'top bottom', end: 'bottom bottom', scrub: true } });

    // Merch: the grand drape gathers to the wings, the house lights come up and the looks rise, then the rail scrolls sideways
    // (pinned on desktop, swiped on phones).
    const curtain = $('#curtain'), drapeL = $('.drape-l'), drapeR = $('.drape-r');
    const drawOpen = (tl, dur, at) => tl
      .to(drapeL, { scaleX: 0.05, xPercent: -12, ease: 'power2.inOut', duration: dur }, at)
      .to(drapeR, { scaleX: 0.05, xPercent: 12, ease: 'power2.inOut', duration: dur }, at + dur * 0.05)
      .to('.curtain-title', { opacity: 0, scale: 1.06, y: -12, ease: 'power2.in', duration: dur * 0.38 }, at)
      .to('.curtain-spot', { opacity: 0, ease: 'power1.inOut', duration: dur * 0.5 }, at + dur * 0.3);
    if (fine) looks.forEach(look => {
      const a = look.firstElementChild, img = $('.look-img', look);
      const ry = gsap.quickTo(img, 'rotationY', { duration: 0.6, ease: 'power2.out' });
      const rx = gsap.quickTo(img, 'rotationX', { duration: 0.6, ease: 'power2.out' });
      a.addEventListener('pointermove', e => {
        const r = img.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        ry((px - 0.5) * 12); rx((0.5 - py) * 9);
        img.style.setProperty('--sx', `${(px * 100).toFixed(1)}%`); img.style.setProperty('--sy', `${(py * 100).toFixed(1)}%`);
      }, { passive: true });
      a.addEventListener('pointerleave', () => { ry(0); rx(0); });
    });
    if (desktop) {
      const dist = () => Math.max(0, rail.scrollWidth - win.clientWidth);
      const screens = Math.max(1, dist() / innerHeight);
      const CURTAIN = 1;      // viewport heights of scroll the curtain takes to draw open
      let railTween = null;
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: '#stagewear', start: 'top top', end: () => '+=' + (dist() + innerHeight * CURTAIN), pin: true, scrub: 0.8,
          invalidateOnRefresh: true, anticipatePin: 1,
          onUpdate: () => { if (railTween) setLook(railTween.progress()); }
        }
      });
      drawOpen(tl, CURTAIN * 0.92, 0)
        .fromTo('.lookbook-head', { y: 50, opacity: 0 }, { y: 0, opacity: 1, ease: 'power3.out', duration: CURTAIN * 0.55 }, CURTAIN * 0.42)
        .fromTo(looks, { y: 120, opacity: 0, scale: 0.94 }, { y: 0, opacity: 1, scale: 1, ease: 'power3.out', duration: CURTAIN * 0.8, stagger: CURTAIN * 0.07 }, CURTAIN * 0.22)
        .set(curtain, { display: 'none' }, CURTAIN);
      railTween = gsap.to(rail, { x: () => -dist(), ease: 'none', duration: screens });
      tl.add(railTween, CURTAIN * 0.88);
      const go = dir => {
        const st = tl.scrollTrigger;
        const i = clamp(Math.round(railTween.progress() * (looks.length - 1)) + dir, 0, looks.length - 1);
        const t = (CURTAIN * 0.88 + (i / (looks.length - 1)) * screens) / tl.duration();
        scrollTo(st.start + t * (st.end - st.start), { duration: 1.1 });
      };
      const back = () => go(-1), forward = () => go(1);
      prev.addEventListener('click', back);
      next.addEventListener('click', forward);
      setLook(0);
      if (hint) hint.textContent = 'Scroll to move through the collection';
      return () => {
        prev.removeEventListener('click', back);
        next.removeEventListener('click', forward);
      };
    }
    // phone / tablet: the drape draws open as the section arrives, then the rail is a native swipe
    const ptl = gsap.timeline({ scrollTrigger: { trigger: '#stagewear', start: 'top 92%', end: 'top -5%', scrub: 0.6 } });
    drawOpen(ptl, 1, 0)
      .fromTo('.lookbook-head', { y: 40, opacity: 0 }, { y: 0, opacity: 1, ease: 'power3.out', duration: 0.8 }, 0.15)
      .fromTo(looks, { y: 60, opacity: 0 }, { y: 0, opacity: 1, ease: 'power3.out', duration: 0.8, stagger: 0.08 }, 0.2)
      .set(curtain, { display: 'none' });
    return nativeLooks();
  });
  // the merch pin is created after the triggers below it, so refresh in page order or their starts miss its spacing
  if (hasGsap) ScrollTrigger.sort();

  /* ---------- "bubbl'n": the gold bubbles in Craig's note rest while the note is off screen ---------- */
  const fizzNote = $('.bill-note');
  if (fizzNote && 'IntersectionObserver' in window) {
    new IntersectionObserver(es => es.forEach(e => fizzNote.classList.toggle('is-still', !e.isIntersecting)), { rootMargin: '120px 0px' }).observe(fizzNote);
  }
  // A biography changes the positions of the studio and finale below the bill.
  $$('#bill details').forEach(bio => bio.addEventListener('toggle', () => {
    if (hasGsap) ScrollTrigger.refresh();
  }));
  /* Both studio previews open from their own sleeve into the same story player. */
  function initStudioPlayer() {
    if (!story || !storyLinks.length || !storyVid || typeof story.showModal !== 'function') return;
    const toggleVideo = $('.story-toggle', story), error = $('.story-error', story);
    let ringArt;
    const glow = [$('.story-ambient', story), $('.story-fizz', story)];
    const iris = hasGsap && !reduce;
    let raf = 0, closing = false;
    storyLinks.forEach(link => link.setAttribute('aria-haspopup', 'dialog'));
    const progress = () => {
      if (storyVid.duration > 0) storyBar.style.setProperty('--p', (storyVid.currentTime / storyVid.duration).toFixed(4));
      raf = story.open ? requestAnimationFrame(progress) : 0;
    };
    const ring = () => {                                // the card's circle, measured from the frame's corner
      const r = ringArt.getBoundingClientRect(), f = storyFrame.getBoundingClientRect();
      const x = r.left + r.width / 2 - f.left, y = r.top + r.height / 2 - f.top;
      const far = Math.max(Math.hypot(x, y), Math.hypot(f.width - x, y), Math.hypot(x, f.height - y), Math.hypot(f.width - x, f.height - y)) + 4;
      return { x: Math.round(x), y: Math.round(y), r: Math.round(Math.min(r.width, r.height) / 2), far: Math.round(far) };
    };
    storyLinks.forEach(link => link.addEventListener('click', e => {
      if (!plainClick(e)) return;
      e.preventDefault();
      ringArt = $('.lab-frame', link);
      const cover = $('img', link);
      const label = link.dataset.title + ' — ' + link.dataset.artist;
      $('#story-title').textContent = label;
      $('.story-ambient', story).src = cover.src;
      storyFrame.style.setProperty('--ratio', cover.getAttribute('width') / cover.getAttribute('height'));
      storyVid.poster = cover.src;
      error.hidden = true;
      $('a', error).href = link.href;
      if (!openDialog(story, link)) return;
      wantPlay = false;
      closing = false;
      story.classList.remove('is-paused');
      storyBar.style.setProperty('--p', 0);
      // A keyboard switch can arrive before the audio element dispatches 'playing'.
      if (sound && !sound.paused) sound.pause();
      if (!isSound() && yt && ytState === 'ready') { try { yt.pauseVideo(); } catch (err) { /* player gone */ } }
      storyVid.src = link.href;
      storyVid.muted = false;
      storyVid.play().catch(() => {
        if (story.open && !closing && storyVid.paused) {
          story.classList.add('is-paused');
          toggleVideo.setAttribute('aria-label', 'Play video');
        }
      });
      storyState();
      cancelAnimationFrame(raf); raf = requestAnimationFrame(progress);
      if (iris) {
        const o = ring();
        gsap.fromTo(storyFrame, { clipPath: `circle(${o.r}px at ${o.x}px ${o.y}px)` }, { clipPath: `circle(${o.far}px at ${o.x}px ${o.y}px)`, duration: 0.85, ease: 'power3.inOut', clearProps: 'clipPath' });
        gsap.fromTo(glow, { opacity: 0 }, { opacity: i => (i === 0 ? 0.3 : 1), duration: 0.9, ease: 'power2.out', clearProps: 'opacity' });
      }
    }));
    const shut = () => {
      if (!story.open || closing) return;
      closing = true;
      storyVid.pause();
      if (iris) {
        const o = ring();
        gsap.fromTo(storyFrame, { clipPath: `circle(${o.far}px at ${o.x}px ${o.y}px)` }, { clipPath: `circle(${o.r}px at ${o.x}px ${o.y}px)`, duration: 0.5, ease: 'power3.in', onComplete: () => closeDialog(story) });
        gsap.to(glow, { opacity: 0, duration: 0.45, ease: 'power2.in' });
      } else closeDialog(story);
    };
    story.addEventListener('close', () => {
      storyVid.pause(); cancelAnimationFrame(raf); raf = 0; closing = false;
      if (hasGsap) { gsap.killTweensOf([storyFrame, ...glow]); gsap.set([storyFrame, ...glow], { clearProps: 'clipPath,opacity' }); }
      story.classList.remove('is-paused');
      storyVid.removeAttribute('src'); storyVid.load();
    });
    story.addEventListener('cancel', e => { e.preventDefault(); shut(); });           // Escape closes back into the ring
    story.addEventListener('click', e => { if (!e.target.closest('.story-frame')) shut(); });
    $('.story-close', story).addEventListener('click', shut);
    toggleVideo.addEventListener('click', () => {
      if (storyVid.paused) storyVid.play().catch(() => {});
      else storyVid.pause();
    });
    storyVid.addEventListener('error', () => {
      if (story.open && storyVid.hasAttribute('src')) error.hidden = false;
    });
    storyVid.addEventListener('pause', () => {
      if (!closing && !storyVid.ended) story.classList.add('is-paused');
      toggleVideo.setAttribute('aria-label', 'Play video');
    });
    storyVid.addEventListener('play', () => {
      story.classList.remove('is-paused');
      toggleVideo.setAttribute('aria-label', 'Pause video');
    });
    storyVid.addEventListener('ended', shut);
    storyVid.addEventListener('volumechange', storyState);
    storySound.addEventListener('click', () => {
      storyVid.muted = !storyVid.muted;
      if (!storyVid.muted && playing) quietStory();
      if (storyVid.paused) { const go = storyVid.play(); if (go && go.catch) go.catch(() => {}); }
      storyState();
    });
    storyState();
  }

  /* ---------- ticker: wordmark marquee, faster when you scroll ---------- */
  const tickerRail = $('#ticker-rail');
  if (tickerRail && !reduce) {
    const set = tickerRail.firstElementChild;
    const w = set.offsetWidth;
    let guard = 0;
    while (tickerRail.scrollWidth < innerWidth * 2 + w && guard++ < 12) tickerRail.appendChild(set.cloneNode(true));
    const tick = gsap.to(tickerRail, { x: -w, duration: Math.max(8, w / 55), ease: 'none', repeat: -1 });
    let boost = 1;
    gsap.ticker.add(() => {
      const target = 1 + Math.min(Math.abs(vel) / 8, 6);
      boost += (target - boost) * 0.08;
      tick.timeScale(boost);
    });
  }

  /* ---------- intro: wordmark paints in, lights come up, mark docks into the pill ---------- */
  const intro = $('#intro'), mark = $('#intro-mark'), line = $('#intro-line');
  let seen = false;
  try { seen = sessionStorage.getItem('ks-intro') === '1'; } catch (e) { /* storage blocked */ }
  const finishBoot = () => { ScrollTrigger.refresh(); onScroll(); };
  if (!intro || reduce || seen || window.scrollY > 40) {
    intro && intro.remove();
    pill && pill.classList.remove('is-hidden');
    revealHero();
    finishBoot();
  } else {
    try { sessionStorage.setItem('ks-intro', '1'); } catch (e) { /* storage blocked */ }
    intro.classList.add('is-live');
    pill && pill.classList.add('is-hidden');
    lenis && lenis.stop();
    gsap.set('#stage-dim', { opacity: 1 });
    gsap.set(stageImg, { scale: 1.1, transformOrigin: '72% 62%' });
    const tl = gsap.timeline({
      defaults: { ease: 'power3.inOut' },
      onComplete: () => { intro.remove(); lenis && lenis.start(); finishBoot(); }
    });
    tl.to(line, { scaleX: 1, duration: 1.2 }, 0.15)
      .to(mark, { clipPath: 'inset(0 0% 0 0)', duration: 1.35 }, 0.2)
      .to(line, { opacity: 0, duration: 0.35 }, 1.45)
      .to(intro, { backgroundColor: 'rgba(10,8,7,0)', duration: 0.6, ease: 'power2.inOut' }, 1.5)
      .to('#stage-dim', { opacity: 0, duration: 1.4, ease: 'power2.out' }, 1.5)
      .to(stageImg, { scale: 1, duration: 1.8, ease: 'power2.out' }, 1.5)
      .add(() => {
        const b = mark.getBoundingClientRect(), t = pillBrandImg.getBoundingClientRect();
        if (!t.width) return;
        gsap.to(mark, {
          x: t.left + t.width / 2 - (b.left + b.width / 2),
          y: t.top + t.height / 2 - (b.top + b.height / 2),
          scale: t.width / b.width, duration: 1.05, ease: 'power3.inOut'
        });
      }, 1.75)
      .add(() => { pill && pill.classList.remove('is-hidden'); }, 2.55)
      .add(revealHero, 2.15)
      .to(mark, { opacity: 0, duration: 0.25 }, 2.75);
    const skipIntro = () => { if (tl.progress() < 1) tl.progress(1); };
    ['wheel', 'touchmove', 'keydown'].forEach(type => window.addEventListener(type, skipIntro, { passive: true, once: true }));
  }

  // ScrollTrigger already handles page load and resize. The images reserve their
  // own space, so decoding a lazy image must not tear down and rebuild the pins.
  if (document.fonts?.status === 'loading') document.fonts.ready.then(() => ScrollTrigger.refresh(true));
})();

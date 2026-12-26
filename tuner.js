(() => {
  const radio = document.querySelector('.ks-tuner');
  if (!radio) return;
  const dial = radio.querySelector('.ks-wheel');
  const keys = [...radio.querySelectorAll('[data-fm]')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const precise = matchMedia('(hover: hover) and (pointer: fine)');
  const parked = Number(dial.defaultValue);
  let saved = dial.valueAsNumber;
  let hover = null;
  let armed = null;
  let timer;
  let touched = false;
  let turn = null;
  let cancelTap = null;

  // Both frequency scales are painted on the same glass. Only the pointer moves.
  function show(mhz) {
    const pos = (mhz - Number(dial.min)) / (dial.max - dial.min);
    radio.style.setProperty('--station', (pos * 100).toFixed(2) + '%');
    // At rest both witness marks point straight up. The engraved faces stay fixed.
    radio.style.setProperty('--sweep', ((mhz - parked) * 8).toFixed(2) + 'deg');
    for (const key of keys) key.classList.toggle('tuned', Number(key.dataset.fm) === mhz);
  }
  function tune(mhz) {
    touched = true;
    saved = mhz;
    dial.value = String(mhz);
    const label = keys.find(key => Number(key.dataset.fm) === mhz)?.textContent.trim();
    dial.setAttribute('aria-valuetext', mhz.toFixed(1) + ' FM' + (label ? ', ' + label : ''));
    show(saved);
  }
  function restore() {
    const key = armed || hover || keys.find(k => k.matches(':focus-visible'));
    show(key ? Number(key.dataset.fm) : saved);
  }
  for (const key of keys) {
    key.addEventListener('pointerenter', e => {
      if (!turn && e.pointerType !== 'touch' && precise.matches && !e.buttons) {
        touched = true;
        hover = key;
        restore();
      }
    });
    key.addEventListener('pointerleave', () => {
      if (hover === key) hover = null;
      if (!turn) restore();
    });
    key.addEventListener('focus', () => {
      if (key.matches(':focus-visible')) { touched = true; hover = null; show(Number(key.dataset.fm)); }
    });
    key.addEventListener('blur', () => { if (!armed) show(saved); });
    key.addEventListener('pointerdown', e => {
      if (!e.isPrimary || e.button !== 0) return;
      touched = true;
      cancelTap = null;
      armed = key;
      if (e.target.closest('.ks-knob')) {
        // A tap activates the engraving. A pull to the right or up turns
        // the tuning shaft, preserving the parked frequency on release.
        turn = {id:e.pointerId, key, x:e.clientX, y:e.clientY, origin:saved, moved:false};
        key.setPointerCapture(e.pointerId);
      }
      show(Number(key.dataset.fm));
    });
    // No delay or synthetic click: the links, download and contact dialog stay native.
    key.addEventListener('click', e => {
      if (cancelTap === key && e.detail) {
        e.preventDefault();
        e.stopPropagation();
        cancelTap = null;
        return;
      }
      armed = hover = null;
      tune(Number(key.dataset.fm));
      clearTimeout(timer);
      for (const other of keys) other.classList.toggle('latched', key === other);
      timer = setTimeout(() => key.classList.remove('latched'), 245);
    });
  }
  radio.addEventListener('dragstart', e => { if (turn) e.preventDefault(); });
  radio.addEventListener('pointermove', e => {
    if (!turn || e.pointerId !== turn.id) return;
    const dx = e.clientX - turn.x, dy = turn.y - e.clientY;
    if (!turn.moved && Math.hypot(dx, dy) < 6) return;
    turn.moved = true;
    hover = armed = null;
    radio.classList.add('turning','dragging');
    dial.value = String(turn.origin + (dx + dy) / 8);
    tune(dial.valueAsNumber);
  });
  function release(e) {
    if (turn) {
      if (e && e.pointerId !== turn.id) return;
      if (turn.moved) {
        const key = cancelTap = turn.key;
        setTimeout(() => { if (cancelTap === key) cancelTap = null; }, 450);
        if (e?.type === 'pointercancel') tune(turn.origin);
      }
      turn = null;
      radio.classList.remove('turning');
    }
    if (armed) { armed = null; restore(); }
    radio.classList.remove('dragging');
  }
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', release);
  window.addEventListener('blur', () => { hover = armed = null; release(); show(saved); });
  dial.addEventListener('pointerdown', () => {
    touched = true;
    hover = null;
    radio.classList.add('dragging');
  });
  dial.addEventListener('input', () => {
    touched = true;
    hover = null;
    tune(dial.valueAsNumber);
  });
  dial.addEventListener('focus', () => show(saved));
  show(saved);
  radio.addEventListener('pointermove', e => {
    if (!precise.matches || reduced.matches) return;
    const box = radio.getBoundingClientRect();
    radio.style.setProperty('--gleam', (20 + 60 * (e.clientX - box.left) / box.width).toFixed(1) + '%');
  });
  radio.addEventListener('pointerleave', () => radio.style.removeProperty('--gleam'));
  if (!reduced.matches && 'IntersectionObserver' in window) {
    const entry = new IntersectionObserver(([item]) => {
      if (!item.isIntersecting) return;
      entry.disconnect();
      if (touched || reduced.matches) return;
      radio.classList.add('starting');
      requestAnimationFrame(() => requestAnimationFrame(() => radio.classList.remove('starting')));
    }, {threshold: .55});
    entry.observe(radio);
  }
})();

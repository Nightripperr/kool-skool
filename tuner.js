(() => {
  const radio = document.querySelector('.ks-tuner');
  if (!radio) return;
  const keys = radio.querySelectorAll('[data-fm]');
  for (const key of keys) {
    key.addEventListener('click', () => {
      radio.style.setProperty('--station', ((Number(key.dataset.fm)-88)*5)+'%');
      keys.forEach(k => k.classList.toggle('tuned', k === key));
      key.classList.remove('pulse');
      void key.offsetWidth;
      key.classList.add('pulse');
      clearTimeout(key.releaseTimer);
      key.releaseTimer = setTimeout(() => key.classList.remove('pulse'), 330);
    });
  }
})();

// garrett michaud — photographs
// Two small jobs: (1) fade photos in as you scroll, (2) the full-screen viewer.

(() => {
  const buttons = [...document.querySelectorAll('.frame button')];
  const total = buttons.length;
  const pad = (n) => String(n).padStart(3, '0');

  // Header says "N frames": keep it in sync with however many photos are on the page.
  document.querySelectorAll('[data-count]').forEach((el) => (el.textContent = total));

  /* ---------- 1. fade-in on scroll ---------- */
  const frames = document.querySelectorAll('.frame');
  if ('IntersectionObserver' in window) {
    const seen = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            seen.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px' }
    );
    frames.forEach((f) => seen.observe(f));
  } else {
    frames.forEach((f) => f.classList.add('in')); // old browsers: just show everything
  }

  /* ---------- 2. full-screen viewer ---------- */
  const viewer = document.getElementById('viewer');
  if (!viewer || !total) return;

  const img = viewer.querySelector('.viewer-img');
  const count = viewer.querySelector('.viewer-count');
  let current = 0;

  function show(i) {
    current = (i + total) % total;              // wraps around at both ends
    const b = buttons[current];

    img.classList.remove('ready');
    img.onload = () => img.classList.add('ready');
    img.src = b.dataset.full;
    img.alt = b.querySelector('img').alt;
    count.textContent = `${pad(current + 1)} / ${pad(total)}`;

    // quietly load the neighbours so next/previous feels instant
    [current - 1, current + 1].forEach((n) => {
      new Image().src = buttons[(n + total) % total].dataset.full;
    });
  }

  buttons.forEach((b, i) =>
    b.addEventListener('click', () => {
      show(i);
      document.body.classList.add('locked');
      viewer.showModal();
    })
  );

  viewer.querySelector('.viewer-close').addEventListener('click', () => viewer.close());
  viewer.querySelector('.viewer-prev').addEventListener('click', () => show(current - 1));
  viewer.querySelector('.viewer-next').addEventListener('click', () => show(current + 1));

  // clicking the black space around the photo closes it
  viewer.addEventListener('click', (e) => {
    if (e.target === viewer) viewer.close();
  });

  // runs on close, however it happened (button, Esc key, backdrop)
  viewer.addEventListener('close', () => document.body.classList.remove('locked'));

  // keyboard: ← → to browse (Esc to close is built in)
  document.addEventListener('keydown', (e) => {
    if (!viewer.open) return;
    if (e.key === 'ArrowLeft') show(current - 1);
    if (e.key === 'ArrowRight') show(current + 1);
  });

  // phones: swipe left / right
  let startX = 0;
  viewer.addEventListener('touchstart', (e) => (startX = e.touches[0].clientX), { passive: true });
  viewer.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
  });
})();

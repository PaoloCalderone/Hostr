/* Background lines, the same as sessionprimer.paolinosound.com. */
(() => {
  'use strict';
  const canvas = document.getElementById('wave');
  const motion = document.getElementById('motion');
  const ctx = canvas.getContext('2d');
  const labels = document.documentElement.lang === 'it'
    ? { play: 'Avvia lo sfondo animato', pause: 'Ferma lo sfondo animato' }
    : { play: 'Play background animation', pause: 'Pause background animation' };
  const icons = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg>',
  };
  const alphas = [0.16, 0.34, 0.1, 0.24];
  let width = 0, height = 0, clock = 0, last = 0, frame = 0;
  // Moves for everyone by design, like home and mix. The button stops it.
  let still = false;

  function draw() {
    ctx.clearRect(0, 0, width, height);
    const shift = scrollY * 0.55;
    // Uneven spacing, repeated for as far as the page has been scrolled.
    for (let row = 0, base = 60; base - shift < height + 20; row++, base += 70 + (row * 97) % 150) {
      if (base - shift < -20) continue;
      const freq = 4 + (row % 5) * 1.3;
      const phase = clock * (0.28 + (row % 8) * 0.035);
      const amp = 3 + (row % 4) * 1.2;
      ctx.beginPath();
      for (let x = 0; x <= width + 8; x += 8) {
        const n = x / width;
        const y = base - shift + (Math.sin(n * freq + phase) + Math.sin(n * freq * 3.1 - phase * 0.7) * 0.35) * amp;
        if (x) ctx.lineTo(x, y); else ctx.moveTo(x, y);
      }
      ctx.strokeStyle = 'rgba(201,242,79,' + alphas[row % 4] + ')';
      ctx.stroke();
    }
  }
  function resize() {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    draw();
  }
  function loop(now) {
    clock += Math.min((now - last) / 1000, 0.05);
    last = now;
    draw();
    frame = requestAnimationFrame(loop);
  }
  function apply() {
    document.documentElement.classList.toggle('is-still', still);
    motion.innerHTML = still ? icons.play : icons.pause;
    motion.setAttribute('aria-label', still ? labels.play : labels.pause);
    cancelAnimationFrame(frame);
    if (!still) { last = performance.now(); frame = requestAnimationFrame(loop); }
  }
  motion.hidden = false;
  motion.onclick = () => { still = !still; apply(); };
  addEventListener('resize', resize);
  addEventListener('scroll', () => { if (still) draw(); }, { passive: true });
  resize();
  apply();
})();

// Scribble Around · scribblearound.com. No tracking, no third-party requests.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  if (!reduce.matches) root.classList.add('motion');

  // The ramp: the header's lower edge, from the Catch icon. The star rolls down it as the page scrolls;
  // at the end the ramp turns up and catches it, as in the icon and at the end of the brand film.
  const ramp = document.querySelector('.ramp svg');
  if (ramp) {
    const NS = 'http://www.w3.org/2000/svg';
    const line = document.createElementNS(NS, 'path');
    const star = document.createElementNS(NS, 'path');
    line.setAttribute('class', 'line');
    star.setAttribute('class', 'star');
    ramp.append(line, star);
    const H = 30, R = 10;
    const pts = [];
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + (k * Math.PI) / 5, r = k % 2 ? R * 0.48 : R;
      pts.push(`${(r * Math.cos(a)).toFixed(2)},${(r * Math.sin(a)).toFixed(2)}`);
    }
    star.setAttribute('d', `M${pts.join('L')}Z`);
    let W = 0, x0 = 0, x1 = 0, catchW = 70;
    const y = (x) => {
      const u = (x - x0) / (x1 - x0);
      const wobble = 0.16 * Math.sin(2 * Math.PI * ((x - x0) / 520 + 0.15)) + 0.06 * Math.sin(2 * Math.PI * ((x - x0) / 190 + 0.4));
      const t = Math.max(0, (x - (x1 - catchW)) / catchW);
      return (0.42 + 0.14 * u + wobble - 1.0 * t * t) * H;
    };
    const layout = () => {
      W = ramp.clientWidth;
      x0 = Math.min(28, W * 0.04);
      x1 = W - x0;
      catchW = Math.min(80, W * 0.12);
      let d = `M${x0},${y(x0).toFixed(1)}`;
      for (let x = x0 + 6; x < x1; x += 6) d += `L${x.toFixed(1)},${y(x).toFixed(1)}`;
      d += `L${x1},${y(x1).toFixed(1)}`;
      line.setAttribute('d', d);
      place();
    };
    const place = () => {
      const max = root.scrollHeight - innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
      const sx = x0 + R * 2 + p * (x1 - x0 - R * 4.6);
      const slope = (y(sx + 3) - y(sx - 3)) / 6;
      const n = Math.hypot(1, slope);
      const lift = 2.5 + R * 0.86;
      const roll = ((sx - x0) / (2 * Math.PI * R)) * 360;
      star.setAttribute('transform', `translate(${(sx + (slope / n) * lift).toFixed(1)} ${(y(sx) - lift / n).toFixed(1)}) rotate(${roll.toFixed(1)})`);
    };
    let queued = false;
    addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; place(); }); } }, { passive: true });
    addEventListener('resize', layout);
    layout();
  }

  // Silent loops of real play: they run only while on screen, start at their poster frame (the #t in
  // their source) and never run when the visitor prefers reduced motion. Each has a pause button.
  const loops = [...document.querySelectorAll('video[data-loop]')];
  const shouldPlay = new Map();
  const sync = (v) => {
    const btn = v.parentElement.querySelector('.video-toggle');
    const want = shouldPlay.get(v) && !v.dataset.paused && !reduce.matches;
    if (want) v.play().catch(() => {}); else v.pause();
    if (btn) {
      const playing = !v.dataset.paused && !reduce.matches;
      btn.setAttribute('aria-pressed', String(playing));
      btn.setAttribute('aria-label', playing ? 'Pause video' : 'Play video');
    }
  };
  if (loops.length) {
    const io = new IntersectionObserver((entries) => entries.forEach((e) => { shouldPlay.set(e.target, e.isIntersecting); sync(e.target); }), { threshold: 0.3 });
    loops.forEach((v) => {
      v.muted = true;
      io.observe(v);
      const btn = v.parentElement.querySelector('.video-toggle');
      if (btn) btn.addEventListener('click', () => {
        if (reduce.matches) { // a deliberate request to watch
          if (v.paused) { v.play().catch(() => {}); btn.setAttribute('aria-pressed', 'true'); btn.setAttribute('aria-label', 'Pause video'); }
          else { v.pause(); btn.setAttribute('aria-pressed', 'false'); btn.setAttribute('aria-label', 'Play video'); }
          return;
        }
        if (v.dataset.paused) delete v.dataset.paused; else v.dataset.paused = '1';
        sync(v);
      });
    });
    reduce.addEventListener('change', () => loops.forEach(sync));
  }

  // Sections rise in as they arrive.
  if (!reduce.matches) {
    const io = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
    document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
  }
})();

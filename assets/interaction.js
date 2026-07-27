(() => {
  const canvas = document.getElementById('interaction-canvas');
  const button = document.getElementById('play-toggle');
  const note = document.getElementById('mode-note');
  if (!canvas || !button) return;

  const ctx = canvas.getContext('2d', { alpha: true });
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let active = false;
  let audio = null, master = null, filter = null, delay = null, feedback = null;
  let particles = [];
  let last = { x: innerWidth / 2, y: innerHeight / 2, t: performance.now(), scrollY };
  let lastNote = 0;
  let hueShift = 0;
  const scale = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.floor(innerWidth * dpr);
    canvas.height = Math.floor(innerHeight * dpr);
    canvas.style.width = `${innerWidth}px`;
    canvas.style.height = `${innerHeight}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  addEventListener('resize', resize, { passive: true });
  resize();

  function initAudio() {
    if (audio) return;
    audio = new (window.AudioContext || window.webkitAudioContext)();
    master = audio.createGain(); master.gain.value = 0.16;
    filter = audio.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 2200; filter.Q.value = 1.15;
    delay = audio.createDelay(2); delay.delayTime.value = 0.36;
    feedback = audio.createGain(); feedback.gain.value = 0.30;
    delay.connect(feedback); feedback.connect(delay);
    filter.connect(master); filter.connect(delay); delay.connect(master); master.connect(audio.destination);
  }

  function tone(x, y, speed) {
    if (!audio || audio.state !== 'running') return;
    const now = audio.currentTime;
    const idx = Math.max(0, Math.min(scale.length - 1, Math.floor(x / innerWidth * scale.length)));
    const midi = 48 + scale[idx];
    const freq = 440 * Math.pow(2, (midi - 69) / 12);
    const carrier = audio.createOscillator();
    const shimmer = audio.createOscillator();
    const gain = audio.createGain();
    carrier.type = 'sine'; shimmer.type = 'triangle';
    carrier.frequency.value = freq;
    shimmer.frequency.value = freq * 2.002;
    shimmer.detune.value = 4;
    filter.frequency.setTargetAtTime(800 + (1 - y / innerHeight) * 3900 + Math.min(1400, speed), now, 0.035);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.027 + Math.min(0.045, speed / 22000), now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.9 + (1 - y / innerHeight) * 0.9);
    carrier.connect(gain); shimmer.connect(gain); gain.connect(filter);
    carrier.start(now); shimmer.start(now);
    carrier.stop(now + 2); shimmer.stop(now + 2);
  }

  function add(x, y, pressure = 0.45, speed = 0) {
    hueShift = (hueShift + 1.8) % 360;
    const size = 14 + pressure * 28 + Math.min(22, speed / 48);
    particles.push({
      x, y, size, life: 1,
      vx: (Math.random() - 0.5) * 0.55,
      vy: -0.08 - Math.random() * 0.35,
      hue: hueShift
    });
    if (particles.length > 340) particles.splice(0, particles.length - 340);
    const now = performance.now();
    if (now - lastNote > Math.max(72, 150 - Math.min(70, speed / 9))) {
      tone(x, y, speed);
      lastNote = now;
    }
  }

  function move(x, y, pressure = 0.45) {
    if (!active) return;
    const now = performance.now();
    const dt = Math.max(8, now - last.t);
    const dx = x - last.x, dy = y - last.y;
    const speed = Math.hypot(dx, dy) / dt * 1000;
    const distance = Math.hypot(dx, dy);
    const steps = Math.max(1, Math.ceil(distance / 19));
    for (let i = 1; i <= steps; i++) add(last.x + dx * i / steps, last.y + dy * i / steps, pressure, speed);
    last = { ...last, x, y, t: now };
  }

  function draw() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    if (active) {
      for (const p of particles) {
        p.life -= reducedMotion ? 0.035 : 0.016;
        p.x += p.vx; p.y += p.vy;
        const a = Math.max(0, p.life);
        const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
        gradient.addColorStop(0, `hsla(${p.hue},95%,78%,${a * 0.78})`);
        gradient.addColorStop(0.24, `hsla(${(p.hue + 38) % 360},95%,70%,${a * 0.46})`);
        gradient.addColorStop(0.62, `rgba(255,255,255,${a * 0.12})`);
        gradient.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = gradient;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
      }
      particles = particles.filter(p => p.life > 0);
    }
    requestAnimationFrame(draw);
  }
  draw();

  async function toggle() {
    active = !active;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
    button.querySelector('.label').textContent = active ? 'Playing' : 'Play Mode';
    document.body.classList.toggle('playing', active);
    if (active) {
      initAudio();
      if (audio.state === 'suspended') await audio.resume();
      note?.classList.add('show');
      setTimeout(() => note?.classList.remove('show'), 3200);
    } else {
      particles = [];
      note?.classList.remove('show');
    }
  }

  button.addEventListener('click', toggle);
  document.addEventListener('pointerdown', e => {
    last = { ...last, x: e.clientX, y: e.clientY, t: performance.now() };
    if (active) add(e.clientX, e.clientY, e.pressure || 0.58, 0);
  }, { passive: true });
  document.addEventListener('pointermove', e => move(e.clientX, e.clientY, e.pressure > 0 ? e.pressure : (e.buttons ? 0.58 : 0.3)), { passive: true });
  addEventListener('scroll', () => {
    if (!active) return;
    const delta = Math.abs(scrollY - last.scrollY);
    if (delta > 1) add(innerWidth * 0.5 + Math.sin(scrollY / 180) * innerWidth * 0.24, innerHeight * 0.78, 0.25, Math.min(700, delta * 28));
    last.scrollY = scrollY;
  }, { passive: true });
})();

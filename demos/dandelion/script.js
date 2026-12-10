/* =========================================================================
   AURORA DANDELION — "blow into the mic" interactive flower
   A from-scratch creative reimagining:
     - main dandelion reacts to real microphone input (blow to disperse seeds)
     - small background dandelions sway ambiently at different depths
     - butterflies + fireflies drift through the scene
     - a shifting aurora / nebula color theme instead of plain white & green
   No external libraries — plain canvas 2D.
   ========================================================================= */

(() => {
  const canvas = document.getElementById('scene');
  const ctx = canvas.getContext('2d');

  const meterFill = document.getElementById('meterFill');
  const micIcon   = document.getElementById('micIcon');
  const enableMicBtn = document.getElementById('enableMic');
  const manualBlowBtn = document.getElementById('manualBlow');
  const regrowBtn = document.getElementById('regrow');
  const hint = document.getElementById('hint');

  let W = 0, H = 0, DPR = Math.min(window.devicePixelRatio || 1, 2);

  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = W * DPR;
    canvas.height = H * DPR;
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  window.addEventListener('resize', resize);
  resize();

  const TAU = Math.PI * 2;
  const rand = (a, b) => a + Math.random() * (b - a);
  const choice = (arr) => arr[(Math.random() * arr.length) | 0];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  /* -----------------------------------------------------------------------
     CREATIVE COLOR THEMES — randomly chosen per flower "life", so every
     regrow feels different. Each theme = sky colors + seed glow palette.
  ----------------------------------------------------------------------- */
  const THEMES = [
    { // Nebula Candy
      sky: ['#0b0220', '#1a0b3d', '#3a0e52'],
      aurora: ['#ff6fd8', '#7df9ff', '#b0a4ff'],
      seeds: ['#ffd6f5', '#c2f0ff', '#fff1b8', '#d9b3ff'],
      stem: '#6ee7c9',
      flowerBg: ['#ff9ff3', '#54e0ff', '#ffd27d', '#c08bff']
    },
    { // Ember Dusk
      sky: ['#160812', '#3a0f1f', '#5c1a1a'],
      aurora: ['#ff8a5c', '#ffd36e', '#ff5c8a'],
      seeds: ['#ffe3b0', '#ff9a8b', '#ffc1e3', '#fff4d6'],
      stem: '#e07a5f',
      flowerBg: ['#ff9a8b', '#ffd36e', '#f45b69', '#ffb4a2']
    },
    { // Deep Sea Bioluminescence
      sky: ['#01040f', '#031b2e', '#063a4a'],
      aurora: ['#00f5d4', '#00bbf9', '#9b5de5'],
      seeds: ['#9bf6ff', '#caffbf', '#a0c4ff', '#bdb2ff'],
      stem: '#00bbf9',
      flowerBg: ['#00f5d4', '#9b5de5', '#00bbf9', '#80ffdb']
    },
    { // Golden Meadow Twilight
      sky: ['#0e0b1a', '#241931', '#4a2545'],
      aurora: ['#ffd369', '#f6416c', '#6a67ce'],
      seeds: ['#ffe08a', '#ffd6e0', '#c9b6ff', '#fff1c1'],
      stem: '#a1de93',
      flowerBg: ['#ffd369', '#f6416c', '#6a67ce', '#9df3c4']
    }
  ];
  let theme = choice(THEMES);

  /* -----------------------------------------------------------------------
     BACKGROUND: soft drifting aurora blobs + twinkling stars
  ----------------------------------------------------------------------- */
  const stars = Array.from({ length: 90 }, () => ({
    x: Math.random(), y: Math.random() * 0.75,
    r: rand(0.4, 1.6), phase: rand(0, TAU), speed: rand(0.6, 1.6)
  }));

  const auroraBlobs = Array.from({ length: 5 }, (_, i) => ({
    baseX: rand(0.1, 0.9), baseY: rand(0.05, 0.4),
    r: rand(0.25, 0.42), speed: rand(0.02, 0.05),
    phase: rand(0, TAU), colorIdx: i % 3
  }));

  function drawBackground(t) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, theme.sky[0]);
    g.addColorStop(0.55, theme.sky[1]);
    g.addColorStop(1, theme.sky[2]);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    auroraBlobs.forEach((b) => {
      const x = (b.baseX + Math.sin(t * b.speed + b.phase) * 0.06) * W;
      const y = (b.baseY + Math.cos(t * b.speed * 0.8 + b.phase) * 0.04) * H;
      const r = b.r * Math.max(W, H);
      const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
      grad.addColorStop(0, theme.aurora[b.colorIdx] + '33');
      grad.addColorStop(1, theme.aurora[b.colorIdx] + '00');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.fill();
    });
    ctx.restore();

    ctx.save();
    stars.forEach((s) => {
      const tw = 0.5 + 0.5 * Math.sin(t * s.speed + s.phase);
      ctx.globalAlpha = 0.25 + tw * 0.6;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(s.x * W, s.y * H, s.r, 0, TAU);
      ctx.fill();
    });
    ctx.restore();

    // ground haze
    const gg = ctx.createLinearGradient(0, H * 0.72, 0, H);
    gg.addColorStop(0, 'rgba(0,0,0,0)');
    gg.addColorStop(1, 'rgba(0,0,0,0.35)');
    ctx.fillStyle = gg;
    ctx.fillRect(0, H * 0.72, W, H * 0.28);
  }

  /* -----------------------------------------------------------------------
     DANDELION FACTORY — builds a stem + seed head of N seeds arranged
     in a roughly spherical "clock" shape (classic dandelion silhouette).
  ----------------------------------------------------------------------- */
  function makeSeed(ox, oy, headR, palette) {
    const a = rand(0, TAU);
    const d = Math.sqrt(Math.random()) * headR; // even-ish disc distribution
    // slight vertical squash so it reads as a sphere, not a flat disc
    const squash = 0.82;
    return {
      // position relative to head center, at rest
      rx: Math.cos(a) * d,
      ry: Math.sin(a) * d * squash,
      len: rand(5, 11),           // pappus filament length
      spokes: (Math.random() * 3 | 0) + 5,
      rot: rand(0, TAU),
      color: choice(palette),
      attached: true,
      // flight state (used once detached)
      x: 0, y: 0, vx: 0, vy: 0, spin: rand(-2, 2),
      wobblePhase: rand(0, TAU), wobbleSpeed: rand(1.2, 2.4),
      life: 1
    };
  }

  function makeDandelion({ x, y, scale, palette, stemColor, seedCount, interactive }) {
    const headR = 26 * scale;
    const stemH = rand(120, 170) * scale;
    const seeds = Array.from({ length: seedCount }, () => makeSeed(0, 0, headR, palette));
    return {
      x, y, scale, stemColor, headR, stemH,
      seeds,
      interactive,
      swayPhase: rand(0, TAU),
      swaySpeed: rand(0.5, 0.9),
      leafSide: Math.random() < 0.5 ? -1 : 1,
      headCenter: { x: 0, y: -stemH }, // relative to base
    };
  }

  // --- small ambient flowers scattered in the background, different depths
  function spawnBackgroundFlowers() {
    const flowers = [];
    const count = 9;
    for (let i = 0; i < count; i++) {
      const depth = rand(0.35, 0.8); // smaller + more transparent = farther
      flowers.push(makeDandelion({
        x: rand(0.03, 0.97) * W,
        y: H * rand(0.72, 0.95),
        scale: depth * rand(0.28, 0.48),
        palette: theme.flowerBg,
        stemColor: theme.stem,
        seedCount: 34,
        interactive: false
      }));
    }
    return flowers;
  }

  // Main flower scales with the viewport so it always reads as the big,
  // unmistakable centerpiece — like the original project's hero dandelion —
  // while staying clear of the top of the screen on short viewports.
  function computeMainScale() {
    return clamp(Math.min(W, H) / 480, 1.7, 2.6);
  }

  let bgFlowers = spawnBackgroundFlowers();

  let mainFlower = makeDandelion({
    x: () => W / 2, // resolved each frame
    y: () => H * 0.9,
    scale: computeMainScale(),
    palette: theme.seeds,
    stemColor: theme.stem,
    seedCount: 210,
    interactive: true
  });

  function resetMainFlower(newTheme) {
    theme = newTheme || choice(THEMES);
    bgFlowers = spawnBackgroundFlowers();
    mainFlower = makeDandelion({
      x: 0, y: 0, scale: computeMainScale(),
      palette: theme.seeds,
      stemColor: theme.stem,
      seedCount: 210,
      interactive: true
    });
    regrowBtn.style.display = 'none';
  }

  /* -----------------------------------------------------------------------
     DRAW a dandelion: stem with a couple of leaves, then the seed head.
     Attached seeds are drawn fixed to the head (with gentle sway);
     detached seeds are simulated as free-flying particles drawn in
     world space by the particle system below.
  ----------------------------------------------------------------------- */
  function drawStemAndLeaves(baseX, baseY, stemH, color, leafSide, sway) {
    const topX = baseX + Math.sin(sway) * 10;
    const topY = baseY - stemH;

    ctx.strokeStyle = color;
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(baseX, baseY);
    ctx.quadraticCurveTo(baseX + Math.sin(sway) * 14, baseY - stemH * 0.55, topX, topY);
    ctx.stroke();

    // two simple curved leaves
    for (const t of [0.35, 0.62]) {
      const lx = lerp(baseX, topX, t) + Math.sin(sway) * 6;
      const ly = lerp(baseY, topY, t);
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.quadraticCurveTo(
        lx + leafSide * 26, ly - 6,
        lx + leafSide * 34, ly + 10
      );
      ctx.quadraticCurveTo(lx + leafSide * 14, ly + 6, lx, ly);
      ctx.fillStyle = color + 'cc';
      ctx.fill();
    }
    return { topX, topY };
  }

  function drawSeedShape(cx, cy, seed, scale, alpha) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(seed.rot);
    ctx.globalAlpha = alpha;

    // center node
    ctx.fillStyle = seed.color;
    ctx.beginPath();
    ctx.arc(0, 0, 1.4 * scale, 0, TAU);
    ctx.fill();

    // pappus filaments (the fluffy "parachute" spokes)
    ctx.strokeStyle = seed.color;
    ctx.lineWidth = Math.max(0.5, 0.7 * scale);
    for (let i = 0; i < seed.spokes; i++) {
      const a = (i / seed.spokes) * TAU + seed.rot * 0.3;
      const len = seed.len * scale;
      ctx.globalAlpha = alpha * 0.75;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
      ctx.stroke();
    }
    // soft glow dot at tip for a bit of magic
    ctx.globalAlpha = alpha * 0.5;
    ctx.beginPath();
    ctx.arc(0, -seed.len * scale * 0.6, 1.1 * scale, 0, TAU);
    ctx.fillStyle = seed.color;
    ctx.fill();
    ctx.restore();
  }

  function drawDandelion(flower, t) {
    const baseX = typeof flower.x === 'function' ? flower.x() : flower.x;
    const baseY = typeof flower.y === 'function' ? flower.y() : flower.y;
    const sway = flower.swayPhase + t * flower.swaySpeed;
    const gentleSway = Math.sin(sway) * (flower.interactive ? 0.12 : 0.22);

    const { topX, topY } = drawStemAndLeaves(
      baseX, baseY, flower.stemH, flower.stemColor, flower.leafSide, gentleSway
    );

    flower.headCenter.x = topX;
    flower.headCenter.y = topY;

    // soft halo behind the head for glow
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const halo = ctx.createRadialGradient(topX, topY, 0, topX, topY, flower.headR * 1.8);
    halo.addColorStop(0, (flower.interactive ? theme.aurora[0] : flower.stemColor) + '22');
    halo.addColorStop(1, 'transparent');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(topX, topY, flower.headR * 1.8, 0, TAU);
    ctx.fill();
    ctx.restore();

    for (const seed of flower.seeds) {
      if (!seed.attached) continue;
      const swayX = topX + seed.rx * flower.scale + Math.sin(sway + seed.wobblePhase) * 1.5;
      const swayY = topY + seed.ry * flower.scale;
      drawSeedShape(swayX, swayY, seed, flower.scale, 1);
    }
  }

  /* -----------------------------------------------------------------------
     DETACHING SEEDS — when "blow strength" is high enough, pull seeds off
     the main flower's head and hand them to the free-flying particle list.
  ----------------------------------------------------------------------- */
  const flyingSeeds = [];

  function detachSeedsFromMain(strength, dt) {
    if (strength <= 0.02) return;
    const head = mainFlower.headCenter;
    const attachedSeeds = mainFlower.seeds.filter(s => s.attached);
    if (!attachedSeeds.length) {
      if (regrowBtn.style.display === 'none') regrowBtn.style.display = 'inline-block';
      return;
    }
    // how many seeds pop off this frame scales with strength + dt
    const rate = strength * strength * 26; // seeds per second at full strength
    let toDetach = rate * dt + Math.random() * strength;
    while (toDetach > 1 && attachedSeeds.length) {
      toDetach -= 1;
      const idx = (Math.random() * attachedSeeds.length) | 0;
      const seed = attachedSeeds.splice(idx, 1)[0];
      seed.attached = false;

      seed.x = head.x + seed.rx * mainFlower.scale;
      seed.y = head.y + seed.ry * mainFlower.scale;

      // blow comes from below/front -> seeds launch up & outward
      const outward = Math.atan2(seed.ry, seed.rx);
      const launchAngle = outward * 0.4 + (-Math.PI / 2) * 0.9 + rand(-0.4, 0.4);
      const speed = rand(60, 140) * (0.6 + strength);
      seed.vx = Math.cos(launchAngle) * speed + rand(-20, 20);
      seed.vy = Math.sin(launchAngle) * speed;
      seed.life = 1;
      flyingSeeds.push(seed);
    }
  }

  function updateFlyingSeeds(dt, t) {
    for (let i = flyingSeeds.length - 1; i >= 0; i--) {
      const s = flyingSeeds[i];
      // gentle drag + buoyant drift, like a real pappus parachute
      s.vx *= (1 - 0.6 * dt);
      s.vy *= (1 - 0.6 * dt);
      s.vy += 14 * dt; // slight gravity, offset by drift below
      const sway = Math.sin(t * s.wobbleSpeed + s.wobblePhase) * 26;
      s.x += (s.vx + sway) * dt;
      s.y += (s.vy - 10) * dt; // slow upward buoyancy bias
      s.rot += s.spin * dt;

      if (s.y < H * 0.15) s.life -= dt * 0.35;
      if (s.x < -40 || s.x > W + 40 || s.y < -60) s.life -= dt * 0.8;
      s.life -= dt * 0.03;

      if (s.life <= 0) {
        flyingSeeds.splice(i, 1);
        continue;
      }
      drawSeedShape(s.x, s.y, s, mainFlower.scale, clamp(s.life, 0, 1));
    }
  }

  /* -----------------------------------------------------------------------
     INSECTS — a few butterflies + fireflies wandering the scene
  ----------------------------------------------------------------------- */
  function makeButterfly() {
    return {
      type: 'butterfly',
      x: rand(0, W), y: rand(H * 0.15, H * 0.6),
      baseY: 0,
      t: rand(0, TAU),
      speed: rand(0.15, 0.3),
      wingPhase: rand(0, TAU),
      wingSpeed: rand(9, 13),
      size: rand(7, 12),
      hue: choice(theme.flowerBg),
      dir: Math.random() < 0.5 ? 1 : -1
    };
  }
  function makeFirefly() {
    return {
      type: 'firefly',
      x: rand(0, W), y: rand(H * 0.35, H * 0.85),
      t: rand(0, TAU),
      speed: rand(0.08, 0.18),
      glowPhase: rand(0, TAU),
      size: rand(1.6, 3)
    };
  }

  const insects = [
    ...Array.from({ length: 3 }, makeButterfly),
    ...Array.from({ length: 6 }, makeFirefly)
  ];

  function drawButterfly(b, t, dt) {
    b.t += dt * b.speed;
    const path = Math.sin(b.t * 2) * 40 + Math.sin(b.t * 0.7) * 90;
    b.x += Math.cos(b.t) * 0.6 * b.dir;
    b.x = (b.x + W) % W;
    const y = clamp(b.y + path * 0.25, H * 0.08, H * 0.68);
    const flap = Math.sin(t * b.wingSpeed + b.wingPhase);

    ctx.save();
    ctx.translate(b.x, y);
    ctx.rotate(Math.sin(b.t) * 0.15);
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(side, 1);
      ctx.rotate((0.5 + flap * 0.4) * -0.6);
      ctx.beginPath();
      ctx.ellipse(b.size * 0.6, 0, b.size, b.size * 0.65, 0, 0, TAU);
      ctx.fillStyle = b.hue + 'dd';
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#2b2037';
    ctx.beginPath();
    ctx.ellipse(0, 0, 1.4, b.size * 0.55, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  function drawFirefly(f, t, dt) {
    f.t += dt * f.speed;
    f.x += Math.sin(f.t * 1.3) * 0.5;
    f.y += Math.cos(f.t * 0.9) * 0.3;
    f.x = (f.x + W) % W;
    f.y = clamp(f.y, H * 0.3, H * 0.9);
    const glow = 0.4 + 0.6 * Math.max(0, Math.sin(t * 1.6 + f.glowPhase));

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.size * 6);
    grad.addColorStop(0, `rgba(255, 244, 180, ${0.6 * glow})`);
    grad.addColorStop(1, 'rgba(255, 244, 180, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.size * 6, 0, TAU);
    ctx.fill();

    ctx.fillStyle = `rgba(255, 250, 220, ${0.8 * glow + 0.2})`;
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.size, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  /* -----------------------------------------------------------------------
     AUDIO — microphone volume analysis
  ----------------------------------------------------------------------- */
  let audioCtx, analyser, dataArray, micStream;
  let smoothedVolume = 0;
  let manualBurst = 0; // timed fallback "blow" without a mic

  async function enableMic() {
    try {
      micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const source = audioCtx.createMediaStreamSource(micStream);
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 1024;
      analyser.smoothingTimeConstant = 0.6;
      dataArray = new Uint8Array(analyser.fftSize);
      source.connect(analyser);

      micIcon.classList.add('live');
      enableMicBtn.textContent = '🎙️ Microphone Live';
      enableMicBtn.disabled = true;
      hint.textContent = 'Blow gently right at your microphone — like blowing out a candle.';
    } catch (err) {
      hint.textContent = 'Mic access was blocked. Use the "click to blow" button instead.';
    }
  }

  function readMicVolume() {
    if (!analyser) return 0;
    analyser.getByteTimeDomainData(dataArray);
    let sumSquares = 0;
    for (let i = 0; i < dataArray.length; i++) {
      const v = (dataArray[i] - 128) / 128;
      sumSquares += v * v;
    }
    const rms = Math.sqrt(sumSquares / dataArray.length);
    // blowing into a mic reads as loud, low-tone broadband noise —
    // a simple noise-gated RMS works well as a "blow" proxy
    const gated = Math.max(0, rms - 0.035) * 6.2;
    return clamp(gated, 0, 1);
  }

  enableMicBtn.addEventListener('click', enableMic);
  manualBlowBtn.addEventListener('click', () => { manualBurst = 1.4; });
  regrowBtn.addEventListener('click', () => resetMainFlower());

  /* -----------------------------------------------------------------------
     MAIN LOOP
  ----------------------------------------------------------------------- */
  let lastTime = performance.now();

  function frame(now) {
    const dt = clamp((now - lastTime) / 1000, 0, 0.05);
    lastTime = now;
    const t = now / 1000;

    drawBackground(t);

    // insects behind the main flower, in front of background
    insects.forEach(i => i.type === 'butterfly' ? drawButterfly(i, t, dt) : drawFirefly(i, t, dt));

    bgFlowers.forEach(f => drawDandelion(f, t));

    // position main flower each frame (keeps it centered on resize)
    mainFlower.x = W / 2;
    mainFlower.y = H * 0.9;
    drawDandelion(mainFlower, t);

    let micVol = readMicVolume();
    if (manualBurst > 0) {
      micVol = Math.max(micVol, Math.sin(clamp(manualBurst, 0, 1.4) * 2.2));
      manualBurst -= dt;
    }
    smoothedVolume = lerp(smoothedVolume, micVol, 0.25);

    detachSeedsFromMain(smoothedVolume, dt);
    updateFlyingSeeds(dt, t);

    meterFill.style.width = `${clamp(smoothedVolume * 100, 0, 100)}%`;

    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();

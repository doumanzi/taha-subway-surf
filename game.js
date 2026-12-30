// Subway Surf: Taha, Hilal, İrem & İki — Pure 2D Illustrated Sprites on 2.5D Perspective HTML5 Canvas
(function () {
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');

  // --- DOM References ---
  const elHud = document.getElementById('hud');
  const elScore = document.getElementById('hud-score');
  const elMult = document.getElementById('hud-mult');
  const elCoins = document.getElementById('hud-coins');
  const elChaserName = document.getElementById('hud-chaser-name');
  const elPickupsBar = document.getElementById('pickups-bar');
  const elPowerBanner = document.getElementById('power-banner');
  const elPowerBannerText = document.getElementById('power-banner-text');
  const elJokeBubble = document.getElementById('joke-bubble');
  const elJokeBubbleText = document.getElementById('joke-bubble-text');
  const elStumbleFlash = document.getElementById('stumble-flash');

  const elGameControls = document.getElementById('game-controls');
  const btnPower = document.getElementById('btn-power');
  const elPowerFill = document.getElementById('power-fill');
  const elPowerIcon = document.getElementById('power-icon');
  const elPowerBtnTitle = document.getElementById('power-btn-title');
  const elPowerBtnSub = document.getElementById('power-btn-sub');

  const elTitleOverlay = document.getElementById('title-overlay');
  const elTitleBest = document.getElementById('title-best');
  const elTitleTotalCoins = document.getElementById('title-total-coins');
  const elPreviewChaserImg = document.getElementById('preview-chaser-img');
  const elPreviewChaserText = document.getElementById('preview-chaser-text');
  const btnPlay = document.getElementById('btn-play');
  const charCards = document.querySelectorAll('.char-card');

  const elPauseOverlay = document.getElementById('pause-overlay');
  const btnResume = document.getElementById('btn-resume');
  const btnPauseMenu = document.getElementById('btn-pause-menu');
  const btnMute = document.getElementById('btn-mute');
  const btnPause = document.getElementById('btn-pause');

  const elGameoverOverlay = document.getElementById('gameover-overlay');
  const elGameoverTitle = document.getElementById('gameover-title');
  const elGameoverChaserImg = document.getElementById('gameover-chaser-img');
  const elGoScore = document.getElementById('go-score');
  const elGoCoins = document.getElementById('go-coins');
  const elGoBest = document.getElementById('go-best');
  const btnRetry = document.getElementById('btn-retry');
  const btnGoMenu = document.getElementById('btn-go-menu');

  // --- Character Config & Turkish Jokes ---
  const CHAR_CONFIG = {
    taha: {
      name: 'Taha',
      chaserId: 'hilal',
      chaserLabel: 'Hilal & İki 🐱',
      chaserFull: 'Hilal + Kedi İki 🐱',
      caughtText: 'Hilal ve İki seni yakaladı!',
      chaserPortrait: 'assets/portraits/hilal.png',
      powerIcon: '🚗',
      powerTitle: 'FİESTA TURBO',
      powerBanner: '🚗 06 CBA 068 FİESTA TURBO! TAM GAZ!',
      powerDuration: 7.0
    },
    hilal: {
      name: 'Hilal',
      chaserId: 'taha',
      chaserLabel: 'Taha & İki 🐱',
      chaserFull: 'Taha + Kedi İki 🐱',
      caughtText: 'Taha ve İki seni yakaladı!',
      chaserPortrait: 'assets/portraits/taha.png',
      powerIcon: '🎓',
      powerTitle: 'OKUL 1.Sİ',
      powerBanner: '🏆 OKUL 1.Sİ HİLAL! MEZUNİYET TURBOSU!',
      powerDuration: 8.0
    },
    irem: {
      name: 'İrem',
      chaserId: 'taha',
      chaserLabel: 'Taha & İki 🐱',
      chaserFull: 'Taha + Kedi İki 🐱',
      caughtText: 'Taha ve İki seni yakaladı!',
      chaserPortrait: 'assets/portraits/taha.png',
      powerIcon: '😂',
      powerTitle: 'ŞAKA BOMBASI',
      powerBanner: '😂 EFSANE ŞAKA BOMBASI! HERKES GÜLÜYOR!',
      powerDuration: 7.0
    }
  };

  const IREM_JOKES = [
    "Trene bindim, biletçi 'nereye?' dedi; 'raydan çıkmaya!' dedim 😂",
    "Kedi İki niye bu kadar hızlı? Çünkü 'iki' kat turbo var! 🤣",
    "Taha 06 plakayla Ankara'dan kaçıyor ama şakalarımdan kaçamaz! 😂",
    "Hilal okul 1.si olmuş, ben de espri 1.siyim! 🤣",
    "En yakın arkadaşım Taha ama beni kovalıyor, komedi! 😂"
  ];

  // --- Constants ---
  const LANES = [-2.6, 0, 2.6];
  const GRAVITY = 38;
  const BASE_SPEED = 22;
  const MAX_SPEED = 39;
  const TRAIN_H = 2.65;
  const MAX_Z = 96;

  // --- 2D Asset Loader ---
  const ASSETS = {
    taha: { src: 'assets/sprites/taha_sheet.png', cols: 4, rows: 2, cellW: 256, cellH: 256, footY: 235 },
    hilal: { src: 'assets/sprites/hilal_sheet.png', cols: 4, rows: 2, cellW: 256, cellH: 256, footY: 235 },
    hilal_grad: { src: 'assets/sprites/hilal_grad_sheet.png', cols: 4, rows: 2, cellW: 256, cellH: 256, footY: 235 },
    irem: { src: 'assets/sprites/irem_sheet.png', cols: 4, rows: 1, cellW: 256, cellH: 256, footY: 235 },
    iki: { src: 'assets/sprites/iki_sheet.png', cols: 4, rows: 1, cellW: 256, cellH: 256, footY: 235 },
    fiesta: { src: 'assets/sprites/fiesta_sheet.png', cols: 2, rows: 1, cellW: 512, cellH: 256, footY: 232 },
    items: { src: 'assets/sprites/items_sheet.png', cols: 4, rows: 2, cellW: 128, cellH: 128 },
    skyline: { src: 'assets/bg/city_skyline.png' },
    trainFront: { src: 'assets/textures/train_front.png' },
    trainRed: { src: 'assets/textures/train_side_red.png' },
    trainBlue: { src: 'assets/textures/train_side_blue.png' },
    trainTeal: { src: 'assets/textures/train_side_teal.png' },
    barrier: { src: 'assets/textures/barrier_stripe.png' },
    building: { src: 'assets/textures/building_facade.png' }
  };

  function loadAssets() {
    Object.values(ASSETS).forEach((entry) => {
      entry.ready = false;
      const img = new Image();
      img.onload = () => {
        entry.img = img;
        entry.ready = true;
        if (entry.cols && entry.rows) {
          entry.cellW = Math.floor(img.naturalWidth / entry.cols);
          entry.cellH = Math.floor(img.naturalHeight / entry.rows);
        }
      };
      img.src = entry.src;
    });
  }

  // --- Game State ---
  const state = {
    mode: 'title', // title | playing | paused | gameover
    selectedChar: 'taha',
    time: 0,
    speed: BASE_SPEED,
    distance: 0,
    score: 0,
    runCoins: 0,
    bestScore: 0,
    totalCoins: 0,
    coinStreak: 0,
    coinStreakTimer: 0,

    // Runner physics (wz = 0, forward track is +Z, chasers are at negative Z)
    lane: 1,
    x: 0,
    y: 0,
    vy: 0,
    onGround: true,
    rollTimer: 0,
    stumbleTimer: 0,
    squashX: 1,
    squashY: 1,

    // Chaser state (negative Z behind runner)
    chaseDist: 2.0,
    chaserX: -0.5,
    ikiX: 0.65,
    chaserLaughTimer: 0,

    // Power & Pickups
    powerCharge: 100, // Always starts 100% READY!
    powerTimer: 0,
    jokeIndex: 0,
    jokeRotateTimer: 0,
    magnetTimer: 0,
    doubleTimer: 0,
    sneakersTimer: 0,

    // Spawner & camera
    nextSpawnZ: 30,
    shakeTime: 0,
    shakeMag: 0,

    // Dynamic world arrays
    obstacles: [],
    coins: [],
    pickups: [],
    particles: [],
    shockwaves: [],
    smashedDebris: []
  };

  try {
    state.bestScore = parseInt(localStorage.getItem('ss_best') || '0', 10) || 0;
    state.totalCoins = parseInt(localStorage.getItem('ss_coins') || '0', 10) || 0;
  } catch (_) {}

  function saveProgress() {
    if (Math.floor(state.score) > state.bestScore) {
      state.bestScore = Math.floor(state.score);
    }
    try {
      localStorage.setItem('ss_best', String(state.bestScore));
      localStorage.setItem('ss_coins', String(state.totalCoins));
    } catch (_) {}
    elTitleBest.textContent = state.bestScore;
    elTitleTotalCoins.textContent = state.totalCoins;
  }
  saveProgress();

  function isInvincible() {
    return state.powerTimer > 0;
  }

  function getMultiplier() {
    let m = 1;
    if (state.doubleTimer > 0) m *= 2;
    if (state.selectedChar === 'hilal' && state.powerTimer > 0) m *= 2;
    return m;
  }

  // --- 2.5D Perspective Projection ---
  let viewW = 1280;
  let viewH = 720;

  function getCameraParams() {
    const isPortrait = viewW < viewH;
    const horizonY = viewH * 0.34;
    const camZ = -9.8;
    const focal = isPortrait ? viewW * 1.12 : Math.min(viewW * 0.65, viewH * 0.96);
    const runnerTargetY = isPortrait ? viewH * 0.64 : viewH * 0.72;
    const baseCamY = ((runnerTargetY - horizonY) * Math.abs(camZ)) / focal;
    const camY = baseCamY + state.y * 0.52;
    const camX = state.mode === 'title' ? 0 : state.x * 0.42;
    const vpX = viewW * 0.5 - camX * 12;
    return { horizonY, camZ, focal, camY, camX, vpX };
  }

  function project(wx, wy, wz, cam) {
    const dz = wz - cam.camZ;
    if (dz <= 0.4) return null;
    const scale = cam.focal / dz;
    return {
      x: cam.vpX + (wx - cam.camX) * scale,
      y: cam.horizonY + (cam.camY - wy) * scale,
      scale,
      dz
    };
  }

  // --- Spawners (wz > 0 is ahead toward horizon, scrolls toward 0) ---
  const TRAIN_STYLES = [
    { key: 'trainRed', body: '#d93848', roof: '#8f2431', accent: '#ffd43b' },
    { key: 'trainBlue', body: '#2c6ed5', roof: '#1d4991', accent: '#24d9ff' },
    { key: 'trainTeal', body: '#149e91', roof: '#0e6e65', accent: '#ff9f1c' }
  ];

  function spawnTrain(laneIdx, zFront, hasRamp = false, moving = false) {
    const style = TRAIN_STYLES[Math.floor(Math.random() * TRAIN_STYLES.length)];
    state.obstacles.push({
      kind: 'train',
      lane: laneIdx,
      x: LANES[laneIdx],
      z: zFront, // front face closest to player
      len: 12.5,
      hasRamp,
      rampLen: hasRamp ? 5.2 : 0,
      moving,
      extraSpeed: moving ? 11.5 : 0,
      style
    });
  }

  function spawnBarrier(laneIdx, z, subtype = 'low') {
    state.obstacles.push({
      kind: 'barrier',
      subtype,
      lane: laneIdx,
      x: LANES[laneIdx],
      z,
      len: 0.7
    });
  }

  function spawnCoin(x, y, z) {
    state.coins.push({ x, y, z, phase: Math.random() * Math.PI * 2 });
  }

  function spawnCoinLine(laneIdx, startZ, count, y = 0.85, arc = false) {
    const x = LANES[laneIdx];
    for (let i = 0; i < count; i++) {
      const z = startZ + i * 2.1;
      const cy = arc ? y + Math.sin((i / Math.max(1, count - 1)) * Math.PI) * 1.9 : y;
      spawnCoin(x, cy, z);
    }
  }

  function spawnPickup(laneIdx, y, z) {
    const types = ['magnet', 'double', 'sneakers', 'energy'];
    const type = types[Math.floor(Math.random() * types.length)];
    state.pickups.push({ x: LANES[laneIdx], y, z, type, phase: Math.random() * Math.PI * 2 });
  }

  // Solvable Subway Surfers pattern spawner (never blocks all 3 lanes!)
  function spawnChunk(z) {
    const pattern = Math.floor(Math.random() * 5);
    const openLane = Math.floor(Math.random() * 3);

    if (pattern === 0) {
      // Ramp train + stationary train + open coin lane
      const rampLane = (openLane + 1) % 3;
      const otherLane = (openLane + 2) % 3;
      spawnTrain(rampLane, z + 5, true, false);
      spawnCoinLine(rampLane, z + 5, 6, TRAIN_H + 0.85, false);
      spawnTrain(otherLane, z + 4, false, false);
      spawnCoinLine(openLane, z, 5, 0.85, false);
      if (Math.random() < 0.36) spawnPickup(rampLane, TRAIN_H + 1.0, z + 15);
      return 22;
    } else if (pattern === 1) {
      // Low, High & Full barriers with coin arc over Low barrier
      const lowLane = openLane;
      const highLane = (openLane + 1) % 3;
      const fullLane = (openLane + 2) % 3;
      spawnBarrier(lowLane, z + 3, 'low');
      spawnCoinLine(lowLane, z - 1, 5, 0.85, true);
      spawnBarrier(highLane, z + 3, 'high');
      spawnCoinLine(highLane, z + 1, 4, 0.55, false);
      spawnBarrier(fullLane, z + 3, 'full');
      return 16;
    } else if (pattern === 2) {
      // Oncoming moving train + barrier + diagonal coin trail
      const movingLane = (openLane + 1) % 3;
      const barLane = (openLane + 2) % 3;
      spawnTrain(movingLane, z + 14, false, true);
      spawnBarrier(barLane, z + 3, Math.random() < 0.5 ? 'low' : 'high');
      for (let i = 0; i < 6; i++) {
        const lx = LANES[openLane] + (i > 3 ? (LANES[barLane] - LANES[openLane]) * ((i - 3) / 3) : 0);
        spawnCoin(lx, 0.85, z + i * 2.1);
      }
      if (Math.random() < 0.35) spawnPickup(openLane, 0.95, z + 9);
      return 21;
    } else if (pattern === 3) {
      // Ramp-to-roof double train chain!
      const l1 = openLane;
      const l2 = (openLane + 1) % 3;
      spawnTrain(l1, z + 5, true, false);
      spawnTrain(l1, z + 20, false, false);
      spawnCoinLine(l1, z + 6, 9, TRAIN_H + 0.85, false);
      spawnBarrier(l2, z + 7, 'low');
      spawnCoinLine(l2, z + 3, 5, 0.85, true);
      return 31;
    } else {
      // Fast slalom barriers + pickup
      for (let i = 0; i < 3; i++) {
        if (i !== openLane) {
          spawnBarrier(i, z + 3, i === (openLane + 1) % 3 ? 'high' : 'low');
        }
      }
      spawnCoinLine(openLane, z, 6, 0.85, false);
      if (Math.random() < 0.42) spawnPickup(openLane, 0.95, z + 10);
      return 16;
    }
  }

  // --- Particle & VFX Helpers ---
  function spawnParticles(wx, wy, wz, color, count = 10, kind = 'dot') {
    for (let i = 0; i < count; i++) {
      const isFlame = kind === 'flame';
      state.particles.push({
        x: wx + (Math.random() - 0.5) * (isFlame ? 0.35 : 0.6),
        y: wy + (isFlame ? (Math.random() - 0.5) * 0.12 : Math.random() * 0.5),
        z: wz + (Math.random() - 0.5) * 0.3,
        vx: (Math.random() - 0.5) * (isFlame ? 1.6 : 6.5),
        vy: isFlame ? -0.5 + Math.random() * 0.7 : 3.5 + Math.random() * 6.5,
        vz: isFlame ? -5 - Math.random() * 4 : (Math.random() - 0.5) * 4,
        color,
        kind, // 'dot' | 'gradcap' | 'laugh' | 'flame' | 'spark'
        size: isFlame ? 0.08 + Math.random() * 0.06 : 0.22 + Math.random() * 0.22,
        life: isFlame ? 0.22 + Math.random() * 0.14 : 0.55 + Math.random() * 0.45,
        maxLife: isFlame ? 0.36 : 1.0,
        rot: Math.random() * Math.PI * 2
      });
    }
  }

  function spawnLaughWave(wx, wy, wz) {
    state.shockwaves.push({ x: wx, y: wy + 0.3, z: wz, radius: 0.6, life: 0.75, maxLife: 0.75 });
    spawnParticles(wx, wy + 1.2, wz, '#ffd43b', 5, 'laugh');
  }

  function smashObstacle(obs) {
    state.smashedDebris.push({
      x: obs.x,
      y: obs.kind === 'train' ? 1.4 : 0.9,
      z: obs.z,
      vx: (Math.random() < 0.5 ? -1 : 1) * (10 + Math.random() * 7),
      vy: 12 + Math.random() * 6,
      vz: 14,
      rot: 0,
      vrot: (Math.random() < 0.5 ? -1 : 1) * 9,
      color: obs.kind === 'train' ? obs.style.body : '#ff4d4d',
      isTrain: obs.kind === 'train',
      life: 0.9
    });
    state.score += 100 * getMultiplier();
    window.SurfAudio.playSmash();
    spawnParticles(obs.x, 1.3, obs.z, state.selectedChar === 'hilal' ? '#ffd43b' : '#ff7b29', 12, state.selectedChar === 'irem' ? 'laugh' : 'spark');
    state.shakeMag = 10;
    state.shakeTime = 0.18;
  }

  // --- Character Select & Flow ---
  function selectCharacter(charId) {
    state.selectedChar = charId;
    const cfg = CHAR_CONFIG[charId];
    charCards.forEach((c) => c.classList.toggle('selected', c.getAttribute('data-char') === charId));
    elPreviewChaserImg.src = cfg.chaserPortrait;
    elPreviewChaserText.innerHTML = `Kovalayanlar: <strong>${cfg.chaserFull}</strong>`;
    elChaserName.textContent = cfg.chaserLabel;
    elPowerIcon.textContent = cfg.powerIcon;
    elPowerBtnTitle.textContent = cfg.powerTitle;
  }

  function startRun() {
    window.SurfAudio.init();
    window.SurfAudio.playClick();
    window.SurfAudio.startBGM();

    state.mode = 'playing';
    state.speed = BASE_SPEED;
    state.distance = 0;
    state.score = 0;
    state.runCoins = 0;
    state.coinStreak = 0;
    state.lane = 1;
    state.x = 0;
    state.y = 0;
    state.vy = 0;
    state.onGround = true;
    state.rollTimer = 0;
    state.stumbleTimer = 0;
    state.squashX = 1;
    state.squashY = 1;
    state.chaseDist = 2.0;
    state.chaserX = -0.6;
    state.ikiX = 0.65;
    state.chaserLaughTimer = 0;
    state.powerCharge = 100; // Always starts 100% READY!
    state.powerTimer = 0;
    state.magnetTimer = 0;
    state.doubleTimer = 0;
    state.sneakersTimer = 0;
    state.nextSpawnZ = 28;
    state.obstacles = [];
    state.coins = [];
    state.pickups = [];
    state.particles = [];
    state.shockwaves = [];
    state.smashedDebris = [];

    for (let i = 0; i < 5; i++) {
      state.nextSpawnZ += spawnChunk(state.nextSpawnZ);
    }

    elTitleOverlay.classList.add('hidden');
    elPauseOverlay.classList.add('hidden');
    elGameoverOverlay.classList.add('hidden');
    elPowerBanner.classList.add('hidden');
    elJokeBubble.classList.add('hidden');
    elHud.classList.remove('hidden');
    elPickupsBar.classList.remove('hidden');
    elGameControls.classList.remove('hidden');
    updateHUD();
  }

  function activateSpecialPower() {
    if (state.mode !== 'playing') return;
    if (state.powerTimer > 0 || state.powerCharge < 100) return;

    const cfg = CHAR_CONFIG[state.selectedChar];
    state.powerCharge = 0;
    state.powerTimer = cfg.powerDuration;
    state.rollTimer = 0;
    state.stumbleTimer = 0;

    elPowerBannerText.textContent = cfg.powerBanner;
    elPowerBanner.classList.remove('hidden');

    if (state.selectedChar === 'taha') {
      window.SurfAudio.playFiestaTurbo();
      spawnParticles(state.x - 0.55, 0.15, -0.75, '#24d9ff', 8, 'flame');
      spawnParticles(state.x + 0.55, 0.15, -0.75, '#ff7b29', 8, 'flame');
      state.shakeMag = 9;
      state.shakeTime = 0.25;
    } else if (state.selectedChar === 'hilal') {
      window.SurfAudio.playGraduation();
      spawnParticles(state.x, state.y + 1.8, 0, '#ffd43b', 10, 'gradcap');
      spawnParticles(state.x, state.y + 1.4, 0, '#ffd43b', 14, 'spark');
    } else if (state.selectedChar === 'irem') {
      state.chaserLaughTimer = cfg.powerDuration;
      state.chaseDist = 4.6;
      state.jokeRotateTimer = 2.4;
      elJokeBubbleText.textContent = `"${IREM_JOKES[state.jokeIndex % IREM_JOKES.length]}"`;
      state.jokeIndex++;
      elJokeBubble.classList.remove('hidden');
      window.SurfAudio.playJokeBomb();
      spawnLaughWave(state.x, state.y, 0);
      state.score += 150;
    }
    updateHUD();
  }

  function endSpecialPower() {
    elPowerBanner.classList.add('hidden');
    elJokeBubble.classList.add('hidden');
  }

  function moveLane(delta) {
    if (state.mode !== 'playing') return;
    const next = Math.max(0, Math.min(2, state.lane + delta));
    if (next !== state.lane) {
      if (!isInvincible()) {
        const targetX = LANES[next];
        for (const o of state.obstacles) {
          if (o.kind !== 'train') continue;
          if (Math.abs(o.x - targetX) < 1.0 && o.z < 0.5 && o.z + o.len > -0.5 && state.y < TRAIN_H - 0.5) {
            triggerStumble();
            return;
          }
        }
      }
      state.lane = next;
      state.squashX = 1.15;
      state.squashY = 0.9;
      window.SurfAudio.playLane();
    }
  }

  function triggerJump() {
    if (state.mode !== 'playing') return;
    if (state.selectedChar === 'taha' && state.powerTimer > 0) return;
    if (state.onGround) {
      const superJ = state.sneakersTimer > 0 || (state.selectedChar === 'hilal' && state.powerTimer > 0);
      state.vy = superJ ? 19.2 : 14.8;
      state.onGround = false;
      state.rollTimer = 0;
      state.squashX = 0.82;
      state.squashY = 1.24;
      window.SurfAudio.playJump(superJ);
      spawnParticles(state.x, state.y + 0.1, 0, '#ffffff', 6, 'dot');
    }
  }

  function triggerRoll() {
    if (state.mode !== 'playing') return;
    if (state.selectedChar === 'taha' && state.powerTimer > 0) return;
    if (!state.onGround) state.vy = -28; // Fast-fall slam!
    state.rollTimer = 0.62;
    state.squashX = 1.25;
    state.squashY = 0.65;
    window.SurfAudio.playRoll();
  }

  function triggerStumble() {
    if (state.stumbleTimer > 0 || isInvincible()) return;
    window.SurfAudio.playStumble();
    state.shakeMag = 12;
    state.shakeTime = 0.28;
    elStumbleFlash.classList.remove('hidden');
    setTimeout(() => elStumbleFlash.classList.add('hidden'), 260);
    if (state.chaseDist < 2.2) {
      triggerGameOver();
    } else {
      state.stumbleTimer = 0.55;
      state.chaseDist = 1.5;
    }
  }

  function triggerGameOver() {
    state.mode = 'gameover';
    endSpecialPower();
    window.SurfAudio.stopBGM();
    window.SurfAudio.playCaught();
    saveProgress();

    const cfg = CHAR_CONFIG[state.selectedChar];
    elGameoverTitle.textContent = cfg.caughtText;
    elGameoverChaserImg.src = cfg.chaserPortrait;
    elGoScore.textContent = Math.floor(state.score);
    elGoCoins.textContent = state.runCoins;
    elGoBest.textContent = state.bestScore;

    elHud.classList.add('hidden');
    elPickupsBar.classList.add('hidden');
    elGameControls.classList.add('hidden');
    elGameoverOverlay.classList.remove('hidden');
  }

  function returnToTitle() {
    window.SurfAudio.playClick();
    window.SurfAudio.stopBGM();
    endSpecialPower();
    state.mode = 'title';
    elHud.classList.add('hidden');
    elPickupsBar.classList.add('hidden');
    elGameControls.classList.add('hidden');
    elPauseOverlay.classList.add('hidden');
    elGameoverOverlay.classList.add('hidden');
    elTitleOverlay.classList.remove('hidden');
  }

  function togglePause() {
    if (state.mode === 'playing') {
      state.mode = 'paused';
      elPauseOverlay.classList.remove('hidden');
    } else if (state.mode === 'paused') {
      state.mode = 'playing';
      elPauseOverlay.classList.add('hidden');
    }
  }

  function updateHUD() {
    elScore.textContent = String(Math.floor(state.score)).padStart(6, '0');
    elMult.textContent = `x${getMultiplier()}`;
    elCoins.textContent = state.runCoins;

    const cfg = CHAR_CONFIG[state.selectedChar];
    if (state.powerTimer > 0) {
      const pct = (state.powerTimer / cfg.powerDuration) * 100;
      elPowerFill.style.width = `${pct}%`;
      btnPower.classList.add('ready');
      elPowerBtnSub.textContent = `AKTİF! ${Math.ceil(state.powerTimer)}s`;
    } else {
      elPowerFill.style.width = `${Math.min(100, state.powerCharge)}%`;
      const ready = state.powerCharge >= 100;
      btnPower.classList.toggle('ready', ready);
      elPowerBtnSub.textContent = ready ? 'HAZIR! (SPACE)' : `%${Math.floor(state.powerCharge)}`;
    }

    const chips = [];
    if (state.magnetTimer > 0) chips.push(`<span class="pickup-chip">🧲 ${Math.ceil(state.magnetTimer)}s</span>`);
    if (state.doubleTimer > 0) chips.push(`<span class="pickup-chip">⭐ 2x ${Math.ceil(state.doubleTimer)}s</span>`);
    if (state.sneakersTimer > 0) chips.push(`<span class="pickup-chip">👟 ${Math.ceil(state.sneakersTimer)}s</span>`);
    elPickupsBar.innerHTML = chips.join('');
  }

  // --- Update Loop ---
  function update(dt) {
    state.time += dt;
    if (state.mode === 'title') {
      state.distance += 4 * dt; // Gentle living track scroll on title screen
      return;
    }
    if (state.mode !== 'playing') return;

    const baseRunSpeed = Math.min(MAX_SPEED, BASE_SPEED + state.distance * 0.012);
    let speedMult = 1;
    if (state.powerTimer > 0) {
      if (state.selectedChar === 'taha') speedMult = 1.65;
      else if (state.selectedChar === 'hilal') speedMult = 1.3;
      else speedMult = 1.2;
    }
    state.speed = baseRunSpeed * speedMult;
    const dz = state.speed * dt;
    state.distance += dz;
    state.score += dz * 1.5 * getMultiplier();

    // Timers & squash recovery
    state.squashX += (1 - state.squashX) * Math.min(1, dt * 12);
    state.squashY += (1 - state.squashY) * Math.min(1, dt * 12);
    if (state.rollTimer > 0) state.rollTimer = Math.max(0, state.rollTimer - dt);
    if (state.stumbleTimer > 0) state.stumbleTimer = Math.max(0, state.stumbleTimer - dt);
    if (state.magnetTimer > 0) state.magnetTimer = Math.max(0, state.magnetTimer - dt);
    if (state.doubleTimer > 0) state.doubleTimer = Math.max(0, state.doubleTimer - dt);
    if (state.sneakersTimer > 0) state.sneakersTimer = Math.max(0, state.sneakersTimer - dt);
    if (state.chaserLaughTimer > 0) state.chaserLaughTimer = Math.max(0, state.chaserLaughTimer - dt);
    if (state.shakeTime > 0) state.shakeTime = Math.max(0, state.shakeTime - dt);
    if (state.coinStreakTimer > 0) {
      state.coinStreakTimer -= dt;
      if (state.coinStreakTimer <= 0) state.coinStreak = 0;
    }

    // Power timer & ongoing VFX
    if (state.powerTimer > 0) {
      state.powerTimer -= dt;
      if (state.selectedChar === 'taha' && Math.random() < 0.65) {
        spawnParticles(state.x - 0.52, 0.14, -0.75, '#24d9ff', 1, 'flame');
        spawnParticles(state.x + 0.52, 0.14, -0.75, '#ff7b29', 1, 'flame');
      } else if (state.selectedChar === 'hilal' && Math.random() < 0.45) {
        spawnParticles(state.x, state.y + 2.0, 0, '#ffd43b', 1, Math.random() < 0.45 ? 'gradcap' : 'spark');
      } else if (state.selectedChar === 'irem') {
        state.jokeRotateTimer -= dt;
        if (state.jokeRotateTimer <= 0) {
          state.jokeRotateTimer = 2.3;
          elJokeBubbleText.textContent = `"${IREM_JOKES[state.jokeIndex % IREM_JOKES.length]}"`;
          state.jokeIndex++;
          spawnLaughWave(state.x, state.y, 0);
        }
      }
      if (state.powerTimer <= 0) {
        state.powerTimer = 0;
        endSpecialPower();
      }
    } else {
      state.powerCharge = Math.min(100, state.powerCharge + dt * 2.4);
    }

    // Runner lane interpolation
    const targetX = LANES[state.lane];
    state.x += (targetX - state.x) * Math.min(1, dt * 15);

    // Floor height (ground = 0, or train roof / ramp!)
    let floorY = 0;
    for (const o of state.obstacles) {
      if (o.kind !== 'train') continue;
      if (Math.abs(o.x - state.x) > 1.2) continue;
      // On train roof
      if (o.z <= 0.6 && o.z + o.len >= -0.6 && state.y >= TRAIN_H - 0.65) {
        floorY = Math.max(floorY, TRAIN_H);
      }
      // On front ramp (extends from o.z - o.rampLen to o.z)
      if (o.hasRamp && 0 >= o.z - o.rampLen && 0 <= o.z) {
        const t = (0 - (o.z - o.rampLen)) / o.rampLen;
        floorY = Math.max(floorY, t * TRAIN_H);
      }
    }

    // Vertical physics
    const wasOnGround = state.onGround;
    state.vy -= GRAVITY * dt;
    state.y += state.vy * dt;
    if (state.y <= floorY) {
      state.y = floorY;
      state.vy = 0;
      state.onGround = true;
      if (!wasOnGround) {
        state.squashX = 1.2;
        state.squashY = 0.82;
      }
    } else {
      state.onGround = false;
    }

    // Update Chaser & İki behind runner
    const targetChase = state.chaserLaughTimer > 0 ? 4.8 : 3.6;
    state.chaseDist += (targetChase - state.chaseDist) * Math.min(1, dt * 0.55);
    state.chaserX += (state.x - 0.65 - state.chaserX) * Math.min(1, dt * 6);
    state.ikiX += (state.x + 0.72 - state.ikiX) * Math.min(1, dt * 7);

    // Spawn upcoming chunks
    state.nextSpawnZ -= dz;
    while (state.nextSpawnZ < MAX_Z) {
      state.nextSpawnZ += spawnChunk(state.nextSpawnZ);
    }

    // Update & collide obstacles
    for (let i = state.obstacles.length - 1; i >= 0; i--) {
      const o = state.obstacles[i];
      o.z -= dz + (o.extraSpeed || 0) * dt;
      if (o.z + o.len < -8) {
        state.obstacles.splice(i, 1);
        continue;
      }

      if (Math.abs(o.x - state.x) < 1.05) {
        const zHit = o.z < 0.45 && o.z + o.len > -0.45;
        if (zHit) {
          let collided = false;
          if (o.kind === 'train') {
            if (state.y < TRAIN_H - 0.55) collided = true;
          } else if (o.kind === 'barrier') {
            if (o.subtype === 'low' && state.y < 0.92) collided = true;
            else if (o.subtype === 'high' && state.rollTimer <= 0 && state.y < 1.35) collided = true;
            else if (o.subtype === 'full' && state.y < 1.95) collided = true;
          }
          if (collided) {
            if (isInvincible()) {
              smashObstacle(o);
              state.obstacles.splice(i, 1);
            } else {
              triggerGameOver();
              return;
            }
          }
        }
      }
    }

    // Update & collect coins
    const magnetOn = state.magnetTimer > 0 || (state.selectedChar === 'taha' && state.powerTimer > 0);
    for (let i = state.coins.length - 1; i >= 0; i--) {
      const c = state.coins[i];
      c.z -= dz;
      c.phase += dt * 6;
      if (magnetOn && c.z > -1 && c.z < 14) {
        c.x += (state.x - c.x) * Math.min(1, dt * 13);
        c.y += (state.y + 0.9 - c.y) * Math.min(1, dt * 13);
        c.z += (0 - c.z) * Math.min(1, dt * 9);
      }
      if (Math.abs(c.z) < 1.2 && Math.abs(c.x - state.x) < 1.15 && Math.abs(c.y - (state.y + 0.9)) < 1.35) {
        const val = getMultiplier();
        state.runCoins += val;
        state.totalCoins += val;
        state.score += 25 * val;
        if (state.powerTimer <= 0) state.powerCharge = Math.min(100, state.powerCharge + 4.5);
        window.SurfAudio.playCoin(state.coinStreak++);
        state.coinStreakTimer = 0.65;
        spawnParticles(c.x, c.y, 0, '#ffd43b', 5, 'spark');
        state.coins.splice(i, 1);
        continue;
      }
      if (c.z < -6) state.coins.splice(i, 1);
    }

    // Update & collect pickups
    for (let i = state.pickups.length - 1; i >= 0; i--) {
      const p = state.pickups[i];
      p.z -= dz;
      p.phase += dt * 5;
      if (Math.abs(p.z) < 1.25 && Math.abs(p.x - state.x) < 1.2 && Math.abs(p.y - (state.y + 0.95)) < 1.45) {
        if (p.type === 'magnet') state.magnetTimer = 9;
        else if (p.type === 'double') state.doubleTimer = 10;
        else if (p.type === 'sneakers') state.sneakersTimer = 9;
        else if (p.type === 'energy') state.powerCharge = Math.min(100, state.powerCharge + 35);
        window.SurfAudio.playPowerup();
        spawnParticles(p.x, p.y, 0, '#24d9ff', 10, 'spark');
        state.pickups.splice(i, 1);
        continue;
      }
      if (p.z < -6) state.pickups.splice(i, 1);
    }

    // Update particles, shockwaves & smashed debris
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      p.vy -= 14 * dt;
      p.rot += dt * 6;
      if (p.life <= 0) state.particles.splice(i, 1);
    }
    for (let i = state.shockwaves.length - 1; i >= 0; i--) {
      const s = state.shockwaves[i];
      s.life -= dt;
      s.radius += dt * 16;
      if (s.life <= 0) state.shockwaves.splice(i, 1);
    }
    for (let i = state.smashedDebris.length - 1; i >= 0; i--) {
      const d = state.smashedDebris[i];
      d.life -= dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.z += d.vz * dt;
      d.vy -= 26 * dt;
      d.rot += d.vrot * dt;
      if (d.life <= 0) state.smashedDebris.splice(i, 1);
    }

    updateHUD();
  }

  // --- 2D Sprite Drawing Helpers ---
  function drawSpriteCell(assetKey, col, row, sx, sy, drawW, drawH, opts = {}) {
    const a = ASSETS[assetKey];
    if (!a || !a.ready || !a.img) return false;
    const footRatio = a.footY ? (a.cellH - a.footY) / a.cellH : 0;
    ctx.save();
    ctx.translate(sx, sy);
    if (opts.tilt) ctx.rotate(opts.tilt);
    ctx.scale((opts.flipX ? -1 : 1) * (opts.scaleX || 1), opts.scaleY || 1);
    ctx.drawImage(
      a.img,
      (col % a.cols) * a.cellW,
      (row % a.rows) * a.cellH,
      a.cellW,
      a.cellH,
      -drawW * 0.5,
      -drawH + footRatio * drawH,
      drawW,
      drawH
    );
    ctx.restore();
    return true;
  }

  function drawItemCell(col, row, sx, sy, size) {
    const a = ASSETS.items;
    if (!a || !a.ready || !a.img) return false;
    ctx.drawImage(
      a.img,
      col * a.cellW,
      row * a.cellH,
      a.cellW,
      a.cellH,
      sx - size * 0.5,
      sy - size * 0.5,
      size,
      size
    );
    return true;
  }

  // --- 2.5D Environment Renderer ---
  function drawSkyAndTracks(cam) {
    // 1. Sky & City Skyline (`city_skyline.png`, horizon at 35% of image height)
    const skyH = cam.horizonY + 34;
    if (ASSETS.skyline.ready && ASSETS.skyline.img) {
      const img = ASSETS.skyline.img;
      const aspect = img.naturalWidth / img.naturalHeight;
      const minHForHorizon = cam.horizonY / 0.35;
      const drawH = Math.max(minHForHorizon, (viewW + 120) / aspect);
      const drawW = drawH * aspect;
      const offsetX = (viewW - drawW) * 0.5 - cam.camX * 14;
      const offsetY = cam.horizonY - drawH * 0.35;
      ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
    } else {
      const g = ctx.createLinearGradient(0, 0, 0, skyH);
      g.addColorStop(0, '#3898e8');
      g.addColorStop(0.65, '#86cef7');
      g.addColorStop(1, '#ffd6a5');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, viewW, skyH);
    }

    // 2. Base Ground below horizon
    const groundGrad = ctx.createLinearGradient(0, cam.horizonY, 0, viewH);
    groundGrad.addColorStop(0, '#6a7284');
    groundGrad.addColorStop(0.35, '#4b5263');
    groundGrad.addColorStop(1, '#313746');
    ctx.fillStyle = groundGrad;
    ctx.fillRect(0, cam.horizonY, viewW, viewH - cam.horizonY);

    // 3. Gravel Rail Bed Trapezoid + Yellow Curbs
    const nearL = project(-4.2, 0, -6.5, cam);
    const nearR = project(4.2, 0, -6.5, cam);
    const farL = project(-4.2, 0, MAX_Z, cam);
    const farR = project(4.2, 0, MAX_Z, cam);
    if (nearL && nearR && farL && farR) {
      ctx.fillStyle = '#5c5552';
      ctx.beginPath();
      ctx.moveTo(farL.x, farL.y);
      ctx.lineTo(farR.x, farR.y);
      ctx.lineTo(nearR.x, nearR.y);
      ctx.lineTo(nearL.x, nearL.y);
      ctx.closePath();
      ctx.fill();

      // Side yellow platform safety stripes
      [-4.2, 4.2].forEach((sideX) => {
        const innerX = sideX > 0 ? sideX - 0.32 : sideX + 0.32;
        const p1 = project(sideX, 0.12, MAX_Z, cam);
        const p2 = project(innerX, 0.12, MAX_Z, cam);
        const p3 = project(innerX, 0.12, -6.5, cam);
        const p4 = project(sideX, 0.12, -6.5, cam);
        if (p1 && p2 && p3 && p4) {
          ctx.fillStyle = '#ffd43b';
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.lineTo(p3.x, p3.y);
          ctx.lineTo(p4.x, p4.y);
          ctx.closePath();
          ctx.fill();
        }
      });
    }

    // 4. Scrolling Wooden Sleepers across all 3 lanes
    const step = 2.4;
    const offset = state.distance % step;
    for (let z = MAX_Z - offset; z > -6; z -= step) {
      const pL = project(-3.8, 0, z, cam);
      const pR = project(3.8, 0, z, cam);
      if (!pL || !pR) continue;
      const thick = Math.max(1.2, pL.scale * 0.16);
      ctx.strokeStyle = '#6c4d3b';
      ctx.lineWidth = thick;
      ctx.beginPath();
      ctx.moveTo(pL.x, pL.y);
      ctx.lineTo(pR.x, pR.y);
      ctx.stroke();
    }

    // 5. 6 Gleaming Tapered Steel Rails (2 per lane)
    LANES.forEach((lx) => {
      [-0.58, 0.58].forEach((rx) => {
        const pFar = project(lx + rx, 0.04, MAX_Z, cam);
        const pNear = project(lx + rx, 0.04, -6.5, cam);
        if (!pFar || !pNear) return;
        const farHalf = Math.max(0.6, pFar.scale * 0.04);
        const nearHalf = Math.max(1.8, pNear.scale * 0.055);
        ctx.fillStyle = '#dfe8f5';
        ctx.beginPath();
        ctx.moveTo(pFar.x - farHalf, pFar.y);
        ctx.lineTo(pFar.x + farHalf, pFar.y);
        ctx.lineTo(pNear.x + nearHalf, pNear.y);
        ctx.lineTo(pNear.x - nearHalf, pNear.y);
        ctx.closePath();
        ctx.fill();
      });
    });

    // Soft atmospheric horizon blend (drawn behind foreground trackside buildings!)
    const fogGrad = ctx.createLinearGradient(0, cam.horizonY - 6, 0, cam.horizonY + 34);
    fogGrad.addColorStop(0, 'rgba(220, 238, 255, 0.52)');
    fogGrad.addColorStop(1, 'rgba(220, 238, 255, 0)');
    ctx.fillStyle = fogGrad;
    ctx.fillRect(0, cam.horizonY - 6, viewW, 40);

    // 6. Scrolling Trackside Colorful Buildings & Overhead Signal Arches
    const bStep = 18;
    const bOffset = state.distance % bStep;
    const bPalette = ['#e86f51', '#4ea8de', '#f4a261', '#7b68ee', '#2a9d8f', '#e76f95'];
    for (let z = MAX_Z - bOffset; z > -4; z -= bStep) {
      const idx = Math.floor((state.distance + z) / bStep);
      const pL = project(-7.4, 0, z, cam);
      const pR = project(7.4, 0, z, cam);
      if (pL) {
        const bw = pL.scale * 5.2;
        const bh = pL.scale * 11.5;
        drawBuildingStrip(pL.x - bw * 0.5, pL.y - bh, bw, bh, bPalette[Math.abs(idx) % bPalette.length]);
      }
      if (pR) {
        const bw = pR.scale * 5.2;
        const bh = pR.scale * 11.5;
        drawBuildingStrip(pR.x - bw * 0.5, pR.y - bh, bw, bh, bPalette[Math.abs(idx + 3) % bPalette.length]);
      }

      // Overhead railway signal arch every 2nd building step
      if (Math.abs(idx) % 2 === 0) {
        const aL = project(-4.4, 0, z, cam);
        const aR = project(4.4, 0, z, cam);
        const aTopL = project(-4.4, 6.2, z, cam);
        const aTopR = project(4.4, 6.2, z, cam);
        if (aL && aR && aTopL && aTopR) {
          ctx.strokeStyle = '#2d3b59';
          ctx.lineWidth = Math.max(2, aL.scale * 0.22);
          ctx.beginPath();
          ctx.moveTo(aL.x, aL.y);
          ctx.lineTo(aTopL.x, aTopL.y);
          ctx.lineTo(aTopR.x, aTopR.y);
          ctx.lineTo(aR.x, aR.y);
          ctx.stroke();

          // Warm overhead signal lamp
          const lampW = aTopL.scale * 1.1;
          const lampH = Math.max(2, aTopL.scale * 0.24);
          ctx.fillStyle = '#ffe066';
          ctx.fillRect((aTopL.x + aTopR.x - lampW) * 0.5, aTopL.y, lampW, lampH);
        }
      }
    }
  }

  function drawBuildingStrip(x, y, w, h, tint) {
    if (ASSETS.building.ready && ASSETS.building.img) {
      ctx.save();
      ctx.drawImage(ASSETS.building.img, x, y, w, h);
      ctx.globalAlpha = 0.2;
      ctx.fillStyle = tint;
      ctx.fillRect(x, y, w, h);
      ctx.restore();
    } else {
      ctx.fillStyle = tint;
      ctx.fillRect(x, y, w, h);
    }
    ctx.strokeStyle = 'rgba(18, 24, 42, 0.55)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, h);
  }

  // --- 2.5D Obstacle Renderers ---
  function drawTrain(o, cam) {
    const zNear = Math.max(-5.5, o.z);
    const zFar = Math.min(MAX_Z, o.z + o.len);
    if (zFar <= zNear) return;

    const halfW = 1.06;
    const fBL = project(o.x - halfW, 0, zNear, cam);
    const fBR = project(o.x + halfW, 0, zNear, cam);
    const fTL = project(o.x - halfW, TRAIN_H, zNear, cam);
    const fTR = project(o.x + halfW, TRAIN_H, zNear, cam);
    const bBL = project(o.x - halfW, 0, zFar, cam);
    const bBR = project(o.x + halfW, 0, zFar, cam);
    const bTL = project(o.x - halfW, TRAIN_H, zFar, cam);
    const bTR = project(o.x + halfW, TRAIN_H, zFar, cam);
    if (!fBL || !fBR || !fTL || !fTR || !bBL || !bBR || !bTL || !bTR) return;

    // 1. Visible inner side wall
    if (o.x > cam.camX + 0.15) {
      ctx.fillStyle = o.style.body;
      ctx.beginPath();
      ctx.moveTo(fBL.x, fBL.y);
      ctx.lineTo(bBL.x, bBL.y);
      ctx.lineTo(bTL.x, bTL.y);
      ctx.lineTo(fTL.x, fTL.y);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#181e2c';
      ctx.lineWidth = 2;
      ctx.stroke();
    } else if (o.x < cam.camX - 0.15) {
      ctx.fillStyle = o.style.body;
      ctx.beginPath();
      ctx.moveTo(fBR.x, fBR.y);
      ctx.lineTo(bBR.x, bBR.y);
      ctx.lineTo(bTR.x, bTR.y);
      ctx.lineTo(fTR.x, fTR.y);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#181e2c';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // 2. Walkable Roof
    ctx.fillStyle = o.style.roof;
    ctx.beginPath();
    ctx.moveTo(fTL.x, fTL.y);
    ctx.lineTo(fTR.x, fTR.y);
    ctx.lineTo(bTR.x, bTR.y);
    ctx.lineTo(bTL.x, bTL.y);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#1a2234';
    ctx.lineWidth = 2;
    ctx.stroke();

    // 3. Front Face (`train_front.png` + bold cartoon border)
    const fw = fBR.x - fBL.x;
    const fh = fBL.y - fTL.y;
    if (ASSETS.trainFront.ready && ASSETS.trainFront.img) {
      ctx.drawImage(ASSETS.trainFront.img, fTL.x, fTL.y, fw, fh);
    } else {
      ctx.fillStyle = o.style.body;
      ctx.fillRect(fTL.x, fTL.y, fw, fh);
    }
    ctx.strokeStyle = '#141a29';
    ctx.lineWidth = Math.max(2, fBL.scale * 0.05);
    ctx.strokeRect(fTL.x, fTL.y, fw, fh);

    // Moving Train Headlight Glow
    if (o.moving) {
      const glowR = fw * 0.24;
      ctx.save();
      ctx.globalAlpha = 0.65;
      ctx.fillStyle = '#fff59d';
      ctx.beginPath();
      ctx.arc(fTL.x + fw * 0.24, fTL.y + fh * 0.72, glowR, 0, Math.PI * 2);
      ctx.arc(fTL.x + fw * 0.76, fTL.y + fh * 0.72, glowR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 4. Ramp-Train Bright Yellow Sloped Ramp
    if (o.hasRamp) {
      const rNearL = project(o.x - halfW * 0.92, 0, Math.max(-5.5, o.z - o.rampLen), cam);
      const rNearR = project(o.x + halfW * 0.92, 0, Math.max(-5.5, o.z - o.rampLen), cam);
      if (rNearL && rNearR) {
        const rampGrad = ctx.createLinearGradient(0, fTL.y, 0, rNearL.y);
        rampGrad.addColorStop(0, '#ffd43b');
        rampGrad.addColorStop(1, '#ff7b29');
        ctx.fillStyle = rampGrad;
        ctx.beginPath();
        ctx.moveTo(fTL.x, fTL.y);
        ctx.lineTo(fTR.x, fTR.y);
        ctx.lineTo(rNearR.x, rNearR.y);
        ctx.lineTo(rNearL.x, rNearL.y);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#141a29';
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }
    }
  }

  function drawBarrier(o, cam) {
    const pBase = project(o.x, 0, o.z, cam);
    if (!pBase) return;
    const w = pBase.scale * 2.15;
    const poleW = Math.max(3, pBase.scale * 0.16);

    if (o.subtype === 'low') {
      const h = pBase.scale * 0.95;
      const boardH = pBase.scale * 0.56;
      ctx.fillStyle = '#252e42';
      ctx.fillRect(pBase.x - w * 0.42, pBase.y - h, poleW, h);
      ctx.fillRect(pBase.x + w * 0.42 - poleW, pBase.y - h, poleW, h);
      drawBarrierBoard(pBase.x - w * 0.5, pBase.y - h, w, boardH);
    } else if (o.subtype === 'high') {
      const h = pBase.scale * 2.35;
      const boardH = pBase.scale * 0.72;
      ctx.fillStyle = '#252e42';
      ctx.fillRect(pBase.x - w * 0.47, pBase.y - h, poleW, h);
      ctx.fillRect(pBase.x + w * 0.47 - poleW, pBase.y - h, poleW, h);
      drawBarrierBoard(pBase.x - w * 0.5, pBase.y - h, w, boardH);
    } else {
      const h = pBase.scale * 2.1;
      drawBarrierBoard(pBase.x - w * 0.5, pBase.y - h, w, h);
    }
  }

  function drawBarrierBoard(x, y, w, h) {
    if (ASSETS.barrier.ready && ASSETS.barrier.img) {
      ctx.drawImage(ASSETS.barrier.img, x, y, w, h);
    } else {
      ctx.fillStyle = '#ff4d4d';
      ctx.fillRect(x, y, w, h);
    }
    ctx.strokeStyle = '#141a29';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(x, y, w, h);
  }

  // --- Character & Special Power 2D Sprite Renderer ---
  function getCharFrame(charId, animMode, t) {
    if (charId === 'irem') {
      // irem_sheet.png: 4x1 -> [0] idle, [1] wave/runA, [2] toss/runB, [3] sassy/power
      if (animMode === 'power' || animMode === 'laugh') return { col: 3, row: 0 };
      if (animMode === 'idle') return { col: 0, row: 0 };
      return { col: Math.floor(t * 9) % 2 === 0 ? 1 : 2, row: 0 };
    }
    // taha_sheet.png / hilal_sheet.png / hilal_grad_sheet.png: 4x2
    // Row 0: 4-frame run; Row 1: [0] idle, [1] jump, [2] dash/twirl, [3] celebrate
    if (animMode === 'idle') return { col: 0, row: 1 };
    if (animMode === 'jump') return { col: 1, row: 1 };
    if (animMode === 'power') return { col: 2, row: 1 };
    if (animMode === 'celebrate' || animMode === 'laugh') return { col: 3, row: 1 };
    return { col: Math.floor(t * 11) % 4, row: 0 };
  }

  function drawRunnerEntity(cam) {
    const pFoot = project(state.x, state.y, 0, cam);
    const pShadow = project(state.x, 0, 0, cam);
    if (!pFoot || !pShadow) return;

    // Ground shadow
    const shadowR = pShadow.scale * Math.max(0.45, 0.85 - state.y * 0.1);
    ctx.fillStyle = 'rgba(12, 18, 32, 0.36)';
    ctx.beginPath();
    ctx.ellipse(pShadow.x, pShadow.y, shadowR, shadowR * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();

    // Taha Fiesta Turbo 2D Sprite!
    if (state.selectedChar === 'taha' && state.powerTimer > 0) {
      const frame = Math.floor(state.time * 14) % 2; // [0] bounce, [1] turbo flames!
      const carW = pFoot.scale * 3.15;
      const carH = carW * 0.5;
      const bounceY = Math.sin(state.time * 28) * 3;
      const tilt = (LANES[state.lane] - state.x) * 0.04;
      drawSpriteCell('fiesta', frame, 0, pFoot.x, pFoot.y + bounceY, carW, carH, { tilt });
      return;
    }

    // Hilal Golden Graduation Aura Ring!
    if (state.selectedChar === 'hilal' && state.powerTimer > 0) {
      const auraR = pFoot.scale * (1.2 + Math.sin(state.time * 10) * 0.12);
      const grad = ctx.createRadialGradient(pFoot.x, pFoot.y - pFoot.scale * 1.1, 10, pFoot.x, pFoot.y - pFoot.scale * 1.1, auraR);
      grad.addColorStop(0, 'rgba(255, 212, 59, 0.55)');
      grad.addColorStop(1, 'rgba(255, 212, 59, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(pFoot.x, pFoot.y - pFoot.scale * 1.1, auraR, 0, Math.PI * 2);
      ctx.fill();
    }

    const sheetKey =
      state.selectedChar === 'hilal' && state.powerTimer > 0 ? 'hilal_grad' : state.selectedChar;
    const animMode =
      state.powerTimer > 0
        ? (state.selectedChar === 'irem' ? 'power' : (state.onGround ? 'run' : 'jump'))
        : !state.onGround
          ? 'jump'
          : 'run';
    const { col, row } = getCharFrame(state.selectedChar, animMode, state.time);
    const size = pFoot.scale * 2.45;
    const rollScaleY = state.rollTimer > 0 ? 0.56 : 1;
    const rollScaleX = state.rollTimer > 0 ? 1.2 : 1;
    const tilt = (LANES[state.lane] - state.x) * 0.06 + (state.stumbleTimer > 0 ? Math.sin(state.time * 36) * 0.2 : 0);
    const bob = state.onGround && state.rollTimer <= 0 ? Math.abs(Math.sin(state.time * 11)) * 5 : 0;

    drawSpriteCell(sheetKey, col, row, pFoot.x, pFoot.y - bob, size, size, {
      scaleX: state.squashX * rollScaleX,
      scaleY: state.squashY * rollScaleY,
      tilt
    });
  }

  function drawChasersEntity(cam) {
    const chaserId = CHAR_CONFIG[state.selectedChar].chaserId;
    const cz = -state.chaseDist;
    const isLaughing = state.chaserLaughTimer > 0;

    // 1. Human Chaser (Hilal or Taha)
    const pC = project(state.chaserX, 0, cz, cam);
    if (pC) {
      ctx.fillStyle = 'rgba(12, 18, 32, 0.34)';
      ctx.beginPath();
      ctx.ellipse(pC.x, pC.y, pC.scale * 0.72, pC.scale * 0.22, 0, 0, Math.PI * 2);
      ctx.fill();

      const { col, row } = getCharFrame(chaserId, isLaughing ? 'laugh' : 'run', state.time + 0.3);
      const sz = pC.scale * 2.35;
      const laughTilt = isLaughing ? Math.sin(state.time * 16) * 0.22 : 0;
      const bob = Math.abs(Math.sin(state.time * 11)) * 5;
      drawSpriteCell(chaserId, col, row, pC.x, pC.y - bob, sz, sz, { tilt: laughTilt });

      // Emote icon above chaser
      if (isLaughing) {
        drawItemCell(3, 1, pC.x, pC.y - sz * 0.96, pC.scale * 0.9);
      }
    }

    // 2. İki the Scottish Fold Cat!
    const pIki = project(state.ikiX, 0, cz + 0.2, cam);
    if (pIki) {
      ctx.fillStyle = 'rgba(12, 18, 32, 0.32)';
      ctx.beginPath();
      ctx.ellipse(pIki.x, pIki.y, pIki.scale * 0.55, pIki.scale * 0.18, 0, 0, Math.PI * 2);
      ctx.fill();

      const ikiFrame = isLaughing ? 3 : (Math.floor(state.time * 11) % 2 === 0 ? 1 : 2);
      const ikiSz = pIki.scale * 1.48;
      const leapY = isLaughing ? Math.abs(Math.sin(state.time * 14)) * 10 : Math.abs(Math.sin(state.time * 11)) * 12;
      drawSpriteCell('iki', ikiFrame, 0, pIki.x, pIki.y - leapY, ikiSz, ikiSz, {
        tilt: isLaughing ? Math.sin(state.time * 14) * 0.25 : 0
      });

      if (isLaughing) {
        drawItemCell(3, 1, pIki.x, pIki.y - ikiSz * 0.92, pIki.scale * 0.72);
      }
    }
  }

  // --- Title Screen Live 2D Showcase ---
  function drawTitleShowcase(cam) {
    const chaserId = CHAR_CONFIG[state.selectedChar].chaserId;

    // Park Taha's Ford Fiesta 06 CBA 068 clearly on the left so the full 06 CBA 068 plate is unobstructed!
    if (state.selectedChar === 'taha') {
      const pCar = project(-3.15, 0, 3.6, cam);
      if (pCar) {
        const cw = pCar.scale * 3.35;
        drawSpriteCell('fiesta', 0, 0, pCar.x, pCar.y, cw, cw * 0.5);
      }
    }

    // Chaser standing playfully behind-left
    const pChaser = project(-1.25, 0, 2.1, cam);
    if (pChaser) {
      const { col, row } = getCharFrame(chaserId, 'idle', state.time);
      const sz = pChaser.scale * 2.55;
      drawSpriteCell(chaserId, col, row, pChaser.x, pChaser.y, sz, sz);
    }

    // İki the cat sitting/bouncing on right
    const pIki = project(1.4, 0, 1.8, cam);
    if (pIki) {
      const sz = pIki.scale * 1.65;
      const bounce = Math.abs(Math.sin(state.time * 4)) * 6;
      drawSpriteCell('iki', 0, 0, pIki.x, pIki.y - bounce, sz, sz, { flipX: true });
    }

    // Selected Hero front and center!
    const pHero = project(0, 0, 0.2, cam);
    if (pHero) {
      ctx.fillStyle = 'rgba(12, 18, 32, 0.35)';
      ctx.beginPath();
      ctx.ellipse(pHero.x, pHero.y, pHero.scale * 0.85, pHero.scale * 0.26, 0, 0, Math.PI * 2);
      ctx.fill();

      const { col, row } = getCharFrame(state.selectedChar, 'idle', state.time);
      const sz = pHero.scale * 2.85;
      const breath = Math.sin(state.time * 3.2) * 3;
      drawSpriteCell(state.selectedChar, col, row, pHero.x, pHero.y + breath, sz, sz);
    }
  }

  // --- Main Render Loop ---
  function render() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    viewW = canvas.clientWidth || window.innerWidth;
    viewH = canvas.clientHeight || window.innerHeight;
    if (canvas.width !== Math.floor(viewW * dpr) || canvas.height !== Math.floor(viewH * dpr)) {
      canvas.width = Math.floor(viewW * dpr);
      canvas.height = Math.floor(viewH * dpr);
    }

    ctx.save();
    ctx.scale(dpr, dpr);

    // Subtle screen shake
    if (state.shakeTime > 0) {
      ctx.translate((Math.random() - 0.5) * state.shakeMag, (Math.random() - 0.5) * state.shakeMag);
    }

    const cam = getCameraParams();

    // 1. Sky, 2.5D Tracks, Buildings & Signal Arches
    drawSkyAndTracks(cam);

    if (state.mode === 'title') {
      drawTitleShowcase(cam);
      ctx.restore();
      return;
    }

    // 2. Laugh Shockwave Rings on Track
    for (const s of state.shockwaves) {
      const p = project(s.x, 0.1, s.z, cam);
      if (!p) continue;
      ctx.save();
      ctx.globalAlpha = Math.max(0, s.life / s.maxLife);
      ctx.strokeStyle = '#ff4d8d';
      ctx.lineWidth = Math.max(3, p.scale * 0.14);
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.scale * s.radius, p.scale * s.radius * 0.34, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 3. Depth-Sorted Draw List (Painter's Algorithm: farthest Z first!)
    const drawables = [];
    for (const o of state.obstacles) {
      drawables.push({ z: o.kind === 'train' ? o.z + o.len * 0.35 : o.z, draw: () => (o.kind === 'train' ? drawTrain(o, cam) : drawBarrier(o, cam)) });
    }
    for (const c of state.coins) {
      drawables.push({
        z: c.z,
        draw: () => {
          const p = project(c.x, c.y + Math.sin(c.phase) * 0.12, c.z, cam);
          if (!p) return;
          const sz = p.scale * 0.92;
          const frame = Math.floor(c.phase) % 2;
          if (!drawItemCell(frame, 0, p.x, p.y, sz)) {
            ctx.fillStyle = '#ffd43b';
            ctx.beginPath();
            ctx.arc(p.x, p.y, sz * 0.4, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      });
    }
    const pickupCell = { magnet: [2, 0], double: [3, 0], sneakers: [0, 1], energy: [1, 1] };
    for (const pk of state.pickups) {
      drawables.push({
        z: pk.z,
        draw: () => {
          const p = project(pk.x, pk.y + Math.sin(pk.phase) * 0.18, pk.z, cam);
          if (!p) return;
          const sz = p.scale * 1.28;
          const [col, row] = pickupCell[pk.type] || [3, 0];
          ctx.save();
          ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
          ctx.beginPath();
          ctx.arc(p.x, p.y, sz * 0.44, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          drawItemCell(col, row, p.x, p.y, sz);
        }
      });
    }

    // Runner at z = 0, Chasers behind at z = -chaseDist
    drawables.push({ z: 0, draw: () => drawRunnerEntity(cam) });
    drawables.push({ z: -state.chaseDist, draw: () => drawChasersEntity(cam) });

    drawables.sort((a, b) => b.z - a.z);
    for (const item of drawables) item.draw();

    // 4. Smashed Spinning Cartoon Debris
    for (const d of state.smashedDebris) {
      const p = project(d.x, d.y, d.z, cam);
      if (!p) continue;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(d.rot);
      ctx.globalAlpha = Math.max(0, d.life / 0.9);
      const sw = p.scale * (d.isTrain ? 1.8 : 1.1);
      const sh = p.scale * (d.isTrain ? 1.4 : 0.6);
      ctx.fillStyle = d.color;
      ctx.strokeStyle = '#141a29';
      ctx.lineWidth = 3;
      ctx.fillRect(-sw * 0.5, -sh * 0.5, sw, sh);
      ctx.strokeRect(-sw * 0.5, -sh * 0.5, sw, sh);
      ctx.restore();
    }

    // 5. Particles (Gold Confetti, Grad Caps, 😂 Laugh Emojis, Fiesta Flames!)
    for (const pt of state.particles) {
      const p = project(pt.x, pt.y, pt.z, cam);
      if (!p) continue;
      ctx.save();
      const alpha = Math.max(0, pt.life / pt.maxLife);
      ctx.globalAlpha = pt.kind === 'flame' ? alpha * 0.58 : alpha;
      const sz = p.scale * pt.size * 2.2;
      if (pt.kind === 'gradcap') {
        drawItemCell(2, 1, p.x, p.y, sz * 1.4);
      } else if (pt.kind === 'laugh') {
        drawItemCell(3, 1, p.x, p.y, sz * 1.6);
      } else {
        ctx.translate(p.x, p.y);
        ctx.rotate(pt.rot);
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(0, 0, Math.max(2, sz * (pt.kind === 'flame' ? 0.32 : 0.4)), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 6. Turbo Speed Lines during Taha Fiesta Turbo!
    if (state.selectedChar === 'taha' && state.powerTimer > 0) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.36)';
      ctx.lineWidth = 2.5;
      for (let i = 0; i < 10; i++) {
        const ang = (i / 10) * Math.PI * 2 + state.time * 2;
        const r1 = Math.min(viewW, viewH) * 0.34;
        const r2 = Math.max(viewW, viewH) * 0.72;
        ctx.beginPath();
        ctx.moveTo(cam.vpX + Math.cos(ang) * r1, cam.horizonY + Math.sin(ang) * r1);
        ctx.lineTo(cam.vpX + Math.cos(ang) * r2, cam.horizonY + Math.sin(ang) * r2);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.restore();
  }

  // --- RAF Loop ---
  let lastT = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  // --- Controls ---
  charCards.forEach((card) => {
    card.addEventListener('click', () => {
      window.SurfAudio.playClick();
      selectCharacter(card.getAttribute('data-char'));
    });
  });

  btnPlay.addEventListener('click', startRun);
  btnRetry.addEventListener('click', startRun);
  btnResume.addEventListener('click', togglePause);
  btnPause.addEventListener('click', togglePause);
  btnPauseMenu.addEventListener('click', returnToTitle);
  btnGoMenu.addEventListener('click', returnToTitle);
  btnPower.addEventListener('click', activateSpecialPower);

  btnMute.addEventListener('click', () => {
    window.SurfAudio.init();
    const m = window.SurfAudio.toggleMute();
    btnMute.textContent = m ? '🔇' : '🔊';
  });
  btnMute.textContent = window.SurfAudio.muted ? '🔇' : '🔊';

  window.addEventListener('keydown', (e) => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) {
      e.preventDefault();
    }
    if (e.code === 'KeyP' || e.code === 'Escape') {
      togglePause();
      return;
    }
    if (state.mode !== 'playing') {
      if (state.mode === 'title' && (e.code === 'Enter' || e.code === 'Space')) startRun();
      return;
    }
    if (e.repeat) return;
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') moveLane(-1);
    if (e.code === 'ArrowRight' || e.code === 'KeyD') moveLane(1);
    if (e.code === 'ArrowUp' || e.code === 'KeyW') triggerJump();
    if (e.code === 'ArrowDown' || e.code === 'KeyS') triggerRoll();
    if (e.code === 'Space' || e.code === 'KeyE') activateSpecialPower();
  });

  // Mobile Touch Swipes + Double-Tap for Special Power
  let touchStartX = 0;
  let touchStartY = 0;
  let touchHandled = false;
  let lastTapTime = 0;

  canvas.addEventListener('touchstart', (e) => {
    if (state.mode !== 'playing' || !e.touches[0]) return;
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
    touchHandled = false;
    const now = performance.now();
    if (now - lastTapTime < 280) {
      activateSpecialPower();
      lastTapTime = 0;
    } else {
      lastTapTime = now;
    }
  }, { passive: true });

  canvas.addEventListener('touchmove', (e) => {
    if (state.mode !== 'playing' || touchHandled || !e.touches[0]) return;
    const dx = e.touches[0].clientX - touchStartX;
    const dy = e.touches[0].clientY - touchStartY;
    if (Math.abs(dx) > 26 || Math.abs(dy) > 26) {
      touchHandled = true;
      if (Math.abs(dx) > Math.abs(dy)) moveLane(dx > 0 ? 1 : -1);
      else if (dy < 0) triggerJump();
      else triggerRoll();
    }
  }, { passive: true });

  // --- Init ---
  loadAssets();
  selectCharacter('taha');
  requestAnimationFrame(loop);
})();

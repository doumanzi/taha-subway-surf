// Subway Surf: Taha, Hilal, İrem & İki — 3D Three.js Endless Runner Engine
(function () {
  if (typeof THREE === 'undefined') {
    console.error('Three.js not loaded!');
    return;
  }

  // --- DOM Elements ---
  const canvasWrap = document.getElementById('canvas-wrap');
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
  const GRAVITY = 36;
  const BASE_SPEED = 20;
  const MAX_SPEED = 36;
  const TRAIN_H = 2.65;

  // --- Three.js Scene Setup ---
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x6ec3f4);
  scene.fog = new THREE.Fog(0x88d1f7, 38, 128);

  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 180);
  camera.position.set(0, 4.6, 7.2);

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  canvasWrap.appendChild(renderer.domElement);

  // Lighting (Vibrant golden-hour Subway Surfers look)
  const hemiLight = new THREE.HemisphereLight(0xfff6e5, 0x3b4d71, 0.92);
  scene.add(hemiLight);
  const sunLight = new THREE.DirectionalLight(0xfff0d4, 0.95);
  sunLight.position.set(16, 28, 18);
  scene.add(sunLight);

  // --- Load UV Textures ---
  const texLoader = new THREE.TextureLoader();
  function loadTex(url, repeatX = 1, repeatY = 1) {
    const t = texLoader.load(url);
    if (repeatX !== 1 || repeatY !== 1) {
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(repeatX, repeatY);
    }
    return t;
  }

  const textures = {
    plate: loadTex('assets/textures/plate_06cba068.png'),
    tahaJacket: loadTex('assets/textures/taha_jacket.png'),
    diploma: loadTex('assets/textures/diploma.png'),
    catFur: loadTex('assets/textures/cat_fur_iki.png'),
    trainSides: [
      loadTex('assets/textures/train_side_red.png'),
      loadTex('assets/textures/train_side_blue.png'),
      loadTex('assets/textures/train_side_teal.png')
    ],
    trainFront: loadTex('assets/textures/train_front.png'),
    trackGround: loadTex('assets/textures/track_ground.png', 1, 18),
    barrierStripe: loadTex('assets/textures/barrier_stripe.png'),
    buildingFacade: loadTex('assets/textures/building_facade.png', 1, 2)
  };

  // --- Build Endless Track Environment ---
  const envGroup = new THREE.Group();
  scene.add(envGroup);

  // Track ground plane (width 7.8 = 3 lanes * 2.6, so U=1/6, 3/6, 5/6 align exactly to LANES!)
  const groundMat = new THREE.MeshLambertMaterial({ map: textures.trackGround });
  const trackPlane = new THREE.Mesh(new THREE.PlaneGeometry(7.8, 160), groundMat);
  trackPlane.rotation.x = -Math.PI * 0.5;
  trackPlane.position.set(0, 0, -64);
  envGroup.add(trackPlane);

  // Side concrete platforms / curbs
  const curbMat = new THREE.MeshLambertMaterial({ color: 0x5d677a });
  [-5.0, 5.0].forEach((cx) => {
    const curb = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.5, 160), curbMat);
    curb.position.set(cx, 0.25, -64);
    envGroup.add(curb);
  });

  // Scrolling Urban Buildings & Overhead Railway Arches
  const sceneryProps = [];
  const buildingColors = [0xffb86c, 0x8be9fd, 0xff79c6, 0xf1fa8c, 0xbd93f9, 0xff9f68];
  const buildingMatBase = new THREE.MeshLambertMaterial({ map: textures.buildingFacade });

  function buildScenery() {
    for (let z = 12; z > -132; z -= 14) {
      [-10.2, 10.2].forEach((bx) => {
        const h = 9 + Math.random() * 10;
        const w = 7 + Math.random() * 2;
        const mat = buildingMatBase.clone();
        mat.color = new THREE.Color(buildingColors[Math.floor(Math.random() * buildingColors.length)]);
        const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 11.5), mat);
        b.position.set(bx, h * 0.5, z);
        envGroup.add(b);
        sceneryProps.push(b);
      });

      // Overhead steel signal gantry every 28 units
      if (Math.abs(z) % 28 < 14) {
        const arch = new THREE.Group();
        const steel = new THREE.MeshLambertMaterial({ color: 0x3b4863 });
        const postL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 6.2, 0.32), steel);
        postL.position.set(-4.6, 3.1, 0);
        const postR = postL.clone();
        postR.position.x = 4.6;
        const beam = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.35, 0.35), steel);
        beam.position.set(0, 6.1, 0);
        const lamp = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.25, 0.25), new THREE.MeshBasicMaterial({ color: 0xffe066 }));
        lamp.position.set(0, 5.85, 0.12);
        arch.add(postL, postR, beam, lamp);
        arch.position.z = z;
        envGroup.add(arch);
        sceneryProps.push(arch);
      }
    }
  }
  buildScenery();

  // --- Instantiate 3D Characters & Fiesta ---
  const actors = {
    taha: window.SurfCharacters.createTaha(textures),
    hilal: window.SurfCharacters.createHilal(textures),
    irem: window.SurfCharacters.createIrem(),
    iki: window.SurfCharacters.createIki(textures),
    fiesta: window.SurfCharacters.createFiesta(textures)
  };
  Object.values(actors).forEach((a) => {
    a.root.visible = false;
    scene.add(a.root);
  });

  // --- Dynamic World Containers ---
  const obstacles = [];
  const coins = [];
  const pickups = [];
  const particles = [];
  const shockwaves = [];

  // Shared Geometries & Materials
  const coinGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.12, 14);
  coinGeo.rotateZ(Math.PI * 0.5);
  const coinMat = new THREE.MeshLambertMaterial({ color: 0xffd43b, emissive: 0x664400 });
  const barrierMat = new THREE.MeshLambertMaterial({ map: textures.barrierStripe });
  const poleMat = new THREE.MeshLambertMaterial({ color: 0x2b3344 });
  const rampMat = new THREE.MeshLambertMaterial({ color: 0xff9f1c });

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

    // Runner physics
    lane: 1,
    x: 0,
    y: 0,
    vy: 0,
    onGround: true,
    rollTimer: 0,
    stumbleTimer: 0,

    // Chaser state
    chaseDist: 2.2,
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
    nextSpawnZ: -28,
    shakeTime: 0,
    shakeMag: 0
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

  function getRunnerActor() {
    return actors[state.selectedChar];
  }

  function getChaserActor() {
    return actors[CHAR_CONFIG[state.selectedChar].chaserId];
  }

  function isInvincible() {
    return state.powerTimer > 0;
  }

  // --- Obstacle & Collectible Spawners ---
  function spawnTrain(laneIdx, z, hasRamp = false, moving = false) {
    const group = new THREE.Group();
    const len = 11.5;
    const w = 2.15;
    const sideMat = new THREE.MeshLambertMaterial({
      map: textures.trainSides[Math.floor(Math.random() * textures.trainSides.length)]
    });
    const frontMat = new THREE.MeshLambertMaterial({ map: textures.trainFront });
    const roofMat = new THREE.MeshLambertMaterial({ color: 0x3b475c });

    const body = new THREE.Mesh(
      new THREE.BoxGeometry(w, TRAIN_H, len),
      [sideMat, sideMat, roofMat, roofMat, frontMat, frontMat]
    );
    body.position.y = TRAIN_H * 0.5;
    group.add(body);

    // Optional bright front ramp so runner can sprint up onto the train roof!
    const rampLen = hasRamp ? 4.8 : 0;
    if (hasRamp) {
      const ramp = new THREE.Mesh(new THREE.BoxGeometry(w * 0.94, 0.24, 5.4), rampMat);
      ramp.position.set(0, TRAIN_H * 0.5, len * 0.5 + rampLen * 0.5 - 0.15);
      ramp.rotation.x = Math.atan2(TRAIN_H, rampLen);
      group.add(ramp);
    }

    // Glowing headlights if oncoming moving train
    if (moving) {
      const hlMat = new THREE.MeshBasicMaterial({ color: 0xfff3a1 });
      [-0.65, 0.65].forEach((hx) => {
        const hl = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), hlMat);
        hl.position.set(hx, 0.85, len * 0.5 + 0.08);
        group.add(hl);
      });
    }

    group.position.set(LANES[laneIdx], 0, z);
    scene.add(group);
    obstacles.push({
      kind: 'train',
      mesh: group,
      lane: laneIdx,
      len,
      rampLen,
      hasRamp,
      moving,
      extraSpeed: moving ? 11 : 0,
      smashed: false,
      vx: 0,
      vy: 0,
      vz: 0,
      rotSpeed: 0
    });
  }

  function spawnBarrier(laneIdx, z, subtype = 'low') {
    const group = new THREE.Group();
    if (subtype === 'low') {
      const board = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.85, 0.35), barrierMat);
      board.position.y = 0.62;
      const legL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.6, 0.3), poleMat);
      legL.position.set(-0.85, 0.3, 0);
      const legR = legL.clone();
      legR.position.x = 0.85;
      group.add(board, legL, legR);
    } else if (subtype === 'high') {
      // Roll/duck under!
      const board = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.85, 0.35), barrierMat);
      board.position.y = 1.78;
      const legL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.2, 0.25), poleMat);
      legL.position.set(-0.98, 1.1, 0);
      const legR = legL.clone();
      legR.position.x = 0.98;
      group.add(board, legL, legR);
    } else {
      // Full barrier — dodge lane
      const board = new THREE.Mesh(new THREE.BoxGeometry(2.15, 2.1, 0.4), barrierMat);
      board.position.y = 1.1;
      group.add(board);
    }

    group.position.set(LANES[laneIdx], 0, z);
    scene.add(group);
    obstacles.push({
      kind: 'barrier',
      subtype,
      mesh: group,
      lane: laneIdx,
      len: 0.65,
      smashed: false,
      vx: 0,
      vy: 0,
      vz: 0,
      rotSpeed: 0
    });
  }

  function spawnCoin(x, y, z) {
    const m = new THREE.Mesh(coinGeo, coinMat);
    m.position.set(x, y, z);
    scene.add(m);
    coins.push({ mesh: m, collected: false });
  }

  function spawnCoinLine(laneIdx, startZ, count, y = 0.9, arc = false) {
    const x = LANES[laneIdx];
    for (let i = 0; i < count; i++) {
      const z = startZ - i * 1.9;
      const cy = arc ? y + Math.sin((i / Math.max(1, count - 1)) * Math.PI) * 1.85 : y;
      spawnCoin(x, cy, z);
    }
  }

  function spawnPickup(laneIdx, y, z) {
    const types = ['magnet', 'double', 'sneakers'];
    const type = types[Math.floor(Math.random() * types.length)];
    const colors = { magnet: 0xff4d6d, double: 0xffd43b, sneakers: 0x24d9ff };
    const emojis = { magnet: '🧲', double: '⭐', sneakers: '👟' };
    const g = new THREE.Group();
    const orb = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.45, 0),
      new THREE.MeshLambertMaterial({ color: colors[type], emissive: colors[type], emissiveIntensity: 0.3 })
    );
    const label = window.SurfCharacters.createEmojiSprite(emojis[type]);
    label.scale.set(0.75, 0.75, 1);
    label.position.y = 0.7;
    g.add(orb, label);
    g.position.set(LANES[laneIdx], y, z);
    scene.add(g);
    pickups.push({ mesh: g, type, collected: false });
  }

  // Solvable Subway Surfers chunk spawner (never blocks all 3 lanes!)
  function spawnChunk(z) {
    const pattern = Math.floor(Math.random() * 5);
    const openLane = Math.floor(Math.random() * 3);

    if (pattern === 0) {
      // 1 Ramp train + 1 stationary train + 1 open coin lane
      const rampLane = (openLane + 1) % 3;
      const otherLane = (openLane + 2) % 3;
      spawnTrain(rampLane, z - 6, true, false);
      spawnCoinLine(rampLane, z - 1, 6, TRAIN_H + 0.9, false);
      spawnTrain(otherLane, z - 6, false, false);
      spawnCoinLine(openLane, z + 1, 5, 0.95, false);
      if (Math.random() < 0.32) spawnPickup(rampLane, TRAIN_H + 1.1, z - 10);
      return 20;
    } else if (pattern === 1) {
      // Low & High barriers with coin arc over low barrier
      const lowLane = openLane;
      const highLane = (openLane + 1) % 3;
      const fullLane = (openLane + 2) % 3;
      spawnBarrier(lowLane, z, 'low');
      spawnCoinLine(lowLane, z + 3.6, 5, 0.95, true);
      spawnBarrier(highLane, z, 'high');
      spawnCoinLine(highLane, z + 2, 4, 0.65, false);
      spawnBarrier(fullLane, z, 'full');
      return 15;
    } else if (pattern === 2) {
      // Oncoming moving train in 1 lane + barrier in another + diagonal coin trail
      const movingLane = (openLane + 1) % 3;
      const barLane = (openLane + 2) % 3;
      spawnTrain(movingLane, z - 10, false, true);
      spawnBarrier(barLane, z, Math.random() < 0.5 ? 'low' : 'high');
      for (let i = 0; i < 6; i++) {
        const lx = LANES[openLane] + (i > 3 ? (LANES[barLane] - LANES[openLane]) * ((i - 3) / 3) : 0);
        spawnCoin(lx, 0.95, z + 2 - i * 2);
      }
      if (Math.random() < 0.3) spawnPickup(openLane, 1.0, z - 6);
      return 19;
    } else if (pattern === 3) {
      // Double ramp-to-roof chain!
      const l1 = openLane;
      const l2 = (openLane + 1) % 3;
      spawnTrain(l1, z - 6, true, false);
      spawnTrain(l1, z - 20, false, false);
      spawnCoinLine(l1, z - 2, 9, TRAIN_H + 0.9, false);
      spawnBarrier(l2, z - 4, 'low');
      spawnCoinLine(l2, z - 1, 5, 0.95, true);
      return 27;
    } else {
      // Fast slalom barriers + pickup
      for (let i = 0; i < 3; i++) {
        if (i !== openLane) {
          spawnBarrier(i, z, i === (openLane + 1) % 3 ? 'high' : 'low');
        }
      }
      spawnCoinLine(openLane, z + 2, 6, 0.95, false);
      if (Math.random() < 0.38) spawnPickup(openLane, 1.05, z - 8);
      return 15;
    }
  }

  // --- Particle & Shockwave Helpers ---
  function spawnBurst(x, y, z, color, count = 10, speed = 7) {
    const geo = new THREE.BoxGeometry(0.18, 0.18, 0.18);
    const mat = new THREE.MeshBasicMaterial({ color });
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      scene.add(m);
      particles.push({
        mesh: m,
        vx: (Math.random() - 0.5) * speed * 1.6,
        vy: Math.random() * speed + 2,
        vz: (Math.random() - 0.5) * speed,
        life: 0.5 + Math.random() * 0.4
      });
    }
  }

  function spawnLaughWave(x, y, z) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.5, 0.9, 24),
      new THREE.MeshBasicMaterial({ color: 0xff4d8d, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
    );
    ring.rotation.x = -Math.PI * 0.5;
    ring.position.set(x, 0.25, z);
    scene.add(ring);
    shockwaves.push({ mesh: ring, life: 0.75, maxLife: 0.75 });

    for (let i = 0; i < 4; i++) {
      const spr = window.SurfCharacters.createEmojiSprite(i % 2 === 0 ? '😂' : '🤣');
      spr.position.set(x + (Math.random() - 0.5) * 1.8, y + 1.2, z);
      scene.add(spr);
      particles.push({
        mesh: spr,
        vx: (Math.random() - 0.5) * 5,
        vy: 4 + Math.random() * 3,
        vz: -4 - Math.random() * 4,
        life: 0.95
      });
    }
  }

  function clearWorldObjects() {
    obstacles.forEach((o) => scene.remove(o.mesh));
    obstacles.length = 0;
    coins.forEach((c) => scene.remove(c.mesh));
    coins.length = 0;
    pickups.forEach((p) => scene.remove(p.mesh));
    pickups.length = 0;
    particles.forEach((p) => scene.remove(p.mesh));
    particles.length = 0;
    shockwaves.forEach((s) => scene.remove(s.mesh));
    shockwaves.length = 0;
  }

  // --- Character Selection & Showcase ---
  function selectCharacter(charId) {
    state.selectedChar = charId;
    const cfg = CHAR_CONFIG[charId];
    charCards.forEach((c) => c.classList.toggle('selected', c.getAttribute('data-char') === charId));
    elPreviewChaserImg.src = cfg.chaserPortrait;
    elPreviewChaserText.innerHTML = `Kovalayanlar: <strong>${cfg.chaserFull}</strong>`;
    elChaserName.textContent = cfg.chaserLabel;
    elPowerIcon.textContent = cfg.powerIcon;
    elPowerBtnTitle.textContent = cfg.powerTitle;

    if (state.mode === 'title') {
      setupShowcaseActors();
    }
  }

  function setupShowcaseActors() {
    Object.values(actors).forEach((a) => {
      a.root.visible = false;
      if (a.laughIcon) a.laughIcon.visible = false;
    });
    actors.hilal.setGraduationMode(false);

    const runner = getRunnerActor();
    const chaser = getChaserActor();
    const iki = actors.iki;

    runner.root.visible = true;
    runner.root.position.set(0, 0, 1.4);
    runner.root.rotation.set(0, 0, 0);

    chaser.root.visible = true;
    chaser.root.position.set(-1.5, 0, -0.8);
    chaser.root.rotation.set(0, 0.25, 0);

    iki.root.visible = true;
    iki.root.position.set(1.35, 0, -0.5);
    iki.root.rotation.set(0, -0.35, 0);

    // Show Fiesta parked slightly behind on left when Taha is selected!
    if (state.selectedChar === 'taha') {
      actors.fiesta.root.visible = true;
      actors.fiesta.root.position.set(-3.0, 0, -4.4);
      actors.fiesta.root.rotation.set(0, 0.4, 0);
    }
  }

  // --- Start / Restart Run ---
  function startRun() {
    window.SurfAudio.init();
    window.SurfAudio.playClick();
    window.SurfAudio.startBGM();

    clearWorldObjects();
    state.mode = 'playing';
    state.speed = BASE_SPEED;
    state.distance = 0;
    state.score = 0;
    state.runCoins = 0;
    state.coinStreak = 0;
    state.lane = 1;
    state.x = LANES[1];
    state.y = 0;
    state.vy = 0;
    state.onGround = true;
    state.rollTimer = 0;
    state.stumbleTimer = 0;
    state.chaseDist = 2.1;
    state.chaserLaughTimer = 0;
    state.powerCharge = 100; // Always 100% READY at run start!
    state.powerTimer = 0;
    state.magnetTimer = 0;
    state.doubleTimer = 0;
    state.sneakersTimer = 0;
    state.nextSpawnZ = -26;

    Object.values(actors).forEach((a) => {
      a.root.visible = false;
      if (a.laughIcon) a.laughIcon.visible = false;
    });
    actors.hilal.setGraduationMode(false);

    const runner = getRunnerActor();
    const chaser = getChaserActor();
    runner.root.visible = true;
    runner.root.position.set(0, 0, 0);
    runner.root.rotation.set(0, Math.PI, 0);

    chaser.root.visible = true;
    chaser.root.position.set(-0.4, 0, state.chaseDist);
    chaser.root.rotation.set(0, Math.PI, 0);

    actors.iki.root.visible = true;
    actors.iki.root.position.set(0.65, 0, state.chaseDist - 0.15);
    actors.iki.root.rotation.set(0, Math.PI, 0);

    // Pre-populate upcoming track
    for (let i = 0; i < 6; i++) {
      const step = spawnChunk(state.nextSpawnZ);
      state.nextSpawnZ -= step;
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

  // --- Special Power Activation ---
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
      // Taha hops into 06 CBA 068 Ford Fiesta!
      actors.taha.root.visible = false;
      actors.fiesta.root.visible = true;
      actors.fiesta.root.position.set(state.x, state.y, 0);
      actors.fiesta.root.rotation.set(0, Math.PI, 0);
      window.SurfAudio.playFiestaTurbo();
      spawnBurst(state.x, 1, 0, 0x24d9ff, 18, 9);
      state.shakeMag = 0.22;
      state.shakeTime = 0.25;
    } else if (state.selectedChar === 'hilal') {
      // Hilal transforms into Okul 1.si Graduation Robe, Cap & Diploma!
      actors.hilal.setGraduationMode(true);
      window.SurfAudio.playGraduation();
      spawnBurst(state.x, 1.4, 0, 0xffd43b, 22, 10);
      spawnBurst(state.x, 1.4, 0, 0xffffff, 12, 8);
    } else if (state.selectedChar === 'irem') {
      // İrem unleashes Efsane Şaka Bombası!
      state.chaserLaughTimer = cfg.powerDuration;
      state.chaseDist = 6.5;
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
    if (state.selectedChar === 'taha') {
      actors.fiesta.root.visible = false;
      actors.taha.root.visible = true;
    } else if (state.selectedChar === 'hilal') {
      actors.hilal.setGraduationMode(false);
    }
  }

  // --- Movement Actions ---
  function moveLane(delta) {
    if (state.mode !== 'playing') return;
    const next = Math.max(0, Math.min(2, state.lane + delta));
    if (next !== state.lane) {
      // Check if side-grazing a train at current Z
      if (!isInvincible()) {
        const targetX = LANES[next];
        for (const o of obstacles) {
          if (o.smashed || o.kind !== 'train') continue;
          const zHalf = o.len * 0.5;
          if (Math.abs(o.mesh.position.z) < zHalf && Math.abs(o.mesh.position.x - targetX) < 1.1 && state.y < TRAIN_H - 0.5) {
            triggerStumble();
            return;
          }
        }
      }
      state.lane = next;
      window.SurfAudio.playLane();
    }
  }

  function triggerJump() {
    if (state.mode !== 'playing') return;
    if (state.selectedChar === 'taha' && state.powerTimer > 0) return; // Fiesta stays planted & smashes!
    if (state.onGround) {
      const superJ = state.sneakersTimer > 0 || (state.selectedChar === 'hilal' && state.powerTimer > 0);
      state.vy = superJ ? 18.8 : 14.4;
      state.onGround = false;
      state.rollTimer = 0;
      window.SurfAudio.playJump(superJ);
      spawnBurst(state.x, state.y + 0.1, 0, 0xffffff, 6, 4);
    }
  }

  function triggerRoll() {
    if (state.mode !== 'playing') return;
    if (state.selectedChar === 'taha' && state.powerTimer > 0) return;
    if (!state.onGround) {
      state.vy = -26; // Classic Subway Surfers fast-fall slam!
    }
    state.rollTimer = 0.62;
    window.SurfAudio.playRoll();
  }

  function triggerStumble() {
    if (state.stumbleTimer > 0 || isInvincible()) return;
    window.SurfAudio.playStumble();
    state.shakeMag = 0.3;
    state.shakeTime = 0.28;
    elStumbleFlash.classList.remove('hidden');
    setTimeout(() => elStumbleFlash.classList.add('hidden'), 260);

    if (state.chaseDist < 2.35) {
      triggerGameOver();
    } else {
      state.stumbleTimer = 0.55;
      state.chaseDist = 1.55;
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
    clearWorldObjects();
    state.mode = 'title';
    elHud.classList.add('hidden');
    elPickupsBar.classList.add('hidden');
    elGameControls.classList.add('hidden');
    elPauseOverlay.classList.add('hidden');
    elGameoverOverlay.classList.add('hidden');
    elTitleOverlay.classList.remove('hidden');
    setupShowcaseActors();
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

  // --- HUD Update ---
  function getMultiplier() {
    let m = 1;
    if (state.doubleTimer > 0) m *= 2;
    if (state.selectedChar === 'hilal' && state.powerTimer > 0) m *= 2;
    return m;
  }

  function updateHUD() {
    elScore.textContent = String(Math.floor(state.score)).padStart(6, '0');
    elMult.textContent = `x${getMultiplier()}`;
    elCoins.textContent = state.runCoins;

    // Power Button
    const cfg = CHAR_CONFIG[state.selectedChar];
    if (state.powerTimer > 0) {
      const pct = (state.powerTimer / cfg.powerDuration) * 100;
      elPowerFill.style.width = `${pct}%`;
      btnPower.classList.add('ready');
      elPowerBtnSub.textContent = `AKTİF! ${Math.ceil(state.powerTimer)}s`;
    } else {
      elPowerFill.style.width = `${Math.min(100, state.powerCharge)}%`;
      const isReady = state.powerCharge >= 100;
      btnPower.classList.toggle('ready', isReady);
      elPowerBtnSub.textContent = isReady ? 'HAZIR! (SPACE)' : `%${Math.floor(state.powerCharge)}`;
    }

    // Active Pickups
    const chips = [];
    if (state.magnetTimer > 0) chips.push(`<span class="pickup-chip">🧲 ${Math.ceil(state.magnetTimer)}s</span>`);
    if (state.doubleTimer > 0) chips.push(`<span class="pickup-chip">⭐ 2x ${Math.ceil(state.doubleTimer)}s</span>`);
    if (state.sneakersTimer > 0) chips.push(`<span class="pickup-chip">👟 ${Math.ceil(state.sneakersTimer)}s</span>`);
    elPickupsBar.innerHTML = chips.join('');
  }

  // --- Main Update Loop ---
  function update(dt) {
    state.time += dt;

    // Title Screen Live 3D Rotating Showcase
    if (state.mode === 'title') {
      const runner = getRunnerActor();
      const chaser = getChaserActor();
      runner.root.rotation.y = Math.sin(state.time * 1.15) * 0.55;
      runner.animate(state.time, 'idle');
      chaser.animate(state.time, 'idle');
      actors.iki.animate(state.time, 'idle');
      if (actors.fiesta.root.visible) actors.fiesta.animate(state.time * 0.2);

      camera.position.set(Math.sin(state.time * 0.4) * 0.5, 2.35, 5.4);
      camera.lookAt(0, 1.05, 0.2);
      camera.fov += (55 - camera.fov) * dt * 5;
      camera.updateProjectionMatrix();
      return;
    }

    if (state.mode !== 'playing') return;

    // Speed ramp + Special Power boosts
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
    state.score += dz * 1.4 * getMultiplier();

    // Timers
    if (state.rollTimer > 0) state.rollTimer = Math.max(0, state.rollTimer - dt);
    if (state.stumbleTimer > 0) state.stumbleTimer = Math.max(0, state.stumbleTimer - dt);
    if (state.magnetTimer > 0) state.magnetTimer = Math.max(0, state.magnetTimer - dt);
    if (state.doubleTimer > 0) state.doubleTimer = Math.max(0, state.doubleTimer - dt);
    if (state.sneakersTimer > 0) state.sneakersTimer = Math.max(0, state.sneakersTimer - dt);
    if (state.chaserLaughTimer > 0) state.chaserLaughTimer = Math.max(0, state.chaserLaughTimer - dt);
    if (state.coinStreakTimer > 0) {
      state.coinStreakTimer -= dt;
      if (state.coinStreakTimer <= 0) state.coinStreak = 0;
    }

    // Power timer & passive recharge
    if (state.powerTimer > 0) {
      state.powerTimer -= dt;
      // Power-specific ongoing VFX
      if (state.selectedChar === 'taha' && Math.random() < 0.65) {
        spawnBurst(state.x - 0.45, 0.35, 1.85, Math.random() < 0.5 ? 0x24d9ff : 0xff7b29, 2, 3.5);
      } else if (state.selectedChar === 'hilal' && Math.random() < 0.55) {
        spawnBurst(state.x + (Math.random() - 0.5) * 1.4, state.y + 2.2, 0, Math.random() < 0.6 ? 0xffd43b : 0x1a1a24, 2, 4);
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
      state.powerCharge = Math.min(100, state.powerCharge + dt * 2.5);
    }

    // Scroll track texture & scenery
    textures.trackGround.offset.y += dz * 0.112;
    for (const s of sceneryProps) {
      s.position.z += dz;
      if (s.position.z > 18) s.position.z -= 140;
    }

    // Horizontal lane interpolation
    const targetX = LANES[state.lane];
    state.x += (targetX - state.x) * Math.min(1, dt * 15);

    // Determine floor height underneath runner (ground = 0, or train roof / ramp!)
    let floorY = 0;
    for (const o of obstacles) {
      if (o.smashed || o.kind !== 'train') continue;
      if (Math.abs(o.mesh.position.x - state.x) > 1.2) continue;
      const z = o.mesh.position.z;
      const halfL = o.len * 0.5;
      // On top of train roof
      if (z - halfL < 0.6 && z + halfL > -0.6 && state.y >= TRAIN_H - 0.65) {
        floorY = Math.max(floorY, TRAIN_H);
      }
      // On front ramp
      if (o.hasRamp) {
        const rampStart = z + halfL + o.rampLen;
        const rampEnd = z + halfL;
        if (0 <= rampStart && 0 >= rampEnd) {
          const t = (rampStart - 0) / o.rampLen;
          floorY = Math.max(floorY, t * TRAIN_H);
        }
      }
    }

    // Vertical physics
    state.vy -= GRAVITY * dt;
    state.y += state.vy * dt;
    if (state.y <= floorY) {
      state.y = floorY;
      state.vy = 0;
      state.onGround = true;
    } else {
      state.onGround = false;
    }

    // Animate Active Runner / Fiesta
    const runner = getRunnerActor();
    if (state.selectedChar === 'taha' && state.powerTimer > 0) {
      actors.fiesta.root.position.set(state.x, state.y, 0);
      actors.fiesta.root.rotation.z = (state.x - targetX) * 0.08;
      actors.fiesta.animate(state.time);
    } else {
      runner.root.position.set(state.x, state.y, 0);
      runner.root.rotation.z = (targetX - state.x) * 0.08;
      const animMode = state.stumbleTimer > 0
        ? 'stumble'
        : state.rollTimer > 0
          ? 'roll'
          : !state.onGround
            ? 'jump'
            : 'run';
      runner.animate(state.time, animMode);
    }

    // Update Chaser + İki (Cat!)
    const targetChaseDist = state.chaserLaughTimer > 0 ? 7.2 : 5.4;
    state.chaseDist += (targetChaseDist - state.chaseDist) * Math.min(1, dt * 0.55);

    const chaser = getChaserActor();
    const iki = actors.iki;
    const isLaughing = state.chaserLaughTimer > 0;
    chaser.laughIcon.visible = isLaughing;
    iki.laughIcon.visible = isLaughing;

    chaser.root.position.x += (state.x - 0.55 - chaser.root.position.x) * Math.min(1, dt * 6);
    chaser.root.position.y = isLaughing ? 0 : Math.min(state.y, 0.2);
    chaser.root.position.z = state.chaseDist;
    chaser.animate(state.time, isLaughing ? 'laugh' : 'run');

    iki.root.position.x += (state.x + 0.65 - iki.root.position.x) * Math.min(1, dt * 7);
    iki.root.position.y = 0;
    iki.root.position.z = state.chaseDist - 0.25;
    iki.animate(state.time, isLaughing ? 'laugh' : 'run');

    // Spawn new chunks ahead
    state.nextSpawnZ += dz;
    while (state.nextSpawnZ > -112) {
      const step = spawnChunk(state.nextSpawnZ);
      state.nextSpawnZ -= step;
    }

    // Update & Collide Obstacles
    for (let i = obstacles.length - 1; i >= 0; i--) {
      const o = obstacles[i];
      if (o.smashed) {
        o.mesh.position.x += o.vx * dt;
        o.mesh.position.y += o.vy * dt;
        o.mesh.position.z += (o.vz + dz) * dt;
        o.vy -= 22 * dt;
        o.mesh.rotation.x += o.rotSpeed * dt;
        o.mesh.rotation.z += o.rotSpeed * dt;
        if (o.mesh.position.z > 24 || o.mesh.position.y < -12) {
          scene.remove(o.mesh);
          obstacles.splice(i, 1);
        }
        continue;
      }

      o.mesh.position.z += dz + (o.extraSpeed || 0) * dt;

      if (o.mesh.position.z > 18) {
        scene.remove(o.mesh);
        obstacles.splice(i, 1);
        continue;
      }

      // Collision check near runner (z = 0)
      const dx = Math.abs(o.mesh.position.x - state.x);
      if (dx < 1.05) {
        const halfL = o.len * 0.5;
        const z = o.mesh.position.z;
        const zHit = z + halfL > -0.45 && z - halfL < 0.45;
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
              // Smash or Laugh-bounce obstacle harmlessly off the tracks!
              o.smashed = true;
              o.vx = (Math.random() < 0.5 ? -1 : 1) * (10 + Math.random() * 8);
              o.vy = 11 + Math.random() * 6;
              o.vz = -14;
              o.rotSpeed = 6;
              state.score += 100 * getMultiplier();
              window.SurfAudio.playSmash();
              spawnBurst(o.mesh.position.x, 1.3, 0, state.selectedChar === 'hilal' ? 0xffd43b : 0xff7b29, 14, 9);
              state.shakeMag = 0.2;
              state.shakeTime = 0.16;
            } else {
              triggerGameOver();
              return;
            }
          }
        }
      }
    }

    // Update & Collect Coins
    const magnetOn = state.magnetTimer > 0 || (state.selectedChar === 'taha' && state.powerTimer > 0);
    for (let i = coins.length - 1; i >= 0; i--) {
      const c = coins[i];
      c.mesh.position.z += dz;
      c.mesh.rotation.y += dt * 4.5;

      if (magnetOn) {
        const dist = c.mesh.position.distanceTo(new THREE.Vector3(state.x, state.y + 1.0, 0));
        if (dist < 10.5) {
          c.mesh.position.x += (state.x - c.mesh.position.x) * Math.min(1, dt * 13);
          c.mesh.position.y += (state.y + 1.0 - c.mesh.position.y) * Math.min(1, dt * 13);
          c.mesh.position.z += (0 - c.mesh.position.z) * Math.min(1, dt * 10);
        }
      }

      if (
        Math.abs(c.mesh.position.z) < 1.15 &&
        Math.abs(c.mesh.position.x - state.x) < 1.15 &&
        Math.abs(c.mesh.position.y - (state.y + 0.95)) < 1.35
      ) {
        const coinVal = getMultiplier();
        state.runCoins += coinVal;
        state.totalCoins += coinVal;
        state.score += 25 * coinVal;
        if (state.powerTimer <= 0) state.powerCharge = Math.min(100, state.powerCharge + 4.5);
        window.SurfAudio.playCoin(state.coinStreak++);
        state.coinStreakTimer = 0.65;
        spawnBurst(c.mesh.position.x, c.mesh.position.y, 0, 0xffd43b, 5, 4);
        scene.remove(c.mesh);
        coins.splice(i, 1);
        continue;
      }

      if (c.mesh.position.z > 10) {
        scene.remove(c.mesh);
        coins.splice(i, 1);
      }
    }

    // Update & Collect Pickups
    for (let i = pickups.length - 1; i >= 0; i--) {
      const p = pickups[i];
      p.mesh.position.z += dz;
      p.mesh.rotation.y += dt * 3;

      if (
        Math.abs(p.mesh.position.z) < 1.2 &&
        Math.abs(p.mesh.position.x - state.x) < 1.2 &&
        Math.abs(p.mesh.position.y - (state.y + 1.0)) < 1.4
      ) {
        if (p.type === 'magnet') state.magnetTimer = 9;
        if (p.type === 'double') state.doubleTimer = 10;
        if (p.type === 'sneakers') state.sneakersTimer = 9;
        window.SurfAudio.playPowerup();
        spawnBurst(p.mesh.position.x, p.mesh.position.y, 0, 0x24d9ff, 12, 7);
        scene.remove(p.mesh);
        pickups.splice(i, 1);
        continue;
      }

      if (p.mesh.position.z > 10) {
        scene.remove(p.mesh);
        pickups.splice(i, 1);
      }
    }

    // Update Particles & Shockwaves
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.position.z += p.vz * dt;
      p.vy -= 14 * dt;
      if (p.life <= 0) {
        scene.remove(p.mesh);
        particles.splice(i, 1);
      }
    }

    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const s = shockwaves[i];
      s.life -= dt;
      const prog = 1 - s.life / s.maxLife;
      const sc = 1 + prog * 14;
      s.mesh.scale.set(sc, sc, 1);
      s.mesh.material.opacity = Math.max(0, 1 - prog);
      if (s.life <= 0) {
        scene.remove(s.mesh);
        shockwaves.splice(i, 1);
      }
    }

    // Dynamic Behind-the-Back Subway Surfers Camera
    let shakeX = 0;
    let shakeY = 0;
    if (state.shakeTime > 0) {
      state.shakeTime -= dt;
      shakeX = (Math.random() - 0.5) * state.shakeMag;
      shakeY = (Math.random() - 0.5) * state.shakeMag;
    }

    const targetFov = state.powerTimer > 0 && state.selectedChar === 'taha' ? 74 : 60 + (state.speed - BASE_SPEED) * 0.35;
    camera.fov += (targetFov - camera.fov) * Math.min(1, dt * 6);
    camera.updateProjectionMatrix();

    camera.position.x += (state.x * 0.62 - camera.position.x) * Math.min(1, dt * 7) + shakeX;
    camera.position.y += (4.35 + state.y * 0.65 - camera.position.y) * Math.min(1, dt * 6) + shakeY;
    camera.position.z = 7.4;
    camera.lookAt(state.x * 0.45, 1.45 + state.y * 0.45, -14);

    updateHUD();
  }

  // --- RAF Loop ---
  let lastT = performance.now();
  function animate(now) {
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    update(dt);
    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }

  // --- Controls: Buttons, Keyboard, Touch Swipes & Double-Tap ---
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

  // Touch Swipes + Double-Tap for Special Power
  let touchStartX = 0;
  let touchStartY = 0;
  let touchHandled = false;
  let lastTapTime = 0;

  canvasWrap.addEventListener('touchstart', (e) => {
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

  canvasWrap.addEventListener('touchmove', (e) => {
    if (state.mode !== 'playing' || touchHandled || !e.touches[0]) return;
    const dx = e.touches[0].clientX - touchStartX;
    const dy = e.touches[0].clientY - touchStartY;
    if (Math.abs(dx) > 26 || Math.abs(dy) > 26) {
      touchHandled = true;
      if (Math.abs(dx) > Math.abs(dy)) {
        moveLane(dx > 0 ? 1 : -1);
      } else if (dy < 0) {
        triggerJump();
      } else {
        triggerRoll();
      }
    }
  }, { passive: true });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // --- Init ---
  selectCharacter('taha');
  requestAnimationFrame(animate);
})();

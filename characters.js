// Subway Surf: Taha, Hilal, İrem & İki — 3D Articulated Three.js Character & Vehicle Models
(function () {
  function makeMat(color, opts = {}) {
    return new THREE.MeshLambertMaterial(Object.assign({ color }, opts));
  }

  function createEmojiSprite(emoji, bgColor = null) {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const g = c.getContext('2d');
    if (bgColor) {
      g.fillStyle = bgColor;
      g.beginPath();
      g.arc(64, 64, 54, 0, Math.PI * 2);
      g.fill();
    }
    g.font = '82px "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(emoji, 64, 68);
    const tex = new THREE.CanvasTexture(c);
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true });
    const spr = new THREE.Sprite(mat);
    spr.scale.set(0.95, 0.95, 1);
    return spr;
  }

  function createMotulTexture() {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 40;
    const g = c.getContext('2d');
    g.fillStyle = '#d91e2a';
    g.fillRect(0, 0, 128, 40);
    g.fillStyle = '#ffffff';
    g.font = '900 24px Arial, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('MOTUL', 64, 21);
    return new THREE.CanvasTexture(c);
  }

  // Shared human rig animator
  function animateHuman(rig, t, mode) {
    const speed = 13;
    const swing = Math.sin(t * speed);
    const bob = Math.abs(Math.cos(t * speed)) * 0.12;

    rig.body.position.y = 1.05;
    rig.body.rotation.x = 0;
    rig.body.rotation.z = 0;
    rig.root.scale.y = 1;

    if (mode === 'run') {
      rig.body.position.y = 1.05 + bob;
      rig.body.rotation.x = 0.14;
      rig.leftLeg.rotation.x = swing * 0.95;
      rig.rightLeg.rotation.x = -swing * 0.95;
      rig.leftArm.rotation.x = -swing * 0.85;
      rig.rightArm.rotation.x = rig.diplomaRaised ? -2.35 : swing * 0.85;
      rig.head.rotation.y = Math.sin(t * speed * 0.5) * 0.08;
    } else if (mode === 'jump') {
      rig.body.rotation.x = 0.1;
      rig.leftLeg.rotation.x = 0.65;
      rig.rightLeg.rotation.x = -0.55;
      rig.leftArm.rotation.x = -1.2;
      rig.rightArm.rotation.x = rig.diplomaRaised ? -2.5 : -1.2;
    } else if (mode === 'roll') {
      rig.root.scale.y = 0.52;
      rig.body.rotation.x = 0.65;
      rig.leftLeg.rotation.x = 0.8;
      rig.rightLeg.rotation.x = 0.8;
      rig.leftArm.rotation.x = -0.9;
      rig.rightArm.rotation.x = -0.9;
    } else if (mode === 'stumble') {
      rig.body.rotation.z = Math.sin(t * 28) * 0.25;
      rig.leftArm.rotation.z = 0.6;
      rig.rightArm.rotation.z = -0.6;
    } else if (mode === 'laugh') {
      rig.body.position.y = 0.92 + Math.abs(Math.sin(t * 16)) * 0.2;
      rig.body.rotation.x = -0.25 + Math.sin(t * 18) * 0.18;
      rig.body.rotation.z = Math.sin(t * 14) * 0.22;
      rig.leftArm.rotation.x = -1.1;
      rig.rightArm.rotation.x = -1.1;
      rig.leftLeg.rotation.x = Math.sin(t * 14) * 0.5;
      rig.rightLeg.rotation.x = -Math.sin(t * 14) * 0.5;
    } else {
      // idle showcase
      rig.body.position.y = 1.05 + Math.sin(t * 3.2) * 0.04;
      rig.leftLeg.rotation.x = 0;
      rig.rightLeg.rotation.x = 0;
      rig.leftArm.rotation.x = Math.sin(t * 2.5) * 0.12;
      rig.rightArm.rotation.x = rig.diplomaRaised ? -2.2 : -Math.sin(t * 2.5) * 0.12;
      rig.leftArm.rotation.z = 0.12;
      rig.rightArm.rotation.z = -0.12;
    }
  }

  function buildBaseHuman({ skinColor, pantsColor, shoeColor, torsoMat, armColor, isDress = false }) {
    const root = new THREE.Group();
    const body = new THREE.Group();
    body.position.y = 1.05;
    root.add(body);

    // Torso
    const torsoGeo = new THREE.BoxGeometry(0.62, 0.72, 0.36);
    const torso = new THREE.Mesh(torsoGeo, torsoMat);
    torso.position.y = 0.18;
    torso.castShadow = true;
    body.add(torso);

    // Dress skirt if Hilal
    let skirt = null;
    if (isDress) {
      const skirtGeo = new THREE.ConeGeometry(0.46, 0.62, 12);
      skirt = new THREE.Mesh(skirtGeo, makeMat(0xfff9fb));
      skirt.position.y = -0.26;
      body.add(skirt);
    }

    // Head group
    const head = new THREE.Group();
    head.position.y = 0.78;
    body.add(head);

    const headMesh = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.46, 0.44), makeMat(skinColor));
    head.add(headMesh);

    // Eyes (facing -Z forward, AND also front-facing when rotated on menu -> face is on -Z side? Wait: let's build characters facing +Z locally, and rotate root.rotation.y = Math.PI when running away from camera!)
    // Building characters facing +Z makes previewing super intuitive!
    const eyeMat = makeMat(0x1b1720);
    const leftEye = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.07, 0.03), eyeMat);
    leftEye.position.set(-0.1, 0.04, 0.22);
    const rightEye = leftEye.clone();
    rightEye.position.x = 0.1;
    head.add(leftEye, rightEye);

    // Arms
    function makeLimb(w, h, d, color, footColor) {
      const pivot = new THREE.Group();
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), makeMat(color));
      mesh.position.y = -h * 0.5;
      pivot.add(mesh);
      if (footColor) {
        const foot = new THREE.Mesh(new THREE.BoxGeometry(w * 1.08, 0.16, d * 1.45), makeMat(footColor));
        foot.position.set(0, -h + 0.04, 0.06);
        pivot.add(foot);
      }
      return pivot;
    }

    const leftArm = makeLimb(0.18, 0.58, 0.18, armColor, null);
    leftArm.position.set(-0.42, 0.46, 0);
    const handL = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.14, 0.15), makeMat(skinColor));
    handL.position.y = -0.6;
    leftArm.add(handL);

    const rightArm = makeLimb(0.18, 0.58, 0.18, armColor, null);
    rightArm.position.set(0.42, 0.46, 0);
    const handR = handL.clone();
    rightArm.add(handR);
    body.add(leftArm, rightArm);

    // Legs
    const leftLeg = makeLimb(0.22, 0.72, 0.22, pantsColor, shoeColor);
    leftLeg.position.set(-0.16, -0.18, 0);
    const rightLeg = makeLimb(0.22, 0.72, 0.22, pantsColor, shoeColor);
    rightLeg.position.set(0.16, -0.18, 0);
    body.add(leftLeg, rightLeg);

    // Laugh icon (hidden by default)
    const laughIcon = createEmojiSprite('😂');
    laughIcon.position.set(0, 2.55, 0);
    laughIcon.visible = false;
    root.add(laughIcon);

    return {
      root,
      body,
      torso,
      skirt,
      head,
      leftArm,
      rightArm,
      leftLeg,
      rightLeg,
      laughIcon,
      diplomaRaised: false,
      animate(t, mode) {
        animateHuman(this, t, mode);
      }
    };
  }

  // --- 1. TAHA (Beanie, Beard, BJK 1903 Jacket, Grey Joggers) ---
  function createTaha(textures) {
    const jacketMat = textures.tahaJacket
      ? new THREE.MeshLambertMaterial({ map: textures.tahaJacket })
      : makeMat(0xf4f4f6);
    const blackSide = makeMat(0x181a20);
    const torsoMaterials = [blackSide, blackSide, blackSide, blackSide, jacketMat, jacketMat];

    const rig = buildBaseHuman({
      skinColor: 0xf1c29b,
      pantsColor: 0x6f7582,
      shoeColor: 0xf5f5f5,
      torsoMat: torsoMaterials,
      armColor: 0x181a20
    });

    // White BJK sleeve stripes
    [rig.leftArm, rig.rightArm].forEach((arm) => {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.44, 0.05), makeMat(0xffffff));
      stripe.position.set(0, -0.25, 0);
      arm.add(stripe);
    });

    // Dark charcoal knit beanie (covers top & temple corners cleanly above eyes) + back/side dark hair
    const beanieMat = makeMat(0x23252d);
    const cuffMat = makeMat(0x181a21);
    const hairMat = makeMat(0x261e1b);

    const cuff = new THREE.Mesh(new THREE.BoxGeometry(0.51, 0.13, 0.49), cuffMat);
    cuff.position.set(0, 0.18, -0.005);
    const beanieCrown = new THREE.Mesh(new THREE.SphereGeometry(0.275, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), beanieMat);
    beanieCrown.scale.set(1.04, 0.85, 1.0);
    beanieCrown.position.set(0, 0.22, -0.005);

    // Back-of-head beanie/hair coverage so gameplay rear view shows zero bare peach skin
    const backHair = new THREE.Mesh(new THREE.BoxGeometry(0.49, 0.36, 0.18), hairMat);
    backHair.position.set(0, -0.02, -0.155);
    const sideHairL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.28, 0.26), hairMat);
    sideHairL.position.set(-0.225, -0.02, -0.08);
    const sideHairR = sideHairL.clone();
    sideHairR.position.x = 0.225;

    rig.head.add(cuff, beanieCrown, backHair, sideHairL, sideHairR);

    // Short trimmed dark beard & mustache
    const beard = new THREE.Mesh(new THREE.BoxGeometry(0.47, 0.16, 0.24), makeMat(0x2a201c));
    beard.position.set(0, -0.17, 0.13);
    const stache = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.05, 0.06), makeMat(0x2a201c));
    stache.position.set(0, -0.07, 0.22);
    rig.head.add(beard, stache);

    // Black hood collar at back of neck
    const hood = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.16, 0.24), makeMat(0x16181e));
    hood.position.set(0, 0.52, -0.14);
    rig.body.add(hood);

    return rig;
  }

  // --- 2. HİLAL (Wavy Brown Hair, NO Glasses, White Sundress + Toggleable Graduation Mode!) ---
  function createHilal(textures) {
    const rig = buildBaseHuman({
      skinColor: 0xf7ceb0,
      pantsColor: 0xf7ceb0,
      shoeColor: 0xfff3f6,
      torsoMat: makeMat(0xfff9fb),
      armColor: 0xf7ceb0,
      isDress: true
    });

    // Long wavy chestnut-brown hair (NO glasses!)
    const hairMat = makeMat(0x5c3422);
    const hairTop = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.18, 0.48), hairMat);
    hairTop.position.set(0, 0.22, -0.02);
    const hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.78, 0.22), hairMat);
    hairBack.position.set(0, -0.16, -0.22);
    const hairLeft = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.62, 0.24), hairMat);
    hairLeft.position.set(-0.26, -0.1, -0.05);
    const hairRight = hairLeft.clone();
    hairRight.position.x = 0.26;
    rig.head.add(hairTop, hairBack, hairLeft, hairRight);

    // Delicate gold necklace
    const necklace = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.018, 6, 16), makeMat(0xffd24d));
    necklace.rotation.x = Math.PI * 0.5;
    necklace.position.set(0, 0.53, 0.08);
    rig.body.add(necklace);

    // --- Graduation Mode Group (hidden until Okul 1.si Special Power!) ---
    const gradGroup = new THREE.Group();
    gradGroup.visible = false;
    rig.body.add(gradGroup);

    // Black graduation robe over torso & skirt
    const robeTorso = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.78, 0.42), makeMat(0x171720));
    robeTorso.position.y = 0.17;
    const robeSkirt = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.72, 12), makeMat(0x171720));
    robeSkirt.position.y = -0.28;
    // Gold honor stole (Okul 1.si!)
    const stoleL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.76, 0.45), makeMat(0xffc93c));
    stoleL.position.set(-0.16, 0.16, 0.01);
    const stoleR = stoleL.clone();
    stoleR.position.x = 0.16;
    gradGroup.add(robeTorso, robeSkirt, stoleL, stoleR);

    // Mortarboard graduation cap on head
    const capGroup = new THREE.Group();
    capGroup.visible = false;
    capGroup.position.y = 0.34;
    const capBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.12, 12), makeMat(0x14141c));
    const capBoard = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.04, 0.68), makeMat(0x14141c));
    capBoard.position.y = 0.08;
    capBoard.rotation.y = Math.PI * 0.25;
    const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.045, 0.26, 8), makeMat(0xffd24d));
    tassel.position.set(0.26, -0.04, 0.18);
    capGroup.add(capBase, capBoard, tassel);
    rig.head.add(capGroup);

    // Glowing Okul 1.si Diploma held in right hand!
    const diplomaGroup = new THREE.Group();
    diplomaGroup.visible = false;
    diplomaGroup.position.set(0, -0.62, 0.14);
    const dipMat = textures.diploma
      ? new THREE.MeshBasicMaterial({ map: textures.diploma, side: THREE.DoubleSide })
      : makeMat(0xfff1c1);
    const dipScroll = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.42), dipMat);
    const dipGlow = new THREE.Mesh(
      new THREE.RingGeometry(0.42, 0.56, 20),
      new THREE.MeshBasicMaterial({ color: 0xffd24d, side: THREE.DoubleSide, transparent: true, opacity: 0.75 })
    );
    dipGlow.position.z = -0.02;
    diplomaGroup.add(dipScroll, dipGlow);
    rig.rightArm.add(diplomaGroup);

    rig.setGraduationMode = function (active) {
      gradGroup.visible = active;
      capGroup.visible = active;
      diplomaGroup.visible = active;
      rig.diplomaRaised = active;
    };

    return rig;
  }

  // --- 3. İREM (Long Dark Hair, Round Brown Glasses, Silver Lip Piercing, Beige Coat) ---
  function createIrem() {
    const rig = buildBaseHuman({
      skinColor: 0xf6cbb0,
      pantsColor: 0x262936,
      shoeColor: 0x2b211c,
      torsoMat: makeMat(0xd6be9f), // beige/oatmeal trench coat
      armColor: 0xd6be9f
    });

    // Dark inner shirt strip
    const innerTop = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.68, 0.38), makeMat(0x232028));
    innerTop.position.set(0, 0.18, 0.01);
    rig.body.add(innerTop);

    // Coat lower flap
    const coatSkirt = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.32, 0.4), makeMat(0xd6be9f));
    coatSkirt.position.set(0, -0.22, 0);
    rig.body.add(coatSkirt);

    // Long dark hair
    const hairMat = makeMat(0x1f191a);
    const hairTop = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.18, 0.48), hairMat);
    hairTop.position.set(0, 0.22, -0.02);
    const hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.82, 0.2), hairMat);
    hairBack.position.set(0, -0.18, -0.22);
    const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.66, 0.22), hairMat);
    sideL.position.set(-0.25, -0.12, -0.04);
    const sideR = sideL.clone();
    sideR.position.x = 0.25;
    rig.head.add(hairTop, hairBack, sideL, sideR);

    // Prominent 3D round brown-framed glasses!
    const frameMat = makeMat(0x5c361e);
    const lensMat = new THREE.MeshBasicMaterial({ color: 0xe8f6ff, transparent: true, opacity: 0.26 });
    [-0.11, 0.11].forEach((gx) => {
      const frame = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.018, 8, 18), frameMat);
      frame.position.set(gx, 0.04, 0.24);
      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.088, 16), lensMat);
      lens.position.set(gx, 0.04, 0.238);
      rig.head.add(frame, lens);
    });
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.02, 0.02), frameMat);
    bridge.position.set(0, 0.04, 0.24);
    rig.head.add(bridge);

    // Subtle silver lower-lip piercing (labret stud)
    const piercing = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), makeMat(0xeef2f7));
    piercing.position.set(0, -0.13, 0.235);
    rig.head.add(piercing);

    return rig;
  }

  // --- 4. İKİ (Scottish Fold Tabby-and-White Cat with Golden "İKİ" Collar Tag!) ---
  function createIki(textures) {
    const root = new THREE.Group();
    const furMat = textures.catFur
      ? new THREE.MeshLambertMaterial({ map: textures.catFur })
      : makeMat(0x8e7258);
    const whiteMat = makeMat(0xf8f6f2);

    const bodyGroup = new THREE.Group();
    bodyGroup.position.y = 0.44;
    root.add(bodyGroup);

    // Torso
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.36, 0.72), furMat);
    bodyGroup.add(torso);
    const chest = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 0.12), whiteMat);
    chest.position.set(0, -0.02, 0.33);
    bodyGroup.add(chest);

    // Red-white collar + Golden "İKİ" pendant!
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.032, 8, 16), makeMat(0xd92638));
    collar.position.set(0, 0.1, 0.31);
    const tag = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.025, 14), makeMat(0xffd24d));
    tag.rotation.x = Math.PI * 0.5;
    tag.position.set(0, -0.04, 0.41);
    bodyGroup.add(collar, tag);

    // Head
    const head = new THREE.Group();
    head.position.set(0, 0.24, 0.38);
    bodyGroup.add(head);

    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), furMat);
    head.add(skull);

    // White muzzle & pink nose
    const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), whiteMat);
    muzzle.position.set(0, -0.05, 0.18);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), makeMat(0xf48fb1));
    nose.position.set(0, -0.01, 0.28);
    head.add(muzzle, nose);

    // Big bright eyes
    [-0.085, 0.085].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), makeMat(0x1a1a1f));
      eye.position.set(ex, 0.04, 0.2);
      const glint = new THREE.Mesh(new THREE.SphereGeometry(0.015, 6, 6), whiteMat);
      glint.position.set(ex + 0.015, 0.055, 0.235);
      head.add(eye, glint);
    });

    // Folded Scottish Fold ears (angled forward & down!)
    [-0.17, 0.17].forEach((ex) => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.14, 4), furMat);
      ear.position.set(ex, 0.16, 0.04);
      ear.rotation.z = ex < 0 ? 0.85 : -0.85;
      ear.rotation.x = 0.65;
      head.add(ear);
    });

    // 4 Articulated Legs with white paws
    function makePawLeg(x, z) {
      const g = new THREE.Group();
      g.position.set(x, -0.1, z);
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.28, 0.11), furMat);
      leg.position.y = -0.14;
      const paw = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.15), whiteMat);
      paw.position.set(0, -0.28, 0.03);
      g.add(leg, paw);
      bodyGroup.add(g);
      return g;
    }

    const fl = makePawLeg(-0.14, 0.24);
    const fr = makePawLeg(0.14, 0.24);
    const bl = makePawLeg(-0.14, -0.24);
    const br = makePawLeg(0.14, -0.24);

    // Swishing striped tail
    const tail = new THREE.Group();
    tail.position.set(0, 0.08, -0.35);
    const tailMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.52, 8), furMat);
    tailMesh.position.set(0, 0.22, -0.1);
    tailMesh.rotation.x = -0.5;
    tail.add(tailMesh);
    bodyGroup.add(tail);

    const laughIcon = createEmojiSprite('😂');
    laughIcon.position.set(0, 1.35, 0);
    laughIcon.visible = false;
    root.add(laughIcon);

    return {
      root,
      laughIcon,
      animate(t, mode) {
        const s = 16;
        if (mode === 'run') {
          const g = Math.sin(t * s);
          bodyGroup.position.y = 0.44 + Math.abs(Math.cos(t * s)) * 0.14;
          bodyGroup.rotation.x = Math.cos(t * s) * 0.14;
          bodyGroup.rotation.z = 0;
          fl.rotation.x = g * 0.9;
          fr.rotation.x = g * 0.85 + 0.2;
          bl.rotation.x = -g * 0.9;
          br.rotation.x = -g * 0.85 - 0.2;
          tail.rotation.z = Math.sin(t * 10) * 0.45;
        } else if (mode === 'laugh') {
          bodyGroup.position.y = 0.42 + Math.abs(Math.sin(t * 14)) * 0.2;
          bodyGroup.rotation.z = Math.sin(t * 12) * 0.85;
          tail.rotation.z = Math.sin(t * 18) * 0.7;
        } else {
          bodyGroup.position.y = 0.44 + Math.sin(t * 3.5) * 0.03;
          bodyGroup.rotation.x = 0;
          bodyGroup.rotation.z = 0;
          fl.rotation.x = fr.rotation.x = bl.rotation.x = br.rotation.x = 0;
          tail.rotation.z = Math.sin(t * 5) * 0.35;
        }
      }
    };
  }

  // --- 5. TAHA'S DARK SLATE-BLUE FORD FIESTA (06 CBA 068) ---
  function createFiesta(textures) {
    const root = new THREE.Group();
    const paintMat = makeMat(0x3b4b63); // dark slate-blue metallic
    const darkGlass = makeMat(0x1b2434);
    const trimMat = makeMat(0x181a20);
    const chromeMat = makeMat(0xdce3ec);
    const plateMat = textures.plate
      ? new THREE.MeshBasicMaterial({ map: textures.plate })
      : makeMat(0xffffff);

    const chassis = new THREE.Group();
    chassis.position.y = 0.45;
    root.add(chassis);

    // Lower body
    const lowerBody = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.62, 3.5), paintMat);
    lowerBody.position.y = 0.22;
    chassis.add(lowerBody);

    // Sloped hatchback cabin
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.56, 1.95), paintMat);
    cabin.position.set(0, 0.76, -0.18);
    chassis.add(cabin);

    // Angled windshield & rear hatch glass
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.52, 0.08), darkGlass);
    windshield.position.set(0, 0.74, 0.85);
    windshield.rotation.x = -0.45;
    const rearGlass = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.48, 0.08), darkGlass);
    rearGlass.position.set(0, 0.75, -1.18);
    rearGlass.rotation.x = 0.35;
    const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.38, 1.55), darkGlass);
    sideGlass.position.set(0, 0.76, -0.18);
    chassis.add(windshield, rearGlass, sideGlass);

    // Taha visible driving inside!
    const driverHead = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), makeMat(0xf1c29b));
    driverHead.position.set(-0.32, 0.72, 0.05);
    const driverBeanie = new THREE.Mesh(new THREE.SphereGeometry(0.23, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.6), makeMat(0x20222a));
    driverBeanie.position.set(-0.32, 0.76, 0.05);
    chassis.add(driverHead, driverBeanie);

    // Front grille + Blue Ford oval + Headlights
    const grille = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.24, 0.08), trimMat);
    grille.position.set(0, 0.14, 1.76);
    const fordOval = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.05, 12), makeMat(0x1455a6));
    fordOval.rotation.x = Math.PI * 0.5;
    fordOval.scale.set(1.4, 1, 0.7);
    fordOval.position.set(0, 0.34, 1.76);
    chassis.add(grille, fordOval);

    const headLightMat = new THREE.MeshBasicMaterial({ color: 0xfff7cc });
    [-0.64, 0.64].forEach((hx) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.18, 0.1), headLightMat);
      hl.position.set(hx, 0.3, 1.74);
      chassis.add(hl);
    });

    // Tall vertical Fiesta taillights (signature look!)
    const tailLightMat = new THREE.MeshBasicMaterial({ color: 0xff2a3c });
    [-0.74, 0.74].forEach((tx) => {
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.58, 0.1), tailLightMat);
      tl.position.set(tx, 0.58, -1.72);
      chassis.add(tl);
    });

    // Front & Rear "06 CBA 068" License Plates!
    const frontPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.19), plateMat);
    frontPlate.position.set(0, 0.03, 1.77);
    const rearPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.21), plateMat);
    rearPlate.position.set(0, 0.16, -1.77);
    rearPlate.rotation.y = Math.PI;
    chassis.add(frontPlate, rearPlate);

    // Red MOTUL bumper sticker on rear bumper
    const motulMat = new THREE.MeshBasicMaterial({ map: createMotulTexture() });
    const motul = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.11), motulMat);
    motul.position.set(0.55, 0.05, -1.77);
    motul.rotation.y = Math.PI;
    chassis.add(motul);

    // 4 Spinning Alloy Wheels
    const wheels = [];
    const wheelCoords = [
      [-0.92, -0.08, 1.05],
      [0.92, -0.08, 1.05],
      [-0.92, -0.08, -1.05],
      [0.92, -0.08, -1.05]
    ];
    wheelCoords.forEach(([wx, wy, wz]) => {
      const wg = new THREE.Group();
      wg.position.set(wx, wy, wz);
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.24, 14), trimMat);
      tire.rotation.z = Math.PI * 0.5;
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.26, 10), chromeMat);
      rim.rotation.z = Math.PI * 0.5;
      wg.add(tire, rim);
      chassis.add(wg);
      wheels.push(wg);
    });

    return {
      root,
      chassis,
      wheels,
      animate(t) {
        chassis.position.y = 0.45 + Math.sin(t * 26) * 0.025;
        wheels.forEach((w) => {
          w.rotation.x += 0.35;
        });
      }
    };
  }

  window.SurfCharacters = {
    createTaha,
    createHilal,
    createIrem,
    createIki,
    createFiesta,
    createEmojiSprite
  };
})();

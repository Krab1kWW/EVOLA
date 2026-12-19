/* EVOLA 4.0 — lightweight lower-planet details, moon and adaptive decoration. */
(() => {
  "use strict";

  const T = window.THREE;
  if (!T || !window.EVOLA || typeof planet === 'undefined') return;

  const UP = new T.Vector3(0, 1, 0);
  const RADIUS = typeof R !== 'undefined' ? R : 4.65;
  const surfaceDetails = group(planet);
  const orbitalDetails = group(world);
  const detailed = group(surfaceDetails);
  const animated = {};

  function anchor(normal, height = 0, parent = surfaceDetails) {
    const direction = new T.Vector3(...normal).normalize();
    const g = group(parent);
    g.position.copy(direction).multiplyScalar(RADIUS + height);
    g.quaternion.setFromUnitVectors(UP, direction);
    return g;
  }

  // Instanced crystals: two draw calls instead of dozens of individual meshes.
  const crystalGeometry = new T.ConeGeometry(.13, .58, 5);
  const crystalMaterials = [
    new T.MeshStandardMaterial({ color: new T.Color('#8fc6df').convertSRGBToLinear(), roughness: .32, metalness: .12, transparent: true, opacity: .9, flatShading: true }),
    new T.MeshStandardMaterial({ color: new T.Color('#e8a4bd').convertSRGBToLinear(), roughness: .36, metalness: .08, transparent: true, opacity: .88, flatShading: true })
  ];
  const crystalMeshes = crystalMaterials.map(material => {
    const mesh = new T.InstancedMesh(crystalGeometry, material, 14);
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    detailed.add(mesh);
    return mesh;
  });
  const dummy = new T.Object3D();
  const crystalCounts = [0, 0];
  for (let i = 0; i < 28; i++) {
    const angle = i * 2.39996;
    const normal = new T.Vector3(Math.cos(angle) * .72, -.38 - (i % 5) * .1, Math.sin(angle) * .72).normalize();
    const q = new T.Quaternion().setFromUnitVectors(UP, normal);
    const type = i % 2;
    const index = crystalCounts[type]++;
    dummy.position.copy(normal).multiplyScalar(RADIUS + .18);
    dummy.quaternion.copy(q);
    dummy.translateX(Math.sin(i * 4.1) * .32);
    dummy.translateZ(Math.cos(i * 3.7) * .32);
    dummy.scale.set(.65 + (i % 3) * .2, .65 + (i % 4) * .17, .65 + (i % 3) * .2);
    dummy.updateMatrix();
    crystalMeshes[type].setMatrixAt(index, dummy.matrix);
  }
  crystalMeshes.forEach((mesh, index) => {
    mesh.count = crystalCounts[index];
    mesh.instanceMatrix.needsUpdate = true;
  });

  // Hanging plants and old roots share one geometry and one material.
  const vineGeometry = new T.CylinderGeometry(.014, .026, 1, 5);
  const vineMaterial = new T.MeshStandardMaterial({ color: new T.Color('#477a46').convertSRGBToLinear(), roughness: .95, flatShading: true });
  const vines = new T.InstancedMesh(vineGeometry, vineMaterial, 42);
  vines.castShadow = false;
  detailed.add(vines);
  for (let i = 0; i < 42; i++) {
    const angle = i * 2.39996;
    const normal = new T.Vector3(Math.cos(angle) * .8, -.12 - (i % 6) * .12, Math.sin(angle) * .8).normalize();
    const length = .32 + (i % 5) * .13;
    dummy.position.copy(normal).multiplyScalar(RADIUS - length * .35);
    dummy.quaternion.setFromUnitVectors(UP, normal);
    dummy.scale.set(1, length, 1);
    dummy.updateMatrix();
    vines.setMatrixAt(i, dummy.matrix);
  }
  vines.instanceMatrix.needsUpdate = true;

  // Tiny floating islands with grass, tapered rock and a crystal or tree.
  const islands = [];
  const islandNormals = [
    [-.82, -.42, .28], [.78, -.48, .32], [-.35, -.78, -.45], [.28, -.72, -.58]
  ];
  islandNormals.forEach((normal, index) => {
    const g = anchor(normal, .65 + index * .12, detailed);
    const scale = .62 + (index % 2) * .18;
    g.scale.setScalar(scale);
    cylinder(g, 0, -.34, 0, .58, .08, .72, index % 2 ? '#6c6470' : '#75646a', 7);
    cylinder(g, 0, .025, 0, .6, .53, .13, '#66874f', 8);
    if (index === 1 || index === 3) {
      cylinder(g, 0, .38, 0, .055, .08, .68, '#795443', 6);
      ball(g, 0, .82, 0, .38, .32, .36, index === 1 ? '#d87f9f' : '#6f995c', 1);
    } else {
      const crystal = new T.Mesh(crystalGeometry, crystalMaterials[index]);
      crystal.position.y = .38;
      crystal.scale.setScalar(1.25);
      g.add(crystal);
    }
    islands.push({ g, baseY: g.position.y, phase: index * 1.7 });
    if (index === 2) {
      interactive(g, () => {
        save('secretMeadow', true);
        message('Секретная поляна',
          'Маленький островок нашёлся сам.\n\nЗдесь растёт один пион, который не нуждается в поливе. Он просто ждал, что ты когда-нибудь заметишь его.',
          '✿', 'Некоторые чудеса лучше искать не спеша.');
      });
    }
  });

  // Lower cave and its hidden golden heart.
  const cave = anchor([0, -.58, .82], .03);
  ball(cave, 0, -.04, 0, .82, .34, .68, '#5c5660', 1);
  const caveDark = cylinder(cave, 0, .23, 0, .48, .48, .055, '#211d2c', 20);
  const caveRing = mesh(cave, new T.TorusGeometry(.5, .075, 7, 22), '#8a7180', 0, .27, 0);
  caveRing.rotation.x = Math.PI / 2;
  const heartGold = material('#e8bf7b', true);
  const heartLeft = ball(cave, -.09, .31, -.055, .12, .035, .12, '#e8bf7b', 0, true);
  const heartRight = ball(cave, .09, .31, -.055, .12, .035, .12, '#e8bf7b', 0, true);
  const heartTip = box(cave, 0, .31, .07, .23, .045, .23, '#e8bf7b');
  heartTip.material = heartGold;
  heartTip.rotation.y = Math.PI / 4;
  heartLeft.material = heartGold;
  heartRight.material = heartGold;
  const caveLight = new T.PointLight(0xe8bf7b, .55, 2.4, 2);
  caveLight.position.set(0, .55, 0);
  cave.add(caveLight);
  interactive(cave, () => {
    save('caveHeart', true);
    message('Сердечко в пещере',
      'Ты нашла самое маленькое золото на всей планете.\n\nОно не волшебное. Просто кто-то оставил его здесь специально для тебя.',
      '♡', 'Теперь наш секрет стал чуть меньше.');
  });
  animated.caveHeart = [heartLeft, heartRight, heartTip];
  animated.caveDark = caveDark;

  // Two firefly homes tucked into the lower greenery.
  [[-.55, -.12, .82], [.58, -.2, .77]].forEach((normal, index) => {
    const home = anchor(normal, .08, detailed);
    home.scale.setScalar(.55);
    box(home, 0, .28, 0, .48, .42, .42, '#e7c99e');
    const roof = new T.Mesh(new T.ConeGeometry(.43, .32, 4), material(index ? '#64132d' : '#921936'));
    roof.position.y = .65;
    roof.rotation.y = Math.PI / 4;
    home.add(roof);
    box(home, 0, .3, .225, .15, .18, .025, '#ffda91', true);
    interactive(home, () => toast('В этом домике светлячки оставили для тебя тёплый ночничок.'));
  });

  // Waterfalls use one shared scrolling texture and one Points draw call.
  const fallCanvas = document.createElement('canvas');
  fallCanvas.width = 64;
  fallCanvas.height = 256;
  const fallContext = fallCanvas.getContext('2d');
  const fallGradient = fallContext.createLinearGradient(0, 0, 64, 0);
  fallGradient.addColorStop(0, 'rgba(130,196,215,0)');
  fallGradient.addColorStop(.45, 'rgba(174,222,229,.72)');
  fallGradient.addColorStop(.55, 'rgba(255,255,255,.8)');
  fallGradient.addColorStop(1, 'rgba(130,196,215,0)');
  fallContext.fillStyle = fallGradient;
  fallContext.fillRect(0, 0, 64, 256);
  fallContext.strokeStyle = 'rgba(255,255,255,.38)';
  for (let i = 0; i < 9; i++) {
    fallContext.beginPath();
    fallContext.moveTo(8 + i * 6, 0);
    fallContext.lineTo(4 + i * 6, 256);
    fallContext.stroke();
  }
  const fallTexture = new T.CanvasTexture(fallCanvas);
  fallTexture.wrapS = fallTexture.wrapT = T.RepeatWrapping;
  fallTexture.repeat.set(1, 2);
  const fallMaterial = new T.MeshBasicMaterial({ map: fallTexture, transparent: true, opacity: .68, side: T.DoubleSide, depthWrite: false });
  const fallGeometry = new T.PlaneGeometry(.48, 2.1);
  const falls = [];
  [[-2.7, -2.7, 1.2], [2.45, -3.1, .8], [.4, -4.25, -1.4]].forEach((position, index) => {
    const fall = new T.Mesh(fallGeometry, fallMaterial);
    fall.position.set(...position);
    fall.rotation.y = index * .8;
    orbitalDetails.add(fall);
    falls.push(fall);
  });
  animated.fallTexture = fallTexture;
  animated.falls = falls;

  const dropCount = 54;
  const dropPositions = new Float32Array(dropCount * 3);
  const dropSpeed = new Float32Array(dropCount);
  for (let i = 0; i < dropCount; i++) {
    const fall = falls[i % falls.length];
    dropPositions[i * 3] = fall.position.x + (Math.random() - .5) * .42;
    dropPositions[i * 3 + 1] = fall.position.y - Math.random() * 2.2;
    dropPositions[i * 3 + 2] = fall.position.z + (Math.random() - .5) * .15;
    dropSpeed[i] = .35 + Math.random() * .45;
  }
  const dropGeometry = new T.BufferGeometry();
  dropGeometry.setAttribute('position', new T.BufferAttribute(dropPositions, 3));
  const drops = new T.Points(dropGeometry, new T.PointsMaterial({ color: 0xb9e2e8, size: .045, transparent: true, opacity: .65, depthWrite: false }));
  orbitalDetails.add(drops);
  animated.drops = drops;

  // A small moon and a golden crystal constellation.
  const moon = group(orbitalDetails);
  ball(moon, 0, 0, 0, .58, .58, .58, '#f3dfbd', 2);
  ball(moon, -.18, .14, .48, .11, .08, .035, '#c8b9aa', 1);
  ball(moon, .2, -.12, .46, .08, .1, .03, '#d4c3ae', 1);
  ball(moon, .06, .25, .45, .055, .055, .025, '#c8b9aa', 1);
  interactive(moon, () => {
    save('moonFound', true);
    toast('Маленькая луна сегодня вращается специально для тебя.');
  });
  animated.moon = moon;

  const constellationGeometry = new T.BufferGeometry();
  const constellationPositions = [];
  for (let i = 0; i < 24; i++) {
    const angle = i * 2.39996;
    const radius = 6.4 + (i % 4) * .35;
    constellationPositions.push(Math.cos(angle) * radius, -2.2 + Math.sin(i * 1.7) * 2.1, Math.sin(angle) * radius);
  }
  constellationGeometry.setAttribute('position', new T.Float32BufferAttribute(constellationPositions, 3));
  const constellation = new T.Points(constellationGeometry, new T.PointsMaterial({ color: 0xe8bf7b, size: .095, transparent: true, opacity: .82, depthWrite: false }));
  orbitalDetails.add(constellation);
  animated.constellation = constellation;

  let lastFrameStamp = performance.now();
  let sampleStarted = lastFrameStamp;
  let sampleFrames = 0;
  let sampleTime = 0;
  let lastQualityChange = lastFrameStamp + 10000;

  EVOLA.events.on('frame', ({ time, dt }) => {
    const now = performance.now();
    const rawDt = Math.min(.25, Math.max(0, (now - lastFrameStamp) / 1000));
    lastFrameStamp = now;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : time;

    animated.moon.position.set(Math.cos(motion * .12) * 10.2, 2.2 + Math.sin(motion * .21) * 1.1, Math.sin(motion * .12) * 10.2);
    animated.moon.rotation.y = motion * .08;
    animated.fallTexture.offset.y = -motion * .32;
    animated.constellation.rotation.y = motion * .012;
    animated.constellation.material.opacity = .68 + Math.sin(motion * 1.1) * .14;
    caveLight.intensity = .48 + Math.sin(motion * 1.7) * .09;
    animated.caveHeart.forEach((part, index) => { part.rotation.y = motion * .35 + index * .4; });
    islands.forEach((island, index) => {
      island.g.position.y = island.baseY + Math.sin(motion * .55 + island.phase) * .08;
      island.g.rotation.y = Math.sin(motion * .18 + index) * .08;
    });

    const positions = animated.drops.geometry.attributes.position;
    for (let i = 0; i < dropCount; i++) {
      let y = positions.getY(i) - dropSpeed[i] * dt;
      const fall = falls[i % falls.length];
      if (y < fall.position.y - 2.5) y = fall.position.y + .7;
      positions.setY(i, y);
    }
    positions.needsUpdate = true;

    // Sustained slowness lowers decoration quality at most once per 20 seconds.
    sampleFrames++;
    sampleTime += rawDt;
    if (now - sampleStarted > 6000 && sampleFrames > 24) {
      const average = sampleTime / sampleFrames;
      const current = EVOLA.state.options.quality || 'medium';
      let suggested = null;
      if (average > .045 && current !== 'low') suggested = 'low';
      else if (average > .032 && current === 'high') suggested = 'medium';
      if (suggested && now > lastQualityChange) {
        lastQualityChange = now;
        window.dispatchEvent(new CustomEvent('evola:adaptive-quality', { detail: { quality: suggested, averageFrame: average } }));
      }
      sampleStarted = now;
      sampleFrames = 0;
      sampleTime = 0;
    }
  });

  function applyQuality(quality) {
    const low = quality === 'low';
    detailed.visible = !low;
    animated.drops.visible = !low;
    animated.constellation.visible = !low;
    falls.forEach(fall => { fall.visible = !low; });
    crystalMeshes.forEach((mesh, index) => { mesh.count = low ? 0 : crystalCounts[index]; });
  }
  window.addEventListener('evola:quality-change', event => {
    if (event.detail) applyQuality(event.detail.quality);
  });
  applyQuality(EVOLA.state.options.quality || 'medium');

  EVOLA.world.details = { surfaceDetails, orbitalDetails, moon, cave, applyQuality };
})();

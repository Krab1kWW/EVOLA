/* EVOLA — Winter Cottage, a local interactive low-poly world. */
(() => {
  "use strict";
  window.EVOLA = window.EVOLA || {};
  EVOLA.worldBuilders = EVOLA.worldBuilders || {};
  const el = window.EvolaPlanetRuntime && EvolaPlanetRuntime.el;
  if (!el) return;
  const read = (key, fallback) => EVOLA.storage.get(key, fallback);
  const write = (key, value) => EVOLA.storage.set(key, value);

  function actionButton(label, hint, handler, primary = false) {
    const button = el("button", `ev-world-action${primary ? " primary" : ""}`, "");
    button.type = "button"; button.append(el("strong", "", label), el("small", "", hint));
    button.onclick = handler; return button;
  }

  EVOLA.worldBuilders.winter = function buildWinter(ctx) {
    const { kit, planet } = ctx;
    ctx.makeGlow("#8ea9d8");
    const stars = ctx.makeStars(600, "#fff1d8", .04);
    ctx.makeBase([
      ["#f4e7d7", "#fff3e2", "#d9e2eb"],
      ["#b8cadb", "#d5e0e8", "#a9bdd3"],
      ["#716581", "#897891", "#625c7b"],
      ["#343851", "#45445f", "#2c324b"]
    ], 3.14);

    [[0, 2.8, .32], [-.25, 2.35, .28], [.18, 1.95, .25]].forEach(([x, z, size], index) => {
      const stone = ctx.surface(planet, x, z, .025);
      kit.cylinder(stone, 0, 0, 0, size, size * 1.05, .07, index % 2 ? "#c8d5df" : "#f4e7d7", 7);
    });

    function pine(x, z, scale = 1) {
      const root = ctx.surface(planet, x, z, .02); root.scale.setScalar(scale);
      kit.cylinder(root, 0, .28, 0, .07, .09, .56, "#76504b", 7);
      for (let i = 0; i < 3; i++) {
        const y = .52 + i * .34, radius = .48 - i * .1;
        kit.cone(root, 0, y, 0, radius, .72, i % 2 ? "#395f62" : "#2f5358", 8);
        kit.cone(root, 0, y + .27, 0, radius * .78, .25, "#f4ead9", 8);
      }
      kit.ball(root, 0, 1.52, 0, .07, .07, .07, "#e7bd70", true);
    }
    [[-2.0, .85, .85], [2.05, .65, .95], [-1.55, -.85, .75], [1.45, -1.2, .8], [-.75, -2.0, .7], [2.25, -.55, .65]].forEach(([x, z, s]) => pine(x, z, s));

    const house = kit.group(planet, 0, 3.02, -.2);
    kit.box(house, 0, .06, 0, 2.65, .18, 2.05, "#9b8790");
    kit.box(house, 0, .79, 0, 2.4, 1.5, 1.8, "#8d3650");
    // Cream timber framing gives the cottage the same storybook language as EVOLA.
    for (const x of [-1.17, 1.17]) kit.box(house, x, .8, .92, .1, 1.55, .08, "#f1d7b7");
    kit.box(house, 0, 1.5, .93, 2.42, .1, .08, "#f1d7b7");
    kit.box(house, 0, .18, .93, 2.42, .1, .08, "#f1d7b7");
    const roof = kit.cone(house, 0, 1.92, 0, 1.82, 1.35, "#63263f", 4);
    roof.rotation.y = Math.PI / 4; roof.scale.z = .82;
    const snowRoof = kit.cone(house, 0, 2.39, 0, 1.13, .48, "#fff1df", 4);
    snowRoof.rotation.y = Math.PI / 4; snowRoof.scale.z = .82;
    kit.box(house, .72, 2.25, -.28, .36, .9, .36, "#74334a");
    kit.box(house, .72, 2.73, -.28, .45, .12, .45, "#fff1df");

    // Door, step, wreath and golden knob.
    kit.box(house, .38, .7, .94, .58, 1.18, .09, "#4c2943");
    kit.box(house, .38, 1.3, .99, .7, .09, .1, "#e7c48f");
    kit.ball(house, .57, .7, 1.0, .04, .04, .025, "#f5d68e", true);
    kit.box(house, .38, .06, 1.18, .85, .14, .48, "#d9c6b5");
    const wreath = kit.torus(house, .38, .88, 1.0, .16, .035, "#d5b06c"); wreath.rotation.x = 0;
    kit.ball(house, .38, .72, 1.02, .055, .055, .025, "#c13c62", true);

    let lightsOn = read("winterWorldLights", true) !== false;
    let teaOn = read("winterWorldTea", false) === true;
    const lightButton = actionButton("", "", () => {}, true);
    const teaButton = actionButton("", "", () => {}, false);
    const roomButton = actionButton("В наш домик", "Комната, чай и игры", () => {
      if (EVOLA.worlds && EVOLA.worlds.openRoom) EVOLA.worlds.openRoom();
      else if (window.openEvolaRoom) openEvolaRoom();
    });
    ctx.setPanel(lightButton, teaButton, roomButton);

    const windowMaterialOn = () => kit.material("#ffd78a", true);
    const windowMaterialOff = () => kit.material("#65566f", true);
    const panes = [];
    function pane(x, y, z, w, h, d) {
      const mesh = kit.box(house, x, y, z, w, h, d, lightsOn ? "#ffd78a" : "#65566f", true);
      ctx.dynamic(mesh); mesh.userData.actionName = "Тёплое окно"; mesh.userData.action = toggleLights; panes.push(mesh); return mesh;
    }
    pane(-.55, .87, .955, .62, .64, .035);
    pane(1.215, .87, -.05, .035, .64, .68);
    // Window frames remain static and are batched with the cottage.
    for (const x of [-.9, -.2]) kit.box(house, x, .87, .99, .07, .78, .07, "#f3ddbd");
    for (const y of [.5, 1.24]) kit.box(house, -.55, y, .99, .78, .07, .07, "#f3ddbd");
    kit.box(house, -.55, .87, 1.0, .045, .67, .05, "#f3ddbd");
    kit.box(house, -.55, .87, 1.0, .65, .045, .05, "#f3ddbd");
    for (const z of [-.42, .32]) kit.box(house, 1.25, .87, z, .07, .78, .07, "#f3ddbd");
    for (const y of [.5, 1.24]) kit.box(house, 1.25, y, -.05, .07, .07, .8, "#f3ddbd");

    const interiorLight = new THREE.PointLight("#ffc46b", lightsOn ? 1.35 : 0, 7, 2);
    interiorLight.position.set(0, 1.25, 1.35); house.add(interiorLight);

    // One instanced draw call for the entire golden/burgundy/blue garland.
    const bulbGeometry = kit.trackGeometry(new THREE.SphereGeometry(.055, 7, 5));
    const bulbMaterial = kit.trackMaterial(new THREE.MeshBasicMaterial({ color: 0xffffff }));
    const bulbs = new THREE.InstancedMesh(bulbGeometry, bulbMaterial, 11);
    bulbs.frustumCulled = false; house.add(bulbs); ctx.dynamic(bulbs);
    const dummy = new THREE.Object3D(); const bulbColors = ["#ffd78a", "#d84b70", "#88a9d8"];
    for (let i = 0; i < 11; i++) {
      const x = -1.12 + i * .224, y = 1.42 - Math.sin(i / 10 * Math.PI) * .22;
      dummy.position.set(x, y, 1.04); dummy.updateMatrix(); bulbs.setMatrixAt(i, dummy.matrix);
      if (i < 10) kit.beam(house, [x, y + .03, 1.04], [x + .224, 1.42 - Math.sin((i + 1) / 10 * Math.PI) * .22 + .03, 1.04], .009, "#4c3a4c", 5);
    }
    function paintBulbs() {
      for (let i = 0; i < 11; i++) bulbs.setColorAt(i, new THREE.Color(lightsOn ? bulbColors[i % 3] : "#514657").convertSRGBToLinear());
      if (bulbs.instanceColor) bulbs.instanceColor.needsUpdate = true;
    }
    paintBulbs();

    // Chimney smoke and tea steam share no textures and cost two draw calls.
    function steamPoints(count, origin, spread, size) {
      const positions = new Float32Array(count * 3), seeds = [];
      for (let i = 0; i < count; i++) seeds.push({ phase: i / count, drift: Math.sin(i * 4.3) * spread });
      const geometry = kit.trackGeometry(new THREE.BufferGeometry()); geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      const material = kit.trackMaterial(new THREE.PointsMaterial({ color: new THREE.Color("#fff0dc"), size, transparent: true, opacity: .42, depthWrite: false }));
      const points = new THREE.Points(geometry, material); points.position.set(...origin); house.add(points);
      return { points, seeds, positions, geometry };
    }
    const smoke = steamPoints(18, [.72, 2.8, -.28], .16, .19);
    ctx.onFrame(({ t }) => {
      smoke.points.visible = lightsOn || teaOn;
      smoke.seeds.forEach((seed, i) => {
        const p = (seed.phase + t * .09) % 1;
        smoke.positions[i * 3] = seed.drift + p * .35 + Math.sin(t + i) * .035;
        smoke.positions[i * 3 + 1] = p * 1.55;
        smoke.positions[i * 3 + 2] = Math.cos(i * 2.1) * .08 + p * .12;
      });
      smoke.geometry.attributes.position.needsUpdate = true;
      interiorLight.intensity = lightsOn ? 1.25 + Math.sin(t * 3.1) * .12 : 0;
      stars.rotation.y = t * .001;
    });

    // A real cup on a tiny table; clicking it toggles tea and its steam.
    kit.cylinder(house, -.92, .1, 1.18, .3, .3, .12, "#d7b98e", 10);
    kit.cylinder(house, -.92, -.05, 1.18, .07, .09, .3, "#76504b", 8);
    const mug = kit.group(house, -.92, .18, 1.28); mug.scale.setScalar(.8);
    kit.cylinder(mug, 0, .18, 0, .16, .13, .32, "#f2d7bd", 12, false, 1, true);
    kit.cylinder(mug, 0, .04, 0, .13, .13, .035, "#f2d7bd", 12);
    const handle = kit.torus(mug, .17, .19, 0, .11, .028, "#f2d7bd"); handle.rotation.y = Math.PI / 2;
    const teaSurface = kit.cylinder(mug, 0, .32, 0, .135, .135, .018, teaOn ? "#9a4c38" : "#d7bdab", 12, true);
    ctx.dynamic(teaSurface);
    const teaSteam = steamPoints(8, [-.92, .55, 1.28], .06, .07);
    // steamPoints attaches to house; reposition this second system above the mug.
    teaSteam.points.position.set(-.92, .55, 1.28);
    mug.userData.actionName = "Чашка чая"; mug.userData.action = toggleTea;

    function updateButtons() {
      lightButton.querySelector("strong").textContent = lightsOn ? "Погасить огоньки" : "Зажечь огоньки";
      lightButton.querySelector("small").textContent = lightsOn ? "В окнах уже тепло" : "Сделать вечер уютнее";
      lightButton.setAttribute("aria-pressed", String(lightsOn));
      teaButton.querySelector("strong").textContent = teaOn ? "Чай с корицей готов" : "Заварить чай";
      teaButton.querySelector("small").textContent = teaOn ? "Нажми, чтобы убрать чашку" : "Горячий · с корицей";
      teaButton.setAttribute("aria-pressed", String(teaOn));
    }
    function toggleLights() {
      lightsOn = !lightsOn; write("winterWorldLights", lightsOn); paintBulbs();
      panes.forEach(pane => { pane.material = lightsOn ? windowMaterialOn() : windowMaterialOff(); });
      updateButtons(); ctx.notify(lightsOn ? "Огоньки зажглись. Домик снова стал тёплым маячком." : "Огоньки погасли. Звёзды теперь особенно хорошо видно.");
      ctx.note(lightsOn ? 659.25 : 392);
    }
    function toggleTea() {
      teaOn = !teaOn; write("winterWorldTea", teaOn);
      teaSurface.material = kit.material(teaOn ? "#9a4c38" : "#d7bdab", true);
      teaSurface.visible = true; updateButtons();
      ctx.notify(teaOn ? "Чай с корицей готов. Плюша уже устроилась рядом." : "Чашка пуста, но её можно снова наполнить в любой момент.");
      ctx.note(teaOn ? 523.25 : 440); if (teaOn) ctx.heartBurst();
    }
    teaSteam.points.visible = teaOn;
    ctx.onFrame(({ t }) => {
      teaSteam.points.visible = teaOn;
      teaSteam.seeds.forEach((seed, i) => {
        const p = (seed.phase + t * .16) % 1;
        teaSteam.positions[i * 3] = seed.drift + Math.sin(t * 1.4 + i) * .025;
        teaSteam.positions[i * 3 + 1] = p * .48;
        teaSteam.positions[i * 3 + 2] = Math.cos(i) * .025;
      });
      teaSteam.geometry.attributes.position.needsUpdate = true;
    });
    lightButton.onclick = toggleLights; teaButton.onclick = toggleTea;

    ctx.makePet("dog", 1.65, 1.55);
    ctx.makePet("cat", -1.55, 1.75);

    // GPU-friendly snowfall: one Points object, deterministic wrapping.
    const snowCount = 420, snowPositions = new Float32Array(snowCount * 3), snowSeeds = new Float32Array(snowCount * 3);
    let seed = 9317; const random = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (let i = 0; i < snowCount; i++) {
      snowSeeds[i * 3] = (random() - .5) * 13;
      snowSeeds[i * 3 + 1] = random() * 11;
      snowSeeds[i * 3 + 2] = (random() - .5) * 10;
    }
    const snowGeometry = kit.trackGeometry(new THREE.BufferGeometry()); snowGeometry.setAttribute("position", new THREE.BufferAttribute(snowPositions, 3));
    const snowMaterial = kit.trackMaterial(new THREE.PointsMaterial({ color: new THREE.Color("#fff4e4"), size: .045, transparent: true, opacity: .78, depthWrite: false }));
    const snow = new THREE.Points(snowGeometry, snowMaterial); ctx.world.add(snow);
    ctx.onFrame(({ t }) => {
      for (let i = 0; i < snowCount; i++) {
        snowPositions[i * 3] = snowSeeds[i * 3] + Math.sin(t * .35 + i) * .12;
        snowPositions[i * 3 + 1] = 6.5 - ((snowSeeds[i * 3 + 1] + t * .32) % 11);
        snowPositions[i * 3 + 2] = snowSeeds[i * 3 + 2];
      }
      snowGeometry.attributes.position.needsUpdate = true;
    });

    updateButtons();
    ctx.notify("Нажми на окно или чашку. Бублик и Плюша тоже ждут, чтобы их погладили.");
  };
})();

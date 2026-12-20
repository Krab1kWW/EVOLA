/* EVOLA — Peony Conservatory, a local interactive low-poly world. */
(() => {
  "use strict";
  window.EVOLA = window.EVOLA || {};
  EVOLA.worldBuilders = EVOLA.worldBuilders || {};
  const el = window.EvolaPlanetRuntime && EvolaPlanetRuntime.el;
  if (!el) return;

  const petalColors = ["#f3a7b8", "#fff0dc", "#c43d68", "#e86f92", "#f7c5ca"];
  const read = (key, fallback) => EVOLA.storage.get(key, fallback);
  const write = (key, value) => EVOLA.storage.set(key, value);

  function actionButton(label, hint, handler, primary = false) {
    const button = el("button", `ev-world-action${primary ? " primary" : ""}`, "");
    button.type = "button";
    const strong = el("strong", "", label), small = el("small", "", hint);
    button.append(strong, small); button.onclick = handler; return button;
  }

  EVOLA.worldBuilders.garden = function buildGarden(ctx) {
    const { kit, planet, surface } = ctx;
    ctx.makeGlow("#e99aad");
    ctx.makeStars(420, "#ffe8cf", .035);
    ctx.makeBase([
      ["#76966f", "#88a77c", "#668b70"],
      ["#527c68", "#65906f", "#3f6c62"],
      ["#784253", "#93516a", "#65374e"],
      ["#3d2c49", "#59334d", "#49304b"]
    ], 3.15);

    // Cream stepping stones make a readable path to the glasshouse.
    [[0, 2.75, .34], [-.28, 2.25, .3], [.18, 1.82, .28], [-.12, 1.42, .25]].forEach(([x, z, size], index) => {
      const stone = surface(planet, x, z, .025);
      const mesh = kit.cylinder(stone, 0, 0, 0, size, size * 1.08, .07, index % 2 ? "#e8cfb5" : "#fff0d7", 7);
      mesh.rotation.y = index * .7;
    });

    const house = kit.group(planet, 0, 3.03, -.15);
    kit.cylinder(house, 0, .03, 0, 1.62, 1.7, .16, "#d7b98e", 16);
    kit.cylinder(house, 0, .13, 0, 1.52, 1.52, .08, "#775064", 16);
    const glass = kit.trackMaterial(new THREE.MeshStandardMaterial({
      color: new THREE.Color("#bfe4db").convertSRGBToLinear(), transparent: true, opacity: .17,
      roughness: .25, metalness: .05, side: THREE.DoubleSide, depthWrite: false, flatShading: true
    }));
    const domeGeometry = kit.trackGeometry(new THREE.SphereGeometry(1.55, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2));
    const dome = kit.mesh(house, domeGeometry, glass, 0, .16, 0); dome.castShadow = false; dome.renderOrder = 2;
    for (let i = 0; i < 8; i++) {
      const angle = i * Math.PI / 4, x = Math.cos(angle) * 1.55, z = Math.sin(angle) * 1.55;
      kit.beam(house, [x, .16, z], [0, 1.72, 0], .025, "#e7c68f", 6);
      const next = (i + 1) * Math.PI / 4;
      kit.beam(house, [x, .16, z], [Math.cos(next) * 1.55, .16, Math.sin(next) * 1.55], .022, "#f3ddb5", 6);
    }
    kit.torus(house, 0, .77, 0, 1.34, .022, "#f3ddb5").rotation.x = Math.PI / 2;
    kit.ball(house, 0, 1.78, 0, .11, .11, .11, "#f7d88f", true);
    kit.cone(house, 0, 1.96, 0, .07, .26, "#d5a85e", 8);
    // Central door and its tiny golden handle.
    kit.box(house, 0, .67, 1.5, .55, 1.05, .07, "#8f304f");
    kit.box(house, 0, 1.18, 1.55, .68, .08, .09, "#f1d49f");
    kit.ball(house, .17, .67, 1.57, .035, .035, .025, "#f7d88f", true);

    // Beds inside the conservatory.
    for (const side of [-1, 1]) {
      kit.box(house, side * .83, .28, .15, .55, .25, 1.25, "#9a5b62");
      kit.box(house, side * .83, .42, .15, .48, .08, 1.17, "#405e4d");
      for (let i = 0; i < 3; i++) {
        const x = side * .83, z = -.25 + i * .4;
        kit.cylinder(house, x, .68, z, .018, .025, .5, "#6f9a68", 6);
        kit.ball(house, x, .95, z, .18, .12, .18, petalColors[(i + (side > 0 ? 2 : 0)) % petalColors.length], false, 1, 8);
        kit.ball(house, x, 1.02, z, .07, .05, .07, "#e7b75f", true, 1, 8);
      }
    }

    const flowers = [];
    const storedTouched = read("gardenWorldTouched", []);
    const touched = new Set((Array.isArray(storedTouched) ? storedTouched : []).filter(value => Number.isInteger(value) && value >= 0 && value < 10));
    const storedVariants = read("gardenWorldVariants", {});
    const variants = storedVariants && typeof storedVariants === "object" && !Array.isArray(storedVariants) ? storedVariants : {};
    const flowerHitGeometry = kit.trackGeometry(new THREE.SphereGeometry(.38, 8, 6));
    const flowerHitMaterial = kit.trackMaterial(new THREE.MeshBasicMaterial({ visible: false }));
    function flower(x, z, index, scale = 1) {
      const root = surface(planet, x, z, .02); root.scale.setScalar(scale);
      const savedVariant = Number(variants[index]);
      root.userData.variant = Number.isInteger(savedVariant) && savedVariant >= 0 && savedVariant < petalColors.length ? savedVariant : index % petalColors.length;
      kit.cylinder(root, 0, .28, 0, .025, .035, .56, "#3f7358", 7);
      const leaf = kit.ball(root, .12, .25, 0, .16, .045, .08, "#6e9c6c", false, 1, 8); leaf.rotation.z = -.45;
      const head = kit.group(root, 0, .62, 0); ctx.dynamic(head);
      const hitArea = kit.mesh(head, flowerHitGeometry, flowerHitMaterial); ctx.dynamic(hitArea);
      for (let p = 0; p < 7; p++) {
        const angle = p * Math.PI * 2 / 7;
        const petal = kit.ball(head, Math.cos(angle) * .16, 0, Math.sin(angle) * .16, .17, .075, .13, petalColors[root.userData.variant], false, 1, 8);
        petal.rotation.y = -angle;
      }
      kit.ball(head, 0, .055, 0, .105, .075, .105, "#e7b75f", true, 1, 8);
      let pulse = 0;
      root.userData.actionName = `Пион ${index + 1}`;
      root.userData.action = () => {
        touched.add(index); write("gardenWorldTouched", [...touched]);
        const variant = (Number(root.userData.variant ?? index) + 1) % petalColors.length;
        root.userData.variant = variant; variants[index] = variant; write("gardenWorldVariants", variants);
        // Cycle the visible meshes, including the batched petal mesh.
        head.traverse(object => {
          if (object.isMesh && !object.material.isMeshBasicMaterial && object.material.visible) {
            object.material = kit.material(petalColors[variant]);
          }
        });
        pulse = ctx.elapsed + 1.1;
        ctx.notify(["Пион стал ещё нежнее. Его новый оттенок сохранён.", "Новый оттенок — как твоя улыбка.", "Ещё один оттенок для нашего маленького сада."][touched.size % 3]);
        ctx.heartBurst(); ctx.note(659.25 + index * 22); updateLabel();
      };
      ctx.onFrame(({ t }) => {
        head.rotation.z = Math.sin(t * 1.25 + index) * .07;
        const active = pulse > ctx.elapsed;
        const sinceWater = ctx.elapsed - (head.userData.wateredAt ?? -100);
        const watered = sinceWater >= 0 && sinceWater < 1.4;
        const size = active || watered ? 1 + Math.sin(t * 9) * .09 : 1;
        head.scale.setScalar(size);
      });
      flowers.push({ root, head });
    }
    [[-1.65, 1.45], [-.95, 2.05], [.85, 2.0], [1.65, 1.35], [-2.05, .55], [2.0, .45], [-1.25, -.95], [1.25, -.95], [-.55, 2.55], [.65, 2.5]].forEach(([x, z], index) => flower(x, z, index, .9 + index % 3 * .1));

    // Low-poly butterflies: three articulated groups, not a particle texture.
    const butterflies = [];
    for (let i = 0; i < 4; i++) {
      const group = kit.group(ctx.world, 0, 4.4 + i * .17, 0); ctx.dynamic(group);
      kit.ball(group, 0, 0, 0, .025, .09, .025, "#59374b", true, 1, 6);
      const wings = [];
      for (const side of [-1, 1]) {
        const wing = kit.group(group, side * .04, 0, 0); ctx.dynamic(wing);
        const mesh = kit.ball(wing, side * .11, 0, 0, .15, .025, .1, i % 2 ? "#f5c6d2" : "#f7d88f", true, 1, 6);
        mesh.rotation.z = side * .25; wings.push(wing);
      }
      butterflies.push({ group, wings, phase: i * 1.7 });
    }
    ctx.onFrame(({ t }) => butterflies.forEach(({ group, wings, phase }, i) => {
      const angle = t * (.22 + i * .025) + phase;
      group.position.set(Math.cos(angle) * (2.25 + i * .15), 4.1 + Math.sin(t * 1.3 + phase) * .35 + i * .13, Math.sin(angle) * (2.1 + i * .12));
      group.rotation.y = -angle;
      wings[0].rotation.z = Math.sin(t * 9 + phase) * .65;
      wings[1].rotation.z = -wings[0].rotation.z;
    }));

    // A single instanced petal shower is triggered by watering.
    const petalGeometry = kit.trackGeometry(new THREE.SphereGeometry(1, 6, 4));
    const petalMaterial = kit.material("#f5b4c3");
    const shower = new THREE.InstancedMesh(petalGeometry, petalMaterial, 28);
    shower.frustumCulled = false; ctx.world.add(shower); ctx.dynamic(shower);
    const dummy = new THREE.Object3D(); let wateringUntil = -1;
    ctx.onFrame(({ t }) => {
      const active = wateringUntil > ctx.elapsed;
      shower.visible = active;
      if (!active) return;
      for (let i = 0; i < 28; i++) {
        const progress = (t * .32 + i / 28) % 1, angle = i * 2.4;
        dummy.position.set(Math.cos(angle) * (1.1 + progress * 1.7), 5.4 - progress * 3.1, Math.sin(angle) * (1.1 + progress * 1.4));
        dummy.rotation.set(t * 2 + i, angle, t + i); dummy.scale.set(.07, .025, .12); dummy.updateMatrix(); shower.setMatrixAt(i, dummy.matrix);
      }
      shower.instanceMatrix.needsUpdate = true;
    });

    const gardenButton = actionButton("", "", () => {}, true);
    const bouquetButton = actionButton("Собрать букет", "Открыть мастерскую", () => {
      if (window.EvolaBouquet && EvolaBouquet.open) EvolaBouquet.open();
      else if (window.openBouquetStudio) openBouquetStudio();
    });
    const gardenHubButton = actionButton("Мой сад", "Вырастить ещё пионы", () => EVOLA.garden.openHub());
    ctx.setPanel(gardenButton, bouquetButton, gardenHubButton);
    function updateLabel() {
      const count = touched.size;
      gardenButton.querySelector("strong").textContent = "Полить пионы";
      gardenButton.querySelector("small").textContent = `${count} из ${flowers.length || 10} пионов тронуты`;
    }
    gardenButton.onclick = () => {
      wateringUntil = ctx.elapsed + 4.2;
      flowers.forEach(({ head }, index) => { head.userData.wateredAt = ctx.elapsed + index * .04; });
      write("gardenWorldWatered", (Number(read("gardenWorldWatered", 0)) || 0) + 1);
      let watered = 0, resting = 0;
      const gardenState = EVOLA.garden && EVOLA.garden.getState ? EVOLA.garden.getState() : { plots: [] };
      gardenState.plots.forEach(plot => {
        try { EVOLA.garden.water(plot.id); watered++; }
        catch (_) { resting++; }
      });
      ctx.notify(watered ? `Тёплый дождь прошёл по оранжерее. В настоящем саду полито растений: ${watered}; бонус к росту сохранён.` :
        gardenState.plots.length ? `Оранжерея наполнилась дождём. В настоящем саду растения ещё отдыхают после прошлого полива${resting ? ` (${resting})` : ""}.` :
        "Тёплый дождь прошёл по оранжерее. В «Моём саду» можно посадить свои пионы.");
      ctx.note(523.25); setTimeout(() => { if (ctx.root.isConnected) ctx.note(783.99); }, 130);
    };
    updateLabel();
    ctx.notify("Нажми на пион, чтобы сменить его оттенок. Потяни планету, чтобы обойти оранжерею.");
  };
})();

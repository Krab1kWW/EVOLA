/* EVOLA — Star Atlas, a local interactive constellation world. */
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

  EVOLA.worldBuilders.atlas = function buildAtlas(ctx) {
    const { kit, planet } = ctx;
    ctx.makeGlow("#718bd4");
    const stars = ctx.makeStars(950, "#fff0d2", .055);
    ctx.makeBase([
      ["#53648e", "#65759e", "#44577f"],
      ["#354b78", "#405b88", "#2e436e"],
      ["#592f59", "#713b68", "#452b55"],
      ["#251f43", "#34264e", "#1d1c3b"]
    ], 3.12);

    const ringGroup = kit.group(ctx.world); ctx.dynamic(ringGroup);
    const ringA = kit.torus(ringGroup, 0, 0, 0, 4.15, .025, "#d8b76e", Math.PI * 2, true, .72);
    ringA.rotation.set(1.18, .15, .28);
    const ringB = kit.torus(ringGroup, 0, 0, 0, 4.55, .012, "#b98aa9", Math.PI * 2, true, .48);
    ringB.rotation.set(1.42, -.35, -.2);
    ctx.makeOrbiters("#f3d38c", 9, 4.45);
    ctx.onFrame(({ t }) => { ringGroup.rotation.y = t * .018; stars.rotation.y = t * .0015; });

    const moonOrbit = kit.group(ctx.world); ctx.dynamic(moonOrbit);
    const moon = kit.group(moonOrbit, 5.1, 1.25, 0); ctx.dynamic(moon);
    kit.ball(moon, 0, 0, 0, .42, .42, .42, "#ffe8bd", true, 1, 12);
    kit.ball(moon, .17, .1, .03, .38, .38, .38, "#28304f", true, 1, 12);
    kit.torus(moon, 0, 0, 0, .57, .012, "#d8b76e", Math.PI * 2, true, .45).rotation.x = 1.1;
    ctx.onFrame(({ t }) => { moonOrbit.rotation.y = t * .055; moon.rotation.y = -t * .055; });

    function point(x, z, height = .14) {
      const radius = ctx.radius, distance = Math.hypot(x, z) || .0001, angle = distance / radius;
      return new THREE.Vector3(
        Math.sin(angle) * x / distance * (radius + height),
        Math.cos(angle) * (radius + height),
        Math.sin(angle) * z / distance * (radius + height)
      );
    }
    const coordinates = [
      [-1.35, 1.45], [-.65, 2.05], [.05, 1.55], [.8, 2.0],
      [1.45, 1.3], [.62, .82], [-.62, .72]
    ];
    const names = ["Нежность", "Смех", "Мечты", "Уют", "Мы", "Доверие", "Дом"];
    const messages = [
      "Звезда Нежности уже светит для тебя.",
      "Здесь живёт твой смех — самый красивый звук.",
      "Мечты не обязательно большие, чтобы сбываться.",
      "Звезда Уюта напоминает: можно просто отдохнуть.",
      "Наше созвездие стало на одну точку ярче.",
      "Доверие — тихая, но очень яркая звезда.",
      "Дом там, где тебя ждут и где можно быть собой."
    ];
    const links = [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5], [5, 6], [6, 0]];
    const lineGroup = kit.group(planet); ctx.dynamic(lineGroup);
    links.forEach(([a, b]) => {
      const start = point(...coordinates[a], .12), end = point(...coordinates[b], .12);
      kit.beam(lineGroup, start.toArray(), end.toArray(), .014, "#b7a5cf", 5);
    });

    const storedFound = read("atlasWorldFound", []);
    const found = new Set((Array.isArray(storedFound) ? storedFound : []).filter(value => Number.isInteger(value) && value >= 0 && value < coordinates.length));
    let shootingUntil = -1, completeAnnounced = found.size === coordinates.length;
    const guideButton = actionButton("Скрыть линии", "Режим созвездий", () => {}, true);
    const wishButton = actionButton("Загадать желание", "Дерево желаний", () => {
      const button = document.getElementById("evoWishes");
      if (button) button.click();
      else EVOLA.ui.openModal('<div class="symbol">✧</div><h2 id="modalTitle">Загадать желание</h2><p>Самые тёплые желания начинаются с маленького «хочу быть счастливой».</p>');
    });
    const telescopeButton = actionButton("В телескоп", "Приблизить звёзды", () => {
      ctx.setView({ theta: .48, phi: 1.02, zoom: .62 });
      ctx.notify("Телескоп настроен. Нажми на любую звезду созвездия."); ctx.note(440);
    });
    ctx.setPanel(guideButton, wishButton, telescopeButton);

    function updateGuide() {
      guideButton.querySelector("strong").textContent = lineGroup.visible ? "Скрыть линии" : "Показать линии";
      guideButton.querySelector("small").textContent = `${found.size} из ${coordinates.length} звёзд открыто`;
      guideButton.setAttribute("aria-pressed", String(lineGroup.visible));
    }
    guideButton.onclick = () => {
      lineGroup.visible = !lineGroup.visible; updateGuide();
      ctx.notify(lineGroup.visible ? "Линии созвездия снова соединили далёкие точки." : "Теперь видны только звёзды — найди их все сам.");
      ctx.note(lineGroup.visible ? 587.33 : 493.88);
    };

    const starHitGeometry = kit.trackGeometry(new THREE.SphereGeometry(.44, 8, 6));
    const starHitMaterial = kit.trackMaterial(new THREE.MeshBasicMaterial({ visible: false }));
    coordinates.forEach(([x, z], index) => {
      const root = surfaceStar(x, z); ctx.dynamic(root);
      const core = kit.mesh(root, kit.trackGeometry(new THREE.OctahedronGeometry(.115, 0)), kit.material(index % 2 ? "#fff0c9" : "#f2c976", true), 0, .1, 0);
      core.rotation.z = Math.PI / 4;
      kit.box(root, 0, .1, 0, .34, .018, .018, "#fff3d5", true);
      kit.box(root, 0, .1, 0, .018, .018, .34, "#fff3d5", true);
      const hitArea = kit.mesh(root, starHitGeometry, starHitMaterial, 0, .1, 0);
      ctx.dynamic(hitArea);
      const halo = kit.torus(root, 0, .1, 0, .2, .014, "#f5d488", Math.PI * 2, true, .85);
      halo.rotation.x = Math.PI / 2; halo.visible = found.has(index);
      let pulseUntil = -1;
      root.userData.actionName = `Звезда · ${names[index]}`;
      root.userData.action = () => {
        pulseUntil = ctx.elapsed + 1.5;
        if (!found.has(index)) {
          found.add(index); write("atlasWorldFound", [...found].sort((a, b) => a - b));
          halo.visible = true; ctx.heartBurst();
          ctx.notify(messages[index]);
          ctx.note(523.25 * Math.pow(2, index / 12));
          if (found.size === coordinates.length && !completeAnnounced) {
            completeAnnounced = true; write("atlasWorldComplete", true); shootingUntil = ctx.elapsed + 5;
            setTimeout(() => { if (!ctx.root.isConnected) return; ctx.notify("Созвездие «Мы» собрано. Загадай желание — вселенная уже слушает."); ctx.heartBurst(); }, 550);
          }
        } else {
          ctx.notify(`${names[index]} · звезда уже сохранена в твоём атласе.`); ctx.note(659.25);
        }
        updateGuide();
      };
      ctx.onFrame(({ t }) => {
        const pulsing = pulseUntil > ctx.elapsed;
        const scale = pulsing ? 1 + Math.sin(t * 8) * .22 : 1 + Math.sin(t * 1.8 + index) * .045;
        root.scale.setScalar(scale); core.rotation.y = t * .35 + index;
        halo.rotation.z = t * .22;
      });
    });
    function surfaceStar(x, z) { return ctx.surface(planet, x, z, .12); }

    // A small working telescope on the surface.
    const telescope = ctx.surface(planet, -1.85, .25, .03); telescope.scale.setScalar(.85);
    for (let i = 0; i < 3; i++) {
      const angle = i * Math.PI * 2 / 3;
      kit.beam(telescope, [0, .68, 0], [Math.cos(angle) * .35, 0, Math.sin(angle) * .35], .025, "#c69a5e", 6);
    }
    const tube = kit.cylinder(telescope, 0, .9, 0, .16, .21, .85, "#b78a55", 10);
    tube.rotation.z = Math.PI / 2 - .35;
    const lens = kit.cylinder(telescope, .38, 1.04, 0, .17, .17, .035, "#8fc6d8", 12, true);
    lens.rotation.z = Math.PI / 2 - .35;
    telescope.userData.actionName = "Телескоп";
    telescope.userData.action = () => telescopeButton.click();

    const shooting = kit.group(ctx.world); ctx.dynamic(shooting); shooting.visible = false;
    kit.ball(shooting, 0, 0, 0, .13, .13, .13, "#fff4d6", true);
    const tail = kit.cone(shooting, -.65, 0, 0, .09, 1.25, "#f5d488", 6, true, .65);
    tail.rotation.z = -Math.PI / 2;
    ctx.onFrame(() => {
      const active = shootingUntil > ctx.elapsed; shooting.visible = active;
      if (!active) return;
      const progress = 1 - (shootingUntil - ctx.elapsed) / 5;
      shooting.position.set(-7 + progress * 14, 5.8 - progress * 3.2, 4.5);
      shooting.rotation.z = -.22;
    });
    updateGuide();
    ctx.notify(found.size ? `В атласе уже ${found.size} из ${coordinates.length} звёзд. Продолжим с того места, где остановились?` : "Нажимай на звёзды и собери созвездие «Мы». Линии можно скрыть.");
  };
})();

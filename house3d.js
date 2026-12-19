/* EVOLA 4.0 — interactive local 3D house and five untimed calm games.
   Three.js r128, no modules, no backend, no additional AudioContext. */
(() => {
  "use strict";
  if (!window.EVOLA || window.__evolaHouse3DLoaded) return;
  window.__evolaHouse3DLoaded = true;

  const openSVGRoom = window.openEvolaRoom;
  const GAME_INFO = [
    { id: "stars", title: "Созвездие", text: "Соедини шесть звёзд по порядку." },
    { id: "memory", title: "Чайные пары", text: "Найди три пары без спешки." },
    { id: "petals", title: "Цветок Евочки", text: "Подбери спокойный цветовой узор." },
    { id: "yarn", title: "Клубок для Плюши", text: "Проложи путь по комнате." },
    { id: "melody", title: "Тихая мелодия", text: "Повтори короткую последовательность нот." }
  ];
  let active = null;

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function button(label, className, handler) {
    const node = el("button", className, label);
    node.type = "button";
    if (handler) node.onclick = handler;
    return node;
  }
  function progress() {
    const value = EVOLA.storage.get("miniGames", {});
    return value && typeof value === "object" && !Array.isArray(value) ? value : {};
  }
  function note(frequency, duration) {
    if (window.evoSoundtrack && evoSoundtrack.playNote) {
      evoSoundtrack.playNote(frequency, duration);
    }
  }

  function openHouse3D() {
    if (active) return true;
    const T = window.THREE;
    if (!T) { if (openSVGRoom) openSVGRoom(); return false; }

    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    const root = el("section", "h3-world");
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-modal", "true");
    root.setAttribute("aria-label", "Интерактивный домик Евочки");
    root.innerHTML = `
      <header class="h3-header">
        <button type="button" class="h3-round h3-back" aria-label="Вернуться к планете"><svg viewBox="0 0 24 24"><path d="M19 12H5M12 5l-7 7 7 7"/></svg></button>
        <div class="h3-brand"><small>EVOLA · 23.11.2026</small><strong>Домик Евочки</strong></div>
        <button type="button" class="h3-svg" aria-label="Открыть классическую SVG-комнату">2D</button>
      </header>
      <div class="h3-stage">
        <div class="h3-location">ТЕПЛЫЙ УГОЛОК ПЛАНЕТЫ</div>
        <div class="h3-caption" role="status" aria-live="polite">Здесь можно просто выдохнуть. Потяни комнату, чтобы осмотреться.</div>
      </div>
      <footer class="h3-panel">
        <div class="h3-actions" aria-label="Действия в домике">
          <button type="button" data-house="lamp">Лампа</button>
          <button type="button" data-house="fire">Камин</button>
          <button type="button" data-house="tea">Чай</button>
          <button type="button" data-house="dog">Бублик</button>
          <button type="button" data-house="cat">Плюша</button>
          <button type="button" data-house="window">Окно</button>
          <button type="button" data-house="music">Музыка</button>
          <button type="button" data-house="games" class="h3-games-button">Мини-игры <span></span></button>
        </div>
        <p>Без таймеров, очков и наказаний. Всё можно отложить и вернуться позже.</p>
      </footer>
      <section class="h3-game-overlay" hidden aria-label="Спокойные мини-игры">
        <header><button type="button" class="h3-game-room">К комнате</button><strong>Мини-игры</strong><button type="button" class="h3-game-menu">Все игры</button></header>
        <div class="h3-game-content"></div>
      </section>`;
    document.body.appendChild(root);
    document.body.style.overflow = "hidden";
    const $ = selector => root.querySelector(selector);
    const stage = $(".h3-stage");
    const captionNode = $(".h3-caption");
    const overlay = $(".h3-game-overlay");
    const gameContent = $(".h3-game-content");
    let renderer;
    try {
      renderer = new T.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
    } catch (error) {
      root.remove();
      document.body.style.overflow = previousOverflow;
      console.warn("EVOLA: 3D-комната недоступна, открыта SVG-версия.", error);
      if (openSVGRoom) openSVGRoom();
      return false;
    }

    const low = (EVOLA.storage.get("definitiveOptions", {}) || {}).quality === "low";
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, low ? 1 : 1.5));
    renderer.outputEncoding = T.sRGBEncoding;
    renderer.toneMapping = T.NoToneMapping;
    renderer.shadowMap.enabled = !low;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    stage.prepend(renderer.domElement);
    renderer.domElement.setAttribute("aria-label", "Вращаемая трёхмерная комната");
    renderer.domElement.setAttribute("role", "img");

    const scene = new T.Scene();
    scene.background = new T.Color("#282139");
    const camera = new T.PerspectiveCamera(38, 1, 0.1, 80);
    const room = new T.Group();
    scene.add(room);
    const materials = new Map();
    const geometries = new Map();
    const ownedMaterials = new Set();
    const ownedGeometries = new Set();

    function material(color, basic = false, opacity = 1) {
      const key = `${color}/${basic}/${opacity}`;
      if (!materials.has(key)) {
        const c = new T.Color(color).convertSRGBToLinear();
        const m = basic ? new T.MeshBasicMaterial({ color: c, transparent: opacity < 1, opacity, depthWrite: opacity >= 1 }) :
          new T.MeshStandardMaterial({ color: c, roughness: 0.88, metalness: 0, flatShading: true, transparent: opacity < 1, opacity });
        materials.set(key, m); ownedMaterials.add(m);
      }
      return materials.get(key);
    }
    function geometry(key, create) {
      if (!geometries.has(key)) { const g = create(); geometries.set(key, g); ownedGeometries.add(g); }
      return geometries.get(key);
    }
    function group(parent, x = 0, y = 0, z = 0) {
      const g = new T.Group(); g.position.set(x, y, z); if (parent) parent.add(g); return g;
    }
    function mesh(parent, g, m, x = 0, y = 0, z = 0) {
      const object = new T.Mesh(g, m); object.position.set(x, y, z);
      object.castShadow = !m.isMeshBasicMaterial; object.receiveShadow = !m.isMeshBasicMaterial;
      parent.add(object); return object;
    }
    function box(parent, x, y, z, w, h, d, color, basic = false) {
      const object = mesh(parent, geometry("box", () => new T.BoxGeometry(1, 1, 1)), material(color, basic), x, y, z);
      object.scale.set(w, h, d); return object;
    }
    function ball(parent, x, y, z, w, h, d, color, basic = false) {
      const object = mesh(parent, geometry("ball", () => new T.SphereGeometry(1, 16, 12)), material(color, basic), x, y, z);
      object.scale.set(w, h, d); return object;
    }
    function cylinder(parent, x, y, z, top, bottom, height, color, segments = 16, basic = false) {
      const key = `c/${top}/${bottom}/${height}/${segments}`;
      return mesh(parent, geometry(key, () => new T.CylinderGeometry(top, bottom, height, segments)), material(color, basic), x, y, z);
    }
    function interactive(object, action) { object.userData.action = action; return object; }
    function caption(text) { captionNode.textContent = text; }
    function heartBurst() {
      for (let i = 0; i < 5; i++) {
        const heart = el("span", "h3-heart");
        heart.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 20S3.5 15.4 3.5 9.3A4.3 4.3 0 0 1 12 7.7a4.3 4.3 0 0 1 8.5 1.6C20.5 15.4 12 20 12 20Z"/></svg>';
        heart.style.left = `${42 + Math.random() * 16}%`;
        heart.style.setProperty("--drift", `${-35 + Math.random() * 70}px`);
        heart.style.animationDelay = `${i * 90}ms`;
        stage.appendChild(heart); setTimeout(() => heart.remove(), 1800);
      }
    }

    scene.add(new T.HemisphereLight(0xffe7d5, 0x35415c, 1.25));
    const keyLight = new T.DirectionalLight(0xffdfc7, 1.35);
    keyLight.position.set(3, 7, 5); keyLight.castShadow = !low;
    keyLight.shadow.mapSize.set(low ? 512 : 1024, low ? 512 : 1024);
    keyLight.shadow.camera.left = -6; keyLight.shadow.camera.right = 6;
    keyLight.shadow.camera.top = 6; keyLight.shadow.camera.bottom = -6;
    scene.add(keyLight);
    const fillLight = new T.DirectionalLight(0x9eb8ff, 0.55); fillLight.position.set(-4, 3, 1); scene.add(fillLight);

    // Cutaway architecture: the original planet and SVG room are not replaced.
    box(room, 0, -0.12, 0, 7.2, 0.24, 5.8, "#6f4638");
    for (let i = 0; i < 12; i++) box(room, -3.25 + i * 0.59, 0.015, 0, 0.56, 0.035, 5.55, i % 2 ? "#9a6549" : "#a96f50");
    box(room, 0, 1.9, -2.85, 7.2, 3.8, 0.16, "#8a5c66");
    box(room, -3.55, 1.9, 0, 0.16, 3.8, 5.8, "#75505f");
    box(room, 0, 0.12, -2.72, 7.0, 0.18, 0.12, "#e0b58e");
    const rug = cylinder(room, 0, 0.07, 0.45, 1.65, 1.65, 0.035, "#8f2748", 40);
    rug.scale.z = 0.72;
    const rugRing = mesh(room, geometry("rug-ring", () => new T.TorusGeometry(1.42, 0.025, 6, 48)), material("#e7b68f"), 0, 0.095, 0.45);
    rugRing.rotation.x = Math.PI / 2; rugRing.scale.y = 0.72;

    const sofa = group(room, -1.55, 0, -1.25);
    box(sofa, 0, 0.42, 0, 2.35, 0.48, 0.92, "#244f78");
    box(sofa, 0, 0.93, -0.36, 2.35, 0.92, 0.25, "#2e5d88");
    box(sofa, -1.12, 0.7, 0, 0.22, 0.65, 0.95, "#1f446b");
    box(sofa, 1.12, 0.7, 0, 0.22, 0.65, 0.95, "#1f446b");
    const pillow = box(sofa, 0.55, 0.89, -0.12, 0.55, 0.5, 0.18, "#9d2348"); pillow.rotation.z = -0.15;
    interactive(sofa, () => caption("Самый мягкий диван планеты. Здесь разрешается отдыхать столько, сколько захочется."));

    // Window, moon and stars.
    const windowGroup = group(room, -0.15, 2.15, -2.73);
    box(windowGroup, 0, 0, 0, 1.75, 1.55, 0.12, "#4b3346");
    box(windowGroup, 0, 0, 0.07, 1.5, 1.3, 0.035, "#172b50", true);
    ball(windowGroup, 0.38, 0.28, 0.11, 0.19, 0.19, 0.035, "#fff0c9", true);
    box(windowGroup, 0, 0, 0.13, 0.055, 1.3, 0.04, "#6e4a5c");
    box(windowGroup, 0, 0, 0.13, 1.5, 0.055, 0.04, "#6e4a5c");
    box(windowGroup, -0.98, 0, 0.04, 0.28, 1.75, 0.18, "#8f2748");
    box(windowGroup, 0.98, 0, 0.04, 0.28, 1.75, 0.18, "#8f2748");
    const starPositions = new Float32Array(30);
    for (let i = 0; i < 10; i++) { starPositions[i * 3] = -0.65 + (i * 0.37) % 1.25; starPositions[i * 3 + 1] = -0.55 + (i * 0.43) % 1.05; starPositions[i * 3 + 2] = 0.12; }
    const starGeometry = new T.BufferGeometry(); starGeometry.setAttribute("position", new T.BufferAttribute(starPositions, 3)); ownedGeometries.add(starGeometry);
    const starMaterial = new T.PointsMaterial({ color: 0xfff1cf, size: 0.025, transparent: true, opacity: 0.85 }); ownedMaterials.add(starMaterial);
    windowGroup.add(new T.Points(starGeometry, starMaterial));
    interactive(windowGroup, () => caption(`За окном ${window.evoSoundtrack ? evoSoundtrack.ambience.toLowerCase() : "тихое небо"}. Луна сегодня видна особенно хорошо.`));

    // Fireplace with independently animated flames.
    const fireplace = group(room, 2.1, 0, -2.35);
    box(fireplace, 0, 0.72, 0, 1.65, 1.44, 0.65, "#b98b78");
    box(fireplace, 0, 0.62, 0.34, 1.05, 0.92, 0.08, "#2b2130");
    box(fireplace, 0, 1.48, 0.05, 1.9, 0.18, 0.85, "#d5a789");
    const logs = group(fireplace, 0, 0.28, 0.43);
    const log1 = cylinder(logs, 0, 0, 0, 0.09, 0.09, 0.72, "#67402f", 10); log1.rotation.z = Math.PI / 2;
    const log2 = cylinder(logs, 0, 0.13, 0, 0.08, 0.08, 0.65, "#754833", 10); log2.rotation.z = Math.PI / 2; log2.rotation.y = 0.35;
    const flames = [];
    [[-0.22, "#e86c45"], [0, "#ffc45f"], [0.22, "#e86c45"]].forEach(([x, color], index) => {
      const flame = mesh(fireplace, geometry(`flame${index}`, () => new T.ConeGeometry(0.14, 0.48, 7)), material(color, true, 0.88), x, 0.55, 0.43);
      flame.castShadow = false; flames.push(flame);
    });
    const fireLight = new T.PointLight(0xff9b52, 1.25, 5, 2); fireLight.position.set(0, 0.85, 0.85); fireplace.add(fireLight);
    let fireOn = EVOLA.storage.get("houseFire", true) !== false;
    interactive(fireplace, () => doAction("fire"));

    // Lamp.
    const lamp = group(room, -2.65, 0, 0.55);
    cylinder(lamp, 0, 0.08, 0, 0.32, 0.38, 0.16, "#5b3a3d");
    cylinder(lamp, 0, 0.95, 0, 0.035, 0.045, 1.75, "#b78a62", 10);
    const shade = mesh(lamp, geometry("shade", () => new T.ConeGeometry(0.48, 0.62, 20, 1, true)), material("#f1c88f"), 0, 1.85, 0);
    shade.rotation.x = Math.PI;
    const bulb = ball(lamp, 0, 1.67, 0, 0.12, 0.12, 0.12, "#ffe5a6", true);
    const lampLight = new T.PointLight(0xffd68f, 1.1, 5, 2); lampLight.position.set(0, 1.65, 0); lamp.add(lampLight);
    let lampOn = EVOLA.storage.get("houseLamp", true) !== false;
    interactive(lamp, () => doAction("lamp"));

    // Tea table and cup.
    const table = group(room, 0.75, 0, 0.25);
    cylinder(table, 0, 0.82, 0, 0.88, 0.88, 0.13, "#a86c4d", 28);
    cylinder(table, 0, 0.4, 0, 0.11, 0.16, 0.8, "#725043", 12);
    const cup = group(table, 0.12, 0.99, 0.05);
    cylinder(cup, 0, 0, 0, 0.16, 0.13, 0.25, "#f4e6d3", 20);
    cylinder(cup, 0, 0.13, 0, 0.135, 0.135, 0.012, "#8a4a36", 20);
    const handle = mesh(cup, geometry("cup-handle", () => new T.TorusGeometry(0.11, 0.025, 7, 18, Math.PI * 1.55)), material("#f4e6d3"), 0.16, 0, 0);
    handle.rotation.y = Math.PI / 2;
    const steam = group(table, 0.12, 1.25, 0.05);
    const steamPuffs = [];
    for (let i = 0; i < 3; i++) { const puff = ball(steam, 0, i * 0.18, 0, 0.045, 0.08, 0.045, "#fff4e5", true); puff.material = material("#fff4e5", true, 0.35); puff.castShadow = false; steamPuffs.push(puff); }
    steam.visible = false;
    interactive(table, () => doAction("tea"));

    // Books and peonies.
    const shelf = group(room, -2.75, 1.25, -2.47);
    box(shelf, 0, 0, 0, 1.25, 1.8, 0.42, "#684437");
    box(shelf, 0, 0, 0.23, 1.05, 1.55, 0.05, "#3c2c35");
    for (let row = 0; row < 2; row++) {
      box(shelf, 0, -0.42 + row * 0.78, 0.28, 1.2, 0.09, 0.5, "#9b6a4d");
      for (let i = 0; i < 5; i++) box(shelf, -0.42 + i * 0.2, -0.12 + row * 0.78, 0.31, 0.14, 0.48 + (i % 2) * 0.1, 0.16, ["#8f2748", "#315d83", "#d2a56f", "#657c58", "#b86b7d"][i]);
    }
    interactive(shelf, () => startGame("memory"));
    const vase = group(room, -2.4, 1.05, -1.85);
    cylinder(vase, 0, 0, 0, 0.18, 0.24, 0.48, "#d9b7a5", 16);
    for (let i = 0; i < 5; i++) {
      const a = i * 2.4; cylinder(vase, Math.sin(a) * 0.08, 0.42, Math.cos(a) * 0.08, 0.012, 0.012, 0.65, "#4f7d4d", 6);
      ball(vase, Math.sin(a) * 0.14, 0.78 + (i % 2) * 0.1, Math.cos(a) * 0.14, 0.18, 0.13, 0.18, i % 2 ? "#f29ab0" : "#a91e49");
    }
    interactive(vase, () => caption("Пионы уже в воде. Для букета с открыткой загляни в «Пионы» → «Собрать букет»."));

    function makeDog() {
      const rootDog = group(room, 1.65, 0.42, 1.25); rootDog.rotation.y = -0.45;
      ball(rootDog, 0, 0.35, 0, 0.48, 0.38, 0.62, "#d99a56");
      const head = group(rootDog, 0, 0.72, 0.42);
      ball(head, 0, 0, 0, 0.38, 0.36, 0.36, "#e2a65f");
      ball(head, 0, -0.09, 0.31, 0.22, 0.16, 0.2, "#f2d09a");
      ball(head, 0, -0.04, 0.49, 0.07, 0.055, 0.05, "#3b2a2c", true);
      for (const side of [-1, 1]) { ball(head, side * 0.14, 0.07, 0.31, 0.035, 0.045, 0.025, "#2d2328", true); const ear = ball(head, side * 0.34, 0.02, 0, 0.14, 0.28, 0.12, "#a96d3e"); ear.rotation.z = side * 0.35; }
      for (const x of [-0.28, 0.28]) for (const z of [-0.35, 0.35]) cylinder(rootDog, x, 0.02, z, 0.09, 0.1, 0.42, "#d99a56", 10);
      const tail = group(rootDog, 0, 0.52, -0.52); const tailMesh = cylinder(tail, 0, 0.18, 0, 0.045, 0.07, 0.48, "#d99a56", 9); tailMesh.rotation.z = -0.55;
      interactive(rootDog, () => doAction("dog")); return { root: rootDog, head, tail };
    }
    function makeCat() {
      const rootCat = group(room, -0.85, 0.35, 1.45); rootCat.rotation.y = 0.5;
      ball(rootCat, 0, 0.28, 0, 0.38, 0.32, 0.5, "#9a94a8");
      const head = group(rootCat, 0, 0.62, 0.32); ball(head, 0, 0, 0, 0.32, 0.3, 0.3, "#aaa4b5");
      for (const side of [-1, 1]) { const ear = mesh(head, geometry("cat-ear", () => new T.ConeGeometry(0.13, 0.28, 3)), material("#9a94a8"), side * 0.2, 0.28, 0); ear.rotation.z = side * -0.15; ball(head, side * 0.12, 0.03, 0.27, 0.032, 0.045, 0.022, "#332b3c", true); }
      ball(head, 0, -0.07, 0.29, 0.045, 0.035, 0.03, "#d89aa5", true);
      const tail = group(rootCat, 0.28, 0.35, -0.35); const tailMesh = mesh(tail, geometry("cat-tail", () => new T.TorusGeometry(0.32, 0.045, 7, 20, Math.PI * 1.25)), material("#9a94a8"), 0, 0.15, 0); tailMesh.rotation.y = Math.PI / 2;
      interactive(rootCat, () => doAction("cat")); return { root: rootCat, head, tail };
    }
    const dog = makeDog(), cat = makeCat();
    let dogPetUntil = 0, catPetUntil = 0, elapsed = 0;

    function refreshLamp() { lampLight.visible = lampOn; bulb.visible = lampOn; shade.material = material(lampOn ? "#f1c88f" : "#8d7480"); }
    function refreshFire() { fireLight.visible = fireOn; flames.forEach(flame => { flame.visible = fireOn; }); }
    refreshLamp(); refreshFire();

    function doAction(action) {
      if (!active && action !== "games") return;
      switch (action) {
        case "lamp": lampOn = !lampOn; EVOLA.storage.set("houseLamp", lampOn); refreshLamp(); caption(lampOn ? "Лампа зажглась. Стало ещё уютнее." : "Лампа выключена. Лунный свет тоже хорош."); note(lampOn ? 659.25 : 440, 0.25); break;
        case "fire": fireOn = !fireOn; EVOLA.storage.set("houseFire", fireOn); refreshFire(); caption(fireOn ? "Камин потрескивает. Можно согреть руки." : "Камин отдыхает. Дрова останутся сухими."); break;
        case "tea": steam.visible = true; caption("Чай готов. Осторожно, он горячий. Рядом есть что-нибудь вкусненькое."); note(523.25, 0.35); break;
        case "dog": {
          dogPetUntil = elapsed + 2.4; const count = (Number(EVOLA.storage.get("dogPets", 0)) || 0) + 1; EVOLA.storage.set("dogPets", count);
          if (typeof discover === "function") discover(1); caption(count % 3 === 0 ? "Бублик официально считает тебя своим лучшим другом." : "Бублик виляет хвостом и очень просит ещё одно поглаживание."); heartBurst(); note(392, 0.25); break;
        }
        case "cat": {
          catPetUntil = elapsed + 2.4; const count = (Number(EVOLA.storage.get("catPets", 0)) || 0) + 1; EVOLA.storage.set("catPets", count);
          if (typeof discover === "function") discover(2); caption(count % 3 === 0 ? "Плюша мурчит так громко, что даже камин слушает." : "Плюша сонно мурлыкнула и освободила самое мягкое место."); heartBurst(); note(493.88, 0.3); break;
        }
        case "window": caption(`За окном ${window.evoSoundtrack ? evoSoundtrack.ambience.toLowerCase() : "тихое небо"}. Можно просто посмотреть на Луну.`); break;
        case "music": if (window.toggleMusic) toggleMusic(); caption("Музыка остаётся общей с планетой — второй плеер не включается."); break;
        case "games": showGames(); break;
      }
    }

    let disposed = false, frame = 0, last = performance.now(), gameOpen = false, currentGame = null;
    let theta = 0.72, phi = 1.08, targetTheta = theta, targetPhi = phi, zoom = 1, targetZoom = 1, baseRadius = 10;
    const raycaster = new T.Raycaster(), pointer = new T.Vector2();
    let drag = null;
    const gameTimers = new Set();
    function later(fn, ms) { const id = setTimeout(() => { gameTimers.delete(id); if (!disposed && gameOpen) fn(); }, ms); gameTimers.add(id); return id; }
    function clearGameTimers() { gameTimers.forEach(clearTimeout); gameTimers.clear(); }
    function complete(id) {
      const state = progress(); if (state[id]) return;
      state[id] = Date.now(); EVOLA.storage.set("miniGames", state); updateGameCount();
      caption("Маленькое задание готово. Можно остаться в комнате ещё ненадолго."); note(783.99, 0.6);
    }
    function updateGameCount() { const count = GAME_INFO.filter(game => progress()[game.id]).length; $(".h3-games-button span").textContent = `${count}/5`; }
    function gameHeader(title, text) {
      gameContent.replaceChildren(); const head = el("div", "h3-game-heading"); head.appendChild(el("h2", "", title)); head.appendChild(el("p", "", text)); gameContent.appendChild(head);
      return el("div", "h3-game-body");
    }
    function showGames() {
      if (disposed) return; gameOpen = true; currentGame = null; clearGameTimers(); overlay.hidden = false;
      const body = gameHeader("Тихие занятия", "Пять маленьких игр без времени, очков и проигрыша.");
      const grid = el("div", "h3-game-grid");
      GAME_INFO.forEach(game => { const done = !!progress()[game.id]; const card = button("", "h3-game-card", () => startGame(game.id)); card.dataset.game = game.id; card.appendChild(el("strong", "", game.title)); card.appendChild(el("span", "", game.text)); card.appendChild(el("small", "", done ? "Пройдено · можно сыграть ещё" : "Начать без спешки")); grid.appendChild(card); });
      body.appendChild(grid); gameContent.appendChild(body); $(".h3-game-menu").style.visibility = "hidden"; $(".h3-game-room").focus();
    }
    function closeGames() { gameOpen = false; currentGame = null; clearGameTimers(); overlay.hidden = true; last = performance.now(); $(".h3-games-button").focus(); }
    function startGame(id) {
      if (disposed || !GAME_INFO.some(game => game.id === id)) return false;
      gameOpen = true; currentGame = id; clearGameTimers(); overlay.hidden = false; $(".h3-game-menu").style.visibility = "visible";
      if (id === "stars") renderStars(); else if (id === "memory") renderMemory(); else if (id === "petals") renderPetals(); else if (id === "yarn") renderYarn(); else renderMelody();
      return true;
    }

    function renderStars() {
      const body = gameHeader("Созвездие", "Нажимай звёзды от 1 до 6. Ошибка ничего не отнимает."); body.classList.add("h3-stars-game");
      const sky = el("div", "h3-star-sky"); const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"); svg.setAttribute("viewBox", "0 0 100 100"); sky.appendChild(svg);
      const points = [[12,75],[28,42],[45,62],[60,25],[76,48],[88,15]]; let next = 0;
      const status = el("p", "h3-game-status", "Начни со звезды 1.");
      points.forEach(([x,y], index) => { const star = button(String(index + 1), "h3-star", () => { if (index !== next) { status.textContent = `Сейчас нужна звезда ${next + 1}.`; return; } star.classList.add("found"); note(440 + index * 55, 0.3); if (index > 0) { const line = document.createElementNS("http://www.w3.org/2000/svg", "line"); const prev = points[index - 1]; line.setAttribute("x1", prev[0]); line.setAttribute("y1", prev[1]); line.setAttribute("x2", x); line.setAttribute("y2", y); svg.appendChild(line); } next++; status.textContent = next === 6 ? "Созвездие готово. Оно будет здесь, когда вернёшься." : `Дальше — звезда ${next + 1}.`; if (next === 6) { sky.classList.add("complete"); complete("stars"); } }); star.style.left = `${x}%`; star.style.top = `${y}%`; star.setAttribute("aria-label", `Звезда ${index + 1}`); sky.appendChild(star); });
      body.appendChild(sky); body.appendChild(status); gameContent.appendChild(body);
    }

    function renderMemory() {
      const body = gameHeader("Чайные пары", "Открой две карточки. Несовпавшие просто перевернутся обратно.");
      const labels = ["Мёд","Чай","Луна","Мёд","Луна","Чай"], grid = el("div", "h3-memory-grid"), status = el("p", "h3-game-status", "Найдено пар: 0 / 3");
      let opened = [], matched = new Set(), locked = false;
      labels.forEach((label, index) => { const card = button("?", "h3-memory-card", () => { if (locked || matched.has(index) || opened.includes(index)) return; card.textContent = label; card.classList.add("open"); note(420 + index * 35, 0.2); opened.push(index); if (opened.length < 2) return; const [a,b] = opened; if (labels[a] === labels[b]) { matched.add(a); matched.add(b); opened = []; status.textContent = `Найдено пар: ${matched.size / 2} / 3`; if (matched.size === 6) { status.textContent = "Все пары нашлись. Чай можно пить."; complete("memory"); } } else { locked = true; later(() => { [a,b].forEach(i => { const node = grid.children[i]; node.textContent = "?"; node.classList.remove("open"); }); opened = []; locked = false; }, 650); } }); card.setAttribute("aria-label", `Карточка ${index + 1}`); grid.appendChild(card); });
      body.appendChild(grid); body.appendChild(status); gameContent.appendChild(body);
    }

    function renderPetals() {
      const colors = [{name:"Бордовый",value:"#921936"},{name:"Синий",value:"#245b9e"},{name:"Кремовый",value:"#f5e7ca"}];
      const target = [0,1,2,1], current = [2,0,1,2];
      const body = gameHeader("Цветок Евочки", "Нажимай на лепестки, чтобы менять цвет. Сверяй с узором сверху.");
      const targetRow = el("div", "h3-petal-target"); target.forEach(index => { const swatch = el("i"); swatch.style.background = colors[index].value; swatch.title = colors[index].name; targetRow.appendChild(swatch); });
      const flower = el("div", "h3-petal-flower"), status = el("p", "h3-game-status", "Узор можно собирать сколько угодно.");
      function check() { if (current.every((value,index) => value === target[index])) { status.textContent = "Цветок готов — бордовый, синий и немного тепла."; flower.classList.add("complete"); complete("petals"); } }
      current.forEach((value,index) => { const petal = button(colors[value].name, "h3-petal", () => { current[index] = (current[index] + 1) % colors.length; petal.textContent = colors[current[index]].name; petal.style.background = colors[current[index]].value; petal.style.color = current[index] === 2 ? "#59334a" : "#fff8ee"; note(440 + current[index] * 80, 0.22); check(); }); petal.style.background = colors[value].value; petal.style.color = value === 2 ? "#59334a" : "#fff8ee"; petal.style.transform = `rotate(${index * 90}deg) translateY(-42px) rotate(${-index * 90}deg)`; flower.appendChild(petal); });
      body.appendChild(targetRow); body.appendChild(flower); body.appendChild(status); gameContent.appendChild(body);
    }

    function renderYarn() {
      const body = gameHeader("Клубок для Плюши", "Проведи клубок от нижнего левого угла к Плюше. Стены можно обойти.");
      const walls = new Set(["1,4","1,3","1,2","3,2","3,1","3,0"]); let x = 0, y = 4; const goal = {x:4,y:0};
      const layout = el("div", "h3-yarn-layout"), grid = el("div", "h3-yarn-grid"), controls = el("div", "h3-yarn-controls"), status = el("p", "h3-game-status", "Клубок готов катиться.");
      function draw() { grid.replaceChildren(); for (let row = 0; row < 5; row++) for (let col = 0; col < 5; col++) { const cell = el("div", "h3-yarn-cell"); const key = `${col},${row}`; if (walls.has(key)) { cell.classList.add("wall"); cell.textContent = "Книги"; } if (col === goal.x && row === goal.y) { cell.classList.add("goal"); cell.textContent = "Плюша"; } if (col === x && row === y) { cell.classList.add("yarn"); cell.setAttribute("aria-label", "Клубок здесь"); } grid.appendChild(cell); } }
      function move(dx,dy,label) { const nx=x+dx, ny=y+dy; if (nx<0||nx>4||ny<0||ny>4||walls.has(`${nx},${ny}`)) { status.textContent = "Здесь край комнаты или стопка книг. Попробуй другой путь."; return; } x=nx;y=ny;note(330+ny*35,0.16);draw();if(x===goal.x&&y===goal.y){status.textContent="Плюша поймала клубок и уже мурчит.";complete("yarn");}else status.textContent=`Ход выполнен: ${label.toLowerCase()}.`; }
      [["Вверх",0,-1],["Влево",-1,0],["Вправо",1,0],["Вниз",0,1]].forEach(([label,dx,dy])=>controls.appendChild(button(label,"h3-direction",()=>move(dx,dy,label))));
      draw(); layout.appendChild(grid); layout.appendChild(controls); body.appendChild(layout); body.appendChild(status); gameContent.appendChild(body);
    }

    function renderMelody() {
      const names = ["До","Ре","Ми","Соль"], frequencies = [261.63,293.66,329.63,392], sequence = [0,2,1,3,2]; let input = 0;
      const body = gameHeader("Тихая мелодия", "Сначала послушай, потом повтори пять нот. Можно начинать заново сколько угодно.");
      const keys = el("div", "h3-melody-keys"), status = el("p", "h3-game-status", "Нажми «Послушать».");
      names.forEach((name,index)=>keys.appendChild(button(name,"h3-note",()=>{note(frequencies[index],0.42);if(index!==sequence[input]){input=0;status.textContent="Ничего страшного. Послушай последовательность ещё раз.";return;}input++;status.textContent=`Верно: ${input} / ${sequence.length}`;if(input===sequence.length){status.textContent="Мелодия получилась. Она совсем не должна быть идеальной.";complete("melody");}})));
      const listen = button("Послушать", "h3-listen", () => { input=0;status.textContent="Слушаем…";sequence.forEach((noteIndex,i)=>later(()=>{note(frequencies[noteIndex],0.42);const key=keys.children[noteIndex];key.classList.add("playing");later(()=>key.classList.remove("playing"),260);if(i===sequence.length-1)later(()=>{status.textContent="Теперь повтори той же последовательностью.";},500);},i*480)); });
      body.appendChild(keys);body.appendChild(listen);body.appendChild(status);gameContent.appendChild(body);
    }

    function pick(clientX, clientY) {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.set((clientX-rect.left)/rect.width*2-1, -((clientY-rect.top)/rect.height)*2+1);
      raycaster.setFromCamera(pointer,camera);const hits=raycaster.intersectObjects(room.children,true);
      for(const hit of hits){let object=hit.object;while(object&&object!==room){if(object.userData.action){object.userData.action();return;}object=object.parent;}}
    }
    function pointerDown(event) { if(gameOpen)return;drag={id:event.pointerId,x:event.clientX,y:event.clientY,lastX:event.clientX,lastY:event.clientY,moved:false};renderer.domElement.setPointerCapture?.(event.pointerId); }
    function pointerMove(event) { if(!drag||drag.id!==event.pointerId)return;const dx=event.clientX-drag.lastX,dy=event.clientY-drag.lastY;if(Math.hypot(event.clientX-drag.x,event.clientY-drag.y)>6)drag.moved=true;targetTheta=Math.max(-0.35,Math.min(1.3,targetTheta-dx*0.005));targetPhi=Math.max(0.72,Math.min(1.34,targetPhi-dy*0.004));drag.lastX=event.clientX;drag.lastY=event.clientY; }
    function pointerUp(event) { if(!drag||drag.id!==event.pointerId)return;const current=drag;drag=null;if(!current.moved)pick(event.clientX,event.clientY); }
    function wheel(event) { event.preventDefault();targetZoom=Math.max(0.78,Math.min(1.35,targetZoom*Math.exp(event.deltaY*0.001))); }
    function resize() { const w=Math.max(1,stage.clientWidth),h=Math.max(1,stage.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();baseRadius=camera.aspect<0.85?15.8:camera.aspect<1.2?11.8:9.2; }
    function tick(now) {
      if(disposed)return;frame=requestAnimationFrame(tick);if(document.hidden||gameOpen){last=now;return;}if(now-last<1000/30)return;
      const dt=Math.min(0.05,(now-last)/1000);last=now;elapsed+=dt;const t=reduced?0:elapsed,ease=1-Math.exp(-dt*7);
      theta+=(targetTheta-theta)*ease;phi+=(targetPhi-phi)*ease;zoom+=(targetZoom-zoom)*ease;const radius=baseRadius*zoom;
      camera.position.set(radius*Math.sin(phi)*Math.sin(theta),1.15+radius*Math.cos(phi),radius*Math.sin(phi)*Math.cos(theta));camera.lookAt(0,1.25,0);
      flames.forEach((flame,index)=>{flame.scale.y=0.82+Math.sin(t*5+index*1.7)*0.16;flame.rotation.z=Math.sin(t*3+index)*0.08;});
      steamPuffs.forEach((puff,index)=>{puff.position.y=(t*0.22+index*0.22)%0.65;puff.position.x=Math.sin(t*1.2+index)*0.035;const puffScale=0.7+puff.position.y*0.5;puff.scale.set(0.045*puffScale,0.08*puffScale,0.045*puffScale);});
      dog.tail.rotation.z=Math.sin(t*(dogPetUntil>elapsed?12:4))*0.45;dog.head.rotation.z=Math.sin(t*1.3)*0.035+(dogPetUntil>elapsed?0.12:0);dog.root.position.y=0.42+(dogPetUntil>elapsed?Math.abs(Math.sin(t*7))*0.08:Math.sin(t*2)*0.008);
      cat.tail.rotation.z=Math.sin(t*1.8)*0.18;cat.head.rotation.z=Math.sin(t*0.9)*0.04+(catPetUntil>elapsed?-0.12:0);cat.root.position.y=0.35+(catPetUntil>elapsed?Math.abs(Math.sin(t*5))*0.04:Math.sin(t*1.7)*0.006);
      renderer.render(scene,camera);
    }
    function onKey(event) {
      if(event.key==="Escape"){event.preventDefault();event.stopImmediatePropagation();if(gameOpen)closeGames();else close();return;}
      if(event.key!=="Tab")return;const focusable=[...root.querySelectorAll("button:not([disabled])")].filter(node=>node.getClientRects().length);const first=focusable[0],lastNode=focusable[focusable.length-1];if(!first)return;if(event.shiftKey&&document.activeElement===first){event.preventDefault();lastNode.focus();}else if(!event.shiftKey&&document.activeElement===lastNode){event.preventDefault();first.focus();}
    }
    function close() {
      if(disposed)return;disposed=true;cancelAnimationFrame(frame);clearGameTimers();window.removeEventListener("keydown",onKey,true);
      if(observer)observer.disconnect();else window.removeEventListener("resize",resize);
      renderer.domElement.removeEventListener("pointerdown",pointerDown);renderer.domElement.removeEventListener("pointermove",pointerMove);renderer.domElement.removeEventListener("pointerup",pointerUp);renderer.domElement.removeEventListener("pointercancel",pointerUp);renderer.domElement.removeEventListener("wheel",wheel);
      ownedGeometries.forEach(g=>g.dispose());ownedMaterials.forEach(m=>m.dispose());renderer.dispose();renderer.forceContextLoss();root.remove();document.body.style.overflow=previousOverflow;active=null;
      if(previousFocus&&previousFocus.isConnected)previousFocus.focus();EVOLA.world.setSuspended(false);window.dispatchEvent(new CustomEvent("evola:house-close"));
    }

    const observer=window.ResizeObserver?new ResizeObserver(resize):null;if(observer)observer.observe(stage);else window.addEventListener("resize",resize);
    $(".h3-back").onclick=close;$(".h3-svg").onclick=()=>{close();if(openSVGRoom)openSVGRoom();};
    root.querySelectorAll("[data-house]").forEach(node=>node.onclick=()=>doAction(node.dataset.house));
    $(".h3-game-room").onclick=closeGames;$(".h3-game-menu").onclick=showGames;
    renderer.domElement.addEventListener("pointerdown",pointerDown);renderer.domElement.addEventListener("pointermove",pointerMove);renderer.domElement.addEventListener("pointerup",pointerUp);renderer.domElement.addEventListener("pointercancel",pointerUp);renderer.domElement.addEventListener("wheel",wheel,{passive:false});
    window.addEventListener("keydown",onKey,true);
    active={close,startGame,showGames,doAction,get game(){return currentGame;},get metrics(){return{calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,geometries:renderer.info.memory.geometries,textures:renderer.info.memory.textures};}};
    updateGameCount();resize();EVOLA.world.setSuspended(true,"house");window.dispatchEvent(new CustomEvent("evola:house-open"));$(".h3-back").focus();frame=requestAnimationFrame(tick);return true;
  }

  window.openEvolaRoom3D=openHouse3D;
  window.openEvolaRoomSVG=()=>{if(openSVGRoom)return openSVGRoom();};
  window.openEvolaRoom=function(options){if(options&&options.svg)return window.openEvolaRoomSVG();return openHouse3D();};
  EVOLA.house={open:openHouse3D,openSVG:window.openEvolaRoomSVG,close:()=>{if(active)active.close();},startGame:id=>active?active.startGame(id):false,getProgress:progress,games:GAME_INFO.map(game=>({...game})),get active(){return!!active;},get game(){return active?active.game:null;},get metrics(){return active?active.metrics:null;}};
})();

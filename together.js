/* EVOLA 4.0 — Тихая пристань и «Ноль километров». Three.js r128. */
(() => {
  "use strict";

  const T = window.THREE;
  let active = null;
  const clamp = (x, min, max) => Math.max(min, Math.min(max, x));
  const mix = (a, b, t) => a + (b - a) * t;
  const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

  function save(key, value) {
    if (window.EVOLA && EVOLA.storage) EVOLA.storage.set(key, value);
    else { try { localStorage.setItem("evola_" + key, JSON.stringify(value)); } catch {} }
  }
  function read(key, fallback) {
    if (window.EVOLA && EVOLA.storage) return EVOLA.storage.get(key, fallback);
    try {
      const raw = localStorage.getItem("evola_" + key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch { return fallback; }
  }

  const icons = {
    back: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>`,
    camera: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h4l2-3h4l2 3h4a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z"/><circle cx="12" cy="13" r="4"/></svg>`
  };

  const peonyColors = [
    ["#a91e49", "Евочка"], ["#f196ad", "Нежность"],
    ["#fffaf2", "Первый снег"], ["#b39bd2", "Вечернее небо"],
    ["#df4e73", "Поцелуй"], ["#f5b99d", "Рассвет"],
    ["#f5e7ca", "Маленькое чудо"], ["#e8bf7b", "Димочкин любимый"]
  ];
  const outfitNames = {
    eva: { pier: "Пристань", cozy: "Бордовый свитер", emerald: "Изумрудное платье", olive: "Оливковое пальто", black: "Чёрное платье", pajamas: "Пижамка" },
    dima: { cozy: "Худи и куртка", blue: "Синяя футболка", winter: "Зимняя куртка", shirt: "Рубашка и галстук", pajamas: "Пижамка" }
  };

  function openTogether(options = {}) {
    if (active) return;
    if (!T || !window.EvolaCharacters) {
      console.warn("EVOLA: Three.js или characters.js не загружен.");
      return;
    }

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    const root = document.createElement("section");
    root.className = "e4-world";
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-modal", "true");
    root.setAttribute("aria-label", "Димочка и Евочка");
    root.innerHTML = `
      <header class="e4-header">
        <button class="e4-round e4-back" aria-label="Вернуться">${icons.back}</button>
        <div class="e4-brand"><small>EVOLA · 23.11.2026</small><strong>Димочка & Евочка</strong></div>
        <button class="e4-round e4-camera" aria-label="Сделать снимок">${icons.camera}</button>
      </header>
      <div class="e4-stage">
        <div class="e4-location-label">Тихая пристань</div>
        <div class="e4-distance" hidden></div>
        <div class="e4-message" role="status"></div>
      </div>
      <footer class="e4-panel">
        <div class="e4-caption" aria-live="polite"></div>
        <div class="e4-sign" hidden>Твой Димочка <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20S3.5 15.4 3.5 9.3A4.3 4.3 0 0 1 12 7.7a4.3 4.3 0 0 1 8.5 1.6C20.5 15.4 12 20 12 20Z"/></svg></div>
        <div class="e4-actions"></div>
      </footer>`;
    document.body.appendChild(root);
    document.body.style.overflow = "hidden";

    const $ = selector => root.querySelector(selector);
    const stage = $(".e4-stage");
    const caption = $(".e4-caption");
    const actions = $(".e4-actions");
    const distance = $(".e4-distance");
    const sign = $(".e4-sign");
    const message = $(".e4-message");
    const locationLabel = $(".e4-location-label");
    let renderer;

    try {
      renderer = new T.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
    } catch (error) {
      root.remove();
      document.body.style.overflow = previousOverflow;
      console.error(error);
      alert("Не удалось открыть 3D-сцену. Попробуй перезагрузить сайт.");
      return;
    }

    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(39, 1, 0.05, 180);
    const kit = window.EvolaCharacters.create();
    const weatherOptions = read("definitiveOptions", {}) || {};
    const low = weatherOptions.quality === "low";
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, low ? 1 : 1.6));
    renderer.outputEncoding = T.sRGBEncoding;
    renderer.toneMapping = T.NoToneMapping;
    stage.prepend(renderer.domElement);

    const color = hex => new T.Color(hex).convertSRGBToLinear();
    let seed = 238711;
    function random() {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    }

    function skyTexture(night = false) {
      const canvas = document.createElement("canvas");
      canvas.width = 1024;
      canvas.height = 512;
      const ctx = canvas.getContext("2d");
      const gradient = ctx.createLinearGradient(0, 0, 0, 512);
      if (night) {
        gradient.addColorStop(0, "#101c38");
        gradient.addColorStop(.45, "#33345c");
        gradient.addColorStop(.72, "#8b5c7d");
        gradient.addColorStop(1, "#e5a28e");
      } else {
        gradient.addColorStop(0, "#574366");
        gradient.addColorStop(.28, "#956a8a");
        gradient.addColorStop(.52, "#e99c9c");
        gradient.addColorStop(.7, "#ffd0a2");
        gradient.addColorStop(1, "#e69a91");
      }
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 1024, 512);
      for (let i = 0; i < (night ? 150 : 70); i++) {
        ctx.beginPath();
        ctx.fillStyle = `rgba(255,239,210,${.2 + random() * .65})`;
        ctx.arc(random() * 1024, random() * (night ? 260 : 145), random() * 1.7 + .45, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!night) {
        const glow = ctx.createRadialGradient(725, 270, 8, 725, 270, 105);
        glow.addColorStop(0, "rgba(255,241,182,.95)");
        glow.addColorStop(.3, "rgba(255,208,137,.4)");
        glow.addColorStop(1, "rgba(255,193,147,0)");
        ctx.fillStyle = glow;
        ctx.fillRect(610, 155, 230, 230);
        ctx.beginPath();
        ctx.fillStyle = "#fff0c6";
        ctx.arc(725, 270, 31, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.fillStyle = "#fff1d4";
        ctx.arc(790, 105, 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.fillStyle = "#253252";
        ctx.arc(800, 97, 23, 0, Math.PI * 2);
        ctx.fill();
      }
      const texture = new T.CanvasTexture(canvas);
      texture.encoding = T.sRGBEncoding;
      return texture;
    }

    const pierSkyTexture = skyTexture(false);
    const zeroSkyTexture = skyTexture(true);
    const pierSky = new T.Mesh(
      new T.SphereGeometry(105, 32, 18),
      new T.MeshBasicMaterial({ map: pierSkyTexture, side: T.BackSide, fog: false })
    );
    const zeroSky = new T.Mesh(
      new T.SphereGeometry(104, 32, 18),
      new T.MeshBasicMaterial({ map: zeroSkyTexture, side: T.BackSide, fog: false })
    );
    scene.add(pierSky, zeroSky);
    scene.background = color("#342b4c");
    scene.fog = new T.FogExp2(color("#db9da4"), .022);

    scene.add(new T.HemisphereLight(color("#fff3e3"), color("#98748b"), 1.06));
    const sun = new T.DirectionalLight(color("#ffdbb2"), 1.05);
    sun.position.set(5, 8, 3);
    scene.add(sun);
    const rim = new T.DirectionalLight(color("#ffc4ae"), .58);
    rim.position.set(-4, 5, -6);
    scene.add(rim);

    const world = new T.Group();
    const zeroWorld = new T.Group();
    scene.add(world, zeroWorld);
    zeroWorld.visible = false;

    // Деревянный причал.
    const woods = ["#a46b50", "#ac7758", "#b87d5e", "#995f47", "#b47c58"];
    const pierStatic = kit.group(world);
    for (let i = 0; i < 29; i++) {
      const z = -1.35 + i * .35;
      const plank = kit.block(pierStatic, 0, -.081 + random() * .008, z,
        5.25 + random() * .06, .15, .338, woods[i % woods.length]);
      plank.rotation.y = (random() - .5) * .004;
      if (i % 2 === 0) {
        for (const s of [-1, 1]) {
          kit.cylinder(pierStatic, s * 2.25, 0, z, .019, .019, .009, "#513d3b", 6);
        }
      }
    }
    const lanternGlows = [];
    for (const s of [-1, 1]) {
      kit.block(pierStatic, s * 2.15, -.238, 3.3, .23, .19, 10.2, "#734738");
      for (let i = 0; i < 4; i++) {
        const z = -1.14 + i * 2.6;
        kit.cylinder(pierStatic, s * 2.53, .005, z, .103, .126, 1.29, "#7d4a39", 10);
        kit.cylinder(pierStatic, s * 2.53, .64, z, .133, .133, .10, "#c39067", 10);
        if (i < 2) {
          kit.block(pierStatic, s * 2.53, .8, z, .22, .26, .22, "#5c3940");
          const glow = kit.ball(world, s * 2.53, .82, z + .107, .078, .09, .02, "#ffe6a5", true);
          lanternGlows.push(glow);
        }
      }
    }
    kit.merge(pierStatic);

    // Вода: вершины движутся, дорогой пересчёт нормалей не требуется.
    const waterGeometry = new T.PlaneGeometry(155, 145, low ? 30 : 58, low ? 28 : 52);
    waterGeometry.rotateX(-Math.PI / 2);
    const waterMaterial = new T.MeshStandardMaterial({
      color: color("#537f98"), roughness: .51, metalness: .16, flatShading: true
    });
    const water = new T.Mesh(waterGeometry, waterMaterial);
    water.position.set(0, -.46, -55);
    world.add(water);
    const waterPositions = waterGeometry.attributes.position;
    const original = new Float32Array(waterPositions.array);
    const reflections = [];
    for (let i = 0; i < (low ? 24 : 58); i++) {
      const z = -2 - random() * 33;
      const x = 3.1 + (random() - .5) * (3 + Math.abs(z) * .44);
      const reflection = kit.ball(world, x, -.385, z,
        .08 + random() * .65, .012, .025 + random() * .052,
        i % 3 ? "#efba9a" : "#ffe1b1", true);
      reflections.push({ mesh: reflection, width: reflection.scale.x, phase: random() * 10 });
    }

    const shore = kit.group(world);
    for (let i = 0; i < 26; i++) {
      kit.ball(shore, (i - 13) * 3.4, -.6, -28 - random() * 5,
        3.8 + random() * 3, .9 + random() * 2.1, 3.5,
        i % 2 ? "#70617b" : "#665675");
    }
    for (let i = 0; i < (low ? 24 : 48); i++) {
      kit.cylinder(shore, (random() - .5) * 65, .55, -21 - random() * 6,
        .015, .18 + random() * .25, .8 + random() * 2.3,
        i % 2 ? "#4e5266" : "#535269", 6);
    }
    kit.merge(shore);

    const fireflies = [];
    if (!reduced) {
      for (let i = 0; i < (low ? 8 : 18); i++) {
        const x = (random() - .5) * 6, y = .2 + random() * 2.4, z = -3 + random() * 4;
        const fly = kit.ball(world, x, y, z, .012, .012, .012, "#ffe5a1", true);
        fireflies.push({ mesh: fly, x, y, z, phase: random() * 12 });
      }
    }

    // Отдельный остров для сцены сокращения расстояния.
    const zeroStatic = kit.group(zeroWorld);
    kit.cylinder(zeroStatic, 0, -.5, 0, 3.7, 1.5, 1.05, "#655468", 18);
    kit.cylinder(zeroStatic, 0, -.035, 0, 3.72, 3.55, .18, "#668c59", 18);
    for (let i = 0; i < 30; i++) {
      const a = i / 30 * Math.PI * 2;
      const r = 2.65 + random() * .65;
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      kit.cylinder(zeroStatic, x, .18, z, .012, .018, .38, "#477a46", 5);
      const flower = kit.peony(zeroStatic, x, .43, z, .8 + random() * .35,
        ["#a91e49", "#d73968", "#f16b91", "#ff9fb4"]);
      flower.rotation.y = random() * Math.PI;
    }
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * Math.PI * 2;
      const x = Math.cos(a) * 2.25, z = Math.sin(a) * 2.25;
      kit.cylinder(zeroStatic, x, .55, z, .035, .045, 1.1, "#5c4050", 7);
      kit.ball(zeroStatic, x, 1.12, z, .11, .14, .11, "#ffe3a1", true);
    }
    kit.merge(zeroStatic);
    const zeroStarsGeometry = new T.BufferGeometry();
    const zeroStarPositions = [];
    for (let i = 0; i < 240; i++) {
      const a = random() * Math.PI * 2, r = 18 + random() * 35;
      zeroStarPositions.push(Math.cos(a) * r, 3 + random() * 20, Math.sin(a) * r);
    }
    zeroStarsGeometry.setAttribute("position", new T.Float32BufferAttribute(zeroStarPositions, 3));
    const zeroStars = new T.Points(zeroStarsGeometry,
      new T.PointsMaterial({ color: color("#fff0cf"), size: .09, transparent: true, opacity: .85, depthWrite: false }));
    zeroWorld.add(zeroStars);

    // Пикник появляется только в своём режиме.
    const picnic = kit.group(world);
    kit.block(picnic, 0, .018, 1.25, 1.75, .025, 1.25, "#b86b78");
    for (let i = -2; i <= 2; i++) kit.block(picnic, i * .32, .034, 1.25, .035, .012, 1.25, "#f4d6bd");
    kit.block(picnic, 0, .18, 1.45, .52, .32, .38, "#a77450");
    kit.cylinder(picnic, .48, .15, 1.12, .09, .075, .22, "#f4e5d2", 12);
    kit.cylinder(picnic, -.42, .12, 1.28, .11, .09, .16, "#f4e5d2", 12);
    kit.merge(picnic);
    picnic.visible = false;

    const wardrobe = read("wardrobe", { eva: "pier", dima: "cozy" }) || {};
    let evaOutfit = kit.wardrobe.eva[wardrobe.eva] ? wardrobe.eva : "pier";
    let dimaOutfit = kit.wardrobe.dima[wardrobe.dima] ? wardrobe.dima : "cozy";
    let peonyPalette = clamp(Number(read("togetherPeonyPalette", 0)) || 0, 0, 7);
    let eva = kit.person(world, "eva", evaOutfit, peonyPalette);
    let dima = kit.person(world, "dima", dimaOutfit, peonyPalette);

    function contactShadow() {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 128;
      const ctx = canvas.getContext("2d");
      const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, "rgba(54,25,37,.43)");
      g.addColorStop(.6, "rgba(54,25,37,.20)");
      g.addColorStop(1, "rgba(54,25,37,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 128, 128);
      const texture = new T.CanvasTexture(canvas);
      const mesh = new T.Mesh(new T.PlaneGeometry(1.4, .78), new T.MeshBasicMaterial({
        map: texture, transparent: true, depthWrite: false
      }));
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.y = .014;
      world.add(mesh);
      return mesh;
    }
    const evaShadow = contactShadow();
    const dimaShadow = contactShadow();
    const zeroEvaShadow = contactShadow();
    const zeroDimaShadow = contactShadow();
    world.remove(zeroEvaShadow, zeroDimaShadow);
    zeroWorld.add(zeroEvaShadow, zeroDimaShadow);

    const distances = ["1 000 км", "750 км", "500 км", "250 км", "100 км", "10 км", "1 км", "100 м", "10 м", "1 м", "0 км"];
    let mode = "intro", modeTime = 0, stageIndex = 0, elapsed = 0, frame = 0;
    let last = performance.now(), disposed = false, messageTimer;
    let photoCount = Number(read("togetherPhotos", 0)) || 0;
    let evaX = .42, dimaX = -3.6, targetDistance = 0, viewDistance = 7;
    let swipe = null, lastHeart = 0;

    function say(text) { caption.textContent = text; }
    function notify(text) {
      message.textContent = text;
      clearTimeout(messageTimer);
      messageTimer = setTimeout(() => { message.textContent = ""; }, 2900);
    }
    function buttons(items) {
      actions.replaceChildren();
      items.forEach(([label, handler, primary]) => {
        const button = document.createElement("button");
        button.className = "e4-action" + (primary ? " e4-primary" : "");
        button.textContent = label;
        button.onclick = handler;
        actions.appendChild(button);
      });
    }
    function heartBurst(count = 6) {
      if (reduced) return;
      for (let i = 0; i < count; i++) {
        const heart = document.createElement("span");
        heart.className = "e4-floating-heart";
        heart.textContent = i % 3 ? "♡" : "♥";
        heart.style.left = 38 + random() * 24 + "%";
        heart.style.top = 34 + random() * 16 + "%";
        heart.style.setProperty("--drift", (random() - .5) * 72 + "px");
        heart.style.animationDelay = random() * .35 + "s";
        heart.style.fontSize = 15 + random() * 16 + "px";
        stage.appendChild(heart);
        heart.addEventListener("animationend", () => heart.remove(), { once: true });
      }
    }
    function changeMode(next) {
      mode = next;
      modeTime = 0;
      const zero = next === "zero" || next === "final";
      distance.hidden = !zero;
      sign.hidden = next !== "final";
      world.visible = !zero;
      zeroWorld.visible = zero;
      pierSky.visible = !zero;
      zeroSky.visible = zero;
      locationLabel.textContent = zero ? "Остров пионов" : "Тихая пристань";
      scene.fog.color.copy(color(zero ? "#55516f" : "#db9da4"));
      picnic.visible = next === "picnic";
    }
    function replacePerson(who) {
      const old = who === "eva" ? eva : dima;
      const parent = old.root.parent;
      const next = kit.person(parent, who,
        who === "eva" ? evaOutfit : dimaOutfit, peonyPalette);
      next.root.position.copy(old.root.position);
      next.root.rotation.copy(old.root.rotation);
      next.root.visible = old.root.visible;
      kit.release(old.root);
      if (who === "eva") eva = next; else dima = next;
    }
    function saveWardrobe() {
      save("wardrobe", { eva: evaOutfit, dima: dimaOutfit });
    }
    function wardrobeMenu() {
      changeMode("wardrobe");
      say("Выбери, в чём мы сегодня гуляем.");
      actions.replaceChildren();
      const wrap = document.createElement("div");
      wrap.className = "e4-wardrobe";
      ["eva", "dima"].forEach(who => {
        const section = document.createElement("section");
        const title = document.createElement("h3");
        title.textContent = who === "eva" ? "Евочка" : "Димочка";
        section.appendChild(title);
        Object.entries(outfitNames[who]).forEach(([key, label]) => {
          const button = document.createElement("button");
          button.textContent = label;
          const selected = who === "eva" ? evaOutfit === key : dimaOutfit === key;
          button.classList.toggle("selected", selected);
          button.setAttribute("aria-pressed", String(selected));
          button.onclick = () => {
            if (who === "eva") evaOutfit = key; else dimaOutfit = key;
            saveWardrobe();
            replacePerson(who);
            wardrobeMenu();
          };
          section.appendChild(button);
        });
        wrap.appendChild(section);
      });
      actions.appendChild(wrap);
      const back = document.createElement("button");
      back.className = "e4-action e4-primary";
      back.textContent = "Готово ♡";
      back.onclick = menu;
      actions.appendChild(back);
    }
    function paletteMenu() {
      changeMode("palette");
      dimaGiftForMenu();
      say("Какие пионы подарим сегодня?");
      actions.replaceChildren();
      const row = document.createElement("div");
      row.className = "e4-color-row";
      peonyColors.forEach(([hex, name], index) => {
        const button = document.createElement("button");
        button.className = "e4-color" + (index === peonyPalette ? " selected" : "");
        button.style.background = hex;
        button.title = name;
        button.setAttribute("aria-label", name);
        button.setAttribute("aria-pressed", String(index === peonyPalette));
        button.onclick = () => {
          peonyPalette = index;
          save("togetherPeonyPalette", index);
          replacePerson("dima");
          replacePerson("eva");
          paletteMenu();
        };
        row.appendChild(button);
      });
      actions.appendChild(row);
      const back = document.createElement("button");
      back.className = "e4-action e4-primary";
      back.textContent = "Подарить этот букет";
      back.onclick = gift;
      actions.appendChild(back);
      const cancel = document.createElement("button");
      cancel.className = "e4-action";
      cancel.textContent = "Назад";
      cancel.onclick = menu;
      actions.appendChild(cancel);
    }
    function dimaGiftForMenu() {
      dima.flowers.visible = true;
      dima.flowers.scale.setScalar(1);
    }

    function menu() {
      changeMode("together");
      say("Здесь мы чуть ближе друг к другу. ♡");
      buttons([
        ["Обнять", hug, true], ["Подарить пионы", paletteMenu],
        ["Погулять", walk], ["Потанцевать", dance],
        ["Пикник", picnicDate], ["Ноль километров", zero],
        ["Гардероб", wardrobeMenu], ["Сохранить фотографию", photo],
        ["Сначала", intro]
      ]);
    }
    function intro() {
      changeMode("intro");
      dimaX = -3.6;
      evaX = .42;
      say("Мне очень нравится эта твоя фотография.");
      buttons([
        ["Дальше", () => {
          changeMode("missing");
          say("Только мне кажется, на ней кое-кого не хватает.");
          buttons([["Кого же? ♡", arrival, true]]);
        }, true],
        ["Сразу к нам", menu]
      ]);
    }
    function arrival() {
      changeMode("arrival");
      say("Подожди меня одну секундочку…");
      buttons([["Пропустить", arrived]]);
    }
    function arrived() {
      changeMode("arrived");
      say("Вот. Теперь гораздо лучше. ♡");
      heartBurst(9);
      save("pierVisited", true);
      buttons([
        ["Сохранить нашу первую фотографию", photo, true],
        ["Побыть вместе", menu]
      ]);
    }
    function hug() {
      changeMode("hug");
      say("Можно я ещё немножко тебя пообнимаю?");
      save("togetherHugs", (Number(read("togetherHugs", 0)) || 0) + 1);
      heartBurst(8);
      buttons([
        ["Ещё сильнее ♡", () => { heartBurst(14); say("Всё. Теперь никуда не отпущу."); }, true],
        ["Сделать снимок", photo], ["Назад", menu]
      ]);
    }
    function gift() {
      changeMode("gift");
      say("Кажется, я опять немного переборщил с пионами.");
      buttons([
        ["Забрать букет ♡", () => {
          changeMode("received");
          heartBurst(10);
          say("Они все для тебя, Евочка. До последнего лепесточка.");
          save("togetherBouquets", (Number(read("togetherBouquets", 0)) || 0) + 1);
          buttons([["Фотография с букетом", photo, true], ["Назад", menu]]);
        }, true],
        ["Другой цвет", paletteMenu], ["Назад", menu]
      ]);
    }
    function walk() {
      changeMode("walk");
      say("Пойдём вдоль воды? Мне здесь с тобой очень спокойно.");
      buttons([["Сделать снимок", photo, true], ["Назад", menu]]);
    }
    function picnicDate() {
      changeMode("picnic");
      say("У нас есть плед, чай и целый закат. Больше ничего и не нужно.");
      save("togetherPicnics", (Number(read("togetherPicnics", 0)) || 0) + 1);
      buttons([["Сделать снимок", photo, true], ["Назад", menu]]);
    }
    function dance() {
      changeMode("dance");
      say("Потанцуешь со мной? Даже если я немножко наступаю на ноги.");
      heartBurst(6);
      buttons([["Сделать снимок", photo, true], ["Закончить танец", menu]]);
    }
    function zero() {
      changeMode("zero");
      stageIndex = 0;
      targetDistance = 0;
      evaX = 1.72;
      dimaX = -1.72;
      distance.textContent = distances[0];
      say("Проведи пальчиком по экрану. Давай станем немного ближе.");
      buttons([["Стать ближе", advance, true], ["Назад", menu]]);
    }
    function advance() {
      if (mode !== "zero") return;
      stageIndex = Math.min(stageIndex + 1, distances.length - 1);
      targetDistance = stageIndex / (distances.length - 1);
      distance.textContent = distances[stageIndex];
      if (stageIndex === 3) say("Уже гораздо лучше, правда?");
      if (stageIndex === 6) say("Ещё совсем чуть-чуть.");
      if (stageIndex === 8) say("Кажется, я уже вижу твою улыбку.");
      if (stageIndex === 9) say("Один маленький шаг.");
      if (stageIndex === distances.length - 1) finish();
    }
    function finish() {
      changeMode("final");
      distance.textContent = "0 км";
      say("Вот так мне нравится гораздо больше.");
      heartBurst(15);
      save("zeroKilometers", true);
      buttons([["Дальше", () => {
        say("Евочка, я очень хочу, чтобы однажды эти цифры стали настоящими.");
        buttons([["Дальше", () => {
          say("А пока у тебя есть маленькая планета, на которой я всегда могу тебя обнять.");
          buttons([["Сохранить открытку", photo, true], ["Вернуться к нам", menu]]);
        }, true]]);
      }, true]]);
    }

    function photo() {
      if (disposed) return;
      renderer.render(scene, camera);
      const source = renderer.domElement;
      const canvas = document.createElement("canvas");
      const targetWidth = Math.min(1800, Math.max(900, source.width));
      const pictureHeight = Math.round(targetWidth * source.height / source.width);
      const border = Math.round(targetWidth * .036);
      const footer = Math.round(targetWidth * .19);
      canvas.width = targetWidth + border * 2;
      canvas.height = pictureHeight + footer + border;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#fff5e9";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(source, border, border, targetWidth, pictureHeight);
      const centerX = canvas.width / 2, base = pictureHeight + border;
      ctx.textAlign = "center";
      ctx.fillStyle = "#841d3d";
      ctx.font = `600 ${Math.round(targetWidth * .065)}px "Cormorant Garamond", Georgia, serif`;
      const titles = {
        final: "Ноль километров ♡", hug: "Наши объятия ♡", dance: "Наш первый танец",
        received: "Пионы для Евочки", picnic: "Чай на закате", walk: "Прогулка у воды"
      };
      ctx.fillText(titles[mode] || "Димочка & Евочка", centerX, base + targetWidth * .085);
      ctx.fillStyle = "#9c6470";
      ctx.font = `500 ${Math.round(targetWidth * .023)}px "Manrope", sans-serif`;
      ctx.fillText(mode === "final" ? "ВОТ ТАК МНЕ НРАВИТСЯ ГОРАЗДО БОЛЬШЕ." :
        "E V O L A   ·   ТИХАЯ ПРИСТАНЬ   ·   23.11.2026", centerX, base + targetWidth * .143);

      canvas.toBlob(blob => {
        if (!blob) { notify("Не получилось создать снимок."); return; }
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `EVOLA-Димочка-и-Евочка-${Date.now()}.png`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 15000);
        photoCount++;
        save("togetherPhotos", photoCount);
        notify("Фотография подготовлена ♡");
        if (window.EVOLA && EVOLA.album) {
          EVOLA.album.add(blob, {
            title: titles[mode] || "Тихая пристань",
            kind: mode === "final" ? "zero" : mode,
            caption: mode === "final" ? "Здесь расстояние стало равным нулю." : "Димочка & Евочка · 23.11.2026"
          }).then(record => notify(record.volatile
            ? "PNG сохранён; снимок в альбоме до перезагрузки."
            : "Снимок уже в альбоме «Мы» ♡"))
            .catch(() => notify("PNG сохранён; альбом сейчас недоступен."));
        }
      }, "image/png");
    }

    function resize() {
      const w = Math.max(1, stage.clientWidth), h = Math.max(1, stage.clientHeight);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      const fov = T.MathUtils.degToRad(camera.fov);
      const visibleHeight = Math.max(3.55, 4.65 / camera.aspect);
      viewDistance = visibleHeight / (2 * Math.tan(fov / 2));
      camera.updateProjectionMatrix();
    }

    function tick(now) {
      if (disposed) return;
      frame = requestAnimationFrame(tick);
      if (document.hidden) { last = now; return; }
      const dt = Math.min((now - last) / 1000, .05);
      last = now;
      elapsed += dt;
      modeTime += dt;
      const t = elapsed;
      const ease = 1 - Math.exp(-dt * (reduced ? 18 : 5));
      let targetEva = .55, targetDima = -.55;
      let evaAngle = -.16, dimaAngle = .16;
      let walkAmount = 0, hugAmount = 0, dimaGift = 0, evaGift = 0;
      let danceAmount = 0, sitAmount = 0, cameraZoom = 1, evaZ = 0, dimaZ = 0;
      const zeroMode = mode === "zero" || mode === "final";
      const parent = zeroMode ? zeroWorld : world;
      if (eva.root.parent !== parent) parent.add(eva.root);
      if (dima.root.parent !== parent) parent.add(dima.root);
      eva.root.visible = true;
      dima.root.visible = !["intro", "missing", "wardrobe", "palette"].includes(mode) || mode === "palette";
      if (mode === "wardrobe") dima.root.visible = true;

      if (mode === "intro" || mode === "missing") {
        targetEva = .22; targetDima = -3.6; evaAngle = -.17; cameraZoom = 1.08;
      }
      if (mode === "arrival") {
        const progress = smooth(modeTime / (reduced ? .8 : 3.8));
        targetDima = mix(-3.4, -.55, progress);
        dimaAngle = mix(1.13, .18, smooth((progress - .66) / .34));
        evaAngle = -.36;
        walkAmount = reduced ? 0 : Math.sin(progress * Math.PI);
        dimaGift = 1;
        if (progress >= 1) arrived();
      }
      if (mode === "arrived" || mode === "gift" || mode === "palette") dimaGift = 1;
      if (mode === "gift") {
        dimaGift = 1 + smooth(modeTime / 1.2) * .65;
        targetEva = .52; targetDima = -.52; evaAngle = -.45; dimaAngle = .45;
      }
      if (mode === "received") evaGift = 1;
      if (mode === "hug" || mode === "final") {
        hugAmount = smooth(modeTime / (reduced ? .2 : 1.15));
        targetEva = .345; targetDima = -.345; evaZ = .235; dimaZ = -.235;
        evaAngle = -1.18; dimaAngle = 1.18; cameraZoom = 1.13;
        if (t - lastHeart > 3.7) { lastHeart = t; heartBurst(3); }
      }
      if (mode === "dance") {
        danceAmount = reduced ? 0 : 1;
        const angle = reduced ? 0 : t * .77;
        targetEva = Math.cos(angle) * .66; targetDima = -targetEva;
        evaZ = Math.sin(angle) * .66; dimaZ = -evaZ;
        evaAngle = -Math.PI / 2 - angle; dimaAngle = Math.PI / 2 - angle;
        lanternGlows.forEach((glow, i) => glow.scale.setScalar(1 + Math.sin(t * 3 + i) * .18));
      }
      if (mode === "walk") {
        const progress = modeTime * .32;
        targetEva = Math.sin(progress) * 1.25 + .35;
        targetDima = Math.sin(progress - .48) * 1.25 - .35;
        evaZ = Math.cos(progress) * .45;
        dimaZ = Math.cos(progress - .48) * .45;
        evaAngle = -Math.PI / 2 + Math.cos(progress) * .3;
        dimaAngle = -Math.PI / 2 + Math.cos(progress - .48) * .3;
        walkAmount = reduced ? 0 : 1;
        cameraZoom = .96;
      }
      if (mode === "picnic" || mode === "wardrobe") {
        sitAmount = mode === "picnic" ? smooth(modeTime / (reduced ? .2 : 1)) : 0;
        targetEva = .48; targetDima = -.48; evaZ = .85; dimaZ = .85;
        evaAngle = -.42; dimaAngle = .42;
      }
      if (mode === "zero") {
        const spread = mix(1.72, .355, targetDistance);
        targetEva = spread; targetDima = -spread; evaAngle = -1.08; dimaAngle = 1.08;
        walkAmount = reduced ? 0 : Math.min(Math.abs(evaX - targetEva) * 3, 1);
      }

      evaX = mix(evaX, targetEva, ease);
      dimaX = mix(dimaX, targetDima, ease);
      eva.root.position.x = evaX;
      dima.root.position.x = dimaX;
      eva.root.position.z = mix(eva.root.position.z, evaZ, ease);
      dima.root.position.z = mix(dima.root.position.z, dimaZ, ease);
      function rotateTo(current, target) {
        const delta = Math.atan2(Math.sin(target - current), Math.cos(target - current));
        return current + delta * ease;
      }
      eva.root.rotation.y = rotateTo(eva.root.rotation.y, evaAngle);
      dima.root.rotation.y = rotateTo(dima.root.rotation.y, dimaAngle);
      eva.animate(t, { walk: walkAmount, hug: hugAmount, gift: evaGift, dance: danceAmount, sit: sitAmount });
      dima.animate(t, { walk: walkAmount, hug: hugAmount, gift: dimaGift, dance: danceAmount, sit: sitAmount });

      const shadows = zeroMode ? [zeroEvaShadow, zeroDimaShadow] : [evaShadow, dimaShadow];
      shadows[0].position.x = evaX; shadows[0].position.z = eva.root.position.z;
      shadows[1].position.x = dimaX; shadows[1].position.z = dima.root.position.z;
      shadows[0].visible = shadows[1].visible = dima.root.visible;

      if (!reduced && !zeroMode) {
        for (let i = 0; i < waterPositions.count; i++) {
          const x = original[i * 3], z = original[i * 3 + 2];
          waterPositions.setY(i, Math.sin(x * .6 + t * .67) * .041 + Math.cos(z * .49 + t * .52) * .025);
        }
        waterPositions.needsUpdate = true;
        reflections.forEach(r => { r.mesh.scale.x = r.width * (.67 + Math.sin(t * 1.22 + r.phase) * .3); });
        fireflies.forEach(f => {
          f.mesh.position.set(f.x + Math.sin(t * .49 + f.phase) * .28,
            f.y + Math.sin(t * .8 + f.phase) * .16, f.z + Math.cos(t * .55 + f.phase) * .17);
          f.mesh.scale.setScalar(.009 + (1 + Math.sin(t * 1.7 + f.phase)) * .005);
        });
      }
      if (zeroMode && !reduced) {
        zeroStars.rotation.y = t * .008;
        zeroWorld.position.y = Math.sin(t * .7) * .018;
      }
      camera.zoom = mix(camera.zoom, cameraZoom, ease);
      camera.updateProjectionMatrix();
      camera.position.set(reduced ? 0 : Math.sin(t * .19) * .078, 1.39 + viewDistance * .065, viewDistance);
      camera.lookAt(0, 1.28, 0);
      renderer.render(scene, camera);
    }

    function pointerDown(event) {
      if (mode !== "zero") return;
      swipe = { id: event.pointerId, x: event.clientX, y: event.clientY };
      renderer.domElement.setPointerCapture?.(event.pointerId);
    }
    function pointerUp(event) {
      if (!swipe || event.pointerId !== swipe.id) return;
      const dx = event.clientX - swipe.x, dy = event.clientY - swipe.y;
      swipe = null;
      if (Math.hypot(dx, dy) > 27 && Math.abs(dx) > Math.abs(dy) * .45) advance();
    }
    function onKey(event) {
      if (event.key === "Escape") {
        event.preventDefault(); event.stopImmediatePropagation(); close(); return;
      }
      if (mode === "zero" && (event.key === "ArrowRight" || event.key === " ")) {
        event.preventDefault(); advance(); return;
      }
      if (event.key === "Tab") {
        const focusable = Array.from(root.querySelectorAll("button:not([disabled])"));
        const first = focusable[0], lastButton = focusable[focusable.length - 1];
        if (!first) return;
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); lastButton.focus(); }
        else if (!event.shiftKey && document.activeElement === lastButton) { event.preventDefault(); first.focus(); }
      }
    }

    const observer = window.ResizeObserver ? new ResizeObserver(resize) : null;
    if (observer) observer.observe(stage);
    else window.addEventListener("resize", resize);

    function close() {
      if (disposed) return;
      disposed = true;
      cancelAnimationFrame(frame);
      clearTimeout(messageTimer);
      if (observer) observer.disconnect();
      else window.removeEventListener("resize", resize);
      window.removeEventListener("keydown", onKey, true);
      const geometries = new Set(), materials = new Set(), textures = new Set();
      scene.traverse(object => {
        if (object.geometry) geometries.add(object.geometry);
        if (object.material) {
          const list = Array.isArray(object.material) ? object.material : [object.material];
          list.forEach(m => { materials.add(m); if (m.map) textures.add(m.map); });
        }
      });
      geometries.forEach(g => g.dispose());
      materials.forEach(m => m.dispose());
      textures.forEach(t => t.dispose());
      pierSkyTexture.dispose(); zeroSkyTexture.dispose();
      kit.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      root.remove();
      document.body.style.overflow = previousOverflow;
      active = null;
      if (previousFocus && previousFocus.isConnected) previousFocus.focus();
      window.dispatchEvent(new CustomEvent("evola:together-close"));
    }

    active = {
      close, photo,
      get mode() { return mode; },
      get metrics() { return { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures }; },
      advance: () => advance()
    };
    $(".e4-back").onclick = close;
    $(".e4-camera").onclick = photo;
    renderer.domElement.addEventListener("pointerdown", pointerDown);
    renderer.domElement.addEventListener("pointerup", pointerUp);
    renderer.domElement.addEventListener("pointercancel", () => { swipe = null; });
    window.addEventListener("keydown", onKey, true);
    window.dispatchEvent(new CustomEvent("evola:together-open"));

    if (options.mode && ["hug", "zero", "dance", "gift", "walk", "picnic"].includes(options.mode)) {
      menu();
      ({ hug, zero, dance, gift, walk, picnic: picnicDate })[options.mode]();
    } else if (read("pierVisited", false) && options.intro !== true) menu();
    else intro();
    resize();
    $(".e4-back").focus();
    frame = requestAnimationFrame(tick);
  }

  window.EvolaTogether = {
    open: openTogether,
    close() { if (active) active.close(); },
    get active() { return !!active; },
    get mode() { return active ? active.mode : null; },
    get metrics() { return active ? active.metrics : null; }
  };
})();

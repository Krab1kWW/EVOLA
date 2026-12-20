/* EVOLA — registry, world chooser and single-scene navigation. */
(() => {
  "use strict";
  if (!window.EVOLA || !window.EvolaPlanetRuntime) return;
  const el = EvolaPlanetRuntime.el;
  const worlds = [
    {
      id: "garden", audio: "petals", number: "01", title: "Пионовая оранжерея", short: "Пионы",
      eyebrow: "EVOLA · МИР ЦВЕТЕНИЯ", location: "ОРАНЖЕРЕЯ · ЛЕПЕСТКИ ВМЕСТО СПЕШКИ",
      description: "Стеклянный купол, пионы и тёплый дождь.",
      background: "#263e4b", accent: "#e8a2b4", theta: .55, phi: 1.08,
      fitWidth: 9.8, minRadius: 13.6, maxRadius: 36, lookY: .55,
      heaven: "#ffe5d2", ground: "#263d4a", keyLight: "#ffdfc7", fillLight: "#91b8d8",
      welcome: "Добро пожаловать в оранжерею. Здесь даже дождь пахнет пионами."
    },
    {
      id: "atlas", audio: "stars", number: "02", title: "Звёздный атлас", short: "Звёзды",
      eyebrow: "EVOLA · МИР ЖЕЛАНИЙ", location: "АТЛАС · СОЗВЕЗДИЕ ПОД НАЗВАНИЕМ «МЫ»",
      description: "Собери созвездие и загадай самое тёплое желание.",
      background: "#20294b", accent: "#e2c27d", theta: .48, phi: 1.06,
      fitWidth: 12.4, minRadius: 13.8, maxRadius: 42, lookY: .3, minZoom: .55,
      heaven: "#d9e2ff", ground: "#251d42", keyLight: "#ffe1b5", fillLight: "#7ea5ff", hemi: 1.15,
      welcome: "Здесь каждая звезда хранит что-то важное. Начни с той, что откликнется."
    },
    {
      id: "winter", audio: "snow", number: "03", title: "Зимний домик", short: "Зима",
      eyebrow: "EVOLA · МИР ТЕПЛА", location: "ЗИМНИЙ ДОМИК · ЧАЙ, СНЕГ И ХВОСТАТЫЕ",
      description: "Снег за окном, гирлянда и чай с корицей.",
      background: "#35445f", accent: "#f0d39d", theta: .62, phi: 1.08,
      fitWidth: 10.2, minRadius: 14.4, maxRadius: 36, lookY: 1.05,
      heaven: "#e5edff", ground: "#3b354f", keyLight: "#ffe0b5", fillLight: "#91b5ff", hemi: 1.25,
      welcome: "Сюда можно прийти просто погреться. Чайник уже почти закипел."
    }
  ];
  const byId = new Map(worlds.map(world => [world.id, world]));
  let active = null, chooser = null, opening = false, audioWeatherOriginal = null;
  const originalTitle = document.title;

  function art(id) {
    const commonStart = '<svg viewBox="0 0 320 180" aria-hidden="true"><ellipse cx="160" cy="153" rx="83" ry="12" fill="#111a3030"/>';
    const art = {
      main: '<circle cx="160" cy="91" r="62" fill="#55778d"/><path d="M99 91a61 61 0 0 1 122 0" fill="#78966f"/><path d="M104 119a62 62 0 0 0 112 0" fill="#7d405c"/><path d="m125 82 35-29 35 29v38h-70Z" fill="#f3ddbd"/><path d="m115 84 45-38 45 38" fill="none" stroke="#8d3650" stroke-width="12" stroke-linejoin="round"/><rect x="151" y="91" width="20" height="29" rx="3" fill="#8d3650"/><circle cx="105" cy="54" r="4" fill="#f5d68e"/><circle cx="220" cy="62" r="3" fill="#f5d68e"/>',
      garden: '<circle cx="160" cy="94" r="62" fill="#527c68"/><path d="M99 105a62 62 0 0 0 122 0" fill="#784253"/><path d="M113 91a47 47 0 0 1 94 0" fill="#bfe4db" fill-opacity=".28" stroke="#f3ddb5" stroke-width="4"/><path d="M160 44v47M113 91l47-47 47 47M128 66l64 50M192 66l-64 50" fill="none" stroke="#e7c68f" stroke-width="3"/><path d="M101 92h118" stroke="#f3ddb5" stroke-width="5"/><g fill="#f3a7b8"><circle cx="91" cy="120" r="10"/><circle cx="121" cy="137" r="9"/><circle cx="211" cy="130" r="11"/><circle cx="232" cy="108" r="8"/></g><g fill="#f7d88f"><circle cx="91" cy="120" r="3"/><circle cx="121" cy="137" r="3"/><circle cx="211" cy="130" r="3"/><circle cx="232" cy="108" r="3"/></g>',
      atlas: '<circle cx="160" cy="91" r="57" fill="#405b88"/><path d="M104 112a57 57 0 0 0 112 0" fill="#592f59"/><ellipse cx="160" cy="93" rx="91" ry="27" fill="none" stroke="#d8b76e" stroke-width="3" transform="rotate(-14 160 93)"/><path d="m120 105 22-39 28 22 25-35 18 52-45 14Z" fill="none" stroke="#b7a5cf" stroke-width="2"/><g fill="#fff0c9"><circle cx="120" cy="105" r="5"/><circle cx="142" cy="66" r="5"/><circle cx="170" cy="88" r="5"/><circle cx="195" cy="53" r="5"/><circle cx="213" cy="105" r="5"/><circle cx="168" cy="119" r="5"/></g><circle cx="238" cy="42" r="12" fill="#ffe8bd"/><circle cx="243" cy="38" r="11" fill="#20294b"/>',
      winter: '<circle cx="160" cy="96" r="62" fill="#d5e0e8"/><path d="M100 112a62 62 0 0 0 120 0" fill="#716581"/><path d="M119 82h84v50h-84Z" fill="#8d3650"/><path d="m106 84 54-43 54 43" fill="#63263f" stroke="#63263f" stroke-width="10" stroke-linejoin="round"/><path d="m130 57 30-16 30 16" fill="none" stroke="#fff1df" stroke-width="9" stroke-linecap="round"/><rect x="151" y="98" width="20" height="34" rx="2" fill="#4c2943"/><g fill="#ffd78a"><rect x="127" y="91" width="15" height="17"/><rect x="181" y="91" width="15" height="17"/></g><path d="M120 137h82" stroke="#f3ddbd" stroke-width="4"/><g fill="#fff1df"><circle cx="92" cy="55" r="3"/><circle cx="218" cy="70" r="3"/><circle cx="102" cy="28" r="2"/><circle cx="230" cy="30" r="2"/></g>'
    };
    return commonStart + (art[id] || art.main) + '</svg>';
  }

  function mapCard(id, current) {
    const meta = id === "main" ? {
      id: "main", number: "00", title: "Главная планета", short: "Дом",
      description: "Наш дом, озеро, пионы и все маленькие секреты."
    } : byId.get(id);
    const button = el("button", "ev-world-card");
    button.type = "button"; button.dataset.world = id;
    button.style.setProperty("--card-accent", meta.accent || "#d8b76e");
    button.setAttribute("aria-label", `${current === id ? "Текущий мир" : "Открыть"}: ${meta.title}`);
    const artwork = el("span", "ev-world-art"); artwork.innerHTML = art(id);
    const copy = el("span", "ev-world-card-copy");
    copy.append(el("small", "", `${meta.number} · ${current === id ? "ТЫ ЗДЕСЬ" : "ЛОКАЛЬНЫЙ МИР"}`), el("strong", "", meta.title), el("span", "", meta.description));
    const action = el("span", "ev-world-card-action", current === id ? "Вы здесь" : id === "main" ? "Вернуться домой" : "Открыть мир");
    action.setAttribute("aria-hidden", "true");
    button.append(artwork, copy, action);
    if (current === id) button.classList.add("current");
    button.onclick = () => selectWorld(id);
    return button;
  }

  function mapContent(current, standalone) {
    const fragment = document.createDocumentFragment();
    const header = el("header", "ev-map-header");
    const heading = el("div");
    heading.append(el("small", "", "EVOLA · ЧЕТЫРЕ МАЛЕНЬКИХ МИРА"), el("h2", "", "Куда заглянем?"));
    const close = el("button", "ev-map-close", "×"); close.type = "button"; close.setAttribute("aria-label", "Закрыть карту миров");
    close.onclick = () => standalone ? closeChooser() : closeActiveMap();
    header.append(heading, close);
    const intro = el("p", "ev-map-intro", "Один стиль, знакомые герои и никакой спешки. Прогресс каждого мира сохраняется на этом устройстве.");
    const grid = el("div", "ev-world-grid");
    ["main", ...worlds.map(world => world.id)].forEach(id => grid.appendChild(mapCard(id, current)));
    const footer = el("p", "ev-map-footer", "Потяни мир, чтобы вращать · щипок или колесо — масштаб · кнопка камеры — снимок PNG");
    fragment.append(header, intro, grid, footer); return fragment;
  }

  function closeActiveMap() {
    if (!active) return;
    const map = active.root.querySelector(".ev-world-map"); if (map) map.remove();
    const button = active.root.querySelector("[data-planet-worlds]"); if (button) button.focus();
  }
  function showActiveMap(instance) {
    if (!active || active.id !== instance.id) return;
    closeActiveMap();
    const map = el("section", "ev-world-map"); map.setAttribute("role", "dialog"); map.setAttribute("aria-modal", "true"); map.setAttribute("aria-label", "Карта миров");
    const card = el("div", "ev-world-map-card"); card.appendChild(mapContent(instance.id, false)); map.appendChild(card);
    map.addEventListener("click", event => { if (event.target === map) closeActiveMap(); });
    instance.root.appendChild(map); map.querySelector(".ev-map-close").focus();
  }

  function closeChooser(restoreFocus = true) {
    if (!chooser) return;
    const previous = chooser.previousFocus, overflow = chooser.previousOverflow;
    chooser.node.remove(); chooser = null; document.body.classList.remove("ev-chooser-open"); document.body.style.overflow = overflow;
    document.removeEventListener("keydown", chooserKey, true);
    if (restoreFocus && previous && previous.isConnected) previous.focus();
  }
  function chooserKey(event) {
    if (!chooser) return;
    if (event.key === "Escape") { event.preventDefault(); event.stopImmediatePropagation(); closeChooser(); return; }
    if (event.key !== "Tab") return;
    const nodes = [...chooser.node.querySelectorAll("button")].filter(node => node.getClientRects().length);
    const first = nodes[0], last = nodes[nodes.length - 1]; if (!first) return;
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }
  function choose() {
    if (active) { showActiveMap(active); return true; }
    if (chooser) return true;
    closeModalSafe();
    const node = el("section", "ev-world-chooser"); node.setAttribute("role", "dialog"); node.setAttribute("aria-modal", "true"); node.setAttribute("aria-label", "Выбор планеты");
    const card = el("div", "ev-world-map-card"); card.appendChild(mapContent(null, true)); node.appendChild(card);
    const previousOverflow = document.body.style.overflow;
    chooser = { node, previousFocus: document.getElementById("evWorldsButton") || document.activeElement, previousOverflow };
    document.body.appendChild(node); document.body.classList.add("ev-chooser-open"); document.body.style.overflow = "hidden";
    document.addEventListener("keydown", chooserKey, true);
    node.addEventListener("click", event => { if (event.target === node) closeChooser(); });
    node.querySelector(".ev-map-close").focus(); return true;
  }
  function closeModalSafe() { if (window.EVOLA && EVOLA.ui) EVOLA.ui.closeModal(); }

  function selectWorld(id) {
    if (id === "main") {
      if (chooser) closeChooser();
      if (active) active.close(true);
      return true;
    }
    if (chooser) closeChooser();
    return open(id);
  }

  function applyWorldAudio(meta) {
    if (!window.evoSoundtrack || !evoSoundtrack.setWeather) return;
    if (audioWeatherOriginal === null) audioWeatherOriginal = evoSoundtrack.weather || "clear";
    evoSoundtrack.setWeather(meta.audio || "clear");
  }
  function restoreWorldAudio() {
    if (audioWeatherOriginal !== null && window.evoSoundtrack && evoSoundtrack.setWeather) {
      evoSoundtrack.setWeather(audioWeatherOriginal);
    }
    audioWeatherOriginal = null;
  }

  function updateDock() {
    const button = document.getElementById("evWorldsButton");
    if (button) { button.hidden = !!active; button.setAttribute("aria-expanded", String(!!chooser)); }
  }
  function open(id) {
    const meta = byId.get(id), builder = EVOLA.worldBuilders && EVOLA.worldBuilders[id];
    if (!meta || !builder || opening) return false;
    if (active && active.id === id) { showActiveMap(active); return true; }
    opening = true;
    if (chooser) closeChooser();
    if (active) { const previous = active; active = null; previous.close(false); }
    closeModalSafe(); applyWorldAudio(meta); EVOLA.world.setSuspended(true, id);
    try {
      const instance = EvolaPlanetRuntime.create(meta, builder, {
        onWorlds: showActiveMap,
        onClosed: (closedId, resume) => {
          if (active && active.id === closedId) active = null;
          updateDock();
          if (resume) { restoreWorldAudio(); EVOLA.world.setSuspended(false); document.title = originalTitle; }
        }
      });
      active = instance; document.title = `${meta.title} — EVOLA`; instance.start(); updateDock(); opening = false;
      return true;
    } catch (error) {
      opening = false; active = null; restoreWorldAudio(); EVOLA.world.setSuspended(false); document.title = originalTitle; updateDock();
      console.error("EVOLA: не удалось открыть мир", id, error);
      EVOLA.ui.toast("Этот мир не удалось открыть. Главная планета на месте."); return false;
    }
  }
  function openRoom() {
    if (!active) { if (window.openEvolaRoom) return window.openEvolaRoom(); return false; }
    const previous = active; active = null; previous.close(false); updateDock(); closeModalSafe(); document.title = originalTitle; restoreWorldAudio();
    if (typeof window.openEvolaRoom === "function") {
      requestAnimationFrame(() => window.openEvolaRoom()); return true;
    }
    EVOLA.world.setSuspended(false); return false;
  }

  const dockButton = el("button", "ev-worlds-dock");
  dockButton.id = "evWorldsButton"; dockButton.type = "button"; dockButton.setAttribute("aria-label", "Открыть другие планеты"); dockButton.setAttribute("aria-expanded", "false");
  dockButton.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(-25 12 12)"/><circle cx="19" cy="5" r="1.5"/></svg><span>Другие миры</span><b>3</b>';
  dockButton.onclick = choose; document.body.appendChild(dockButton);

  EVOLA.worlds = {
    open, choose, openRoom,
    close: () => active ? active.close(true) : false,
    list: () => worlds.map(world => ({ id: world.id, title: world.title, description: world.description })),
    get active() { return active ? active.id : null; },
    get metrics() { return active ? active.metrics : null; },
    get choosing() { return !!chooser; }
  };
  updateDock();
})();

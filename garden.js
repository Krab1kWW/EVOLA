/* EVOLA — настоящий сад пионов. Рост рассчитывается по местному времени. */
(() => {
  "use strict";

  const DAY = 86400000;
  const FULL_GROWTH = 3 * DAY;
  const WATER_BONUS = 2 * 60 * 60000;
  const MAX_BONUS = 6 * 60 * 60000;
  const WATER_COOLDOWN = 6 * 60 * 60000;
  const HARVEST_YIELD = 7;
  const varieties = [
    { name: "Евочка", color: "#921936", petals: ["#64132d", "#b92b50", "#e26782"] },
    { name: "Нежность", color: "#f2a5b4", petals: ["#d97f96", "#f5b7c4", "#ffe0e5"] },
    { name: "Первый снег", color: "#fffaf2", petals: ["#ded9e5", "#f7f3ef", "#ffffff"] },
    { name: "Вечернее небо", color: "#a58ac5", petals: ["#75608f", "#b39bd2", "#ded0ec"] },
    { name: "Поцелуй", color: "#d73a68", petals: ["#a91e49", "#df4e73", "#ff9fb4"] },
    { name: "Рассвет", color: "#f2b398", petals: ["#d88f78", "#f5b99d", "#ffe0c7"] },
    { name: "Маленькое чудо", color: "#f5e7ca", petals: ["#d8c49e", "#f5e7ca", "#fff9ea"] },
    { name: "Димочкин любимый", color: "#921936", petals: ["#64132d", "#bd214f", "#e8bf7b"], gold: true }
  ];
  const stageNames = ["Семечко", "Росточек", "Бутон", "Цветок"];

  function freshState() {
    return { plots: [], inventory: {}, collection: {}, firstBloomSeen: false };
  }
  function sanitize(raw) {
    const state = freshState();
    if (!raw || typeof raw !== "object") return state;
    state.firstBloomSeen = raw.firstBloomSeen === true;
    if (Array.isArray(raw.plots)) {
      state.plots = raw.plots.slice(0, 12).filter(plot => plot &&
        Number.isInteger(plot.variety) && plot.variety >= 0 && plot.variety < varieties.length &&
        Number.isFinite(plot.plantedAt) && plot.plantedAt > 0).map((plot, index) => ({
          id: String(plot.id || `restored-${index}`).slice(0, 60),
          variety: plot.variety,
          plantedAt: plot.plantedAt,
          bonus: Math.max(0, Math.min(MAX_BONUS, Number(plot.bonus) || 0)),
          lastWater: Math.max(0, Number(plot.lastWater) || 0)
        }));
    }
    ["inventory", "collection"].forEach(key => {
      if (!raw[key] || typeof raw[key] !== "object" || Array.isArray(raw[key])) return;
      varieties.forEach((_, index) => {
        const value = Number(raw[key][index]);
        if (Number.isFinite(value) && value > 0) {
          state[key][index] = key === "inventory" ? Math.min(9999, Math.floor(value)) : true;
        }
      });
    });
    return state;
  }
  function load() { return sanitize(EVOLA.storage.get("garden", null)); }
  function save(state) {
    EVOLA.storage.set("garden", state);
    window.dispatchEvent(new CustomEvent("evola:garden-change"));
  }
  function growth(plot, now = Date.now()) {
    const elapsed = Math.max(0, now - plot.plantedAt) + plot.bonus;
    const ratio = Math.max(0, Math.min(1, elapsed / FULL_GROWTH));
    const stage = ratio >= 1 ? 3 : ratio >= .48 ? 2 : ratio >= .12 ? 1 : 0;
    return { ratio, stage, remaining: Math.max(0, FULL_GROWTH - elapsed) };
  }
  function formatRemaining(ms) {
    const totalMinutes = Math.ceil(ms / 60000);
    const days = Math.floor(totalMinutes / 1440);
    const hours = Math.floor((totalMinutes % 1440) / 60);
    const minutes = totalMinutes % 60;
    if (days) return `${days} д ${hours} ч`;
    if (hours) return `${hours} ч ${minutes} мин`;
    return `${Math.max(1, minutes)} мин`;
  }
  function makeId() {
    if (window.crypto && crypto.getRandomValues) {
      const values = new Uint32Array(2);
      crypto.getRandomValues(values);
      return `${values[0].toString(36)}-${values[1].toString(36)}`;
    }
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
  }

  function plant(variety) {
    const state = load();
    if (!Number.isInteger(variety) || !varieties[variety]) throw new Error("Выбери сорт пиона.");
    if (state.plots.length >= 12) throw new Error("В саду уже растут двенадцать пионов.");
    const plot = { id: makeId(), variety, plantedAt: Date.now(), bonus: 0, lastWater: 0 };
    state.plots.push(plot);
    save(state);
    return plot;
  }
  function water(id) {
    const state = load();
    const plot = state.plots.find(item => item.id === id);
    if (!plot) throw new Error("Растение не найдено.");
    const now = Date.now();
    if (plot.lastWater && now - plot.lastWater < WATER_COOLDOWN) {
      throw new Error("Пион уже напился. Можно полить ещё раз чуть позже.");
    }
    if (plot.bonus >= MAX_BONUS) throw new Error("Больше ускорить рост пока нельзя — пиону и так достаточно воды.");
    plot.bonus = Math.min(MAX_BONUS, plot.bonus + WATER_BONUS);
    plot.lastWater = now;
    save(state);
    return growth(plot, now);
  }
  function harvest(id) {
    const state = load();
    const index = state.plots.findIndex(item => item.id === id);
    if (index < 0) throw new Error("Растение не найдено.");
    const plot = state.plots[index];
    if (growth(plot).stage !== 3) throw new Error("Пион ещё не раскрылся.");
    state.plots.splice(index, 1);
    state.inventory[plot.variety] = (state.inventory[plot.variety] || 0) + HARVEST_YIELD;
    state.collection[plot.variety] = true;
    save(state);
    return { variety: plot.variety, amount: HARVEST_YIELD };
  }
  function consume(variety, amount = 1) {
    const state = load();
    const count = Math.max(1, Math.floor(Number(amount) || 1));
    const available = state.inventory[variety] || 0;
    if (available < count) return false;
    state.inventory[variety] = available - count;
    save(state);
    return true;
  }
  function inventory(variety) { return load().inventory[variety] || 0; }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function button(label, className, handler) {
    const node = el("button", className, label);
    node.type = "button";
    node.onclick = handler;
    return node;
  }
  function plantVisual(varietyIndex, stage) {
    const variety = varieties[varietyIndex];
    const visual = el("div", `garden-plant garden-stage-${stage}`);
    visual.style.setProperty("--flower", variety.color);
    visual.style.setProperty("--petal-dark", variety.petals[0]);
    visual.style.setProperty("--petal-light", variety.petals[2]);
    visual.appendChild(el("i", "garden-stem"));
    visual.appendChild(el("i", "garden-leaf garden-leaf-left"));
    visual.appendChild(el("i", "garden-leaf garden-leaf-right"));
    const bloom = el("div", "garden-bloom");
    for (let i = 0; i < 7; i++) {
      const petal = el("i", "garden-petal");
      petal.style.transform = `rotate(${i * 360 / 7}deg) translateY(-13px)`;
      bloom.appendChild(petal);
    }
    bloom.appendChild(el("b", "garden-center", variety.gold ? "✧" : ""));
    visual.appendChild(bloom);
    if (stage === 0) visual.appendChild(el("span", "garden-seed"));
    return visual;
  }

  function openHub() {
    openModal(`
      <div class="symbol">✿</div>
      <h2 id="modalTitle">Сад Евочки</h2>
      <p>Здесь можно просто получать комплименты, собирать букеты или вырастить собственные пионы.</p>
      <div class="evo-menu">
        <button id="openRealGarden" class="evo-card"><strong>♧</strong><span>Мой сад</span><small>Посадить и вырастить</small></button>
        <button id="openCompliment" class="evo-card"><strong>♡</strong><span>Сорвать пион</span><small>Маленький комплимент</small></button>
        <button id="openStudio" class="evo-card"><strong>✿</strong><span>Собрать букет</span><small>Цветы и открытка</small></button>
      </div>
      <div class="evo-section-title">Собрано на планете</div>
      <div class="evo-count">${typeof selectedFlower !== "undefined" ? selectedFlower : 0}</div>
      <div class="hand">Все цветы растут только для тебя.</div>
    `);
    document.getElementById("openRealGarden").onclick = open;
    document.getElementById("openCompliment").onclick = () => showGarden();
    document.getElementById("openStudio").onclick = () => window.openBouquetStudio();
  }

  async function open() {
    openModal(`
      <div class="symbol">♧</div>
      <h2 id="modalTitle">Мой сад пионов</h2>
      <p>Полный рост занимает три настоящих дня. Сад растёт даже когда сайт закрыт, а цветы никогда не увядают.</p>
      <div id="gardenContent"></div>
      <button type="button" id="gardenBack" class="evo-secondary">Назад в сад</button>
      <div class="hand">Смотри, какое маленькое чудо.</div>
    `);
    document.getElementById("gardenBack").onclick = openHub;
    render();
  }

  function render() {
    const content = document.getElementById("gardenContent");
    if (!content) return;
    const state = load();
    const now = Date.now();
    const firstBloom = !state.firstBloomSeen && state.plots.some(plot => growth(plot, now).stage === 3);
    if (firstBloom) {
      state.firstBloomSeen = true;
      save(state);
    }
    content.replaceChildren();

    const summary = el("div", "garden-summary");
    summary.appendChild(el("strong", "", String(state.plots.length)));
    summary.appendChild(el("span", "", "растут сейчас"));
    summary.appendChild(el("strong", "", String(Object.keys(state.collection).length)));
    summary.appendChild(el("span", "", "сортов в коллекции"));
    content.appendChild(summary);

    const plotsTitle = el("div", "evo-section-title", "Твои грядки");
    content.appendChild(plotsTitle);
    if (!state.plots.length) {
      content.appendChild(el("p", "garden-empty", "Пока здесь только земля и немного волшебства. Выбери самый первый пион ниже."));
    } else {
      const grid = el("div", "garden-grid");
      state.plots.forEach(plot => {
        const current = growth(plot, now);
        const variety = varieties[plot.variety];
        const card = el("article", "garden-card");
        card.appendChild(plantVisual(plot.variety, current.stage));
        card.appendChild(el("h3", "", variety.name));
        card.appendChild(el("div", "garden-stage-name", stageNames[current.stage]));
        const progress = el("div", "garden-progress");
        const bar = el("i");
        bar.style.width = `${Math.round(current.ratio * 100)}%`;
        progress.appendChild(bar);
        card.appendChild(progress);
        card.appendChild(el("small", "", current.stage === 3 ? "Расцвёл — можно собрать букет" :
          `До цветка: ${formatRemaining(current.remaining)}`));
        const tools = el("div", "garden-card-actions");
        if (current.stage < 3) {
          tools.appendChild(button("Полить · −2 ч", "evo-secondary", () => {
            try { water(plot.id); toast("Полито. Росточка стало немного быстрее."); render(); }
            catch (error) { toast(error.message); }
          }));
        } else {
          tools.appendChild(button(`Собрать ${HARVEST_YIELD} пионов`, "evo-secondary", () => {
            try {
              const result = harvest(plot.id);
              toast(`В корзине ${result.amount} пионов сорта «${varieties[result.variety].name}».`);
              render();
            } catch (error) { toast(error.message); }
          }));
        }
        card.appendChild(tools);
        grid.appendChild(card);
      });
      content.appendChild(grid);
    }

    content.appendChild(el("div", "evo-section-title", "Посадить новый пион"));
    const picker = el("div", "garden-variety-grid");
    varieties.forEach((variety, index) => {
      const available = inventory(index);
      const card = el("article", "garden-variety");
      const swatch = el("button", "garden-variety-swatch");
      swatch.style.background = `radial-gradient(circle at 35% 30%, ${variety.petals[2]}, ${variety.color} 70%)`;
      swatch.setAttribute("aria-label", `Посадить сорт ${variety.name}`);
      swatch.disabled = state.plots.length >= 12;
      swatch.onclick = () => {
        try { plant(index); toast(`«${variety.name}» посажен. Первые росточки уже близко.`); render(); }
        catch (error) { toast(error.message); }
      };
      card.appendChild(swatch);
      card.appendChild(el("strong", "", variety.name));
      card.appendChild(el("small", "", available ? `В корзине: ${available}` : "Новый сорт"));
      if (available > 0) {
        card.appendChild(button("В букет", "garden-use", () => {
          window.openBouquetStudio({ gardenVariety: index });
        }));
      }
      picker.appendChild(card);
    });
    content.appendChild(picker);

    content.appendChild(el("div", "evo-section-title", "Коллекция сортов"));
    const collection = el("div", "garden-collection");
    varieties.forEach((variety, index) => {
      const unlocked = !!state.collection[index];
      const item = el("div", "garden-collection-item" + (unlocked ? " unlocked" : ""));
      item.appendChild(el("i", "", unlocked ? "✿" : "?"));
      item.appendChild(el("span", "", unlocked ? variety.name : "Ещё не выращен"));
      collection.appendChild(item);
    });
    content.appendChild(collection);

    if (firstBloom) {
      message("Смотри, Евочка.",
        "Это ты вырастила. ♡\n\nМаленькое семечко три дня ждало своего часа — и вот теперь на твоей планете появился настоящий пион.",
        "✿", "Я знал, что у тебя всё получится.");
      const back = button("Вернуться к своим пионам", "primary evo-full", open);
      document.getElementById("modalContent").appendChild(back);
    }
  }

  EVOLA.garden = Object.assign(EVOLA.garden || {}, {
    open, openHub, plant, water, harvest, consume, inventory, growth,
    varieties: varieties.map((variety, index) => ({ index, name: variety.name, color: variety.color })),
    stageNames: [...stageNames],
    constants: { FULL_GROWTH, WATER_BONUS, MAX_BONUS, WATER_COOLDOWN, HARVEST_YIELD },
    getState: load
  });

  const gardenButton = document.getElementById("gardenBtn");
  if (gardenButton) gardenButton.onclick = openHub;
})();

/* EVOLA — tender letters, world mail and small replies from its inhabitants. */
(() => {
  "use strict";
  if (!window.EVOLA || EVOLA.tenderMessages) return;

  const mail = typeof letters !== "undefined" && Array.isArray(letters) ? letters : [];
  const worldNames = {
    garden: "Пионовая оранжерея",
    atlas: "Звёздный атлас",
    winter: "Зимний домик"
  };
  const pageSize = 3;
  const entries = [
    {
      id: "main-rest", world: "main", mail: true, from: "Димочка", symbol: "♡",
      title: "Разрешение на отдых", sign: "Твой Димочка ♡",
      text: `Евочка, сегодня официально разрешаю тебе ничего не заслуживать.

Не нужно быть продуктивной, весёлой или сильной, чтобы получить немного тепла. Можно просто выдохнуть, завернуться в плед и существовать на этой планете столько, сколько захочется.

Отдых не надо заработать. Он уже твой.

Я буду рядом — даже если сейчас между нами тысяча километров.`
    },
    {
      id: "main-proof", world: "main", mail: true, from: "Димочка", symbol: "✿",
      title: "Маленькое доказательство", sign: "Твой Димочка ♡",
      text: `Если бы моя нежность к тебе была пионом, здесь бы уже закончились все грядки.

Если бы она была звездой, Плюша до сих пор сидела бы на подоконнике и мурчала ей.

А если бы она была Бубликом, он бы уже принёс тебе свой любимый мяч и гордо сказал: «Вот. Это всё тебе».

К счастью, она просто есть. И тебе не нужно ничего доказывать.`
    },
    {
      id: "main-remember", world: "main", mail: true, from: "Димочка", symbol: "✧",
      title: "На случай, если ты забыла", sign: "Просто напомнить тебе ♡",
      text: `Евочка, на случай, если ты сегодня опять забыла, какая ты замечательная.

Ты не обязана быть удобной, всегда всё понимать и никого не разочаровывать.

Ты можешь ошибаться. Можешь устать. Можешь начать заново.

От этого ты не станешь менее дорогой мне.

Просто помни: тебя здесь любят без всяких условий.`
    },
    {
      id: "main-observation", world: "main", mail: true, from: "Димочка", symbol: "☁",
      title: "Маленькое наблюдение", sign: "Наблюдательный Димочка",
      text: `Я тут заметил: когда ты улыбаешься, даже обычный вечер становится чуть менее обычным.

Поэтому оставляю это наблюдение здесь. Пусть напоминает, что твою улыбку уже заметили.

И она очень хорошая.`
    },
    {
      id: "main-dog", world: "main", mail: true, from: "Бублик", symbol: "♧",
      title: "Бублик нашёл твоё место", sign: "С уважением, Бублик · лапка",
      text: `Уважаемая Евочка!

Докладываю: я проверил весь домик. Под диваном — пыль, за диваном — ещё пыль, а на твоём месте — самое тёплое одеяло.

Прошу разрешить мне ещё пять минут побыть рядом. Желательно с поглаживанием.

Плюша подтверждает. Плюша вообще всё подтверждает, потому что спит.

P.S. Димочка сказал, что я очень хороший. Я знал.`
    },
    {
      id: "main-cat", world: "main", mail: true, from: "Плюша", symbol: "☾",
      title: "Очень важное мурчание", sign: "Плюша · мур",
      text: `Евочка.

Сегодня я выбрала три самых важных места: твоё кресло, твою кровать и место прямо перед тобой, когда ты пытаешься что-то сделать.

Вывод: везде лучше, если ты рядом.

Мур.

P.S. Бублик просил передать, что он тоже так считает. Но я сказала это раньше.`
    },
    {
      id: "main-pets", world: "main", mail: true, from: "Бублик и Плюша", symbol: "♡",
      title: "Договор об обнимашках", sign: "Лапка, лапка и отпечаток носа",
      text: `Мы, Бублик и Плюша, договорились:

если Евочке грустно — один ложится рядом, вторая мурчит;

если Евочка смеётся — мы делаем вид, что это мы её рассмешили;

если Евочка занята — мы всё равно рядом, но почти не мешаем.

Договор бессрочный. Изменения только по обоюдному мурчанию.`
    },
    {
      id: "main-tuesday", world: "main", mail: true, from: "Димочка", symbol: "✉",
      title: "Для твоего обычного вторника", sign: "Без повода. Просто тебе ♡",
      text: `Это письмо не приурочено ни к празднику, ни к годовщине, ни к какому-нибудь красивому совпадению.

Просто однажды подумалось: а как хорошо, что у тебя есть такой уголок.

Здесь можно открыть конверт среди обычного дня и на минуту улыбнуться без всякой причины.

Пусть сегодняшний день будет к тебе чуть добрее, Евочка.`
    },
    {
      id: "garden-petal", world: "garden", mail: false, from: "Пион номер семь", symbol: "❀",
      title: "Записка под лепестком", sign: "Пион номер семь · очень старается",
      text: `Сегодня я нарочно раскрылся чуть шире остальных.

Вдруг ты посмотришь именно в мою сторону.

Если не посмотришь — ничего страшного. Я всё равно буду стараться быть красивым для тебя.

Такие уж у пионов дела.`
    },
    {
      id: "garden-rain", world: "garden", mail: false, from: "Бублик", symbol: "♧",
      title: "Мнение эксперта о дожде", sign: "Бублик · главный по лужам",
      text: `Я проверил оранжерейный дождь лапой.

Вывод: мокро, но терпимо.

Пионы после дождя стали ещё милее. Наверное, они просто хотели, чтобы их похвалили.

Я их похвалил. Все десять.`
    },
    {
      id: "garden-bouquet", world: "garden", mail: false, from: "Бублик и Плюша", symbol: "✿",
      title: "Про правильный букет", sign: "Два хвостатых эксперта",
      text: `Бублик считает, что в букете должен быть один пион для Евочки, один для Димочки и один, который можно случайно уронить.

Плюша считает, что букет лучше вообще не ставить в вазу, а оставить на кровати.

Мы пришли к компромиссу: пусть Евочка выберет сама. У неё всё равно лучший вкус.`
    },
    {
      id: "garden-waited", world: "garden", mail: false, from: "Димочка", symbol: "♡",
      title: "Пион, который ждал тебя", sign: "Твой Димочка ♡",
      text: `Евочка, я представляю, как ты открываешь оранжерею и говоришь: «Ну надо же, опять цветы».

А я стою где-то рядом и делаю вид, что это совершенно случайно.

На самом деле каждый пион здесь выбран отдельно для тебя. Просто некоторые из них пока не знают, какой у тебя любимый цвет.

Зато Бублик знает. Он считает любимым тот, который можно понюхать.`
    },
    {
      id: "atlas-quiet", world: "atlas", mail: false, from: "Звезда Нежности", symbol: "☆",
      title: "Тихое послание", sign: "Звезда Нежности · светит чуть ближе",
      text: `Я не умею говорить громко.

Поэтому просто светлю чуть ближе к твоему окну.

Если сегодня тяжело, посмотри на меня и вспомни: даже самое тёмное небо умеет хранить свет.`
    },
    {
      id: "atlas-wish", world: "atlas", mail: false, from: "Димочка", symbol: "☾",
      title: "Одно маленькое желание", sign: "Димочка · уже загадал",
      text: `Не обязательно желать что-то грандиозное.

Можно пожелать спокойного утра, тёплого чая и чтобы сегодня кто-нибудь обнял тебя чуть крепче.

Я уже загадал последнее. Вселенная, передавай.`
    },
    {
      id: "atlas-cat", world: "atlas", mail: false, from: "Плюша", symbol: "☾",
      title: "Астрономическое мурчание", sign: "Плюша · сбилась со счёта",
      text: `Я посчитала звёзды.

Получилось много.

Потом я посчитала ещё раз, потому что одна звезда мигнула и сбила меня со счёта.

Думаю, это была твоя. Она часто так делает.`
    },
    {
      id: "atlas-smile", world: "atlas", mail: false, from: "Димочка", symbol: "✧",
      title: "Координаты твоей улыбки", sign: "Твой Димочка · проверил дважды ♡",
      text: `Евочка, астрономы долго не могли объяснить одну звезду.

Она находится слишком близко к созвездию «Мы», светит немного теплее остальных и почему-то становится ярче, когда ты улыбаешься.

Я проверил дважды.

Похоже, это просто ты. Вселенная тоже заметила.`
    },
    {
      id: "winter-recipe", world: "winter", mail: false, from: "Димочка", symbol: "♨",
      title: "Рецепт нашего вечера", sign: "Твой Димочка ♡",
      text: `Возьми один спокойный вечер.

Добавь тёплый чай, снег за окном и что-нибудь вкусное. Не забудь плед — он должен быть именно твоим любимым.

Бублика посади рядом, Плюше оставь место на подушке.

И никаких срочных дел. Они подождут до завтра.

Приятного тебе вечера, Евочка. Я бы с удовольствием разделил его с тобой.`
    },
    {
      id: "winter-cat", world: "winter", mail: false, from: "Плюша", symbol: "☾",
      title: "Плюша выбрала место", sign: "Плюша · уже запрыгнула",
      text: `Я долго искала самое тёплое место в домике.

У камина хорошо. На окне хорошо. На твоих коленях лучше всего.

Если ты читаешь это и сидишь без меня — исправляй ситуацию. Я уже запрыгнула.`
    },
    {
      id: "winter-dog", world: "winter", mail: false, from: "Бублик", symbol: "❄",
      title: "Прогноз погоды от Бублика", sign: "Бублик · синоптик с мокрым носом",
      text: `Сегодня ожидается снег, лёгкий ветер и высокая вероятность объятий.

Я уже проверил сугроб носом. Сугроб одобрен.

Если пойдёшь гулять, возьми меня. Если не пойдёшь — тоже возьми. Я универсальный.`
    },
    {
      id: "winter-tea", world: "winter", mail: false, from: "Димочка", symbol: "♨",
      title: "Важное напоминание о чае", sign: "Димочка · специалист по уюту",
      text: `Чай с корицей становится вкуснее, если пить его не торопясь.

Это научно непроверенный, но очень надёжный факт.

Особенно если рядом есть окно, снег и кто-то, кому ты рада.`
    }
  ];

  entries.forEach(entry => {
    if (!mail.some(letter => letter.title === entry.title)) mail.push(Object.assign({}, entry));
  });

  const replies = {
    flower: [
      "Этот пион специально выбрал твой любимый оттенок. У него отличный вкус.",
      "Шёпот с грядки: «Евочка, ты сегодня особенно хорошая».",
      "Бублик уже понюхал этот пион. Плюша считает, что он от этого только хорошел.",
      "Лепесток передал: ты делаешь даже дождь теплее.",
      "Этот оттенок официально называется «Евочка улыбнулась».",
      "Пион шепнул: «Не забудь улыбнуться. Я уже начал»."
    ],
    star: [
      "Звезда мигнула два раза. На звёздном это значит: «Я рада, что ты здесь».",
      "Твой смех сегодня слышно даже между созвездиями.",
      "Одна маленькая звезда специально подвинулась ближе, чтобы ты её заметила.",
      "Вселенная передала: сегодня не обязательно светить ярко. Иногда достаточно просто быть.",
      "Созвездие «Мы» стало на одну добрую мысль красивее.",
      "Звезда Нежности шепчет: «Я сохранила тебе местечко рядом»."
    ],
    atlas: [
      "Линии соединились не просто так. Им нравится, когда ты рядом.",
      "Между звёздами обнаружено подозрительно много тепла.",
      "Созвездие одобрило твоё появление. Очень тихо, но очень искренне."
    ],
    lightsOn: [
      "Огоньки зажглись. Домик сразу вспомнил, как тебя ждать.",
      "Теперь в окнах тепло, а на улице можно оставить всю зиму.",
      "Гирлянда мигнула по-своему: «Ура, Евочка вернулась»."
    ],
    lightsOff: [
      "Огоньки отдыхают. Звёзды обещали присмотреть за домиком.",
      "Стало темнее только за окном. Внутри по-прежнему тепло.",
      "Плюша одобряет: так даже мурчание слышно лучше."
    ],
    tea: [
      "Чай с корицей готов. Плюша уже выбрала место рядом с чашкой.",
      "Димочка бы сказал: «Пей не торопясь». Бублик бы добавил: «И дай понюхать».",
      "Горячий чай, тёплый плед и никаких срочных дел. Отличный план.",
      "Чашка немного пахнет уютом. Это официальное наблюдение домика."
    ],
    teaOff: [
      "Чашка пуста, но уют никуда не делся. Можно наполнить её снова.",
      "Плюша уже дежурит рядом на случай второго чаепития."
    ],
    dog: [
      "Бублик виляет хвостом так, будто ты только что принесла его любимый мяч.",
      "Бублик официально назначает тебя главным человеком на сегодня.",
      "Ещё одно поглаживание — и Бублик торжественно уснёт у твоих ног.",
      "Бублик шепчет: «Я не прыгал на диван. Это диван прыгнул ко мне»."
    ],
    cat: [
      "Плюша мурлычет так тихо, что даже звёзды прислушались.",
      "Плюша разрешает себя погладить. Это очень большая честь.",
      "Плюша уже выбрала твоё колено самым тёплым местом на планете.",
      "Мур. По-кошачьи это длинное и очень нежное признание."
    ]
  };
  const cursors = Object.create(null);
  function pick(group) {
    const lines = replies[group] || replies.flower;
    const index = cursors[group] || 0;
    cursors[group] = index + 1;
    return lines[index % lines.length];
  }
  function reply(world, text) {
    if (world === "garden" && /^(Пион стал|Новый оттенок|Ещё один оттенок)/.test(text)) {
      const line = pick("flower");
      return text.startsWith("Пион стал") ? `${line} Оттенок сохранён.` : line;
    }
    if (world === "atlas" && text.includes("звезда уже сохранена")) return pick("star");
    if (world === "atlas" && /^(Линии созвездия|Теперь видны только звёзды)/.test(text)) return pick("atlas");
    if (world === "winter" && text.startsWith("Огоньки зажглись")) return pick("lightsOn");
    if (world === "winter" && text.startsWith("Огоньки погасли")) return pick("lightsOff");
    if (world === "winter" && text.startsWith("Чай с корицей готов")) return pick("tea");
    if (world === "winter" && text.startsWith("Чашка пуста")) return pick("teaOff");
    if (world === "winter" && text.startsWith("Бублик виляет")) return pick("dog");
    if (world === "winter" && text.startsWith("Плюша мурлычет")) return pick("cat");
    return text;
  }

  function storedIndices(key) {
    const value = EVOLA.storage.get(key, []);
    return new Set((Array.isArray(value) ? value : []).filter(index =>
      Number.isInteger(index) && index >= 0 && index < mail.length
    ));
  }
  const readItems = () => storedIndices("mailReadItems");
  const favoriteItems = () => storedIndices("favoriteLetters");
  const escapeHtml = value => String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;"
  })[character]);
  const envelopeIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/><path d="M12 20s-3-1.8-3-3.6c0-1.5 2-2 3-.8 1-1.2 3-.7 3 .8C15 18.2 12 20 12 20Z"/></svg>';
  function noteIcon(letter) {
    const symbol = letter && letter.symbol || "♡";
    const icons = {
      "♡": '<path d="M12 20S3.5 15.4 3.5 9.3A4.3 4.3 0 0 1 12 7.7a4.3 4.3 0 0 1 8.5 1.6C20.5 15.4 12 20 12 20Z"/>',
      "✿": '<circle cx="12" cy="12" r="2"/><ellipse cx="12" cy="7" rx="2.4" ry="3.2"/><ellipse cx="12" cy="17" rx="2.4" ry="3.2"/><ellipse cx="7" cy="12" rx="3.2" ry="2.4"/><ellipse cx="17" cy="12" rx="3.2" ry="2.4"/>',
      "❀": '<circle cx="12" cy="12" r="2"/><ellipse cx="12" cy="7" rx="2.4" ry="3.2"/><ellipse cx="12" cy="17" rx="2.4" ry="3.2"/><ellipse cx="7" cy="12" rx="3.2" ry="2.4"/><ellipse cx="17" cy="12" rx="3.2" ry="2.4"/>',
      "✧": '<path d="m12 3 2.8 5.8 6.2 1-4.5 4.5 1 6.2-5.5-2.8-5.5 2.8 1-6.2L3 9.8l6.2-1L12 3Z"/>',
      "☆": '<path d="m12 3 2.8 5.8 6.2 1-4.5 4.5 1 6.2-5.5-2.8-5.5 2.8 1-6.2L3 9.8l6.2-1L12 3Z"/>',
      "☾": '<path d="M20 15.2A8.5 8.5 0 0 1 8.8 4 8.5 8.5 0 1 0 20 15.2Z"/>',
      "♧": '<circle cx="7" cy="7" r="1.7"/><circle cx="12" cy="5.5" r="1.7"/><circle cx="17" cy="7" r="1.7"/><path d="M12 11c-3.5 0-6 2.2-6 4.5 0 2.3 2.4 3 4.2 2 1.2-.7 2.4-.7 3.6 0 1.8 1 4.2.3 4.2-2 0-2.3-2.5-4.5-6-4.5Z"/>',
      "♨": '<path d="M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5V9ZM16 10h2a3 3 0 0 1 0 6h-2M8 3c-1 1 1 2 0 3M12 3c-1 1 1 2 0 3"/>',
      "❄": '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9 5l3 3 3-3M9 19l3-3 3 3"/>',
      "☁": '<path d="M6 18a4 4 0 0 1-.5-8A6 6 0 0 1 17 8.5 4.8 4.8 0 0 1 18 18H6Z"/>',
      "✉": '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/>'
    };
    return `<svg class="tender-note-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round">${icons[symbol] || icons["✉"]}</svg>`;
  }
  function arrowIcon(direction) {
    return `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${direction === "next" ? "M5 12h14m-6-6 6 6-6 6" : "M19 12H5m6-6-6 6 6 6"}"/></svg>`;
  }

  let active = false, returnFocus = null, currentView = null, currentDetail = null;

  function entriesFor(world) {
    return mail.map((letter, index) => ({ letter, index })).filter(item => item.letter.world === world);
  }
  function visibleEntries(view) {
    const items = entriesFor(view.world);
    if (!view.favoritesOnly) return items;
    const favorites = favoriteItems();
    return items.filter(item => favorites.has(item.index));
  }
  function unread(world) {
    const read = readItems();
    return mail.reduce((count, letter, index) => {
      const belongs = world && world !== "main" ? letter.world === world : letter.world === "main" && letter.mail !== false;
      return count + (belongs && !read.has(index) ? 1 : 0);
    }, 0);
  }
  function updateBadges() {
    const mainBadge = document.querySelector("#mailBtn .tender-mail-count");
    if (mainBadge) {
      const count = unread("main");
      mainBadge.textContent = String(count);
      mainBadge.hidden = count === 0;
      mainBadge.setAttribute("aria-label", `Новых посланий: ${count}`);
      const mainButton = document.getElementById("mailBtn");
      if (mainButton) mainButton.setAttribute("aria-label", count ? `Письма и милые послания · непрочитанных: ${count}` : "Письма и милые послания");
    }
    document.querySelectorAll("[data-tender-world-button]").forEach(button => {
      const count = unread(button.dataset.tenderWorldButton);
      const badge = button.querySelector(".tender-world-count");
      if (!badge) return;
      badge.textContent = String(count);
      badge.hidden = count === 0;
      button.setAttribute("aria-label", `Послания мира · непрочитанных: ${count}`);
    });
  }

  function attachWorld(instance) {
    if (!instance || !instance.root || !worldNames[instance.id]) return;
    const stage = instance.root.querySelector(".ev-planet-stage");
    if (!stage || stage.querySelector("[data-tender-world-button]")) return;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "ev-planet-round tender-world-button";
    button.dataset.tenderWorldButton = instance.id;
    button.title = "Записки этого мира";
    button.innerHTML = `${envelopeIcon}<span>Послания</span><b class="tender-world-count" hidden></b>`;
    button.onclick = () => openWorld(instance.id);
    stage.appendChild(button);
    updateBadges();
  }

  function openWorld(world, page = 0, favoritesOnly = false) {
    if (!worldNames[world]) return;
    if (!active) returnFocus = document.activeElement;
    currentDetail = null;
    currentView = { world, page: Math.max(0, Number(page) || 0), favoritesOnly: !!favoritesOnly };
    renderWorldList();
  }

  function renderWorldList() {
    const view = currentView;
    if (!view) return;
    const items = visibleEntries(view);
    const pages = Math.max(1, Math.ceil(items.length / pageSize));
    view.page = Math.min(view.page, pages - 1);
    const pageItems = items.slice(view.page * pageSize, view.page * pageSize + pageSize);
    const read = readItems(), favorites = favoriteItems();
    active = true;
    document.body.classList.add("tender-modal-open");
    EVOLA.ui.openModal(`
      <div class="tender-browser" data-tender-world="${view.world}">
        <div class="symbol">${noteIcon({ symbol: "✉" })}</div>
        <div class="tender-eyebrow">ПОЧТА МАЛЕНЬКОГО МИРА</div>
        <h2 id="modalTitle">${escapeHtml(worldNames[view.world])}</h2>
        <p>Здесь остались записки для Евочки. Их писали не только люди.</p>
        <div class="tender-filters" role="group" aria-label="Разделы посланий">
          <button type="button" data-tender-filter="all" aria-pressed="${!view.favoritesOnly}">Все записки</button>
          <button type="button" data-tender-filter="favorites" aria-pressed="${view.favoritesOnly}">${noteIcon({ symbol: "☆" })}<span>Избранное</span></button>
        </div>
        <div class="tender-letter-list">
          ${pageItems.length ? pageItems.map(({ letter, index }) => `
            <button type="button" class="letter-button tender-letter-button ${read.has(index) ? "letter-read" : ""} ${favorites.has(index) ? "letter-favorite" : ""}" data-tender-index="${index}">
              <span aria-hidden="true">${noteIcon(letter)}</span>
              <strong>${escapeHtml(letter.title)}</strong>
              <small>${escapeHtml(letter.from)}${favorites.has(index) ? " · в избранном" : read.has(index) ? " · прочитано" : ""}</small>
            </button>`).join("") : `
            <div class="tender-empty"><span>${noteIcon({ symbol: "☆" })}</span><strong>Здесь пока тихо</strong><p>Открой любую записку и нажми «Добавить в избранное» — она поселится здесь.</p></div>`}
        </div>
        <div class="tender-pager" role="group" aria-label="Страницы посланий">
          <button type="button" data-tender-page="prev" aria-label="Предыдущая страница" ${view.page === 0 ? "disabled" : ""}>${arrowIcon("prev")}</button>
          <span>Страница ${view.page + 1} из ${pages}</span>
          <button type="button" data-tender-page="next" aria-label="Следующая страница" ${view.page >= pages - 1 ? "disabled" : ""}>${arrowIcon("next")}</button>
        </div>
        <button type="button" class="letter-button tender-all-mail" data-tender-all>${envelopeIcon}<span>Открыть весь конверт</span></button>
        <div class="hand">Прочитанное и избранное сохраняются на этом устройстве.</div>
      </div>
    `);

    const content = document.getElementById("modalContent");
    content.querySelectorAll("[data-tender-index]").forEach(button => {
      button.onclick = () => openLetter(Number(button.dataset.tenderIndex), view);
    });
    content.querySelectorAll("[data-tender-filter]").forEach(button => {
      button.onclick = () => openWorld(view.world, 0, button.dataset.tenderFilter === "favorites");
    });
    content.querySelectorAll("[data-tender-page]").forEach(button => {
      button.onclick = () => openWorld(view.world, view.page + (button.dataset.tenderPage === "next" ? 1 : -1), view.favoritesOnly);
    });
    const all = content.querySelector("[data-tender-all]");
    if (all) all.onclick = () => {
      active = false; currentView = null; currentDetail = null;
      document.body.classList.remove("tender-modal-open");
      if (typeof window.showLetters === "function") window.showLetters();
    };
    updateBadges();
  }

  function openLetter(index, view) {
    if (!mail[index] || typeof window.showLetter !== "function") return;
    currentView = { world: view.world, page: view.page, favoritesOnly: view.favoritesOnly };
    currentDetail = { index, view: currentView };
    active = true;
    document.body.classList.add("tender-modal-open");
    window.showLetter(index);
    // The legacy reader assigns its own back handler after emitting modal-open.
    // Reapply the world return only after that legacy function has finished.
    const back = document.getElementById("backLetter");
    if (back && currentDetail && currentDetail.index === index) {
      const view = currentDetail.view;
      back.onclick = () => openWorld(view.world, view.page, view.favoritesOnly);
    }
  }

  function enhanceDetail(index) {
    const letter = mail[index];
    const content = document.getElementById("modalContent");
    const back = document.getElementById("backLetter");
    if (!letter || !content || !back) return;
    content.classList.add("tender-detail");
    const symbol = content.querySelector(".symbol");
    if (symbol) symbol.innerHTML = noteIcon(letter);
    const hand = content.querySelector(".hand");
    if (hand && letter.sign) hand.textContent = letter.sign;
    const title = document.getElementById("modalTitle");
    if (title && letter.from && !content.querySelector(".tender-letter-origin")) {
      const origin = document.createElement("div");
      origin.className = "tender-letter-origin";
      origin.textContent = `${letter.from}${letter.world && worldNames[letter.world] ? ` · ${worldNames[letter.world]}` : ""}`;
      title.insertAdjacentElement("afterend", origin);
    }

    if (!currentDetail || currentDetail.index !== index) return;
    active = true;
    document.body.classList.add("tender-modal-open");
    const view = currentDetail.view;
    back.onclick = () => openWorld(view.world, view.page, view.favoritesOnly);
    back.innerHTML = `${arrowIcon("prev")}<span>Записки этого мира</span>`;

    const items = entriesFor(view.world);
    const position = items.findIndex(item => item.index === index);
    if (position < 0 || content.querySelector(".tender-detail-pager")) return;
    view.page = Math.floor(position / pageSize);
    const pager = document.createElement("div");
    pager.className = "tender-pager tender-detail-pager";
    pager.setAttribute("role", "group");
    pager.setAttribute("aria-label", "Соседние записки");
    pager.innerHTML = `
      <button type="button" data-tender-detail-prev aria-label="Предыдущая записка" ${position === 0 ? "disabled" : ""}>${arrowIcon("prev")}</button>
      <span>Записка ${position + 1} из ${items.length}</span>
      <button type="button" data-tender-detail-next aria-label="Следующая записка" ${position === items.length - 1 ? "disabled" : ""}>${arrowIcon("next")}</button>`;
    const favorite = document.getElementById("favoriteLetter");
    (favorite || back).before(pager);
    const previous = pager.querySelector("[data-tender-detail-prev]");
    const next = pager.querySelector("[data-tender-detail-next]");
    if (position > 0) previous.onclick = () => openLetter(items[position - 1].index, view);
    if (position < items.length - 1) next.onclick = () => openLetter(items[position + 1].index, view);
  }

  function decorateMainMail() {
    const content = document.getElementById("modalContent");
    if (!content) return;
    content.classList.add("tender-main-mail");
    const intro = content.querySelector("p");
    if (intro) intro.textContent = "Письма Димочки, записки Бублика и Плюши — всё в одном конверте.";
    const headingSymbol = content.querySelector(".symbol");
    if (headingSymbol) headingSymbol.innerHTML = noteIcon({ symbol: "✉" });
    content.querySelectorAll("[data-letter]").forEach(button => {
      const letter = mail[Number(button.dataset.letter)];
      if (!letter) return;
      if (letter.world === "main") {
        button.classList.add("tender-main-letter");
        button.setAttribute("aria-label", `${letter.title} · ${letter.from}`);
      }
      const symbol = button.querySelector("span");
      if (symbol) symbol.innerHTML = noteIcon(letter);
    });
  }

  window.addEventListener("evola:modal-open", () => {
    const content = document.getElementById("modalContent");
    if (!content) return;
    content.classList.remove("tender-detail", "tender-main-mail");
    const back = document.getElementById("backLetter");
    const title = document.getElementById("modalTitle");
    const index = back && title ? mail.findIndex(letter => letter.title === title.textContent) : -1;
    if (index >= 0) {
      enhanceDetail(index);
      return;
    }
    if (content.querySelector(".tender-browser")) {
      active = true;
      document.body.classList.add("tender-modal-open");
      return;
    }
    if (content.querySelector("[data-letter]")) {
      active = false; currentView = null; currentDetail = null; returnFocus = null;
      document.body.classList.remove("tender-modal-open");
      decorateMainMail();
      return;
    }
    active = false; currentView = null; currentDetail = null; returnFocus = null;
    document.body.classList.remove("tender-modal-open");
    content.classList.remove("tender-detail", "tender-main-mail");
  });

  window.addEventListener("evola:modal-close", () => {
    const restore = active && returnFocus && returnFocus.isConnected ? returnFocus : null;
    active = false; currentView = null; currentDetail = null; returnFocus = null;
    document.body.classList.remove("tender-modal-open");
    if (restore) restore.focus({ preventScroll: true });
    updateBadges();
  });

  document.addEventListener("keydown", event => {
    if (!active) return;
    const modal = document.getElementById("modal");
    if (!modal || !modal.classList.contains("open")) return;
    if (event.key === "Escape") {
      event.preventDefault(); event.stopImmediatePropagation();
      EVOLA.ui.closeModal();
      return;
    }
    if (event.key !== "Tab") return;
    const nodes = [...modal.querySelectorAll("button:not([disabled]),input:not([disabled]),select:not([disabled]),[href],[tabindex]:not([tabindex='-1'])")]
      .filter(node => node.getClientRects().length);
    const first = nodes[0], last = nodes[nodes.length - 1];
    if (!first) return;
    if (!modal.contains(document.activeElement)) {
      event.preventDefault(); (event.shiftKey ? last : first).focus();
    } else if (event.shiftKey && document.activeElement === first) {
      event.preventDefault(); last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault(); first.focus();
    }
  }, true);

  const mainButton = document.getElementById("mailBtn");
  if (mainButton && !mainButton.querySelector(".tender-mail-count")) {
    const badge = document.createElement("span");
    badge.className = "tender-mail-count";
    badge.hidden = true;
    mainButton.appendChild(badge);
    mainButton.setAttribute("aria-label", "Письма и милые послания");
    mainButton.title = "Письма и милые послания";
  }

  EVOLA.events.on("world-created", attachWorld);
  EVOLA.events.on("world-notify", detail => {
    if (detail && typeof detail.text === "string") detail.text = reply(detail.world, detail.text);
  });
  EVOLA.events.on("storage-change", event => {
    if (event && (event.key === "mailReadItems" || event.key === "favoriteLetters")) updateBadges();
  });

  EVOLA.tenderMessages = {
    openWorld,
    attachWorld,
    reply,
    pick,
    list: () => mail.map((letter, index) => ({ index, id: letter.id, title: letter.title, world: letter.world, from: letter.from, mail: letter.mail !== false })),
    get unread() { return unread("main"); }
  };
  updateBadges();
})();

/* EVOLA 4.0 — navigation, letters, calendar, achievements and cozy room links. */
(() => {
  "use strict";

  const $id = id => document.getElementById(id);
  const DAY = 86400000;
  const HOUR = 3600000;
  const meetingDate = new Date(2026, 10, 23, 0, 0, 0, 0);
  let calendarTimer = null;

  const icons = {
    worlds: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(-25 12 12)"/><circle cx="19" cy="5" r="1.5"/></svg>',
    map: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="m16 8-2.5 5.5L8 16l2.5-5.5L16 8Z"/></svg>',
    secret: '<svg viewBox="0 0 24 24"><path d="m12 3 2.8 5.8 6.2 1-4.5 4.5 1 6.2-5.5-2.8-5.5 2.8 1-6.2L3 9.8l6.2-1L12 3Z"/></svg>',
    album: '<svg viewBox="0 0 24 24"><path d="M5 3h13a2 2 0 0 1 2 2v16H7a3 3 0 0 1-3-3V4a1 1 0 0 1 1-1Z"/><path d="M8 3v18M11 8h5M11 12h5"/></svg>',
    settings: '<svg viewBox="0 0 24 24"><path d="M4 7h10M18 7h2M4 17h2M10 17h10M14 4v6M6 14v6"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/></svg>',
    achievement: '<svg viewBox="0 0 24 24"><path d="M8 4h8v5a4 4 0 0 1-8 0V4ZM12 13v4M8 21h8M9 17h6v4"/><path d="M8 6H4v2a4 4 0 0 0 4 4M16 6h4v2a4 4 0 0 1-4 4"/></svg>',
    flower: '<svg viewBox="0 0 24 24"><circle cx="12" cy="9" r="2"/><path d="M12 7C6 1 3 8 7 10 1 15 9 19 12 12c3 7 11 3 5-2 4-2 1-9-5-3ZM12 13v8"/></svg>',
    calendar: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18M8 14h2M14 14h2M8 17h2"/></svg>',
    room: '<svg viewBox="0 0 24 24"><path d="m3 11 9-8 9 8M5 10v11h14V10M9 21v-7h6v7"/></svg>',
    export: '<svg viewBox="0 0 24 24"><path d="M12 3v12M7 10l5 5 5-5M4 15v5h16v-5"/></svg>',
    import: '<svg viewBox="0 0 24 24"><path d="M12 16V4M7 9l5-5 5 5M4 15v5h16v-5"/></svg>'
  };

  function icon(name) {
    return `<span class="experience-icon" aria-hidden="true">${icons[name] || icons.secret}</span>`;
  }

  function moveLegacyActions() {
    const dock = document.querySelector('.dock');
    if (!dock) return;
    let legacy = $id('evolaLegacyActions');
    if (!legacy) {
      legacy = document.createElement('div');
      legacy.id = 'evolaLegacyActions';
      legacy.hidden = true;
      legacy.setAttribute('aria-hidden', 'true');
      document.body.appendChild(legacy);
    }
    ['mapBtn', 'secretBtn'].forEach(id => {
      const node = $id(id);
      if (node && node.parentElement !== legacy) legacy.appendChild(node);
    });
  }

  function selectNav(id) {
    document.querySelectorAll('.dock > button').forEach(button => {
      button.classList.toggle('selected', button.id === id);
    });
  }

  function openMore() {
    selectNav('moreBtn');
    openModal(`
      <div class="symbol">✧</div>
      <h2 id="modalTitle">Ещё немного мира</h2>
      <p>Всё важное — в одном маленьком шкафчике.</p>
      <div class="experience-menu">
        <button data-more="worlds">${icon('worlds')}<span>Другие планеты<small>Оранжерея, атлас и зимний домик</small></span></button>
        <button data-more="map">${icon('map')}<span>Карта<small>Любимое место планеты</small></span></button>
        <button data-more="secrets">${icon('secret')}<span>Секреты<small>Твои маленькие открытия</small></span></button>
        <button data-more="album">${icon('album')}<span>Альбом «Мы»<small>Фотографии и пустая рамка</small></span></button>
        <button data-more="settings">${icon('settings')}<span>Настройки<small>Графика, звук и вращение</small></span></button>
        <button data-more="achievements">${icon('achievement')}<span>Достижения<small>Твой прогресс без спешки</small></span></button>
        <button data-more="bouquet">${icon('flower')}<span>Мастерская букетов<small>Пионы и открытка</small></span></button>
        <button data-more="calendar">${icon('calendar')}<span>Наш календарь<small>23 ноября 2026 года</small></span></button>
        <button data-more="room">${icon('room')}<span>Домик<small>Чай, камин и хвостатые</small></span></button>
      </div>
      <div class="evo-section-title">Сохранения на этом устройстве</div>
      <div class="experience-storage-actions">
        <button data-more="export">${icon('export')}<span>Экспорт прогресса<small>JSON без фотографий</small></span></button>
        <button data-more="import">${icon('import')}<span>Импорт прогресса<small>С сначала создадим копию</small></span></button>
      </div>
      <input type="file" id="progressImportFile" accept="application/json,.json" hidden>
      <p class="evo-quiet">Альбом экспортируется отдельно из своего раздела. Никакие данные не отправляются на сервер.</p>
    `);

    document.querySelectorAll('[data-more]').forEach(button => {
      button.onclick = () => moreAction(button.dataset.more);
    });
    const file = $id('progressImportFile');
    file.onchange = async () => {
      const selected = file.files[0];
      if (!selected) return;
      try {
        const count = await EVOLA.storage.importProgress(selected);
        toast(`Импортировано ключей: ${count}. Создана резервная копия.`);
        setTimeout(() => location.reload(), 900);
      } catch (error) {
        toast(error.message || 'Не удалось импортировать сохранение.', 4500);
        file.value = '';
      }
    };
  }

  function moreAction(action) {
    switch (action) {
      case 'worlds':
        closeModal();
        if (EVOLA.worlds) EVOLA.worlds.choose();
        break;
      case 'map':
        closeModal();
        if ($id('mapBtn')) $id('mapBtn').click();
        break;
      case 'secrets':
        closeModal();
        if ($id('secretBtn')) $id('secretBtn').click();
        break;
      case 'album': EVOLA.album.open(); break;
      case 'settings':
        closeModal();
        if ($id('evoSettings')) $id('evoSettings').click();
        break;
      case 'achievements': openAchievements(); break;
      case 'bouquet': window.openBouquetStudio(); break;
      case 'calendar': openCalendar(); break;
      case 'room': window.openEvolaRoom(); break;
      case 'export':
        EVOLA.storage.exportProgress();
        toast('Прогресс экспортирован. Фотографии остаются в альбоме.');
        break;
      case 'import': $id('progressImportFile').click(); break;
    }
  }

  const newLetters = [
    {
      title: 'От Димочки',
      text: `Евочка, привет.

Я вообще-то хотел сделать тебе какой-нибудь небольшой милый сюрприз.

Но потом вспомнил, что ты любишь пионы.

Решил сделать сад.

Потом вспомнил, что ты любишь собачек и кошечек.

Пришлось поселить здесь Бублика и Плюшу.

Им, конечно же, понадобился домик.

А домику понадобилась целая планета.

В общем, я немного увлёкся.

Надеюсь, ты сейчас улыбаешься.

Твой Димочка ♡`
    },
    {
      title: 'Про тысячу километров',
      text: `Мне иногда очень хочется иметь какую-нибудь совершенно бесполезную суперспособность.

Например, телепортироваться ровно на тысячу километров в одну определённую сторону.

Чтобы можно было просто прийти к тебе, подарить пионы, обнять и спросить, как прошёл твой день.

Пока с телепортацией не получилось.

Поэтому держи планету.

Димочка.`
    },
    {
      title: 'О тебе',
      text: `Евочка, мне очень нравится твоя красота.

Но знаешь, что мне нравится ещё больше?

То, какая ты внутри.

Твоя нежность, доброта, забота. То, какой милой ты можешь быть.

Мне кажется, ты даже не представляешь, насколько сильно я ценю всё это в тебе.

Я правда считаю тебя своим идеалом.

Твой Димочка.`
    },
    {
      title: 'Официальная жалоба от Бублика',
      text: `Уважаемая Евочка!

Настоящим сообщаю, что Димочка уже который день ходит по планете и рассказывает, какая ты красивая, добрая и замечательная.

Мы с Плюшей всё поняли ещё с первого раза.

Просим принять меры.

Также прошу выделить дополнительные пять минут на поглаживание моего животика.

С уважением, Бублик.

P.S. Плюша отказалась подписывать документ, потому что спит.`
    },
    {
      title: 'От Плюши',
      text: `Евочка.

Я тут подумала.

Димочка, конечно, ничего такой.

Но если ты вдруг захочешь обниматься, имей в виду, что я мягче.

Мур.`
    },
    {
      title: 'Если ты сегодня устала',
      text: `Евочка, тебе не обязательно каждый день быть самой сильной, самой продуктивной и всё успевать.

Иногда можно просто завернуться в одеялко, взять что-нибудь вкусненькое и ничего не делать.

Ты всё равно останешься такой же замечательной.

А если вдруг захочется, чтобы тебя кто-нибудь обнял, загляни в раздел «Мы».

Я там недалоко.

Твой Димочка ♡`
    }
  ];

  if (typeof letters !== 'undefined' && Array.isArray(letters)) {
    newLetters.forEach(letter => {
      if (!letters.some(existing => existing.title === letter.title)) letters.push(letter);
    });
  }

  function readItems() {
    const value = EVOLA.storage.get('mailReadItems', []);
    return new Set(Array.isArray(value) ? value.filter(item => Number.isInteger(item)) : []);
  }
  function favoriteItems() {
    const value = EVOLA.storage.get('favoriteLetters', []);
    return new Set(Array.isArray(value) ? value.filter(item => Number.isInteger(item)) : []);
  }
  function storeItems(key, set) {
    EVOLA.storage.set(key, [...set].sort((a, b) => a - b));
  }

  function enhanceLetters() {
    const list = document.querySelectorAll('[data-letter]');
    if (list.length) {
      const read = readItems();
      const favorites = favoriteItems();
      list.forEach(button => {
        const index = Number(button.dataset.letter);
        button.classList.toggle('letter-read', read.has(index));
        button.classList.toggle('letter-favorite', favorites.has(index));
        const old = button.querySelector('.letter-state');
        if (old) old.remove();
        const state = document.createElement('small');
        state.className = 'letter-state';
        state.textContent = favorites.has(index) ? '★ в избранном' : read.has(index) ? 'прочитано' : '';
        button.appendChild(state);
      });

      if (!$id('favoriteFilter')) {
        const filter = document.createElement('button');
        filter.id = 'favoriteFilter';
        filter.className = 'letter-button favorite-filter';
        filter.textContent = '★ Показать только избранные';
        filter.setAttribute('aria-pressed', 'false');
        filter.onclick = () => {
          const active = filter.getAttribute('aria-pressed') !== 'true';
          filter.setAttribute('aria-pressed', String(active));
          filter.textContent = active ? '☆ Показать все письма' : '★ Показать только избранные';
          const favorite = favoriteItems();
          list.forEach(button => {
            button.hidden = active && !favorite.has(Number(button.dataset.letter));
          });
        };
        const first = list[0];
        first.parentElement.insertBefore(filter, first);
      }
      return;
    }

    const back = $id('backLetter');
    if (!back || typeof letters === 'undefined') return;
    const title = $id('modalTitle') ? $id('modalTitle').textContent : '';
    const index = letters.findIndex(letter => letter.title === title);
    if (index < 0) return;
    const read = readItems();
    read.add(index);
    storeItems('mailReadItems', read);

    if (!$id('favoriteLetter')) {
      const favorites = favoriteItems();
      const button = document.createElement('button');
      button.id = 'favoriteLetter';
      button.className = 'letter-button favorite-letter-button';
      const refresh = () => {
        const current = favoriteItems();
        button.textContent = current.has(index) ? '★ Убрать из избранного' : '☆ Добавить в избранное';
        button.setAttribute('aria-pressed', String(current.has(index)));
      };
      button.onclick = () => {
        const current = favoriteItems();
        if (current.has(index)) current.delete(index); else current.add(index);
        storeItems('favoriteLetters', current);
        refresh();
      };
      refresh();
      back.before(button);
    }
  }

  function enhanceMail() {
    const button = $id('mailBtn');
    if (!button) return;
    const previous = button.onclick;
    button.onclick = event => {
      selectNav('mailBtn');
      if (typeof previous === 'function') previous.call(button, event);
      enhanceLetters();
    };
  }

  function openCalendar() {
    clearInterval(calendarTimer);
    openModal(`
      <div class="symbol">♡</div>
      <h2 id="modalTitle">Наш календарь</h2>
      <div id="calendarCounter" class="calendar-counter" aria-live="polite"></div>
      <div class="calendar-month">Ноябрь 2026</div>
      <div class="calendar-weekdays">${['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(day => `<span>${day}</span>`).join('')}</div>
      <div id="calendarGrid" class="calendar-grid"></div>
      <button id="calendarMeeting" class="evo-secondary">23 ноября — наша дата</button>
      <div id="anniversaryNote"></div>
      <p class="evo-quiet">Время считается по календарю этого устройства. До знакомства счётчик не показывает отрицательных значений.</p>
    `);

    const grid = $id('calendarGrid');
    const firstDay = new Date(2026, 10, 1);
    const blanks = (firstDay.getDay() + 6) % 7;
    for (let i = 0; i < blanks; i++) grid.appendChild(document.createElement('span'));
    for (let day = 1; day <= 30; day++) {
      const cell = document.createElement('button');
      cell.textContent = day;
      cell.disabled = day !== 23;
      if (day === 23) {
        cell.className = 'meeting-day';
        cell.setAttribute('aria-label', '23 ноября 2026 — день знакомства');
        cell.onclick = showMeetingDate;
      }
      grid.appendChild(cell);
    }
    $id('calendarMeeting').onclick = showMeetingDate;
    updateCalendarCounter();
    calendarTimer = setInterval(updateCalendarCounter, 30000);

    const now = new Date();
    if (now.getMonth() === 10 && now.getDate() === 23) {
      const note = $id('anniversaryNote');
      const button = document.createElement('button');
      button.className = 'primary evo-full';
      button.textContent = 'Устроить наш звездопад';
      button.onclick = () => {
        EVOLA.weather.set('stars');
        closeModal();
        for (let i = 0; i < 5; i++) {
          setTimeout(() => hearts(innerWidth * (.2 + Math.random() * .6), innerHeight * (.3 + Math.random() * .35), 7), i * 300);
        }
      };
      note.appendChild(button);
    }
  }

  function updateCalendarCounter() {
    const target = $id('calendarCounter');
    if (!target) { clearInterval(calendarTimer); return; }
    const now = new Date();
    const difference = Math.max(0, now.getTime() - meetingDate.getTime());
    target.replaceChildren();
    if (now.getTime() < meetingDate.getTime()) {
      const title = document.createElement('strong');
      title.textContent = 'Этот особенный день ещё впереди.';
      const text = document.createElement('span');
      text.textContent = '23 ноября 2026 года здесь появится наш счётчик.';
      target.append(title, text);
      return;
    }
    const days = Math.floor(difference / DAY);
    const hours = Math.floor((difference % DAY) / HOUR);
    const minutes = Math.floor((difference % HOUR) / 60000);
    [[days, 'дней'], [hours, 'часов'], [minutes, 'минут']].forEach(([value, label]) => {
      const block = document.createElement('div');
      const strong = document.createElement('strong');
      strong.textContent = value;
      const span = document.createElement('span');
      span.textContent = label;
      block.append(strong, span);
      target.appendChild(block);
    });
    const caption = document.createElement('p');
    caption.textContent = 'прошло с нашего знакомства';
    target.appendChild(caption);
  }

  function showMeetingDate() {
    message('23 ноября 2026',
      'В этот день в моей жизни появилась одна очень особенная девочка.\n\nИ с тех пор даже обычные дни стали немного теплее.',
      '♡', 'Спасибо этому дню за Евочку.');
  }

  async function openAchievements() {
    const photos = EVOLA.album && EVOLA.album.list ? await EVOLA.album.list() : [];
    const garden = EVOLA.garden && EVOLA.garden.getState ? EVOLA.garden.getState() : { collection: {} };
    const secrets = EVOLA.storage.get('secrets', []);
    const values = {
      flowers: Number(EVOLA.storage.get('flowers', 0)) || 0,
      dog: Number(EVOLA.storage.get('dogPets', 0)) || 0,
      cat: Number(EVOLA.storage.get('catPets', 0)) || 0,
      hugs: Number(EVOLA.storage.get('togetherHugs', 0)) || 0,
      photos: photos.length,
      sorts: Object.keys(garden.collection || {}).length,
      secrets: Array.isArray(secrets) ? secrets.length : 0,
      zero: EVOLA.storage.get('zeroKilometers', false) === true ? 1 : 0,
      letters: readItems().size
    };
    const achievements = [
      { title: 'Первый пион', text: 'Собрать первый цветок на планете', value: values.flowers, goal: 1 },
      { title: 'Лучший друг Бублика', text: 'Погладить Бублика 5 раз', value: values.dog, goal: 5 },
      { title: 'Мур-р-р', text: 'Погладить Плюшу 5 раз', value: values.cat, goal: 5 },
      { title: 'Чуть ближе', text: 'Обняться в разделе «Мы»', value: values.hugs, goal: 1 },
      { title: 'Ноль километров', text: 'Пройти весь путь на острове пионов', value: values.zero, goal: 1 },
      { title: 'Наш альбом', text: 'Сохранить первую фотографию', value: values.photos, goal: 1 },
      { title: 'Садовница', text: 'Вырастить первый сорт пиона', value: values.sorts, goal: 1 },
      { title: 'Вся коллекция', text: 'Вырастить все 8 сортов', value: values.sorts, goal: 8 },
      { title: 'Любопытная Евочка', text: 'Найти все 9 секретов планеты', value: values.secrets, goal: 9 },
      { title: 'Хранительница писем', text: 'Прочитать 6 писем', value: values.letters, goal: 6 }
    ];
    openModal(`
      <div class="symbol">✧</div>
      <h2 id="modalTitle">Твои достижения</h2>
      <p>Никаких сроков и наказаний. Просто маленькие приятные отметки о времени, проведённом здесь.</p>
      <div class="achievements-grid">${achievements.map(item => {
        const progress = Math.max(0, Math.min(item.goal, item.value));
        const done = progress >= item.goal;
        return `<article class="achievement-card ${done ? 'done' : ''}">
          <div><strong>${item.title}</strong><span>${done ? '✓' : `${progress} / ${item.goal}`}</span></div>
          <p>${item.text}</p>
          <div class="progress"><i style="width:${progress / item.goal * 100}%"></i></div>
        </article>`;
      }).join('')}</div>
    `);
  }

  function openMood() {
    openModal(`
      <div class="symbol">♡</div>
      <h2 id="modalTitle">Как ты сегодня, Евочка?</h2>
      <p>Можно ответить честно. Здесь не нужно быть весёлой или сильной.</p>
      <div class="mood-options">
        <button data-mood="good">Всё хорошо</button>
        <button data-mood="tired">Немножко устала</button>
        <button data-mood="sad">Мне грустно</button>
        <button data-mood="miss">Я соскучилась</button>
      </div>
      <p class="evo-quiet">Твой ответ никуда не отправляется и не сохраняется.</p>
    `);
    document.querySelectorAll('[data-mood]').forEach(button => {
      button.onclick = () => moodAction(button.dataset.mood);
    });
  }

  function moodAction(mood) {
    if (mood === 'miss') {
      closeModal();
      if (window.EvolaTogether) EvolaTogether.open({ mode: 'hug', intro: true });
      return;
    }
    if (mood === 'good') {
      message('Какая хорошая новость',
        'Я очень рад за тебя, Евочка.\n\nПусть сегодняшний повод для улыбки останется с тобой подольше. А Бублик уже готов разделить твоё хорошее настроение.',
        '♡', 'Я рядом — даже на расстоянии.');
      return;
    }

    if (mood === 'sad') EVOLA.weather.set('rain');
    const originalRoom = window.__evolaOriginalRoom;
    if (typeof originalRoom === 'function') originalRoom();
    else window.openEvolaRoom();
    enhanceRoom();
    const view = document.querySelector('.room-view');
    if (view) view.classList.add('mood-evening');
    const caption = $id('roomCaption');
    if (caption) {
      caption.textContent = mood === 'sad'
        ? 'За окном тихий дождь. Камин горит, чай уже горячий, Бублик лег рядом, а Плюша заняла самое мягкое место на диване.'
        : 'Сегодня можно ничего не успевать. Чай готов, плед мягкий, а хвостатые уже устроились рядом.';
    }
    const actions = document.querySelector('.room-actions');
    if (actions && !$id('moodLetterButton')) {
      const letter = document.createElement('button');
      letter.id = 'moodLetterButton';
      letter.textContent = '♡ Письмо для тебя';
      letter.onclick = () => {
        const index = typeof letters !== 'undefined' ? letters.findIndex(item => item.title === 'Если ты сегодня устала') : -1;
        if (index >= 0 && typeof showLetter === 'function') showLetter(index);
        else message('Если ты сегодня устала', newLetters[5].text, '♡', 'Твой Димочка');
      };
      actions.appendChild(letter);
    }
  }

  function enhanceRoom() {
    const actions = document.querySelector('.room-actions');
    if (!actions) return;
    if (!$id('roomAlbumButton')) {
      const album = document.createElement('button');
      album.id = 'roomAlbumButton';
      album.textContent = '▱ Альбом';
      album.onclick = () => EVOLA.album.open();
      actions.appendChild(album);
    }
    if (!$id('roomCalendarButton')) {
      const calendar = document.createElement('button');
      calendar.id = 'roomCalendarButton';
      calendar.textContent = '23 Календарь';
      calendar.onclick = openCalendar;
      actions.appendChild(calendar);
    }
    if (!$id('roomMoodButton')) {
      const mood = document.createElement('button');
      mood.id = 'roomMoodButton';
      mood.textContent = '♡ Как ты?';
      mood.onclick = openMood;
      actions.appendChild(mood);
    }
  }

  function wrapRoom() {
    if (typeof window.openEvolaRoom !== 'function') return;
    const original = window.openEvolaRoom;
    window.__evolaOriginalRoom = original;
    window.openEvolaRoom = function () {
      original();
      enhanceRoom();
    };
  }

  function initNavigation() {
    moveLegacyActions();
    const together = $id('togetherBtn');
    if (together) together.onclick = () => {
      selectNav('togetherBtn');
      closeModal();
      if (window.EvolaTogether) EvolaTogether.open();
    };
    const more = $id('moreBtn');
    if (more) more.onclick = openMore;
    const home = $id('homeBtn');
    if (home) {
      const previous = home.onclick;
      home.onclick = event => {
        selectNav('homeBtn');
        if (typeof previous === 'function') previous.call(home, event);
      };
    }
    const garden = $id('gardenBtn');
    if (garden) {
      const previous = garden.onclick;
      garden.onclick = event => {
        selectNav('gardenBtn');
        if (typeof previous === 'function') previous.call(garden, event);
      };
    }
    enhanceMail();
    wrapRoom();
  }

  window.addEventListener('evola:modal-open', () => {
    enhanceLetters();
    if (!$id('calendarCounter')) clearInterval(calendarTimer);
  });
  window.addEventListener('evola:modal-close', () => {
    clearInterval(calendarTimer);
    document.querySelectorAll('.room-view').forEach(room => room.classList.remove('mood-evening'));
  });
  window.addEventListener('evola:together-close', () => selectNav('homeBtn'));

  initNavigation();

  EVOLA.together = window.EvolaTogether || EVOLA.together;
  EVOLA.characters = window.EvolaCharacters || EVOLA.characters;
  EVOLA.ui = Object.assign(EVOLA.ui || {}, {
    openMore, openCalendar, openAchievements, openMood,
    openAlbum: () => EVOLA.album.open(),
    openGarden: () => EVOLA.garden.openHub()
  });
})();

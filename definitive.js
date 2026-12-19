/* ============================================================
   EVOLA — DEFINITIVE EDITION
   ============================================================ */

(() => {

  'use strict';

  const options = {

    weather: 'clear',

    rotation: true,

    quality: mobile ? 'medium' : 'high',

    movement: !reduced

  };

  const oldOptions = read('definitiveOptions', null);

  if (oldOptions && typeof oldOptions === 'object') {

    Object.assign(options, oldOptions);

  }

  function persist() {

    save('definitiveOptions', options);

  }

  const weatherList = [

    {
      key: 'clear',
      icon: '☀',
      name: 'Ясно',
      text: 'Тихая атмосфера'
    },

    {
      key: 'rain',
      icon: '☂',
      name: 'Дождик',
      text: 'Уютный вечер'
    },

    {
      key: 'snow',
      icon: '❄',
      name: 'Снег',
      text: 'Зимняя сказка'
    },

    {
      key: 'petals',
      icon: '✿',
      name: 'Лепестки',
      text: 'Цветущая весна'
    },

    {
      key: 'magic',
      icon: '✧',
      name: 'Волшебство',
      text: 'Золотые искорки'
    },

    {
      key: 'stars',
      icon: '☆',
      name: 'Звездопад',
      text: 'Загадай желание'
    }

  ];

  if (!weatherList.some(w => w.key === options.weather)) {

    options.weather = 'clear';

  }

  /* ========================================================
     ИНТЕРФЕЙС
     ======================================================== */

  const controls = document.createElement('div');

  controls.className = 'evo-extra-controls';

  controls.innerHTML = `

    <button id="evoWeather"
            aria-label="Погода"
            class="glass">

      <svg viewBox="0 0 24 24">

        <path d="M7 18H18A4 4 0 0 0 18 10
                 A6 6 0 0 0 7 9
                 A4.5 4.5 0 0 0 7 18Z"/>

        <path d="M6 5 5 3M2 9H4M10 3V1"/>

      </svg>

    </button>

    <button id="evoWishes"
            aria-label="Дерево желаний"
            class="glass">

      <svg viewBox="0 0 24 24">

        <path d="M12 22V13"/>

        <path d="M12 17 8 13M12 16 16 12"/>

        <path d="M7 16A5 5 0 0 1 6 6
                 A6 6 0 0 1 18 6
                 A5 5 0 0 1 17 16"/>

      </svg>

    </button>

    <button id="evoSettings"
            aria-label="Настройки"
            class="glass">

      <svg viewBox="0 0 24 24">

        <path d="M4 6H20M4 12H20M4 18H20"/>

        <circle cx="8" cy="6" r="2.5"
                fill="#27304b"/>

        <circle cx="16" cy="12" r="2.5"
                fill="#27304b"/>

        <circle cx="10" cy="18" r="2.5"
                fill="#27304b"/>

      </svg>

    </button>

  `;

  document.body.appendChild(controls);

  $('start').addEventListener('click', () => {

    setTimeout(() => {

      controls.classList.add('visible');

    }, 650);

  });

  /* ========================================================
     ФИНАЛЬНАЯ ПАЛИТРА
     ======================================================== */

  function linear(hex) {

    return new T.Color(hex).convertSRGBToLinear();

  }

  const finalPalette = {

    '#9f3655': '#991333',

    '#b94763': '#c22c50',

    '#7e2b47': '#6b1029',

    '#a82e54': '#af103e',

    '#bf4167': '#c92251',

    '#e889a6': '#ed5b89',

    '#f5b7b0': '#ffadb3',

    '#648d6b': '#357744',

    '#719e73': '#4c914d',

    '#80a576': '#62a446',

    '#66996d': '#41864b',

    '#88ae78': '#72ad4d',

    '#507185': '#285982',

    '#d99768': '#ce7941',

    '#dc9e59': '#e08c36',

    '#ffda91': '#ffbd54'

  };

  materialCache.forEach((mat, id) => {

    const original = id.split('_')[0].toLowerCase();

    if (finalPalette[original]) {

      mat.color.copy(

        linear(finalPalette[original])

      );

      mat.needsUpdate = true;

    }

  });

  lake.traverse(obj => {

    if (

      obj.isMesh &&

      obj.geometry.type === 'BufferGeometry' &&

      obj.material &&

      obj.material.side === T.DoubleSide

    ) {

      if (obj.material.color.getHex() === 0x70acbc) {

        obj.material.color.copy(linear('#3d9fb0'));

      } else if (

        obj.material.color.getHex() === 0x5997b3

      ) {

        obj.material.color.copy(linear('#207ba6'));

      } else {

        obj.material.color.copy(linear('#91bb83'));

      }

    }

  });

  /* ========================================================
     НОВЫЕ МАТЕРИАЛЫ
     ======================================================== */

  const localMaterials = new Map();

  function evoMat(hex, emissive = false) {

    const id = hex + '_' + emissive;

    if (!localMaterials.has(id)) {

      const mat = emissive

        ? new T.MeshBasicMaterial({

            color: linear(hex)

          })

        : new T.MeshStandardMaterial({

            color: linear(hex),

            roughness: .85,

            metalness: 0,

            flatShading: true

          });

      localMaterials.set(id, mat);

    }

    return localMaterials.get(id);

  }

  function paint(obj, hex, emissive = false) {

    obj.material = evoMat(hex, emissive);

    return obj;

  }

  function eBall(p, x, y, z, w, h, d, hex, detail = 0) {

    return paint(

      ball(p, x, y, z, w, h, d, hex, detail),

      hex

    );

  }

  function eBox(p, x, y, z, w, h, d, hex) {

    return paint(

      box(p, x, y, z, w, h, d, hex),

      hex

    );

  }

  function eCylinder(
    p, x, y, z, rt, rb, h, hex, n = 8
  ) {

    return paint(

      cylinder(p, x, y, z, rt, rb, h, hex, n),

      hex

    );

  }

  /* ========================================================
     ВОЗДУШНЫЙ ШАР
     ======================================================== */

  const balloonOrbit = group(world);

  const balloon = group(balloonOrbit);

  balloon.scale.setScalar(.71);

  const balloonColors = [

    '#9e1b45',

    '#dc5577',

    '#fff0c8',

    '#bb3054',

    '#f1ad95',

    '#a41c46',

    '#ffdfb5',

    '#cf3e66',

    '#9a214a',

    '#f28d9a',

    '#fff0cd',

    '#bc3459'

  ];

  for (let i = 0; i < 12; i++) {

    const start = i * TAU / 12;

    const geometry = new T.SphereGeometry(

      1,

      4,

      10,

      start,

      TAU / 12 + .015,

      .02,

      PI * .88

    );

    const p = geometry.attributes.position;

    for (let j = 0; j < p.count; j++) {

      let x = p.getX(j);

      let y = p.getY(j);

      let z = p.getZ(j);

      const taper = y < 0

        ? 1 + y * .26

        : 1;

      x *= taper;

      z *= taper;

      p.setXYZ(

        j,

        x * .72,

        y * .88,

        z * .72

      );

    }

    geometry.computeVertexNormals();

    const segment = new T.Mesh(

      geometry,

      evoMat(balloonColors[i])

    );

    segment.position.y = 1.4;

    segment.castShadow = false;

    balloon.add(segment);

  }

  eCylinder(

    balloon,

    0, .67, 0,

    .29, .18, .16,

    '#a14c43', 12

  );

  eCylinder(

    balloon,

    0, -.015, 0,

    .255, .21, .31,

    '#ad6c3d', 8

  );

  eCylinder(

    balloon,

    0, .145, 0,

    .28, .28, .07,

    '#754732', 8

  );

  for (const side of [-1, 1]) {

    for (const depth of [-1, 1]) {

      const rope = eCylinder(

        balloon,

        side * .17,

        .4,

        depth * .17,

        .012,

        .012,

        .49,

        '#c69a65',

        5

      );

      rope.rotation.z = side * .06;

    }

  }

  eBall(

    balloon,

    0, .185, .05,

    .15, .09, .12,

    '#ffe7b1', 1

  );

  interactive(balloon, (x, y) => {

    hearts(x, y, 9);

    save('balloonFound', true);

    message(

      'Чуть ближе к тебе',

      `Иногда мне хочется, чтобы эти тысяча километров можно было преодолеть так же легко, как повернуть эту маленькую планету.

Я бы сел в этот воздушный шар, прихватил огромный букет бордовых пионов и полетел к тебе.

Интересно, насколько сильно ты бы удивилась?`,

      '✧',

      'Когда-нибудь обязательно.'

    );

  });

  /* ========================================================
     СКАМЕЙКА У ОЗЕРА
     ======================================================== */

  const bench = surface(

    planet,

    -3.66,

    3.02,

    .02

  );

  bench.rotation.y = -.58;

  bench.scale.setScalar(.69);

  for (const side of [-1, 1]) {

    for (const depth of [-1, 1]) {

      eBox(

        bench,

        side * .61,

        .24,

        depth * .23,

        .082,

        .48,

        .082,

        '#71452f'

      );

    }

    eBox(

      bench,

      side * .61,

      .7,

      -.22,

      .075,

      .77,

      .075,

      '#704532'

    );

  }

  for (let i = 0; i < 3; i++) {

    eBox(

      bench,

      0,

      .48,

      -.22 + i * .22,

      1.49,

      .085,

      .19,

      i % 2 ? '#bc8354' : '#a86a43'

    );

  }

  for (let i = 0; i < 2; i++) {

    eBox(

      bench,

      0,

      .79 + i * .22,

      -.23,

      1.51,

      .17,

      .085,

      '#b4774e'

    );

  }

  eBox(

    bench,

    -.34,

    .59,

    .015,

    .55,

    .13,

    .43,

    '#aa3053'

  );

  eBox(

    bench,

    .34,

    .59,

    .015,

    .55,

    .13,

    .43,

    '#325783'

  );

  interactive(bench, () => {

    message(

      'Место для двоих',

      `Я специально оставил здесь два места.

Можно будет посидеть возле озера, посмотреть на уточек и поговорить обо всём на свете.

А можно вообще ничего не говорить.

Мне и так будет хорошо.`,

      '♡',

      'Главное — рядом с тобой.'

    );

  });

  /* ========================================================
     ГРИБОЧКИ И МИНИ-ДЕТАЛИ
     ======================================================== */

  const mushroomSpots = [

    [-2.1, -.55],

    [-2.83, .22],

    [3.4, -.72],

    [3.15, 1.25],

    [-1.85, -2.6],

    [1.1, -2.65],

    [-3.45, 2.31]

  ];

  for (const [x, z] of mushroomSpots) {

    const g = surface(planet, x, z, .01);

    const size = rand(.62, .98);

    g.scale.setScalar(size);

    eCylinder(

      g,

      0, .105, 0,

      .06, .08, .21,

      '#ffe5be', 7

    );

    eBall(

      g,

      0, .235, 0,

      .17, .118, .17,

      '#c53444', 1
    );

    for (let i = 0; i < 4; i++) {

      const a = i * TAU / 4;

      eBall(

        g,

        Math.cos(a) * .08,

        .325,

        Math.sin(a) * .08,

        .031, .017, .031,

        '#ffedca'

      );

    }

    interactive(g, (px, py) => {

      hearts(px, py, 4);

      toast(pick([

        'Этот грибочек вырос специально для тебя.',

        'Тише! Здесь живёт маленькое лесное настроение.',

        'Ты нашла ещё один маленький секрет.',

        'Грибочек официально считает тебя очень милой.'

      ]));

    });

  }

  /* ========================================================
     ЖЁЛТЫЙ ДОЖДЕВИК БУБЛИКА
     ======================================================== */

  const raincoat = group(dog);

  eBall(

    raincoat,

    0, .405, -.095,

    .349, .269, .415,

    '#f7b82c', 1

  );

  eBall(

    raincoat,

    0, .54, .14,

    .315, .127, .29,

    '#ffd148', 1

  );

  for (const side of [-1, 1]) {

    eBox(

      raincoat,

      side * .25,

      .325,

      -.05,

      .09,

      .17,

      .47,

      '#e9a51f'

    );

  }

  raincoat.visible = options.weather === 'rain';

  /* ========================================================
     ПИКНИК
     ======================================================== */

  const picnic = surface(

    planet,

    3.95,

    -1.64,

    .065

  );

  picnic.scale.setScalar(.72);

  eBox(

    picnic,

    0, .02, 0,

    1.83, .05, 1.36,

    '#e5bfac'

  );

  for (let i = 0; i < 6; i++) {

    for (let j = 0; j < 4; j++) {

      if ((i + j) % 2 !== 0) continue;

      eBox(

        picnic,

        -.75 + i * .3,

        .052,

        -.495 + j * .33,

        .295,

        .012,

        .325,

        '#a62a4e'

      );

    }

  }

  eBox(

    picnic,

    -.39, .225, -.18,

    .61, .35, .48,

    '#b5793f'

  );

  eBox(

    picnic,

    -.39, .414, -.18,

    .63, .075, .51,

    '#d3a05e'

  );

  for (let i = 0; i < 7; i++) {

    const a = i * PI / 6;

    eBall(

      picnic,

      -.39 + Math.cos(a) * .23,

      .47 + Math.sin(a) * .24,

      -.18,

      .044, .065, .048,

      '#875734'

    );

  }

  for (const x of [.18, .57]) {

    eCylinder(

      picnic,

      x, .176, .23,

      .115, .09, .21,

      '#ffebc8', 10

    );

    eCylinder(

      picnic,

      x, .286, .23,

      .092, .092, .015,

      '#965737', 10

    );

  }

  for (let i = 0; i < 5; i++) {

    const a = i * TAU / 5;

    eBall(

      picnic,

      .42 + Math.cos(a) * .14,

      .13,

      -.22 + Math.sin(a) * .13,

      .083, .093, .084,

      '#cf2743', 1

    );

  }

  interactive(picnic, () => {

    message(

      'Наш маленький пикник',

      `Две чашки, клубника, что-нибудь вкусненькое и любимые цветы Евочки.

Я бы очень хотел однажды устроить тебе настоящий пикник.

И да, Бублика мы тоже возьмём.

Но за круассанами придётся внимательно следить.`,

      '♡',

      'Место уже выбрано.'

    );

  });

  /* ========================================================
     ДЕРЕВО ЖЕЛАНИЙ
     ======================================================== */

  const wishTree = surface(

    planet,

    -1.48,

    -4.21,

    -.04

  );

  wishTree.scale.setScalar(.82);

  eCylinder(

    wishTree,

    0, .93, 0,

    .13, .27, 1.86,

    '#835136', 8

  );

  for (const side of [-1, 1]) {

    const branch = eCylinder(

      wishTree,

      side * .31,

      1.48,

      0,

      .07,

      .12,

      1.04,

      '#835136',

      7

    );

    branch.rotation.z = -side * .62;

  }

  const crown = [

    [-.68, 1.95, 0, .66],

    [.68, 1.9, 0, .67],

    [0, 2.5, 0, .88],

    [-.27, 2.16, .47, .68],

    [.28, 2.21, -.46, .75]

  ];

  crown.forEach(([x, y, z, r], index) => {

    eBall(

      wishTree,

      x, y, z,

      r, r * .93, r,

      [

        '#d34d7b',

        '#ed719c',

        '#f48baa',

        '#ed75a2',

        '#cd4872'

      ][index],

      1

    );

  });

  const wishTags = [];

  const tags = group(wishTree);

  let wishes = read('personalWishes', []);

  if (!Array.isArray(wishes)) wishes = [];

  wishes = wishes.filter(item =>

    item &&

    typeof item.text === 'string'

  ).slice(0, 50);

  function updateWishTags() {

    while (tags.children.length) {

      tags.remove(tags.children[0]);

    }

    wishTags.length = 0;

    const count = Math.min(

      20,

      wishes.length + 4

    );

    for (let i = 0; i < count; i++) {

      const a = i * 2.39996;

      const x = Math.cos(a) * .79;

      const z = Math.sin(a) * .73;

      const y = 1.88 + (i % 4) * .14;

      const g = group(tags, x, y, z);

      eCylinder(

        g,

        0, -.12, 0,

        .007, .007, .24,

        '#e8b96e', 5

      );

      const done = wishes[i]?.done;

      eBox(

        g,

        0, -.34, 0,

        .15, .24, .025,

        done

          ? '#b8e295'
          : i % 2
            ? '#ffe3b9'
            : '#fff0d4'

      );

      eBox(

        g,

        0, -.31, .018,

        .083, .009, .007,

        '#ad5069'

      );

      wishTags.push({

        g,

        phase: i * .83

      });

    }

  }

  updateWishTags();

  function saveWishes() {

    save('personalWishes', wishes);

    updateWishTags();

  }

  function openWishes() {

    discover(7);

    openModal(`

      <div class="symbol">♧</div>

      <h2 id="modalTitle">Дерево желаний</h2>

      <p>
        Напиши что-нибудь, о чём мечтаешь.
        Каждое желание останется на этой планете.
      </p>

      <div class="evo-memory">

        Однажды увидеть твою улыбку
        не через экран.

      </div>

      <textarea
        id="newWish"
        class="evo-note"
        maxlength="220"
        placeholder="Я мечтаю о…"></textarea>

      <button id="saveWish"
              class="primary evo-full">

        Повесить желание на дерево

      </button>

      <div id="wishList"></div>

      <p class="evo-quiet">
        Желания сохраняются в этом браузере
        на твоём устройстве.
      </p>

      <div class="hand">
        Пусть всё обязательно сбудется.
      </div>

    `);

    const list = $('wishList');

    wishes.forEach((wish, index) => {

      const item = document.createElement('div');

      item.className =

        'evo-wish' + (wish.done ? ' done' : '');

      const text = document.createElement('p');

      text.textContent = wish.text;

      const actions = document.createElement('div');

      actions.className = 'evo-wish-actions';

      const fulfilled = document.createElement('button');

      fulfilled.textContent =

        wish.done

          ? '✓ Исполнилось'
          : 'Отметить исполненным';

      fulfilled.onclick = () => {

        wishes[index].done = !wishes[index].done;

        saveWishes();

        openWishes();

      };

      const remove = document.createElement('button');

      remove.textContent = 'Удалить';

      remove.onclick = () => {

        wishes.splice(index, 1);

        saveWishes();

        openWishes();

      };

      actions.append(fulfilled, remove);

      item.append(text, actions);

      list.appendChild(item);

    });

    $('saveWish').onclick = () => {

      const text = $('newWish').value.trim();

      if (!text) {

        $('newWish').focus();

        return;

      }

      if (wishes.length >= 50) {

        $('saveWish').textContent =

          'На дереве уже 50 желаний';

        return;

      }

      wishes.unshift({

        text,

        done: false,

        created: Date.now()

      });

      saveWishes();

      openWishes();

    };

  }

  interactive(wishTree, openWishes);

  $('evoWishes').onclick = openWishes;

  /* ========================================================
     ПОГОДА
     ======================================================== */

  const weatherCanvas = document.createElement('canvas');

  weatherCanvas.id = 'weatherCanvas';

  document.body.appendChild(weatherCanvas);

  const weatherContext = weatherCanvas.getContext('2d');

  let particles = [];

  function resizeWeather() {

    const ratio = Math.min(

      devicePixelRatio,

      1.5

    );

    weatherCanvas.width = innerWidth * ratio;

    weatherCanvas.height = innerHeight * ratio;

    weatherContext.setTransform(

      ratio, 0, 0, ratio, 0, 0

    );

  }

  function resetParticle(p, fresh = false) {

    p.x = Math.random() * (innerWidth + 100) - 50;

    p.y = fresh

      ? Math.random() * innerHeight
      : -15 - Math.random() * 80;

    p.size = .7 + Math.random() * 2.6;

    p.phase = Math.random() * TAU;

    p.speed = .6 + Math.random() * 1.25;

    p.alpha = .28 + Math.random() * .58;

    return p;

  }

  function buildWeather() {

    resizeWeather();

    raincoat.visible = options.weather === 'rain';

    const counts = {

      clear: 0,

      rain: 140,

      snow: 100,

      petals: 45,

      magic: 64,

      stars: 16

    };

    const density =

      options.quality === 'low'

        ? .48
        : options.quality === 'medium'
          ? .75
          : 1;

    const count = Math.floor(

      counts[options.weather] *

      density *

      (innerWidth < 700 ? .77 : 1)

    );

    particles = Array.from(

      { length: count },

      () => resetParticle({}, true)

    );

    weatherContext.clearRect(

      0, 0, innerWidth, innerHeight

    );

  }

  function drawWeather(t, dt) {

    const ctx = weatherContext;

    if (options.weather === 'clear') return;

    ctx.clearRect(

      0, 0,

      innerWidth,

      innerHeight

    );

    const speedFactor = reduced ? .22 : 1;

    for (const p of particles) {

      const step = dt * 60 * p.speed * speedFactor;

      ctx.globalAlpha = p.alpha;

      const wave = Math.sin(t * .9 + p.phase);

      switch (options.weather) {

        case 'rain':

          p.x -= step * 1.1;

          p.y += step * 6.4;

          ctx.beginPath();

          ctx.moveTo(p.x, p.y);

          ctx.lineTo(

            p.x - 2.5,

            p.y + 11

          );

          ctx.strokeStyle = '#c8e4ff';

          ctx.lineWidth = .8;

          ctx.stroke();

          break;

        case 'snow':

          p.x += wave * .55 * step;

          p.y += step * .57;

          ctx.beginPath();

          ctx.arc(

            p.x, p.y,

            p.size,

            0, TAU

          );

          ctx.fillStyle = '#fffdf8';

          ctx.fill();

          break;

        case 'petals':

          p.x += (wave + .26) * step;

          p.y += .73 * step;

          ctx.save();

          ctx.translate(p.x, p.y);

          ctx.rotate(t * .75 + p.phase);

          ctx.beginPath();

          ctx.ellipse(

            0, 0,

            p.size * 1.6,

            p.size * 2.8,

            0, 0, TAU

          );

          ctx.fillStyle =

            p.phase > PI

              ? '#ff9ebe'
              : '#f76b9a';

          ctx.fill();

          ctx.restore();

          break;

        case 'magic':

          p.y -= .28 * step;

          p.x += wave * .37 * step;

          ctx.globalAlpha =

            (.55 + .43 * Math.sin(t * 2 + p.phase)) *

            p.alpha;

          ctx.beginPath();

          ctx.arc(

            p.x, p.y,

            p.size,

            0, TAU

          );

          ctx.fillStyle = '#ffe195';

          ctx.shadowColor = '#ffc457';

          ctx.shadowBlur = 9;

          ctx.fill();

          ctx.shadowBlur = 0;

          break;

        case 'stars':

          p.x += step * 2.3;

          p.y += step * 1.32;

          const gradient = ctx.createLinearGradient(

            p.x - 34,

            p.y - 20,

            p.x,

            p.y

          );

          gradient.addColorStop(0, '#ffffff00');

          gradient.addColorStop(1, '#fff1c5');

          ctx.beginPath();

          ctx.moveTo(

            p.x - 34,

            p.y - 20

          );

          ctx.lineTo(p.x, p.y);

          ctx.strokeStyle = gradient;

          ctx.lineWidth = 1.35;

          ctx.stroke();

          break;

      }

      if (

        p.y > innerHeight + 30 ||

        p.x < -80 ||

        p.x > innerWidth + 90

      ) {

        resetParticle(p);

      }

      if (

        options.weather === 'magic' &&

        p.y < -10

      ) {

        resetParticle(p);

        p.y = innerHeight + 10;

      }

    }

    ctx.globalAlpha = 1;

  }

  buildWeather();

  addEventListener('resize', buildWeather);

  function selectWeather(key, close = true) {

    if (!weatherList.some(item => item.key === key)) return;

    options.weather = key;
    persist();
    buildWeather();

    if (close) closeModal();

    const item = weatherList.find(w => w.key === key);
    window.dispatchEvent(new CustomEvent('evola:weather-change', {
      detail: { key }
    }));
    if (window.EVOLA) {
      EVOLA.events.emit('weather-change', { key });
    }
    toast(item.name + ' · ' + item.text);

  }

  window.addEventListener('evola:weather-request', event => {
    if (event.detail && event.detail.key) {
      selectWeather(event.detail.key, false);
    }
  });

  $('evoWeather').onclick = () => {

    openModal(`

      <div class="symbol">☁</div>

      <h2 id="modalTitle">Какая сегодня погода?</h2>

      <p>
        На этой планете ты сама решаешь,
        когда пойдёт снег или наступит весна.
      </p>

      <div class="evo-menu">

        ${weatherList.map(item => `

          <button
            data-weather="${item.key}"
            class="evo-card ${
              item.key === options.weather
                ? 'chosen'
                : ''
            }">

            <strong>${item.icon}</strong>

            <span>${item.name}</span>

            <small>${item.text}</small>

          </button>

        `).join('')}

      </div>

      <div class="hand">
        Всё по твоему настроению.
      </div>

    `);

    document.querySelectorAll('[data-weather]')
      .forEach(button => {

        button.onclick = () => {
          selectWeather(button.dataset.weather);
        };

      });

  };

  /* ========================================================
     БУКЕТЫ
     ======================================================== */

  $('gardenBtn').onclick = () => {

    openModal(`

      <div class="symbol">✿</div>

      <h2 id="modalTitle">Сад Евочки</h2>

      <p>
        Здесь всегда цветут твои любимые пионы.
        И каждый из них приготовил для тебя
        что-нибудь приятное.
      </p>

      <div class="evo-menu">

        <button id="openCompliment"
                class="evo-card">

          <strong>♡</strong>

          <span>Сорвать пион</span>

          <small>Маленький комплимент</small>

        </button>

        <button id="openStudio"
                class="evo-card">

          <strong>✿</strong>

          <span>Собрать букет</span>

          <small>Цветы и открытка</small>

        </button>

      </div>

      <div class="evo-section-title">
        Собрано пионов
      </div>

      <div class="evo-count">

        ${selectedFlower}

      </div>

      <div class="hand">
        Все до одного — для тебя.
      </div>

    `);

    $('openCompliment').onclick = showGarden;

    $('openStudio').onclick =

      window.openBouquetStudio;

  };

  /* ========================================================
     НАСТРОЙКИ
     ======================================================== */

  function applyQuality() {

    const low = options.quality === 'low';

    const medium = options.quality === 'medium';

    const ratio = low

      ? 1
      : medium
        ? 1.45
        : 2;

    renderer.setPixelRatio(

      Math.min(devicePixelRatio, ratio)

    );

    renderer.setSize(innerWidth, innerHeight);

    renderer.shadowMap.enabled = !low;

    key.castShadow = !low;

    const size = medium ? 1024 : 2048;

    if (key.shadow.mapSize.x !== size) {

      key.shadow.mapSize.set(size, size);

      if (key.shadow.map) {

        key.shadow.map.dispose();

        key.shadow.map = null;

      }

    }

    scene.traverse(obj => {

      if (!obj.material) return;

      const materials = Array.isArray(obj.material)

        ? obj.material
        : [obj.material];

      materials.forEach(mat => {

        mat.needsUpdate = true;

      });

    });

    buildWeather();

    window.dispatchEvent(new CustomEvent('evola:quality-change', {
      detail: { quality: options.quality }
    }));

  }

  window.addEventListener('evola:adaptive-quality', event => {
    const rank = { low: 0, medium: 1, high: 2 };
    const suggested = event.detail && event.detail.quality;
    if (!Object.prototype.hasOwnProperty.call(rank, suggested)) return;
    if (rank[suggested] < rank[options.quality]) {
      options.quality = suggested;
      persist();
      applyQuality();
    }
  });

  function openSettings() {

    openModal(`

      <div class="symbol">✧</div>

      <h2 id="modalTitle">Настройки мира</h2>

      <div class="evo-row">

        <div>

          <h4>Вращение планеты</h4>

          <small>
            Когда ты просто наблюдаешь
          </small>

        </div>

        <button id="toggleRotation"
                role="switch"
                aria-checked="${options.rotation}"
                class="evo-toggle ${
                  options.rotation ? 'active' : ''
                }">
        </button>

      </div>

      <div class="evo-row">

        <div>

          <h4>Прогулки Бублика</h4>

          <small>
            Позволить щенку исследовать мир
          </small>

        </div>

        <button id="toggleMovement"
                role="switch"
                aria-checked="${options.movement}"
                class="evo-toggle ${
                  options.movement ? 'active' : ''
                }">
        </button>

      </div>

      <div class="evo-section-title">

        Качество графики

      </div>

      <div class="evo-segment">

        ${[

          ['low', 'Экономия'],

          ['medium', 'Баланс'],

          ['high', 'Максимум']

        ].map(([key, text]) => `

          <button
            data-quality="${key}"
            class="${
              options.quality === key
                ? 'active'
                : ''
            }">

            ${text}

          </button>

        `).join('')}

      </div>

      <p class="evo-quiet">

        Если планета работает медленно,
        выбери режим «Баланс» или «Экономия».

      </p>

      <button id="evoStory"
              class="evo-secondary">

        Почему появилась эта планета?

      </button>

      <button id="evoReplay"
              class="evo-secondary">

        Посмотреть начало ещё раз

      </button>

      <div class="hand">

        EVOLA · Для Евочки ♡

      </div>

    `);

    $('toggleRotation').onclick = () => {

      options.rotation = !options.rotation;

      persist();

      openSettings();

    };

    $('toggleMovement').onclick = () => {

      options.movement = !options.movement;

      persist();

      openSettings();

    };

    document.querySelectorAll('[data-quality]')
      .forEach(button => {

        button.onclick = () => {

          options.quality = button.dataset.quality;

          persist();

          applyQuality();

          openSettings();

        };

      });

    $('evoStory').onclick = () => {

      message(

        'Почему появилась эта планета?',

        `Наверное, потому что мне очень хотелось сделать тебе приятно.

Не на день рождения.
Не на праздник.
Не по какому-то особенному поводу.

А просто так.

Я подумал, что раз между нами сейчас тысяча километров, то почему бы не создать маленький мир, в который ты сможешь заглянуть в любой момент.

Здесь есть всё, что, как мне кажется, тебе понравится.

Пионы, уютный домик, щенок, кошечка и немножко волшебства.

А ещё здесь очень много мыслей о тебе.`,

        '♡',

        'Надеюсь, ты улыбаешься.'

      );

    };

    $('evoReplay').onclick = () => {

      location.reload();

    };

  }

  $('evoSettings').onclick = openSettings;

  applyQuality();

  addEventListener('resize', () => {

    const limit = options.quality === 'low'

      ? 1
      : options.quality === 'medium'
        ? 1.45
        : 2;

    renderer.setPixelRatio(

      Math.min(devicePixelRatio, limit)

    );

  });

  /* ========================================================
     ПРОГУЛКИ БУБЛИКА
     ======================================================== */

  const dogPath = [

    [.53, 3.01],

    [.79, 2.68],

    [.77, 2.22],

    [.47, 2.08],

    [.08, 2.26],

    [-.15, 2.75],

    [-.08, 3.26],

    [.25, 3.58],

    [.75, 3.49],

    [.91, 3.14],

    [.53, 3.01]

  ];

  const dogTemp = new T.Vector3();

  const normal = new T.Vector3();

  const dogQuaternion = new T.Quaternion();

  let dogStage = 0;

  let dogProgress = 0;

  let dogPause = 7;

  let dogAngle = -.18;

  let dogWalking = false;

  function positionOnSphere(g, x, z, height) {

    const d = Math.hypot(x, z);

    if (d < .001) {

      normal.set(0, 1, 0);

    } else {

      const a = d / R;

      normal.set(

        Math.sin(a) * x / d,

        Math.cos(a),

        Math.sin(a) * z / d

      );

    }

    dogTemp.copy(normal).multiplyScalar(

      R + height

    );

    g.position.copy(dogTemp);

    dogQuaternion.setFromUnitVectors(

      up,

      normal

    );

    g.quaternion.copy(dogQuaternion);

  }

  function animateDog(t, dt) {

    if (

      !started ||

      !options.movement ||

      reduced ||

      $('modal').classList.contains('open') ||

      (petTime > 0 && t - petTime < 3)

    ) {

      dogWalking = false;

      return;

    }

    if (dogPause > 0) {

      dogPause -= dt;

      dogWalking = false;

      dogAngle += (-.18 - dogAngle) * dt * 2.4;

      dog.rotation.y = dogAngle;

      return;

    }

    dogWalking = true;

    const a = dogPath[dogStage];

    const b = dogPath[dogStage + 1];

    const length = Math.max(

      .15,

      Math.hypot(

        b[0] - a[0],

        b[1] - a[1]

      )

    );

    dogProgress += dt * .47 / length;

    const p = Math.min(1, dogProgress);

    const x = a[0] + (b[0] - a[0]) * p;

    const z = a[1] + (b[1] - a[1]) * p;

    positionOnSphere(

      dogAnchor,

      x,

      z,

      .04

    );

    const facing = Math.atan2(

      b[0] - a[0],

      b[1] - a[1]

    );

    const difference = Math.atan2(

      Math.sin(facing - dogAngle),

      Math.cos(facing - dogAngle)

    );

    dogAngle += difference * Math.min(1, dt * 7);

    dog.rotation.y = dogAngle;

    dog.position.y +=

      Math.abs(Math.sin(t * 8)) * .045;

    dogHead.rotation.x =

      Math.sin(t * 6) * .055;

    dogLegs.forEach((leg, i) => {

      leg.rotation.x =

        Math.sin(

          t * 9 + (i === 0 || i === 3 ? 0 : PI)

        ) * .47;

    });

    if (dogProgress >= 1) {

      dogStage++;

      dogProgress = 0;

      if (dogStage >= dogPath.length - 1) {

        dogStage = 0;

        dogPause = 8 + Math.random() * 8;

      } else if (Math.random() < .22) {

        dogPause = 1.7 + Math.random() * 2;

      }

    }

  }

  const previousDogAction = dogAnchor.userData.action;

  dogAnchor.userData.action = (x, y) => {

    dogPause = 4;

    dogAngle = -.15;

    dog.rotation.y = -.15;

    dogHead.rotation.x = 0;

    previousDogAction(x, y);

  };

  /* ========================================================
     ДОПОЛНИТЕЛЬНЫЕ КОМПЛИМЕНТЫ
     ======================================================== */

  compliments.push(

    'Ты из тех людей, после разговора с которыми становится теплее.',

    'Как же мне хочется иногда просто пройтись с тобой за ручку.',

    'Мне нравится, что ты умеешь заботиться о других.',

    'Для самой красивой девочки этой маленькой вселенной.',

    'Я бы собрал для тебя все пионы на свете. Но начал с этих.',

    'Просто маленькое напоминание о том, насколько ты чудесная.',

    'Если бы можно было выбрать, с кем познакомиться 23 ноября, я бы снова выбрал тебя.',

    'Даже этот цветочек немного смущается рядом с тобой.',

    'Пожалуйста, береги себя. Ты очень дорогой мне человек.',

    'С тобой даже тысяча километров кажется чуть меньше.',

    'Ты — моя любимая причина учиться делать красивые сайты.',

    'Бублик сказал, что ты прекрасна. Я с ним полностью согласен.',

    'Официальное заключение Плюши: Евочка заслуживает миллион обнимашек.',

    'Ты очень красивая. На всякий случай напомню ещё раз.',

    'Мне очень нравится твоё имя. Особенно когда я говорю «Евочка».',

    'Пусть сегодня у тебя будет хотя бы на одну улыбку больше.',

    'Нежность тебе невероятно идёт.',

    'Если сегодня тебе никто не подарил цветы, то вот они.',

    'Спасибо за твою доброту. Она делает этот мир лучше.',

    'Кажется, мне никогда не надоест придумывать способы тебя порадовать.'

  );

  /* ========================================================
     ОСОБЕННАЯ ДАТА
     ======================================================== */

  function anniversary() {

    const now = new Date();

    const specialDay =

      now.getMonth() === 10 &&

      now.getDate() === 23;

    if (!specialDay) return;

    $('start').addEventListener('click', () => {

      setTimeout(() => {

        if ($('modal').classList.contains('open')) {

          return;

        }

        openModal(`

          <div class="symbol">✧</div>

          <div class="evo-anniversary">

            23 ноября

            <small>

              НАШ ОСОБЕННЫЙ ДЕНЬ

            </small>

          </div>

          <h2 id="modalTitle">

            Евочка.

          </h2>

          <p>Сегодня тот самый день, когда мы познакомились.

          Мне очень нравится, что из всех обычных дней именно этот однажды стал таким особенным.

          С тех пор в моей жизни есть ты.

          И даже на этой маленькой планете сегодня праздник.</p>

          <div class="hand">

            Спасибо этому дню за тебя.

          </div>

          <button class="primary evo-full"
                  id="anniversaryAction">

            Устроить звездопад

          </button>

        `);

        $('anniversaryAction').onclick = () => {

          selectWeather('stars');

          for (let i = 0; i < 6; i++) {

            setTimeout(() => {

              hearts(

                innerWidth * (.2 + Math.random() * .6),

                innerHeight * (.35 + Math.random() * .32),

                8

              );

            }, i * 350);

          }

        };

      }, 5100);

    });

  }

  anniversary();

  /* ========================================================
     ФОТОВСПЫШКА
     ======================================================== */

  const flash = document.createElement('div');

  flash.id = 'evoFlash';

  document.body.appendChild(flash);

  $('photoTake').addEventListener('click', () => {

    if (reduced) return;

    flash.classList.remove('flash');

    void flash.offsetWidth;

    flash.classList.add('flash');

  });

  /* ========================================================
     РАСШИРЕНИЕ КАРТЫ
     ======================================================== */

  const oldMap = $('mapBtn').onclick;

  $('mapBtn').onclick = () => {

    oldMap();

    const grid = document.querySelector('.location-grid');

    if (!grid) return;

    const places = [

      {

        title: 'Дерево желаний',

        icon: '♧',

        x: -1.48,

        z: -4.21

      },

      {

        title: 'Пикник',

        icon: '☕',

        x: 3.95,

        z: -1.64

      },

      {

        title: 'Скамейка',

        icon: '♡',

        x: -3.66,

        z: 3.02

      }

    ];

    places.forEach(place => {

      const button = document.createElement('button');

      button.className = 'location-card';

      button.innerHTML = `

        <b>${place.icon}</b>

        ${place.title}

      `;

      button.onclick = () => {

        const desired = -Math.atan2(

          place.x,

          place.z

        );

        targetYaw =

          desired +

          Math.round((yaw - desired) / TAU) * TAU;

        targetElevation = .65;

        targetZoom = 1.42;

        lastInteraction = performance.now();

        closeModal();

        toast(place.title);

      };

      grid.appendChild(button);

    });

  };

  /* ========================================================
     СЕКРЕТНАЯ ЗВЕЗДА
     ======================================================== */

  const secretStar = group(world);

  const starPoints = [];

  for (let i = 0; i < 10; i++) {

    const a = i * PI / 5 - PI / 2;

    const radius = i % 2 === 0 ? .245 : .105;

    starPoints.push(

      new T.Vector2(

        Math.cos(a) * radius,

        Math.sin(a) * radius

      )

    );

  }

  const starShape = new T.Shape(starPoints);

  const starGeometry = new T.ExtrudeGeometry(

    starShape,

    {

      depth: .055,

      bevelEnabled: true,

      bevelThickness: .018,

      bevelSize: .016,

      bevelSegments: 1

    }

  );

  const starMesh = new T.Mesh(

    starGeometry,

    evoMat('#ffda7c', true)

  );

  secretStar.add(starMesh);

  interactive(secretStar, (x, y) => {

    hearts(x, y, 12);

    save('specialStar', true);

    message(

      'Ты нашла мою звёздочку',

      `Знаешь, я специально спрятал её здесь.

Чтобы однажды, пока ты будешь просто рассматривать планету, ты случайно нашла ещё одну причину улыбнуться.

А теперь загадай желание.

Только никому не говори, какое.

Даже мне.`,

      '✧',

      'Пусть оно сбудется.'

    );

  });

  /* ========================================================
     ОПТИМИЗАЦИЯ ПИОНОВ
     ======================================================== */

  function batchFlowerHead(head) {

    const meshes = head.children.filter(obj =>

      obj.isMesh &&

      !obj.isInstancedMesh &&

      obj.material &&

      obj.material.isMeshStandardMaterial

    );

    if (meshes.length < 4) return;

    const byGeometry = new Map();

    meshes.forEach(obj => {

      const id = obj.geometry.uuid;

      if (!byGeometry.has(id)) {

        byGeometry.set(id, []);

      }

      byGeometry.get(id).push(obj);

    });

    byGeometry.forEach(list => {

      if (list.length < 3) return;

      const mat = new T.MeshStandardMaterial({

        color: 0xffffff,

        roughness: .87,

        flatShading: true

      });

      const batch = new T.InstancedMesh(

        list[0].geometry,

        mat,

        list.length

      );

      list.forEach((obj, i) => {

        obj.updateMatrix();

        batch.setMatrixAt(i, obj.matrix);

        batch.setColorAt(i, obj.material.color);

      });

      list.forEach(obj => head.remove(obj));

      batch.castShadow = false;

      batch.receiveShadow = true;

      batch.frustumCulled = false;

      batch.instanceMatrix.needsUpdate = true;

      if (batch.instanceColor) {

        batch.instanceColor.needsUpdate = true;

      }

      head.add(batch);

    });

  }

  flowers.forEach(item => {

    batchFlowerHead(item.g);

  });

  /* ========================================================
     ФИНАЛЬНАЯ КАМЕРА
     ======================================================== */

  let bounds = null;

  function calculateBounds() {

    const heading = $('headline');

    const topbar = document.querySelector('.topbar');

    const dock = document.querySelector('.dock');

    const photo = document.body.classList.contains(

      'photo-mode'

    );

    const small = innerWidth <= 700 && innerHeight > 615;

    const top = photo

      ? 8
      : getComputedStyle(heading).display !== 'none'
        ? heading.getBoundingClientRect().bottom + 12
        : topbar.getBoundingClientRect().bottom + 7;

    let bottom = photo

      ? 88
      : innerHeight - dock.getBoundingClientRect().top + 19;

    if (small && !photo) {

      bottom = Math.max(

        bottom,

        innerHeight -

        controls.getBoundingClientRect().top + 12

      );

    }

    if (innerHeight - top - bottom < 100) {

      bottom = 70;

    }

    bounds = {

      width: innerWidth,

      height: innerHeight,

      top,

      bottom,

      photo

    };

    document.documentElement.style.setProperty(

      '--safe-top',

      Math.max(0, top - 8) + 'px'

    );

    document.documentElement.style.setProperty(

      '--safe-bottom',

      Math.max(0, bottom - 8) + 'px'

    );

  }

  function definitiveCamera(t) {

    const b = bounds;

    if (!b) return;

    const w = b.width;

    const h = b.height;

    const region = Math.max(

      100,

      h - b.top - b.bottom

    );

    const center = b.top + region * .5;

    const distance = 23;

    const radius = 6.58;

    const maximum = Math.min(

      w * .465,

      region * .47

    );

    let progress = started

      ? Math.min(1, (t - startTime) / 2.4)
      : 0;

    if (started && reduced) progress = 1;

    const entry =

      .48 +

      .52 *

      (1 - Math.pow(1 - progress, 4));

    const focal =

      maximum *

      Math.sqrt(distance ** 2 - radius ** 2) /
      radius;

    camera.zoom =

      focal *

      2 *

      Math.tan(T.MathUtils.degToRad(camera.fov / 2)) /
      h *

      zoom *

      entry;

    camera.setViewOffset(

      w,

      h,

      0,

      h / 2 - center,

      w,

      h

    );

    const centerWorld = .62;

    camera.position.set(

      0,

      Math.sin(elevation) * distance + centerWorld,

      Math.cos(elevation) * distance

    );

    camera.lookAt(0, centerWorld, 0);

    camera.updateProjectionMatrix();

    camera.updateMatrixWorld(true);

  }

  calculateBounds();

  setTimeout(calculateBounds, 700);

  addEventListener('resize', calculateBounds);

  if (window.visualViewport) {

    visualViewport.addEventListener(

      'resize',

      calculateBounds

    );

  }

  if (document.fonts) {

    document.fonts.ready.then(calculateBounds);

  }

  const observer = new MutationObserver(() => {

    requestAnimationFrame(calculateBounds);

  });

  observer.observe(document.body, {

    attributes: true,

    attributeFilter: ['class']

  });

  if (window.ResizeObserver) {

    const elementObserver = new ResizeObserver(

      calculateBounds

    );

    elementObserver.observe($('headline'));

    elementObserver.observe(

      document.querySelector('.dock')

    );

    elementObserver.observe(controls);

  }

  /* ========================================================
     АНИМАЦИОННЫЙ ЦИКЛ
     ======================================================== */

  const previousBefore = scene.onBeforeRender;

  let previousTime = clock.elapsedTime;

  scene.onBeforeRender = function (...args) {

    if (previousBefore) {

      previousBefore.apply(this, args);

    }

    const t = clock.elapsedTime;

    const dt = Math.max(

      .001,

      Math.min(.05, t - previousTime)

    );

    previousTime = t;

    if (!options.rotation) {

      lastInteraction = performance.now();

    }

    definitiveCamera(t);

    const motion = reduced ? 0 : t;

    balloonOrbit.rotation.y =

      motion * .105 +

      .73;

    balloon.position.set(

      5.35,

      2.71 + Math.sin(motion * .59) * .23,

      0

    );

    balloon.rotation.z =

      Math.sin(motion * .63) * .075;

    balloon.rotation.x =

      Math.cos(motion * .52) * .035;

    secretStar.position.set(

      -4.35,

      4.91 + Math.sin(motion * .75) * .1,

      1.12

    );

    secretStar.rotation.z =

      Math.sin(motion * .55) * .15;

    secretStar.rotation.y =

      motion * .62;

    secretStar.scale.setScalar(

      1 + Math.sin(motion * 2) * .092

    );

    wishTags.forEach(entry => {

      entry.g.rotation.z =

        Math.sin(motion * 1.38 + entry.phase) * .12;

      entry.g.rotation.x =

        Math.cos(motion * 1.2 + entry.phase) * .05;

    });

    animateDog(t, dt);

    if (!dogWalking) {

      dogHead.rotation.x =

        Math.sin(motion * 1.14) * .026;

    }

    if (options.weather === 'rain') {

      key.intensity *= .79;

      hemi.intensity *= .91;

    }

    if (options.weather === 'snow') {

      hemi.intensity *= 1.09;

    }

    drawWeather(t, dt);

    world.updateMatrixWorld(true);

  };

  console.log(

    '%c EVOLA — DEFINITIVE EDITION ',

    'background:#8e2045;color:#fff0da;' +

    'padding:12px;border-radius:8px;font-size:18px;'

  );

  console.log(

    'Для Евочки. Просто так. 23 ноября ♡'

  );

})();

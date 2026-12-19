/* ============================================================
   EVOLA 2.0
   GRAPHICS & INTERACTION UPDATE
   ============================================================ */

(() => {

  'use strict';

  const WORLD = planet;

  let atmosphere = 0;
  let photoMode = false;
  let screenshotRequested = false;

  let sunsetMix = 0;

  let dogPets = Number(read('dogPets', 0)) || 0;
  let catPets = Number(read('catPets', 0)) || 0;

  const extraLamps = [];
  const extraFlowers = [];
  const fallingPetals = [];

  const color = hex => {

    return new T.Color(hex).convertSRGBToLinear();

  };

  /* ========================================================
     1. ЦВЕТОВОЕ ПРОСТРАНСТВО
     ======================================================== */

  renderer.outputEncoding = T.sRGBEncoding;

  renderer.toneMapping = T.NoToneMapping;
  renderer.toneMappingExposure = 1;

  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;

  renderer.setPixelRatio(
    Math.min(devicePixelRatio, innerWidth < 760 ? 1.75 : 2)
  );

  const processedMaterials = new WeakSet();

  const palette = {

    '#9f3655': '#941d48',
    '#b94763': '#bf345d',
    '#7e2b47': '#65132e',

    '#f5dfbf': '#ffe3b4',
    '#efcfaa': '#f1c892',
    '#875547': '#784431',

    '#507185': '#315d83',

    '#648d6b': '#387749',
    '#719e73': '#4b9251',
    '#80a576': '#68a64c',
    '#66996d': '#45834e',
    '#88ae78': '#78af53',

    '#437966': '#225e43',
    '#518969': '#327b47',
    '#699a75': '#489454',

    '#e69aaf': '#e36c95',
    '#f3b0c3': '#ff92b3',
    '#cd7796': '#bc3d68',
    '#f2b9c3': '#ffafbd',

    '#a82e54': '#ad1748',
    '#e889a6': '#f16d96',
    '#bf4167': '#c62354',
    '#f5b7b0': '#ffabb6',

    '#70acbc': '#449eb4',
    '#5997b3': '#277da5',

    '#dc9e59': '#df8c38',
    '#f5c988': '#ffbf72',
    '#b97843': '#ae5f2f',

    '#f5dfbf': '#ffe3b6',
    '#d99768': '#dd854d',

    '#ffda91': '#ffd47c',

    '#dad9ed': '#e7e3fa'

  };

  function processMaterials() {

    materialCache.forEach((mat, id) => {

      if (processedMaterials.has(mat)) return;

      const original = id.split('_')[0].toLowerCase();
      const replacement = palette[original] || original;

      if (/^#[a-f0-9]{6}$/i.test(replacement)) {

        mat.color.copy(color(replacement));

      }

      if (mat.isMeshStandardMaterial) {

        mat.roughness = .87;
        mat.metalness = 0;

      }

      processedMaterials.add(mat);
      mat.needsUpdate = true;

    });

  }

  processMaterials();

  /* ========================================================
     2. НАСЫЩЕННАЯ ТРАВА
     ======================================================== */

  const colors = globeGeo.getAttribute('color');
  const positions = globeGeo.getAttribute('position');

  const meadowColors = [

    '#6cae45',
    '#71b449',
    '#75b64d',
    '#67a743',
    '#78b94f',
    '#70ae42'

  ].map(color);

  const middleColors = [

    '#4f963f',
    '#579d46',
    '#539441',
    '#4b893f'

  ].map(color);

  const bottomColors = [

    '#32674b',
    '#326244',
    '#2e5e47',
    '#3b714e'

  ].map(color);

  for (let i = 0; i < positions.count; i += 3) {

    const h = (
      positions.getY(i) +
      positions.getY(i + 1) +
      positions.getY(i + 2)
    ) / (3 * R);

    const c = pick(
      h > .44 ? meadowColors :
      h > -.12 ? middleColors :
      bottomColors
    );

    for (let j = 0; j < 3; j++) {

      colors.setXYZ(i + j, c.r, c.g, c.b);

    }

  }

  colors.needsUpdate = true;

  /* ========================================================
     3. ТЕНИ
     ======================================================== */

  key.position.set(8, 15, 7);

  key.shadow.camera.left = -8.7;
  key.shadow.camera.right = 8.7;
  key.shadow.camera.top = 9;
  key.shadow.camera.bottom = -8.7;

  key.shadow.camera.updateProjectionMatrix();

  key.shadow.bias = -.00035;
  key.shadow.normalBias = .022;

  key.shadow.mapSize.set(
    mobile ? 1024 : 2048,
    mobile ? 1024 : 2048
  );

  hemi.groundColor.setHex(0x424865);

  /* ========================================================
     4. КОСМИЧЕСКИЙ ФОН
     ======================================================== */

  const nebula = document.createElement('div');

  nebula.id = 'nebula';

  document.body.insertBefore(
    nebula,
    $('scene')
  );

  const ambientStars = document.createElement('div');

  ambientStars.id = 'ambientStars';

  document.body.insertBefore(
    ambientStars,
    $('scene')
  );

  for (let i = 0; i < (mobile ? 75 : 155); i++) {

    const star = document.createElement('i');

    star.className = 'ambient-star';

    const s = rand(.8, 2.4);

    star.style.left = rand(0, 100) + '%';
    star.style.top = rand(0, 100) + '%';

    star.style.width = s + 'px';
    star.style.height = s + 'px';

    star.style.animationDuration = rand(2.7, 6.5) + 's';
    star.style.animationDelay = -rand(0, 6) + 's';

    ambientStars.appendChild(star);

  }

  function launchShootingStar() {

    if (
      !started ||
      atmosphere === 1 ||
      document.hidden ||
      reduced
    ) return;

    const streak = document.createElement('div');

    streak.className = 'shooting-star';

    streak.style.left = rand(-10, 65) + '%';
    streak.style.top = rand(5, 45) + '%';

    document.body.insertBefore(
      streak,
      $('scene')
    );

    setTimeout(() => streak.remove(), 2100);

  }

  setInterval(launchShootingStar, 10500);

  /* ========================================================
     5. ФОНАРИКИ ВДОЛЬ ДОРОЖКИ
     ======================================================== */

  function createLantern(x, z, s = 1) {

    const g = surface(WORLD, x, z, -.035);

    g.scale.setScalar(s);

    cylinder(
      g, 0, .065, 0,
      .14, .17, .13,
      '#6b5147', 7
    );

    cylinder(
      g, 0, .42, 0,
      .04, .055, .72,
      '#694634', 7
    );

    box(
      g, 0, .79, 0,
      .25, .055, .25,
      '#513637'
    );

    const lanternGlass = box(
      g, 0, .955, 0,
      .175, .29, .175,
      '#ffd575', true
    );

    lanternGlass.userData.evolaDynamic = true;

    for (const a of [-1, 1]) {

      for (const b of [-1, 1]) {

        box(
          g, a * .102, .955, b * .102,
          .021, .32, .021,
          '#573337'
        );

      }

    }

    cylinder(
      g, 0, 1.17, 0,
      .012, .21, .19,
      '#82334a', 4
    );

    ball(
      g, 0, 1.3, 0,
      .045, .05, .045,
      '#ddac50', 1
    );

    extraLamps.push({

      glass: lanternGlass,
      phase: rand(0, TAU)

    });

    interactive(g, (x, y) => {

      hearts(x, y, 4);

      toast(pick([

        'Этот фонарик всегда будет освещать тебе дорогу домой.',

        'На одну маленькую звёздочку стало больше.',

        'Я оставил здесь немного тепла для тебя.'

      ]));

    });

    return g;

  }

  createLantern(-.92, 2.25, .76);
  createLantern(.18, 3.98, .67);
  createLantern(-.93, 4.1, .64);
  createLantern(2.82, -.54, .78);
  createLantern(-3.35, -.18, .67);
  createLantern(1.65, -2.48, .66);

  /* ========================================================
     6. КАЧЕЛИ
     ======================================================== */

  const swingBase = surface(WORLD, -2.8, -2.43, .025);

  swingBase.rotation.y = -.56;

  for (const side of [-1, 1]) {

    const beam = cylinder(
      swingBase,
      side * .72, .95, 0,
      .07, .09, 1.95,
      '#77452f', 7
    );

    beam.rotation.z = side * .07;

  }

  box(
    swingBase,
    0, 1.93, 0,
    1.84, .14, .16,
    '#915739'
  );

  const swingSeat = group(
    swingBase,
    0, 1.9, 0
  );

  for (const side of [-1, 1]) {

    cylinder(
      swingSeat,
      side * .42, -.69, 0,
      .02, .02, 1.39,
      '#e7bc7e', 6
    );

  }

  box(
    swingSeat,
    0, -1.4, 0,
    1.02, .11, .42,
    '#a56543'
  );

  box(
    swingSeat,
    0, -1.32, 0,
    .92, .08, .34,
    '#b93360'
  );

  let swingStarted = -100;

  interactive(swingBase, (x, y) => {

    swingStarted = clock.elapsedTime;

    hearts(x, y, 5);

    toast(
      'Я бы сейчас с удовольствием покачал тебя на этих качелях.'
    );

  });

  /* ========================================================
     7. ДОПОЛНИТЕЛЬНЫЕ ПИОНЫ
     ======================================================== */

  const richPeonyColors = [

    ['#9c103c', '#c22554', '#ec547d'],

    ['#bd1d4c', '#e3446b', '#ff87a7'],

    ['#d75b80', '#f788a7', '#ffb8c5'],

    ['#eea3ac', '#ffd0ca', '#fff0dc']

  ];

  function richPeony(x, z, s = 1) {

    const g = surface(WORLD, x, z, -.01);

    g.scale.setScalar(s);

    const palette = pick(richPeonyColors);

    cylinder(
      g, 0, .29, 0,
      .013, .023, .58,
      '#377344', 6
    );

    for (let i = 0; i < 4; i++) {

      const a = i * PI / 2;

      const leaf = ball(
        g,
        Math.cos(a) * .085,
        .18 + i * .06,
        Math.sin(a) * .085,
        .15, .045, .075,
        '#4f8d44', 0
      );

      leaf.rotation.y = -a;
      leaf.rotation.z = .45;

    }

    const head = group(g, 0, .55, 0);

    const layers = [

      [9, .143, .105, .12, .078, .025],

      [7, .096, .094, .116, .073, .083],

      [5, .052, .078, .102, .062, .133]

    ];

    layers.forEach((layer, layerIndex) => {

      const [n, r, w, h, d, py] = layer;

      for (let i = 0; i < n; i++) {

        const a = i * TAU / n + layerIndex * .41;

        const petal = ball(
          head,
          Math.cos(a) * r,
          py,
          Math.sin(a) * r,
          w, h, d,
          palette[layerIndex],
          0
        );

        petal.rotation.y = -a;

        petal.rotation.z =
          .18 + (2 - layerIndex) * .22;

        petal.castShadow = false;

      }

    });

    ball(
      head, 0, .173, 0,
      .071, .078, .071,
      '#ffb0bd', 1
    );

    extraFlowers.push({

      head,
      phase: rand(0, TAU)

    });

    interactive(g, (x, y) => {

      discover(3);

      hearts(x, y, 8);

      toast(
        compliments[selectedFlower % compliments.length],
        4100
      );

      selectedFlower++;

      save('flowers', selectedFlower);

    });

  }

  const peonyLocations = [

    [1.16, 2.81],
    [1.53, 2.92],
    [1.87, 2.64],
    [2.12, 2.91],
    [2.45, 2.54],
    [2.73, 2.08],
    [2.96, 1.69],
    [1.34, 1.91],
    [-1.82, .68],
    [-1.63, 1.16]

  ];

  peonyLocations.forEach(([x, z]) => {

    richPeony(x, z, rand(.79, 1.1));

  });

  /* ========================================================
     8. ЛЕПЕСТКИ
     ======================================================== */

  for (let i = 0; i < (mobile ? 20 : 38); i++) {

    const p = ball(
      WORLD,
      0, 0, 0,
      .055, .023, .088,
      pick([

        '#f697b4',

        '#ffb3c9',

        '#e5658b',

        '#ffc3ca'

      ]),
      0
    );

    p.castShadow = false;
    p.receiveShadow = false;

    p.userData.evolaDynamic = true;

    fallingPetals.push({

      mesh: p,

      x: rand(-4.6, 4.6),

      z: rand(-3, 3),

      phase: rand(0, 1),

      speed: rand(.06, .15),

      offset: rand(0, TAU)

    });

  }

  /* ========================================================
     9. ДОПОЛНИТЕЛЬНЫЕ ДЕТАЛИ ДОМИКА
     ======================================================== */

  const welcomeMat = box(
    house, 0, .17, 1.575,
    .74, .026, .24,
    '#a22f54'
  );

  interactive(welcomeMat, () => {

    toast('Добро пожаловать домой, Евочка ♡');

  });

  for (const side of [-1, 1]) {

    const pot = group(
      house,
      side * .8, .64, 1.23
    );

    cylinder(
      pot, 0, 0, 0,
      .135, .098, .2,
      '#a35743', 8
    );

    cylinder(
      pot, 0, .1, 0,
      .145, .145, .05,
      '#ba7954', 8
    );

    for (let i = 0; i < 3; i++) {

      const x = (i - 1) * .087;

      cylinder(
        pot, x, .19, 0,
        .01, .012, .2,
        '#397047', 5
      );

      ball(
        pot,
        x,
        .28 + Math.sin(i) * .04,
        0,
        .083, .084, .078,
        pick(['#cf3764', '#f181a0']),
        1
      );

    }

  }

  house.userData.action = () => {

    window.openEvolaRoom();

  };

  /* ========================================================
     10. ХВОСТАТЫЕ ЖИТЕЛИ
     ======================================================== */

  const oldDogAction = dogAnchor.userData.action;
  const oldCatAction = catAnchor.userData.action;

  dogAnchor.userData.action = (x, y) => {

    dogPets++;

    save('dogPets', dogPets);

    oldDogAction(x, y);

    if (dogPets === 5) {

      toast(
        'Бублик решил, что теперь ты его любимый человек!'
      );

    } else if (dogPets % 10 === 0) {

      toast(
        'Уровень счастья Бублика: ' +
        'примерно миллион процентов!'
      );

    } else if (dogPets % 7 === 0) {

      toast(
        'Бублик принёс тебе воображаемую палочку. Это очень ценный подарок.'
      );

    }

  };

  catAnchor.userData.action = (x, y) => {

    catPets++;

    save('catPets', catPets);

    oldCatAction(x, y);

    if (catPets === 5) {

      toast(
        'Плюша официально разрешила тебе гладить её животик.'
      );

    } else if (catPets % 10 === 0) {

      toast(
        'Плюша настолько довольна, что даже забыла сделать недовольную мордочку.'
      );

    }

  };

  /* ========================================================
     11. АТМОСФЕРА
     ======================================================== */

  const dayIcon = $('day');

  function refreshGreeting() {

    const currentHour = new Date().getHours();
    $('greeting').textContent = atmosphere === 1
      ? (currentHour < 12 ? 'Доброе утро, Евочка' : 'Добрый день, Евочка')
      : atmosphere === 2
        ? 'Добрый вечер, Евочка'
        : (currentHour < 5 ? 'Доброй ночи, Евочка' : 'Добрый вечер, Евочка');

  }

  function setAtmosphere(mode) {

    atmosphere = mode;
    refreshGreeting();

    isDay = mode === 1;

    $('sky').classList.toggle(
      'day',
      mode === 1
    );

    $('sky').classList.toggle(
      'sunset',
      mode === 2
    );

    document.body.classList.toggle(
      'light-mode',
      mode === 1
    );

    const text = [

      'Звёзды уже зажглись.',

      'Сегодня все цветочки для тебя.',

      'Может, посмотрим на закат вместе?'

    ];

    const icons = ['☀', '◐', '☾'];

    const messages = [

      'На планете наступила ночь ✧',

      'Доброе солнечное утро!',

      'Самое время любоваться закатом.'

    ];

    $('subtitle').textContent = text[mode];

    dayIcon.textContent = icons[mode];

    dayIcon.setAttribute(
      'aria-label',
      ['Включить день', 'Включить закат', 'Включить ночь'][mode]
    );

    ambientStars.style.opacity =
      mode === 1 ? '0' :
      mode === 2 ? '.28' : '1';

    nebula.style.opacity =
      mode === 1 ? '0' : '1';

    toast(messages[mode], 2200);

    save('atmosphere', mode);

  }

  dayIcon.onclick = () => {

    setAtmosphere((atmosphere + 1) % 3);

  };

  const savedAtmosphere =
    Number(read('atmosphere', 0));

  if ([1, 2].includes(savedAtmosphere)) {

    setAtmosphere(savedAtmosphere);

  }

  refreshGreeting();

  /* ========================================================
     12. КАРТА ПЛАНЕТЫ
     ======================================================== */

  const mapButton = document.createElement('button');

  mapButton.id = 'mapBtn';

  mapButton.innerHTML = `

    <svg viewBox="0 0 24 24">

      <circle cx="12" cy="12" r="9"/>

      <path d="M16 8 13.5 13.5 8 16
               10.5 10.5 16 8Z"/>

      <circle cx="12" cy="12" r=".6"/>

    </svg>

    Карта

  `;

  const dock = document.querySelector('.dock');

  dock.insertBefore(
    mapButton,
    $('secretBtn')
  );

  const locations = [

    {

      title: 'Домик',

      icon: '⌂',

      x: -.38,

      z: .12,

      elevation: .54,

      zoom: 1.38

    },

    {

      title: 'Бублик',

      icon: '♡',

      x: .53,

      z: 3.01,

      elevation: .76,

      zoom: 1.52

    },

    {

      title: 'Плюша',

      icon: '♧',

      x: -1.34,

      z: 1.49,

      elevation: .95,

      zoom: 1.52

    },

    {

      title: 'Сад пионов',

      icon: '✿',

      x: 2.1,

      z: 2.1,

      elevation: .79,

      zoom: 1.42

    },

    {

      title: 'Озеро',

      icon: '≈',

      x: -2.23,

      z: 2.84,

      elevation: .68,

      zoom: 1.48

    },

    {

      title: 'Костёр',

      icon: '♨',

      x: 2.3,

      z: -3,

      elevation: .68,

      zoom: 1.43

    },

    {

      title: 'Качели',

      icon: '⌒',

      x: -2.8,

      z: -2.43,

      elevation: .65,

      zoom: 1.4

    },

    {

      title: 'Почта',

      icon: '✉',

      x: .58,

      z: 1.76,

      elevation: .92,

      zoom: 1.45

    }

  ];

  function focusLocation(place) {

    closeModal();

    const desiredYaw =
      place.title === 'Домик'
        ? -.1
        : -Math.atan2(place.x, place.z);

    targetYaw =
      desiredYaw +
      Math.round((yaw - desiredYaw) / TAU) * TAU;

    targetElevation = place.elevation;
    targetZoom = place.zoom;

    lastInteraction = performance.now();

    $('hint').style.opacity = 0;

    toast(place.title, 1900);

  }

  mapButton.onclick = () => {

    openModal(`

      <div class="symbol">✧</div>

      <h2 id="modalTitle">
        Куда отправимся?
      </h2>

      <p>
        Выбери место, и планета сама повернётся
        к тебе нужной стороной.
      </p>

      <div class="location-grid">

        ${locations.map((place, i) => `

          <button class="location-card"
                  data-location="${i}">

            <b>${place.icon}</b>

            ${place.title}

          </button>

        `).join('')}

      </div>

      <div class="hand">
        Здесь всё твоё.
      </div>

    `);

    document.querySelectorAll(
      '[data-location]'
    ).forEach(button => {

      button.onclick = () => {

        focusLocation(

          locations[
            Number(button.dataset.location)
          ]

        );

      };

    });

  };

  $('homeBtn').onclick = () => {

    targetYaw =
      -.11 +
      Math.round((yaw + .11) / TAU) * TAU;

    targetElevation = .73;

    targetZoom = 1;

    lastInteraction = performance.now();

    toast('Весь твой маленький мир ♡', 2200);

  };

  targetElevation = .73;

  /* ========================================================
     13. НОВЫЕ ПИСЬМА
     ======================================================== */

  letters.push(

    {

      title: 'Почему именно ты',

      text: `Я не знаю, как правильно объяснить это словами.

Просто в тебе есть всё то, что мне так нравится в людях.

Ты добрая, нежная, заботливая и невероятно милая.

И когда я говорю, что ты мой идеал, я не пытаюсь придумать красивый комплимент.

Я действительно так думаю.`

    },

    {

      title: 'Если ты соскучилась',

      text: `Представь, что сейчас я подошёл к тебе, осторожно обнял и сказал, как сильно рад тебя видеть.

Пока что вместо этого у нас есть маленькая планета и два пушистых помощника.

Но однажды я очень хочу заменить все эти виртуальные объятия настоящими.`

    },

    {

      title: 'Перед сном',

      text: `Евочка, надеюсь, сегодня у тебя был хороший день.

А если нет, то пусть хотя бы эта ночь будет спокойной.

Укройся потеплее, устройся поудобнее и постарайся ни о чём не переживать.

Плюша уже свернулась клубочком, Бублик уснул возле камина.

Теперь твоя очередь.

Сладких снов, маленькая.`

    },

    {

      title: 'Инструкция к планете',

      text: `Правило №1.
Здесь можно отдыхать.

Правило №2.
Все цветы принадлежат Евочке.

Правило №3.
Все животные обязаны разрешать Евочке себя гладить.

Правило №4.
Евочка не обязана быть в хорошем настроении каждый день.

Правило №5.
Если Евочка забыла, насколько она прекрасна, необходимо немедленно перечитать это правило.

Подписано: администрация планеты.`

    },

    {

      title: 'Очень важный вопрос',

      text: `Ты вообще представляешь, насколько ты милая?

Нет, правда.

Потому что мне кажется, ты немного недооцениваешь масштабы происходящего.

Я создал целую планету, чтобы попытаться отвлечься от этой мысли.

Не помогло.`

    }

  );

  /* ========================================================
     14. ЕЖЕДНЕВНОЕ ПОСЛАНИЕ
     ======================================================== */

  const dailyMessages = [

    'Пусть сегодня случится что-нибудь очень хорошее.',

    'Сегодня прекрасный день, чтобы немного побаловать себя.',

    'Напоминаю, что ты невероятно милая.',

    'Не забудь сегодня отдохнуть. Это важно.',

    'Очень надеюсь, что сегодня ты много улыбнёшься.',

    'Если бы я мог, я бы сейчас оставил тебе пионы у двери.',

    'Сегодня Бублик назначил тебя главным человеком планеты.',

    'Мне нравится, что в моей жизни появилась ты.',

    'Даже в самый обычный день ты остаёшься особенной.',

    'Плюша просила передать тебе одно большое мур-р-р.',

    'Знаешь, у тебя очень красивое имя.',

    'С сегодняшнего дня тебе официально положено ещё больше объятий.',

    'Эта планета стала красивее, потому что ты зашла.',

    'Как же здорово, что 23 ноября мы познакомились.',

    'Ты заслуживаешь заботы не меньше, чем даришь её другим.',

    'Сегодня можно не спешить. Всё получится.',

    'Улыбнись, если захочется. А если нет — просто будь собой.',

    'У меня есть для тебя целый сад виртуальных пионов.',

    'Маленькое напоминание: ты чудесная.',

    'Мне очень хочется однажды вместе с тобой встретить закат.',

    'Пусть сегодняшний вечер будет тёплым и уютным.',

    'Ты очень хороший человек. И мне хочется, чтобы ты это знала.',

    'А этот день официально объявляется днём Евочки.'

  ];

  function dailyMessage() {

    const date = new Date();

    const dayIndex = Math.floor(

      Date.UTC(
        date.getFullYear(),
        date.getMonth(),
        date.getDate()
      ) / 86400000

    );

    return dailyMessages[
      dayIndex % dailyMessages.length
    ];

  }

  const originalShowLetters = showLetters;

  $('mailBtn').onclick = () => {

    originalShowLetters();

    const daily = document.createElement('button');

    daily.className = 'letter-button';

    daily.innerHTML = `
      <span>✧</span>
      Послание на сегодня
    `;

    const firstLetter = document.querySelector(
      '[data-letter]'
    );

    firstLetter.before(daily);

    daily.onclick = () => {

      message(

        'Сегодня для тебя',

        dailyMessage(),

        '✧',

        'Хорошего дня, Евочка.'

      );

    };

  };

  mailbox.userData.action = () => {

    $('mailBtn').click();

  };

  /* ========================================================
     15. СТАТИСТИКА ПИТОМЦЕВ
     ======================================================== */

  const oldSecrets = showSecrets;

  $('secretBtn').onclick = () => {

    oldSecrets();

    const stats = document.createElement('div');

    stats.className = 'pet-statistics';

    stats.innerHTML = `

      <div class="pet-stat">

        <strong>${dogPets}</strong>

        Поглаживаний<br>Бублика

      </div>

      <div class="pet-stat">

        <strong>${catPets}</strong>

        Поглаживаний<br>Плюши

      </div>

    `;

    document.querySelector('.secret-grid').after(stats);

  };

  /* ========================================================
     16. ФОТОРЕЖИМ
     ======================================================== */

  const photoButton = document.createElement('button');

  photoButton.className = 'icon-button glass';

  photoButton.setAttribute(
    'aria-label',
    'Фоторежим'
  );

  photoButton.innerHTML = `

    <svg width="20" height="20"
         viewBox="0 0 24 24"
         fill="none"
         stroke="currentColor"
         stroke-width="1.6"
         stroke-linecap="round"
         stroke-linejoin="round">

      <path d="M4 7H7L9 4H15L17 7H20
               Q22 7 22 9V18Q22 20 20 20H4
               Q2 20 2 18V9Q2 7 4 7Z"/>

      <circle cx="12" cy="13" r="4"/>

    </svg>

  `;

  document.querySelector('.actions').appendChild(
    photoButton
  );

  const photoPanel = document.createElement('div');

  photoPanel.id = 'photoPanel';
  photoPanel.className = 'glass';

  photoPanel.innerHTML = `

    <button id="photoExit">
      Назад
    </button>

    <button class="shutter"
            id="photoTake"
            aria-label="Сохранить фотографию">
      ◉
    </button>

    <button id="photoReset">
      Сброс
    </button>

  `;

  document.body.appendChild(photoPanel);

  function enablePhotoMode(enabled) {

    photoMode = enabled;

    document.body.classList.toggle(
      'photo-mode',
      enabled
    );

    lastInteraction = performance.now();

    updateLayout();

  }

  photoButton.onclick = () => {

    enablePhotoMode(true);

  };

  $('photoExit').onclick = () => {

    enablePhotoMode(false);

  };

  $('photoTake').onclick = () => {

    screenshotRequested = true;

  };

  $('photoReset').onclick = () => {

    targetZoom = 1;
    targetElevation = .73;
    targetYaw = -.11;

  };

  function saveScreenshot() {

    const source = renderer.domElement;

    const image = document.createElement('canvas');

    image.width = source.width;
    image.height = source.height;

    const context = image.getContext('2d');

    const w = image.width;
    const h = image.height;

    const background = context.createRadialGradient(

      w * .5,

      h * .45,

      0,

      w * .5,

      h * .45,

      Math.max(w, h) * .8

    );

    const backgrounds = [

      ['#34457c', '#172448', '#090f28'],

      ['#ffeac1', '#a7d2ed', '#6996cb'],

      ['#ffc494', '#a95e89', '#253774']

    ];

    const bg = backgrounds[atmosphere];

    background.addColorStop(0, bg[0]);
    background.addColorStop(.55, bg[1]);
    background.addColorStop(1, bg[2]);

    context.fillStyle = background;

    context.fillRect(0, 0, w, h);

    context.drawImage(source, 0, 0);

    context.textAlign = 'center';

    context.fillStyle = '#fff2dc';

    context.font =

      `500 ${Math.max(22, w * .048)}px ` +

      '"Cormorant Garamond", serif';

    context.fillText(

      'Маленький мир Евочки',

      w / 2,

      h * .086

    );

    context.font =

      `${Math.max(12, w * .019)}px Manrope, sans-serif`;

    context.fillText(

      'E V O L A   •   23 ноября',

      w / 2,

      h * .95

    );

    image.toBlob(blob => {

      if (!blob) {

        toast('Не удалось сохранить снимок.');

        return;

      }

      const link = document.createElement('a');

      const url = URL.createObjectURL(blob);

      link.href = url;
      link.download = 'Evola-Evochka.png';

      document.body.appendChild(link);

      link.click();

      link.remove();

      setTimeout(() => {

        URL.revokeObjectURL(url);

      }, 15000);

      if (window.EVOLA && EVOLA.album) {
        EVOLA.album.add(blob, {
          title: 'Маленький мир Евочки',
          kind: 'planet',
          caption: 'Первый закат на нашей маленькой планете.'
        }).then(record => {
          toast(record.volatile ? 'PNG сохранён; альбом доступен до перезагрузки.' : 'Фотография готова и уже в альбоме ♡', 2400);
        }).catch(() => toast('Фотография готова ♡', 2000));
      } else {
        toast('Фотография готова ♡', 2000);
      }

    }, 'image/png');

  }

  /* ========================================================
     17. АДАПТИВНАЯ КАМЕРА
     ======================================================== */

  let layout = {

    top: 175,

    bottom: 128,

    width: innerWidth,

    height: innerHeight

  };

  function updateLayout() {

    const heading = $('headline');

    const topbar = document.querySelector('.topbar');

    const dock = document.querySelector('.dock');

    const headingRect = heading.getBoundingClientRect();
    const topbarRect = topbar.getBoundingClientRect();
    const dockRect = dock.getBoundingClientRect();

    const h = innerHeight;

    const visibleHeading =
      getComputedStyle(heading).display !== 'none';

    let top = photoMode

      ? 15
      : Math.ceil(

          (visibleHeading
            ? headingRect.bottom
            : topbarRect.bottom) + 9

        );

    let bottom = photoMode

      ? 87
      : Math.ceil(h - dockRect.top + 32);

    if (h - top - bottom < 130) {

      top = Math.min(top, h * .25);
      bottom = Math.min(bottom, h * .23);

    }

    layout = {

      top,

      bottom,

      width: innerWidth,

      height: h

    };

    document.documentElement.style.setProperty(

      '--safe-top',

      top + 'px'

    );

    document.documentElement.style.setProperty(

      '--safe-bottom',

      bottom + 'px'

    );

  }

  addEventListener('resize', updateLayout);

  if (window.visualViewport) {

    visualViewport.addEventListener(

      'resize',

      updateLayout

    );

  }

  if (document.fonts) {

    document.fonts.ready.then(updateLayout);

  }

  updateLayout();

  setTimeout(updateLayout, 500);

  function updateCamera(t) {

    const w = layout.width;
    const h = layout.height;

    const availableHeight = Math.max(

      100,

      h - layout.top - layout.bottom

    );

    const centerY =
      layout.top + availableHeight * .5;

    const distance = 22;

    const planetRadius = 6.9;

    const worldHalfWidth = w * .475;

    const worldHalfHeight =
      availableHeight * .475;

    const size = Math.min(

      worldHalfWidth,

      worldHalfHeight

    );

    let entrance = started

      ? Math.min(1, (t - startTime) / 2.2)
      : 0;

    if (reduced && started) {

      entrance = 1;

    }

    const ease =
      1 - Math.pow(1 - entrance, 4);

    const entranceScale =
      .52 + ease * .48;

    const focalLength =

      size *

      Math.sqrt(

        distance * distance -

        planetRadius * planetRadius

      ) /

      planetRadius;

    camera.zoom =

      focalLength *

      2 *

      Math.tan(T.MathUtils.degToRad(camera.fov / 2)) /

      h *

      zoom *

      entranceScale;

    camera.setViewOffset(

      w,

      h,

      0,

      h / 2 - centerY,

      w,

      h

    );

    const centerWorldY = .65;

    camera.position.set(

      0,

      Math.sin(elevation) * distance + centerWorldY,

      Math.cos(elevation) * distance

    );

    camera.lookAt(

      0,

      centerWorldY,

      0

    );

    camera.updateProjectionMatrix();

    camera.updateMatrixWorld(true);

  }

  /* ========================================================
     18. ОПТИМИЗАЦИЯ СТАТИЧНЫХ ОБЪЕКТОВ
     ======================================================== */

  function batchDecorations() {

    if (!T.InstancedMesh) return;

    WORLD.updateWorldMatrix(true, true);

    const inverse = new T.Matrix4()
      .copy(WORLD.matrixWorld)
      .invert();

    const groups = new Map();

    const skip = new Set([

      globe,

      dogAnchor,

      catAnchor,

      house,

      lake,

      camp,

      mailbox,

      swingBase

    ]);

    const dynamicMeshes = new Set(

      fallingPetals.map(p => p.mesh)

    );

    for (const entry of flies) {

      dynamicMeshes.add(entry.orb);

    }

    for (const entry of butterflies) {

      dynamicMeshes.add(entry.body.parent);

    }

    const excluded = node => {

      let child = node;

      while (child && child !== WORLD) {

        if (

          child.userData.action ||

          skip.has(child) ||

          dynamicMeshes.has(child)

        ) {

          return true;

        }

        child = child.parent;

      }

      return false;

    };

    WORLD.traverse(obj => {

      if (

        !obj.isMesh ||

        obj.isInstancedMesh ||

        Array.isArray(obj.material) ||

        excluded(obj) ||

        !obj.material.isMeshStandardMaterial

      ) {

        return;

      }

      const id = obj.geometry.uuid;

      if (!groups.has(id)) {

        groups.set(id, []);

      }

      groups.get(id).push(obj);

    });

    const instanceMaterial = new T.MeshStandardMaterial({

      color: 0xffffff,

      roughness: .9,
      metalness: 0,
      flatShading: true

    });

    groups.forEach(objects => {

      if (objects.length < 6) return;

      const batch = new T.InstancedMesh(

        objects[0].geometry,

        instanceMaterial,

        objects.length

      );

      batch.castShadow = false;
      batch.receiveShadow = true;
      batch.frustumCulled = false;

      const local = new T.Matrix4();

      objects.forEach((obj, index) => {

        local.multiplyMatrices(

          inverse,

          obj.matrixWorld

        );

        batch.setMatrixAt(index, local);

        batch.setColorAt(

          index,

          obj.material.color

        );

      });

      objects.forEach(obj => {

        obj.parent.remove(obj);

      });

      batch.instanceMatrix.needsUpdate = true;

      if (batch.instanceColor) {

        batch.instanceColor.needsUpdate = true;

      }

      WORLD.add(batch);

    });

  }

  processMaterials();

  batchDecorations();

  /* ========================================================
     19. УЛУЧШЕННОЕ ОСВЕЩЕНИЕ
     ======================================================== */

  const lightColors = {

    night: color('#ffdfcc'),

    day: color('#fff0d5'),

    sunset: color('#ffad7f'),

    hemiNight: color('#c6d2ff'),

    hemiDay: color('#e0ebff'),

    hemiSunset: color('#f2acc6')

  };

  function lighting(t, dt) {

    const targetSunset = atmosphere === 2 ? 1 : 0;

    sunsetMix +=

      (targetSunset - sunsetMix) *

      (1 - Math.exp(-dt * 2.9));

    const daylight = dayMix;

    key.color.copy(lightColors.night);

    key.color.lerp(

      lightColors.day,

      daylight

    );

    key.color.lerp(

      lightColors.sunset,

      sunsetMix

    );

    key.intensity =
      1.12 + daylight * .48 + sunsetMix * .17;

    hemi.color.copy(

      lightColors.hemiNight

    );

    hemi.color.lerp(

      lightColors.hemiDay,

      daylight

    );

    hemi.color.lerp(

      lightColors.hemiSunset,

      sunsetMix * .58

    );

    hemi.intensity =

      .92 +

      daylight * .17;

    fill.intensity =

      .19 +

      sunsetMix * .15;

    rim.intensity =

      .72 -

      daylight * .32;

    houseLight.intensity =

      1.05 *

      (1 - daylight * .91);

    starMaterial.opacity =

      (.92 + Math.sin(t * .75) * .07) *

      (1 - daylight) *

      (1 - sunsetMix * .72);

    for (const item of extraLamps) {

      item.glass.scale.y =

        .29 +

        Math.sin(t * 3 + item.phase) * .008;

    }

  }

  /* ========================================================
     20. ДОПОЛНИТЕЛЬНЫЕ АНИМАЦИИ
     ======================================================== */

  function extraAnimation(t) {

    const motion = reduced ? 0 : t;

    const swingTime = t - swingStarted;

    const swingStrength =

      swingTime < 9

        ? Math.exp(-swingTime * .43) * .55
        : 0;

    swingSeat.rotation.x =

      Math.sin(motion * 1.25) * .038 +

      Math.sin(motion * 3.2) * swingStrength;

    extraFlowers.forEach(item => {

      item.head.rotation.z =

        Math.sin(motion * 1.46 + item.phase) * .103;

      item.head.rotation.x =

        Math.cos(motion * 1.11 + item.phase) * .067;

    });

    fallingPetals.forEach(item => {

      const p =

        (item.phase + motion * item.speed) % 1;

      const px =

        item.x +

        Math.sin(motion * .78 + item.offset) * .47;

      const pz =

        item.z +

        Math.cos(motion * .53 + item.offset) * .38;

      const surfaceHeight =

        Math.sqrt(

          Math.max(

            0,

            R * R - px * px - pz * pz

          )

        );

      item.mesh.position.set(

        px,

        surfaceHeight + (1 - p) * 3.6 + .08,

        pz

      );

      item.mesh.rotation.x =
        motion * 1.9 + item.offset;

      item.mesh.rotation.y =
        motion * .8 + item.offset;

      item.mesh.rotation.z =
        motion * 1.1 + item.offset;

    });

    if (petTime > 0 && t - petTime < 2.5) {

      dog.rotation.z =
        Math.sin(motion * 8) * .07;

    } else {

      dog.rotation.z =
        Math.sin(motion * 1.3) * .015;

    }

    cat.rotation.z =
      Math.sin(motion * .9) * .018;

    dogLegs.forEach((leg, i) => {

      leg.rotation.x =

        petTime > 0 && t - petTime < 2

          ? Math.sin(motion * 8 + i * PI) * .12
          : 0;

    });

  }

  /* ========================================================
     21. ПОДКЛЮЧЕНИЕ К ОСНОВНОМУ ЦИКЛУ
     ======================================================== */

  let lastFrame = clock.elapsedTime;

  const originalBeforeRender = scene.onBeforeRender;

  scene.onBeforeRender = function (...args) {

    if (originalBeforeRender) {

      originalBeforeRender.apply(this, args);

    }

    const t = clock.elapsedTime;

    const dt = Math.min(

      .05,

      Math.max(.001, t - lastFrame)

    );

    lastFrame = t;

    updateCamera(t);

    lighting(t, dt);

    extraAnimation(t);

    WORLD.updateMatrixWorld(true);

  };

  const originalAfterRender = scene.onAfterRender;

  scene.onAfterRender = function (...args) {

    if (originalAfterRender) {

      originalAfterRender.apply(this, args);

    }

    if (screenshotRequested) {

      screenshotRequested = false;

      saveScreenshot();

    }

  };

  /* ========================================================
     22. ПРИВЕТСТВИЕ
     ======================================================== */

  $('start').addEventListener('click', () => {

    setTimeout(() => {

      if (!$('modal').classList.contains('open')) {

        launchShootingStar();

      }

    }, 3400);

  });

  addEventListener('keydown', event => {

    if (event.key === 'Escape' && photoMode) {

      enablePhotoMode(false);

    }

  });

  console.log(

    '%c EVOLA 2.0 ',

    'color:#ffbbcf;background:#23172f;' +
    'font-size:19px;padding:10px;border-radius:8px;'

  );

  console.log(

    'Маленькая планета для одной особенной девочки.'

  );

})();

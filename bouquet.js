/* ============================================================
   EVOLA — PEONY ATELIER
   ============================================================ */

(() => {

  const palettes = [

    ['#6a1031', '#a71c4d', '#d43567', '#ef7097'],

    ['#a72e58', '#db517c', '#f18daf', '#ffc2d1'],

    ['#bd6d80', '#e994a7', '#f8bdc1', '#ffe2d9'],

    ['#c98980', '#eab1a0', '#f7d4bd', '#fff1d8'],

    ['#702443', '#a23764', '#cc6892', '#ec9bb8'],

    /* Дополнительные сорта из настоящего сада (indices 5–8). */
    ['#d9d5df', '#f4f0e7', '#fffaf2', '#ffffff'],
    ['#a91e49', '#d73a68', '#f16b91', '#ffc2ce'],
    ['#d8c49e', '#ead9b8', '#f5e7ca', '#fff9ea'],
    ['#64132d', '#921936', '#d73a68', '#e8bf7b']

  ];

  const gardenPaletteMap = [0, 1, 5, 4, 6, 3, 7, 8];
  const gardenVarietyNames = [
    'Евочка', 'Нежность', 'Первый снег', 'Вечернее небо',
    'Поцелуй', 'Рассвет', 'Маленькое чудо', 'Димочкин любимый'
  ];
  let gardenSource = null;

  const wraps = [

    '#85324e',

    '#e3bea0',

    '#d988a5',

    '#52688e',

    '#e2d2b6'

  ];

  const ribbons = [

    '#982343',

    '#faf0d6',

    '#d19c58',

    '#a96584',

    '#365589'

  ];

  const state = {

    flowers: 0,

    wrap: 1,

    ribbon: 0,

    count: 13,

    seed: 2311

  };

  const saved = read('bouquet', null);

  if (saved) {

    for (const key of Object.keys(state)) {

      if (Number.isInteger(saved[key])) {

        state[key] = saved[key];

      }

    }

  }

  state.flowers = Math.max(0, Math.min(palettes.length - 1, state.flowers));

  state.wrap = Math.max(0, Math.min(4, state.wrap));

  state.ribbon = Math.max(0, Math.min(4, state.ribbon));

  state.count = Math.max(5, Math.min(31, state.count));

  function randomGenerator(seed) {

    return () => {

      seed = (
        seed * 1664525 + 1013904223
      ) >>> 0;

      return seed / 4294967296;

    };

  }

  function drawBouquet(canvas) {

    const ctx = canvas.getContext('2d');

    const W = canvas.width;

    const H = canvas.height;

    const rnd = randomGenerator(state.seed);

    const pi = Math.PI;

    const tau = pi * 2;

    const palette = palettes[state.flowers];

    const wrap = wraps[state.wrap];

    const ribbon = ribbons[state.ribbon];

    ctx.clearRect(0, 0, W, H);

    function ellipse(x, y, rx, ry, angle, fill) {

      ctx.beginPath();

      ctx.ellipse(
        x, y, rx, ry, angle, 0, tau
      );

      ctx.fillStyle = fill;

      ctx.fill();

    }

    function line(x1, y1, x2, y2, width, color) {

      ctx.beginPath();

      ctx.moveTo(x1, y1);

      ctx.lineTo(x2, y2);

      ctx.strokeStyle = color;

      ctx.lineWidth = width;

      ctx.lineCap = 'round';

      ctx.stroke();

    }

    function polygon(points, fill) {

      ctx.beginPath();

      ctx.moveTo(...points[0]);

      points.slice(1).forEach(p => {

        ctx.lineTo(...p);

      });

      ctx.closePath();

      ctx.fillStyle = fill;

      ctx.fill();

    }

    const background = ctx.createRadialGradient(

      450, 380, 80,

      450, 600, 780

    );

    background.addColorStop(0, '#fffaf1');
    background.addColorStop(.6, '#f9e6df');
    background.addColorStop(1, '#edcdd2');

    ctx.fillStyle = background;

    ctx.fillRect(0, 0, W, H);

    for (let i = 0; i < 180; i++) {

      ellipse(

        rnd() * W,

        rnd() * H,

        rnd() * 2 + .5,

        rnd() * 2 + .5,

        0,

        '#ffffff80'

      );

    }

    ctx.strokeStyle = '#b86a7a40';

    ctx.lineWidth = 2;

    ctx.strokeRect(35, 35, 830, 1130);

    ctx.textAlign = 'center';

    ctx.fillStyle = '#9e3458';

    ctx.font = '600 62px "Cormorant Garamond", serif';

    ctx.fillText('Пионы для Евочки', 450, 130);

    ctx.font = '500 19px Manrope, sans-serif';

    ctx.fillStyle = '#9a6979';

    ctx.fillText(

      'С А М О Й   О С О Б Е Н Н О Й',

      450, 176

    );

    const flowers = [];

    for (let i = 0; i < state.count; i++) {

      const ratio = Math.sqrt(

        i / Math.max(1, state.count - 1)

      );

      const a = i * 2.39996;

      const x = 450 +

        Math.cos(a) * ratio * 258 +

        (rnd() - .5) * 15;

      const y = 453 +

        Math.sin(a) * ratio * 183 +

        (rnd() - .5) * 16;

      const r =

        Math.max(54, 101 - state.count * 1.1) *

        (.87 + rnd() * .27);

      flowers.push({ x, y, r });

    }

    ctx.save();

    ctx.shadowColor = '#7c39452b';

    ctx.shadowBlur = 35;

    ctx.shadowOffsetY = 23;

    polygon([

      [111, 410],

      [460, 310],

      [794, 415],

      [549, 946],

      [338, 946]

    ], wrap);

    ctx.restore();

    polygon([

      [119, 410],

      [310, 324],

      [460, 921],

      [340, 935]

    ], '#fff6e19a');

    polygon([

      [790, 424],

      [605, 326],

      [425, 922],

      [540, 937]

    ], '#ffffff65');

    for (let i = 0; i < 27; i++) {

      const angle = rnd() * tau;

      const x = 450 + Math.cos(angle) * 286;

      const y = 480 + Math.sin(angle) * 204;

      ctx.save();

      ctx.translate(x, y);

      ctx.rotate(angle);

      ctx.beginPath();

      ctx.moveTo(-55, 0);

      ctx.quadraticCurveTo(0, -43, 65, 0);

      ctx.quadraticCurveTo(0, 40, -55, 0);

      ctx.fillStyle = [

        '#527553',

        '#69885b',

        '#769b64',

        '#8eaa74'

      ][Math.floor(rnd() * 4)];

      ctx.fill();

      line(-33, 0, 48, 0, 2, '#d8e3a850');

      ctx.restore();

    }

    for (const flower of flowers) {

      line(

        flower.x,

        flower.y,

        450 + (rnd() - .5) * 65,

        855,

        6,

        '#557b4a'

      );

    }

    function petal(x, y, radius, rotation, fill) {

      ctx.save();

      ctx.translate(x, y);

      ctx.rotate(rotation);

      ctx.beginPath();

      ctx.moveTo(0, radius * .78);

      ctx.bezierCurveTo(

        -radius * .55, radius * .45,

        -radius * .91, -radius * .3,

        -radius * .45, -radius * .72

      );

      ctx.bezierCurveTo(

        -radius * .17, -radius * 1.03,

        radius * .14, -radius * .9,

        radius * .43, -radius * .71

      );

      ctx.bezierCurveTo(

        radius * .99, -radius * .36,

        radius * .56, radius * .61,

        0, radius * .78

      );

      ctx.fillStyle = fill;

      ctx.fill();

      ctx.strokeStyle = '#ffffff26';

      ctx.lineWidth = 1.35;

      ctx.stroke();

      ctx.restore();

    }

    function peony(flower) {

      const { x, y, r } = flower;

      ctx.save();

      ctx.shadowBlur = 19;

      ctx.shadowColor = '#77163330';

      ctx.shadowOffsetY = 9;

      ellipse(

        x, y,

        r * .83, r * .8,

        0,

        palette[0]

      );

      ctx.restore();

      const baseRotation = rnd() * tau;

      for (let layer = 0; layer < 5; layer++) {

        const count = 15 - layer * 2;

        const spread = r * (.58 - layer * .119);

        const size = r * (.54 - layer * .065);

        for (let i = 0; i < count; i++) {

          const angle =

            i / count * tau +

            layer * .45 +

            baseRotation +

            (rnd() - .5) * .29;

          const offset = spread * (.91 + rnd() * .2);

          const index = Math.min(

            3,

            Math.max(

              0,

              Math.floor(layer * .68 + rnd() * 1.4)

            )

          );

          petal(

            x + Math.cos(angle) * offset,

            y + Math.sin(angle) * offset,

            size * (.85 + rnd() * .3),

            angle + pi / 2,

            palette[index]

          );

        }

      }

      for (let i = 0; i < 8; i++) {

        ellipse(

          x + (rnd() - .5) * r * .22,

          y + (rnd() - .5) * r * .22,

          2.4, 3.6,

          rnd() * tau,

          '#ffcc8a'

        );

      }

    }

    flowers.sort((a, b) => a.y - b.y);

    flowers.forEach(peony);

    polygon([

      [132, 562],

      [450, 753],

      [746, 570],

      [535, 944],

      [352, 944]

    ], wrap);

    polygon([

      [132, 562],

      [450, 753],

      [392, 945],

      [352, 944]

    ], '#ffffff35');

    polygon([

      [746, 570],

      [450, 753],

      [504, 945],

      [535, 944]

    ], '#3210291c');

    line(325, 820, 575, 825, 28, ribbon);

    ctx.save();

    ctx.translate(450, 822);

    for (const side of [-1, 1]) {

      ctx.beginPath();

      ctx.moveTo(0, 0);

      ctx.bezierCurveTo(

        side * 64, -95,

        side * 154, -48,

        side * 96, 7

      );

      ctx.bezierCurveTo(

        side * 52, 44,

        side * 22, 23,

        0, 0

      );

      ctx.fillStyle = ribbon;

      ctx.fill();

      ctx.strokeStyle = '#ffffff40';

      ctx.lineWidth = 3;

      ctx.stroke();

      polygon([

        [side * 16, 10],

        [side * 67, 135],

        [side * 41, 122],

        [side * 21, 147],

        [0, 13]

      ], ribbon);

    }

    ellipse(0, 0, 28, 23, 0, ribbon);

    ctx.restore();

    ctx.fillStyle = '#9a3457';

    ctx.font = '500 48px "Caveat", cursive';

    ctx.fillText(

      'Просто потому, что ты есть.',

      450,

      1040

    );

    ctx.fillStyle = '#89556c';

    ctx.font = '500 19px Manrope, sans-serif';

    ctx.fillText(

      'E V O L A     ·     23 ноября',

      450,

      1114

    );

  }

  window.openBouquetStudio = function (options = {}) {

    discover(3);

    gardenSource = Number.isInteger(options.gardenVariety) &&
      options.gardenVariety >= 0 && options.gardenVariety < gardenPaletteMap.length
      ? options.gardenVariety
      : null;

    if (gardenSource !== null) {
      state.flowers = gardenPaletteMap[gardenSource];
    }

    function swatches(key, values) {

      return values.map((value, index) => `

        <button
          aria-label="Цвет ${index + 1}"
          class="evo-swatch ${
            state[key] === index ? 'chosen' : ''
          }"
          data-swatch="${key}"
          data-index="${index}"
          style="background:${value}">
        </button>

      `).join('');

    }

    openModal(`

      <div class="symbol">✿</div>

      <h2 id="modalTitle">Букет для тебя</h2>

      <p>
        Выбирай любые пионы.
        Здесь их хватит на целую жизнь.
      </p>

      <p id="gardenSourceNote" class="evo-quiet" hidden></p>

      <canvas
        id="bouquetCanvas"
        class="evo-preview"
        width="900"
        height="1200">
      </canvas>

      <div class="evo-section-title">
        Цвет пионов
      </div>

      <div class="evo-swatches">

        ${swatches(
          'flowers',
          palettes.map(p => p[2])
        )}

      </div>

      <div class="evo-section-title">
        Упаковка
      </div>

      <div class="evo-swatches">

        ${swatches('wrap', wraps)}

      </div>

      <div class="evo-section-title">
        Ленточка
      </div>

      <div class="evo-swatches">

        ${swatches('ribbon', ribbons)}

      </div>

      <div class="evo-section-title">
        Количество пионов
      </div>

      <div class="evo-count" id="flowerCount">
        ${state.count}
      </div>

      <input
        type="range"
        min="5"
        max="31"
        step="2"
        value="${state.count}"
        id="bouquetRange"
        class="evo-range"
        aria-label="Количество пионов">

      <button id="bouquetRefresh"
              class="evo-secondary">
        Пересобрать букет
      </button>

      <button id="bouquetDownload"
              class="primary evo-full">
        Сохранить открытку ♡
      </button>

      <div class="hand">
        Твои любимые цветы.
      </div>

    `);

    const canvas = $('bouquetCanvas');

    function refresh() {

      save('bouquet', state);

      drawBouquet(canvas);

      $('flowerCount').textContent = state.count;

      const note = $('gardenSourceNote');
      const download = $('bouquetDownload');
      if (gardenSource !== null && window.EVOLA && EVOLA.garden) {
        const available = EVOLA.garden.inventory(gardenSource);
        note.hidden = false;
        note.textContent = `Сорт «${gardenVarietyNames[gardenSource]}» из твоего сада. В корзине ${available} пионов, для этого букета нужно ${state.count}. При скачивании они перейдут из сада в букет.`;
        download.disabled = available < state.count;
      } else {
        note.hidden = true;
        download.disabled = false;
      }

    }

    document.querySelectorAll('[data-swatch]')
      .forEach(button => {

        button.onclick = () => {

          const key = button.dataset.swatch;

          state[key] = Number(button.dataset.index);

          if (key === 'flowers' && gardenSource !== null &&
              state.flowers !== gardenPaletteMap[gardenSource]) {
            gardenSource = null;
          }

          document.querySelectorAll(

            `[data-swatch="${key}"]`

          ).forEach(other => {

            other.classList.toggle(

              'chosen',

              button === other

            );

          });

          refresh();

        };

      });

    $('bouquetRange').oninput = event => {

      state.count = Number(event.target.value);

      refresh();

    };

    $('bouquetRefresh').onclick = () => {

      state.seed = Math.floor(Math.random() * 100000);

      refresh();

    };

    $('bouquetDownload').onclick = () => {

      canvas.toBlob(blob => {

        if (!blob) {
          toast('Не удалось создать открытку.');
          return;
        }

        if (gardenSource !== null && window.EVOLA && EVOLA.garden &&
            !EVOLA.garden.consume(gardenSource, state.count)) {
          toast('В корзине недостаточно пионов этого сорта.');
          refresh();
          return;
        }

        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.href = url;
        link.download = 'Пионы-для-Евочки.png';
        document.body.appendChild(link);
        link.click();
        link.remove();

        setTimeout(() => URL.revokeObjectURL(url), 20000);

        if (window.EVOLA && EVOLA.album) {
          EVOLA.album.add(blob, {
            title: gardenSource !== null
              ? `Букет «${gardenVarietyNames[gardenSource]}»`
              : 'Букет для Евочки',
            kind: 'bouquet',
            caption: 'Твои любимые пионы. Все до одного — для тебя.'
          }).catch(() => {});
        }

        toast('Открытка готова и сохранена в альбом ♡', 2600);

      }, 'image/png');

    };

    refresh();

    if (document.fonts) {

      document.fonts.ready.then(() => {

        if (canvas.isConnected) {

          drawBouquet(canvas);

        }

      });

    }

  };

  window.EvolaBouquet = {
    open: window.openBouquetStudio,
    gardenPaletteMap: [...gardenPaletteMap],
    varieties: [...gardenVarietyNames]
  };

})();

/* ============================================================
   EVOLA 2.0
   COZY ROOM
   ============================================================ */

(() => {

  let lamp = true;
  let fire = true;

  window.openEvolaRoom = function () {

    discover(0);

    openModal(`
      <div class="symbol">⌂</div>

      <h2 id="modalTitle">Домик Евочки</h2>

      <div class="room-view">

        <svg viewBox="0 0 420 350"
             xmlns="http://www.w3.org/2000/svg">

          <defs>

            <linearGradient id="wallLeft"
                            x1="0" y1="0"
                            x2="1" y2="1">

              <stop offset="0%" stop-color="#ab7a77"/>
              <stop offset="100%" stop-color="#805262"/>

            </linearGradient>

            <linearGradient id="wallRight"
                            x1="0" y1="0"
                            x2="0" y2="1">

              <stop offset="0%" stop-color="#784b61"/>
              <stop offset="100%" stop-color="#503852"/>

            </linearGradient>

            <linearGradient id="floor"
                            x1="0" y1="0"
                            x2="0" y2="1">

              <stop offset="0%" stop-color="#b77d58"/>
              <stop offset="100%" stop-color="#744536"/>

            </linearGradient>

            <linearGradient id="windowSky"
                            x1="0" y1="0"
                            x2="0" y2="1">

              <stop offset="0%" stop-color="#16264c"/>
              <stop offset="100%" stop-color="#526395"/>

            </linearGradient>

            <radialGradient id="roomLight">

              <stop offset="0%"
                    stop-color="#ffdc88"
                    stop-opacity=".42"/>

              <stop offset="100%"
                    stop-color="#ffdc88"
                    stop-opacity="0"/>

            </radialGradient>

            <radialGradient id="fireGlow">

              <stop offset="0%"
                    stop-color="#ffad44"
                    stop-opacity=".65"/>

              <stop offset="100%"
                    stop-color="#ffad44"
                    stop-opacity="0"/>

            </radialGradient>

          </defs>

          <!-- Стены -->

          <rect width="420" height="350" fill="#33273f"/>

          <path d="M0 0 H420 V220 H0Z"
                fill="url(#wallRight)"/>

          <path d="M0 0 H143 V212 L0 251Z"
                fill="url(#wallLeft)"/>

          <path d="M143 0 V215"
                stroke="#4b3344"
                stroke-width="8"/>

          <!-- Пол -->

          <path d="M0 235 L144 202 L420 219 V350 H0Z"
                fill="url(#floor)"/>

          <g stroke="#53362f"
             stroke-width="1.5"
             opacity=".35">

            <path d="M0 253 L420 238"/>
            <path d="M0 276 L420 260"/>
            <path d="M0 302 L420 287"/>
            <path d="M0 336 L420 320"/>

            <path d="M70 218 L10 350"/>
            <path d="M145 206 L110 350"/>
            <path d="M230 206 L240 350"/>
            <path d="M313 213 L350 350"/>

          </g>

          <!-- Коврик -->

          <ellipse cx="212" cy="280"
                   rx="126" ry="48"
                   fill="#643746"/>

          <ellipse cx="212" cy="277"
                   rx="121" ry="44"
                   fill="#be6e78"/>

          <ellipse cx="212" cy="277"
                   rx="109" ry="37"
                   fill="none"
                   stroke="#f0b49d"
                   stroke-width="2"
                   stroke-dasharray="5 5"/>

          <!-- Окно -->

          <g data-room="window">

            <rect x="159" y="28"
                  width="116" height="119"
                  rx="7" fill="#503746"/>

            <rect x="166" y="35"
                  width="102" height="103"
                  rx="3"
                  fill="url(#windowSky)"/>

            <circle cx="235" cy="61"
                    r="15"
                    fill="#fff0c9"/>

            <circle cx="241" cy="54"
                    r="13"
                    fill="#233460"/>

            <g fill="#fff4d7">

              <circle cx="182" cy="52" r="1.5"/>
              <circle cx="197" cy="72" r="1"/>
              <circle cx="254" cy="84" r="1.3"/>
              <circle cx="215" cy="44" r="1.4"/>
              <circle cx="207" cy="89" r="1.2"/>
              <circle cx="249" cy="49" r="1"/>

            </g>

            <path d="M166 115 L184 91 L198 117
                     L222 98 L247 120 L266 102
                     V137 H166Z"
                  fill="#243654"/>

            <path d="M166 128 L194 112 L219 128
                     L246 113 L268 124 V138 H166Z"
                  fill="#1a2947"/>

            <path d="M217 35 V139 M166 87 H267"
                  stroke="#b37f66"
                  stroke-width="5"/>

            <rect x="151" y="138"
                  width="131" height="9"
                  rx="3" fill="#e2a17b"/>

            <path d="M153 27 Q179 66 167 144
                     L148 144 L147 28Z"
                  fill="#a94164"/>

            <path d="M280 27 Q257 70 272 144
                     H289 V27Z"
                  fill="#ac4568"/>

          </g>

          <!-- Книжная полка -->

          <g data-room="books">

            <rect x="13" y="44"
                  width="111" height="125"
                  rx="5" fill="#643d38"/>

            <rect x="20" y="51"
                  width="97" height="111"
                  fill="#472f35"/>

            <rect x="13" y="104"
                  width="111" height="7"
                  fill="#b57b54"/>

            <rect x="13" y="159"
                  width="111" height="8"
                  fill="#b57b54"/>

            <rect x="24" y="67"
                  width="12" height="37"
                  fill="#bf5264"/>

            <rect x="38" y="61"
                  width="12" height="43"
                  fill="#e4b68e"/>

            <rect x="52" y="72"
                  width="13" height="32"
                  fill="#72958b"/>

            <rect x="68" y="63"
                  width="12" height="41"
                  fill="#8c83aa"/>

            <path d="M81 66 L94 62 L106 100
                     L94 104Z"
                  fill="#d89a64"/>

            <rect x="23" y="123"
                  width="17" height="36"
                  fill="#7797b0"/>

            <rect x="42" y="119"
                  width="14" height="40"
                  fill="#d07186"/>

            <rect x="58" y="128"
                  width="16" height="31"
                  fill="#e8bd86"/>

            <rect x="76" y="118"
                  width="11" height="41"
                  fill="#8eaf83"/>

          </g>

          <!-- Рамочка -->

          <g data-room="frame">

            <rect x="307" y="26"
                  width="76" height="70"
                  rx="5" fill="#c09164"/>

            <rect x="313" y="32"
                  width="64" height="58"
                  fill="#ffdfb9"/>

            <rect x="319" y="38"
                  width="52" height="46"
                  fill="#f3ccb0"/>

            <path d="M345 72
                     C321 53 339 45 345 55
                     C351 45 369 53 345 72Z"
                  fill="#bf7180"/>

          </g>

          <!-- Камин -->

          <g data-room="fire">

            <rect x="294" y="128"
                  width="105" height="105"
                  rx="5" fill="#c48c77"/>

            <rect x="304" y="139"
                  width="85" height="94"
                  rx="3" fill="#a16c63"/>

            <path d="M313 226 V181
                     Q346 144 380 181
                     V226Z"
                  fill="#422634"/>

            <rect x="284" y="119"
                  width="125" height="14"
                  rx="4" fill="#d9a17d"/>

            <rect x="288" y="225"
                  width="117" height="12"
                  rx="3" fill="#d09a75"/>

            <g id="fireContent">

              <circle cx="346" cy="198"
                      r="69" fill="url(#fireGlow)"/>

              <rect x="325" y="212"
                    width="46" height="8"
                    rx="4" fill="#713e2c"
                    transform="rotate(-12 348 216)"/>

              <rect x="324" y="212"
                    width="46" height="8"
                    rx="4" fill="#8c4f2e"
                    transform="rotate(12 348 216)"/>

              <g class="room-fire">

                <path d="M347 218
                         Q319 211 333 187
                         Q341 198 345 172
                         Q373 197 359 211Z"
                      fill="#ff7f32"/>

                <path d="M348 217
                         Q332 209 347 190
                         Q354 203 358 209Z"
                      fill="#ffdd71"/>

              </g>

            </g>

          </g>

          <!-- Лампа -->

          <g data-room="lamp">

            <ellipse cx="271" cy="229"
                     rx="19" ry="5"
                     fill="#704339"/>

            <rect x="268" y="157"
                  width="6" height="73"
                  rx="3" fill="#9a654a"/>

            <circle id="lampLight"
                    cx="271" cy="164" r="99"
                    fill="url(#roomLight)"/>

            <path id="lampShade"
                  d="M249 134 H292 L303 169
                     H237Z"
                  fill="#ffdb8c"/>

            <ellipse cx="270" cy="169"
                     rx="33" ry="5"
                     fill="#f2ae66"/>

          </g>

          <!-- Диван -->

          <g data-room="sofa">

            <rect x="35" y="179"
                  width="167" height="86"
                  rx="22" fill="#71334e"/>

            <rect x="42" y="167"
                  width="156" height="70"
                  rx="20" fill="#a54667"/>

            <rect x="48" y="174"
                  width="69" height="54"
                  rx="15" fill="#b85674"/>

            <rect x="121" y="174"
                  width="69" height="54"
                  rx="15" fill="#b85674"/>

            <rect x="40" y="218"
                  width="163" height="38"
                  rx="15" fill="#c1657f"/>

            <rect x="25" y="199"
                  width="28" height="66"
                  rx="13" fill="#973c5d"/>

            <rect x="188" y="199"
                  width="28" height="66"
                  rx="13" fill="#973c5d"/>

            <rect x="58" y="190"
                  width="40" height="34"
                  rx="9" fill="#f6d1b0"
                  transform="rotate(-12 78 207)"/>

            <rect x="146" y="187"
                  width="34" height="37"
                  rx="8" fill="#e8abc1"
                  transform="rotate(12 163 205)"/>

          </g>

          <!-- Спящая кошечка -->

          <g data-room="cat">

            <g class="room-sleep">

              <ellipse cx="132" cy="222"
                       rx="34" ry="15"
                       fill="#f2d2a6"/>

              <ellipse cx="143" cy="222"
                       rx="19" ry="13"
                       fill="#d99466"/>

              <path d="M99 208 L100 189 L113 202
                       L126 190 L131 211Z"
                    fill="#edbe91"/>

              <ellipse cx="115" cy="211"
                       rx="19" ry="16"
                       fill="#ffe2b6"/>

              <path d="M104 211 Q108 215 112 211
                       M118 211 Q122 215 126 211"
                    fill="none"
                    stroke="#533b3a"
                    stroke-width="1.8"
                    stroke-linecap="round"/>

              <circle cx="115" cy="216"
                      r="2" fill="#db8c8a"/>

            </g>

          </g>

          <!-- Столик -->

          <g>

            <ellipse cx="252" cy="299"
                     rx="67" ry="18"
                     fill="#56353b"
                     opacity=".4"/>

            <rect x="229" y="268"
                  width="9" height="36"
                  fill="#71432e"/>

            <rect x="279" y="268"
                  width="9" height="36"
                  fill="#71432e"/>

            <ellipse cx="257" cy="269"
                     rx="63" ry="25"
                     fill="#8e523b"/>

            <ellipse cx="257" cy="264"
                     rx="63" ry="25"
                     fill="#d89a6c"/>

          </g>

          <!-- Чай -->

          <g data-room="tea">

            <ellipse cx="233" cy="267"
                     rx="20" ry="7"
                     fill="#e8c5a1"/>

            <path d="M222 246 H244
                     V258 Q242 269 233 269
                     Q222 269 222 258Z"
                  fill="#fff0d8"/>

            <ellipse cx="233" cy="246"
                     rx="11" ry="4"
                     fill="#915330"/>

            <path d="M244 249 Q257 249 244 261"
                  fill="none"
                  stroke="#fff0d8"
                  stroke-width="4"/>

            <g class="room-steam"
               fill="none"
               stroke="#fff3db"
               stroke-width="2">

              <path d="M230 240 Q224 234 231 227"/>
              <path d="M238 240 Q232 230 239 222"/>

            </g>

          </g>

          <!-- Ваза с пионами -->

          <g data-room="flowers">

            <path d="M270 239 Q264 263 277 267
                     Q290 263 284 239Z"
                  fill="#8baac0"/>

            <path d="M277 241 L266 220
                     M277 241 L278 213
                     M277 241 L290 220"
                  stroke="#597b52"
                  stroke-width="2"/>

            ${[
              [264, 220, '#b93562'],
              [277, 212, '#ec83a0'],
              [291, 221, '#d85074']
            ].map(([x, y, color]) => `

              <g fill="${color}">

                <circle cx="${x}" cy="${y}" r="9"/>

                <circle cx="${x - 5}" cy="${y + 3}" r="7"/>

                <circle cx="${x + 5}" cy="${y + 3}" r="7"/>

                <circle cx="${x}" cy="${y - 3}"
                        r="5" fill="#ffafbf"/>

              </g>

            `).join('')}

          </g>

          <!-- Щенок на коврике -->

          <g data-room="dog">

            <ellipse cx="139" cy="294"
                     rx="42" ry="14"
                     fill="#743e47"
                     opacity=".3"/>

            <g class="room-sleep">

              <ellipse cx="143" cy="283"
                       rx="33" ry="21"
                       fill="#d99252"/>

              <ellipse cx="126" cy="292"
                       rx="15" ry="7"
                       fill="#f7c78d"/>

              <ellipse cx="159" cy="292"
                       rx="15" ry="7"
                       fill="#f7c78d"/>

              <ellipse cx="139" cy="267"
                       rx="24" ry="23"
                       fill="#f1b66e"/>

              <ellipse cx="117" cy="268"
                       rx="10" ry="17"
                       fill="#ae6840"/>

              <ellipse cx="161" cy="268"
                       rx="10" ry="17"
                       fill="#ae6840"/>

              <ellipse cx="139" cy="277"
                       rx="13" ry="9"
                       fill="#ffe0ae"/>

              <ellipse cx="139" cy="273"
                       rx="5" ry="3.5"
                       fill="#392839"/>

              <path d="M125 267 Q129 271 133 267
                       M145 267 Q149 271 153 267"
                    fill="none"
                    stroke="#45313a"
                    stroke-width="2"
                    stroke-linecap="round"/>

            </g>

          </g>

          <!-- Гирлянда -->

          <path d="M0 7
                   Q70 43 140 9
                   Q209 35 278 8
                   Q350 35 420 7"
                stroke="#583a49"
                stroke-width="2"
                fill="none"/>

          ${Array.from({length: 15}, (_, i) => {

            const x = 14 + i * 28;
            const y = 10 + 10 * Math.sin(
              ((x % 140) / 140) * Math.PI
            );

            return `
              <circle cx="${x}" cy="${y}"
                      r="9" fill="#fbd685" opacity=".18"/>

              <circle cx="${x}" cy="${y}"
                      r="3.6" fill="#ffe5a2"/>
            `;

          }).join('')}

          <rect id="roomDarkness"
                width="420" height="350"
                fill="#0e173f"
                opacity="0"
                pointer-events="none"/>

        </svg>

      </div>

      <div id="roomCaption" class="room-caption">
        Добро пожаловать домой, Евочка.
        Попробуй нажать на лампу, камин или питомцев.
      </div>

      <div class="room-actions">

        <button id="roomLampButton">
          ☀ Свет
        </button>

        <button id="roomFireButton">
          ♨ Камин
        </button>

        <button id="roomMusicButton">
          ♫ Музыка
        </button>

      </div>

      <div class="hand">
        Здесь всегда будут ждать тебя.
      </div>
    `);

    function caption(text) {
      $('roomCaption').textContent = text;
    }

    function refreshRoom() {

      $('roomDarkness').setAttribute(
        'opacity',
        lamp ? '0' : '.35'
      );

      $('lampLight').setAttribute(
        'opacity',
        lamp ? '1' : '0'
      );

      $('lampShade').setAttribute(
        'fill',
        lamp ? '#ffdb8c' : '#997565'
      );

      $('fireContent').setAttribute(
        'opacity',
        fire ? '1' : '0'
      );

    }

    function switchLamp() {

      lamp = !lamp;
      refreshRoom();

      caption(
        lamp
          ? 'Вот так лучше. Теперь можно почитать книжку.'
          : 'Тише… Кажется, Бублик уже засыпает.'
      );

    }

    function switchFire() {

      fire = !fire;
      refreshRoom();

      caption(
        fire
          ? 'Теперь стало ещё уютнее. Осталось только укутаться в плед.'
          : 'Угольки затихли. В комнате стало совсем тихо.'
      );

    }

    function roomAction(type) {

      switch (type) {

        case 'lamp':

          switchLamp();

          break;

        case 'fire':

          switchFire();

          break;

        case 'frame':

          caption(
            'Здесь однажды появится наша первая совместная фотография. Место для неё я уже забронировал. ♡'
          );

          break;

        case 'books':

          caption(
            'На полке лежит книга «1000 способов заставить Евочку улыбнуться». Я пока пишу первую главу.'
          );

          break;

        case 'window':

          caption(
            'Интересно, если мы одновременно посмотрим на Луну, станет ли расстояние между нами чуть меньше?'
          );

          break;

        case 'tea':

          caption(
            'Твой чай готов. Осторожно, он горячий! А рядом я оставил что-нибудь вкусненькое.'
          );

          break;

        case 'flowers':

          caption(
            'Свежие пионы. Разумеется, для самой красивой девочки в этом домике.'
          );

          break;

        case 'cat':

          discover(2);

          caption(
            'Плюша сонно мурлыкнула и подвинулась, освобождая тебе место.'
          );

          break;

        case 'dog':

          discover(1);

          caption(
            'Бублик услышал твой голос и начал вилять хвостом даже во сне.'
          );

          break;

        case 'sofa':

          caption(
            'Это самый мягкий диван на планете. На нём совершенно официально разрешается отдыхать столько, сколько захочется.'
          );

          break;

      }

    }

    document.querySelectorAll('[data-room]').forEach(item => {

      item.setAttribute('tabindex', '0');
      item.setAttribute('role', 'button');

      item.addEventListener('click', event => {

        roomAction(item.dataset.room);

        if (['dog', 'cat', 'flowers'].includes(
          item.dataset.room
        )) {

          hearts(event.clientX, event.clientY, 5);

        }

      });

      item.addEventListener('keydown', event => {

        if (event.key === 'Enter' || event.key === ' ') {

          event.preventDefault();
          roomAction(item.dataset.room);

        }

      });

    });

    $('roomLampButton').onclick = switchLamp;
    $('roomFireButton').onclick = switchFire;
    $('roomMusicButton').onclick = toggleMusic;

    refreshRoom();

  };

})();

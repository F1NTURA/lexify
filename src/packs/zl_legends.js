/* =====================================================================
   Lexify — пакет zl: персонажи-ЛЕГЕНДЫ (12 штук) + костюм «Химлаб».
   Оригинальные милые маскоты «в духе» узнаваемых архетипов — со своими
   именами и своим дизайном (никаких настоящих персонажей и брендов).
   ===================================================================== */
(() => {
  'use strict';

  /* голова-эллипс своего цвета (когда лицо и тело разного цвета) */
  const skin = col => `<ellipse cx="120" cy="98" rx="64" ry="58" fill="${col}"/>`;
  /* серьёзные/нахмуренные брови (клином к центру) */
  const brows = (col, y = 84, w = 3, l = 20) => `<path d="M82 ${y}l${l} ${w + 3}M158 ${y}l-${l} ${w + 3}" stroke="${col}" stroke-width="${w + 2}" stroke-linecap="round"/>`;

  /* ---------- персонажи ---------- */
  CHAR_LIST.push(
    { id: 'zl_gobbler', name: 'Пухля', price: 300, bio: 'Жёлтый обжора. Проглатывает новые слова не жуя — и просит добавки.' },
    { id: 'zl_pixel', name: 'Пиксель', price: 450, bio: 'Герой из старой игры. Собирает слова как монетки: дзынь — и в карман.' },
    { id: 'zl_rocker', name: 'Шипа', price: 600, bio: 'Рокер с ирокезом. Громче всех кричит верный ответ.' },
    { id: 'zl_plumber', name: 'Трубэн', price: 700, bio: 'Водопроводчик-герой. Прочистит любой затык в голове одним ключом.' },
    { id: 'zl_boxer', name: 'Апперкот', price: 900, bio: 'Боксёр. Выбивает забытые слова из памяти с одного удара.' },
    { id: 'zl_cowboy', name: 'Дикий Сэм', price: 1300, bio: 'Ковбой-дуэлянт. Отвечает быстрее, чем выхватывает кольт.' },
    { id: 'zl_ranger', name: 'Астра', price: 1500, bio: 'Космо-рейнджер. Прилетел за словами с другого конца галактики.' },
    { id: 'zl_detective', name: 'Мистер Мгла', price: 1700, bio: 'Маг-детектив. По одной букве раскроет, что за слово ты забыл.' },
    { id: 'zl_reaper', name: 'Костик', price: 2000, bio: 'Милый жнец. Косит только ошибки, слова бережёт до последнего.' },
    { id: 'zl_chemist', name: 'Профессор Кабум', price: 2400, bio: 'Химик в шляпе. Варит из скучных слов взрывоопасные знания.' },
    { id: 'zl_rich', name: 'Сэр Монетус', price: 3000, bio: 'Богач в цилиндре. Слова для него дороже золота — а золота у него много.' },
    { id: 'zl_street', name: 'Сидж', price: 800, bio: 'Парень с района. Учит слова под бит и со всеми на «ты».' },
    { id: 'zl_puss', name: 'Сапожок', price: 1200, bio: 'Кот в сапогах. Посмотрит большими глазами — и ты повторишь ещё разок.' },
    { id: 'zl_hitman', name: 'Мистер Тихий', price: 1600, bio: 'Агент в идеальном костюме. Устраняет ошибки без лишнего шума.' },
    { id: 'zl_darkcap', name: 'Капитан Апломб', price: 2200, bio: 'Тёмный капитан. Спасает мир, но хочет, чтобы его за это хвалили.' },
    { id: 'zl_warrior', name: 'Кратар', price: 2800, bio: 'Яростный воин. Боевой клич — и забытые слова разбегаются в страхе.' }
  );
  CHAR_LIST.sort((a, b) => a.price - b.price);

  Object.assign(CHAR_ART, {
    /* жёлтый обжора: пухлый, большой живот, пухлые щёки, крошки у рта,
       жуёт пончик, пятно на животе */
    zl_gobbler: {
      body: '#FFD23F', dark: '#E8A91C', belly: '#FFE694', bellyBig: true, cheek: '#FF9BAA', mouthW: 14, mouthDy: 2,
      ears: (c, hat) => hat ? '' : `<path d="M112 46c-4-14 2-24 10-28-2 10 2 16 8 22Z" fill="#E8A91C"/>`,
      mask: () => `<ellipse cx="80" cy="120" rx="12" ry="10" fill="#FFB8C2" opacity=".6"/><ellipse cx="160" cy="120" rx="12" ry="10" fill="#FFB8C2" opacity=".6"/>`
        + `<g fill="#C98A1C"><circle cx="150" cy="134" r="2.4"/><circle cx="92" cy="136" r="2"/><circle cx="138" cy="142" r="1.8"/></g>`,
      nose: () => `<ellipse cx="120" cy="108" rx="5.5" ry="4" fill="#E8A91C"/>`,
      torso: (c, u) => `<g clip-path="url(#${u}b)"><path d="M100 176q20 8 40 0" fill="none" stroke="#E8A91C" stroke-width="3" stroke-linecap="round"/><ellipse cx="132" cy="202" rx="8" ry="6" fill="#C2621F" opacity=".45"/><circle cx="106" cy="196" r="2.4" fill="#C98A1C" opacity=".5"/></g>`,
      back: () => `<g transform="translate(193 192)"><circle r="16" fill="#C98A3C"/><path d="M-16 0a16 16 0 0 1 32 0 16 16 0 0 1-9 14L-9 14Z" fill="#F79ABD"/><circle r="6.5" fill="#FFF1E0"/><g fill="#fff"><rect x="-9" y="-11" width="3.5" height="1.6" rx=".8"/><rect x="3" y="-10" width="3.5" height="1.6" rx=".8"/><rect x="8" y="2" width="3.5" height="1.6" rx=".8"/><rect x="-3" y="9" width="3.5" height="1.6" rx=".8"/></g></g>`,
    },

    /* ретро-геймер: отчётливо 8-битный — ступенчатая пиксельная причёска и
       контур, квадратный румянец, джойстик в руке */
    zl_pixel: {
      body: '#55C2F2', dark: '#2F9BD1', belly: '#CFEFFF', cheek: null, eyeStyle: 'led', eye: '#2B2B33', eyeDy: -1,
      head: () => skin('#FFD2AE'),
      ears: (c, hat) => hat ? '' :
        `<g fill="#6B4A2E"><rect x="58" y="44" width="124" height="10"/><rect x="58" y="34" width="20" height="12"/><rect x="88" y="26" width="24" height="12"/><rect x="128" y="30" width="20" height="12"/><rect x="162" y="34" width="20" height="12"/><rect x="58" y="54" width="12" height="20"/><rect x="170" y="54" width="12" height="20"/></g>`
        + `<g fill="#8A5E3A"><rect x="94" y="34" width="12" height="8"/><rect x="134" y="38" width="12" height="8"/></g>`,
      mask: () => `<g fill="#F7A8C4"><rect x="78" y="112" width="10" height="10"/><rect x="152" y="112" width="10" height="10"/></g>`,
      torso: (c, u) => `<g clip-path="url(#${u}b)"><g fill="#2F9BD1"><rect x="72" y="150" width="8" height="8"/><rect x="80" y="142" width="8" height="8"/><rect x="152" y="150" width="8" height="8"/><rect x="152" y="142" width="8" height="8"/><rect x="74" y="214" width="8" height="8"/><rect x="158" y="214" width="8" height="8"/></g>`
        + `<g fill="#FF4F7A"><rect x="112" y="176" width="8" height="8"/><rect x="120" y="176" width="8" height="8"/><rect x="104" y="184" width="8" height="8"/><rect x="128" y="184" width="8" height="8"/><rect x="112" y="192" width="8" height="8"/><rect x="120" y="192" width="8" height="8"/><rect x="116" y="200" width="8" height="8"/></g></g>`,
      back: () => `<g transform="translate(192 198)"><rect x="-16" y="0" width="32" height="20" rx="3" fill="#2B2B33"/><rect x="-12" y="4" width="10" height="4" fill="#4A4A55"/><rect x="-3" y="-18" width="5" height="18" fill="#3A3A44"/><circle cx="-0.5" cy="-20" r="7" fill="#E5383B"/><circle cx="-3" cy="-22" r="2" fill="#fff" opacity=".6"/><circle cx="8" cy="10" r="3" fill="#FFD23F"/><circle cx="8" cy="10" r="3" fill="#FFD23F"/></g>`,
    },

    /* рокер: высокий яркий ирокез, кожанка с шипами на плечах, гитара,
       грим-молния на глазу */
    zl_rocker: {
      body: '#2E2A3C', dark: '#1F1C2A', belly: null, cheek: null, mouthW: 11,
      head: () => skin('#F0C49A'),
      ears: (c, hat) => mir(`<circle cx="58" cy="104" r="11" fill="#F0C49A"/><circle cx="59" cy="104" r="5" fill="#D9A77E"/>`)
        + (hat ? '' : `<path d="M108 50 100-16 114 30 120-24 126 30 140-16 132 50Z" fill="#FF2D6E"/><path d="M114 46 110-6 120 28 130-6 126 46Z" fill="#FFD23F"/><path d="M118 42 116 2 124 30 124 2 126 42Z" fill="#5EF2FF"/>`),
      mask: () => brows('#1F1C2A', 86, 3, 18) + `<path d="M150 70l-7 20 11 2-9 18" fill="none" stroke="#FFD23F" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`,
      nose: () => `<ellipse cx="120" cy="110" rx="4" ry="3" fill="#D9A77E"/>`,
      torso: (c, u) => `<g clip-path="url(#${u}b)"><path d="M100 140 120 158 140 140 136 230H104Z" fill="#1F1C2A"/><path d="M120 158V230" stroke="#15121D" stroke-width="2"/><g fill="#C9CED8"><path d="M82 150l-5-9 9 3Z"/><path d="M92 146l-4-9 8 2Z"/><path d="M158 150l5-9-9 3Z"/><path d="M148 146l4-9-8 2Z"/></g><g fill="#AEB8C6"><circle cx="110" cy="176" r="2.2"/><circle cx="130" cy="176" r="2.2"/><circle cx="112" cy="196" r="2.2"/><circle cx="128" cy="196" r="2.2"/></g></g>`,
      back: () => `<g transform="rotate(22 188 200)"><rect x="184" y="118" width="7" height="82" rx="2" fill="#3A2416"/><rect x="180" y="110" width="15" height="14" rx="3" fill="#1F1C2A"/><g stroke="#C9CED8" stroke-width="1"><path d="M186 118v82M188.5 118v82"/></g><ellipse cx="187" cy="206" rx="22" ry="17" fill="#C2282C"/><ellipse cx="187" cy="226" rx="27" ry="21" fill="#C2282C"/><circle cx="187" cy="214" r="6" fill="#1F1C2A"/><rect x="183" y="236" width="8" height="6" fill="#DCE3EE"/></g>`,
    },

    /* водопроводчик: кепка, большие усы, синий комбинезон */
    zl_plumber: {
      body: '#E24B3A', dark: '#C23A2C', belly: null, cheek: '#F0958A', mouthDy: 10, mouthW: 8,
      head: () => skin('#F3C49A'),
      ears: (c, hat) => mir(`<circle cx="58" cy="102" r="11" fill="#F3C49A"/><circle cx="59" cy="102" r="5" fill="#DBA87C"/>`)
        + (hat ? '' : `<path d="M60 64C60 24 180 24 180 64 140 50 100 50 60 64Z" fill="#E24B3A"/><path d="M118 60C158 50 206 58 226 80 188 70 148 70 116 78Z" fill="#C23A2C"/><circle cx="120" cy="40" r="12" fill="#fff"/><circle cx="120" cy="40" r="12" fill="none" stroke="#C23A2C" stroke-width="2"/><path d="M114 46V34l6 7 6-7v12" fill="none" stroke="#E24B3A" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`),
      nose: () => `<ellipse cx="120" cy="106" rx="9" ry="7" fill="#F0A98A"/><circle cx="116" cy="103" r="2.5" fill="#fff" opacity=".5"/>`
        + `<path d="M120 119C108 109 90 109 80 118 75 123 70 121 68 115 70 132 94 139 110 130 115 127 118 124 120 122 122 124 125 127 130 130 146 139 170 132 172 115 170 121 165 123 160 118 150 109 132 109 120 119Z" fill="#5A3A22"/>`,
      torso: (c, u) => `<g clip-path="url(#${u}b)"><path d="M96 168h48v62H96Z" fill="#2E6BE6"/><path d="M96 168 86 142M144 168l10-26" stroke="#2E6BE6" stroke-width="9" stroke-linecap="round"/><rect x="110" y="182" width="20" height="16" rx="3" fill="#2457BF"/><circle cx="102" cy="176" r="4.5" fill="#FFD23F"/><circle cx="138" cy="176" r="4.5" fill="#FFD23F"/><circle cx="104" cy="214" r="3.5" fill="#FFD23F"/><circle cx="136" cy="214" r="3.5" fill="#FFD23F"/></g>`,
      back: () => `<g transform="rotate(18 186 196)"><rect x="182" y="154" width="8" height="50" rx="3" fill="#8C9AB3"/><path d="M176 156h8v-11h6v-7h4v7h-4v11h-6Z" fill="#AEB8C6"/><path d="M176 156h16" stroke="#6F7C92" stroke-width="2"/><rect x="183" y="200" width="6" height="8" rx="2" fill="#6F7C92"/></g>`,
    },

    /* боксёр: майка-борцовка, чемпионский пояс, крупные красные перчатки,
       напряжённые брови, пластырь на разбитой брови */
    zl_boxer: {
      body: '#D89A72', dark: '#BC8056', belly: null, cheek: null, mouthW: 10, mouthDy: 2,
      ears: (c, hat) => mir(`<circle cx="58" cy="104" r="12" fill="${c.body}"/><circle cx="59" cy="104" r="6" fill="${c.dark}"/>`),
      mask: () => brows('#6B4428', 82, 5, 22)
        + `<g transform="rotate(-14 148 82)"><rect x="138" y="79" width="20" height="7" rx="2" fill="#F5F2EC"/><path d="M143 79v7M149 79v7" stroke="#D7B9A0" stroke-width="1.4"/></g>`
        + `<path d="M150 118q10 2 12 10" fill="none" stroke="#C2282C" stroke-width="3" stroke-linecap="round"/>`,
      nose: () => `<ellipse cx="120" cy="109" rx="5.5" ry="4" fill="#BC8056"/>`,
      torso: (c, u) => `<g clip-path="url(#${u}b)"><path d="M92 140v70M148 140v70" stroke="#C2282C" stroke-width="16" stroke-linecap="round"/><rect x="88" y="168" width="64" height="40" fill="#C2282C"/><rect x="70" y="200" width="100" height="18" fill="#2B2B33"/><rect x="70" y="200" width="100" height="2.5" fill="#F6CC54"/><rect x="70" y="215" width="100" height="2.5" fill="#F6CC54"/><ellipse cx="120" cy="209" rx="15" ry="11" fill="#F6CC54" stroke="#C98A1C" stroke-width="2"/><path d="${STAR}" transform="translate(120 209) scale(.95)" fill="#fff"/></g>`,
      back: c => mir(`<g><ellipse cx="60" cy="212" rx="21" ry="23" fill="#E5383B"/><ellipse cx="60" cy="200" rx="21" ry="11" fill="#C2282C"/><path d="M42 210q-9 1-9 10t9 10" fill="none" stroke="#E5383B" stroke-width="8" stroke-linecap="round"/><rect x="48" y="228" width="24" height="9" rx="4" fill="#fff"/><path d="M52 226q8 6 16 0" fill="none" stroke="#C2282C" stroke-width="2"/></g>`),
    },

    /* ковбой-дуэлянт: широкополая шляпа, усы, платок, звезда шерифа */
    zl_cowboy: {
      body: '#D9A05A', dark: '#BC8440', belly: null, cheek: '#F0958A', mouthDy: 8, mouthW: 8,
      ears: (c, hat) => mir(`<circle cx="58" cy="104" r="11" fill="${c.body}"/><circle cx="59" cy="104" r="5" fill="${c.dark}"/>`)
        + (hat ? '' : `<path d="M80 54C74 2 104 8 120 22 136 8 166 2 160 54Z" fill="#9A6A3C"/><path d="M80 46h80v9H80Z" fill="#6B4423"/><path d="M14 56C54 84 186 84 226 56 212 84 28 84 14 56Z" fill="#8A5E33"/><path d="M14 56C54 70 186 70 226 56" fill="none" stroke="#6B4423" stroke-width="2"/>`),
      nose: () => `<ellipse cx="120" cy="106" rx="6" ry="5" fill="#C08A4C"/>`
        + `<path d="M120 116C112 110 100 111 92 117 96 122 108 121 120 118 132 121 144 122 148 117 140 111 128 110 120 116Z" fill="#7A4A22"/>`,
      torso: (c, u) => `<g clip-path="url(#${u}b)"><path d="M86 140q34 16 68 0l-34 40Z" fill="#E5383B"/><g fill="#fff"><circle cx="104" cy="152" r="2.4"/><circle cx="136" cy="152" r="2.4"/><circle cx="120" cy="164" r="2.4"/></g><circle cx="120" cy="200" r="12" fill="#FFD23F" stroke="#E0A21C" stroke-width="2"/><path d="${STAR}" transform="translate(120 200) scale(1.15)" fill="#fff"/></g>`,
      back: () => `<g transform="rotate(10 186 204)"><rect x="180" y="150" width="7" height="30" rx="2" fill="#7A4A22"/><rect x="172" y="178" width="26" height="12" rx="2" fill="#6F7C92"/><rect x="196" y="180" width="14" height="7" rx="2" fill="#4A5563"/><rect x="178" y="186" width="18" height="16" rx="3" fill="#7A4A22"/><circle cx="183" cy="184" r="5.5" fill="#4A5563"/><circle cx="183" cy="184" r="2" fill="#2B2B33"/></g>`,
    },

    /* космо-рейнджер: бело-оранжевый скафандр, шлем со стеклом и бликом,
       антенна, нагрудный дисплей с кнопками */
    zl_ranger: {
      body: '#EEF1F6', dark: '#C4CCDA', belly: null, cheek: null, line: '#C4CCDA', foot: '#6B3FA0', eye: '#2B2B33',
      ears: (c, hat) => mir(`<rect x="42" y="84" width="18" height="34" rx="8" fill="#6B3FA0"/><rect x="46" y="92" width="10" height="6" rx="2" fill="#A77BD0"/>`)
        + (hat ? '' : `<path d="M120 44V22" stroke="#6B3FA0" stroke-width="5" stroke-linecap="round"/><circle class="blink-led" cx="120" cy="15" r="7" fill="#5EF2FF"/>`),
      mask: () => `<path d="M56 98C56 60 90 46 120 46S184 60 184 98 150 138 120 138 56 136 56 98Z" fill="none" stroke="#6B3FA0" stroke-width="7"/>`
        + `<path d="M64 98C64 68 92 56 120 56S176 68 176 98 148 128 120 128 64 126 64 98Z" fill="#BFEAFF" opacity=".34"/>`
        + `<path d="M64 98C64 68 92 56 120 56S176 68 176 98" fill="none" stroke="#EAF0F7" stroke-width="5"/>`
        + `<path d="M76 76q20-16 42-12M80 92q10-7 20-6" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".8"/>`,
      nose: () => '',
      torso: (c, u) => `<g clip-path="url(#${u}b)"><path d="M70 150q50 24 100 0v16q-50 22-100 0Z" fill="#6B3FA0"/><rect x="96" y="172" width="48" height="28" rx="6" fill="#2B3240"/><circle cx="107" cy="183" r="4.5" fill="#FF453A"/><circle cx="120" cy="183" r="4.5" fill="#FFD60A"/><circle cx="133" cy="183" r="4.5" fill="#30D158"/><rect x="104" y="191" width="32" height="5" rx="2.5" fill="#5EF2FF"/><rect x="70" y="206" width="100" height="10" fill="#2FA84F"/><circle cx="120" cy="226" r="7" fill="#2FA84F"/><path d="M120 221v10M115 226h10" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></g>`,
    },

    /* маг-детектив: шляпа-федора, плащ-тренч с поднятым воротником,
       курительная трубка во рту, лупа в руке */
    zl_detective: {
      body: '#47566B', dark: '#364354', belly: null, cheek: null, eye: '#2B2B33',
      head: () => skin('#E8C49E'),
      ears: (c, hat) => mir(`<circle cx="58" cy="104" r="11" fill="#E8C49E"/>`)
        + (hat ? '' : `<path d="M86 46Q86 14 120 14 154 14 154 46 136 36 120 36 104 36 86 46Z" fill="#3E4A5E"/><ellipse cx="120" cy="20" rx="34" ry="5" fill="#2E3848"/><rect x="86" y="40" width="68" height="9" fill="#1F2733"/><path d="M42 52C78 36 162 36 198 52 162 66 78 66 42 52Z" fill="#2E3848"/>`),
      mask: () => `<path d="M82 84l20 5" stroke="#364354" stroke-width="4" stroke-linecap="round"/><path d="M158 82l-18 7" stroke="#364354" stroke-width="4" stroke-linecap="round"/>`,
      nose: () => `<ellipse cx="120" cy="108" rx="4.5" ry="3.5" fill="#D4AF86"/>`
        + `<g class="steam"><path d="M150 108q-5-8 0-16M160 110q5-8 0-16" fill="none" stroke="#C9CED8" stroke-width="2.5" stroke-linecap="round" opacity=".7"/></g>`
        + `<path d="M128 122q16 6 28 0l2 8q-16 6-30 0Z" fill="#5A3A22"/><rect x="152" y="118" width="12" height="16" rx="5" fill="#3A2416"/>`,
      torso: (c, u) => `<g clip-path="url(#${u}b)"><path d="M78 138 104 150 92 188 78 180Z" fill="#3E4A5E"/><path d="M162 138 136 150 148 188 162 180Z" fill="#3E4A5E"/><path d="M104 150 120 160 136 150 130 230H110Z" fill="#3A4556"/><path d="M70 210h100" stroke="#2A3340" stroke-width="7"/><circle cx="120" cy="210" r="5" fill="#C9A24A"/><circle cx="114" cy="176" r="2.6" fill="#2A3340"/><circle cx="126" cy="192" r="2.6" fill="#2A3340"/></g>`,
      back: () => `<path d="M86 150C48 192 46 238 54 266c24-10 110-10 132 0 8-28 6-70-38-116Z" fill="#2E3848"/><path d="M120 150v116" stroke="#1F2733" stroke-width="3" opacity=".5"/>`
        + `<g class="twinkle"><path d="${STAR}" transform="translate(40 118) scale(.85)" fill="#7FD8F0"/></g><circle class="twinkle d2" cx="214" cy="150" r="3" fill="#7FD8F0"/>`
        + `<g transform="translate(196 146)"><circle r="15" fill="#BFEAFF" fill-opacity=".35" stroke="#C9A24A" stroke-width="4.5"/><circle r="15" fill="none" stroke="#fff" stroke-width="1.5" opacity=".6"/><rect x="8" y="12" width="9" height="30" rx="4" fill="#5A3A22" transform="rotate(-38 8 12)"/></g>`,
    },

    /* милый жнец: череп, чёрный капюшон-балахон, синие огоньки в глазницах,
       костяные руки, крупная острая коса за спиной */
    zl_reaper: {
      body: '#201D2C', dark: '#141019', belly: null, cheek: null, foot: '#0F0C16',
      eye: '#5EAEFF', eyeRx: 7, eyeRy: 9, mouthCol: '#6FB6FF', mouthW: 7, mouthDy: 6,
      head: () => skin('#ECE7DE'),
      ears: (c, hat) => `<path d="M46 116C36 54 84 18 120 18S204 54 194 116C178 86 150 70 120 70S62 86 46 116Z" fill="#201D2C"/>`
        + `<path d="M60 108C54 64 88 38 120 38S186 64 180 108C164 86 144 76 120 76S76 86 60 108Z" fill="#17131F"/>`
        + (hat ? '' : ''),
      mask: () => `<g fill="#15121E"><ellipse cx="98" cy="100" rx="15" ry="17"/><ellipse cx="142" cy="100" rx="15" ry="17"/></g>`
        + `<g class="flicker"><ellipse cx="98" cy="100" rx="8" ry="10" fill="#5EAEFF" opacity=".55"/><ellipse cx="142" cy="100" rx="8" ry="10" fill="#5EAEFF" opacity=".55"/></g>`,
      nose: () => `<path d="M116 116l4-9 4 9Z" fill="#C8C2B6"/>`
        + `<g stroke="#C8C2B6" stroke-width="2" stroke-linecap="round"><path d="M110 128v8M118 129v9M126 129v9M134 128v8"/></g>`,
      back: () => mir(`<g><ellipse cx="61" cy="208" rx="10" ry="11" fill="#ECE7DE"/><g stroke="#BDB7AC" stroke-width="1.6" stroke-linecap="round"><path d="M54 213v7M60 215v7M66 214v7"/></g></g>`)
        + `<g><path d="M202 34 66 254" stroke="#5A3A22" stroke-width="8" stroke-linecap="round"/><path d="M202 34C230 32 248 54 242 84 224 68 210 68 198 78 212 60 210 44 202 34Z" fill="#DCE3EE" stroke="#8A93A0" stroke-width="2.5" stroke-linejoin="round"/><path d="M202 42C222 44 232 60 230 78" fill="none" stroke="#fff" stroke-width="2" opacity=".6"/></g>`,
    },

    /* химик: лысина, круглые очки, бородка-клинышек, шляпа-федора, серьёзный */
    zl_chemist: {
      body: '#E8C49E', dark: '#D0A77E', belly: null, cheek: null, eye: '#2B2B33',
      ears: (c, hat) => mir(`<circle cx="58" cy="104" r="11" fill="${c.body}"/><circle cx="59" cy="104" r="5" fill="${c.dark}"/>`)
        + (hat ? '' : `<path d="M50 50C82 36 158 36 190 50 158 62 82 62 50 50Z" fill="#2B2630"/><path d="M86 48Q86 28 120 28 154 28 154 48Z" fill="#3A3340"/><ellipse cx="120" cy="30" rx="34" ry="5" fill="#241F2A"/><rect x="86" y="42" width="68" height="8" fill="#6B4A2E"/>`),
      mask: () => brows('#8A3A14', 82, 3, 18)
        + `<g fill="none" stroke="#2B2B33" stroke-width="3.5"><circle cx="98" cy="100" r="16"/><circle cx="142" cy="100" r="16"/></g>`
        + `<path d="M114 100q6-4 12 0M82 98 62 94M158 98l20-4" fill="none" stroke="#2B2B33" stroke-width="3.5" stroke-linecap="round"/>`
        + `<path d="M103 113q17 8 34 0" fill="none" stroke="#C2621F" stroke-width="5" stroke-linecap="round"/>`
        + `<path d="M107 124q13 7 26 0 2 15-13 24-15-9-13-24Z" fill="#C2621F"/>`,
      nose: () => `<ellipse cx="120" cy="110" rx="4.5" ry="3.5" fill="#D4AF86"/>`,
      torso: (c, u) => `<g clip-path="url(#${u}b)"><rect x="70" y="150" width="100" height="80" fill="#3A3A44"/><path d="M110 150 120 172 130 150Z" fill="#2B2B33"/></g>`,
      back: () => `<g transform="translate(190 198)"><rect x="-4" y="-16" width="8" height="13" rx="1.5" fill="#D7E6F0" fill-opacity=".5" stroke="#9FB3C0" stroke-width="1.5"/><path d="M-5-3 -9 10q-2 8 11 8t10-8L5-3Z" fill="#D7E6F0" fill-opacity=".35" stroke="#9FB3C0" stroke-width="1.5" stroke-linejoin="round"/><path d="M-7 3 -8 8q-1 6 10 6t9-6L4 3Z" fill="#3FC46A"/><rect x="-5" y="-19" width="10" height="4" rx="1.5" fill="#8A5E3A"/></g>`,
    },

    /* богач: цилиндр, монокль с цепочкой, закрученные усы, фрак с бабочкой */
    zl_rich: {
      body: '#2B2B38', dark: '#1D1D28', belly: null, cheek: '#F0958A', eye: '#2B2B33',
      head: () => skin('#F3C9A8'),
      ears: (c, hat) => mir(`<circle cx="58" cy="102" r="11" fill="#F3C9A8"/>`)
        + (hat ? '' : `<rect x="86" y="-18" width="68" height="64" rx="5" fill="#23232B"/><rect x="86" y="30" width="68" height="12" fill="#5A3A22"/><ellipse cx="120" cy="46" rx="60" ry="10" fill="#17171E"/>`),
      mask: () => `<path d="M92 86q10-4 18 2" fill="none" stroke="#C49A6C" stroke-width="3" stroke-linecap="round"/>`
        + `<circle cx="142" cy="100" r="16" fill="rgba(255,255,255,.28)" stroke="#E0A21C" stroke-width="3.5"/><path d="M156 112c8 12 7 28 2 42" fill="none" stroke="#E0A21C" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="1 6"/>`,
      nose: () => `<ellipse cx="120" cy="108" rx="4.5" ry="3.5" fill="#DBA87C"/>`
        + `<path d="M120 120c-6-6-14-6-22-2-5 3-9 1-9-4 0 10 12 14 20 9 5-3 8-5 11-7 3 2 6 4 11 7 8 5 20 1 20-9 0 5-4 7-9 4-8-4-16-4-22 2Z" fill="#4A3220"/>`,
      torso: (c, u) => `<g clip-path="url(#${u}b)"><path d="M78 140 120 196 162 140Z" fill="#fff"/><path d="M78 140 120 196 90 230H78ZM162 140 120 196 150 230h12Z" fill="#17171E"/><path d="M106 150 120 160 134 150 128 164 112 164Z" fill="#23232B"/><circle cx="120" cy="184" r="3" fill="#FFD23F"/><circle cx="120" cy="198" r="3" fill="#FFD23F"/></g>`,
      back: () => `<rect x="185" y="150" width="5" height="72" rx="2.5" fill="#3A2416"/><rect x="185" y="156" width="5" height="60" rx="2.5" fill="#4A3220"/><circle cx="187.5" cy="147" r="8" fill="#F6CC54" stroke="#C98A1C" stroke-width="2"/><circle cx="185" cy="144" r="2.4" fill="#fff" opacity=".6"/>`,
    },

    /* парень с района: тёмная кожа, белая майка, кепка козырьком вбок,
       золотая цепь, дружелюбная улыбка */
    zl_street: {
      body: '#EDEFF2', dark: '#CDD2DA', belly: null, cheek: '#C86A4A', limb: '#9A6239', foot: '#2B2B33', line: '#D5DAE2',
      head: () => skin('#9A6239'),
      ears: (c, hat) => mir(`<circle cx="58" cy="104" r="11" fill="#9A6239"/><circle cx="59" cy="104" r="5" fill="#7A4A26"/>`)
        + (hat ? '' : `<path d="M96 28q24-6 48 0l-6-12q-18-5-36 0Z" fill="#248A3F"/><path d="M58 62C56 18 176 18 174 62 136 48 96 48 58 62Z" fill="#2FA84F"/><path d="M60 54q60-14 120 0" fill="none" stroke="#248A3F" stroke-width="3"/><rect x="108" y="46" width="24" height="18" rx="3" fill="#248A3F"/><g fill="#1F7A36"><circle cx="114" cy="52" r="1.4"/><circle cx="120" cy="52" r="1.4"/><circle cx="126" cy="52" r="1.4"/><circle cx="114" cy="58" r="1.4"/><circle cx="120" cy="58" r="1.4"/><circle cx="126" cy="58" r="1.4"/></g>`),
      nose: () => `<ellipse cx="120" cy="109" rx="4.5" ry="3.5" fill="#7A4A26"/>`,
      torso: (c, u) => `<g clip-path="url(#${u}b)"><path d="M98 140v70M142 140v70" stroke="#CDD2DA" stroke-width="3"/><path d="M88 150q32 46 64 0" fill="none" stroke="#B87D0A" stroke-width="8" stroke-linecap="round"/><path d="M88 150q32 46 64 0" fill="none" stroke="#FFD23F" stroke-width="6" stroke-linecap="round" stroke-dasharray="1 7"/><rect x="110" y="172" width="20" height="15" rx="4" fill="#FFD23F" stroke="#B87D0A" stroke-width="2"/><path d="M116 180h8" stroke="#B87D0A" stroke-width="2.5" stroke-linecap="round"/></g>`,
    },

    /* кот в сапогах: рыжий кот, шляпа с большим пером, высокие кожаные ботфорты
       (ноги целиком — коричневые), крошечная шпага, ОГРОМНЫЕ умоляющие глаза */
    zl_puss: {
      body: '#FF8A3D', dark: '#6B4423', belly: '#FFF1E0', cheek: null, eyeStyle: 'big', mouthW: 7, mouthDy: 2, foot: '#4E3217',
      ears: (c, hat) => mir(`<path d="M62 76 68 24 110 46Z" fill="${c.body}"/><path d="M72 62 75 38 97 48Z" fill="#FFC2CF"/>`)
        + (hat ? '' : `<path d="M48 54C44 8 164 2 172 42 152 34 88 38 48 54Z" fill="#7A4A22"/><path d="M48 54C84 70 162 64 182 44 170 62 70 74 48 54Z" fill="#6B4020"/><path d="M158 40C184 2 220-6 240 6 216 14 202 32 198 54 186 44 172 40 158 40Z" fill="#E5383B"/><path d="M162 40C184 12 212 4 230 12" fill="none" stroke="#B81B32" stroke-width="2.5" stroke-linecap="round"/>`),
      mask: () => `<path d="M118 42v16M104 46l3 13M134 46l-3 13" stroke="#E36E22" stroke-width="5" stroke-linecap="round"/>`,
      nose: () => `<path d="M114.5 110h11l-5.5 6Z" fill="#E8748A"/>` + mir(`<path d="M72 114H50M73 121l-20 5" stroke="#8A5A2B" stroke-width="2" stroke-linecap="round" opacity=".55"/>`)
        + `<circle cx="92" cy="94" r="6" fill="#fff"/><circle cx="136" cy="94" r="6" fill="#fff"/><circle cx="104" cy="104" r="2.8" fill="#fff"/><circle cx="148" cy="104" r="2.8" fill="#fff"/>`,
      back: c => mir(`<path d="M94 216C84 212 86 222 94 228 90 234 100 236 108 230L104 216Z" fill="#8B5A2B"/><path d="M90 222h22" stroke="#5A3A18" stroke-width="2"/>`)
        + `<g transform="rotate(18 180 206)"><rect x="177" y="148" width="6" height="58" rx="2" fill="#C9CED8"/><path d="M177 150l3-9 3 9Z" fill="#DCE3EE"/><rect x="169" y="204" width="22" height="5" rx="2.5" fill="#FFC93C"/><rect x="177" y="208" width="6" height="13" rx="2" fill="#7A4A22"/></g>`,
    },

    /* агент-киллер: лысый, угольно-чёрный костюм, белая рубашка, тёмный галстук,
       короткая бородка, наушник, хмурый собранный вид, собачка у ног */
    zl_hitman: {
      body: '#17171E', dark: '#0F0F14', belly: null, cheek: null, eye: '#2B2B33', mouthW: 7,
      head: () => skin('#E8C49E'),
      ears: (c, hat) => mir(`<circle cx="58" cy="104" r="11" fill="#E8C49E"/><circle cx="59" cy="104" r="5" fill="#D9A77E"/><path d="M62 112C72 120 72 134 66 146" fill="none" stroke="#2B2B33" stroke-width="2.5" stroke-linecap="round"/><circle cx="60" cy="110" r="3" fill="#33333D"/>`),
      mask: () => brows('#4A3A2A', 85, 3, 16) + mir(`<path d="M76 116C74 130 80 142 90 150" fill="none" stroke="#3A322A" stroke-width="5" stroke-linecap="round"/>`),
      nose: () => `<ellipse cx="120" cy="109" rx="4.5" ry="3.5" fill="#D4AF86"/>`
        + `<path d="M107 114q13 6 26 0" fill="none" stroke="#3A322A" stroke-width="4" stroke-linecap="round"/>`
        + `<path d="M109 127q11 5 22 0 1 13-11 20-12-7-11-20Z" fill="#3A322A"/>`,
      torso: (c, u) => `<g clip-path="url(#${u}b)"><path d="M78 138 120 196 162 138Z" fill="#F3F4F8"/><path d="M78 138 120 196 92 230H78ZM162 138 120 196 148 230h14Z" fill="#0F0F14"/><path d="M112 150 120 160 128 150 125 200 115 200Z" fill="#C8252E"/><path d="M112 150 120 160 128 150 123 164 117 164Z" fill="#9A1C24"/></g>`,
      back: () => `<g transform="translate(182 204)"><rect x="-3" y="-4" width="24" height="9" rx="2" fill="#23232B"/><rect x="19" y="-3" width="11" height="5" rx="1.5" fill="#15151A"/><rect x="-5" y="2" width="9" height="13" rx="2" fill="#2B2B33"/></g>`
        + `<g transform="translate(198 238)"><ellipse cx="0" cy="22" rx="18" ry="4" fill="#000" opacity=".12"/><path d="M-13 10C-15-4-6-10 2-10 11-10 15-3 15 8l-2 12h-8l-1-8h-9l-1 8h-7Z" fill="#F3F0EA"/><path d="M-1-10C7-10 15-3 15 8l-2 10h-9l-1-6h-6Z" fill="#8A5E3A"/><ellipse cx="-14" cy="0" rx="5" ry="10" fill="#5A3A22"/><circle cx="3" cy="-6" r="4.5" fill="#5A3A22"/><circle cx="1" cy="0" r="1.6" fill="#2B2B33"/><ellipse cx="-3" cy="4" rx="2" ry="1.4" fill="#2B2B33"/></g>`,
    },

    /* тёмный капитан: сплошной тёмно-синий костюм, плащ-флаг США за спиной,
       красные перчатки, золотой пояс и эполеты, красные светящиеся глаза,
       светлые волосы с пробором, уверенная ухмылка */
    zl_darkcap: {
      body: '#243A78', dark: '#18264C', belly: null, cheek: null, eye: '#FF2D2D', noMouth: true,
      head: () => skin('#E8C49E'),
      ears: (c, hat) => mir(`<circle cx="58" cy="104" r="11" fill="#E8C49E"/>`)
        + (hat ? '' : `<path d="M58 64C56 24 182 24 180 64 158 46 142 52 120 50 98 52 82 46 58 64Z" fill="#F0CE6E"/><path d="M110 50C116 38 134 36 150 44 136 44 126 48 122 54Z" fill="#D9B34A"/><path d="M122 30 116 52" stroke="#D9B34A" stroke-width="2.5" stroke-linecap="round"/>`),
      mask: () => brows('#8A6A2E', 86, 3, 16) + mir(`<circle cx="98" cy="100" r="12" fill="#FF2D2D" opacity=".22"/>`),
      nose: () => `<ellipse cx="120" cy="109" rx="4" ry="3.2" fill="#DBA87C"/>`
        + `<path d="M108 118q13 10 26 -1" fill="none" stroke="#7A2E3A" stroke-width="3.6" stroke-linecap="round"/>`,
      torso: (c, u) => `<g clip-path="url(#${u}b)"><rect x="70" y="200" width="100" height="15" fill="#E8B23C"/><rect x="109" y="198" width="22" height="19" rx="3" fill="#F6CC54" stroke="#C98A1C" stroke-width="2"/>`
        + `<g fill="#F6CC54" stroke="#C98A1C" stroke-width="1.5" stroke-linejoin="round"><path d="M72 146h28l-4 20H76Z"/><path d="M140 146h28l-4 20h-20Z"/></g>`
        + `<g fill="#C98A1C"><circle cx="80" cy="168" r="2"/><circle cx="90" cy="169" r="2"/><circle cx="150" cy="169" r="2"/><circle cx="160" cy="168" r="2"/></g></g>`,
      back: () => {
        /* плащ-флаг США: полосы идут ВНИЗ (вертикально), синее поле со звёздами — сверху у плеч */
        const cape = 'M88 150C44 196 42 240 50 268c24-10 116-10 140 0 8-28 6-72-38-118Z';
        const x0 = 40, x1 = 192, n = 11, sw = (x1 - x0) / n;
        const stripes = Array.from({ length: n }, (_, i) => `<rect x="${(x0 + i * sw).toFixed(1)}" y="150" width="${sw.toFixed(2)}" height="124" fill="${i % 2 ? '#F4F6FA' : '#D7283B'}"/>`).join('');
        const cw = 66, chh = 48;
        const stars = [0, 1, 2].flatMap(r => [0, 1, 2, 3].map(a => `<circle cx="${(x0 + 9 + a * ((cw - 18) / 3)).toFixed(1)}" cy="${(159 + r * ((chh - 20) / 2)).toFixed(1)}" r="2" fill="#fff"/>`)).join('');
        const canton = `<rect x="${x0}" y="150" width="${cw}" height="${chh}" fill="#2B4A8F"/>${stars}`;
        const flag = `<clipPath id="zldcC"><path d="${cape}"/></clipPath><g clip-path="url(#zldcC)"><rect x="${x0}" y="150" width="${x1 - x0}" height="124" fill="#F4F6FA"/>${stripes}${canton}</g><path d="${cape}" fill="none" stroke="#B0B6C2" stroke-width="2" opacity=".5"/>`;
        const gloves = mir(`<ellipse cx="61" cy="206" rx="13" ry="14" fill="#E5383B"/><ellipse cx="61" cy="197" rx="13" ry="7" fill="#C2282C"/><path d="M48 203q-6 1-6 7t6 7" fill="none" stroke="#E5383B" stroke-width="6" stroke-linecap="round"/>`);
        return flag + gloves;
      },
    },

    /* бог войны: ЛЫСЫЙ, рыжая борода, БЕЛАЯ кожа с жирной КРАСНОЙ полосой через
       глаз и тело, суровые брови, два клинка на цепях за спиной */
    zl_warrior: {
      body: '#ECE0D4', dark: '#D2C2B2', belly: '#F6EEE5', cheek: null, line: '#DCCDBE', mouthW: 11, mouthDy: 2,
      ears: (c, hat) => mir(`<circle cx="58" cy="104" r="12" fill="${c.body}" stroke="${c.line}" stroke-width="2"/><circle cx="59" cy="104" r="6" fill="${c.dark}"/>`),
      mask: () => brows('#8A3A1E', 82, 4, 18)
        + `<path d="M100 48 84 130" stroke="#C8321F" stroke-width="17" stroke-linecap="round"/>`
        + `<path d="M100 48 84 130" stroke="#E5533A" stroke-width="5" stroke-linecap="round"/>`
        + `<path d="M150 70l-4 22" stroke="#B59A8A" stroke-width="2.5" stroke-linecap="round"/>`,
      nose: () => `<ellipse cx="120" cy="108" rx="6" ry="5" fill="#DCCBBA"/>`
        + `<path d="M100 112q20 10 40 0" fill="none" stroke="#C24A2C" stroke-width="6" stroke-linecap="round"/>`
        + `<path d="M84 118C82 148 98 170 120 170S158 148 156 118C148 128 140 128 132 126 126 134 114 134 108 126 100 128 92 128 84 118Z" fill="#C24A2C"/>`
        + `<path d="M96 138q24 14 48 0M104 154q16 8 32 0" fill="none" stroke="#A33A20" stroke-width="2.5" stroke-linecap="round"/>`,
      back: () => {
        const blade = (x, y, ang) => `<g transform="rotate(${ang} ${x} ${y})"><rect x="${x - 5}" y="${y - 54}" width="10" height="50" rx="3" fill="#C9CED8"/><path d="M${x - 5} ${y - 50}l5-10 5 10Z" fill="#DCE3EE"/><rect x="${x - 11}" y="${y - 4}" width="22" height="5" rx="2.5" fill="#8A5E3A"/><rect x="${x - 4}" y="${y}" width="8" height="12" rx="2" fill="#5A3A22"/></g>`;
        return `<path d="M88 150 174 72" stroke="#C8321F" stroke-width="3.5" stroke-dasharray="3 3" stroke-linecap="round"/><path d="M152 150 66 72" stroke="#C8321F" stroke-width="3.5" stroke-dasharray="3 3" stroke-linecap="round"/>` + blade(66, 72, -26) + blade(174, 72, 26);
      },
      torso: (c, u) => `<g clip-path="url(#${u}b)"><path d="M96 144 88 220" stroke="#C8321F" stroke-width="15" stroke-linecap="round"/></g>`,
    },
  });

  /* ---------- костюм «Химлаб» ---------- */
  SETS.push({ id: 'hazmat', name: 'Химлаб' });

  ITEMS.push(
    { id: 'zl_gasmask', slot: 'eyes', name: 'Противогаз', price: 360, rar: 'e', set: 'hazmat', shop: false, vb: '54 72 132 92' },
    { id: 'zl_hazsuit', slot: 'top', name: 'Костюм химзащиты', price: 340, rar: 'e', set: 'hazmat' },
    { id: 'zl_hazpants', slot: 'legs', name: 'Штаны химзащиты', price: 180, rar: 'r', set: 'hazmat' },
    { id: 'zl_hazboots', slot: 'feet', name: 'Боты химзащиты', price: 160, rar: 'r', set: 'hazmat' },
    { id: 'zl_flask', slot: 'hand', name: 'Колба с зельем', price: 200, rar: 'r', set: 'hazmat', vb: '150 134 84 96' }
  );

  Object.assign(ITEM_ART, {
    /* противогаз: жёлтые очки-гогглы + чёрный респиратор с фильтром */
    zl_gasmask: (u, c) => `<path d="M58 92 180 92" stroke="#2B2B33" stroke-width="6" stroke-linecap="round"/>`
      + `<g stroke="#2B2B33" stroke-width="4"><circle cx="98" cy="100" r="17" fill="#CFE8A6"/><circle cx="142" cy="100" r="17" fill="#CFE8A6"/></g>`
      + `<circle cx="93" cy="95" r="5" fill="#fff" opacity=".6"/><circle cx="137" cy="95" r="5" fill="#fff" opacity=".6"/>`
      + `<path d="M98 117C90 116 86 120 86 128 86 142 100 150 120 150S154 142 154 128C154 120 150 116 142 117 134 119 128 120 120 120S106 119 98 117Z" fill="#2B2B33"/>`
      + `<ellipse cx="120" cy="132" rx="20" ry="11" fill="#1A1A20"/>`
      + `<g stroke="#4A4A55" stroke-width="2" stroke-linecap="round"><path d="M112 128v8M120 127v9M128 128v8"/></g>`
      + `<ellipse cx="150" cy="138" rx="10" ry="12" fill="#17171C" stroke="#3A3A44" stroke-width="2"/><path d="M146 134h8M146 140h8" stroke="#4A4A55" stroke-width="2" stroke-linecap="round"/>`,

    /* жёлтый защитный костюм: торс, рукава, воротник, капюшон */
    zl_hazsuit: {
      body: () => `<rect x="70" y="136" width="100" height="78" fill="#F2C200"/>`
        + `<rect x="70" y="208" width="100" height="8" fill="#D9A300"/>`
        + `<path d="M120 142V214" stroke="#D9A300" stroke-width="2.5"/>`
        + `<rect x="98" y="186" width="24" height="18" rx="3" fill="#D9A300"/>`
        + `<path d="M78 198h22M140 176h24" stroke="#2B2B33" stroke-width="4" stroke-linecap="round" opacity=".55"/>`,
      sleeve: side => `<path d="${armLine(side, 0, 0)}" stroke="#F2C200" stroke-width="24" stroke-linecap="round"/>`
        + `<path d="${armLine(side, 0, 0.72)}" stroke="#F2C200" stroke-width="22" stroke-linecap="round"/>`
        + `<path d="${armLine(side, 0.66, 0.74)}" stroke="#2B2B33" stroke-width="22" stroke-linecap="round" opacity=".85"/>`,
      hood: () => `<path d="M78 166C74 146 96 136 120 136S166 146 162 166C150 156 136 152 120 152S90 156 78 166Z" fill="#F2C200" stroke="#D9A300" stroke-width="2"/>`
        + `<path d="M86 160C96 150 108 148 120 148S144 150 154 160" fill="none" stroke="#FFDE59" stroke-width="3"/>`,
    },

    /* жёлтые штаны хим-защиты со светоотражающей полосой на колене */
    zl_hazpants: {
      hip: () => `<rect x="70" y="196" width="100" height="40" fill="#F2C200"/><rect x="70" y="196" width="100" height="7" fill="#D9A300"/>`,
      legs: () => mir(`<rect x="93" y="210" width="22" height="46" rx="8" fill="#F2C200"/><rect x="93" y="236" width="22" height="6" fill="#EFEFEF"/><path d="M98 220v10" stroke="#D9A300" stroke-width="2"/>`),
    },

    /* жёлтые резиновые боты с чёрной подошвой */
    zl_hazboots: () => mir(`<path d="M90 230h24v18c9 0 11 7 10 14H84c-2-10 2-14 6-16Z" fill="#F2C200"/><rect x="90" y="228" width="24" height="7" rx="3" fill="#D9A300"/><rect x="82" y="258" width="44" height="8" rx="3" fill="#2B2B33"/><path d="M96 240h12" stroke="#EFEFEF" stroke-width="3" stroke-linecap="round"/>`),

    /* колба с зелёным зельем: пузырьки поднимаются, из горлышка парок */
    zl_flask: (u, c) => `<defs><clipPath id="${u}f"><path d="M174 182 170 206q-6 20 24 20t18-20l-4-24Z"/></clipPath></defs>`
      + `<g class="steam"><path d="M186 150q-5-8 0-16M196 150q5-8 0-16" fill="none" stroke="#9BE7A0" stroke-width="2.5" stroke-linecap="round" opacity=".7"/></g>`
      + `<path d="M186 208 198 160" stroke="#C9CED8" stroke-width="2" opacity=".4"/>`
      + `<rect x="181" y="150" width="18" height="34" rx="3" fill="rgba(220,235,245,.5)" stroke="#AEB8C6" stroke-width="2"/>`
      + `<path d="M174 182 169 208q-7 22 25 22t19-22l-5-26Z" fill="rgba(220,235,245,.4)" stroke="#AEB8C6" stroke-width="2.5" stroke-linejoin="round"/>`
      + `<g clip-path="url(#${u}f)"><path d="M168 198 170 206q-6 22 24 22t20-22l-2-8Z" fill="#3FC46A"/>`
      + `<g class="bubbles" fill="#BFF0C6"><circle cx="186" cy="214" r="2.4"/><circle cx="198" cy="210" r="1.8"/><circle cx="192" cy="218" r="1.4"/></g></g>`
      + `<rect x="179" y="144" width="22" height="9" rx="3" fill="#8A5E3A"/>`,
  });
})();

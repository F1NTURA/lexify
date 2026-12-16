/* =====================================================================
   Studiare — пакет c3: еда, букашки и морские жители (18 персонажей)
   ===================================================================== */
(() => {
  'use strict';

  /* ---------- общие помощники пакета ---------- */
  const SPR = ['#FFE066', '#7FD8FF', '#FFFFFF', '#8BE38B', '#B79CFF', '#FF6F91'];
  /* посыпка: [x, y, угол] → палочки */
  const sprinkles = pts => pts.map((p, i) => `<rect x="${p[0] - 5.5}" y="${p[1] - 2.1}" width="11" height="4.2" rx="2.1" fill="${SPR[i % SPR.length]}" transform="rotate(${p[2]} ${p[0]} ${p[1]})"/>`).join('');
  /* пятнышки: [x, y, r] */
  const dots = (pts, col) => pts.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="${p[2]}" fill="${col}"/>`).join('');
  /* семечки-капельки: [x, y, угол] */
  const seeds = (pts, col) => pts.map(p => `<ellipse cx="${p[0]}" cy="${p[1]}" rx="2.2" ry="3.4" fill="${col}" transform="rotate(${p[2]} ${p[0]} ${p[1]})"/>`).join('');
  /* усики с шариками (левый, зеркалится) */
  const antennae = (col, tip) => mir(`<path d="M104 50C100 34 92 24 84 18" fill="none" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="83" cy="16" r="7" fill="${tip || col}"/>`);
  /* спираль из полуокружностей вокруг (x, y) */
  const spiral = (x, y, n, step) => {
    let d = `M${x} ${y}`;
    for (let i = 1; i <= n; i++) { const r = step * i / 2; d += `a${r} ${r} 0 0 1 ${i % 2 ? 2 * r : -2 * r} 0`; }
    return d;
  };
  const EGG = 'M120 36C158 36 186 80 186 110C186 140 158 156 120 156S54 140 54 110C54 80 82 36 120 36Z';

  /* ---------- список ---------- */
  CHAR_LIST.push(
    { id: 'c3_toast', name: 'Тостик', price: 150, bio: 'Тост. Поднимает тост за каждое выученное слово.' },
    { id: 'c3_egg', name: 'Желток', price: 180, bio: 'Яйцо. Сначала было оно, а уже потом словарь.' },
    { id: 'c3_potato', name: 'Картоша', price: 200, bio: 'Картошка. Учит слова и в мундире, и без.' },
    { id: 'c3_strawberry', name: 'Ягодка', price: 250, bio: 'Клубника. Краснеет от каждой похвалы, а хвалят её часто.' },
    { id: 'c3_snail', name: 'Улита', price: 280, bio: 'Улитка. Едет медленно, но до конца словаря доедет.' },
    { id: 'c3_donut', name: 'Пышка', price: 320, bio: 'Пончик. Дырка в серединке есть, а дыр в знаниях нет.' },
    { id: 'c3_ladybug', name: 'Точка', price: 350, bio: 'Божья коровка. Ставит точку в любом споре о грамматике.' },
    { id: 'c3_cupcake', name: 'Кексик', price: 380, bio: 'Капкейк. Вишенка на торте любой серии ответов.' },
    { id: 'c3_bee', name: 'Жужа', price: 420, bio: 'Пчёлка. Жужжит новое слово, пока оно не прилипнет, как мёд.' },
    { id: 'c3_sushi', name: 'Маки', price: 480, bio: 'Ролл. Сворачивает трудные слова в аккуратные рулетики.' },
    { id: 'c3_boba', name: 'Боба', price: 520, bio: 'Бабл-ти. Каждое выученное слово — ещё одна жемчужина на дне.' },
    { id: 'c3_avocado', name: 'Авоська', price: 580, bio: 'Авокадо. Всё выученное прячет в косточку на чёрный день.' },
    { id: 'c3_parrot', name: 'Ара', price: 650, bio: 'Попугай. Повторяет каждое слово трижды — на всякий случай.' },
    { id: 'c3_flamingo', name: 'Минго', price: 720, bio: 'Фламинго. Учит слова, стоя на одной ноге.' },
    { id: 'c3_seal', name: 'Белёк', price: 800, bio: 'Тюлень. Хлопает ластами за каждый верный ответ.' },
    { id: 'c3_whale', name: 'Китоша', price: 950, bio: 'Кит. Глотает слова целыми словарями.' },
    { id: 'c3_octopus', name: 'Чернилка', price: 1200, bio: 'Осьминожка. Восемь лапок — восемь карточек сразу.' },
    { id: 'c3_shark', name: 'Кусь', price: 1500, bio: 'Акулёнок. Кусает только трудные слова, и то понарошку.' }
  );
  CHAR_LIST.sort((a, b) => a.price - b.price);

  /* ---------- графика ---------- */
  Object.assign(CHAR_ART, {
    /* Тост: своя форма ломтика, корочка + мякиш, кусочек масла */
    c3_toast: {
      body: '#E3A35C', dark: '#C4843F', belly: '#FFE6B5', cheek: '#FF9E8A',
      head: () => `<path d="M70 156Q58 156 58 144V100C40 90 44 44 84 42C96 28 144 28 156 42C196 44 200 90 182 100V144Q182 156 170 156Z" fill="#D48A45"/>`,
      mask: () => `<path d="M75 149Q66 149 66 140V96C51 87 54 52 88 50C100 38 140 38 152 50C186 52 189 87 174 96V140Q174 149 165 149Z" fill="#FFE6B5"/>`
        + `<g transform="rotate(-12 138 62)"><rect x="124" y="52" width="28" height="20" rx="5" fill="#FFE066"/><rect x="124" y="52" width="28" height="7" rx="3.5" fill="#FFF3A8"/></g>`
        + `<path d="M78 74q4-14 16-18" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/>`,
    },

    /* Яйцо: форма яйца, желток-живот, скорлупка-шапочка */
    c3_egg: {
      body: '#FFFBF2', dark: '#EDE2D0', line: '#E0D3BE', belly: '#FFC53D', cheek: '#FFA6B6',
      head: c => `<path d="${EGG}" fill="${c.body}" stroke="${c.line}" stroke-width="2"/>`,
      ears: (c, hat) => hat ? '' : `<g transform="translate(4 -8) rotate(-14 120 30)"><path d="M94 32Q94 2 120 0Q146 2 146 32l-6.5-6-6.5 6-6.5-6-6.5 6-6.5-6-6.5 6-6.5-6Z" fill="${c.body}" stroke="${c.line}" stroke-width="2" stroke-linejoin="round"/></g>`,
      torso: () => `<ellipse cx="112" cy="180" rx="8" ry="5" fill="#fff" opacity=".45"/>`,
    },

    /* Картошка: глазки-пятнышки, росток */
    c3_potato: {
      body: '#D9A867', dark: '#B98848', belly: '#ECC892', cheek: '#FF9E8A', eyeStyle: 'chill', mouthDy: 2,
      ears: (c, hat) => hat ? '' : `<path d="M120 44C120 34 122 28 126 22" fill="none" stroke="#5FAE3E" stroke-width="5" stroke-linecap="round"/><path d="M126 24C128 12 140 8 148 12 144 22 134 26 126 24Z" fill="#7BD66A"/><path d="M124 30C118 20 106 20 102 26 108 32 118 32 124 30Z" fill="#5FAE3E"/>`,
      mask: c => dots([[80, 66, 3.5], [150, 54, 3], [168, 126, 3.5], [70, 132, 3], [134, 144, 2.5], [104, 48, 2.5], [176, 88, 2.5]], c.dark)
        + `<path d="M64 92q-2 10 2 18" fill="none" stroke="#C9965A" stroke-width="3" stroke-linecap="round"/>`,
      torso: (c, u) => `<g clip-path="url(#${u}b)">${dots([[92, 172, 2.6], [150, 200, 3], [96, 216, 2.4]], c.dark)}</g>`,
    },

    /* Клубника: семечки, зелёный хвостик */
    c3_strawberry: {
      body: '#FF4F63', dark: '#DE3349', belly: null, cheek: '#FFB3C1',
      ears: (c, hat) => hat ? '' : `<path d="M120 36C120 26 124 18 132 12" fill="none" stroke="#2E9A4A" stroke-width="6" stroke-linecap="round"/>`
        + mir(`<path d="M112 42C100 30 84 30 74 36 84 44 100 46 112 42Z" fill="#3FB45A"/>`),
      mask: () => `<path d="M64 54Q86 44 98 68Q106 50 120 74Q134 50 142 68Q154 44 176 54Q158 30 120 30Q82 30 64 54Z" fill="#3FB45A"/>`
        + `<path d="M98 68Q106 50 120 74" fill="none" stroke="#2E9A4A" stroke-width="2"/>`
        + seeds([[78, 80, -20], [162, 80, 20], [66, 102, 0], [174, 102, 0], [120, 88, 0], [76, 136, 15], [164, 136, -15], [100, 142, 0], [140, 142, 0], [120, 138, 0]], '#FFE27A'),
      torso: (c, u) => `<g clip-path="url(#${u}b)">${seeds([[94, 168, -10], [146, 168, 10], [108, 188, 0], [132, 188, 0], [92, 206, -10], [148, 206, 10], [120, 214, 0]], '#FFE27A')}</g>`,
    },

    /* Улитка: раковина-спираль на спине, рожки-глазки, хвостик ножки */
    c3_snail: {
      body: '#F3D9A9', dark: '#D8B47C', belly: '#FCEFD6', cheek: '#FF9EAE',
      ears: (c, hat) => hat ? '' : mir(`<path d="M106 48C102 34 96 24 92 14" fill="none" stroke="${c.body}" stroke-width="7" stroke-linecap="round"/><circle cx="91" cy="12" r="8" fill="${c.body}"/><circle cx="91" cy="12" r="3.5" fill="#6B4A2E"/>`),
      back: c => `<path d="M100 244C72 244 50 250 30 264 58 270 88 268 106 262Z" fill="${c.body}"/>`
        + `<circle cx="184" cy="164" r="48" fill="#EE8A4C" stroke="#BF5F2A" stroke-width="4"/>`
        + `<path d="${spiral(184, 164, 7, 10)}" fill="none" stroke="#BF5F2A" stroke-width="5" stroke-linecap="round"/>`
        + `<path d="M162 128q16-12 36-6" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".55"/>`,
    },

    /* Пончик: глазурь с подтёками и посыпкой */
    c3_donut: {
      body: '#EFB36B', dark: '#D08E44', belly: '#FFD9A3', cheek: '#FF8FA3',
      mask: () => `<path d="M44 112C52 104 58 94 62 90C66 86 64 98 72 98C80 98 78 82 86 80C94 78 104 80 110 80C116 80 114 92 120 92C126 92 124 80 130 80C136 80 146 78 154 80C162 82 160 98 168 98C176 98 174 86 178 90C182 94 188 104 196 112V20H44Z" fill="#FF8FC8"/>`
        + `<path d="M76 62q16-16 40-18" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" opacity=".55"/>`
        + sprinkles([[84, 70, 35], [98, 52, -25], [118, 66, 80], [140, 52, 15], [156, 68, -45], [170, 78, 60], [68, 82, -70], [128, 44, -60], [104, 74, 10], [146, 84, -15]]),
    },

    /* Божья коровка: точки, усики, надкрылья за спиной */
    c3_ladybug: {
      body: '#FF4A4A', dark: '#D63434', limb: '#2E2A2E', foot: '#2E2A2E', belly: null, cheek: '#FFC2C2',
      ears: (c, hat) => hat ? '' : antennae('#2E2A2E'),
      mask: () => `<path d="M40 20H200V58Q120 40 40 58Z" fill="#2E2A2E"/>` + dots([[82, 76, 8], [158, 76, 8], [64, 118, 6], [176, 118, 6]], '#2E2A2E')
        + mir(`<circle cx="96" cy="48" r="5" fill="#fff"/>`),
      back: () => mir(`<g class="flap" style="transform-origin:104px 190px"><path d="M104 148C64 142 44 184 54 222 64 236 92 236 104 222Z" fill="#FF4A4A" stroke="#2E2A2E" stroke-width="3"/><circle cx="60" cy="168" r="7" fill="#2E2A2E"/><circle cx="58" cy="210" r="6.5" fill="#2E2A2E"/></g>`),
      torso: (c, u) => `<g clip-path="url(#${u}b)"><path d="M120 140v92" stroke="#2E2A2E" stroke-width="4"/>${dots([[98, 176, 7], [142, 176, 7], [100, 210, 6], [140, 210, 6]], '#2E2A2E')}</g>`,
    },

    /* Капкейк: розовый крем, вишенка, полосатая формочка */
    c3_cupcake: {
      body: '#7CCFF0', dark: '#55B1D8', belly: null, cheek: '#FF7AA8',
      head: () => `<ellipse cx="120" cy="98" rx="64" ry="58" fill="#FFB8D6"/>`,
      ears: (c, hat) => hat ? '' : `<path d="M124 30C124 20 130 12 140 6" fill="none" stroke="#3FA35B" stroke-width="4" stroke-linecap="round"/><circle cx="120" cy="32" r="14" fill="#E5283E"/><circle cx="114" cy="27" r="4" fill="#fff" opacity=".6"/>`,
      mask: () => `<path d="M48 86Q84 64 120 78Q156 64 192 86" fill="none" stroke="#F48FBA" stroke-width="5" stroke-linecap="round"/><path d="M62 60Q92 42 120 54Q148 42 178 60" fill="none" stroke="#F48FBA" stroke-width="5" stroke-linecap="round"/>`
        + `<path d="M50 136Q64 130 74 142Q84 132 96 144Q108 134 120 146Q132 134 144 144Q156 132 166 142Q176 130 190 136V170H50Z" fill="#F48FBA"/>`
        + sprinkles([[86, 52, 30], [106, 64, -40], [140, 62, 50], [158, 50, -20], [74, 80, 70], [168, 80, -60], [120, 44, 0]]),
      torso: (c, u) => `<g clip-path="url(#${u}b)"><rect x="76" y="138" width="88" height="22" fill="#C98B5A"/><path d="${Array.from({ length: 8 }, (_, i) => `M${86 + i * 10} 160V232`).join('')}" stroke="${c.dark}" stroke-width="4"/></g>`,
    },

    /* Пчёлка: полоски, усики, крылышки, жало */
    c3_bee: {
      body: '#FFD23F', dark: '#E8AE18', limb: '#3B3330', foot: '#3B3330', belly: null, cheek: '#FF9E8A',
      ears: (c, hat) => hat ? '' : antennae('#3B3330'),
      back: () => `<path d="M146 222 176 232 146 236Z" fill="#3B3330"/>`
        + mir(`<g class="flap" style="transform-origin:96px 160px"><ellipse cx="58" cy="140" rx="30" ry="18" transform="rotate(-32 58 140)" fill="#EAF7FF" stroke="#9CCBE8" stroke-width="2.5" opacity=".95"/><ellipse cx="60" cy="168" rx="20" ry="12" transform="rotate(-10 60 168)" fill="#EAF7FF" stroke="#9CCBE8" stroke-width="2.5" opacity=".95"/></g>`),
      torso: (c, u) => `<g clip-path="url(#${u}b)"><rect x="76" y="164" width="88" height="14" fill="#3B3330"/><rect x="76" y="192" width="88" height="14" fill="#3B3330"/><rect x="76" y="220" width="88" height="14" fill="#3B3330"/></g>`,
    },

    /* Ролл: срез с нори по краю, рис, начинка, тело из нори */
    c3_sushi: {
      body: '#2F4538', dark: '#22332A', belly: null, cheek: '#FF9EB0',
      head: () => `<ellipse cx="120" cy="98" rx="64" ry="58" fill="#FFFFFF" stroke="#2F4538" stroke-width="9"/>`,
      mask: () => `<g fill="#E8E4DA">` + [[76, 80, 30], [84, 128, -20], [70, 108, 80], [164, 80, -30], [158, 130, 20], [172, 108, 80], [104, 140, 0], [136, 140, 0], [120, 92, 90], [90, 62, -40], [150, 62, 40]].map(p => `<ellipse cx="${p[0]}" cy="${p[1]}" rx="4" ry="2.2" transform="rotate(${p[2]} ${p[0]} ${p[1]})"/>`).join('') + `</g>`
        + `<rect x="106" y="48" width="28" height="20" rx="6" fill="#FF8A5C"/><path d="M110 54h20M110 61h20" stroke="#FFC2A6" stroke-width="2.5"/><rect x="94" y="56" width="12" height="12" rx="3" fill="#6CCB5F"/><rect x="134" y="56" width="12" height="12" rx="3" fill="#FFD84A"/>`,
      torso: () => `<circle cx="120" cy="190" r="23" fill="#fff"/><rect x="111" y="181" width="18" height="18" rx="4" fill="#FF8A5C"/><path d="M114 187h12M114 193h12" stroke="#FFC2A6" stroke-width="2"/>`,
    },

    /* Бабл-ти: молочная пенка, трубочка, жемчужины тапиоки */
    c3_boba: {
      body: '#E6C39A', dark: '#C9A274', belly: null, cheek: '#FF9EAE',
      ears: (c, hat) => hat ? '' : `<g class="steam"><path d="M96 34q-6-8 0-16t0-16M110 30q-6-7 0-14" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/></g><g transform="rotate(16 140 40)"><rect x="132" y="-14" width="15" height="72" rx="4" fill="#FF6FA8"/><path d="M135-8v58" stroke="#fff" stroke-width="3" opacity=".5"/></g>`,
      mask: () => `<path d="M40 20H200V70Q186 62 172 70T144 70T116 70T88 70T60 70T40 70Z" fill="#F8E9D4"/>`
        + `<path d="M68 92q-6 20 0 40" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".45"/>`,
      torso: (c, u) => `<g clip-path="url(#${u}b)">` + [[90, 214], [104, 224], [118, 212], [132, 224], [146, 214], [98, 200], [140, 200], [112, 228]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="6.5" fill="#4A2E22"/><circle cx="${p[0] - 2}" cy="${p[1] - 2}" r="1.8" fill="#fff" opacity=".55"/>`).join('') + `</g>`,
    },

    /* Авокадо: тёмная кожура по краю, косточка-живот */
    c3_avocado: {
      body: '#CFE58C', dark: '#4E7A2E', limb: '#5E8C34', belly: '#9A6232', bellyBig: true, cheek: '#FF9E8A',
      head: () => `<ellipse cx="120" cy="98" rx="62" ry="56" fill="#CFE58C" stroke="#4E7A2E" stroke-width="8"/>`,
      mask: () => `<ellipse cx="120" cy="106" rx="46" ry="40" fill="#E4F1A8"/>`,
      torso: (c, u) => `<g clip-path="url(#${u}b)"><rect x="78" y="140" width="84" height="90" rx="38" fill="none" stroke="#4E7A2E" stroke-width="12"/></g><ellipse cx="108" cy="172" rx="9" ry="6" fill="#fff" opacity=".35" transform="rotate(-30 108 172)"/>`,
    },

    /* Попугай: красная шапочка, хохолок, крючковатый клюв, хвост */
    c3_parrot: {
      body: '#3DC46B', dark: '#269E52', belly: '#FFE066', cheek: null, foot: '#9AA0AA', noMouth: true,
      ears: (c, hat) => hat ? '' : `<path d="M112 46C104 30 104 16 112 4 118 18 122 30 122 44Z" fill="#FF5A4E"/><path d="M122 46C122 30 128 18 140 10 140 24 136 36 130 46Z" fill="#FFD23F"/>`,
      mask: () => `<path d="M40 20H200V68C176 56 150 66 120 66S64 56 40 68Z" fill="#FF5A4E"/>`,
      nose: () => `<path d="M113 115C117 115 121 119 120 127C116 126 113 122 113 115Z" fill="#D9801A"/><path d="M107 108C107 97 133 97 135 108C136 118 130 128 121 133C124 124 122 118 116 116C111 115 107 112 107 108Z" fill="#FFB238"/><path d="M113 103q7-4 14 0" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".6"/>`,
      back: () => [[-40, 78, '#3D7BFF'], [-58, 70, '#FF5A4E'], [-76, 60, '#FFD23F']].map(f => `<path d="M140 206h20v${f[1] - 10}l-10 10-10-10Z" fill="${f[2]}" transform="rotate(${f[0]} 150 212)"/>`).join(''),
    },

    /* Фламинго: изогнутый клюв с чёрным кончиком, хохолок, хвост */
    c3_flamingo: {
      body: '#FF9EC7', dark: '#F27AAE', belly: '#FFD3E5', cheek: '#FF5F96', noMouth: true,
      ears: (c, hat) => hat ? '' : `<path d="M118 44C110 30 112 18 120 10 124 22 126 32 124 44Z" fill="#F27AAE"/><path d="M124 46C128 32 138 26 148 26 142 36 136 42 130 48Z" fill="#FF9EC7"/>`,
      nose: () => `<path d="M105 106C105 99 135 99 135 106C135 111 133 115 130 117H110C107 115 105 111 105 106Z" fill="#FFF1F6" stroke="#F27AAE" stroke-width="1.5"/><path d="M110 117H130C128 125 123 133 114 138 118 130 116 123 110 117Z" fill="#2E2A2E"/>`,
      back: c => `<path d="M150 200C176 186 198 192 210 206 194 204 178 210 156 218Z" fill="${c.dark}"/><path d="M152 214C178 208 198 218 204 234 188 228 172 230 154 230Z" fill="${c.body}"/><path d="M196 202l14 4-8 6ZM196 228l8 6-10 0Z" fill="#2E2A2E"/>`,
    },

    /* Тюлень: мордочка-подушечки, усы, ласты-хвост */
    c3_seal: {
      body: '#C8D3DF', dark: '#A3B3C5', belly: '#F4F8FC', cheek: '#FFB0C0', eyeRx: 8.5, eyeRy: 10, mouthDy: 15, mouthW: 6,
      mask: () => dots([[84, 60, 4], [100, 50, 3], [152, 56, 4.5], [166, 70, 3]], '#A3B3C5')
        + `<ellipse cx="109" cy="121" rx="12" ry="10" fill="#fff"/><ellipse cx="131" cy="121" rx="12" ry="10" fill="#fff"/>`,
      nose: () => `<path d="M113 110Q120 106 127 110Q126 117 120 118Q114 117 113 110Z" fill="#3A3A44"/>`
        + dots([[105, 120, 1.5], [110, 125, 1.5], [130, 125, 1.5], [135, 120, 1.5]], '#8C99A8')
        + mir(`<path d="M98 120 80 116M98 125 82 128" stroke="#8C99A8" stroke-width="2" stroke-linecap="round"/>`),
      back: c => `<g class="wag" style="transform-origin:152px 231px"><path d="M150 226C170 232 186 228 196 216 194 228 198 238 208 244 190 248 168 242 150 236Z" fill="${c.dark}"/></g>`,
    },

    /* Кит: светлый подбородок, фонтанчик, хвост-плавник */
    c3_whale: {
      body: '#5AA9E6', dark: '#3D8BCB', belly: '#DDF0FF', cheek: '#FF9EBB', mouthW: 11,
      ears: (c, hat) => hat ? '' : `<g class="floaty"><path d="M120 40V18M120 20C110 6 98 6 90 14M120 20C130 6 142 6 150 14" fill="none" stroke="#8ED3FF" stroke-width="6" stroke-linecap="round"/><circle cx="88" cy="24" r="4" fill="#8ED3FF"/><circle cx="152" cy="24" r="4" fill="#8ED3FF"/></g>`,
      mask: () => `<ellipse cx="120" cy="156" rx="60" ry="26" fill="#DDF0FF"/>` + dots([[86, 62, 3], [100, 54, 2.5], [154, 62, 3]], '#8EC8F2'),
      back: c => `<g class="wag" style="transform-origin:152px 224px"><path d="M150 224C178 228 196 214 204 192" fill="none" stroke="${c.body}" stroke-width="15" stroke-linecap="round"/><path d="M204 196C196 186 186 180 180 166 192 168 200 174 205 182 210 174 218 168 232 166 226 180 214 186 204 196Z" fill="${c.dark}"/></g>`,
      torso: () => `<path d="M106 176h28M102 186h36M102 196h36M106 206h28" stroke="#B5DAF5" stroke-width="2.5" stroke-linecap="round"/>`,
    },

    /* Осьминожка: пятнышки, щупальца за телом */
    c3_octopus: {
      body: '#A98BFF', dark: '#8A6BEA', belly: '#D6C8FF', cheek: '#FF8FC0',
      mask: () => dots([[88, 60, 8], [124, 50, 5.5], [158, 64, 9], [68, 88, 5], [174, 94, 5]], '#C7B4FF'),
      back: c => {
        const up = `<g class="wobble"><path d="M100 200C70 196 46 204 36 226C30 240 44 246 48 236" fill="none" stroke="${c.body}" stroke-width="14" stroke-linecap="round"/>${dots([[66, 205, 2.6], [50, 216, 2.6], [40, 230, 2.4]], '#E6DCFF')}</g>`;
        const low = `<g class="wobble d2"><path d="M100 226C80 236 62 244 54 256C46 270 62 274 64 264" fill="none" stroke="${c.dark}" stroke-width="13" stroke-linecap="round"/>${dots([[82, 238, 2.4], [66, 248, 2.4]], '#E6DCFF')}</g>`;
        return mir(up + low);
      },
    },

    /* Акулёнок: белая мордочка, жабры, плавник сверху, хвост */
    c3_shark: {
      body: '#7FA6CC', dark: '#5F86AE', belly: '#F2F7FC', cheek: '#FFA6B6', fang: true, mouthW: 11,
      ears: (c, hat) => hat ? '' : `<path d="M102 48C108 28 122 12 144 6 136 20 136 34 140 48Z" fill="${c.body}"/>`,
      mask: c => `<path d="M40 106C76 106 96 114 120 114S164 106 200 106V170H40Z" fill="#F2F7FC"/>`
        + mir(`<path d="M66 92q4 8 0 16M74 90q4 9 0 18" fill="none" stroke="${c.dark}" stroke-width="3" stroke-linecap="round"/>`),
      back: c => `<g class="wag" style="transform-origin:152px 222px"><path d="M150 222C170 224 186 218 196 206" fill="none" stroke="${c.body}" stroke-width="16" stroke-linecap="round"/><path d="M188 212C198 196 208 182 222 168 220 186 216 198 208 206 214 212 218 220 220 232 208 226 198 220 188 212Z" fill="${c.body}"/></g>`,
    },
  });
})();

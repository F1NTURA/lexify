/* =====================================================================
   Пакет f1: обувь (feet), часы (watch, левая рука) и браслеты (wrist, правая)
   Обувь — левый ботинок вокруг (102,256) + mir(); часы и браслеты —
   в локальных координатах запястья (0,0).
   ===================================================================== */
(() => {
  'use strict';

  /* n точек по кругу радиуса r (0 — сверху, по часовой) */
  const ring = (n, r, f) => Array.from({ length: n }, (_, i) => {
    const a = i * 2 * Math.PI / n;
    return f(+(Math.sin(a) * r).toFixed(2), +(-Math.cos(a) * r).toFixed(2), i, i * 360 / n);
  }).join('');
  const tw = (x, y, k, fill, cls) => `<g class="twinkle${cls ? ' ' + cls : ''}"><path d="${STAR}" transform="translate(${x} ${y}) scale(${k})" fill="${fill || '#fff'}"/></g>`;
  const FONT = 'Nunito, ui-rounded, system-ui, sans-serif';

  ITEMS.push(
    /* ---------- обувь ---------- */
    { id: 'f1_socksandals', slot: 'feet', name: 'Носки с сандалиями', price: 45, rar: 'c', vb: '74 212 92 62' },
    { id: 'f1_felt', slot: 'feet', name: 'Валяные тапки', price: 50, rar: 'c' },
    { id: 'f1_ballet', slot: 'feet', name: 'Балетки', price: 60, rar: 'c' },
    { id: 'f1_checkslip', slot: 'feet', name: 'Слипоны в клетку', price: 70, rar: 'c' },
    { id: 'f1_runners', slot: 'feet', name: 'Беговые кроссовки', price: 80, rar: 'c' },
    { id: 'f1_hightops', slot: 'feet', name: 'Кеды-хайтопы', price: 90, rar: 'c' },
    { id: 'f1_loafers', slot: 'feet', name: 'Лоферы', price: 110, rar: 'c' },
    { id: 'f1_clogs', slot: 'feet', name: 'Сабо со значками', price: 140, rar: 'r' },
    { id: 'f1_chelsea', slot: 'feet', name: 'Челси', price: 150, rar: 'r' },
    { id: 'f1_duckslippers', slot: 'feet', name: 'Тапки-уточки', price: 150, rar: 'r', shop: false },
    { id: 'f1_uggs', slot: 'feet', name: 'Пушистые сапожки', price: 160, rar: 'r' },
    { id: 'f1_cleats', slot: 'feet', name: 'Бутсы', price: 160, rar: 'r', set: 'sport' },
    { id: 'f1_hikers', slot: 'feet', name: 'Треккинговые ботинки', price: 170, rar: 'r' },
    { id: 'f1_tabi', slot: 'feet', name: 'Таби ниндзя', price: 180, rar: 'r', set: 'ninja' },
    { id: 'f1_heels', slot: 'feet', name: 'Туфли на каблуке', price: 190, rar: 'r' },
    { id: 'f1_geta', slot: 'feet', name: 'Гэта', price: 200, rar: 'r', set: 'samurai', shop: false, vb: '74 216 92 62' },
    { id: 'f1_chunky', slot: 'feet', name: 'Папины кроссовки', price: 210, rar: 'r' },
    { id: 'f1_docs', slot: 'feet', name: 'Боты «Доктор Топ»', price: 260, rar: 'r' },
    { id: 'f1_patent', slot: 'feet', name: 'Лакированные туфли', price: 280, rar: 'r', set: 'vampire' },
    { id: 'f1_lightup', slot: 'feet', name: 'Светящиеся кроссовки', price: 360, rar: 'e', shop: false },
    { id: 'f1_heroboots', slot: 'feet', name: 'Супер-сапоги', price: 400, rar: 'e', set: 'hero', shop: false, vb: '74 210 92 62' },
    { id: 'f1_angelsandals', slot: 'feet', name: 'Сандалии с крылышками', price: 420, rar: 'e', set: 'angel', shop: false, vb: '52 214 136 60' },
    { id: 'f1_moonboots', slot: 'feet', name: 'Луноходы', price: 460, rar: 'e', set: 'space', vb: '72 212 96 62' },
    { id: 'f1_platforms', slot: 'feet', name: 'Диско-платформы', price: 540, rar: 'e', set: 'disco', shop: false, vb: '72 214 96 62' },
    { id: 'f1_springs', slot: 'feet', name: 'Кроссовки на пружинах', price: 880, rar: 'l', shop: false, vb: '72 228 96 58' },
    { id: 'f1_airjump', slot: 'feet', name: 'Эйр Прыгун', price: 1500, rar: 'l', set: 'street', shop: false, vb: '74 214 92 62' },

    /* ---------- часы ---------- */
    { id: 'f1_w_frog', slot: 'watch', name: 'Часы-лягушка', price: 70, rar: 'c', vb: '-14 -14 28 28' },
    { id: 'f1_w_donut', slot: 'watch', name: 'Часы-пончик', price: 85, rar: 'c', vb: '-14 -14 28 28' },
    { id: 'f1_w_tracker', slot: 'watch', name: 'Спортивный трекер', price: 95, rar: 'c', vb: '-14 -14 28 28' },
    { id: 'f1_w_calc', slot: 'watch', name: 'Кальку-часы', price: 130, rar: 'r', vb: '-14 -14 28 28' },
    { id: 'f1_w_shock', slot: 'watch', name: 'Шок-часы', price: 190, rar: 'r', vb: '-14.5 -14.5 29 29' },
    { id: 'f1_w_compass', slot: 'watch', name: 'Часы-компас', price: 210, rar: 'r', vb: '-14 -14 28 28' },
    { id: 'f1_w_pinksmart', slot: 'watch', name: 'Розовые смарт-часы', price: 220, rar: 'r', vb: '-14 -14 28 28' },
    { id: 'f1_w_pilot', slot: 'watch', name: 'Пилотские часы', price: 240, rar: 'r', vb: '-14.5 -14.5 29 29' },
    { id: 'f1_w_square', slot: 'watch', name: 'Квадратные золотые', price: 380, rar: 'e', vb: '-14 -14 28 28' },
    { id: 'f1_w_moon', slot: 'watch', name: 'Фаза луны', price: 520, rar: 'e', shop: false, vb: '-14 -14 28 28' },
    { id: 'f1_w_skeleton', slot: 'watch', name: 'Скелетон', price: 620, rar: 'e', shop: false, vb: '-14 -14 28 28' },
    { id: 'f1_w_rolgold', slot: 'watch', name: 'Ролекус Голд', price: 1600, rar: 'l', shop: false, vb: '-14 -14.5 28 28' },
    { id: 'f1_w_submarin', slot: 'watch', name: 'Ролекус Сабмарин', price: 2000, rar: 'l', set: 'street', shop: false, vb: '-14 -14.5 28 28' },
    { id: 'f1_w_brill', slot: 'watch', name: 'Бриллиантовый безель', price: 2400, rar: 'l', shop: false, vb: '-14.5 -14.5 29 29' },

    /* ---------- браслеты ---------- */
    { id: 'f1_b_scrunchie', slot: 'wrist', name: 'Резинка для волос', price: 30, rar: 'c', vb: '-14 -14 28 28' },
    { id: 'f1_b_braid', slot: 'wrist', name: 'Фенечка-ёлочка', price: 35, rar: 'c', vb: '-14 -14 30 28' },
    { id: 'f1_b_win', slot: 'wrist', name: 'Бусины «WIN»', price: 55, rar: 'c', vb: '-14 -14 28 28' },
    { id: 'f1_b_leather', slot: 'wrist', name: 'Кожаный напульсник', price: 75, rar: 'c', vb: '-14 -14 28 28' },
    { id: 'f1_b_paracord', slot: 'wrist', name: 'Паракорд', price: 100, rar: 'c', vb: '-14 -14 28 28' },
    { id: 'f1_b_shells', slot: 'wrist', name: 'Браслет из ракушек', price: 130, rar: 'r', vb: '-14 -14 28 28' },
    { id: 'f1_b_band', slot: 'wrist', name: 'Смарт-браслет', price: 150, rar: 'r', vb: '-14 -14 28 28' },
    { id: 'f1_b_rainbow', slot: 'wrist', name: 'Браслет-радуга', price: 180, rar: 'r', shop: false, vb: '-14 -14 28 28' },
    { id: 'f1_b_snake', slot: 'wrist', name: 'Браслет-змея', price: 450, rar: 'e', shop: false, vb: '-14 -16 34 32' },
    { id: 'f1_b_goldchain', slot: 'wrist', name: 'Золотой браслет-цепь', price: 680, rar: 'e', shop: false, vb: '-14 -14 28 28' }
  );

  /* ---------- общие формы обуви ---------- */
  const LOW = 'M84 262c-2-14 6-20 18-20s20 6 18 20Z';
  const SOLE = (fill, extra) => `<rect x="82" y="258" width="42" height="8" rx="4" fill="${fill}"${extra || ''}/>`;

  Object.assign(ITEM_ART, {
    /* ===================== обувь ===================== */
    f1_runners: () => mir(`<path d="M85 262c-2-11 3-19 12-19h6c4 4 9 8 15 10 5 2 6 6 5 9Z" fill="#3D7BFF"/>`
      + `<path d="M90 256q10-8 24-1" fill="none" stroke="#FF9F0A" stroke-width="3" stroke-linecap="round"/>`
      + `<path d="M104 247l5 2M107 251l5 2" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`
      + `<path d="M89 249.500v7" stroke="#FFD60A" stroke-width="3" stroke-linecap="round"/>`
      + `<rect x="82" y="259" width="43" height="7" rx="3.5" fill="#fff"/><path d="M85 263h37" stroke="#FF9F0A" stroke-width="1.6"/>`),

    f1_chunky: () => mir(`<path d="M82 262c-2-13 5-21 17-21 9 0 13 6 19 9 6 3 8 8 7 12Z" fill="#F4F1EA" stroke="#C9C2B4" stroke-width="1.5"/>`
      + `<path d="M83.5 259c-1-7 2-12 8-14l2 14Z" fill="#9FB3D6"/><path d="M111 249.5c4 2 8 4 11 5.5l-2 4h-9Z" fill="#FF9BAA"/>`
      + `<path d="M92 254q10-7 22 1" fill="none" stroke="#7FD4C1" stroke-width="3.5" stroke-linecap="round"/>`
      + `<path d="M100 245l5 3M103 249l5 3" stroke="#8C9AB3" stroke-width="2" stroke-linecap="round"/>`
      + `<path d="M79 259h48v6q0 5-5 5H84q-5 0-5-5Z" fill="#fff" stroke="#C9C2B4" stroke-width="1.5"/>`
      + `<path d="M81 265q5-3 10 0t10 0 10 0 10 0" fill="none" stroke="#E8C9A0" stroke-width="2"/>`),

    f1_checkslip: u => {
      const shape = 'M84 262c-2-12 4-18 13-18h6c7 0 13 5 18 9 4 3 4 9 2 9Z';
      const checks = Array.from({ length: 5 * 9 }, (_, i) => { const r = Math.floor(i / 9), k = i % 9; return (r + k) % 2 ? '' : `<rect x="${82 + k * 5}" y="${242 + r * 5}" width="5" height="5"/>`; }).join('');
      return `<defs><clipPath id="${u}k"><path d="${shape}"/></clipPath></defs>` + mir(`<path d="${shape}" fill="#fff"/>`
        + `<g clip-path="url(#${u}k)" fill="#23232B">${checks}</g><path d="${shape}" fill="none" stroke="#23232B" stroke-width="1.5"/>`
        + `<path d="M90 246q8-3 15 0" fill="none" stroke="#E5383B" stroke-width="3" stroke-linecap="round"/>`
        + `<rect x="82" y="259" width="42" height="7" rx="3.5" fill="#fff" stroke="#D0D5DF" stroke-width="1.5"/>`);
    },

    f1_loafers: () => mir(`<path d="M84 262c-2-11 3-17 12-17 8 0 14 2 20 6 6 4 8 8 6 11Z" fill="#8B4A2B"/>`
      + `<path d="M97 250q9-5 19 1" fill="none" stroke="#5E2F18" stroke-width="3.5" stroke-linecap="round"/>`
      + `<ellipse cx="106.500" cy="249" rx="2.800" ry="1.600" fill="#FFC93C"/>`
      + `<path d="M88 252q2-4 7-5" fill="none" stroke="#B8734A" stroke-width="2" stroke-linecap="round"/>`
      + `<rect x="82" y="259" width="42" height="6" rx="3" fill="#3A2416"/><rect x="83" y="262" width="10" height="5" rx="1.5" fill="#3A2416"/>`),

    f1_heels: () => mir(`<path d="M85 256h7.500l-2 12h-3.500Z" fill="#9E1F24"/>`
      + `<path d="M85 246c5 5 12 8 21 8 9 0 15 3 17 7 1 2 0 4-2 4H100c-6 0-11-3-15-6Z" fill="#E5383B"/>`
      + `<path d="M87 249.500c6 4 12 5.500 19 5.500" fill="none" stroke="#FF8A8F" stroke-width="1.500" stroke-linecap="round"/><path d="M89 259c4 2 7 3 11 3" fill="none" stroke="#B0281E" stroke-width="1.200" stroke-linecap="round"/>`
      + `<path d="M110 256l-4-3.5v7ZM110 256l4-3.5v7Z" fill="#FFC2D4"/><circle cx="110" cy="256" r="1.5" fill="#FF7AB6"/>`),

    f1_clogs: () => mir(`<path d="M82 263c-2-14 5-22 18-22 10 0 16 5 21 10 4 4 5 12 1 12Z" fill="#30D158"/>`
      + [[99, 246], [106, 248], [113, 252], [95, 252], [102, 253], [109, 256], [117, 257]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="1.7" fill="#1E9E45"/>`).join('')
      + `<path d="M94 251c-6 0-10 3-11 9" fill="none" stroke="#1E9E45" stroke-width="3.5" stroke-linecap="round"/><circle cx="94" cy="251" r="2.200" fill="#B5F2C4"/>`
      + `<path d="${STAR}" transform="translate(103 248) scale(.55)" fill="#FFD60A" stroke="#E0A21C" stroke-width="1"/>`
      + `<path d="${HEART}" transform="translate(114 253) scale(.22)" fill="#FF375F"/><circle cx="104" cy="257" r="2.200" fill="#3D7BFF" stroke="#fff" stroke-width=".8"/>`
      + `<rect x="81" y="261" width="43" height="5" rx="2.5" fill="#1E9E45"/>`),

    f1_hikers: () => mir(`<path d="M89 232h24v19c8 1 11 6 10 12H83c-2-10 1-15 6-17Z" fill="#A8794A"/>`
      + `<path d="M108 251.5c7 0 13 4 14 8.5l.5 3H106Z" fill="#7A5230"/><path d="M84 252c2-4 4-6 8-6" fill="none" stroke="#7A5230" stroke-width="3" stroke-linecap="round"/>`
      + `<rect x="87" y="228" width="28" height="8" rx="4" fill="#5A3A1C"/>`
      + `<path d="M101 238l8 3-8 3 8 3-8 3" fill="none" stroke="#FF453A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`
      + `<rect x="81" y="259" width="44" height="7" rx="3" fill="#3A2A20"/>`
      + Array.from({ length: 6 }, (_, i) => `<rect x="${83 + i * 7}" y="264" width="4" height="4" rx="1" fill="#3A2A20"/>`).join('')),

    f1_chelsea: () => mir(`<path d="M91 228h22v22c8 1 11 7 10 13H84c-2-10 1-15 7-17Z" fill="#2B2B33"/>`
      + `<path d="M96 228.500l6 15 6-15Z" fill="#6F6F7D"/><path d="M99 230l3 8M105 230l-3 8" stroke="#55555F" stroke-width="1"/>`
      + `<path d="M91.500 229c-1-3 0-5 2.500-5.500" fill="none" stroke="#2B2B33" stroke-width="2.200" stroke-linecap="round"/>`
      + `<path d="M110 254q6 1 9 5M93 236v8" fill="none" stroke="#5A5A66" stroke-width="2" stroke-linecap="round"/>`
      + `<rect x="82" y="260" width="42" height="6" rx="3" fill="#D9A877"/>`),

    f1_uggs: () => mir(`<path d="M87 228h28v22c8 1 11 7 10 13H82c-2-11 0-16 5-18Z" fill="#D29B62"/>`
      + `<path d="M101 234v14M106 251c6-1 12 2 16 7" fill="none" stroke="#A8743E" stroke-width="1.500" stroke-dasharray="2 2"/>`
      + Array.from({ length: 6 }, (_, i) => `<circle cx="${87 + i * 5.6}" cy="229" r="4" fill="#F6E7CF"/>`).join('')
      + `<rect x="80" y="260" width="46" height="6" rx="3" fill="#EAD7B7"/>`),

    f1_ballet: () => mir(`<path d="M85 260c0-5 4-8 9-8 8 0 14 1 20 1 6 0 9 4 9 7 0 3-2 4-4 4H89c-3 0-4-2-4-4Z" fill="#FFB3C7"/>`
      + `<path d="M89 254.500c8-1 16 0 24 0" fill="none" stroke="#F58CA8" stroke-width="1.500" stroke-linecap="round"/>`
      + `<path d="M114 254l-4-3v6ZM114 254l4-3v6Z" fill="#FF7AA0"/><circle cx="114" cy="254" r="1.500" fill="#E8588A"/>`
      + `<path d="M87 264h35" stroke="#E8588A" stroke-width="2.500" stroke-linecap="round"/>`),

    f1_socksandals: () => mir(`<path d="M93 226h22v24c6 1 10 4 10 8 0 3-2 5-5 5H85c-3 0-4-2-4-4 0-4 5-7 12-9Z" fill="#fff" stroke="#D0D5DF" stroke-width="1.500"/>`
      + `<path d="M94 230h20" stroke="#E5383B" stroke-width="2.500"/><path d="M94 235h20" stroke="#3D7BFF" stroke-width="2.500"/>`
      + `<path d="M85 259c0-5 3-8 8-9" fill="none" stroke="#7A4A22" stroke-width="3" stroke-linecap="round"/>`
      + `<rect x="92" y="248" width="8" height="14" rx="2.500" fill="#8A5B3A"/><rect x="106" y="250" width="8" height="12" rx="2.500" fill="#8A5B3A"/>`
      + `<rect x="93.500" y="252" width="5" height="3.500" rx="1" fill="#DCE3EE"/><rect x="107.500" y="253" width="5" height="3.500" rx="1" fill="#DCE3EE"/>`
      + `<rect x="81" y="261" width="44" height="6" rx="3" fill="#6B4423"/><path d="M83 263h40" stroke="#E8C9A0" stroke-width="1"/>`),

    f1_duckslippers: () => mir(`<ellipse cx="100" cy="257" rx="19" ry="10" fill="#FFD60A"/>`
      + `<path d="M86 255q7 7 15 1" fill="none" stroke="#F0B400" stroke-width="2.500" stroke-linecap="round"/>`
      + `<circle cx="109" cy="246" r="8.500" fill="#FFD60A"/>`
      + `<path d="M115 245c4-1.500 7-.5 7 1.500s-3 3-7 2Z" fill="#FF9F0A"/>`
      + `<circle cx="111" cy="243.500" r="2" fill="#2B2B33"/><circle cx="111.700" cy="242.800" r=".7" fill="#fff"/>`
      + `<path d="M106 238q1-5 5-4" fill="none" stroke="#F0B400" stroke-width="2" stroke-linecap="round"/>`
      + `<ellipse cx="104" cy="249" rx="2.500" ry="1.500" fill="#FF9BAA" opacity=".7"/>`),

    f1_hightops: () => mir(`<path d="M90 228h22v22c8 0 12 5 11 12H84c-2-10 1-15 6-17Z" fill="#7C5CFF"/>`
      + `<path d="M111 252c6 0 11 3 12 9h-12Z" fill="#fff"/><path d="M113 256h6" stroke="#D0D5DF" stroke-width="1"/>`
      + Array.from({ length: 5 }, (_, i) => `<path d="M100 ${232 + i * 4}h8" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`).join('')
      + `<circle cx="93" cy="238" r="3.500" fill="#fff"/><circle cx="93" cy="238" r="1.500" fill="#FF375F"/>`
      + `<rect x="82" y="259" width="43" height="7" rx="3.500" fill="#fff" stroke="#D0D5DF" stroke-width="1"/><path d="M84 262h39" stroke="#7C5CFF" stroke-width="1.400"/>`),

    f1_docs: () => mir(`<path d="M90 224h22v26c8 1 11 6 10 11H84c-2-9 1-14 6-17Z" fill="#7A1F2B"/>`
      + Array.from({ length: 5 }, (_, i) => `<path d="M100 ${229 + i * 4}h7" stroke="#2B2B33" stroke-width="1.800" stroke-linecap="round"/><circle cx="99.500" cy="${229 + i * 4}" r="1.100" fill="#E8C66A"/>`).join('')
      + `<path d="M93 231v13" stroke="#A8434F" stroke-width="2" stroke-linecap="round"/>`
      + `<rect x="87" y="219" width="5" height="9" rx="1.500" fill="#FFD60A" stroke="#2B2B33" stroke-width="1"/>`
      + `<rect x="81" y="258" width="44" height="9" rx="2.500" fill="#2B2B33"/>`
      + `<path d="M83 260.500h40" stroke="#FFD60A" stroke-width="1.300" stroke-dasharray="2 1.600"/><path d="M84 264.500h38" stroke="#4A4A55" stroke-width="1"/>`),

    f1_felt: () => mir(`<path d="M84 262c-2-12 4-19 15-19 9 0 15 5 20 9 5 4 5 10 3 10Z" fill="#E3D3B8"/>`
      + `<path d="M86 250c3-5 8-7 14-7" fill="none" stroke="#C7373D" stroke-width="3" stroke-linecap="round"/><path d="M86 250c3-5 8-7 14-7" fill="none" stroke="#fff" stroke-width="1.200" stroke-dasharray="1.500 1.500"/>`
      + [[0, -2.600], [2.600, 0], [0, 2.600], [-2.600, 0]].map(p => `<circle cx="${111 + p[0]}" cy="${254 + p[1]}" r="2" fill="#E5383B"/>`).join('') + `<circle cx="111" cy="254" r="1.400" fill="#FFD60A"/>`
      + `<g fill="#F4EAD8"><circle cx="92" cy="255" r="1"/><circle cx="98" cy="250" r="1"/><circle cx="100" cy="257" r="1"/><circle cx="118" cy="259" r="1"/></g>`
      + `<rect x="83" y="260" width="40" height="5" rx="2.500" fill="#B89F7A"/>`),

    f1_lightup: () => mir(`<rect x="79" y="262" width="46" height="8" rx="4" fill="#FF7AB6" opacity=".3"/>`
      + `<path d="${LOW}" fill="#fff" stroke="#E4E7EE" stroke-width="1.500"/>`
      + `<path d="${HEART}" transform="translate(95 252) scale(.24)" fill="#FF7AB6"/>`
      + `<path d="M100 247l7 2M102 251l7 2" stroke="#FF7AB6" stroke-width="2" stroke-linecap="round"/>`
      + ['#FF453A', '#FFD60A', '#30D158', '#22C7E8', '#AF52DE'].map((col, i) => `<rect class="blink-led" style="animation-delay:-${(i * 0.24).toFixed(2)}s" x="${82 + i * 8}" y="258" width="8" height="8" fill="${col}"/>`).join('')
      + `<rect x="82" y="258" width="40" height="8" rx="4" fill="none" stroke="#fff" stroke-width="1.500"/>`
      + tw(112, 244, 0.45, '#FFE27A', 'd2')),

    f1_springs: () => mir(`<path d="M94 264l18 2.500-18 2.500 18 2.500-18 2.500 18 2.500" fill="none" stroke="#AEB4C2" stroke-width="2.500" stroke-linejoin="round" stroke-linecap="round"/>`
      + `<rect x="90" y="276" width="26" height="4" rx="2" fill="#6F7C92"/>`
      + `<path d="M84 260c-2-14 6-20 18-20s20 6 18 20Z" fill="#FF9F0A"/>${SOLE('#fff').replace('y="258"', 'y="256"')}`
      + `<path d="M96 245h12M97 250h10" stroke="#fff" stroke-width="2.500" stroke-linecap="round"/>`
      + `<path d="${STAR}" transform="translate(89 249) scale(.55)" fill="#FFD60A"/>`),

    /* --- костюмные --- */
    f1_angelsandals: () => mir(`<g class="flap" style="transform-origin:88px 248px"><path d="M88 248C80 236 70 232 62 234c4 2 6 5 6 7-5 0-8 2-9 5 5 0 8 2 8 4-3 1-5 3-5 6 8-2 16-3 26-8Z" fill="#fff" stroke="#D0D5DF" stroke-width="1.500" stroke-linejoin="round"/></g>`
      + `<rect x="94" y="238" width="20" height="4" rx="2" fill="#FFC93C"/><path d="M104 242v12" stroke="#FFC93C" stroke-width="3"/>`
      + `<path d="M89 257q13-7 27 0M106 261q7-5 14 0" fill="none" stroke="#FFC93C" stroke-width="3.500" stroke-linecap="round"/>`
      + `<circle cx="104" cy="254" r="2" fill="#FFE27A" stroke="#E0A21C" stroke-width="1"/>`
      + `<rect x="82" y="261" width="42" height="5" rx="2.500" fill="#FFE27A" stroke="#E0A21C" stroke-width="1.200"/>`),

    f1_tabi: () => mir(`<path d="M90 226h22v24c6 0 9 2 11 5 1 2 1 5 0 8H84c-2-10 1-15 6-17Z" fill="#23232B"/>`
      + `<path d="M117 255.500v7" stroke="#55556A" stroke-width="1.800" stroke-linecap="round"/>`
      + Array.from({ length: 4 }, (_, i) => `<rect x="88.500" y="${229 + i * 4.5}" width="3.500" height="2" rx=".6" fill="#C9A227"/>`).join('')
      + `<path d="M90 238q11 3 22-2" fill="none" stroke="#E5383B" stroke-width="2.500"/><path d="M112 236l3 4M112 236l4 1" stroke="#E5383B" stroke-width="1.800" stroke-linecap="round"/>`
      + `<rect x="82" y="261" width="42" height="5" rx="2.500" fill="#55556A"/>`),

    f1_moonboots: () => mir(`<path d="M84 224h30v26c6 1 8 7 7 13H80c-3-12 0-17 4-19Z" fill="#EEF2F8" stroke="#B7C1D1" stroke-width="1.500"/>`
      + Array.from({ length: 4 }, (_, i) => `<path d="M86 ${232 + i * 6}h26" stroke="#C9D2E0" stroke-width="2" stroke-linecap="round"/>`).join('')
      + `<rect x="83" y="221" width="32" height="7" rx="3.500" fill="#3D7BFF"/>`
      + `<path d="M99 234l9 6M108 234l-9 6M99 242l9 6M108 242l-9 6" stroke="#FF453A" stroke-width="2" stroke-linecap="round"/>`
      + `<rect x="78" y="259" width="46" height="9" rx="4" fill="#8C9AB3"/><path d="M80 263.500h42" stroke="#6F7C92" stroke-width="1.500"/>`
      + `<path d="${STAR}" transform="translate(92 242) scale(.5)" fill="#FFD60A"/>`),

    f1_airjump: () => mir(`<path d="M90 225h23v23c7 1 10 6 9 12H83c-2-10 1-15 7-17Z" fill="#E5383B"/>`
      + `<path d="M113 248c7 1 10 6 9 12H104c0-6 3-11 9-12Z" fill="#fff" stroke="#C9CED8" stroke-width="1"/>`
      + `<path d="M83 260c-2-10 1-15 7-17v17Z" fill="#23232B"/><path d="M90 225h23v8H90Z" fill="#23232B"/>`
      + `<path d="M98 233h12v15c-4 2-9 2-12 0Z" fill="#23232B"/>`
      + Array.from({ length: 4 }, (_, i) => `<path d="M100 ${236 + i * 3.4}h8" stroke="#fff" stroke-width="1.800" stroke-linecap="round"/>`).join('')
      + `<circle cx="93" cy="239" r="3.600" fill="#FF9F0A"/><path d="M89.400 239h7.200M93 235.400v7.200" stroke="#7A3A00" stroke-width=".8"/>`
      + `<rect x="82" y="259" width="42" height="7" rx="3" fill="#fff" stroke="#C9CED8" stroke-width="1"/>`
      + `<rect x="85" y="260.800" width="11" height="3.600" rx="1.800" fill="#9BE7FF" stroke="#3D7BFF" stroke-width=".8"/>`
      + tw(84, 228, 0.55, '#FFD60A')),

    f1_heroboots: () => mir(`<path d="M88 218l13 7 13-8v33c8 1 10 7 9 13H83c-2-10 1-15 5-17Z" fill="#E5383B"/>`
      + `<path d="M88 218l13 7 13-8" fill="none" stroke="#FFC93C" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`
      + `<path d="M104 231l-6 9h4.500l-3 8 8-10h-4.500l3-7Z" fill="#FFD60A"/>`
      + `<path d="M92 228v16" stroke="#FF8A8F" stroke-width="2.500" stroke-linecap="round"/>`
      + `<rect x="82" y="260" width="42" height="6" rx="3" fill="#B0281E"/>`),

    f1_cleats: () => mir(`<path d="M84 260c-2-12 5-18 14-18h5c5 4 10 7 15 9 5 2 6 6 5 9Z" fill="#17171C"/>`
      + `<path d="M88 254l5-4 4 4 5-4 4 4 5-4" fill="none" stroke="#B5F23D" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round"/>`
      + `<path d="M104 245l5 2M106 249l5 2" stroke="#fff" stroke-width="1.800" stroke-linecap="round"/>`
      + `<rect x="82" y="258" width="42" height="5" rx="2.500" fill="#B5F23D"/>`
      + [85, 93, 105, 113, 119].map(x => `<path d="M${x} 263h4l-.6 5h-2.800Z" fill="#E8EEF6"/>`).join('')),

    f1_geta: () => mir(`<path d="M95 238h18v12c6 1 11 4 11 8 0 2-2 3-4 3H86c-3 0-4-1-4-3 0-4 5-7 13-8Z" fill="#fff" stroke="#D0D5DF" stroke-width="1.500"/>`
      + `<path d="M95 239h18" stroke="#E4E7EE" stroke-width="2"/><path d="M116 253v7" stroke="#D0D5DF" stroke-width="1.500" stroke-linecap="round"/>`
      + `<rect x="81" y="261" width="44" height="5" rx="2" fill="#D9A877" stroke="#A8794A" stroke-width="1"/>`
      + `<rect x="86" y="266" width="7" height="6" fill="#A8794A"/><rect x="112" y="266" width="7" height="6" fill="#A8794A"/>`
      + `<path d="M90 260q9-10 22-4l3 4" fill="none" stroke="#C7373D" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/>`),

    f1_platforms: u => `<defs><linearGradient id="${u}p" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF7AB6"/><stop offset=".5" stop-color="#B79CFF"/><stop offset="1" stop-color="#5EC8FF"/></linearGradient></defs>`
      + mir(`<path d="M90 222h22v28c6 1 9 4 10 8H84c0-5 2-7 6-8Z" fill="url(#${u}p)"/>`
      + `<rect x="88" y="219" width="26" height="6" rx="3" fill="#FFD60A"/>`
      + `<path d="M82 256h42v12q0 3-3 3H85q-3 0-3-3Z" fill="#FFD60A" stroke="#E0A21C" stroke-width="1.500"/>`
      + `<path d="M83 261h40M83 266h40" stroke="#fff" stroke-width="1.500" opacity=".6"/>`
      + tw(97, 234, 0.6, '#fff') + tw(107, 245, 0.45, '#fff', 'd2') + tw(94, 249, 0.35, '#FFE27A', 'd3')),

    f1_patent: () => mir(`<rect x="85" y="259" width="9" height="7" rx="1" fill="#17171C"/>`
      + `<path d="M85 262c-2-10 3-16 11-16 10 0 18 6 24 10 4 3 4 6 1 6Z" fill="#17171C"/>`
      + `<path d="M87 250c4-4 9-5 15-3" fill="none" stroke="#B0281E" stroke-width="2.500" stroke-linecap="round"/>`
      + `<path d="M91 253q8-3 15 0M112 255l5 3" fill="none" stroke="#fff" stroke-width="1.800" stroke-linecap="round" opacity=".75"/>`
      + `<rect x="104" y="248" width="7" height="6" rx="1.200" fill="none" stroke="#DCE3EE" stroke-width="1.600" transform="rotate(20 107.500 251)"/><circle cx="107.500" cy="251" r="1.300" fill="#E5383B"/>`
      + `<path d="M94 262.500h27" stroke="#3A3A44" stroke-width="2.500" stroke-linecap="round"/>`),

    /* ===================== часы ===================== */
    f1_w_submarin: () => `<rect x="-12" y="-5.500" width="24" height="11" rx="2" fill="#C9CED8"/><path d="M-11-5.500v11M-9.500-5.500v11M9.500-5.500v11M11-5.500v11" stroke="#8C9AB3" stroke-width=".8"/>`
      + `<circle r="10.500" fill="#1E9E5A" stroke="#AEB4C2" stroke-width="1.500"/><circle r="9.100" fill="none" stroke="#fff" stroke-width="1" stroke-dasharray=".6 2.8" opacity=".7"/>`
      + `<path d="M0-10.200l1.600 2.400h-3.200Z" fill="#fff"/><circle r="7" fill="#17171C"/>`
      + ring(12, 5.6, (x, y, i) => i === 0 ? '' : `<circle cx="${x}" cy="${y}" r="${i % 3 ? 0.65 : 0.95}" fill="#fff"/>`)
      + `<path d="M0-6.200l1.100 1.600h-2.200Z" fill="#fff"/><rect x="3.400" y="-1.200" width="2.600" height="2.400" fill="#fff"/>`
      + `<path d="M0 0v-5M0 0l-3.600-1.600" stroke="#fff" stroke-width="1.500" stroke-linecap="round"/><path d="M0 1.500v-6.500" stroke="#FF453A" stroke-width=".7"/><circle r="1" fill="#C9CED8"/>`
      + tw(9, -10, 0.55),

    f1_w_rolgold: () => `<rect x="-12" y="-5.500" width="24" height="11" rx="2" fill="#FFC93C" stroke="#E0A21C" stroke-width="1"/><path d="M-11-5.500v11M-9.500-5.500v11M9.500-5.500v11M11-5.500v11" stroke="#C98C1C" stroke-width=".8"/>`
      + `<circle r="10.500" fill="#FFC93C" stroke="#B87D0A" stroke-width="1.200"/><circle r="9.300" fill="none" stroke="#C98C1C" stroke-width="2" stroke-dasharray=".9 .9"/>`
      + `<circle r="7.400" fill="#0E6B4A" stroke="#FFE27A" stroke-width=".6"/>`
      + ring(12, 5.6, (x, y, i, a) => `<path d="M0-6.300v${i % 3 ? 1.2 : 1.9}" transform="rotate(${a})" stroke="#FFE27A" stroke-width="${i % 3 ? 0.8 : 1.3}"/>`)
      + `<path d="M0 0v-4.600M0 0l3.400 2" stroke="#FFE27A" stroke-width="1.500" stroke-linecap="round"/><circle r="1" fill="#FFE27A"/>`
      + tw(-9, -10, 0.55, '#fff', 'd2'),

    f1_w_pilot: () => `<rect x="-12" y="-6" width="24" height="12" rx="2" fill="#8A5B3A"/>`
      + [[-10.600, -3.600], [-10.600, 3.600], [10.600, -3.600], [10.600, 3.600]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r=".9" fill="#DCE3EE"/>`).join('')
      + `<rect x="9.600" y="-2.400" width="3.600" height="4.800" rx="1.400" fill="#AEB4C2" stroke="#8C9AB3" stroke-width=".6"/>`
      + `<circle r="10" fill="#17171C" stroke="#AEB4C2" stroke-width="1.800"/>`
      + ring(12, 7.6, (x, y, i, a) => i === 0 ? '' : `<path d="M0-8.600v${i % 3 ? 1.300 : 2.400}" transform="rotate(${a})" stroke="#fff" stroke-width="${i % 3 ? 0.8 : 1.4}"/>`)
      + `<path d="M-1.700-8.700h3.400L0-6Z" fill="#fff"/>`
      + `<path d="M0 1v-6.400M0 0l4.200 2.400" stroke="#fff" stroke-width="1.600" stroke-linecap="round"/><circle r="1.100" fill="#FF9F0A"/>`,

    f1_w_calc: () => `<rect x="-12" y="-5" width="24" height="10" rx="2" fill="#2B2B33"/>`
      + `<rect x="-9" y="-10.500" width="18" height="21" rx="3" fill="#C9CED8" stroke="#8C9AB3" stroke-width="1.200"/>`
      + `<rect x="-7.200" y="-8.700" width="14.400" height="6" rx="1" fill="#B5E3A8"/><path d="M-5.500-5.700h2.400M-1.600-5.700h2.400M2.300-5.700h2.400" stroke="#2F4F2A" stroke-width="1.600"/>`
      + Array.from({ length: 12 }, (_, i) => { const r = Math.floor(i / 4), k = i % 4; return `<rect x="${(-7.200 + k * 3.700).toFixed(1)}" y="${(-1 + r * 3.300).toFixed(1)}" width="2.800" height="2.400" rx=".6" fill="${k === 3 ? '#FF9F0A' : '#4A4A55'}"/>`; }).join(''),

    f1_w_shock: () => `<rect x="-12" y="-6" width="24" height="12" rx="2.500" fill="#23232B"/>`
      + [[-12.700, -8.600], [-12.700, 5.600], [10.200, -8.600], [10.200, 5.600]].map(p => `<rect x="${p[0]}" y="${p[1]}" width="2.500" height="3" rx=".8" fill="#AEB4C2"/>`).join('')
      + `<path d="M-6-11.500h12l5.500 5.500v12L6 11.500H-6L-11.500 6V-6Z" fill="#FF453A"/>`
      + `<rect x="-8" y="-8" width="16" height="16" rx="3.500" fill="#17171C"/>`
      + `<rect x="-6" y="-4.500" width="12" height="9" rx="2" fill="#B5E3A8"/>`
      + `<path d="M-4.400-2.600v3.600h2.200v-3.600M-.8-2.600h2.200v1.800H-.8v1.800h2.200M2.800-2.600v3.600" fill="none" stroke="#17171C" stroke-width=".9"/><path d="M-4.200 2.800h8.400" stroke="#17171C" stroke-width=".7" opacity=".5"/>`
      + `<path d="M-5 9.800h10" stroke="#FFD60A" stroke-width="1" stroke-linecap="round"/>`,

    f1_w_frog: () => `<rect x="-11" y="-5" width="22" height="10" rx="2" fill="#7BD66A"/><circle cx="-9.500" cy="-2" r=".9" fill="#55B546"/><circle cx="9.500" cy="2" r=".9" fill="#55B546"/>`
      + `<circle cx="-4.600" cy="-7.800" r="3.800" fill="#7BD66A"/><circle cx="4.600" cy="-7.800" r="3.800" fill="#7BD66A"/>`
      + `<circle r="8.600" fill="#7BD66A" stroke="#55B546" stroke-width="1.200"/>`
      + `<circle cx="-4.600" cy="-8.200" r="2.400" fill="#fff"/><circle cx="4.600" cy="-8.200" r="2.400" fill="#fff"/><circle cx="-4.300" cy="-8" r="1.200" fill="#2B2B33"/><circle cx="4.900" cy="-8" r="1.200" fill="#2B2B33"/>`
      + `<circle cy="1.400" r="5" fill="#fff"/><path d="M0 1.400v-3.200M0 1.400h2.400" stroke="#2B2B33" stroke-width="1.200" stroke-linecap="round"/>`
      + `<circle cx="-6.800" cy="4" r="1.200" fill="#FF9BAA"/><circle cx="6.800" cy="4" r="1.200" fill="#FF9BAA"/>`,

    f1_w_skeleton: () => {
      const gear = (x, y, r, col) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${col}" stroke-width="1.800" stroke-dasharray=".9 .9"/><circle cx="${x}" cy="${y}" r="${r - 1.4}" fill="none" stroke="${col}" stroke-width=".8"/><circle cx="${x}" cy="${y}" r=".8" fill="${col}"/>`;
      return `<rect x="-12" y="-5.500" width="24" height="11" rx="2" fill="#2B2B33"/><path d="M-11.500-2.500h2.500M-11.500 2.500h2.500M9-2.500h2.500M9 2.500h2.500" stroke="#4A4A55" stroke-width="1"/>`
        + `<circle r="10.500" fill="#E8EEF6" stroke="#8C9AB3" stroke-width="1.200"/><circle r="8.600" fill="#1C2333"/>`
        + gear(-3, -2.500, 3.600, '#FFC93C') + gear(3.400, 1.800, 3, '#E0A21C') + gear(-1.800, 4.600, 2.200, '#DCE3EE')
        + `<circle cx="3.600" cy="-4.400" r="1.900" fill="none" stroke="#DCE3EE" stroke-width=".8"/>`
        + `<circle cx="-5.600" cy="1.600" r=".6" fill="#FF375F"/><circle cx="5.800" cy="-1.200" r=".6" fill="#FF375F"/>`
        + `<path d="M0 0v-6.600M0 0l4.600 2.200" stroke="#fff" stroke-width="1.300" stroke-linecap="round"/><circle r="1" fill="#fff"/>`;
    },

    f1_w_moon: () => `<rect x="-11.500" y="-5.500" width="23" height="11" rx="2" fill="#1F2E66"/><path d="M-11-3.800h2M-11 3.800h2M9-3.800h2M9 3.800h2" stroke="#8EA2E0" stroke-width=".7"/>`
      + `<circle r="10.500" fill="#F2B8A0" stroke="#C98068" stroke-width="1.500"/><circle r="8.400" fill="#1C2A5A"/>`
      + `<path d="M-5.200 2.200a5.200 5.200 0 0 0 10.400 0Z" fill="#0E1638"/><circle cx="1.500" cy="4.500" r="2.100" fill="#FFE27A"/>`
      + `<circle cx="-2.600" cy="3.700" r=".55" fill="#fff"/><circle cx="-1" cy="6" r=".45" fill="#fff"/>`
      + ring(4, 6.600, (x, y, i) => i === 2 ? '' : `<circle cx="${x}" cy="${y}" r=".8" fill="#F2B8A0"/>`)
      + `<path d="M0 0v-6M0 0l4.200-2" stroke="#F2B8A0" stroke-width="1.300" stroke-linecap="round"/><circle r=".9" fill="#F2B8A0"/>`
      + `<g class="twinkle"><circle cx="-4.200" cy="-3.600" r=".8" fill="#fff"/></g><g class="twinkle d3"><circle cx="-2" cy="-6" r=".55" fill="#fff"/></g>`,

    f1_w_square: () => `<rect x="-12" y="-5" width="24" height="10" rx="2" fill="#23232B"/>`
      + `<rect x="7.600" y="-1.600" width="2.600" height="3.200" rx="1" fill="#FFC93C"/><circle cx="10.600" cy="0" r="1.200" fill="#3D7BFF"/>`
      + `<rect x="-8.500" y="-10" width="17" height="20" rx="2" fill="#FFC93C" stroke="#B87D0A" stroke-width="1.200"/>`
      + `<rect x="-6.300" y="-7.800" width="12.600" height="15.600" rx="1" fill="#FFF7DA"/><rect x="-5" y="-6.500" width="10" height="13" fill="none" stroke="#2B2B33" stroke-width=".5"/>`
      + `<path d="M0-6.500v1.600M0 6.500V4.900M-5 0h1.600M5 0H3.400" stroke="#2B2B33" stroke-width="1"/>`
      + `<path d="M0 0v-4.600M0 0l3 1.600" stroke="#1F4DB8" stroke-width="1.100" stroke-linecap="round"/><circle r=".8" fill="#1F4DB8"/>`,

    f1_w_tracker: () => `<rect x="-12" y="-5" width="24" height="10" rx="3" fill="#00B894"/>`
      + [7.800, 9.600, 11.200].map(x => `<circle cx="${x}" cy="0" r=".7" fill="#007A62"/>`).join('')
      + `<rect x="-6" y="-10" width="12" height="20" rx="6" fill="#17171C" stroke="#4A4A55" stroke-width="1"/>`
      + `<path d="${HEART}" transform="translate(0 -4.800) scale(.16)" fill="#FF375F"/>`
      + `<path d="M-4.500 1.600h2l1-2.500 1.600 5 1.200-2.500h3.200" fill="none" stroke="#30D158" stroke-width="1" stroke-linejoin="round" stroke-linecap="round"/>`
      + `<rect x="-3.500" y="5.400" width="7" height="1.400" rx=".7" fill="#3A3A44"/><rect x="-3.500" y="5.400" width="4.600" height="1.400" rx=".7" fill="#FFD60A"/>`,

    f1_w_compass: () => `<rect x="-12" y="-5.500" width="24" height="11" rx="2" fill="#6B7A3A"/><path d="M-12-3.800h3M-12 3.800h3M9-3.800h3M9 3.800h3" stroke="#A5B46A" stroke-width=".7" stroke-dasharray="1 .8"/>`
      + `<circle r="10.500" fill="#D9A441" stroke="#9C6B1E" stroke-width="1.400"/><circle r="8.300" fill="#FFF7E6"/>`
      + ring(8, 7.200, (x, y, i, a) => `<path d="M0-7.800v${i % 2 ? 1 : 1.800}" transform="rotate(${a})" stroke="#6B5A3A" stroke-width="${i % 2 ? 0.6 : 1}"/>`)
      + `<g class="sway"><path d="M0-6.400 1.700 0H-1.700Z" fill="#E5383B"/><path d="M0 6.400 1.700 0H-1.700Z" fill="#3D7BFF"/></g><circle r="1" fill="#9C6B1E"/>`,

    f1_w_brill: () => `<rect x="-12" y="-5.500" width="24" height="11" rx="2" fill="#E8EEF6" stroke="#AEB4C2" stroke-width=".8"/>`
      + [-11, -9.500, 9.500, 11].map(x => `<circle cx="${x}" cy="-2.600" r=".7" fill="#fff" stroke="#7FD4FF" stroke-width=".4"/><circle cx="${x}" cy="2.600" r=".7" fill="#fff" stroke="#7FD4FF" stroke-width=".4"/>`).join('')
      + `<circle r="11" fill="#C9CED8"/>`
      + ring(14, 9.300, (x, y) => `<circle cx="${x}" cy="${y}" r="1.700" fill="#fff" stroke="#7FD4FF" stroke-width=".6"/>`)
      + `<circle r="7" fill="#17171C"/>`
      + ring(4, 5.200, (x, y) => `<rect x="${(x - 0.9).toFixed(2)}" y="${(y - 0.9).toFixed(2)}" width="1.800" height="1.800" fill="#9BE7FF" transform="rotate(45 ${x} ${y})"/>`)
      + `<path d="M0 0v-4.600M0 0l3.400 1.800" stroke="#fff" stroke-width="1.300" stroke-linecap="round"/><circle r=".9" fill="#9BE7FF"/>`
      + tw(-9, -10, 0.6, '#fff') + tw(10, 8.500, 0.5, '#fff', 'd3'),

    f1_w_pinksmart: () => `<rect x="-12" y="-5.500" width="24" height="11" rx="3" fill="#FF9BC0"/>`
      + [9, 11].map(x => `<circle cx="${x}" cy="0" r=".7" fill="#E8588A"/>`).join('')
      + `<rect x="8" y="-3.500" width="2" height="4.500" rx="1" fill="#E8A48C"/>`
      + `<rect x="-8.500" y="-10.500" width="17" height="21" rx="6" fill="#F2B8A0"/><rect x="-7" y="-9" width="14" height="18" rx="4.600" fill="#2A1530"/>`
      + `<path d="${HEART}" transform="translate(0 -1.200) scale(.24)" fill="#FF5CA8"/>`
      + `<path d="M-3 5.400h6" stroke="#FFC2DC" stroke-width="1.200" stroke-linecap="round"/>`,

    f1_w_donut: () => `<rect x="-11.500" y="-5" width="23" height="10" rx="2" fill="#8ED8F8"/>`
      + `<circle r="10.200" fill="#E8B168" stroke="#C98C3C" stroke-width=".8"/>`
      + ring(10, 7.400, (x, y) => `<circle cx="${x}" cy="${y}" r="1.900" fill="#FF7AB6"/>`) + `<circle r="7.400" fill="#FF7AB6"/>`
      + ring(9, 5.800, (x, y, i, a) => `<path d="M-.9 0h1.800" transform="translate(${x} ${y}) rotate(${a * 2 + 20})" stroke="${['#FFD60A', '#5EC8FF', '#fff', '#30D158'][i % 4]}" stroke-width="1" stroke-linecap="round"/>`)
      + `<circle r="4" fill="#fff" stroke="#C98C3C" stroke-width=".8"/><path d="M0 0v-2.800M0 0h2" stroke="#2B2B33" stroke-width=".9" stroke-linecap="round"/>`,

    /* ===================== браслеты ===================== */
    f1_b_braid: u => `<defs><clipPath id="${u}w"><rect x="-11" y="-4.500" width="22" height="9" rx="2"/></clipPath></defs>`
      + `<path d="M10.500 1q3 3 2 9M10.500 2q2 4 4.500 7" fill="none" stroke="#30B158" stroke-width="1.200" stroke-linecap="round"/>`
      + `<rect x="-11" y="-4.500" width="22" height="9" rx="2" fill="#3D7BFF"/>`
      + `<g clip-path="url(#${u}w)">` + Array.from({ length: 7 }, (_, i) => `<path d="M${(-13 + i * 4).toFixed(1)}-5l2.800 5-2.800 5" fill="none" stroke="${['#FFD60A', '#FF453A', '#fff'][i % 3]}" stroke-width="2"/>`).join('') + `</g>`,

    f1_b_scrunchie: () => `<rect x="-12" y="-6" width="24" height="12" rx="6" fill="#9A7BEA"/>`
      + Array.from({ length: 5 }, (_, i) => `<ellipse cx="${(-9.600 + i * 4.800).toFixed(1)}" cy="0" rx="2.600" ry="6.400" fill="#C9B5FF"/>`).join('')
      + Array.from({ length: 4 }, (_, i) => `<path d="M${(-7.200 + i * 4.800).toFixed(1)}-5v10" stroke="#9A7BEA" stroke-width=".9" stroke-linecap="round"/>`).join(''),

    f1_b_band: () => `<rect x="-11" y="-3.500" width="22" height="7" rx="3.500" fill="#2B2B33"/>`
      + `<rect x="-6" y="-4.500" width="12" height="9" rx="4.500" fill="#17171C" stroke="#4A4A55" stroke-width=".8"/>`
      + `<circle class="blink-led" cx="-2.600" cy="0" r="1" fill="#5EF2FF"/><circle cx="0" cy="0" r="1" fill="#5EF2FF"/><circle class="blink-led" style="animation-delay:-.6s" cx="2.600" cy="0" r="1" fill="#5EF2FF"/>`,

    f1_b_leather: () => `<rect x="-11.500" y="-6.500" width="23" height="13" rx="2.500" fill="#8A5B3A"/>`
      + `<path d="M-10.500-5h21M-10.500 5h21" stroke="#E8C9A0" stroke-width=".8" stroke-dasharray="1.400 1"/>`
      + [-4.500, 4.500].map(x => `<circle cx="${x}" cy="0" r="2.100" fill="#DCE3EE" stroke="#8C9AB3" stroke-width=".7"/><circle cx="${x}" cy="0" r=".7" fill="#8C9AB3"/>`).join(''),

    f1_b_paracord: () => `<rect x="-11.500" y="-4.500" width="20" height="9" rx="3" fill="#556B2F"/>`
      + Array.from({ length: 6 }, (_, i) => `<rect x="-1.300" y="-4.600" width="2.600" height="9.200" rx="1.300" transform="translate(${(-9.500 + i * 3.200).toFixed(1)} 0) rotate(${i % 2 ? 28 : -28})" fill="${i % 2 ? '#FF7A1A' : '#FF9F4A'}"/>`).join('')
      + `<rect x="7.500" y="-5.500" width="5" height="11" rx="1.500" fill="#23232B"/><path d="M9 -3v6M11-3v6" stroke="#4A4A55" stroke-width=".7"/>`,

    f1_b_snake: () => `<path d="M-12 1q3-6 6 0t6 0 6 0 4 0" fill="none" stroke="#B87D0A" stroke-width="6" stroke-linecap="round"/>`
      + `<path d="M-12 1q3-6 6 0t6 0 6 0 4 0" fill="none" stroke="#FFC93C" stroke-width="4.400" stroke-linecap="round"/>`
      + `<path d="M-12 1q3-6 6 0t6 0 6 0 4 0" fill="none" stroke="#E0A21C" stroke-width="1.600" stroke-dasharray=".8 1.600"/>`
      + `<path d="M8 1c2-4 9-4 10 0s-8 4-10 0Z" fill="#FFC93C" stroke="#B87D0A" stroke-width=".8"/>`
      + `<circle cx="14.200" cy="-.4" r="1" fill="#30D158"/><circle cx="14.200" cy="2.400" r="1" fill="#30D158"/>`
      + `<path d="M18 1h1.600l1.200-1M19.600 1l1.200 1" fill="none" stroke="#FF375F" stroke-width=".7" stroke-linecap="round"/>`
      + tw(-6, -6, 0.4, '#fff'),

    f1_b_shells: () => {
      const shell = (x, col, k) => `<g transform="translate(${x} .5) scale(${k})"><path d="M0 4.200-3.800-1.800q3.800-4.400 7.600 0Z" fill="${col}" stroke="#C98C6A" stroke-width=".6"/><path d="M0 4.200v-6.800M0 4.200-2.200-3M0 4.200 2.200-3" stroke="#C98C6A" stroke-width=".5"/></g>`;
      return `<path d="M-12 0h24" stroke="#C9A77C" stroke-width="1.400"/>`
        + [-10.500, -3.400, 3.400, 10.500].map(x => `<circle cx="${x}" cy="0" r="1.600" fill="#5EC8C8"/>`).join('')
        + shell(-7, '#FFE1C9', 1.15) + shell(0, '#FFC2D4', 1.3) + shell(7, '#FFF1C9', 1.15);
    },

    f1_b_rainbow: () => ['#FF453A', '#FF9F0A', '#FFD60A', '#30D158', '#3D7BFF', '#AF52DE'].map((col, i) => `<rect x="-11" y="${(-5.700 + i * 1.900).toFixed(1)}" width="22" height="1.800" rx=".9" fill="${col}"/>`).join('')
      + `<path d="M-8-5h4" stroke="#fff" stroke-width=".8" stroke-linecap="round" opacity=".7"/>`,

    f1_b_win: () => `<path d="M-12 0h24" stroke="#D0D5DF" stroke-width="1"/>`
      + [[-11.200, '#FF7AB6'], [11.200, '#5EC8FF']].map(b => `<circle cx="${b[0]}" cy="0" r="2.200" fill="${b[1]}"/>`).join('')
      + ['W', 'I', 'N'].map((ch, i) => { const x = -6 + i * 6; return `<rect x="${x - 2.900}" y="-2.900" width="5.800" height="5.800" rx="1" fill="#fff" stroke="#AEB4C2" stroke-width=".6"/><text x="${x}" y="1.800" font-size="${ch === 'W' ? 4.400 : 5}" font-weight="800" text-anchor="middle" fill="${['#E5383B', '#3D7BFF', '#30B158'][i]}" font-family="${FONT}">${ch}</text>`; }).join(''),

    f1_b_goldchain: () => [-9, -3, 3, 9].map(x => `<ellipse cx="${x}" cy="0" rx="3" ry="2.600" fill="none" stroke="#B87D0A" stroke-width="2.600"/><ellipse cx="${x}" cy="0" rx="3" ry="2.600" fill="none" stroke="#FFC93C" stroke-width="1.500"/>`).join('')
      + [-6, 0, 6].map(x => `<ellipse cx="${x}" cy="0" rx="1.200" ry="3.400" fill="#FFC93C" stroke="#B87D0A" stroke-width=".9"/><path d="M${x - 0.3}-2v3" stroke="#FFF1B8" stroke-width=".7" stroke-linecap="round"/>`).join('')
      + tw(4, -5.500, 0.45, '#fff', 'd2'),
  });
})();

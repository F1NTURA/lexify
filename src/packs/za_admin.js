/* =====================================================================
   Lexify — пакет za: АДМИНСКИЕ вещи (эксклюзив)
   Их нельзя купить и нельзя выбить: shop:false + admin:true у каждой.
   Выдаёт админ или надевает сам админ. Редкость — легендарная (l).
   Самые крутые вещи в игре: насыщенные градиенты, свечение, искры,
   анимации (glow/pulse/twinkle/flicker/flap/floaty/sway), короны с лучами.
   Три костюма: «Бездна» (adm_void), «Сияние» (adm_aurora),
   «Золото богов» (adm_gold) — плюс отдельные админские аксессуары.
   ===================================================================== */
(() => {
  'use strict';

  SETS.push(
    { id: 'adm_void', name: 'Админ: Бездна' },
    { id: 'adm_aurora', name: 'Админ: Сияние' },
    { id: 'adm_gold', name: 'Админ: Золото богов' }
  );

  /* ---------- помощники ---------- */
  const f1 = n => Math.round(n * 10) / 10;
  const lg = (id, stops, x1, y1, x2, y2) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">`
    + stops.map((c, i) => `<stop offset="${+(i / (stops.length - 1)).toFixed(3)}" stop-color="${c}"/>`).join('') + `</linearGradient>`;
  const rg = (id, stops, cx, cy, r) => `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${r}">`
    + stops.map(s => `<stop offset="${s[0]}" stop-color="${s[1]}"${s[2] != null ? ` stop-opacity="${s[2]}"` : ''}/>`).join('') + `</radialGradient>`;
  const SPARK = 'M0-7 1.7-1.7 7 0 1.7 1.7 0 7-1.7 1.7-7 0-1.7-1.7Z';
  const star = (x, y, k, col, cls, op) => `<g${cls ? ` class="${cls}"` : ''}><path d="${STAR}" transform="translate(${x} ${y}) scale(${k})" fill="${col}"${op != null ? ` opacity="${op}"` : ''}/></g>`;
  const spark = (x, y, k, col, cls) => `<g${cls ? ` class="${cls}"` : ''}><path d="${SPARK}" transform="translate(${x} ${y}) scale(${k})" fill="${col}"/></g>`;
  const dot = (x, y, r, col, op) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}"${op != null ? ` opacity="${op}"` : ''}/>`;
  /* солнечные лучи-спайки вокруг центра (как сияние короны в pro.js) */
  const rays = (cx, cy, r0, r1, n, col, cls, op) => {
    let d = '';
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, dw = Math.PI / n * 0.55;
      d += `M${f1(cx + Math.cos(a - dw) * r0)} ${f1(cy + Math.sin(a - dw) * r0)}L${f1(cx + Math.cos(a) * r1)} ${f1(cy + Math.sin(a) * r1)}L${f1(cx + Math.cos(a + dw) * r0)} ${f1(cy + Math.sin(a + dw) * r0)}Z`;
    }
    return `<g${cls ? ` class="${cls}"` : ''} opacity="${op == null ? 0.55 : op}"><path d="${d}" fill="${col}"/></g>`;
  };
  const flame = (bx, by, w, h) => `<path d="M${f1(bx - w)} ${f1(by)}Q${f1(bx - w * 0.85)} ${f1(by - h * 0.55)} ${f1(bx)} ${f1(by - h)}Q${f1(bx + w * 0.85)} ${f1(by - h * 0.55)} ${f1(bx + w)} ${f1(by)}Q${f1(bx)} ${f1(by - h * 0.22)} ${f1(bx - w)} ${f1(by)}Z"/>`;
  /* ангельское крыло (путь из art.js wings), машет в группе flap, зеркалится через mir */
  const WING = 'M84 170C60 130 30 116 6 124c12 4 16 10 16 16-10 0-16 4-18 10 12 0 18 6 18 12-8 2-12 8-12 14 14-4 22 2 24 8-6 4-6 10-4 16 20-4 40-12 54-24Z';
  const WING_EDGE = 'M84 170C60 130 30 116 6 124';

  /* ---------- каталог ---------- */
  const A = { shop: false, admin: true, rar: 'l' };
  ITEMS.push(
    /* костюм «Бездна» */
    { id: 'za_void_crown', slot: 'head', name: 'Звёздная корона Бездны', price: 2000, set: 'adm_void', vb: '38 -10 164 96', ...A },
    { id: 'za_void_robe', slot: 'top', name: 'Космическое одеяние Бездны', price: 1800, set: 'adm_void', ...A },
    { id: 'za_void_cloak', slot: 'back', name: 'Плащ-галактика', price: 2200, set: 'adm_void', vb: '34 134 172 146', ...A },
    { id: 'za_void_wings', slot: 'wings', name: 'Крылья из теней', price: 2100, set: 'adm_void', ...A },
    { id: 'za_void_eyes', slot: 'eyes', name: 'Светящиеся глаза Бездны', price: 1500, set: 'adm_void', vb: '74 80 92 40', ...A },
    /* костюм «Сияние» */
    { id: 'za_aur_halo', slot: 'aura', name: 'Нимб северного сияния', price: 1800, set: 'adm_aurora', vb: '40 -24 160 92', ...A },
    { id: 'za_aur_robe', slot: 'top', name: 'Переливающееся одеяние', price: 1800, set: 'adm_aurora', ...A },
    { id: 'za_aur_cloak', slot: 'back', name: 'Плащ-лента сияния', price: 2100, set: 'adm_aurora', vb: '30 134 180 146', ...A },
    { id: 'za_aur_wings', slot: 'wings', name: 'Крылья света', price: 2100, set: 'adm_aurora', ...A },
    { id: 'za_aur_boots', slot: 'feet', name: 'Сияющие сапоги', price: 1400, set: 'adm_aurora', vb: '72 214 96 60', ...A },
    /* костюм «Золото богов» */
    { id: 'za_gold_crown', slot: 'head', name: 'Корона богов', price: 2500, set: 'adm_gold', vb: '28 -46 184 158', ...A },
    { id: 'za_gold_armor', slot: 'top', name: 'Золотой доспех богов', price: 2300, set: 'adm_gold', ...A },
    { id: 'za_gold_wings', slot: 'wings', name: 'Золотые крылья', price: 2300, set: 'adm_gold', ...A },
    { id: 'za_gold_halo', slot: 'aura', name: 'Нимб-фейерверк', price: 2000, set: 'adm_gold', vb: '40 -36 160 100', ...A },
    { id: 'za_gold_boots', slot: 'feet', name: 'Золотые сапоги богов', price: 1600, set: 'adm_gold', vb: '72 214 96 60', ...A },
    /* отдельные админские аксессуары */
    { id: 'za_crown_admin', slot: 'head', name: 'Корона «ADMIN»', price: 1900, vb: '38 -6 164 92', ...A },
    { id: 'za_halo_crown', slot: 'aura', name: 'Нимб-корона админа', price: 1700, vb: '40 -20 160 90', ...A },
    { id: 'za_visor_mod', slot: 'eyes', name: 'Визор «MOD»', price: 1300, vb: '54 80 132 42', ...A },
    { id: 'za_scepter', slot: 'hand', name: 'Молот модератора', price: 2000, vb: '150 118 96 100', ...A },
    { id: 'za_badge', slot: 'neck', name: 'Бейдж «ADMIN»', price: 1100, vb: '86 142 68 58', ...A },
    { id: 'za_fireaura', slot: 'back', name: 'Огненная аура', price: 1900, vb: '20 120 200 160', ...A },
    { id: 'za_rainbow_trail', slot: 'back', name: 'Радужный трейл', price: 1500, vb: '6 130 228 150', ...A },
    { id: 'za_clock', slot: 'hand', name: 'Часы-кристалл', price: 1700, vb: '168 116 72 92', ...A }
  );

  /* ---------- графика ---------- */
  Object.assign(ITEM_ART, {

    /* ===== Бездна ===== */
    za_void_crown: u => `<defs>${lg(`${u}vc`, ['#C4A6FF', '#7C3AED', '#2A0F4E'], 0, 2, 0, 62)}${rg(`${u}vh`, [['0', '#B18CFF', '0.85'], ['0.6', '#7C3AED', '0.22'], ['1', '#7C3AED', '0']], 120, 36, 82)}</defs>`
      + `<g class="pulse"><ellipse cx="120" cy="36" rx="80" ry="42" fill="url(#${u}vh)"/></g>`
      + `<path d="M74 60 66 14 96 38 120 2 144 38 174 14 166 60Z" fill="url(#${u}vc)" stroke="#1A0733" stroke-width="2"/>`
      + `<rect x="74" y="48" width="92" height="13" rx="4" fill="#1A0733"/>`
      + dot(120, 54.5, 5, '#C04FBF') + dot(97, 55, 4, '#8FA2FF') + dot(143, 55, 4, '#8FA2FF')
      + star(120, 2, 1.2, '#fff', 'twinkle') + star(66, 14, 0.85, '#C4A6FF', 'twinkle d2') + star(174, 14, 0.85, '#C4A6FF', 'twinkle d3')
      + spark(120, 30, 0.55, '#fff', 'twinkle d2'),

    za_void_robe: {
      body: u => `<defs>${lg(`${u}vr`, ['#3A1066', '#1A0733'], 0, 136, 0, 214)}${rg(`${u}vn`, [['0', '#8F5BE0', '0.6'], ['1', '#7C3AED', '0']], 110, 186, 48)}</defs>`
        + `<rect x="70" y="136" width="100" height="78" fill="url(#${u}vr)"/>`
        + `<ellipse cx="110" cy="186" rx="44" ry="42" fill="url(#${u}vn)"/>`
        + `<path d="M98 136l22 24 22-24" fill="none" stroke="#C4A6FF" stroke-width="3" stroke-linecap="round" opacity=".7"/>`
        + [[90, 160], [142, 156], [100, 196], [150, 190], [120, 172], [128, 206], [84, 182]].map(p => dot(p[0], p[1], 1.5, '#fff', 0.9)).join('')
        + star(132, 178, 0.5, '#C4A6FF', 'twinkle') + star(96, 174, 0.42, '#fff', 'twinkle d2') + star(146, 200, 0.4, '#8FA2FF', 'twinkle d3'),
      over: () => mir(`<path d="M78 170Q74 150 92 146L104 150Q97 158 98 170Z" fill="#2A0F4E"/><path d="M78 170Q74 150 92 146L104 150Q97 158 98 170Z" fill="none" stroke="#7C3AED" stroke-width="1.6"/>`),
      sleeve: side => `<path d="${armLine(side, 0, 0.72)}" stroke="#2A0F4E" stroke-width="22" stroke-linecap="round"/>`
        + `<path d="${armLine(side, 0, 0.72)}" stroke="#4B2A9E" stroke-width="14" stroke-linecap="round"/>`,
    },

    za_void_cloak: {
      back: u => `<defs>${rg(`${u}vk`, [['0', '#5B2FBF'], ['0.5', '#2A0F4E'], ['1', '#0A0514']], 118, 196, 128)}</defs>`
        + `<path d="M86 150C40 196 36 240 46 268c26-12 122-12 148 0 10-28 6-72-40-118Z" fill="url(#${u}vk)" stroke="#1A0733" stroke-width="2"/>`
        + `<ellipse cx="92" cy="206" rx="26" ry="34" fill="#C04FBF" opacity=".16"/><ellipse cx="150" cy="226" rx="28" ry="30" fill="#5EA0FF" opacity=".14"/>`
        + `<g class="twinkle">` + [[72, 186], [128, 178], [160, 214], [96, 244], [142, 250], [112, 208]].map(p => dot(p[0], p[1], 1.7, '#fff')).join('') + `</g>`
        + `<g class="twinkle d2">` + [[88, 220], [150, 196], [64, 232], [176, 240], [118, 240], [134, 220]].map(p => dot(p[0], p[1], 1.4, '#C4A6FF')).join('') + `</g>`
        + star(78, 206, 0.55, '#fff', 'twinkle d3') + star(158, 188, 0.5, '#fff', 'twinkle'),
      strap: () => `<g class="pulse"><circle cx="96" cy="152" r="7" fill="#C04FBF" opacity=".5"/><circle cx="144" cy="152" r="7" fill="#C04FBF" opacity=".5"/></g>`
        + star(96, 152, 0.7, '#fff') + star(144, 152, 0.7, '#fff'),
    },

    za_void_wings: {
      back: u => `<defs>${lg(`${u}vw`, ['#4B2A9E', '#2A0F4E', '#0A0514'], 6, 118, 84, 182)}</defs>`
        + `<g class="pulse"><ellipse cx="120" cy="184" rx="104" ry="58" fill="#7C3AED" opacity=".16"/></g>`
        + mir(`<g class="flap" style="transform-origin:84px 176px"><path d="${WING}" fill="url(#${u}vw)" stroke="#8F5BE0" stroke-width="2.5" stroke-linejoin="round"/><path d="${WING_EDGE}" fill="none" stroke="#B18CFF" stroke-width="2" opacity=".7"/>`
          + dot(24, 150, 1.6, '#C4A6FF') + dot(20, 176, 1.4, '#fff') + dot(40, 196, 1.3, '#8FA2FF') + `</g>`),
    },

    za_void_eyes: () => [98, 142].map(x => `<g class="pulse"><ellipse cx="${x}" cy="100" rx="16" ry="12" fill="#B18CFF" opacity=".5"/></g><circle cx="${x}" cy="100" r="8" fill="#7C3AED"/><circle cx="${x}" cy="100" r="4.5" fill="#C4A6FF"/><circle cx="${x}" cy="99" r="2" fill="#fff"/>`).join(''),

    /* ===== Сияние (аврора) ===== */
    za_aur_halo: u => `<defs>${lg(`${u}al`, ['#5CFFB0', '#5EF2FF', '#B18CFF', '#FF7AD9'], 72, 16, 168, 16)}</defs>`
      + `<g class="floaty"><g class="pulse"><ellipse cx="120" cy="16" rx="56" ry="18" fill="#5EF2FF" opacity=".22"/></g>`
      + `<ellipse cx="120" cy="16" rx="46" ry="11" fill="none" stroke="url(#${u}al)" stroke-width="8"/>`
      + `<path d="M84 8q10-16 22-14M156 8q-10-16-22-14M120 2v-14" fill="none" stroke="#5CFFB0" stroke-width="3" stroke-linecap="round" opacity=".55"/>`
      + spark(90, 12, 0.5, '#CFFFF0', 'twinkle') + spark(150, 12, 0.5, '#CFFBFF', 'twinkle d2') + spark(120, 6, 0.45, '#fff', 'twinkle d3') + `</g>`,

    za_aur_robe: {
      body: u => `<defs>${lg(`${u}ar`, ['#5CFFB0', '#5EF2FF', '#B18CFF', '#FF7AD9'], 70, 138, 170, 212)}</defs>`
        + `<rect x="70" y="136" width="100" height="78" fill="url(#${u}ar)"/>`
        + `<path d="M74 150q46 14 92 0M74 170q46 14 92 0M74 190q46 14 92 0" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".32"/>`
        + `<path d="M98 136l22 22 22-22" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".6"/>`,
      over: () => mir(`<path d="M78 170Q75 150 93 146L105 150Q98 158 99 170Z" fill="#5EF2FF" opacity=".9"/>`),
      sleeve: side => `<path d="${armLine(side, 0, 0.72)}" stroke="#4FC8E8" stroke-width="22" stroke-linecap="round"/>`
        + `<path d="${armLine(side, 0, 0.72)}" stroke="#8FF0D6" stroke-width="13" stroke-linecap="round"/>`,
    },

    za_aur_cloak: {
      back: u => `<defs>${lg(`${u}ac`, ['#5CFFB0', '#5EF2FF', '#B18CFF'], 40, 150, 200, 262)}${lg(`${u}ac2`, ['#8FF0D6', '#FF7AD9'], 60, 150, 180, 262)}</defs>`
        + `<g class="sway" style="transform-origin:120px 150px">`
        + `<path d="M84 150C56 196 54 242 66 270c24-10 84-10 108 0 12-28 10-74-18-120Z" fill="url(#${u}ac)" opacity=".85"/>`
        + `<path d="M98 150c-10 40-12 80-6 116M120 150v120M142 150c10 40 12 80 6 116" fill="none" stroke="url(#${u}ac2)" stroke-width="7" stroke-linecap="round" opacity=".85"/>`
        + `<g class="twinkle">` + [[90, 206], [150, 214], [120, 240], [104, 184], [138, 190]].map(p => spark(p[0], p[1], 0.45, '#fff')).join('') + `</g>`
        + `</g>`,
      strap: () => `<circle cx="96" cy="152" r="6" fill="#8FF0D6"/><circle cx="144" cy="152" r="6" fill="#FF7AD9"/>`,
    },

    za_aur_wings: {
      back: u => `<defs>${lg(`${u}aw`, ['#FFFFFF', '#8FF0D6', '#5EF2FF'], 6, 118, 84, 182)}</defs>`
        + `<g class="pulse"><ellipse cx="120" cy="184" rx="104" ry="58" fill="#5EF2FF" opacity=".2"/></g>`
        + mir(`<g class="flap" style="transform-origin:84px 176px"><path d="${WING}" fill="url(#${u}aw)" stroke="#B9FFEA" stroke-width="2.5" stroke-linejoin="round"/><path d="${WING_EDGE}" fill="none" stroke="#fff" stroke-width="2" opacity=".8"/></g>`),
    },

    za_aur_boots: u => `<defs>${lg(`${u}ab`, ['#8FF0D6', '#5EF2FF', '#B18CFF'], 84, 228, 118, 266)}</defs>`
      + mir(`<g class="pulse"><ellipse cx="102" cy="258" rx="26" ry="14" fill="#5EF2FF" opacity=".3"/></g>`
        + `<path d="M90 230h24v20c8 0 10 6 9 12H84c-2-9 1-13 6-15Z" fill="url(#${u}ab)" stroke="#4FC8E8" stroke-width="1.5"/>`
        + `<rect x="88" y="228" width="28" height="7" rx="3.5" fill="#B9FFEA"/>`
        + `<path d="M96 240h12M96 246h12" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>`),

    /* ===== Золото богов ===== */
    za_gold_crown: u => `<defs>${lg(`${u}gc`, ['#FFF9DE', '#FFD34D', '#E0A21C', '#B87D0A'], 0, 0, 0, 62)}${rg(`${u}gh`, [['0', '#FFF4BF', '0.9'], ['0.55', '#FFD34D', '0.3'], ['1', '#FFD34D', '0']], 120, 34, 92)}</defs>`
      + rays(120, 34, 18, 74, 24, '#FFE58A', '', 0.5)
      + `<g class="pulse"><ellipse cx="120" cy="34" rx="90" ry="48" fill="url(#${u}gh)"/></g>`
      + `<path d="M72 60 62 12 94 36 120 0 146 36 178 12 168 60Z" fill="url(#${u}gc)" stroke="#8A5A00" stroke-width="2"/>`
      + `<rect x="72" y="48" width="96" height="13" rx="4" fill="#C98F1A"/><rect x="72" y="48" width="96" height="4" fill="#FFF4BF" opacity=".7"/>`
      + `<path d="M120 46l5 7-5 7-5-7Z" fill="#E5383B"/><path d="M120 46l2.4 3.4h-4.8Z" fill="#FFB3BC"/>`
      + dot(94, 55, 4, '#3D7BFF') + dot(146, 55, 4, '#30D158')
      + star(120, 0, 1.2, '#fff', 'twinkle') + star(62, 12, 0.85, '#FFF4BF', 'twinkle d2') + star(178, 12, 0.85, '#FFF4BF', 'twinkle d3'),

    za_gold_armor: {
      body: u => `<defs>${lg(`${u}ga`, ['#FFF4BF', '#FFD34D', '#E0A21C'], 70, 140, 170, 214)}${rg(`${u}gm`, [['0', '#FFFBE6', '0.85'], ['1', '#FFD34D', '0']], 120, 182, 42)}</defs>`
        + `<rect x="70" y="136" width="100" height="78" fill="url(#${u}ga)"/>`
        + `<path d="M78 140q42 18 84 0v22q-42 14-84 0Z" fill="#FFFBE6" opacity=".35"/>`
        + `<ellipse cx="120" cy="182" rx="42" ry="42" fill="url(#${u}gm)"/>`
        + `<path d="M120 164 128 180 120 196 112 180Z" fill="#E0A21C"/>` + star(120, 182, 1.2, '#FFF9DE')
        + `<path d="M86 202q34 10 68 0" fill="none" stroke="#B87D0A" stroke-width="3" stroke-linecap="round"/>`
        + [92, 148].map(x => dot(x, 150, 3, '#B87D0A')).join(''),
      over: u => `<defs>${lg(`${u}gp`, ['#FFF4BF', '#E0A21C'], 60, 150, 70, 180)}</defs>`
        + mir(`<path d="M74 172Q70 150 90 144Q104 146 106 160Q98 164 98 172Z" fill="url(#${u}gp)" stroke="#B87D0A" stroke-width="1.6"/>`
          + dot(86, 158, 2.4, '#8A5A00')),
      sleeve: side => `<path d="${armLine(side, 0, 0.72)}" stroke="#C98F1A" stroke-width="22" stroke-linecap="round"/>`
        + `<path d="${armLine(side, 0, 0.72)}" stroke="#FFD34D" stroke-width="14" stroke-linecap="round"/>`
        + `<path d="${armLine(side, 0.62, 0.72)}" stroke="#FFF4BF" stroke-width="18" stroke-linecap="round"/>`,
    },

    za_gold_wings: {
      back: u => `<defs>${lg(`${u}gw`, ['#FFF9DE', '#FFD34D', '#E0A21C'], 6, 118, 84, 182)}</defs>`
        + `<g class="pulse"><ellipse cx="120" cy="186" rx="108" ry="60" fill="#FFD34D" opacity=".2"/></g>`
        + mir(`<g class="flap" style="transform-origin:84px 176px"><path d="${WING}" fill="url(#${u}gw)" stroke="#B87D0A" stroke-width="2.5" stroke-linejoin="round"/><path d="${WING_EDGE}" fill="none" stroke="#FFFBE6" stroke-width="2" opacity=".75"/></g>`),
    },

    za_gold_halo: u => `<g class="floaty"><g class="pulse"><ellipse cx="120" cy="14" rx="58" ry="20" fill="#FFD34D" opacity=".22"/></g>`
      + `<ellipse cx="120" cy="14" rx="44" ry="11" fill="none" stroke="#FFD34D" stroke-width="6"/><ellipse cx="120" cy="14" rx="44" ry="11" fill="none" stroke="#FFF4BF" stroke-width="2.4"/>`
      + `<g class="twinkle">` + [[76, 2], [120, -18], [164, 2], [96, -10], [144, -10]].map(p => `<path d="M${p[0]} ${p[1]}v-9M${p[0]} ${p[1]}h9M${p[0]} ${p[1]}h-9M${p[0]} ${p[1]}v9" stroke="#FFE58A" stroke-width="2.2" stroke-linecap="round"/>` + spark(p[0], p[1], 0.4, '#fff')).join('') + `</g>`
      + `</g>`,

    za_gold_boots: u => `<defs>${lg(`${u}gb`, ['#FFF4BF', '#FFD34D', '#E0A21C'], 84, 228, 118, 266)}</defs>`
      + mir(`<g class="pulse"><ellipse cx="102" cy="258" rx="26" ry="14" fill="#FFD34D" opacity=".28"/></g>`
        + `<path d="M90 230h24v20c8 0 10 6 9 12H84c-2-9 1-13 6-15Z" fill="url(#${u}gb)" stroke="#B87D0A" stroke-width="1.5"/>`
        + `<rect x="88" y="228" width="28" height="7" rx="3.5" fill="#FFFBE6"/>`
        + star(102, 246, 0.6, '#FFF9DE') + `<path d="M84 262h40" stroke="#B87D0A" stroke-width="2" stroke-linecap="round"/>`),

    /* ===== отдельные аксессуары ===== */
    za_crown_admin: u => `<defs>${lg(`${u}ca`, ['#FFF9DE', '#FFD34D', '#E0A21C'], 0, 8, 0, 62)}${rg(`${u}ch`, [['0', '#FFF4BF', '0.7'], ['1', '#FFD34D', '0']], 120, 40, 74)}</defs>`
      + `<g class="pulse"><ellipse cx="120" cy="40" rx="78" ry="38" fill="url(#${u}ch)"/></g>`
      + `<path d="M74 60 68 16 96 36 120 8 144 36 172 16 166 60Z" fill="url(#${u}ca)" stroke="#8A5A00" stroke-width="2"/>`
      + `<rect x="72" y="44" width="96" height="18" rx="4" fill="#2E2A22"/>`
      + 'ADMIN'.split('').map((ch, i) => `<text x="${84 + i * 18}" y="58" text-anchor="middle" font-family="Nunito, ui-rounded, system-ui, sans-serif" font-weight="800" font-size="13" fill="#FFD34D">${ch}</text>`).join('')
      + star(68, 16, 0.6, '#fff', 'twinkle') + star(172, 16, 0.6, '#fff', 'twinkle d2') + star(120, 8, 0.65, '#FFF4BF', 'twinkle d3'),

    za_halo_crown: u => `<defs>${lg(`${u}hc`, ['#FFF4BF', '#FFD34D', '#E0A21C'], 80, 10, 160, 10)}</defs>`
      + `<g class="floaty"><g class="pulse"><ellipse cx="120" cy="14" rx="52" ry="16" fill="#FFD34D" opacity=".22"/></g>`
      + `<ellipse cx="120" cy="16" rx="44" ry="11" fill="none" stroke="url(#${u}hc)" stroke-width="7"/>`
      + [88, 104, 120, 136, 152].map((x, i) => { const h = i === 2 ? 15 : i % 2 ? 8 : 11; return `<path d="M${x - 5} 14 ${x} ${14 - h} ${x + 5} 14Z" fill="#FFD34D" stroke="#B87D0A" stroke-width="1"/>`; }).join('')
      + star(120, -2, 0.6, '#fff', 'twinkle') + spark(90, 14, 0.42, '#FFF4BF', 'twinkle d2') + spark(150, 14, 0.42, '#FFF4BF', 'twinkle d3') + `</g>`,

    za_visor_mod: u => `<defs>${lg(`${u}vm`, ['#5EF2FF', '#3D7BFF', '#C04FBF'], 66, 100, 174, 100)}</defs>`
      + `<path d="M58 94 44 90M182 94l14-4" stroke="#17171C" stroke-width="5" stroke-linecap="round"/>`
      + `<rect x="62" y="86" width="116" height="24" rx="12" fill="#14141C"/>`
      + `<g class="glow"><rect x="68" y="93" width="104" height="9" rx="4.5" fill="url(#${u}vm)"/></g>`
      + `<rect x="68" y="93" width="104" height="3" rx="1.5" fill="#fff" opacity=".45"/>`
      + `<text x="120" y="105" text-anchor="middle" font-family="Nunito, ui-rounded, system-ui, sans-serif" font-weight="800" font-size="11" fill="#061018">MOD</text>`
      + spark(70, 98, 0.38, '#CFFBFF', 'twinkle') + spark(170, 98, 0.38, '#FFC2F0', 'twinkle d2'),

    za_scepter: u => `<defs>${lg(`${u}sc`, ['#FFF9DE', '#FFD34D', '#E0A21C'], 182, 120, 212, 150)}</defs>`
      + `<path d="M178 210 198 136" stroke="#8A5A00" stroke-width="7" stroke-linecap="round"/><path d="M178 210 198 136" stroke="#FFD34D" stroke-width="3.4" stroke-linecap="round"/>`
      + `<g class="pulse"><ellipse cx="199" cy="130" rx="30" ry="20" fill="#FFD34D" opacity=".3"/></g>`
      + `<g transform="rotate(-16 199 130)"><rect x="180" y="121" width="38" height="18" rx="5" fill="url(#${u}sc)" stroke="#8A5A00" stroke-width="2"/><rect x="183" y="121" width="5" height="18" fill="#C98F1A"/><rect x="210" y="121" width="5" height="18" fill="#C98F1A"/><path d="M190 125h18" stroke="#FFFBE6" stroke-width="2" stroke-linecap="round" opacity=".7"/></g>`
      + star(216, 118, 0.55, '#fff', 'twinkle') + spark(182, 120, 0.45, '#FFE58A', 'twinkle d2') + spark(224, 136, 0.4, '#FFF4BF', 'twinkle d3'),

    za_badge: u => `<defs>${lg(`${u}bd`, ['#2E323A', '#14161C'], 105, 166, 135, 196)}</defs>`
      + `<path d="M104 148 118 172M136 148 122 172" fill="none" stroke="#C04FBF" stroke-width="4" stroke-linecap="round"/>`
      + `<g class="pulse"><ellipse cx="120" cy="182" rx="24" ry="22" fill="#FF7AD9" opacity=".22"/></g>`
      + `<rect x="105" y="168" width="30" height="28" rx="5" fill="url(#${u}bd)" stroke="#E5383B" stroke-width="2"/>`
      + `<rect x="109" y="166" width="22" height="6" rx="3" fill="#C98F1A"/>`
      + `<text x="120" y="186" text-anchor="middle" font-family="Nunito, ui-rounded, system-ui, sans-serif" font-weight="800" font-size="8" fill="#FF4F8B">ADMIN</text>`
      + `<path d="M110 190h20" stroke="#FFD34D" stroke-width="2" stroke-linecap="round" opacity=".8"/>`,

    za_fireaura: {
      back: u => `<defs>${lg(`${u}fa`, ['#FFE27A', '#FF8A1F', '#E5383B'], 0, 130, 0, 258)}${lg(`${u}fb`, ['#FFF4BF', '#FFC93C'], 0, 150, 0, 250)}</defs>`
        + `<g class="pulse"><ellipse cx="120" cy="202" rx="104" ry="84" fill="#FF6A1A" opacity=".18"/></g>`
        + `<g class="flicker" style="transform-origin:120px 252px" fill="url(#${u}fa)">`
        + [[60, 256, 18, 74], [94, 262, 24, 104], [120, 266, 28, 128], [146, 262, 24, 104], [180, 256, 18, 74], [74, 250, 14, 56], [166, 250, 14, 56]].map(fp => flame(fp[0], fp[1], fp[2], fp[3])).join('') + `</g>`
        + `<g class="flicker d2" style="transform-origin:120px 252px" fill="url(#${u}fb)">`
        + [[94, 260, 13, 58], [120, 264, 15, 74], [146, 260, 13, 58]].map(fp => flame(fp[0], fp[1], fp[2], fp[3])).join('') + `</g>`
        + spark(84, 180, 0.5, '#FFE27A', 'twinkle') + spark(158, 186, 0.45, '#FFC93C', 'twinkle d2') + spark(120, 158, 0.5, '#FFF4BF', 'twinkle d3'),
    },

    za_rainbow_trail: {
      back: () => {
        const cols = ['#FF453A', '#FF9F0A', '#FFD60A', '#30D158', '#3D7BFF', '#AF52DE'];
        return `<g class="floaty">`
          + cols.map((col, i) => { const r = 58 + i * 9; return `<path d="M${120 - r} 250A${r} ${r} 0 0 1 ${120 + r} 250" fill="none" stroke="${col}" stroke-width="8" stroke-linecap="round" opacity=".9"/>`; }).join('')
          + `<g class="twinkle">` + [[120, 143], [58, 248], [182, 248], [96, 162], [144, 162]].map(p => spark(p[0], p[1], 0.5, '#fff')).join('') + `</g>`
          + `</g>`;
      },
    },

    za_clock: u => `<defs>${lg(`${u}cl`, ['#EAF7FF', '#7FD4FF', '#3D7BFF'], 180, 126, 214, 184)}</defs>`
      + `<g class="floaty"><g class="pulse"><ellipse cx="197" cy="156" rx="30" ry="34" fill="#7FD4FF" opacity=".28"/></g>`
      + `<path d="M197 126 216 150 208 184 186 184 178 150Z" fill="url(#${u}cl)" stroke="#2C6FB5" stroke-width="2" stroke-linejoin="round"/>`
      + `<path d="M197 126 197 184M178 150 216 150" stroke="#fff" stroke-width="1" opacity=".4"/>`
      + `<circle cx="197" cy="157" r="12" fill="#F3FAFF" stroke="#2C6FB5" stroke-width="2"/>`
      + [0, 90, 180, 270].map(a => `<path d="M197 157l${f1(Math.cos(a * Math.PI / 180) * 9)} ${f1(Math.sin(a * Math.PI / 180) * 9)}" stroke="#7FA8C8" stroke-width="1.4" stroke-linecap="round"/>`).join('')
      + `<path d="M197 157V150M197 157l5 3" stroke="#17324A" stroke-width="1.8" stroke-linecap="round"/><circle cx="197" cy="157" r="1.8" fill="#17324A"/>`
      + spark(216, 134, 0.45, '#fff', 'twinkle') + spark(180, 180, 0.4, '#CDEBFF', 'twinkle d2') + `</g>`,
  });
})();

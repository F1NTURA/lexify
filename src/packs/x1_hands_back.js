/* =====================================================================
   Studiare — пакет x1: вещи в руку (32+) и на спину (16)
   ===================================================================== */
(() => {
  'use strict';

  const FONT = 'Nunito, ui-rounded, system-ui, sans-serif';
  /* поворот группы вокруг кисти (179,202) или своей точки */
  const rot = (a, s, cx = 179, cy = 202) => `<g transform="rotate(${a} ${cx} ${cy})">${s}</g>`;
  /* увеличить рисунок в k раз: точка (fx,fy) рисунка встаёт в (tx,ty) */
  const sc = (k, fx, fy, tx, ty, s) => `<g transform="translate(${tx} ${ty}) scale(${k}) translate(${-fx} ${-fy})">${s}</g>`;
  const f1 = n => +n.toFixed(1);
  const pol = (cx, cy, r, deg) => [f1(cx + r * Math.cos(deg * Math.PI / 180)), f1(cy + r * Math.sin(deg * Math.PI / 180))];
  /* класс анимации — на обёртке, иначе CSS-transform затрёт translate */
  const star = (x, y, k, col, cls) => `<g${cls ? ` class="${cls}"` : ''}><path d="${STAR}" transform="translate(${x} ${y}) scale(${k})" fill="${col}"/></g>`;
  const drop = (x, y, col, k = 1) => `<path d="M${x} ${y}c${3 * k} ${4 * k} ${4 * k} ${7 * k} 0 ${9 * k}c-${4 * k}-${2 * k}-${3 * k}-${5 * k} 0-${9 * k}Z" fill="${col}"/>`;

  ITEMS.push(
    /* ---------- в руке: костюмные ---------- */
    { id: 'x1_harp', slot: 'hand', name: 'Золотая арфа', price: 520, rar: 'e', set: 'angel', shop: false, vb: '146 116 96 108' },
    { id: 'x1_pitchfork', slot: 'hand', name: 'Вилы чертёнка', price: 260, rar: 'r', set: 'demon', vb: '150 62 92 176' },
    { id: 'x1_sabre', slot: 'hand', name: 'Пиратская сабля', price: 240, rar: 'r', set: 'pirate', vb: '154 98 72 128' },
    { id: 'x1_katana', slot: 'hand', name: 'Катана', price: 440, rar: 'e', set: 'ninja', vb: '150 68 90 166' },
    { id: 'x1_lasso', slot: 'hand', name: 'Лассо', price: 170, rar: 'r', set: 'cowboy', vb: '164 108 76 128' },
    { id: 'x1_scepter', slot: 'hand', name: 'Скипетр', price: 1200, rar: 'l', set: 'royal', shop: false, vb: '154 66 80 168' },
    { id: 'x1_snowball', slot: 'hand', name: 'Снежок', price: 35, rar: 'c', set: 'winter', vb: '160 158 60 60' },
    { id: 'x1_football', slot: 'hand', name: 'Футбольный мяч', price: 70, rar: 'c', set: 'sport', vb: '166 166 48 48' },
    { id: 'x1_pan', slot: 'hand', name: 'Сковородка с яичницей', price: 95, rar: 'c', set: 'chef', vb: '164 148 78 72' },
    { id: 'x1_thermo', slot: 'hand', name: 'Градусник', price: 55, rar: 'c', set: 'doctor', vb: '160 118 62 112' },
    { id: 'x1_candle', slot: 'hand', name: 'Подсвечник', price: 210, rar: 'r', set: 'vampire', vb: '160 112 70 108' },
    { id: 'x1_fan', slot: 'hand', name: 'Боевой веер', price: 380, rar: 'e', set: 'samurai', vb: '154 146 84 84' },
    { id: 'x1_discoball', slot: 'hand', name: 'Диско-шар', price: 880, rar: 'l', set: 'disco', shop: false, vb: '168 90 74 126' },
    /* ---------- в руке: обычные ---------- */
    { id: 'x1_phone', slot: 'hand', name: 'Смартфон', price: 110, rar: 'c', vb: '156 150 56 68' },
    { id: 'x1_skate', slot: 'hand', name: 'Скейтборд', price: 220, rar: 'r', vb: '160 102 64 136' },
    { id: 'x1_racket', slot: 'hand', name: 'Теннисная ракетка', price: 140, rar: 'r', vb: '164 90 70 134' },
    { id: 'x1_baguette', slot: 'hand', name: 'Багет', price: 40, rar: 'c', vb: '158 100 84 128' },
    { id: 'x1_burger', slot: 'hand', name: 'Бургер', price: 65, rar: 'c', vb: '156 150 68 74' },
    { id: 'x1_donut', slot: 'hand', name: 'Пончик', price: 50, rar: 'c', vb: '164 164 52 52' },
    { id: 'x1_eskimo', slot: 'hand', name: 'Эскимо', price: 45, rar: 'c', vb: '158 110 58 114' },
    { id: 'x1_teddy', slot: 'hand', name: 'Плюшевый мишка', price: 160, rar: 'r', vb: '162 144 66 88' },
    { id: 'x1_brush', slot: 'hand', name: 'Кисточка с краской', price: 75, rar: 'c', vb: '160 94 82 134' },
    { id: 'x1_camera', slot: 'hand', name: 'Фотоаппарат', price: 340, rar: 'e', shop: false, vb: '156 152 76 66' },
    { id: 'x1_magnifier', slot: 'hand', name: 'Лупа', price: 90, rar: 'c', vb: '164 124 78 98' },
    { id: 'x1_rod', slot: 'hand', name: 'Удочка с рыбкой', price: 280, rar: 'r', shop: false, vb: '162 82 80 146' },
    { id: 'x1_torch', slot: 'hand', name: 'Фонарик', price: 80, rar: 'c', vb: '162 94 80 132' },
    { id: 'x1_rose', slot: 'hand', name: 'Роза', price: 130, rar: 'r', vb: '158 96 66 122' },
    { id: 'x1_pencil', slot: 'hand', name: 'Огромный карандаш', price: 100, rar: 'c', vb: '152 90 86 144' },
    { id: 'x1_bubbles', slot: 'hand', name: 'Мыльные пузыри', price: 190, rar: 'r', shop: false, vb: '164 68 76 150' },
    { id: 'x1_cube', slot: 'hand', name: 'Кубик-головоломка', price: 175, rar: 'r', shop: false, vb: '160 152 64 70' },
    { id: 'x1_can', slot: 'hand', name: 'Лейка', price: 85, rar: 'c', vb: '164 158 78 66' },
    { id: 'x1_stick', slot: 'hand', name: 'Хоккейная клюшка', price: 200, rar: 'r', vb: '158 172 86 104' },
    { id: 'x1_dict', slot: 'hand', name: 'Словарь', price: 120, rar: 'c', vb: '156 156 62 72' },
    /* ---------- спина ---------- */
    { id: 'x1_batwings', slot: 'back', name: 'Крылья демона', price: 460, rar: 'e', set: 'demon', vb: '-4 92 248 124' },
    { id: 'x1_parrot', slot: 'back', name: 'Попугай на плече', price: 380, rar: 'e', set: 'pirate', vb: '20 82 72 126' },
    { id: 'x1_vcape', slot: 'back', name: 'Плащ вампира', price: 540, rar: 'e', set: 'vampire', shop: false, vb: '18 84 204 194' },
    { id: 'x1_guitarcase', slot: 'back', name: 'Гитарный чехол', price: 190, rar: 'r', vb: '6 26 150 230' },
    { id: 'x1_satchel', slot: 'back', name: 'Школьный ранец', price: 90, rar: 'c', vb: '40 108 160 128' },
    { id: 'x1_quiver', slot: 'back', name: 'Колчан со стрелами', price: 230, rar: 'r', vb: '20 94 176 140' },
    { id: 'x1_fairy', slot: 'back', name: 'Крылья феи', price: 420, rar: 'e', shop: false, vb: '8 82 224 152' },
    { id: 'x1_mechwings', slot: 'back', name: 'Механические крылья', price: 1500, rar: 'l', shop: false, vb: '-2 96 244 124' },
    { id: 'x1_beewings', slot: 'back', name: 'Крылья пчёлки', price: 150, rar: 'r', vb: '20 112 200 90' },
    { id: 'x1_snowboard', slot: 'back', name: 'Сноуборд', price: 260, rar: 'r', shop: false, vb: '28 50 196 214' },
    { id: 'x1_hiking', slot: 'back', name: 'Походный рюкзак', price: 115, rar: 'c', vb: '30 86 180 148' },
    { id: 'x1_bearpack', slot: 'back', name: 'Рюкзак-мишка', price: 140, rar: 'r', vb: '38 112 164 136' },
    { id: 'x1_kite', slot: 'back', name: 'Воздушный змей', price: 210, rar: 'r', shop: false, vb: '6 -36 72 156' },
    { id: 'x1_katanaback', slot: 'back', name: 'Катана в ножнах', price: 360, rar: 'e', shop: false, vb: '42 78 192 156' },
    { id: 'x1_rocketpack', slot: 'back', name: 'Рюкзак-ракета', price: 950, rar: 'l', shop: false, vb: '28 20 184 248' },
    { id: 'x1_plushdragon', slot: 'back', name: 'Плюшевый дракон', price: 780, rar: 'l', shop: false, vb: '4 94 226 154' }
  );

  /* ---------- графика: в руке (кисть в 179,202) ---------- */
  const harpTop = x => f1(140 + (x - 176) / 3);
  const harpBot = x => f1(214 - (x - 182) * 5 / 3);

  /* грань кубика: начало (ox,oy), векторы u и v, 9 цветов */
  const cubeFace = (ox, oy, ux, uy, vx, vy, cols) => Array.from({ length: 9 }, (_, k) => {
    const i = k % 3, j = (k / 3) | 0;
    const p = (a, b) => `${f1(ox + ux * a / 3 + vx * b / 3)} ${f1(oy + uy * a / 3 + vy * b / 3)}`;
    return `<path d="M${p(i, j)}L${p(i + 1, j)}L${p(i + 1, j + 1)}L${p(i, j + 1)}Z" fill="${cols[k]}" stroke="#23232B" stroke-width="1.6" stroke-linejoin="round"/>`;
  }).join('');

  Object.assign(ITEM_ART, {
    x1_harp: () => [184, 191, 198, 205, 212].map(x => `<path d="M${x} ${harpTop(x)}V${harpBot(x)}" stroke="#D9A33A" stroke-width="1.5"/>`).join('')
      + `<path d="M176 216V138" stroke="#E0A21C" stroke-width="7" stroke-linecap="round"/>`
      + `<path d="M176 140 218 154" stroke="#FFC93C" stroke-width="7" stroke-linecap="round"/>`
      + `<path d="M218 154 182 214" stroke="#FFC93C" stroke-width="11" stroke-linecap="round"/>`
      + `<path d="M211 166 188 204" stroke="#FFE27A" stroke-width="2.5" stroke-linecap="round" opacity=".8"/>`
      + `<path d="M170 217h18" stroke="#E0A21C" stroke-width="6" stroke-linecap="round"/>`
      + `<circle cx="221" cy="154" r="5" fill="#FFC93C" stroke="#E0A21C" stroke-width="2"/><circle cx="176" cy="134" r="5.5" fill="#FFF1C9" stroke="#E0A21C" stroke-width="2"/>`
      + `<g class="twinkle"><path d="M226 128v-11l7-2v11" fill="none" stroke="#FFC93C" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="224" cy="128" r="3" fill="#FFC93C"/><circle cx="231" cy="126" r="3" fill="#FFC93C"/></g>`
      + star(204, 126, .7, '#FFE27A', 'twinkle d2'),

    x1_pitchfork: () => rot(18, `<rect x="176.5" y="104" width="6" height="124" rx="3" fill="#4A1620"/>`
      + `<path d="M164 110q15 10 30 0" fill="none" stroke="#E5383B" stroke-width="5" stroke-linecap="round"/>`
      + [165, 179, 193].map((x, i) => `<path d="M${x} ${i === 1 ? 116 : 110}V${i === 1 ? 82 : 88}" stroke="#E5383B" stroke-width="4.5" stroke-linecap="round"/><path d="M${x - 5.5} ${i === 1 ? 84 : 90}l5.5-${i === 1 ? 14 : 12} 5.5 ${i === 1 ? 14 : 12}Z" fill="#E5383B"/>`).join('')
      + `<circle cx="179.5" cy="230" r="4.5" fill="#E5383B"/><path d="M178.5 140v60" stroke="#7A2A34" stroke-width="1.5" opacity=".7"/>`),

    x1_sabre: () => `<path d="M175 192C171 158 184 128 216 104 200 130 188 160 186 192Z" fill="#DCE3EE" stroke="#AEB9CB" stroke-width="1.5" stroke-linejoin="round"/>`
      + `<path d="M179 186C178 160 187 138 206 118" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".9"/>`
      + `<rect x="175.5" y="194" width="8" height="22" rx="3" fill="#3A2416"/><path d="M176 200h7M176 205h7M176 210h7" stroke="#6B4423" stroke-width="1.6"/>`
      + `<path d="M171 194C162 204 166 218 178 220" fill="none" stroke="#FFC93C" stroke-width="3.5" stroke-linecap="round"/>`
      + `<path d="M168 193h23" stroke="#FFC93C" stroke-width="5.5" stroke-linecap="round"/><circle cx="179.5" cy="219" r="4" fill="#FFC93C"/>`,

    x1_katana: () => rot(20, `<path d="M175 180V86Q176 76 184 70V180Z" fill="#E8EEF6" stroke="#AEB9CB" stroke-width="1.2" stroke-linejoin="round"/>`
      + `<path d="M180.5 176` + 'q2.5-6.5 0-13'.repeat(7) + `" fill="none" stroke="#fff" stroke-width="1.8"/>`
      + `<rect x="175" y="178" width="9" height="6" rx="1" fill="#FFC93C"/><ellipse cx="179.5" cy="186" rx="11" ry="3.5" fill="#23232B" stroke="#C9A24A" stroke-width="1.5"/>`
      + `<rect x="175" y="188" width="9" height="38" rx="3" fill="#23232B"/>`
      + Array.from({ length: 4 }, (_, i) => `<path d="M175.5 ${194 + i * 8}l4 3 4-3-4-3Z" fill="#F3F4F8"/>`).join('')
      + `<rect x="174.5" y="224" width="10" height="5" rx="2" fill="#C9A24A"/>`),

    x1_lasso: () => `<g fill="none" stroke-linecap="round">` + [[188, '#A97C45'], [192, '#C9A06A'], [196, '#DDB67E']].map(([x, col], i) => `<ellipse cx="${x}" cy="${210 - i * 2}" rx="14" ry="19" transform="rotate(-20 ${x} ${210 - i * 2})" stroke="${col}" stroke-width="4.5"/>`).join('')
      + `<path d="M184 194C198 174 190 158 206 140" stroke="#C9A06A" stroke-width="4"/></g>`
      + `<g class="spin-x" style="transform-origin:208px 126px"><ellipse cx="208" cy="126" rx="27" ry="10.5" fill="none" stroke="#C9A06A" stroke-width="4"/><ellipse cx="208" cy="126" rx="27" ry="10.5" fill="none" stroke="#A97C45" stroke-width="1.2" stroke-dasharray="3 4"/><circle cx="205" cy="137" r="4" fill="#A97C45"/></g>`,

    x1_scepter: () => rot(14, `<rect x="176" y="116" width="7" height="106" rx="3" fill="#FFC93C"/><rect x="176" y="116" width="2.5" height="106" fill="#FFE27A"/>`
      + [150, 188].map(y => `<rect x="174.5" y="${y}" width="10" height="7" rx="2" fill="#E0A21C"/><circle cx="179.5" cy="${y + 3.5}" r="2.6" fill="#FF453A"/>`).join('')
      + `<circle cx="179.5" cy="224" r="5" fill="#FFC93C" stroke="#E0A21C" stroke-width="2"/>`
      + `<path d="M168 120q11.5 8 23 0l-3-6h-17Z" fill="#E0A21C"/>`
      + `<circle cx="179.5" cy="102" r="13" fill="#7C2BD9" stroke="#FFC93C" stroke-width="3"/><path d="M166.5 102h26" stroke="#FFC93C" stroke-width="2.5"/><ellipse cx="179.5" cy="102" rx="5" ry="13" fill="none" stroke="#FFC93C" stroke-width="2.2"/><circle cx="174" cy="97" r="3" fill="#fff" opacity=".6"/>`
      + `<path d="M179.5 89v-8M175.5 84.5h8" stroke="#FFC93C" stroke-width="3" stroke-linecap="round"/>`)
      + star(212, 78, 1, '#FFE27A', 'twinkle') + star(228, 104, .6, '#FFE27A', 'twinkle d2'),

    x1_snowball: () => `<circle cx="188" cy="190" r="19" fill="#fff"/>`
      + `<path d="M170 195a19 19 0 0 0 36 1a21 21 0 0 1-36-1Z" fill="#D2E5F8"/>`
      + [[181, 181], [195, 185], [186, 197], [198, 198], [178, 192]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="2.3" fill="#DCEBFA"/>`).join('')
      + `<circle cx="188" cy="190" r="19" fill="none" stroke="#A9C8EA" stroke-width="2.2"/>`
      + `<path d="M176 180q3-6 10-7" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`
      + star(212, 168, .7, '#7FC4EC', 'twinkle') + star(168, 166, .5, '#7FC4EC', 'twinkle d2'),

    x1_football: u => {
      const X = 190, Y = 190, R = 20, p = R * .4;
      const pent = (cx, cy, r, a0) => 'M' + Array.from({ length: 5 }, (_, k) => pol(cx, cy, r, a0 + k * 72).join(' ')).join('L') + 'Z';
      const outer = Array.from({ length: 5 }, (_, k) => {
        const a = -90 + k * 72, v = pol(X, Y, p, a), e = pol(X, Y, R * .74, a), q = pol(X, Y, R * 1.15, a);
        return `<path d="M${v.join(' ')}L${e.join(' ')}" stroke="#2B2B33" stroke-width="2"/><path d="${pent(q[0], q[1], p, a + 180)}" fill="#2B2B33"/>`;
      }).join('');
      return `<defs><clipPath id="${u}fb"><circle cx="${X}" cy="${Y}" r="${R}"/></clipPath></defs><circle cx="${X}" cy="${Y}" r="${R}" fill="#fff"/>`
        + `<g clip-path="url(#${u}fb)">${outer}<path d="${pent(X, Y, p, -90)}" fill="#2B2B33"/></g>`
        + `<circle cx="${X}" cy="${Y}" r="${R}" fill="none" stroke="#2B2B33" stroke-width="2.2"/><path d="M177 181q4-6 10-7" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".75"/>`;
    },

    x1_pan: () => `<path d="M172 210 182 203" stroke="#9A6A3C" stroke-width="8" stroke-linecap="round"/><path d="M180 204 194 194" stroke="#2B2B33" stroke-width="6" stroke-linecap="round"/>`
      + `<ellipse cx="212" cy="186" rx="25" ry="21" fill="#2B2B33"/><ellipse cx="212" cy="185" rx="20" ry="16.5" fill="#4A4A56"/>`
      + `<path d="M199 187c-3-10 9-16 17-12 9-2 13 8 9 14 2 8-10 12-17 8-8 2-12-4-9-10Z" fill="#fff"/>`
      + `<circle cx="212" cy="185" r="6.5" fill="#FFB020"/><circle cx="210" cy="183" r="2" fill="#FFF1C9"/>`
      + `<g class="steam"><path d="M204 160q-4-6 0-12M216 158q4-6 0-12" fill="none" stroke="#C9CED8" stroke-width="3" stroke-linecap="round"/></g>`,

    x1_thermo: () => rot(24, `<rect x="173" y="128" width="12" height="86" rx="6" fill="#fff" stroke="#AEB9CB" stroke-width="2"/>`
      + Array.from({ length: 7 }, (_, i) => `<path d="M174 ${138 + i * 9}h${i % 2 ? 3 : 5}" stroke="#8C9AB3" stroke-width="1.4"/>`).join('')
      + `<rect x="177.5" y="150" width="3.5" height="64" rx="1.75" fill="#FF453A"/><circle cx="179.2" cy="216" r="7.5" fill="#FF453A" stroke="#D93B40" stroke-width="1.5"/><circle cx="177" cy="214" r="2" fill="#fff" opacity=".7"/>`
      + `<rect x="182" y="132" width="1.6" height="70" rx=".8" fill="#fff" opacity=".9"/>`),

    x1_candle: () => {
      const cand = [[178, 153], [196, 144], [214, 153]];
      return `<g class="flicker"><circle cx="196" cy="138" r="20" fill="#FFE27A" opacity=".22"/></g>`
        + `<circle cx="183" cy="203" r="6" fill="none" stroke="#C9A24A" stroke-width="3.5"/>`
        + `<path d="M178 178Q178 189 196 189Q214 189 214 178" fill="none" stroke="#3A2F3F" stroke-width="4.5" stroke-linecap="round"/><path d="M196 210V172" stroke="#3A2F3F" stroke-width="5"/>`
        + `<ellipse cx="196" cy="212" rx="16" ry="5" fill="#3A2F3F" stroke="#C9A24A" stroke-width="2"/><circle cx="196" cy="194" r="4.5" fill="#C9A24A"/>`
        + cand.map(([x, t]) => {
          const h = x === 196 ? 28 : 24;
          return `<rect x="${x - 4}" y="${t}" width="8" height="${h}" rx="1.5" fill="#F6F0E1"/><path d="M${x - 4} ${t + 2}h8v4q-1 4-2 0-1 6-2 0-2 3-4-1Z" fill="#E8DFC8"/><path d="M${x} ${t}v-3" stroke="#3A2F3F" stroke-width="1.4"/>`
            + `<ellipse cx="${x}" cy="${t + h}" rx="7" ry="2.6" fill="#C9A24A"/>`
            + `<g class="flame" style="transform-origin:${x}px ${t - 2}px"><path d="M${x} ${t - 16}c5 6 5 11 0 13c-5-2-5-7 0-13Z" fill="#FF9F0A"/><path d="M${x} ${t - 10}c2.5 3 2.5 6 0 7c-2.5-1-2.5-4 0-7Z" fill="#FFE27A"/></g>`;
        }).join('');
    },

    x1_fan: () => {
      const C = [184, 200], n = 8, a1 = -118, a2 = -4, st = (a2 - a1) / n;
      const segs = Array.from({ length: n }, (_, i) => {
        const a = a1 + i * st, b = a + st;
        return `<path d="M${pol(C[0], C[1], 12, a).join(' ')}L${pol(C[0], C[1], 46, a).join(' ')}L${pol(C[0], C[1], 46, b).join(' ')}L${pol(C[0], C[1], 12, b).join(' ')}Z" fill="${i % 2 ? '#C7373D' : '#E5383B'}"/>`;
      }).join('');
      const edge = 'M' + Array.from({ length: n + 1 }, (_, i) => pol(C[0], C[1], 46, a1 + i * st).join(' ')).join('L');
      const ribs = Array.from({ length: n + 1 }, (_, i) => { const p = pol(C[0], C[1], 46, a1 + i * st); return `<path d="M${C[0]} ${C[1]}L${p[0]} ${p[1]}" stroke="#23232B" stroke-width="${i === 0 || i === n ? 4 : 1.6}" stroke-linecap="round"/>`; }).join('');
      const sun = pol(C[0], C[1], 30, -61);
      return segs + `<circle cx="${sun[0]}" cy="${sun[1]}" r="9" fill="#FFD60A"/>` + ribs
        + `<path d="${edge}" fill="none" stroke="#23232B" stroke-width="2.5" stroke-linejoin="round"/>`
        + `<path d="M184 202q-2 10 4 16" fill="none" stroke="#C9A24A" stroke-width="2"/><path d="M185 216l6 2-1 8-6-2Z" fill="#E5383B"/><circle cx="184" cy="200" r="4.5" fill="#C9A24A" stroke="#23232B" stroke-width="1.5"/>`;
    },

    x1_discoball: u => {
      const tiles = [], hot = [];
      for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) {
        const x = 177.5 + j * 7, y = 105.5 + i * 7, k = (i * 5 + j * 3) % 7;
        const r = `<rect x="${x}" y="${y}" width="7" height="7" fill="${['#DCE3EE', '#AEB9CB', '#fff', '#C9D2E0', '#9AA6BA', '#E8EEF6', '#B9C3D3'][k]}" stroke="#6F7C92" stroke-width=".8"/>`;
        tiles.push(r);
        if ((i + 2 * j) % 5 === 1) hot.push(`<rect x="${x + 1}" y="${y + 1}" width="5" height="5" fill="${['#FF7AB6', '#5EF2FF', '#FFD60A', '#B79CFF'][(i + j) % 4]}"/>`);
      }
      return `<path d="M178 210 198 152" stroke="#C9CED8" stroke-width="4.5" stroke-linecap="round"/><path d="M178 210 198 152" stroke="#8C9AB3" stroke-width="1.5" stroke-linecap="round" opacity=".6"/>`
        + `<defs><clipPath id="${u}d"><circle cx="202" cy="130" r="23"/></clipPath></defs>`
        + `<g clip-path="url(#${u}d)">${tiles.join('')}<g class="pulse">${hot.join('')}</g></g>`
        + `<circle cx="202" cy="130" r="23" fill="none" stroke="#6F7C92" stroke-width="2"/><ellipse cx="193" cy="120" rx="7" ry="4.5" fill="#fff" opacity=".75"/>`
        + `<rect x="194.5" y="150" width="9" height="5" rx="2" fill="#8C9AB3"/>`
        + star(231, 104, .9, '#FFD60A', 'twinkle') + star(232, 152, .6, '#FF7AB6', 'twinkle d2') + star(214, 98, .5, '#5EF2FF', 'twinkle d3');
    },

    x1_phone: () => `<g transform="rotate(-10 184 186)"><rect x="170" y="160" width="28" height="50" rx="6" fill="#23232B"/><rect x="173" y="166" width="22" height="38" rx="2.5" fill="#5EC8FF"/>`
      + `<rect x="181" y="162.5" width="6" height="2" rx="1" fill="#4A4A56"/><rect x="180" y="206" width="8" height="1.6" rx=".8" fill="#8C9AB3"/>`
      + `<rect x="175" y="170" width="12" height="6" rx="3" fill="#fff"/><rect x="181" y="179" width="12" height="6" rx="3" fill="#FFD60A"/><rect x="175" y="188" width="14" height="6" rx="3" fill="#fff"/>`
      + `<g class="pulse"><rect x="173" y="166" width="22" height="38" rx="2.5" fill="#fff" opacity=".35"/><path d="${HEART}" transform="translate(189 199) scale(.24)" fill="#FF375F"/></g></g>`,

    x1_skate: () => `<g transform="rotate(10 192 170)">`
      + [136, 204].map(y => `<rect x="176" y="${y - 2.5}" width="32" height="5" rx="2" fill="#8C9AB3"/><rect x="171" y="${y - 6}" width="8" height="12" rx="3" fill="#FFD60A" stroke="#E0A21C" stroke-width="1.5"/><rect x="205" y="${y - 6}" width="8" height="12" rx="3" fill="#FFD60A" stroke="#E0A21C" stroke-width="1.5"/>`).join('')
      + `<rect x="182" y="112" width="20" height="116" rx="10" fill="#FF5A5F" stroke="#2B2B33" stroke-width="2"/>`
      + `<path d="M196 128 185 168h8l-5 38 14-46h-8l6-32Z" fill="#FFD60A"/>`
      + `<path d="M185 120h14M185 220h14" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".7"/></g>`,

    x1_racket: u => rot(20, `<rect x="175.5" y="170" width="7" height="46" rx="3" fill="#3A3A44"/><path d="M176 180l6 4M176 188l6 4M176 196l6 4M176 204l6 4" stroke="#6F7C92" stroke-width="1.5"/>`
      + `<path d="M179 174 167 146M179 174l12-28" fill="none" stroke="#3D7BFF" stroke-width="4" stroke-linecap="round"/>`
      + `<defs><clipPath id="${u}r"><ellipse cx="179" cy="120" rx="19" ry="26"/></clipPath></defs>`
      + `<g clip-path="url(#${u}r)" stroke="#AEB9CB" stroke-width="1.2"><rect x="158" y="92" width="42" height="56" fill="#fff" fill-opacity=".35" stroke="none"/>${Array.from({ length: 7 }, (_, i) => `<path d="M${161 + i * 6} 92v56"/>`).join('')}${Array.from({ length: 9 }, (_, i) => `<path d="M158 ${96 + i * 6}h42"/>`).join('')}</g>`
      + `<ellipse cx="179" cy="120" rx="21" ry="28" fill="none" stroke="#3D7BFF" stroke-width="5"/>`),

    x1_baguette: () => rot(28, `<ellipse cx="179" cy="156" rx="10" ry="54" fill="#E8B168" stroke="#C98C3C" stroke-width="2"/>`
      + Array.from({ length: 5 }, (_, i) => `<path d="M174 ${120 + i * 15}l10-8" stroke="#F8DDA8" stroke-width="3" stroke-linecap="round"/>`).join('')
      + `<path d="M167 186h24l-2 26h-20Z" fill="#fff" stroke="#D0D5DF" stroke-width="1.5"/><path d="M172 187l-1 24M179 187v24M186 187l1 24" stroke="#E5383B" stroke-width="2"/>`),

    x1_burger: () => sc(1.25, 186, 196, 190, 198, `<path d="M166 203h40v3a7 7 0 0 1-7 7h-26a7 7 0 0 1-7-7Z" fill="#E8A65A"/>`
      + `<rect x="164" y="193" width="44" height="10" rx="5" fill="#7A4A22"/>`
      + `<path d="M165 191h42l-4 5-4-3-5 7-4-6-6 6-4-6-5 6-4-6-6 5Z" fill="#FFC93C"/>`
      + `<rect x="166" y="186" width="40" height="5" rx="2.5" fill="#E5383B"/>`
      + `<rect x="163" y="179" width="46" height="6" rx="3" fill="#6CC24A"/>` + [167, 175, 183, 191, 199, 206].map(x => `<circle cx="${x}" cy="185" r="3" fill="#6CC24A"/>`).join('')
      + `<path d="M164 181c0-23 44-23 44 0Z" fill="#F2B766"/><path d="M170 172q6-8 16-9" fill="none" stroke="#FFD99A" stroke-width="3" stroke-linecap="round"/>`
      + [[178, 170, -20], [188, 166, 10], [197, 171, 30], [186, 175, -10]].map(s => `<ellipse cx="${s[0]}" cy="${s[1]}" rx="2" ry="1.2" transform="rotate(${s[2]} ${s[0]} ${s[1]})" fill="#FFF1C9"/>`).join('')),

    x1_donut: () => sc(1.3, 188, 190, 190, 190, `<path fill-rule="evenodd" d="M171 190a17 17 0 1 0 34 0a17 17 0 1 0-34 0ZM182 190a6 6 0 1 0 12 0a6 6 0 1 0-12 0Z" fill="#E8B168"/>`
      + `<path fill-rule="evenodd" d="M174 189a14 13 0 1 0 28 0a14 13 0 1 0-28 0ZM181 190a7 7 0 1 0 14 0a7 7 0 1 0-14 0Z" fill="#FF7AB6"/>`
      + [40, 110, 165, 250, 320].map(a => { const p = pol(188, 190, 13, a); return `<circle cx="${p[0]}" cy="${p[1]}" r="3.2" fill="#FF7AB6"/>`; }).join('')
      + Array.from({ length: 8 }, (_, i) => { const a = i * 45 + 20, p = pol(188, 189, 10.5, a); return `<rect x="${p[0] - 2}" y="${p[1] - .8}" width="4" height="1.6" rx=".8" transform="rotate(${a + 60} ${p[0]} ${p[1]})" fill="${['#FFD60A', '#5EF2FF', '#fff', '#30D158'][i % 4]}"/>`; }).join('')
      + `<path d="M177 181q4-5 10-6" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".6"/>`),

    x1_eskimo: () => rot(14, `<rect x="176" y="184" width="6" height="32" rx="3" fill="#E8C48E"/>`
      + `<path d="M169 192a4 4 0 0 1-4-4V135a13 13 0 0 1 13-13h2a7 7 0 0 0 7 8 7 7 0 0 0 6 7V188a4 4 0 0 1-4 4Z" fill="#6B3E26"/>`
      + `<path d="M180 123a7 7 0 0 0 7 8 7 7 0 0 0 6 7" fill="none" stroke="#FFF1C9" stroke-width="3.5" stroke-linecap="round"/>`
      + `<path d="M170 140v30" stroke="#8A5A3A" stroke-width="3" stroke-linecap="round"/>`
      + [[176, 150], [185, 160], [174, 172], [184, 178], [181, 142]].map(p => `<ellipse cx="${p[0]}" cy="${p[1]}" rx="2" ry="1.3" fill="#E8B168"/>`).join('')),

    x1_teddy: () => sc(1.15, 194, 200, 196, 198, `<ellipse cx="186" cy="218" rx="7" ry="6" fill="#C98C5A"/><ellipse cx="202" cy="218" rx="7" ry="6" fill="#C98C5A"/><circle cx="186" cy="219" r="3" fill="#F2D4B0"/><circle cx="202" cy="219" r="3" fill="#F2D4B0"/>`
      + `<ellipse cx="194" cy="202" rx="14" ry="16" fill="#C98C5A"/><ellipse cx="194" cy="206" rx="8" ry="9" fill="#F2D4B0"/>`
      + `<path d="${HEART}" transform="translate(194 207) scale(.22)" fill="#FF7AB6"/>`
      + `<ellipse cx="182" cy="200" rx="5" ry="6.5" transform="rotate(25 182 200)" fill="#B87B4B"/><ellipse cx="206" cy="200" rx="5" ry="6.5" transform="rotate(-25 206 200)" fill="#B87B4B"/>`
      + `<circle cx="182" cy="164" r="6" fill="#C98C5A"/><circle cx="206" cy="164" r="6" fill="#C98C5A"/><circle cx="182" cy="164" r="3" fill="#F2D4B0"/><circle cx="206" cy="164" r="3" fill="#F2D4B0"/>`
      + `<circle cx="194" cy="176" r="14" fill="#C98C5A"/><ellipse cx="194" cy="181" rx="6" ry="4.5" fill="#F2D4B0"/><ellipse cx="194" cy="179" rx="2.5" ry="1.8" fill="#3A2416"/>`
      + `<circle cx="188" cy="173" r="1.9" fill="#2B2B33"/><circle cx="200" cy="173" r="1.9" fill="#2B2B33"/>`
      + `<path d="M194 190l-7-4v8ZM194 190l7-4v8Z" fill="#FF5CA8"/><circle cx="194" cy="190" r="2.2" fill="#E13D8A"/>`),

    x1_brush: () => rot(30, `<rect x="176" y="140" width="6" height="76" rx="3" fill="#FF5A5F"/><rect x="176" y="140" width="2" height="76" fill="#fff" opacity=".35"/>`
      + `<rect x="175" y="126" width="8" height="16" rx="1.5" fill="#C9CED8"/><path d="M175 131h8M175 136h8" stroke="#8C9AB3" stroke-width="1.2"/>`
      + `<path d="M175 126C174 116 177 106 179 100 181 106 184 116 183 126Z" fill="#8A5A2B"/>`
      + `<path d="M176.3 114C177 108 178 104 179 100 180 104 181 108 181.7 114Z" fill="#3D7BFF"/>`)
      + drop(233, 124, '#3D7BFF') + `<circle cx="222" cy="104" r="2.2" fill="#3D7BFF"/><circle cx="238" cy="116" r="1.8" fill="#3D7BFF"/>`,

    x1_camera: () => `<g transform="rotate(-6 188 190)"><path d="M168 186q-8 18 8 30" fill="none" stroke="#2B2B33" stroke-width="2.5"/>`
      + `<rect x="180" y="169" width="16" height="9" rx="2" fill="#AEB9CB"/><rect x="202" y="171" width="6" height="5" rx="1.5" fill="#FF453A"/>`
      + `<rect x="164" y="175" width="48" height="33" rx="6" fill="#DCE3EE" stroke="#AEB9CB" stroke-width="1.5"/><rect x="164" y="185" width="48" height="18" fill="#3A3A44"/>`
      + `<rect x="167" y="178" width="8" height="5" rx="1" fill="#fff" stroke="#AEB9CB" stroke-width="1"/>`
      + `<circle cx="188" cy="194" r="12.5" fill="#23232B" stroke="#AEB9CB" stroke-width="3"/><circle cx="188" cy="194" r="6.5" fill="#1E3A6E"/><circle cx="185.5" cy="191.5" r="2.2" fill="#fff" opacity=".8"/></g>`
      + star(222, 166, .9, '#FFE27A', 'twinkle'),

    x1_magnifier: () => rot(35, `<rect x="175.5" y="170" width="7" height="46" rx="3.5" fill="#7A4A22"/><rect x="174.5" y="167" width="9" height="7" rx="2" fill="#C9A24A"/>`
      + `<circle cx="179" cy="146" r="22" fill="#CDEBFF" fill-opacity=".55" stroke="#E0A21C" stroke-width="6"/>`)
      + `<text x="211" y="166" text-anchor="middle" font-family="${FONT}" font-weight="800" font-size="22" fill="#3D7BFF" opacity=".85">А</text>`
      + `<path d="M199 146q4-8 12-9" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".85"/>`,

    x1_rod: () => `<path d="M174 214 184 192" stroke="#C9A06A" stroke-width="7" stroke-linecap="round"/><path d="M183 194 205 146" stroke="#2B2B33" stroke-width="4" stroke-linecap="round"/><path d="M205 146 230 92" stroke="#2B2B33" stroke-width="2.5" stroke-linecap="round"/>`
      + `<circle cx="189" cy="190" r="6" fill="#AEB9CB" stroke="#6F7C92" stroke-width="2"/><path d="M189 190l6 4" stroke="#6F7C92" stroke-width="2" stroke-linecap="round"/>`
      + `<circle cx="212" cy="131" r="1.8" fill="none" stroke="#6F7C92" stroke-width="1.2"/><circle cx="222" cy="109" r="1.6" fill="none" stroke="#6F7C92" stroke-width="1.2"/>`
      + `<g class="sway" style="transform-origin:230px 92px"><path d="M230 92V152" stroke="#8C9AB3" stroke-width="1.2"/>`
      + `<path d="M230 176l-8 12h16Z" fill="#E08600"/><ellipse cx="230" cy="166" rx="8" ry="14" fill="#FF9F0A"/><path d="M224 170q6 4 12 0" fill="none" stroke="#E08600" stroke-width="1.6"/>`
      + `<circle cx="227" cy="159" r="2.6" fill="#fff"/><circle cx="227" cy="159" r="1.3" fill="#2B2B33"/><path d="M233 162l4 3-4 2Z" fill="#E08600"/></g>`,

    x1_torch: () => rot(25, `<g class="pulse"><path d="M171 150 161 100H197L187 150Z" fill="#FFE27A" opacity=".5"/></g>`
      + `<rect x="173" y="166" width="12" height="50" rx="3" fill="#3D7BFF"/><path d="M173 192h12M173 198h12M173 204h12" stroke="#295FD9" stroke-width="1.6"/>`
      + `<rect x="176.5" y="174" width="5" height="9" rx="2" fill="#FFD60A"/><rect x="172.5" y="212" width="13" height="6" rx="2" fill="#2B2B33"/>`
      + `<path d="M171 167 168 152H190L187 167Z" fill="#295FD9"/><rect x="167" y="149" width="24" height="5" rx="2.5" fill="#FFF7DA" stroke="#C9CED8" stroke-width="1"/>`),

    x1_rose: () => `<path d="M178 212C184 184 194 160 200 134" fill="none" stroke="#2E9E4F" stroke-width="3.5" stroke-linecap="round"/>`
      + `<path d="M183 190l-5-1 4-4ZM193 162l5 0-3 4Z" fill="#2E9E4F"/>`
      + `<path d="M190 168c10-8 20-6 22-2-8 6-16 8-22 2Z" fill="#3FB56A"/><path d="M185 182c-10-6-18-2-20 2 8 4 14 4 20-2Z" fill="#3FB56A"/>`
      + `<path d="M194 134l6-6 6 6-6 2Z" fill="#2E9E4F"/>`
      + `<path d="M188 118c0 12 7 18 14 18s14-6 14-18c-4 4-8 4-10 2-2 2-6 2-8 0-2 2-6 2-10-2Z" fill="#E5383B"/>`
      + `<ellipse cx="202" cy="114" rx="11" ry="8" fill="#FF5A5F"/><path d="M196 114c2-5 10-5 12 0 0 3-4 4-6 2" fill="none" stroke="#C72C2F" stroke-width="2" stroke-linecap="round"/>`
      + `<path d="M190 120q4 6 12 7" fill="none" stroke="#C72C2F" stroke-width="1.6" stroke-linecap="round"/>`,

    x1_pencil: () => rot(26, `<rect x="170" y="214" width="18" height="12" rx="4" fill="#FF9EB8"/><rect x="169" y="206" width="20" height="9" fill="#C9CED8"/><path d="M169 209h20M169 212h20" stroke="#8C9AB3" stroke-width="1"/>`
      + `<rect x="170" y="120" width="18" height="87" fill="#FFC93C"/><rect x="176" y="120" width="6" height="87" fill="#FFD95E"/><path d="M176 120v87M182 120v87" stroke="#E0A21C" stroke-width="1"/>`
      + `<path d="M170 120 179 96 188 120Z" fill="#F2C987"/><path d="M170 120q3-5 6 0 3-5 6 0 3-5 6 0Z" fill="#FFC93C"/>`
      + `<path d="M175.6 105 179 96 182.4 105Z" fill="#3A3A44"/>`),

    x1_bubbles: () => {
      const bub = (x, y, r, tint) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#CFEFFF" fill-opacity=".45" stroke="${tint}" stroke-width="1.6"/><path d="M${f1(x - r * .55)} ${f1(y - r * .15)}q${f1(r * .1)}-${f1(r * .45)} ${f1(r * .5)}-${f1(r * .5)}" fill="none" stroke="#fff" stroke-width="${r > 6 ? 2.2 : 1.5}" stroke-linecap="round"/>`;
      return `<path d="M178 210 192 166" stroke="#FF7AB6" stroke-width="4" stroke-linecap="round"/><circle cx="195" cy="156" r="10" fill="#CFEFFF" fill-opacity=".4" stroke="#FF7AB6" stroke-width="3.5"/>`
        + `<g class="floaty">${bub(216, 130, 12, '#8FD3FF')}${bub(201, 104, 8, '#FFB3E6')}${bub(226, 98, 7, '#8FD3FF')}</g>`
        + `<g class="bubbles">${bub(212, 84, 5, '#FFB3E6')}${bub(230, 140, 4.5, '#8FD3FF')}</g>`;
    },

    x1_cube: () => {
      const W = '#FFFFFF', Y = '#FFD60A', R = '#FF453A', O = '#FF9F0A', B = '#3D7BFF', G = '#30D158';
      return cubeFace(166, 172, 26, -13, 26, 13, [W, W, Y, G, W, W, W, O, W])
        + cubeFace(166, 172, 26, 13, 0, 30, [R, R, B, R, R, R, Y, R, R])
        + cubeFace(192, 185, 26, -13, 0, 30, [G, B, B, B, B, W, B, B, G])
        + `<path d="M166 172 192 159 218 172V202L192 215 166 202Z" fill="none" stroke="#23232B" stroke-width="3" stroke-linejoin="round"/>`;
    },

    x1_can: () => `<path d="M190 182C172 178 170 206 186 208" fill="none" stroke="#2E9E4F" stroke-width="5" stroke-linecap="round"/>`
      + `<path d="M212 204 228 178" stroke="#3FB56A" stroke-width="5" stroke-linecap="round"/><ellipse cx="230" cy="175" rx="7" ry="4" transform="rotate(-58 230 175)" fill="#2E9E4F"/>`
      + `<rect x="185" y="180" width="30" height="36" rx="6" fill="#3FB56A"/><rect x="183" y="178" width="34" height="6" rx="3" fill="#2E9E4F"/>`
      + [0, 72, 144, 216, 288].map(a => { const p = pol(200, 199, 4, a - 90); return `<circle cx="${p[0]}" cy="${p[1]}" r="3" fill="#FFD60A"/>`; }).join('') + `<circle cx="200" cy="199" r="2.6" fill="#FF7AB6"/>`
      + `<g class="rain">${drop(234, 180, '#5EC8FF', .8)}${drop(229, 190, '#5EC8FF', .7)}${drop(236, 196, '#5EC8FF', .6)}</g>`,

    x1_stick: () => `<path d="M168 182 210 256" stroke="#D9A066" stroke-width="6.5" stroke-linecap="round"/><path d="M168 182 175 194" stroke="#2B2B33" stroke-width="7.5" stroke-linecap="round"/>`
      + `<path d="M207 251Q211 264 224 264L237 263" fill="none" stroke="#D9A066" stroke-width="7" stroke-linecap="round"/><path d="M216 264.5 234 263.5" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/>`
      + `<path d="M186 198 192 208" stroke="#C98C3C" stroke-width="1.5" opacity=".7"/>`
      + `<ellipse cx="194" cy="267" rx="9" ry="3.5" fill="#23232B"/><ellipse cx="194" cy="265.5" rx="9" ry="3" fill="#3A3A44"/>`,

    x1_dict: () => `<rect x="170" y="168" width="40" height="50" rx="3" fill="#FFF7DA" stroke="#E0D3B0" stroke-width="1.5"/>`
      + Array.from({ length: 5 }, (_, i) => `<path d="M205 ${175 + i * 9}h4" stroke="#D9CBA4" stroke-width="1.2"/>`).join('')
      + `<rect x="164" y="164" width="40" height="50" rx="4" fill="#7C5CFF"/><rect x="164" y="164" width="8" height="50" rx="3" fill="#5B3FD6"/>`
      + `<rect x="176" y="172" width="24" height="22" rx="4" fill="#fff"/><text x="188" y="188.500" text-anchor="middle" font-family="${FONT}" font-weight="800" font-size="14" fill="#5B3FD6">Аа</text>`
      + `<rect x="178" y="200" width="18" height="3" rx="1.5" fill="#fff" opacity=".7"/><rect x="181" y="206" width="12" height="2.5" rx="1.25" fill="#fff" opacity=".5"/>`
      + `<path d="M196 214v12l-3-3-3 3v-12Z" fill="#FF453A"/>`,
  });

  /* ---------- графика: спина ---------- */
  Object.assign(ITEM_ART, {
    x1_batwings: {
      back: () => mir(`<g class="flap" style="transform-origin:86px 172px"><path d="M86 162C64 124 38 106 12 104Q24 136 6 150Q30 170 22 188Q50 189 56 200Q72 190 88 192Z" fill="#7A1E3C"/>`
        + `<path d="M86 170 14 106M86 172 8 150M86 176 24 186M86 180 56 198" stroke="#3A0E1E" stroke-width="3" stroke-linecap="round"/><path d="M13 105 4 96l13 2Z" fill="#3A0E1E"/>`
        + `<path d="M70 150C56 134 40 122 24 116" fill="none" stroke="#A8335A" stroke-width="2" stroke-linecap="round" opacity=".7"/></g>`),
    },

    x1_parrot: {
      strap: () => sc(1.12, 80, 158, 80, 158, `<path d="M72 150 52 196 62 196 78 156Z" fill="#3D7BFF"/><path d="M68 150 44 190 52 192 72 154Z" fill="#E5383B"/><path d="M74 152 60 196" stroke="#FFD60A" stroke-width="2.5" stroke-linecap="round"/>`
        + `<path d="M76 154l2 7M82 153l2 7" stroke="#6F7C92" stroke-width="3" stroke-linecap="round"/>`
        + `<g class="wobble"><ellipse cx="65" cy="136" rx="13" ry="21" transform="rotate(-35 65 136)" fill="#E5383B"/>`
        + `<path d="M58 124c-12 6-14 20-6 32 10-4 16-14 14-26Z" fill="#3D7BFF"/><path d="M55 130c-6 6-7 14-4 21 6-4 8-10 7-17Z" fill="#FFD60A"/>`
        + `<circle cx="48" cy="112" r="12" fill="#E5383B"/><ellipse cx="43" cy="113" rx="6" ry="5" fill="#fff"/><circle cx="43" cy="112" r="2.2" fill="#2B2B33"/>`
        + `<path d="M38 108c-8 0-10 8-6 14 1-4 4-6 7-6Z" fill="#3A3A44"/><path d="M38 108c-5 1-7 4-6 8l6-2Z" fill="#F2C987"/>`
        + `<path d="M50 100c2-6 8-8 12-6-4 1-6 4-7 7Z" fill="#E5383B"/></g>`),
    },

    x1_vcape: {
      back: () => mir(`<path d="M120 142H88C56 176 34 226 26 268L50 258 72 272 96 260 120 272Z" fill="#1E1A24"/>`
        + `<path d="M120 150H94C72 184 60 226 56 262L72 269 96 257 120 269Z" fill="#B0182E"/>`
        + `<path d="M80 168C70 196 66 228 66 258" fill="none" stroke="#8A1024" stroke-width="2.5" opacity=".7"/>`
        + `<path d="M100 150C80 140 60 120 44 92 64 100 84 112 106 138Z" fill="#1E1A24"/><path d="M100 147C84 138 70 124 58 106 74 114 88 124 104 140Z" fill="#B0182E"/>`),
      strap: () => `<path d="M96 160q24 10 48 0" fill="none" stroke="#C9A24A" stroke-width="2.5"/><circle cx="96" cy="160" r="5" fill="#B0182E" stroke="#C9A24A" stroke-width="2"/><circle cx="144" cy="160" r="5" fill="#B0182E" stroke="#C9A24A" stroke-width="2"/>`,
    },

    x1_guitarcase: {
      back: () => `<g transform="translate(54 222) rotate(-8)">`
        + `<g fill="#3A3A44"><ellipse cx="0" cy="0" rx="34" ry="30"/><ellipse cx="0" cy="-40" rx="26" ry="23"/><rect x="-12" y="-152" width="24" height="120" rx="8"/><rect x="-16" y="-180" width="32" height="36" rx="11"/></g>`
        + `<g fill="#2B2B33"><ellipse cx="0" cy="0" rx="31" ry="27"/><ellipse cx="0" cy="-40" rx="23" ry="20"/><rect x="-22" y="-40" width="44" height="36"/><rect x="-9" y="-150" width="18" height="116" rx="6"/><rect x="-13" y="-177" width="26" height="30" rx="9"/></g>`
        + `<path d="M0-176V24" stroke="#6F7C92" stroke-width="1.6" stroke-dasharray="3 3"/>`
        + `<path d="${STAR}" transform="translate(-12 6) scale(1.3)" fill="#FFD60A"/><path d="${HEART}" transform="translate(12 -8) scale(.42)" fill="#FF5CA8"/>`
        + `<circle cx="0" cy="-110" r="6" fill="#5EC8FF"/><path d="M-2-108v-6l4-1" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/></g>`,
      strap: () => `<path d="M146 148 84 214" stroke="#C7373D" stroke-width="7" stroke-linecap="round"/><path d="M146 148 84 214" stroke="#FFD60A" stroke-width="1.6" stroke-dasharray="4 4"/>`
        + `<rect x="108" y="180" width="12" height="9" rx="2" transform="rotate(-47 114 184.5)" fill="#C9CED8" stroke="#6F7C92" stroke-width="1.5"/>`,
    },

    x1_satchel: {
      back: () => `<rect x="56" y="118" width="128" height="108" rx="16" fill="#D32F2F"/>`
        + mir(`<rect x="56" y="126" width="12" height="94" rx="6" fill="#A82424"/><rect x="58" y="194" width="8" height="14" rx="2" fill="#FFD60A"/><path d="M60 122h20" stroke="#FFB3B3" stroke-width="3" stroke-linecap="round" opacity=".6"/>`)
        + `<path d="M58 202v12" stroke="#C9CED8" stroke-width="1.6"/><path d="${STAR}" transform="translate(58 221) scale(.9)" fill="#FFD60A" stroke="#E0A21C" stroke-width="1"/>`,
      strap: () => `<path d="M98 146c-8 14-10 34-8 52M142 146c8 14 10 34 8 52" fill="none" stroke="#A82424" stroke-width="8" stroke-linecap="round"/>`
        + mir(`<rect x="86" y="180" width="10" height="8" rx="2" fill="#FFC93C" stroke="#E0A21C" stroke-width="1.5"/>`),
    },

    x1_quiver: {
      back: () => `<g transform="translate(176 218) rotate(-53)">`
        + [[-7, '#E5383B'], [0, '#fff'], [7, '#3D7BFF']].map(([x, col]) => `<path d="M${x}-130V-170" stroke="#E8B168" stroke-width="2.5"/><path d="M${x}-178l-5 6v14l5-5 5 5v-14Z" fill="${col}" stroke="#C9CED8" stroke-width="${col === '#fff' ? 1 : 0}"/>`).join('')
        + `<rect x="-14" y="-140" width="28" height="140" rx="9" fill="#8A5A2B"/><rect x="-14" y="-140" width="8" height="140" rx="4" fill="#A06A3A"/>`
        + `<rect x="-15" y="-128" width="30" height="6" fill="#C9A24A"/><rect x="-15" y="-22" width="30" height="6" fill="#C9A24A"/>`
        + `<ellipse cx="0" cy="-140" rx="14" ry="4" fill="#5C3A1C"/><path d="M-6-96l12 0M-6-80h12M-6-64h12" stroke="#6B4423" stroke-width="1.6" stroke-dasharray="2 2"/></g>`,
      strap: () => `<path d="M94 152 154 214" stroke="#5C3A1C" stroke-width="6" stroke-linecap="round"/><rect x="118" y="178" width="11" height="9" rx="2" transform="rotate(46 123.5 182.5)" fill="#C9A24A"/>`,
    },

    x1_fairy: {
      back: u => `<defs><linearGradient id="${u}fw" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#A6E4FF"/><stop offset=".55" stop-color="#D9C8FF"/><stop offset="1" stop-color="#FFB0DE"/></linearGradient></defs>`
        + mir(`<g class="flap" style="transform-origin:86px 172px"><path d="M88 164C70 124 40 94 20 90 12 110 30 148 86 176Z" fill="url(#${u}fw)" stroke="#6CC3EA" stroke-width="2.2" opacity=".92"/>`
          + `<path d="M86 182C60 180 36 196 32 220 46 232 72 214 88 188Z" fill="url(#${u}fw)" stroke="#EE8CC8" stroke-width="2.2" opacity=".92"/>`
          + `<path d="M84 168C66 140 44 116 26 98M70 150 46 140M84 184C66 192 50 204 38 216" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`
          + `<circle cx="36" cy="112" r="3" fill="#fff" opacity=".9"/><circle cx="46" cy="208" r="2.5" fill="#fff" opacity=".9"/></g>`)
        + star(16, 140, .7, '#FFE27A', 'twinkle') + star(224, 136, .6, '#FFE27A', 'twinkle d2') + `<circle class="twinkle d3" cx="28" cy="236" r="2.5" fill="#FFB3E6"/><circle class="twinkle" cx="214" cy="232" r="2.5" fill="#8FD3F0"/>`,
    },

    x1_mechwings: {
      back: () => mir(`<g class="flap" style="transform-origin:86px 170px">`
        + Array.from({ length: 5 }, (_, i) => { const t = i / 4, x = f1(84 - 58 * t), y = f1(160 - 46 * t); return `<g transform="translate(${x} ${y}) rotate(${10 + i * 8})"><rect x="-6.5" y="0" width="13" height="${50 - i * 4}" rx="6.5" fill="${i % 2 ? '#AEB9CB' : '#D2DAE6'}" stroke="#6F7C92" stroke-width="2"/><circle cx="0" cy="7" r="1.8" fill="#6F7C92"/><path d="M0 14v${30 - i * 4}" stroke="#fff" stroke-width="1.6" opacity=".7"/></g>`; }).join('')
        + `<path d="M86 162 55 136 26 114" fill="none" stroke="#C9A24A" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M86 162 55 136 26 114" fill="none" stroke="#FFE27A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/>`
        + `<g class="spin"><circle cx="55" cy="136" r="10" fill="#E0B84A" stroke="#A8822A" stroke-width="5" stroke-dasharray="3.2 2.6"/><circle cx="55" cy="136" r="3" fill="#6F5A1A"/><path d="M55 129v14M48 136h14" stroke="#A8822A" stroke-width="1.6"/></g>`
        + `<circle cx="26" cy="114" r="4.5" fill="#5EF2FF" stroke="#C9A24A" stroke-width="2"/></g>`)
        + `<g class="steam"><path d="M30 100q-4-6 0-12M210 100q4-6 0-12" fill="none" stroke="#C9CED8" stroke-width="3" stroke-linecap="round"/></g>`,
    },

    x1_beewings: {
      back: () => mir(`<g class="flap" style="transform-origin:84px 166px"><ellipse cx="56" cy="142" rx="34" ry="19" transform="rotate(30 56 142)" fill="#E6F7FF" fill-opacity=".85" stroke="#2B2B33" stroke-width="2.5"/>`
        + `<ellipse cx="62" cy="178" rx="23" ry="13" transform="rotate(-20 62 178)" fill="#E6F7FF" fill-opacity=".85" stroke="#2B2B33" stroke-width="2.5"/>`
        + `<path d="M80 158 36 130M60 146 42 152M82 172 44 186" stroke="#2B2B33" stroke-width="1.5" stroke-linecap="round" opacity=".45"/><path d="M40 134q5-7 12-7" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/></g>`),
    },

    x1_snowboard: {
      back: () => `<g transform="rotate(-40 124 156)"><rect x="108" y="46" width="32" height="220" rx="16" fill="#7C5CFF" stroke="#4A31B5" stroke-width="3"/>`
        + `<rect x="108" y="68" width="32" height="7" fill="#5EF2FF"/><rect x="108" y="80" width="32" height="4" fill="#FFD60A"/><rect x="108" y="228" width="32" height="4" fill="#FFD60A"/><rect x="108" y="237" width="32" height="7" fill="#5EF2FF"/>`
        + `<path d="M112 172l12-16 8 10 6-8v24h-26Z" fill="#fff" opacity=".85"/>`
        + `<rect x="104" y="118" width="40" height="10" rx="4" fill="#2B2B33"/><rect x="104" y="186" width="40" height="10" rx="4" fill="#2B2B33"/>`
        + `<path d="${STAR}" transform="translate(124 56) scale(.9)" fill="#FFD60A"/></g>`,
      strap: () => `<path d="M98 146c-6 14-8 34-6 52M142 146c6 14 8 34 6 52" fill="none" stroke="#2B2B33" stroke-width="5" stroke-linecap="round"/>`,
    },

    x1_hiking: {
      back: () => `<rect x="62" y="114" width="116" height="114" rx="20" fill="#4E8C3A"/><rect x="66" y="106" width="108" height="28" rx="12" fill="#3B6E2C"/>`
        + mir(`<rect x="52" y="182" width="20" height="40" rx="8" fill="#3B6E2C"/><path d="M56 192h12" stroke="#2E5A22" stroke-width="2"/>`)
        + `<rect x="36" y="94" width="168" height="22" rx="11" fill="#FF9F0A"/><path d="M62 94v22M178 94v22" stroke="#C26A00" stroke-width="4"/>`
        + mir(`<ellipse cx="40" cy="105" rx="6" ry="11" fill="#FFC266"/><path d="M40 101a3 3 0 1 1-2 5" fill="none" stroke="#E08600" stroke-width="1.6"/>`)
        + `<path d="M184 178v8" stroke="#8C9AB3" stroke-width="2"/><rect x="179" y="186" width="12" height="12" rx="2" fill="#C9CED8"/><path d="M191 189h3v6h-3" fill="none" stroke="#C9CED8" stroke-width="2"/>`,
      strap: () => `<path d="M98 146c-8 14-10 34-8 52M142 146c8 14 10 34 8 52" fill="none" stroke="#2E5A22" stroke-width="9" stroke-linecap="round"/>`
        + `<path d="M92 178h56" stroke="#2E5A22" stroke-width="4"/><rect x="113" y="174" width="14" height="8" rx="2" fill="#2B2B33"/>`,
    },

    x1_bearpack: {
      back: () => mir(`<circle cx="64" cy="134" r="16" fill="#D9A066" stroke="#B07A44" stroke-width="2"/><circle cx="64" cy="134" r="8" fill="#F5D2A8"/><ellipse cx="74" cy="234" rx="12" ry="9" fill="#D9A066" stroke="#B07A44" stroke-width="2"/><ellipse cx="73" cy="235" rx="6" ry="4.5" fill="#F5D2A8"/>`)
        + `<circle cx="120" cy="184" r="58" fill="#D9A066" stroke="#B07A44" stroke-width="2"/>`
        /* мордочка — на персонаже спрятана за телом, видна в превью магазина */
        + `<ellipse cx="120" cy="212" rx="19" ry="13" fill="#F5D2A8"/><ellipse cx="120" cy="207" rx="6.5" ry="4.5" fill="#3A2416"/><path d="M114 216q6 5 12 0" fill="none" stroke="#3A2416" stroke-width="2.5" stroke-linecap="round"/>`
        + `<circle cx="106" cy="194" r="4.5" fill="#2B2B33"/><circle cx="134" cy="194" r="4.5" fill="#2B2B33"/><ellipse cx="99" cy="207" rx="6" ry="4" fill="#FF8FA3" opacity=".5"/><ellipse cx="141" cy="207" rx="6" ry="4" fill="#FF8FA3" opacity=".5"/>`,
      strap: () => mir(`<path d="M94 148c-6 12-6 24-4 34" fill="none" stroke="#B07A44" stroke-width="15" stroke-linecap="round"/><path d="M94 148c-6 12-6 24-4 34" fill="none" stroke="#D9A066" stroke-width="12" stroke-linecap="round"/><ellipse cx="90" cy="184" rx="4" ry="3.2" fill="#F5D2A8"/>`),
    },

    x1_kite: {
      back: () => `<g class="sway" style="transform-origin:86px 172px"><path d="M86 172C50 140 20 60 42-2" fill="none" stroke="#9AA0AE" stroke-width="1.5"/>`
        + `<path d="M42 46q-10 10-4 20t-6 22-4 22" fill="none" stroke="#9AA0AE" stroke-width="1.5"/>`
        + [[38, 66, '#FF453A'], [32, 88, '#FFD60A'], [28, 110, '#3D7BFF']].map(([x, y, col]) => `<path d="M${x} ${y}l-7-4v8ZM${x} ${y}l7-4v8Z" fill="${col}"/>`).join('')
        + `<path d="M42-28 20-2 42-2Z" fill="#FF453A"/><path d="M42-28 64-2 42-2Z" fill="#FFD60A"/><path d="M42-2 64-2 42 46Z" fill="#3D7BFF"/><path d="M42-2 20-2 42 46Z" fill="#30D158"/>`
        + `<path d="M42-28V46M20-2H64" stroke="#7A4A22" stroke-width="1.6" opacity=".6"/><path d="M42-28 64-2 42 46 20-2Z" fill="none" stroke="#fff" stroke-width="1.5" stroke-linejoin="round" opacity=".7"/></g>`,
    },

    x1_katanaback: {
      back: () => `<g transform="translate(62 224) rotate(50)"><rect x="-6" y="-162" width="12" height="162" rx="5" fill="#23232B"/><rect x="-4" y="-150" width="2.5" height="140" rx="1" fill="#4A4A56"/>`
        + `<rect x="-6.5" y="-9" width="13" height="9" rx="3" fill="#C9A24A"/><rect x="-6.5" y="-166" width="13" height="6" rx="1.5" fill="#C9A24A"/>`
        + `<path d="M-7-142l14 6M-7-134l14 6" stroke="#7C2BD9" stroke-width="3"/>`
        + `<ellipse cx="0" cy="-168" rx="11" ry="3.5" fill="#23232B" stroke="#C9A24A" stroke-width="1.5"/>`
        + `<rect x="-5" y="-208" width="10" height="38" rx="3" fill="#23232B"/>`
        + Array.from({ length: 4 }, (_, i) => `<path d="M-4.5 ${-201 + i * 8}l4.5 3 4.5-3-4.5-3Z" fill="#F3F4F8"/>`).join('')
        + `<rect x="-5.5" y="-212" width="11" height="6" rx="2" fill="#C9A24A"/></g>`,
      strap: () => `<path d="M146 150 86 214" stroke="#7C2BD9" stroke-width="5" stroke-linecap="round"/><path d="M146 150 86 214" stroke="#B79CFF" stroke-width="1.5" stroke-dasharray="3 4"/>`,
    },

    x1_rocketpack: {
      back: () => `<g class="flame" style="transform-origin:120px 228px"><path d="M109 228h22l-11 36Z" fill="#FF6A00"/><path d="M114 228h12l-6 20Z" fill="#FFE27A"/></g>`
        + [84, 156].map(x => `<g class="flame" style="transform-origin:${x}px 226px"><path d="M${x - 7} 226h14l-7 26Z" fill="#FF9F0A"/><path d="M${x - 3.5} 226h7l-3.5 14Z" fill="#FFE27A"/></g><rect x="${x - 8}" y="216" width="16" height="11" rx="3" fill="#6F7C92"/>`).join('')
        + mir(`<path d="M72 166 38 220 46 232 74 214Z" fill="#FF453A"/><path d="M60 186 44 214" stroke="#C72C2F" stroke-width="2.5" stroke-linecap="round"/>`)
        + `<path d="M86 104C90 60 110 36 120 26 130 36 150 60 154 104Z" fill="#FF453A"/>`
        + `<rect x="68" y="96" width="104" height="130" rx="40" fill="#E8EEF6" stroke="#AEB9CB" stroke-width="3"/>`
        + `<rect x="69" y="150" width="102" height="10" fill="#FF453A"/>` + mir(`<circle cx="74" cy="132" r="2" fill="#AEB9CB"/><circle cx="74" cy="180" r="2" fill="#AEB9CB"/>`),
      strap: () => `<path d="M98 148c-4 10-2 22 10 28M142 148c4 10 2 22-10 28" fill="none" stroke="#6F7C92" stroke-width="6" stroke-linecap="round"/>`
        + `<rect x="106" y="170" width="28" height="16" rx="5" fill="#2B2B33"/><circle class="blink-led" cx="113" cy="178" r="3.5" fill="#FF453A"/><circle cx="125" cy="178" r="3" fill="#30D158"/>`,
    },

    x1_plushdragon: {
      back: () => `<path d="M150 222C176 236 204 230 210 206" fill="none" stroke="#5FD0A0" stroke-width="14" stroke-linecap="round"/><path d="M182 238l4-10 6 8ZM200 230l8-6 0 10Z" fill="#FF8FC0"/><path d="M204 204l10-12 4 16Z" fill="#FF8FC0"/>`
        + `<g class="flap" style="transform-origin:162px 156px"><path d="M162 152C182 126 204 124 214 132 204 136 200 144 202 152 192 150 184 156 182 166Z" fill="#FFC2DC" stroke="#FF8FC0" stroke-width="2" stroke-linejoin="round"/></g>`
        + mir(`<ellipse cx="80" cy="238" rx="10" ry="7" fill="#5FD0A0"/><path d="M73 242v2M79 243v2M85 242v2" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`)
        /* туловище — на персонаже за телом, видно в превью магазина */
        + `<ellipse cx="120" cy="188" rx="42" ry="44" fill="#5FD0A0"/><ellipse cx="120" cy="196" rx="25" ry="28" fill="#FFF1C9"/><path d="M100 186h40M98 198h44M102 210h36" stroke="#F2D98A" stroke-width="2.5" stroke-linecap="round"/>`
        + `<ellipse cx="74" cy="152" rx="22" ry="12" transform="rotate(-35 74 152)" fill="#5FD0A0"/>`
        + `<path d="M56 108l4-12 6 10ZM44 110l2-12 7 9Z" fill="#FF8FC0"/>`
        + `<ellipse cx="48" cy="126" rx="21" ry="18" fill="#5FD0A0"/><ellipse cx="31" cy="132" rx="11" ry="9" fill="#8FE3BE"/>`
        + `<path d="M58 110l-3-10 6 3M48 109l-1-9 5 3" fill="#FFF1C9"/>`
        + `<circle cx="25" cy="130" r="1.6" fill="#2E8A66"/><circle cx="30" cy="128" r="1.6" fill="#2E8A66"/>`
        + `<circle cx="46" cy="120" r="5" fill="#2B2B33"/><circle cx="44.5" cy="118.5" r="1.7" fill="#fff"/><ellipse cx="50" cy="134" rx="5" ry="3" fill="#FF8FC0" opacity=".55"/>`
        + `<path d="M62 118q4 10 2 20" fill="none" stroke="#2E8A66" stroke-width="1.4" stroke-dasharray="2 2"/>`,
      strap: () => mir(`<ellipse cx="90" cy="160" rx="8" ry="9" fill="#5FD0A0" stroke="#3FB083" stroke-width="2"/><path d="M85 166v3M90 167v3M95 166v3" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`),
    },
  });
})();

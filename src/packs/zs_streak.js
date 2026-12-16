/* =====================================================================
   Studiare — пакет zs: эксклюзивные награды за серию дней (10 вещей)
   Выдаются только на карте серии (src/feat/streak.js), в магазине и кейсах их нет.
   ===================================================================== */
(() => {
  'use strict';

  const f1 = v => Math.round(v * 10) / 10;
  /* язычок пламени: основание (x, y), полуширина r, высота h, наклон кончика t */
  const fl = (x, y, r, h, t) => {
    t = t || 0;
    return `M${f1(x + t)} ${f1(y - h)}C${f1(x + r * 0.35 + t * 0.4)} ${f1(y - h * 0.55)} ${f1(x + r)} ${f1(y - r * 1.7)} ${f1(x + r)} ${f1(y - r)}`
      + `A${f1(r)} ${f1(r)} 0 0 1 ${f1(x - r)} ${f1(y - r)}C${f1(x - r)} ${f1(y - r * 1.8)} ${f1(x - r * 0.2 + t * 0.3)} ${f1(y - h * 0.6)} ${f1(x + t)} ${f1(y - h)}Z`;
  };
  /* огонь в три слоя; класс анимации — на обёртке */
  const fire = (x, y, r, h, t, cls) => `<g class="${cls || 'flame'}" style="transform-origin:${x}px ${y}px">`
    + `<path d="${fl(x, y, r, h, t)}" fill="#FF4A1C"/>`
    + `<path d="${fl(x, y - r * 0.08, r * 0.7, h * 0.74, (t || 0) * 0.7)}" fill="#FF9F0A"/>`
    + `<path d="${fl(x, y - r * 0.16, r * 0.42, h * 0.46, (t || 0) * 0.4)}" fill="#FFE27A"/></g>`;
  const rot = (a, x, y, s) => `<g transform="rotate(${a} ${x} ${y})">${s}</g>`;
  /* искорка-звёздочка; анимация на обёртке, чтобы не затереть transform */
  const spark = (x, y, k, col, cls) => `<g class="twinkle${cls ? ' ' + cls : ''}"><path d="${STAR}" transform="translate(${x} ${y}) scale(${k})" fill="${col}"/></g>`;

  const X = { excl: true, shop: false };
  ITEMS.push(
    Object.assign({ id: 'zs_torch', slot: 'hand', name: 'Факел серии', price: 420, rar: 'e', vb: '150 90 80 130' }, X),
    Object.assign({ id: 'zs_scarf', slot: 'neck', name: 'Шарф-пламя', price: 480, rar: 'e', vb: '72 134 96 90' }, X),
    Object.assign({ id: 'zs_kicks', slot: 'feet', name: 'Кроссовки-кометы', price: 560, rar: 'e', vb: '48 222 144 52' }, X),
    Object.assign({ id: 'zs_halo', slot: 'head', name: 'Нимб-фейерверк', price: 640, rar: 'e', vb: '58 -46 124 80' }, X),
    Object.assign({ id: 'zs_band', slot: 'wrist', name: 'Браслет «Искра»', price: 700, rar: 'e' }, X),
    Object.assign({ id: 'zs_wings', slot: 'back', name: 'Крылья-пламя', price: 1200, rar: 'l', vb: '-6 86 252 152' }, X),
    Object.assign({ id: 'zs_watch', slot: 'watch', name: 'Часы «100 дней»', price: 1500, rar: 'l' }, X),
    Object.assign({ id: 'zs_cape', slot: 'back', name: 'Плащ «Северное сияние»', price: 1800, rar: 'l', vb: '30 138 180 138' }, X),
    Object.assign({ id: 'zs_aura', slot: 'back', name: 'Огненная аура', price: 2200, rar: 'l', vb: '14 -4 212 284' }, X),
    Object.assign({ id: 'zs_crown', slot: 'head', name: 'Огненная корона серии', price: 2500, rar: 'l', vb: '50 -30 140 98' }, X),
  );

  /* ---------- крылья: перистое крыло из огня, по верхнему краю — язычки ---------- */
  const WING = 'M86 170C60 130 30 114 4 122c12 5 16 11 16 17-10 0-16 4-18 10 12 0 18 6 18 12-8 2-12 8-12 14 14-4 22 2 24 8-6 4-6 10-4 16 20-4 42-12 58-26Z';
  const WING_FIRE = [[66, 151, 6, 20, -2], [46, 135, 6.5, 24, -3], [26, 128, 6, 22, -3]];
  const wingHalf = u => `<g class="flap" style="transform-origin:86px 178px">`
    + `<g class="flicker">${WING_FIRE.map(([x, y, r, h, t]) => fire(x, y, r, h, t, 'zs-wf')).join('')}</g>`
    + `<path d="${WING}" fill="url(#${u}wg)" stroke="#E5261C" stroke-width="2" stroke-linejoin="round"/>`
    + `<path d="${WING}" transform="translate(86 176) scale(.62) translate(-86 -176)" fill="#FFB020"/>`
    + `<g class="flicker"><path d="${WING}" transform="translate(88 180) scale(.34) translate(-86 -176)" fill="#FFE27A"/></g>`
    + `</g>`;

  /* ---------- аура: язычки вокруг силуэта (основания спрятаны за головой и телом) ---------- */
  const AURA = [[98, 52, 9, 30, -16], [78, 66, 9, 30, -38], [64, 92, 8, 28, -58], [66, 124, 7, 24, -72], [84, 182, 9, 36, -30], [82, 220, 8, 30, -44], [92, 250, 7, 22, -58]];
  const tongue = ([x, y, r, h, a], i) => rot(a, x, y, `<g class="wobble${i % 2 ? ' d2' : ''}"><path d="${fl(x, y, r, h, 1.5)}" fill="#FF4A1C"/><path d="${fl(x, y - 1, r * 0.66, h * 0.72, 1)}" fill="#FF9F0A"/><path class="flicker" d="${fl(x, y - 2, r * 0.36, h * 0.44, 0.5)}" fill="#FFE27A"/></g>`);

  /* ---------- плащ: силуэт как у обычного плаща ---------- */
  const CAPE = 'M86 150C40 196 36 240 46 268c26-12 122-12 148 0 10-28 6-72-40-118Z';

  /* ---------- нимб: вспышки салюта ---------- */
  const burst = (x, y, col, cls) => `<g class="twinkle${cls ? ' ' + cls : ''}">`
    + Array.from({ length: 8 }, (_, i) => {
      const a = i * Math.PI / 4;
      return `<path d="M${f1(x + Math.cos(a) * 4)} ${f1(y + Math.sin(a) * 4)}L${f1(x + Math.cos(a) * 10)} ${f1(y + Math.sin(a) * 10)}" stroke="${col}" stroke-width="2.6" stroke-linecap="round"/>`;
    }).join('')
    + Array.from({ length: 8 }, (_, i) => {
      const a = (i + 0.5) * Math.PI / 4;
      return `<circle cx="${f1(x + Math.cos(a) * 12)}" cy="${f1(y + Math.sin(a) * 12)}" r="1.3" fill="${col}"/>`;
    }).join('')
    + `<circle cx="${x}" cy="${y}" r="2.6" fill="#FFFFFF"/></g>`;

  Object.assign(ITEM_ART, {
    /* в руке: факел — рукоять через кисть, чаша и живой огонь */
    zs_torch: () => `<g class="glow"><circle cx="193" cy="128" r="24" fill="#FF9F0A" opacity=".2"/></g>`
      + `<path d="M178 214 191 158" stroke="#7A4A22" stroke-width="8" stroke-linecap="round"/>`
      + `<path d="M180.5 203.5 183 192.5M184.5 186l2-8.5" stroke="#5A3418" stroke-width="2" stroke-linecap="round" opacity=".55"/>`
      + `<path d="M182.5 180.5l12.5 2.9M180.2 190.8l12.4 2.9" stroke="#FFC93C" stroke-width="3.5" stroke-linecap="round"/>`
      + fire(193, 155, 10, 48, 2)
      + `<path d="M180 150h26l-4.5 11h-17Z" fill="#FFC93C" stroke="#B87D0A" stroke-width="2.2" stroke-linejoin="round"/>`
      + `<path d="M184 154.5h18" stroke="#FFF1C9" stroke-width="2" stroke-linecap="round" opacity=".8"/>`
      + `<circle cx="193" cy="156" r="2.4" fill="#FF3B30"/>`,

    /* шея: шарф с огненными языками на хвосте */
    zs_scarf: u => `<defs><linearGradient id="${u}zw" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#E5261C"/><stop offset=".5" stop-color="#FF6A1A"/><stop offset="1" stop-color="#E5261C"/></linearGradient>`
      + `<linearGradient id="${u}ze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E5261C"/><stop offset="1" stop-color="#B8160F"/></linearGradient>`
      + `<clipPath id="${u}zc"><rect x="132" y="158" width="22" height="44" rx="5"/></clipPath></defs>`
      + `<rect x="132" y="158" width="22" height="44" rx="5" fill="url(#${u}ze)"/>`
      + `<g clip-path="url(#${u}zc)"><path d="${fl(137, 204, 5, 26, -1)}" fill="#FF9F0A"/><path d="${fl(149, 204, 5, 32, 1)}" fill="#FF9F0A"/>`
      + `<path d="${fl(137, 204, 3, 16, -0.5)}" fill="#FFE27A"/><path d="${fl(149, 204, 3, 20, 0.5)}" fill="#FFE27A"/></g>`
      + `<path d="M80 147q40 22 80 0l4 17q-44 24-88 0Z" fill="url(#${u}zw)"/>`
      + [[99, 168, 3.2, 12], [120, 172, 3.6, 13], [141, 168, 3.2, 12]].map(([x, y, r, h]) => `<path d="${fl(x, y, r, h)}" fill="#FFC23D"/><path d="${fl(x, y - 0.5, r * 0.5, h * 0.55)}" fill="#FFF1B8"/>`).join('')
      + `<circle class="twinkle" cx="139" cy="212" r="1.8" fill="#FFB020"/><circle class="twinkle d2" cx="148" cy="216" r="1.4" fill="#FF6A1A"/><circle class="twinkle d3" cx="143" cy="221" r="1.1" fill="#FFD23F"/>`,

    /* обувь: кроссовки с хвостом кометы наружу */
    zs_kicks: u => `<defs><linearGradient id="${u}kt" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#5EF2FF" stop-opacity=".95"/><stop offset="1" stop-color="#5EF2FF" stop-opacity="0"/></linearGradient>`
      + `<linearGradient id="${u}kw" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".9"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></linearGradient></defs>`
      + mir(`<g class="flicker"><path d="M92 244C78 235 62 231 46 233 58 241 74 252 92 262Z" fill="url(#${u}kt)"/><path d="M92 250C80 245 68 244 56 246 68 250 80 256 92 258Z" fill="url(#${u}kw)"/></g>`
        + `<path d="M83 262c-2-15 6-22 19-22s21 7 19 22Z" fill="#3B2FD0"/>`
        + `<path d="M88 250c7-4 18-4 26 1" fill="none" stroke="#5EF2FF" stroke-width="3" stroke-linecap="round"/>`
        + `<path d="M96 243h10" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>`
        + `<rect x="81" y="258" width="43" height="8" rx="4" fill="#FFFFFF"/><path d="M84 262h37" stroke="#D0D5DF" stroke-width="1.5"/>`
        + `<path d="${STAR}" transform="translate(110 252) scale(.7)" fill="#FFD60A"/>`
        + spark(62, 238, 0.34, '#FFFFFF', 'd2')),

    /* голова: нимб с салютом над ним */
    zs_halo: u => `<defs><linearGradient id="${u}hg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FF5CA8"/><stop offset=".5" stop-color="#FFD23F"/><stop offset="1" stop-color="#5EF2FF"/></linearGradient></defs>`
      + burst(78, -10, '#FF5CA8', '') + burst(162, -14, '#5EF2FF', 'd2') + burst(120, -30, '#FFD23F', 'd3')
      + `<g class="floaty"><ellipse cx="120" cy="16" rx="44" ry="10.5" fill="none" stroke="#FFE27A" stroke-width="14" opacity=".3"/>`
      + `<ellipse cx="120" cy="16" rx="44" ry="10.5" fill="none" stroke="url(#${u}hg)" stroke-width="6.5"/>`
      + `<path d="M92 9q10-4 22-4.5" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" opacity=".75"/></g>`,

    /* браслет: бусины-угольки и искры (локальные координаты запястья) */
    zs_band: () => `<g class="pulse"><rect x="-14" y="-8" width="28" height="16" rx="7" fill="#FF7A1A" opacity=".35"/></g>`
      + `<rect x="-11" y="-4.5" width="22" height="9" rx="3" fill="#2B2B33"/>`
      + [-6.5, 0, 6.5].map(x => `<circle cx="${x}" cy="0" r="3.5" fill="#FF6A00"/><circle cx="${x}" cy="0.6" r="2" fill="#FFB020"/><circle cx="${x - 1}" cy="-1.1" r="1.1" fill="#FFF1B8"/>`).join('')
      + spark(-9, -9, 0.32, '#FFD23F', '') + spark(9.5, -8, 0.26, '#FF9F0A', 'd2'),

    /* часы: золотой корпус, на тёмном циферблате «100» и огонёк */
    zs_watch: () => `<rect x="-11" y="-5.5" width="22" height="11" rx="2" fill="#B0281E"/>`
      + `<path d="M-11-3.4h22M-11 3.4h22" stroke="#FFC93C" stroke-width=".8" stroke-dasharray="1.4 1.2"/>`
      + `<circle r="10.6" fill="#FFC93C" stroke="#B87D0A" stroke-width="1.8"/><circle r="8.1" fill="#1C1C1E"/>`
      + `<path d="${fl(0, -2.4, 1.7, 5.6)}" fill="#FF7A1A"/><path d="${fl(0, -2.6, 0.9, 3.2)}" fill="#FFE27A"/>`
      + `<text x="0" y="4.9" text-anchor="middle" font-family="Nunito, ui-rounded, system-ui, sans-serif" font-size="5.8" font-weight="900" fill="#FFD23F">100</text>`
      + `<path d="M-7.4-6.4a9.4 9.4 0 0 1 7-3" fill="none" stroke="#FFF7DA" stroke-width="1.5" stroke-linecap="round"/>`
      + spark(12, -11.5, 0.3, '#FFD23F', ''),

    /* спина: крылья из языков пламени */
    zs_wings: {
      back: u => `<defs><linearGradient id="${u}wg" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#FF9F0A"/><stop offset="1" stop-color="#FF3B1F"/></linearGradient></defs>` + mir(wingHalf(u)),
    },

    /* спина: плащ с северным сиянием */
    zs_cape: {
      back: u => `<defs><linearGradient id="${u}cb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1D2766"/><stop offset="1" stop-color="#070B26"/></linearGradient>`
        + `<clipPath id="${u}cc"><path d="${CAPE}"/></clipPath></defs>`
        + `<path d="${CAPE}" fill="url(#${u}cb)"/>`
        + `<g clip-path="url(#${u}cc)">`
        + `<g class="waves"><path d="M10 206C50 180 84 222 126 198S194 176 236 198" fill="none" stroke="#30D158" stroke-width="20" opacity=".3"/>`
        + `<path d="M10 206C50 180 84 222 126 198S194 176 236 198" fill="none" stroke="#7CFFB2" stroke-width="5" opacity=".75"/></g>`
        + `<g class="waves d2"><path d="M4 236C44 214 86 250 128 228S196 210 240 230" fill="none" stroke="#5EF2FF" stroke-width="18" opacity=".26"/>`
        + `<path d="M4 236C44 214 86 250 128 228S196 210 240 230" fill="none" stroke="#B7F8FF" stroke-width="4" opacity=".7"/>`
        + `<path d="M12 178C52 160 90 190 130 172S198 156 236 174" fill="none" stroke="#BF5AF2" stroke-width="14" opacity=".3"/></g>`
        + [[66, 200], [92, 186], [150, 182], [176, 206], [118, 246], [70, 244], [168, 238]].map(([x, y], i) => `<circle class="twinkle${i % 3 ? ' d' + (i % 3 + 1) : ''}" cx="${x}" cy="${y}" r="${i % 2 ? 1.2 : 1.7}" fill="#FFFFFF"/>`).join('')
        + `</g><path d="${CAPE}" fill="none" stroke="#5EF2FF" stroke-width="2" opacity=".45"/>`,
      strap: () => [96, 144].map(x => `<circle cx="${x}" cy="152" r="6.5" fill="#DDF8FF" stroke="#5EF2FF" stroke-width="2"/><path d="${STAR}" transform="translate(${x} 152) scale(.5)" fill="#2BB5D6"/>`).join(''),
    },

    /* спина: огненная аура за всем силуэтом */
    zs_aura: {
      back: u => `<defs><radialGradient id="${u}ag" cx=".5" cy=".52" r=".5"><stop offset=".45" stop-color="#FF9F0A" stop-opacity=".5"/><stop offset="1" stop-color="#FF4A1C" stop-opacity="0"/></radialGradient></defs>`
        + `<g class="glow"><ellipse cx="120" cy="150" rx="100" ry="130" fill="url(#${u}ag)"/></g>`
        + mir(AURA.map(tongue).join('')) + tongue([120, 46, 11, 40, 0], 1),
    },

    /* голова: корона с языками пламени на зубцах */
    zs_crown: u => `<defs><linearGradient id="${u}cg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE27A"/><stop offset="1" stop-color="#F29A00"/></linearGradient></defs>`
      + fire(70, 30, 6, 30, -2) + fire(170, 30, 6, 30, 2) + fire(120, 12, 7.5, 38, 0)
      + `<g class="flicker">${[98, 142].map(x => `<path d="${fl(x, 22, 3.6, 16, x < 120 ? -1 : 1)}" fill="#FF7A1A"/><path d="${fl(x, 21.5, 2, 9)}" fill="#FFE27A"/>`).join('')}</g>`
      + `<path d="M74 60 70 22Q82 34 92 40 98 26 98 16 106 30 110 38 116 20 120 4 124 20 130 38 134 30 142 16 142 26 148 40 158 34 170 22L166 60Z" fill="url(#${u}cg)" stroke="#C77800" stroke-width="2.5" stroke-linejoin="round"/>`
      + `<rect x="72" y="46" width="96" height="15" rx="5" fill="#E08A00" stroke="#C77800" stroke-width="2"/>`
      + `<path d="M80 50h80" stroke="#FFE7A0" stroke-width="2" stroke-linecap="round" opacity=".6"/>`
      + `<circle cx="120" cy="53.5" r="5.6" fill="#FF3B30" stroke="#B0281E" stroke-width="1.5"/><circle cx="118.3" cy="51.8" r="1.7" fill="#FFFFFF" opacity=".75"/>`
      + [94, 146].map(x => `<circle cx="${x}" cy="53.5" r="4" fill="#FF9500" stroke="#B85F00" stroke-width="1.2"/>`).join('')
      + [82, 158].map(x => `<circle cx="${x}" cy="53.5" r="2.6" fill="#FFF1C9"/>`).join(''),
  });
})();

/* =====================================================================
   Пакет h2: костюмные и фантазийные головные уборы (слот head)
   ===================================================================== */
(() => {
  'use strict';

  /* ---------- помощники ---------- */
  const r1 = n => Math.round(n * 10) / 10;
  /* ободок по макушке */
  const band = (col, w) => `<path d="M62 80C62 26 178 26 178 80" fill="none" stroke="${col}" stroke-width="${w || 6}" stroke-linecap="round"/>`;
  /* эллипс одной строкой path (для fill-rule="evenodd") */
  const E = (cx, cy, rx, ry) => `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;
  /* path и его зеркальная копия — для clipPath, где нельзя <g> */
  const flipP = d => `<path d="${d}"/><path d="${d}" transform="matrix(-1 0 0 1 240 0)"/>`;
  const bell = (x, y) => `<circle cx="${x}" cy="${y}" r="7" fill="#FFC93C" stroke="#E0A21C" stroke-width="2"/><path d="M${x - 4} ${y + 1}h8" stroke="#B87D0A" stroke-width="2" stroke-linecap="round"/>`;
  const sprinkle = s => `<path d="M${s[0] - 3} ${s[1]}h6" transform="rotate(${s[3]} ${s[0]} ${s[1]})" stroke="${s[2]}" stroke-width="2.4" stroke-linecap="round"/>`;

  /* ---------- каталог ---------- */
  ITEMS.push(
    { id: 'h2_demonhorns', slot: 'head', name: 'Рожки демона', price: 180, rar: 'r', set: 'demon', vb: '54 -4 132 90' },
    { id: 'h2_vampire', slot: 'head', name: 'Зачёс вампира', price: 220, rar: 'r', set: 'vampire', vb: '46 20 148 86' },
    { id: 'h2_kabuto', slot: 'head', name: 'Кабуто самурая', price: 620, rar: 'e', set: 'samurai', shop: false, vb: '30 -10 180 140' },
    { id: 'h2_afro', slot: 'head', name: 'Диско-афро', price: 290, rar: 'r', set: 'disco', vb: '34 -42 172 150' },
    { id: 'h2_bunny', slot: 'head', name: 'Заячьи ушки', price: 70, rar: 'c', vb: '62 -40 120 126' },
    { id: 'h2_unihorn', slot: 'head', name: 'Рог единорога', price: 200, rar: 'r', vb: '60 -22 120 104' },
    { id: 'h2_antennae', slot: 'head', name: 'Антенны пришельца', price: 80, rar: 'c', vb: '58 -16 124 100' },
    { id: 'h2_froghat', slot: 'head', name: 'Шапка-лягушка', price: 110, rar: 'c', vb: '50 4 140 82' },
    { id: 'h2_mushroom', slot: 'head', name: 'Шляпка мухомора', price: 150, rar: 'r', vb: '32 6 176 80' },
    { id: 'h2_pumpkin', slot: 'head', name: 'Шапка-тыква', price: 190, rar: 'r', shop: false, vb: '48 -12 144 94' },
    { id: 'h2_witch', slot: 'head', name: 'Шляпа ведьмы', price: 360, rar: 'e', vb: '36 -48 168 126' },
    { id: 'h2_nemes', slot: 'head', name: 'Немес фараона', price: 1500, rar: 'l', shop: false, vb: '30 20 180 164' },
    { id: 'h2_jester', slot: 'head', name: 'Колпак шута', price: 240, rar: 'r', vb: '10 -18 220 104' },
    { id: 'h2_spartan', slot: 'head', name: 'Спартанский шлем', price: 520, rar: 'e', shop: false, vb: '40 -26 160 172' },
    { id: 'h2_tiara', slot: 'head', name: 'Тиара принцессы', price: 440, rar: 'e', vb: '64 4 112 68' },
    { id: 'h2_laurel', slot: 'head', name: 'Лавровый венок', price: 160, rar: 'r', vb: '48 28 144 60' },
    { id: 'h2_foxears', slot: 'head', name: 'Лисьи ушки', price: 75, rar: 'c', vb: '60 0 120 86' },
    { id: 'h2_dinohood', slot: 'head', name: 'Капюшон-динозавр', price: 260, rar: 'r', vb: '40 -4 160 168' },
    { id: 'h2_shark', slot: 'head', name: 'Шапка-акула', price: 270, rar: 'r', vb: '46 -18 148 106' },
    { id: 'h2_daisies', slot: 'head', name: 'Венок из ромашек', price: 60, rar: 'c', vb: '44 26 152 62' },
    { id: 'h2_boppers', slot: 'head', name: 'Звёзды на пружинках', price: 85, rar: 'c', vb: '58 -18 124 104' },
    { id: 'h2_rainbowhat', slot: 'head', name: 'Радужная шапка', price: 140, rar: 'r', vb: '50 -6 140 90' },
    { id: 'h2_icecream', slot: 'head', name: 'Шапка-мороженое', price: 210, rar: 'r', vb: '50 -14 140 104' },
    { id: 'h2_burger', slot: 'head', name: 'Шапка-бургер', price: 230, rar: 'r', vb: '50 0 140 86' },
    { id: 'h2_raincloud', slot: 'head', name: 'Личная тучка', price: 380, rar: 'e', shop: false, vb: '62 -46 124 90' },
    { id: 'h2_firecrown', slot: 'head', name: 'Огненная корона', price: 1800, rar: 'l', shop: false, vb: '62 -28 116 96' },
    { id: 'h2_icecrown', slot: 'head', name: 'Ледяная корона', price: 1700, rar: 'l', shop: false, vb: '62 -16 116 84' },
    { id: 'h2_gladiator', slot: 'head', name: 'Шлем гладиатора', price: 470, rar: 'e', vb: '28 -26 184 112' },
    { id: 'h2_ranger', slot: 'head', name: 'Шлем робо-рейнджера', price: 1100, rar: 'l', shop: false, vb: '36 12 168 140' },
    { id: 'h2_ghosthood', slot: 'head', name: 'Капюшон призрака-ниндзя', price: 480, rar: 'e', shop: false, vb: '42 18 184 140' },
    { id: 'h2_cathood', slot: 'head', name: 'Кошачий капюшон', price: 115, rar: 'c', vb: '44 2 152 186' },
    { id: 'h2_turban', slot: 'head', name: 'Чалма джинна', price: 650, rar: 'e', shop: false, vb: '42 -30 156 112' },
    { id: 'h2_donut', slot: 'head', name: 'Нимб-пончик', price: 340, rar: 'e', vb: '74 -4 92 34' },
    { id: 'h2_reindeer', slot: 'head', name: 'Рожки с гирляндой', price: 250, rar: 'r', shop: false, vb: '56 -4 128 86' },
    { id: 'h2_elf', slot: 'head', name: 'Шапка эльфа', price: 95, rar: 'c', vb: '24 -14 196 128' },
    { id: 'h2_foil', slot: 'head', name: 'Шапочка из фольги', price: 40, rar: 'c', vb: '54 -14 132 96' },
    { id: 'h2_wingedhelm', slot: 'head', name: 'Крылатый шлем', price: 950, rar: 'l', shop: false, vb: '0 6 240 82' },
    { id: 'h2_candycrown', slot: 'head', name: 'Конфетная корона', price: 700, rar: 'e', shop: false, vb: '60 -12 120 80' }
  );

  /* ---------- графика ---------- */
  Object.assign(ITEM_ART, {
    h2_demonhorns: () => band('#2B2B33', 5)
      + mir(`<path d="M88 53C80 36 72 22 76 0C86 14 101 27 110 45Z" fill="#E5383B"/><path d="M88 53C81 37 75 22 76 0" fill="none" stroke="#B0281E" stroke-width="3" stroke-linecap="round"/><path d="M99 42C93 32 88 24 85 15" fill="none" stroke="#FF8A80" stroke-width="2.5" stroke-linecap="round"/>`),

    h2_vampire: () => `<path d="M54 100C46 42 80 24 120 24S194 42 186 100C180 84 172 74 160 70C146 66 130 68 120 80C110 68 94 66 80 70C68 74 60 84 54 100Z" fill="#1E1B2E"/>`
      + `<path d="M100 66C104 50 112 40 124 34M140 66C138 52 134 42 128 36M74 76C76 62 84 50 96 42M166 76C164 62 156 50 144 42" fill="none" stroke="#332E48" stroke-width="2.5" stroke-linecap="round"/>`
      + `<path d="M84 46C98 34 120 30 140 34M152 38C164 44 172 54 176 66" fill="none" stroke="#4B4466" stroke-width="4" stroke-linecap="round"/>`,

    h2_kabuto: () => mir(`<path d="M64 64 44 76 36 118Q48 126 60 122L68 100 70 70Z" fill="#2B3150"/><path d="M42 90 66 82M38 104 66 96M37 116 62 110" stroke="#D93B40" stroke-width="2.5" stroke-linecap="round"/>`)
      + `<path d="M60 74C58 16 182 16 180 74Z" fill="#2B3150"/>`
      + [-3, -2, -1, 0, 1, 2, 3].map(k => `<path d="M${120 + k * 17} 72Q${120 + k * 13} 42 ${120 + k * 6} 34" fill="none" stroke="#3D4670" stroke-width="2.5"/>`).join('')
      + `<path d="M52 74Q120 56 188 74L190 83Q120 66 50 83Z" fill="#1E2440"/>`
      + mir(`<path d="M58 70 38 56 36 76 56 84Z" fill="#D93B40" stroke="#FFC93C" stroke-width="2" stroke-linejoin="round"/>`)
      + `<path d="M120 62C104 50 88 28 86-6C98 12 110 30 120 42C130 30 142 12 154-6C152 28 136 50 120 62Z" fill="#FFC93C" stroke="#E0A21C" stroke-width="2" stroke-linejoin="round"/>`
      + `<circle cx="120" cy="58" r="8" fill="#D93B40" stroke="#FFC93C" stroke-width="3"/>`,

    h2_afro: u => `<clipPath id="${u}a"><path clip-rule="evenodd" d="M0-70H240V200H0ZM183.6 92C180 66 148 58 120 66C92 58 60 66 56.4 92A64 58 0 1 0 183.6 92Z"/></clipPath>`
      + `<g clip-path="url(#${u}a)"><circle cx="120" cy="44" r="66" fill="#2E1D12"/>`
      + Array.from({ length: 16 }, (_, i) => { const a = i / 16 * Math.PI * 2; return `<circle cx="${r1(120 + 64 * Math.cos(a))}" cy="${r1(44 + 62 * Math.sin(a))}" r="19" fill="#2E1D12"/>`; }).join('')
      + Array.from({ length: 10 }, (_, i) => { const a = -2.9 + i * 0.36, rr = 34 + (i % 3) * 14; return `<path d="M${r1(120 + rr * Math.cos(a))} ${r1(44 + rr * Math.sin(a))}a5 5 0 1 1 8 4" fill="none" stroke="#5A3A22" stroke-width="3" stroke-linecap="round"/>`; }).join('')
      + `</g><g transform="rotate(40 184 -16)"><rect x="176" y="-36" width="16" height="20" rx="5" fill="#FF2D95"/><path d="M178-16V0M182-16V0M186-16V0M190-16V0" stroke="#FF2D95" stroke-width="2.4" stroke-linecap="round"/></g>`
      + `<g class="twinkle"><path d="${STAR}" transform="translate(54 -6) scale(.9)" fill="#FFD60A"/></g><g class="twinkle d2"><path d="${STAR}" transform="translate(200 58) scale(.7)" fill="#5EF2FF"/></g>`,

    h2_bunny: () => `<g transform="rotate(-10 98 46)"><ellipse cx="98" cy="8" rx="14" ry="38" fill="#fff" stroke="#E6D5DC" stroke-width="2"/><ellipse cx="98" cy="12" rx="6.5" ry="26" fill="#FFC2CF"/></g>`
      + `<g transform="rotate(16 142 46)"><ellipse cx="142" cy="12" rx="14" ry="34" fill="#fff" stroke="#E6D5DC" stroke-width="2"/><ellipse cx="142" cy="16" rx="6.5" ry="23" fill="#FFC2CF"/></g>`
      + band('#FF9EC4', 6),

    h2_unihorn: () => band('#B79CFF', 6)
      + `<path d="M109 46 120-16 131 46Z" fill="#FFD23F"/><path d="M111 38l18-7M113 26l14-6M115 14l10-4M117 3l6-2" stroke="#E0A21C" stroke-width="2.5" stroke-linecap="round"/>`
      + [[88, 47, '#FF7AB6'], [152, 47, '#5EC8FF']].map(f => `<g transform="translate(${f[0]} ${f[1]})"><path d="M-6 5q-9 3-12-3 7-3 12 3Z" fill="#4DBB8D"/>${[0, 72, 144, 216, 288].map(a => `<circle cy="-5" r="4.5" transform="rotate(${a})" fill="${f[2]}"/>`).join('')}<circle r="3.5" fill="#FFE27A"/></g>`).join('')
      + `<g class="twinkle"><path d="${STAR}" transform="translate(142 -8) scale(.8)" fill="#FFE27A"/></g>`,

    h2_antennae: () => band('#55B546', 6)
      + [-1, 1].map(s => { const x = v => (s > 0 ? 240 - v : v); return `<g class="wobble${s > 0 ? ' d2' : ''}"><path d="M${x(100)} 44q${-8 * s}-4 ${-3 * s}-9t${-3 * s}-9 ${-3 * s}-9 ${-3 * s}-9" fill="none" stroke="#55B546" stroke-width="4" stroke-linecap="round"/><circle cx="${x(88)}" cy="4" r="13" fill="#C6FF5A" opacity=".3"/><circle cx="${x(88)}" cy="4" r="8" fill="#B4F23A"/><circle cx="${x(85)}" cy="1" r="2.6" fill="#fff" opacity=".8"/></g>`; }).join(''),

    h2_froghat: () => mir(`<circle cx="90" cy="28" r="18" fill="#7BD66A"/>`)
      + `<path d="M58 80C54 14 186 14 182 80Q120 66 58 80Z" fill="#7BD66A"/><path d="M58 78Q120 64 182 78" fill="none" stroke="#55B546" stroke-width="8" stroke-linecap="round"/>`
      + mir(`<circle cx="90" cy="27" r="12" fill="#fff"/><circle cx="92" cy="29" r="6" fill="#2B2B33"/><circle cx="94" cy="26" r="2" fill="#fff"/><ellipse cx="78" cy="58" rx="8" ry="5" fill="#FF9BAA" opacity=".7"/>`)
      + `<path d="M104 52q16 12 32 0" fill="none" stroke="#2F7A2A" stroke-width="3.5" stroke-linecap="round"/>`,

    h2_mushroom: () => `<path d="M38 74C36 2 204 2 202 74Q120 58 38 74Z" fill="#E5383B"/><path d="M38 74Q120 58 202 74Q120 86 38 74Z" fill="#FFF1E0"/>`
      + `<path d="M70 72l-3 5M94 69l-2 7M120 68v8M146 69l2 7M170 72l3 5" stroke="#E8D3BC" stroke-width="2" stroke-linecap="round"/>`
      + [[82, 40, 9], [120, 32, 11], [158, 40, 9], [100, 56, 6], [140, 56, 6], [58, 60, 5], [182, 60, 5]].map(s => `<circle cx="${s[0]}" cy="${s[1]}" r="${s[2]}" fill="#fff"/>`).join(''),

    h2_pumpkin: () => `<path d="M118 14q-4-12 4-20l7 4q-6 5-3 16Z" fill="#5E8C31"/><path d="M126 2q14-14 28-4-12 12-28 4Z" fill="#7BC043"/><path d="M116 10q-14-8-8-16 6-4 8 2" fill="none" stroke="#5E8C31" stroke-width="2.5" stroke-linecap="round"/>`
      + [[74, 50, 20, 28, '#E8700C'], [166, 50, 20, 28, '#E8700C'], [96, 46, 24, 32, '#FF8A1F'], [144, 46, 24, 32, '#FF8A1F'], [120, 44, 26, 34, '#FF9A30']].map(l => `<ellipse cx="${l[0]}" cy="${l[1]}" rx="${l[2]}" ry="${l[3]}" fill="${l[4]}" stroke="#C95A08" stroke-width="2"/>`).join('')
      + `<g fill="#FFD23F" stroke="#B4560A" stroke-width="1.5" stroke-linejoin="round"><path d="M104 42l6-11 6 11ZM124 42l6-11 6 11Z"/><path d="M104 54q16 14 32 0-16 6-32 0Z"/></g>`,

    h2_witch: () => `<path d="M84 62C94 34 104 6 110-18C114-36 132-48 158-40C140-36 132-26 130-12C132 14 146 40 156 62Z" fill="#3A2A5C"/>`
      + `<path d="M93 38H145L150 50H88Z" fill="#8E44DD"/><rect x="110" y="37" width="18" height="14" rx="2" fill="none" stroke="#FFC93C" stroke-width="3"/>`
      + `<path d="M118 2a10 10 0 1 0 8 14 8 8 0 1 1-8-14Z" fill="#FFE27A"/>`
      + `<ellipse cx="120" cy="62" rx="80" ry="12" fill="#2A1E44"/><path d="M48 60q72 12 144 0" fill="none" stroke="#4A3870" stroke-width="2.5" stroke-linecap="round"/>`,

    h2_nemes: u => {
      const cloth = 'M120 26C88 26 64 36 58 62L36 124Q46 132 58 128L64 100C66 86 74 78 88 74L120 70Z';
      const lap = 'M52 104V170Q62.5 180 73 170V104Z';
      return `<clipPath id="${u}n">${flipP(cloth)}${flipP(lap)}</clipPath>`
        + `<g clip-path="url(#${u}n)"><rect x="30" y="20" width="180" height="164" fill="#FFC93C"/>${Array.from({ length: 20 }, (_, i) => `<rect x="30" y="${26 + i * 8}" width="180" height="4" fill="#2F5BD3"/>`).join('')}</g>`
        + mir(`<path d="M120 26C88 26 64 36 58 62L36 124Q46 132 58 128L64 100" fill="none" stroke="#B87D0A" stroke-width="2" stroke-linejoin="round"/><path d="${lap}" fill="none" stroke="#B87D0A" stroke-width="2"/><path d="M64 100C66 86 74 78 88 74L120 70" fill="none" stroke="#F0A21D" stroke-width="7" stroke-linecap="round"/>`)
        + `<path d="M114 72V60q0-10 6-10t6 10V72Z" fill="#FFC93C" stroke="#B87D0A" stroke-width="1.5"/><circle cx="120" cy="58" r="2.4" fill="#E5383B"/>`;
    },

    h2_jester: () => `<path d="M64 72C52 44 36 34 20 34C34 24 66 30 100 60Z" fill="#E5383B"/><path d="M176 72C188 44 204 34 220 34C206 24 174 30 140 60Z" fill="#7C5CFF"/><path d="M98 62C100 34 110 10 130-8C134 16 140 40 142 62Z" fill="#FFD60A"/>`
      + `<path d="M58 72Q120 52 182 72L184 84Q120 64 56 84Z" fill="#33333D"/>`
      + [[70, 74, '#FFD60A'], [95, 70, '#E5383B'], [120, 68, '#FFD60A'], [145, 70, '#7C5CFF'], [170, 74, '#FFD60A']].map(d => `<path d="M${d[0]} ${d[1] - 5}l5 5-5 5-5-5Z" fill="${d[2]}"/>`).join('')
      + [[20, 30], [220, 30], [130, -12]].map(b => `<g class="swing"><path d="M${b[0]} ${b[1] - 2}v4" stroke="#E0A21C" stroke-width="2.5" stroke-linecap="round"/>${bell(b[0], b[1] + 8)}</g>`).join(''),

    h2_spartan: () => `<path d="M72 42A48 60 0 0 1 168 42Z" fill="#D93B40"/>`
      + Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (1.1 + i * 0.1); return `<path d="M${r1(120 + 26 * Math.cos(a))} ${r1(42 + 34 * Math.sin(a))}L${r1(120 + 44 * Math.cos(a))} ${r1(42 + 56 * Math.sin(a))}" stroke="#A8222A" stroke-width="2.5" stroke-linecap="round"/>`; }).join('')
      + `<path d="M52 108C46-2 194-2 188 108L182 134Q172 142 162 134L164 104Q164 84 148 82H92Q76 84 76 104L78 134Q68 142 58 134Z" fill="#D9A441"/>`
      + `<path d="M76 94Q78 82 92 82H148Q162 82 164 94" fill="none" stroke="#B07D24" stroke-width="4" stroke-linecap="round"/><rect x="116" y="80" width="8" height="26" rx="3" fill="#C48F2E"/>`
      + `<path d="M68 64Q82 38 108 30" fill="none" stroke="#F2CD72" stroke-width="4" stroke-linecap="round"/><path d="M60 110l14 2M166 112l14-2" stroke="#B07D24" stroke-width="3" stroke-linecap="round"/>`,

    h2_tiara: () => `<path d="M72 66Q120 48 168 66L164 56Q150 52 144 42Q134 48 128 36L120 14 112 36Q106 48 96 42Q90 52 76 56Z" fill="#E8EEF6" stroke="#AEB4C2" stroke-width="2" stroke-linejoin="round"/>`
      + `<path d="${HEART}" transform="translate(120 36) scale(.42)" fill="#FF4F8B"/>`
      + `<circle cx="100" cy="51" r="4" fill="#5EC8FF"/><circle cx="140" cy="51" r="4" fill="#5EC8FF"/>`
      + `<g fill="#fff" stroke="#C9CED8" stroke-width="1"><circle cx="96" cy="41" r="3"/><circle cx="144" cy="41" r="3"/><circle cx="120" cy="13" r="3.5"/><circle cx="76" cy="55" r="2.5"/><circle cx="164" cy="55" r="2.5"/></g>`
      + `<g class="twinkle"><path d="${STAR}" transform="translate(140 22) scale(.6)" fill="#FFE27A"/></g>`,

    h2_laurel: () => {
      const P = t => [(1 - t) ** 2 * 58 + 2 * t * (1 - t) * 76 + t * t * 116, (1 - t) ** 2 * 80 + 2 * t * (1 - t) * 52 + t * t * 50];
      const A = t => Math.atan2(2 * (1 - t) * (52 - 80) + 2 * t * (50 - 52), 2 * (1 - t) * (76 - 58) + 2 * t * (116 - 76)) * 180 / Math.PI;
      const leaf = (t, d, col) => { const p = P(t); return `<path d="M0 0q8-5.5 16 0-8 5.5-16 0Z" transform="translate(${r1(p[0])} ${r1(p[1])}) rotate(${r1(A(t) + d)})" fill="${col}"/>`; };
      let s = `<path d="M58 80Q76 52 116 50" fill="none" stroke="#3F7F2E" stroke-width="3" stroke-linecap="round"/>`;
      [0.06, 0.26, 0.46, 0.66, 0.84].forEach((t, i) => { s += leaf(t, -38, i % 2 ? '#6FBF4F' : '#4E9A3A') + leaf(t + 0.08, 34, i % 2 ? '#4E9A3A' : '#6FBF4F'); });
      return mir(s) + `<circle cx="116" cy="52" r="3.5" fill="#E5383B"/><circle cx="124" cy="52" r="3.5" fill="#E5383B"/>`;
    },

    h2_foxears: () => mir(`<path d="M72 58 74 6 112 42Z" fill="#FF8A3D"/><path d="M74 6 73.4 21.6 85.4 16.8Z" fill="#4A2A14"/><path d="M80 50 81 26 100 42Z" fill="#FFF1E0"/>`) + band('#C95A12', 5),

    h2_dinohood: () => {
      const pt = (a, k) => `${r1(120 + 54 * k * Math.cos(a))} ${r1(112 + 48 * k * Math.sin(a))}`;
      return `<path d="M90 44 98 12 110 34 120 0 130 34 142 12 150 44Z" fill="#FFB020" stroke="#E08600" stroke-width="2" stroke-linejoin="round"/>`
        + `<path fill-rule="evenodd" d="${E(120, 94, 72, 66)}${E(120, 112, 54, 48)}" fill="#5CC46B" stroke="#3E9A4E" stroke-width="2.5"/>`
        + `<g fill="#7FD68C"><circle cx="57" cy="104" r="5"/><circle cx="182" cy="100" r="5"/><circle cx="74" cy="64" r="4"/><circle cx="166" cy="60" r="5"/><circle cx="64" cy="130" r="3.5"/></g>`
        + `<ellipse cx="120" cy="112" rx="54" ry="48" fill="none" stroke="#3E9A4E" stroke-width="4"/>`
        + Array.from({ length: 7 }, (_, i) => { const a = (200 + i * 23.3) * Math.PI / 180, b = 0.09; return `<path d="M${pt(a - b, 1.02)}L${pt(a, 0.8)}L${pt(a + b, 1.02)}Z" fill="#fff"/>`; }).join('');
    },

    h2_shark: () => `<path d="M108 30C116 6 132-10 152-14C142 0 140 14 144 32Z" fill="#5F7FA6"/>`
      + `<path d="M54 84C48 10 192 10 186 84Q120 70 54 84Z" fill="#7D9BBF"/>`
      + `<path d="M56 74Q120 58 184 74L186 84Q120 70 54 84Z" fill="#7A2E3A"/>`
      + Array.from({ length: 9 }, (_, i) => { const t = 0.1 + i * 0.1, x = r1(56 + 128 * t), y = r1(74 - 32 * t * (1 - t)); return `<path d="M${r1(x - 5)} ${r1(y - 1)}L${x} ${r1(y + 8)}L${r1(x + 5)} ${r1(y - 1)}Z" fill="#fff"/>`; }).join('')
      + mir(`<circle cx="72" cy="52" r="5.5" fill="#1E1E24"/><circle cx="73.5" cy="50.5" r="1.8" fill="#fff"/><path d="M62 58q-3 5 0 10M68 60q-3 5 0 10" fill="none" stroke="#5F7FA6" stroke-width="2.5" stroke-linecap="round"/>`),

    h2_daisies: () => `<path d="M58 74Q120 40 182 74" fill="none" stroke="#4DBB8D" stroke-width="5" stroke-linecap="round"/>`
      + [0.09, 0.26, 0.42, 0.58, 0.74, 0.91].map((t, i) => { const x = 58 + 124 * t, y = 74 - 68 * t * (1 - t); return `<path d="M0 0q6-6 12 0-6 5-12 0Z" transform="translate(${r1(x)} ${r1(y)}) rotate(${i % 2 ? 150 : -40})" fill="#4DBB8D"/>`; }).join('')
      + Array.from({ length: 7 }, (_, i) => { const t = i / 6, x = 58 + 124 * t, y = 74 - 68 * t * (1 - t), k = i % 2 ? 0.8 : 1; const d = 'M0-7V7M-7 0H7M-5-5 5 5M-5 5 5-5'; return `<g transform="translate(${r1(x)} ${r1(y)}) scale(${k})"><path d="${d}" stroke="#C9CED8" stroke-width="7.5" stroke-linecap="round"/><path d="${d}" stroke="#fff" stroke-width="5.5" stroke-linecap="round"/><circle r="4" fill="#FFD23F"/></g>`; }).join(''),

    h2_boppers: () => band('#2B2B33', 5)
      + [[100, 1, '#FFD60A', '#E09B00'], [140, -1, '#FF7AB6', '#E13D8A']].map(b => {
        const [x0, dir, col, edge] = b;
        const pts = Array.from({ length: 8 }, (_, i) => `${r1(x0 - dir * i * 1.5 + (i && i < 7 ? (i % 2 ? 5 : -5) : 0))} ${44 - i * 5}`);
        return `<g class="wobble${dir < 0 ? ' d2' : ''}"><path d="M${pts.join('L')}" fill="none" stroke="#AEB4C2" stroke-width="2.5" stroke-linejoin="round"/><path d="${STAR}" transform="translate(${x0 - dir * 11} 2) scale(2.3)" fill="${col}" stroke="${edge}" stroke-width="1" stroke-linejoin="round"/></g>`;
      }).join('')
      + `<circle class="twinkle d2" cx="70" cy="10" r="2.5" fill="#FFE27A"/><circle class="twinkle d3" cx="170" cy="12" r="2.5" fill="#FFB3D1"/>`,

    h2_rainbowhat: u => `<clipPath id="${u}r"><path d="M60 72C58 12 182 12 180 72Z"/></clipPath><g clip-path="url(#${u}r)">${['#FF453A', '#FF9F0A', '#FFD60A', '#30D158', '#3D7BFF', '#AF52DE'].map((col, i) => `<circle cx="120" cy="78" r="${64 - i * 8}" fill="${col}"/>`).join('')}</g>`
      + `<rect x="56" y="60" width="128" height="20" rx="10" fill="#fff" stroke="#E4E7EE" stroke-width="2"/><path d="M78 64v12M99 63v14M120 63v14M141 63v14M162 64v12" stroke="#E4E7EE" stroke-width="3" stroke-linecap="round"/>`
      + `<g fill="#E4E7EE"><circle cx="107" cy="17" r="11"/><circle cx="133" cy="17" r="11"/><circle cx="120" cy="10" r="14"/></g><g fill="#fff"><circle cx="107" cy="17" r="9"/><circle cx="133" cy="17" r="9"/><circle cx="120" cy="10" r="12"/></g>`,

    h2_icecream: () => `<rect x="138" y="-8" width="8" height="28" rx="2" fill="#E8B168" transform="rotate(24 142 6)"/>`
      + `<path d="M58 74C56 16 184 16 182 74Z" fill="#8D5A3B"/><path d="M76 46Q88 30 108 26" fill="none" stroke="#B07A55" stroke-width="5" stroke-linecap="round"/>`
      + [[64, 12], [80, 6], [96, 8], [113, 4], [130, 8], [148, 5], [164, 9], [177, 13]].map(d => `<rect x="${d[0] - 6}" y="62" width="12" height="${14 + d[1]}" rx="6" fill="#8D5A3B"/>`).join('')
      + `<circle cx="120" cy="24" r="24" fill="#FFC2D4"/>` + [[106, 10], [120, 14], [134, 8]].map(d => `<rect x="${d[0] - 4.5}" y="38" width="9" height="${d[1]}" rx="4.5" fill="#FFC2D4"/>`).join('')
      + [[76, 52, '#FF453A', 30], [92, 42, '#FFD60A', -20], [150, 42, '#3D7BFF', 25], [166, 54, '#FF7AB6', -35], [84, 64, '#7C5CFF', 10], [156, 64, '#FFD60A', -10], [112, 18, '#fff', 40], [128, 28, '#FF7AB6', -30], [110, 32, '#5EC8FF', 15]].map(sprinkle).join('')
      + `<path d="M122-8q2-10 10-14" fill="none" stroke="#5E8C31" stroke-width="2.5" stroke-linecap="round"/><circle cx="121" cy="-2" r="8" fill="#E5383B"/><circle cx="118" cy="-5" r="2.4" fill="#fff" opacity=".7"/>`,

    h2_burger: () => `<rect x="58" y="66" width="124" height="14" rx="7" fill="#6B3E1E"/>`
      + `<path d="M60 60H180V68H168L162 80 156 68H96L89 81 82 68H60Z" fill="#FFC93C"/>`
      + `<rect x="62" y="55" width="116" height="9" rx="4.5" fill="#E5383B"/>`
      + `<path d="M56 50H184V57${'q-4 6-8 0'.repeat(16)}Z" fill="#7BC043"/>`
      + `<path d="M58 54C58 0 182 0 182 54Q120 58 58 54Z" fill="#E8A54B"/><path d="M76 30Q92 12 118 8" fill="none" stroke="#F6C987" stroke-width="5" stroke-linecap="round"/>`
      + [[96, 24, -20], [116, 16, 10], [138, 22, 30], [104, 38, -10], [130, 36, 15], [154, 34, 40], [84, 42, -30], [158, 18, 20]].map(s => `<ellipse cx="${s[0]}" cy="${s[1]}" rx="3.2" ry="1.8" transform="rotate(${s[2]} ${s[0]} ${s[1]})" fill="#FFF4D6"/>`).join(''),

    h2_raincloud: () => [[[92, 28], [128, 30], [160, 26]], [[110, 32], [146, 28]]].map((g, k) => `<g class="rain${k ? ' d2' : ''}" fill="#5EC8FF">${g.map(p => `<path d="M${p[0]} ${p[1] - 7}q6 8 0 12-6-4 0-12Z"/>`).join('')}</g>`).join('')
      + `<g class="floaty"><g fill="#8E9DB5"><circle cx="94" cy="-2" r="20"/><circle cx="124" cy="-14" r="25"/><circle cx="154" cy="-2" r="19"/><rect x="74" y="-4" width="100" height="24" rx="12"/></g>`
      + `<path d="M106-18a18 18 0 0 1 26-10" fill="none" stroke="#B4C0D2" stroke-width="5" stroke-linecap="round"/><path d="M106 6q5 4 10 0M132 6q5 4 10 0" fill="none" stroke="#4A5870" stroke-width="3" stroke-linecap="round"/>`
      + `<path class="pulse" d="M174 16l-7 11h6l-5 10 12-14h-6l5-7Z" fill="#FFD60A" stroke="#E09B00" stroke-width="1" stroke-linejoin="round"/></g>`,

    h2_firecrown: () => `<g class="flicker">`
      + [[80, 30], [100, 46], [120, 60], [140, 46], [160, 30]].map(f => {
        const [x, h] = f, b = 54;
        const fl = (w, hh, col) => `<path d="M${r1(x - w)} ${b}C${r1(x - w - 2)} ${r1(b - hh * 0.45)} ${r1(x - w * 0.3)} ${r1(b - hh * 0.6)} ${x} ${r1(b - hh)}C${r1(x + w * 0.4)} ${r1(b - hh * 0.55)} ${r1(x + w + 2)} ${r1(b - hh * 0.4)} ${r1(x + w)} ${b}Z" fill="${col}"/>`;
        return `<g class="flame" style="transform-origin:${x}px ${b}px">${fl(12, h, '#FF5A1F')}${fl(8, h * 0.7, '#FF9F0A')}${fl(4.5, h * 0.42, '#FFE27A')}</g>`;
      }).join('')
      + `</g><path d="M72 50Q120 40 168 50V64Q120 54 72 64Z" fill="#FFC93C" stroke="#E0A21C" stroke-width="2" stroke-linejoin="round"/>`
      + `<circle cx="120" cy="52" r="5" fill="#FF453A"/><circle cx="96" cy="54" r="3.5" fill="#FF9F0A"/><circle cx="144" cy="54" r="3.5" fill="#FF9F0A"/>`,

    h2_icecrown: () => [[80, 24], [100, 38], [120, 56], [140, 38], [160, 24]].map(s => {
      const [x, h] = s, top = 52 - h, sh = r1(52 - h * 0.4);
      return `<path d="M${x} ${top}L${x - 7} ${sh}L${x - 6} 58H${x}Z" fill="#E3F6FF"/><path d="M${x} ${top}L${x + 7} ${sh}L${x + 6} 58H${x}Z" fill="#9BD8F5"/><path d="M${x} ${top}L${x - 7} ${sh}L${x - 6} 58H${x + 6}L${x + 7} ${sh}Z" fill="none" stroke="#6CB8E0" stroke-width="1.5" stroke-linejoin="round"/>`;
    }).join('')
      + `<path d="M70 52Q120 42 170 52V64Q120 54 70 64Z" fill="#BDE7FA" stroke="#7CC4EA" stroke-width="2" stroke-linejoin="round"/>`
      + [[86, 60], [104, 58], [136, 58], [154, 60]].map(d => `<path d="M${d[0] - 3} ${d[1]}l3 8 3-8Z" fill="#BDE7FA"/>`).join('')
      + `<circle cx="120" cy="54" r="6" fill="#fff" stroke="#7CC4EA" stroke-width="1.5"/><path d="M120 49v10M115.7 51.5l8.6 5M115.7 56.5l8.6-5" stroke="#7CC4EA" stroke-width="1.5" stroke-linecap="round"/>`
      + [[100, 8, .6, ''], [146, 2, .5, ' d2'], [170, 26, .5, ' d3']].map(s => `<g class="twinkle${s[3]}"><path d="${STAR}" transform="translate(${s[0]} ${s[1]}) scale(${s[2]})" fill="#fff" stroke="#9BD8F5" stroke-width="1.5"/></g>`).join(''),

    h2_gladiator: () => mir(`<g transform="rotate(-22 72 54)"><ellipse cx="72" cy="20" rx="8" ry="32" fill="#E5383B"/><path d="M72 54V-8M72 40l-6-6M72 28l-6-6M72 16l-6-6M72 4l-5-5M72 40l6-6M72 28l6-6M72 16l6-6M72 4l5-5" fill="none" stroke="#FF8A80" stroke-width="1.6" stroke-linecap="round"/></g>`)
      + `<path d="M106 32C102 6 118-16 148-20C140-8 140 6 142 32Z" fill="#FFC93C" stroke="#E0A21C" stroke-width="2" stroke-linejoin="round"/><path d="M114 28C112 10 122-4 138-10M124 28C124 14 130 2 140-4" fill="none" stroke="#E0A21C" stroke-width="2" stroke-linecap="round"/>`
      + `<path d="M64 72C62 14 178 14 176 72Z" fill="#B7C1D1"/><path d="M78 52Q86 32 108 26" fill="none" stroke="#E8EEF6" stroke-width="4" stroke-linecap="round"/><path d="M66 62Q120 50 174 62" fill="none" stroke="#FFC93C" stroke-width="5"/>`
      + `<g fill="#E8EEF6"><circle cx="90" cy="59" r="2.5"/><circle cx="120" cy="56" r="2.5"/><circle cx="150" cy="59" r="2.5"/></g>`
      + `<path d="M34 72Q120 56 206 72Q208 82 198 84Q120 70 42 84Q32 82 34 72Z" fill="#8C9AB3" stroke="#FFC93C" stroke-width="2.5" stroke-linejoin="round"/>`,

    h2_ranger: () => `<path d="M50 104C44 0 196 0 190 104L186 134Q176 146 164 140L162 114 174 80 120 90 66 80 78 114 76 140Q64 146 54 134Z" fill="#E0245E"/>`
      + `<path d="M113 27H127V88L120 90 113 88Z" fill="#fff"/><path d="M70 50Q80 30 104 24" fill="none" stroke="#FF6E98" stroke-width="5" stroke-linecap="round"/>`
      + `<path d="M66 80 120 90 174 80 162 114Q120 106 78 114Z" fill="#1E1E2E" fill-opacity=".38" stroke="#1E1E24" stroke-width="4" stroke-linejoin="round"/>`
      + `<path d="M76 86l16 3" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".55"/>`
      + mir(`<circle cx="50" cy="100" r="11" fill="#C9CED8" stroke="#8C9AB3" stroke-width="2"/><circle class="blink-led" cx="50" cy="100" r="4" fill="#5EF2FF"/>`),

    h2_ghosthood: () => {
      const d = `M50 96C50 8 190 8 190 96V146${'q-10 12-20 0'.repeat(7)}Z`;
      return `<path d="${d}" fill="none" stroke="#CFC6FF" stroke-width="10" opacity=".35"/>`
        + `<g class="sway" style="transform-origin:186px 74px"><path d="M186 72c14 2 20 12 32 8M186 76c10 12 10 26 24 32" fill="none" stroke="#E2DCFF" stroke-width="8" stroke-linecap="round"/></g>`
        + `<path fill-rule="evenodd" d="${d}M84 84H156A16 16 0 0 1 156 116H84A16 16 0 0 1 84 84Z" fill="#F1EEFF" stroke="#C9C2F0" stroke-width="2.5"/>`
        + `<circle cx="186" cy="74" r="7" fill="#E2DCFF" stroke="#C9C2F0" stroke-width="2"/>`
        + `<path d="M112 62v-8a8 8 0 0 1 16 0v8l-4-3-4 3-4-3-4 3Z" fill="#B7AEE8"/><circle cx="117" cy="55" r="1.4" fill="#F1EEFF"/><circle cx="123" cy="55" r="1.4" fill="#F1EEFF"/>`
        + `<path d="M86 132q34 10 68 0" fill="none" stroke="#D8D2F7" stroke-width="2.5" stroke-linecap="round"/>`;
    },

    h2_cathood: () => mir(`<path d="M56 70 62 6 110 36Z" fill="#C9B6F2"/><path d="M66 56 69 22 96 40Z" fill="#FF9EC4"/>`)
      + `<path fill-rule="evenodd" d="${E(120, 94, 72, 64)}${E(120, 110, 54, 46)}" fill="#C9B6F2"/>`
      + `<ellipse cx="120" cy="110" rx="54" ry="46" fill="none" stroke="#B39DE6" stroke-width="5"/>`
      + mir(`<path d="M100 154q-4 12 0 22" fill="none" stroke="#9C84D8" stroke-width="2.5" stroke-linecap="round"/><circle cx="100" cy="180" r="5" fill="#FF9EC4"/>`),

    h2_turban: u => {
      const t = 'M56 80C42 30 76 4 120 4S198 30 184 80Q120 66 56 80Z';
      return `<clipPath id="${u}t"><path d="${t}"/></clipPath><path d="${t}" fill="#1FA9A0"/>`
        + `<g clip-path="url(#${u}t)" fill="none" stroke-linecap="round"><path d="M50 60Q96 22 160 14M58 80Q110 40 192 40M80 86Q130 60 196 64" stroke="#49C9BF" stroke-width="7"/><path d="M50 68Q98 30 166 22M62 88Q114 50 196 50" stroke="#158A82" stroke-width="2.5"/></g>`
        + `<path d="M120 50C116 18 126-8 148-26C152-4 142 24 124 50Z" fill="#FF7AB6"/><path d="M121 46C124 16 132-4 145-20" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>`
        + `<circle cx="120" cy="56" r="11" fill="#FFC93C" stroke="#E0A21C" stroke-width="2"/><path d="M120 47q8 9 0 18-8-9 0-18Z" fill="#E5383B"/><circle cx="120" cy="71" r="3.5" fill="#fff" stroke="#E4E7EE" stroke-width="1"/>`;
    },

    h2_donut: () => `<g class="floaty">`
      + `<path fill-rule="evenodd" d="${E(120, 14, 40, 12)}${E(120, 14, 13, 4)}" fill="#E8B168"/>`
      + `<path fill-rule="evenodd" d="${E(120, 12, 36, 9.5)}${E(120, 13.5, 16, 5.5)}" fill="#FF8FC0"/>`
      + `<g fill="#FF8FC0"><circle cx="98" cy="19.5" r="3.5"/><circle cx="110" cy="21" r="3"/><circle cx="132" cy="21" r="3.5"/><circle cx="146" cy="19" r="3"/></g>`
      + [[90, 10, '#FFD60A', 20], [99, 17, '#5EC8FF', -30], [108, 5, '#fff', 40], [132, 5, '#30D158', -20], [143, 9, '#FFD60A', 30], [150, 14, '#fff', -50], [140, 18, '#7C5CFF', 10], [96, 6, '#7C5CFF', -40]].map(sprinkle).join('')
      + `</g>`,

    h2_reindeer: () => {
      const ant = `<path d="M94 46C88 30 82 20 78 4M86 30 68 24M82 18 92 6" fill="none" stroke="#9A6A3C" stroke-width="7" stroke-linecap="round"/>`;
      const L = [[79, 6], [69, 24], [91, 8], [89, 36], [83, 20]];
      const cols = ['#FF453A', '#FFD60A', '#30D158', '#5EC8FF', '#FF7AB6'];
      const lights = side => L.map((p, i) => `<circle class="twinkle${['', ' d2', ' d3'][(i + (side > 0 ? 1 : 0)) % 3]}" cx="${side > 0 ? 240 - p[0] : p[0]}" cy="${p[1]}" r="3.8" fill="${cols[(i + (side > 0 ? 2 : 0)) % 5]}"/>`).join('');
      return band('#6B3E1E', 5) + mir(ant) + lights(-1) + lights(1);
    },

    h2_elf: (u, c) => {
      const st = c.line ? ` stroke="${c.line}" stroke-width="2"` : '';
      return mir(`<path d="M62 86C48 76 38 64 28 52C36 74 44 98 60 110Z" fill="${c.body}"${st}/><path d="M58 92C50 84 44 76 38 68C44 82 48 94 58 102Z" fill="#FFC2CF" opacity=".55"/>`)
        + `<path d="M64 64C70 18 112-8 152-6C180-4 198 14 202 34C188 20 170 18 160 26C170 36 176 50 176 64Z" fill="#30B158"/>`
        + `<path d="M84 40Q112 12 150 8" fill="none" stroke="#5FD07D" stroke-width="4" stroke-linecap="round" opacity=".7"/>`
        + `<path d="M56 54Q120 44 184 54V68${Array.from({ length: 8 }, (_, i) => `L${176 - i * 16} 78L${168 - i * 16} 68`).join('')}Z" fill="#E5383B"/>`
        + `<g class="swing"><path d="M202 33v4" stroke="#E0A21C" stroke-width="2.5" stroke-linecap="round"/>${bell(202, 42)}</g>`;
    },

    h2_foil: () => {
      const P = [[62, 74], [63, 54], [72, 36], [90, 20], [112, 10], [134, 12], [154, 22], [168, 36], [177, 54], [178, 74], [166, 78], [154, 73], [142, 78], [130, 73], [118, 78], [106, 73], [94, 78], [82, 73], [70, 78]];
      const tones = ['#E8EEF6', '#B7C1D1', '#DCE3EE', '#C9CED8'];
      return P.map((p, i) => { const q = P[(i + 1) % P.length]; return `<path d="M118 46L${p[0]} ${p[1]}L${q[0]} ${q[1]}Z" fill="${tones[i % 4]}"/>`; }).join('')
        + `<path d="M${P.map(p => p.join(' ')).join('L')}Z" fill="none" stroke="#8C9AB3" stroke-width="2" stroke-linejoin="round"/>`
        + `<g class="twinkle"><path d="M152 0q8-6 16 0M148-8q12-10 24 0" fill="none" stroke="#5EF2FF" stroke-width="2.5" stroke-linecap="round"/></g>`
        + `<g class="twinkle d2"><path d="${STAR}" transform="translate(92 32) scale(.5)" fill="#fff"/></g>`;
    },

    h2_wingedhelm: () => mir(`<g class="flap" style="transform-origin:66px 56px"><path d="M66 58C48 30 30 20 6 22c10 4 12 10 10 16-8 0-12 4-12 10 10-2 16 2 16 8-6 2-8 8-6 12 12-4 24-2 30 4 8-4 16-10 22-20Z" fill="#fff" stroke="#C9CED8" stroke-width="2.5" stroke-linejoin="round"/><path d="M58 48C46 36 32 30 18 30M56 56C44 48 30 46 18 48M54 62C44 60 34 60 24 64" fill="none" stroke="#E4E7EE" stroke-width="2" stroke-linecap="round"/></g>`)
      + `<path d="M60 76C58 14 182 14 180 76Z" fill="#FFC93C"/><path d="M76 52Q84 32 106 26" fill="none" stroke="#FFE7A0" stroke-width="4" stroke-linecap="round"/><path d="M120 24V60" stroke="#E0A21C" stroke-width="5" stroke-linecap="round"/>`
      + `<path d="M58 64Q120 52 182 64V77Q120 66 58 77Z" fill="#E0A21C"/><path d="M120 58l6 7-6 7-6-7Z" fill="#3D7BFF" stroke="#fff" stroke-width="1.5"/>`,

    h2_candycrown: () => `<path d="M120 50V14" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cx="120" cy="6" r="13" fill="#FF5CA8"/><path d="M111 6a9 9 0 1 0 9-9a5 5 0 1 0 0 10" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`
      + [[94, 1], [146, -1]].map(k => { const d = `M${k[0]} 52V28a8 8 0 0 ${k[1] > 0 ? 1 : 0} ${16 * k[1]} 0v4`; return `<path d="${d}" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#E5383B" stroke-width="6" stroke-dasharray="4 4"/>`; }).join('')
      + [[76, '#30D158'], [164, '#FFD60A']].map(g => `<path d="M${g[0] - 11} 54Q${g[0] - 11} 32 ${g[0]} 32T${g[0] + 11} 54Z" fill="${g[1]}"/><g fill="#fff" opacity=".8"><circle cx="${g[0] - 4}" cy="42" r="1.4"/><circle cx="${g[0] + 3}" cy="38" r="1.4"/><circle cx="${g[0] + 4}" cy="47" r="1.4"/></g>`).join('')
      + `<path d="M70 50Q120 40 170 50V64Q120 54 70 64Z" fill="#FF9EC4" stroke="#F06AA0" stroke-width="2" stroke-linejoin="round"/>`
      + [[84, 56, '#fff', 30], [100, 52, '#FFD60A', -20], [120, 50, '#30D158', 0], [140, 52, '#5EC8FF', 20], [156, 56, '#fff', -30]].map(sprinkle).join(''),
  });
})();

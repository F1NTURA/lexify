/* =====================================================================
   Studiare — пакет zg: «Гараж» — машины и тюнинг (графика и каталог)
   window.GARAGE = { CARS, TUNE, carSVG }
     CARS  — 20 машин (вид сбоку, мордой вправо);
     TUNE  — детали тюнинга по группам: paint, tint, rims, spoiler, kit, neon;
     carSVG(id, tune, o) — SVG 240×110, земля на y=100.
   Группы в SVG: car-body (кузов), car-wheel (каждое колесо), car-glass (стёкла).
   Логика гаража и аукциона — в src/feat/garage.js.
   ===================================================================== */
(() => {
  'use strict';

  const r1 = v => Math.round(v * 10) / 10;
  let UID = 0;
  const GROUND = 100;

  /* затемнить / осветлить цвет #RRGGBB (k < 0 — темнее) */
  const shade = (hex, k) => {
    const n = parseInt(hex.slice(1), 16);
    const ch = s => {
      const v = (n >> s) & 255;
      return Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)));
    };
    return '#' + [16, 8, 0].map(ch).map(v => v.toString(16).padStart(2, '0')).join('');
  };

  /* многоугольник со скруглёнными углами: точки [x, y, радиус] */
  const roundPoly = pts => {
    const n = pts.length;
    const cut = (a, b, r) => {
      const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
      const t = Math.min(r || 0, len / 2) / len;
      return [r1(a[0] + dx * t), r1(a[1] + dy * t)];
    };
    let d = '';
    pts.forEach((p, i) => {
      const prev = pts[(i + n - 1) % n], next = pts[(i + 1) % n];
      const a = cut(p, prev, p[2]), b = cut(p, next, p[2]);
      d += (i ? 'L' : 'M') + a[0] + ' ' + a[1] + 'Q' + p[0] + ' ' + p[1] + ' ' + b[0] + ' ' + b[1];
    });
    return d + 'Z';
  };

  /* звёздочка-фигурка на капоте */
  const STAR_PATH = 'M0-7 2.1-2.2 7-2.2 3-0.8 4.3 5.6 0 2.5-4.3 5.6-3-0.8-7-2.2-2.1-2.2Z';

  /* ---------- машины ----------
     body — контур кузова [x, y, r]; glass — окна; bp — стойки между окнами (x);
     head / tail — фара и фонарь; sp — точка крепления спойлера [x, y, высота стойки 0..1];
     roof — [x0, x1, y] крыша (для багажника), hood — [[x0,y0],[x1,y1]] линия капота;
     door — линии дверей (x); ex — свои детали. */
  const C = [
    { id: 'zg_bee', name: 'Пчёлка', cls: 'хэтчбек', base: 1200, rar: 'c', col: '#FFC93C',
      wheels: [[68, 87, 13], [168, 87, 13]], exhaust: [40, 93],
      body: [[40, 92, 5], [38, 64, 6], [50, 38, 10], [118, 36, 10], [142, 58, 8], [190, 62, 10], [201, 74, 5], [200, 92, 5]],
      glass: [[53, 59, 3], [60, 42, 4], [115, 41, 4], [135, 59, 3]], bp: [96], door: [98, 140],
      head: [195, 67], tail: [40, 66], sp: [52, 38, 0.3], roof: [60, 112, 36], hood: [[142, 58], [192, 62]] },

    { id: 'zg_drop', name: 'Капля', cls: 'мини', base: 800, rar: 'c', col: '#7ED3C9',
      wheels: [[80, 88, 12], [150, 88, 12]], exhaust: [62, 93],
      body: [[62, 92, 5], [57, 70, 8], [66, 40, 14], [118, 36, 14], [146, 56, 8], [170, 64, 8], [173, 92, 5]],
      glass: [[67, 59, 4], [75, 43, 6], [116, 41, 6], [136, 59, 3]], bp: [99], door: [100, 140],
      head: [166, 68], tail: [60, 70], sp: [68, 39, 0.3], roof: [74, 114, 36], hood: [[146, 57], [168, 63]] },

    { id: 'zg_sedan', name: 'Комфорт 300', cls: 'седан', base: 2500, rar: 'c', col: '#3D7BFF',
      wheels: [[64, 87, 13], [174, 87, 13]], exhaust: [30, 92],
      body: [[28, 90, 5], [27, 66, 5], [56, 62, 8], [80, 40, 10], [136, 38, 10], [156, 58, 8], [204, 63, 8], [212, 76, 5], [212, 90, 5]],
      glass: [[66, 60, 3], [83, 43, 4], [133, 42, 4], [149, 59, 3]], bp: [108], door: [109, 152],
      head: [207, 68], tail: [29, 69], sp: [30, 64, 1], roof: [86, 132, 38], hood: [[156, 58], [206, 63]] },

    { id: 'zg_wagon', name: 'Дачник', cls: 'универсал', base: 2200, rar: 'c', col: '#4CAF7A',
      wheels: [[62, 87, 13], [172, 87, 13]], exhaust: [30, 92],
      body: [[26, 90, 5], [26, 62, 6], [34, 39, 8], [134, 38, 10], [154, 58, 8], [202, 63, 8], [210, 76, 5], [210, 90, 5]],
      glass: [[34, 59, 3], [39, 43, 4], [131, 42, 4], [147, 59, 3]], bp: [72, 105], door: [106, 150],
      head: [205, 68], tail: [28, 66], sp: [34, 39, 0.3], roof: [42, 126, 38], hood: [[154, 58], [204, 63]],
      ex: c => `<path d="M40 35.5H128" stroke="#3A3F4B" stroke-width="2.4" stroke-linecap="round"/><path d="M48 36.5v2M120 36.5v2" stroke="#3A3F4B" stroke-width="2"/>` },

    { id: 'zg_family', name: 'Семейка', cls: 'минивэн', base: 3000, rar: 'c', col: '#A78BFA',
      wheels: [[64, 86, 14], [170, 86, 14]], exhaust: [30, 92],
      body: [[26, 90, 6], [26, 40, 10], [36, 26, 10], [140, 26, 12], [172, 52, 8], [206, 59, 8], [212, 74, 5], [212, 90, 6]],
      glass: [[32, 52, 4], [37, 31, 5], [137, 31, 5], [163, 53, 3]], bp: [70, 110], door: [111, 166],
      head: [207, 64], tail: [28, 46], sp: [36, 26, 0.25], roof: [44, 134, 26], hood: [[172, 52], [208, 59]],
      ex: c => `<path d="M72 58H108" stroke="${c.dark}" stroke-width="1.2" opacity=".6"/><path d="M71 56v28" stroke="${c.dark}" stroke-width="1" opacity=".5"/>` },

    { id: 'zg_van', name: 'Доставкин', cls: 'фургон', base: 2800, rar: 'c', col: '#F2F2F2',
      wheels: [[58, 85, 15], [176, 85, 15]], exhaust: [24, 92],
      body: [[20, 90, 5], [20, 24, 6], [148, 22, 8], [166, 28, 6], [186, 52, 6], [212, 57, 8], [218, 70, 5], [218, 90, 5]],
      glass: [[150, 28, 3], [163, 30, 3], [178, 51, 3], [150, 51, 3]], bp: [], door: [146, 188],
      head: [213, 62], tail: [22, 50], sp: [22, 24, 0.2], roof: [30, 140, 22], hood: [[186, 52], [214, 57]],
      ex: c => `<path d="M30 52H136" stroke="${c.dark}" stroke-width="1" opacity=".35"/><path d="M90 26V86" stroke="${c.dark}" stroke-width="1" opacity=".35"/>`
        + `<rect x="98" y="62" width="10" height="3" rx="1.5" fill="${c.dark}" opacity=".6"/>`
        + `<g transform="translate(56 38)"><rect x="-14" y="-6" width="28" height="13" rx="3" fill="#FF9F0A"/><path d="M-6-1h12M-6 3h8" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></g>` },

    { id: 'zg_ranch', name: 'Ранчо', cls: 'пикап', base: 6000, rar: 'r', col: '#C97B2C',
      wheels: [[60, 84, 16], [174, 84, 16]], exhaust: [24, 90],
      body: [[20, 88, 5], [20, 56, 4], [98, 56, 3], [101, 36, 8], [140, 34, 8], [160, 54, 8], [210, 59, 8], [218, 72, 5], [218, 88, 5]],
      glass: [[105, 55, 3], [107, 39, 4], [137, 38, 4], [153, 55, 3]], bp: [], door: [102, 156],
      head: [213, 64], tail: [22, 62], sp: [22, 56, 0.6], roof: [106, 136, 34], hood: [[160, 54], [212, 59]],
      ex: c => `<path d="M24 59.5H96" stroke="${c.dark}" stroke-width="2" opacity=".55"/><path d="M98 57V86" stroke="${c.dark}" stroke-width="1.4" opacity=".5"/>`
        + `<rect x="34" y="47" width="22" height="9" rx="2" fill="#8E5528"/><path d="M34 51.5h22" stroke="#6B3A1C" stroke-width="1"/>` },

    { id: 'zg_bear', name: 'Медведь 4х4', cls: 'внедорожник', base: 9000, rar: 'r', col: '#6B8E4E',
      wheels: [[62, 83, 17], [176, 83, 17]], exhaust: [26, 90],
      body: [[22, 88, 6], [22, 40, 8], [30, 28, 8], [142, 26, 10], [162, 48, 6], [208, 52, 8], [216, 66, 6], [216, 88, 6]],
      glass: [[30, 47, 3], [34, 32, 4], [139, 31, 4], [156, 48, 3]], bp: [72, 108], door: [109, 160],
      head: [211, 57], tail: [24, 46], sp: [30, 28, 0.25], roof: [38, 136, 26], hood: [[162, 48], [210, 52]],
      ex: c => `<rect x="18" y="56" width="6" height="12" rx="2" fill="#2A2B31"/><circle cx="17" cy="62" r="12" fill="#2A2B31"/><circle cx="17" cy="62" r="6.5" fill="${c.dark}"/><circle cx="17" cy="62" r="2.2" fill="#C9CED8"/>`
        + `<path d="M24 76H214" stroke="${c.dark}" stroke-width="5" opacity=".5"/>` },

    { id: 'zg_bavar', name: 'Баварец М', cls: 'купе', base: 12000, rar: 'r', col: '#24408E',
      wheels: [[66, 88, 12.5], [176, 88, 12.5]], exhaust: [30, 92],
      body: [[28, 90, 5], [27, 68, 5], [52, 62, 8], [92, 40, 12], [130, 39, 10], [154, 58, 8], [204, 64, 8], [213, 76, 5], [213, 90, 5]],
      glass: [[64, 60, 3], [93, 43, 5], [127, 42, 4], [148, 59, 3]], bp: [112], door: [113, 152],
      head: [207, 69], tail: [29, 70], sp: [31, 65, 1], roof: [96, 126, 39], hood: [[154, 58], [206, 64]],
      ex: c => `<path d="M186 76h22" stroke="#1A1C22" stroke-width="3" stroke-linecap="round"/><path d="M190 76v0M196 76v0M202 76v0" stroke="#5A5F6B" stroke-width="1.5" stroke-linecap="round"/>` },

    { id: 'zg_breeze', name: 'Бриз', cls: 'кабриолет', base: 10000, rar: 'r', col: '#FF6B6B',
      wheels: [[64, 88, 12.5], [174, 88, 12.5]], exhaust: [30, 92],
      body: [[28, 90, 5], [27, 67, 6], [60, 62, 6], [140, 61, 4], [204, 64, 8], [213, 76, 5], [213, 90, 5]],
      glass: [[132, 61, 1], [123, 45, 1.5], [127, 44, 1.5], [139, 61, 1]], bp: [], door: [106, 140],
      head: [207, 69], tail: [29, 70], sp: [31, 65, 1], roof: null, hood: [[140, 61], [206, 64]],
      ex: c => `<path d="M76 62 72 46C72 43 74 42 77 42H82C85 42 86 44 86 46L88 62Z" fill="#5B3A29"/><path d="M102 62 98 46C98 43 100 42 103 42H108C111 42 112 44 112 46L114 62Z" fill="#5B3A29"/>`
        + `<path d="M118 61 121 52" stroke="#2B2B33" stroke-width="2" stroke-linecap="round"/><ellipse cx="121.5" cy="51" rx="1.5" ry="4" transform="rotate(20 121.5 51)" fill="#2B2B33"/>` },

    { id: 'zg_beetle', name: 'Жук-ретро', cls: 'ретро', base: 5000, rar: 'r', col: '#2EC4B6',
      wheels: [[66, 87, 13], [158, 87, 13]], exhaust: [38, 92],
      body: [[36, 92, 6], [34, 70, 14], [56, 40, 22], [106, 32, 22], [140, 48, 14], [176, 66, 12], [182, 92, 6]],
      glass: [[60, 60, 4], [68, 44, 10], [104, 38, 8], [130, 59, 3]], bp: [97], door: [98, 134],
      head: [174, 70], tail: [36, 72], sp: [40, 64, 0.6], roof: [70, 110, 33], hood: [[140, 48], [176, 66]],
      ex: c => [66, 158].map(x => `<path d="M${x - 19} 82Q${x - 18} 64 ${x} 63Q${x + 18} 64 ${x + 19} 82Z" fill="${c.dark}" opacity=".35"/>`).join('')
        + `<rect x="30" y="86" width="14" height="4" rx="2" fill="#E8EBF0"/><rect x="174" y="86" width="12" height="4" rx="2" fill="#E8EBF0"/>` },

    { id: 'zg_spark', name: 'Искра', cls: 'электрокар', base: 14000, rar: 'r', col: '#E8EBF0',
      wheels: [[66, 88, 12.5], [172, 88, 12.5]], exhaust: [32, 92],
      body: [[30, 90, 5], [28, 70, 8], [44, 56, 10], [100, 36, 18], [136, 40, 14], [176, 60, 10], [208, 68, 10], [210, 90, 5]],
      glass: [[52, 60, 3], [98, 41, 10], [132, 43, 6], [166, 60, 3]], bp: [118], door: [119, 164],
      head: [203, 71], tail: [30, 66], sp: [34, 62, 0.8], roof: [92, 132, 38], hood: [[170, 58], [206, 67]],
      ex: c => `<path d="M178 74h26" stroke="#5EF2FF" stroke-width="2" stroke-linecap="round" class="pulse"/>`
        + `<path d="M120 76 116 82h4l-3 6 7-8h-4l3-4Z" fill="#30B158"/>` },

    { id: 'zg_gravel', name: 'Гравий', cls: 'ралли', base: 18000, rar: 'e', col: '#1E88E5',
      wheels: [[64, 85, 15], [170, 85, 15]], exhaust: [34, 92],
      body: [[34, 90, 5], [32, 62, 6], [44, 38, 10], [120, 36, 10], [144, 56, 8], [196, 60, 8], [206, 72, 5], [206, 90, 5]],
      glass: [[48, 58, 3], [54, 41, 4], [117, 41, 4], [138, 57, 3]], bp: [90], door: [91, 140],
      head: [200, 65], tail: [34, 64], sp: [46, 38, 0.5], roof: [54, 114, 36], hood: [[144, 56], [198, 60]],
      ex: c => `<path d="M34 72H206" stroke="#fff" stroke-width="5"/><path d="M34 77H206" stroke="#FF453A" stroke-width="2.5"/>`
        + `<rect x="100" y="61" width="22" height="9" rx="2" fill="#fff"/><text x="111" y="68.5" text-anchor="middle" font-family="Arial, sans-serif" font-size="8" font-weight="700" fill="#1A1C22">21</text>` },

    { id: 'zg_dune', name: 'Дюна', cls: 'багги', base: 4000, rar: 'r', col: '#F77F00',
      wheels: [[62, 82, 18], [172, 84, 16]], exhaust: [38, 80],
      body: [[36, 86, 6], [36, 64, 6], [88, 61, 6], [150, 61, 6], [192, 69, 8], [196, 84, 6]],
      glass: [[135, 61, 1], [126, 46, 1.5], [130, 46, 1.5], [140, 61, 1]], bp: [], door: [],
      head: [191, 73], tail: [38, 68], sp: [40, 64, 0.9], roof: [78, 128, 31], hood: [[150, 61], [192, 69]],
      ex: c => `<path d="M70 62 78 32H126L136 62M100 32V62M78 32 66 62" fill="none" stroke="#2B2B33" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`
        + `<path d="M86 61 82 48C82 45 84 44 87 44H94C97 44 98 46 98 48L100 61Z" fill="#3A3F4B"/>`
        + `<rect x="40" y="54" width="22" height="10" rx="3" fill="#5A5F6B"/><path d="M44 54v-4M50 54v-4M56 54v-4" stroke="#8A93A6" stroke-width="2"/>` },

    { id: 'zg_mastodon', name: 'Мастодонт', cls: 'маслкар', base: 22000, rar: 'e', col: '#D62828',
      wheels: [[64, 87, 13.5], [178, 87, 13.5]], exhaust: [28, 92],
      body: [[24, 90, 4], [23, 64, 4], [60, 60, 6], [88, 42, 8], [132, 40, 8], [152, 58, 6], [210, 61, 6], [218, 66, 4], [218, 90, 4]],
      glass: [[68, 59, 3], [90, 45, 4], [129, 43, 4], [146, 58, 3]], bp: [112], door: [113, 154],
      head: [213, 70], tail: [25, 68], sp: [26, 61, 1], roof: [92, 128, 40], hood: [[152, 58], [212, 61]],
      ex: c => `<path d="M168 59 172 53H190L192 60Z" fill="#2B2B33"/><path d="M174 56h14" stroke="#5A5F6B" stroke-width="1.2"/>` },

    { id: 'zg_arrow', name: 'Стрела GT', cls: 'спорткар', base: 28000, rar: 'e', col: '#00B4D8',
      wheels: [[64, 88, 12.5], [178, 88, 12.5]], exhaust: [28, 92],
      body: [[26, 90, 4], [25, 70, 4], [50, 64, 8], [96, 46, 14], [134, 46, 10], [160, 62, 8], [210, 69, 8], [217, 80, 4], [216, 90, 4]],
      glass: [[66, 63, 3], [99, 49, 8], [131, 49, 5], [152, 62, 3]], bp: [118], door: [119, 156],
      head: [208, 73], tail: [27, 72], sp: [29, 69, 1], roof: [100, 130, 46], hood: [[160, 62], [212, 69]],
      ex: c => `<path d="M88 72 104 68H116L112 76H92Z" fill="#1A1C22" opacity=".8"/>` },

    { id: 'zg_president', name: 'Президент', cls: 'лимузин', base: 32000, rar: 'e', col: '#22252D',
      wheels: [[48, 87, 13], [190, 87, 13]], exhaust: [16, 92],
      body: [[14, 90, 5], [13, 66, 5], [38, 62, 8], [58, 40, 10], [166, 38, 10], [184, 58, 8], [222, 63, 8], [228, 76, 5], [228, 90, 5]],
      glass: [[46, 60, 3], [62, 43, 4], [163, 42, 4], [177, 59, 3]], bp: [92, 122, 150], door: [93, 123, 151, 180],
      head: [222, 68], tail: [15, 69], sp: [17, 64, 1], roof: [64, 160, 38], hood: [[184, 58], [224, 63]],
      ex: c => `<path d="M18 74H226" stroke="#C9CED8" stroke-width="1.6" opacity=".8"/><path d="${STAR_PATH}" transform="translate(221 59) scale(.3)" fill="#C9CED8"/>` },

    { id: 'zg_countess', name: 'Графиня S', cls: 'роскошный седан', base: 38000, rar: 'e', col: '#C9B37E',
      wheels: [[62, 87, 13.5], [180, 87, 13.5]], exhaust: [26, 92],
      body: [[22, 90, 5], [21, 64, 5], [50, 60, 8], [76, 38, 12], [140, 36, 12], [162, 56, 8], [212, 60, 8], [220, 74, 5], [220, 90, 5]],
      glass: [[60, 58, 3], [80, 41, 5], [137, 40, 5], [155, 57, 3]], bp: [110], door: [111, 158],
      head: [214, 66], tail: [23, 67], sp: [24, 61, 1], roof: [82, 136, 36], hood: [[162, 56], [214, 60]],
      ex: c => `<path d="M58 60.5H158" stroke="#E8EBF0" stroke-width="1.6"/><path d="M26 76H218" stroke="#E8EBF0" stroke-width="1.4" opacity=".8"/>`
        + `<path d="M212 60v-4" stroke="#C9CED8" stroke-width="1.4"/><path d="${STAR_PATH}" transform="translate(212 55) scale(.28)" fill="#E8EBF0"/>` },

    { id: 'zg_tornado', name: 'Торнадо', cls: 'суперкар', base: 48000, rar: 'l', col: '#B5E61D',
      wheels: [[66, 88, 12.5], [176, 88, 12.5]], exhaust: [30, 88],
      body: [[28, 90, 4], [26, 66, 4], [62, 58, 6], [110, 44, 10], [136, 46, 6], [198, 68, 6], [218, 78, 3], [216, 90, 4]],
      glass: [[76, 57, 2], [110, 47, 6], [131, 48, 3], [160, 58, 2]], bp: [], door: [118, 154],
      head: [207, 74], tail: [28, 70], sp: [30, 66, 1], roof: [106, 134, 44], hood: [[140, 48], [200, 68]],
      ex: c => `<path d="M88 66 112 62 106 76H92Z" fill="#1A1C22"/><path d="M95 66v8M101 65v9" stroke="#3A3F4B" stroke-width="1"/>`
        + `<path d="M150 80 190 78" stroke="#1A1C22" stroke-width="2" opacity=".5"/>` },

    { id: 'zg_comet', name: 'Комета X', cls: 'гиперкар', base: 60000, rar: 'l', col: '#5B2EDB',
      wheels: [[62, 89, 11.5], [180, 89, 11.5]], exhaust: [24, 86],
      body: [[20, 90, 4], [18, 72, 4], [56, 62, 8], [112, 46, 14], [140, 48, 8], [200, 70, 6], [224, 80, 3], [222, 90, 4]],
      glass: [[74, 60, 2], [112, 49, 8], [136, 50, 4], [162, 60, 2]], bp: [], door: [120, 158],
      head: [214, 77], tail: [20, 74], sp: [22, 72, 1], roof: [108, 138, 46], hood: [[142, 50], [204, 71]],
      ex: c => `<path d="M28 71 42 60H54L48 69Z" fill="${c.dark}"/><path d="M86 70 118 66 112 80H90Z" fill="#14151A"/>`
        + `<path d="M150 82 200 80" stroke="#5EF2FF" stroke-width="1.6" stroke-linecap="round" opacity=".8"/>` },
  ];

  /* ---------- детали тюнинга ---------- */
  const TUNE = {
    paint: [
      { id: 'zg_p_red', name: 'Красный глянец', price: 200, col: '#E5383B', finish: 'gloss' },
      { id: 'zg_p_blue', name: 'Синий глянец', price: 200, col: '#2F6BFF', finish: 'gloss' },
      { id: 'zg_p_black', name: 'Чёрный рояль', price: 300, col: '#1F2128', finish: 'gloss' },
      { id: 'zg_p_white', name: 'Снежно-белый', price: 250, col: '#F4F5F7', finish: 'gloss' },
      { id: 'zg_p_yellow', name: 'Лимонный', price: 250, col: '#FFD23F', finish: 'gloss' },
      { id: 'zg_p_green', name: 'Изумруд', price: 350, col: '#1FA463', finish: 'gloss' },
      { id: 'zg_p_mblack', name: 'Матовый чёрный', price: 700, col: '#33353B', finish: 'matte' },
      { id: 'zg_p_khaki', name: 'Матовый хаки', price: 600, col: '#7C8257', finish: 'matte' },
      { id: 'zg_p_mgrey', name: 'Матовый графит', price: 650, col: '#6E747E', finish: 'matte' },
      { id: 'zg_p_chrome', name: 'Зеркальный хром', price: 3000, col: '#C9CED8', finish: 'chrome' },
      { id: 'zg_p_gold', name: 'Золотой хром', price: 4000, col: '#E2B33C', finish: 'chrome' },
      { id: 'zg_p_pearl', name: 'Перламутр', price: 1500, col: '#F6F0FF', col2: '#FFC2DD', finish: 'pearl' },
      { id: 'zg_p_chame', name: 'Хамелеон', price: 2200, col: '#7B2FF7', col2: '#18C8B0', finish: 'pearl' },
      { id: 'zg_p_stripe', name: 'Гоночная полоса', price: 900, col: '#F4F5F7', col2: '#2F6BFF', finish: 'stripe' },
    ],
    tint: [
      { id: 'zg_t_stock', name: 'Заводская', price: 50, col: '#BFE6FF', op: 0.95, shine: 0.6 },
      { id: 'zg_t_light', name: 'Лёгкая тонировка', price: 150, col: '#7FA6C4', op: 0.95, shine: 0.45 },
      { id: 'zg_t_dark', name: 'Тёмная тонировка', price: 300, col: '#262B3A', op: 1, shine: 0.25 },
      { id: 'zg_t_mirror', name: 'Зеркальная', price: 700, col: '#5B6478', col2: '#D8E2F0', op: 1, shine: 0.9, mirror: true },
    ],
    rims: [
      { id: 'zg_r_chrome5', name: 'Хромовые пятилучи', price: 400, col: '#E3E7EE', style: 'spoke5' },
      { id: 'zg_r_gold', name: 'Золотая сетка', price: 1500, col: '#E8B931', style: 'mesh' },
      { id: 'zg_r_black', name: 'Чёрные матовые', price: 500, col: '#34363D', style: 'multi' },
      { id: 'zg_r_wire', name: 'Спицы', price: 900, col: '#D7DCE3', style: 'wire' },
      { id: 'zg_r_turbine', name: 'Турбины', price: 1200, col: '#C9CED8', style: 'turbine' },
      { id: 'zg_r_dish', name: 'Глубокая полка', price: 1100, col: '#F2F4F8', style: 'dish' },
      { id: 'zg_r_red', name: 'Красные спорт', price: 700, col: '#E5383B', style: 'spoke6' },
      { id: 'zg_r_bronze', name: 'Бронзовые Y', price: 800, col: '#B07A3B', style: 'yspoke' },
      { id: 'zg_r_neon', name: 'Неоновый обод', price: 1800, col: '#2B2D35', ring: '#5EF2FF', style: 'neon' },
      { id: 'zg_r_retro', name: 'Ретро-колпаки', price: 600, col: '#E8EBF0', style: 'retro' },
    ],
    spoiler: [
      { id: 'zg_s_duck', name: 'Утиный хвост', price: 300, style: 'duck' },
      { id: 'zg_s_lip', name: 'Лип-спойлер', price: 200, style: 'lip' },
      { id: 'zg_s_gt', name: 'Антикрыло GT', price: 1200, style: 'gt' },
      { id: 'zg_s_double', name: 'Двойное крыло', price: 1800, style: 'double' },
      { id: 'zg_s_carbon', name: 'Карбоновое крыло', price: 2500, style: 'carbon' },
      { id: 'zg_s_rocket', name: 'Ракетное', price: 3500, style: 'rocket' },
    ],
    kit: [
      { id: 'zg_k_sport', name: 'Спорт-обвес', price: 1000, style: 'sport' },
      { id: 'zg_k_wide', name: 'Широкий кузов', price: 2500, style: 'wide' },
      { id: 'zg_k_rally', name: 'Раллийный пакет', price: 1600, style: 'rally' },
      { id: 'zg_k_drift', name: 'Дрифт-наклейки', price: 500, style: 'drift' },
      { id: 'zg_k_carbon', name: 'Карбоновый капот', price: 1400, style: 'carbon' },
    ],
    neon: [
      { id: 'zg_n_none', name: 'Без неона', price: 50, col: null },
      { id: 'zg_n_blue', name: 'Синий неон', price: 600, col: '#3DA5FF' },
      { id: 'zg_n_pink', name: 'Розовый неон', price: 600, col: '#FF4FB8' },
      { id: 'zg_n_green', name: 'Зелёный неон', price: 600, col: '#39FF7A' },
      { id: 'zg_n_rainbow', name: 'Радужный неон', price: 1500, col: '#FFFFFF', rainbow: true },
    ],
  };
  const part = (kind, id) => id ? TUNE[kind].find(p => p.id === id) || null : null;

  /* ---------- колёса ---------- */
  const rimArt = (x, y, r, rim, u) => {
    const rr = r1(r * 0.64);
    const st = rim ? rim.style : 'stock';
    const col = rim ? rim.col : '#C9CED8';
    const dk = shade(col, -0.35);
    const rays = (n, f) => Array.from({ length: n }, (_, i) => f(i * 360 / n)).join('');
    const hub = `<circle cx="${x}" cy="${y}" r="${r1(rr * 0.28)}" fill="${dk}"/><circle cx="${x}" cy="${y}" r="${r1(rr * 0.12)}" fill="${shade(col, 0.4)}"/>`;
    const spokes = (n, w, c) => rays(n, a => `<rect x="${r1(x - w / 2)}" y="${r1(y - rr * 0.95)}" width="${w}" height="${r1(rr * 0.95)}" rx="${r1(w / 2)}" fill="${c}" transform="rotate(${r1(a)} ${x} ${y})"/>`);
    switch (st) {
      case 'spoke5': case 'spoke6': {
        const n = st === 'spoke5' ? 5 : 6;
        return `<circle cx="${x}" cy="${y}" r="${rr}" fill="#2A2C33"/>` + spokes(n, r1(rr * 0.42), col)
          + `<circle cx="${x}" cy="${y}" r="${r1(rr - 0.8)}" fill="none" stroke="${col}" stroke-width="1.6"/>` + hub;
      }
      case 'multi':
        return `<circle cx="${x}" cy="${y}" r="${rr}" fill="#18191D"/>` + spokes(10, r1(rr * 0.18), col)
          + `<circle cx="${x}" cy="${y}" r="${r1(rr - 0.7)}" fill="none" stroke="#4A4D56" stroke-width="1.4"/>` + hub;
      case 'mesh':
        return `<circle cx="${x}" cy="${y}" r="${rr}" fill="${dk}"/>`
          + rays(8, a => `<path d="M${x} ${y}V${r1(y - rr)}" stroke="${col}" stroke-width="1.3" transform="rotate(${a} ${x} ${y})"/>`)
          + rays(8, a => `<path d="M${r1(x - rr * 0.6)} ${y}L${r1(x - rr * 0.42)} ${r1(y - rr * 0.42)}" stroke="${col}" stroke-width="1.1" transform="rotate(${a} ${x} ${y})"/>`)
          + `<circle cx="${x}" cy="${y}" r="${r1(rr * 0.6)}" fill="none" stroke="${col}" stroke-width="1"/>`
          + `<circle cx="${x}" cy="${y}" r="${r1(rr - 0.8)}" fill="none" stroke="${col}" stroke-width="1.8"/>` + hub;
      case 'wire':
        return `<circle cx="${x}" cy="${y}" r="${rr}" fill="#2A2C33"/>`
          + rays(16, a => `<path d="M${x} ${y}L${r1(x + rr * 0.3)} ${r1(y - rr)}" stroke="${col}" stroke-width=".7" transform="rotate(${r1(a)} ${x} ${y})"/>`)
          + `<circle cx="${x}" cy="${y}" r="${r1(rr - 0.8)}" fill="none" stroke="${col}" stroke-width="1.8"/><circle cx="${x}" cy="${y}" r="${r1(rr * 0.3)}" fill="${col}"/>`
          + `<circle cx="${x}" cy="${y}" r="${r1(rr * 0.14)}" fill="${dk}"/>`;
      case 'turbine':
        return `<circle cx="${x}" cy="${y}" r="${rr}" fill="${shade(col, -0.15)}"/>`
          + rays(9, a => `<path d="M${x} ${r1(y - rr * 0.25)}Q${r1(x + rr * 0.6)} ${r1(y - rr * 0.5)} ${r1(x + rr * 0.35)} ${r1(y - rr * 0.95)}" fill="none" stroke="${dk}" stroke-width="1.4" transform="rotate(${a} ${x} ${y})"/>`)
          + `<circle cx="${x}" cy="${y}" r="${r1(rr - 0.6)}" fill="none" stroke="${shade(col, 0.4)}" stroke-width="1.2"/>` + hub;
      case 'dish':
        return `<circle cx="${x}" cy="${y}" r="${rr}" fill="${col}"/><circle cx="${x}" cy="${y}" r="${r1(rr * 0.7)}" fill="#2A2C33"/>`
          + rays(5, a => `<rect x="${r1(x - rr * 0.11)}" y="${r1(y - rr * 0.7)}" width="${r1(rr * 0.22)}" height="${r1(rr * 0.7)}" rx="${r1(rr * 0.11)}" fill="${shade(col, -0.15)}" transform="rotate(${a} ${x} ${y})"/>`)
          + rays(10, a => `<circle cx="${x}" cy="${r1(y - rr * 0.85)}" r=".7" fill="${dk}" transform="rotate(${a} ${x} ${y})"/>`) + hub;
      case 'yspoke':
        return `<circle cx="${x}" cy="${y}" r="${rr}" fill="#2A2C33"/>`
          + rays(5, a => `<path d="M${x} ${y}V${r1(y - rr * 0.5)}L${r1(x - rr * 0.35)} ${r1(y - rr * 0.95)}M${x} ${r1(y - rr * 0.5)}L${r1(x + rr * 0.35)} ${r1(y - rr * 0.95)}" fill="none" stroke="${col}" stroke-width="${r1(rr * 0.17)}" stroke-linecap="round" transform="rotate(${a} ${x} ${y})"/>`)
          + `<circle cx="${x}" cy="${y}" r="${r1(rr - 0.8)}" fill="none" stroke="${col}" stroke-width="1.6"/>` + hub;
      case 'neon':
        return `<circle cx="${x}" cy="${y}" r="${rr}" fill="${col}"/>` + spokes(5, r1(rr * 0.3), '#45484F')
          + `<circle class="pulse" cx="${x}" cy="${y}" r="${r1(rr - 0.6)}" fill="none" stroke="${rim.ring}" stroke-width="1.8"/>`
          + `<circle cx="${x}" cy="${y}" r="${r1(rr * 0.25)}" fill="${rim.ring}"/>`;
      case 'retro':
        return `<circle cx="${x}" cy="${y}" r="${r1(r * 0.78)}" fill="#F4F4F0"/><circle cx="${x}" cy="${y}" r="${r1(rr * 0.92)}" fill="#C0392B"/>`
          + `<circle cx="${x}" cy="${y}" r="${r1(rr * 0.6)}" fill="${col}"/><circle cx="${x}" cy="${y}" r="${r1(rr * 0.3)}" fill="#fff"/>`
          + `<path d="M${r1(x - rr * 0.3)} ${r1(y - rr * 0.3)}a${r1(rr * 0.45)} ${r1(rr * 0.45)} 0 0 1 ${r1(rr * 0.5)} -${r1(rr * 0.1)}" fill="none" stroke="#fff" stroke-width="1" opacity=".8"/>`;
      default: /* заводские: серебристые, с отверстиями */
        return `<circle cx="${x}" cy="${y}" r="${rr}" fill="${col}"/><circle cx="${x}" cy="${y}" r="${r1(rr * 0.82)}" fill="${shade(col, -0.1)}"/>`
          + rays(5, a => `<circle cx="${x}" cy="${r1(y - rr * 0.55)}" r="${r1(rr * 0.17)}" fill="#5A5F6B" transform="rotate(${a} ${x} ${y})"/>`)
          + `<circle cx="${x}" cy="${y}" r="${r1(rr * 0.22)}" fill="${shade(col, 0.3)}"/>`;
    }
  };
  const wheelSVG = (w, rim, u) => {
    const [x, y, r] = w;
    return `<g class="car-wheel" style="transform-box:fill-box;transform-origin:center">`
      + `<circle cx="${x}" cy="${y}" r="${r}" fill="#22232A"/><circle cx="${x}" cy="${y}" r="${r1(r - 1.6)}" fill="none" stroke="#33353D" stroke-width="1"/>`
      + rimArt(x, y, r, rim, u) + `</g>`;
  };

  /* ---------- спойлеры: (x, y) — задняя верхняя точка, k — высота стойки ---------- */
  const spoilerSVG = (sp, s, c, u) => {
    const [x, y, k] = sp;
    const h = r1(5 + 15 * k);
    const plate = (yy, fill, w) => `<path d="M${x - 5} ${yy + 1}C${x - 5} ${yy - 3} ${x + 2} ${yy - 4} ${x + 12} ${yy - 3.5}L${x + (w || 30)} ${yy - 1}C${x + (w || 30) + 1} ${yy} ${x + (w || 30)} ${yy + 2.5} ${x + (w || 30) - 2} ${yy + 2.5}H${x - 3}C${x - 4.5} ${yy + 2.5} ${x - 5} ${yy + 2} ${x - 5} ${yy + 1}Z" fill="${fill}"/>`;
    const mast = (mx, top, col) => `<path d="M${mx} ${y + 1}L${mx + 2} ${top + 2}H${mx + 6}L${mx + 6} ${y + 1}Z" fill="${col}"/>`;
    const end = (yy, col) => `<rect x="${x - 6}" y="${r1(yy - 5)}" width="3.5" height="10" rx="1.5" fill="${col}"/>`;
    switch (s.style) {
      case 'duck':
        return `<path d="M${x - 2} ${y + 2}L${x - 3} ${y - 4}C${x + 4} ${y - 4} ${x + 16} ${y - 2} ${x + 24} ${y + 1}L${x + 24} ${y + 3}Z" fill="${c.fill}"/><path d="M${x - 3} ${y - 4}C${x + 4} ${y - 4} ${x + 16} ${y - 2} ${x + 24} ${y + 1}" fill="none" stroke="${c.dark}" stroke-width="1" opacity=".6"/>`;
      case 'lip':
        return `<path d="M${x - 3} ${y + 1}L${x - 4} ${y - 2.5}H${x + 4}L${x + 16} ${y + 1}Z" fill="#1F2128"/>`;
      case 'gt': {
        const t = y - h;
        return mast(x + 8, t, '#2B2D35') + plate(t, '#2B2D35') + end(t, '#1A1B20');
      }
      case 'double': {
        const t = y - h;
        return mast(x + 8, t - 5, '#2B2D35') + plate(t, c.fill, 28) + plate(t - 6, '#2B2D35') + end(t - 3, '#1A1B20');
      }
      case 'carbon': {
        const t = y - h;
        return mast(x + 9, t, '#1F2128') + plate(t, `url(#${u}cf)`, 32) + end(t, '#1A1B20')
          + `<path d="M${x - 2} ${t - 2}H${x + 26}" stroke="#fff" stroke-width=".6" opacity=".35"/>`;
      }
      case 'rocket': {
        const t = y - h;
        return mast(x + 8, t, '#3A3F4B')
          + `<path d="M${x - 8} ${t + 2}L${x + 2} ${t - 5}H${x + 30}L${x + 22} ${t + 2}Z" fill="#E5383B"/><path d="M${x - 8} ${t + 2}H${x + 22}" stroke="#8E1F1F" stroke-width="1"/>`
          + `<rect x="${x - 2}" y="${t - 9}" width="20" height="5" rx="2.5" fill="#C9CED8"/><path d="M${x + 18} ${t - 9}l5 2.5-5 2.5Z" fill="#E5383B"/>`
          + `<g class="flicker"><path d="M${x - 2} ${t - 8}l-7 1.5 7 1.5Z" fill="#FF9F0A"/><path d="M${x - 2} ${t - 7.3}l-4 .8 4 .8Z" fill="#FFE27A"/></g>`;
      }
    }
    return '';
  };

  /* ---------- главный рисовальщик ---------- */
  function carSVG(id, tune, o) {
    o = o || {}; tune = tune || {};
    const car = CARS.find(c => c.id === id) || CARS[0];
    const g = C.find(c => c.id === car.id);
    const u = 'zg' + (++UID) + '_';
    const xs = g.body.map(p => p[0]), ys = g.body.map(p => p[1]);
    const L = Math.min(...xs), R = Math.max(...xs), top = Math.min(...ys), sill = Math.max(...ys);
    const belt = Math.max(...g.glass.map(p => p[1]));
    const paint = part('paint', tune.paint);
    const tint = part('tint', tune.tint) || TUNE.tint[0];
    const rim = part('rims', tune.rims);
    const spoiler = part('spoiler', tune.spoiler);
    const kit = part('kit', tune.kit);
    const neon = part('neon', tune.neon);
    const finish = paint ? paint.finish : 'gloss';
    const col = paint ? paint.col : g.col;
    const defs = [];
    let fill = col;
    if (finish === 'chrome') {
      const gold = paint.id === 'zg_p_gold';
      const s = gold ? ['#FFF3C4', '#C9952A', '#FFF8DC', '#8A6516', '#E8C25A'] : ['#FFFFFF', '#9AA3B0', '#F4F6FA', '#5D6573', '#D7DCE3'];
      defs.push(`<linearGradient id="${u}pt" gradientUnits="userSpaceOnUse" x1="0" y1="${top}" x2="0" y2="${sill}"><stop offset="0" stop-color="${s[0]}"/><stop offset=".42" stop-color="${s[1]}"/><stop offset=".5" stop-color="${s[2]}"/><stop offset=".78" stop-color="${s[3]}"/><stop offset="1" stop-color="${s[4]}"/></linearGradient>`);
      fill = `url(#${u}pt)`;
    } else if (finish === 'pearl') {
      defs.push(`<linearGradient id="${u}pt" gradientUnits="userSpaceOnUse" x1="${L}" y1="${top}" x2="${R}" y2="${sill}"><stop offset="0" stop-color="${paint.col}"/><stop offset=".55" stop-color="${shade(paint.col, 0.25)}"/><stop offset="1" stop-color="${paint.col2}"/></linearGradient>`);
      fill = `url(#${u}pt)`;
    }
    const dark = shade(col, finish === 'chrome' ? -0.45 : -0.3);
    const c = { fill, col, dark, u };
    const bodyD = roundPoly(g.body);
    defs.push(`<clipPath id="${u}b"><path d="${bodyD}"/></clipPath>`);
    const glassD = roundPoly(g.glass);
    defs.push(`<clipPath id="${u}g"><path d="${glassD}"/></clipPath>`);
    const needCarbon = (spoiler && spoiler.style === 'carbon') || (kit && kit.style === 'carbon');
    if (needCarbon) defs.push(`<pattern id="${u}cf" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="4" fill="#2A2C31"/><rect width="2" height="2" fill="#3C3F46"/><rect x="2" y="2" width="2" height="2" fill="#3C3F46"/></pattern>`);
    if (tint.mirror) defs.push(`<linearGradient id="${u}tm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${tint.col2}"/><stop offset=".5" stop-color="${tint.col}"/><stop offset="1" stop-color="#9B7BD4"/></linearGradient>`);
    if (neon && neon.rainbow) defs.push(`<linearGradient id="${u}nr" x1="0" y1="0" x2="1" y2="0">` + ['#FF453A', '#FF9F0A', '#FFD60A', '#30D158', '#3DA5FF', '#BF5AF2'].map((s, i) => `<stop offset="${r1(i / 5)}" stop-color="${s}"/>`).join('') + `</linearGradient>`);

    const [w1, w2] = g.wheels;
    let s = `<svg${o.cls ? ` class="${o.cls}"` : ''} viewBox="0 0 240 110" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><defs>${defs.join('')}</defs>`;
    /* тень */
    s += `<ellipse cx="${r1((L + R) / 2)}" cy="${GROUND}" rx="${r1((R - L) / 2 + 4)}" ry="3.2" fill="#000" opacity=".16"/>`;
    /* неон под днищем */
    if (neon && neon.col) {
      const nf = neon.rainbow ? `url(#${u}nr)` : neon.col;
      const cx = r1((L + R) / 2), rx = r1((R - L) / 2 - 6);
      s += `<g class="pulse"><ellipse cx="${cx}" cy="${GROUND - 1}" rx="${rx + 6}" ry="6" fill="${nf}" opacity=".25"/><ellipse cx="${cx}" cy="${GROUND - 1}" rx="${rx}" ry="3.4" fill="${nf}" opacity=".45"/>`
        + `<path d="M${L + 14} ${sill + 1.5}H${R - 14}" stroke="${nf}" stroke-width="2" stroke-linecap="round"/></g>`;
    }
    s += `<g class="car-body">`;
    /* выхлопная труба */
    const [ex, ey] = g.exhaust;
    s += `<rect x="${ex - 6}" y="${ey - 1.8}" width="9" height="3.6" rx="1.6" fill="#8A93A6"/><ellipse cx="${ex - 6}" cy="${ey}" rx="1" ry="1.8" fill="#3A3F4B"/>`;
    /* спойлер «утиный хвост» и крылья рисуем до кузова? — нет, поверх, кроме стоек */
    /* кузов */
    s += `<path d="${bodyD}" fill="${fill}"/>`;
    s += `<g clip-path="url(#${u}b)">`;
    /* колёсные ниши */
    s += g.wheels.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r1(r + 2.6)}" fill="#1A1B20"/>`).join('');
    /* светотень */
    s += `<rect x="0" y="${sill - 9}" width="240" height="12" fill="#000" opacity="${finish === 'matte' ? 0.18 : 0.14}"/>`;
    if (finish !== 'matte') {
      s += `<path d="M${L} ${belt + 7}H${R}" stroke="#fff" stroke-width="${finish === 'chrome' ? 2.4 : 1.6}" opacity="${finish === 'chrome' ? 0.8 : 0.45}"/>`;
      s += `<rect x="0" y="${top - 2}" width="240" height="${r1(belt - top + 2)}" fill="#fff" opacity=".1"/>`;
    }
    if (finish === 'pearl') s += `<rect x="0" y="${belt + 2}" width="240" height="8" fill="#fff" opacity=".22"/>`;
    if (finish === 'stripe') s += `<path d="M0 ${belt + 11}H240M0 ${belt + 17}H240" stroke="${paint.col2}" stroke-width="3.6"/>`;
    /* двери */
    s += (g.door || []).map(x => `<path d="M${x} ${belt}V${sill - 8}" stroke="${dark}" stroke-width="1" opacity=".55"/>`).join('');
    if (g.door && g.door.length) s += g.door.slice(0, -1).map((x, i) => `<rect x="${r1(g.door[i + 1] - 12)}" y="${belt + 4}" width="7" height="2.2" rx="1.1" fill="${dark}" opacity=".7"/>`).join('');
    /* наклейки дрифт */
    if (kit && kit.style === 'drift') {
      const dx = g.door && g.door.length ? (g.door[0] + g.door[1 % g.door.length]) / 2 : (L + R) / 2;
      const dy = r1((belt + sill) / 2 + 1);
      s += Array.from({ length: 3 }, (_, i) => `<path d="M${R - 46 + i * 7} ${sill}L${R - 34 + i * 7} ${belt}" stroke="${['#FF4FB8', '#FFD60A', '#3DA5FF'][i]}" stroke-width="3.6"/>`).join('');
      s += `<path d="M${L} ${sill - 10}Q${L + 30} ${sill - 22} ${L + 40} ${sill - 10}" fill="none" stroke="#fff" stroke-width="2.4" opacity=".85"/>`;
      s += `<circle cx="${r1(dx)}" cy="${dy}" r="8" fill="#fff" stroke="#1F2128" stroke-width="1.4"/><text x="${r1(dx)}" y="${r1(dy + 4)}" text-anchor="middle" font-family="Arial, sans-serif" font-size="11" font-weight="700" fill="#1F2128">7</text>`;
    }
    /* карбоновый капот */
    if (kit && kit.style === 'carbon') {
      const [[hx0, hy0], [hx1, hy1]] = g.hood;
      s += `<path d="M${hx0 - 2} ${hy0 - 4}L${hx1 + 4} ${hy1 - 4}L${hx1 + 4} ${hy1 + 7}L${hx0 + 4} ${hy0 + 8}Z" fill="url(#${u}cf)"/><path d="M${hx0 + 4} ${hy0 + 8}L${hx1 + 4} ${hy1 + 7}" stroke="#000" stroke-width=".8" opacity=".5"/><path d="M${hx0} ${hy0 + 0.8}L${hx1} ${hy1 + 0.8}" stroke="#fff" stroke-width=".7" opacity=".4"/>`;
    }
    s += `</g>`;
    /* свои детали машины */
    if (g.ex) s += g.ex(c);
    /* стёкла */
    const gf = tint.mirror ? `url(#${u}tm)` : tint.col;
    s += `<g class="car-glass"><path d="${glassD}" fill="${gf}" opacity="${tint.op}"/>`
      + `<g clip-path="url(#${u}g)"><path d="M${g.glass[0][0] + 10} ${belt + 2}L${g.glass[0][0] + 24} ${top - 4}H${g.glass[0][0] + 30}L${g.glass[0][0] + 16} ${belt + 2}Z" fill="#fff" opacity="${tint.shine * 0.55}"/>`
      + `<path d="M${g.glass[0][0] + 34} ${belt + 2}L${g.glass[0][0] + 48} ${top - 4}H${g.glass[0][0] + 51}L${g.glass[0][0] + 37} ${belt + 2}Z" fill="#fff" opacity="${tint.shine * 0.4}"/></g></g>`;
    /* стойки */
    if (g.bp && g.bp.length) s += `<g clip-path="url(#${u}g)">` + g.bp.map(x => `<rect x="${x - 1.8}" y="${top - 2}" width="3.6" height="${r1(belt - top + 4)}" fill="${fill}"/><rect x="${x - 1.8}" y="${top - 2}" width="3.6" height="${r1(belt - top + 4)}" fill="#000" opacity=".12"/>`).join('') + `</g>`;
    /* фары и фонари */
    const [hx, hy] = g.head, [tx, ty] = g.tail;
    s += `<path d="M${hx - 5} ${hy - 2.5}Q${hx + 3} ${hy - 4} ${hx + 5} ${hy}Q${hx + 2} ${hy + 3} ${hx - 4} ${hy + 2}Z" fill="#FFF3B0" stroke="${dark}" stroke-width=".6"/>`;
    s += `<rect x="${tx - 1.5}" y="${ty - 3.5}" width="5" height="7" rx="1.8" fill="#FF453A"/><rect x="${tx - 0.5}" y="${ty - 2.5}" width="2" height="2.4" rx="1" fill="#FFB3AE"/>`;
    /* обвес */
    if (kit) {
      const [x1, , r1a] = w1, [x2, , r2a] = w2;
      if (kit.style === 'sport') {
        s += `<path d="M${x1 + r1a + 3} ${sill - 4}H${x2 - r2a - 3}V${sill + 1.5}H${x1 + r1a + 5}Z" fill="#1F2128"/>`;
        s += `<path d="M${R - 22} ${sill}H${R + 2}L${R - 1} ${sill + 3}H${R - 20}Z" fill="#1F2128"/>`;
        s += `<path d="M${L + 2} ${sill - 2}H${L + 22}V${sill + 2}H${L + 2}Z" fill="#1F2128"/>` + [6, 11, 16].map(d => `<path d="M${L + d} ${sill - 2}V${sill + 3}" stroke="#4A4D56" stroke-width="1"/>`).join('');
      } else if (kit.style === 'wide') {
        s += g.wheels.map(([x, y, r]) => {
          const R0 = r + 4.5, yb = r1(Math.min(sill + 1, y + 4));
          const arc = `M${r1(x - R0 - 3)} ${yb}A${R0 + 3} ${R0 + 3} 0 0 1 ${r1(x + R0 + 3)} ${yb}`;
          return `<path d="${arc}" fill="none" stroke="${fill}" stroke-width="8" stroke-linecap="round"/><path d="${arc}" fill="none" stroke="#000" stroke-width="8" stroke-linecap="round" opacity=".12"/>`
            + `<path d="M${r1(x - R0 - 1)} ${yb}A${R0 - 1} ${R0 - 1} 0 0 1 ${r1(x + R0 - 1)} ${yb}" fill="none" stroke="#1A1B20" stroke-width="2.4"/>`;
        }).join('');
      } else if (kit.style === 'rally') {
        s += g.wheels.map(([x, y, r]) => `<path d="M${r1(x - r - 5)} ${r1(y - 2)}h4v${r1(GROUND - y - 1)}h-5Z" fill="#1F2128"/><rect x="${r1(x - r - 5)}" y="${r1(GROUND - 6)}" width="4" height="2" fill="#FF453A"/>`).join('');
        if (g.roof) {
          const [rx0, rx1, ry] = g.roof;
          s += `<path d="M${rx0} ${ry - 4}H${rx1}" stroke="#2B2B33" stroke-width="2.4" stroke-linecap="round"/><path d="M${rx0 + 4} ${ry - 4}v4M${rx1 - 4} ${ry - 4}v4" stroke="#2B2B33" stroke-width="2"/>`;
          const free = spoiler && g.sp && g.sp[1] < belt ? Math.max(rx0, g.sp[0] + 36) : rx0;
          const nl = Math.max(1, Math.min(4, Math.floor((rx1 - free) / 9)));
          s += Array.from({ length: nl }, (_, i) => i).map(i => { const lx = r1(rx1 - 6 - i * 9); return `<circle cx="${lx}" cy="${ry - 8}" r="3.6" fill="#2B2B33"/><circle cx="${lx}" cy="${ry - 8}" r="2.4" fill="#FFE27A"/>`; }).join('');
        } else {
          s += [0, 1].map(i => `<circle cx="${R - 8 - i * 8}" cy="${sill - 3}" r="3.2" fill="#2B2B33"/><circle cx="${R - 8 - i * 8}" cy="${sill - 3}" r="2.1" fill="#FFE27A"/>`).join('');
        }
      }
    }
    /* спойлер */
    if (spoiler && g.sp) s += spoilerSVG(g.sp, spoiler, c, u);
    s += `</g>`;
    /* колёса */
    s += g.wheels.map(w => wheelSVG(w, rim, u)).join('');
    return s + `</svg>`;
  }

  const CARS = C.map(g => ({ id: g.id, name: g.name, cls: g.cls, base: g.base, rar: g.rar, exhaust: g.exhaust.slice(), wheels: g.wheels.map(w => w.slice()) }));

  const G = typeof window !== 'undefined' ? window : globalThis;
  G.GARAGE = { CARS, TUNE, carSVG };
})();

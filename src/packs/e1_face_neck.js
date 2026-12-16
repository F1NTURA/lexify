/* =====================================================================
   Пакет e1: лицо и шея — очки, маски, усы, бороды, шарфы, кулоны.
   ===================================================================== */
(() => {
  'use strict';

  /* ---------- помощники ---------- */
  const r1 = v => Math.round(v * 10) / 10;
  /* вещи у рта (усы, бороды, клыки) сдвигаются вслед за ртом, а не за глазами */
  const atMouth = (c, s) => {
    const d = ((c && c.mouthDy) || 0) - ((c && c.eyeDy) || 0);
    return d ? `<g transform="translate(0 ${d})">${s}</g>` : s;
  };
  const isBig = c => !!(c && c.eyeStyle === 'big');
  /* точка и касательная квадратичной кривой */
  const qp = (p0, p1, p2, t) => { const a = (1 - t) * (1 - t), b = 2 * t * (1 - t), d = t * t; return [a * p0[0] + b * p1[0] + d * p2[0], a * p0[1] + b * p1[1] + d * p2[1]]; };
  const qt = (p0, p1, p2, t) => [2 * (1 - t) * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]), 2 * (1 - t) * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1])];
  const deg = v => r1(Math.atan2(v[1], v[0]) * 180 / Math.PI);
  const temples = (col, w, y) => `<path d="M82 ${y} 60 ${y - 5}M158 ${y}l22-5" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
  const glint = (x, y) => `<path d="M${x - 8} ${y - 5}q3-5 8-6" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".6"/>`;
  const star = (x, y, s, fill, extra) => `<path d="${STAR}" transform="translate(${x} ${y}) scale(${s})" fill="${fill}"${extra || ''}/>`;

  /* ---------- каталог ---------- */
  ITEMS.push(
    /* очки и лицо */
    { id: 'e1_stargazer', slot: 'eyes', name: 'Очки звездочёта', price: 520, rar: 'e', set: 'wizard', shop: false, vb: '54 74 132 46' },
    { id: 'e1_disco', slot: 'eyes', name: 'Диско-очки с блёстками', price: 460, rar: 'e', set: 'disco', shop: false, vb: '54 72 132 48' },
    { id: 'e1_fangs', slot: 'eyes', name: 'Клыки вампира', price: 160, rar: 'r', set: 'vampire', vb: '104 112 32 22' },
    { id: 'e1_goldround', slot: 'eyes', name: 'Очки в золотой оправе', price: 90, rar: 'c', vb: '56 80 128 40' },
    { id: 'e1_cateye', slot: 'eyes', name: 'Очки «кошачий глаз»', price: 110, rar: 'c', vb: '56 76 128 42' },
    { id: 'e1_visor', slot: 'eyes', name: 'Спортивный визор', price: 150, rar: 'r', vb: '50 72 140 50' },
    { id: 'e1_swim', slot: 'eyes', name: 'Очки для плавания', price: 60, rar: 'c', vb: '54 82 132 36' },
    { id: 'e1_steampunk', slot: 'eyes', name: 'Стимпанк-гогглы', price: 560, rar: 'e', shop: false, vb: '52 70 136 52' },
    { id: 'e1_groucho', slot: 'eyes', name: 'Очки-нос-усы', price: 85, rar: 'c', vb: '56 72 128 56' },
    { id: 'e1_mustache', slot: 'eyes', name: 'Пышные усы', price: 70, rar: 'c', vb: '68 102 104 28' },
    { id: 'e1_beard', slot: 'eyes', name: 'Борода-лопата', price: 220, rar: 'r', vb: '62 94 116 98' },
    { id: 'e1_goatee', slot: 'eyes', name: 'Бородка-эспаньолка', price: 80, rar: 'c', vb: '80 104 80 52' },
    { id: 'e1_lashes', slot: 'eyes', name: 'Накладные ресницы', price: 50, rar: 'c', vb: '78 78 84 26' },
    { id: 'e1_freckles', slot: 'eyes', name: 'Веснушки', price: 40, rar: 'c', vb: '68 98 104 24' },
    { id: 'e1_heartstickers', slot: 'eyes', name: 'Наклейки-сердечки', price: 60, rar: 'c', vb: '66 102 108 30' },
    { id: 'e1_bandaid', slot: 'eyes', name: 'Пластырь на нос', price: 35, rar: 'c', vb: '100 98 40 22' },
    { id: 'e1_unibrow', slot: 'eyes', name: 'Монобровь', price: 45, rar: 'c', vb: '76 70 88 24' },
    { id: 'e1_lemons', slot: 'eyes', name: 'Очки-лимоны', price: 170, rar: 'r', vb: '56 78 128 42' },
    { id: 'e1_butterfly', slot: 'eyes', name: 'Очки-бабочки', price: 210, rar: 'r', vb: '56 74 128 50' },
    { id: 'e1_scanner', slot: 'eyes', name: 'Очки-сканер', price: 640, rar: 'e', shop: false, vb: '54 76 136 44' },
    { id: 'e1_welder', slot: 'eyes', name: 'Маска сварщика', price: 380, rar: 'e', shop: false, vb: '50 56 140 100' },
    { id: 'e1_sleepmask', slot: 'eyes', name: 'Маска для сна', price: 130, rar: 'r', vb: '52 74 136 50' },
    { id: 'e1_carnival', slot: 'eyes', name: 'Карнавальная маска с перьями', price: 900, rar: 'l', shop: false, vb: '58 28 142 98' },
    { id: 'e1_telescope', slot: 'eyes', name: 'Очки-телескопы', price: 280, rar: 'r', shop: false, vb: '56 82 128 54' },
    { id: 'e1_glitterblush', slot: 'eyes', name: 'Румянец-блёстки', price: 140, rar: 'r', shop: false, vb: '62 98 116 32' },
    /* шея */
    { id: 'e1_stethoscope', slot: 'neck', name: 'Стетоскоп', price: 240, rar: 'r', set: 'doctor', vb: '72 140 96 70' },
    { id: 'e1_chefscarf', slot: 'neck', name: 'Платок повара', price: 130, rar: 'r', set: 'chef', vb: '76 140 88 56' },
    { id: 'e1_crystal', slot: 'neck', name: 'Амулет с кристаллом', price: 1100, rar: 'l', set: 'wizard', shop: false, vb: '80 140 80 74' },
    { id: 'e1_neckphones', slot: 'neck', name: 'Наушники на шее', price: 190, rar: 'r', vb: '68 138 104 74' },
    { id: 'e1_camera', slot: 'neck', name: 'Фотоаппарат на ремне', price: 260, rar: 'r', shop: false, vb: '80 140 80 70' },
    { id: 'e1_badge', slot: 'neck', name: 'Бейдж на шнурке', price: 55, rar: 'c', vb: '80 140 80 68' },
    { id: 'e1_stripescarf', slot: 'neck', name: 'Шарф в полоску', price: 75, rar: 'c', vb: '76 138 90 76' },
    { id: 'e1_snood', slot: 'neck', name: 'Шарф-снуд', price: 95, rar: 'c', vb: '62 134 116 76' },
    { id: 'e1_choker', slot: 'neck', name: 'Чокер', price: 60, rar: 'c', vb: '78 140 84 38' },
    { id: 'e1_dogtag', slot: 'neck', name: 'Жетон', price: 80, rar: 'c', vb: '82 142 76 56' },
    { id: 'e1_starchain', slot: 'neck', name: 'Цепь с кулоном-звездой', price: 420, rar: 'e', shop: false, vb: '80 140 80 72' },
    { id: 'e1_shells', slot: 'neck', name: 'Ожерелье из ракушек', price: 150, rar: 'r', vb: '78 140 84 50' },
    { id: 'e1_dotbow', slot: 'neck', name: 'Бабочка в горошек', price: 65, rar: 'c', vb: '88 140 64 40' },
    { id: 'e1_skinnytie', slot: 'neck', name: 'Галстук-селёдка', price: 70, rar: 'c', vb: '92 148 56 66' },
    { id: 'e1_jabot', slot: 'neck', name: 'Жабо', price: 360, rar: 'e', shop: false, vb: '80 142 80 68' },
    { id: 'e1_daisycollar', slot: 'neck', name: 'Воротник-ромашка', price: 180, rar: 'r', shop: false, vb: '62 128 116 60' },
    { id: 'e1_spikecollar', slot: 'neck', name: 'Ошейник с шипами', price: 170, rar: 'r', vb: '76 140 88 40' },
    { id: 'e1_heartlocket', slot: 'neck', name: 'Кулон-сердце', price: 140, rar: 'r', vb: '84 144 72 54' },
    { id: 'e1_pasta', slot: 'neck', name: 'Бусы из макарон', price: 40, rar: 'c', vb: '80 140 80 46' },
    { id: 'e1_bestmedal', slot: 'neck', name: 'Медаль «Лучший ученик»', price: 800, rar: 'l', shop: false, vb: '84 142 72 78' },
    { id: 'e1_cowboyscarf', slot: 'neck', name: 'Шейный платок ковбоя', price: 90, rar: 'c', vb: '74 140 92 60' },
    { id: 'e1_bigbow', slot: 'neck', name: 'Огромный бант', price: 340, rar: 'e', shop: false, vb: '62 136 116 76' }
  );

  /* ---------- графика ---------- */
  Object.assign(ITEM_ART, {
    /* ===== очки и лицо (координаты глаз (98,100) и (142,100)) ===== */
    e1_stargazer: () => [98, 142].map((x, k) => `<circle cx="${x}" cy="100" r="16" fill="#2A2170" fill-opacity=".5" stroke="#E0A21C" stroke-width="4"/>`
      + [[-8, -6, .5, ''], [6, -3, .32, ' d2'], [-1, 8, .38, ' d3']].map(([dx, dy, s, d]) => `<g class="twinkle${d}">${star(x + (k ? -dx : dx), 100 + dy, s, '#FFE27A')}</g>`).join('')
      + glint(x, 98)).join('')
      + `<path d="M114 98q6-5 12 0" fill="none" stroke="#E0A21C" stroke-width="4" stroke-linecap="round"/>` + temples('#E0A21C', 4, 97)
      + `<path d="M117 80a7 7 0 1 0 9 8 5.5 5.5 0 1 1-9-8Z" fill="#FFD60A" stroke="#E0A21C" stroke-width="1.2"/>`,

    e1_disco: u => `<defs><linearGradient id="${u}e1dg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF2D95"/><stop offset=".5" stop-color="#7C5CFF"/><stop offset="1" stop-color="#5EF2FF"/></linearGradient></defs>`
      + `<path d="M77 94 58 90M163 94l19-4M115 96h10" stroke="#C9CED8" stroke-width="4.5" stroke-linecap="round"/>`
      + [77, 125].map(x => `<rect x="${x}" y="86" width="38" height="28" rx="12" fill="url(#${u}e1dg)" fill-opacity=".9" stroke="#E6E9F0" stroke-width="6"/>`
        + `<rect class="pulse" x="${x}" y="86" width="38" height="28" rx="12" fill="none" stroke="#FF2D95" stroke-width="3" stroke-dasharray="1.5 6" stroke-linecap="round"/>`
        + `<rect class="pulse d2" x="${x}" y="86" width="38" height="28" rx="12" fill="none" stroke="#FFD60A" stroke-width="3" stroke-dasharray="1.5 6" stroke-dashoffset="3.5" stroke-linecap="round"/>`
        + `<path d="M${x + 7} 94l8-3M${x + 7} 100l4-1.5" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".6"/>`).join('')
      + [[72, 82, .75, ''], [168, 80, .65, ' d2'], [120, 84, .5, ' d3']].map(([x, y, s, d]) => `<g class="twinkle${d}">${star(x, y, s, '#fff', ' stroke="#FFD60A" stroke-width="1"')}</g>`).join(''),

    e1_fangs: (u, c) => atMouth(c, `<path d="M109.5 118.5l3.8 11 3.8-11ZM122.9 118.5l3.8 11 3.8-11Z" fill="#fff" stroke="#9AA3B5" stroke-width="1.3" stroke-linejoin="round"/><path d="M111.6 120.5l1.3 4M125 120.5l1.3 4" stroke="#E4E7EE" stroke-width="1.2" stroke-linecap="round"/>`),

    e1_goldround: () => [98, 142].map(x => `<circle cx="${x}" cy="100" r="15" fill="#fff" fill-opacity=".22" stroke="#E0A21C" stroke-width="3"/><circle cx="${x}" cy="100" r="15" fill="none" stroke="#FFE27A" stroke-width="1"/>` + glint(x, 98)).join('')
      + `<path d="M113 99q7-6 14 0" fill="none" stroke="#E0A21C" stroke-width="3" stroke-linecap="round"/>` + temples('#E0A21C', 3, 97),

    e1_cateye: () => mir(`<path d="M80 94 60 90" stroke="#2B2B33" stroke-width="4" stroke-linecap="round"/><path d="M71 83C80 89 104 87 115 92C116 104 109 113 99 113C88 113 81 105 80 96Z" fill="#FF7AB6" fill-opacity=".28" stroke="#2B2B33" stroke-width="4.5" stroke-linejoin="round"/><path d="M71 83 80 96 78 88Z" fill="#2B2B33"/><circle cx="75" cy="87" r="2" fill="#fff"/><path d="M88 96q4-4 9-4" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".6"/>`)
      + `<path d="M115 95q5-4 10 0" fill="none" stroke="#2B2B33" stroke-width="4" stroke-linecap="round"/>`,

    e1_visor: u => `<defs><linearGradient id="${u}e1v" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FF9F0A"/><stop offset=".5" stop-color="#FF2D95"/><stop offset="1" stop-color="#7C5CFF"/></linearGradient></defs>`
      + `<path d="M62 90 54 94M178 90l8 4" stroke="#23232B" stroke-width="5" stroke-linecap="round"/>`
      + `<path d="M62 88Q120 74 178 88L174 104Q160 118 136 112Q126 108 120 102Q114 108 104 112Q80 118 66 104Z" fill="url(#${u}e1v)" fill-opacity=".85" stroke="#23232B" stroke-width="3" stroke-linejoin="round"/>`
      + `<path d="M62 88Q120 74 178 88" fill="none" stroke="#23232B" stroke-width="6" stroke-linecap="round"/>`
      + `<path d="M76 93Q96 87 112 88" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".55"/>`,

    e1_swim: () => `<path d="M57 99H183" stroke="#3D7BFF" stroke-width="5"/>`
      + [98, 142].map(x => `<ellipse cx="${x}" cy="100" rx="15" ry="12" fill="#5EC8FF" fill-opacity=".4" stroke="#22C7E8" stroke-width="5"/>` + glint(x, 99)).join('')
      + `<path d="M113 100h14" stroke="#3D7BFF" stroke-width="4" stroke-linecap="round"/>`,

    e1_steampunk: () => `<rect x="56" y="93" width="128" height="14" rx="4" fill="#7A4A22"/><path d="M58 96.5h124M58 103.5h124" stroke="#C98C3C" stroke-width="1" stroke-dasharray="3 3"/>`
      + [98, 142].map((x, k) => `<circle cx="${x}" cy="100" r="19" fill="#B07A2A" stroke="#6B4423" stroke-width="2.5"/><circle cx="${x}" cy="100" r="14.5" fill="${k ? '#FFB020' : '#4FD1A5'}" fill-opacity=".5" stroke="#E8B168" stroke-width="2.5"/>`
        + Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4 + Math.PI / 8; return `<circle cx="${r1(x + 16.8 * Math.cos(a))}" cy="${r1(100 + 16.8 * Math.sin(a))}" r="1.3" fill="#FFE27A"/>`; }).join('')
        + glint(x, 98)).join('')
      + `<rect x="115" y="96" width="10" height="8" rx="2" fill="#B07A2A" stroke="#6B4423" stroke-width="1.5"/>`
      + `<g class="spin fast"><circle cx="80" cy="81" r="6" fill="none" stroke="#C9933A" stroke-width="4" stroke-dasharray="2.4 2.3"/><circle cx="80" cy="81" r="4" fill="#C9933A"/><circle cx="80" cy="81" r="1.6" fill="#6B4423"/></g>`,

    e1_groucho: () => `<path d="M82 84q16-10 32-1M126 83q16-9 32 1" fill="none" stroke="#17171C" stroke-width="6.5" stroke-linecap="round"/>`
      + [98, 142].map(x => `<circle cx="${x}" cy="100" r="14" fill="#fff" fill-opacity=".2" stroke="#17171C" stroke-width="5"/>`).join('')
      + `<path d="M112 98q8-6 16 0M84 97 60 92M156 97l24-5" fill="none" stroke="#17171C" stroke-width="5" stroke-linecap="round"/>`
      + `<path d="M120 117c-7-6-18-7-26-1 4 8 18 9 26 3 8 6 22 5 26-3-8-6-19-5-26 1Z" fill="#17171C"/>`
      + `<path d="M115 98q5-2 10 0l4 11h-18Z" fill="#F4A58A"/><ellipse cx="120" cy="110" rx="10" ry="8.5" fill="#F4A58A"/><ellipse cx="116" cy="107" rx="3" ry="2" fill="#fff" opacity=".6"/>`,

    e1_mustache: (u, c) => atMouth(c, mir(`<path d="M121 114C113 109 102 108 94 113 88 117 81 116 79 110 75 119 84 127 97 125 107 124 115 121 121 119Z" fill="#6B4423"/><path d="M80 111c-1-5-8-6-8-1 0 3 4 4 5 1" fill="none" stroke="#6B4423" stroke-width="3" stroke-linecap="round"/><path d="M112 116q-8-3-16 1M104 120q-6 0-12 1" fill="none" stroke="#8A5A2B" stroke-width="1.6" stroke-linecap="round"/>`)),

    e1_beard: (u, c) => atMouth(c, mir(`<path d="M70 98C66 126 72 150 80 166L86 182Q100 187 121 187V132Q111 132 104 128C90 128 76 118 70 98Z" fill="#8A5A2B"/><path d="M88 150q2 16 8 28M102 152q1 16 4 30M80 132q2 14 6 24M114 142v38" fill="none" stroke="#6B4423" stroke-width="2" stroke-linecap="round"/><path d="M121 114C112 110 100 110 90 117 100 121 112 121 121 118Z" fill="#6B4423"/>`)),

    e1_goatee: (u, c) => atMouth(c, mir(`<path d="M121 114C113 111 104 112 98 115 94 117 90 116 88 112 87 118 93 121 101 119 109 118 115 117 121 117Z" fill="#3A2416"/>`)
      + `<path d="M111 130Q120 126 129 130L122 150Q120 154 118 150Z" fill="#3A2416"/><path d="M118 134l1 10M122 134l-1 10" stroke="#5C3D22" stroke-width="1.4" stroke-linecap="round"/>`),

    e1_lashes: (u, c) => mir(`<g${isBig(c) ? ' transform="translate(98 100) scale(1.9) translate(-98 -100)"' : ''}><path d="M91.5 97.5q-5-.5-8.5-4M93 94q-3.5-2.5-5-7.5M96.5 91.5q-1.5-3.5-.5-8.5" fill="none" stroke="#2B2B33" stroke-width="2.4" stroke-linecap="round"/></g>`),

    e1_freckles: () => mir([[74, 109, 2.3], [80, 104, 2], [86, 110, 2.5], [78, 115, 1.9], [92, 105, 1.8], [85, 117, 2.1], [109, 109, 1.6]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#B8682F" opacity=".8"/>`).join('')),

    e1_heartstickers: () => mir(`<g transform="translate(81 114) rotate(-14) scale(.55)"><path d="${HEART}" fill="#FF4F8B" stroke="#fff" stroke-width="5" stroke-linejoin="round"/><path d="M-9-6q3-5 7-2" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/></g><path d="${HEART}" transform="translate(93 125) rotate(12) scale(.28)" fill="#FFB3D1" stroke="#fff" stroke-width="7" stroke-linejoin="round"/>`),

    e1_bandaid: () => `<g transform="translate(120 109) rotate(-12)"><rect x="-14" y="-5.5" width="28" height="11" rx="5.5" fill="#F2C38F" stroke="#D99E63" stroke-width="1.2"/><rect x="-5" y="-4" width="10" height="8" rx="1.5" fill="#FBE0C3"/>${[-10.5, -7.5, 7.5, 10.5].map(x => `<circle cx="${x}" cy="-1.6" r=".8" fill="#D99E63"/><circle cx="${x}" cy="1.6" r=".8" fill="#D99E63"/>`).join('')}</g>`,

    e1_unibrow: (u, c) => `<g${isBig(c) ? ' transform="translate(0 -12)"' : ''}><path d="M83 87Q98 76 113 83Q120 86 127 83Q142 76 157 87" fill="none" stroke="#3A2416" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M88 83Q98 78 110 81M130 81Q142 78 152 83" fill="none" stroke="#6B4423" stroke-width="1.6" stroke-linecap="round"/></g>`,

    e1_lemons: () => [98, 142].map(x => `<circle cx="${x}" cy="100" r="16.5" fill="#FFD23F" stroke="#E0A21C" stroke-width="1.5"/><circle cx="${x}" cy="100" r="14" fill="#FFF7DA"/><circle cx="${x}" cy="100" r="12.3" fill="#FFE45C" fill-opacity=".6"/>`
      + `<path d="${Array.from({ length: 4 }, (_, i) => { const a = i * Math.PI / 4, dx = r1(12.3 * Math.cos(a)), dy = r1(12.3 * Math.sin(a)); return `M${r1(x - dx)} ${r1(100 - dy)} ${r1(x + dx)} ${r1(100 + dy)}`; }).join('')}" stroke="#FFF7DA" stroke-width="1.8"/><circle cx="${x}" cy="100" r="2.2" fill="#FFF7DA"/>`).join('')
      + `<path d="M114 98q6-5 12 0M82 97 60 92M158 97l22-5" fill="none" stroke="#30B158" stroke-width="3.5" stroke-linecap="round"/><path d="M121 95c2-6 8-8 12-6-2 5-7 7-12 6Z" fill="#4DBB8D"/>`,

    e1_butterfly: () => mir(`<path d="M80 92 60 89" stroke="#7C5CFF" stroke-width="3.5" stroke-linecap="round"/><g fill="#B79CFF" fill-opacity=".45" stroke="#7C5CFF" stroke-width="3.5" stroke-linejoin="round"><ellipse cx="103" cy="114" rx="9" ry="7" transform="rotate(30 103 114)"/><ellipse cx="97" cy="97" rx="19" ry="14" transform="rotate(-18 97 97)"/></g><circle cx="85" cy="92" r="3" fill="#FF7AB6"/><circle cx="104" cy="116" r="2.2" fill="#FFD60A"/>`)
      + `<ellipse cx="120" cy="101" rx="3.5" ry="11" fill="#3A2466"/><path d="M118 91q-2-8-8-11M122 91q2-8 8-11" fill="none" stroke="#3A2466" stroke-width="2" stroke-linecap="round"/><circle cx="110" cy="80" r="2.2" fill="#3A2466"/><circle cx="130" cy="80" r="2.2" fill="#3A2466"/>`,

    e1_scanner: () => `<path d="M60 94Q120 80 172 90" fill="none" stroke="#6F7C92" stroke-width="3.5" stroke-linecap="round"/><path d="M160 92h14" stroke="#8C9AB3" stroke-width="4" stroke-linecap="round"/>`
      + `<rect x="123" y="85" width="40" height="30" rx="7" fill="#FF453A" fill-opacity=".38" stroke="#8C9AB3" stroke-width="3"/>`
      + `<g class="pulse" stroke="#FFE27A" stroke-width="1.4" fill="none"><circle cx="142" cy="100" r="5.5"/><path d="M142 91v4M142 105v4M133 100h4M147 100h4"/></g>`
      + `<path class="pulse d2" d="M127 110h10M127 89h6" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>`
      + `<rect x="170" y="82" width="16" height="30" rx="6" fill="#33333D"/><rect x="173" y="88" width="10" height="4" rx="2" fill="#5EF2FF"/><circle class="blink-led" cx="178" cy="104" r="2.6" fill="#FF453A"/>`,

    e1_welder: () => `<path d="M64 74Q120 56 176 74L180 130Q120 162 60 130Z" fill="#56606E" stroke="#3A414C" stroke-width="3" stroke-linejoin="round"/>`
      + `<path d="M72 78Q120 64 168 78" fill="none" stroke="#7A8594" stroke-width="3" stroke-linecap="round"/>`
      + `<rect x="84" y="88" width="72" height="24" rx="4" fill="#173D2B" fill-opacity=".8" stroke="#23232B" stroke-width="4"/><path d="M90 93h10M90 97h5" stroke="#9FE8C2" stroke-width="2" stroke-linecap="round" opacity=".55"/>`
      + `<path d="M104 132h32M107 138h26" stroke="#3A414C" stroke-width="3" stroke-linecap="round"/>`
      + [60, 180].map(x => `<circle cx="${x}" cy="100" r="7" fill="#AEB4C2" stroke="#6F7C92" stroke-width="2"/><circle cx="${x}" cy="100" r="2" fill="#6F7C92"/>`).join('')
      + `<path d="M152 116l-5 8h4l-3 7 8-10h-4l3-5Z" fill="#FFD60A"/>`,

    e1_sleepmask: () => `<path d="M56 96H66M174 96h10" stroke="#E86FA0" stroke-width="5" stroke-linecap="round"/>`
      + `<path d="M66 94C64 78 102 76 120 87 138 76 176 78 174 94 174 112 150 120 132 111Q120 105 108 111C90 120 66 112 66 94Z" fill="#FF9EC4" stroke="#E86FA0" stroke-width="2.5"/>`
      + mir(`<path d="M86 99q10 7 22 0" fill="none" stroke="#7A2E3A" stroke-width="2.6" stroke-linecap="round"/><path d="M90 103l-2 4M97 105v4.500M104 103l2 4" stroke="#7A2E3A" stroke-width="2" stroke-linecap="round"/>`)
      + `<path d="M76 88q10-6 22-5" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".45"/>`,

    e1_carnival: () => `<g class="sway" style="transform-origin:160px 88px">` + [[-6, '#FF2D95'], [16, '#5EF2FF'], [38, '#FFD60A']].map(([a, col]) => `<g transform="translate(160 88) rotate(${a})"><path d="M0 0C-8-14-7-38 2-54 11-38 9-14 0 0Z" fill="${col}"/><path d="M0 0 1.5-48" stroke="#fff" stroke-width="1.2" opacity=".7"/></g>`).join('') + `</g>`
      + `<path fill-rule="evenodd" d="M64 98C64 80 96 80 120 90 144 80 176 80 176 98 176 116 152 122 138 114 130 110 126 106 120 106S110 110 102 114C88 122 64 116 64 98ZM87 100a11 8 0 1 0 22 0a11 8 0 1 0-22 0ZM131 100a11 8 0 1 0 22 0a11 8 0 1 0-22 0Z" fill="#7C2BD9" stroke="#FFC93C" stroke-width="2.5" stroke-linejoin="round"/>`
      + `<circle cx="160" cy="88" r="5.5" fill="#FFC93C" stroke="#E0A21C" stroke-width="1.5"/><circle cx="120" cy="97" r="3.2" fill="#FF375F" stroke="#FFC93C" stroke-width="1.5"/>`
      + mir(`<circle cx="78" cy="96" r="2.2" fill="#5EF2FF"/><circle cx="84" cy="111" r="1.8" fill="#FFC93C"/>`),

    e1_telescope: (u, c) => {
      const ec = (c && c.eye) || '#2B2B33';
      const tube = s => {
        const x0 = s < 0 ? 98 : 142, fx = x0 + s * 6, fy = 117;
        return `<path d="M${x0} 100 ${fx} ${fy}" stroke="#7A4A22" stroke-width="30" stroke-linecap="round"/>`
          + Array.from({ length: 5 }, (_, i) => { const t = i / 4; return `<circle cx="${r1(x0 + s * 6 * t)}" cy="${r1(100 + 17 * t)}" r="${r1(12 + 3 * t)}" fill="${i % 2 ? '#E8B860' : '#C48A34'}" stroke="#7A4A22" stroke-width="1.5"/><path d="M${r1(x0 + s * 6 * t - 7)} ${r1(100 + 17 * t - 8)}q5-4 11-3" fill="none" stroke="#FFE7B0" stroke-width="1.6" stroke-linecap="round" opacity=".8"/>`; }).join('')
          + `<circle cx="${fx}" cy="${fy}" r="13" fill="#EAF7FF"/><ellipse cx="${fx}" cy="${fy}" rx="8" ry="10" fill="${ec}"/><circle cx="${fx + 3}" cy="${fy - 4}" r="3" fill="#fff"/>`
          + `<circle cx="${fx}" cy="${fy}" r="13" fill="#9BE7FF" fill-opacity=".22" stroke="#7A4A22" stroke-width="2"/><path d="M${fx - 9} ${fy - 3}q2-6 7-8" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".8"/>`;
      };
      return `<path d="M86 97 60 92M154 97l26-5M108 101h24" stroke="#B07A2A" stroke-width="4" stroke-linecap="round"/>` + tube(-1) + tube(1);
    },

    e1_glitterblush: () => mir(`<ellipse cx="82" cy="115" rx="12" ry="7.5" fill="#FF5C9D" opacity=".55"/>`
      + `<g class="twinkle d2">${[[76, 113, 1.6, '#fff'], [83, 110.5, 1.3, '#FFE27A'], [89, 115, 1.7, '#fff']].map(([x, y, r, f]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`).join('')}</g>`
      + `<g class="twinkle d3">${[[79, 119, 1.4, '#FFE27A'], [86, 120, 1.2, '#fff'], [73, 117.5, 1.1, '#FFE27A']].map(([x, y, r, f]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`).join('')}</g>`
      + `<g class="twinkle">${star(71, 105, .7, '#fff', ' stroke="#FFC93C" stroke-width="1"')}</g>`),

    /* ===== шея (вокруг (120,150), кулоны до y≈190) ===== */
    e1_stethoscope: () => `<g fill="none" stroke="#4A5568" stroke-width="5" stroke-linecap="round"><path d="M86 148Q120 168 154 148"/><path d="M86 148C78 162 84 178 92 186"/><path d="M154 148C162 160 158 172 150 178"/></g>`
      + `<path d="M150 178Q140 184 137 196M150 178Q160 186 161 198" fill="none" stroke="#AEB4C2" stroke-width="3" stroke-linecap="round"/><circle cx="137" cy="197" r="3.5" fill="#23232B"/><circle cx="161" cy="199" r="3.5" fill="#23232B"/><circle cx="150" cy="178" r="3" fill="#8C9AB3"/>`
      + `<circle cx="94" cy="192" r="8.5" fill="#DCE3EE" stroke="#8C9AB3" stroke-width="3"/><circle cx="94" cy="192" r="3.5" fill="#AEB4C2"/>`,

    e1_chefscarf: () => `<path d="M82 147Q120 166 158 147L160 157Q120 180 80 157Z" fill="#E5383B"/><path d="M84 151Q120 170 156 151" fill="none" stroke="#fff" stroke-width="1.6" stroke-dasharray="3 3" opacity=".8"/>`
      + `<path d="M115 166 103 188Q110 192 117 186Z" fill="#C72C2F"/><path d="M125 166 137 188Q130 192 123 186Z" fill="#E5383B"/>`
      + `<ellipse cx="120" cy="165" rx="9" ry="7.5" fill="#C72C2F"/><path d="M114 163q6-4 12 0" fill="none" stroke="#fff" stroke-width="1.6" opacity=".5"/>`,

    e1_crystal: u => `<defs><linearGradient id="${u}e1c" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E0D4FF"/><stop offset=".5" stop-color="#9C7BFF"/><stop offset="1" stop-color="#5EC8FF"/></linearGradient></defs>`
      + `<path d="M88 150Q120 194 152 150" fill="none" stroke="#B87D0A" stroke-width="2"/><path d="M88 150Q120 194 152 150" fill="none" stroke="#FFC93C" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 6"/>`
      + `<g class="swing"><circle cx="120" cy="174" r="3" fill="none" stroke="#FFC93C" stroke-width="2"/>`
      + `<circle class="glow" cx="120" cy="192" r="17" fill="#B79CFF" opacity=".3"/>`
      + `<path d="M120 177 128 185 126 200 120 208 114 200 112 185Z" fill="url(#${u}e1c)" stroke="#5B3FB8" stroke-width="1.5" stroke-linejoin="round"/>`
      + `<path d="M120 177V208M112 185 120 191 128 185M114 200 120 191 126 200" fill="none" stroke="#fff" stroke-width="1" opacity=".55"/>`
      + `<path d="M110 183 120 177 130 183 127 187 120 183 113 187Z" fill="#FFC93C" stroke="#B87D0A" stroke-width="1"/></g>`
      + `<g class="twinkle">${star(135, 182, .5, '#fff')}</g><g class="twinkle d2">${star(105, 199, .4, '#fff')}</g>`,

    e1_neckphones: () => `<path d="M90 160Q120 186 150 160" fill="none" stroke="#2B2B33" stroke-width="6" stroke-linecap="round"/>`
      + `<path d="M84 174q-6 14 2 26" fill="none" stroke="#2B2B33" stroke-width="2" stroke-linecap="round"/><rect x="83.5" y="198" width="5" height="9" rx="1.5" fill="#8C9AB3"/>`
      + [[86, -22], [154, 22]].map(([x, a]) => `<g transform="translate(${x} 160) rotate(${a})"><rect x="-11" y="-16" width="22" height="32" rx="10" fill="#FF453A"/><rect x="-6" y="-11" width="12" height="22" rx="6" fill="#2B2B33"/><rect x="-9" y="-13" width="3" height="12" rx="1.5" fill="#fff" opacity=".35"/></g>`).join(''),

    e1_camera: () => `<path d="M88 149 100 176M152 149 140 176" stroke="#7A4A22" stroke-width="4" stroke-linecap="round"/>`
      + `<rect x="104" y="168" width="13" height="8" rx="2" fill="#33333D"/><rect x="129" y="170" width="7" height="5" rx="1.5" fill="#FF453A"/>`
      + `<rect x="96" y="174" width="48" height="30" rx="6" fill="#33333D"/><path d="M96 183V180a6 6 0 0 1 6-6h36a6 6 0 0 1 6 6v3Z" fill="#C9CED8"/>`
      + `<circle cx="120" cy="190" r="11" fill="#6F7C92" stroke="#AEB4C2" stroke-width="3"/><circle cx="120" cy="190" r="5.5" fill="#1E3B5A"/><circle cx="117.5" cy="187.5" r="2" fill="#fff" opacity=".8"/>`
      + `<rect x="134" y="186" width="7" height="5" rx="1.5" fill="#FFE27A"/>`,

    e1_badge: () => `<path d="M88 149 116 178M152 149 124 178" stroke="#3D7BFF" stroke-width="5" stroke-linecap="round"/><path d="M96 158l3 3M144 158l-3 3M104 166l3 3M136 166l-3 3" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>`
      + `<g class="swing"><rect x="116" y="175" width="8" height="7" rx="1.5" fill="#AEB4C2"/>`
      + `<rect x="104" y="180" width="32" height="24" rx="3.5" fill="#fff" stroke="#C9CED8" stroke-width="1.5"/><path d="M104 186v-2.5a3.5 3.5 0 0 1 3.5-3.5h25a3.5 3.5 0 0 1 3.5 3.5v2.5Z" fill="#3D7BFF"/>`
      + `<rect x="108" y="189" width="9" height="11" rx="1.5" fill="#FFD9BF"/><circle cx="112.5" cy="193" r="2.3" fill="#C98C3C"/>`
      + `<path d="M121 191h11M121 195h8M121 199h10" stroke="#AEB4C2" stroke-width="1.8" stroke-linecap="round"/></g>`,

    e1_stripescarf: u => {
      const wrap = 'M82 148q38 20 76 0l4 16q-42 22-84 0Z', tail = 'M134 164h18l2 38h-18Z';
      const cols = ['#2EC4B6', '#FFD60A', '#FF6B6B'];
      return `<defs><clipPath id="${u}e1sw"><path d="${wrap}"/></clipPath><clipPath id="${u}e1st"><path d="${tail}"/></clipPath></defs>`
        + `<g clip-path="url(#${u}e1sw)">${Array.from({ length: 11 }, (_, i) => `<rect x="${78 + i * 8}" y="140" width="8" height="44" fill="${cols[i % 3]}"/>`).join('')}</g>`
        + `<path d="${wrap}" fill="none" stroke="#1F9E92" stroke-width="1.2"/>`
        + `<g clip-path="url(#${u}e1st)">${Array.from({ length: 6 }, (_, i) => `<rect x="130" y="${164 + i * 7}" width="28" height="7" fill="${cols[i % 3]}"/>`).join('')}</g>`
        + `<path d="${tail}" fill="none" stroke="#1F9E92" stroke-width="1.2"/>`
        + `<path d="M139 203v6M143 203v6M147 203v6M151 203v6" stroke="#2EC4B6" stroke-width="2.5" stroke-linecap="round"/>`;
    },

    e1_snood: () => {
      const P0 = [76, 151], P1 = [120, 192], P2 = [164, 151];
      const knit = Array.from({ length: 9 }, (_, i) => { const t = .08 + i * .105, p = qp(P0, P1, P2, t); return `<g transform="translate(${r1(p[0])} ${r1(p[1])}) rotate(${deg(qt(P0, P1, P2, t))})"><path d="M-3-8l3 4 3-4M-3-2l3 4 3-4M-3 4l3 4 3-4"/></g>`; }).join('');
      return `<path d="M78 140Q120 178 162 140Q174 150 166 162Q120 206 74 162Q66 150 78 140Z" fill="#F4B942" stroke="#D99A20" stroke-width="2"/>`
        + `<g fill="none" stroke="#D99A20" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${knit}</g>`;
    },

    e1_choker: () => `<path d="M84 148Q120 170 156 148" fill="none" stroke="#23232B" stroke-width="7" stroke-linecap="round"/><path d="M87 146.5Q120 166 153 146.5" fill="none" stroke="#4A4A58" stroke-width="1.5" stroke-linecap="round"/>`
      + `<g class="swing"><circle cx="120" cy="162" r="2.6" fill="none" stroke="#FFC93C" stroke-width="1.8"/><path d="${HEART}" transform="translate(120 169) scale(.36)" fill="#FFC93C" stroke="#E0A21C" stroke-width="3"/></g>`,

    e1_dogtag: () => {
      const tag = (x, y, a, f) => `<g transform="translate(${x} ${y}) rotate(${a})"><rect x="-7" y="-10" width="14" height="20" rx="4.5" fill="${f}" stroke="#6F7C92" stroke-width="1.4"/><circle cy="-6.5" r="1.4" fill="#6F7C92"/><path d="M-3.5-1h7M-3.5 3h5" stroke="#6F7C92" stroke-width="1.4" stroke-linecap="round"/></g>`;
      return `<path d="M88 150Q120 192 152 150" fill="none" stroke="#8C9AB3" stroke-width="1"/><path d="M88 150Q120 192 152 150" fill="none" stroke="#C9CED8" stroke-width="3.6" stroke-linecap="round" stroke-dasharray="0 4.6"/>`
        + `<g class="swing">${tag(114, 182, -10, '#AEB4C2')}${tag(125, 184, 9, '#D0D5DF')}</g>`;
    },

    e1_starchain: () => {
      const P0 = [86, 150], P1 = [120, 196], P2 = [154, 150];
      const links = Array.from({ length: 15 }, (_, i) => { const t = i / 14, p = qp(P0, P1, P2, t); return `<g transform="translate(${r1(p[0])} ${r1(p[1])}) rotate(${deg(qt(P0, P1, P2, t))})">${i % 2 ? '<ellipse rx="3.4" ry="1.2" fill="#E0A21C"/>' : '<ellipse rx="3.6" ry="2.4" fill="none" stroke="#FFC93C" stroke-width="1.8"/>'}</g>`; }).join('');
      return links + `<g class="swing"><circle cx="120" cy="176" r="3" fill="none" stroke="#FFC93C" stroke-width="2"/>`
        + star(120, 192, 2.2, '#FFD60A', ' stroke="#E0A21C" stroke-width=".9" stroke-linejoin="round"') + `<circle cx="120" cy="192.5" r="3.2" fill="#FF375F"/></g>`
        + `<g class="twinkle">${star(136, 186, .5, '#fff')}</g>`;
    },

    e1_shells: () => `<path d="M88 150Q120 198 152 150" fill="none" stroke="#C9A77C" stroke-width="1.6"/>`
      + Array.from({ length: 6 }, (_, k) => { const t = k / 5, x = r1(88 + 64 * t), y = r1(150 + 96 * t * (1 - t)); return `<circle cx="${x}" cy="${y}" r="3.2" fill="${k % 2 ? '#FF7AB6' : '#22C7E8'}"/>`; }).join('')
      + Array.from({ length: 5 }, (_, k) => { const t = .1 + k * .2, x = r1(88 + 64 * t), y = r1(150 + 96 * t * (1 - t) + 2), s = k === 2 ? 1.15 : .85; return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0-5-8 3Q0 9 8 3Z" fill="#FFE3D3" stroke="#E8A87C" stroke-width="1.2" stroke-linejoin="round"/><path d="M0-5-4 5M0-5V7M0-5 4 5" stroke="#E8A87C" stroke-width="1"/><circle cy="-5" r="1.6" fill="#E8A87C"/></g>`; }).join(''),

    e1_dotbow: () => mir(`<path d="M120 160 97 146Q91 160 97 174Z" fill="#2B3A8C" stroke="#1E2A6B" stroke-width="1.5" stroke-linejoin="round"/>` + [[101, 153], [101, 167], [108, 160], [96.5, 160]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.9" fill="#fff"/>`).join(''))
      + `<rect x="113" y="153" width="14" height="14" rx="4" fill="#1E2A6B"/><circle cx="120" cy="160" r="1.9" fill="#fff"/>`,

    e1_skinnytie: () => `<path d="M115.5 153h9l-1.6 8h-5.8Z" fill="#17171C"/><path d="M117.2 161h5.6l2.4 42-5.2 7-5.2-7Z" fill="#23232B"/><path d="M119 164l2 36" stroke="#5A5A66" stroke-width="1.2" opacity=".8"/><rect x="112" y="182" width="16" height="2.6" rx="1.3" fill="#D0D5DF"/>`,

    /* жабо: оборка вокруг шеи и три волнистые оборки каскадом */
    e1_jabot: () => {
      const C0 = [88, 149], C1 = [120, 170], C2 = [152, 149];
      const collar = Array.from({ length: 9 }, (_, i) => { const p = qp(C0, C1, C2, i / 8); return `<circle cx="${r1(p[0])}" cy="${r1(p[1] + 1)}" r="5"/>`; }).join('');
      const layer = ([ty, by, tw, bw]) => {
        const n = Math.round(bw / 8), s = bw / n, L = 120 - bw / 2, h = by - ty;
        let d = `M${120 - tw / 2} ${ty}C${120 - tw / 2 - 8} ${r1(ty + h * .45)} ${L + 8} ${r1(by - h * .45)} ${L} ${by}`;
        for (let j = 0; j < n; j++) d += `q${r1(s / 2)} 7 ${r1(s)} 0`;
        d += `C${120 + bw / 2 - 8} ${r1(by - h * .45)} ${120 + tw / 2 + 8} ${r1(ty + h * .45)} ${120 + tw / 2} ${ty}Z`;
        const ticks = Array.from({ length: n - 1 }, (_, j) => `M${r1(L + s * (j + 1))} ${by + 1}v-6`).join('');
        return `<path d="${d}" fill="#fff" stroke="#BFC6D4" stroke-width="1.4" stroke-linejoin="round"/><path d="${ticks}" stroke="#C9CED8" stroke-width="1.2" stroke-linecap="round"/>`;
      };
      return `<g fill="#fff" stroke="#BFC6D4" stroke-width="1.3">${collar}</g>`
        + [[168, 200, 18, 52], [160, 188, 14, 42], [152, 176, 10, 32]].map(layer).join('')
        + `<circle cx="120" cy="154" r="5" fill="#E5383B" stroke="#FFC93C" stroke-width="2"/>`;
    },

    e1_daisycollar: () => Array.from({ length: 11 }, (_, i) => {
      const a = (-14 + i * 20.8) * Math.PI / 180, x = r1(120 + 42 * Math.cos(a)), y = r1(150 + 20 * Math.sin(a));
      return `<ellipse cx="${x}" cy="${y}" rx="12" ry="6.5" transform="rotate(${deg([20 * Math.cos(a), 42 * Math.sin(a)])} ${x} ${y})" fill="#fff" stroke="#D0D5DF" stroke-width="1.5"/>`;
    }).join('') + `<path d="M82 151Q120 174 158 151" fill="none" stroke="#FFD23F" stroke-width="6" stroke-linecap="round"/>`,

    e1_spikecollar: () => {
      const P0 = [84, 148], P1 = [120, 172], P2 = [156, 148];
      const spikes = [.08, .22, .36, .64, .78, .92].map(t => {
        const p = qp(P0, P1, P2, t), v = qt(P0, P1, P2, t), L = Math.hypot(v[0], v[1]), tx = v[0] / L, ty = v[1] / L, nx = -ty, ny = tx;
        const bx = p[0] + nx * 3, by = p[1] + ny * 3;
        return `<path d="M${r1(bx - tx * 3.6)} ${r1(by - ty * 3.6)}L${r1(bx + nx * 9)} ${r1(by + ny * 9)}L${r1(bx + tx * 3.6)} ${r1(by + ty * 3.6)}Z"/>`;
      }).join('');
      const studs = [.15, .29, .71, .85].map(t => { const p = qp(P0, P1, P2, t); return `<circle cx="${r1(p[0])}" cy="${r1(p[1])}" r="1.8"/>`; }).join('');
      return `<g fill="#DCE3EE" stroke="#8C9AB3" stroke-width="1.2" stroke-linejoin="round">${spikes}</g><path d="M84 148Q120 172 156 148" fill="none" stroke="#23232B" stroke-width="9" stroke-linecap="round"/>`
        + `<g fill="#DCE3EE">${studs}</g><circle cx="120" cy="167" r="4.5" fill="none" stroke="#DCE3EE" stroke-width="2.4"/>`;
    },

    e1_heartlocket: () => `<path d="M90 150Q120 190 150 150" fill="none" stroke="#E0A21C" stroke-width="1.4"/><path d="M90 150Q120 190 150 150" fill="none" stroke="#FFC93C" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 4"/>`
      + `<g class="swing"><circle cx="120" cy="172" r="2.6" fill="none" stroke="#E0A21C" stroke-width="1.6"/>`
      + `<path d="${HEART}" transform="translate(120 184) scale(.78)" fill="#FFC93C" stroke="#E0A21C" stroke-width="2.4" stroke-linejoin="round"/>`
      + `<path d="${HEART}" transform="translate(120 184) scale(.5)" fill="#FF5C8A"/><path d="M111 178q2-4 6-4" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".7"/></g>`,

    e1_pasta: () => {
      const cols = ['#FF453A', '#FFD60A', '#30D158', '#3D7BFF', '#FF7AB6', '#F2C987'];
      const P0 = [88, 150], P1 = [120, 198], P2 = [152, 150];
      return `<path d="M88 150Q120 198 152 150" fill="none" stroke="#E4E7EE" stroke-width="1.6"/>`
        + Array.from({ length: 9 }, (_, i) => { const t = (i + .5) / 9, p = qp(P0, P1, P2, t), a = r1(deg(qt(P0, P1, P2, t)) + (i % 2 ? 18 : -18)); return `<g transform="translate(${r1(p[0])} ${r1(p[1])}) rotate(${a})"><path d="M-5-1.5Q0 5.5 5-1.5" fill="none" stroke="#000" stroke-opacity=".18" stroke-width="7"/><path d="M-5-1.5Q0 5.5 5-1.5" fill="none" stroke="${cols[i % 6]}" stroke-width="5.5"/><path d="M-4-.6Q0 4.4 4-.6" fill="none" stroke="#fff" stroke-width="1.2" opacity=".4"/></g>`; }).join('');
    },

    e1_bestmedal: () => `<path d="M94 148 114 184M146 148 126 184" stroke="#E5383B" stroke-width="10"/><path d="M94 148 114 184M146 148 126 184" stroke="#fff" stroke-width="3"/>`
      + `<g class="swing"><rect x="112" y="180" width="16" height="7" rx="2" fill="#E0A21C"/>`
      + `<circle cx="120" cy="198" r="17" fill="#FFC93C" stroke="#E0A21C" stroke-width="3"/><circle cx="120" cy="198" r="11.5" fill="none" stroke="#E0A21C" stroke-width="1.2"/>`
      + mir(Array.from({ length: 4 }, (_, i) => { const g = 130 + i * 22, a = g * Math.PI / 180, x = r1(120 + 14.3 * Math.cos(a)), y = r1(198 + 14.3 * Math.sin(a)); return `<ellipse cx="${x}" cy="${y}" rx="3.2" ry="1.5" transform="rotate(${g + 90} ${x} ${y})" fill="#6FAF3F"/>`; }).join(''))
      + `<path d="M112 197q4-3 8 0 4-3 8 0v8q-4-3-8 0-4-3-8 0Z" fill="#fff" stroke="#B87D0A" stroke-width="1.2" stroke-linejoin="round"/><path d="M120 197v8" stroke="#B87D0A" stroke-width="1"/>`
      + star(120, 190.5, .5, '#fff') + `</g>`
      + `<g class="twinkle">${star(138, 186, .5, '#fff')}</g>`,

    e1_cowboyscarf: () => `<path d="M82 148Q120 166 158 148L160 156Q120 178 80 156Z" fill="#2F6FD6"/>`
      + `<path d="M88 154Q120 170 152 154L116 196Z" fill="#2F6FD6" stroke="#1F4DB8" stroke-width="1.5" stroke-linejoin="round"/>`
      + `<path d="M95 158.5Q120 171 145 158.5L117 189Z" fill="none" stroke="#fff" stroke-width="1.4" stroke-dasharray="2 2.5" opacity=".8"/>`
      + [[107, 165, -20], [126, 166, 25], [117, 178, 0]].map(([x, y, a]) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0 4C-5 1-3-6 1-6 4-6 5-2 3 0" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/><circle cx=".5" cy="-1.5" r="1.1" fill="#fff"/></g>`).join('')
      + `<path d="M147 159l14 13-9 2ZM145 161l3 17-8-5Z" fill="#1F4DB8"/><ellipse cx="146" cy="157" rx="6" ry="5" fill="#2459BF"/>`,

    e1_bigbow: () => `<path d="M115 164 100 206 108 201 113 209 121 166Z" fill="#E13D8A"/><path d="M125 164 140 206 132 201 127 209 119 166Z" fill="#FF5CA8"/>`
      + mir(`<path d="M120 160C102 138 68 138 68 160S102 182 120 160Z" fill="#FF5CA8" stroke="#E13D8A" stroke-width="2.5" stroke-linejoin="round"/><path d="M118 160C104 150 86 150 80 158" fill="none" stroke="#E13D8A" stroke-width="2" stroke-linecap="round" opacity=".6"/><path d="M76 152q4-6 12-7" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".45"/>`)
      + `<ellipse cx="120" cy="160" rx="9" ry="10" fill="#E13D8A"/><path d="M116 156q4-2 8 0" fill="none" stroke="#fff" stroke-width="1.6" opacity=".5"/>`,
  });
})();

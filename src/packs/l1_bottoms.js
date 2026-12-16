/* =====================================================================
   Пакет l1: низ (штаны, шорты, юбки) и пояса
   Штанины — слой legs (под обувью), низ тела — hip (обрезан по телу),
   юбки — free (поверх тела). Пояса — функция (обрезана по телу) или { free }.
   ===================================================================== */
(() => {
  'use strict';

  /* ---------- помощники ---------- */
  const FLIP = ' transform="translate(240 0) scale(-1 1)"';
  const BODY = '<rect x="78" y="140" width="84" height="90" rx="38"/>';
  const r1 = n => Math.round(n * 10) / 10;
  /* левая штанина: верх y204, низ y1; o/i — внешний и внутренний край вверху, ob/ib — внизу */
  const leg = (y1, o = 92, i = 117, ob = o, ib = i, r = 4) => `M${o} 204H${i}L${ib} ${y1 - r}Q${ib} ${y1} ${ib - r} ${y1}H${ob + r}Q${ob} ${y1} ${ob} ${y1 - r}Z`;
  /* шаг между штанинами */
  const crotch = y => `M106 204H134V${y - 6}Q134 ${y} 128 ${y}H112Q106 ${y} 106 ${y - 6}Z`;
  /* путь + его зеркальная копия (годится и внутри clipPath) */
  const both = (d, a) => `<path d="${d}"${a}/><path d="${d}"${a}${FLIP}/>`;
  const pants = (d, col, cy = 234) => both(d, ` fill="${col}"`) + `<path d="${crotch(cy)}" fill="${col}"/>`;
  const pclip = (id, d, cy = 234) => `<clipPath id="${id}">${both(d, '')}<path d="${crotch(cy)}"/></clipPath>`;
  const hip = (col, wb) => `<rect x="70" y="196" width="100" height="40" fill="${col}"/>` + (wb ? `<rect x="70" y="196" width="100" height="7" fill="${wb}"/>` : '');
  const ln = (d, col, w, extra = '') => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}"${extra}/>`;
  const RND = ' stroke-linecap="round"';
  /* слой free, обрезанный по телу своим clipPath */
  const inBody = (u, k, s) => `<clipPath id="${u}${k}">${BODY}</clipPath><g clip-path="url(#${u}${k})">${s}</g>`;

  /* джинсовый верх штанов: пояс, кармашки, ширинка, пуговица */
  const jeansHip = (col, dk, st) => hip(col, dk)
    + mir(ln('M84 205q10 12 22 4', st, 1.5, ' stroke-dasharray="3 2"') + `<rect x="88" y="196" width="4" height="9" rx="1" fill="${dk}"/>`)
    + ln('M120 204v19', dk, 2) + `<circle cx="120" cy="199.500" r="2.400" fill="${st}"/>`;
  const jeans = (col, dk, st) => ({
    legs: () => pants(leg(248), col) + mir(ln('M93 242h23', dk, 2.5) + ln('M97 224v16', st, 1.3, ' stroke-dasharray="3 2"')),
    hip: () => jeansHip(col, dk, st),
  });

  const palm = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0q3-8 1-15" fill="none" stroke="#9A6A3C" stroke-width="2.600" stroke-linecap="round"/><path d="M1-15q-9-5-13 2M1-15q9-5 13 2M1-15q-5-8-11-7M1-15q6-8 12-6" fill="none" stroke="#1F9E5B" stroke-width="3" stroke-linecap="round"/></g>`;
  const star = (x, y, s = 0.45, col = '#FFE27A') => `<path d="${STAR}" transform="translate(${x} ${y}) scale(${s})" fill="${col}"/>`;
  const moon = (x, y, base) => `<circle cx="${x}" cy="${y}" r="3.600" fill="#FFF3B0"/><circle cx="${x + 1.8}" cy="${y - 1.4}" r="3" fill="${base}"/>`;
  const blobs = list => list.map(b => `<ellipse cx="${b[0]}" cy="${b[1]}" rx="${b[2]}" ry="${b[3]}" transform="rotate(${b[4]} ${b[0]} ${b[1]})" fill="${b[5]}"/>`).join('');
  const spark = (x, y, s, cls) => `<path class="${cls}" d="M${x} ${r1(y - s)}L${r1(x + s * 0.28)} ${r1(y - s * 0.28)} ${r1(x + s)} ${y} ${r1(x + s * 0.28)} ${r1(y + s * 0.28)} ${x} ${r1(y + s)} ${r1(x - s * 0.28)} ${r1(y + s * 0.28)} ${r1(x - s)} ${y} ${r1(x - s * 0.28)} ${r1(y - s * 0.28)}Z" fill="#fff"/>`;
  const CAM = ['#4B5833', '#9A9663', '#3A3326'];

  /* ---------- каталог ---------- */
  const PANTS_VB = '80 184 80 80', SHORTS_VB = '80 178 80 80', SKIRT_VB = '64 164 112 112', BELT_VB = '72 180 96 50';
  ITEMS.push(
    /* низ: костюмы */
    { id: 'l1_pirate', slot: 'legs', name: 'Бриджи пирата', price: 210, rar: 'r', set: 'pirate', vb: PANTS_VB },
    { id: 'l1_ninja', slot: 'legs', name: 'Штаны ниндзя', price: 190, rar: 'r', set: 'ninja', vb: PANTS_VB },
    { id: 'l1_space', slot: 'legs', name: 'Штаны скафандра', price: 480, rar: 'e', set: 'space', vb: PANTS_VB, shop: false },
    { id: 'l1_greaves', slot: 'legs', name: 'Поножи', price: 520, rar: 'e', set: 'knight', vb: PANTS_VB, shop: false },
    { id: 'l1_fringe', slot: 'legs', name: 'Джинсы с бахромой', price: 240, rar: 'r', set: 'cowboy', vb: PANTS_VB },
    { id: 'l1_ripped', slot: 'legs', name: 'Рваные джинсы', price: 200, rar: 'r', set: 'rock', vb: PANTS_VB, shop: false },
    { id: 'l1_cargo', slot: 'legs', name: 'Карго', price: 170, rar: 'r', set: 'street', vb: PANTS_VB },
    { id: 'l1_herotights', slot: 'legs', name: 'Трико героя', price: 440, rar: 'e', set: 'hero', vb: PANTS_VB, shop: false },
    { id: 'l1_palms', slot: 'legs', name: 'Шорты с пальмами', price: 150, rar: 'r', set: 'beach', vb: SHORTS_VB },
    { id: 'l1_sportshorts', slot: 'legs', name: 'Спортивные шорты', price: 70, rar: 'c', set: 'sport', vb: SHORTS_VB },
    { id: 'l1_hakama', slot: 'legs', name: 'Хакама', price: 560, rar: 'e', set: 'samurai', vb: '66 168 108 108', shop: false },
    { id: 'l1_flares', slot: 'legs', name: 'Брюки-клёш', price: 880, rar: 'l', set: 'disco', vb: PANTS_VB, shop: false },
    /* низ: обычные */
    { id: 'l1_jeans', slot: 'legs', name: 'Синие джинсы', price: 60, rar: 'c', vb: PANTS_VB },
    { id: 'l1_blackjeans', slot: 'legs', name: 'Чёрные джинсы', price: 70, rar: 'c', vb: PANTS_VB },
    { id: 'l1_shorts', slot: 'legs', name: 'Шорты', price: 40, rar: 'c', vb: SHORTS_VB },
    { id: 'l1_joggers', slot: 'legs', name: 'Джоггеры', price: 65, rar: 'c', vb: PANTS_VB },
    { id: 'l1_track', slot: 'legs', name: 'Треники с лампасами', price: 130, rar: 'r', vb: PANTS_VB },
    { id: 'l1_aline', slot: 'legs', name: 'Юбка-трапеция', price: 75, rar: 'c', vb: SKIRT_VB },
    { id: 'l1_pleated', slot: 'legs', name: 'Юбка-плиссе', price: 140, rar: 'r', vb: SKIRT_VB },
    { id: 'l1_kilt', slot: 'legs', name: 'Килт', price: 360, rar: 'e', vb: SKIRT_VB, shop: false },
    { id: 'l1_leggings', slot: 'legs', name: 'Леггинсы', price: 50, rar: 'c', vb: PANTS_VB },
    { id: 'l1_overalls', slot: 'legs', name: 'Комбинезон-шорты', price: 160, rar: 'r', vb: '70 136 100 104' },
    { id: 'l1_pajama', slot: 'legs', name: 'Пижамные штаны', price: 90, rar: 'c', vb: PANTS_VB },
    { id: 'l1_camo', slot: 'legs', name: 'Камуфляж', price: 180, rar: 'r', vb: PANTS_VB, shop: false },
    { id: 'l1_chinos', slot: 'legs', name: 'Чиносы', price: 80, rar: 'c', vb: PANTS_VB },
    { id: 'l1_cargoshorts', slot: 'legs', name: 'Шорты-карго', price: 85, rar: 'c', vb: SHORTS_VB },
    /* пояса */
    { id: 'l1_demontail', slot: 'belt', name: 'Хвост демона', price: 900, rar: 'l', set: 'demon', vb: '4 136 96 96', shop: false },
    { id: 'l1_chainbelt', slot: 'belt', name: 'Цепь-ремень', price: 210, rar: 'r', vb: BELT_VB },
    { id: 'l1_skullbelt', slot: 'belt', name: 'Ремень с черепом', price: 180, rar: 'r', vb: BELT_VB },
    { id: 'l1_banana', slot: 'belt', name: 'Сумка-банан', price: 110, rar: 'c', vb: BELT_VB },
    { id: 'l1_toolbelt', slot: 'belt', name: 'Пояс с инструментами', price: 340, rar: 'e', vb: '68 178 104 58', shop: false },
    { id: 'l1_sash', slot: 'belt', name: 'Атласный кушак', price: 150, rar: 'r', vb: '66 186 108 54' },
    { id: 'l1_obi', slot: 'belt', name: 'Пояс-оби', price: 400, rar: 'e', vb: BELT_VB, shop: false },
    { id: 'l1_rope', slot: 'belt', name: 'Верёвочный пояс', price: 45, rar: 'c', vb: '72 186 96 52' },
    { id: 'l1_starbelt', slot: 'belt', name: 'Ремень со звёздами', price: 130, rar: 'r', vb: BELT_VB },
    { id: 'l1_pencils', slot: 'belt', name: 'Кобура для карандашей', price: 380, rar: 'e', vb: '66 172 108 64', shop: false }
  );

  /* ---------- графика ---------- */
  Object.assign(ITEM_ART, {
    /* ===== низ: костюмы ===== */
    l1_pirate: {
      legs: u => {
        const d = leg(238, 87, 118, 91, 117);
        return pclip(`${u}lp`, d, 232) + pants(d, '#FFF1DC', 232)
          + `<g clip-path="url(#${u}lp)">` + Array.from({ length: 5 }, (_, k) => `<rect x="80" y="${206 + k * 8}" width="80" height="4.500" fill="#D93B40"/>`).join('') + `</g>`
          + mir(`<path d="M92 238H116V241L113 245 110 241 107 245 104 241 101 245 98 241 95 245 92 241Z" fill="#FFF1DC"/><rect x="90" y="234" width="28" height="5" rx="2.500" fill="#3A2416"/>` + ln('M92 237l-4 7M95 238l-1 7', '#3A2416', 2, RND));
      },
      hip: () => hip('#FFF1DC') + Array.from({ length: 5 }, (_, k) => `<rect x="70" y="${198 + k * 8}" width="100" height="4.500" fill="#D93B40"/>`).join('')
        + `<g transform="rotate(8 140 214)"><rect x="133" y="208" width="13" height="12" rx="1.500" fill="#B9814A"/>${ln('M135 210h9v8h-9Z', '#7A4A22', 1, ' stroke-dasharray="2 1.500"')}</g>`,
    },
    l1_ninja: {
      legs: () => pants(leg(248, 88, 118, 93, 116), '#2B2B3A')
        + mir(`<rect x="92" y="230" width="25" height="18" rx="4" fill="#55556A"/>` + ln('M93 235l23-4M93 240l23-4M93 245l23-4', '#3A3A4C', 1.8) + ln('M99 222q3 5 0 9', '#1C1C27', 2, RND)),
      hip: () => hip('#2B2B3A') + ln('M100 198q6 14 2 30M140 198q-6 14-2 30', '#1C1C27', 2.2),
    },
    l1_space: {
      legs: () => pants(leg(248, 88, 118, 90, 117), '#F3F5FA')
        + mir(`<rect x="89.500" y="206" width="4.500" height="34" fill="#FF8A3D"/>` + ln('M89 226h28M89 231h28', '#C9CED8', 2.4) + `<rect x="89" y="239" width="29" height="9" rx="4" fill="#AEB4C2"/>` + ln('M90 243.500h27', '#8C9AB3', 1.4)),
      hip: () => hip('#F3F5FA', '#C9CED8')
        + `<rect x="84" y="208" width="18" height="11" rx="3" fill="#3D7BFF"/><circle cx="89" cy="213.500" r="2" fill="#FF453A"/><circle cx="96" cy="213.500" r="2" fill="#FFD60A"/>`
        + `<circle cx="146" cy="214" r="6" fill="#fff" stroke="#3D7BFF" stroke-width="2"/>` + star(146, 214, 0.55, '#FF8A3D'),
    },
    l1_greaves: {
      legs: () => pants(leg(248, 91, 117, 92, 116), '#B7C1D1')
        + mir(ln('M92 222h24M92 239h24', '#8C9AB3', 2.2)
          + `<circle cx="104" cy="230.500" r="7.500" fill="#E3E9F2" stroke="#8C9AB3" stroke-width="2"/><circle cx="104" cy="230.500" r="1.800" fill="#8C9AB3"/>`
          + ln('M97 242v4', '#E3E9F2', 2.5, RND) + `<circle cx="95" cy="244" r="1.300" fill="#6F7C92"/><circle cx="113" cy="244" r="1.300" fill="#6F7C92"/>`),
      hip: () => hip('#9AA6BA')
        + ln(Array.from({ length: 7 }, (_, r) => Array.from({ length: 17 }, (_, k) => `M${70 + k * 6 + (r % 2) * 3} ${r1(206 + r * 4.5)}q3 3.500 6 0`).join('')).join(''), '#6F7C92', 1.3)
        + `<rect x="70" y="196" width="100" height="10" fill="#B7C1D1"/>` + ln('M70 206h100', '#8C9AB3', 2)
        + [84, 100, 140, 156].map(x => `<circle cx="${x}" cy="201" r="1.600" fill="#6F7C92"/>`).join(''),
    },
    l1_fringe: {
      legs: () => pants(leg(248), '#4A7BD0')
        + mir(ln('M108 242h8', '#2F5BA8', 2.5) + `<path d="M91 206H107V244Q107 248 103 248H95Q91 248 91 244Z" fill="#9A5B22"/>`
          + ln(Array.from({ length: 9 }, (_, k) => `M91 ${212 + k * 4}l-6 3`).join(''), '#B9814A', 2.2, RND)),
      hip: () => jeansHip('#4A7BD0', '#2F5BA8', '#F2B33D')
        + mir(`<path d="M70 203H98Q93 216 95 236H70Z" fill="#9A5B22"/><circle cx="89" cy="215" r="3.200" fill="#DCE3EE" stroke="#8C9AB3" stroke-width="1.200"/>`),
    },
    l1_ripped: {
      legs: (u, c) => {
        const sk = c.limb || c.dark;
        return pants(leg(248), '#3A3F52')
          + `<ellipse cx="104" cy="232" rx="7.500" ry="4.500" fill="${sk}"/><ellipse cx="137" cy="240" rx="6" ry="3.500" fill="${sk}"/><ellipse cx="99" cy="243" rx="3.500" ry="2" fill="${sk}"/>`
          + ln('M97.500 231h13M98.500 234h11M132 240h10', '#E8EEF6', 1.3) + mir(ln('M92 246h24', '#262A38', 2))
          + `<g transform="rotate(-20 141 228)"><rect x="136" y="226" width="11" height="3.600" rx="1.800" fill="none" stroke="#DCE3EE" stroke-width="1.300"/><circle cx="136.500" cy="227.800" r="1.800" fill="#DCE3EE"/></g>`;
      },
      hip: () => hip('#3A3F52', '#262A38') + ln('M139 206q5 22 17 4', '#C9CED8', 2.6, ' stroke-dasharray="2.200 2" stroke-linecap="round"') + `<circle cx="120" cy="199.500" r="2.400" fill="#C9CED8"/>`,
    },
    l1_cargo: {
      legs: () => pants(leg(248, 89, 118, 93, 116), '#7C8B5A')
        + mir(`<rect x="92" y="241" width="25" height="7" rx="3" fill="#5E6B42"/>` + ln('M106 231q4 3 8 2', '#5E6B42', 1.6, RND)
          + `<rect x="83" y="222" width="16" height="15" rx="3" fill="#8A9A64" stroke="#5E6B42" stroke-width="1.400"/><rect x="83" y="222" width="16" height="5" rx="2" fill="#5E6B42"/><circle cx="91" cy="229.500" r="1.400" fill="#3E4A2A"/>`),
      hip: () => hip('#7C8B5A', '#5E6B42') + mir(ln('M86 204q6 10 4 20', '#5E6B42', 1.6)) + `<circle cx="120" cy="199.500" r="2.400" fill="#C9CED8"/>`
        + `<path d="M150 204v20" stroke="#23232B" stroke-width="3.200"/><rect x="147.500" y="222" width="5" height="5" rx="1" fill="#C9CED8"/>`,
    },
    l1_herotights: {
      legs: () => pants(leg(248, 93, 117, 94, 116), '#2F6BFF') + mir(ln('M95.500 212V246', '#FFD60A', 2.6))
        + `<path d="M90 204H150V214Q138 224 126 237H114Q102 224 90 214Z" fill="#E5383B"/>`,
      hip: () => hip('#2F6BFF') + `<path d="M70 211Q120 203 170 211V240H70Z" fill="#E5383B"/>` + ln('M70 211Q120 203 170 211', '#FFD60A', 3),
    },
    l1_palms: {
      legs: () => pants(leg(240, 89, 118, 88, 118), '#22C7E8', 232) + mir(ln('M89 236h29', '#12A2C2', 2.5) + `<circle cx="103" cy="231" r="2.600" fill="#FFD60A"/>`),
      hip: () => hip('#22C7E8') + palm(94, 228, 0.95) + palm(146, 226, 0.85)
        + `<circle cx="120" cy="218" r="3" fill="#FFD60A"/><circle cx="110" cy="226" r="2" fill="#FF7AB6"/>` + ln('M114 199l-3 10M126 199l3 10', '#fff', 2, RND),
    },
    l1_sportshorts: {
      legs: () => pants(leg(236, 90, 118, 89, 118), '#FF453A', 232) + mir(ln('M91.500 206V235', '#fff', 3) + ln('M90 233.500h28', '#fff', 2)),
      hip: () => hip('#FF453A', '#fff') + ln('M84 203Q87 218 91.500 232M156 203Q153 218 148.500 232', '#fff', 3) + ln('M117 203l-3 10M123 203l3 10', '#fff', 1.8, RND),
    },
    l1_hakama: {
      legs: () => mir(`<path d="M79 200H120V248H71Q73 222 79 200Z" fill="#2F3A66"/>` + ln('M90 202 84 248M102 202 99 248M112 202 111 248', '#1E2648', 2)) + ln('M120 226V248', '#141A36', 3),
      hip: () => hip('#2F3A66') + mir(ln('M90 196V230M102 196V230M112 196V230', '#1E2648', 2))
        + ln('M78 199Q120 209 162 199', '#ECE6D8', 3.2) + ln('M113 204l14 7M127 204l-14 7', '#ECE6D8', 3, RND),
    },
    l1_flares: {
      legs: u => {
        const d = 'M92 204H117V226Q117 240 119 249H83Q89 240 92 226Z';
        return `<defs><linearGradient id="${u}fg" x1="0" y1="200" x2="0" y2="250" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#9B4DFF"/><stop offset="1" stop-color="#FF4FB8"/></linearGradient></defs>`
          + both(d, ` fill="url(#${u}fg)"`) + `<path d="${crotch(234)}" fill="url(#${u}fg)"/>`
          + mir(ln('M84 246.500Q101 244.500 118.500 246.500', '#FFD60A', 2.6) + ln('M104 228V243', '#fff', 1.4, ' opacity=".35"'))
          + spark(97, 236, 3.5, 'twinkle') + spark(141, 241, 3, 'twinkle d2') + spark(112, 243, 2.5, 'twinkle d3') + spark(132, 230, 2.5, 'twinkle');
      },
      hip: u => `<defs><linearGradient id="${u}fh" x1="0" y1="200" x2="0" y2="250" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#9B4DFF"/><stop offset="1" stop-color="#FF4FB8"/></linearGradient></defs>`
        + `<rect x="70" y="196" width="100" height="40" fill="url(#${u}fh)"/>` + `<rect x="70" y="196" width="100" height="7" fill="#7A2FE0"/>`
        + spark(92, 214, 3, 'twinkle d2') + spark(148, 220, 3.5, 'twinkle') + spark(118, 224, 2.5, 'twinkle d3')
        + [[104, 210], [132, 212], [84, 224], [156, 208], [124, 216]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="1.300" fill="#fff" opacity=".6"/>`).join(''),
    },

    /* ===== низ: обычные ===== */
    l1_jeans: jeans('#4A7BD0', '#2F5BA8', '#F2B33D'),
    l1_blackjeans: jeans('#34343F', '#202028', '#9AA0AE'),
    l1_shorts: {
      legs: () => pants(leg(236, 91, 118, 90, 118), '#7FB2EE', 232)
        + mir(ln(Array.from({ length: 9 }, (_, k) => `M${r1(91.5 + k * 3.2)} 235v3.500`).join(''), '#EAF2FC', 1.3)),
      hip: () => jeansHip('#7FB2EE', '#5A90D6', '#F2B33D'),
    },
    l1_joggers: {
      legs: () => pants(leg(248, 90, 118, 94, 115), '#A5ABB8')
        + mir(`<rect x="94" y="240" width="21" height="8" rx="3" fill="#878D9B"/>` + ln('M98 241v6M102 241v6M106 241v6M110 241v6', '#9AA0AE', 1.2) + ln('M99 229q6 3 12 0', '#878D9B', 1.5, RND)),
      hip: () => hip('#A5ABB8', '#878D9B') + mir(ln('M86 205q5 8 6 16', '#878D9B', 1.5))
        + ln('M116 203l-2 12M124 203l2 12', '#fff', 1.8, RND) + `<circle cx="114" cy="216" r="1.800" fill="#fff"/><circle cx="126" cy="216" r="1.800" fill="#fff"/>`,
    },
    l1_track: {
      legs: () => pants(leg(248, 91, 117), '#22306B') + `<ellipse cx="104" cy="233" rx="8" ry="5" fill="#2C3C82"/><ellipse cx="136" cy="233" rx="8" ry="5" fill="#2C3C82"/>`
        + mir(ln('M93.500 206V248M98 206V248', '#fff', 2.2)),
      hip: () => hip('#22306B', '#161F4A') + mir(ln('M84 197Q86 214 93.500 232M88.500 197Q90.500 214 98 232', '#fff', 2.2)) + ln('M117 203l-2 10M123 203l2 10', '#fff', 1.6, RND),
    },
    l1_aline: {
      hip: () => hip('#FF6B81'),
      free: () => `<path d="M78 196H162L173 238Q120 245 67 238Z" fill="#FF6B81"/><path d="M78 196H162L163 203H77Z" fill="#E04E66"/>`
        + ln('M71 233Q120 240 169 233', '#FFC2CC', 1.6, ' stroke-dasharray="3 2.500"') + ln('M120 203V239', '#E04E66', 1.2)
        + [211, 220, 229].map(y => `<circle cx="120" cy="${y}" r="2.400" fill="#fff"/>`).join(''),
    },
    l1_pleated: {
      hip: () => hip('#8C6FE0'),
      free: () => Array.from({ length: 10 }, (_, k) => `<path d="M${r1(78 + 8.4 * k)} 196H${r1(78 + 8.4 * (k + 1))}L${r1(66 + 10.8 * (k + 1))} 238H${r1(66 + 10.8 * k)}Z" fill="${k % 2 ? '#8468D8' : '#A08AEC'}"/>`).join('')
        + `<rect x="78" y="196" width="84" height="7" fill="#6A4FC2"/>` + ln('M67.500 232h105', '#fff', 2),
    },
    l1_kilt: {
      hip: () => hip('#B0281E'),
      free: u => {
        const d = 'M78 196H162L167 236H73Z';
        return `<clipPath id="${u}kc"><path d="${d}"/></clipPath><path d="${d}" fill="#B0281E"/><g clip-path="url(#${u}kc)">`
          + [80, 104, 128, 152].map(x => `<rect x="${x}" y="190" width="10" height="50" fill="#1F6B45" opacity=".75"/>`).join('')
          + [202, 222].map(y => `<rect x="70" y="${y}" width="100" height="9" fill="#1F6B45" opacity=".75"/>`).join('')
          + ln([94, 118, 142, 166].map(x => `M${x} 190v50`).join('') + 'M70 216h100M70 234h100', '#FFD60A', 1.2)
          + ln([77, 101, 125, 149].map(x => `M${x} 190v50`).join(''), '#1F2B5A', 1) + `</g>`
          + ln('M150 200l3 36', '#7A1A14', 1.6) + ln('M156 218v12', '#DCE3EE', 2, RND) + `<circle cx="156" cy="217" r="2.600" fill="#DCE3EE" stroke="#8C9AB3" stroke-width="1"/>`
          + `<path d="M110 208h20v12q0 9-10 9t-10-9Z" fill="#6B4423"/><path d="M113 211h14v6q0 6-7 6t-7-6Z" fill="#F3EEE4"/>`
          + ln('M117 223v8M123 223v8', '#2B2B33', 2.2, RND);
      },
    },
    l1_leggings: {
      legs: () => pants(leg(248, 93.5, 116.5, 94, 116), '#E2457E') + mir(ln('M98.500 222V243', '#F58CB0', 2.4, ' stroke-linecap="round" opacity=".8"') + ln('M94 245.500h22', '#C22F66', 1.6)),
      hip: () => hip('#E2457E', '#C22F66'),
    },
    l1_overalls: {
      legs: () => pants(leg(236, 90, 118, 89, 118), '#4F86D6', 232)
        + mir(`<rect x="89" y="229" width="29" height="7" rx="2" fill="#7FA9E6"/>` + ln('M90 231.500h27', '#FFC93C', 1, ' stroke-dasharray="2 1.500"')),
      hip: () => hip('#4F86D6') + ln('M108 214q12 10 24 0', '#FFC93C', 1.3, ' stroke-dasharray="2 1.600"'),
      free: u => inBody(u, 'oc', `<rect x="70" y="198" width="100" height="12" fill="#4F86D6"/>`
        + ln('M102 172 96 138M138 172l6-34', '#4F86D6', 7, RND)
        + `<rect x="99" y="168" width="42" height="40" rx="6" fill="#4F86D6"/><rect x="109" y="177" width="22" height="13" rx="3" fill="#3568B8"/>`
        + ln('M102.500 171.500h35v36h-35Z', '#FFC93C', 1, ' stroke-dasharray="2 1.600"') + ln('M70 210h100', '#3568B8', 1.5))
        + `<circle cx="104" cy="174" r="3.200" fill="#FFC93C"/><circle cx="136" cy="174" r="3.200" fill="#FFC93C"/>`,
    },
    l1_pajama: {
      legs: () => pants(leg(248, 90, 118, 91, 117), '#A9BDF5') + star(100, 235) + moon(110, 240, '#A9BDF5') + star(140, 239) + moon(131, 233, '#A9BDF5') + star(146, 230, 0.35)
        + mir(`<rect x="91" y="242" width="26" height="6" rx="2.500" fill="#F3F6FB"/>`),
      hip: () => hip('#A9BDF5', '#F3F6FB') + star(88, 214) + moon(104, 222, '#A9BDF5') + star(124, 216, 0.4) + moon(142, 210, '#A9BDF5') + star(152, 222) + star(110, 208, 0.35)
        + ln('M116 203q-6 6-8 2M124 203q6 6 8 2', '#fff', 2, RND),
    },
    l1_camo: {
      legs: u => {
        const d = leg(248, 90, 118, 92, 117);
        return pclip(`${u}cc`, d) + pants(d, '#6E7B4C') + `<g clip-path="url(#${u}cc)">`
          + blobs([[98, 229, 7, 4, 20, CAM[0]], [111, 239, 6, 3.5, -30, CAM[1]], [96, 245, 6, 3, 10, CAM[2]], [136, 228, 6, 4, -20, CAM[1]], [145, 239, 7, 3.5, 30, CAM[0]],
            [129, 245, 6, 3, 0, CAM[2]], [113, 228, 5, 3, 40, CAM[2]], [128, 236, 4, 3, 10, CAM[0]], [104, 236, 3.5, 2.5, 0, CAM[1]]]) + `</g>`;
      },
      hip: () => hip('#6E7B4C') + blobs([[84, 210, 9, 5, 20, CAM[0]], [104, 220, 8, 5, -15, CAM[1]], [124, 206, 10, 5, 10, CAM[2]], [146, 214, 9, 6, -25, CAM[0]],
        [96, 228, 7, 4, 0, CAM[2]], [136, 226, 8, 4, 30, CAM[1]], [158, 203, 6, 4, 0, CAM[1]], [110, 200, 7, 3, 0, CAM[0]], [86, 222, 5, 3, 40, CAM[1]]]),
    },
    l1_chinos: {
      legs: () => pants(leg(246, 92, 117, 93, 116), '#D8BC8A') + mir(`<rect x="93" y="240" width="23" height="6" rx="2" fill="#E8D6B2"/>` + ln('M104.500 226V240', '#BFA06B', 1.3)),
      hip: () => hip('#D8BC8A', '#BFA06B') + mir(ln('M86 204q5 8 7 18', '#BFA06B', 1.6) + `<rect x="92" y="196" width="4" height="9" rx="1" fill="#BFA06B"/>`)
        + ln('M120 204v18', '#BFA06B', 1.6) + `<circle cx="120" cy="199.500" r="2.200" fill="#7A5A30"/>`,
    },
    l1_cargoshorts: {
      legs: () => pants(leg(238, 89, 118, 89, 118), '#B59D6C', 232)
        + mir(ln('M89 234.500h29', '#8F7A4F', 2) + `<rect x="83" y="222" width="15" height="13" rx="2.500" fill="#C4AE80" stroke="#8F7A4F" stroke-width="1.300"/><rect x="83" y="222" width="15" height="4.500" rx="2" fill="#8F7A4F"/>`),
      hip: () => hip('#B59D6C', '#8F7A4F') + mir(ln('M86 204q6 9 6 19', '#8F7A4F', 1.6)) + `<circle cx="120" cy="199.500" r="2.200" fill="#5A4A2A"/>`,
    },

    /* ===== пояса ===== */
    l1_demontail: {
      free: () => `<g class="sway" style="transform-origin:87px 214px">`
        + ln('M87 214C60 226 38 210 42 188S36 162 26 158', '#8E1520', 9, RND) + ln('M87 214C60 226 38 210 42 188S36 162 26 158', '#E5383B', 5.5, RND)
        + `<path d="M14 144 21 167.500 26 158 36.200 154.500Z" fill="#E5383B" stroke="#8E1520" stroke-width="2.200" stroke-linejoin="round"/></g>`,
    },
    l1_chainbelt: () => `<rect x="74" y="201" width="92" height="6" fill="#2B2B33"/>`
      + Array.from({ length: 13 }, (_, i) => { const x = 78 + i * 7; return i % 2 ? `<rect x="${x - 1.6}" y="200" width="3.200" height="8" rx="1.600" fill="#AEB4C2"/>` : `<ellipse cx="${x}" cy="204" rx="5" ry="3.400" fill="none" stroke="#DCE3EE" stroke-width="2.200"/>`; }).join('')
      + ln('M100 207Q121 232 142 207', '#C9CED8', 3, ' stroke-dasharray="3 2.400" stroke-linecap="round"')
      + ln('M115 200v-3a5 5 0 0 1 10 0v3', '#C9CED8', 2.5) + `<rect x="112" y="199" width="16" height="13" rx="3" fill="#FFC93C" stroke="#E0A21C" stroke-width="1.500"/><circle cx="120" cy="205" r="1.800" fill="#7A5200"/>`,
    l1_skullbelt: () => `<rect x="74" y="198" width="92" height="12" fill="#1E1E24"/>` + ln('M74 200.500h92M74 207.500h92', '#4A4A56', 1, ' stroke-dasharray="3 2"')
      + [84, 96, 144, 156].map(x => `<circle cx="${x}" cy="204" r="2" fill="#AEB4C2"/>`).join('')
      + `<path d="M110 203a10 10 0 0 1 20 0v3a3 3 0 0 1-3 3h-1v4h-12v-4h-1a3 3 0 0 1-3-3Z" fill="#E8EEF6" stroke="#8C9AB3" stroke-width="1.500"/>`
      + `<circle cx="115.500" cy="203.500" r="2.800" fill="#1E1E24"/><circle cx="124.500" cy="203.500" r="2.800" fill="#1E1E24"/><path d="M120 206.500l-1.500 2.500h3Z" fill="#1E1E24"/>`
      + ln('M117 210v3M120 210v3M123 210v3', '#8C9AB3', 1),
    l1_banana: () => `<rect x="74" y="199" width="92" height="7" fill="#3A2F5A"/><rect x="83" y="198" width="8" height="9" rx="2" fill="#23232B"/>`
      + `<path d="M96 203Q120 195 144 203Q143 225 120 226Q97 225 96 203Z" fill="#FF7AA2"/><path d="M101 211Q120 206 139 211Q137 223 120 223.500Q103 223 101 211Z" fill="#B79CFF"/>`
      + ln('M99 206Q120 200 141 206', '#fff', 1.6, ' stroke-dasharray="2 1.600"') + `<rect x="133" y="204" width="3" height="7" rx="1.500" fill="#FFD60A"/>` + star(110, 216, 0.5, '#FFE27A'),
    l1_toolbelt: {
      free: u => `<path d="M93 214 88 186" stroke="#C98C3C" stroke-width="4" stroke-linecap="round"/><path d="M80 187l16-3 1.200 6-16 3Z" fill="#6F7C92"/>`
        + `<path d="M144 212 142 192" stroke="#AEB4C2" stroke-width="3" stroke-linecap="round"/><path d="M137 190a5 5 0 1 1 10 0l-2 3h-6Z" fill="#AEB4C2"/>`
        + `<path d="M153 214 154 200" stroke="#AEB4C2" stroke-width="2"/><rect x="150" y="186" width="8" height="15" rx="3.500" fill="#FFD60A" stroke="#E0A21C" stroke-width="1"/>`
        + inBody(u, 'tb', `<rect x="74" y="198" width="92" height="11" fill="#8A5A2B"/>` + ln('M74 200.500h92M74 206.500h92', '#C98C3C', 1, ' stroke-dasharray="3 2"'))
        + mir(`<path d="M82 204h22v18q0 6-6 6H88q-6 0-6-6Z" fill="#A46E3B"/><path d="M82 204h22v6H82Z" fill="#7A4A22"/><circle cx="93" cy="207" r="1.600" fill="#FFC93C"/>`)
        + `<rect x="114" y="197" width="12" height="13" rx="2" fill="none" stroke="#FFC93C" stroke-width="2.500"/>`,
    },
    l1_sash: {
      free: u => inBody(u, 'ss', `<rect x="74" y="194" width="92" height="17" fill="#FF7AB6"/><rect x="74" y="197" width="92" height="3" fill="#FFC9E0" opacity=".85"/><rect x="74" y="207" width="92" height="4" fill="#E0559A"/>`)
        + `<path d="M90 205 96 207 90 234 86 229 82 233Z" fill="#E0559A"/><path d="M96 207 101 205 108 232 104 229 100 234Z" fill="#FF7AB6"/>`
        + `<ellipse cx="84" cy="200" rx="10" ry="6" transform="rotate(-20 84 200)" fill="#FF7AB6" stroke="#E0559A" stroke-width="1.500"/><ellipse cx="103" cy="199" rx="10" ry="6" transform="rotate(20 103 199)" fill="#FF7AB6" stroke="#E0559A" stroke-width="1.500"/>`
        + `<circle cx="93.500" cy="203" r="4.500" fill="#E0559A"/>`,
    },
    l1_obi: () => `<rect x="74" y="186" width="92" height="28" fill="#B0281E"/><rect x="74" y="183" width="92" height="5" fill="#FF9EC4"/>` + ln('M74 189.500h92M74 211h92', '#FFC93C', 1.5)
      + [[88, 194], [152, 194], [100, 206], [140, 206], [120, 193]].map(p => Array.from({ length: 5 }, (_, k) => `<circle cx="${r1(p[0] + 2.6 * Math.sin(k * 1.2566))}" cy="${r1(p[1] - 2.6 * Math.cos(k * 1.2566))}" r="1.700" fill="#FFC93C"/>`).join('') + `<circle cx="${p[0]}" cy="${p[1]}" r="1.100" fill="#FFF1C9"/>`).join('')
      + ln('M74 200h92', '#FFF1C9', 3) + ln('M74 200h92', '#E0A21C', 1.2, ' stroke-dasharray="2 2"')
      + `<path d="M112 200l-6-4v8ZM128 200l6-4v8Z" fill="#FFF1C9" stroke="#E0A21C" stroke-width="1"/><circle cx="120" cy="200" r="3.800" fill="#FFF1C9" stroke="#E0A21C" stroke-width="1.500"/>`,
    l1_rope: {
      free: u => inBody(u, 'rp', ln('M74 204h92', '#C9A36B', 7) + ln(Array.from({ length: 24 }, (_, i) => `M${75 + i * 4} 207l3-6`).join(''), '#9A7A48', 1.4))
        + ln('M106 209q-3 10 0 20M111 209q4 9 2 18', '#C9A36B', 4.5, RND)
        + ln('M106 229l-2 5M106 229v5M106 229l2 5M113 227l-1 5M113 227l1.500 5M113 227l3 4', '#D9B57E', 1.4, RND)
        + `<circle cx="108.500" cy="205" r="5.500" fill="#D9B57E" stroke="#9A7A48" stroke-width="1.500"/>` + ln('M105 203q3.500 3 7 0', '#9A7A48', 1.2),
    },
    l1_starbelt: () => `<rect x="74" y="198" width="92" height="12" fill="#6A3FD6"/>` + ln('M74 199.800h92M74 208.200h92', '#8E6BEA', 1)
      + [82, 94, 146, 158].map(x => star(x, 204, 0.62, '#FFD60A')).join('') + buckle('#FFE27A'),
    l1_pencils: {
      free: u => {
        const cols = ['#FF453A', '#FFD60A', '#3D7BFF', '#30D158'];
        return inBody(u, 'pc', `<rect x="74" y="199" width="92" height="10" fill="#6B4423"/>` + ln('M74 201h92M74 207h92', '#9A6A3C', 1, ' stroke-dasharray="3 2"') + `<rect x="85" y="198" width="10" height="12" rx="2" fill="none" stroke="#C9CED8" stroke-width="2"/>`)
          + `<g transform="rotate(-8 150 214)">` + cols.map((col, i) => {
            const x = 141.5 + i * 4.6, t = 186 - (i % 2) * 4;
            return `<rect x="${r1(x)}" y="${t}" width="4" height="24" fill="${col}"/><path d="M${r1(x)} ${t}l2-6 2 6Z" fill="#F2C987"/><path d="M${r1(x + 1.3)} ${t - 3.8}l0.700-2.200 0.700 2.200Z" fill="#2B2B33"/>`;
          }).join('')
          + `<path d="M138 202h24l-2 25q-1 4-5 4h-10q-4 0-5-4Z" fill="#9A5B22"/><path d="M138 202h24v6H138Z" fill="#7A4A22"/>` + ln('M141 211h18', '#C98C3C', 1, ' stroke-dasharray="2 2"')
          + `<circle cx="150" cy="219" r="3" fill="#FFC93C"/></g>`;
      },
    },
  });
})();

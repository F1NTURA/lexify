/* =====================================================================
   Studiare — пакет h1: головные уборы и причёски (слот head)
   Причёски: то, что «за головой», обрезается по овалу головы (behind),
   а шапка волос с линией роста рисуется поверх.
   ===================================================================== */
(() => {
  'use strict';
  const HEAD = 'M56 98a64 58 0 1 0 128 0a64 58 0 1 0-128 0Z';
  const OUT = 'M-80-120H320V340H-80Z';
  const BODY = 'M116 140h8a38 38 0 0 1 38 38v14a38 38 0 0 1-38 38h-8a38 38 0 0 1-38-38v-14a38 38 0 0 1 38-38Z';
  /* видно только снаружи головы (и снаружи тела, если body) — как будто сзади */
  const behind = (u, s, body) => `<clipPath id="${u}h1o"><path clip-rule="evenodd" d="${OUT}${HEAD}"/></clipPath>`
    + (body ? `<clipPath id="${u}h1t"><path clip-rule="evenodd" d="${OUT}${BODY}"/></clipPath>` : '')
    + `<g clip-path="url(#${u}h1o)">${body ? `<g clip-path="url(#${u}h1t)">${s}</g>` : s}</g>`;
  /* шапка волос: от левого виска (52.5,102) через макушку к правому (187.5,102); дальше — линия роста */
  const CAP = 'M52.5 102A68 62 0 1 1 187.5 102';
  const f1 = n => +n.toFixed(1);
  const fluff = (cx, cy, r, n, rr, col, st) => Array.from({ length: n }, (_, i) => {
    const a = i / n * Math.PI * 2;
    return `<circle cx="${f1(cx + Math.cos(a) * r)}" cy="${f1(cy + Math.sin(a) * r)}" r="${rr}" fill="${col}"${st ? ` stroke="${st}" stroke-width="1.5"` : ''}/>`;
  }).join('');
  const line = (d, col, w, extra) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"${extra || ''}/>`;

  ITEMS.push(
    /* шапки и шляпы */
    { id: 'h1_panama', slot: 'head', name: 'Панама', price: 60, rar: 'c', set: 'street', vb: '42 12 155 79' },
    { id: 'h1_snapback', slot: 'head', name: 'Снэпбек', price: 70, rar: 'c', vb: '36 16 168 77' },
    { id: 'h1_trucker', slot: 'head', name: 'Кепка-тракер', price: 80, rar: 'c', vb: '3 20 185 71' },
    { id: 'h1_pompom', slot: 'head', name: 'Полосатая шапка с помпоном', price: 90, rar: 'c', vb: '47 -5 147 93' },
    { id: 'h1_hardhat', slot: 'head', name: 'Строительная каска', price: 90, rar: 'c', vb: '38 15 164 75' },
    { id: 'h1_doctor', slot: 'head', name: 'Шапочка врача', price: 70, rar: 'c', set: 'doctor', vb: '67 11 106 65' },
    { id: 'h1_sweatband', slot: 'head', name: 'Повязка на лоб', price: 40, rar: 'c', set: 'sport', vb: '48 56 144 41' },
    { id: 'h1_bandana', slot: 'head', name: 'Бандана на голову', price: 60, rar: 'c', vb: '49 27 169 87' },
    { id: 'h1_straw', slot: 'head', name: 'Соломенная шляпа', price: 100, rar: 'c', vb: '19 13 203 77' },
    { id: 'h1_papercrown', slot: 'head', name: 'Бумажная корона', price: 50, rar: 'c', vb: '63 16 114 64' },
    { id: 'h1_visor', slot: 'head', name: 'Козырёк от солнца', price: 60, rar: 'c', vb: '50 48 140 50' },
    { id: 'h1_fedora', slot: 'head', name: 'Федора', price: 180, rar: 'r', vb: '19 8 203 84' },
    { id: 'h1_bowler', slot: 'head', name: 'Котелок', price: 150, rar: 'r', vb: '45 4 151 82' },
    { id: 'h1_newsboy', slot: 'head', name: 'Кепка-восьмиклинка', price: 130, rar: 'r', vb: '45 9 152 79' },
    { id: 'h1_bikehelm', slot: 'head', name: 'Велошлем', price: 160, rar: 'r', vb: '45 2 150 154' },
    { id: 'h1_sailor', slot: 'head', name: 'Бескозырка', price: 200, rar: 'r', shop: false, vb: '40 14 184 132' },
    { id: 'h1_safari', slot: 'head', name: 'Шляпа-сафари', price: 170, rar: 'r', vb: '27 -2 185 95' },
    { id: 'h1_fisher', slot: 'head', name: 'Панамка рыбака', price: 140, rar: 'r', vb: '36 8 168 86' },
    { id: 'h1_bearhat', slot: 'head', name: 'Шапка с ушками', price: 150, rar: 'r', shop: false, vb: '49 10 142 77' },
    { id: 'h1_towel', slot: 'head', name: 'Полотенце-тюрбан', price: 180, rar: 'r', shop: false, vb: '41 -16 159 112' },
    { id: 'h1_earmuffs', slot: 'head', name: 'Меховые наушники', price: 130, rar: 'r', vb: '24 22 193 111' },
    { id: 'h1_batting', slot: 'head', name: 'Бейсбольный шлем', price: 240, rar: 'r', vb: '48 14 157 121' },
    { id: 'h1_police', slot: 'head', name: 'Фуражка полицейского', price: 380, rar: 'e', vb: '47 11 147 81' },
    { id: 'h1_balaclava', slot: 'head', name: 'Балаклава', price: 340, rar: 'e', shop: false, vb: '42 24 156 155' },
    { id: 'h1_captain', slot: 'head', name: 'Капитанская фуражка', price: 850, rar: 'l', shop: false, vb: '41 9 157 84' },
    { id: 'h1_pilot', slot: 'head', name: 'Шапка пилота с очками', price: 1100, rar: 'l', shop: false, vb: '42 8 156 152' },
    /* причёски */
    { id: 'h1_buzz', slot: 'head', name: 'Ёжик', price: 50, rar: 'c', vb: '46 25 148 86' },
    { id: 'h1_bangs', slot: 'head', name: 'Чёлка', price: 90, rar: 'c', vb: '45 25 151 96' },
    { id: 'h1_parting', slot: 'head', name: 'Пробор', price: 110, rar: 'c', vb: '45 25 151 94' },
    { id: 'h1_bun', slot: 'head', name: 'Пучок', price: 140, rar: 'r', vb: '45 -4 151 120' },
    { id: 'h1_ponytail', slot: 'head', name: 'Хвостик', price: 160, rar: 'r', vb: '44 20 174 141' },
    { id: 'h1_bob', slot: 'head', name: 'Каре', price: 220, rar: 'r', shop: false, vb: '35 24 170 131' },
    { id: 'h1_spacebuns', slot: 'head', name: 'Два пучка', price: 400, rar: 'e', shop: false, vb: '45 10 151 110' },
    { id: 'h1_braids', slot: 'head', name: 'Косички', price: 420, rar: 'e', shop: false, vb: '32 24 175 183' },
    { id: 'h1_curls', slot: 'head', name: 'Кудри', price: 460, rar: 'e', shop: false, vb: '22 2 196 149' },
    { id: 'h1_dreads', slot: 'head', name: 'Дреды', price: 800, rar: 'l', shop: false, vb: '21 23 198 169' },
    { id: 'h1_longhair', slot: 'head', name: 'Длинные волосы', price: 950, rar: 'l', shop: false, vb: '25 24 190 179' },
    { id: 'h1_pompadour', slot: 'head', name: 'Кок', price: 1200, rar: 'l', shop: false, vb: '45 -13 150 129' }
  );

  /* кудри: точки по линии роста волос */
  const curlPts = Array.from({ length: 9 }, (_, k) => [f1(182 - 15.5 * k), f1(104 - 36 * Math.sin(Math.PI * k / 8))]);
  const curlEdge = curlPts.slice(1).map((p, k) => { const a = curlPts[k]; return `Q${f1((a[0] + p[0]) / 2)} ${f1((a[1] + p[1]) / 2 + 9)} ${p[0]} ${p[1]}`; }).join('');
  const swirl = (x, y, r, col) => line(`M${x - r} ${y}a${r} ${r} 0 1 1 ${r} ${r}`, col, 2.6);
  /* дреды: прядь = квадратичная кривая */
  const DREADS = [[60, 72, 36, 128], [66, 60, 40, 150], [72, 56, 48, 166], [80, 52, 57, 178], [88, 50, 66, 170]];
  const qpt = (s, t) => { const cx = s[2] - 6, cy = (s[1] + s[3]) / 2; return [f1((1 - t) * (1 - t) * s[0] + 2 * t * (1 - t) * cx + t * t * s[2]), f1((1 - t) * (1 - t) * s[1] + 2 * t * (1 - t) * cy + t * t * s[3])]; };
  const BEADS = ['#FFC93C', '#E5383B', '#30B158'];
  /* ёжик: зубчатый край по верху головы */
  const buzzTop = Array.from({ length: 31 }, (_, i) => {
    const a = (195 + i * 150 / 30) * Math.PI / 180, k = i % 2 ? 1.07 : 1;
    return `${f1(120 + Math.cos(a) * 66 * k)} ${f1(97 + Math.sin(a) * 60 * k)}`;
  }).join('L');
  /* балаклава: вязаный зигзаг */
  const zig = 'M72 54' + Array.from({ length: 12 }, (_, i) => `L${f1(72 + (i + 1) * 8)} ${i % 2 ? 54 : 47}`).join('');

  Object.assign(ITEM_ART, {
    /* ---------- шапки и шляпы ---------- */
    h1_panama: () => `<path d="M64 62Q120 50 176 62L190 84Q120 70 50 84Z" fill="#23232B"/>`
      + line('M57 78Q120 65 183 78', '#4A4A56', 2, ' stroke-dasharray="4 4"')
      + `<path d="M74 64C72 28 86 20 120 20S168 28 166 64Q120 56 74 64Z" fill="#33333D"/>`
      + line('M76 53Q120 45 164 53', '#4A4A56', 2, ' stroke-dasharray="4 4"')
      + `<g transform="rotate(-8 146 42)"><rect x="136" y="36" width="20" height="12" rx="2" fill="#fff"/><path d="M140 42h12" stroke="#FF453A" stroke-width="3" stroke-linecap="round"/></g>`,

    h1_snapback: () => `<path d="M62 70C60 16 180 16 178 70Z" fill="#7C5CFF"/>`
      + `<path d="M120 30V66M94 32Q86 48 88 66M146 32Q154 48 152 66" fill="none" stroke="#6342E0" stroke-width="2.5"/>`
      + `<circle cx="120" cy="29" r="5" fill="#6342E0"/><path d="M126 36l-14 17h9l-5 13 15-18h-9Z" fill="#FFD60A"/>`
      + `<path d="M64 64H176L196 80Q120 90 44 80Z" fill="#23232B"/><path d="M58 72H182" stroke="#3A3A46" stroke-width="2"/>`
      + `<circle cx="154" cy="75" r="5.5" fill="#FFD23F" stroke="#E0A21C" stroke-width="1.5"/>`,

    h1_trucker: () => `<path d="M60 74C58 20 182 20 180 74 140 60 100 60 60 74Z" fill="#2D4B8E"/>`
      + mir(line('M68 68Q70 58 78 50M78 65Q80 54 90 44', '#fff', 2.5, ' stroke-dasharray=".1 4.5" opacity=".6"'))
      + `<path d="M88 63C86 30 154 30 152 63Q120 58 88 63Z" fill="#fff"/>`
      + `<path d="M104 56l10-13 6 7 4-4 11 10Z" fill="#30B158"/><circle cx="131" cy="41" r="4" fill="#FF9F0A"/>`
      + `<circle cx="120" cy="33" r="4.5" fill="#22396B"/><path d="M122 62C80 52 32 60 12 82 50 72 90 72 124 80Z" fill="#FF8A3D"/>`,

    h1_pompom: u => `<clipPath id="${u}h1s"><path d="M60 72C58 10 182 10 180 72Z"/></clipPath>`
      + `<path d="M60 72C58 10 182 10 180 72Z" fill="#E5383B"/>`
      + `<g clip-path="url(#${u}h1s)" fill="#fff"><rect x="50" y="30" width="140" height="9"/><rect x="50" y="46" width="140" height="9"/></g>`
      + `<rect x="54" y="58" width="132" height="22" rx="11" fill="#C72C2F"/>`
      + Array.from({ length: 9 }, (_, i) => `<path d="M${68 + i * 13} 63v12" stroke="#A82326" stroke-width="3" stroke-linecap="round"/>`).join('')
      + fluff(120, 20, 11, 10, 6.5, '#fff', '#DDE1E9') + `<circle cx="120" cy="20" r="12" fill="#fff"/><circle cx="114" cy="16" r="2" fill="#E4E7EE"/><circle cx="125" cy="24" r="2" fill="#E4E7EE"/>`,

    h1_hardhat: () => `<path d="M64 70C60 12 180 12 176 70Z" fill="#FFC93C"/><path d="M110 25Q120 21 130 25V68H110Z" fill="#FFD966"/>`
      + line('M76 62C74 42 86 30 100 26', '#fff', 4, ' opacity=".55"')
      + `<circle cx="150" cy="47" r="7.5" fill="#30B158"/><path d="M150 42.5v9M145.5 47h9" stroke="#fff" stroke-width="2.6"/>`
      + `<path d="M48 70Q120 56 192 70Q198 80 186 82Q120 72 54 82Q42 80 48 70Z" fill="#F0A21D"/>`,

    h1_doctor: () => `<path d="M74 66V28Q74 18 86 18H154Q166 18 166 28V66Q120 72 74 66Z" fill="#fff" stroke="#D0D5DF" stroke-width="2"/>`
      + `<path d="M152 21Q163 22 163 32V64" fill="none" stroke="#E8EBF1" stroke-width="5"/>`
      + `<path d="M75 54Q120 60 165 54" fill="none" stroke="#D0D5DF" stroke-width="2"/><path d="M120 25v22M109 36h22" stroke="#FF453A" stroke-width="7"/>`,

    h1_sweatband: () => `<path d="M55 72Q120 54 185 72V90Q120 72 55 90Z" fill="#FF453A"/>`
      + `<path d="M56 77Q120 59 184 77M56 85Q120 67 184 85" fill="none" stroke="#fff" stroke-width="2.6"/>`,

    h1_bandana: () => `<path d="M178 70L206 58 210 74 184 80Z" fill="#244C8F"/><path d="M180 78L202 98 192 106 174 84Z" fill="#244C8F"/>`
      + `<path d="M58 80C52 22 188 22 182 80Q120 62 58 80Z" fill="#2F5DA8"/>`
      + line('M62 74Q120 57 178 74', '#fff', 2, ' stroke-dasharray="3 3"')
      + [[84, 62], [100, 48], [122, 38], [144, 46], [164, 62], [110, 62], [136, 60], [76, 70]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="2.4" fill="#fff"/>`).join('')
      + [[94, 60], [150, 56], [124, 50]].map(p => `<path d="M${p[0]} ${p[1]}q2-8 9-6-5 1-4 6Z" fill="#FFD60A"/>`).join('')
      + `<circle cx="182" cy="76" r="7.5" fill="#244C8F"/>`,

    h1_straw: () => `<ellipse cx="120" cy="62" rx="92" ry="18" fill="#EFCB7B"/>`
      + `<ellipse cx="120" cy="62" rx="80" ry="14" fill="none" stroke="#D6AA55" stroke-width="2" stroke-dasharray="4 4"/>`
      + `<ellipse cx="120" cy="64" rx="66" ry="10" fill="none" stroke="#D6AA55" stroke-width="2" stroke-dasharray="4 4"/>`
      + `<path d="M80 64C76 8 164 8 160 64Q120 72 80 64Z" fill="#F7DC9C"/>`
      + line('M84 44Q120 36 156 44M88 32Q120 25 152 32', '#DDB866', 2, ' stroke-dasharray="4 4"')
      + `<path d="M81 52Q120 60 159 52L160 64Q120 72 80 64Z" fill="#5EC8FF"/>`
      + Array.from({ length: 6 }, (_, i) => { const a = i / 6 * Math.PI * 2, x = f1(94 + Math.cos(a) * 6), y = f1(59 + Math.sin(a) * 6); return `<ellipse cx="${x}" cy="${y}" rx="4.5" ry="3" transform="rotate(${i * 60} ${x} ${y})" fill="#fff"/>`; }).join('')
      + `<circle cx="94" cy="59" r="3.5" fill="#FFD60A"/>`,

    h1_papercrown: () => `<g transform="rotate(-6 120 50)"><path d="M72 68V36L86 50 100 28 113 48 120 24 127 48 140 28 154 50 168 36V68Z" fill="#FFE27A" stroke="#F0B400" stroke-width="2.5" stroke-linejoin="round"/>`
      + line('M78 62q6-6 12 0t12 0 12 0 12 0 12 0 12 0 12 0', '#FF5CA8', 2.5)
      + `<path d="${HEART}" transform="translate(98 50) scale(.32)" fill="#FF453A"/><circle cx="120" cy="49" r="3.5" fill="#30D158"/><path d="${STAR}" transform="translate(142 50) scale(.75)" fill="#3D7BFF"/></g>`,

    h1_visor: () => `<path d="M58 64Q120 48 182 64V74Q120 58 58 74Z" fill="#fff" stroke="#D0D5DF" stroke-width="1.5"/>`
      + `<path d="M66 68Q120 56 174 68Q186 76 178 84Q120 94 62 84Q54 76 66 68Z" fill="#30D158" fill-opacity=".5" stroke="#1FA347" stroke-width="2.5"/>`
      + line('M80 76Q100 70 120 70', '#fff', 3, ' opacity=".7"'),

    h1_fedora: () => `<path d="M28 58C40 48 60 54 78 58H162C180 54 200 48 212 58C206 76 166 82 120 82S34 76 28 58Z" fill="#5A4A3E"/>`
      + `<path d="M78 62C74 30 86 14 104 18Q120 28 136 18C154 14 166 30 162 62Q120 54 78 62Z" fill="#6E5C4E"/>`
      + line('M106 24Q114 36 111 48M134 24Q126 36 129 48', '#5A4A3E', 2.5)
      + `<path d="M77 50Q120 42 163 50L162 62Q120 54 78 62Z" fill="#2B2B33"/>`
      + `<path d="M148 50C150 38 160 28 172 24C170 36 162 46 152 52Z" fill="#FF9F0A"/>` + line('M150 50Q158 38 170 27', '#C96F00', 1.5),

    h1_bowler: () => `<path d="M52 64C52 54 68 56 80 58Q120 50 160 58C172 56 188 54 188 64C188 74 172 78 120 78S52 74 52 64Z" fill="#1E1E24"/>`
      + `<path d="M78 66C72 2 168 2 162 66Q120 74 78 66Z" fill="#2B2B33"/><path d="M79 55Q120 63 161 55L162 66Q120 74 78 66Z" fill="#5A2A35"/>`
      + line('M92 30Q100 16 116 13', '#fff', 4, ' opacity=".25"'),

    h1_newsboy: () => `<path d="M54 72C44 34 84 16 122 16C168 16 196 36 188 66Q122 52 54 72Z" fill="#8B7A62"/>`
      + `<path d="M122 21Q90 26 66 60M122 21Q104 36 98 56M122 21Q140 34 146 54M122 21Q160 26 180 52" fill="none" stroke="#6E604C" stroke-width="2"/>`
      + line('M62 50Q120 30 182 46', '#A8977C', 2, ' stroke-dasharray="2 5"')
      + `<circle cx="122" cy="21" r="5" fill="#6E604C"/><path d="M76 64Q120 54 164 64Q162 80 120 80Q78 80 76 64Z" fill="#5E513F"/>`,

    h1_bikehelm: () => line('M63 84Q64 122 84 144M177 84Q176 122 156 144', '#17323A', 2.6)
      + `<rect x="78" y="140" width="10" height="7" rx="2" fill="#17323A" transform="rotate(40 83 143.5)"/>`
      + `<path d="M54 86C44 30 84 10 120 10S196 30 186 86Q182 72 168 70Q120 62 72 70Q58 72 54 86Z" fill="#22C7E8"/>`
      + mir(`<path d="M100 20Q84 28 79 47l10 3q4-16 16-24Z" fill="#17323A"/>` + line('M63 76Q60 48 74 32', '#fff', 4))
      + `<rect x="115" y="15" width="10" height="28" rx="5" fill="#17323A"/><path d="M74 70Q120 60 166 70L170 80Q120 72 70 80Z" fill="#17323A"/>`,

    h1_sailor: u => behind(u, `<g class="sway" style="transform-origin:172px 62px"><path d="M168 60C186 80 194 104 200 134L192 128 186 138C182 110 174 86 160 66Z" fill="#1E2A4A"/><path d="M174 58C196 74 208 96 216 124L207 120 203 130C196 104 186 84 166 64Z" fill="#26355E"/>`
      + `<path d="M188 120l6 4M204 112l6 4" stroke="#FFC93C" stroke-width="2.5" stroke-linecap="round"/></g>`)
      + `<ellipse cx="120" cy="38" rx="70" ry="14" fill="#fff" stroke="#D0D5DF" stroke-width="2"/>`
      + `<path d="M66 46Q120 58 174 46L172 64Q120 74 68 64Z" fill="#1E2A4A"/>`
      + line('M80 57Q120 66 160 57', '#FFC93C', 2.5, ' stroke-dasharray="5 3"') + line('M67 46Q120 58 173 46', '#fff', 2)
      + `<ellipse cx="120" cy="44" rx="6" ry="4.5" fill="#FFC93C"/><circle cx="120" cy="44" r="2" fill="#E5383B"/>`,

    h1_safari: () => `<path d="M36 76Q48 58 78 58H162Q192 58 204 76Q184 84 120 84T36 76Z" fill="#D2B57C"/>`
      + `<path d="M74 66C70 22 96 10 120 10S170 22 166 66Q120 74 74 66Z" fill="#E8D5A5"/>`
      + `<path d="M120 14V56M100 17Q86 34 90 56M140 17Q154 34 150 56" fill="none" stroke="#D2B57C" stroke-width="2"/>`
      + `<path d="M75 54Q120 62 165 54L166 66Q120 74 74 66Z" fill="#7A5A35"/><circle cx="120" cy="11" r="4.5" fill="#C9AE74"/>`,

    h1_fisher: () => `<path d="M62 60Q120 48 178 60L196 86Q120 72 44 86Z" fill="#5E7340"/>`
      + line('M53 79Q120 65 187 79', '#7E9452', 2, ' stroke-dasharray="4 4"')
      + `<path d="M74 62C72 26 88 16 120 16S168 26 166 62Q120 54 74 62Z" fill="#7E9452"/>` + line('M76 51Q120 43 164 51', '#5E7340', 5)
      + `<g transform="translate(146 38) rotate(-24)"><path d="M7 0l8-6v12Z" fill="#FF9F0A"/><ellipse rx="10" ry="5.5" fill="#FF9F0A"/><path d="M-1-5v10" stroke="#E5383B" stroke-width="2"/><circle cx="-5" cy="-1" r="1.6" fill="#23232B"/></g>`
      + line('M152 46q3 7-1 9-3 0-3-3', '#8C9AB3', 1.6)
      + `<g transform="translate(96 40)"><path d="M0 0-9-8M0 0-11-1M0 0-6-11" stroke="#30B158" stroke-width="3" stroke-linecap="round"/><circle r="3.2" fill="#FFD60A"/></g>`,

    h1_bearhat: () => mir(`<circle cx="78" cy="34" r="17" fill="#B98A5C"/><circle cx="78" cy="34" r="8.5" fill="#FFC2CF"/>`)
      + `<path d="M60 74C58 12 182 12 180 74Z" fill="#D9AE7E"/>`
      + Array.from({ length: 3 }, (_, i) => line(`M${74 + i * 4} ${66 - i * 10}Q120 ${58 - i * 12} ${166 - i * 4} ${66 - i * 10}`, '#C79A6B', 2.5, ' stroke-dasharray="5 4"')).join('')
      + `<rect x="56" y="60" width="128" height="20" rx="10" fill="#B98A5C"/>`
      + Array.from({ length: 9 }, (_, i) => `<path d="M${70 + i * 12.5} 64v12" stroke="#A0744A" stroke-width="3" stroke-linecap="round"/>`).join(''),

    h1_towel: () => `<path d="M52 88C38 40 80 6 124 8C172 10 204 48 188 88Q170 68 120 70Q70 68 52 88Z" fill="#FFB3C7"/>`
      + line('M62 72Q98 30 164 26M74 80Q120 46 184 62', '#FF8FB0', 4.5)
      + `<path d="M58 80Q120 54 182 80" fill="none" stroke="#fff" stroke-width="4"/>`
      + `<path d="M118 18C106 -2 130 -14 150 -6C152 8 140 18 128 22Z" fill="#FFC6D5"/>` + line('M124 16Q130 2 146 -2', '#FF8FB0', 3),

    h1_earmuffs: () => line('M60 98C50 14 190 14 180 98', '#C9CED8', 8) + line('M60 98C50 14 190 14 180 98', '#fff', 2.5, ' opacity=".7"')
      + mir(fluff(56, 100, 16, 11, 8, '#FF9EC4') + `<circle cx="56" cy="100" r="17" fill="#FFB3D1"/><circle cx="51" cy="94" r="6" fill="#FFD6E6"/>`),

    h1_batting: () => `<path d="M56 86C46 6 194 6 184 86Q178 72 160 68Q120 62 80 68Q62 72 56 86Z" fill="#2350A8"/>`
      + `<path d="M158 62C188 60 200 84 196 106C192 128 170 132 160 120Q152 96 158 62Z" fill="#2350A8"/><circle cx="178" cy="98" r="6" fill="#152E66"/>`
      + line('M160 64Q152 92 160 120', '#1B3F86', 2.5) + line('M78 58C76 40 92 28 110 24', '#fff', 5, ' opacity=".4"')
      + `<circle cx="104" cy="34" r="3" fill="#152E66"/><circle cx="136" cy="34" r="3" fill="#152E66"/><path d="${STAR}" transform="translate(152 46) scale(.9)" fill="#fff"/>`
      + `<path d="M78 68Q120 60 162 68L164 80Q120 74 76 80Z" fill="#152E66"/>`,

    h1_police: () => `<ellipse cx="120" cy="30" rx="66" ry="12" fill="#2A3C73"/><path d="M54 30A66 12 0 0 0 186 30L168 56H72Z" fill="#1F2E5C"/>`
      + `<rect x="72" y="54" width="96" height="14" fill="#14171F"/>`
      + Array.from({ length: 24 }, (_, i) => (i + (i >= 12 ? 1 : 0)) % 2 ? `<rect x="${72 + (i % 12) * 8}" y="${i >= 12 ? 61 : 54}" width="8" height="7" fill="#fff"/>` : '').join('')
      + `<path d="M120 34l11 4v8q0 9-11 13-11-4-11-13v-8Z" fill="#FFC93C" stroke="#E0A21C" stroke-width="1.5"/><path d="${STAR}" transform="translate(120 45) scale(.75)" fill="#fff"/>`
      + `<path d="M70 66Q120 60 170 66Q164 84 120 84Q76 84 70 66Z" fill="#111"/>` + line('M88 72Q120 67 152 72', '#fff', 2.5, ' opacity=".3"'),

    h1_balaclava: () => `<path fill-rule="evenodd" d="M50 110C46 60 76 32 120 32S194 60 190 110C190 150 166 172 120 172S50 150 50 110ZM74 108a46 34 0 1 0 92 0a46 34 0 1 0-92 0Z" fill="#C72C2F"/>`
      + `<ellipse cx="120" cy="108" rx="46" ry="34" fill="none" stroke="#A82326" stroke-width="6"/>`
      + `<path d="${zig}" fill="none" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>`
      + line('M70 150Q120 176 170 150', '#A82326', 3, ' stroke-dasharray="2 5"'),

    h1_captain: () => `<ellipse cx="120" cy="32" rx="70" ry="14" fill="#fff" stroke="#D0D5DF" stroke-width="2"/>`
      + `<path d="M50 32A70 14 0 0 0 190 32L168 58H72Z" fill="#EEF1F6" stroke="#D0D5DF" stroke-width="2" stroke-linejoin="round"/>`
      + `<rect x="72" y="55" width="96" height="13" fill="#1C2333"/><path d="M72 66H168" stroke="#FFC93C" stroke-width="3"/><circle cx="74" cy="66" r="3.5" fill="#FFC93C"/><circle cx="166" cy="66" r="3.5" fill="#FFC93C"/>`
      + mir(line('M104 58q-14-2-18-14M98 56l-6 4M92 50l-7 2', '#FFC93C', 2.4))
      + `<ellipse cx="120" cy="50" rx="14" ry="13" fill="#1C2333" stroke="#FFC93C" stroke-width="2"/>`
      + line('M120 43v14M115 46h10M113 52q7 8 14 0', '#FFC93C', 2.6) + `<circle cx="120" cy="41" r="2" fill="none" stroke="#FFC93C" stroke-width="1.6"/>`
      + `<path d="M70 67Q120 61 170 67Q164 86 120 86Q76 86 70 67Z" fill="#14171F"/>`
      + mir(`<path d="M84 74q6-5 12 0-6 5-12 0ZM98 78q6-5 12 0-6 5-12 0Z" fill="#FFC93C"/>`) + `<path d="M114 80q6-5 12 0-6 5-12 0Z" fill="#FFC93C"/>`
      + `<g class="twinkle"><path d="${STAR}" transform="translate(156 24) scale(.7)" fill="#FFE27A"/></g>`,

    h1_pilot: () => line('M70 132Q120 170 170 132', '#5A3820', 3)
      + `<path d="M52 118C40 40 82 16 120 16S200 40 188 118Q186 136 172 134Q166 112 168 96Q120 70 72 96Q74 112 68 134Q54 136 52 118Z" fill="#8A5A3A"/>`
      + `<path d="M68 134Q74 112 72 96Q120 70 168 96Q166 112 172 134" fill="none" stroke="#F4E3C8" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`
      + `<path d="M120 18V76" stroke="#6E4428" stroke-width="2.5"/>` + line('M62 112Q56 70 84 40M178 112Q184 70 156 40', '#B07A50', 2, ' stroke-dasharray="3 3"')
      + line('M54 62Q120 44 186 62', '#3A2416', 7)
      + mir(`<circle cx="100" cy="58" r="14" fill="#7FD4FF" stroke="#C98C3C" stroke-width="4.5"/>` + line('M92 54q3-5 9-6', '#fff', 2.5, ' opacity=".8"'))
      + `<path d="M114 58h12" stroke="#C98C3C" stroke-width="4"/><g class="twinkle"><path d="${STAR}" transform="translate(152 46) scale(.75)" fill="#fff"/></g>`,

    /* ---------- причёски ---------- */
    h1_buzz: () => `<path d="M${buzzTop}L185 104Q178 102 176 90Q172 68 150 62Q120 56 90 62Q68 68 64 90Q62 102 55 104Z" fill="#4A3628"/>`
      + line('M84 54Q120 38 156 54M76 66Q120 50 164 66M96 44Q120 36 144 44', '#33251C', 2.5, ' stroke-dasharray="1 6"'),

    h1_bangs: () => `<path d="${CAP}L185 114Q179 104 177 88Q172 70 152 66Q120 70 96 82Q78 92 64 100Q58 108 54 112Z" fill="#C8864A"/>`
      + line('M160 52Q128 56 96 76M148 44Q112 48 80 80M134 40Q104 44 72 78', '#E0A468', 3),

    h1_parting: (u, c) => `<path d="${CAP}L186 112Q180 110 178 96Q174 76 158 68Q128 60 100 64Q78 68 68 84Q62 98 62 108Q56 112 54 110Z" fill="#7A4A2E"/>`
      + line('M93 40Q94 52 98 64', c.body, 3)
      + line('M100 62Q120 46 156 52Q168 56 174 70M104 48Q126 38 154 42M88 60Q80 62 74 74', '#9A6644', 3),

    h1_bun: () => `<circle cx="120" cy="22" r="19" fill="#5A3322"/>` + line('M110 18a10 9 0 1 1 10 10', '#8A5A3E', 3)
      + `<path d="${CAP}L186 108Q180 104 178 92Q172 70 150 64Q120 58 90 64Q68 70 62 92Q60 104 54 108Z" fill="#6B3F2A"/>`
      + line('M86 66Q94 46 112 38M154 66Q146 46 128 38M120 62V38', '#8A5A3E', 2.5)
      + line('M104 33Q120 40 136 33', '#FFD60A', 5),

    h1_ponytail: u => behind(u, `<path d="M146 34C188 18 216 56 208 100C204 128 192 142 182 152C186 124 188 96 174 72C166 58 156 50 146 46Z" fill="#DDA93A"/>` + line('M168 46C190 60 198 90 192 124', '#C48F28', 2.5))
      + `<path d="${CAP}L186 116Q180 116 178 100Q176 80 160 70Q130 60 100 72Q80 82 72 104Q66 116 54 114Z" fill="#F2C14E"/>`
      + line('M96 66Q128 50 166 70M86 58Q110 42 140 42', '#FFE08A', 3)
      + `<g transform="rotate(35 156 38)"><rect x="148" y="28" width="16" height="20" rx="7" fill="#FF5CA8"/><path d="M151 32v12M156 31v14M161 32v12" stroke="#E13D8A" stroke-width="1.6"/></g>`,

    h1_bob: u => behind(u, `<path d="M48 92C44 30 196 30 192 92L197 136Q192 150 176 146L120 128 64 146Q48 150 43 136Z" fill="#3A2216"/>`)
      + `<path d="${CAP}L188 136Q184 146 176 145Q170 118 168 80Q156 86 144 80Q132 86 120 80Q108 86 96 80Q84 86 72 80Q70 118 64 145Q56 146 52 136Z" fill="#4A2E1F"/>`
      + line('M84 52Q100 38 124 36', '#fff', 5, ' opacity=".22"'),

    h1_spacebuns: () => mir(`<circle cx="80" cy="36" r="19" fill="#F06A9E"/>` + line('M72 30a9 8 0 1 1 8 9', '#FFB3CF', 3))
      + `<path d="${CAP}L186 112Q180 110 178 96Q174 76 154 70Q136 66 124 74L120 78 116 74Q104 66 86 70Q66 76 62 96Q60 110 54 112Z" fill="#FF8FB8"/>`
      + line('M120 34V76', '#F06A9E', 2.5)
      + mir(line('M102 46Q88 52 78 68', '#FFB3CF', 3) + `<path d="${STAR}" transform="translate(94 56) rotate(-12) scale(.8)" fill="#FFD60A" stroke="#E0A21C" stroke-width="1"/>`),

    h1_braids: u => behind(u, mir(Array.from({ length: 7 }, (_, i) => {
      const x = f1(57 - i * 1.2), y = 98 + i * 12;
      return `<ellipse cx="${x}" cy="${y}" rx="${f1(11.5 - i * .5)}" ry="8.5" transform="rotate(${i % 2 ? 18 : -18} ${x} ${y})" fill="${i % 2 ? '#C45A22' : '#D9692E'}"/>`;
    }).join('') + `<path d="M44 182l-3 12 8-5 3 9 5-12Z" fill="#D9692E"/><rect x="41" y="174" width="16" height="8" rx="3" fill="#2EC4B6"/>`))
      + `<path d="${CAP}L186 112Q178 112 176 98Q172 76 150 68Q132 64 122 72L120 75 118 72Q108 64 90 68Q68 76 64 98Q62 112 54 112Z" fill="#D9692E"/>`
      + line('M120 36V72', '#B5501E', 2.5) + line('M114 40Q92 44 80 62M126 40Q148 44 160 62', '#F08A4E', 3),

    h1_curls: u => behind(u, Array.from({ length: 15 }, (_, i) => {
      const a = (150 + i * 17) * Math.PI / 180, x = f1(120 + Math.cos(a) * 70), y = f1(92 + Math.sin(a) * 62);
      return `<circle cx="${x}" cy="${y}" r="19" fill="#47281A"/>` + swirl(x, y, 6, '#6B4026');
    }).join(''))
      + `<path d="${CAP}L186 114Q184 106 182 104${curlEdge}Q56 106 54 114Z" fill="#5A3420"/>`
      + [[92, 54], [120, 44], [148, 54], [106, 66], [134, 66]].map(p => swirl(p[0], p[1], 6, '#7E4E30')).join(''),

    h1_dreads: u => behind(u, mir(DREADS.map((s, i) => {
      const d = `M${s[0]} ${s[1]}Q${s[2] - 6} ${(s[1] + s[3]) / 2} ${s[2]} ${s[3]}`, b = qpt(s, .78);
      return line(d, i % 2 ? '#3E2618' : '#4A2E1F', 10) + line(d, '#2A170C', 10, ' stroke-dasharray="1.5 9" opacity=".45"')
        + (i > 0 ? `<rect x="${f1(b[0] - 6)}" y="${f1(b[1] - 2.5)}" width="12" height="5" rx="2" fill="${BEADS[i % 3]}"/>` : '');
    }).join('')), true)
      + `<path d="${CAP}L186 110Q180 108 178 94Q172 74 152 66Q120 60 88 66Q68 74 62 94Q60 108 54 110Z" fill="#4A2E1F"/>`
      + mir(line('M104 36Q96 50 94 66M86 44Q76 58 74 76', '#3E2618', 3) + line('M82 62Q72 76 74 92', '#4A2E1F', 10) + `<rect x="68" y="80" width="12" height="5" rx="2" fill="#FFC93C"/>`)
      + line('M120 34V62', '#3E2618', 3),

    h1_longhair: u => {
      const drape = `<path d="M60 60C40 80 34 120 36 156C36 172 32 182 36 190Q44 198 50 190Q56 198 62 186C64 176 66 166 70 158C76 146 84 138 92 132Z" fill="url(#${u}h1k)"/>`;
      return `<defs><linearGradient id="${u}h1g" gradientUnits="userSpaceOnUse" x1="0" y1="60" x2="0" y2="196"><stop offset="0" stop-color="#5A3420"/><stop offset=".5" stop-color="#7A4A2A"/><stop offset="1" stop-color="#D99A55"/></linearGradient>`
        + `<linearGradient id="${u}h1k" gradientUnits="userSpaceOnUse" x1="0" y1="60" x2="0" y2="196"><stop offset="0" stop-color="#47281A"/><stop offset=".5" stop-color="#633A20"/><stop offset="1" stop-color="#B97E40"/></linearGradient></defs>`
        + behind(u, mir(drape), true)
        + `<path d="${CAP}L190 140Q186 150 178 146Q174 112 166 88Q156 70 124 70L120 74 116 70Q84 70 74 88Q66 112 62 146Q54 150 50 140Z" fill="url(#${u}h1g)"/>`
        + line('M120 36V72', '#47281A', 2.5) + line('M80 58Q92 42 112 37', '#fff', 5, ' opacity=".28"')
        + `<g class="twinkle"><path d="${STAR}" transform="translate(42 172) scale(.7)" fill="#FFF1C9"/></g><g class="twinkle d2"><path d="${STAR}" transform="translate(196 160) scale(.55)" fill="#FFF1C9"/></g>`;
    },

    h1_pompadour: () => `<path d="M54 108C46 50 80 34 120 34S194 50 186 108Q180 106 178 92Q174 76 160 70H80Q66 76 62 92Q60 106 54 108Z" fill="#30303C"/>`
      + line('M58 98Q56 78 66 66M182 98Q184 78 174 66', '#4A4A5C', 2.5, ' stroke-dasharray="1 5"')
      + `<path d="M68 76C56 40 76 4 122 0C166 -4 194 20 186 52C184 64 180 72 172 76C166 70 150 66 122 66C96 66 80 70 74 78Z" fill="#1C1C26"/>`
      + `<path d="M128 62C148 62 156 74 148 86C144 76 138 72 122 70Z" fill="#1C1C26"/>`
      + line('M80 56C84 26 108 10 152 10M94 52C100 32 124 22 166 26M112 50C124 38 150 36 178 48', '#6A7BA6', 3.2)
      + line('M136 66Q150 70 148 80', '#6A7BA6', 2.5)
      + `<g class="twinkle"><path d="${STAR}" transform="translate(178 0) scale(.9)" fill="#fff"/></g><g class="twinkle d2"><path d="${STAR}" transform="translate(68 20) scale(.6)" fill="#fff"/></g>`,
  });
})();

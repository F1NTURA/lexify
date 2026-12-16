/* Пакет t1: верх (слот top) — 20 костюмных вещей и 16 обычных.
   Слои: body — торс (обрезается по телу), sleeve(side) — рукав поверх руки,
   over — то, что выступает за контур тела, hood — капюшон/воротник за головой. */
(() => {
  'use strict';

  /* ---------- помощники ---------- */
  const R = v => Math.round(v * 10) / 10;
  const AH = Math.hypot(25, 35), NX = 35 / AH, NY = 25 / AH;
  /* точка на руке: t вдоль руки (0 плечо, 1 кисть), o — сдвиг поперёк (+ к телу, − наружу) */
  const P = (s, t, o = 0) => { const p = armPt(-1, t), x = p[0] + NX * o; return [R(s > 0 ? 240 - x : x), R(p[1] + NY * o)]; };
  const J = p => p[0] + ' ' + p[1];
  const quad = (s, t0, t1, w0, w1 = w0) => `M${J(P(s, t0, -w0))} ${J(P(s, t1, -w1))} ${J(P(s, t1, w1))} ${J(P(s, t0, w0))}Z`;
  /* рукав от плеча до t1 (плечо круглое, край ровный — кисть остаётся видна) */
  const SLV = (s, col, t1, w0 = 11.5, w1 = w0, line) => {
    const a = P(s, 0);
    const one = (c, k) => `<circle cx="${a[0]}" cy="${a[1]}" r="${w0 + k}" fill="${c}"/><path d="${quad(s, 0, t1, w0 + k, w1 + k)}" fill="${c}"/>`;
    return (line ? one(line, 1.3) : '') + one(col, 0);
  };
  const BAND = (s, col, t0, t1, w0, w1 = w0) => `<path d="${quad(s, t0, t1, w0, w1)}" fill="${col}"/>`;
  /* линия вдоль руки со сдвигом o */
  const LN = (s, t0, t1, o, col, sw, ex = '') => `<path d="M${J(P(s, t0, o))} ${J(P(s, t1, o))}" fill="none" stroke="${col}" stroke-width="${sw}"${ex}/>`;
  /* линия поперёк руки */
  const XL = (s, t, w, col, sw) => `<path d="M${J(P(s, t, -w))} ${J(P(s, t, w))}" stroke="${col}" stroke-width="${sw}"/>`;
  /* поперечные полоски по рукаву: штрихи пунктира идут поперёк руки */
  const DASH = (s, t0, t1, col, w, dash, off = 0) => `<path d="${armLine(s, t0, t1)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-dasharray="${dash}"${off ? ` stroke-dashoffset="${off}"` : ''}/>`;
  /* зубцы: полоса tEnd..tb, острия к ta */
  const ZIG = (s, col, tEnd, tb, ta, w, n) => {
    let d = `M${J(P(s, tEnd, -w))} ${J(P(s, tb, -w))}`;
    for (let i = 0; i < n; i++) d += ` ${J(P(s, ta, -w + (2 * i + 1) * w / n))} ${J(P(s, tb, -w + (2 * i + 2) * w / n))}`;
    return `<path d="${d} ${J(P(s, tEnd, w))}Z" fill="${col}"/>`;
  };
  const DOT = (p, r, col, ex = '') => `<circle cx="${p[0]}" cy="${p[1]}" r="${r}" fill="${col}"${ex}/>`;

  const FONT = 'Nunito, ui-rounded, system-ui, sans-serif';
  const F = (d, col, ex = '') => `<path d="${d}" fill="${col}"${ex}/>`;
  const S = (d, col, sw, ex = '') => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"${ex}/>`;
  const SB = (d, col, sw, ex = '') => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${sw}"${ex}/>`;
  const TOR = (col, y2 = 212) => `<rect x="70" y="136" width="100" height="${y2 - 136}" fill="${col}"/>`;
  const HEM = (col, y2 = 212, h = 6) => `<rect x="70" y="${y2 - h}" width="100" height="${h}" fill="${col}"/>`;
  /* рубчик: короткие вертикальные штрихи */
  const RIB = (col, y, h, sw = 1.5) => SB(`M70 ${y}H170`, col, h, ` stroke-dasharray="${sw} 3"`);
  /* круглый вырез: dip — нижняя точка выреза */
  const crewD = (y2 = 212, dip = 160, r = 23) => `M70 136H${120 - r}Q120 ${2 * dip - 136} ${120 + r} 136H170V${y2}H70Z`;
  const crewL = (dip = 160, r = 23) => `M${120 - r} 136Q120 ${2 * dip - 136} ${120 + r} 136`;
  /* V-вырез */
  const vD = (y2 = 212, vy = 176, r = 16) => `M70 136H${120 - r}L120 ${vy}L${120 + r} 136H170V${y2}H70Z`;
  const vL = (vy = 176, r = 16) => `M${120 - r} 136L120 ${vy}L${120 + r} 136`;
  /* капюшон/воротник, лежащий вокруг шеи */
  const HOOD = (top = 126, inner = 156, x0 = 72, y0 = 172) => `M${x0} ${y0}C${x0 - 10} 146 ${x0 + 8} ${top} 120 ${top}S${250 - x0} 146 ${240 - x0} ${y0}C${R(240 - x0 - 12)} ${inner + 4} ${R(140)} ${inner} 120 ${inner}S${x0 + 12} ${inner + 4} ${x0} ${y0}Z`;
  const NUM = (n, x, y, size, fill, line) => (line ? `<text x="${x}" y="${y}" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="${size}" fill="${line}" stroke="${line}" stroke-width="4" stroke-linejoin="round">${n}</text>` : '')
    + `<text x="${x}" y="${y}" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="${size}" fill="${fill}">${n}</text>`;
  const STARAT = (x, y, k, col, ex = '') => `<path d="${STAR}" transform="translate(${x} ${y}) scale(${k})" fill="${col}"${ex}/>`;
  const SPARK = 'M0-6 1.4-1.4 6 0 1.4 1.4 0 6-1.4 1.4-6 0-1.4-1.4Z';
  const STAR6 = (() => { let d = ''; for (let i = 0; i < 12; i++) { const a = Math.PI / 6 * i - Math.PI / 2, r = i % 2 ? 4.4 : 9; d += (i ? ' ' : 'M') + R(Math.cos(a) * r) + ' ' + R(Math.sin(a) * r); } return d + 'Z'; })();
  const MOON = (x, y, k, col) => `<path d="M3-6A6.5 6.5 0 1 0 6 5 5.2 5.2 0 1 1 3-6Z" transform="translate(${x} ${y}) scale(${k})" fill="${col}"/>`;
  const FLW = (x, y, k, col) => `<g transform="translate(${x} ${y}) scale(${k})">${[0, 72, 144, 216, 288].map(a => `<ellipse cy="-5" rx="3.8" ry="5.2" transform="rotate(${a})" fill="${col}"/>`).join('')}<circle r="2.2" fill="#FFE066"/></g>`;
  const LEAF = (x, y, a, col) => `<path d="M0 0Q6-6 13 0 6 6 0 0Z" transform="translate(${x} ${y}) rotate(${a})" fill="${col}"/>`;
  const TAIL = (x, y, k = 1) => `<path d="M0-3.4C2-1.6 2 2.4 0 5-2 2.4-2-1.6 0-3.4Z" transform="translate(${x} ${y}) scale(${k})" fill="#1E1E24"/>`;
  const DEER = `<g fill="#fff"><ellipse cx="-1" cy="0" rx="7" ry="3.4"/><path d="M3-2 6-9 9.5-8.4 6.5 0Z"/><ellipse cx="9" cy="-9.6" rx="3.4" ry="2.1"/></g>`
    + S('M-6 2v7M-2.5 2v7M1.5 2v7M5 2v7M7-11.4 5.5-17M5.9-15.4 3-17M8.6-11.4l2.4-5M10.3-15 12.4-16M-7.6-1.4l-2 -2', '#fff', 1.5);
  const SNOW = S('M0-6V6M-5.2-3 5.2 3M-5.2 3 5.2-3', '#fff', 1.6);
  const zig = (y, h, n, x0 = 70, x1 = 170) => { let d = `M${x0} ${y}`; for (let i = 1; i <= n; i++) d += ` ${R(x0 + i * (x1 - x0) / n)} ${i % 2 ? y - h : y}`; return d; };

  ITEMS.push(
    /* костюмы */
    { id: 't1_angel', slot: 'top', name: 'Ангельская туника', price: 480, rar: 'e', set: 'angel', shop: false, vb: '46 132 148 114' },
    { id: 't1_demon', slot: 'top', name: 'Огненная куртка демона', price: 620, rar: 'e', set: 'demon', shop: false, vb: '46 126 148 100' },
    { id: 't1_pirate', slot: 'top', name: 'Тельняшка', price: 90, rar: 'c', set: 'pirate' },
    { id: 't1_ninja', slot: 'top', name: 'Кимоно ниндзя', price: 260, rar: 'r', set: 'ninja' },
    { id: 't1_space', slot: 'top', name: 'Скафандр', price: 950, rar: 'l', set: 'space', shop: false, vb: '46 130 148 100' },
    { id: 't1_knight', slot: 'top', name: 'Рыцарские латы', price: 720, rar: 'e', set: 'knight', shop: false, vb: '44 132 152 100' },
    { id: 't1_wizard', slot: 'top', name: 'Мантия мага', price: 560, rar: 'e', set: 'wizard', vb: '46 132 148 118' },
    { id: 't1_cowboy', slot: 'top', name: 'Жилет шерифа', price: 230, rar: 'r', set: 'cowboy' },
    { id: 't1_rock', slot: 'top', name: 'Косуха', price: 300, rar: 'r', set: 'rock' },
    { id: 't1_royal', slot: 'top', name: 'Мантия с горностаем', price: 2000, rar: 'l', set: 'royal', shop: false, vb: '44 132 152 116' },
    { id: 't1_street', slot: 'top', name: 'Пуховик оверсайз', price: 290, rar: 'r', set: 'street', vb: '42 124 156 104' },
    { id: 't1_winter', slot: 'top', name: 'Свитер с оленями', price: 190, rar: 'r', set: 'winter' },
    { id: 't1_hero', slot: 'top', name: 'Супер-костюм со звездой', price: 540, rar: 'e', set: 'hero' },
    { id: 't1_beach', slot: 'top', name: 'Гавайская рубашка', price: 100, rar: 'c', set: 'beach' },
    { id: 't1_sport', slot: 'top', name: 'Футбольная форма', price: 110, rar: 'c', set: 'sport' },
    { id: 't1_chef', slot: 'top', name: 'Китель повара', price: 170, rar: 'r', set: 'chef', vb: '46 130 148 100' },
    { id: 't1_doctor', slot: 'top', name: 'Белый халат', price: 210, rar: 'r', set: 'doctor', vb: '46 132 148 112' },
    { id: 't1_vampire', slot: 'top', name: 'Фрак вампира', price: 1500, rar: 'l', set: 'vampire', shop: false, vb: '34 84 172 168' },
    { id: 't1_samurai', slot: 'top', name: 'Доспех самурая', price: 1200, rar: 'l', set: 'samurai', shop: false, vb: '44 132 152 108' },
    { id: 't1_disco', slot: 'top', name: 'Диско-пиджак', price: 680, rar: 'e', set: 'disco', shop: false },
    /* обычные */
    { id: 't1_hoodie', slot: 'top', name: 'Худи', price: 90, rar: 'c', vb: '46 124 148 106' },
    { id: 't1_tee', slot: 'top', name: 'Футболка со звездой', price: 40, rar: 'c' },
    { id: 't1_stripes', slot: 'top', name: 'Лонгслив в полоску', price: 55, rar: 'c' },
    { id: 't1_denim', slot: 'top', name: 'Джинсовка', price: 150, rar: 'r' },
    { id: 't1_bomber', slot: 'top', name: 'Бомбер колледжа', price: 210, rar: 'r', shop: false },
    { id: 't1_raincoat', slot: 'top', name: 'Дождевик', price: 85, rar: 'c', vb: '46 124 148 120' },
    { id: 't1_cardigan', slot: 'top', name: 'Кардиган', price: 75, rar: 'c' },
    { id: 't1_tux', slot: 'top', name: 'Смокинг', price: 420, rar: 'e', shop: false },
    { id: 't1_cable', slot: 'top', name: 'Свитер с косами', price: 130, rar: 'r' },
    { id: 't1_tank', slot: 'top', name: 'Майка', price: 30, rar: 'c' },
    { id: 't1_polo', slot: 'top', name: 'Поло', price: 65, rar: 'c' },
    { id: 't1_puffvest', slot: 'top', name: 'Жилет-пуховик', price: 160, rar: 'r', vb: '46 130 148 100' },
    { id: 't1_hockey', slot: 'top', name: 'Хоккейный свитер', price: 190, rar: 'r', shop: false },
    { id: 't1_bball', slot: 'top', name: 'Баскетбольная майка', price: 95, rar: 'c' },
    { id: 't1_blazer', slot: 'top', name: 'Школьный пиджак', price: 140, rar: 'r' },
    { id: 't1_pajama', slot: 'top', name: 'Пижама в горошек', price: 60, rar: 'c', shop: false },
  );

  Object.assign(ITEM_ART, {
    /* ===== костюмы ===== */
    t1_angel: {
      body: () => TOR('#FFFDF5', 232) + S(crewL(159), '#F2C94C', 3.5)
        + S('M70 182Q120 190 170 182', '#F2C94C', 3.5) + `<circle cx="120" cy="186" r="3.6" fill="#F2C94C"/>`
        + S('M92 160q4 10 4 20M148 160q-4 10-4 20', '#EAE1CB', 2),
      over: () => {
        let d = 'M84 196 70 238';
        for (let i = 0; i < 5; i++) d += 'q10 9 20 0';
        let h = 'M70 238';
        for (let i = 0; i < 5; i++) h += 'q10 9 20 0';
        return F(d + 'L156 196Z', '#FFFDF5') + S('M100 202q-3 18-1 38M120 204v38M140 202q3 18 1 38', '#EAE1CB', 2) + S(h, '#F2C94C', 3);
      },
      sleeve: s => SLV(s, '#FFFDF5', 0.46, 12, 17, '#EAE1CB') + BAND(s, '#F2C94C', 0.42, 0.46, 17) + LN(s, 0.2, 0.42, 4, '#EAE1CB', 1.6),
    },
    t1_demon: {
      body: () => {
        const fl = (hs, k, col) => F(hs.map((h, i) => { const x = 74 + i * 18.4; return `M${R(x - 9.5 * k)} 214Q${R(x - 6 * k)} ${R(214 - h * .6)} ${R(x + 3 * k)} ${214 - h}Q${R(x + 2 * k)} ${R(214 - h * .45)} ${R(x + 9.5 * k)} 214Z`; }).join(''), col);
        return TOR('#2B1B2F', 214) + SB('M120 156V214', '#5A4660', 2.2)
          + fl([30, 44, 34, 48, 36, 42], 1.1, '#FF5A1F') + fl([16, 26, 18, 28, 20, 24], .7, '#FFC93C')
          + S(crewL(160), '#D7263D', 5);
      },
      over: () => mir(F('M78 165C68 159 61 151 58 139 67 146 80 149 92 155Z', '#D7263D') + F('M68 154C65 151 63 147 62 143 66 146 71 148 76 150Z', '#FF5A1F')),
      sleeve: s => SLV(s, '#2B1B2F', 0.74) + ZIG(s, '#FF5A1F', 0.74, 0.64, 0.5, 11.5, 3) + ZIG(s, '#FFC93C', 0.74, 0.7, 0.62, 11.5, 3),
    },
    t1_pirate: {
      body: u => {
        let d = 'M70 136H105L120 172L135 136H170V206L';
        for (let i = 1; i <= 12; i++) d += `${i > 1 ? ' ' : ''}${R(170 - i * 100 / 12)} ${i % 2 ? 213 : 206}`;
        return `<clipPath id="${u}t1p"><path d="${d}Z"/></clipPath><g clip-path="url(#${u}t1p)"><rect x="70" y="136" width="100" height="80" fill="#fff"/>`
          + Array.from({ length: 11 }, (_, i) => `<rect x="70" y="${140 + i * 7}" width="100" height="3.4" fill="#1F4E9E"/>`).join('') + `</g>`
          + S(vL(172, 15), '#1F4E9E', 3.5);
      },
      sleeve: s => SLV(s, '#fff', 0.5, 11.5, 11.5, '#D9E1F0') + DASH(s, 0.04, 0.46, '#1F4E9E', 23, '3.4 3.6')
        + BAND(s, '#F4F7FF', 0.45, 0.56, 13) + XL(s, 0.475, 13, '#1F4E9E', 2) + XL(s, 0.535, 13, '#1F4E9E', 2),
    },
    t1_ninja: {
      body: () => TOR('#262B42', 214) + F('M104 136 120 178 136 136Z', '#4A5078')
        + S('M110 152l20 14M130 152l-20 14M113 162l14 10M127 162l-14 10', '#5F6796', 1.2)
        + F('M132 136H140L122 180 116 175Z', '#3B4266') + F('M100 136H109L138 214H129Z', '#3B4266')
        + S('M88 172q4 16 2 34M152 178q-4 14-2 28', '#1C2033', 2)
        + `<g transform="translate(94 188) rotate(20)"><path d="M0-7 2-2 7 0 2 2 0 7-2 2-7 0-2-2Z" fill="#AEB4C2"/><circle r="1.6" fill="#262B42"/></g>`,
      sleeve: s => BAND(s, '#7D84A3', 0.56, 0.76, 9.8) + DASH(s, 0.58, 0.76, '#5C6390', 19.6, '1.6 3') + SLV(s, '#262B42', 0.6, 12, 15),
    },
    t1_space: {
      body: () => TOR('#F2F5FA', 214) + S('M70 166Q120 174 170 166', '#C9D1DE', 2) + SB('M96 168V214M144 168V214', '#DDE3EC', 2)
        + `<rect x="103" y="170" width="34" height="24" rx="5" fill="#2F3A55"/><circle cx="110" cy="178" r="3" fill="#FF453A"/><circle cx="120" cy="178" r="3" fill="#FFD60A"/><circle cx="130" cy="178" r="3" fill="#30D158"/><rect x="108" y="186" width="24" height="3.4" rx="1.7" fill="#5EF2FF"/>`
        + `<circle cx="86" cy="180" r="6.5" fill="#1F3A8A"/><circle cx="86" cy="180" r="3" fill="#FF8A3D"/><ellipse cx="86" cy="180" rx="6" ry="1.8" fill="none" stroke="#FFE27A" stroke-width="1.2" transform="rotate(-20 86 180)"/>`
        + `<rect x="70" y="198" width="100" height="4" fill="#3D7BFF"/><rect x="70" y="202" width="100" height="4" fill="#FF8A3D"/>` + HEM('#C9D1DE', 214, 7),
      hood: () => `<ellipse cx="120" cy="152" rx="44" ry="13" fill="#C9D2E3" stroke="#8C9AB3" stroke-width="2"/><ellipse cx="120" cy="149.5" rx="33" ry="7.5" fill="#8C9AB3"/>` + S('M80 157q40 13 80 0', '#EEF2F8', 2.2),
      sleeve: s => SLV(s, '#F2F5FA', 0.74, 12.5, 12.5, '#C9D1DE') + DASH(s, 0.16, 0.6, '#C9D1DE', 25, '1.8 5') + BAND(s, '#3D7BFF', 0.62, 0.75, 13.5) + XL(s, 0.665, 13.5, '#2B62E0', 1.5),
    },
    t1_knight: {
      body: u => `<defs><linearGradient id="${u}t1k" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#8E9AB0"/><stop offset=".5" stop-color="#EEF2F8"/><stop offset="1" stop-color="#8E9AB0"/></linearGradient></defs>`
        + `<rect x="70" y="136" width="100" height="90" fill="url(#${u}t1k)"/>` + S('M120 158V194', '#B7C1D2', 2.5) + S('M121.5 160V192', '#fff', 1)
        + S('M78 194Q120 206 162 194', '#6F7C92', 2.5) + [203, 212, 221].map(y => S(`M70 ${y}Q120 ${y + 9} 170 ${y}`, '#6F7C92', 2)).join('')
        + mir([199, 208, 217].map(y => `<circle cx="88" cy="${y}" r="1.6" fill="#5A667D"/>`).join('')),
      over: () => mir(`<g transform="rotate(-38 80 168)"><path d="M63 171a17 8 0 0 0 34 0v-3H63Z" fill="#B7C1D2" stroke="#6F7C92" stroke-width="2"/>`
        + `<path d="M62 169a18 15 0 0 1 36 0q-18 6-36 0Z" fill="#DDE3EC" stroke="#6F7C92" stroke-width="2"/>` + S('M69 162q7-6 15-4', '#fff', 2.4) + `<circle cx="80" cy="166" r="1.8" fill="#6F7C92"/></g>`),
      hood: () => F('M78 166C76 146 96 138 120 138S164 146 162 166C150 158 136 156 120 156S90 158 78 166Z', '#C5CEDC') + S('M78 166C90 158 104 156 120 156S150 158 162 166', '#6F7C92', 2) + mir(`<circle cx="86" cy="157" r="1.8" fill="#6F7C92"/>`),
      sleeve: s => SLV(s, '#C5CEDC', 0.7, 11.5, 11.5, '#7F8BA3') + DASH(s, 0.1, 0.58, '#7F8BA3', 23, '1.4 6')
        + DOT(P(s, 0.44, -2), 6.5, '#E3E8F0', ' stroke="#6F7C92" stroke-width="2"')
        + BAND(s, '#7F8BA3', 0.6, 0.77, 12.6, 15) + BAND(s, '#D5DCE8', 0.61, 0.76, 11.4, 13.8),
    },
    t1_wizard: {
      body: () => TOR('#5B3FD6', 232) + `<rect x="114" y="156" width="12" height="80" fill="#FFC93C"/>` + SB('M120 166V236', '#E0A21C', 1.5)
        + STARAT(92, 178, .8, '#FFD60A') + STARAT(148, 194, .7, '#FFD60A') + STARAT(150, 168, .5, '#FFE27A') + MOON(94, 202, .9, '#FFE27A')
        + `<circle cx="120" cy="162" r="5.5" fill="#FFC93C" stroke="#E0A21C" stroke-width="2"/><circle cx="120" cy="162" r="2.4" fill="#FF4F8B"/>`,
      over: () => F('M82 198 70 246H170L158 198Z', '#5B3FD6') + F('M71 240H169L170 246H70Z', '#FFC93C') + `<rect x="114" y="198" width="12" height="42" fill="#FFC93C"/>` + SB('M120 198V240', '#E0A21C', 1.5)
        + STARAT(90, 222, .65, '#FFD60A') + STARAT(150, 226, .75, '#FFD60A') + STARAT(138, 210, .45, '#FFE27A'),
      sleeve: s => SLV(s, '#5B3FD6', 0.66, 12, 18) + BAND(s, '#FFC93C', 0.6, 0.66, 17.4, 18) + DOT(P(s, 0.3, -3), 1.6, '#FFE27A'),
    },
    t1_cowboy: {
      body: () => TOR('#8FB9E3', 214) + S('M70 160Q95 170 120 160Q145 170 170 160', '#6E9FD0', 2)
        + [170, 182].map(y => `<circle cx="120" cy="${y}" r="1.9" fill="#fff"/>`).join('')
        + mir(F('M70 136H106L118 196L111 214H70Z', '#A0612C') + S('M106 140 117.5 195 111.5 210', '#E2B07A', 1.4, ' stroke-dasharray="2.5 2.5"') + S('M84 200h14', '#7A4520', 2.5))
        + `<g transform="translate(92 176)"><path d="${STAR6}" fill="#FFC93C" stroke="#E0A21C" stroke-width="1.2" stroke-linejoin="round"/>`
        + Array.from({ length: 6 }, (_, i) => { const a = Math.PI / 3 * i - Math.PI / 2; return `<circle cx="${R(Math.cos(a) * 9.3)}" cy="${R(Math.sin(a) * 9.3)}" r="1.5" fill="#FFC93C"/>`; }).join('')
        + `<circle r="2.4" fill="#E0A21C"/></g>`,
      over: () => mir(F('M104 148 96 168 117 164Z', '#8FB9E3') + S('M96.5 167.5 116.5 164', '#6E9FD0', 1.5)),
      sleeve: s => SLV(s, '#8FB9E3', 0.74) + BAND(s, '#6E9FD0', 0.65, 0.75, 12) + DOT(P(s, 0.7, -6), 1.6, '#fff'),
    },
    t1_rock: {
      body: () => TOR('#1F1F26', 214) + F('M104 136 128 178 138 136Z', '#F4F4F6')
        + F('M104 144 80 160 92 172 84 182 126 176Z', '#30303B') + F('M138 140 156 158 146 164 132 170Z', '#30303B')
        + S('M128 178 122 214', '#C9CED8', 2.2) + `<rect x="125.5" y="176" width="4" height="8" rx="1.5" fill="#E6E9EF"/>`
        + S('M142 186 154 200', '#C9CED8', 2) + S('M82 190q6 12 4 22', '#3A3A46', 2)
        + `<rect x="70" y="203" width="100" height="9" fill="#30303B"/><rect x="83" y="201" width="12" height="13" rx="2" fill="none" stroke="#C9CED8" stroke-width="2"/>`
        + [[88, 166], [96, 171], [104, 174], [148, 156]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="1.6" fill="#D0D5DF"/>`).join(''),
      over: () => mir(F('M82 155 97 149 99 155 85 161Z', '#30303B') + `<circle cx="86" cy="157.4" r="1.5" fill="#C9CED8"/>`),
      sleeve: s => SLV(s, '#1F1F26', 0.74) + LN(s, 0.15, 0.6, -7, '#3A3A46', 2.5) + LN(s, 0.6, 0.74, -5, '#C9CED8', 2) + BAND(s, '#30303B', 0.7, 0.74, 11.5),
    },
    t1_royal: {
      body: () => TOR('#B3122E', 232) + [[90, 204], [150, 204], [96, 222], [144, 222]].map(p => STARAT(p[0], p[1], .5, '#FFC93C')).join('')
        + `<rect x="112" y="150" width="16" height="86" fill="#fff"/>` + [[116, 198], [124, 208], [116, 218], [124, 228]].map(p => TAIL(p[0], p[1], .8)).join(''),
      over: () => {
        let pel = 'M66 182C62 162 80 146 120 146S178 162 174 182';
        for (let i = 0; i < 6; i++) pel += 'q-9 9-18 0';
        return F('M82 198 70 244H170L158 198Z', '#B3122E') + F('M71 236H169L170 244H70Z', '#fff') + `<rect x="112" y="196" width="16" height="40" fill="#fff"/>`
          + [[80, 240], [98, 240], [142, 240], [160, 240], [120, 216], [116, 230]].map(p => TAIL(p[0], p[1], .8)).join('')
          + F(pel + 'Z', '#fff') + S('M70 176q20-10 50-10t50 10', '#E6E8EE', 2)
          + [[80, 172], [98, 180], [120, 176], [142, 180], [160, 172], [92, 160], [148, 160]].map(p => TAIL(p[0], p[1])).join('')
          + S('M100 160Q120 170 140 160', '#FFC93C', 2.4, ' stroke-dasharray="2 2.6"') + `<circle cx="120" cy="164" r="4.5" fill="#FFC93C" stroke="#E0A21C" stroke-width="1.6"/>`;
      },
      sleeve: s => SLV(s, '#B3122E', 0.64, 12.5) + BAND(s, '#fff', 0.6, 0.76, 13.5) + DOT(P(s, 0.66, -6), 1.5, '#1E1E24') + DOT(P(s, 0.7, 5), 1.5, '#1E1E24'),
    },
    t1_street: {
      body: () => TOR('#FF8A1F', 222),
      over: () => [[146, 74], [159, 70], [172, 68], [185, 68], [198, 68], [211, 70]].map(([y, x]) => `<rect x="${x}" y="${y}" width="${240 - 2 * x}" height="15" rx="7.5" fill="#FF8A1F" stroke="#D9650A" stroke-width="2"/>` + S(`M${x + 8} ${y + 4.5}q10-2.6 20-1M${222 - x} ${y + 3.5}q10-1.6 18 1`, '#FFB066', 2.4)).join('')
        + SB('M120 150V226', '#3A2A20', 2.4) + `<rect x="117" y="160" width="6" height="9" rx="2" fill="#D0D5DF"/>`,
      hood: () => F('M70 168C62 140 88 126 120 126S178 140 170 168C158 152 140 148 120 148S82 152 70 168Z', '#FF8A1F', ' stroke="#D9650A" stroke-width="2"') + S('M80 154C92 142 106 138 120 138S148 142 160 154', '#FFB066', 2.4),
      sleeve: s => SLV(s, '#FF8A1F', 0.7, 14, 14.5, '#D9650A') + [0.26, 0.42, 0.58].map(t => XL(s, t, 14, '#D9650A', 2)).join('') + BAND(s, '#2B2B33', 0.68, 0.77, 11),
    },
    t1_winter: {
      body: () => F(crewD(212, 160), '#D7263D') + S(crewL(160), '#B81E33', 6)
        + S(zig(170, 4, 20), '#fff', 2) + [80, 100, 120, 140, 160].map(x => `<circle cx="${x}" cy="175" r="1.4" fill="#FFD9DE"/>`).join('')
        + mir(`<g transform="translate(101 188)">${DEER}</g>`) + `<g transform="translate(120 186)">${SNOW}</g>`
        + S(zig(203, 4, 20), '#fff', 2) + HEM('#B81E33', 212, 6) + RIB('#9E1A2C', 209, 6),
      sleeve: s => SLV(s, '#D7263D', 0.74, 12) + [0.5, 0.56].map(t => DOT(P(s, t, -6), 1.5, '#fff') + DOT(P(s, t, 0), 1.5, '#fff') + DOT(P(s, t, 6), 1.5, '#fff')).join('') + BAND(s, '#B81E33', 0.64, 0.76, 11.5),
    },
    t1_hero: {
      body: u => `<defs><linearGradient id="${u}t1h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4A86FF"/><stop offset="1" stop-color="#2152D9"/></linearGradient></defs><rect x="70" y="136" width="100" height="78" fill="url(#${u}t1h)"/>`
        + F('M120 160 140 167 137 186 120 198 103 186 100 167Z', '#FFD23F', ' stroke="#E5383B" stroke-width="2.6" stroke-linejoin="round"') + STARAT(120, 178, 1.45, '#E5383B')
        + S('M106 204h28', '#1C47C2', 2) + HEM('#E5383B', 214, 6),
      sleeve: s => SLV(s, '#3D7BFF', 0.64, 11) + ZIG(s, '#E5383B', 0.76, 0.64, 0.55, 12, 2),
    },
    t1_beach: {
      body: () => F(vD(212, 176, 15), '#22B8C8') + SB('M120 176V212', '#1A9AA8', 2) + [186, 200].map(y => `<circle cx="123" cy="${y}" r="2" fill="#fff"/>`).join('')
        + LEAF(84, 192, -30, '#1A8F6A') + LEAF(140, 178, 20, '#1A8F6A') + LEAF(146, 206, -150, '#1A8F6A') + LEAF(104, 168, 200, '#1A8F6A')
        + FLW(92, 180, 1, '#FF5C8A') + FLW(150, 196, .9, '#FFD23F') + FLW(100, 204, .7, '#fff') + FLW(146, 168, .7, '#FF5C8A') + HEM('#1A9AA8', 212, 3),
      over: () => mir(F('M105 146 86 162 98 178 116 172Z', '#1A9AA8')),
      sleeve: s => { const p = P(s, 0.26, -2); return SLV(s, '#22B8C8', 0.44, 12, 14.5) + BAND(s, '#1A9AA8', 0.4, 0.44, 14.5) + FLW(p[0], p[1], .6, '#FF5C8A'); },
    },
    t1_sport: {
      body: () => F(vD(212, 172, 13), '#1FAF5A') + S(vL(172, 13), '#fff', 4) + NUM('10', 120, 203, 24, '#fff', '#13803F') + HEM('#13803F', 212, 4),
      sleeve: s => SLV(s, '#1FAF5A', 0.42, 12, 13) + BAND(s, '#fff', 0.35, 0.42, 13) + LN(s, 0.08, 0.35, -9, '#fff', 2),
    },
    t1_chef: {
      body: () => TOR('#FBFBFD', 214) + S('M108 152Q139 150 141 164V214', '#D5DAE3', 2.5)
        + [172, 186, 200].map(y => `<circle cx="106" cy="${y}" r="3" fill="#3A3A44"/><circle cx="132" cy="${y}" r="3" fill="#3A3A44"/>`).join('')
        + S('M83 180h15', '#D5DAE3', 2) + `<rect x="86" y="171" width="3" height="9" rx="1.2" fill="#E5383B"/><rect x="91" y="173" width="3" height="7" rx="1.2" fill="#8C9AB3"/>` + SB('M70 210H170', '#D5DAE3', 1.5),
      hood: () => F('M84 164C82 148 98 142 120 142S158 148 156 164C146 158 134 156 120 156S94 158 84 164Z', '#FBFBFD', ' stroke="#D5DAE3" stroke-width="1.5"') + S('M85 162C95 157 106 155 120 155S145 157 155 162', '#E5383B', 1.8),
      sleeve: s => SLV(s, '#FBFBFD', 0.6, 11.5, 11.5, '#D5DAE3') + BAND(s, '#D5DAE3', 0.555, 0.665, 13.6) + BAND(s, '#F0F2F6', 0.56, 0.66, 12.4),
    },
    t1_doctor: {
      body: () => TOR('#5CC9C0', 214)
        + mir(F('M70 136H105L120 190V232H70Z', '#FFFFFF') + F('M105 136 120 190 115 188 96 164 101 158 94 146Z', '#F1F4F8', ' stroke="#D5DAE3" stroke-width="1.5" stroke-linejoin="round"'))
        + SB('M120 190V232', '#D5DAE3', 2) + `<circle cx="124" cy="198" r="2.2" fill="#C9CED8"/>`
        + S('M82 182h16', '#D5DAE3', 2) + `<rect x="85" y="174" width="3" height="8" rx="1.2" fill="#3D7BFF"/><rect x="90" y="175" width="3" height="7" rx="1.2" fill="#FF453A"/>`
        + `<rect x="134" y="178" width="15" height="9" rx="2" fill="#BFE3FF"/>` + S('M137 181h9M137 184h6', '#5B8FD6', 1.2),
      over: () => mir(F('M79 200 73 240H120V200Z', '#FFFFFF') + S('M74 238H118', '#E3E8EF', 2) + `<rect x="81" y="210" width="17" height="14" rx="2" fill="none" stroke="#D5DAE3" stroke-width="1.6"/>`)
        + SB('M120 200V240', '#D5DAE3', 2) + `<circle cx="124" cy="212" r="2.2" fill="#C9CED8"/>`
        + S('M100 152C94 170 98 186 106 193', '#4A5568', 3) + S('M140 152C146 168 143 180 136 186', '#4A5568', 3)
        + `<circle cx="108" cy="196" r="5" fill="#C9CED8" stroke="#6B7280" stroke-width="2"/><circle cx="135" cy="188" r="2.6" fill="#4A5568"/>`,
      sleeve: s => SLV(s, '#FFFFFF', 0.74, 12, 12, '#D5DAE3') + XL(s, 0.68, 12, '#E3E8EF', 1.6),
    },
    t1_vampire: {
      body: () => TOR('#FFFFFF', 214) + F('M100 150H140L134 206H106Z', '#8E1230') + [184, 194].map(y => `<circle cx="120" cy="${y}" r="2" fill="#FFC93C"/>`).join('')
        + [158, 164, 170].map(y => F(`M111 ${y}q4.5 5 9 0q4.5 5 9 0v5q-4.5 5-9 0q-4.5 5-9 0Z`, '#fff', ' stroke="#D5DAE3" stroke-width="1"')).join('')
        + `<circle cx="120" cy="158" r="3" fill="#E5383B" stroke="#FFC93C" stroke-width="1.4"/>`
        + mir(F('M70 136H102L120 204L110 214H70Z', '#1B1622') + F('M102 136 120 204 116 203C108 182 98 162 94 146Z', '#3A2E44')),
      over: () => mir(F('M80 200C76 220 76 236 80 250L94 238 98 210Z', '#1B1622')),
      hood: () => mir(F('M100 156C76 152 50 132 46 98 60 110 74 114 92 116 86 126 88 140 100 150Z', '#1B1622') + F('M95 148C80 142 60 126 55 110 66 117 76 120 88 121 85 130 87 139 95 146Z', '#B3122E')),
      sleeve: s => ZIG(s, '#fff', 0.7, 0.76, 0.83, 11, 4) + SLV(s, '#1B1622', 0.74),
    },
    t1_samurai: {
      body: () => TOR('#2A2E45', 214) + Array.from({ length: 6 }, (_, i) => { const y = 150 + i * 10.5; return `<rect x="70" y="${y}" width="100" height="9" fill="#B3262E"/>` + SB(`M70 ${y + 4.5}H170`, '#24305E', 5, ` stroke-dasharray="1.8 5.2" stroke-dashoffset="${i % 2 * 3.5}"`) + SB(`M70 ${y + 9}H170`, '#7E1A22', 1.4); }).join('')
        + `<circle cx="120" cy="172" r="7" fill="#FFC93C" stroke="#B87D0A" stroke-width="1.6"/>` + F('M120 166 123 172 120 178 117 172Z', '#B87D0A'),
      over: () => {
        const plate = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2.5" fill="#B3262E" stroke="#7E1A22" stroke-width="1.4"/>`
          + [1, 2].map(k => SB(`M${x} ${R(y + k * h / 3)}h${w}`, '#7E1A22', 1.4)).join('')
          + [0, 1, 2].map(k => SB(`M${x} ${R(y + k * h / 3 + h / 6)}h${w}`, '#24305E', 4, ' stroke-dasharray="1.6 4"')).join('');
        return [78, 100, 122, 144].map(x => plate(x, 206, 18, 30)).join('')
          + mir(`<g transform="rotate(16 80 168)">${plate(64, 150, 30, 38)}</g>`);
      },
      hood: () => F('M80 166C78 148 98 140 120 140S162 148 160 166C148 158 134 156 120 156S92 158 80 166Z', '#2A2E45') + S('M82 162C94 156 106 154 120 154S146 156 158 162', '#B3262E', 2.5, ' stroke-dasharray="3 3"'),
      sleeve: s => SLV(s, '#2A2E45', 0.72, 11) + DASH(s, 0.15, 0.58, '#3E4466', 12, '4 3') + BAND(s, '#B3262E', 0.6, 0.74, 12) + XL(s, 0.67, 12, '#7E1A22', 1.4),
    },
    t1_disco: {
      body: u => `<defs><pattern id="${u}t1q" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#E3A512"/><circle cx="3" cy="3" r="2.3" fill="#FFD54A"/><circle cx="2.2" cy="2.2" r=".8" fill="#FFF6C9"/></pattern></defs>`
        + TOR('#23202B', 214) + S('M108 160Q120 184 132 160', '#FFC93C', 1.6, ' stroke-dasharray="1.6 2.2"')
        + mir(F('M70 136H104L120 194L110 214H70Z', `url(#${u}t1q)`) + F('M104 136 120 194 114 192 92 164 100 156 92 142Z', '#7C3AED'))
        + `<circle cx="120" cy="200" r="3" fill="#7C3AED"/>`
        + `<g class="twinkle"><path d="${SPARK}" transform="translate(86 196) scale(.9)" fill="#fff"/></g><g class="twinkle d2"><path d="${SPARK}" transform="translate(152 182) scale(.7)" fill="#fff"/></g>`,
      over: () => mir(F('M107 146 86 180 102 172 113 160Z', '#FF4FA3') + S('M87 178 102 171.5', '#D9368A', 1.5)),
      sleeve: s => SLV(s, '#E3A512', 0.74, 12) + [-7, 0, 7].map(o => LN(s, 0.1, 0.66, o, '#FFD54A', 4, ' stroke-linecap="round" stroke-dasharray="0 5.5"')).join('') + BAND(s, '#7C3AED', 0.66, 0.75, 12.5),
    },

    /* ===== обычные ===== */
    t1_hoodie: {
      body: () => TOR('#A894FF', 212)
        + F('M95 206 101 184Q102 181 105 181H135Q138 181 139 184L145 206Z', '#9580F5') + S('M101 185 96 204M139 185l5 19', '#7F69E6', 2.4)
        + SB('M105 185H135', '#C9BEFF', 1.4, ' stroke-dasharray="3 2.5"') + HEM('#FF9EC4', 212, 6) + RIB('#F07FAF', 209, 6),
      hood: () => F(HOOD(), '#FF9EC4') + S('M80 164C88 152 102 146 120 146S152 152 160 164', '#F07FAF', 3)
        + S('M110 158V180M130 158V180', '#fff', 3) + `<rect x="107.5" y="179" width="5" height="7" rx="2" fill="#E0E3EA"/><rect x="127.5" y="179" width="5" height="7" rx="2" fill="#E0E3EA"/>`,
      sleeve: s => SLV(s, '#A894FF', 0.74, 12) + BAND(s, '#FF9EC4', 0.66, 0.76, 11.5),
    },
    t1_tee: {
      body: () => F(crewD(212), '#4DB6FF') + S(crewL(), '#2E93E6', 5) + HEM('#2E93E6', 212, 5)
        + STARAT(120, 187, 2.5, '#FFE066', ' stroke="#FFF7CC" stroke-width=".8" stroke-linejoin="round"'),
      sleeve: s => SLV(s, '#4DB6FF', 0.42, 12, 13) + BAND(s, '#2E93E6', 0.36, 0.42, 13),
    },
    t1_stripes: {
      body: u => `<clipPath id="${u}t1s"><path d="${crewD(212)}"/></clipPath><g clip-path="url(#${u}t1s)"><rect x="70" y="136" width="100" height="76" fill="#FFF6E6"/>`
        + Array.from({ length: 7 }, (_, i) => `<rect x="70" y="${143 + i * 9}" width="100" height="4.5" fill="${i % 2 ? '#7CC6F5' : '#FF8FA3'}"/>`).join('') + `</g>`
        + S(crewL(), '#FF8FA3', 4.5) + HEM('#7CC6F5', 212, 4),
      sleeve: s => SLV(s, '#FFF6E6', 0.74) + DASH(s, 0.06, 0.66, '#FF8FA3', 23, '4.5 13.5') + DASH(s, 0.06, 0.66, '#7CC6F5', 23, '4.5 13.5', -9) + BAND(s, '#FF8FA3', 0.66, 0.75, 12),
    },
    t1_denim: {
      body: () => TOR('#F7F4EE', 214) + F(vD(214, 182, 16), '#5B8FD6')
        + SB('M120 182V214', '#3F6DB0', 2.5) + `<circle cx="125" cy="192" r="2.4" fill="#C9D3E3"/><circle cx="125" cy="203" r="2.4" fill="#C9D3E3"/>`
        + mir(`<rect x="88" y="172" width="19" height="16" rx="3" fill="#4F82CC"/><path d="M87 169h21v6l-10.5 4-10.5-4Z" fill="#3F6DB0"/><circle cx="97.5" cy="176" r="1.8" fill="#C9D3E3"/>`
          + S('M70 163Q92 168 104 160', '#F0A04B', 1.2, ' stroke-dasharray="2.5 2"'))
        + HEM('#4A7BC0', 214, 8) + SB('M70 209H170', '#F0A04B', 1.2, ' stroke-dasharray="2.5 2"'),
      over: () => mir(F('M103 146 88 167 114 172Z', '#4A7BC0') + S('M92 166l18 5', '#F0A04B', 1.2, ' stroke-dasharray="2.5 2"')),
      sleeve: s => SLV(s, '#5B8FD6', 0.74) + LN(s, 0.1, 0.64, 6, '#F0A04B', 1.2, ' stroke-dasharray="2.5 2"') + BAND(s, '#4A7BC0', 0.65, 0.75, 12.5) + DOT(P(s, 0.7, -7), 1.8, '#C9D3E3'),
    },
    t1_bomber: {
      body: () => TOR('#2A3A6B', 214) + S(crewL(161), '#F3E6C8', 8) + S(crewL(161), '#C8343F', 2)
        + SB('M120 164V202', '#1F2B52', 2) + [172, 184, 196].map(y => `<circle cx="120" cy="${y}" r="2.2" fill="#F3E6C8"/>`).join('')
        + NUM('S', 98, 195, 26, '#F3E6C8', '#C8343F')
        + `<rect x="70" y="202" width="100" height="12" fill="#F3E6C8"/>` + SB('M70 206H170M70 210H170', '#C8343F', 1.8),
      sleeve: s => SLV(s, '#F3E6C8', 0.74, 12) + BAND(s, '#2A3A6B', 0.64, 0.76, 11.5) + XL(s, 0.68, 11.5, '#C8343F', 1.6) + XL(s, 0.72, 11.5, '#F3E6C8', 1.6),
    },
    t1_raincoat: {
      body: () => TOR('#FFD23F', 232) + SB('M120 158V200', '#E8B400', 2.5)
        + [166, 178, 190].map(y => `<rect x="114" y="${y - 2.2}" width="12" height="4.4" rx="2.2" fill="#8A5A2B"/>` + S(`M108 ${y}h5M127 ${y}h5`, '#6B4423', 1.6)).join(''),
      over: () => F('M82 198 72 236Q120 244 168 236L158 198Z', '#FFD23F') + S('M73 232Q120 240 167 232', '#E8B400', 3) + SB('M120 198V239', '#E8B400', 2.5)
        + `<rect x="114" y="200" width="12" height="4.4" rx="2.2" fill="#8A5A2B"/>` + mir(F('M84 208h18v7H84Z', '#F0B800')),
      hood: () => F(HOOD(), '#FFD23F') + S('M80 164C88 152 102 146 120 146S152 152 160 164', '#E8B400', 3),
      sleeve: s => SLV(s, '#FFD23F', 0.74, 12, 13) + BAND(s, '#E8B400', 0.67, 0.75, 13),
    },
    t1_cardigan: {
      body: () => TOR('#FFF3D6', 214)
        + mir(F('M70 136H106L113 214H70Z', '#E8A93A') + S('M106 136 113 214', '#C98A1E', 4) + F('M80 190h20v14H80Z', '#D99A2E') + SB('M80 191h20', '#C98A1E', 2)
          + F('M70 207H112.4V214H70Z', '#D99A2E') + SB('M70 210.5H112', '#C98A1E', 7, ' stroke-dasharray="1.5 3"'))
        + [174, 188, 202].map(y => `<circle cx="${R(106 + 7 * (y - 136) / 78 - 3.4)}" cy="${y}" r="2.6" fill="#7A4A22"/>`).join(''),
      sleeve: s => SLV(s, '#E8A93A', 0.74, 12) + BAND(s, '#D99A2E', 0.65, 0.76, 11.5) + [-7, -2.5, 2.5, 7].map(o => LN(s, 0.66, 0.76, o, '#C98A1E', 1.2)).join(''),
    },
    t1_tux: {
      body: () => TOR('#FFFFFF', 214) + SB('M113 162V212M127 162V212', '#E6E8EE', 1.5) + `<circle cx="120" cy="176" r="1.8" fill="#1E1E26"/><circle cx="120" cy="188" r="1.8" fill="#1E1E26"/>`
        + mir(F('M70 136H104L120 200L108 232H70Z', '#1E1E26') + F('M104 136 120 200 115 199C104 182 94 166 92 146Z', '#3A3A4A'))
        + SB('M80 182h15', '#3A3A4A', 2) + F('M83 182l3-6 3 3 3-4 2 7Z', '#fff') + `<circle cx="120" cy="205" r="3" fill="#3A3A4A"/>`
        + F('M120 162 107 155v14ZM120 162l13-7v14Z', '#111') + `<rect x="116.5" y="158.5" width="7" height="7" rx="2" fill="#2B2B33"/>`,
      sleeve: s => BAND(s, '#fff', 0.7, 0.8, 9.6) + SLV(s, '#1E1E26', 0.74),
    },
    t1_cable: {
      body: () => F(crewD(212, 161), '#F1E2C4') + S(crewL(161), '#E0CBA0', 7)
        + [100, 120, 140].map(x => Array.from({ length: 5 }, (_, k) => { const y = 164 + k * 7.5; return S(`M${x - 4.5} ${y}c0 4 9 3.5 9 7.5M${x + 4.5} ${y}c0 4-9 3.5-9 7.5`, '#CDB282', 2.2); }).join('')).join('')
        + [88, 110, 130, 152].map(x => SB(`M${x} 164V203`, '#DCC69B', 1.6, ' stroke-dasharray="2.5 2.5"')).join('')
        + HEM('#E4D2AE', 212, 8) + RIB('#CDB282', 208, 8),
      sleeve: s => SLV(s, '#F1E2C4', 0.74, 12.5) + LN(s, 0.12, 0.64, 0, '#CDB282', 2.2, ' stroke-dasharray="3 2.5"') + BAND(s, '#E4D2AE', 0.64, 0.76, 12) + [-8, -4, 0, 4, 8].map(o => LN(s, 0.65, 0.76, o, '#CDB282', 1.2)).join(''),
    },
    t1_tank: {
      body: () => F('M91 136H103Q120 186 137 136H149Q151 164 168 174V212H72V174Q89 164 91 136Z', '#FFE45C')
        + S('M103 136Q120 186 137 136', '#F5B700', 3.5) + S('M91 136Q89 164 72 174M149 136Q151 164 168 174', '#F5B700', 3.5)
        + [96, 104, 112, 120, 128, 136, 144].map(x => SB(`M${x} 178V206`, '#FFF0A0', 1.4)).join('') + HEM('#F5B700', 212, 5),
    },
    t1_polo: {
      body: () => F(crewD(212, 158), '#FF6F61') + `<rect x="116" y="150" width="8" height="28" fill="#EE5A4C"/><circle cx="120" cy="163" r="1.8" fill="#fff"/><circle cx="120" cy="172" r="1.8" fill="#fff"/>`
        + HEM('#EE5A4C', 212, 5) + `<path d="${HEART}" transform="translate(100 180) scale(.3)" fill="#fff"/>`,
      over: () => mir(F('M103 147 92 171 118 164Z', '#FFF4EE') + S('M95 167.5 115.5 162', '#FF6F61', 1.8)),
      sleeve: s => SLV(s, '#FF6F61', 0.42, 12, 13) + BAND(s, '#EE5A4C', 0.35, 0.42, 13) + XL(s, 0.385, 13, '#fff', 1.5),
    },
    t1_puffvest: {
      body: () => TOR('#E5484D', 214) + [152, 165, 178, 191].map(y => S(`M70 ${y}Q120 ${y + 4} 170 ${y}`, '#C23137', 2.2)).join('')
        + [158, 171, 184, 197].map(y => S(`M86 ${y}q8-3 16-1M138 ${y - 1}q8-2 16 1`, '#FF8A8D', 2.2)).join('')
        + SB('M120 156V214', '#8C1C22', 2.2) + `<rect x="117" y="160" width="6" height="9" rx="2" fill="#D0D5DF"/>` + HEM('#2B2B33', 214, 6),
      over: () => mir([166, 179, 192].map(y => `<ellipse cx="79.5" cy="${y}" rx="4.5" ry="6.6" fill="#E5484D"/>`).join('')),
      hood: () => F('M78 166C74 146 96 136 120 136S166 146 162 166C150 156 136 152 120 152S90 156 78 166Z', '#E5484D') + S('M84 158C94 148 106 146 120 146S146 148 156 158', '#C23137', 2),
    },
    t1_hockey: {
      body: () => F(vD(222, 172, 12), '#D7263D') + S(vL(172, 12), '#fff', 4) + S('M115 156 125 163M125 156 115 163M117 163 123 168M123 163 117 168', '#fff', 1.5)
        + NUM('17', 120, 197, 22, '#fff', '#1F3A8A')
        + `<rect x="70" y="203" width="100" height="5" fill="#fff"/><rect x="70" y="208" width="100" height="5" fill="#1F3A8A"/><rect x="70" y="213" width="100" height="5" fill="#fff"/>`,
      sleeve: s => SLV(s, '#D7263D', 0.76, 13) + BAND(s, '#fff', 0.42, 0.47, 13) + BAND(s, '#1F3A8A', 0.47, 0.52, 13) + BAND(s, '#fff', 0.52, 0.57, 13) + BAND(s, '#B81E33', 0.68, 0.76, 12.5),
    },
    t1_bball: {
      body: () => F('M89 136H101Q120 186 139 136H151Q152 168 170 178V214H70V178Q88 168 89 136Z', '#6C4CE0')
        + S('M101 136Q120 186 139 136', '#FFD23F', 4) + S('M89 136Q88 168 70 178M151 136Q152 168 170 178', '#FFD23F', 4)
        + NUM('23', 120, 204, 22, '#FFD23F', '#fff') + HEM('#5A3BC9', 214, 5),
    },
    t1_blazer: {
      body: () => TOR('#FFFFFF', 214) + F('M116 156h8l-1 5 3 31-6 6-6-6 3-31Z', '#C7373D') + F('M116 156h8l-1 5h-6Z', '#A52A30') + S('M117 172l6-3M116.6 182l6.8-3M116.3 192l7.4-3', '#2E3F7F', 2)
        + mir(F('M70 136H106L120 196V214L110 230H70Z', '#2E3F7F') + F('M106 136 120 196 116 194 96 166 102 160 94 146Z', '#24346B'))
        + `<circle cx="120" cy="203" r="2.6" fill="#FFC93C"/><circle cx="120" cy="213" r="2.6" fill="#FFC93C"/>`
        + SB('M82 176h17', '#1E2B5C', 2) + F('M84 176h13v7c0 5-6.5 8-6.5 8s-6.5-3-6.5-8Z', '#FFC93C') + STARAT(90.5, 182, .55, '#2E3F7F'),
      sleeve: s => BAND(s, '#fff', 0.7, 0.8, 9.6) + SLV(s, '#2E3F7F', 0.74) + [0.6, 0.645, 0.69].map(t => DOT(P(s, t, -7.5), 1.4, '#FFC93C')).join(''),
    },
    t1_pajama: {
      body: u => `<defs><pattern id="${u}t1d" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="2.3" fill="#fff"/><circle cx="9" cy="9" r="2.3" fill="#fff"/></pattern></defs>`
        + F(vD(212, 176, 14), '#A9CCFF') + F(vD(212, 176, 14), `url(#${u}t1d)`)
        + SB('M120 176V212', '#3D5A99', 2) + [186, 198].map(y => `<circle cx="123.5" cy="${y}" r="2.3" fill="#3D5A99"/>`).join('')
        + `<rect x="134" y="178" width="16" height="13" rx="2" fill="#C7DDFF"/>` + SB('M134 179H150', '#3D5A99', 2) + HEM('#3D5A99', 212, 3),
      over: () => mir(F('M106 146Q97 160 91 171Q100 177 110 174L116 167Z', '#C7DDFF') + S('M106 146Q97 160 91 171Q100 177 110 174L116 167', '#3D5A99', 2)),
      sleeve: s => SLV(s, '#A9CCFF', 0.74, 12) + LN(s, 0.08, 0.66, -5.5, '#fff', 4.6, ' stroke-linecap="round" stroke-dasharray="0 9"') + LN(s, 0.13, 0.66, 4.5, '#fff', 4.6, ' stroke-linecap="round" stroke-dasharray="0 9"') + BAND(s, '#3D5A99', 0.68, 0.74, 12),
    },
  });
})();

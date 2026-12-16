/* =====================================================================
   Studiare — пакет zc: тактическая линейка «Спецназ»
   Костюм (set: 'tactical') и оружие-игрушки в руку: снайперка, автомат,
   пистолет, керамбит. Всё с cs: true — выпадает только из тактических кейсов.
   Названия и рисунки свои: никаких настоящих скинов, марок и логотипов.
   ===================================================================== */
(() => {
  'use strict';

  /* ---------- помощники ---------- */
  const f1 = n => Math.round(n * 10) / 10;
  const F = (d, col, ex = '') => `<path d="${d}" fill="${col}"${ex}/>`;
  const S = (d, col, sw, ex = '') => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"${ex}/>`;
  const SB = (d, col, sw, ex = '') => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${sw}"${ex}/>`;
  /* скруглённый прямоугольник как path (годится и для clipPath) */
  const rr = (x, y, w, h, r) => {
    const X = f1(x), Y = f1(y), X2 = f1(x + w), Y2 = f1(y + h), a = f1(x + r), b = f1(x + w - r), c = f1(y + r), e = f1(y + h - r);
    return `M${a} ${Y}H${b}Q${X2} ${Y} ${X2} ${c}V${e}Q${X2} ${Y2} ${b} ${Y2}H${a}Q${X} ${Y2} ${X} ${e}V${c}Q${X} ${Y} ${a} ${Y}Z`;
  };
  const lg = (id, stops, x1, y1, x2, y2) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">`
    + stops.map((c, i) => `<stop offset="${+(i / (stops.length - 1)).toFixed(2)}" stop-color="${c}"/>`).join('') + `</linearGradient>`;
  const tile = (id, w, h, body, ex = '') => `<pattern id="${id}" patternUnits="userSpaceOnUse" width="${w}" height="${h}"${ex}>${body}</pattern>`;
  const rnd = (a, b = 0) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
  const dot = (x, y, r, col, ex = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}"${ex}/>`;
  /* класс анимации — на обёртке, иначе CSS-transform затрёт translate */
  const star = (x, y, k, col, cls) => `<g${cls ? ` class="${cls}"` : ''}><path d="${STAR}" transform="translate(${x} ${y}) scale(${k})" fill="${col}"/></g>`;
  const SPARK = 'M0-6 1.5-1.5 6 0 1.5 1.5 0 6-1.5 1.5-6 0-1.5-1.5Z';
  const spark = (x, y, k, col, cls) => `<g${cls ? ` class="${cls}"` : ''}><path d="${SPARK}" transform="translate(${x} ${y}) scale(${k})" fill="${col}"/></g>`;
  const wave = (x0, x1, y, a, L) => `M${x0} ${y}q${L / 2} ${-a} ${L} 0` + `t${L} 0`.repeat(Math.ceil((x1 - x0) / L));

  /* палитра костюма */
  const OD = '#6E7A4A', ODd = '#4C5532', ODl = '#86925F';
  const TAN = '#C9AE7C', TANd = '#8F7547';
  const BLK = '#2E3236', BLKl = '#4A5056';
  const SHIRT = '#B3A47A', SHIRTd = '#8A7C55', BRN = '#6B5638';
  const CAMO = ['#A39A6E', OD, BRN, '#CFC39A'];

  /* рукав (как в t1): точка на руке, t — вдоль руки, o — поперёк (+ к телу) */
  const AH = Math.hypot(25, 35), NX = 35 / AH, NY = 25 / AH;
  const P = (s, t, o = 0) => { const p = armPt(-1, t), x = p[0] + NX * o; return [f1(s > 0 ? 240 - x : x), f1(p[1] + NY * o)]; };
  const J = p => p[0] + ' ' + p[1];
  const quad = (s, t0, t1, w0, w1 = w0) => `M${J(P(s, t0, -w0))} ${J(P(s, t1, -w1))} ${J(P(s, t1, w1))} ${J(P(s, t0, w0))}Z`;
  const SLV = (s, col, t1, w0, w1, line) => {
    const a = P(s, 0);
    const one = (c, k) => `<circle cx="${a[0]}" cy="${a[1]}" r="${w0 + k}" fill="${c}"/><path d="${quad(s, 0, t1, w0 + k, w1 + k)}" fill="${c}"/>`;
    return one(line, 1.3) + one(col, 0);
  };
  const ARMROT = s => (s > 0 ? 54.5 : 125.5);

  /* низ (как в l1): левая штанина + зеркало, шаг между штанинами */
  const FLIP = ' transform="translate(240 0) scale(-1 1)"';
  const BODY = '<rect x="78" y="140" width="84" height="90" rx="38"/>';
  const leg = (y1, o, i, ob, ib, r = 4) => `M${o} 204H${i}L${ib} ${y1 - r}Q${ib} ${y1} ${ib - r} ${y1}H${ob + r}Q${ob} ${y1} ${ob} ${y1 - r}Z`;
  const crotch = y => `M106 204H134V${y - 6}Q134 ${y} 128 ${y}H112Q106 ${y} 106 ${y - 6}Z`;
  const both = (d, a) => `<path d="${d}"${a}/><path d="${d}"${a}${FLIP}/>`;
  const blobs = list => list.map(b => `<ellipse cx="${b[0]}" cy="${b[1]}" rx="${b[2]}" ry="${b[3]}" transform="rotate(${b[4]} ${b[0]} ${b[1]})" fill="${b[5]}"/>`).join('');
  const inBody = (u, k, s) => `<clipPath id="${u}${k}">${BODY}</clipPath><g clip-path="url(#${u}${k})">${s}</g>`;

  /* ---------- оружие: локальные координаты, (0,0) — кисть, ствол вдоль +x, «верх» — −y ---------- */
  const DEF = { metal: '#3A3F4A', metalDk: '#24272E', grip: '#2B2F38', scope: '#2E333B', scopeDk: '#1C1F25', lens: '#7FD4FF', light: '#FFFFFF', tip: '#FF8A3D', edge: '#FFFFFF' };
  /* линза прицела; glow: true — ореол, 'pulse' — пульсирующий ореол */
  const lens = (s, cx, cy, rx, ry) => (s.glow ? `<g${s.glow === true ? '' : ` class="${s.glow}"`}><ellipse cx="${cx}" cy="${cy}" rx="${f1(rx * 3.2)}" ry="${f1(ry * 1.6)}" fill="${s.lens}" opacity=".4"/></g>` : '')
    + `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${s.lens}"/><ellipse cx="${f1(cx - rx * .2)}" cy="${f1(cy - ry * .45)}" rx="${f1(rx * .45)}" ry="${f1(ry * .25)}" fill="#fff" opacity=".85"/>`;

  const SN_GRIP = 'M-5 -4H6L4 11Q3 15 -1 15H-3Q-7 15 -6 10Z';
  const SNIPER = {
    ang: -66, pb: [-48, -17, 76, 13],
    lanes: [[-48, -6, -16, 12], [-8, 40, -17, -2], [38, 76, -15.5, -4.5]],
    paint: ['M-6 -16H-43Q-47 -16 -47 -12V8Q-47 12 -43 12H-39Q-24 2 -6 -2Z', rr(-8, -17, 48, 15, 4), rr(38, -15.5, 38, 11, 4)],
    hl: 'M-4 -14.5H36M42 -13H72M-42 -13.5H-10',
    under: s => F(rr(74, -11.5, 52, 4, 2), s.metal) + S('M84 -9.5H116', '#fff', 1, ' opacity=".25"')
      + F(rr(122, -14.5, 11, 10, 2.5), s.tip) + S('M126 -12V-7M129.5 -12V-7', s.metalDk, 1.3, ' opacity=".6"')
      + S('M14 -5 18 3', s.metal, 3) + dot(18.5, 4, 3.2, s.metalDk)
      + F(rr(22, -4, 10, 9, 2), s.metalDk) + S('M5 -3Q6 7 13 6L16 -3', s.metal, 2.2),
    det: s => S('M45 -10H51M55 -10H61M65 -10H71', s.dark, 2, ' opacity=".4"'),
    over: s => F(rr(-50.5, -15.5, 5, 27, 2.2), s.grip) + S(rr(-50.5, -15.5, 5, 27, 2.2), s.dark, 1.2) + F(SN_GRIP, s.grip) + S(SN_GRIP, s.dark, 1.2)
      + F(rr(31, -21, 5, 6, 1.5), s.metal) + F(rr(53, -21, 5, 6, 1.5), s.metal)
      + F(rr(24, -29.5, 8, 12, 3), s.scopeDk) + F(rr(29, -28, 36, 9, 4.5), s.scope) + F(rr(42, -33, 8, 5, 1.5), s.scopeDk)
      + F('M62 -25L66 -31.5H72.5Q75.5 -31.5 75.5 -28.5V-18.5Q75.5 -15.5 72.5 -15.5H66L62 -22Z', s.scopeDk)
      + S('M33 -26H58', s.light, 1.6, ' opacity=".5"') + lens(s, 75.5, -23.5, 2.2, 6.2),
  };

  const AR_GRIP = 'M-6 -4H4L2 10Q1 14 -3 14Q-7 14 -7 10Z';
  const RIFLE = {
    ang: -58, pb: [-38, -16, 58, 23],
    lanes: [[-38, -8, -14, 9], [-10, 30, -16, -2], [28, 58, -15, -4], [12, 32, -3, 22]],
    paint: ['M-8 -14H-34Q-38 -14 -38 -10V5Q-38 9 -34 9H-32Q-21 1 -8 -3Z', rr(-10, -16, 40, 14, 4), rr(28, -15, 30, 11, 4),
      'M12 -3H24Q25 7 31 16Q32 19 29 20L22 22Q19 23 18 20Q13 10 12 -3Z'],
    hl: 'M-7 -14H27M31 -13H55M-29 -12H-11',
    under: s => F(rr(56, -11.5, 22, 4, 2), s.metal) + S('M67 -11V-17', s.metal, 2.6) + F(rr(76, -13, 9, 7, 2), s.tip)
      + S('M4 -2Q5 6 11 5L13 -2', s.metal, 2.2),
    det: s => [33, 41, 49].map(x => F(rr(x, -12, 5, 4, 2), s.dark, ' opacity=".4"')).join('') + S('M15 1Q17 9 21 15', s.dark, 1.2, ' opacity=".35"'),
    over: s => F(rr(-41, -13.5, 4.5, 22, 2), s.grip) + S(rr(-41, -13.5, 4.5, 22, 2), s.dark, 1.2) + F(AR_GRIP, s.grip) + S(AR_GRIP, s.dark, 1.2) + F(rr(-6, -18.5, 34, 3, 1.2), s.metalDk)
      + F(rr(6, -25.5, 15, 8.5, 3), s.scope) + F(rr(6, -25.5, 4, 8.5, 1.5), s.scopeDk) + lens(s, 20.5, -21.2, 1.6, 3.2),
  };

  const PI_GRIP = 'M-8 -10H5L2 9Q1 13 -3 13H-6Q-10 13 -10 9Z';
  const PISTOL = {
    ang: -18, k: 1.25, pb: [-7, -24, 33, -8],
    lanes: [[-6, 33, -24, -13], [-7, 26, -15, -8]],
    paint: [rr(-7, -15, 33, 7, 2.5), rr(-6, -24, 39, 11, 3.5)],
    hl: 'M-3 -21.8H30',
    under: s => F(rr(31, -21, 4.5, 5, 1.5), s.tip) + S('M5 -9Q6 -2 12 -3L14 -8.5', s.metal, 2),
    det: s => S('M-2.5 -21V-15.5M0.5 -21V-15.5M3.5 -21V-15.5', s.dark, 1, ' opacity=".5"') + S('M10 -11.5H22', s.dark, 1, ' opacity=".3"'),
    over: s => F(PI_GRIP, s.grip) + S(PI_GRIP, s.dark, 1.2) + dot(-3.5, 2, 1.3, s.light, ' opacity=".55"')
      + F(rr(-5, -27, 4, 3.5, 1), s.metalDk) + F(rr(27, -27, 3.5, 3.5, 1), s.metalDk),
  };

  const weapon = (G, sk) => {
    const s = Object.assign({}, DEF, sk);
    return u => {
      const id = u + 'zc';
      let defs = `<clipPath id="${id}k">${G.paint.map(d => `<path d="${d}"/>`).join('')}</clipPath>`, base = s.base;
      if (s.grad) { const b = G.pb; defs += s.gradV ? lg(id + 'g', s.grad, 0, b[1], 0, b[3]) : lg(id + 'g', s.grad, b[0], 0, b[2], 0); base = `url(#${id}g)`; }
      if (s.defs) defs += s.defs(id, G);
      const body = (s.under ? s.under(G, id) : '') + G.under(s)
        + G.paint.map(d => F(d, base)).join('')
        + (s.pat ? `<g clip-path="url(#${id}k)">${s.pat(G, id)}</g>` : '')
        + G.paint.map(d => S(d, s.dark, 1.5)).join('')
        + S(G.hl, s.light, 1.6, ' opacity=".55"') + G.det(s) + G.over(s)
        + (s.fx ? s.fx(G, id) : '');
      return `<defs>${defs}</defs><g transform="translate(179 202) rotate(${G.ang})${G.k ? ` scale(${G.k})` : ''}">${body}</g>`;
    };
  };

  /* керамбит: кольцо, рукоять, изогнутый клинок-коготь */
  const KN = {
    ang: -62, k: 1.35, pb: [20, -12, 60, 13],
    blade: 'M21 -5C36 -12.5 54 -12.5 57 13C51 -1 37 -1 21 5Z',
    edge: 'M54.5 8C49 -.5 37 .5 24 3.5',
    spine: 'M25 -6.4C37 -11.5 50 -11 54 2',
    handle: 'M-8 -4.5Q5 -6.5 17 -5.5Q21 -5 21 -1V2Q21 6 17 5.5Q5 5 -8 4.5Z',
    ring: 'M-19.5 1a6.5 6.5 0 1 0 13 0a6.5 6.5 0 1 0-13 0ZM-16.6 1a3.6 3.6 0 1 0 7.2 0a3.6 3.6 0 1 0-7.2 0Z',
  };
  const karambit = sk => {
    const s = Object.assign({}, DEF, { metal: '#C9D2E0', hdark: '#14161A' }, sk), G = KN;
    return u => {
      const id = u + 'zc';
      let defs = `<clipPath id="${id}k"><path d="${G.blade}"/></clipPath>`, base = s.base;
      if (s.grad) { const b = G.pb; defs += s.gradV ? lg(id + 'g', s.grad, 0, b[1], 0, b[3]) : lg(id + 'g', s.grad, b[0], 0, b[2], 0); base = `url(#${id}g)`; }
      if (s.defs) defs += s.defs(id, G);
      const body = (s.under ? s.under(G, id) : '')
        + F(G.ring, s.ring || s.grip, ' fill-rule="evenodd"') + S(G.ring, s.hdark, 1.2)
        + F(G.handle, s.grip) + S(G.handle, s.hdark, 1.2) + SB('M1 -5.6V5M7 -5.8V5.2M13 -5.7V5.4', s.wrap || '#fff', 1.6, s.wrap ? '' : ' opacity=".16"')
        + F(G.blade, base) + (s.pat ? `<g clip-path="url(#${id}k)">${s.pat(G, id)}</g>` : '') + S(G.blade, s.dark, 1.5)
        + S(G.edge, s.edge, 1.4, ' opacity=".85"') + S(G.spine, '#fff', 1.1, ' opacity=".45"')
        + F(rr(17.5, -7, 5, 13.5, 1.6), s.metal) + S(rr(17.5, -7, 5, 13.5, 1.6), s.hdark, 1)
        + (s.fx ? s.fx(G, id) : '');
      return `<defs>${defs}</defs><g transform="translate(179 202) rotate(${G.ang}) scale(${G.k})">${body}</g>`;
    };
  };

  /* ---------- узоры окраски (обрезаются по силуэту) ---------- */
  const tiger = (lanes, col, step = 8) => F(lanes.map(([x0, x1, y0, y1]) => {
    let d = '', i = 0;
    const H = y1 - y0;
    for (let x = x0 + 2; x < x1 - 1; x += step, i++) {
      const top = i % 2 === 0, h = H * (.5 + ((i * 37) % 30) / 100), y = top ? y0 - 1 : y1 + 1, g = top ? 1 : -1;
      d += `M${f1(x)} ${f1(y)}Q${f1(x + 4.5)} ${f1(y + g * h * .5)} ${f1(x + 1.5)} ${f1(y + g * h)}Q${f1(x + 7)} ${f1(y + g * h * .45)} ${f1(x + 5.5)} ${f1(y)}Z`;
    }
    return d;
  }).join(''), col);
  /* зебра: волнистые полосы разной толщины через всю высоту, все в одну сторону */
  const zebra = (lanes, col, step = 4.4) => F(lanes.map(([x0, x1, y0, y1]) => {
    let d = '', i = 0;
    const H = y1 - y0, ya = f1(y0 + H / 3), yb = f1(y0 + H * 2 / 3);
    for (let x = x0 + 1; x < x1; x += step, i++) {
      const w = [1.6, 2.4, 1.2][i % 3];
      d += `M${f1(x)} ${y0 - 1}C${f1(x + 3)} ${ya} ${f1(x - 1.5)} ${yb} ${f1(x + 1.5)} ${y1 + 1}H${f1(x + 1.5 + w)}C${f1(x - 1.5 + w)} ${yb} ${f1(x + 3 + w)} ${ya} ${f1(x + w)} ${y0 - 1}Z`;
    }
    return d;
  }).join(''), col);
  /* языки пламени от приклада вперёд */
  const flames = (b, col, k, xs) => {
    const n = 4, H = b[3] - b[1], hw = H / n / 2, W = b[2] - b[0], xb = b[0] + W * xs, L = [.42, .62, .36, .24];
    let d = `M${b[0] - 3} ${f1(b[1] - 2)}H${f1(xb)}`;
    for (let i = 0; i < n; i++) {
      const yc = b[1] + hw * (2 * i + 1), tip = xb + W * L[i] * k, a = f1(yc - hw), c = f1(yc + hw);
      d += `L${f1(xb)} ${a}Q${f1(xb + (tip - xb) * .55)} ${a} ${f1(tip)} ${f1(yc - hw * 1.5)}Q${f1(xb + (tip - xb) * .5)} ${f1(yc + hw * .4)} ${f1(xb)} ${c}`;
    }
    return F(d + `L${b[0] - 3} ${f1(b[3] + 2)}Z`, col);
  };
  const cracks = (b, n, seed) => {
    let d = '';
    const st = (b[3] - b[1] + 2) / 4;
    for (let i = 0; i < n; i++) {
      let x = b[0] + (i + .5) * (b[2] - b[0]) / n, y = b[1] - 1;
      d += `M${f1(x)} ${f1(y)}`;
      for (let k = 0; k < 4; k++) {
        x += (rnd(i * 7 + k, seed) - .5) * 10; y += st;
        d += `L${f1(x)} ${f1(y)}`;
        if (k === 1) d += `M${f1(x)} ${f1(y)}l${f1(4 + rnd(i, seed + 1) * 4)} ${f1(2 + rnd(i, seed + 2) * 3)}M${f1(x)} ${f1(y)}`;
      }
    }
    return d;
  };
  const box = (b, fill, ex = '') => `<rect x="${b[0] - 4}" y="${b[1] - 4}" width="${b[2] - b[0] + 8}" height="${b[3] - b[1] + 8}" fill="${fill}"${ex}/>`;
  const glowLine = (d, col, core, w = 4.5) => S(d, col, w, ' opacity=".3"') + S(d, core, 1.6);
  const pixelTile = (id, cols) => {
    const ds = cols.map(() => '');
    for (let i = 0; i < 25; i++) {
      const r = rnd(i, 5), k = r < .3 ? 0 : r < .52 ? 1 : r < .68 ? 2 : -1;
      if (k >= 0) ds[k] += `M${(i % 5) * 4} ${Math.floor(i / 5) * 4}h4v4h-4Z`;
    }
    return tile(id, 20, 20, ds.map((d, k) => (d ? F(d, cols[k]) : '')).join(''));
  };
  const flw = (x, y, k, col, mid) => `<g transform="translate(${x} ${y}) scale(${k})">${[0, 72, 144, 216, 288].map(a => `<ellipse cy="-4.2" rx="3" ry="4.2" transform="rotate(${a})" fill="${col}"/>`).join('')}<circle r="1.8" fill="${mid}"/></g>`;

  /* ---------- скины ---------- */
  const SN = {
    glacier: { base: '#CFEAF7', dark: '#5F8FB2', grip: '#3E5F7A', scope: '#4A6E8C', scopeDk: '#34516A', lens: '#BFF3FF',
      pat: () => F('M-52 -20H136V-12.5q-3.5 3-7 0' + 't-7 0'.repeat(27) + 'V-20Z', '#fff', ' opacity=".85"') },
    tiger: { base: '#FF9F2E', dark: '#6E3608', light: '#FFE0B0', grip: '#3A2414', pat: G => tiger(G.lanes, '#2A1A10') },
    neon: { base: '#262640', dark: '#0E0E1A', light: '#8A8AFF', grip: '#16162A', scope: '#2A2A48', scopeDk: '#17172C', lens: '#FF4FD8', glow: true, tip: '#FF4FD8',
      pat: G => G.lanes.map(([x0, x1, y0, y1]) => glowLine(`M${x0} ${f1((y0 + y1) / 2)}H${x1}`, '#22E8FF', '#9AF8FF')).join('')
        + glowLine('M-40 0a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0-9 0', '#FF4FD8', '#FFB3F0', 3.5) + glowLine('M40 -7H74', '#FF4FD8', '#FFB3F0', 3) },
    sunset: { grad: ['#FFE38A', '#FFA25E', '#F2607A', '#9B4FB8', '#4A3A92'], dark: '#3B2357', light: '#FFF4D6', grip: '#3B2357', scope: '#4A3A92', scopeDk: '#2E2360', lens: '#FFD36B', glow: true, tip: '#FFE38A',
      pat: () => dot(-34, 8, 9, '#FFF4B8', ' opacity=".9"') + SB('M-50 4H140M-50 7.5H140M-50 10.5H140', '#F2607A', 1.3, ' opacity=".75"')
        + SB('M-8 -5.5H76', '#fff', 1.1, ' opacity=".4"') + SB('M-8 -3.5H76', '#fff', .8, ' opacity=".25"') },
    cyber: { base: '#1A1F45', dark: '#0B0E24', light: '#8FA2FF', grip: '#12152E', scope: '#262B5C', scopeDk: '#151838', lens: '#FF4FD8', glow: true, tip: '#5EF2FF',
      defs: id => lg(id + 'w', ['#FF4FD8', '#8F6BFF', '#5EF2FF'], -48, 0, 76, 0),
      pat: (G, id) => SB(Array.from({ length: 21 }, (_, i) => `M${-48 + i * 6} -18V14`).join(''), '#5EF2FF', .6, ' opacity=".18"')
        + [[-13, 2.5], [-6.5, 2], [4, 3]].map(([y, a]) => S(wave(-50, 78, y, a, 10), `url(#${id}w)`, 4, ' opacity=".3"') + S(wave(-50, 78, y, a, 10), `url(#${id}w)`, 1.5)).join('') },
    dragon: { grad: ['#7BE89A', '#22A27A', '#136A5E'], gradV: true, dark: '#0D4A40', light: '#C9FFD9', grip: '#123F38', scope: '#1F6B5C', scopeDk: '#0F443B', lens: '#FFC93C', glow: 'pulse', tip: '#FFC93C',
      defs: id => tile(id + 'p', 8, 8, S('M0 0a4 4 0 0 0 8 0M-4 4a4 4 0 0 0 8 0M4 4a4 4 0 0 0 8 0', '#0D4A40', 1, ' opacity=".55"')),
      pat: (G, id) => box(G.pb, `url(#${id}p)`),
      fx: () => F([-31, -25, -19, -13].map(x => `M${x} -15.5l3-6.5 3 6.5Z`).join(''), '#FFC93C') + F('M44 -32.5l2.5-5 2.5 5Z', '#FFC93C')
        + `<g class="pulse"><ellipse cx="-35" cy="-1.5" rx="8" ry="6" fill="#FFE27A" opacity=".55"/></g>`
        + `<ellipse cx="-35" cy="-1.5" rx="4.6" ry="3.3" fill="#FFC93C" stroke="#7A4A00" stroke-width="1"/><ellipse cx="-35" cy="-1.5" rx="1" ry="2.8" fill="#3A1A00"/>`
        + spark(-18, -26, .55, '#FFC93C', 'twinkle') + spark(96, -20, .5, '#FFE27A', 'twinkle d2') + spark(112, -1, .45, '#FFC93C', 'twinkle d3') },
    flame: { base: '#2A1B1E', dark: '#120A0C', light: '#FFB27A', grip: '#1B1113', scope: '#3A2528', scopeDk: '#21141A', lens: '#FF9F0A', glow: 'pulse', tip: '#FFC93C',
      pat: G => flames(G.pb, '#FF5A1F', 1, .18) + `<g class="flicker">${flames(G.pb, '#FFC93C', .55, .1)}</g>`,
      fx: () => spark(92, -21, .6, '#FFC93C', 'twinkle') + spark(108, -2, .5, '#FF8A1F', 'twinkle d2') + spark(-46, -20, .45, '#FFE27A', 'twinkle d3') },
    gold: { grad: ['#FFF4BF', '#FFD34D', '#E0A21C', '#FFE58A', '#B87D0A'], gradV: true, dark: '#8A5A00', light: '#FFFBE6', grip: '#7A4A12', scope: '#E0A21C', scopeDk: '#B87D0A', lens: '#9BE7FF', glow: 'pulse', metal: '#C98F1A', metalDk: '#8A5A00', tip: '#FFE58A',
      pat: () => S(Array.from({ length: 13 }, (_, i) => { const x = -44 + i * 9.5, y = i % 2 ? -7 : -11; return `M${x} ${y}c0-3 5-3 5 0s-3 2.5-3 .5`; }).join('') + 'M-44 2c6-4 10 4 16 0', '#9A6A08', .9, ' opacity=".8"'),
      fx: () => `<g class="pulse"><ellipse cx="-34" cy="-1" rx="7" ry="7" fill="#FF7A8A" opacity=".5"/></g>` + F('M-34 -6.5l4.5 5.5-4.5 5.5-4.5-5.5Z', '#E5383B') + F('M-34 -6.5l2.2 2.8h-4.4Z', '#FFB3BC')
        + star(-12, -23, .55, '#fff', 'twinkle') + star(58, -37, .5, '#FFF4BF', 'twinkle d2') + star(102, -17, .45, '#fff', 'twinkle d3') },
  };

  const AR = {
    olive: { base: OD, dark: '#3E4628', light: '#A6B37C', grip: '#3A3F2C', scope: '#3A3F2C', scopeDk: '#262A1C' },
    pixel: { base: '#8794A3', dark: '#3C4652', light: '#DCE3EA', grip: '#3A4450', lens: '#5EF2FF',
      defs: id => pixelTile(id + 'p', ['#5D6A78', '#B9C3CD', '#3A4450']), pat: (G, id) => box(G.pb, `url(#${id}p)`) },
    candy: { base: '#FFF5F8', dark: '#B3134E', light: '#fff', grip: '#E5386B', scope: '#FF7AA2', scopeDk: '#C2185B', lens: '#FFE27A', tip: '#7BE0FF',
      defs: id => tile(id + 'p', 9, 9, '<rect width="4.5" height="9" fill="#FF4F7B"/>', ' patternTransform="rotate(35)"'), pat: (G, id) => box(G.pb, `url(#${id}p)`) },
    slime: { grad: ['#C8FF5C', '#5BE36B', '#1FB38A'], dark: '#0F6B4A', light: '#EFFFD0', grip: '#165C40', scope: '#1E7A52', scopeDk: '#124A33', lens: '#B6FF5C', glow: true, tip: '#C8FF5C',
      pat: () => [[-30, 0, 2.6], [-21, -8, 1.6], [-2, -10, 2.2], [9, -6, 1.4], [21, -11, 1.8], [36, -9, 1.6], [49, -10, 2], [22, 9, 2], [26, 16, 1.4]]
        .map(([x, y, r]) => dot(x, y, r, '#E4FFB0', ' opacity=".8"') + dot(f1(x - r * .35), f1(y - r * .35), f1(r * .35), '#fff')).join(''),
      fx: () => [[36, -4.5, 8], [47, -4.5, 5], [-31, 9.5, 7], [26, 21.5, 6], [-6, -2.5, 4]]
        .map(([x, y, h]) => F(`M${x - 2.6} ${y - 1}V${y + h - 2.6}a2.6 2.6 0 0 0 5.2 0V${y - 1}Z`, '#5BE36B') + dot(x - 1, y + h - 3, .9, '#EFFFD0')).join('') },
    stars: { grad: ['#3B2A8F', '#251A66', '#120D3A'], gradV: true, dark: '#0A0724', light: '#B7A8FF', grip: '#140F33', scope: '#2A1F66', scopeDk: '#150F38', lens: '#FFE27A', glow: 'pulse', tip: '#B7A8FF',
      defs: id => tile(id + 'p', 14, 12, dot(2, 3, .9, '#fff') + dot(9, 8, .6, '#fff') + dot(12, 2, .5, '#FFE27A')),
      pat: (G, id) => `<ellipse cx="0" cy="-8" rx="22" ry="7" fill="#FF7AD9" opacity=".3"/><ellipse cx="40" cy="-10" rx="18" ry="5" fill="#5EF2FF" opacity=".25"/><ellipse cx="-28" cy="0" rx="10" ry="9" fill="#8F6BFF" opacity=".35"/>` + box(G.pb, `url(#${id}p)`),
      fx: () => star(-25, -4, .55, '#FFF3B0', 'twinkle') + star(16, -9, .5, '#fff', 'twinkle d2') + star(46, -10, .42, '#FFF3B0', 'twinkle d3') + spark(24, 12, .45, '#fff', 'twinkle') },
    lava: { base: '#2E2427', dark: '#140E10', light: '#7A5A5A', grip: '#1C1517', scope: '#3A2D30', scopeDk: '#201719', lens: '#FF7A1A', glow: 'pulse', tip: '#FFB43C',
      pat: G => { const d = cracks(G.pb, 9, 3); return `<g class="pulse">${S(d, '#FF6A1A', 4.2, ' opacity=".55"')}</g>` + S(d, '#FFB43C', 1.5); },
      fx: () => spark(84, -16, .5, '#FFB43C', 'twinkle') + spark(70, -22, .4, '#FF6A1A', 'twinkle d2') },
  };

  const PI = {
    khaki: { base: '#BBA57B', dark: '#6A5836', light: '#EAD9B0', grip: '#4A3F2C' },
    mint: { base: '#A8EBD2', dark: '#3A9474', light: '#F0FFF8', grip: '#FFFFFF', metal: '#5C8F7C', tip: '#FF8FB0' },
    zebra: { base: '#FAFAF7', dark: '#23232B', light: '#fff', grip: '#23232B', pat: G => zebra(G.lanes, '#23232B') },
    chrome: { grad: ['#FFFFFF', '#D3DAE5', '#8793A6', '#E9EEF5', '#A4AFC0'], gradV: true, dark: '#4A5566', light: '#fff', grip: '#2B2F38', tip: '#E9EEF5',
      pat: () => F('M6 -27H11L3 -6H-2ZM18 -27H20.5L12.5 -6H10Z', '#fff', ' opacity=".7"') },
    electro: { base: '#1B2146', dark: '#090C22', light: '#7FA8FF', grip: '#11152E', tip: '#5EF2FF',
      pat: () => `<g class="flicker">${glowLine('M2 -24.5L6 -19.5 3 -18.5 8 -12.5M17 -24.5 20 -20 17.5 -19 22 -12.5M-4 -15.5-1 -12-3 -11.5 0 -8', '#5EF2FF', '#E6FDFF', 3.6)}</g>`,
      fx: () => `<g class="glow">${dot(35, -18.5, 3.4, '#5EF2FF', ' opacity=".4"')}</g>` + spark(40, -26, .55, '#E6FDFF', 'twinkle') + spark(42, -11, .4, '#5EF2FF', 'twinkle d2') + spark(-9, -27, .4, '#5EF2FF', 'twinkle d3') },
  };

  const KNS = {
    moon: { grad: ['#F6F9FF', '#D3DDFF', '#EAD9FF', '#BCCBF6'], gradV: true, dark: '#6A73A8', grip: '#3A4466', ring: '#3A4466', metal: '#DCE3EE',
      pat: () => `<ellipse cx="33" cy="-5" rx="10" ry="3" transform="rotate(-18 33 -5)" fill="#fff" opacity=".7"/><ellipse cx="47" cy="-2" rx="7" ry="2.4" transform="rotate(30 47 -2)" fill="#9FD4FF" opacity=".55"/><ellipse cx="40" cy="1" rx="6" ry="1.8" transform="rotate(10 40 1)" fill="#E3C9FF" opacity=".6"/>` },
    sakura: { grad: ['#FFE3EE', '#FF9CC2'], dark: '#B8396B', grip: '#4A2C2A', ring: '#4A2C2A', wrap: '#FF9CC2',
      pat: () => S('M20 3Q34 -5 56 -1', '#7A3A4A', 1.1, ' opacity=".7"') + flw(30, -4, .5, '#fff', '#FF5C93') + flw(42, -6, .45, '#FFC2D8', '#fff') + flw(51, 1, .4, '#fff', '#FF5C93') + flw(36, 1.5, .3, '#FFC2D8', '#fff') },
    amethyst: { base: '#9B5DE5', dark: '#4B1F86', grip: '#C9D2E0', ring: '#AEB9CB', hdark: '#5C6A80', edge: '#F1E3FF',
      pat: () => Array.from({ length: 7 }, (_, i) => { const x = 18 + i * 6.5; return F(`M${x} -14H${x + 6.5}L${f1(x + 3.2)} 10Z`, '#C9A2FF', ' opacity=".55"') + F(`M${f1(x + 3.2)} 10H${f1(x + 9.7)}L${x + 6.5} -14Z`, '#6A2FB8', ' opacity=".35"'); }).join('')
        + spark(44, -5, .5, '#fff') },
    aurora: { base: '#0F2A3A', dark: '#06141C', grip: '#1E2328', ring: '#1E2328', metal: '#AEB9CB', edge: '#C8FFF0',
      under: G => `<g class="pulse">${S(G.blade, '#5CFFB0', 5, ' opacity=".3"')}</g>`,
      pat: () => S(wave(16, 62, -6, 3, 9), '#5CFFB0', 3.2, ' opacity=".75"') + `<g class="pulse d2">${S(wave(16, 62, -1, 2.5, 8), '#5EF2FF', 2.6, ' opacity=".7"')}</g>` + `<g class="pulse">${S(wave(16, 62, 3.5, 2, 7), '#B18CFF', 2.2, ' opacity=".7"')}</g>`,
      fx: () => star(34, -17, .45, '#E6FFF6', 'twinkle') + spark(62, 2, .45, '#5CFFB0', 'twinkle d2') },
    cosmos: { grad: ['#1B1050', '#4B2A9E', '#C04FBF'], dark: '#0A0626', grip: '#14141C', ring: '#14141C', metal: '#B7A8FF', edge: '#FFD6FF',
      defs: id => tile(id + 'p', 9, 7, dot(2, 2, .7, '#fff') + dot(6.5, 5, .5, '#FFE27A')),
      pat: (G, id) => `<ellipse cx="44" cy="-3" rx="10" ry="4" transform="rotate(25 44 -3)" fill="#FF8AD8" opacity=".35"/>` + box(G.pb, `url(#${id}p)`),
      fx: () => star(30, -16, .5, '#FFF3B0', 'twinkle') + star(63, -4, .42, '#fff', 'twinkle d2') + spark(52, 14, .5, '#FFD6FF', 'twinkle d3') },
    firebird: { grad: ['#FFE27A', '#FF8A1F', '#E5383B', '#8A1538'], dark: '#5A0E22', grip: '#3A1A1A', ring: '#E0A21C', metal: '#FFC93C', hdark: '#2A0E0E', edge: '#FFF4C2', wrap: '#E0A21C',
      under: G => `<g class="flicker">${S(G.blade, '#FF8A1F', 6, ' opacity=".35"')}</g>`,
      pat: () => S(Array.from({ length: 6 }, (_, i) => `M${21 + i * 6.5} -4q3.2 4 6.5 0M${24 + i * 6.5} 1.5q3.2 4 6.5 0`).join(''), '#FFE27A', 1.1, ' opacity=".8"'),
      fx: () => spark(30, -17, .55, '#FFC93C', 'twinkle') + spark(62, -6, .45, '#FF8A1F', 'twinkle d2') + spark(56, 15, .4, '#FFE27A', 'twinkle d3') },
  };

  /* ---------- каталог ---------- */
  const T = 'tactical', VB_SN = '144 68 92 186', VB_AR = '144 116 84 126', VB_PI = '150 151 72 74', VB_KN = '152 122 90 112';
  ITEMS.push(
    /* костюм «Спецназ» */
    { id: 'zc_helmet', slot: 'head', name: 'Тактический шлем с очками', price: 560, rar: 'e', set: T, cs: true, shop: false, vb: '44 10 152 124' },
    { id: 'zc_balaclava', slot: 'head', name: 'Тактическая балаклава', price: 150, rar: 'r', set: T, cs: true, vb: '46 30 148 140' },
    { id: 'zc_headset', slot: 'neck', name: 'Гарнитура с микрофоном', price: 220, rar: 'r', set: T, cs: true, vb: '30 70 180 96' },
    { id: 'zc_vest', slot: 'top', name: 'Бронежилет с подсумками', price: 640, rar: 'e', set: T, cs: true, shop: false, vb: '44 132 152 100' },
    { id: 'zc_cargo', slot: 'legs', name: 'Камуфляжные карго', price: 190, rar: 'r', set: T, cs: true, vb: '80 186 80 80' },
    { id: 'zc_boots', slot: 'feet', name: 'Берцы', price: 110, rar: 'c', set: T, cs: true, vb: '74 216 92 56' },
    { id: 'zc_belt', slot: 'belt', name: 'Тактический пояс', price: 170, rar: 'r', set: T, cs: true, vb: '70 186 100 44' },
    { id: 'zc_pack', slot: 'back', name: 'Рюкзак-разгрузка', price: 480, rar: 'e', set: T, cs: true, shop: false, vb: '36 70 168 166' },
    /* снайперка */
    { id: 'zc_sn_glacier', slot: 'hand', name: 'Снайперка «Ледник»', price: 110, rar: 'c', cs: true, vb: VB_SN },
    { id: 'zc_sn_tiger', slot: 'hand', name: 'Снайперка «Тигровая»', price: 260, rar: 'r', cs: true, shop: false, vb: VB_SN },
    { id: 'zc_sn_neon', slot: 'hand', name: 'Снайперка «Неон»', price: 300, rar: 'r', cs: true, shop: false, vb: VB_SN },
    { id: 'zc_sn_sunset', slot: 'hand', name: 'Снайперка «Градиент заката»', price: 520, rar: 'e', cs: true, shop: false, vb: VB_SN },
    { id: 'zc_sn_cyber', slot: 'hand', name: 'Снайперка «Кибер-волна»', price: 620, rar: 'e', cs: true, shop: false, vb: VB_SN },
    { id: 'zc_sn_dragon', slot: 'hand', name: 'Снайперка «Чешуя дракона»', price: 1600, rar: 'l', cs: true, shop: false, vb: VB_SN },
    { id: 'zc_sn_flame', slot: 'hand', name: 'Снайперка «Пламя»', price: 1400, rar: 'l', cs: true, shop: false, vb: VB_SN },
    { id: 'zc_sn_gold', slot: 'hand', name: 'Снайперка «Золото»', price: 2200, rar: 'l', cs: true, shop: false, vb: VB_SN },
    /* автомат */
    { id: 'zc_ar_olive', slot: 'hand', name: 'Автомат «Олива»', price: 95, rar: 'c', cs: true, vb: VB_AR },
    { id: 'zc_ar_pixel', slot: 'hand', name: 'Автомат «Пиксель»', price: 220, rar: 'r', cs: true, shop: false, vb: VB_AR },
    { id: 'zc_ar_candy', slot: 'hand', name: 'Автомат «Леденец»', price: 250, rar: 'r', cs: true, shop: false, vb: VB_AR },
    { id: 'zc_ar_slime', slot: 'hand', name: 'Автомат «Слайм»', price: 560, rar: 'e', cs: true, shop: false, vb: VB_AR },
    { id: 'zc_ar_stars', slot: 'hand', name: 'Автомат «Звездопад»', price: 1300, rar: 'l', cs: true, shop: false, vb: VB_AR },
    { id: 'zc_ar_lava', slot: 'hand', name: 'Автомат «Лава»', price: 1500, rar: 'l', cs: true, shop: false, vb: VB_AR },
    /* пистолет */
    { id: 'zc_pi_khaki', slot: 'hand', name: 'Пистолет «Хаки»', price: 60, rar: 'c', cs: true, vb: VB_PI },
    { id: 'zc_pi_mint', slot: 'hand', name: 'Пистолет «Мятный»', price: 75, rar: 'c', cs: true, vb: VB_PI },
    { id: 'zc_pi_zebra', slot: 'hand', name: 'Пистолет «Зебра»', price: 180, rar: 'r', cs: true, shop: false, vb: VB_PI },
    { id: 'zc_pi_chrome', slot: 'hand', name: 'Пистолет «Хром»', price: 420, rar: 'e', cs: true, shop: false, vb: VB_PI },
    { id: 'zc_pi_electro', slot: 'hand', name: 'Пистолет «Электро»', price: 980, rar: 'l', cs: true, shop: false, vb: VB_PI },
    /* нож-керамбит */
    { id: 'zc_kn_moon', slot: 'hand', name: 'Керамбит «Лунный камень»', price: 650, rar: 'e', cs: true, knife: true, shop: false, vb: VB_KN },
    { id: 'zc_kn_sakura', slot: 'hand', name: 'Керамбит «Сакура»', price: 700, rar: 'e', cs: true, knife: true, shop: false, vb: VB_KN },
    { id: 'zc_kn_amethyst', slot: 'hand', name: 'Керамбит «Аметист»', price: 740, rar: 'e', cs: true, knife: true, shop: false, vb: VB_KN },
    { id: 'zc_kn_aurora', slot: 'hand', name: 'Керамбит «Северное сияние»', price: 1900, rar: 'l', cs: true, knife: true, shop: false, vb: VB_KN },
    { id: 'zc_kn_cosmos', slot: 'hand', name: 'Керамбит «Космос»', price: 2100, rar: 'l', cs: true, knife: true, shop: false, vb: VB_KN },
    { id: 'zc_kn_firebird', slot: 'hand', name: 'Керамбит «Жар-птица»', price: 2400, rar: 'l', cs: true, knife: true, shop: false, vb: VB_KN }
  );

  /* ---------- графика: костюм ---------- */
  const HELM = 'M50 96C44 40 78 16 120 16S196 40 190 96Q186 84 178 80L176 68Q120 56 64 68L62 80Q54 84 50 96Z';
  const LEGB = [[96, 212, 7, 4, 20, CAMO[1]], [110, 222, 6, 3.5, -30, CAMO[2]], [97, 242, 6, 3, 10, CAMO[3]], [113, 238, 5, 3, 40, CAMO[1]],
    [132, 214, 6, 4, -20, CAMO[2]], [146, 224, 7, 3.5, 30, CAMO[1]], [130, 240, 6, 3, 0, CAMO[3]], [144, 244, 5, 3, -10, CAMO[2]], [104, 230, 3.5, 2.5, 0, CAMO[2]], [138, 232, 3.5, 2.5, 0, CAMO[3]]];
  const HIPB = [[84, 210, 9, 5, 20, CAMO[1]], [104, 220, 8, 5, -15, CAMO[2]], [124, 208, 10, 5, 10, CAMO[3]], [146, 214, 9, 6, -25, CAMO[1]],
    [96, 228, 7, 4, 0, CAMO[3]], [136, 226, 8, 4, 30, CAMO[2]], [158, 205, 6, 4, 0, CAMO[2]], [112, 200, 7, 3, 0, CAMO[1]]];

  Object.assign(ITEM_ART, {
    zc_helmet: u => `<defs>${lg(`${u}zcl`, ['#FFE08A', '#FF9A3D'], 0, 37, 0, 56)}</defs>`
      + mir(S('M60 90Q64 140 120 157', '#3A3F45', 2.2))
      + F(HELM, OD) + S('M64 68Q120 56 176 68', ODd, 3) + S('M72 46Q86 26 112 21', '#fff', 5, ' opacity=".22"')
      + mir(F('M53 87Q55 72 66 66L70 72Q61 77 59 89Z', BLK) + dot(60, 91, 3.2, BLKl))
      + F(rr(104, 19, 32, 11, 3), TAN) + S(rr(106.5, 21.5, 27, 6, 2), TANd, 1, ' stroke-dasharray="2 1.6"')
      + mir(S('M86 47Q66 51 55 74', BLK, 5))
      + F(rr(82, 34, 76, 25, 11.5), BLK) + F(rr(86, 37.5, 68, 18, 8), `url(#${u}zcl)`) + F('M112 59Q120 50 128 59Z', BLK)
      + S('M92 42H104M134 42H139', '#fff', 2.4, ' opacity=".7"'),

    zc_balaclava: () => {
      const top = x => f1(100 - 64 * Math.sqrt(Math.max(0, 1 - ((x - 120) / 67) ** 2))), bot = x => f1(100 + 64 * Math.sqrt(Math.max(0, 1 - ((x - 120) / 67) ** 2)));
      const xs = Array.from({ length: 14 }, (_, i) => 68 + i * 8);
      return F('M53 100C53 58 82 36 120 36S187 58 187 100C187 140 162 164 120 164S53 140 53 100Z' + rr(68, 80, 104, 40, 20), '#2C3036', ' fill-rule="evenodd"')
        + SB(xs.map(x => `M${x} ${f1(top(x) + 6)}V74M${x} 126V${f1(bot(x) - 6)}`).join(''), '#3C4148', 1.6, ' stroke-dasharray="2.5 2.5"')
        + S(rr(68, 80, 104, 40, 20), '#1E2125', 4) + S(rr(63.5, 75.5, 113, 49, 24.5), '#4A5058', 1.2, ' stroke-dasharray="3 2.5"')
        + Array.from({ length: 12 }, (_, i) => dot(106 + (i % 4) * 9.3, 133 + Math.floor(i / 4) * 6, 1.5, '#4A5058')).join('');
    },

    /* гарнитура на шее рисуется последней — чтобы чашки качались вместе с головой, она в группе chr-head */
    zc_headset: () => `<g class="chr-head">` + mir(S('M51 118Q55 146 88 154', BLK, 5)
      + F(rr(38, 80, 26, 44, 12), '#3A4046') + F(rr(42, 86, 18, 32, 8), OD) + dot(51, 102, 4.2, ODd) + S('M45 90Q44 100 45 112', '#fff', 1.6, ' opacity=".25"'))
      + S('M56 117Q68 142 99 132', BLK, 3.5) + `<ellipse cx="103.5" cy="130.5" rx="6.5" ry="4.8" fill="#23262B"/>` + SB('M99.5 129h8M99.5 132h8', '#4A5056', 1)
      + `<g class="blink-slow">${dot(188, 90, 2.2, '#30D158')}</g>` + `</g>`,

    zc_vest: {
      body: () => `<rect x="70" y="136" width="100" height="78" fill="${SHIRT}"/>`
        + F('M70 136H95Q102 160 120 160Q138 160 145 136H170V206H70Z', OD)
        + F('M70 150H84V206H70ZM156 150H170V206H156Z', ODd) + SB('M70 170H84M70 183H84M70 196H84M156 170H170M156 183H170M156 196H170', OD, 2.2)
        + SB('M86 172.5H154', ODd, 3.2, ' stroke-dasharray="9 2.6"')
        + F(rr(108, 159.5, 24, 9.5, 2.5), TAN) + S('M112.5 166l3.5-3.5 3.5 3.5M120.5 166l3.5-3.5 3.5 3.5', TANd, 1.4)
        + [91, 111, 131].map(x => F(rr(x, 179, 18, 22, 3.5), ODl) + S(rr(x, 179, 18, 22, 3.5), ODd, 1.2) + F(rr(x - .5, 177, 19, 8.5, 3), ODd) + F(rr(x + 6, 181, 6, 3.5, 1.2), TAN)).join('')
        + SB('M70 204.5H170', ODd, 3),
      over: () => mir(F('M78 172Q75 153 92 148L105 150Q98 158 99 172Z', OD) + S('M78 172Q75 153 92 148L105 150Q98 158 99 172Z', ODd, 1.4) + F(rr(83, 160, 11, 5, 1.6), BLK)),
      sleeve: s => SLV(s, SHIRT, 0.6, 11.5, 12, SHIRTd)
        + [[.22, 4.5, 5, 3, OD], [.34, -5, 4.5, 2.6, BRN], [.47, 4.5, 4, 2.4, OD], [.5, -4.5, 3, 2, BRN]]
          .map(([t, o, rx, ry, col]) => { const p = P(s, t, o); return `<ellipse cx="${p[0]}" cy="${p[1]}" rx="${rx}" ry="${ry}" transform="rotate(${ARMROT(s)} ${p[0]} ${p[1]})" fill="${col}"/>`; }).join('')
        + F(quad(s, .54, .6, 12.6), SHIRTd)
        + F(`M${J(P(s, .16, -11))} ${J(P(s, .32, -11))} ${J(P(s, .32, -2.5))} ${J(P(s, .16, -2.5))}Z`, TAN),
    },

    zc_cargo: {
      legs: u => {
        const d = leg(248, 88, 118, 91, 117);
        return `<clipPath id="${u}zcc">${both(d, '')}<path d="${crotch(234)}"/></clipPath>` + both(d, ` fill="${CAMO[0]}"`) + `<path d="${crotch(234)}" fill="${CAMO[0]}"/>`
          + `<g clip-path="url(#${u}zcc)">${blobs(LEGB)}</g>`
          + mir(F(rr(84.5, 210, 10, 14, 2.5), CAMO[0]) + S(rr(84.5, 210, 10, 14, 2.5), ODd, 1.1) + F(rr(84.5, 210, 10, 5, 2), ODd)
            + F(rr(93, 225, 23, 14, 6), BLK) + S('M95.5 232H113.5', BLKl, 1.6) + F(rr(91, 242, 26.5, 6, 3), ODd));
      },
      hip: () => `<rect x="70" y="196" width="100" height="40" fill="${CAMO[0]}"/>` + blobs(HIPB) + `<rect x="70" y="196" width="100" height="7" fill="${ODd}"/>`
        + [88, 104, 136, 152].map(x => F(rr(x - 2, 195, 4, 10, 1.5), ODd)).join('') + mir(S('M86 204q6 10 4 20', ODd, 1.6)),
    },

    zc_boots: () => mir(F('M88 226H116V249Q123 251 123 258V262H84V256Q84 250 88 248Z', '#B08D5A')
      + F(rr(86.5, 223, 31, 7, 3.5), '#8A6B3E') + S('M93 233.5l18 5M111 233.5l-18 5M93 241l18 5M111 241l-18 5', '#4A3A26', 1.5)
      + F('M86 251Q100 247 122 253V258H86Z', '#8A6B3E') + F(rr(82.5, 258, 42, 8, 3.5), BLK) + SB('M86 265.5H121', BLKl, 1.6, ' stroke-dasharray="3 2"')),

    zc_belt: {
      free: u => inBody(u, 'zcb', `<rect x="70" y="196" width="100" height="14" fill="${OD}"/>` + SB('M70 197.5H170M70 208.5H170', ODd, 1.6) + SB('M74 203H166', ODd, 1, ' stroke-dasharray="4 3"'))
        + F(rr(80, 200, 20, 22, 4), OD) + S(rr(80, 200, 20, 22, 4), ODd, 1.2) + F(rr(79, 197.5, 22, 9, 3), ODd) + dot(90, 203, 1.7, TAN)
        + [138, 149].map(x => F(rr(x + 1.5, 195, 6, 5, 1.5), TAN) + F(rr(x, 198, 9, 20, 2.5), OD) + S(rr(x, 198, 9, 20, 2.5), ODd, 1.1) + SB(`M${x} 203H${x + 9}`, ODd, 1.4)).join('')
        + `<ellipse cx="106" cy="215" rx="3.2" ry="5.5" fill="none" stroke="#C9CED8" stroke-width="2"/>`
        + F(rr(109, 194, 22, 18, 4), BLK) + F(rr(113, 198, 14, 10, 2.5), BLKl) + S('M117 203H123', '#8C939B', 1.6),
    },

    zc_pack: {
      back: () => S('M74 148 46 80', BLK, 2.6) + `<g class="blink-led">${dot(45.5, 78, 3.4, '#FF453A')}</g>`
        + F(rr(62, 136, 116, 94, 26), OD) + S(rr(62, 136, 116, 94, 26), ODd, 1.6)
        + SB('M64 160H176M64 172H176M64 184H176M64 196H176', ODd, 3, ' stroke-dasharray="8 3"')
        + F(rr(82, 128, 76, 22, 10), ODd)
        + mir(F(rr(54, 166, 16, 42, 7), ODl) + S(rr(54, 166, 16, 42, 7), ODd, 1.3) + F(rr(53, 164, 18, 10, 4), ODd) + dot(62, 168.5, 1.6, TAN)),
      strap: () => mir(S('M98 146C90 162 88 182 90 204', ODd, 11) + S('M98 146C90 162 88 182 90 204', OD, 8) + S('M95 158C91 170 90 182 91 196', ODd, 1.2, ' stroke-dasharray="3 3"'))
        + S('M91 182H149', BLK, 3) + F(rr(112, 178, 16, 8, 3), BLK) + F(rr(116, 180, 8, 4, 1.5), BLKl)
        + S('M152 150C158 164 157 182 154 194', '#4C5A3E', 3) + F(rr(151, 193, 6, 7, 2), BLK),
    },
  });

  /* ---------- графика: оружие ---------- */
  for (const [k, s] of Object.entries(SN)) ITEM_ART['zc_sn_' + k] = weapon(SNIPER, s);
  for (const [k, s] of Object.entries(AR)) ITEM_ART['zc_ar_' + k] = weapon(RIFLE, s);
  for (const [k, s] of Object.entries(PI)) ITEM_ART['zc_pi_' + k] = weapon(PISTOL, s);
  for (const [k, s] of Object.entries(KNS)) ITEM_ART['zc_kn_' + k] = karambit(s);
})();

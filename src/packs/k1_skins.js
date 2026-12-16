/* =====================================================================
   Studiare — пакет k1: скины карточек, анимации ответа, танцы
   Все селекторы — только свои классы: .skin-k1_*, .k1_*_y / .k1_*_n, .dance-<id>.
   ===================================================================== */
(() => {
  'use strict';

  /* ---------- помощники ---------- */
  /* компактный data-URI: кавычки → апострофы, кодируются только опасные символы и не-ASCII */
  const url = s => `url("data:image/svg+xml,${s.replace(/"/g, '\'').replace(/[%#<>{}]|[^\x20-\x7E]/g, encodeURIComponent)}")`;
  const svg = (w, h, body, extra) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"${extra || ''}>${body}</svg>`;
  let seed = 20261216;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const R = (a, b) => a + rnd() * (b - a);
  const r1 = n => Math.round(n * 10) / 10;
  const r2 = n => Math.round(n * 100) / 100;
  const pick = a => a[Math.floor(rnd() * a.length)];
  /* зерно бумаги / ткани: rgb — цвет крапинок (0..1), a — плотность, f — частота */
  const noise = (rgb, a, f) => url(svg(180, 180, `<filter id="n" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${f}" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 ${rgb[0]} 0 0 0 0 ${rgb[1]} 0 0 0 0 ${rgb[2]} ${a} 0 0 0 0"/></filter><rect width="180" height="180" filter="url(#n)"/>`));
  const SPARK = 'M0-7 1.6-1.6 7 0 1.6 1.6 0 7-1.6 1.6-7 0-1.6-1.6Z';

  /* ---------- скины карточек ---------- */
  const TAGS = {
    l: ['rgba(0,122,255,.12)', '#0062CC', 'rgba(255,149,0,.16)', '#A85800', 'rgba(255,59,48,.12)', '#C4241A'],
    d: ['rgba(120,170,255,.22)', '#B9D5FF', 'rgba(255,170,60,.22)', '#FFD08F', 'rgba(255,100,90,.24)', '#FFB4AC'],
  };
  /* общий каркас: фон, шрифт, цвета всех подписей, теги, кнопка, штампы, кольца свайпа */
  const skinCSS = (id, o) => {
    const s = `.fcard.skin-${id}`, r = o.r == null ? 30 : o.r, z = o.sz || [40, 32, 25, 20], t = TAGS[o.dark ? 'd' : 'l'];
    return `${s} .face{border-radius:${r}px;color:${o.ink};${o.face}}`
      + `${s}::before,${s}::after{border-radius:${r}px}`
      + (o.back ? `${s} .face.back{${o.back}}` : '')
      + `${s} .fc-word{font:${o.fw || 800} ${z[0]}px/${o.lh || 1.12} ${o.ff};color:${o.word};${o.wx || ''}}`
      + `${s} .fc-word.m{font-size:${z[1]}px}${s} .fc-word.s{font-size:${z[2]}px}${s} .fc-word.xs{font-size:${z[3]}px}`
      + `@media (max-height:640px){${s} .fc-word{font-size:${Math.round(z[0] * .86)}px}}`
      + `${s} .fc-lang,${s} .fc-note,${s} .fc-sub{color:${o.mute}}${s} .fc-foot{color:${o.faint}}${s} .back-label{color:${o.label}}`
      + `${s} .icon-btn{background:${o.dark ? 'rgba(255,255,255,.14)' : 'rgba(0,0,0,.06)'};color:${o.ink}}`
      + `${s} .tag.new{background:${t[0]};color:${t[1]}}${s} .tag.again{background:${t[2]};color:${t[3]}}${s} .tag.hunt{background:${t[4]};color:${t[5]}}`
      + `${s} .stamp{background:${o.st[0]};${o.st[3] || ''}}${s} .stamp.yes{color:${o.st[1]}}${s} .stamp.no{color:${o.st[2]}}`
      + (o.x ? o.x(s) : '')
      + (o.anim ? `@media (prefers-reduced-motion:reduce){${s} .face::before,${s} .face::after,${s} .fc-word,${s} .fc-word::after{animation:none}}` : '');
  };
  /* декоративный слой под текстом (::before / ::after лица карточки) */
  const deco = (s, el, css) => `${s} .face{isolation:isolate}${s} .face::${el}{content:"";position:absolute;pointer-events:none;z-index:-1;${css}}`;
  const gradText = (s, g, sel) => `@supports ((-webkit-background-clip:text) or (background-clip:text)){${s} ${sel || '.fc-word'}{background:${g};-webkit-background-clip:text;background-clip:text;color:transparent;text-shadow:none}}`;

  const NUN = '"Nunito",ui-rounded,system-ui,sans-serif';
  const INTER = '"Inter",system-ui,sans-serif';
  const PLAY = '"Playfair Display",Georgia,"Times New Roman",serif';
  const CAV = '"Caveat","Comic Sans MS",cursive';
  const PIX = '"Press Start 2P",ui-monospace,monospace';
  const MONO = 'ui-monospace,"SFMono-Regular",Menlo,Consolas,"Courier New",monospace';

  /* картинки для фонов */
  const STARS = (n, w, h, big) => url(svg(w, h, `<g fill="#fff">${Array.from({ length: n }, (_, i) => `<circle cx="${Math.round(R(0, w))}" cy="${Math.round(R(0, h))}" r="${r1(R(.5, big ? 1.9 : 1.2))}" opacity="${r1(R(.45, 1))}"${i % 5 ? '' : ` fill="${pick(['#FFF1C9', '#CFE0FF'])}"`}/>`).join('')}`
    + (big ? Array.from({ length: 3 }, () => `<path d="${SPARK}" transform="translate(${Math.round(R(10, w - 10))} ${Math.round(R(10, h - 10))}) scale(${r1(R(.5, .9))})"/>`).join('') : '') + '</g>'));
  const PLANET = url(svg(64, 44, `<ellipse cx="32" cy="22" rx="29" ry="7" fill="none" stroke="#B9A8FF" stroke-width="2.5" opacity=".75"/><circle cx="32" cy="22" r="13" fill="#8F7BFF"/><path d="M22 14a13 13 0 0 1 18-3" fill="none" stroke="#C9BEFF" stroke-width="3" stroke-linecap="round"/><path d="M3 22a29 7 0 0 0 58 0" fill="none" stroke="#D8CEFF" stroke-width="2.5"/>`));
  const MOON = url(svg(28, 28, `<path d="M17 3a11 11 0 1 0 8 17A9 9 0 0 1 17 3Z" fill="#E8EBFF"/>`));
  const VEINS = url(svg(300, 420, `<filter id="b"><feGaussianBlur stdDeviation="4.5"/></filter>`
    + `<g fill="none" stroke-linecap="round"><g filter="url(#b)" stroke="#CFC8BC" stroke-width="9" opacity=".5"><path d="M-20 70C50 40 90 130 150 110S250 40 320 90"/><path d="M-10 300C60 260 120 330 180 290S270 250 320 280"/></g>`
    + `<g stroke="#A9A194" stroke-width="1" opacity=".42"><path d="M-20 70C50 40 90 130 150 110S250 40 320 90"/><path d="M-10 300C60 260 120 330 180 290S270 250 320 280"/><path d="M120-10C140 60 100 120 130 180S170 260 150 330"/><path d="M200 430C210 370 262 346 250 284"/><path d="M40 420C60 380 30 350 50 320"/></g>`
    + `<path d="M-10 200C70 190 110 232 170 216S262 172 320 192" stroke="#C9A227" stroke-width="1.4" opacity=".85"/></g>`, ' preserveAspectRatio="none"'));
  const PETAL = 'M0 7C-5 3-6-3-3-7L0-4 3-7C6-3 5 3 0 7Z';
  const PETALS = url(svg(200, 220, Array.from({ length: 8 }, () => `<path d="${PETAL}" transform="translate(${r1(R(8, 192))} ${r1(R(8, 212))}) rotate(${Math.round(R(0, 360))}) scale(${r1(R(.7, 1.2))})" fill="${pick(['#FFB3CB', '#FF9EC0', '#FFC7D9'])}" opacity="${r1(R(.55, .9))}"/>`).join('')));
  /* цветок рисуется один раз в <defs>, дальше — <use> */
  const BLOOM = `<defs><g id="f">${[0, 1, 2, 3, 4].map(i => `<path d="M0-1C-5-4-6-11-2.5-14L0-12 2.5-14C6-11 5-4 0-1Z" transform="rotate(${i * 72})" fill="${i % 2 ? '#FFB7CF' : '#FFC6D9'}"/>`).join('')}<circle r="2.6" fill="#FFE08A"/></g></defs>`;
  const bloom = (x, y, k) => `<use href="#f" xlink:href="#f" transform="translate(${x} ${y}) scale(${k})"/>`;
  const BRANCH = url(svg(200, 140, BLOOM + `<g fill="none" stroke="#6B4423" stroke-linecap="round"><path d="M206 6C170 14 140 30 104 40S48 56 18 78" stroke-width="5"/><path d="M150 22C140 40 128 58 132 84" stroke-width="3.2"/><path d="M92 44C90 30 80 18 70 12" stroke-width="2.5"/></g>`
    + [[176, 12, 1.1], [138, 30, 1], [104, 40, 1.15], [64, 54, .95], [26, 74, 1], [132, 84, .9], [70, 12, .85]].map(b => bloom(b[0], b[1], b[2])).join('')
    + [[192, 24], [118, 58], [44, 66], [86, 26]].map(b => `<circle cx="${b[0]}" cy="${b[1]}" r="3.5" fill="#FF8DB5"/>`).join(''), ' xmlns:xlink="http://www.w3.org/1999/xlink"'));
  const WAVE1 = url(svg(200, 92, `<path d="M0 34Q50 14 100 34T200 34V92H0Z" fill="#5DB7E6"/><path d="M0 34Q50 14 100 34T200 34" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2.5"/>`));
  const WAVE2 = url(svg(160, 64, `<path d="M0 26Q40 8 80 26T160 26V64H0Z" fill="#2E8FD0"/><path d="M0 26Q40 8 80 26T160 26" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2"/><circle cx="40" cy="44" r="2" fill="#fff" opacity=".5"/><circle cx="118" cy="50" r="1.6" fill="#fff" opacity=".5"/>`));
  const GLYPHS = (() => {
    const ch = '0123456789ZXEKJTHVL=+*', out = [];
    for (let c = 0; c < 8; c++) {
      const head = Math.floor(R(0, 12)), len = Math.floor(R(3, 8));
      for (let r = 0; r < 12; r++) {
        const d = (head - r + 12) % 12;
        if (d >= len) continue;
        out.push(`<text x="${c * 20 + 4}" y="${r * 20 + 16}"${d ? ` opacity="${r1(.85 - d / len * .7)}"` : ' fill="#D8FFE0"'}>${pick(ch.split(''))}</text>`);
      }
    }
    return url(svg(160, 240, `<g font-family="monospace" font-size="15" font-weight="700" fill="#22FF77">${out.join('')}</g>`));
  })();
  const BURST = url(svg(200, 120, `<polygon points="${Array.from({ length: 36 }, (_, i) => { const a = i / 36 * Math.PI * 2, o = i % 2 ? .74 : R(.94, 1); return `${r1(100 + Math.cos(a) * 98 * o)},${r1(60 + Math.sin(a) * 58 * o)}`; }).join(' ')}" fill="#fff" stroke="#141414" stroke-width="3" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`, ' preserveAspectRatio="none"'));
  const POSTMARK = url(svg(110, 60, `<g fill="none" stroke="#3B4A7C" stroke-opacity=".5" stroke-width="2"><circle cx="28" cy="30" r="22"/><circle cx="28" cy="30" r="17" stroke-width="1"/>${[0, 1, 2, 3].map(i => `<path d="M56 ${18 + i * 8}q6-4 12 0t12 0 12 0 12 0"/>`).join('')}</g><g font-family="sans-serif" font-weight="700" fill="#3B4A7C" fill-opacity=".6" text-anchor="middle"><text x="28" y="28" font-size="7.5">ПОЧТА</text><text x="28" y="38" font-size="6.5">СЛОВ</text></g>`));
  const SPARKS3 = url(svg(20, 20, `<path d="${SPARK}" transform="translate(10 10) scale(1.3)" fill="#fff"/><path d="${SPARK}" transform="translate(10 10) scale(.6)" fill="#FFE27A"/>`));

  const SK = [
    { id: 'k1_mint', name: 'Мятный минимализм', price: 80, rar: 'c',
      preview: 'radial-gradient(circle at 50% 50%,#3CCB8E 0 13%,transparent 14%),#E6F7EF',
      o: { ink: '#164B35', word: '#0E5A3A', mute: '#4E7F69', faint: '#86AB9B', label: '#10A36B', ff: INTER, fw: 700, wx: 'letter-spacing:-.02em',
        face: 'background:linear-gradient(#C6EBD9,#C6EBD9) center 46px/calc(100% - 32px) 1px no-repeat,radial-gradient(90% 60% at 50% 0%,#F6FDF9,#E6F7EF 70%);box-shadow:inset 0 0 0 1.5px #C6EBD9,0 8px 22px rgba(20,110,70,.1)',
        st: ['#F2FBF6', '#10A36B', '#D8433A'] } },
    { id: 'k1_grid', name: 'Тетрадь в клетку', price: 90, rar: 'c',
      preview: 'linear-gradient(rgba(70,120,210,.3) 1px,transparent 1px) 0 0/10px 10px,linear-gradient(90deg,rgba(70,120,210,.3) 1px,transparent 1px) 0 0/10px 10px,#FFFEF9',
      o: { r: 22, ink: '#24304A', word: '#1F3E8C', mute: '#56607A', faint: '#858FA6', label: '#C8372D', ff: NUN,
        face: 'background:linear-gradient(90deg,transparent calc(100% - 30px),#F4A3A0 calc(100% - 30px),#F4A3A0 calc(100% - 28px),transparent calc(100% - 28px)),linear-gradient(rgba(70,120,210,.2) 1px,transparent 1px) 0 0/20px 20px,linear-gradient(90deg,rgba(70,120,210,.2) 1px,transparent 1px) 0 0/20px 20px,#FFFEF9;box-shadow:0 1px 2px rgba(0,0,0,.06),0 8px 22px rgba(30,50,90,.1),inset 0 0 0 1px rgba(40,70,130,.1)',
        st: ['#FFFEF9', '#1A7A36', '#C4241A'] } },
    { id: 'k1_candy', name: 'Леденец', price: 100, rar: 'c',
      preview: 'repeating-linear-gradient(45deg,#FF4F7B 0 7px,#FFFFFF 7px 14px)',
      o: { ink: '#5A2A3A', word: '#E0245E', mute: '#8A4B60', faint: '#B4808F', label: '#E0245E', ff: NUN, fw: 900, wx: 'text-shadow:0 2px 0 #FFD1DE',
        face: 'border:12px solid transparent;background:radial-gradient(120% 80% at 50% 0%,#FFFFFF,#FFF2F6) padding-box,repeating-linear-gradient(45deg,#FF4F7B 0 11px,#FFFFFF 11px 22px) border-box;box-shadow:inset 0 0 0 2px rgba(255,79,123,.22),0 10px 24px rgba(255,79,123,.2)',
        st: ['#FFFFFF', '#1A7A36', '#E0245E'] } },
    { id: 'k1_sunset', name: 'Закат', price: 110, rar: 'c',
      preview: 'radial-gradient(circle at 50% 100%,#FFE29A 0 22%,transparent 23%),linear-gradient(180deg,#5B3FA8,#B4549E 45%,#F2707A 75%,#FFB65C)',
      o: { dark: true, ink: '#FFFFFF', word: '#FFFFFF', mute: 'rgba(255,255,255,.88)', faint: '#7A2E45', label: '#FFE3A8', ff: NUN, wx: 'text-shadow:0 2px 14px rgba(90,30,80,.35)',
        face: 'background:radial-gradient(circle at 50% calc(100% + 26px),#FFE7A6 0 64px,rgba(255,231,166,0) 65px),radial-gradient(75% 40% at 50% 100%,rgba(255,236,170,.8),rgba(255,200,120,0) 70%),linear-gradient(180deg,#5B3FA8 0%,#B4549E 40%,#F2707A 72%,#FFB65C 100%);box-shadow:0 10px 28px rgba(160,70,120,.3)',
        st: ['#FFF6EC', '#1A7A36', '#C4241A'] } },
    { id: 'k1_midnight', name: 'Полночь', price: 120, rar: 'c',
      preview: 'radial-gradient(circle at 64% 30%,#151B2E 0 15%,transparent 16%),radial-gradient(circle at 55% 37%,#E8EBFF 0 18%,transparent 19%),#151B2E',
      o: { dark: true, ink: '#E9ECF8', word: '#F3F5FF', mute: '#A6AFCB', faint: '#6E7798', label: '#8DB6FF', ff: INTER, fw: 700, wx: 'letter-spacing:-.01em',
        face: `background:${MOON} right 22px bottom 22px/22px 22px no-repeat,radial-gradient(circle at calc(100% - 33px) calc(100% - 33px),rgba(200,210,255,.16),transparent 56px),radial-gradient(1px 1px at 18% 22%,#fff 99%,transparent),radial-gradient(1px 1px at 76% 16%,#fff 99%,transparent),radial-gradient(1.4px 1.4px at 30% 80%,rgba(255,255,255,.8) 99%,transparent),radial-gradient(1px 1px at 88% 52%,rgba(255,255,255,.7) 99%,transparent),radial-gradient(1px 1px at 10% 58%,rgba(255,255,255,.6) 99%,transparent),linear-gradient(165deg,#1A2138 0%,#0F1424 60%,#0A0D18 100%);box-shadow:0 10px 28px rgba(0,0,0,.3),inset 0 0 0 1px rgba(255,255,255,.07)`,
        st: ['#121829', '#5BE08A', '#FF7B72'] } },
    { id: 'k1_hand', name: 'От руки', price: 120, rar: 'c',
      preview: 'linear-gradient(90deg,transparent 18%,#F0A0A0 18% 20%,transparent 20%),repeating-linear-gradient(#FFFBEF 0 9px,#C9D3EC 9px 10px)',
      o: { r: 18, ink: '#22346E', word: '#1E3A8A', mute: '#3F518A', faint: '#7480A6', label: '#B4232F', ff: CAV, fw: 700, lh: 1, sz: [56, 46, 36, 29], wx: 'transform:rotate(-2deg)',
        face: `font-family:${CAV};background:radial-gradient(circle at calc(100% - 46px) calc(100% - 58px),transparent 0 24px,rgba(150,100,50,.2) 25px 27px,rgba(150,100,50,.07) 28px 30px,transparent 31px),linear-gradient(90deg,transparent 30px,rgba(220,90,90,.38) 30px 31.5px,transparent 31.5px),repeating-linear-gradient(180deg,transparent 0 29px,rgba(70,110,190,.2) 29px 30px),${noise([0, 0, 0], .07, .8)},#FFFBEF;box-shadow:0 1px 2px rgba(0,0,0,.06),0 8px 22px rgba(80,60,20,.12)`,
        st: ['#FFFBEF', '#1D6B35', '#B4232F', `font:700 24px ${CAV}`],
        x: s => `${s} .fc-lang{font:600 18px ${CAV}}${s} .fc-note,${s} .fc-sub{font:600 22px/1.1 ${CAV}}${s} .fc-foot{font:600 18px ${CAV}}${s} .back-label{font:700 19px ${CAV};letter-spacing:.02em;text-transform:none}${s} .tag{font:700 15px ${CAV}}` } },
    { id: 'k1_news', name: 'Газета', price: 180, rar: 'r',
      preview: 'linear-gradient(#1C1C1C 0 0) 50% 22%/76% 9% no-repeat,repeating-linear-gradient(#ECE5D4 0 5px,#C9C1AE 5px 7px)',
      o: { r: 10, ink: '#1C1C1C', word: '#141414', mute: '#4A463E', faint: '#6F695C', label: '#9E1B1B', ff: PLAY, lh: 1.1, sz: [42, 34, 26, 21],
        face: `background:linear-gradient(#1C1C1C,#1C1C1C) center 44px/calc(100% - 28px) 2px no-repeat,linear-gradient(#1C1C1C,#1C1C1C) center 48px/calc(100% - 28px) 1px no-repeat,linear-gradient(#1C1C1C,#1C1C1C) center calc(100% - 40px)/calc(100% - 28px) 1px no-repeat,repeating-linear-gradient(rgba(0,0,0,.14) 0 2px,transparent 2px 6px) left 14px bottom 50px/26% 26px no-repeat,repeating-linear-gradient(rgba(0,0,0,.14) 0 2px,transparent 2px 6px) right 14px bottom 50px/26% 26px no-repeat,${noise([0, 0, 0], .1, .9)},linear-gradient(180deg,#F3EEE2,#ECE5D4);box-shadow:0 1px 2px rgba(0,0,0,.08),0 8px 22px rgba(70,55,30,.14)`,
        st: ['#F3EEE2', '#1D6B35', '#9E1B1B', `border-radius:4px;font-family:${PLAY}`],
        x: s => `${s} .fc-foot{font:italic 700 13px ${PLAY}}${s} .fc-lang,${s} .back-label{text-transform:uppercase;letter-spacing:.12em;font:700 11px ${INTER}}${s} .fc-note,${s} .fc-sub{font-family:${PLAY}}` } },
    { id: 'k1_aqua', name: 'Акварель', price: 200, rar: 'r',
      preview: 'radial-gradient(circle at 30% 30%,rgba(255,140,175,.55),transparent 45%),radial-gradient(circle at 72% 40%,rgba(120,185,255,.55),transparent 45%),radial-gradient(circle at 50% 75%,rgba(140,220,170,.55),transparent 45%),#FFFDF8',
      o: { r: 28, ink: '#3A3157', word: '#3A3157', mute: '#6B6382', faint: '#958EA8', label: '#C94D7A', ff: PLAY, sz: [42, 34, 26, 21],
        face: `background:${[['rgba(255,150,180,.28)', 'rgba(255,120,160,.42)', '6% 4%', '62% 44%'], ['rgba(130,190,255,.26)', 'rgba(100,170,250,.4)', '100% 16%', '58% 40%'], ['rgba(150,225,180,.26)', 'rgba(110,205,150,.42)', '92% 100%', '64% 42%'], ['rgba(255,215,130,.28)', 'rgba(250,190,90,.42)', '0% 98%', '54% 38%'], ['rgba(190,160,255,.14)', 'rgba(170,140,250,.24)', '50% 52%', '76% 36%']].map(b => `radial-gradient(closest-side,${b[0]} 0,${b[0]} 55%,${b[1]} 88%,transparent 100%) ${b[2]}/${b[3]} no-repeat`).join(',')},${noise([.3, .25, .2], .08, .7)},#FFFDF8;box-shadow:0 1px 2px rgba(0,0,0,.05),0 8px 24px rgba(80,60,120,.1)`,
        st: ['#FFFDF8', '#1A7A36', '#C4241A'] } },
    { id: 'k1_chalk', name: 'Школьная доска', price: 220, rar: 'r',
      preview: 'linear-gradient(#F4F1E6 0 0) 50% 44%/46% 5% no-repeat,linear-gradient(#F4F1E6 0 0) 42% 60%/30% 5% no-repeat,linear-gradient(#2E4A3B 0 0) center/82% 80% no-repeat,#9A6A3C',
      o: { r: 14, dark: true, ink: '#F2F0E6', word: '#F8F6EE', mute: 'rgba(242,240,230,.8)', faint: 'rgba(242,240,230,.58)', label: '#FFE58A', ff: CAV, fw: 700, lh: 1.05, sz: [50, 40, 32, 26],
        wx: 'text-shadow:0 0 1px rgba(255,255,255,.9),0 0 8px rgba(255,255,255,.22)',
        face: `border:10px solid #9A6A3C;background:linear-gradient(#F4F1E6,#D6D1C2) right 26px bottom 6px/30px 6px no-repeat,radial-gradient(60% 40% at 25% 20%,rgba(255,255,255,.09),transparent 70%),radial-gradient(50% 40% at 80% 85%,rgba(255,255,255,.07),transparent 70%),linear-gradient(172deg,transparent 42%,rgba(255,255,255,.05) 48%,transparent 56%),${noise([1, 1, 1], .09, .65)},#2E4A3B;box-shadow:0 0 0 1px #6E4723,inset 0 0 0 1px rgba(0,0,0,.35),inset 0 0 30px rgba(0,0,0,.35),0 10px 26px rgba(0,0,0,.2)`,
        st: ['#2E4A3B', '#A8F0B8', '#FFB4AA', `font:700 24px ${CAV}`],
        x: s => `${s} .fc-note,${s} .fc-sub{font:600 22px/1.15 ${CAV}}${s} .fc-foot{font:600 17px ${CAV}}${s} .back-label{font:700 18px ${CAV};letter-spacing:.03em}` } },
    { id: 'k1_comic', name: 'Комикс', price: 240, rar: 'r',
      preview: 'radial-gradient(circle,#E63C28 26%,transparent 29%) 0 0/8px 8px,#FFD21F',
      o: { r: 20, ink: '#141414', word: '#141414', mute: '#3B2E06', faint: '#3B2E06', label: '#D61F1F', ff: 'Bungee,"Nunito",system-ui,sans-serif', fw: 400, lh: 1.15, sz: [30, 24, 19, 15],
        wx: 'text-shadow:2px 2px 0 #FF3B3B;letter-spacing:.01em',
        face: `border:4px solid #141414;background:${BURST} center 47%/90% 50% no-repeat,radial-gradient(circle,rgba(230,60,40,.28) 26%,transparent 28%) 0 0/11px 11px,radial-gradient(130% 90% at 50% 45%,#FFE65C,#FFC81F);box-shadow:5px 6px 0 #141414`,
        st: ['#FFFFFF', '#1A7A36', '#D61F1F', 'border-width:4px;font-family:Bungee,"Nunito",sans-serif;box-shadow:3px 3px 0 #141414'],
        x: s => `${s} .fc-foot{font:400 11px Bungee,"Nunito",sans-serif;letter-spacing:.04em}${s} .back-label{font:400 12px Bungee,"Nunito",sans-serif;letter-spacing:.04em}${s} .tag,${s} .icon-btn{box-shadow:0 0 0 2px #141414}${s} .fc-lang{font-weight:800}` } },
    { id: 'k1_neon', name: 'Неон', price: 260, rar: 'r',
      preview: 'radial-gradient(circle at 50% 50%,transparent 30%,#FF4FD8 31%,#FF4FD8 35%,transparent 37%),radial-gradient(circle at 50% 50%,#2C1050,#0B0818 75%)',
      o: { dark: true, anim: true, ink: '#F4ECFF', word: '#FFFFFF', mute: '#D2C2F0', faint: '#9A88C0', label: '#3DF2FF', ff: NUN,
        wx: 'text-shadow:0 0 4px #fff,0 0 12px #FF4FD8,0 0 28px rgba(255,79,216,.8);animation:k1_neon_flick 5s linear infinite',
        face: 'background:linear-gradient(180deg,transparent 72%,rgba(255,79,216,.12)),radial-gradient(120% 70% at 50% 0%,#2C1050 0%,#120A26 55%,#0B0818 100%);box-shadow:inset 0 0 0 2px #FF4FD8,inset 0 0 24px rgba(255,79,216,.35),0 0 22px rgba(255,79,216,.28),0 10px 28px rgba(0,0,0,.3)',
        back: 'background:linear-gradient(180deg,transparent 72%,rgba(61,242,255,.1)),radial-gradient(120% 70% at 50% 0%,#0E2A4A 0%,#0A1426 55%,#070B18 100%);box-shadow:inset 0 0 0 2px #3DF2FF,inset 0 0 24px rgba(61,242,255,.3),0 0 22px rgba(61,242,255,.25),0 10px 28px rgba(0,0,0,.3)',
        st: ['#160C2C', '#4DFFA6', '#FF5C8A', 'text-shadow:0 0 8px currentColor;box-shadow:0 0 12px currentColor,inset 0 0 8px currentColor'],
        x: s => `${s} .face.back .fc-word{text-shadow:0 0 4px #fff,0 0 12px #3DF2FF,0 0 28px rgba(61,242,255,.8)}${s} .face.back .back-label{color:#FF8BE6}`
          + '@keyframes k1_neon_flick{0%,90%,94%,97%,100%{opacity:1}92%{opacity:.55}95.5%{opacity:.78}}' } },
    { id: 'k1_denim', name: 'Джинса', price: 260, rar: 'r',
      preview: 'repeating-linear-gradient(45deg,rgba(255,255,255,.1) 0 2px,transparent 2px 5px),radial-gradient(circle,#5A86C2,#2F5488)',
      o: { r: 26, dark: true, ink: '#F2F6FF', word: '#FFFFFF', mute: '#D3E0F4', faint: '#AFC4E2', label: '#FFC15E', ff: NUN, fw: 900,
        wx: 'text-shadow:0 1px 0 rgba(0,0,0,.3),0 2px 10px rgba(0,0,0,.2)',
        face: `background:radial-gradient(circle at 24px calc(100% - 24px),#E0A050 0 3.5px,#8E5520 4px 5.5px,transparent 6px),radial-gradient(circle at calc(100% - 24px) calc(100% - 24px),#E0A050 0 3.5px,#8E5520 4px 5.5px,transparent 6px),repeating-linear-gradient(45deg,rgba(255,255,255,.07) 0 1px,transparent 1px 4px),repeating-linear-gradient(-45deg,rgba(0,0,0,.09) 0 1px,transparent 1px 3px),${noise([1, 1, 1], .08, .9)},radial-gradient(120% 90% at 50% 30%,#5A86C2,#2F5488 75%,#24426E);box-shadow:0 10px 26px rgba(20,40,80,.3),inset 0 0 0 1px rgba(255,255,255,.08)`,
        st: ['#2F5488', '#9CF5B4', '#FFB0A6'],
        x: s => deco(s, 'before', 'inset:10px;border:2px dashed #E9A23B;border-radius:16px;opacity:.9') } },
    { id: 'k1_letter', name: 'Письмо', price: 280, rar: 'r',
      preview: 'linear-gradient(#FFFDF6 0 0) center/76% 72% no-repeat,repeating-linear-gradient(135deg,#E5383B 0 7px,#FFFDF6 7px 11px,#2F6FD6 11px 18px,#FFFDF6 18px 22px)',
      o: { r: 16, ink: '#2B3550', word: '#23314F', mute: '#56627E', faint: '#858EA4', label: '#C62F35', ff: PLAY, sz: [40, 32, 25, 20], wx: 'font-style:italic',
        face: `border:10px solid transparent;background:${POSTMARK} right 14px bottom 42px/96px 52px no-repeat padding-box,linear-gradient(to bottom left,rgba(140,110,70,.05) calc(50% - 1px),rgba(140,110,70,.32) calc(50% - 1px) calc(50% + .6px),transparent calc(50% + .6px)) left top/50.2% 36% no-repeat padding-box,linear-gradient(to bottom right,rgba(140,110,70,.05) calc(50% - 1px),rgba(140,110,70,.32) calc(50% - 1px) calc(50% + .6px),transparent calc(50% + .6px)) right top/50.2% 36% no-repeat padding-box,linear-gradient(180deg,#FFFDF6,#F7F0E1) padding-box,repeating-linear-gradient(135deg,#E5383B 0 12px,#FFFDF6 12px 18px,#2F6FD6 18px 30px,#FFFDF6 30px 36px) border-box;box-shadow:0 10px 26px rgba(60,50,30,.16),inset 0 0 0 1px rgba(0,0,0,.05)`,
        st: ['#FFFDF6', '#1D6B35', '#C62F35', `font-family:${PLAY};font-style:italic`],
        x: s => `${s} .fc-foot{font:italic 600 13px ${PLAY}}` } },
    { id: 'k1_pixel', name: 'Ретро-пиксели', price: 300, rar: 'r',
      preview: 'linear-gradient(#FFE14D 0 0) 50% 50%/28% 28% no-repeat,conic-gradient(#2E3278 25%,#1D1F4A 0 50%,#2E3278 0 75%,#1D1F4A 0) 0 0/12px 12px',
      o: { r: 0, dark: true, anim: true, ink: '#E8EAFF', word: '#FFE14D', mute: '#B8C0FF', faint: '#8A92E0', label: '#5EF2FF', ff: PIX, fw: 400, lh: 1.45, sz: [24, 19, 15, 12],
        wx: 'text-shadow:3px 3px 0 #E0457B',
        face: `font-family:${PIX};clip-path:polygon(0 8px,4px 8px,4px 4px,8px 4px,8px 0,calc(100% - 8px) 0,calc(100% - 8px) 4px,calc(100% - 4px) 4px,calc(100% - 4px) 8px,100% 8px,100% calc(100% - 8px),calc(100% - 4px) calc(100% - 8px),calc(100% - 4px) calc(100% - 4px),calc(100% - 8px) calc(100% - 4px),calc(100% - 8px) 100%,8px 100%,8px calc(100% - 4px),4px calc(100% - 4px),4px calc(100% - 8px),0 calc(100% - 8px));background:conic-gradient(rgba(255,255,255,.035) 25%,transparent 0 50%,rgba(255,255,255,.035) 0 75%,transparent 0) 0 0/16px 16px,linear-gradient(180deg,#25285E,#171944);box-shadow:inset 0 0 0 4px #0B0C24,inset 0 0 0 8px #5EF2FF,inset 0 0 0 12px #0B0C24`,
        st: ['#171944', '#7CFF6B', '#FF5C7A', `border-radius:0;font:12px ${PIX};padding:8px 10px`],
        x: s => `${s} .fc-lang{font-size:9px}${s} .fc-note,${s} .fc-sub{font:10px/1.7 ${PIX}}${s} .fc-foot{font:8px/1.5 ${PIX};padding:0 18px}${s} .back-label{font:9px ${PIX};letter-spacing:0}${s} .tag{font:8px ${PIX};border-radius:0;padding:4px 5px}${s} .icon-btn{border-radius:0}${s} .fc-top{top:18px;left:20px;right:18px}`
          + `${s} .fc-word::after{content:"_";color:#5EF2FF;text-shadow:none;animation:k1_pixel_blink 1s steps(1) infinite}@keyframes k1_pixel_blink{50%{opacity:0}}` } },
    { id: 'k1_ocean', name: 'Океан', price: 380, rar: 'e',
      preview: 'radial-gradient(120% 60% at 30% 100%,#2E8FD0 0 40%,transparent 41%),radial-gradient(120% 60% at 80% 100%,#5DB7E6 0 48%,transparent 49%),linear-gradient(#E6F7FF,#9BD7F5)',
      o: { anim: true, ink: '#0E3E5E', word: '#0B4A75', mute: '#2F6A8F', faint: '#FFFFFF', label: '#0A84C6', ff: NUN, wx: 'text-shadow:0 2px 0 rgba(255,255,255,.6)',
        face: 'background:radial-gradient(80% 50% at 50% 0%,#F6FCFF,transparent 70%),linear-gradient(180deg,#E6F7FF 0%,#BCE7FB 58%,#86CFF2 100%);box-shadow:0 10px 28px rgba(30,110,170,.22),inset 0 0 0 1px rgba(255,255,255,.6)',
        st: ['#F3FBFF', '#11804A', '#C4241A'],
        x: s => deco(s, 'before', `left:-200px;right:0;bottom:0;height:92px;background:${WAVE1} 0 100%/200px 92px repeat-x;animation:k1_ocean_a 9s linear infinite`)
          + deco(s, 'after', `left:0;right:-160px;bottom:0;height:64px;background:${WAVE2} 0 100%/160px 64px repeat-x;animation:k1_ocean_b 6s linear infinite`)
          + `${s} .fc-foot{text-shadow:0 1px 3px rgba(0,50,90,.5);font-weight:700}`
          + '@keyframes k1_ocean_a{to{transform:translateX(200px)}}@keyframes k1_ocean_b{to{transform:translateX(-160px)}}' } },
    { id: 'k1_sakura', name: 'Сакура', price: 420, rar: 'e',
      preview: 'radial-gradient(circle at 32% 36%,#FF9EC4 0 11%,transparent 12%),radial-gradient(circle at 66% 58%,#FFB8D4 0 9%,transparent 10%),radial-gradient(circle at 42% 76%,#FF8DBB 0 6%,transparent 7%),linear-gradient(#FFF0F5,#FFD6E7)',
      o: { anim: true, ink: '#6E3A50', word: '#B5305F', mute: '#94607A', faint: '#B6889D', label: '#D14D84', ff: '"Pacifico","Nunito",cursive', fw: 400, lh: 1.3, sz: [38, 30, 24, 19],
        wx: 'text-shadow:0 2px 0 rgba(255,255,255,.75)',
        face: `background:${BRANCH} right -6px top -8px/68% auto no-repeat,radial-gradient(100% 70% at 0% 100%,#FFD3E3,transparent 70%),linear-gradient(180deg,#FFF5F8,#FFE6EF);box-shadow:0 10px 26px rgba(220,90,140,.16),inset 0 0 0 1px rgba(255,160,190,.35)`,
        st: ['#FFF5F8', '#1A7A36', '#C4241A'],
        x: s => deco(s, 'before', `top:-220px;left:0;right:0;bottom:0;background:${PETALS} 0 0/200px 220px;opacity:.8;animation:k1_sakura_fall 14s linear infinite`)
          + '@keyframes k1_sakura_fall{to{transform:translateY(220px)}}' } },
    { id: 'k1_fan', name: 'Японский веер', price: 450, rar: 'e',
      preview: 'radial-gradient(circle farthest-side at 50% 100%,#FBF3E4 0 30%,transparent 31% 90%,#FBF3E4 91%),repeating-conic-gradient(from -90deg at 50% 100%,#E24B3E 0 9deg,#F6DCC8 9deg 18deg)',
      o: { r: 26, ink: '#3A2618', word: '#2A1A10', mute: '#6B4C36', faint: '#7A5A42', label: '#C8372D', ff: PLAY, sz: [42, 34, 26, 21],
        wx: 'text-shadow:0 0 10px #FBF3E4,0 0 3px #FBF3E4,0 0 1px #FBF3E4',
        face: 'background:radial-gradient(circle at 50% 100%,#5A3A22 0 9px,#C8A27A 9.5px 11px,transparent 11.5px),radial-gradient(circle at calc(100% - 50px) 86px,#E0503F 0 20px,transparent 20.5px),radial-gradient(ellipse 98% 76% at 50% 100%,transparent 0 94%,#C8372D 94.3% 97.6%,#FBF3E4 98%),repeating-conic-gradient(from -90deg at 50% 100%,rgba(110,70,40,.45) 0 .7deg,transparent .7deg 15deg),radial-gradient(ellipse 98% 76% at 50% 100%,#FBF3E4 0 36%,transparent 36.4%),repeating-conic-gradient(from -90deg at 50% 100%,#F8E5D4 0 7.5deg,#F0D3BB 7.5deg 15deg);box-shadow:0 10px 26px rgba(120,60,30,.16),inset 0 0 0 1px rgba(120,70,40,.14)',
        st: ['#FBF3E4', '#1D6B35', '#C8372D', `font-family:${PLAY}`],
        x: s => `${s} .fc-note,${s} .fc-sub,${s} .fc-foot,${s} .fc-lang{text-shadow:0 0 6px #FBF3E4,0 0 2px #FBF3E4}` } },
    { id: 'k1_space', name: 'Космос', price: 480, rar: 'e',
      preview: 'radial-gradient(1.6px 1.6px at 20% 30%,#fff 99%,transparent),radial-gradient(1.2px 1.2px at 70% 22%,#fff 99%,transparent),radial-gradient(1.4px 1.4px at 46% 70%,#fff 99%,transparent),radial-gradient(1px 1px at 84% 78%,#fff 99%,transparent),radial-gradient(circle at 75% 30%,rgba(140,90,255,.55),transparent 50%),#070B22',
      o: { dark: true, anim: true, ink: '#EEF1FF', word: '#FFFFFF', mute: '#B9C3EA', faint: '#8691BE', label: '#FFD66B', ff: NUN,
        wx: 'text-shadow:0 0 18px rgba(150,170,255,.65)',
        face: `background:${PLANET} left 14px bottom 66px/58px 40px no-repeat,radial-gradient(60% 40% at 82% 14%,rgba(140,90,255,.38),transparent 70%),radial-gradient(70% 45% at 8% 92%,rgba(40,140,255,.28),transparent 70%),radial-gradient(40% 30% at 30% 32%,rgba(255,80,180,.13),transparent 70%),${STARS(46, 240, 240)} 0 0/240px 240px,linear-gradient(180deg,#0A0F2C,#050716);box-shadow:0 10px 30px rgba(5,7,22,.35),inset 0 0 0 1px rgba(160,170,255,.18)`,
        st: ['#0B1030', '#7DF0A4', '#FF8F8F'],
        x: s => deco(s, 'before', `inset:0;background:${STARS(14, 200, 260, true)} 0 0/200px 260px;animation:k1_space_tw 2.8s ease-in-out infinite alternate`)
          + deco(s, 'after', `inset:0;background:${STARS(10, 220, 200, true)} 60px 40px/220px 200px;animation:k1_space_tw 3.6s ease-in-out -1.4s infinite alternate`)
          + '@keyframes k1_space_tw{from{opacity:.2}to{opacity:1}}' } },
    { id: 'k1_matrix', name: 'Матрица', price: 520, rar: 'e',
      preview: 'repeating-linear-gradient(#020A04 0 3px,transparent 3px 8px),repeating-linear-gradient(90deg,transparent 0 8px,rgba(0,255,102,.6) 8px 11px,transparent 11px 18px),linear-gradient(#020A04,#03220C)',
      o: { r: 24, dark: true, anim: true, ink: '#B9FFC6', word: '#C9FFD1', mute: '#5FD97D', faint: '#3DB862', label: '#00FF66', ff: MONO, fw: 700, sz: [36, 29, 23, 18],
        wx: 'text-shadow:0 0 6px #00FF66,0 0 18px rgba(0,255,102,.55);letter-spacing:.02em',
        face: `font-family:${MONO};background:#020A04;box-shadow:inset 0 0 0 1px rgba(0,255,102,.28),0 0 18px rgba(0,255,102,.12),0 10px 28px rgba(0,0,0,.35)`,
        st: ['#031006', '#33FF88', '#FF5A5A', `font-family:${MONO};text-shadow:0 0 6px currentColor`],
        x: s => deco(s, 'before', `top:-240px;left:0;right:0;bottom:0;background:${GLYPHS} 0 0/160px 240px;opacity:.6;animation:k1_matrix_rain 6s linear infinite`)
          + deco(s, 'after', 'inset:0;background:radial-gradient(78% 42% at 50% 50%,rgba(1,8,3,.9),rgba(1,8,3,.45) 70%,transparent),linear-gradient(rgba(1,8,3,.75),transparent 20%,transparent 80%,rgba(1,8,3,.8))')
          + '@keyframes k1_matrix_rain{to{transform:translateY(240px)}}' } },
    { id: 'k1_leather', name: 'Кожа с прострочкой', price: 600, rar: 'e',
      preview: 'repeating-linear-gradient(90deg,#F0D6AA 0 5px,transparent 5px 9px) 50% 14%/78% 2px no-repeat,repeating-linear-gradient(90deg,#F0D6AA 0 5px,transparent 5px 9px) 50% 86%/78% 2px no-repeat,radial-gradient(circle at 40% 30%,#9A6440,#5C341B)',
      o: { r: 26, dark: true, ink: '#F1DDBE', word: '#F4DDB6', mute: '#E0C29A', faint: '#C7A37A', label: '#FFCE85', ff: PLAY, sz: [42, 34, 26, 21],
        wx: 'text-shadow:0 -1px 0 rgba(0,0,0,.55),0 1px 0 rgba(255,230,190,.2)',
        face: `background:radial-gradient(90% 60% at 30% 15%,rgba(255,215,170,.2),transparent 60%),radial-gradient(100% 80% at 70% 100%,rgba(0,0,0,.3),transparent 60%),${noise([0, 0, 0], .22, .9)},${noise([1, .9, .8], .06, .35)},linear-gradient(160deg,#8B5734,#5C341B);box-shadow:0 10px 28px rgba(60,30,10,.35),inset 0 1px 0 rgba(255,220,180,.15)`,
        st: ['#5C341B', '#B6F2C0', '#FFB4A2', `font-family:${PLAY}`],
        x: s => deco(s, 'before', 'inset:11px;border:2px dashed rgba(240,214,170,.9);border-radius:15px;box-shadow:0 0 0 3px rgba(0,0,0,.12),inset 0 0 0 3px rgba(0,0,0,.12)') } },
    { id: 'k1_rainbow', name: 'Радуга', price: 760, rar: 'l',
      preview: 'radial-gradient(circle at 50% 100%,transparent 0 34%,#FF6B6B 34% 43%,#FFA94D 43% 52%,#FFE066 52% 61%,#69DB7C 61% 70%,#4DABF7 70% 79%,#9775FA 79% 88%,transparent 88%),#E3F3FF',
      o: { anim: true, ink: '#2B2D42', word: '#2B2D42', mute: '#4A4E69', faint: '#5F647E', label: '#7C4DFF', ff: NUN, fw: 900,
        wx: 'text-shadow:0 0 12px #fff,0 0 4px #fff,0 0 2px #fff',
        face: `background:${[['8%', '86%', '30%', '13%'], ['20%', '82%', '24%', '15%'], ['2%', '78%', '18%', '11%'], ['92%', '86%', '30%', '13%'], ['80%', '82%', '24%', '15%'], ['98%', '78%', '18%', '11%']].map(c => `radial-gradient(closest-side,#FFFFFF 92%,transparent) ${c[0]} ${c[1]}/${c[2]} ${c[3]} no-repeat`).join(',')},radial-gradient(circle at 50% 84%,transparent 0 41%,rgba(255,255,255,.95) 41% 42%,rgba(255,107,107,.55) 42% 45%,rgba(255,169,77,.55) 45% 48%,rgba(255,224,102,.6) 48% 51%,rgba(105,219,124,.55) 51% 54%,rgba(77,171,247,.55) 54% 57%,rgba(151,117,250,.55) 57% 60%,rgba(255,255,255,.95) 60% 61%,transparent 61%),linear-gradient(180deg,#D9EFFF,#F7FBFF 72%);box-shadow:0 10px 28px rgba(90,120,200,.18),inset 0 0 0 1px rgba(255,255,255,.8)`,
        st: ['#FFFFFF', '#1A7A36', '#C4241A'],
        x: s => `${s} .fc-note,${s} .fc-sub,${s} .fc-lang,${s} .fc-foot{text-shadow:0 0 6px #fff,0 0 2px #fff}`
          + deco(s, 'before', `inset:0;background:${SPARKS3} 14% 24%/18px 18px no-repeat,${SPARKS3} 86% 30%/14px 14px no-repeat,${SPARKS3} 72% 66%/12px 12px no-repeat,${SPARKS3} 24% 60%/10px 10px no-repeat;animation:k1_rainbow_tw 2.4s ease-in-out infinite alternate`)
          + '@keyframes k1_rainbow_tw{from{opacity:.35;transform:scale(.98)}to{opacity:1;transform:scale(1)}}' } },
    { id: 'k1_velvet', name: 'Бархат', price: 900, rar: 'l',
      preview: 'radial-gradient(circle,transparent 58%,#E9C766 59% 61%,transparent 62%),radial-gradient(circle at 30% 20%,rgba(255,120,170,.45),transparent 50%),linear-gradient(160deg,#7A1242,#2E0519)',
      o: { r: 28, dark: true, anim: true, ink: '#F6E3EC', word: '#F2D27A', mute: '#E6C3D3', faint: '#C495AC', label: '#E9C766', ff: PLAY, sz: [42, 34, 26, 21],
        face: `background:radial-gradient(110% 60% at 25% 0%,rgba(255,110,170,.28),transparent 60%),radial-gradient(90% 70% at 85% 100%,rgba(0,0,0,.45),transparent 70%),${noise([0, 0, 0], .25, 1.2)},linear-gradient(160deg,#7A1242,#4A0A2A 55%,#2E0519);box-shadow:0 12px 32px rgba(60,5,30,.4),inset 0 0 0 1px rgba(255,200,220,.12)`,
        st: ['#3A0620', '#9DF0B4', '#FF9FB0', `font-family:${PLAY}`],
        x: s => deco(s, 'before', 'inset:12px;border:1.5px solid rgba(233,199,102,.85);border-radius:16px;outline:1px solid rgba(233,199,102,.4);outline-offset:-7px')
          + deco(s, 'after', 'inset:-30%;background:radial-gradient(34% 26% at 50% 50%,rgba(255,170,210,.16),transparent 70%);animation:k1_velvet_sheen 7s ease-in-out infinite alternate')
          + '@keyframes k1_velvet_sheen{from{transform:translate(-18%,-14%)}to{transform:translate(18%,14%)}}'
          + `${s} .fc-foot{font-family:${PLAY};font-style:italic;letter-spacing:.02em;bottom:28px}${s} .back-label{letter-spacing:.14em}`
          + gradText(s, 'linear-gradient(180deg,#FFF0B8,#E9C766 45%,#B8862A)') } },
    { id: 'k1_marble', name: 'Мрамор с золотом', price: 1000, rar: 'l',
      preview: 'linear-gradient(140deg,transparent 46%,#C9C2B6 48%,transparent 51%),linear-gradient(140deg,transparent 66%,#D4AF37 67%,transparent 68.5%),linear-gradient(#F6F3EE 0 0) center/84% 84% no-repeat,linear-gradient(135deg,#F3D57A,#B8891A,#F7E08F)',
      o: { r: 24, ink: '#3E382E', word: '#7A5A0E', mute: '#6E6656', faint: '#8F8878', label: '#A07A12', ff: PLAY, sz: [42, 34, 26, 21],
        face: `border:3px solid transparent;background:${VEINS} center/100% 100% no-repeat padding-box,radial-gradient(120% 80% at 30% 20%,#FFFFFF,#F1EEE8 60%,#E7E2D9) padding-box,linear-gradient(135deg,#F3D57A,#B8891A 40%,#F7E08F 60%,#9C7414) border-box;box-shadow:0 10px 30px rgba(90,70,20,.18)`,
        st: ['#FBFAF7', '#1D6B35', '#A8261F', `font-family:${PLAY}`],
        x: s => deco(s, 'before', 'inset:8px;border:1px solid rgba(184,137,26,.55);border-radius:14px')
          + gradText(s, 'linear-gradient(180deg,#B8891A,#7A5A0E)') } },
    { id: 'k1_holo', name: 'Голография', price: 1500, rar: 'l',
      preview: 'linear-gradient(115deg,#FFD9F2,#CDEBFF,#D8FFE0,#FFF3C4,#EED6FF)',
      o: { anim: true, ink: '#3A2E5C', word: '#4B3BD6', mute: '#5D5180', faint: '#7F749C', label: '#7B3FE4', ff: NUN, fw: 900,
        face: 'background:conic-gradient(from 200deg at 70% 30%,rgba(255,255,255,0),rgba(255,255,255,.35),rgba(255,255,255,0) 30%),linear-gradient(115deg,#FFD9F2 0%,#CDEBFF 22%,#D8FFE0 42%,#FFF3C4 62%,#EED6FF 82%,#CDEBFF 100%);box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.9),0 10px 30px rgba(140,110,220,.25)',
        st: ['#FFFFFF', '#1A7A36', '#C4241A'],
        x: s => deco(s, 'before', 'top:-20%;bottom:-20%;left:0;width:45%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.75),transparent);transform:translateX(-120%) skewX(-18deg);animation:k1_holo_shine 3.6s ease-in-out infinite')
          + deco(s, 'after', 'inset:0;opacity:.8;background:radial-gradient(1.6px 1.6px at 18% 28%,#fff 99%,transparent),radial-gradient(1.4px 1.4px at 78% 18%,#fff 99%,transparent),radial-gradient(1.8px 1.8px at 66% 74%,#fff 99%,transparent),radial-gradient(1.2px 1.2px at 30% 82%,#fff 99%,transparent),repeating-linear-gradient(135deg,rgba(255,255,255,.2) 0 2px,transparent 2px 10px);animation:k1_holo_hue 6s linear infinite')
          + '@keyframes k1_holo_shine{0%,30%{transform:translateX(-120%) skewX(-18deg)}75%,100%{transform:translateX(330%) skewX(-18deg)}}@keyframes k1_holo_hue{50%{opacity:.45}}'
          + gradText(s, 'linear-gradient(90deg,#4B3BD6,#B5179E,#0B7F94)') } },
  ];
  for (const k of SK) CARD_SKINS.push({ id: k.id, name: k.name, price: k.price, rar: k.rar, css: skinCSS(k.id, k.o), preview: k.preview });

  /* ---------- анимации ответа ---------- */
  const DX = 'var(--dx,0px)', DY = 'var(--dy,0px)', RT = 'var(--rot,0deg)';
  /* кадр от текущего положения пальца: смещение, доворот, масштаб, хвост функций; fr — сколько оставить от --rot */
  const add = (v, d) => (!d || /^-?0(px|vw|vh)?$/.test(d) ? v : `calc(${v} + ${d})`);
  const K = (x, y, r, s, more, fr) => {
    fr = fr == null ? 1 : fr;
    const rot = fr === 1 ? add(RT, r ? r + 'deg' : 0) : fr === 0 ? `${r || 0}deg` : `calc(${RT} * ${fr} + ${r || 0}deg)`;
    return `translate(${add(DX, x)},${add(DY, y)}) rotate(${rot}) scale(${s == null ? 1 : s})${more ? ' ' + more : ''}`;
  };
  /* кадры с одинаковым процентом сливаются в один (дубли в @keyframes браузеры трактуют по-разному) */
  const merge = list => { const m = new Map(); for (const [p, o] of list) m.set(p, Object.assign(m.get(p) || {}, o)); return [...m].sort((a, b) => a[0] - b[0]); };
  const frames = list => merge(list).map(([p, o]) => `${p}%{${o.t ? `transform:${o.t};` : ''}${o.o != null ? `opacity:${o.o};` : ''}${o.f ? `filter:${o.f};` : ''}${o.c ? `clip-path:${o.c};` : ''}${o.e ? `animation-timing-function:${o.e};` : ''}}`).join('');
  const side = (cls, a) => `.${cls}{animation:${cls} ${a.ms}ms ${a.ease || 'linear'} forwards;pointer-events:none}@keyframes ${cls}{${frames(a.k)}}`;
  const fx = (id, name, price, rar, y, n) => {
    const yc = id + '_y', nc = id + '_n';
    ANSWER_FX.push({ id, name, price, rar,
      css: side(yc, y) + side(nc, n)
        + `@keyframes ${id}_rm{from{transform:${K()};opacity:1}to{transform:${K()};opacity:0}}`
        + `@media (prefers-reduced-motion:reduce){.${yc},.${nc}{animation:${id}_rm .2s ease forwards}}`,
      yes: { cls: yc, ms: y.ms, burst: y.burst }, no: { cls: nc, ms: n.ms, burst: n.burst } });
  };
  const OUT = 'cubic-bezier(.3,.7,.4,1)', IN = 'cubic-bezier(.55,0,.85,.4)', IO = 'cubic-bezier(.45,0,.55,1)';

  /* 1. Искры */
  const sp = (c, a) => `brightness(${a}) drop-shadow(0 0 ${a > 1 ? 18 : 0}px ${c})`;
  fx('k1_sparks', 'Искры', 200, 'r',
    { ms: 650, burst: 'spark', k: [
      [0, { t: K(), o: 1, f: 'brightness(1) drop-shadow(0 0 0px rgba(255,214,10,0))', e: OUT }],
      [22, { t: K('14px', '-12px', -4, 1.04), f: sp('rgba(255,214,10,.95)', 1.15), e: IN }],
      [70, { o: 1 }],
      [100, { t: K('115vw', '-30vh', 30, .85), o: 0, f: 'brightness(1.35) drop-shadow(0 0 30px rgba(255,170,0,.6))' }]] },
    { ms: 650, burst: 'smoke', k: [
      [0, { t: K(), o: 1, f: 'brightness(1) drop-shadow(0 0 0px rgba(255,80,60,0))', e: OUT }],
      [22, { t: K('-14px', '8px', 4, 1.03), f: sp('rgba(255,80,60,.9)', 1.08), e: IN }],
      [70, { o: 1 }],
      [100, { t: K('-115vw', '24vh', -30, .85), o: 0, f: 'brightness(.85) drop-shadow(0 0 26px rgba(255,80,60,.4))' }]] });

  /* 2. Спираль: поворот + растущий радиус = настоящая спираль */
  const spi = (x, y, a, rad, s) => `translate(${add(DX, x)},${add(DY, y)}) rotate(${add(RT, a ? a + 'deg' : 0)}) translateX(${rad}) scale(${s})`;
  fx('k1_spiral', 'Спираль', 380, 'e',
    { ms: 820, ease: 'cubic-bezier(.45,.05,.75,.5)', burst: 'star', k: [
      [0, { t: spi('0px', '0px', 0, '0px', 1), o: 1 }], [75, { o: 1 }],
      [100, { t: spi('22vw', '-14vh', 720, '34vw', .15), o: 0 }]] },
    { ms: 820, ease: 'cubic-bezier(.45,.05,.75,.5)', burst: 'ring', k: [
      [0, { t: spi('0px', '0px', 0, '0px', 1), o: 1 }], [75, { o: 1 }],
      [100, { t: spi('-22vw', '10vh', -720, '-34vw', .15), o: 0 }]] });

  /* 3. Точка */
  fx('k1_dot', 'Точка', 100, 'c',
    { ms: 520, burst: 'ring', k: [
      [0, { t: K(), o: 1, f: 'blur(0px)', e: OUT }], [24, { t: K('8px', '-6px', 0, 1.07), e: 'cubic-bezier(.7,0,.9,.4)' }],
      [85, { o: 1 }], [100, { t: K('70px', '-50px', 0, .02), o: 0, f: 'blur(3px)' }]] },
    { ms: 520, burst: 'smoke', k: [
      [0, { t: K(), o: 1, f: 'blur(0px)', e: OUT }], [24, { t: K('-8px', '6px', 0, 1.07), e: 'cubic-bezier(.7,0,.9,.4)' }],
      [85, { o: 1 }], [100, { t: K('-70px', '50px', 0, .02), o: 0, f: 'blur(3px)' }]] });

  /* 4. Сгорание: рваный край ползёт по карточке */
  const J = [3, -2, 4, -1, 3, -3, 2, -2, 4, -1, 3];
  const burnEdge = (L, top, flip) => {
    const j = flip ? J.map(v => -v) : J;
    if (!top) return `polygon(-5% -5%,105% -5%,${j.map((v, i) => `${105 - i * 11}% ${r2(L + v)}%`).join(',')})`;
    return `polygon(${j.map((v, i) => `${-5 + i * 11}% ${r2(L + v)}%`).join(',')},105% 105%,-5% 105%)`;
  };
  const FIRE0 = 'sepia(0) saturate(1) brightness(1) drop-shadow(0 0 0px rgba(255,120,0,0))';
  fx('k1_burn', 'Сгорание', 460, 'e',
    { ms: 860, burst: 'spark', k: [
      [0, { t: K(), o: 1, c: burnEdge(110), f: FIRE0, e: 'ease-in' }],
      [15, { c: burnEdge(100, false, true), f: 'sepia(.5) saturate(1.8) brightness(1.08) drop-shadow(0 0 14px rgba(255,140,0,.9))' }],
      [50, { c: burnEdge(56), t: K('10px', '-8px', 2, .99) }],
      [75, { c: burnEdge(24, false, true) }], [92, { o: 1 }],
      [100, { c: burnEdge(-12), t: K('22px', '-18px', 4, .97), o: 0, f: 'sepia(1) saturate(3) brightness(.55) drop-shadow(0 0 22px rgba(255,90,0,.8))' }]] },
    { ms: 860, burst: 'smoke', k: [
      [0, { t: K(), o: 1, c: burnEdge(-10, true), f: 'grayscale(0) brightness(1) drop-shadow(0 0 0px rgba(80,80,80,0))', e: 'ease-in' }],
      [15, { c: burnEdge(0, true, true), f: 'grayscale(.4) brightness(.9) drop-shadow(0 0 12px rgba(255,110,40,.7))' }],
      [50, { c: burnEdge(44, true), t: K('-10px', '8px', -2, .99) }],
      [75, { c: burnEdge(76, true, true) }], [92, { o: 1 }],
      [100, { c: burnEdge(112, true), t: K('-22px', '18px', -4, .97), o: 0, f: 'grayscale(1) brightness(.45) drop-shadow(0 0 16px rgba(80,80,80,.8))' }]] });

  /* 5. Разбитие: трещина, дрожь и падение */
  const CR = [[50, -5], [46, 10], [54, 24], [47, 38], [55, 52], [48, 66], [53, 80], [46, 92], [51, 105]];
  const crack = w => `polygon(-5% -5%,105% -5%,105% 105%,${CR.map(([x, y], i) => `${r2(x + w[i])}% ${y}%`).reverse().join(',')},${CR.map(([x, y], i) => `${r2(x - w[i])}% ${y}%`).join(',')},-5% 105%)`;
  const W0 = [0, 0, 0, 0, 0, 0, 0, 0, 0], W1 = [.8, .8, .7, .5, 0, 0, 0, 0, 0], W2 = [1, 1, .9, .8, .7, .6, .5, .4, .3], W3 = [1.4, 1.4, 1.4, 1.4, 1.4, 1.4, 1.4, 1.4, 1.4];
  const shake = (dir, col) => ({ ms: 820, k: [
    [0, { t: K(), o: 1, c: crack(W0), f: `brightness(1) ${col}(0)`, e: 'ease-in-out' }],
    [6, { t: K('-9px', '0px', -2.5 * dir), e: 'ease-in-out' }], [12, { t: K('9px', '0px', 2.5 * dir), e: 'ease-in-out' }],
    [18, { t: K('-8px', '0px', -2 * dir), c: crack(W1), e: 'ease-in-out' }], [24, { t: K('7px', '0px', 2 * dir), e: 'ease-in-out' }],
    [30, { t: K('-4px', '2px', -dir), c: crack(W2), f: `brightness(1) ${col}(0)`, e: 'ease-in-out' }],
    [36, { t: K('0px', '6px', 0, '1.02,.98'), f: `brightness(1.22) ${col}(.2)`, e: 'cubic-bezier(.5,0,.9,.5)' }],
    [55, { f: `brightness(1) ${col}(.5)` }], [85, { o: 1 }],
    [100, { t: K(`${14 * dir}vw`, '115vh', 38 * dir, '1,1'), c: crack(W3), o: 0, f: `brightness(.95) ${col}(.6)` }]] });
  fx('k1_shatter', 'Разбитие', 260, 'r', Object.assign(shake(1, 'sepia'), { burst: 'star' }), Object.assign(shake(-1, 'grayscale'), { burst: 'smoke' }));

  /* 6. Бумажный самолётик: складывается и улетает */
  fx('k1_plane', 'Самолётик', 520, 'e',
    { ms: 860, burst: 'confetti', k: [
      [0, { t: K('0px', '0px', 0, '1,1', 'skewX(0deg)'), o: 1, e: OUT }],
      [28, { t: K('0px', '12px', -6, '.62,.34', 'skewX(-22deg)'), e: IO }],
      [42, { t: K('-18px', '22px', -14, '.52,.26', 'skewX(-28deg)'), e: 'cubic-bezier(.5,0,.75,.5)' }],
      [72, { t: K('34vw', '-10vh', -22, '.46,.24', 'skewX(-28deg)') }], [90, { o: 1 }],
      [100, { t: K('112vw', '-48vh', -30, '.4,.2', 'skewX(-28deg)'), o: 0 }]] },
    { ms: 860, burst: 'smoke', k: [
      [0, { t: K('0px', '0px', 0, '1,1', 'skewX(0deg)'), o: 1, e: OUT }],
      [28, { t: K('0px', '12px', 6, '.62,.34', 'skewX(22deg)'), e: IO }],
      [45, { t: K('18px', '-30px', 14, '.52,.26', 'skewX(28deg)'), e: 'cubic-bezier(.5,0,.9,.6)' }], [88, { o: 1 }],
      [100, { t: K('-70vw', '90vh', 60, '.46,.24', 'skewX(28deg)'), o: 0 }]] });

  /* 7. Телепорт: растворяется полосами (clip-path гребёнкой) */
  const tele = (t, right) => {
    const N = 7, h = 110 / N, order = [0, 4, 1, 5, 2, 6, 3], pts = [];
    for (let i = 0; i < N; i++) {
      let p = Math.min(1, Math.max(0, (t - .1 - order[i] * .075) / .4));
      p = p * p * (3 - 2 * p);
      const yt = -5 + i * h + p * h * .42, yb = -5 + (i + 1) * h - p * h * .42;
      const spine = right ? 105 : -5, edge = right ? -5 + p * 110 : 105 - p * 110;
      pts.push([spine, yt], [edge, yt], [edge, yb], [spine, yb]);
    }
    return `polygon(${pts.map(q => `${r1(q[0])}% ${r1(q[1])}%`).join(",")})`;
  };
  const tp = (right, glow) => {
    const k = Array.from({ length: 11 }, (_, i) => [i * 10, { c: tele(i / 10, right) }]);
    Object.assign(k[0][1], { t: K('0px', '0px', 0, '1,1'), o: 1, f: `brightness(1) saturate(1) drop-shadow(0 0 0px ${glow}0))` });
    Object.assign(k[1][1], { t: K('0px', '-4px', 0, '1.02,1.02'), f: `brightness(1.35) saturate(1.3) drop-shadow(0 0 14px ${glow}.95))` });
    Object.assign(k[10][1], { t: K(right ? '16px' : '-16px', '-10px', 0, '1.02,1.04'), o: 0, f: `brightness(1.5) saturate(1.3) drop-shadow(0 0 18px ${glow}.95))` });
    k.splice(10, 0, [96, { o: 1 }]);
    return { ms: 760, k };
  };
  fx('k1_teleport', 'Телепорт', 820, 'l', Object.assign(tp(true, 'rgba(94,242,255,'), { burst: 'spark' }), Object.assign(tp(false, 'rgba(255,61,180,'), { burst: 'ring' }));

  /* 8. Пружина */
  fx('k1_spring', 'Пружина', 240, 'r',
    { ms: 820, burst: 'star', k: [
      [0, { t: K('0px', '0px', 0, '1,1'), o: 1, e: OUT }],
      [16, { t: K('0px', '18px', 0, '1.1,.82'), e: 'cubic-bezier(.2,.8,.3,1)' }],
      [36, { t: K('6px', '-46px', 3, '.94,1.08'), e: 'cubic-bezier(.6,0,.8,.4)' }],
      [50, { t: K('10px', '8px', 1, '1.08,.88'), e: 'cubic-bezier(.2,.8,.3,1)' }],
      [60, { t: K('12px', '0px', 0, '.96,1.06'), e: 'cubic-bezier(.55,0,.85,.35)' }], [88, { o: 1 }],
      [100, { t: K('30vw', '-115vh', 22, '.9,1.12'), o: 0 }]] },
    { ms: 820, burst: 'smoke', k: [
      [0, { t: K('0px', '0px', 0, '1,1'), o: 1, e: OUT }],
      [16, { t: K('0px', '18px', 0, '1.1,.82'), e: 'cubic-bezier(.2,.8,.3,1)' }],
      [34, { t: K('-6px', '-28px', -3, '.96,1.05'), e: 'cubic-bezier(.6,0,.8,.4)' }],
      [48, { t: K('-10px', '10px', -2, '1.1,.86'), e: 'cubic-bezier(.4,0,.9,.5)' }], [88, { o: 1 }],
      [100, { t: K('-32vw', '110vh', -30, '1,1'), o: 0 }]] });

  /* 9. Чёрная дыра */
  const hole = d => ({ ms: 880, ease: 'cubic-bezier(.4,0,.9,.6)', k: [
    [0, { t: K('0px', '0px', 0, 1, 'skewX(0deg)'), o: 1, f: 'brightness(1) blur(0px) drop-shadow(0 0 0px rgba(124,58,237,0))' }],
    [35, { t: K(`${3 * d}vw`, `${-2 * d}vh`, 80 * d, .8, `skewX(${-12 * d}deg)`), f: 'brightness(.8) blur(0px) drop-shadow(0 0 16px rgba(124,58,237,.9))' }],
    [70, { t: K(`${12 * d}vw`, `${-6 * d}vh`, 330 * d, .36, `skewX(${-22 * d}deg)`), f: 'brightness(.45) blur(.5px) drop-shadow(0 0 22px rgba(124,58,237,.9))' }],
    [90, { o: 1 }],
    [100, { t: K(`${18 * d}vw`, `${-8 * d}vh`, 720 * d, .02, 'skewX(0deg)'), o: 0, f: 'brightness(.1) blur(2px) drop-shadow(0 0 30px rgba(124,58,237,0))' }]] });
  fx('k1_hole', 'Чёрная дыра', 900, 'l', Object.assign(hole(1), { burst: 'ring' }), Object.assign(hole(-1), { burst: 'smoke' }));

  /* 10. Лепесток: кружится в 3D и уносится ветром */
  const petal = (pts, f0, f1, o0) => ({ ms: 900, k: pts.map((q, i) => [i * 20, { t: K(q[0], q[1], q[2], q[3], `rotateY(${q[4]}deg)`), e: IO }])
    .concat([[0, { o: 1, f: f0 }], [30, { f: f1 }], [o0, { o: 1 }], [100, { o: 0, f: f1 }]]).sort((a, b) => a[0] - b[0]) });
  fx('k1_petal', 'Лепесток', 340, 'e',
    Object.assign(petal([['0px', '0px', 0, 1, 0], ['8vw', '-5vh', -16, .86, 35], ['18vw', '-11vh', 12, .74, -25], ['30vw', '-19vh', -18, .62, 40], ['44vw', '-28vh', 10, .52, -20], ['60vw', '-38vh', -20, .42, 30]],
      'saturate(1) drop-shadow(0 0 0px rgba(255,140,190,0))', 'saturate(1.15) drop-shadow(0 6px 16px rgba(255,140,190,.7))', 55), { burst: 'heart' }),
    Object.assign(petal([['0px', '0px', 0, 1, 0], ['-5vw', '8vh', 14, .9, -30], ['-2vw', '18vh', -10, .82, 25], ['-12vw', '28vh', 16, .74, -35], ['-8vw', '40vh', -8, .66, 20], ['-20vw', '52vh', 14, .58, -30]],
      'grayscale(0) drop-shadow(0 0 0px rgba(0,0,0,0))', 'grayscale(.7) drop-shadow(0 6px 14px rgba(0,0,0,.2))', 60), { burst: 'smoke' }));

  /* 11. Мяч: замах и бросок по дуге */
  const ballYes = [[0, { t: K('0px', '0px', 0, '1,1'), o: 1, e: OUT }], [14, { t: K('-4vw', '2vh', -10, '.92,.92') }]];
  for (const u of [.2, .4, .6, .8, 1]) ballYes.push([Math.round(14 + 86 * u), { t: K(`${r1(-4 + 118 * u)}vw`, `${r1(2 - 80 * u + 75 * u * u)}vh`, Math.round(-10 + 560 * u), `${r2(.92 - .22 * u)},${r2(.92 - .22 * u)}`) }]);
  ballYes.push([90, { o: 1 }]); ballYes[ballYes.length - 2][1].o = 0;
  fx('k1_ball', 'Мяч', 180, 'r',
    { ms: 760, burst: 'confetti', k: ballYes.sort((a, b) => a[0] - b[0]) },
    { ms: 760, burst: 'smoke', k: [
      [0, { t: K('0px', '0px', 0, '1,1'), o: 1, e: OUT }], [14, { t: K('4vw', '2vh', 10, '.92,.92') }],
      [30, { t: K('-14vw', '-6vh', -120, '.9,.9') }], [45, { t: K('-32vw', '10vh', -260, '.88,.88'), e: 'ease-in' }],
      [58, { t: K('-48vw', '32vh', -360, '1.1,.8'), e: 'ease-out' }], [74, { t: K('-66vw', '16vh', -470, '.86,.9'), e: 'ease-in' }],
      [90, { o: 1 }], [100, { t: K('-110vw', '44vh', -620, '.86,.86'), o: 0 }]] });

  /* 12. Ракета: прогрев, тряска, старт */
  const ign = (fr0, col) => [
    [0, { t: K('0px', '0px', 0, '1,1', '', 1), o: 1, f: `drop-shadow(0 0 0px ${col}0)) brightness(1)`, e: 'ease-in-out' }],
    [5, { t: K('-3px', '2px', 0, '1,1', '', .8), e: 'ease-in-out' }], [10, { t: K('3px', '-1px', 0, '1,1', '', .6), e: 'ease-in-out' }],
    [15, { t: K('-3px', '3px', 0, '1,1', '', .4), e: 'ease-in-out' }], [20, { t: K('3px', '0px', 0, '1,1', '', .2), e: 'ease-in-out' }],
    [25, { t: K('-2px', '2px', 0, '1,1', '', fr0), e: 'ease-in-out' }]];
  fx('k1_rocket', 'Ракета', 560, 'e',
    { ms: 860, burst: 'spark', k: ign(0, 'rgba(255,140,0,').concat([
      [32, { t: K('0px', '8px', 0, '1.04,.94', '', 0), f: 'drop-shadow(0 24px 14px rgba(255,140,0,.95)) brightness(1.08)', e: 'cubic-bezier(.7,0,.85,.35)' }],
      [94, { o: 1 }], [100, { t: K('0px', '-125vh', 0, '.9,1.22', '', 0), o: 0, f: 'drop-shadow(0 70px 24px rgba(255,90,0,.7)) brightness(1.15)' }]]) },
    { ms: 860, burst: 'smoke', k: ign(0, 'rgba(90,90,90,').concat([
      [40, { t: K('-6px', '-50px', -6, '.96,1.06', '', 0), f: 'drop-shadow(0 18px 14px rgba(90,90,90,.8)) brightness(.95)', e: 'ease-out' }],
      [55, { t: K('-10px', '-40px', -18, '1,1', '', 0), e: IN }], [92, { o: 1 }],
      [100, { t: K('-40vw', '115vh', -70, '1,1', '', 0), o: 0, f: 'drop-shadow(0 10px 18px rgba(90,90,90,.4)) brightness(.85)' }]]) });

  /* 13. Страница: перелистывается на петле у края */
  const pg = (x, a, s, h) => `perspective(1100px) translate(${add(DX, x)},${DY}) rotate(${RT}) translateX(${h}%) rotateY(${a}deg) translateX(${-h}%) scale(${s})`;
  const page = (d, hinge) => ({ ms: 720, k: [
    [0, { t: pg('0px', 0, 1, hinge), o: 1, f: 'brightness(1)', e: IO }],
    [30, { t: pg(`${6 * d}px`, 18 * d, 1.02, hinge), f: 'brightness(1.02)', e: 'cubic-bezier(.5,0,.8,.6)' }],
    [80, { o: 1 }],
    [100, { t: pg(`${40 * d}px`, 110 * d, 1.02, hinge), o: 0, f: 'brightness(.6)' }]] });
  fx('k1_page', 'Страница', 280, 'r', Object.assign(page(1, 50), { burst: 'ring' }), Object.assign(page(-1, -50), { burst: 'smoke' }));

  /* 14. Комета: сжимается в огонёк и уносится с хвостом */
  const comet = (d, c1, c2, c3) => {
    const sh = (k, b1, b2, b3) => `brightness(${b1}) drop-shadow(0 0 ${b2}px ${c1}${b3 ? 1 : 0})) drop-shadow(${-60 * k * d}px ${36 * k * d}px ${k ? 20 : 0}px ${c2}${b3 ? .7 : 0})) drop-shadow(${-120 * k * d}px ${72 * k * d}px ${k ? 30 : 0}px ${c3}${b3 ? .45 : 0}))`;
    return { ms: 820, k: [
      [0, { t: K('0px', '0px', 0, 1, '', 1), o: 1, f: sh(0, 1, 0, 0), e: OUT }],
      [30, { t: K(`${2 * d}vw`, `${-2 * d}vh`, 0, .3, '', 0), f: sh(1, 1.7, 40, 1), e: 'cubic-bezier(.5,0,.8,.5)' }],
      [90, { o: 1 }],
      [100, { t: K(`${110 * d}vw`, `${-70 * d}vh`, 0, .22, '', 0), o: 0, f: sh(2.6, 2, 50, 1) }]] };
  };
  fx('k1_comet', 'Комета', 760, 'l',
    Object.assign(comet(1, 'rgba(255,214,120,', 'rgba(255,170,60,', 'rgba(255,120,40,'), { burst: 'star' }),
    Object.assign(comet(-1, 'rgba(160,220,255,', 'rgba(90,170,255,', 'rgba(60,110,255,'), { burst: 'spark' }));

  /* ---------- танцы ----------
     Руки рисуются за головой: выше ~100° (левая) / −100° (правая) кисть прячется за голову,
     поэтому «руки вверх» здесь — это диагональ вверх-в-сторону. */
  /* класс повторён дважды, чтобы правило всегда перебивало общее .actor.dance */
  const ds = (id, part) => `.actor.dance-${id}.dance-${id} .chr-${part}`;
  const ORIG = { head: 'transform-origin:120px 150px', shadow: 'transform-origin:120px 268px' };
  const DCSS = {};
  const dance = (id, parts, kf, rm) => {
    DCSS[id] = Object.entries(parts).map(([p, a]) => `${ds(id, p)}{animation:${a}${ORIG[p] ? ';' + ORIG[p] : ''}}`).join('')
      + kf
      + `@media (prefers-reduced-motion:reduce){${Object.keys(parts).map(p => ds(id, p)).join(',')}{animation:none}${rm || ''}}`;
  };
  const T = (sel, tf, e) => `${sel}{transform:${tf}${e ? ';animation-timing-function:' + e : ''}}`;

  dance('sway', { all: 'k1_sway_b 1.4s ease-in-out infinite', head: 'k1_sway_h 1.4s ease-in-out infinite', 'arm-l': 'k1_sway_l 1.4s ease-in-out infinite', 'arm-r': 'k1_sway_r 1.4s ease-in-out infinite' },
    `@keyframes k1_sway_b{${T('0%,100%', 'rotate(-5deg) translateY(0)')}${T('50%', 'rotate(5deg) translateY(-3px)')}}`
    + `@keyframes k1_sway_h{${T('0%,100%', 'rotate(4deg)')}${T('50%', 'rotate(-4deg)')}}`
    + `@keyframes k1_sway_l{${T('0%,100%', 'rotate(22deg)')}${T('50%', 'rotate(-4deg)')}}`
    + `@keyframes k1_sway_r{${T('0%,100%', 'rotate(4deg)')}${T('50%', 'rotate(-22deg)')}}`);

  const UP = 'cubic-bezier(.25,.7,.45,1)', DOWN = 'cubic-bezier(.55,0,.8,.4)';
  dance('hops', { all: 'k1_hops_b .64s infinite', head: 'k1_hops_h .64s infinite', 'arm-l': 'k1_hops_l .64s infinite', 'arm-r': 'k1_hops_r .64s infinite', shadow: 'k1_hops_s .64s infinite' },
    `@keyframes k1_hops_b{${T('0%', 'translateY(0) scale(1.08,.9)', UP)}${T('12%', 'translateY(0) scale(1,1)', UP)}${T('45%', 'translateY(-36px) scale(.96,1.05)', DOWN)}${T('78%', 'translateY(0) scale(1,1)', UP)}${T('88%,100%', 'translateY(0) scale(1.08,.9)')}}`
    + `@keyframes k1_hops_h{${T('0%,88%,100%', 'translateY(3px)', UP)}${T('45%', 'translateY(-4px)', DOWN)}}`
    + `@keyframes k1_hops_l{${T('0%,88%,100%', 'rotate(14deg)', UP)}${T('45%', 'rotate(100deg)', DOWN)}}`
    + `@keyframes k1_hops_r{${T('0%,88%,100%', 'rotate(-14deg)', UP)}${T('45%', 'rotate(-100deg)', DOWN)}}`
    + `@keyframes k1_hops_s{0%,12%,78%,100%{transform:scale(1);opacity:.13;animation-timing-function:${UP}}45%{transform:scale(.62);opacity:.07;animation-timing-function:${DOWN}}}`);

  dance('wave', { all: 'k1_wave_b 1.4s ease-in-out infinite', head: 'k1_wave_h 1.4s ease-in-out infinite', 'arm-l': 'k1_wave_l 1.4s ease-in-out infinite', 'arm-r': 'k1_wave_r 1.4s ease-in-out infinite' },
    `@keyframes k1_wave_b{${T('0%,100%', 'translateY(0) rotate(-4deg)')}${T('25%,75%', 'translateY(-6px) rotate(0deg)')}${T('50%', 'translateY(0) rotate(4deg)')}}`
    + `@keyframes k1_wave_h{${T('0%,100%', 'rotate(-6deg)')}${T('50%', 'rotate(6deg)')}}`
    + `@keyframes k1_wave_l{${T('0%,100%', 'rotate(92deg)')}${T('8%,92%', 'rotate(64deg)')}${T('16%,84%', 'rotate(92deg)')}${T('32%,68%', 'rotate(16deg)')}}`
    + `@keyframes k1_wave_r{${T('0%,18%,82%,100%', 'rotate(-16deg)')}${T('34%,50%,66%', 'rotate(-92deg)')}${T('42%,58%', 'rotate(-64deg)')}}`);

  dance('twist', { all: 'k1_twist_b .5s ease-in-out infinite alternate', head: 'k1_twist_h .5s ease-in-out infinite alternate', 'arm-l': 'k1_twist_l .5s ease-in-out infinite alternate', 'arm-r': 'k1_twist_r .5s ease-in-out infinite alternate' },
    `@keyframes k1_twist_b{${T('from', 'translateY(3px) rotate(-8deg) scale(.94,1)')}${T('50%', 'translateY(6px) rotate(0deg) scale(1.03,.97)')}${T('to', 'translateY(3px) rotate(8deg) scale(.94,1)')}}`
    + `@keyframes k1_twist_h{${T('from', 'translateX(-4px) rotate(6deg)')}${T('to', 'translateX(4px) rotate(-6deg)')}}`
    + `@keyframes k1_twist_l{${T('from', 'rotate(80deg)')}${T('to', 'rotate(30deg)')}}`
    + `@keyframes k1_twist_r{${T('from', 'rotate(-30deg)')}${T('to', 'rotate(-80deg)')}}`);

  /* робот: 8 жёстких поз, переходы рывками */
  const RL = [0, 55, 55, 100, 100, 55, 55, 0], RR = [0, 0, -55, -55, -100, -100, -55, -55], RH = [0, 0, 6, 6, 0, 0, -6, -6], RB = [[0, 0], [0, 0], [-3, -3], [-3, -3], [0, 0], [0, 0], [-3, 3], [-3, 3]];
  const robo = (name, f) => `@keyframes ${name}{${Array.from({ length: 8 }, (_, i) => T(`${r1(i * 12.5)}%`, f(i))).join('')}${T('100%', f(0))}}`;
  dance('robo', { all: 'k1_robo_b 1.2s steps(1,end) infinite', head: 'k1_robo_h 1.2s steps(1,end) infinite', 'arm-l': 'k1_robo_l 1.2s steps(1,end) infinite', 'arm-r': 'k1_robo_r 1.2s steps(1,end) infinite' },
    robo('k1_robo_b', i => `translateY(${RB[i][0]}px) rotate(${RB[i][1]}deg)`) + robo('k1_robo_h', i => `translateX(${RH[i]}px)`)
    + robo('k1_robo_l', i => `rotate(${RL[i]}deg)`) + robo('k1_robo_r', i => `rotate(${RR[i]}deg)`));

  dance('spin', { all: 'k1_spin_b 1.1s infinite', head: 'k1_spin_h 1.1s ease-in-out infinite', 'arm-l': 'k1_spin_l 1.1s ease-in-out infinite', 'arm-r': 'k1_spin_r 1.1s ease-in-out infinite' },
    `@keyframes k1_spin_b{${T('0%,100%', 'translateY(0) scaleX(1)', 'ease-in')}${T('25%', 'translateY(-12px) scaleX(.04)', 'ease-out')}${T('50%', 'translateY(0) scaleX(-1)', 'ease-in')}${T('75%', 'translateY(-12px) scaleX(.04)', 'ease-out')}}`
    + `@keyframes k1_spin_h{${T('0%,50%,100%', 'translateY(0)')}${T('25%,75%', 'translateY(-3px)')}}`
    + `@keyframes k1_spin_l{${T('0%,50%,100%', 'rotate(58deg)')}${T('25%,75%', 'rotate(80deg)')}}`
    + `@keyframes k1_spin_r{${T('0%,50%,100%', 'rotate(-58deg)')}${T('25%,75%', 'rotate(-80deg)')}}`);

  dance('moon', { all: 'k1_moon_b 1.6s infinite', head: 'k1_moon_h 1.6s ease-in-out infinite', 'arm-l': 'k1_moon_l 1.6s ease-in-out infinite', 'arm-r': 'k1_moon_r 1.6s ease-in-out infinite' },
    `@keyframes k1_moon_b{${T('0%', 'translate(26px,0) rotate(3deg)', 'linear')}${T('15%', 'translate(15px,-4px) rotate(3deg)', 'linear')}${T('30%', 'translate(4px,0) rotate(3deg)', 'linear')}${T('45%', 'translate(-7px,-4px) rotate(3deg)', 'linear')}${T('60%', 'translate(-18px,0) rotate(3deg)', 'cubic-bezier(.3,.7,.4,1)')}${T('70%', 'translate(-26px,-2px) rotate(-2deg)', 'cubic-bezier(.45,0,.3,1)')}${T('100%', 'translate(26px,0) rotate(3deg)')}}`
    + `@keyframes k1_moon_h{${T('0%,30%,60%,100%', 'translateY(0) rotate(-3deg)')}${T('15%,45%', 'translateY(-2px) rotate(3deg)')}${T('70%', 'translateY(0) rotate(0deg)')}}`
    + `@keyframes k1_moon_l{${T('0%,30%,60%,100%', 'rotate(-6deg)')}${T('15%,45%', 'rotate(18deg)')}${T('70%', 'rotate(40deg)')}}`
    + `@keyframes k1_moon_r{${T('0%,30%,60%,100%', 'rotate(-18deg)')}${T('15%,45%', 'rotate(6deg)')}${T('70%', 'rotate(-40deg)')}}`);

  const SNAP = 'cubic-bezier(.5,0,.25,1)';
  dance('disco', { all: 'k1_disco_b 1s infinite', head: 'k1_disco_h 1s infinite', 'arm-l': 'k1_disco_l 1s infinite', 'arm-r': 'k1_disco_r 1s infinite' },
    `@keyframes k1_disco_b{${T('0%,36%,100%', 'translate(5px,0) rotate(3deg)', SNAP)}${T('18%', 'translate(5px,-5px) rotate(3deg)', SNAP)}${T('50%,86%', 'translate(-5px,0) rotate(-3deg)', SNAP)}${T('68%', 'translate(-5px,-5px) rotate(-3deg)', SNAP)}}`
    + `@keyframes k1_disco_h{${T('0%,36%,100%', 'translateY(0) rotate(5deg)', SNAP)}${T('18%', 'translateY(-3px) rotate(5deg)', SNAP)}${T('50%,86%', 'translateY(0) rotate(-5deg)', SNAP)}${T('68%', 'translateY(-3px) rotate(-5deg)', SNAP)}}`
    + `@keyframes k1_disco_l{${T('0%,36%,100%', 'rotate(14deg)', SNAP)}${T('50%,86%', 'rotate(100deg)', SNAP)}}`
    + `@keyframes k1_disco_r{${T('0%,36%,100%', 'rotate(-100deg)', SNAP)}${T('50%,86%', 'rotate(-14deg)', SNAP)}}`);

  dance('flip', { all: 'k1_flip_b 1.5s infinite;transform-origin:120px 160px', 'arm-l': 'k1_flip_l 1.5s infinite', 'arm-r': 'k1_flip_r 1.5s infinite', shadow: 'k1_flip_s 1.5s infinite' },
    `@keyframes k1_flip_b{${T('0%', 'translateY(0) rotate(0deg) scale(1,1)', 'cubic-bezier(.3,.6,.5,1)')}${T('14%', 'translateY(14px) rotate(0deg) scale(1.05,.9)', 'cubic-bezier(.3,.7,.4,1)')}${T('30%', 'translateY(-50px) rotate(-60deg) scale(.97,1.03)', 'linear')}${T('52%', 'translateY(-78px) rotate(-200deg) scale(.95,.95)', 'linear')}${T('72%', 'translateY(-30px) rotate(-340deg) scale(.97,1.03)', 'cubic-bezier(.5,0,.8,.5)')}${T('82%', 'translateY(12px) rotate(-360deg) scale(1.05,.9)', 'cubic-bezier(.2,.7,.3,1)')}${T('92%,100%', 'translateY(0) rotate(-360deg) scale(1,1)')}}`
    + `@keyframes k1_flip_l{${T('0%,92%,100%', 'rotate(10deg)')}${T('14%', 'rotate(-24deg)')}${T('30%', 'rotate(100deg)')}${T('52%', 'rotate(40deg)')}${T('72%', 'rotate(90deg)')}${T('82%', 'rotate(60deg)')}}`
    + `@keyframes k1_flip_r{${T('0%,92%,100%', 'rotate(-10deg)')}${T('14%', 'rotate(24deg)')}${T('30%', 'rotate(-100deg)')}${T('52%', 'rotate(-40deg)')}${T('72%', 'rotate(-90deg)')}${T('82%', 'rotate(-60deg)')}}`
    + '@keyframes k1_flip_s{0%,14%,92%,100%{transform:scale(1);opacity:.13}52%{transform:scale(.55);opacity:.06}82%{transform:scale(1.05);opacity:.14}}');

  /* левитация: плавный подъём (один раз), потом бесконечное парение */
  dance('fly', { all: 'k1_fly_up 1.1s cubic-bezier(.3,.7,.3,1) both,k1_fly_b 1.6s ease-in-out 1.1s infinite', head: 'k1_fly_h 1.6s ease-in-out infinite',
    'arm-l': 'k1_fly_lu .8s cubic-bezier(.3,.7,.3,1) both,k1_fly_l 1.6s ease-in-out .8s infinite', 'arm-r': 'k1_fly_ru .8s cubic-bezier(.3,.7,.3,1) both,k1_fly_r 1.6s ease-in-out .8s infinite',
    shadow: 'k1_fly_su 1.1s cubic-bezier(.3,.7,.3,1) both,k1_fly_s 1.6s ease-in-out 1.1s infinite' },
    `@keyframes k1_fly_up{${T('from', 'translateY(0) rotate(0deg)')}${T('to', 'translateY(-30px) rotate(-2deg)')}}`
    + `@keyframes k1_fly_b{${T('0%,100%', 'translateY(-30px) rotate(-2deg)')}${T('50%', 'translateY(-40px) rotate(2deg)')}}`
    + `@keyframes k1_fly_h{${T('0%,100%', 'rotate(-3deg)')}${T('50%', 'rotate(3deg)')}}`
    + `@keyframes k1_fly_lu{${T('from', 'rotate(0deg)')}${T('to', 'rotate(62deg)')}}@keyframes k1_fly_l{${T('0%,100%', 'rotate(62deg)')}${T('50%', 'rotate(78deg)')}}`
    + `@keyframes k1_fly_ru{${T('from', 'rotate(0deg)')}${T('to', 'rotate(-62deg)')}}@keyframes k1_fly_r{${T('0%,100%', 'rotate(-62deg)')}${T('50%', 'rotate(-78deg)')}}`
    + '@keyframes k1_fly_su{from{transform:scale(1);opacity:.13}to{transform:scale(.62);opacity:.07}}@keyframes k1_fly_s{0%,100%{transform:scale(.62);opacity:.07}50%{transform:scale(.52);opacity:.05}}',
    `${ds('fly', 'all')}{transform:translateY(-24px)}${ds('fly', 'arm-l')}{transform:rotate(62deg)}${ds('fly', 'arm-r')}{transform:rotate(-62deg)}${ds('fly', 'shadow')}{transform:scale(.62);opacity:.07}`);

  for (const d of DANCES) if (DCSS[d.id]) d.css = DCSS[d.id];
})();

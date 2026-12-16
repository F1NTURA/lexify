/* Пакет s1 «Мир»: 42 фона — города стран изучаемых языков и природа */
(() => {
  'use strict';
  const arr = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const rep = (n, f) => arr(n, f).join('');
  const r1 = v => Math.round(v * 10) / 10;
  const rn = (i, k) => { const x = Math.sin(i * 127.1 + (k || 0) * 311.7) * 43758.5453; return x - Math.floor(x); };
  const cloud = (x, y, s, d, c) => `<g class="drift${d ? ' d2' : ''}"><g transform="translate(${x} ${y}) scale(${s})" fill="${c || '#fff'}" opacity=".92"><ellipse rx="30" ry="10"/><ellipse cx="12" cy="-7" rx="17" ry="10"/><ellipse cx="-12" cy="-4" rx="13" ry="8"/></g></g>`;
  const hill = (y, h, c) => `<path d="M0 ${y}q200-${h} 400 0v${220 - y}H0Z" fill="${c}"/>`;
  const sun = (x, y, r, c) => `<circle class="glow" cx="${x}" cy="${y}" r="${r}" fill="${c || '#FFE27A'}"/>`;
  const birds = (pts, c, d) => `<g class="drift${d ? ' d2' : ''}"><path d="${pts.map(p => `M${p[0]} ${p[1]}q4-5 8 0q4-5 8 0`).join('')}" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round"/></g>`;
  const box = (list, c, extra) => `<path d="${list.map(b => `M${b[0]} ${b[1]}h${b[2]}v${b[3]}h-${b[2]}Z`).join('')}" fill="${c}"${extra || ''}/>`;
  const dots = (pts, c, w) => `<path d="${pts.map(p => `M${p[0]} ${p[1]}h.1`).join('')}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  /* падающие листья: каждый лист крутится вокруг себя */
  const LV = 'style="transform-box:fill-box;transform-origin:center"';
  const leaves = (pts, cols) => pts.map((p, i) => `<ellipse class="leaves${i % 2 ? ' d2' : ''}" ${LV} cx="${p[0]}" cy="${p[1]}" rx="4.5" ry="2.4" fill="${cols[i % cols.length]}"/>`).join('');
  /* две группы (вторая с d2), чтобы снег/дождь шёл непрерывно */
  const fallG = (cls, pts, el) => [0, 1].map(k => `<g class="${cls}${k ? ' d2' : ''}">${pts.filter((_, i) => i % 2 === k).map(el).join('')}</g>`).join('');
  const lf = a => `<path d="M0 0C10-12 26-12 38-2 24-6 12-4 0 0Z" transform="rotate(${a})"/>`;
  const palm = (x, y, s, fl) => `<g class="wobble${fl ? ' d2' : ''}"><g transform="translate(${x} ${y}) scale(${fl ? -s : s} ${s})"><path d="M0 0C-2-30 3-52 14-70" fill="none" stroke="#9A6A3C" stroke-width="7" stroke-linecap="round"/><g transform="translate(14 -70)" fill="#3FB56A">${[-50, -12, 24].map(lf).join('')}<g transform="scale(-1 1)">${[-50, -12, 24].map(lf).join('')}</g><circle cx="-3" cy="4" r="4" fill="#7A4A22"/><circle cx="4" cy="5" r="4" fill="#7A4A22"/></g></g></g>`;
  const tree = (x, y, s, a, b) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-4" y="-30" width="8" height="30" fill="#7A4A22"/><circle cy="-44" r="22" fill="${a}"/><circle cx="-14" cy="-32" r="14" fill="${a}"/><circle cx="14" cy="-34" r="15" fill="${b}"/></g>`;
  const dpine = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0-60 20-24H-20ZM0-40 26 4H-26Z" fill="#132A3E"/><path d="M0-60 7-48H-7Z" fill="#DCE8F6"/><rect x="-3" y="4" width="6" height="8" fill="#3A2A20"/></g>`;
  const torii = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-24 0V-58M24 0V-58" stroke="#E2421F" stroke-width="7"/><path d="M-32-44h64M0-44v-12M-38-56h76" stroke="#E2421F" stroke-width="5"/><path d="M-44-68q44 10 88 0l-3 10q-41 2-82 0Z" fill="#2B2B33"/></g>`;
  const maple = (x, y, s, a, b) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0v-34M0-20l-12-10M0-24l10-10" stroke="#5A3A2A" stroke-width="5" stroke-linecap="round"/><circle cy="-48" r="22" fill="${a}"/><circle cx="-18" cy="-34" r="15" fill="${b}"/><circle cx="18" cy="-36" r="16" fill="${a}"/><circle cx="6" cy="-62" r="12" fill="${b}"/></g>`;
  const bal = (x, y, s, a, b, d) => `<g class="${d ? 'floaty' : 'drift d2'}"><g transform="translate(${x} ${y}) scale(${s})"><path d="M-8 20C-20 8-24-2-24-12a24 24 0 0 1 48 0c0 10-4 20-16 32Z" fill="${a}"/><path d="M0-36C-12-24-12 8-4 20h8C12 8 12-24 0-36Z" fill="${b}"/><path d="M-8 20-5 26M8 20 5 26" stroke="#7A5A3E" stroke-width="1.5"/><rect x="-6" y="26" width="12" height="8" rx="2" fill="#8A5A30"/></g></g>`;
  const chim = (x, h, w) => `<path d="M${x - w} 172Q${r1(x - w * .3)} ${r1(172 - h * .5)} ${r1(x - w * .35)} ${172 - h}h${r1(w * .7)}Q${r1(x + w * .3)} ${r1(172 - h * .5)} ${x + w} 172Z" fill="#E6C49A"/><ellipse cx="${x}" cy="${172 - h}" rx="${r1(w * .55)}" ry="${r1(w * .3)}" fill="#B98A62"/><path d="M${x - 3} ${r1(172 - h * .35)}v-7a3 3 0 0 1 6 0v7Z" fill="#7A5A3E"/>`;
  const cry = (x, y, h, w, a, c) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M-${w} 0V-${h - w}L0-${h}L${w}-${h - w}V0Z" fill="${c}"/><path d="M0-${h}L${w}-${h - w}V0H0Z" fill="#fff" opacity=".28"/></g>`;
  const tul = (x, y, c, d) => `<g class="wobble${d ? ' d2' : ''}"><path d="M${x} ${y}v-14" stroke="#3E9A4E" stroke-width="2.5"/><path d="M${x - 5} ${y - 14}v-7l2.5 3 2.5-4 2.5 4 2.5-3v7q-5 5-10 0Z" fill="${c}"/></g>`;
  const PET = rep(24, k => { const a = k * Math.PI / 12, r = k % 2 ? 9 : 19; return (k ? 'L' : 'M') + r1(Math.sin(a) * r) + ' ' + r1(-Math.cos(a) * r); }) + 'Z';
  const sunf = (x, y, s, d) => `<g class="wobble${d ? ' d2' : ''}"><g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0V-58" stroke="#4E9A3E" stroke-width="4"/><path d="M0-26q-16-4-20 6 14 2 20-6ZM0-38q16-6 20 4-14 3-20-4Z" fill="#5DBB63"/><path d="${PET}" transform="translate(0 -62)" fill="#FFC93C" stroke="#FFC93C" stroke-width="3" stroke-linejoin="round"/><circle cy="-62" r="9" fill="#7A4A22"/></g></g>`;
  const corn = (x, y, s, d) => `<g class="wobble${d ? ' d2' : ''}"><g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0V-70" stroke="#6FA83A" stroke-width="4"/><path d="M0-20q-18-2-24 10 12-10 24-6ZM0-36q18-4 24 8-12-8-24-4ZM0-52q-16-4-22 6 10-6 22-2Z" fill="#7FBF4A"/><ellipse cx="5" cy="-42" rx="4" ry="9" fill="#FFD23F"/><path d="M1-36q2-14 10-14-4 6-4 14Z" fill="#8FCB5A"/><path d="M0-70l-4-8M0-70v-10M0-70l4-8" stroke="#E8C66A" stroke-width="2" stroke-linecap="round"/></g></g>`;
  const camel = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}"><ellipse cy="-22" rx="20" ry="9"/><path d="M-12-26q6-16 12-2 6-14 12 2Z"/><path d="M18-24q8-6 10-20l8-2 2 6-6 2q-2 14-10 20Z"/><path d="M-14-16v18M-8-16v18M8-16v18M14-16v18" stroke="${c}" stroke-width="4" stroke-linecap="round"/><circle cx="32" cy="-43" r="1.2" fill="#2B2B33"/></g>`;
  const halo = (id, c, a) => `<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${a}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
  const stars = (n, k, h) => rep(n, i => `<circle class="twinkle${i % 3 ? ' d' + (i % 3 + 1) : ''}" cx="${r1(10 + rn(i, k) * 380)}" cy="${r1(8 + rn(i, k + 1) * h)}" r="${i % 2 ? 1.2 : 1.8}" fill="#fff"/>`);
  const lamp = (x, y, d) => `<g${d ? ' style="animation-delay:-1.1s"' : ''} class="swing"><path d="M${x} ${y}v3" stroke="#120E2A" stroke-width="1.5"/><ellipse cx="${x}" cy="${y + 10}" rx="6" ry="8" fill="#FF453A"/><path d="M${x - 6} ${y + 10}h12" stroke="#B8321F" stroke-width="1.2"/></g>`;

  SCENES.push(
    { id: 's1_farm', name: 'Ферма', price: 90 },
    { id: 's1_sunflowers', name: 'Подсолнухи', price: 110 },
    { id: 's1_tulips', name: 'Тюльпаны', price: 130 },
    { id: 's1_cornfield', name: 'Кукурузное поле', price: 140 },
    { id: 's1_autumn', name: 'Осенний парк', price: 150 },
    { id: 's1_lake', name: 'Озеро с лодкой', price: 170 },
    { id: 's1_provence', name: 'Прованс', price: 200 },
    { id: 's1_bamboo', name: 'Бамбуковый лес', price: 210 },
    { id: 's1_savanna', name: 'Саванна', price: 230 },
    { id: 's1_fog', name: 'Туманный пирс', price: 240 },
    { id: 's1_oasis', name: 'Оазис', price: 250 },
    { id: 's1_rain', name: 'Дождливый город', price: 260 },
    { id: 's1_jungle', name: 'Джунгли', price: 280 },
    { id: 's1_bavaria', name: 'Бавария', price: 290 },
    { id: 's1_terraces', name: 'Рисовые террасы', price: 300 },
    { id: 's1_warsaw', name: 'Варшава', price: 300 },
    { id: 's1_canyon', name: 'Каньон', price: 320 },
    { id: 's1_krakow', name: 'Краков', price: 330 },
    { id: 's1_pyramids', name: 'Пирамиды', price: 340 },
    { id: 's1_madrid', name: 'Мадрид', price: 350 },
    { id: 's1_waterfall', name: 'Водопад', price: 350 },
    { id: 's1_lighthouse', name: 'Маяк', price: 360 },
    { id: 's1_lisbon', name: 'Лиссабон', price: 370 },
    { id: 's1_berlin', name: 'Берлин', price: 380 },
    { id: 's1_london', name: 'Лондон', price: 420 },
    { id: 's1_busan', name: 'Пусан', price: 420 },
    { id: 's1_rome', name: 'Рим', price: 440 },
    { id: 's1_paris', name: 'Париж', price: 460 },
    { id: 's1_barcelona', name: 'Барселона', price: 470 },
    { id: 's1_newyork', name: 'Нью-Йорк', price: 480 },
    { id: 's1_seoul', name: 'Сеул', price: 500 },
    { id: 's1_island', name: 'Тропический остров', price: 500 },
    { id: 's1_kyoto', name: 'Киото', price: 520 },
    { id: 's1_venice', name: 'Венеция', price: 540 },
    { id: 's1_glacier', name: 'Ледник', price: 560 },
    { id: 's1_rio', name: 'Рио-де-Жанейро', price: 580 },
    { id: 's1_istanbul', name: 'Стамбул', price: 600 },
    { id: 's1_fuji', name: 'Гора Фудзи', price: 620 },
    { id: 's1_cappadocia', name: 'Каппадокия', price: 660 },
    { id: 's1_tokyo', name: 'Токио', price: 700 },
    { id: 's1_crystals', name: 'Пещера кристаллов', price: 740 },
    { id: 's1_aurora', name: 'Северное сияние', price: 800 }
  );
  SCENES.sort((a, b) => a.price - b.price);

  Object.assign(SCENE_ART, {
    /* ---------------- города ---------------- */
    s1_london: u => sky(u, '#9CC8EA', '#EEF5FA')
      + `<style>@keyframes ${u}bus{from{transform:translateX(-170px)}to{transform:translateX(480px)}}.${u}bus{animation:${u}bus 12s linear infinite}</style>`
      + cloud(318, 40, 1) + cloud(170, 28, .75, 1)
      + `<g class="spin"><g fill="none" stroke="#B9CCDF"><circle cx="236" cy="104" r="48" stroke-width="3"/><path d="M188 104h96M236 56v96M202 70l68 68M202 138l68-68" stroke-width="1.5"/></g>` + rep(12, i => `<circle cx="${r1(236 + 48 * Math.cos(i * Math.PI / 6))}" cy="${r1(104 + 48 * Math.sin(i * Math.PI / 6))}" r="3.5" fill="#A9BED6"/>`) + `</g><path d="M222 172l14-68 14 68" fill="none" stroke="#A9BED6" stroke-width="5"/>`
      + `<rect y="128" width="84" height="44" fill="#CFAE73"/><path d="${rep(5, i => `M${4 + i * 16} 128v-10l4-6 4 6v10Z`)}" fill="#CFAE73"/><path d="${rep(6, i => `M${10 + i * 12} 138v26`)}" stroke="#B08E56" stroke-width="3"/>`
      + `<rect x="80" y="94" width="30" height="78" fill="#D9B77A"/><path d="M87 100v68M95 100v68M103 100v68" stroke="#B8955A" stroke-width="2"/><rect x="76" y="62" width="38" height="34" rx="2" fill="#E3C38A"/><circle cx="95" cy="79" r="13" fill="#FFFDF5" stroke="#B8955A" stroke-width="2.5"/><path d="M95 79v-8M95 79l6 3" stroke="#2B2B33" stroke-width="2" stroke-linecap="round"/><rect x="80" y="46" width="30" height="16" fill="#D9B77A"/><path d="M87 59v-8M95 59v-8M103 59v-8" stroke="#8C6A44" stroke-width="4" stroke-linecap="round"/><path d="M77 47 95 10l18 37Z" fill="#4F5B6B"/>`
      + `<rect y="168" width="400" height="52" fill="#A3A8B3"/><rect y="166" width="400" height="6" fill="#C9CDD4"/><path d="M0 204h400" stroke="#fff" stroke-width="3" stroke-dasharray="20 16" opacity=".6"/>`
      + `<g class="${u}bus"><g transform="translate(0 182)"><rect x="-30" y="-24" width="60" height="26" rx="4" fill="#D6282E"/><rect x="-30" y="-14" width="60" height="3" fill="#F2E6C8"/><rect x="-26" y="-21" width="9" height="7" fill="#CFE8F7"/><rect x="-13" y="-21" width="9" height="7" fill="#CFE8F7"/><rect x="2" y="-21" width="9" height="7" fill="#CFE8F7"/><rect x="15" y="-21" width="9" height="7" fill="#CFE8F7"/><rect x="-26" y="-7" width="50" height="7" fill="#CFE8F7"/><circle cx="-16" cy="4" r="5" fill="#2B2B33"/><circle cx="18" cy="4" r="5" fill="#2B2B33"/><ellipse cx="32" cy="-2" rx="4" ry="3" fill="#FFF1A8"/></g></g>`
      + `<g transform="translate(34 128)"><rect width="22" height="40" rx="3" fill="#D6282E"/><rect x="-1" y="-3" width="24" height="7" rx="3" fill="#B71F24"/><rect x="4" y="9" width="14" height="22" fill="#F2E6C8"/><path d="M4 16h14M4 23h14M11 9v22" stroke="#D6282E" stroke-width="1.5"/></g>`
      + `<g transform="translate(258 110)"><rect width="84" height="56" rx="9" fill="#E5383B"/><rect y="27" width="84" height="4" fill="#B72A2D"/>` + box([0, 1, 2, 3].map(i => [6 + i * 19.5, 7, 15, 14]).concat([[5, 35, 15, 18]], [0, 1, 2].map(i => [26 + i * 19.5, 35, 15, 12])), '#D6ECF8')
      + `<circle cx="20" cy="57" r="8" fill="#2B2B33"/><circle cx="66" cy="57" r="8" fill="#2B2B33"/><circle cx="20" cy="57" r="3" fill="#9AA0AE"/><circle cx="66" cy="57" r="3" fill="#9AA0AE"/></g>`,

    s1_newyork: u => sky(u, '#7FC3F5', '#FFE3B8')
      + `<style>@keyframes ${u}heli{0%{transform:translate(-60px,0)}100%{transform:translate(470px,-10px)}}.${u}heli{animation:${u}heli 20s linear infinite}</style>`
      + cloud(70, 42, .8) + cloud(330, 30, .9, 1)
      + `<g class="${u}heli"><path d="M40 40q7-7 14 0q7-7 14 0" fill="none" stroke="#5A6B80" stroke-width="2.4" stroke-linecap="round"/></g>`
      + box([[0, 120, 30, 52], [150, 112, 30, 60], [236, 116, 24, 56], [360, 108, 40, 64]], '#AFC3DA')
      + [[0, 104, 40], [40, 124, 42], [136, 100, 38], [174, 122, 36], [210, 92, 40], [250, 116, 26], [312, 98, 44], [356, 126, 44]].map((b, i) => `<rect x="${b[0]}" y="${b[1]}" width="${b[2]}" height="${172 - b[1]}" fill="${i % 2 ? '#7186AB' : '#6A7EA2'}"/><path d="${rep(Math.floor((164 - b[1]) / 12), r => `M${b[0] + 5} ${b[1] + 10 + r * 12}h${b[2] - 10}`)}" stroke="#C9D8EC" stroke-width="3" stroke-dasharray="4 4" opacity=".5"/>`).join('')
      + `<g fill="#5B6B8C"><rect x="82" y="92" width="52" height="80"/><rect x="92" y="68" width="32" height="26"/><rect x="100" y="50" width="16" height="20"/><rect x="105" y="32" width="6" height="20"/></g><path d="M108 32V14" stroke="#5B6B8C" stroke-width="2"/><circle class="blink-slow" cx="108" cy="13" r="2.5" fill="#FF453A"/><path d="${rep(6, i => `M${88 + i * 8} 98v70`)}M100 74v16M108 74v16M116 74v16" stroke="#8EA4C6" stroke-width="2" opacity=".8"/>`
      + `<rect x="276" y="80" width="36" height="92" fill="#5B6B8C"/><path d="${rep(4, i => `M${282 + i * 8} 86v82`)}" stroke="#8EA4C6" stroke-width="2" opacity=".8"/><path d="M280 80c0-18 6-30 14-40 8 10 14 22 14 40Z" fill="#D5DDE8"/><path d="M284 72q10-16 20 0M287 62q7-11 14 0M290 52q4-7 8 0" fill="none" stroke="#8C9AB3" stroke-width="2"/><path d="M294 40V16" stroke="#D5DDE8" stroke-width="2.5"/>`
      + `<rect y="164" width="400" height="8" fill="#B9BEC8"/><rect y="172" width="400" height="48" fill="#4A4F5C"/><path d="M0 200h400" stroke="#FFD60A" stroke-width="3" stroke-dasharray="20 16"/>`
      + `<ellipse cx="322" cy="190" rx="14" ry="4" fill="#33363F"/><g class="steam"><path d="M316 184q-6-8 0-16t0-16M328 184q6-8 0-16" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".55"/></g>`
      + `<g transform="translate(56 150)"><path d="M0 22c0-8 4-11 12-12l10-10h36l12 10c10 1 14 4 14 12v9H0Z" fill="#FFC93C"/><path d="M25 3h13v8H16ZM42 3h14l8 8H42Z" fill="#CFE8F7"/><rect x="31" y="-5" width="16" height="6" rx="2" fill="#fff"/><path d="M3 21h78" stroke="#2B2B33" stroke-width="3" stroke-dasharray="3 3"/><circle cx="18" cy="31" r="7" fill="#2B2B33"/><circle cx="66" cy="31" r="7" fill="#2B2B33"/><circle cx="82" cy="17" r="2.5" fill="#FFF6C2"/></g>`,

    s1_paris: u => sky(u, '#A6D8F2', '#FFE8EF')
      + `<style>@keyframes ${u}bird{0%{transform:translate(430px,0)}100%{transform:translate(-470px,18px)}}.${u}bird{animation:${u}bird 19s linear infinite}</style>`
      + cloud(196, 34, .8) + cloud(356, 62, .6, 1)
      + `<g class="${u}bird" stroke="#6A7488" stroke-width="2" fill="none" stroke-linecap="round"><path d="M40 50q5-6 10 0q5-6 10 0"/><path d="M74 60q4-5 8 0q4-5 8 0"/></g>`
      + `<path d="M248 172c14-30 24-62 30-100l6-58h8l6 58c6 38 16 70 30 100h-17c-7-16-14-26-21-26s-14 10-21 26Z" fill="#7A6352"/><path d="M264 160l24-32 24 32M270 114l18-34 18 34M280 70l8-30 8 30" fill="none" stroke="#A48B76" stroke-width="2"/><g fill="#5E4A3C"><rect x="258" y="116" width="60" height="7" rx="2"/><rect x="272" y="72" width="32" height="5" rx="2"/><rect x="282" y="30" width="12" height="7" rx="2"/></g><circle class="twinkle" cx="288" cy="12" r="3" fill="#FFE27A"/>`
      + `<rect x="18" y="60" width="140" height="112" fill="#F4E4C8"/><path d="M12 62h152l-8-16H20Z" fill="#6E7F99"/>` + rep(4, i => `<rect x="${30 + i * 32}" y="68" width="18" height="24" fill="#8FBCD9" stroke="#fff" stroke-width="2"/>`)
      + `<path d="M24 96h128" stroke="#2B2B33" stroke-width="6" stroke-dasharray="1.5 3"/><path d="M24 99h128" stroke="#2B2B33" stroke-width="1.5"/>`
      + `<path d="M22 106h132v14${'a4.125 4.125 0 0 1-8.25 0'.repeat(16)}Z" fill="#E5383B"/><path d="M30 113h124" stroke="#fff" stroke-width="14" stroke-dasharray="8.25 8.25"/>`
      + `<rect x="28" y="126" width="62" height="46" fill="#6F95B5"/><path d="M36 136l14-6M40 152l24-12" stroke="#fff" stroke-width="2" opacity=".4"/><rect x="108" y="128" width="24" height="44" rx="2" fill="#8A4A3A"/>`
      + `<rect y="172" width="400" height="48" fill="#CDBBA4"/><path d="${rep(5, i => `M${i % 2 * 7} ${180 + i * 8}h400`)}" stroke="#B9A58C" stroke-width="1.5" stroke-dasharray="10 4"/>`
      + `<g fill="#3A3A44"><ellipse cx="66" cy="162" rx="16" ry="4"/><rect x="64.5" y="162" width="3" height="14"/><rect x="58" y="175" width="16" height="3" rx="1.5"/></g><path d="M40 178v-22q0-6 6-6M92 178v-22q0-6-6-6M40 166h10v12M92 166h-10v12" fill="none" stroke="#3A3A44" stroke-width="2.5"/><rect x="62" y="154" width="7" height="7" rx="2" fill="#fff"/><g class="steam"><path d="M65 150q-3-4 0-8" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></g>`,

    s1_provence: u => sky(u, '#8CC8F0', '#FFF1D8')
      + sun(322, 48, 22) + cloud(110, 38, .7) + cloud(220, 24, .5, 1)
      + hill(134, 22, '#B9CC8E')
      + `<rect x="276" y="112" width="48" height="30" fill="#EAD7B5"/><path d="M270 114l30-16 30 16Z" fill="#D97B4A"/><rect x="284" y="120" width="10" height="9" fill="#6C8FB8"/><rect x="304" y="122" width="10" height="20" fill="#6C8FB8"/>`
      + `<g fill="#3E6B3A"><ellipse class="wobble" cx="342" cy="116" rx="7" ry="28"/><ellipse class="wobble d2" cx="358" cy="122" rx="6" ry="22"/><ellipse class="wobble" cx="82" cy="124" rx="6" ry="20"/></g>`
      + `<path d="M0 146q200-8 400 0v74H0Z" fill="#A88EDD"/>`
      + `<path d="${rep(17, i => { const x = -400 + i * 75, t = 200 + (x - 200) * .06; return `M${r1(t - 1)} 146h2L${x + 15} 220h-30Z`; })}" fill="#7A5CC2"/>`
      + `<path d="M197 146h6l46 74H151Z" fill="#E2C79A"/>`
      + `<g class="floaty"><path d="M110 148l-7-6v11ZM110 148l7-6v11Z" fill="#FFD60A"/></g><g class="floaty" style="animation-delay:-1.2s"><path d="M292 160l-6-5v9ZM292 160l6-5v9Z" fill="#fff"/></g>`,

    s1_rome: u => sky(u, '#8FCBF2', '#FFE9C6')
      + cloud(330, 40, .8) + cloud(150, 26, .6, 1)
      + `<path d="M44 172V80q90-16 190-6l12 16-6 12 14 14V172Z" fill="#E2BC88"/><path d="M44 80q90-16 190-6v8q-100-10-190 6Z" fill="#CFA571"/><path d="M44 106h196M44 132h210M44 158h210" stroke="#CFA571" stroke-width="3"/>`
      + `<path d="${[[228, 100, 14], [244, 126, 16], [244, 154, 16]].map(r => { let s = ''; for (let x = 52; x + 10 <= r[0]; x += 18) s += `M${x} ${r[1]}v-${r[2] - 5}a5 5 0 0 1 10 0v${r[2] - 5}Z`; return s; }).join('')}" fill="#9A6E44"/>`
      + `<g fill="#3E6B3A"><ellipse class="wobble" cx="282" cy="134" rx="8" ry="36"/><ellipse class="wobble d2" cx="366" cy="130" rx="8" ry="40"/></g><path d="M322 172v-62M322 122q-10-8-20-12M322 118q10-8 18-10" stroke="#7A5A3A" stroke-width="4" fill="none"/><ellipse cx="320" cy="104" rx="34" ry="12" fill="#4E7A3E"/><ellipse cx="332" cy="98" rx="20" ry="8" fill="#5E8A4A"/>`
      + hill(168, 8, '#B6CF84') + `<path d="M0 184q200-8 400 0v36H0Z" fill="#DCCBA8"/>`
      + `<rect x="62" y="138" width="14" height="38" fill="#EFE3CC"/><path d="M66 140v34M72 140v34" stroke="#D6C6A8" stroke-width="1.5"/><path d="M60 138h18l-3-5-4 3-4-4-3 4Z" fill="#EFE3CC"/><rect x="57" y="174" width="24" height="5" rx="1" fill="#D6C6A8"/>`,

    s1_venice: u => sky(u, '#9AD4F2', '#FFEAD6')
      + cloud(200, 30, .7) + cloud(60, 22, .5, 1)
      + [[0, 54, 44, '#E8A87C'], [44, 74, 40, '#F3D08A'], [84, 62, 36, '#D9857A'], [282, 68, 38, '#F2C6A0'], [320, 52, 44, '#E9B56A'], [364, 64, 36, '#D98C7A']].map(b => `<rect x="${b[0]}" y="${b[1]}" width="${b[2]}" height="${150 - b[1]}" fill="${b[3]}"/><rect x="${b[0] - 2}" y="${b[1] - 4}" width="${b[2] + 4}" height="5" fill="#A8574A"/><path d="${[0, 1].map(r => [0, 1].map(k => `M${r1(b[0] + b[2] * (.28 + .44 * k) - 4)} ${b[1] + 26 + r * 30}v-8a4 4 0 0 1 8 0v8Z`).join('')).join('')}" fill="#4E5A70"/>`).join('')
      + `<rect y="146" width="400" height="28" fill="#3BA8B8"/>`
      + `<path d="M116 152q84-56 168 0h-16q-68-38-136 0Z" fill="#EFE3CC"/><path d="M128 139q72-44 144 0" fill="none" stroke="#D6C6A8" stroke-width="3"/><rect x="180" y="104" width="40" height="18" fill="#EFE3CC"/><path d="M176 106l24-12 24 12Z" fill="#D98C7A"/><path d="M188 122v-9a4 4 0 0 1 8 0v9ZM204 122v-9a4 4 0 0 1 8 0v9Z" fill="#B9A88A"/>`
      + `<g class="waves"><path d="M20 158h40M120 164h50M250 156h30M300 166h44" stroke="#9FE3EA" stroke-width="2" stroke-linecap="round"/></g>`
      + `<g class="floaty"><path d="M234 152q46 18 102-4l6-10q-4 22-26 26h-56q-18 0-26-12Z" fill="#1E1E26"/><path d="M340 140l4-8M344 141l4-7" stroke="#C9CED8" stroke-width="2"/><rect x="270" y="150" width="22" height="7" rx="2" fill="#B72A2D"/><path d="M312 152l16-34" stroke="#7A4A22" stroke-width="2.5"/></g>`
      + `<rect y="170" width="400" height="50" fill="#D8C29E"/><rect y="168" width="400" height="6" fill="#BFA67E"/>`
      + [70, 340].map(x => `<path d="M${x} 170V118" stroke="#fff" stroke-width="6"/><path d="M${x} 170V118" stroke="#3D6FB8" stroke-width="6" stroke-dasharray="8 8"/><circle cx="${x}" cy="116" r="4" fill="#E9B56A"/>`).join(''),

    s1_berlin: u => sky(u, '#8CC3EC', '#ECF5FB')
      + cloud(84, 34, .8) + cloud(220, 54, .6, 1)
      + `<path d="M297 172l1.5-96h5l1.5 96Z" fill="#AEB8C6"/><rect x="299" y="28" width="4" height="28" fill="#AEB8C6"/><circle cx="301" cy="70" r="17" fill="#C9D2DE"/><path d="M284 70h34" stroke="#7D8BA3" stroke-width="4"/><path d="M301 30V12" stroke="#fff" stroke-width="3"/><path d="M301 30V12" stroke="#E5383B" stroke-width="3" stroke-dasharray="4 4"/><circle class="blink-slow" cx="301" cy="11" r="2.5" fill="#FF453A"/>`
      + `<g fill="#E6D6B2"><rect x="54" y="98" width="152" height="12"/><rect x="96" y="84" width="68" height="14"/>${rep(6, i => `<rect x="${60 + i * 27}" y="110" width="10" height="58"/>`)}</g><rect x="50" y="94" width="160" height="5" fill="#D2BF94"/><rect x="54" y="166" width="152" height="6" fill="#D2BF94"/>`
      + `<g fill="#5E8A78"><path d="M114 84v-7l5-6 3 5h16l3-5 5 6v7Z"/><rect x="128.5" y="60" width="3" height="12"/><circle cx="130" cy="58" r="3"/></g>`
      + `<rect y="172" width="400" height="48" fill="#CFC8BA"/><path d="${rep(5, i => `M0 ${180 + i * 9}h400`)}" stroke="#BDB5A6" stroke-width="1.5"/>`
      + `<g class="wobble"><rect x="18" y="130" width="8" height="42" fill="#7A4A22"/><circle cx="22" cy="118" r="22" fill="#5DAF5A"/><circle cx="36" cy="132" r="14" fill="#4E9A4E"/></g>`
      + `<path d="M336 172V112" stroke="#3A3A44" stroke-width="4"/><rect x="327" y="96" width="18" height="34" rx="4" fill="#2B2B33"/><circle cx="336" cy="105" r="5.5" fill="#6A2A2A"/><circle class="pulse" cx="336" cy="121" r="5.5" fill="#30D158"/>`,

    s1_bavaria: u => sky(u, '#7EC8FF', '#E8F6FF')
      + cloud(240, 30, .7) + cloud(70, 24, .55, 1)
      + `<path d="M-10 140 60 72l36 30 64-62 58 66 42-32 72-46 88 96v36H-10Z" fill="#9AACC6"/><path d="M60 72l14 14-6-2-6 6-6-6-8 1ZM160 40l16 18-7-3-6 7-7-7-6 5-8-2ZM332 28l18 20-8-3-7 8-8-8-9 5-17-2Z" fill="#fff"/>`
      + hill(142, 26, '#8FD57A') + hill(166, 14, '#6FC35E')
      + pine(150, 150, .45) + pine(240, 148, .5) + pine(372, 162, .7)
      + `<g transform="translate(48 110)"><rect y="4" width="64" height="54" fill="#FFF8EC"/><path d="M-8 6 32-24 72 6Z" fill="#C2452D"/><path d="M0 22h64M0 40h64M16 4v54M48 4v54M0 4l16 18M64 4 48 22" stroke="#6B4423" stroke-width="3"/><rect x="22" y="26" width="20" height="11" fill="#8FC1E3"/><rect x="24" y="42" width="16" height="16" fill="#6B4423"/><path d="M4 33h8M52 33h8" stroke="#FF5A5F" stroke-width="4" stroke-linecap="round"/></g>`
      + `<g transform="translate(296 100)"><rect x="18" y="22" width="44" height="46" fill="#FFFDF6"/><path d="M14 24l26-16 26 16Z" fill="#C2452D"/><rect width="20" height="68" fill="#FFFDF6"/><path d="M10-34C-4-26-4-16 2-10h16c6-6 6-16-8-24Z" fill="#5C9A6E"/><path d="M10-34v-8" stroke="#E8B53A" stroke-width="2"/><rect x="2" y="-10" width="16" height="10" fill="#EDE6D6"/><circle cx="10" cy="14" r="5" fill="#E8B53A"/><path d="M36 52v-12a4 4 0 0 1 8 0v12Z" fill="#8FC1E3"/></g>`
      + [[26, 196, '#fff'], [44, 206, '#FFD60A'], [354, 200, '#FF7AB6'], [376, 210, '#fff']].map((f, i) => `<g class="wobble${i % 2 ? ' d2' : ''}"><path d="M${f[0]} ${f[1] + 10}v-10" stroke="#4E9A3E" stroke-width="2"/><circle cx="${f[0]}" cy="${f[1]}" r="4" fill="${f[2]}"/></g>`).join(''),

    s1_madrid: u => sky(u, '#6EC1F2', '#FFE6B2')
      + cloud(200, 28, .7) + cloud(130, 48, .45, 1)
      + [70, 330].map(x => `<rect x="${x - 15}" y="56" width="30" height="28" fill="#A84E36"/><path d="M${x - 6} 70v-7a3 3 0 0 1 6 0v7ZM${x + 1} 70v-7a3 3 0 0 1 6 0v7Z" fill="#F4E1C1"/><path d="M${x - 17} 58 ${x} 28l17 30Z" fill="#4A4F5C"/><circle class="twinkle" cx="${x}" cy="26" r="3" fill="#E8B53A"/>`).join('')
      + `<rect y="76" width="400" height="96" fill="#B5583E"/><rect y="70" width="400" height="8" fill="#5A5F6E"/><rect x="150" y="78" width="100" height="70" fill="#CC7A52"/>`
      + `<path d="${rep(13, i => `M${8 + i * 30} 86h14v20h-14ZM${8 + i * 30} 114h14v18h-14Z`)}" fill="#F4E1C1"/><path d="${rep(13, i => `M${5 + i * 30} 106h20M${5 + i * 30} 132h20`)}" stroke="#2B2B33" stroke-width="2"/>`
      + `<path d="${rep(14, i => `M${-6 + i * 30} 172v-16a9 9 0 0 1 18 0v16Z`)}" fill="#6E2E20"/>`
      + `<rect y="172" width="400" height="48" fill="#E6D2AE"/><path d="${rep(4, i => `M0 ${182 + i * 10}h400`)}" stroke="#D4BD94" stroke-width="1.5"/>`
      + `<g transform="translate(322 178)"><rect x="-38" y="-14" width="76" height="14" rx="4" fill="#D5DDE8"/><ellipse cy="-14" rx="38" ry="5" fill="#7FD4FF"/><rect x="-4" y="-44" width="8" height="32" fill="#D5DDE8"/><ellipse cy="-44" rx="16" ry="4" fill="#D5DDE8"/><g class="pulse"><path d="M0-46q-16-16-24 30M0-46q16-16 24 30M0-46v-14" fill="none" stroke="#7FD4FF" stroke-width="3" stroke-linecap="round"/></g></g>`
      + `<g transform="translate(70 180) scale(1.2)"><rect x="-18" y="-8" width="46" height="8" rx="2" fill="#C9BBA6"/><path d="M16-8v-40" stroke="#5A4A30" stroke-width="5"/><circle cx="16" cy="-60" r="18" fill="#3E8A3A"/>${dots([[8, -66], [22, -68], [14, -54], [26, -56], [6, -56], [18, -74]], '#FF453A', 5)}<path d="M-6-8v-10M2-8v-10" stroke="#8A6440" stroke-width="6" stroke-linecap="round"/><ellipse cx="-2" cy="-26" rx="10" ry="13" fill="#8A6440"/><path d="M4-32l9-6" stroke="#8A6440" stroke-width="5" stroke-linecap="round"/><circle cx="-6" cy="-49" r="3.2" fill="#8A6440"/><circle cx="4" cy="-49" r="3.2" fill="#8A6440"/><circle cx="-1" cy="-42" r="8" fill="#8A6440"/><ellipse cx="5" cy="-40" rx="4" ry="3" fill="#B8936A"/><circle cx="1" cy="-44" r="1.2" fill="#2B2B33"/></g>`,

    s1_barcelona: u => sky(u, '#7ECFF7', '#FFF1D6')
      + cloud(180, 32, .7) + cloud(370, 50, .5, 1)
      + [[262, 50, 9], [284, 28, 10], [308, 32, 10], [330, 56, 9]].map((s, i) => `<path d="M${s[0] - s[2]} 172V${s[1] + 34}Q${s[0] - s[2]} ${s[1]} ${s[0]} ${s[1] - 8}Q${s[0] + s[2]} ${s[1]} ${s[0] + s[2]} ${s[1] + 34}V172Z" fill="#D7B98A"/><path d="M${s[0]} ${s[1] + 6}V116" stroke="#A8865A" stroke-width="3" stroke-dasharray="3 5"/><circle class="twinkle${i % 2 ? ' d2' : ''}" cx="${s[0]}" cy="${s[1] - 10}" r="4" fill="${['#FF5A5F', '#FFC93C', '#30B158', '#FF9F0A'][i]}"/>`).join('')
      + `<rect x="244" y="118" width="104" height="54" fill="#C9A878"/><path d="M280 172v-28a16 16 0 0 1 32 0v28Z" fill="#8A6A44"/><path d="M252 130h88" stroke="#B8966A" stroke-width="3"/>`
      + `<path d="M54 172V66q14-10 28-4t28-2 28 4 26-2V172Z" fill="#7CC6D6"/>`
      + rep(18, i => `<circle cx="${r1(60 + rn(i) * 100)}" cy="${r1(80 + rn(i, 1) * 74)}" r="2.6" fill="${['#FFD60A', '#FF7AB6', '#3D7BFF', '#fff', '#30B158'][i % 5]}"/>`)
      + `<path d="M48 76q28-40 60-34t62 32q-30-8-62-8t-60 10Z" fill="#4FA38A"/>${dots([[72, 58], [92, 52], [112, 50], [134, 56]], '#E8789A', 6)}<path d="M64 60V40" stroke="#E8C9A0" stroke-width="7" stroke-linecap="round"/><path d="M58 32h12M64 26v12" stroke="#E8B53A" stroke-width="3"/>`
      + `<path d="${[64, 98, 132].map(x => `M${x} 92h18q-2 9-9 9t-9-9Z`).join('')}" fill="#F2EEE6"/>${dots([64, 98, 132].flatMap(x => [[x + 5.5, 95], [x + 12.5, 95]]), '#4E5A70', 3.5)}`
      + `<path d="${[70, 104, 138].map(x => `M${x} 128v-10a6 6 0 0 1 12 0v10ZM${x} 156v-18a6 8 0 0 1 12 0v18Z`).join('')}" fill="#3E6A7A"/>`
      + `<path d="M0 158${'q10-10 20 0'.repeat(20)}V178H0Z" fill="#FBF7EE"/><path d="M0 160${'q10-10 20 0'.repeat(20)}" fill="none" stroke="#3D7BFF" stroke-width="3"/><path d="M0 167h400" stroke="#FFC93C" stroke-width="3" stroke-dasharray="6 6"/><path d="M3 172h400" stroke="#FF7AB6" stroke-width="3" stroke-dasharray="4 8"/>`
      + `<rect y="176" width="400" height="44" fill="#E8C9A0"/>`,

    s1_lisbon: u => {
      const hy = x => x < 230 ? 84 + 36 * ((230 - x) / 230) ** 2 : 84 + 14 * ((x - 230) / 170) ** 2;
      const cols = ['#F6C64E', '#F08A7A', '#7FB8E0', '#FFFFFF', '#F2A65A', '#9AD0B8'];
      const hs = [];
      for (let r = 0; r < 2; r++) for (let x = -6 + r * 16; x < 400; x += 32) { const y = Math.round(hy(x + 14) + 6 + r * 24); if (y + 26 <= 168) hs.push([x, y]); }
      return sky(u, '#86CDF5', '#FFF0DA') + cloud(60, 34, .7) + cloud(300, 26, .8, 1)
        + `<path d="M0 120Q110 72 230 84T400 98V172H0Z" fill="#E9D8B8"/><path d="M114 88V70h6v4h6v-4h6v4h6v-4h6v4h6v-4h6v18Z" fill="#C9B48E"/>`
        + hs.map((h, i) => `<rect x="${h[0]}" y="${h[1]}" width="28" height="26" fill="${cols[(i * 5) % 6]}"/>`).join('')
        + box(hs.map(h => [h[0] - 1, h[1] - 4, 30, 5]), '#D2663F')
        + box(hs.flatMap(h => [[h[0] + 6, h[1] + 8, 5, 8], [h[0] + 17, h[1] + 8, 5, 8]]), '#5A6A80')
        + birds([[60, 62], [84, 74]], '#5A6A80', 1)
        + `<path d="M0 92 400 86" stroke="#3A3A44" stroke-width="1.5"/><rect y="168" width="400" height="52" fill="#C9BBA6"/><path d="M0 184h400M0 194h400" stroke="#8C8F99" stroke-width="2.5"/>`
        + `<g transform="translate(214 118)"><path d="M40-30 54 0" stroke="#3A3A44" stroke-width="2.5"/><rect x="4" y="-4" width="104" height="8" rx="4" fill="#8C8F99"/><rect y="2" width="112" height="56" rx="9" fill="#FFC93C"/><path d="M0 30V11q0-9 9-9h94q9 0 9 9v19Z" fill="#FFF5DA"/>${box(arr(5, i => [8 + i * 20, 8, 14, 18]), '#CFE8F7')}<rect y="36" width="112" height="3" fill="#E0A21C"/><rect x="92" y="42" width="14" height="8" rx="2" fill="#2B2B33"/><circle cx="24" cy="60" r="7" fill="#2B2B33"/><circle cx="88" cy="60" r="7" fill="#2B2B33"/></g>`;
    },

    s1_rio: u => sky(u, '#5EC6F2', '#FFE7B8')
      + cloud(190, 30, .7) + cloud(340, 22, .5, 1)
      + `<rect y="118" width="400" height="52" fill="#2BA8D6"/><g class="waves"><path d="M30 132h40M140 128h30M200 142h50M300 134h40M90 152h44M260 156h40" stroke="#9FE6F7" stroke-width="2" stroke-linecap="round"/></g>`
      + `<path d="M0 126C30 116 62 84 92 76c14-2 28 30 60 50Z" fill="#4E8A5E"/><path d="M92 74V58M84 62h16" stroke="#FBF7EE" stroke-width="3" stroke-linecap="round"/><circle cx="92" cy="55" r="2.6" fill="#FBF7EE"/>`
      + `<path d="M204 126c4-18 14-28 28-28s22 12 24 28Z" fill="#5E9A6A"/><path d="M244 126c4-30 18-56 44-60s38 30 42 60Z" fill="#4E8A5E"/><path d="M276 74c-10 20-14 34-14 52" stroke="#6FA884" stroke-width="5" fill="none"/><path d="M232 98 288 66" stroke="#2B2B33" stroke-width="1.2"/><g class="floaty"><rect x="256" y="80" width="8" height="7" rx="1.5" fill="#FF5A5F"/></g>`
      + `<path d="M0 166q200-10 400 0v54H0Z" fill="#FFE1A6"/><rect y="186" width="400" height="34" fill="#F7F3EA"/><path d="M0 194${'q10-8 20 0t20 0'.repeat(10)}M0 208${'q10-8 20 0t20 0'.repeat(10)}" fill="none" stroke="#2B2B33" stroke-width="4"/>`
      + palm(56, 184, 1.05) + palm(352, 184, .95, 1),

    s1_warsaw: u => {
      const H = [[0, 38, 98, '#F2C14E'], [38, 34, 108, '#E77E5A'], [72, 40, 92, '#7FB88A'], [112, 36, 102, '#F3E3C1'], [148, 40, 112, '#D9645A'], [188, 34, 96, '#F2A65A'], [222, 38, 106, '#8FB7D9'], [260, 36, 94, '#F2C14E'], [296, 40, 108, '#C96A8A'], [336, 34, 100, '#9AD0B8'], [370, 40, 96, '#E77E5A']];
      return sky(u, '#9CCBF0', '#EEF5FB') + cloud(70, 30, .8) + cloud(250, 22, .6, 1)
        + H.map((h, i) => { const [x, w, hh, c] = h, y = 172 - hh; return `<rect x="${x}" y="${y}" width="${w}" height="${hh}" fill="${c}"/><path d="${i % 3 === 0 ? `M${x} ${y}l${w / 2}-16 ${w / 2} 16Z` : i % 3 === 1 ? `M${x} ${y}q${w / 2}-28 ${w} 0Z` : `M${x + 6} ${y}v-10h${w - 12}v10Z`}" fill="${c}"/>`; }).join('')
        + `<path d="${H.map(h => { const [x, w, hh] = h; let s = ''; for (let yy = 184 - hh; yy < 150; yy += 20) s += `M${r1(x + w * .25 - 3)} ${yy}h6v9h-6ZM${r1(x + w * .75 - 3)} ${yy}h6v9h-6Z`; return s; }).join('')}" fill="#FFF8E6" stroke="#5A4A40" stroke-width="1.2"/>`
        + `<path d="${H.map(h => `M${h[0] + h[1] / 2 - 5} 172v-12a5 5 0 0 1 10 0v12Z`).join('')}" fill="#5A4A40"/>`
        + `<rect y="172" width="400" height="48" fill="#C9BBA6"/><path d="${rep(5, i => `M${i % 2 * 5} ${180 + i * 8}h400`)}" stroke="#B3A48C" stroke-width="2" stroke-dasharray="6 4"/>`
        + `<rect x="318" y="150" width="26" height="22" fill="#B8AFA2"/><rect x="327" y="72" width="8" height="78" fill="#E0CFC4"/><rect x="323" y="68" width="16" height="5" fill="#B8AFA2"/><g fill="#4E7A68"><rect x="327" y="54" width="8" height="14" rx="3"/><circle cx="331" cy="50" r="4"/></g><path d="M335 58l7-14M339 46h6" stroke="#4E7A68" stroke-width="2" stroke-linecap="round"/>`
        + birds([[150, 40], [174, 50]], '#5A6A80', 1);
    },

    s1_krakow: u => sky(u, '#A7D3F5', '#F6EAD8')
      + cloud(80, 36, .8) + cloud(330, 24, .55, 1)
      + `<path d="M140 152q20-40 76-44h110q50 4 74 44Z" fill="#7FB86A"/>`
      + `<rect x="176" y="88" width="156" height="24" fill="#EFD9BA"/><path d="M184 88l10-14h40l10 14ZM262 88l8-12h44l8 12Z" fill="#B5553C"/><rect x="190" y="52" width="20" height="38" fill="#EFD9BA"/><path d="M188 54l12-26 12 26Z" fill="#5C9A80"/>`
      + `<rect x="236" y="70" width="24" height="20" fill="#EFD9BA"/><path d="M236 72a12 12 0 0 1 24 0Z" fill="#E8B53A"/><path d="M248 60v-6" stroke="#E8B53A" stroke-width="2"/><rect x="292" y="58" width="18" height="32" fill="#EFD9BA"/><path d="M290 60c0-12 10-14 11-24 1 10 11 12 11 24Z" fill="#5C9A80"/>`
      + `<path d="${rep(9, i => `M${184 + i * 17} 96h5v8h-5Z`)}M197 64h6v10h-6ZM298 66h6v10h-6Z" fill="#6A5A50"/>`
      + tree(30, 152, .7, '#6FB85A', '#5AA04A') + tree(70, 150, .55, '#6FB85A', '#5AA04A') + tree(108, 152, .65, '#6FB85A', '#5AA04A')
      + `<path d="M0 148q200 8 400 0v26H0Z" fill="#5FA9D6"/><g class="waves"><path d="M40 158h40M170 162h50M290 158h40" stroke="#BDE6FA" stroke-width="2" stroke-linecap="round"/></g>`
      + hill(170, 8, '#9AD07F')
      + `<g transform="translate(70 176)"><ellipse cy="-4" rx="24" ry="6" fill="#9AA0AE"/><path d="M-18-8c-10 0-14-6-12-12" stroke="#4E9A5E" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="-2" cy="-16" rx="15" ry="10" fill="#4E9A5E"/><path d="M6-20q2-16 10-22" stroke="#4E9A5E" stroke-width="8" fill="none" stroke-linecap="round"/><ellipse cx="18" cy="-44" rx="8" ry="6" fill="#4E9A5E"/><circle cx="20" cy="-46" r="1.6" fill="#2B2B33"/><path d="M-6-22-16-38 4-26Z" fill="#3E7A4A"/><g class="flame" style="transform-origin:25px -44px"><path d="M25-44q8-7 16-1-7 7-16 1Z" fill="#FF9F0A"/></g></g>`,

    s1_istanbul: u => sky(u, '#7A5CC2', '#FFDDA6', '<stop offset=".55" stop-color="#FF9E7A"/>')
      + stars(5, 11, 30)
      + `<circle class="glow" cx="200" cy="126" r="36" fill="#FFE7B0" opacity=".85"/>`
      + `<g fill="#4A2F66"><rect x="108" y="120" width="184" height="30"/><ellipse cx="150" cy="122" rx="26" ry="16"/><ellipse cx="250" cy="122" rx="26" ry="16"/><rect x="162" y="104" width="76" height="18"/><path d="M162 106a38 32 0 0 1 76 0ZM114 122a10 9 0 0 1 20 0ZM266 122a10 9 0 0 1 20 0Z"/>`
      + [[94, 60], [128, 74], [272, 74], [306, 60]].map(m => `<rect x="${m[0] - 3}" y="${m[1]}" width="6" height="${150 - m[1]}"/><path d="M${m[0] - 4} ${m[1]}l4-20 4 20Z"/><rect x="${m[0] - 5}" y="${m[1] + 20}" width="10" height="3"/><rect x="${m[0] - 5}" y="${m[1] + 44}" width="10" height="3"/>`).join('') + `</g><path d="M200 74v-8" stroke="#4A2F66" stroke-width="2"/>`
      + `<rect y="148" width="400" height="26" fill="#B5708E"/><g class="waves"><path d="M170 156h60M184 164h32M60 160h50M290 158h40" stroke="#FFD9A0" stroke-width="2.5" stroke-linecap="round" opacity=".7"/></g>`
      + `<g class="floaty"><g transform="translate(30 146)"><path d="M0 6h56l-6 10H6Z" fill="#F4F1EA"/><rect x="10" y="-2" width="34" height="8" rx="2" fill="#F4F1EA"/><path d="M14 2h26" stroke="#4A4F5C" stroke-width="3" stroke-dasharray="4 3"/><rect x="24" y="-10" width="5" height="8" fill="#E5383B"/></g></g>`
      + birds([[62, 70], [90, 84], [316, 78]], '#4A2F66')
      + `<rect y="172" width="400" height="48" fill="#8E6A82"/><rect y="170" width="400" height="5" fill="#6E4B66"/>`,

    s1_cappadocia: u => sky(u, '#8EC5F0', '#FFE3C2', '<stop offset=".6" stop-color="#FFCBB4"/>')
      + `<path d="M0 142q50-26 100-8t110-6 190 4V172H0Z" fill="#EBCDA6"/>`
      + chim(282, 40, 13) + chim(40, 74, 22) + chim(88, 52, 16) + chim(320, 80, 24) + chim(364, 58, 18)
      + bal(120, 64, 1, '#FF5A5F', '#FFD60A', 1) + bal(214, 44, .7, '#3D7BFF', '#fff') + bal(292, 82, .85, '#FF9F0A', '#7C5CFF', 1) + bal(70, 108, .55, '#30B158', '#FFE27A') + bal(346, 40, .6, '#FF7AB6', '#fff', 1) + bal(176, 102, .4, '#7C5CFF', '#FFD60A')
      + `<path d="M0 172q200-8 400 0v48H0Z" fill="#D9B48A"/>`,

    s1_tokyo: u => sky(u, '#14103A', '#3E2A70')
      + stars(8, 3, 50)
      + `<path d="M226 160l16-70 6-56 2-14 2 14 6 56 16 70h-12q-10-20-20 0Z" fill="#FF5A3D"/><rect x="239" y="88" width="22" height="6" fill="#fff"/><rect x="243" y="52" width="14" height="5" fill="#fff"/><path d="M234 150l16-24 16 24M240 120l10-26 10 26" fill="none" stroke="#B8321F" stroke-width="2"/><circle class="blink-slow" cx="250" cy="19" r="2.5" fill="#FF453A"/>`
      + box([[0, 56, 54, 116], [350, 48, 50, 124]], '#251E4A') + box([[54, 84, 46, 88], [298, 72, 52, 100]], '#2E2658')
      + box(arr(14, i => { const b = [[4, 64, 40], [58, 92, 34], [304, 80, 40], [356, 56, 40]][i % 4]; return [b[0] + Math.floor(rn(i, 5) * (b[2] - 8)), b[1] + Math.floor(rn(i, 6) * 80), 6, 6]; }), '#FFE27A', ' opacity=".5"')
      + [[40, 66, '#5EF2FF'], [84, 96, '#FF2D95'], [302, 84, '#FFD60A'], [354, 62, '#FF2D95']].map((s, i) => `<rect class="${i % 2 ? 'flicker' : 'pulse'}" x="${s[0] - 4}" y="${s[1] - 4}" width="22" height="64" rx="6" fill="${s[2]}" fill-opacity=".35"/><rect x="${s[0]}" y="${s[1]}" width="14" height="56" rx="3" fill="${s[2]}"/><path d="${rep(4, k => `M${s[0] + 3} ${s[1] + 9 + k * 13}h8M${s[0] + 7} ${s[1] + 5 + k * 13}v8`)}" stroke="#fff" stroke-width="1.8" opacity=".85"/>`).join('')
      + `<path d="M100 56q100 20 200 0" fill="none" stroke="#120E2A" stroke-width="1.5"/>` + [130, 165, 200, 235, 270].map((x, i) => { const t = (x - 100) / 200; return lamp(x, r1(56 + 40 * t * (1 - t)), i % 2); }).join('')
      + `<rect y="170" width="400" height="50" fill="#221B40"/><path d="M0 172h400" stroke="#4A3F7A" stroke-width="3"/><path d="${rep(9, i => `M${22 + i * 42} 188h26v8h-26Z`)}" fill="#fff" opacity=".3"/><g opacity=".22"><rect x="84" y="176" width="14" height="34" fill="#FF2D95"/><rect x="302" y="176" width="14" height="34" fill="#FFD60A"/></g>`
      + `<g transform="translate(112 124)"><rect width="26" height="48" rx="3" fill="#E9EEF5"/><rect class="pulse d2" x="3" y="4" width="20" height="22" rx="2" fill="#5EF2FF"/><path d="M5 10h16M5 16h16M5 22h16" stroke="#FF2D95" stroke-width="3" stroke-dasharray="3 2"/><rect x="5" y="32" width="10" height="4" fill="#2B2B33"/><rect x="3" y="40" width="20" height="5" fill="#2B2B33"/></g>`,

    s1_kyoto: u => sky(u, '#FFD3B0', '#FFF5E8')
      + cloud(300, 30, .6) + cloud(120, 22, .5, 1)
      + `<path d="M0 120q80-40 160-16t140-20 100 10v80H0Z" fill="#EDC1A6"/>`
      + maple(220, 112, .45, '#FF8A5C', '#FF6A3D') + maple(270, 100, .4, '#FFB35C', '#FF8A5C')
      + `<path d="M0 168q200-10 400 0v52H0Z" fill="#DCC9A6"/><path d="M236 168l82-40h12l-72 40Z" fill="#C9B48A"/>`
      + torii(322, 132, .32) + torii(304, 141, .38) + torii(282, 151, .46) + torii(256, 162, .56)
      + maple(30, 170, 1.15, '#FF5A3D', '#E2421F') + maple(364, 172, 1.2, '#FF8A3D', '#FF5A3D')
      + torii(110, 174, 1.4)
      + leaves([[60, 40], [120, 70], [170, 30], [230, 60], [280, 30], [330, 70], [90, 110], [200, 100], [310, 120], [150, 130]], ['#FF5A3D', '#FF9F0A', '#E2421F']),

    s1_fuji: u => sky(u, '#8ED0F5', '#EAF7FF')
      + cloud(70, 34, .7) + cloud(330, 54, .6, 1)
      + `<path d="M70 152 172 62q28-8 56 0l102 90Z" fill="#6F8FC4"/><path d="M206 60q12 0 22 2l102 90H236Z" fill="#5F7EB3"/>`
      + `<path d="M172 62q28-8 56 0l25 24${rep(8, i => `L${240 - i * 13} ${i % 2 ? 86 : 94}`)}L147 86Z" fill="#fff"/>`
      + `<rect y="148" width="400" height="24" fill="#7FC0E6"/><g class="waves"><path d="M120 156h50M220 162h60M60 164h30M300 158h30" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".6"/></g>`
      + hill(170, 8, '#9BD07F')
      + rep(5, i => { const y = 156 - i * 20, w = 30 - i * 4; return `<rect x="${72 - w + 9}" y="${y}" width="${2 * w - 18}" height="20" fill="#D9442E"/>`; })
      + rep(5, i => { const y = 156 - i * 20, w = 30 - i * 4; return `<path d="M${72 - w} ${y}l6-7h${2 * w - 12}l6 7q-${w}-3-${2 * w} 0Z" fill="#3A2E3A"/>`; }) + `<path d="M72 70V50" stroke="#3A2E3A" stroke-width="2.5"/>`
      + `<path d="M340 172c-2-30 0-46 8-60M344 130c-12-8-22-8-30-16M346 118c10-6 18-6 26-14" fill="none" stroke="#6B4423" stroke-width="6" stroke-linecap="round"/>` + [[314, 108, 16, '#FFB8D4'], [334, 92, 20, '#FF9EC4'], [356, 98, 18, '#FFB8D4'], [374, 110, 14, '#FF9EC4'], [342, 114, 14, '#FFC9DF']].map(c => `<circle cx="${c[0]}" cy="${c[1]}" r="${c[2]}" fill="${c[3]}"/>`).join('')
      + fallG('snowfall', [[150, 40], [200, 80], [250, 30], [300, 110], [360, 60], [180, 130], [120, 96], [280, 64], [230, 120], [330, 20]], p => `<ellipse cx="${p[0]}" cy="${p[1]}" rx="3.5" ry="2.2" fill="#FF9EC4"/>`),

    s1_seoul: u => sky(u, '#9AD0F5', '#F2F8FF')
      + cloud(70, 30, .7) + cloud(320, 24, .6, 1)
      + `<path d="M40 130Q100 50 170 74q40-40 100-10 60-2 110 66Z" fill="#8AA79A"/><path d="M150 84q20-10 40 0M240 70q14-6 30 2" stroke="#A9C2B6" stroke-width="4" fill="none" stroke-linecap="round"/>`
      + `<rect x="104" y="140" width="192" height="14" fill="#D9D0BE"/><rect x="96" y="152" width="208" height="8" fill="#C9BFAA"/><rect x="122" y="104" width="156" height="36" fill="#E9D9A8"/>`
      + `<path d="${rep(6, i => `M${126 + i * 29} 104h7v36h-7Z`)}" fill="#B83A2E"/><rect x="116" y="98" width="168" height="8" fill="#3FA38A"/><path d="M116 102h168" stroke="#E8789A" stroke-width="2" stroke-dasharray="3 5"/>`
      + `<rect x="144" y="70" width="112" height="18" fill="#B83A2E"/><rect x="140" y="66" width="120" height="6" fill="#3FA38A"/>`
      + `<path d="M86 104q14-6 26-18h176q12 12 26 18-114-10-228 0Z" fill="#4A5260"/><path d="M118 72q12-4 22-16h120q10 12 22 16-82-8-164 0Z" fill="#4A5260"/><path d="M138 56h124" stroke="#2E343E" stroke-width="4" stroke-linecap="round"/>`
      + [100, 300].map(x => `<g class="swing"><path d="M${x} 100v6" stroke="#2E343E" stroke-width="1.5"/><rect x="${x - 5}" y="106" width="10" height="14" rx="4" fill="#FF5A5F"/></g>`).join('')
      + `<rect y="148" width="92" height="24" fill="#F2EBDD"/><path d="M-4 150q10-4 14-10h72q4 6 14 10Z" fill="#4A5260"/><rect x="308" y="148" width="92" height="24" fill="#F2EBDD"/><path d="M304 150q10-4 14-10h72q4 6 14 10Z" fill="#4A5260"/>`
      + `<rect y="170" width="400" height="50" fill="#E2D9C6"/><path d="M0 184h400M0 200h400" stroke="#D0C5AE" stroke-width="1.5"/>`,

    s1_busan: u => {
      const cols = ['#7FC6E8', '#FF9EAA', '#FFD66B', '#9AE0C2', '#C9A8F0', '#FFFFFF', '#FFB27A'];
      const hs = [];
      [[100, 300, 70], [50, 360, 89], [20, 400, 108]].forEach((r, k) => { for (let x = r[0] + (k % 2) * 14; x + 24 <= r[1]; x += 30) hs.push([x, r[2]]); });
      return sky(u, '#7ECBF5', '#E9F7FF') + cloud(80, 28, .7) + cloud(300, 20, .5, 1)
        + `<path d="M0 120Q90 52 200 58T400 84V150H0Z" fill="#9AC48A"/>`
        + hs.map((h, i) => `<rect x="${h[0]}" y="${h[1]}" width="24" height="16" fill="${cols[(i * 3) % 7]}"/>`).join('')
        + box(hs.map(h => [h[0] - 1, h[1] - 3, 26, 3]), '#5A7FA0') + box(hs.map(h => [h[0] + 4, h[1] + 5, 5, 5]), '#4E6A8A')
        + `<rect y="136" width="400" height="34" fill="#3FA0D8"/><g class="waves"><path d="M20 150h36M140 158h44M200 146h30M250 162h40" stroke="#BDE6FA" stroke-width="2" stroke-linecap="round"/></g>`
        + box([[300, 128, 18, 10], [318, 128, 18, 10], [336, 128, 18, 10], [309, 118, 18, 10]], '#E5383B') + box([[354, 128, 18, 10], [327, 118, 18, 10]], '#3D7BFF')
        + `<path d="M330 150V84M356 150V84M320 86h70M330 100l26-14M372 86v14" stroke="#FF6A3D" stroke-width="4" fill="none"/><path d="M372 100v12" stroke="#2B2B33" stroke-width="1.5"/>`
        + `<g class="floaty"><path d="M60 146h64l-8 12H68Z" fill="#F4F1EA"/><rect x="74" y="136" width="30" height="10" rx="2" fill="#F4F1EA"/><path d="M78 141h22" stroke="#3D6FB8" stroke-width="3" stroke-dasharray="4 3"/><rect x="96" y="128" width="5" height="8" fill="#E5383B"/></g>`
        + birds([[160, 40], [184, 30], [250, 46]], '#4E6A8A', 1)
        + `<rect y="168" width="400" height="52" fill="#B9BCC4"/><rect y="166" width="400" height="5" fill="#9AA0AE"/><rect x="64" y="172" width="10" height="10" rx="3" fill="#3A3E48"/><rect x="326" y="172" width="10" height="10" rx="3" fill="#3A3E48"/>`;
    },

    /* ---------------- природа ---------------- */
    s1_savanna: u => sky(u, '#FF9A5A', '#FFE6A6', '<stop offset=".5" stop-color="#FFC36E"/>')
      + `<circle class="glow" cx="200" cy="128" r="46" fill="#FFE9A6" opacity=".9"/>`
      + birds([[60, 60], [84, 70], [300, 50]], '#7A3A22', 1)
      + hill(156, 10, '#E2A955')
      + `<path d="M312 170c-2-28-10-48-22-64M311 150c6-20 16-34 30-44" fill="none" stroke="#4A2E1E" stroke-width="6" stroke-linecap="round"/><ellipse cx="312" cy="100" rx="54" ry="12" fill="#4A3A22"/><ellipse cx="298" cy="92" rx="30" ry="9" fill="#4A3A22"/>`
      + `<g fill="#5A3A24"><path d="M80 170v-28M88 170v-28M100 170v-28M108 170v-28M104 138 116 96M75 138q-6 6-6 14" stroke="#5A3A24" stroke-width="4" stroke-linecap="round"/><ellipse cx="94" cy="140" rx="20" ry="10"/><path d="M102 140 114 96h8l-10 44Z"/><ellipse cx="124" cy="95" rx="10" ry="5" transform="rotate(18 124 95)"/><path d="M117 91l-1-7M121 91v-7" stroke="#5A3A24" stroke-width="2" stroke-linecap="round"/></g>`
      + hill(172, 8, '#C9913E')
      + [36, 70, 330, 364].map((x, i) => `<g class="wobble${i % 2 ? ' d2' : ''}"><path d="M${x - 4} 180l-4-16M${x} 180v-18M${x + 4} 180l4-15" stroke="#9A6A2A" stroke-width="2.5" stroke-linecap="round"/></g>`).join(''),

    s1_jungle: u => sky(u, '#6FCB94', '#DDF7D6')
      + `<g fill="#2F8F5B">${[[0, 30, 40], [60, 10, 44], [130, 26, 36], [200, 6, 40], [270, 24, 42], [340, 8, 44], [400, 30, 40]].map(c => `<circle cx="${c[0]}" cy="${c[1]}" r="${c[2]}"/>`).join('')}</g>`
      + `<g fill="#6B4A2E"><rect x="34" y="40" width="16" height="132"/><rect x="346" y="40" width="18" height="132"/><rect x="250" y="50" width="10" height="122" opacity=".4"/></g>`
      + [[120, 76], [180, 58], [292, 84]].map((v, i) => `<g class="swing"${i % 2 ? ' style="animation-delay:-1.1s"' : ''}><path d="M${v[0]} 20q-6 ${v[1] / 2} 4 ${v[1]}" fill="none" stroke="#3A8F4A" stroke-width="3"/>${dots([[v[0] - 3, 40], [v[0] + 1, 60], [v[0] + 4, v[1] + 18]], '#4FB86A', 7)}</g>`).join('')
      + `<path d="M50 96q40-6 76 2" fill="none" stroke="#6B4A2E" stroke-width="5" stroke-linecap="round"/>`
      + `<g transform="translate(96 84)"><path d="M-2 6q-4 18 2 26l4-2q-2-12 2-22Z" fill="#3D7BFF"/><ellipse cy="-4" rx="8" ry="12" fill="#E5383B"/><path d="M-6-4q-4 10 4 16 4-8-4-16Z" fill="#FFD60A"/><circle cx="2" cy="-14" r="6" fill="#E5383B"/><path d="M7-15q6 1 4 7-3-2-4-3Z" fill="#FFC93C"/><circle cx="4" cy="-16" r="1.8" fill="#fff"/><circle cx="4.4" cy="-16" r=".9" fill="#2B2B33"/></g>`
      + `<path d="M0 166q40-22 90-8 50-18 90 4 40-14 90 0 60-20 130 6V180H0Z" fill="#3FA65E"/><path d="M0 172q200-10 400 0v48H0Z" fill="#4E9A3E"/>`
      + [[6, 182, -40, '#2F8F5B'], [24, 186, -80, '#3FA65E'], [30, 186, -12, '#2F8F5B'], [394, 182, -140, '#2F8F5B'], [376, 186, -100, '#3FA65E'], [370, 186, -168, '#2F8F5B']].map(l => `<path d="M0 0q20-26 52-14-22 26-52 14Z" fill="${l[3]}" transform="translate(${l[0]} ${l[1]}) rotate(${l[2]})"/>`).join('')
      + `<g class="floaty"><path d="M270 128l-8-7v13ZM270 128l8-7v13Z" fill="#3D7BFF"/></g><g class="floaty" style="animation-delay:-1.2s"><path d="M150 140l-6-5v10ZM150 140l6-5v10Z" fill="#FF9F0A"/></g>`,

    s1_oasis: u => sky(u, '#7FD0F5', '#FFF1C9')
      + sun(322, 46, 22) + cloud(160, 30, .6, 1)
      + `<path d="M0 140Q80 112 170 136T400 126V220H0Z" fill="#F2C77A"/>`
      + camel(254, 148, .32, '#A8683A') + camel(280, 147, .3, '#A8683A')
      + `<path d="M0 168Q120 152 230 166T400 160V220H0Z" fill="#E9B566"/>`
      + `<ellipse cx="96" cy="176" rx="54" ry="10" fill="#4FB8D8"/><g class="waves"><path d="M70 176h22M104 179h18" stroke="#BDEBFA" stroke-width="2" stroke-linecap="round"/></g>`
      + `<path d="M44 176l-3-8M48 176v-9M150 176l3-8M146 176v-9" stroke="#7FBF5A" stroke-width="2.5" stroke-linecap="round"/>`
      + palm(58, 172, 1) + palm(134, 170, .8, 1) + palm(334, 164, .9),

    s1_pyramids: u => sky(u, '#8FD3F5', '#FFE9B8')
      + sun(334, 44, 20) + cloud(90, 34, .6) + birds([[250, 50], [272, 60]], '#8A6A44', 1)
      + `<path d="M262 160l58-64 58 64Z" fill="#E9C27A"/><path d="M320 96l58 64h-34Z" fill="#C99A52"/>`
      + `<path d="M130 160l90-98 90 98Z" fill="#EDC983"/><path d="M220 62l90 98h-52Z" fill="#C99A52"/><path d="M152 136h136M172 114h96M192 92h56" stroke="#D4AA62" stroke-width="1.5" opacity=".7"/>`
      + `<path d="M40 160l42-46 42 46Z" fill="#E9C27A"/><path d="M82 114l42 46h-22Z" fill="#C99A52"/>`
      + hill(162, 8, '#F0CB84') + hill(178, 6, '#E6B86A')
      + camel(72, 172, 1, '#B8783E'),

    s1_aurora: u => sky(u, '#08152F', '#1E3A5F')
      + stars(14, 7, 80)
      + `<g fill="none" stroke-linecap="round"><path class="pulse" d="M-10 92C80 42 160 112 240 62S360 40 410 80" stroke="#5EF2A0" stroke-width="26" stroke-opacity=".3"/><path class="pulse d2" d="M-10 64C90 24 180 74 260 34S370 24 410 44" stroke="#B57CFF" stroke-width="18" stroke-opacity=".28"/><path d="M-10 92C80 42 160 112 240 62S360 40 410 80" stroke="#9CFFD0" stroke-width="4" stroke-opacity=".7"/></g>`
      + `<path class="shoot" d="M340 22l-14 6" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`
      + `<path d="M0 150 60 112l50 28 60-40 70 46 60-42 60 32 40-16v52H0Z" fill="#1A2B48"/><path d="M170 100l14 10-8 2-6-4-6 4-6-2ZM300 104l12 8-6 2-6-4-6 4-6-2Z" fill="#DCE8F6" opacity=".8"/>`
      + hill(170, 10, '#DCE8F6')
      + dpine(300, 170, .6) + dpine(334, 168, .9) + dpine(366, 172, 1.1) + dpine(20, 172, 1)
      + `<g transform="translate(56 140)"><rect y="8" width="50" height="28" fill="#7A4A2E"/><path d="M-6 10 25-12 56 10Z" fill="#DCE8F6"/><rect class="flicker" x="10" y="16" width="12" height="10" fill="#FFD27A"/><rect x="30" y="18" width="10" height="18" fill="#4A2E1E"/><rect x="36" y="-8" width="6" height="10" fill="#5A3A2A"/></g><g class="steam"><path d="M95 128q-4-6 0-12t0-12" fill="none" stroke="#C9D6E6" stroke-width="3" stroke-linecap="round" opacity=".6"/></g>`,

    s1_waterfall: u => sky(u, '#9FDCF5', '#E6FAFF')
      + cloud(300, 30, .7) + cloud(220, 18, .5, 1)
      + `<path d="M-10 160V48q40-10 80-4l26 6v110Z" fill="#6F8A7A"/><path d="M160 160V50l40-8q60-6 110 4 50 2 100 14v100Z" fill="#7A9585"/><path d="M-10 52q40-12 80-6l26 6M160 52l40-8q60-8 110 2 50 2 100 14" stroke="#5FB06A" stroke-width="10" fill="none" stroke-linecap="round"/>`
      + `<rect x="96" y="46" width="64" height="112" fill="#BFE8FA"/><clipPath id="${u}w"><rect x="96" y="46" width="64" height="112"/></clipPath><g clip-path="url(#${u}w)" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".85">${fallG('rain', [[104, 60], [114, 90], [124, 70], [134, 110], [144, 64], [152, 96], [108, 120], [128, 134], [146, 130], [118, 52], [138, 84], [110, 100]], p => `<path d="M${p[0]} ${p[1]}v16"/>`)}</g>`
      + `<g fill="none" opacity=".35" stroke-width="5">${['#FF5A5F', '#FFC93C', '#30D158', '#3D7BFF'].map((c, i) => { const r = 70 - i * 5; return `<path d="M${200 - r} 160a${r} ${r} 0 0 1 ${2 * r} 0" stroke="${c}"/>`; }).join('')}</g>`
      + `<ellipse cx="160" cy="164" rx="130" ry="14" fill="#5BBDE6"/><ellipse cx="128" cy="158" rx="38" ry="6" fill="#fff"/><g class="bubbles" fill="#fff" opacity=".8"><circle cx="110" cy="154" r="6"/><circle cx="130" cy="150" r="8"/><circle cx="148" cy="154" r="6"/></g>`
      + hill(174, 8, '#7CC46A') + `<g fill="#8C9AA6"><ellipse cx="40" cy="176" rx="24" ry="10"/><ellipse cx="352" cy="178" rx="30" ry="11"/></g>`,

    s1_lake: u => sky(u, '#8ED1F7', '#E9F8FF')
      + cloud(90, 34, .8) + cloud(290, 24, .6, 1)
      + `<path d="M0 124 70 70l40 30 60-52 70 64 50-38 60 40 50-20v30H0Z" fill="#9AB0CC"/><path d="M70 70l10 8-5 1-5-3-5 3-6-1ZM170 48l12 11-6 1-6-4-6 4-6-1ZM290 74l12 8-6 1-6-3-5 3-6-1Z" fill="#fff"/>`
      + `<path d="${rep(25, i => `M${i * 16} 124l8-${12 + (i * 7) % 9} 8 ${12 + (i * 7) % 9}Z`)}" fill="#3E7A5A"/>`
      + `<rect y="122" width="400" height="50" fill="#4FAFD8"/><rect y="122" width="400" height="8" fill="#3E7A5A" opacity=".25"/><g class="waves"><path d="M40 140h40M150 136h36M220 150h50M100 158h40M330 160h40" stroke="#BDE6FA" stroke-width="2" stroke-linecap="round"/></g>`
      + `<g class="floaty"><path d="M262 144h60l-8 10h-44Z" fill="#C0643C"/><path d="M270 144h44" stroke="#8A4A2A" stroke-width="2"/><path d="M276 140l-14 14M308 140l14 14" stroke="#8A5A3A" stroke-width="2.5" stroke-linecap="round"/></g>`
      + `<rect y="150" width="120" height="7" fill="#A8784A"/><path d="M10 157v14M40 157v14M70 157v14M100 157v14" stroke="#7A5A3A" stroke-width="4"/>`
      + hill(170, 8, '#7ED07A')
      + [[30, 0], [44, 1], [354, 0], [368, 1]].map(r => `<g class="wobble${r[1] ? ' d2' : ''}"><path d="M${r[0]} 184v-24" stroke="#4E9A3E" stroke-width="2"/><rect x="${r[0] - 2.5}" y="156" width="5" height="12" rx="2.5" fill="#7A4A22"/></g>`).join(''),

    s1_farm: u => sky(u, '#8FD3FF', '#E3F6FF')
      + `<style>@keyframes ${u}trac{from{transform:translateX(-170px)}to{transform:translateX(480px)}}.${u}trac{animation:${u}trac 17s linear infinite}</style>`
      + sun(334, 42, 20) + cloud(200, 34, .8) + cloud(90, 24, .55, 1)
      + hill(140, 20, '#B5DE7A') + `<path d="M180 136q100-8 220 2M190 146q100-6 210 2" stroke="#9CCB62" stroke-width="3" fill="none"/>`
      + `<g class="${u}trac"><g transform="translate(0 150) scale(.7)"><rect x="-16" y="-14" width="30" height="12" rx="2" fill="#2E9E4F"/><rect x="6" y="-24" width="14" height="12" rx="2" fill="#2E9E4F"/><rect x="9" y="-21" width="8" height="6" fill="#CFE8F7"/><circle cx="-10" cy="2" r="7" fill="#2B2B33"/><circle cx="-10" cy="2" r="3" fill="#8C96A8"/><circle cx="14" cy="4" r="11" fill="#2B2B33"/><circle cx="14" cy="4" r="5" fill="#8C96A8"/></g></g>`
      + `<rect x="50" y="108" width="82" height="62" fill="#D9443A"/><path d="M44 110 60 84l31-12 31 12 16 26Z" fill="#8E2B24"/><path d="M44 110 60 84l31-12 31 12 16 26" fill="none" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><rect x="83" y="90" width="16" height="14" fill="#F4E1A8" stroke="#fff" stroke-width="2"/><rect x="72" y="132" width="38" height="38" fill="#B8322A" stroke="#fff" stroke-width="3"/><path d="M72 132l38 38M110 132l-38 38" stroke="#fff" stroke-width="3"/>`
      + `<rect x="138" y="86" width="24" height="84" fill="#C9CED8"/><path d="M138 86a12 12 0 0 1 24 0Z" fill="#8C9AB3"/><path d="M138 110h24M138 134h24M138 158h24" stroke="#AEB4C2" stroke-width="2"/>`
      + `<path d="M290 170l10-70 10 70M293 148h14M296 124h8" fill="none" stroke="#8C9AB3" stroke-width="3"/><path d="M300 94h22l6-6v12l-6-6" fill="#AEB4C2" stroke="#AEB4C2" stroke-width="2"/><g class="spin"><circle cx="300" cy="94" r="18" fill="none" stroke="#AEB4C2" stroke-width="2"/><path d="${rep(8, i => `M300 94l${r1(18 * Math.cos(i * Math.PI / 4))} ${r1(18 * Math.sin(i * Math.PI / 4))}`)}" stroke="#E5383B" stroke-width="4"/><circle cx="300" cy="94" r="3" fill="#6F7C92"/></g>`
      + hill(170, 8, '#7ED06A')
      + `<path d="${rep(10, i => `M${186 + i * 22} 178v-24`)}" stroke="#F2EEE6" stroke-width="5"/><path d="M180 160h220M180 170h220" stroke="#F2EEE6" stroke-width="3"/>`
      + [[336, 180], [362, 184]].map(b => `<circle cx="${b[0]}" cy="${b[1]}" r="13" fill="#F2CD6B"/><path d="M${b[0]} ${b[1]}m-8 0a8 8 0 1 0 8-8a5 5 0 1 0 0 10" fill="none" stroke="#D9A845" stroke-width="2"/>`).join('')
      + `<g transform="translate(282 190)"><ellipse rx="9" ry="7" fill="#fff"/><circle cx="7" cy="-7" r="5" fill="#fff"/><path d="M6-12l2-3 2 3 2-2" stroke="#E5383B" stroke-width="2" fill="none"/><path d="M12-7l4 1-4 2Z" fill="#FFA62B"/><circle cx="8" cy="-8" r="1" fill="#2B2B33"/><path d="M-9-2l-5-5 1 7Z" fill="#fff"/><path d="M-2 7v5M3 7v5" stroke="#FFA62B" stroke-width="1.5"/></g>`,

    s1_terraces: u => sky(u, '#BFE6F2', '#F2FAF6')
      + cloud(320, 26, .6)
      + `<path d="M0 90Q100 36 200 66T400 56V220H0Z" fill="#A8C9B8"/>`
      + rep(8, i => { const y = 74 + i * 14; return `<path d="M0 ${y + 6}Q100 ${y - 10} 200 ${y}T400 ${y - 4}V220H0Z" fill="${i % 2 ? '#7BC35C' : '#8ED06C'}"/><path d="M0 ${y + 6}Q100 ${y - 10} 200 ${y}T400 ${y - 4}" fill="none" stroke="#D8F6E4" stroke-width="2"/>`; })
      + `<g transform="translate(318 86)"><path d="M0 10h28v12H0Z" fill="#B58A5A"/><path d="M-6 12 14-4l20 16Z" fill="#D9B55A"/><path d="M3 22v8M25 22v8" stroke="#7A5A3A" stroke-width="2.5"/></g>`
      + `<g class="drift" fill="#fff" opacity=".55"><ellipse cx="80" cy="96" rx="70" ry="8"/><ellipse cx="300" cy="80" rx="60" ry="7"/></g><g class="drift d2" fill="#fff" opacity=".45"><ellipse cx="200" cy="120" rx="80" ry="7"/></g>`
      + birds([[120, 50], [140, 58]], '#fff', 1),

    s1_canyon: u => sky(u, '#7EC8F5', '#FFE0B0')
      + sun(330, 40, 18) + cloud(190, 30, .6, 1) + birds([[150, 50]], '#6B3A22')
      + `<path d="M120 172V112h20l6-8h40l6 8h24l4 10h20l6-6h30V172Z" fill="#EBA57E"/>`
      + `<path d="M0 172V66h86l8 12h10l12 94Z" fill="#D2693A"/><path d="M0 88h96M0 108h100M0 128h104M0 150h108" stroke="#B8542C" stroke-width="4"/>`
      + `<path d="M286 172l10-108h78l10 14h16V172Z" fill="#C65E34"/><path d="M294 86h106M292 108h108M290 130h110M288 152h112" stroke="#A84C28" stroke-width="4"/>`
      + hill(170, 8, '#D98A4A') + `<path d="M0 186q200-6 400 0v34H0Z" fill="#C97A3E"/>`
      + `<g stroke="#4E9A5E" stroke-linecap="round" fill="none"><path d="M72 182V132" stroke-width="12"/><path d="M72 160h-10v-14M72 150h10v-16" stroke-width="7"/></g>`
      + `<g class="spin"><circle cx="300" cy="182" r="9" fill="none" stroke="#A8784A" stroke-width="2"/><path d="M292 178l16 8M294 188l12-14M300 173v18" stroke="#A8784A" stroke-width="1.5"/></g>`,

    s1_autumn: u => sky(u, '#BFE3F5', '#FFF2DE')
      + cloud(200, 30, .7) + cloud(320, 46, .5, 1)
      + rep(9, i => `<circle cx="${20 + i * 46}" cy="${126 + (i % 2) * 6}" r="${20 + (i % 3) * 3}" fill="${['#F2B45A', '#E8804A', '#F2CF6A'][i % 3]}"/>`)
      + hill(146, 10, '#D9B45A') + `<path d="M184 146h32l40 74H144Z" fill="#E8D2A8"/>`
      + maple(54, 176, 1.3, '#FF8A3D', '#E8602E') + maple(350, 178, 1.35, '#FFC24A', '#FF8A3D')
      + `<circle class="glow" cx="112" cy="104" r="10" fill="#FFE9A6" fill-opacity=".7"/><path d="M112 176V104" stroke="#2E3A4A" stroke-width="4"/><path d="M104 106h16l-3-10h-10Z" fill="#2E3A4A"/>`
      + `<g stroke="#3E5A4A" stroke-width="3"><path d="M274 178v-14M326 178v-14M276 164l-4-20M324 164l4-20"/></g><path d="M268 162h64M270 152h60M270 145h60" stroke="#B5753C" stroke-width="5" stroke-linecap="round"/>`
      + dots(arr(14, i => [r1(rn(i, 5) * 400), r1(176 + rn(i, 6) * 40)]), '#E8804A', 6)
      + leaves([[40, 30], [100, 70], [160, 40], [230, 80], [290, 30], [350, 80], [80, 120], [190, 110], [310, 120], [140, 20]], ['#FF8A3D', '#FFC24A', '#E8602E']),

    s1_tulips: u => sky(u, '#9AD8FF', '#EAF8FF')
      + cloud(90, 32, .8) + cloud(240, 22, .55, 1)
      + hill(132, 10, '#A8D88A')
      + [[134, 6, '#FF4F5E'], [140, 4, '#5DBB63'], [144, 7, '#FFD23F'], [151, 4, '#5DBB63'], [155, 9, '#FF8FC0'], [164, 4, '#5DBB63'], [168, 11, '#B57CFF'], [179, 5, '#5DBB63'], [184, 36, '#6FC35E']].map(b => `<rect y="${b[0]}" width="400" height="${b[1]}" fill="${b[2]}"/>`).join('')
      + `<path d="M0 147h400" stroke="#F2B800" stroke-width="3" stroke-dasharray="3 3" stroke-linecap="round"/><path d="M0 159h400" stroke="#FF6FAE" stroke-width="4" stroke-dasharray="3 4" stroke-linecap="round"/><path d="M0 173h400" stroke="#9A5CE0" stroke-width="5" stroke-dasharray="3 5" stroke-linecap="round"/>`
      + `<path d="M302 156l8-58h20l8 58Z" fill="#8C5A3C"/><path d="M306 100q14-16 28 0Z" fill="#5A3A2A"/><path d="M314 156v-14a6 6 0 0 1 12 0v14Z" fill="#5A3A2A"/><rect x="315" y="116" width="10" height="10" fill="#FFE9A6"/>`
      + `<g class="spin"><g transform="translate(320 98)"><g fill="#F4F1EA" stroke="#8C6A4A" stroke-width="1.5">${rep(4, i => `<rect x="-6" y="-50" width="12" height="44" transform="rotate(${45 + i * 90})"/>`)}</g><circle r="4" fill="#5A3A2A"/></g></g>`
      + [[30, 200, '#FF4F5E'], [42, 206, '#FFD23F'], [56, 198, '#FF4F5E'], [68, 208, '#FF8FC0'], [84, 202, '#FFD23F'], [316, 202, '#B57CFF'], [330, 208, '#FF4F5E'], [344, 198, '#FF8FC0'], [358, 206, '#FFD23F'], [372, 200, '#B57CFF']].map((t, i) => tul(t[0], t[1], t[2], i % 2)).join(''),

    s1_rain: u => sky(u, '#6E7D93', '#B8C3D1')
      + box([[150, 104, 44, 68], [204, 90, 40, 82], [250, 112, 36, 60]], '#7A879C')
      + box([[10, 70, 50, 102], [70, 92, 40, 80], [290, 80, 46, 92], [346, 60, 54, 112]], '#56637A')
      + box([[18, 80, 8, 10], [36, 96, 8, 10], [80, 104, 8, 10], [94, 124, 8, 10], [300, 92, 8, 10], [318, 112, 8, 10], [356, 72, 8, 10], [378, 96, 8, 10], [160, 114, 6, 8], [214, 100, 6, 8], [262, 122, 6, 8]], '#FFE7A0', ' opacity=".8"')
      + `<rect x="18" y="140" width="34" height="30" fill="#FFD27A"/><path d="M14 140h42l-4-8H18Z" fill="#3D6FB8"/>`
      + cloud(80, 26, 1, 0, '#5E6B80') + cloud(300, 20, 1.1, 1, '#5E6B80')
      + `<rect y="170" width="400" height="50" fill="#4A5466"/><g fill="#7D8CA3"><ellipse cx="120" cy="196" rx="34" ry="5"/><ellipse cx="300" cy="206" rx="40" ry="5"/></g><rect x="30" y="176" width="16" height="24" fill="#FFD27A" opacity=".25"/>`
      + `<ellipse class="pulse" cx="120" cy="196" rx="12" ry="2.5" fill="none" stroke="#C5D0DE"/><ellipse class="pulse d2" cx="304" cy="206" rx="14" ry="2.5" fill="none" stroke="#C5D0DE"/>`
      + `<circle class="glow" cx="300" cy="118" r="14" fill="#FFE9A6" fill-opacity=".5"/><path d="M300 172V118" stroke="#2E3A4A" stroke-width="4"/><path d="M292 120h16l-3-10h-10Z" fill="#2E3A4A"/>`
      + `<g stroke="#DDE6F2" stroke-width="1.6" stroke-linecap="round" opacity=".75">${fallG('rain', arr(28, i => [Math.floor(rn(i, 21) * 400), Math.floor(30 + rn(i, 22) * 140)]), p => `<path d="M${p[0]} ${p[1]}l-2 8"/>`)}</g>`,

    s1_fog: u => sky(u, '#B9C6D2', '#EEF2F5')
      + `<rect y="118" width="400" height="102" fill="#9DAFBF"/><g class="waves"><path d="M20 140h50M300 134h40M30 170h40M330 176h50M10 204h40M354 200h40" stroke="#B9C8D6" stroke-width="2" stroke-linecap="round"/></g>`
      + `<path d="M290 112h50l-6 8h-40ZM304 104h20v8h-20Z" fill="#A9B6C3"/>`
      + `<path d="M194 120h12l130 100H64Z" fill="#8C6E58"/><path d="${rep(9, i => { const t = (i + 1) / 10, y = 120 + 100 * t * t, w = 6 + (y - 120) * 1.3; return `M${r1(200 - w)} ${r1(y)}h${r1(2 * w)}`; })}" stroke="#6E5444" stroke-width="1.5"/>`
      + `<path d="M192 112 62 172M208 112l130 60" stroke="#6E5444" stroke-width="2.5"/>` + [.15, .35, .6, .95].map(t => { const y = 120 + 100 * t, h = 8 + 40 * t, w = r1(2 + 4 * t); return `<rect x="${r1(192 - 130 * t - w / 2)}" y="${r1(y - h)}" width="${w}" height="${r1(h)}" fill="#5E4638"/><rect x="${r1(208 + 130 * t - w / 2)}" y="${r1(y - h)}" width="${w}" height="${r1(h)}" fill="#5E4638"/>`; }).join('')
      + [[68, 170], [332, 170]].map(p => `<circle class="glow" cx="${p[0]}" cy="${p[1] - 6}" r="12" fill="#FFE9A6" fill-opacity=".55"/><rect x="${p[0] - 4}" y="${p[1] - 12}" width="8" height="10" rx="2" fill="#FFE9A6" stroke="#3A3A44" stroke-width="2"/>`).join('')
      + `<g transform="translate(286 144)"><ellipse rx="7" ry="4" fill="#fff"/><circle cx="6" cy="-4" r="3" fill="#fff"/><path d="M9-4l4 1-4 1Z" fill="#FFA62B"/><path d="M-6-1l-6-2 2 4Z" fill="#7D8794"/></g>`
      + `<g class="drift" fill="#fff" opacity=".55"><ellipse cx="120" cy="118" rx="120" ry="14"/><ellipse cx="320" cy="126" rx="90" ry="10"/></g><g class="drift d2" fill="#fff" opacity=".3"><ellipse cx="220" cy="152" rx="140" ry="10"/><ellipse cx="50" cy="186" rx="80" ry="8"/><ellipse cx="360" cy="190" rx="70" ry="7"/></g>`,

    s1_lighthouse: u => sky(u, '#7FC6F2', '#E6F6FF')
      + cloud(110, 34, .8) + cloud(220, 22, .5, 1)
      + `<rect y="120" width="400" height="54" fill="#3D9BD6"/><g class="waves"><path d="M20 134h40M130 140h50M210 130h40M60 156h50M180 160h40" stroke="#BDE6FA" stroke-width="2" stroke-linecap="round"/></g>`
      + `<path class="pulse" d="M300 56 150 34v46Z" fill="#FFF6C2" fill-opacity=".55"/>`
      + (() => { const hw = y => 10 + 6 * (y - 70) / 90; return `<path d="M284 160l6-90h20l6 90Z" fill="#fff"/><path d="${rep(3, i => { const a = 84 + i * 32, b = Math.min(a + 16, 160); return `M${r1(300 - hw(a))} ${a}H${r1(300 + hw(a))}L${r1(300 + hw(b))} ${b}H${r1(300 - hw(b))}Z`; })}" fill="#E5383B"/>`; })()
      + `<rect x="286" y="64" width="28" height="6" fill="#2B2B33"/><rect class="flicker" x="292" y="48" width="16" height="16" fill="#FFE27A"/><path d="M296 48v16M304 48v16" stroke="#2B2B33" stroke-width="1.5"/><path d="M288 48l12-14 12 14Z" fill="#E5383B"/>`
      + `<path d="M244 172q6-30 36-36 30-10 60 4 30 6 40 32Z" fill="#6E7A86"/><path d="M262 160q14-10 30-8M318 150q14 0 24 8" stroke="#8C98A6" stroke-width="3" fill="none" stroke-linecap="round"/>`
      + `<g class="floaty"><path d="M70 144h44l-6 8H76Z" fill="#E5383B"/><path d="M93 142V104l18 38Z" fill="#fff"/><path d="M89 142V110l-16 32Z" fill="#F2F6FA"/><path d="M91 144V102" stroke="#6B4423" stroke-width="2"/></g>`
      + birds([[180, 70], [204, 60]], '#4E5A70', 1)
      + hill(170, 10, '#F2DDA8') + `<path d="M24 180l-3-12M28 180v-14M32 180l3-12M370 180l-3-12M374 180v-14M378 180l3-12" stroke="#9AB85A" stroke-width="2.5" stroke-linecap="round"/>`,

    s1_island: u => sky(u, '#4FCBF2', '#E6FBFF')
      + sun(80, 44, 22) + cloud(200, 30, .7) + cloud(340, 50, .5, 1)
      + `<rect y="112" width="400" height="60" fill="#21B6CF"/><rect y="112" width="400" height="6" fill="#7FE3EE"/><g class="waves"><path d="M30 130h40M150 124h30M90 148h50M200 152h40" stroke="#BDF2F7" stroke-width="2" stroke-linecap="round"/></g>`
      + `<ellipse cx="300" cy="130" rx="70" ry="12" fill="#5FD6E0"/><ellipse cx="300" cy="128" rx="54" ry="9" fill="#FFE1A6"/><path d="M262 126q38-22 76 0Z" fill="#3FB56A"/>` + palm(286, 124, .7) + palm(318, 122, .85, 1)
      + `<g class="floaty"><path d="M100 140q20-34 56-20-12 0-18 6 10 4 12 12-16-8-30-2Z" fill="#5E8FB8"/><path d="M124 116l6-9 3 10Z" fill="#5E8FB8"/><circle cx="146" cy="123" r="1.4" fill="#2B2B33"/></g><path d="M94 142q4-6 8 0M108 144q4-5 8 0" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`
      + `<path d="M0 166q200-14 400 0v54H0Z" fill="#FFE6B0"/><g class="waves d2"><path d="M-10 168q210-14 420 0" stroke="#fff" stroke-width="3" fill="none" opacity=".8"/></g>`
      + `<path d="${STAR}" transform="translate(64 196) scale(1.4)" fill="#FF8A5C"/><path d="M336 200a8 8 0 0 1 16 0Z" fill="#FFC2CF"/><path d="M340 200l4-7M344 200v-8M348 200l-4-7" stroke="#E8A0AE" stroke-width="1.2"/>`,

    s1_crystals: u => sky(u, '#1A1230', '#3A2466')
      + `<defs>${halo(u + 'a', '#7CFFE4', .45)}${halo(u + 'b', '#FF7AD9', .4)}</defs>`
      + `<path d="M0 120q60-20 120-6t140-8 140 10V220H0Z" fill="#35265F"/>`
      + `<circle class="pulse" cx="86" cy="150" r="64" fill="url(#${u}a)"/><circle class="pulse d2" cx="318" cy="144" r="68" fill="url(#${u}b)"/><circle class="pulse" cx="200" cy="128" r="40" fill="url(#${u}a)"/>`
      + `<path d="M0 0H400V16${rep(20, i => `L${390 - i * 20} ${r1(26 + rn(i, 9) * 30)}L${380 - i * 20} 16`)}Z" fill="#120C24"/>`
      + [[186, 142, 30, 6, -16, '#B57CFF'], [200, 144, 46, 8, 2, '#7CFFE4'], [214, 142, 28, 6, 18, '#FF7AD9'], [140, 130, 16, 4, 10, '#FF7AD9'], [262, 132, 18, 4, -8, '#5EF2FF']].map(c => cry(...c)).join('')
      + `<path d="M0 172q200-12 400 0v48H0Z" fill="#241838"/>`
      + [[68, 176, 46, 9, -18, '#5EF2FF'], [86, 178, 64, 11, 0, '#7CFFE4'], [106, 176, 40, 8, 20, '#5EF2FF'], [298, 176, 52, 10, -16, '#FF7AD9'], [318, 178, 72, 12, 4, '#B57CFF'], [340, 176, 44, 9, 22, '#FF7AD9'], [30, 184, 30, 7, -10, '#B57CFF'], [372, 186, 28, 6, 14, '#5EF2FF']].map(c => cry(...c)).join('')
      + [[76, 108, ''], [330, 92, ' d2'], [226, 90, ' d3'], [126, 150, ' d2'], [282, 150, '']].map(p => `<g transform="translate(${p[0]} ${p[1]})"><path class="twinkle${p[2]}" d="${STAR}" fill="#fff"/></g>`).join(''),

    s1_bamboo: u => sky(u, '#CFEFC4', '#F4FBEA')
      + `<g class="pulse" fill="#fff" fill-opacity=".35"><path d="M120 0h30L90 172H40ZM240 0h24l40 172h-50Z"/></g>`
      + box(arr(12, i => [Math.round(8 + i * 34 + rn(i, 12) * 10), -4, 6, 180]), '#B5DD9C')
      + [[40, 9], [98, 9], [140, 8], [262, 8], [300, 9], [352, 9]].map(b => `<rect x="${b[0]}" y="-4" width="${b[1]}" height="180" fill="#7CC462"/><path d="${rep(7, k => `M${b[0]} ${18 + k * 26 + (b[0] % 13)}h${b[1]}`)}" stroke="#5EA84A" stroke-width="2"/>`).join('')
      + `<path d="M0 170q200-10 400 0v50H0Z" fill="#9CC97A"/><g fill="#C9C2B0">${[[200, 182, 16], [186, 196, 18], [212, 210, 20]].map(s => `<ellipse cx="${s[0]}" cy="${s[1]}" rx="${s[2]}" ry="4"/>`).join('')}</g>`
      + [[14, 14], [64, 13], [326, 13], [376, 14]].map((b, i) => `<rect x="${b[0]}" y="-4" width="${b[1]}" height="190" fill="#4FA548"/><path d="${rep(7, k => `M${b[0]} ${24 + k * 28 + i * 5}h${b[1]}`)}" stroke="#3A8A3A" stroke-width="2.5"/><g fill="#5DBB63">${[[0, 60, -30], [b[1], 88, 20], [0, 116, -20]].map(l => `<path d="M0 0q12-6 26 0-12 6-26 0Z" transform="translate(${b[0] + l[0]} ${l[1] + i * 5}) rotate(${l[0] ? l[2] : 180 + l[2]})"/>`).join('')}</g>`).join('')
      + leaves([[100, 40], [160, 80], [240, 30], [300, 90], [200, 120], [130, 140]], ['#7CC462', '#5DBB63']),

    s1_sunflowers: u => sky(u, '#7FCBFF', '#FFF6D6')
      + sun(330, 40, 20) + cloud(120, 32, .8) + cloud(240, 20, .5, 1)
      + `<path d="M0 132q200-14 400 0v88H0Z" fill="#7FB84A"/>`
      + `<path d="M0 132h400" stroke="#FFC93C" stroke-width="7" stroke-dasharray="7 4" stroke-linecap="round"/><path d="M4 144h400" stroke="#FFC93C" stroke-width="10" stroke-dasharray="9 7" stroke-linecap="round"/><path d="M8 144h400" stroke="#7A4A22" stroke-width="4" stroke-dasharray="1 15" stroke-linecap="round"/><path d="M0 160h400" stroke="#FFC93C" stroke-width="14" stroke-dasharray="12 10" stroke-linecap="round"/><path d="M5 160h400" stroke="#7A4A22" stroke-width="6" stroke-dasharray="2 20" stroke-linecap="round"/>`
      + hill(174, 8, '#6DAF3F')
      + sunf(54, 180, 1.3) + sunf(96, 184, 1) + sunf(312, 184, 1.05, 1) + sunf(352, 180, 1.35, 1)
      + `<g class="floaty"><g transform="translate(140 110)"><ellipse rx="6" ry="4.5" fill="#FFD23F"/><path d="M-1-4v8M2-4v8" stroke="#2B2B33" stroke-width="1.6"/><ellipse cx="-1" cy="-6" rx="3.5" ry="2.5" fill="#fff" opacity=".8"/><circle cx="5" cy="-1" r="1" fill="#2B2B33"/></g></g>`,

    s1_cornfield: u => sky(u, '#9AD4F5', '#FFF0C8')
      + cloud(220, 30, .8) + cloud(340, 50, .5, 1)
      + hill(132, 12, '#E8C66A')
      + `<path d="M0 154${'q5-14 10 0'.repeat(40)}V220H0Z" fill="#7FB04A"/><path d="M4 142h400" stroke="#E8C66A" stroke-width="4" stroke-dasharray="2 8" stroke-linecap="round"/>`
      + birds([[200, 60], [228, 48], [300, 70]], '#2B2B33', 1)
      + hill(172, 8, '#B8954A')
      + `<g transform="translate(96 0)"><path d="M0 176V96M-30 116h60" stroke="#8A5A30" stroke-width="5" stroke-linecap="round"/><path d="M-18 110h36l4 40h-44Z" fill="#5A8FD0"/><path d="M-18 112l-14 4v10l14-2ZM18 112l14 4v10l-14-2Z" fill="#5A8FD0"/><path d="M-32 118l-6-4M-32 122l-6 2M32 118l6-4M32 122l6 2M-12 150l-2 10M0 150v12M12 150l2 10" stroke="#F2CD6B" stroke-width="2.5" stroke-linecap="round"/><rect x="4" y="126" width="9" height="9" fill="#E5383B"/><circle cy="96" r="12" fill="#E8C98A"/>${dots([[-4, 94], [4, 94]], '#2B2B33', 3)}<path d="M-5 101q5 4 10 0" stroke="#7A4A22" stroke-width="1.8" fill="none"/><ellipse cy="86" rx="20" ry="4" fill="#C9A45A"/><path d="M-10 86q0-14 10-14t10 14Z" fill="#C9A45A"/><path d="M-10 84h20" stroke="#E5383B" stroke-width="2.5"/></g>`
      + `<g transform="translate(124 110)"><ellipse rx="7" ry="5" fill="#2B2B33"/><circle cx="6" cy="-5" r="4" fill="#2B2B33"/><path d="M10-5l5 1-5 2Z" fill="#FFA62B"/><path d="M-6 0l-6 3" stroke="#2B2B33" stroke-width="3"/><circle cx="7" cy="-6" r="1" fill="#fff"/></g>`
      + corn(24, 182, 1.1) + corn(300, 180, .95, 1) + corn(332, 184, 1.15) + corn(366, 180, 1, 1),

    s1_glacier: u => sky(u, '#7EC4EE', '#EAF7FF')
      + cloud(220, 30, .7) + cloud(80, 20, .5, 1)
      + `<path d="M0 120 50 70l40 26 50-40 60 44 40-30 70 40 50-26 40 20v20H0Z" fill="#D4E8F4"/><path d="M140 56l50 40-24-6-26 14Z" fill="#fff" opacity=".7"/>`
      + `<path d="M0 148V72l26-10 24 14 30-20 26 16 28-8 26 22v62Z" fill="#A8D8F0"/><path d="M0 72l26-10 24 14 30-20 26 16 28-8 26 22v10l-26-22-28 8-26-16-30 20-24-14-26 10Z" fill="#E6F6FD"/><path d="M26 74v74M50 88v60M80 68v80M106 84v64M134 76v72" stroke="#6FB4DC" stroke-width="3"/>`
      + `<path d="M262 148V90l30-12 26 10 30-22 26 12 26-8v78Z" fill="#96CDEB"/><path d="M262 90l30-12 26 10 30-22 26 12 26-8v10l-26 8-26-12-30 22-26-10-30 12Z" fill="#E6F6FD"/><path d="M292 88v60M318 98v50M348 76v72M374 88v60" stroke="#5FA8D6" stroke-width="3"/>`
      + `<rect y="140" width="400" height="32" fill="#3D8FC4"/><g class="waves"><path d="M40 152h40M230 158h44M120 162h30" stroke="#A8DCF5" stroke-width="2" stroke-linecap="round"/></g>`
      + `<g class="floaty"><path d="M170 150l10-14 8 6 6-10 10 18Z" fill="#fff"/><path d="M188 142l6-10 10 18h-10Z" fill="#D6EEFA"/></g>`
      + `<path d="M0 170q200-12 400 0v50H0Z" fill="#F2FAFF"/><path d="M0 170q200-12 400 0" stroke="#BFE3F5" stroke-width="4" fill="none"/>`
      + `<g transform="translate(330 180)"><ellipse rx="22" ry="9" fill="#A3AEBF"/><circle cx="16" cy="-9" r="9" fill="#A3AEBF"/><path d="M-20 2l-10-6v10Z" fill="#8C98AA"/>${dots([[14, -11], [21, -11]], '#2B2B33', 3.2)}<ellipse cx="18" cy="-6" rx="2" ry="1.4" fill="#2B2B33"/><path d="M22-5h6M22-3l5 2" stroke="#6E7A8C" stroke-width="1"/></g>`
      + `<g fill="#fff">${fallG('snowfall', [[30, 30], [90, 70], [150, 24], [210, 90], [262, 40], [320, 76], [372, 28], [120, 120], [236, 116], [60, 100]], p => `<circle cx="${p[0]}" cy="${p[1]}" r="2.4"/>`)}</g>`,
  });
})();

'use strict';
/* =====================================================================
   Lexify — графика: персонажи, вещи, сцены, флаги, иконки (всё SVG)
   Общий «скелет» персонажа: viewBox 0 -60 240 350
   голова — эллипс (120,98) 64×58, тело — rect 78,140 84×90, руки/ноги общие,
   поэтому любая вещь сидит на любом персонаже.
   ===================================================================== */

let ART_UID = 0;
const mir = s => s + `<g transform="translate(240 0) scale(-1 1)">${s}</g>`;
const STAR = 'M0-7 2-2 7-2 3 1.5 4.5 7 0 3.8-4.5 7-3 1.5-7-2-2-2Z';
/* точка на руке: side −1 левая, 1 правая; t 0 — плечо (86,167), 1 — кисть (61,202) */
function armPt(side, t) { const x = 86 - 25 * t, y = 167 + 35 * t; return [side > 0 ? 240 - x : x, y]; }
function armLine(side, t0, t1) { const a = armPt(side, t0), b = armPt(side, t1); return `M${a[0]} ${a[1]} ${b[0]} ${b[1]}`; }
const HEART = 'M0 13C-24-4-13-20 0-9 13-20 24-4 0 13Z';

/* ---------- персонажи ---------- */
const CHAR_ART = {
  mochi: {
    body: '#86E0BE', dark: '#5FC79F', belly: '#E2FAF0', cheek: '#FF8FA3',
    ears: (c, hat) => hat ? '' : `<path d="M120 46C114 28 98 24 90 30c6 12 18 18 30 16Z" fill="#4DBB8D"/><path d="M120 46c4-20 20-26 30-20-4 14-16 22-30 20Z" fill="#74D6AC"/>`,
  },
  cat: {
    body: '#FFB45C', dark: '#EE9638', belly: '#FFE9CC', cheek: '#FF8FA3',
    ears: c => mir(`<path d="M62 76 68 22 112 46Z" fill="${c.body}"/><path d="M72 62 75 36 97 48Z" fill="#FFC2CF"/>`),
    mask: c => `<path d="M120 42v15M106 45l2 13M134 45l-2 13" stroke="${c.dark}" stroke-width="5" stroke-linecap="round"/>`,
    nose: () => `<path d="M115.5 109h9l-4.5 5.5Z" fill="#E8748A"/>` + mir(`<path d="M72 112H54M73 119l-17 5" stroke="#8A5A2B" stroke-width="2" stroke-linecap="round" opacity=".45"/>`),
    back: c => `<path d="M152 222c40 6 56-22 40-50" fill="none" stroke="${c.dark}" stroke-width="14" stroke-linecap="round"/>`,
  },
  bunny: {
    body: '#FBF1EA', dark: '#E6D5CA', belly: '#FFFFFF', cheek: '#FFA6B6', line: '#E0CDC0', teeth: true,
    ears: (c, hat) => hat
      ? mir(`<g transform="rotate(14 52 80)"><ellipse cx="50" cy="112" rx="14" ry="38" fill="${c.body}" stroke="${c.line}" stroke-width="2"/><ellipse cx="50" cy="116" rx="6" ry="26" fill="#FFC2CF"/></g>`)
      : mir(`<g transform="rotate(-9 96 50)"><ellipse cx="94" cy="12" rx="15" ry="42" fill="${c.body}" stroke="${c.line}" stroke-width="2"/><ellipse cx="94" cy="14" rx="6.5" ry="29" fill="#FFC2CF"/></g>`),
    nose: () => `<ellipse cx="120" cy="110" rx="4.5" ry="3.2" fill="#F08CA0"/>`,
    back: c => `<circle cx="160" cy="224" r="11" fill="#fff" stroke="${c.line}" stroke-width="2"/>`,
  },
  frog: {
    body: '#7BD66A', dark: '#55B546', belly: '#E9FFD8', cheek: '#FF9BAA', eyeDy: -16, eyeStyle: 'big', mouthW: 20, mouthDy: 2,
    ears: c => mir(`<circle cx="92" cy="60" r="25" fill="${c.body}"/>`),
  },
  panda: {
    body: '#FFFFFF', dark: '#E4E7EE', belly: null, cheek: '#FFA6B6', line: '#D0D5DF', limb: '#2E2E38', foot: '#2E2E38', eye: '#FFFFFF', pupil: '#2E2E38',
    ears: () => mir(`<circle cx="70" cy="54" r="19" fill="#2E2E38"/>`),
    mask: () => mir(`<ellipse cx="97" cy="101" rx="16" ry="19" transform="rotate(16 97 101)" fill="#2E2E38"/>`),
    nose: () => `<ellipse cx="120" cy="111" rx="6" ry="4.2" fill="#2E2E38"/>`,
  },
  fox: {
    body: '#FF8A3D', dark: '#E36E22', belly: '#FFF1E0', cheek: null,
    ears: c => mir(`<path d="M60 74 64 12 110 44Z" fill="${c.body}"/><path d="M64 12 62.6 32 78 22.6Z" fill="#4A2A14"/><path d="M71 60 72 34 94 47Z" fill="#FFD9BF"/>`),
    mask: () => `<path d="M50 104C84 100 104 110 120 124 136 110 156 100 190 104 186 150 150 160 120 160 90 160 54 150 50 104Z" fill="#FFF1E0"/>`,
    nose: () => `<ellipse cx="120" cy="112" rx="5.5" ry="4" fill="#3A2416"/>`,
    back: c => `<path d="M152 220c44 10 66-24 50-62" fill="none" stroke="${c.body}" stroke-width="26" stroke-linecap="round"/><circle cx="202" cy="158" r="13" fill="#FFF1E0"/>`,
  },
  penguin: {
    body: '#34405F', dark: '#273149', belly: '#FFFFFF', bellyBig: true, cheek: '#FF9BAA', foot: '#FFA62B', noMouth: true,
    mask: () => `<circle cx="97" cy="104" r="31" fill="#fff"/><circle cx="143" cy="104" r="31" fill="#fff"/><ellipse cx="120" cy="132" rx="44" ry="26" fill="#fff"/>`,
    nose: () => `<path d="M110 111q10-7 20 0-10 14-20 0Z" fill="#FFA62B"/>`,
  },
  capy: {
    body: '#BC8C5F', dark: '#9C7048', belly: '#D6AC82', cheek: null, eyeDy: -8, eyeStyle: 'chill', mouthDy: 16,
    ears: (c, hat) => mir(`<circle cx="76" cy="56" r="12" fill="${c.dark}"/><circle cx="77" cy="57" r="6" fill="#7A5231"/>`)
      + (hat ? '' : `<circle cx="120" cy="32" r="13" fill="#FF9F1C"/><path d="M120 20c2-8 10-10 14-8-2 7-8 10-14 8Z" fill="#4DBB8D"/>`),
    mask: () => `<rect x="88" y="104" width="64" height="46" rx="22" fill="#CFA176"/>`,
    nose: () => `<ellipse cx="110" cy="117" rx="3.2" ry="4.2" fill="#5C3D22"/><ellipse cx="130" cy="117" rx="3.2" ry="4.2" fill="#5C3D22"/>`,
  },
  robot: {
    body: '#B3C0D4', dark: '#8C9AB3', belly: null, cheek: null, eye: '#5EF2FF', eyeStyle: 'led', mouthCol: '#5EF2FF', eyeDy: -2,
    head: c => `<rect x="56" y="40" width="128" height="116" rx="32" fill="${c.body}"/>`,
    ears: (c, hat) => mir(`<rect x="44" y="84" width="16" height="30" rx="7" fill="${c.dark}"/>`)
      + (hat ? '' : `<path d="M120 42V18" stroke="${c.dark}" stroke-width="5" stroke-linecap="round"/><circle class="blink-led" cx="120" cy="14" r="7" fill="#FF453A"/>`),
    mask: () => `<rect x="70" y="68" width="100" height="66" rx="20" fill="#1C2333"/>`,
    torso: c => `<rect x="100" y="170" width="40" height="24" rx="8" fill="${c.dark}"/><circle cx="110" cy="182" r="4" fill="#FF453A"/><circle cx="120" cy="182" r="4" fill="#FFD60A"/><circle cx="130" cy="182" r="4" fill="#30D158"/>`,
  },
  dragon: {
    body: '#9C7BFF', dark: '#7B5AE0', belly: '#FFE8A3', cheek: '#FF8FC0', fang: true,
    ears: (c, hat) => mir(`<path d="M86 56C74 34 80 18 94 10c0 18 6 28 16 36Z" fill="#FFF1C9"/><path d="M58 96 34 82 54 116Z" fill="${c.dark}"/>`)
      + (hat ? '' : `<path d="M108 44 120 22 132 44Z" fill="#FF7AB6"/>`),
    nose: () => `<circle cx="113" cy="111" r="2.2" fill="#5B3FB8"/><circle cx="127" cy="111" r="2.2" fill="#5B3FB8"/>`,
    back: c => mir(`<path d="M84 170C56 138 36 150 20 130c-2 40 18 66 62 70Z" fill="#FF7AB6"/>`)
      + `<path d="M152 222c30 8 50-6 54-30" fill="none" stroke="${c.dark}" stroke-width="13" stroke-linecap="round"/><path d="M196 190 208 170 218 194Z" fill="#FF7AB6"/>`,
    torso: (c, u) => `<g clip-path="url(#${u}b)"><path d="M100 178h40M98 190h44M100 202h40" stroke="#F2CF73" stroke-width="3" stroke-linecap="round"/></g>`,
  },
};

/* Лицо: все настроения лежат в SVG, видимое выбирает CSS по data-mood */
function faceSVG(c) {
  const ey = 100 + (c.eyeDy || 0), my = 119 + (c.mouthDy || 0);
  const ec = c.eye || '#2B2B33', mc = c.mouthCol || '#3A2A2E', mw = c.mouthW || 8;
  const style = c.eyeStyle || 'dot', led = style === 'led', big = style === 'big';
  const L = 98, R = 142;
  const idle = x => big
    ? `<g class="chr-eye"><circle cx="${x}" cy="${ey}" r="16" fill="#fff"/><circle cx="${x}" cy="${ey + 1}" r="7.5" fill="#2B2B33"/><circle cx="${x + 2.6}" cy="${ey - 2}" r="2.6" fill="#fff"/></g>`
    : led ? `<rect class="chr-eye" x="${x - 6}" y="${ey - 9}" width="12" height="18" rx="5.5" fill="${ec}"/>`
    : style === 'chill' ? `<path d="M${x - 8} ${ey}h16" stroke="${ec}" stroke-width="4.5" stroke-linecap="round"/><path d="M${x - 7} ${ey + 1}a7 7 0 0 0 14 0Z" fill="${ec}"/>`
    : `<g class="chr-eye"><ellipse cx="${x}" cy="${ey}" rx="${c.eyeRx || 7}" ry="${c.eyeRy || 9}" fill="${ec}"/>${c.pupil ? `<circle cx="${x}" cy="${ey + 1}" r="4" fill="${c.pupil}"/>` : `<circle cx="${x + 2.4 * (c.eyeRx || 7) / 7}" cy="${ey - 3.4 * (c.eyeRy || 9) / 9}" r="${2.6 * (c.eyeRx || 7) / 7}" fill="#fff"/>`}</g>`;
  const up = x => `<path d="M${x - 8} ${ey + 3}q8-11 16 0" fill="none" stroke="${big ? '#2B2B33' : ec}" stroke-width="4.5" stroke-linecap="round"/>`;
  const dn = x => `<path d="M${x - 8} ${ey - 1}q8 8 16 0" fill="none" stroke="${big ? '#2B2B33' : ec}" stroke-width="4.5" stroke-linecap="round"/>`;
  const wow = x => big
    ? `<circle cx="${x}" cy="${ey}" r="17" fill="#fff"/><circle cx="${x}" cy="${ey}" r="5" fill="#2B2B33"/>`
    : `<circle cx="${x}" cy="${ey}" r="9.5" fill="${ec}"/>${led || c.pupil ? (c.pupil ? `<circle cx="${x}" cy="${ey}" r="4.5" fill="${c.pupil}"/>` : '') : `<circle cx="${x + 3}" cy="${ey - 3.5}" r="3" fill="#fff"/>`}`;
  const browY = ey - (big ? 24 : 13);
  const brows = `<path d="M${L - 10} ${browY}l17-5M${R + 10} ${browY}l-17-5" stroke="${big ? '#2B2B33' : (c.pupil ? '#2E2E38' : ec)}" stroke-width="4" stroke-linecap="round"/>`;
  const line = d => `<path d="${d}" fill="none" stroke="${mc}" stroke-width="3.4" stroke-linecap="round"/>`;
  let mIdle = '', mHappy = '', mSad = '', mWow = '', mSleep = '';
  if (!c.noMouth) {
    mIdle = line(`M${120 - mw} ${my}q${mw} ${mw * 0.85} ${mw * 2} 0`);
    mHappy = led
      ? line(`M${117 - mw} ${my - 2}q${mw + 3} ${mw + 8} ${mw * 2 + 6} 0`)
      : `<path d="M${117 - mw} ${my - 3}q${mw + 3} ${(mw + 3) * 1.9} ${mw * 2 + 6} 0Z" fill="#7A2E3A"/><ellipse cx="120" cy="${my + (mw + 3) * 0.5}" rx="${(mw + 3) * 0.45}" ry="${(mw + 3) * 0.24}" fill="#FF8FA3"/>`;
    mSad = line(`M${120 - mw} ${my + 4}q${mw}-${mw * 0.8} ${mw * 2} 0`);
    mWow = led ? `<ellipse cx="120" cy="${my + 2}" rx="5" ry="6" fill="none" stroke="${mc}" stroke-width="3"/>` : `<ellipse cx="120" cy="${my + 2}" rx="5" ry="6.5" fill="#7A2E3A"/>`;
    mSleep = line(`M116 ${my + 1}h8`);
  }
  const teeth = c.teeth ? `<rect x="116" y="${my + 3}" width="8" height="7" rx="2.5" fill="#fff" stroke="#D9C9BE" stroke-width="1"/>` : '';
  const fang = c.fang ? `<path d="M126 ${my + 2}l3 6 3-6Z" fill="#fff"/>` : '';
  const cheeks = c.cheek ? mir(`<ellipse cx="82" cy="${ey + 15}" rx="9" ry="6" fill="${c.cheek}" opacity=".55"/>`) : '';
  return cheeks
    + `<g class="f f-idle"><g class="chr-look">${idle(L)}${idle(R)}</g>${mIdle}${teeth}${fang}</g>`
    + `<g class="f f-happy">${up(L)}${up(R)}${mHappy}</g>`
    + `<g class="f f-sad">${idle(L)}${idle(R)}${brows}${mSad}${teeth}</g>`
    + `<g class="f f-wow">${wow(L)}${wow(R)}${mWow}</g>`
    + `<g class="f f-sleep">${dn(L)}${dn(R)}${mSleep}<text class="zzz" x="176" y="52" font-size="26" font-weight="800" fill="${c.dark}">z</text></g>`;
}

/* Персонаж целиком. outfit = {head, eyes, neck, belt, watch, wrist, feet, hand, back} */
function charSVG(id, outfit, o) {
  o = o || {}; outfit = outfit || {};
  const c = CHAR_ART[id] || CHAR_ART.mochi;
  const u = 'k' + (++ART_UID);
  const hat = !!outfit.head || !!(outfit.eyes && (ITEMS.find(i => i.id === outfit.eyes) || {}).cover);
  const limb = c.limb || c.body, leg = c.limb || c.dark, foot = c.foot || c.dark;
  const st = c.line ? ` stroke="${c.line}" stroke-width="2"` : '';
  const art = (slot, layer) => {
    const a = ITEM_ART[outfit[slot]];
    if (!a) return '';
    const f = typeof a === 'function' ? (layer ? null : a) : a[layer || 'front'];
    return f ? f(u, c) : '';
  };
  const headEl = c.head ? c.head(c) : `<ellipse cx="120" cy="98" rx="64" ry="58" fill="${c.body}"${st}/>`;
  const topA = ITEM_ART[outfit.top], sleeve = side => (topA && topA.sleeve ? topA.sleeve(side) : '');
  const arm = d => (c.line ? `<path d="${d}" stroke="${c.line}" stroke-width="22" stroke-linecap="round"/>` : '') + `<path d="${d}" stroke="${limb}" stroke-width="18" stroke-linecap="round"/>`;
  return `<svg class="chr" data-mood="${o.mood || 'idle'}" viewBox="0 -60 240 350" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">`
    + `<defs><clipPath id="${u}b"><rect x="78" y="140" width="84" height="90" rx="38"/></clipPath><clipPath id="${u}h">${headEl}</clipPath></defs>`
    + `<ellipse class="chr-shadow" cx="120" cy="268" rx="58" ry="8" fill="#000" opacity=".13"/>`
    + `<g class="chr-all">`
    + `<g class="chr-bk">${art('wings', 'back')}${art('wings')}${art('back', 'back')}</g>`
    + (c.back ? c.back(c) : '')
    + `<g class="chr-arm-l">${arm('M86 167 61 202')}${sleeve(-1)}<g transform="translate(66 193) rotate(34.4)">${art('watch')}</g></g>`
    + `<g class="chr-arm-r">${arm('M154 167 179 202')}${sleeve(1)}<g transform="translate(174 193) rotate(-34.4)">${art('wrist')}</g>${art('hand')}</g>`
    + `<rect x="95" y="216" width="18" height="38" rx="9" fill="${leg}"/><rect x="127" y="216" width="18" height="38" rx="9" fill="${leg}"/>`
    + `<ellipse cx="102" cy="256" rx="16" ry="9" fill="${foot}"/><ellipse cx="138" cy="256" rx="16" ry="9" fill="${foot}"/>`
    + art('legs', 'legs')
    + art('feet')
    + `<rect x="78" y="140" width="84" height="90" rx="38" fill="${c.body}"${st}/>`
    + (c.belly ? `<ellipse cx="120" cy="${c.bellyBig ? 188 : 192}" rx="${c.bellyBig ? 32 : 25}" ry="${c.bellyBig ? 36 : 28}" fill="${c.belly}" clip-path="url(#${u}b)"/>` : '')
    + (c.torso ? c.torso(c, u) : '')
    + `<g clip-path="url(#${u}b)">${art('legs', 'hip')}${art('top', 'body')}</g>`
    + art('legs', 'free') + art('top', 'over')
    + `<g clip-path="url(#${u}b)">${art('belt')}</g>`
    + art('belt', 'free')
    + art('back', 'strap')
    + art('top', 'hood')
    + `<g class="chr-head">`
    + (c.ears ? c.ears(c, hat) : '')
    + headEl
    + (c.mask ? `<g clip-path="url(#${u}h)">${c.mask(c)}</g>` : '')
    + faceSVG(c)
    + (c.nose ? c.nose(c) : '')
    + `<g transform="translate(0 ${c.eyeDy || 0})">${art('eyes')}</g>`
    + art('head')
    + `</g>`
    + art('neck')
    + art('aura')
    + `</g></svg>`;
}

/* ---------- вещи ---------- */
const buckle = col => `<rect x="111" y="195" width="18" height="18" rx="4" fill="none" stroke="${col}" stroke-width="4"/><path d="M120 204h7" stroke="${col}" stroke-width="3" stroke-linecap="round"/>`;

const ITEM_ART = {
  /* голова */
  cap: () => `<path d="M60 74C58 20 182 20 180 74 140 60 100 60 60 74Z" fill="#FF5A5F"/><path d="M118 62C160 52 208 60 228 82 190 72 150 72 116 80Z" fill="#D63C42"/><circle cx="120" cy="33" r="5" fill="#D63C42"/>`,
  beanie: () => `<path d="M62 70C60 14 180 14 178 70Z" fill="#3D7BFF"/><circle cx="120" cy="22" r="12" fill="#fff"/><rect x="54" y="56" width="132" height="22" rx="11" fill="#295FD9"/><path d="M78 60v14M99 58v18M120 57v20M141 58v18M162 60v14" stroke="#1F4DB8" stroke-width="3" stroke-linecap="round"/>`,
  bow: () => `<g transform="translate(160 44) rotate(18)"><path d="M0 0-24-15v30Z" fill="#FF5CA8"/><path d="M0 0 24-15v30Z" fill="#FF5CA8"/><circle r="7.5" fill="#E13D8A"/></g>`,
  party: u => `<g transform="rotate(-10 120 56)"><clipPath id="${u}p"><path d="M90 60 120-26 150 60Z"/></clipPath><path d="M90 60 120-26 150 60Z" fill="#FF5CA8"/><g clip-path="url(#${u}p)" stroke="#FFD60A" stroke-width="7"><path d="M84 40 156 16M84 64 156 40M84 16 156-8"/></g><ellipse cx="120" cy="60" rx="31" ry="6" fill="#7C5CFF"/><circle cx="120" cy="-28" r="8" fill="#FFD60A"/></g>`,
  ushanka: () => `<rect x="42" y="58" width="28" height="62" rx="13" fill="#C9A77C"/><rect x="170" y="58" width="28" height="62" rx="13" fill="#C9A77C"/><path d="M58 72C56 14 184 14 182 72Z" fill="#7B5B3E"/><rect x="70" y="42" width="100" height="32" rx="14" fill="#C9A77C"/><circle cx="120" cy="58" r="6" fill="#D93B40"/>`,
  cowboy: () => `<path d="M84 60C80 6 104 8 120 20c16-12 40-14 36 40Z" fill="#B9814A"/><path d="M84 50h72v9H84Z" fill="#6B4423"/><path d="M26 54c30 22 158 22 188 0-10 26-178 26-188 0Z" fill="#A46E3B"/>`,
  chef: () => `<g fill="#fff" stroke="#D0D5DF" stroke-width="2"><circle cx="94" cy="22" r="22"/><circle cx="146" cy="22" r="22"/><circle cx="120" cy="10" r="26"/><rect x="84" y="28" width="72" height="34" rx="6"/></g><path d="M100 38v16M120 38v16M140 38v16" stroke="#DDE1E9" stroke-width="3" stroke-linecap="round"/>`,
  flowers: () => {
    const f = (x, y, col) => `<g transform="translate(${x} ${y})"><circle r="10" fill="${col}"/><circle r="4" fill="#FFD60A"/></g>`;
    return `<path d="M58 70Q120 36 182 70" fill="none" stroke="#4DBB8D" stroke-width="7" stroke-linecap="round"/>` + f(66, 66, '#FF7AB6') + f(92, 53, '#FFFFFF') + f(120, 48, '#FF5A5F') + f(148, 53, '#B79CFF') + f(174, 66, '#FFB45C');
  },
  headphones: () => `<path d="M56 98C52 6 188 6 184 98" fill="none" stroke="#2B2B33" stroke-width="9" stroke-linecap="round"/><rect x="42" y="78" width="24" height="44" rx="11" fill="#FF453A"/><rect x="174" y="78" width="24" height="44" rx="11" fill="#FF453A"/><rect x="48" y="88" width="6" height="24" rx="3" fill="#fff" opacity=".4"/>`,
  tophat: () => `<rect x="86" y="-16" width="68" height="72" rx="5" fill="#2B2B33"/><rect x="86" y="32" width="68" height="13" fill="#C7373D"/><ellipse cx="120" cy="56" rx="60" ry="10" fill="#1F1F26"/>`,
  pirate: () => `<path d="M44 62C70 44 86 0 120-2c34 2 50 46 76 64-40-14-112-14-152 0Z" fill="#23232B"/><path d="M52 58c42-13 94-13 136 0" fill="none" stroke="#FFC93C" stroke-width="4" stroke-linecap="round"/><path d="M106 42l28-12M106 30l28 12" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/><circle cx="120" cy="32" r="10" fill="#fff"/><circle cx="116" cy="31" r="2.4" fill="#23232B"/><circle cx="124" cy="31" r="2.4" fill="#23232B"/>`,
  viking: () => mir(`<path d="M70 52C50 40 44 16 54 0c6 20 18 30 32 38Z" fill="#FFF1C9"/>`) + `<path d="M62 72C60 18 180 18 178 72Z" fill="#9AA6BA"/><rect x="58" y="60" width="124" height="14" rx="7" fill="#6F7C92"/><rect x="114" y="30" width="12" height="44" rx="4" fill="#6F7C92"/><circle cx="82" cy="67" r="3" fill="#D0D5DF"/><circle cx="158" cy="67" r="3" fill="#D0D5DF"/>`,
  propeller: u => `<clipPath id="${u}q"><path d="M62 72C60 22 180 22 178 72Z"/></clipPath><g clip-path="url(#${u}q)"><rect x="56" y="20" width="43" height="56" fill="#FF453A"/><rect x="99" y="20" width="42" height="56" fill="#FFD60A"/><rect x="141" y="20" width="43" height="56" fill="#3D7BFF"/></g><path d="M112 66C150 58 196 62 214 80 180 72 146 74 112 80Z" fill="#30B158"/><rect x="117.5" y="14" width="5" height="22" rx="2.5" fill="#2B2B33"/><g class="spin-x" style="transform-origin:120px 14px"><ellipse cx="120" cy="14" rx="30" ry="5.5" fill="#FF453A"/><circle cx="120" cy="14" r="5" fill="#FFD60A"/></g>`,
  wizard: () => `<path d="M80 60 122-48c14 8 14 22 2 32L162 60Z" fill="#5B3FD6"/><path d="M86 46h70l4 12H82Z" fill="#FFC93C"/><ellipse cx="120" cy="60" rx="76" ry="12" fill="#4A31B5"/><path d="${STAR}" transform="translate(112 16)" fill="#FFD60A"/><path d="${STAR}" transform="translate(134 32) scale(.65)" fill="#FFD60A"/>`,
  halo: () => `<g class="floaty"><ellipse cx="120" cy="16" rx="42" ry="10" fill="none" stroke="#FFE27A" stroke-width="13" opacity=".35"/><ellipse cx="120" cy="16" rx="42" ry="10" fill="none" stroke="#FFD23F" stroke-width="6.5"/></g>`,
  crown: () => `<path d="M74 60 68 12 96 34 120 2 144 34 172 12 166 60Z" fill="#FFC93C"/><rect x="74" y="48" width="92" height="13" rx="4" fill="#F0A21D"/><circle cx="120" cy="54.5" r="5" fill="#FF453A"/><circle cx="96" cy="54.5" r="4" fill="#3D7BFF"/><circle cx="144" cy="54.5" r="4" fill="#30D158"/><circle cx="68" cy="11" r="5" fill="#FFE27A"/><circle cx="120" cy="1" r="5.5" fill="#FFE27A"/><circle cx="172" cy="11" r="5" fill="#FFE27A"/>`,

  /* очки (в системе координат глаз) */
  specs: () => `<g fill="rgba(255,255,255,.3)" stroke="#2B2B33" stroke-width="4"><circle cx="98" cy="100" r="16"/><circle cx="142" cy="100" r="16"/></g><path d="M114 98q6-5 12 0M82 97 60 92M158 97l22-5" fill="none" stroke="#2B2B33" stroke-width="4" stroke-linecap="round"/>`,
  shades: () => `<path d="M60 92h120" stroke="#1E1E24" stroke-width="5" stroke-linecap="round"/><rect x="78" y="88" width="38" height="27" rx="11" fill="#1E1E24"/><rect x="124" y="88" width="38" height="27" rx="11" fill="#1E1E24"/><path d="M86 95h8M132 95h8" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".45"/>`,
  d3: () => `<path d="M74 96 58 92M166 96l16-4" stroke="#fff" stroke-width="5" stroke-linecap="round"/><rect x="74" y="86" width="92" height="30" rx="8" fill="#fff" stroke="#D0D5DF" stroke-width="2"/><rect x="80" y="91" width="34" height="20" rx="5" fill="#FF453A"/><rect x="126" y="91" width="34" height="20" rx="5" fill="#22C7E8"/>`,
  hearts: () => [98, 142].map(x => `<path d="${HEART}" transform="translate(${x} 101) scale(1.05)" fill="#FF4F8B" stroke="#C2185B" stroke-width="3.5" stroke-linejoin="round"/><path d="M-9-6q3-5 7-2" transform="translate(${x} 101)" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".7"/>`).join('') + `<path d="M116 100h8" stroke="#C2185B" stroke-width="4" stroke-linecap="round"/>`,
  starglass: () => [98, 142].map(x => `<path d="${STAR}" transform="translate(${x} 100) scale(2.5)" fill="#FFD60A" stroke="#E09B00" stroke-width="1.3" stroke-linejoin="round"/>`).join('') + `<path d="M112 99h16" stroke="#E09B00" stroke-width="4" stroke-linecap="round"/>`,
  monocle: () => `<circle cx="142" cy="100" r="17" fill="rgba(255,255,255,.3)" stroke="#E0A21C" stroke-width="4.5"/><path d="M156 110c10 14 8 30 2 44" fill="none" stroke="#E0A21C" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 6"/>`,
  ski: () => `<rect x="56" y="92" width="128" height="16" rx="6" fill="#2B2B33"/><rect x="70" y="80" width="100" height="40" rx="19" fill="#FF8A3D" stroke="#fff" stroke-width="5"/><path d="M84 92q14-8 30-6" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6"/>`,
  pixel: () => `<g fill="#111"><rect x="68" y="88" width="104" height="8"/><rect x="76" y="96" width="38" height="8"/><rect x="84" y="104" width="22" height="8"/><rect x="126" y="96" width="38" height="8"/><rect x="134" y="104" width="22" height="8"/></g><g fill="#fff"><rect x="84" y="96" width="6" height="4"/><rect x="90" y="100" width="6" height="4"/><rect x="134" y="96" width="6" height="4"/><rect x="140" y="100" width="6" height="4"/></g>`,
  vr: () => `<rect x="56" y="90" width="128" height="18" rx="7" fill="#3A3A44"/><rect x="66" y="78" width="108" height="44" rx="16" fill="#1E1E24"/><rect x="76" y="86" width="88" height="10" rx="5" fill="#5EF2FF" opacity=".85"/><circle cx="160" cy="110" r="3" fill="#30D158"/>`,

  /* шея */
  scarf: () => `<path d="M82 148q38 20 76 0l4 16q-42 22-84 0Z" fill="#E5383B"/><path d="M134 164h18v36l-6-5-6 5-6-5Z" fill="#C72C2F"/><path d="M100 158l-2 14M120 161v15M140 158l2 14" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".7"/>`,
  bowtie: () => `<path d="M120 160 98 147v26Z" fill="#E5383B"/><path d="M120 160l22-13v26Z" fill="#E5383B"/><rect x="113" y="153" width="14" height="14" rx="4" fill="#B72A2D"/>`,
  tie: () => `<path d="M112 154h16l-3 10 6 34-11 12-11-12 6-34Z" fill="#3D7BFF"/><path d="M112 154h16l-3 10h-10Z" fill="#295FD9"/>`,
  bandana: () => `<path d="M82 148q38 16 76 0l-38 46Z" fill="#E5383B"/><g fill="#fff"><circle cx="106" cy="162" r="2.6"/><circle cx="134" cy="162" r="2.6"/><circle cx="120" cy="174" r="2.6"/><circle cx="120" cy="160" r="2.6"/></g>`,
  medal: () => `<path d="M100 150l20 28 20-28" fill="none" stroke="#3D7BFF" stroke-width="9" stroke-linejoin="round"/><circle cx="120" cy="186" r="13" fill="#FFC93C" stroke="#E0A21C" stroke-width="3"/><path d="${STAR}" transform="translate(120 186) scale(.95)" fill="#fff"/>`,
  chain: () => `<path d="M88 150q32 46 64 0" fill="none" stroke="#E0A21C" stroke-width="2"/><path d="M88 150q32 46 64 0" fill="none" stroke="#FFC93C" stroke-width="6" stroke-linecap="round" stroke-dasharray="1 9"/><rect x="108" y="170" width="24" height="18" rx="5" fill="#FFC93C" stroke="#E0A21C" stroke-width="2.5"/><path d="M114 179h12" stroke="#B87D0A" stroke-width="3" stroke-linecap="round"/>`,

  /* пояс (обрезается по телу) */
  leather: () => `<rect x="74" y="198" width="92" height="12" fill="#7A4A22"/>` + buckle('#FFC93C'),
  studs: () => `<rect x="74" y="198" width="92" height="12" fill="#23232B"/>` + [86, 97, 143, 154].map(x => `<circle cx="${x}" cy="204" r="2.8" fill="#D0D5DF"/>`).join('') + buckle('#D0D5DF'),
  rainbow: () => ['#FF453A', '#FF9F0A', '#FFD60A', '#30D158', '#3D7BFF', '#AF52DE'].map((col, i) => `<rect x="74" y="${197 + i * 2.2}" width="92" height="2.4" fill="${col}"/>`).join('') + buckle('#FFFFFF'),
  bag: () => `<rect x="74" y="199" width="92" height="8" fill="#23232B"/><rect x="99" y="194" width="42" height="26" rx="10" fill="#00B894"/><path d="M105 203h30" stroke="#007A62" stroke-width="3" stroke-linecap="round"/><circle cx="135" cy="203" r="3" fill="#FFD60A"/>`,
  karate: () => `<path d="M116 210l-8 18M124 210l8 18" stroke="#17171C" stroke-width="7" stroke-linecap="round"/><rect x="74" y="198" width="92" height="12" fill="#17171C"/><rect x="113" y="196" width="14" height="16" rx="4" fill="#33333D"/>`,
  champ: () => `<rect x="74" y="194" width="92" height="18" fill="#B0281E"/><path d="M74 196h92M74 210h92" stroke="#FFC93C" stroke-width="2"/><circle cx="92" cy="203" r="5" fill="#FFC93C"/><circle cx="148" cy="203" r="5" fill="#FFC93C"/><ellipse cx="120" cy="203" rx="24" ry="16" fill="#FFC93C" stroke="#E0A21C" stroke-width="3"/><path d="${STAR}" transform="translate(120 203) scale(1.15)" fill="#fff"/>`,

  /* часы — локальные координаты запястья (0,0) */
  w_classic: () => `<rect x="-11" y="-5" width="22" height="10" rx="2" fill="#7A4A22"/><circle r="9.5" fill="#fff" stroke="#AEB4C2" stroke-width="2.5"/><path d="M0 0v-5M0 0h4" stroke="#2B2B33" stroke-width="2" stroke-linecap="round"/>`,
  w_sport: () => `<rect x="-11" y="-5.5" width="22" height="11" rx="2" fill="#FF453A"/><rect x="-8.5" y="-8.5" width="17" height="17" rx="5" fill="#1E1E24"/><path d="M-4.5 1.5h9M-4.5-2.5h5" stroke="#30D158" stroke-width="2.2" stroke-linecap="round"/>`,
  w_smart: () => `<rect x="-11" y="-5.5" width="22" height="11" rx="2" fill="#2B2B33"/><rect x="-8" y="-10" width="16" height="20" rx="5.5" fill="#111"/><circle r="5" fill="none" stroke="#FF375F" stroke-width="2.2"/><circle r="2" fill="none" stroke="#30D158" stroke-width="1.8"/>`,
  w_gold: () => `<rect x="-11" y="-5.5" width="22" height="11" rx="2" fill="#E0A21C"/><circle r="10" fill="#FFC93C" stroke="#B87D0A" stroke-width="2"/><circle r="6" fill="#FFF7DA"/><path d="M0 0v-4M0 0h3" stroke="#7A5200" stroke-width="1.8" stroke-linecap="round"/>`,

  /* браслеты — локальные координаты запястья */
  b_beads: () => ['#FF453A', '#FFD60A', '#30D158', '#3D7BFF', '#AF52DE'].map((col, i) => `<circle cx="${-9 + i * 4.5}" cy="0" r="3.8" fill="${col}"/>`).join(''),
  b_thread: () => `<rect x="-11" y="-4.5" width="22" height="9" rx="2" fill="#FF7AB6"/><path d="M-11-1l4.4 3 4.4-3 4.4 3 4.4-3 4.4 3" fill="none" stroke="#FFD60A" stroke-width="2"/>`,
  b_spikes: () => `<rect x="-11" y="-4" width="22" height="8" rx="2" fill="#23232B"/><path d="M-9-4l3-6 3 6ZM-3-4l3-6 3 6ZM3-4l3-6 3 6Z" fill="#D0D5DF"/>`,
  b_neon: () => `<rect x="-13" y="-7" width="26" height="14" rx="5" fill="#5EF2FF" opacity=".35"/><rect x="-11" y="-3.5" width="22" height="7" rx="3.5" fill="#22D8EE"/>`,
  b_gold: () => `<rect x="-11" y="-5" width="22" height="10" rx="3" fill="#FFC93C" stroke="#E0A21C" stroke-width="2"/><path d="M-6-1.5h5" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/>`,

  /* обувь — левый ботинок + зеркальная копия */
  flipflops: () => mir(`<ellipse cx="102" cy="262" rx="18" ry="5" fill="#22C7E8"/><path d="M92 256l10 5 10-5" fill="none" stroke="#FFD60A" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`),
  sneakers: () => mir(`<path d="M84 262c-2-14 6-20 18-20s20 6 18 20Z" fill="#FF453A"/><rect x="82" y="258" width="40" height="8" rx="4" fill="#fff"/><path d="M96 247h12M97 252h10" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>`),
  rain: () => mir(`<path d="M90 228h24v24c8 0 10 6 9 12H84c-2-10 2-14 6-16Z" fill="#FFD60A"/><rect x="88" y="226" width="28" height="7" rx="3.5" fill="#F0B400"/><rect x="82" y="260" width="42" height="6" rx="3" fill="#C99400"/>`),
  boots: () => mir(`<path d="M91 232h22v20c8 0 10 6 9 12H84c-2-10 2-14 7-16Z" fill="#7A4A22"/><rect x="82" y="260" width="42" height="6" rx="3" fill="#3A2416"/><path d="M97 240h10M97 246h10" stroke="#FFC93C" stroke-width="2.5" stroke-linecap="round"/>`),
  valenki: () => mir(`<path d="M89 222h26v30c8 0 10 6 9 14H84c-2-12 0-16 5-18Z" fill="#9A9AA6"/><path d="M89 222h26v7H89Z" fill="#B9B9C4"/><path d="M96 240l2 2M106 246l2 2M100 252l2 2" stroke="#7E7E8A" stroke-width="2" stroke-linecap="round"/>`),
  bunnies: () => mir(`<ellipse cx="93" cy="242" rx="4.5" ry="10" fill="#FFC2D4" transform="rotate(-18 93 250)"/><ellipse cx="108" cy="241" rx="4.5" ry="10" fill="#FFC2D4" transform="rotate(12 108 250)"/><ellipse cx="102" cy="256" rx="20" ry="11" fill="#FFC2D4"/><circle cx="95" cy="255" r="2" fill="#2B2B33"/><circle cx="107" cy="255" r="2" fill="#2B2B33"/><ellipse cx="101" cy="260" rx="2.4" ry="1.8" fill="#E8748A"/>`),
  rollers: () => mir(`<path d="M90 232h22v18c8 0 10 5 9 10H84c-2-8 1-12 6-14Z" fill="#B79CFF"/><rect x="83" y="258" width="40" height="5" rx="2.5" fill="#2B2B33"/><circle cx="91" cy="268" r="5.5" fill="#FFD60A"/><circle cx="103" cy="268" r="5.5" fill="#FFD60A"/><circle cx="115" cy="268" r="5.5" fill="#FFD60A"/><path d="M96 240h10" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>`),
  goldkicks: () => mir(`<path d="M84 262c-2-14 6-20 18-20s20 6 18 20Z" fill="#FFC93C"/><rect x="82" y="258" width="40" height="8" rx="4" fill="#FFF7DA"/><path d="M96 247h12M97 252h10" stroke="#B87D0A" stroke-width="2.5" stroke-linecap="round"/><path d="${STAR}" transform="translate(88 238) scale(.7)" fill="#fff"/>`),
  rocket: () => mir(`<g class="flame" style="transform-origin:104px 264px"><path d="M94 264h20l-10 22Z" fill="#FF9F0A"/><path d="M99 264h10l-5 12Z" fill="#FFE27A"/></g><path d="M90 230h24v20c8 0 10 6 9 12H84c-2-9 1-13 6-15Z" fill="#D0D5DF"/><rect x="88" y="228" width="28" height="7" rx="3.5" fill="#FF453A"/><rect x="84" y="258" width="40" height="6" rx="3" fill="#6F7C92"/>`),

  /* в руке (правая рука, кисть около 179,202) */
  balloon: () => `<g class="sway" style="transform-origin:179px 202px"><path d="M179 202c-6-36 22-50 20-104" fill="none" stroke="#9AA0AE" stroke-width="2"/><ellipse cx="200" cy="64" rx="25" ry="31" fill="#FF453A"/><path d="M196 95h8l-4 7Z" fill="#D93B40"/><path d="M186 52q4-12 14-14" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".55"/></g>`,
  lollipop: () => `<path d="M179 206 196 166" stroke="#F3F4F8" stroke-width="5" stroke-linecap="round"/><circle cx="200" cy="152" r="18" fill="#FF7AB6"/><path d="M189 152a11 11 0 1 0 11-11a6 6 0 1 0 0 12" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`,
  icecream: () => `<circle cx="180" cy="186" r="14" fill="#FFC2D4"/><circle cx="174" cy="176" r="9" fill="#FFF1C9"/><circle cx="187" cy="175" r="8" fill="#B5EAD7"/><circle cx="181" cy="165" r="4" fill="#FF453A"/><path d="M168 194h24l-12 34Z" fill="#E8B168"/><path d="M172 203h16M175 211h10" stroke="#C98C3C" stroke-width="2"/>`,
  coffee: () => `<g class="steam"><path d="M174 172q-4-6 0-12M186 172q4-6 0-12" fill="none" stroke="#C9CED8" stroke-width="3" stroke-linecap="round"/></g><path d="M166 182h28l-3 34a4 4 0 0 1-4 4h-14a4 4 0 0 1-4-4Z" fill="#fff" stroke="#D0D5DF" stroke-width="2"/><rect x="164" y="177" width="32" height="8" rx="4" fill="#7A4A22"/><path d="M167.5 194h25l-1.4 14h-22.2Z" fill="#C98C3C"/>`,
  flag: () => `<path d="M181 208V112" stroke="#8C9AB3" stroke-width="5" stroke-linecap="round"/><path d="M183 114h44l-10 15 10 15h-44Z" fill="#FF9F0A"/><path d="${STAR}" transform="translate(200 129) scale(1.1)" fill="#fff"/>`,
  book: () => `<rect x="160" y="182" width="40" height="48" rx="5" fill="#3D7BFF"/><rect x="160" y="182" width="8" height="48" rx="3" fill="#295FD9"/><rect x="174" y="192" width="20" height="5" rx="2.5" fill="#fff"/><rect x="174" y="202" width="14" height="4" rx="2" fill="#fff" opacity=".7"/>`,
  wand: () => `<path d="M177 208 204 150" stroke="#3A2416" stroke-width="6" stroke-linecap="round"/><path d="M177 208l5-11" stroke="#F3F4F8" stroke-width="6" stroke-linecap="round"/><g class="twinkle"><path d="${STAR}" transform="translate(207 140) scale(2.3)" fill="#FFD60A"/></g><circle class="twinkle d2" cx="228" cy="122" r="3" fill="#FFE27A"/><circle class="twinkle d3" cx="186" cy="122" r="2.5" fill="#FFE27A"/>`,
  sword: () => `<g transform="rotate(16 179 204)"><rect x="175" y="112" width="9" height="80" rx="3" fill="#DCE3EE"/><path d="M175 116l4.5-12 4.5 12Z" fill="#DCE3EE"/><rect x="178.5" y="112" width="2" height="78" fill="#fff" opacity=".7"/><rect x="164" y="188" width="31" height="8" rx="4" fill="#FFC93C"/><rect x="176" y="194" width="7" height="18" rx="3" fill="#7A4A22"/><circle cx="179.5" cy="214" r="5" fill="#FFC93C"/></g>`,
  trophy: () => `<path d="M162 164h-8c0 14 6 18 10 18M198 164h8c0 14-6 18-10 18" fill="none" stroke="#E0A21C" stroke-width="4" stroke-linecap="round"/><path d="M162 160h36v10c0 16-8 26-18 26s-18-10-18-26Z" fill="#FFC93C"/><rect x="176" y="194" width="8" height="10" fill="#E0A21C"/><rect x="166" y="202" width="28" height="9" rx="3" fill="#7A4A22"/><path d="${STAR}" transform="translate(180 176) scale(1.1)" fill="#fff"/>`,

  /* спина: back — за телом, strap — лямки поверх */
  backpack: {
    back: () => `<rect x="66" y="146" width="108" height="76" rx="26" fill="#FF9F0A"/><rect x="58" y="176" width="14" height="30" rx="7" fill="#E08600"/><rect x="168" y="176" width="14" height="30" rx="7" fill="#E08600"/>`,
    strap: () => `<path d="M98 146c-8 14-10 34-8 52M142 146c8 14 10 34 8 52" fill="none" stroke="#E08600" stroke-width="7" stroke-linecap="round"/>`,
  },
  cape: {
    back: () => `<path d="M86 150C40 196 36 240 46 268c26-12 122-12 148 0 10-28 6-72-40-118Z" fill="#E0245E"/><path d="M86 150C60 190 62 236 74 262M154 150c26 40 24 86 12 112" fill="none" stroke="#B81B4B" stroke-width="3" opacity=".6"/>`,
    strap: () => `<circle cx="96" cy="152" r="6" fill="#FFC93C"/><circle cx="144" cy="152" r="6" fill="#FFC93C"/>`,
  },
  butterfly: {
    back: () => mir(`<g class="flap" style="transform-origin:84px 180px"><ellipse cx="46" cy="150" rx="40" ry="32" transform="rotate(-24 46 150)" fill="#FF7AB6"/><ellipse cx="54" cy="202" rx="28" ry="23" transform="rotate(18 54 202)" fill="#7C5CFF"/><circle cx="40" cy="146" r="10" fill="#FFD60A"/><circle cx="52" cy="204" r="7" fill="#5EF2FF"/></g>`),
  },
  wings: {
    back: () => mir(`<g class="flap" style="transform-origin:84px 176px"><path d="M84 170C60 130 30 116 6 124c12 4 16 10 16 16-10 0-16 4-18 10 12 0 18 6 18 12-8 2-12 8-12 14 14-4 22 2 24 8-6 4-6 10-4 16 20-4 40-12 54-24Z" fill="#fff" stroke="#D0D5DF" stroke-width="2.5" stroke-linejoin="round"/></g>`),
  },
  jetpack: {
    back: () => [72, 168].map(x => `<g class="flame" style="transform-origin:${x}px 212px"><path d="M${x - 10} 212h20l-10 30Z" fill="#FF9F0A"/><path d="M${x - 5} 212h10l-5 16Z" fill="#FFE27A"/></g><rect x="${x - 14}" y="150" width="28" height="62" rx="12" fill="#C9CED8"/><rect x="${x - 14}" y="160" width="28" height="8" fill="#FF453A"/>`).join(''),
    strap: () => `<path d="M96 148c-6 16-8 30-6 48M144 148c6 16 8 30 6 48" fill="none" stroke="#6F7C92" stroke-width="6" stroke-linecap="round"/>`,
  },
};

/* Превью вещи для магазина */
function itemThumb(id) {
  const it = ITEMS.find(x => x.id === id);
  const a = ITEM_ART[id];
  if (!it || !a) return '';
  const slot = SLOTS.find(s => s.id === it.slot);
  const u = 't' + (++ART_UID);
  const c = CHAR_ART.mochi;
  const L = k => (a[k] ? a[k](u, c) : '');
  let inner;
  if (typeof a === 'function') inner = a(u, c);
  else if (it.slot === 'top' || it.slot === 'legs') {
    const g = '#D9DCE3', arm = d => `<path d="${d}" stroke="${g}" stroke-width="18" stroke-linecap="round"/>`;
    inner = `<defs><clipPath id="${u}b"><rect x="78" y="140" width="84" height="90" rx="38"/></clipPath></defs>`
      + arm('M86 167 61 202') + (a.sleeve ? a.sleeve(-1) : '') + arm('M154 167 179 202') + (a.sleeve ? a.sleeve(1) : '')
      + `<rect x="95" y="216" width="18" height="38" rx="9" fill="${g}"/><rect x="127" y="216" width="18" height="38" rx="9" fill="${g}"/>` + L('legs')
      + `<rect x="78" y="140" width="84" height="90" rx="38" fill="${g}"/><g clip-path="url(#${u}b)">${L('hip')}${L('body')}</g>` + L('free') + L('over') + L('hood');
  } else inner = L('back') + L('front') + L('strap') + L('free');
  return `<svg class="thumb" viewBox="${it.vb || slot.vb}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${inner}</svg>`;
}

/* ---------- сцены (viewBox 0 0 400 220, земля от y≈168) ---------- */
const sky = (u, a, b, extra) => `<defs><linearGradient id="${u}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/>${extra || ''}<stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="400" height="220" fill="url(#${u}s)"/>`;

const SCENE_ART = {
  meadow: u => sky(u, '#8FD3FF', '#E3F6FF')
    + `<style>@keyframes ${u}bird{0%{transform:translate(430px,0)}100%{transform:translate(-470px,-14px)}}.${u}bird{animation:${u}bird 17s linear infinite}@keyframes ${u}ball{0%{transform:translate(-60px,0) rotate(0)}100%{transform:translate(470px,0) rotate(900deg)}}.${u}ball{transform-box:fill-box;transform-origin:center;animation:${u}ball 12s linear infinite}</style>`
    + `<circle class="glow" cx="336" cy="44" r="24" fill="#FFE27A"/><g class="drift" fill="#fff" opacity=".92"><ellipse cx="76" cy="52" rx="34" ry="12"/><ellipse cx="100" cy="43" rx="22" ry="12"/></g><g class="drift d2" fill="#fff" opacity=".92"><ellipse cx="250" cy="78" rx="28" ry="9"/></g>`
    + `<g class="${u}bird"><path d="M60 58q6-7 12 0q6-7 12 0" fill="none" stroke="#5A6B80" stroke-width="2.4" stroke-linecap="round"/></g>`
    + `<path d="M0 150q100-50 220-8t180-14v92H0Z" fill="#9BE07F"/><path d="M0 172q120-26 240-8t160-6v62H0Z" fill="#6FCF60"/>`
    + [[36, 190, '#fff'], [70, 204, '#FFD60A'], [330, 196, '#FF7AB6'], [366, 208, '#fff'], [300, 210, '#FFD60A']].map(f => `<circle cx="${f[0]}" cy="${f[1]}" r="4" fill="${f[2]}"/>`).join('')
    + `<g class="${u}ball"><circle cx="0" cy="200" r="8" fill="#FF5A5F"/><path d="M-8 200h16M0 192v16" stroke="#fff" stroke-width="1.6"/></g>`
    + `<g class="floaty"><g transform="translate(150 94)"><g class="flap" style="transform-origin:0px 0px"><ellipse cx="-5" cy="0" rx="5" ry="7" fill="#FF7AB6"/><ellipse cx="5" cy="0" rx="5" ry="7" fill="#B79CFF"/></g><circle r="1.6" fill="#2B2B33"/></g></g>`,
  classroom: u => `<rect width="400" height="220" fill="#F3E3C3"/>`
    + `<style>@keyframes ${u}pp{0%{transform:translate(-70px,8px)}50%{transform:translate(200px,-6px)}100%{transform:translate(470px,10px)}}.${u}pp{animation:${u}pp 15s ease-in-out infinite}</style>`
    + `<rect x="46" y="22" width="308" height="112" rx="8" fill="#2F6B4F" stroke="#9A6A3C" stroke-width="8"/>`
    + `<text x="68" y="76" font-family="Nunito, ui-rounded, system-ui, sans-serif" font-weight="800" font-size="34" fill="#fff" opacity=".85">Aa Bb Cc</text><path d="M68 98h120M68 112h78" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".5"/><path d="M270 60l14 30 26-48" fill="none" stroke="#FFE27A" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>`
    + `<rect x="150" y="134" width="60" height="6" rx="3" fill="#9A6A3C"/><rect y="166" width="400" height="54" fill="#C88F5C"/><path d="M0 166h400" stroke="#A87242" stroke-width="3"/><path d="M60 166l-24 54M150 166l-12 54M250 166l12 54M340 166l24 54" stroke="#B37E4C" stroke-width="2"/>`
    + `<g class="${u}pp"><g transform="translate(0 44)"><path d="M0 0 30 7-18 12 6-7Z" fill="#FAF4E6" stroke="#C9B48A" stroke-width="1"/><path d="M6-7 12 6" stroke="#C9B48A" stroke-width="1"/></g></g>`,
  beach: u => sky(u, '#7FD4FF', '#E9F9FF')
    + `<style>@keyframes ${u}gull{0%{transform:translate(-60px,0)}100%{transform:translate(470px,-12px)}}.${u}gull{animation:${u}gull 15s linear infinite}@keyframes ${u}boat{0%{transform:translate(-80px,0)}100%{transform:translate(460px,0)}}.${u}boat{animation:${u}boat 24s linear infinite}</style>`
    + `<circle class="glow" cx="70" cy="48" r="26" fill="#FFE27A"/><rect y="118" width="400" height="60" fill="#35B7E8"/><g class="waves"><path d="M0 132q25-6 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0M20 150q25-6 50 0t50 0 50 0 50 0 50 0 50 0 50 0" fill="none" stroke="#fff" stroke-width="2.5" opacity=".5"/></g>`
    + `<g class="${u}gull"><path d="M60 42q7-8 14 0q7-8 14 0" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></g>`
    + `<g class="${u}boat"><g transform="translate(0 150)"><path d="M-14 8h28l-5 8h-18Z" fill="#E5383B"/><path d="M0 8V-14l14 20Z" fill="#fff"/><path d="M0 8V-10l-10 18Z" fill="#F2F6FA"/><path d="M0 8V-16" stroke="#6B4423" stroke-width="2"/></g></g>`
    + `<path d="M0 170q200-22 400 0v50H0Z" fill="#FFE1A6"/><path d="M344 176c-4-40 2-70 12-96" fill="none" stroke="#9A6A3C" stroke-width="8" stroke-linecap="round"/>`
    + `<g class="wobble" fill="#3FB56A"><ellipse cx="330" cy="76" rx="30" ry="9" transform="rotate(-24 330 76)"/><ellipse cx="382" cy="78" rx="30" ry="9" transform="rotate(24 382 78)"/><ellipse cx="350" cy="62" rx="26" ry="8" transform="rotate(-70 350 62)"/><ellipse cx="372" cy="60" rx="28" ry="8" transform="rotate(-116 372 60)"/></g>`,
  snow: u => sky(u, '#BCD9FF', '#F3F9FF')
    + `<path d="M0 150q110-46 220-10t180-12v92H0Z" fill="#E6F0FF"/><path d="M0 174q140-22 260-6t140-8v60H0Z" fill="#fff"/>`
    + [[54, 150, 1.15], [344, 146, 1], [300, 160, .7]].map(p => `<g transform="translate(${p[0]} ${p[1]}) scale(${p[2]})"><path d="M0-58 22-16H-22Z" fill="#2E7D5B"/><path d="M0-36 28 8H-28Z" fill="#2E7D5B"/><rect x="-4" y="8" width="8" height="12" fill="#7A4A22"/><path d="M0-58 9-40H-9Z" fill="#fff"/></g>`).join('')
    + `<g class="snowfall" fill="#fff">` + [[30, 30], [90, 70], [150, 24], [210, 90], [262, 40], [320, 76], [372, 28], [120, 120], [236, 136], [60, 110]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="2.6"/>`).join('') + `</g>`,
  sunset: u => sky(u, '#FF6B6B', '#FFD9A0', '<stop offset=".55" stop-color="#FFA36B"/>')
    + `<style>@keyframes ${u}bird{0%{transform:translate(430px,0)}100%{transform:translate(-470px,20px)}}.${u}bird{animation:${u}bird 20s linear infinite}</style>`
    + `<circle class="glow" cx="200" cy="150" r="52" fill="#FFF1C9" opacity=".9"/><path d="M0 160q120-40 230-10t170-18v88H0Z" fill="#D9773F"/><path d="M0 178q150-24 270-6t130-8v56H0Z" fill="#B5562B"/>`
    + `<g class="${u}bird" stroke="#5B2E1A" stroke-width="2" fill="none" stroke-linecap="round"><path d="M40 60q5-6 10 0q5-6 10 0"/><path d="M78 72q4-5 8 0q4-5 8 0"/><path d="M120 54q5-6 10 0q5-6 10 0"/></g>`
    + [[52, 170, 1], [350, 164, .85]].map(p => `<g transform="translate(${p[0]} ${p[1]}) scale(${p[2]})" fill="none" stroke="#5B2E1A" stroke-width="11" stroke-linecap="round"><path d="M0 8v-52"/><path d="M0-14h-14v-14M0-22h14v-12"/></g>`).join(''),
  city: u => sky(u, '#141B3C', '#3F2F73')
    + `<style>@keyframes ${u}car{from{transform:translateX(-150px)}to{transform:translateX(470px)}}.${u}car{animation:${u}car 10s linear infinite}@keyframes ${u}pln{from{transform:translate(460px,0)}to{transform:translate(-520px,0)}}.${u}pln{animation:${u}pln 19s linear infinite}</style>`
    + `<circle cx="324" cy="44" r="20" fill="#FFF1C9"/><circle cx="316" cy="40" r="18" fill="#1B2148" opacity=".55"/>`
    + `<g class="${u}pln"><path d="M60 40l22-5-5 5 5 5Z" fill="#C3CBDD"/><circle class="blink-led" cx="60" cy="40" r="2" fill="#FF453A"/></g>`
    + [[40, 30], [96, 62], [150, 26], [220, 50], [270, 20], [372, 84], [16, 86]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="1.6" fill="#fff" opacity=".8"/>`).join('')
    + [[0, 96, 56], [50, 70, 48], [104, 110, 44], [152, 58, 60], [216, 100, 50], [270, 76, 56], [330, 104, 70]].map((b, i) => `<rect x="${b[0]}" y="${b[1]}" width="${b[2]}" height="${180 - b[1]}" fill="${i % 2 ? '#0F1433' : '#171D45'}"/>` + [0, 1, 2].map(r => [0, 1, 2].map(k => ((i + r + k) % 3 ? `<rect x="${b[0] + 8 + k * 14}" y="${b[1] + 10 + r * 18}" width="7" height="9" rx="1.5" fill="#FFE27A" opacity=".85"/>` : '')).join('')).join('')).join('')
    + `<rect y="172" width="400" height="48" fill="#1B1F3F"/><path d="M0 196h400" stroke="#FFE27A" stroke-width="3" stroke-dasharray="22 18" opacity=".5"/>`
    + `<g class="${u}car"><g transform="translate(0 186)"><path d="M-26 0q4-13 12-14h22q10 1 14 14Z" fill="#E5383B"/><rect x="-26" y="-2" width="54" height="10" rx="3" fill="#C72C2F"/><circle cx="-15" cy="9" r="5" fill="#2B2B33"/><circle cx="17" cy="9" r="5" fill="#2B2B33"/><ellipse cx="34" cy="1" rx="10" ry="4" fill="#FFF1A8" opacity=".75"/><rect x="26" y="-3" width="5" height="5" rx="1.5" fill="#FFF1C9"/></g></g>`,
  sea: u => sky(u, '#2BC0E4', '#0B5C9E')
    + `<style>@keyframes ${u}fish{from{transform:translateX(440px)}to{transform:translateX(-470px)}}.${u}fish{animation:${u}fish 13s linear infinite}@keyframes ${u}gull{0%{transform:translate(-60px,0)}100%{transform:translate(470px,-10px)}}.${u}gull{animation:${u}gull 16s linear infinite}</style>`
    + `<path d="M60 0 20 170h60L110 0ZM230 0l-30 170h70L290 0Z" fill="#fff" opacity=".08"/>`
    + `<g class="bubbles" fill="none" stroke="#fff" stroke-width="2" opacity=".7"><circle cx="50" cy="120" r="6"/><circle cx="66" cy="84" r="4"/><circle cx="344" cy="100" r="7"/><circle cx="326" cy="60" r="4"/><circle cx="200" cy="40" r="5"/></g>`
    + `<g class="${u}fish"><g transform="translate(0 100)"><path d="M0 0q16-13 34 0-16 13-34 0Z" fill="#7CF5FF"/><path d="M34 0l12-9v18Z" fill="#43D3F0"/><circle cx="9" cy="-2" r="2" fill="#13324A"/></g></g>`
    + `<g class="${u}gull"><path d="M60 46q7-8 14 0q7-8 14 0" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></g>`
    + `<g transform="translate(300 128)"><path d="M0 0q16-14 34 0-18 14-34 0Z" fill="#FFB45C"/><path d="M34 0l12-9v18Z" fill="#FF8A3D"/><circle cx="9" cy="-2" r="2" fill="#2B2B33"/></g>`
    + `<path d="M0 176q200-18 400 0v44H0Z" fill="#EAD9A6"/><path d="M30 178c-10-22 10-34 0-60M46 180c8-20-8-30 2-52M362 178c10-24-10-36 0-64M378 180c-8-18 8-30-2-48" fill="none" stroke="#2FAE74" stroke-width="7" stroke-linecap="round"/>`,
  space: u => sky(u, '#090A22', '#2C1C63')
    + `<style>@keyframes ${u}cmt{0%,86%{transform:translate(0,0);opacity:0}88%{opacity:1}100%{transform:translate(-500px,210px);opacity:0}}.${u}cmt{animation:${u}cmt 15s linear infinite}</style>`
    + [[24, 30], [70, 80], [110, 22], [160, 60], [210, 26], [250, 96], [300, 40], [352, 70], [384, 20], [40, 130], [330, 124], [190, 118]].map((p, i) => `<circle class="${i % 3 ? '' : 'twinkle'}" cx="${p[0]}" cy="${p[1]}" r="${i % 2 ? 1.4 : 2.2}" fill="#fff"/>`).join('')
    + `<g transform="translate(316 58)"><g class="spin"><ellipse rx="44" ry="10" fill="none" stroke="#FFD9A0" stroke-width="4" transform="rotate(-18)"/></g><circle r="24" fill="#FF9F6B"/><path d="M-22-6q22 10 44-2" fill="none" stroke="#E3743F" stroke-width="5" opacity=".7"/></g><circle cx="64" cy="52" r="12" fill="#B5EAD7"/>`
    + `<path class="shoot" d="M300 40l-16 7" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`
    + `<g class="${u}cmt"><g transform="translate(410 14)"><path d="M0 0 40-12M2 6 46 2" stroke="#8FD8FF" stroke-width="2.5" stroke-linecap="round" opacity=".7"/><circle r="8" fill="#8FD8FF" opacity=".35"/><circle r="4.5" fill="#EAF6FF"/></g></g>`
    + `<path d="M0 174q200-26 400 0v46H0Z" fill="#8E93A8"/><g fill="#757A90"><ellipse cx="60" cy="198" rx="22" ry="7"/><ellipse cx="330" cy="194" rx="28" ry="8"/><ellipse cx="200" cy="208" rx="16" ry="5"/></g>`,
};

function sceneSVG(id, cls) {
  const f = SCENE_ART[id] || SCENE_ART.meadow;
  return `<svg class="${cls || 'stage-bg'}" viewBox="0 0 400 220" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${f('s' + (++ART_UID))}</svg>`;
}

/* ---------- флаги (36×36) ---------- */
const FLAGS = {
  en: `<rect width="36" height="36" fill="#012169"/><path d="M0 0 36 36M36 0 0 36" stroke="#fff" stroke-width="7"/><path d="M0 0 36 36M36 0 0 36" stroke="#C8102E" stroke-width="2.6"/><path d="M18 0v36M0 18h36" stroke="#fff" stroke-width="11"/><path d="M18 0v36M0 18h36" stroke="#C8102E" stroke-width="6.5"/>`,
  it: `<rect width="12" height="36" fill="#009246"/><rect x="12" width="12" height="36" fill="#fff"/><rect x="24" width="12" height="36" fill="#CE2B37"/>`,
  de: `<rect width="36" height="12" fill="#111"/><rect y="12" width="36" height="12" fill="#DD0000"/><rect y="24" width="36" height="12" fill="#FFCE00"/>`,
  fr: `<rect width="12" height="36" fill="#0055A4"/><rect x="12" width="12" height="36" fill="#fff"/><rect x="24" width="12" height="36" fill="#EF4135"/>`,
  es: `<rect width="36" height="36" fill="#AA151B"/><rect y="9" width="36" height="18" fill="#F1BF00"/>`,
  pt: `<rect width="36" height="36" fill="#DA291C"/><rect width="14.5" height="36" fill="#046A38"/><circle cx="14.5" cy="18" r="6.2" fill="#FFE000"/><rect x="11.8" y="14.6" width="5.4" height="6.6" rx="2" fill="#DA291C" stroke="#fff" stroke-width="1"/>`,
  pl: `<rect width="36" height="18" fill="#fff"/><rect y="18" width="36" height="18" fill="#DC143C"/>`,
  tr: `<rect width="36" height="36" fill="#E30A17"/><circle cx="15" cy="18" r="8" fill="#fff"/><circle cx="17.2" cy="18" r="6.4" fill="#E30A17"/><path d="${STAR}" transform="translate(24.5 18) rotate(-18) scale(.5)" fill="#fff"/>`,
  ja: `<rect width="36" height="36" fill="#fff"/><circle cx="18" cy="18" r="8" fill="#BC002D"/>`,
  ko: `<rect width="36" height="36" fill="#fff"/><g transform="rotate(-33 18 18)"><circle cx="18" cy="18" r="7.5" fill="#CD2E3A"/><path d="M10.5 18a7.5 7.5 0 0 0 15 0a3.75 3.75 0 0 0-7.5 0a3.75 3.75 0 0 1-7.5 0Z" fill="#0047A0"/></g>`
    + [[7, 7.5, 56], [29, 7.5, -56], [7, 28.5, -56], [29, 28.5, 56]].map(p => `<g transform="translate(${p[0]} ${p[1]}) rotate(${p[2]})" fill="#111"><rect x="-4" y="-3.1" width="8" height="1.5"/><rect x="-4" y="-.75" width="8" height="1.5"/><rect x="-4" y="1.6" width="8" height="1.5"/></g>`).join(''),
};
const FLAG_COLORS = ['#5E5CE6', '#FF9F0A', '#30B158', '#FF375F', '#0A84FF', '#AF52DE', '#00B894'];

function flagSVG(lang) {
  if (FLAGS[lang.id]) return `<svg viewBox="0 0 36 36" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${FLAGS[lang.id]}</svg>`;
  const col = lang.color || FLAG_COLORS[0];
  const ab = (lang.name || '?').trim().slice(0, 2).toUpperCase();
  return `<svg viewBox="0 0 36 36" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><rect width="36" height="36" fill="${col}"/><text x="18" y="23.5" text-anchor="middle" font-family="Nunito, ui-rounded, system-ui, sans-serif" font-weight="800" font-size="14" fill="#fff">${ab.replace(/[&<>"']/g, '')}</text></svg>`;
}

/* ---------- иконки интерфейса ---------- */
const IC = {
  cards: `<rect x="3" y="7" width="13" height="14" rx="3"/><path d="M8 7V5.5A2.5 2.5 0 0 1 10.500 3H18.500A2.500 2.500 0 0 1 21 5.500V14.500A2.500 2.500 0 0 1 18.500 17H16"/>`,
  shirt: `<path d="M8.500 3.500 3 6.500l2 4 2.500-1V20h9V9.500l2.500 1 2-4-5.500-3c-.5 1.500-1.800 2.500-3.500 2.500s-3-1-3.500-2.500Z"/>`,
  chart: `<path d="M5 20v-8M12 20V4M19 20v-5" stroke-width="2.6"/>`,
  plus: `<path d="M12 5v14M5 12h14"/>`,
  x: `<path d="M6 6l12 12M18 6 6 18"/>`,
  check: `<path d="M5 12.500 10 17.500 19.500 7"/>`,
  back: `<path d="M15 5l-7 7 7 7"/>`,
  next: `<path d="M9 5l7 7-7 7"/>`,
  flip: `<path d="M4 9a8 8 0 0 1 14.500-3.500L20 7.500M20 3.500v4h-4M20 15a8 8 0 0 1-14.500 3.500L4 16.500M4 20.500v-4h4"/>`,
  speaker: `<path d="M4 10v4h3.500L12 18V6L7.500 10ZM15.500 9a4 4 0 0 1 0 6M18 6.500a7.500 7.500 0 0 1 0 11"/>`,
  bolt: `<path d="M13 3 5 13.500h5.500L10 21l8.500-11H13Z" fill="currentColor" stroke-width="1.5"/>`,
  target: `<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>`,
  lock: `<rect x="5.500" y="11" width="13" height="9" rx="2.500"/><path d="M8.500 11V8a3.500 3.500 0 0 1 7 0v3"/>`,
  more: `<circle cx="5.500" cy="12" r="1.600" fill="currentColor"/><circle cx="12" cy="12" r="1.600" fill="currentColor"/><circle cx="18.500" cy="12" r="1.600" fill="currentColor"/>`,
  trash: `<path d="M5 7h14M10 7V4.500h4V7M7 7l1 12.500h8L17 7"/>`,
  list: `<path d="M8.500 7h11M8.500 12h11M8.500 17h11"/><circle cx="4.500" cy="7" r="1" fill="currentColor"/><circle cx="4.500" cy="12" r="1" fill="currentColor"/><circle cx="4.500" cy="17" r="1" fill="currentColor"/>`,
  gift: `<rect x="4" y="10" width="16" height="10" rx="2"/><path d="M3 7h18v3H3ZM12 7v13M12 7c-1-3-5-4-5-1.500S10 7 12 7Zm0 0c1-3 5-4 5-1.500S14 7 12 7Z"/>`,
  snow: `<path d="M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9M12 6l-2-2M12 6l2-2M12 18l-2 2M12 18l2 2"/>`,
  dice: `<rect x="4" y="4" width="16" height="16" rx="4"/><circle cx="9" cy="9" r="1.300" fill="currentColor"/><circle cx="15" cy="15" r="1.300" fill="currentColor"/><circle cx="15" cy="9" r="1.300" fill="currentColor"/><circle cx="9" cy="15" r="1.300" fill="currentColor"/>`,
  cloud: `<path d="M7 18.500a4 4 0 0 1-.500-7.970A5.500 5.500 0 0 1 17.200 9.200 4.700 4.700 0 0 1 17 18.500Z"/>`,
  copy: `<rect x="8" y="8" width="12" height="12" rx="2.500"/><path d="M16 8V6.500A2.500 2.500 0 0 0 13.500 4H6.500A2.500 2.500 0 0 0 4 6.500v7A2.500 2.500 0 0 0 6.500 16H8"/>`,
  star: `<path d="M12 3.500l2.600 5.400 5.900.800-4.300 4.100 1 5.900L12 16.900l-5.200 2.800 1-5.900-4.300-4.100 5.900-.800Z" fill="currentColor" stroke-width="1.500"/>`,
  flame: `<path d="M12 2.500c.800 3.700 5.500 5.600 5.500 11A5.500 5.500 0 0 1 12 19a5.500 5.500 0 0 1-5.500-5.500c0-2.200.900-3.600 2.100-4.900.300 1.700 1.100 2.700 2.200 2.900C10.500 8.300 11 5 12 2.500Z" fill="currentColor" stroke="none"/>`,
  sparkle: `<path d="M12 3l1.800 5.200L19 10l-5.200 1.800L12 17l-1.800-5.200L5 10l5.200-1.800ZM19 16l.700 1.800 1.800.700-1.800.700L19 21l-.700-1.800-1.800-.700 1.800-.700Z" fill="currentColor" stroke="none"/>`,
  swap: `<path d="M7 4 3.500 7.500 7 11M3.500 7.500H17M17 13l3.500 3.500L17 20M20.500 16.500H7"/>`,
  edit: `<path d="M4 20l1-4.500L16 4.500l3.500 3.500L8.500 19Z"/>`,
  flag: `<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>`,
  book: `<path d="M4 19.500A2.500 2.500 0 0 1 6.500 17H20"/><path d="M6.500 2H20v20H6.500A2.500 2.500 0 0 1 4 19.500v-15A2.500 2.500 0 0 1 6.500 2Z"/>`,
  info: `<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.500h.01"/>`,
  sword: `<path d="M14.500 3.500 20.500 9.500 11 19H5v-6ZM14.500 3.500 17 1l6 6-2.500 2.500M6 14l4 4"/>`,
  shield: `<path d="M12 3l7 3v5c0 4.500-3 8-7 10-4-2-7-5.500-7-10V6Z"/>`,
  castle: `<path d="M4 20V9l3 2V7l3 2V5l2-1.500L14 5v4l3-2v4l3-2v11Z"/><path d="M10 20v-4h4v4"/>`,
};
function icon(name, size) {
  const s = size || 22;
  return `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${IC[name] || ''}</svg>`;
}
const COIN = `<svg class="coin" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="10.500" fill="#F2A900"/><circle cx="12" cy="12" r="8" fill="#FFD23F"/><path d="${STAR}" transform="translate(12 12.300) scale(.78)" fill="#C98600"/></svg>`;
const CHEST = open => `<svg class="chest-svg" viewBox="0 0 64 56" aria-hidden="true" focusable="false">`
  + (open
    ? `<path d="M8 22 12 4h40l4 18Z" fill="#9A5B22"/><path d="M12 8h40" stroke="#FFC93C" stroke-width="4"/><ellipse cx="32" cy="24" rx="20" ry="6" fill="#FFE27A"/>`
    : `<path d="M8 26c0-10 8-16 24-16s24 6 24 16Z" fill="#B46A2A"/><path d="M8 26c0-10 8-16 24-16s24 6 24 16" fill="none" stroke="#7A4A22" stroke-width="3"/>`)
  + `<rect x="8" y="24" width="48" height="26" rx="5" fill="#B46A2A" stroke="#7A4A22" stroke-width="3"/><path d="M20 24v26M44 24v26" stroke="#FFC93C" stroke-width="4"/><rect x="27" y="28" width="10" height="12" rx="3" fill="#FFC93C" stroke="#B87D0A" stroke-width="2"/></svg>`;

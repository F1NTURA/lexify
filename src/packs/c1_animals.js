/* =====================================================================
   Studiare — пакет c1: животные (18 персонажей)
   ===================================================================== */
(() => {
  'use strict';

  /* ---------- помощники ---------- */
  const r1 = v => Math.round(v * 10) / 10;
  /* точка на эллипсе вокруг (cx,cy); deg: −90 — верх, 0 — право, 180 — лево */
  const ell = (cx, cy, rx, ry, deg) => { const a = deg * Math.PI / 180; return [r1(cx + rx * Math.cos(a)), r1(cy + ry * Math.sin(a))]; };
  const steps = (from, to, n) => Array.from({ length: n }, (_, i) => from + (to - from) * i / (n - 1));
  /* в шапке уши съезжают по голове вниз-вбок (рисуй левое, mir отразит) */
  const tilt = (s, hat, deg) => hat ? `<g transform="rotate(${-deg} 120 98)">${s}</g>` : s;
  /* кольцо кружков вокруг головы (грива, шерсть) */
  const ring = (cx, cy, rx, ry, from, to, n, r, keep) => steps(from, to, n).map(t => ell(cx, cy, rx, ry, t))
    .filter(p => !keep || keep(p)).map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="${r}"/>`).join('');
  /* иголки ёжика: треугольники от эллипса rin к эллипсу rout */
  const spikes = (rin, rout, from, to, n, col, keep) => {
    const w = (to - from) / (n - 1) * 0.62;
    const d = steps(from, to, n).map(t => {
      const tip = ell(120, 100, rout[0], rout[1], t);
      if (keep && !keep(tip)) return '';
      const a = ell(120, 100, rin[0], rin[1], t - w), b = ell(120, 100, rin[0], rin[1], t + w);
      return `M${a[0]} ${a[1]}L${tip[0]} ${tip[1]}L${b[0]} ${b[1]}Z`;
    }).join('');
    return d ? `<path d="${d}" fill="${col}"/>` : '';
  };
  /* полосатый хвост */
  const ringTail = (d, col, stripe, w, dash) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`
    + `<path d="${d}" fill="none" stroke="${stripe}" stroke-width="${w}" stroke-dasharray="${dash || '8 10'}"/>`;
  /* виляющий хвост: (x,y) — основание */
  const wag = (x, y, s) => `<g class="wag" style="transform-origin:${x}px ${y}px">${s}</g>`;
  /* пятно неправильной формы */
  const blot = (x, y, s, rot) => `<path d="M-10-8C-2-14 10-12 12-4 14 6 6 12-2 11-10 10-16 0-10-8Z" transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"/>`;

  CHAR_LIST.push(
    { id: 'c1_chick', name: 'Цыпа', price: 150, bio: 'Цыплёнок. Вылупился прямо на уроке и сразу попросил словарь.' },
    { id: 'c1_hamster', name: 'Хомка', price: 180, bio: 'Хомяк. Набивает щёки словами про запас — на всю зиму хватит.' },
    { id: 'c1_mouse', name: 'Сырок', price: 220, bio: 'Мышонок. Грызёт гранит науки мелкими кусочками.' },
    { id: 'c1_duckling', name: 'Плюх', price: 260, bio: 'Утёнок. Гадкий? Нет, просто ещё не все слова выучил.' },
    { id: 'c1_piglet', name: 'Чуня', price: 300, bio: 'Поросёнок. Радостно хрюкает на каждый верный ответ.' },
    { id: 'c1_sheep', name: 'Кудряшка', price: 340, bio: 'Овечка. Считает слова вместо овец и засыпает отличницей.' },
    { id: 'c1_hedgehog', name: 'Колюня', price: 380, bio: 'Ёжик. Носит слова на иголках, чтобы ни одно не потерялось.' },
    { id: 'c1_cow', name: 'Зорька', price: 420, bio: 'Корова. Пережёвывает каждое слово дважды — это и есть интервальное повторение.' },
    { id: 'c1_owl', name: 'Угу', price: 480, bio: 'Сова. Учит слова по ночам, а днём делает вид, что всегда их знала.' },
    { id: 'c1_koala', name: 'Эвка', price: 520, bio: 'Коала. Спит двадцать часов в сутки, а оставшиеся четыре зубрит.' },
    { id: 'c1_fawn', name: 'Ромашка', price: 560, bio: 'Оленёнок. Стесняется громких слов, зато тихие знает все.' },
    { id: 'c1_monkey', name: 'Кокос', price: 600, bio: 'Обезьянка. Повторяет за диктором всё, даже кашель.' },
    { id: 'c1_raccoon', name: 'Шуршик', price: 680, bio: 'Енот. Полощет ошибки, пока от них не останется ни пятнышка.' },
    { id: 'c1_elephant', name: 'Боня', price: 750, bio: 'Слонёнок. Ничего не забывает — проверено карточками.' },
    { id: 'c1_giraffe', name: 'Вышка', price: 820, bio: 'Жираф. Видит ответ издалека, но всё равно учит честно.' },
    { id: 'c1_redpanda', name: 'Огонёк', price: 900, bio: 'Красная панда. Пончику не родня, но тоже любит поваляться с учебником.' },
    { id: 'c1_tiger', name: 'Полосик', price: 1050, bio: 'Тигрёнок. Каждая полоска — выученная тема, скоро места не останется.' },
    { id: 'c1_lion', name: 'Лёва', price: 1200, bio: 'Львёнок. Царь зверей, но корону получил только за серию в сто дней.' }
  );
  CHAR_LIST.sort((a, b) => a.price - b.price);

  Object.assign(CHAR_ART, {
    /* сова: большие глаза в светлых дисках, перьевые ушки, клюв */
    c1_owl: {
      body: '#9C7656', dark: '#74533A', belly: '#F4E4CA', cheek: '#FF9BAA', eyeStyle: 'big', noMouth: true,
      ears: (c, hat) => hat ? '' : mir(`<path d="M68 70 58 20 106 50Z" fill="${c.dark}"/><path d="M72 60 66 36 92 50Z" fill="#C49A70"/>`),
      mask: c => mir(`<circle cx="98" cy="101" r="27" fill="#EBD3AE"/>`) + `<path d="M68 70Q98 58 120 82 142 58 172 70" fill="none" stroke="${c.dark}" stroke-width="7" stroke-linecap="round"/>`,
      nose: () => `<path d="M111 114h18l-9 13Z" fill="#FFAA2B" stroke="#E08A00" stroke-width="2" stroke-linejoin="round"/>`,
      torso: () => `<path d="${[[108, 178], [124, 178], [100, 192], [116, 192], [132, 192], [108, 206], [124, 206]].map(p => `M${p[0]} ${p[1]}l4 4 4-4`).join('')}" fill="none" stroke="#C9A77C" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`,
    },

    /* ёжик: иголки вокруг головы и чёлка-зигзаг */
    c1_hedgehog: {
      body: '#F6D8B4', dark: '#DDB58A', belly: '#FFF3E2', cheek: '#FF9BAA', mouthDy: 6,
      ears: (c, hat) => {
        const keep = hat ? p => p[1] > 62 : null;
        return spikes([54, 50], [86, 82], -200, 20, 16, '#6E4C33', keep)
          + spikes([54, 50], [78, 72], -192, 12, 15, '#8F6647', keep)
          + (hat ? '' : mir(`<circle cx="80" cy="54" r="11" fill="${c.body}"/><circle cx="80" cy="55" r="5.5" fill="#F7A9B8"/>`));
      },
      mask: () => `<path d="M40 30H200V74${steps(186, 54, 12).map((x, i) => `L${r1(x)} ${i % 2 ? 66 : 78}`).join('')}V30Z" fill="#8F6647"/>`,
      nose: () => `<ellipse cx="120" cy="111" rx="7" ry="5.5" fill="#2E2226"/><ellipse cx="118" cy="109" rx="2.2" ry="1.4" fill="#fff" opacity=".5"/>`,
    },

    /* енот: тёмная полоса-маска, белые брови и мордочка, полосатый хвост */
    c1_raccoon: {
      body: '#A3A8B4', dark: '#7D8391', belly: '#E9EBF0', cheek: null, eye: '#FFFFFF', pupil: '#2E2E38', mouthDy: 14,
      ears: (c, hat) => mir(tilt(`<ellipse cx="76" cy="50" rx="17" ry="21" transform="rotate(-28 76 50)" fill="${c.dark}"/><ellipse cx="78" cy="54" rx="9" ry="12" transform="rotate(-28 78 54)" fill="#E9EBF0"/>`, hat, 30)),
      mask: () => mir(`<ellipse cx="92" cy="80" rx="20" ry="8" transform="rotate(-10 92 80)" fill="#F4F5F8"/><path d="M48 98C62 84 88 84 104 92Q114 98 120 102V116Q112 112 102 116C88 122 66 120 48 110Z" fill="#3B3F4A"/>`)
        + `<path d="M120 52V100" stroke="#3B3F4A" stroke-width="8" stroke-linecap="round"/><ellipse cx="120" cy="136" rx="30" ry="21" fill="#F4F5F8"/>`,
      nose: () => `<ellipse cx="120" cy="124" rx="6.5" ry="4.5" fill="#2E2E38"/>`,
      back: () => wag(150, 224, ringTail('M150 224c30 10 56 4 62-26', '#A3A8B4', '#3B3F4A', 20, '9 9') + `<circle cx="212" cy="198" r="10" fill="#3B3F4A"/>`),
    },

    /* коала: большие пушистые уши и крупный нос */
    c1_koala: {
      body: '#9EA8B8', dark: '#7F899A', belly: '#E8EBF0', cheek: '#FFA6B6', mouthDy: 16, eyeRx: 6.5, eyeRy: 8.5,
      ears: (c, hat) => mir(tilt(`<g fill="#F4F5F8">${ring(60, 68, 25, 25, 115, 295, 7, 8)}</g><circle cx="60" cy="68" r="27" fill="${c.body}"/><circle cx="62" cy="70" r="16" fill="#F4F5F8"/>`, hat, 8)),
      nose: () => `<rect x="108" y="100" width="24" height="28" rx="12" fill="#3B3640"/><ellipse cx="114" cy="108" rx="3" ry="4.5" fill="#fff" opacity=".3"/>`,
    },

    /* овечка: облако шерсти вокруг кремовой мордочки, тёмные ножки */
    c1_sheep: {
      body: '#FFFFFF', dark: '#5E4E58', line: '#DCD5E0', belly: null, cheek: '#FFA6B6',
      ears: (c, hat) => `<g fill="#fff" stroke="${c.line}" stroke-width="2">${ring(120, 98, 62, 56, -205, 25, 13, 17, hat ? p => p[1] > 58 : null)}</g>`
        + mir(`<ellipse cx="50" cy="100" rx="20" ry="9" transform="rotate(22 50 100)" fill="#E9C9B4"/>`),
      mask: c => `<ellipse cx="120" cy="114" rx="50" ry="44" fill="#FBE6D4"/><g fill="#fff" stroke="${c.line}" stroke-width="2">${[84, 102, 120, 138, 156].map(x => `<circle cx="${x}" cy="${x === 120 ? 70 : 68}" r="13"/>`).join('')}</g>`,
      nose: () => `<path d="M114 110h12l-6 6Z" fill="#E8A0A8"/>`,
      torso: c => `<path d="M96 168q6-7 12 0M126 164q6-7 12 0M110 154q6-7 12 0M92 210q6-7 12 0M136 208q6-7 12 0" fill="none" stroke="${c.line}" stroke-width="2.5" stroke-linecap="round"/>`,
      back: c => `<circle cx="160" cy="222" r="12" fill="#fff" stroke="${c.line}" stroke-width="2"/>`,
    },

    /* поросёнок: пятачок, ушки-треугольники, хвостик-пружинка */
    c1_piglet: {
      body: '#FFB8C9', dark: '#F28EAA', belly: '#FFD9E2', cheek: '#FF7A9A', mouthDy: 14,
      ears: (c, hat) => mir(tilt(`<path d="M68 66C58 50 56 32 60 20 76 24 96 36 106 50Z" fill="${c.body}"/><path d="M62 22C70 26 78 34 80 44 72 42 64 36 62 22Z" fill="${c.dark}"/>`, hat, 34)),
      nose: () => `<ellipse cx="120" cy="117" rx="17" ry="12" fill="#FF9AB5"/><ellipse cx="113" cy="117" rx="3.2" ry="4.8" fill="#C4566F"/><ellipse cx="127" cy="117" rx="3.2" ry="4.8" fill="#C4566F"/>`,
      back: c => wag(156, 212, `<path d="M156 212c10-6 20-2 18 6s-12 6-10-2 10-10 18-6" fill="none" stroke="${c.dark}" stroke-width="4.5" stroke-linecap="round"/>`),
    },

    /* корова: пятна, рожки, розовая мордочка */
    c1_cow: {
      body: '#FFFFFF', dark: '#E6E0DA', line: '#D9D1C9', belly: null, cheek: '#FFA6B6', foot: '#4A3F3C', mouthDy: 22,
      ears: (c, hat) => mir(`<ellipse cx="48" cy="80" rx="21" ry="10" transform="rotate(-18 48 80)" fill="#fff" stroke="${c.line}" stroke-width="2"/><ellipse cx="50" cy="80" rx="12" ry="5" transform="rotate(-18 50 80)" fill="#FFC2CF"/>`)
        + (hat ? '' : mir(`<path d="M84 52C78 42 78 28 86 18 90 30 96 38 104 44Z" fill="#F2E3C2" stroke="#D9C49A" stroke-width="2" stroke-linejoin="round"/>`)),
      mask: () => `<g fill="#3E3639"><path d="M138 42c20-6 44 8 46 30-12 8-32 4-40-8-6-8-8-16-6-22Z"/><ellipse cx="72" cy="80" rx="13" ry="10" transform="rotate(-20 72 80)"/><ellipse cx="62" cy="118" rx="8" ry="11"/></g><ellipse cx="120" cy="136" rx="40" ry="24" fill="#FFC9D3"/>`,
      nose: () => `<ellipse cx="106" cy="130" rx="4" ry="5.5" fill="#D98494"/><ellipse cx="134" cy="130" rx="4" ry="5.5" fill="#D98494"/>`,
      torso: (c, u) => `<g clip-path="url(#${u}b)" fill="#3E3639"><ellipse cx="86" cy="170" rx="15" ry="19"/><ellipse cx="160" cy="204" rx="14" ry="16"/><ellipse cx="146" cy="156" rx="7" ry="6"/></g>`,
      back: c => wag(154, 214, `<path d="M154 214c22 2 32-12 30-36" fill="none" stroke="${c.line}" stroke-width="7" stroke-linecap="round"/><path d="M154 214c22 2 32-12 30-36" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><ellipse cx="184" cy="176" rx="6" ry="9" fill="#3E3639"/>`),
    },

    /* обезьянка: уши по бокам, светлое «сердечко» лица, хвост-завиток */
    c1_monkey: {
      body: '#A56A40', dark: '#7F4C2A', belly: '#F4D1AA', cheek: '#FF9BAA', mouthDy: 14,
      ears: (c, hat) => mir(`<circle cx="52" cy="102" r="21" fill="${c.body}"/><circle cx="53" cy="102" r="12" fill="#F4D1AA"/>`)
        + (hat ? '' : `<path d="M114 44c-4-8-2-16 4-20 0 6 2 10 6 12 2-6 8-8 12-6-6 3-8 8-8 14Z" fill="${c.dark}"/>`),
      mask: () => `<g fill="#F6D6B0">${mir('<circle cx="98" cy="100" r="23"/>')}<ellipse cx="120" cy="132" rx="38" ry="24"/></g>`,
      nose: () => `<ellipse cx="115" cy="122" rx="2.4" ry="3" fill="#6B3E20"/><ellipse cx="125" cy="122" rx="2.4" ry="3" fill="#6B3E20"/>`,
      back: c => wag(150, 222, `<path d="M150 222c40 12 66-8 60-40-3-16-22-18-26-6-3 9 6 14 13 9" fill="none" stroke="${c.dark}" stroke-width="8" stroke-linecap="round"/>`),
    },

    /* лев: двухцветная грива за головой, кисточка на хвосте */
    c1_lion: {
      body: '#F7C35F', dark: '#E0A53E', belly: '#FFEFD2', cheek: '#FF9B8A', mouthDy: 12,
      ears: (c, hat) => `<g fill="#C8692A">${ring(120, 100, 66, 62, -205, 25, 13, 24, hat ? p => p[1] > 64 : null)}</g>`
        + `<g fill="#E8903C">${ring(120, 100, 58, 54, -195, 15, 12, 19, hat ? p => p[1] > 60 : null)}</g>`
        + (hat ? '' : mir(`<circle cx="82" cy="50" r="13" fill="${c.body}"/><circle cx="82" cy="51" r="6.5" fill="#FFD6A0"/>`)),
      mask: () => `<g fill="#FFF0D2"><circle cx="109" cy="127" r="15"/><circle cx="131" cy="127" r="15"/></g>`,
      nose: () => `<path d="M111 112h18l-9 10Z" fill="#7A4524" stroke="#7A4524" stroke-width="3" stroke-linejoin="round"/>`,
      back: () => wag(154, 216, `<path d="M154 216c26 6 40-8 42-32" fill="none" stroke="#E0A53E" stroke-width="7" stroke-linecap="round"/><circle cx="196" cy="182" r="11" fill="#C8692A"/>`),
    },

    /* тигрёнок: полоски маской, круглые ушки, полосатый хвост */
    c1_tiger: {
      body: '#FF9F45', dark: '#E8802A', belly: '#FFF6EA', cheek: null, mouthDy: 8,
      ears: (c, hat) => mir(tilt(`<circle cx="74" cy="52" r="18" fill="#3A2620"/><circle cx="75" cy="54" r="14" fill="${c.body}"/><circle cx="76" cy="55" r="7.5" fill="#FFF6EA"/>`, hat, 26)),
      mask: () => `<g fill="none" stroke="#3A2620" stroke-width="5.5" stroke-linecap="round"><path d="M104 50q16 7 32 0M107 61q13 5 26 0M111 71q9 3 18 0"/>`
        + mir(`<path d="M52 90q14 0 22 7M52 104q13 0 20 5M56 119q10-1 16 3"/>`) + `</g>`
        + mir(`<ellipse cx="105" cy="128" rx="18" ry="13" fill="#FFF6EA"/><ellipse cx="92" cy="83" rx="9" ry="5" fill="#FFF6EA"/>`),
      nose: () => `<path d="M114 113h12l-6 6Z" fill="#E8748A" stroke="#E8748A" stroke-width="2" stroke-linejoin="round"/>`,
      torso: (c, u) => `<g clip-path="url(#${u}b)" fill="none" stroke="#3A2620" stroke-width="5" stroke-linecap="round">` + mir(`<path d="M76 166q10 3 14 11M76 186q9 2 12 9M80 206q7 1 10 7"/>`) + `</g>`,
      back: c => wag(150, 222, ringTail('M150 222c34 8 52-6 50-30s20-28 28-18', c.body, '#3A2620', 13, '7 9') + `<circle cx="228" cy="174" r="6.5" fill="#3A2620"/>`),
    },

    /* слонёнок: большие уши-лопухи и хобот */
    c1_elephant: {
      body: '#AEBBD0', dark: '#8D9BB4', belly: '#D9E1EE', cheek: '#FFA6C2', noMouth: true,
      ears: (c, hat) => mir(`<g class="sway" style="transform-origin:72px 98px"><ellipse cx="46" cy="98" rx="32" ry="40" transform="rotate(-10 46 98)" fill="${c.body}"/><ellipse cx="44" cy="100" rx="19" ry="27" transform="rotate(-10 44 100)" fill="#F7C6D6"/></g>`)
        + (hat ? '' : `<path d="M114 42q-2-10 4-14M120 41q1-10 8-12" fill="none" stroke="${c.dark}" stroke-width="3" stroke-linecap="round"/>`),
      nose: c => `<path d="M120 106c0 18-2 30 6 36 6 4 14 2 14-6" fill="none" stroke="${c.dark}" stroke-width="22" stroke-linecap="round"/><path d="M120 106c0 18-2 30 6 36 6 4 14 2 14-6" fill="none" stroke="#B8C4D7" stroke-width="17" stroke-linecap="round"/><path d="M113 124h5M113 132h5" stroke="${c.dark}" stroke-width="2.4" stroke-linecap="round"/>`,
      back: c => `<g class="wag" style="transform-origin:156px 218px"><path d="M156 218c14 4 22 0 26-10" fill="none" stroke="${c.dark}" stroke-width="4" stroke-linecap="round"/><ellipse cx="183" cy="205" rx="4" ry="6" fill="#6F7C92"/></g>`,
    },

    /* хомяк: щёки-мешки торчат по бокам, белая мордочка */
    c1_hamster: {
      body: '#F4B660', dark: '#DB9638', belly: '#FFF6EA', cheek: '#FF8FA3', mouthDy: 4,
      ears: (c, hat) => mir(`<ellipse cx="62" cy="122" rx="19" ry="20" fill="#FFF6EA"/>`)
        + mir(tilt(`<circle cx="78" cy="52" r="13" fill="${c.body}"/><circle cx="78" cy="53" r="7" fill="#FFB3C2"/>`, hat, 30)),
      mask: c => `<g fill="#FFF6EA">${mir('<ellipse cx="80" cy="130" rx="32" ry="26"/>')}<ellipse cx="120" cy="138" rx="26" ry="22"/></g><ellipse cx="120" cy="54" rx="11" ry="20" fill="${c.dark}" opacity=".55"/>`,
      nose: () => `<ellipse cx="120" cy="111" rx="4.5" ry="3.2" fill="#F08CA0"/>`,
    },

    /* утёнок: широкий клюв, завиток на макушке */
    c1_duckling: {
      body: '#FFD84A', dark: '#F2B90F', belly: '#FFF1B0', cheek: '#FF9F7A', foot: '#FF9F1C', noMouth: true,
      ears: (c, hat) => hat ? '' : `<path d="M118 44C110 30 116 16 128 16c-8 6-6 14 2 16-8 2-10 8-12 12Z" fill="${c.dark}"/>`,
      nose: () => `<path d="M100 119c0-9 40-9 40 0 0 10-10 13-20 13s-20-3-20-13Z" fill="#FF9F1C"/><path d="M103 122q17 5 34 0" fill="none" stroke="#E07B00" stroke-width="2.5" stroke-linecap="round"/><circle cx="113" cy="116" r="1.8" fill="#C46200"/><circle cx="127" cy="116" r="1.8" fill="#C46200"/>`,
      back: c => `<g class="wag" style="transform-origin:156px 214px"><path d="M154 216c14-2 24-10 28-22 3 14-6 26-24 30Z" fill="${c.dark}"/></g>`,
    },

    /* цыплёнок: хохолок из трёх пёрышек, пушок по бокам, маленький клювик */
    c1_chick: {
      body: '#FFE766', dark: '#F5C92A', belly: null, cheek: '#FFAB76', foot: '#FF9F1C', noMouth: true, eyeRx: 6, eyeRy: 8,
      ears: (c, hat) => mir(`<path d="M58 84 42 76 52 92 38 96 52 102 44 112 60 110Z" fill="${c.body}"/>`)
        + (hat ? '' : `<g class="wobble"><g fill="${c.dark}"><ellipse cx="110" cy="34" rx="5" ry="12" transform="rotate(-28 110 34)"/><ellipse cx="120" cy="30" rx="5.5" ry="14"/><ellipse cx="130" cy="34" rx="5" ry="12" transform="rotate(28 130 34)"/></g></g>`),
      nose: () => `<path d="M111 113 120 106 129 113 120 121Z" fill="#FF9F1C"/><path d="M111 113h18" stroke="#E07B00" stroke-width="2" stroke-linecap="round"/>`,
      /* половинка скорлупы — узор на теле, под одеждой */
      torso: (c, u) => `<path clip-path="url(#${u}b)" d="M66 204${steps(72, 168, 9).map((x, i) => `L${r1(x)} ${i % 2 ? 192 : 206}`).join('')}L174 204V240H66Z" fill="#fff" stroke="#E6DCC8" stroke-width="2.5" stroke-linejoin="round"/><path d="M98 216l6 6 6-4" fill="none" stroke="#E6DCC8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`,
    },

    /* жираф: рожки-оссиконы, пятна, вытянутая мордочка */
    c1_giraffe: {
      body: '#F8CD63', dark: '#E2AE40', belly: '#FFF0C8', cheek: '#FF9BAA', mouthDy: 18,
      ears: (c, hat) => mir(`<ellipse cx="52" cy="76" rx="19" ry="9" transform="rotate(-26 52 76)" fill="${c.body}"/><ellipse cx="52" cy="76" rx="10" ry="4.5" transform="rotate(-26 52 76)" fill="#F7A9B8"/>`)
        + (hat ? '' : mir(`<path d="M101 50 97 20" stroke="${c.dark}" stroke-width="9" stroke-linecap="round"/><circle cx="97" cy="17" r="8" fill="#9A5B2A"/>`)),
      mask: () => `<g fill="#D9893B">${[[120, 54, 1.1, 0], [78, 70, .9, 30], [164, 72, 1, -20], [62, 116, .9, 10], [178, 118, .8, 40]].map(b => blot(...b)).join('')}</g><ellipse cx="120" cy="136" rx="34" ry="22" fill="#FFE9B0"/>`,
      nose: () => `<ellipse cx="110" cy="128" rx="3" ry="4" fill="#9A5B2A"/><ellipse cx="130" cy="128" rx="3" ry="4" fill="#9A5B2A"/>`,
      torso: (c, u) => `<g clip-path="url(#${u}b)" fill="#D9893B">${[[86, 166, 1, 20], [156, 176, 1.1, -30], [90, 214, .9, 60], [152, 218, .9, 0]].map(b => blot(...b)).join('')}</g>`,
      back: c => wag(154, 216, `<path d="M154 216c18 4 28-6 30-24" fill="none" stroke="${c.dark}" stroke-width="5" stroke-linecap="round"/><ellipse cx="184" cy="190" rx="5" ry="8" fill="#7A4524"/>`),
    },

    /* мышонок: огромные круглые уши, усики, хвостик-верёвочка */
    c1_mouse: {
      body: '#CFCAD6', dark: '#ADA6B8', belly: '#F4F2F7', cheek: '#FF9BB3', mouthDy: 4,
      ears: (c, hat) => mir(tilt(`<g class="wobble d2"><circle cx="66" cy="46" r="30" fill="${c.body}"/><circle cx="67" cy="47" r="19" fill="#FFC2D0"/></g>`, hat, 36)),
      nose: () => `<ellipse cx="120" cy="111" rx="5" ry="3.8" fill="#F08CA0"/>` + mir(`<path d="M74 110H54M75 118l-18 4" stroke="#7C7487" stroke-width="2" stroke-linecap="round" opacity=".55"/>`),
      back: () => wag(152, 222, `<path d="M152 222c30 6 52-4 54-28s-16-28-26-14" fill="none" stroke="#F4A3B8" stroke-width="4" stroke-linecap="round"/>`),
    },

    /* оленёнок: уши-листики, белые пятнышки, реснички */
    c1_fawn: {
      body: '#C88A55', dark: '#A56C3B', belly: '#FBE9D2', cheek: '#FF9BAA', eyeRx: 8, eyeRy: 10, mouthDy: 12,
      ears: (c, hat) => mir(tilt(`<g class="wobble"><path d="M76 66C56 64 36 54 26 38c20-4 42 4 54 18Z" fill="${c.body}"/><path d="M70 60C56 58 42 52 36 44c14-2 30 4 38 12Z" fill="#F7C1C8"/></g>`, hat, 10))
        + (hat ? '' : mir(`<ellipse cx="104" cy="42" rx="5" ry="7" fill="#8A5A2E"/>`)),
      mask: () => `<ellipse cx="120" cy="134" rx="30" ry="21" fill="#FBEBD8"/>`,
      nose: () => `<ellipse cx="120" cy="120" rx="7" ry="5" fill="#3A2416"/>` + mir(`<path d="M90 94l-7-4M89 99h-8" stroke="#2B2B33" stroke-width="2.5" stroke-linecap="round"/>`),
      torso: (c, u) => `<g clip-path="url(#${u}b)" fill="#FFF4E6">${[[88, 160, 4], [96, 172, 3.5], [152, 162, 4], [144, 174, 3.5], [86, 186, 3], [154, 188, 3]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="${p[2]}"/>`).join('')}</g>`,
      back: () => `<ellipse cx="164" cy="208" rx="9" ry="12" transform="rotate(30 164 208)" fill="#fff"/>`,
    },

    /* красная панда: белые брови и щёки, тёмные лапки, хвост в кольцах */
    c1_redpanda: {
      body: '#D8642D', dark: '#A9461B', belly: null, cheek: null, limb: '#3B2621', foot: '#2E1D19', mouthDy: 10,
      ears: (c, hat) => mir(tilt(`<path d="M60 80C52 52 60 30 76 24c14 4 28 16 34 28Z" fill="${c.body}"/><path d="M66 70C61 52 66 38 76 33c9 3 18 11 23 19Z" fill="#fff"/>`, hat, 34)),
      mask: () => mir(`<ellipse cx="94" cy="80" rx="9" ry="6" fill="#fff"/><ellipse cx="72" cy="124" rx="21" ry="19" fill="#fff"/>`) + `<ellipse cx="120" cy="131" rx="20" ry="16" fill="#fff"/>`,
      nose: () => `<ellipse cx="120" cy="119" rx="6" ry="4.5" fill="#2B1A15"/>`,
      back: () => wag(150, 222, ringTail('M150 222c38 12 64-10 58-44', '#D8642D', '#F0A366', 26, '9 11') + `<circle cx="208" cy="178" r="13" fill="#7A3414"/>`),
    },
  });
})();

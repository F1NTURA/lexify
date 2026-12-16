/* =====================================================================
   Studiare — пакет c2: персонажи-фантазии (18 штук)
   ===================================================================== */
(() => {
  'use strict';

  /* голова-эллипс своего цвета (когда лицо и тело разного цвета) */
  const skin = col => `<ellipse cx="120" cy="98" rx="64" ry="58" fill="${col}"/>`;
  /* ряд полукруглых фестонов: n штук от x0 до x1, глубина d */
  const scallops = (x0, x1, n, d) => { const w = (x1 - x0) / n; return Array.from({ length: n }, () => `q${w / 2} ${d} ${w} 0`).join(''); };
  /* голова голема: неровный многоугольник, вписанный в эллипс головы */
  const GOLEM = (() => {
    const ang = [0, 32, 62, 96, 128, 156, 184, 214, 246, 274, 306, 336];
    const k = [1, .97, 1, .98, 1, .96, 1, .97, 1, .98, 1, .97];
    return 'M' + ang.map((a, i) => { const r = a * Math.PI / 180; return `${(120 + 62 * k[i] * Math.cos(r)).toFixed(1)} ${(98 + 56 * k[i] * Math.sin(r)).toFixed(1)}`; }).join('L') + 'Z';
  })();

  CHAR_LIST.push(
    { id: 'c2_snowman', name: 'Снежок', price: 300, bio: 'Снеговик. Не тает, даже когда ты горишь серией.' },
    { id: 'c2_shroom', name: 'Гриня', price: 350, bio: 'Грибочек. После дождя из верных ответов подрастает на сантиметр.' },
    { id: 'c2_cactus', name: 'Колюч', price: 400, bio: 'Кактус. Поливать не надо — просто повторяй с ним слова.' },
    { id: 'c2_ghost', name: 'Бу', price: 450, bio: 'Привидение. Пугает только забытые слова, и то шёпотом.' },
    { id: 'c2_slime', name: 'Желе', price: 500, bio: 'Слайм. Прилипает к новым словам намертво.' },
    { id: 'c2_pumpkin', name: 'Тыквик', price: 550, bio: 'Тыквоголовый. Голова полая, но слова в ней держатся крепко.' },
    { id: 'c2_zombie', name: 'Зомбик', price: 600, bio: 'Милый зомби. Просит не мозги, а ещё одну карточку.' },
    { id: 'c2_yeti', name: 'Пломбир', price: 700, bio: 'Йети. Всё лето учит слова в холодильнике.' },
    { id: 'c2_jelly', name: 'Плюх', price: 750, bio: 'Медуза. Жалит только неверные ответы, и то нежно.' },
    { id: 'c2_vamp', name: 'Вампи', price: 800, bio: 'Вампирёнок. Боится чеснока и пропущенных дней.' },
    { id: 'c2_imp', name: 'Бесик', price: 900, bio: 'Бесёнок. Искушает только одним — ещё одной карточкой.' },
    { id: 'c2_fairy', name: 'Фиалка', price: 1000, bio: 'Фея. Взмахнёт крылышками — и слово запомнилось само.' },
    { id: 'c2_turtle', name: 'Тортик', price: 1100, bio: 'Черепашка-ниндзя. Ходит медленно, отвечает молниеносно.' },
    { id: 'c2_gnome', name: 'Вентиль', price: 1200, bio: 'Гном-сантехник. Чинит трубы и ошибки одним гаечным ключом.' },
    { id: 'c2_cherub', name: 'Амурчик', price: 1400, bio: 'Херувим. Попадает стрелой в слово — и влюбляет в него навсегда.' },
    { id: 'c2_golem', name: 'Валун', price: 1600, bio: 'Каменный голем. Что выучил — то высечено в камне.' },
    { id: 'c2_cybercat', name: 'Байт', price: 2000, bio: 'Кибер-кот. Девять жизней и восемь гигабайт словарного запаса.' },
    { id: 'c2_phoenix', name: 'Уголёк', price: 2500, bio: 'Птенец феникса. Возрождается даже из пепла сорванной серии.' }
  );
  CHAR_LIST.sort((a, b) => a.price - b.price);

  Object.assign(CHAR_ART, {
    /* снеговик: морковка, угольки, ведёрко */
    c2_snowman: {
      body: '#FFFFFF', dark: '#DCE6F2', belly: null, cheek: '#FF9BB0', line: '#C4D2E4', foot: '#C4D2E4', mouthDy: 5,
      ears: (c, hat) => hat ? '' : `<g transform="rotate(-10 120 44)"><path d="M96 48 102 16h36l6 32Z" fill="#3D7BFF"/><rect x="98" y="11" width="44" height="8" rx="4" fill="#295FD9"/><path d="M106 24v18" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".45"/></g>`,
      mask: () => `<g fill="#E3ECF7"><circle cx="78" cy="70" r="3"/><circle cx="164" cy="64" r="2.5"/><circle cx="150" cy="136" r="2.5"/></g>`,
      nose: () => `<path d="M117 106 150 113 117 119Z" fill="#FF8A1F"/><path d="M128 109l-2 3M138 112l-2 2" stroke="#E06A0A" stroke-width="2" stroke-linecap="round"/>`,
      torso: () => [170, 189, 208].map(y => `<circle cx="120" cy="${y}" r="5" fill="#2B2B33"/>`).join(''),
    },

    /* грибочек-мухомор: шляпка внутри головы + поля по бокам */
    c2_shroom: {
      body: '#F8E9D2', dark: '#E6CDA8', belly: null, cheek: '#FF9BAA', line: '#E3CDAE',
      ears: (c, hat) => (hat ? '' : `<path d="M62 72C58 8 182 8 178 72Z" fill="#E5383B"/><circle cx="98" cy="30" r="7" fill="#fff"/><circle cx="143" cy="31" r="6" fill="#fff"/><circle cx="121" cy="22" r="5" fill="#fff"/>`)
        + mir(`<path d="M70 58C46 60 32 74 34 88 48 90 64 86 80 80Z" fill="#E5383B"/><circle cx="46" cy="80" r="4" fill="#fff"/>`),
      mask: () => `<path d="M40 30H200V80Q182 88 162 80Q142 90 120 82Q98 90 78 80Q58 88 40 80Z" fill="#E5383B"/>`
        + `<g fill="#fff"><circle cx="90" cy="58" r="9"/><circle cx="130" cy="50" r="10"/><circle cx="164" cy="66" r="6"/><circle cx="70" cy="72" r="4.5"/><circle cx="112" cy="70" r="4"/></g>`,
      torso: () => `<path d="M100 178q20 6 40 0" fill="none" stroke="#E6CDA8" stroke-width="3" stroke-linecap="round"/>`,
    },

    /* кактус: рёбра, иголки, цветок */
    c2_cactus: {
      body: '#5DBB63', dark: '#3F9A49', belly: null, cheek: '#FF8FA3', foot: '#D9773F',
      ears: (c, hat) => {
        const fl = (x, y, s) => `<g class="wobble"><g transform="translate(${x} ${y}) scale(${s})">` + [0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-8" rx="5.5" ry="8" transform="rotate(${a})" fill="#FF7AB6"/>`).join('') + `<circle r="4.5" fill="#FFD60A"/></g></g>`;
        return hat ? fl(186, 80, .8) : fl(120, 32, 1.15);
      },
      mask: () => `<path d="M76 56Q64 98 76 142M164 56Q176 98 164 142M120 40V74" fill="none" stroke="#4CA854" stroke-width="4" stroke-linecap="round"/>`
        + `<g stroke="#F4F9D8" stroke-width="2.2" stroke-linecap="round">` + [[92, 56], [148, 56], [66, 100], [174, 100], [86, 142], [154, 142], [120, 64]].map(p => `<path d="M${p[0]} ${p[1]}l-4-4M${p[0]} ${p[1]}l4-4"/>`).join('') + `</g>`,
      torso: (c, u) => `<g clip-path="url(#${u}b)"><path d="M100 150v80M140 150v80" stroke="#4CA854" stroke-width="4"/><g stroke="#F4F9D8" stroke-width="2.2" stroke-linecap="round">` + [[90, 178], [120, 192], [150, 176], [92, 212], [148, 210]].map(p => `<path d="M${p[0]} ${p[1]}l-4-4M${p[0]} ${p[1]}l4-4"/>`).join('') + `</g></g>`,
    },

    /* привидение: простыня с фестонами, торчат только ножки */
    c2_ghost: {
      body: '#F8F6FF', dark: '#E2DCF5', belly: null, cheek: '#FFA6C9', line: '#D3CBEB', eye: '#3B3552', eyeRx: 8, eyeRy: 11, mouthW: 6,
      ears: (c, hat) => hat ? '' : `<path d="M108 48C104 28 120 16 136 22 124 26 122 36 128 48Z" fill="${c.body}" stroke="${c.line}" stroke-width="2" stroke-linejoin="round"/>`,
      torso: c => `<g class="floaty"><path d="M78 194 73 238${scallops(73, 167, 6, 10)}L162 194" fill="${c.body}" stroke="${c.line}" stroke-width="2" stroke-linejoin="round"/></g>`,
      back: () => `<g class="floaty" fill="#E2DCF5"><circle cx="40" cy="120" r="5"/><circle cx="200" cy="150" r="4"/><circle cx="30" cy="96" r="3"/></g>`,
    },

    /* слайм: капелька на макушке, блик, пузырьки, лужица */
    c2_slime: {
      body: '#7EE081', dark: '#55C25E', belly: '#A9F0A6', cheek: '#FF8FA3', eyeRx: 8, eyeRy: 10, mouthW: 9,
      ears: (c, hat) => hat ? '' : `<path d="M102 50C108 36 116 28 120 12 124 28 132 36 138 50Z" fill="${c.body}"/>`,
      mask: c => `<ellipse cx="84" cy="64" rx="15" ry="8" transform="rotate(-32 84 64)" fill="#fff" opacity=".6"/><circle cx="106" cy="52" r="4" fill="#fff" opacity=".6"/>`
        + `<g fill="${c.dark}" opacity=".45"><circle cx="164" cy="128" r="6"/><circle cx="152" cy="142" r="3.5"/><circle cx="72" cy="130" r="4"/></g>`,
      back: c => `<ellipse cx="120" cy="263" rx="64" ry="10" fill="${c.dark}" opacity=".55"/>`,
      torso: (c, u) => `<g clip-path="url(#${u}b)" fill="#fff" opacity=".5"><circle cx="96" cy="160" r="4"/><circle cx="146" cy="214" r="3"/><circle cx="104" cy="168" r="2"/></g>`,
    },

    /* тыквоголовый: голова из долек, хвостик, фиолетовый костюм */
    c2_pumpkin: {
      body: '#5B3F8C', dark: '#46307A', belly: null, cheek: '#E8551E', foot: '#2E2140', eye: '#4A2A10', mouthCol: '#4A2A10',
      head: () => `<ellipse cx="91" cy="99" rx="35" ry="55" fill="#EE7E1C"/><ellipse cx="149" cy="99" rx="35" ry="55" fill="#EE7E1C"/><ellipse cx="120" cy="98" rx="40" ry="58" fill="#FF9A2E"/>`,
      ears: (c, hat) => hat ? '' : `<path d="M113 48C111 34 116 22 126 16l5 6c-8 5-8 14-6 26Z" fill="#6B8E23"/><path d="M128 28c8-9 22-6 22 4s-10 9-12 3" fill="none" stroke="#5E8A2E" stroke-width="3" stroke-linecap="round"/><path d="M110 36c-10-8-22-4-24 4 10 4 18 2 24-4Z" fill="#7BB33A"/>`,
      mask: () => `<path d="M104 44q-10 54 0 110M136 44q10 54 0 110" fill="none" stroke="#F08A22" stroke-width="3"/>`,
      nose: () => `<path d="M115 113h10l-5-7Z" fill="#B5540F"/>`,
      torso: (c, u) => `<g clip-path="url(#${u}b)"><path d="M70 200${Array.from({ length: 10 }, () => 'l5-6 5 6').join('')}v8${Array.from({ length: 10 }, () => 'l-5 6-5-6').join('')}Z" fill="#FF9A2E"/></g>`,
    },

    /* милый зомби: шрам со стежками, пластырь, рваная рубашка */
    c2_zombie: {
      body: '#8FA9D9', dark: '#7A93C4', limb: '#A8D49A', foot: '#6B4F3A', belly: null, cheek: null, mouthW: 9, fang: true,
      head: () => skin('#A8D49A'),
      ears: (c, hat) => mir(`<circle cx="58" cy="104" r="11" fill="#A8D49A"/><circle cx="59" cy="104" r="5" fill="#8DBE7F"/>`)
        + (hat ? '' : `<path d="M112 46c-4-10 2-18 10-20-2 6 0 10 4 13 2-6 8-9 14-8-5 4-6 9-4 15Z" fill="#4A5A3A"/>`),
      mask: () => `<path d="M80 66q22-10 46-4" fill="none" stroke="#5A7A50" stroke-width="3" stroke-linecap="round"/><path d="M88 58l2 12M100 56v12M112 56l-1 12" stroke="#5A7A50" stroke-width="2.5" stroke-linecap="round"/>`
        + mir(`<ellipse cx="98" cy="113" rx="9" ry="3.5" fill="#8DBE7F"/>`),
      nose: () => `<g transform="rotate(-24 158 120)"><rect x="146" y="115" width="24" height="10" rx="5" fill="#F2C9A0"/><rect x="154" y="115" width="8" height="10" fill="#E3B386"/></g>`,
      torso: (c, u) => `<g clip-path="url(#${u}b)"><path d="M70 208${Array.from({ length: 10 }, (_, i) => `l5 ${i % 2 ? -7 : 7} 5 ${i % 2 ? 4 : -4}`).join('')}V240H70Z" fill="#6B5440"/></g>`
        + `<rect x="126" y="172" width="18" height="16" rx="3" fill="#F2C46D"/><path d="M129 175l3 3M138 182l3 3M129 185l3-3" stroke="#B88A2E" stroke-width="2" stroke-linecap="round"/>`,
    },

    /* йети: голубая мордочка, меховые вихры */
    c2_yeti: {
      body: '#FFFFFF', dark: '#E3EAF4', belly: '#EEF4FB', cheek: '#FFA6C9', line: '#C6D3E6', foot: '#9DB9DD', fang: true,
      ears: (c, hat) => mir(`<path d="M62 72 46 80 58 88 42 96 57 103 44 112 61 118Z" fill="#fff" stroke="${c.line}" stroke-width="2" stroke-linejoin="round"/>`)
        + (hat ? '' : `<path d="M98 50 102 24 113 40 120 14 127 40 138 24 142 50Z" fill="#fff" stroke="${c.line}" stroke-width="2" stroke-linejoin="round"/>`),
      mask: () => `<path d="M72 106C72 78 98 72 120 84 142 72 168 78 168 106 168 140 146 158 120 158S72 140 72 106Z" fill="#B7D2EE"/>`,
      nose: () => `<ellipse cx="120" cy="111" rx="5.5" ry="4" fill="#5C7FA8"/>`,
      torso: c => `<g fill="none" stroke="${c.line}" stroke-width="2.4" stroke-linecap="round">` + [[94, 164], [146, 168], [92, 206], [150, 202]].map(p => `<path d="M${p[0] - 5} ${p[1]}l5 5 5-5"/>`).join('') + `</g>`,
    },

    /* медуза: купол с бахромой, щупальца по бокам */
    c2_jelly: {
      body: '#FFA8D8', dark: '#F07FC0', belly: null, cheek: '#FF5FA8', eye: '#5A2048', mouthCol: '#5A2048',
      ears: (c, hat) => hat ? '' : `<g class="floaty" fill="none" stroke="#8FDCFF" stroke-width="2.5"><circle cx="170" cy="30" r="7"/><circle cx="184" cy="12" r="4"/></g>`,
      mask: c => `<ellipse cx="120" cy="66" rx="46" ry="22" fill="#FFD1EA" opacity=".75"/><g fill="#FFE6F4"><circle cx="78" cy="84" r="5"/><circle cx="164" cy="82" r="6"/><circle cx="100" cy="52" r="3.5"/><circle cx="146" cy="56" r="3"/></g>`
        + `<path d="M40 140${scallops(40, 200, 10, -9)}V170H40Z" fill="${c.dark}"/>`,
      back: () => mir(`<g class="sway" style="transform-origin:82px 190px" fill="none" stroke-linecap="round"><path d="M82 188c-12 10-2 22-12 32s-2 22-12 32" stroke="#F07FC0" stroke-width="7"/><path d="M90 208c-8 8-2 18-8 26s-2 16-8 22" stroke="#FFC9E6" stroke-width="5"/></g>`),
    },

    /* вампирёнок: зачёс с мыском, острые уши, плащ со стойкой */
    c2_vamp: {
      body: '#2E2A40', dark: '#211E30', belly: null, cheek: '#FF9BB5', foot: '#141220', eye: '#3A1F33', fang: true,
      head: () => skin('#ECE7F7'),
      ears: () => mir(`<path d="M60 94 32 74 56 118Z" fill="#ECE7F7"/><path d="M56 97 42 86 55 110Z" fill="#D7C8EC"/>`),
      mask: () => `<path d="M40 30H200V82C186 70 160 64 140 66L120 82 100 66C80 64 54 70 40 82Z" fill="#2B2438"/><path d="M76 58q14-10 30-10" fill="none" stroke="#4E4466" stroke-width="4" stroke-linecap="round"/>`,
      torso: () => `<path d="M104 140 120 182 136 140Z" fill="#F4F2FA"/><circle cx="120" cy="166" r="4.5" fill="#D62246"/>`,
      back: () => mir(`<path d="M86 146C58 186 54 236 62 264H120V146Z" fill="#1E1A2C"/><path d="M80 158C62 192 60 232 66 258" fill="none" stroke="#C2253F" stroke-width="4"/><path d="M98 146C80 138 62 126 44 112 48 132 58 148 76 160Z" fill="#C2253F"/>`),
    },

    /* бесёнок: рожки, острые ушки, хвост-стрелка */
    c2_imp: {
      body: '#FF5A6E', dark: '#D93B52', belly: '#FFB8C2', cheek: '#FFD0D8', mouthW: 10, fang: true,
      ears: (c, hat) => mir(`<path d="M60 92 30 70 56 118Z" fill="${c.body}"/><path d="M56 96 40 84 55 110Z" fill="${c.dark}"/>`)
        + (hat ? '' : mir(`<path d="M84 54C76 38 78 22 88 12 90 26 98 36 108 44Z" fill="#4A2838"/>`)),
      mask: c => `<path d="M84 80l18 6M156 80l-18 6" stroke="${c.dark}" stroke-width="5" stroke-linecap="round"/>`,
      back: c => `<g class="wag" style="transform-origin:150px 222px"><path d="M150 222C184 234 206 212 196 190 190 176 198 166 208 164" fill="none" stroke="${c.dark}" stroke-width="7" stroke-linecap="round"/><path d="${HEART}" transform="translate(210 158) rotate(200) scale(.62)" fill="${c.dark}"/></g>`,
    },

    /* фея: розовые волосы, ушки эльфа, прозрачные крылышки */
    c2_fairy: {
      body: '#C3A6FF', dark: '#A385F0', limb: '#FFE3D3', foot: '#FF7AB6', belly: null, cheek: '#FF9BBE', eyeRy: 10,
      head: () => skin('#FFE3D3'),
      ears: (c, hat) => mir(`<path d="M62 78C44 108 50 140 70 158L88 150C72 130 68 106 72 84Z" fill="#FF8FC8"/><path d="M62 96 34 80 58 116Z" fill="#FFE3D3"/><path d="M58 98 44 90 57 110Z" fill="#FFC9B8"/>`)
        + (hat ? '' : `<circle cx="120" cy="34" r="15" fill="#FF8FC8"/><circle cx="132" cy="24" r="5" fill="#FFF3A0"/>`),
      mask: () => `<path d="M40 30H200V96C192 76 176 62 154 58 144 70 126 76 108 72 96 70 88 64 84 58 66 64 52 78 46 98Z" fill="#FF8FC8"/><path d="M90 46q16-8 34-6" fill="none" stroke="#FFC2E2" stroke-width="4" stroke-linecap="round"/>`,
      torso: (c, u) => `<g clip-path="url(#${u}b)"><path d="M70 214${scallops(70, 170, 6, 9)}V240H70Z" fill="#A385F0"/></g><path d="${STAR}" transform="translate(120 186) scale(1.1)" fill="#FFF3A0"/>`,
      back: () => mir(`<g class="flap" style="transform-origin:86px 168px"><path d="M86 160C60 112 22 104 14 128 8 148 44 164 86 168Z" fill="#C9F4FF" fill-opacity=".8" stroke="#7FD8F0" stroke-width="2.5"/><path d="M86 174C56 184 34 208 46 222 58 234 78 206 88 182Z" fill="#FFD6F2" fill-opacity=".85" stroke="#F0A6D8" stroke-width="2.5"/></g>`)
        + `<circle class="twinkle" cx="26" cy="104" r="3.5" fill="#FFF3A0"/><circle class="twinkle d2" cx="214" cy="96" r="3" fill="#FFF3A0"/><circle class="twinkle d3" cx="206" cy="236" r="2.5" fill="#FFF3A0"/>`,
    },

    /* черепашка-ниндзя: маска-повязка, панцирь, пластрон */
    c2_turtle: {
      body: '#6CC24A', dark: '#4E9E35', belly: '#F2D27A', bellyBig: true, cheek: '#FF9BAA', eye: '#FFFFFF', pupil: '#2B2B33',
      ears: () => `<path class="wag" style="transform-origin:180px 98px" d="M178 88C196 82 210 92 222 84 216 100 200 104 182 100ZM180 100C194 104 204 118 218 120 204 128 190 120 178 110Z" fill="#D92463"/>`,
      mask: () => `<path d="M40 80Q120 66 200 80V114Q120 102 40 114Z" fill="#FF3D7F"/><path d="M60 82q30-6 56-6" fill="none" stroke="#FF8AB3" stroke-width="3" stroke-linecap="round"/>`,
      back: () => `<ellipse cx="120" cy="184" rx="58" ry="52" fill="#8A6B2E" stroke="#6B5020" stroke-width="5"/>`,
      torso: (c, u) => `<g clip-path="url(#${u}b)" stroke="#D9B45A" stroke-width="3" stroke-linecap="round"><path d="M96 172h48M92 188h56M96 204h48M120 156v62"/></g>`,
    },

    /* гном-сантехник: красный колпак, усы, комбинезон */
    c2_gnome: {
      body: '#F2B33D', dark: '#2F7F8F', foot: '#6B4423', belly: null, cheek: '#FF9B8A', mouthDy: 15, mouthW: 7,
      head: () => skin('#FFD2AE'),
      ears: (c, hat) => mir(`<circle cx="58" cy="104" r="11" fill="#FFD2AE"/><circle cx="59" cy="104" r="5" fill="#F4B38E"/>`)
        + (hat ? '' : `<path d="M76 58C82 22 110-2 150-14 136 4 156 30 164 58Z" fill="#D93B40"/><circle cx="152" cy="-14" r="7" fill="#fff"/>`),
      mask: () => mir(`<path d="M56 100C56 72 70 56 92 50 82 64 76 82 78 106Z" fill="#8A5A33"/>`),
      nose: () => `<path d="M120 117C112 111 98 111 90 117 84 121 78 120 76 115 78 128 96 133 108 127 114 124 118 122 120 120 122 122 126 124 132 127 144 133 162 128 164 115 162 120 156 121 150 117 142 111 128 111 120 117Z" fill="#7A4A22"/><ellipse cx="120" cy="109" rx="11" ry="9" fill="#F4A98A"/><circle cx="116" cy="106" r="3" fill="#fff" opacity=".5"/>`,
      torso: (c, u) => `<g clip-path="url(#${u}b)" fill="#2F7F8F"><path d="M98 170h44v26h30v44H68v-44h30Z"/><path d="M98 172 88 140M142 172l10-32" stroke="#2F7F8F" stroke-width="8"/><rect x="110" y="180" width="20" height="12" rx="3" fill="#256A78"/><circle cx="102" cy="176" r="3.5" fill="#FFD60A"/><circle cx="138" cy="176" r="3.5" fill="#FFD60A"/></g>`,
    },

    /* херувим: золотые кудряшки, крылышки, тога */
    c2_cherub: {
      body: '#FFDCC6', dark: '#F5C2A6', belly: null, cheek: '#FF8FA3', mouthW: 7,
      ears: (c, hat) => mir(`<circle cx="58" cy="84" r="11" fill="#FFD45C"/><circle cx="56" cy="104" r="9" fill="#FFD45C"/>`)
        + (hat ? '' : [[92, 46, 12], [112, 36, 13], [134, 38, 12], [152, 50, 11]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="${p[2]}" fill="#FFD45C"/><path d="M${p[0] - 4} ${p[1]}a4 4 0 1 1 4 4" fill="none" stroke="#E8A920" stroke-width="2.2" stroke-linecap="round"/>`).join('')),
      mask: () => [[70, 74, 13], [84, 58, 14], [104, 48, 14], [126, 46, 14], [146, 50, 14], [162, 62, 13], [174, 78, 11]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="${p[2]}" fill="#FFD45C"/><path d="M${p[0] - 4} ${p[1] + 1}a4 4 0 1 1 4 4" fill="none" stroke="#E8A920" stroke-width="2.2" stroke-linecap="round"/>`).join(''),
      torso: (c, u) => `<g clip-path="url(#${u}b)"><path d="M70 206Q120 190 170 206V240H70Z" fill="#fff"/><path d="M154 138 100 208" stroke="#fff" stroke-width="14"/><path d="M70 206Q120 190 170 206" fill="none" stroke="#E6DCEF" stroke-width="2"/></g><circle cx="146" cy="160" r="4" fill="#FFC93C"/>`,
      back: () => mir(`<g class="flap" style="transform-origin:86px 166px"><path d="M86 158C66 132 40 128 30 140 40 142 42 148 40 152 30 154 28 162 32 168 40 166 46 170 46 176 58 178 76 174 88 172Z" fill="#fff" stroke="#E2D9EE" stroke-width="2.5" stroke-linejoin="round"/></g>`),
    },

    /* каменный голем: гранёная голова, мох, светящиеся глаза и руна */
    c2_golem: {
      body: '#9AA3B0', dark: '#77808E', belly: null, cheek: null, eye: '#5EF2FF', mouthCol: '#4A515C', mouthW: 9, eyeRx: 8, eyeRy: 10,
      head: c => `<path d="${GOLEM}" fill="${c.body}" stroke="${c.body}" stroke-width="4" stroke-linejoin="round"/>`,
      ears: (c, hat) => `<g class="floaty" fill="${c.dark}"><path d="M28 76l10-9 13 3 3 11-9 8-13-2Z"/><path d="M190 88l11-6 10 5v11l-10 5-10-4Z"/></g>`
        + (hat ? '' : `<g class="wobble"><path d="M120 44V26" stroke="#4E9E35" stroke-width="3.5" stroke-linecap="round"/><path d="M120 32c-10-8-18-4-20 2 8 4 14 4 20-2ZM120 28c8-10 18-8 20-2-8 6-14 6-20 2Z" fill="#6CC24A"/></g>`),
      mask: () => `<path d="M56 72C66 44 98 30 120 34 148 30 176 46 184 70 172 62 162 68 154 62 144 70 132 60 120 66 108 58 96 68 86 62 76 70 66 64 56 72Z" fill="#7BC46A"/>`
        + `<g fill="#8A93A0"><path d="M158 100l12-6 10 10-5 14-13-2Z"/><path d="M62 90l12-4 7 10-8 9-10-4Z"/><path d="M98 134l10-3 6 7-6 8-9-3Z"/></g>`
        + `<path d="M154 78l-8 12 6 6-5 12M74 120l12 6 2 12M134 136l10-4" fill="none" stroke="#6A7380" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`,
      torso: (c, u) => `<g clip-path="url(#${u}b)"><path d="M128 206l12-4 8 8-6 10-12-2Z" fill="#8A93A0"/><path d="M90 194l8 6-2 12M150 160l-8 8 4 8" fill="none" stroke="#6A7380" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g>`
        + `<path d="M120 172l12 12-12 12-12-12Z" fill="#5EF2FF" opacity=".3"/><path d="M120 176l8 8-8 8-8-8Z" fill="none" stroke="#5EF2FF" stroke-width="3" stroke-linejoin="round"/>`,
    },

    /* кибер-кот: визор, светодиодные глаза, неоновые усы, хвост-сегменты */
    c2_cybercat: {
      body: '#4A5170', dark: '#363C57', belly: null, cheek: null, eye: '#5EF2FF', eyeStyle: 'led', mouthCol: '#5EF2FF', eyeDy: -2, mouthDy: 9,
      ears: (c, hat) => hat ? '' : mir(`<path d="M64 74 66 18 110 46Z" fill="${c.body}"/><path d="M72 60 73 32 96 47Z" fill="#5EF2FF" opacity=".85"/>`),
      mask: c => `<rect x="70" y="80" width="100" height="36" rx="18" fill="#1C2033"/>`
        + `<path d="M120 42V60h14v-8M106 46v12H94" fill="none" stroke="#5EF2FF" stroke-width="2.2" opacity=".75"/><circle cx="134" cy="50" r="2.5" fill="#5EF2FF"/><circle cx="94" cy="58" r="2.5" fill="#5EF2FF"/>`
        + `<path d="M170 64q-12 40 2 80" fill="none" stroke="${c.dark}" stroke-width="3"/><circle cx="174" cy="88" r="2.5" fill="${c.dark}"/><circle cx="174" cy="120" r="2.5" fill="${c.dark}"/>`,
      nose: () => `<path d="M115.5 119h9l-4.5 5Z" fill="#FF5CA8"/>` + mir(`<path d="M74 124H54M75 131l-18 5" stroke="#5EF2FF" stroke-width="2.5" stroke-linecap="round"/>`),
      torso: (c, u) => `<g clip-path="url(#${u}b)"><path d="M92 166h14v14h8M148 168h-14v18h-6M100 210h40" fill="none" stroke="#5EF2FF" stroke-width="2.5" opacity=".75"/></g><circle cx="120" cy="192" r="10" fill="#1C2033" stroke="#5EF2FF" stroke-width="3"/><circle cx="120" cy="192" r="4.5" fill="#FF2D95"/>`,
      back: c => `<g class="wag" style="transform-origin:152px 222px"><path d="M152 222c40 6 56-22 40-50" fill="none" stroke="${c.dark}" stroke-width="13" stroke-linecap="round" stroke-dasharray="9 3"/><circle class="blink-led" cx="192" cy="168" r="7" fill="#FF2D95"/></g>`,
    },

    /* птенец феникса: огненный хохолок, клювик, огненный хвост */
    c2_phoenix: {
      body: '#FF7A3D', dark: '#E45A26', belly: '#FFD866', cheek: '#FF4F7A', foot: '#FFC93C', eye: '#3A1A10', noMouth: true,
      ears: (c, hat) => hat ? '' : `<path class="flicker" d="M98 50C88 36 94 22 102 14 102 26 108 30 112 34 110 20 116 6 126-2 124 12 132 22 134 32 138 26 144 22 150 22 146 32 150 42 142 52Z" fill="#FF4A2E"/>`
        + `<g class="flame" style="transform-origin:120px 52px"><path d="M106 50C102 42 104 34 108 28 110 36 114 38 118 40 118 30 122 20 126 14 126 24 130 32 132 40 134 36 138 34 140 34 138 42 140 46 136 52Z" fill="#FFD23F"/></g>`,
      mask: () => mir(`<ellipse cx="90" cy="112" rx="24" ry="18" fill="#FF9558" opacity=".6"/>`),
      nose: () => `<path d="M109 109Q120 102 131 109 120 126 109 109Z" fill="#FFC93C" stroke="#E09B00" stroke-width="1.5" stroke-linejoin="round"/>`,
      torso: (c, u) => `<g clip-path="url(#${u}b)" fill="none" stroke="#F5B23A" stroke-width="2.5" stroke-linecap="round"><path d="M108 182q6 6 12 0 6 6 12 0M102 198q6 6 12 0 6 6 12 0 6 6 12 0"/></g>`,
      back: () => mir(`<path d="M86 162C66 148 46 152 36 170 46 168 52 172 52 178 42 182 40 192 44 198 60 190 76 186 88 178Z" fill="#FF4A2E"/>`)
        + `<g class="wag" style="transform-origin:152px 214px"><path d="M150 216C176 226 202 214 210 188 200 196 192 194 190 186 186 200 176 206 164 204Z" fill="#FF4A2E"/><path class="flicker" d="M156 214C176 220 194 212 200 198 192 202 186 200 184 196 180 206 172 210 162 208Z" fill="#FFC93C"/></g>`,
    },
  });
})();

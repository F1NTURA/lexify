'use strict';
/* =====================================================================
   Lexify — набор №2: новые персонажи, вещи, фоны, танцы, кейсы, боссы
   Подключается после data.js и art.js и дополняет их каталоги.
   ===================================================================== */

/* ---------- персонажи ---------- */
CHAR_LIST.push(
  { id: 'bear', name: 'Топа', price: 300, bio: 'Медвежонок. Косолапит по словам, но ни одного не пропускает.' },
  { id: 'axolotl', name: 'Аксель', price: 450, bio: 'Аксолотль. Улыбается даже самым трудным словам.' },
  { id: 'alien', name: 'Зю', price: 550, bio: 'Пришелец. Прилетел выучить земные языки. Все сразу.' },
  { id: 'dino', name: 'Рекс', price: 700, bio: 'Динозаврик. Лапки короткие, зато память длинная.' },
  { id: 'ogre', name: 'Бульк', price: 800, bio: 'Огр с болота. Грозный только на вид — за верный ответ даёт пять.' },
  { id: 'unicorn', name: 'Луна', price: 1100, bio: 'Единорог. Превращает комбо в радугу.' }
);
CHAR_LIST.sort((a, b) => a.price - b.price);

Object.assign(CHAR_ART, {
  bear: {
    body: '#A9744F', dark: '#8A5B3A', belly: '#E2BE98', cheek: '#F0958A', mouthDy: 8,
    ears: c => mir(`<circle cx="72" cy="54" r="18" fill="${c.body}"/><circle cx="73" cy="55" r="9" fill="#E2BE98"/>`),
    mask: () => `<ellipse cx="120" cy="120" rx="27" ry="21" fill="#E2BE98"/>`,
    nose: () => `<ellipse cx="120" cy="111" rx="7" ry="5" fill="#3A2416"/>`,
    back: c => `<circle cx="158" cy="222" r="9" fill="${c.dark}"/>`,
  },
  axolotl: {
    body: '#FFB3C7', dark: '#F58CA8', belly: '#FFE3EA', cheek: '#FF7AA0', mouthW: 13,
    ears: () => mir(`<path d="M62 78 32 62M58 96H28M62 114 34 130" stroke="#E8588A" stroke-width="10" stroke-linecap="round"/>`),
    back: c => `<path d="M150 218c30 14 56 2 62-30-18 14-34 12-50 6Z" fill="${c.dark}"/>`,
  },
  alien: {
    body: '#8EC5FF', dark: '#6AA6E8', belly: '#E3F1FF', cheek: '#C3A6FF', eyeRx: 11, eyeRy: 14, mouthW: 5, mouthDy: 7,
    ears: (c, hat) => hat ? '' : mir(`<path d="M100 46 90 16" stroke="${c.dark}" stroke-width="5" stroke-linecap="round"/><circle class="twinkle" cx="89" cy="12" r="7" fill="#FFD60A"/>`),
  },
  dino: {
    body: '#3EC6A8', dark: '#27A387', belly: '#FFF3C4', cheek: '#FF9BAA', fang: true,
    ears: (c, hat) => hat ? '' : `<path d="M96 48 106 24 116 44 124 16 132 44 142 26 148 50Z" fill="#FF9F1C"/>`,
    nose: () => `<circle cx="113" cy="110" r="2.2" fill="#1B7F68"/><circle cx="127" cy="110" r="2.2" fill="#1B7F68"/>`,
    back: c => `<path d="M150 220c36 10 60-10 58-42" fill="none" stroke="${c.body}" stroke-width="22" stroke-linecap="round"/><path d="M186 216l10 14 6-16ZM206 196l16 6-8-16Z" fill="#FF9F1C"/>`,
  },
  ogre: {
    body: '#A7CF5B', dark: '#86AD3F', belly: '#DDF0B4', cheek: null, mouthW: 12, mouthDy: 3,
    ears: (c, hat) => mir(`<path d="M60 92 34 76 54 116Z" fill="${c.dark}"/>`) + (hat ? '' : mir(`<path d="M92 52 84 22 108 44Z" fill="#F4E9C8"/>`)),
    mask: () => `<path d="M86 84l20 5M154 84l-20 5" stroke="#55772A" stroke-width="6" stroke-linecap="round"/>`,
    nose: () => `<ellipse cx="120" cy="110" rx="9" ry="6" fill="#86AD3F"/><path d="M105 128l3-11 5 11ZM127 128l5-11 3 11Z" fill="#fff"/>`,
  },
  unicorn: {
    body: '#FFFFFF', dark: '#E7E0F5', belly: null, cheek: '#FFA6C9', line: '#D5CCE8', foot: '#B79CFF',
    ears: (c, hat) => `<circle cx="178" cy="72" r="16" fill="#FF7AB6"/><circle cx="186" cy="98" r="15" fill="#B79CFF"/><circle cx="182" cy="124" r="14" fill="#5EC8FF"/>`
      + mir(`<path d="M66 70 70 24 104 46Z" fill="#fff" stroke="${c.line}" stroke-width="2"/><path d="M74 58 76 38 92 48Z" fill="#FFC2DC"/>`)
      + (hat ? '' : `<path d="M110 48 120-2 130 48Z" fill="#FFD23F"/><path d="M114 34l10-6M112 44l14-8M117 22l6-4" stroke="#E0A21C" stroke-width="2.5" stroke-linecap="round"/>`),
    mask: () => `<circle cx="96" cy="50" r="17" fill="#FF7AB6"/><circle cx="74" cy="64" r="14" fill="#B79CFF"/>`,
    back: () => `<path d="M152 218c34 10 52-8 50-36" fill="none" stroke="#FF7AB6" stroke-width="14" stroke-linecap="round"/><path d="M156 226c30 6 44-6 46-26" fill="none" stroke="#5EC8FF" stroke-width="8" stroke-linecap="round"/>`,
  },
});

/* ---------- вещи ---------- */
ITEMS.push(
  /* голова */
  { id: 'beret', slot: 'head', name: 'Берет', price: 50, rar: 'c', vb: '54 8 140 70' },
  { id: 'headband', slot: 'head', name: 'Повязка ниндзя', price: 60, rar: 'c', vb: '48 52 172 70' },
  { id: 'catears', slot: 'head', name: 'Кошачьи ушки', price: 70, rar: 'c', vb: '56 8 128 78' },
  { id: 'santa', slot: 'head', name: 'Новогодний колпак', price: 140, rar: 'r', vb: '46 4 164 100' },
  { id: 'gradcap', slot: 'head', name: 'Шапочка выпускника', price: 160, rar: 'r', vb: '30 14 180 80' },
  { id: 'antlers', slot: 'head', name: 'Оленьи рога', price: 170, rar: 'r', vb: '44 -6 152 70' },
  { id: 'sombrero', slot: 'head', name: 'Сомбреро', price: 180, rar: 'r', vb: '18 6 204 78' },
  { id: 'mohawk', slot: 'head', name: 'Ирокез', price: 200, rar: 'r', vb: '78 0 84 72' },
  { id: 'astro', slot: 'head', name: 'Шлем космонавта', price: 420, rar: 'e', vb: '30 10 180 180' },
  { id: 'knight', slot: 'head', name: 'Шлем рыцаря', price: 460, rar: 'e', vb: '44 0 152 164' },
  /* очки и лицо */
  { id: 'clown', slot: 'eyes', name: 'Клоунский нос', price: 50, rar: 'c', vb: '92 92 56 40' },
  { id: 'patch', slot: 'eyes', name: 'Пиратская повязка', price: 60, rar: 'c' },
  { id: 'aviator', slot: 'eyes', name: 'Авиаторы', price: 150, rar: 'r' },
  { id: 'heromask', slot: 'eyes', name: 'Маска героя', price: 170, rar: 'r' },
  { id: 'cyber', slot: 'eyes', name: 'Кибервизор', price: 340, rar: 'e' },
  /* шея */
  { id: 'bell', slot: 'neck', name: 'Ошейник с колокольчиком', price: 60, rar: 'c' },
  { id: 'whistle', slot: 'neck', name: 'Свисток', price: 70, rar: 'c' },
  { id: 'lei', slot: 'neck', name: 'Гавайские бусы', price: 150, rar: 'r' },
  { id: 'pearls', slot: 'neck', name: 'Жемчуг', price: 200, rar: 'r' },
  /* пояс */
  { id: 'sheriff', slot: 'belt', name: 'Ремень шерифа', price: 150, rar: 'r' },
  { id: 'swimring', slot: 'belt', name: 'Круг с уточкой', price: 190, rar: 'r', vb: '50 176 140 60' },
  { id: 'tutu', slot: 'belt', name: 'Пачка балерины', price: 280, rar: 'e', vb: '48 186 144 50' },
  /* часы */
  { id: 'w_retro', slot: 'watch', name: 'Ретро-электронные', price: 90, rar: 'c' },
  { id: 'w_heart', slot: 'watch', name: 'Часы-сердечко', price: 100, rar: 'c' },
  { id: 'w_steel', slot: 'watch', name: 'Стальной хронограф', price: 220, rar: 'r' },
  { id: 'w_neon', slot: 'watch', name: 'Неоновые часы', price: 240, rar: 'r' },
  { id: 'w_diamond', slot: 'watch', name: 'Бриллиантовые часы', price: 950, rar: 'l', vb: '-18 -20 36 36' },
  /* браслеты */
  { id: 'b_sweat', slot: 'wrist', name: 'Напульсник', price: 50, rar: 'c' },
  { id: 'b_pearl', slot: 'wrist', name: 'Жемчужный браслет', price: 150, rar: 'r' },
  { id: 'b_charm', slot: 'wrist', name: 'Браслет со звездой', price: 190, rar: 'r' },
  /* обувь */
  { id: 'monsterfeet', slot: 'feet', name: 'Тапки-монстры', price: 150, rar: 'r' },
  { id: 'flippers', slot: 'feet', name: 'Ласты', price: 160, rar: 'r', vb: '70 220 100 62' },
  { id: 'cowboyboots', slot: 'feet', name: 'Ковбойские сапоги', price: 170, rar: 'r' },
  { id: 'skates', slot: 'feet', name: 'Коньки', price: 210, rar: 'r', vb: '72 222 96 62' },
  { id: 'neonkicks', slot: 'feet', name: 'Неоновые кроссовки', price: 380, rar: 'e' },
  /* в руке */
  { id: 'pizza', slot: 'hand', name: 'Пицца', price: 60, rar: 'c', vb: '150 156 68 68' },
  { id: 'bouquet', slot: 'hand', name: 'Букет', price: 80, rar: 'c', vb: '146 152 72 78' },
  { id: 'mic', slot: 'hand', name: 'Микрофон', price: 150, rar: 'r', vb: '160 124 72 96' },
  { id: 'umbrella', slot: 'hand', name: 'Зонтик', price: 160, rar: 'r', vb: '146 64 104 152' },
  { id: 'gamepad', slot: 'hand', name: 'Геймпад', price: 170, rar: 'r', vb: '150 176 64 54' },
  { id: 'sparkler', slot: 'hand', name: 'Бенгальский огонь', price: 180, rar: 'r', vb: '160 104 80 112' },
  { id: 'shield', slot: 'hand', name: 'Щит', price: 320, rar: 'e', vb: '146 156 68 80' },
  { id: 'guitar', slot: 'hand', name: 'Гитара', price: 360, rar: 'e', vb: '150 100 100 160' },
  /* спина */
  { id: 'shell', slot: 'back', name: 'Панцирь черепахи', price: 230, rar: 'r', vb: '50 126 140 120' },
  { id: 'surf', slot: 'back', name: 'Доска для сёрфа', price: 260, rar: 'r', vb: '90 20 170 260' },
  { id: 'balloons', slot: 'back', name: 'Связка шаров', price: 300, rar: 'e', vb: '18 -46 150 124' },
  { id: 'dragonwings', slot: 'back', name: 'Крылья дракона', price: 440, rar: 'e' },
  /* трофеи с боссов — не продаются */
  { id: 't_maw', slot: 'head', name: 'Капюшон Словоеда', price: 0, rar: 'l', boss: 'eater', vb: '42 14 156 96' },
  { id: 't_cloud', slot: 'head', name: 'Тучка Забывуна', price: 0, rar: 'l', boss: 'fog', vb: '66 -26 116 70' },
  { id: 't_yarn', slot: 'hand', name: 'Клубок Путаницы', price: 0, rar: 'l', boss: 'tangle', vb: '156 168 60 68' },
  { id: 't_pillow', slot: 'back', name: 'Подушка Ленивца', price: 0, rar: 'l', boss: 'sloth', vb: '40 106 160 124' },
  { id: 't_crown', slot: 'head', name: 'Корона Короля Ошибок', price: 0, rar: 'l', boss: 'king', vb: '54 -8 132 78' }
);

Object.assign(ITEM_ART, {
  /* голова */
  beret: () => `<ellipse cx="124" cy="48" rx="62" ry="24" transform="rotate(-8 124 48)" fill="#C7373D"/><rect x="74" y="58" width="92" height="10" rx="5" fill="#9E2A2F"/><path d="M126 26V16" stroke="#9E2A2F" stroke-width="4" stroke-linecap="round"/>`,
  headband: () => `<path d="M181 80l30 8-6 10-26-8ZM181 84l24 26-10 4-18-22Z" fill="#C72C2F"/><path d="M57 76Q120 60 183 76v14Q120 74 57 90Z" fill="#E5383B"/><circle cx="120" cy="75" r="6" fill="#fff"/>`,
  catears: () => `<path d="M62 78C62 26 178 26 178 78" fill="none" stroke="#2B2B33" stroke-width="6" stroke-linecap="round"/>` + mir(`<path d="M74 52 80 16 108 40Z" fill="#2B2B33"/><path d="M82 44 85 26 99 39Z" fill="#FF7AB6"/>`),
  santa: () => `<path d="M62 68C64 24 108 6 142 22c22 10 36 34 46 60-16-14-30-20-42-20Z" fill="#E5383B"/><rect x="54" y="56" width="132" height="20" rx="10" fill="#fff" stroke="#E4E7EE" stroke-width="2"/><circle cx="190" cy="86" r="11" fill="#fff" stroke="#E4E7EE" stroke-width="2"/>`,
  gradcap: () => `<path d="M76 64V48h88v16c-20 10-68 10-88 0Z" fill="#23232B"/><path d="M120 22 204 44 120 66 36 44Z" fill="#33333D"/><path d="M120 44 176 52v26" fill="none" stroke="#FFC93C" stroke-width="3.5" stroke-linecap="round"/><circle cx="176" cy="82" r="6" fill="#FFC93C"/>`,
  antlers: () => mir(`<path d="M88 50C80 30 70 26 62 8M78 30H58M72 20 84 6" fill="none" stroke="#9A6A3C" stroke-width="7" stroke-linecap="round"/>`),
  sombrero: () => `<ellipse cx="120" cy="60" rx="96" ry="18" fill="#E8B168"/><ellipse cx="120" cy="60" rx="88" ry="13" fill="none" stroke="#30B158" stroke-width="4" stroke-dasharray="10 8"/><path d="M84 58C84 8 156 8 156 58Z" fill="#F2C987"/><path d="M85 48c24 8 46 8 70 0" fill="none" stroke="#E5383B" stroke-width="6"/>`,
  mohawk: () => `<path d="M104 66 98 30 110 44 112 10 122 36 130 6 132 40 144 22 138 66Z" fill="#FF375F"/>`,
  astro: () => `<rect x="84" y="164" width="72" height="16" rx="8" fill="#C9CED8"/><circle cx="120" cy="98" r="80" fill="rgba(190,230,255,.26)" stroke="#E8EEF6" stroke-width="7"/><path d="M70 62q22-30 60-28" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".75"/>`,
  knight: () => `<path d="M120 40C118 14 140 4 160 10c-14 6-22 16-24 30Z" fill="#E5383B"/><path fill-rule="evenodd" d="M54 110C50 30 190 30 186 110v32q-66 22-132 0ZM70 88h100v22H70Z" fill="#B7C1D1"/><path d="M120 46v42M120 110v40" stroke="#8C9AB3" stroke-width="5"/><rect x="66" y="84" width="108" height="4" fill="#8C9AB3"/><rect x="66" y="110" width="108" height="4" fill="#8C9AB3"/>`,
  /* очки и лицо */
  clown: () => `<circle cx="120" cy="112" r="10" fill="#FF453A"/><circle cx="116.500" cy="108.500" r="3" fill="#fff" opacity=".7"/>`,
  patch: () => `<path d="M58 84 184 104" stroke="#23232B" stroke-width="4"/><path d="M82 90q16-6 32 0v8q0 16-16 16t-16-16Z" fill="#23232B"/>`,
  aviator: () => `<g fill="#4A3B2A" stroke="#E0A21C" stroke-width="3.5"><path d="M80 90h36v10q0 16-18 16t-18-16Z"/><path d="M124 90h36v10q0 16-18 16t-18-16Z"/></g><path d="M116 92h8M80 92 60 88M160 92l20-4" stroke="#E0A21C" stroke-width="3.5" stroke-linecap="round"/><path d="M87 96h8M131 96h8" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".4"/>`,
  heromask: () => `<path fill-rule="evenodd" d="M62 100c0-18 22-22 58-14 36-8 58-4 58 14 0 16-22 22-40 16-8-3-12-8-18-8s-10 5-18 8c-18 6-40 0-40-16ZM88 100a10 9 0 1 0 20 0a10 9 0 1 0-20 0ZM132 100a10 9 0 1 0 20 0a10 9 0 1 0-20 0Z" fill="#7C2BD9"/>`,
  cyber: () => `<rect x="64" y="88" width="112" height="22" rx="11" fill="#17171C"/><rect x="70" y="93" width="100" height="12" rx="6" fill="#FF2D95"/><rect x="70" y="93" width="52" height="12" rx="6" fill="#5EF2FF"/>`,
  /* шея */
  bell: () => `<path d="M84 150q36 16 72 0l2 10q-38 18-76 0Z" fill="#E5383B"/><circle cx="120" cy="172" r="10" fill="#FFC93C" stroke="#E0A21C" stroke-width="2.5"/><path d="M113 172h14M120 172v8" stroke="#B87D0A" stroke-width="2.5" stroke-linecap="round"/>`,
  whistle: () => `<path d="M98 150l22 30 22-30" fill="none" stroke="#2B2B33" stroke-width="3"/><rect x="128" y="174" width="10" height="8" rx="2" fill="#F0B400"/><rect x="108" y="178" width="26" height="14" rx="7" fill="#FFD60A"/><circle cx="116" cy="185" r="3" fill="#B87D0A"/>`,
  lei: () => Array.from({ length: 9 }, (_, i) => { const t = i / 8; return `<g transform="translate(${88 + 64 * t} ${150 + 96 * t * (1 - t)})"><circle r="8.5" fill="${['#FF7AB6', '#FFD60A', '#FFFFFF', '#FF9F0A'][i % 4]}"/><circle r="3" fill="#E5383B"/></g>`; }).join(''),
  pearls: () => Array.from({ length: 11 }, (_, i) => { const t = i / 10; return `<circle cx="${88 + 64 * t}" cy="${150 + 92 * t * (1 - t)}" r="4.8" fill="#fff" stroke="#C9CED8" stroke-width="1.2"/>`; }).join(''),
  /* пояс */
  sheriff: () => `<rect x="74" y="198" width="92" height="12" fill="#5A3A1C"/><circle cx="120" cy="204" r="11" fill="#FFC93C" stroke="#E0A21C" stroke-width="2"/><path d="${STAR}" transform="translate(120 204) scale(1.05)" fill="#fff"/>`,
  swimring: { free: () => `<path d="M60 196q60 34 120 0v15q-60 34-120 0Z" fill="#FFD60A"/><path d="M82 207l4 14M158 207l-4 14" stroke="#FF453A" stroke-width="7"/><circle cx="120" cy="208" r="13" fill="#FFD60A" stroke="#F0B400" stroke-width="2"/><path d="M114 212h12l-6 6Z" fill="#FF9F0A"/><circle cx="115" cy="205" r="2" fill="#2B2B33"/><circle cx="125" cy="205" r="2" fill="#2B2B33"/>` },
  tutu: { free: () => `<path d="M70 198q50-12 100 0l14 26q-12 6-22-2-10 8-21 0-10 8-21 0-10 8-21 0-10 8-21 0-10 8-22 2Z" fill="#FFB3D1"/><path d="M72 198q48-12 96 0v8q-48-10-96 0Z" fill="#FF7AB6"/>` },
  /* часы */
  w_retro: () => `<rect x="-11" y="-5.500" width="22" height="11" rx="2" fill="#6F7C92"/><rect x="-9.500" y="-8" width="19" height="16" rx="3" fill="#C9CED8" stroke="#8C9AB3" stroke-width="1.5"/><rect x="-7" y="-5.500" width="14" height="7" rx="1.5" fill="#B5E3A8"/><path d="M-5-2h3M0-2h4" stroke="#2F4F2A" stroke-width="1.6"/><circle cx="-4" cy="4.500" r="1.3" fill="#E5383B"/><circle cx="0" cy="4.500" r="1.3" fill="#3D7BFF"/><circle cx="4" cy="4.500" r="1.3" fill="#FFD60A"/>`,
  w_heart: () => `<rect x="-11" y="-5" width="22" height="10" rx="2" fill="#FF7AB6"/><path d="${HEART}" transform="translate(0 1) scale(.62)" fill="#FF375F" stroke="#fff" stroke-width="3"/>`,
  w_steel: () => `<rect x="-11" y="-6" width="22" height="12" rx="2" fill="#AEB4C2"/><path d="M-11-2h22M-11 2h22" stroke="#8C9AB3" stroke-width="1"/><circle r="10" fill="#23232B" stroke="#DCE3EE" stroke-width="2.5"/><circle cx="-3.500" cy="1.500" r="2.3" fill="none" stroke="#DCE3EE" stroke-width="1"/><circle cx="3.500" cy="1.500" r="2.3" fill="none" stroke="#DCE3EE" stroke-width="1"/><path d="M0 0v-6" stroke="#FF453A" stroke-width="1.6" stroke-linecap="round"/>`,
  w_neon: () => `<rect x="-13" y="-7" width="26" height="14" rx="5" fill="#FF2D95" opacity=".35"/><rect x="-11" y="-4.500" width="22" height="9" rx="3" fill="#FF2D95"/><circle r="9" fill="#17171C" stroke="#5EF2FF" stroke-width="2.5"/><path d="M0 0v-5M0 0h3.500" stroke="#5EF2FF" stroke-width="1.8" stroke-linecap="round"/>`,
  w_diamond: () => `<rect x="-11" y="-5.500" width="22" height="11" rx="2" fill="#E8EEF6" stroke="#C9CED8" stroke-width="1"/><circle r="10.500" fill="#fff" stroke="#9BE7FF" stroke-width="3.2"/><circle r="10.500" fill="none" stroke="#fff" stroke-width="1.2" stroke-dasharray="1.5 2.6"/><path d="M0 0v-5M0 0h3" stroke="#3D7BFF" stroke-width="1.8" stroke-linecap="round"/><g class="twinkle"><path d="${STAR}" transform="translate(9 -11) scale(.6)" fill="#fff" stroke="#9BE7FF" stroke-width="1"/></g>`,
  /* браслеты */
  b_sweat: () => `<rect x="-11" y="-7" width="22" height="14" rx="4" fill="#fff" stroke="#D0D5DF" stroke-width="1.5"/><path d="M-11-2h22M-11 2h22" stroke="#FF453A" stroke-width="2.4"/>`,
  b_pearl: () => [-9, -4.5, 0, 4.5, 9].map(x => `<circle cx="${x}" cy="0" r="3.7" fill="#fff" stroke="#C9CED8" stroke-width="1"/>`).join(''),
  b_charm: () => `<rect x="-11" y="-2" width="22" height="4" rx="2" fill="#FFC93C"/><path d="${STAR}" transform="translate(0 7) scale(.78)" fill="#FFD60A" stroke="#E0A21C" stroke-width="1"/>`,
  /* обувь */
  monsterfeet: () => mir(`<ellipse cx="102" cy="256" rx="21" ry="12" fill="#7BD66A"/><path d="M84 260l-3 7 7-3ZM96 264v7l6-5ZM110 264l2 7 5-6Z" fill="#fff"/><circle cx="96" cy="252" r="4.5" fill="#fff"/><circle cx="96.500" cy="252.500" r="2" fill="#2B2B33"/><circle cx="108" cy="252" r="4.5" fill="#fff"/><circle cx="108.500" cy="252.500" r="2" fill="#2B2B33"/>`),
  flippers: () => mir(`<path d="M94 248h16l14 18q-22 8-44 0Z" fill="#22C7E8"/><path d="M98 256l-6 10M102 256v11M106 256l6 10" stroke="#0E9DBB" stroke-width="2"/>`),
  cowboyboots: () => mir(`<path d="M90 226l24-2v26c10 0 12 6 11 14H84c-2-10 2-14 6-16Z" fill="#9A5B22"/><path d="M90 226l24-2v8l-24 2Z" fill="#7A4A22"/><path d="M98 238q5 6 10 0" fill="none" stroke="#FFC93C" stroke-width="2"/><rect x="82" y="260" width="44" height="6" rx="3" fill="#3A2416"/>`),
  skates: () => mir(`<path d="M90 260v6M114 260v6" stroke="#8C9AB3" stroke-width="3"/><path d="M80 268h46q2-4 0-6" fill="none" stroke="#AEB4C2" stroke-width="3.5" stroke-linecap="round"/><path d="M90 232h22v18c8 0 10 5 9 10H84c-2-8 1-12 6-14Z" fill="#fff" stroke="#D0D5DF" stroke-width="2"/><path d="M96 240h10M96 246h10" stroke="#3D7BFF" stroke-width="2.2" stroke-linecap="round"/>`),
  neonkicks: () => mir(`<rect x="80" y="263" width="44" height="5" rx="2.5" fill="#5EF2FF" opacity=".4"/><path d="M84 262c-2-14 6-20 18-20s20 6 18 20Z" fill="#17171C"/><rect x="82" y="258" width="40" height="8" rx="4" fill="#5EF2FF"/><path d="M92 251q10-8 22 0" fill="none" stroke="#FF2D95" stroke-width="3" stroke-linecap="round"/>`),
  /* в руке */
  pizza: () => `<path d="M164 172q20-10 40 0l-20 44Z" fill="#F2C987"/><path d="M164 172q20-10 40 0l-3 7q-17-8-34 0Z" fill="#D9773F"/><circle cx="180" cy="188" r="4" fill="#E5383B"/><circle cx="189" cy="183" r="3" fill="#E5383B"/><circle cx="183" cy="200" r="3" fill="#E5383B"/>`,
  bouquet: () => `<path d="M180 214l-6-34M180 214l2-38M180 214l10-34" stroke="#30B158" stroke-width="3" stroke-linecap="round"/><path d="M171 204h18l-3 18h-12Z" fill="#B79CFF"/>` + [[171, 176, '#FF7AB6', 9], [183, 168, '#FFD60A', 9], [194, 178, '#FF5A5F', 8]].map(f => `<circle cx="${f[0]}" cy="${f[1]}" r="${f[3]}" fill="${f[2]}"/><circle cx="${f[0]}" cy="${f[1]}" r="3" fill="#fff"/>`).join(''),
  mic: () => `<path d="M178 208 190 176" stroke="#2B2B33" stroke-width="7" stroke-linecap="round"/><circle cx="193" cy="168" r="11" fill="#AEB4C2"/><path d="M185 163l16 8M184 169l16 6" stroke="#8C9AB3" stroke-width="1.5"/><g class="twinkle"><path d="M210 150v-14l10-3v14" fill="none" stroke="#FF375F" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="207" cy="150" r="4" fill="#FF375F"/><circle cx="217" cy="147" r="4" fill="#FF375F"/></g>`,
  umbrella: () => `<path d="M180 208 198 112" stroke="#6F7C92" stroke-width="4" stroke-linecap="round"/><path d="M152 116C156 78 240 78 244 116q-11.500-10-23 0-11.500-10-23 0-11.500-10-23 0-11.500-10-23 0Z" fill="#3D7BFF"/><path d="M198 86v-8" stroke="#6F7C92" stroke-width="4" stroke-linecap="round"/>`,
  gamepad: () => `<rect x="160" y="190" width="44" height="26" rx="12" fill="#33333D"/><path d="M170 198v10M165 203h10" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle cx="192" cy="199" r="3" fill="#FF453A"/><circle cx="197" cy="206" r="3" fill="#30D158"/>`,
  sparkler: () => `<path d="M178 208 198 150" stroke="#8C9AB3" stroke-width="3" stroke-linecap="round"/><g class="twinkle"><path d="${STAR}" transform="translate(200 144) scale(2)" fill="#FFE27A"/></g><g class="twinkle d2"><path d="M200 124v-10M216 132l8-6M220 148h10M184 132l-8-6" stroke="#FFD23F" stroke-width="3" stroke-linecap="round"/></g>`,
  shield: () => `<path d="M158 172q22-10 44 0v22q0 22-22 34-22-12-22-34Z" fill="#3D7BFF" stroke="#DCE3EE" stroke-width="4"/><path d="${STAR}" transform="translate(180 198) scale(1.5)" fill="#FFD60A"/>`,
  guitar: () => `<g transform="rotate(26 180 206)"><rect x="176" y="120" width="8" height="70" rx="3" fill="#7A4A22"/><rect x="172" y="108" width="16" height="16" rx="4" fill="#3A2416"/><ellipse cx="180" cy="204" rx="20" ry="17" fill="#E8833A"/><ellipse cx="180" cy="226" rx="25" ry="20" fill="#E8833A"/><circle cx="180" cy="210" r="7" fill="#3A2416"/><path d="M178 124v96M182 124v96" stroke="#F3F4F8" stroke-width="1"/></g>`,
  /* спина */
  shell: { back: () => `<ellipse cx="120" cy="186" rx="60" ry="52" fill="#3FA35B" stroke="#2C7A42" stroke-width="5"/>` },
  surf: { back: () => `<g transform="rotate(22 150 240)"><ellipse cx="158" cy="140" rx="30" ry="116" fill="#FFD60A" stroke="#F0B400" stroke-width="3"/><path d="M158 26v228" stroke="#FF453A" stroke-width="6"/></g>` },
  balloons: { back: () => `<g class="sway" style="transform-origin:120px 170px"><path d="M120 170C100 120 70 90 56 40M120 170C110 110 96 70 92 14M120 170C116 120 128 60 132 30" fill="none" stroke="#9AA0AE" stroke-width="1.8"/><ellipse cx="52" cy="14" rx="22" ry="27" fill="#3D7BFF"/><ellipse cx="134" cy="2" rx="22" ry="27" fill="#FF375F"/><ellipse cx="92" cy="-14" rx="22" ry="27" fill="#FFD60A"/></g>` },
  dragonwings: { back: () => mir(`<g class="flap" style="transform-origin:84px 176px"><path d="M84 166C60 120 30 108 4 112c10 10 12 22 10 34 8-6 16-6 22 0-2 12 2 22 10 28 4-8 12-12 20-10 0 10 6 18 18 22Z" fill="#B0281E"/><path d="M84 166C60 130 34 116 8 114" fill="none" stroke="#7A1A14" stroke-width="3"/></g>`) },
  /* трофеи с боссов */
  t_maw: () => `<path d="M54 100C48 22 192 22 186 100 176 70 150 56 120 56S64 70 54 100Z" fill="#7C3AED"/><path d="M76 72l6 12 6-14ZM100 60l5 13 6-14ZM129 59l6 14 5-13ZM152 70l6 14 6-12Z" fill="#fff"/><circle cx="96" cy="38" r="9" fill="#fff"/><circle cx="96" cy="39" r="4" fill="#23232B"/><circle cx="144" cy="38" r="9" fill="#fff"/><circle cx="144" cy="39" r="4" fill="#23232B"/>`,
  t_cloud: () => `<g class="floaty"><g fill="#B7C1D1"><circle cx="96" cy="6" r="20"/><circle cx="124" cy="-4" r="24"/><circle cx="150" cy="8" r="18"/><rect x="80" y="4" width="88" height="24" rx="12"/></g><text x="124" y="18" text-anchor="middle" font-size="26" font-weight="800" fill="#fff" font-family="Nunito, ui-rounded, system-ui, sans-serif">?</text></g>`,
  t_yarn: () => `<path d="M196 212q14 8 8 20" fill="none" stroke="#FF7AB6" stroke-width="3" stroke-linecap="round"/><circle cx="184" cy="196" r="20" fill="#FF7AB6"/><path d="M168 190q16-14 32 0M166 200q18-12 36 2M172 210q12-8 26 0M178 178q-8 18 4 36M190 178q10 16 0 36" fill="none" stroke="#E13D8A" stroke-width="2.5" stroke-linecap="round"/>`,
  t_pillow: { back: () => `<rect x="52" y="120" width="136" height="96" rx="30" fill="#CDE6FF" stroke="#9CC5F0" stroke-width="3"/><path d="M60 136l8 8M180 136l-8 8M60 200l8-8M180 200l-8-8" stroke="#9CC5F0" stroke-width="3" stroke-linecap="round"/>` },
  t_crown: () => `<path d="M72 62 64 10 94 34 120 0 146 34 176 10 168 62Z" fill="#33333D"/><rect x="72" y="48" width="96" height="14" rx="4" fill="#B0281E"/><path d="M113 16l14 14M127 16l-14 14" stroke="#FF453A" stroke-width="4.5" stroke-linecap="round"/><circle cx="64" cy="9" r="5" fill="#FF453A"/><circle cx="176" cy="9" r="5" fill="#FF453A"/>`,
});

/* ---------- фоны ---------- */
SCENES.push(
  { id: 'forest', name: 'Лес', price: 160 },
  { id: 'mountains', name: 'Горы', price: 200 },
  { id: 'sakura', name: 'Сакура', price: 260 },
  { id: 'newyear', name: 'Новый год', price: 300 },
  { id: 'castle', name: 'Замок', price: 320 },
  { id: 'volcano', name: 'Вулкан', price: 360 },
  { id: 'candy', name: 'Конфетная страна', price: 380 },
  { id: 'concert', name: 'Сцена', price: 450 }
);
SCENES.sort((a, b) => a.price - b.price);

const pine = (x, y, s, snow) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0-58 22-16H-22Z" fill="#2E7D5B"/><path d="M0-36 28 8H-28Z" fill="#2E7D5B"/><rect x="-4" y="8" width="8" height="12" fill="#7A4A22"/>${snow ? '<path d="M0-58 9-40H-9Z" fill="#fff"/>' : ''}</g>`;

Object.assign(SCENE_ART, {
  forest: u => sky(u, '#BFE8C8', '#ECF9E6')
    + `<style>@keyframes ${u}bird{0%{transform:translate(-60px,0)}100%{transform:translate(470px,-18px)}}.${u}bird{animation:${u}bird 18s linear infinite}</style>`
    + [[34, 1.15], [100, .85], [304, 1], [368, 1.2]].map(t => `<g transform="translate(${t[0]} 170) scale(${t[1]})"><rect x="-7" y="-70" width="14" height="74" fill="#7A4A22"/><circle cx="0" cy="-86" r="34" fill="#3FA35B"/><circle cx="-22" cy="-66" r="22" fill="#49B567"/><circle cx="22" cy="-64" r="22" fill="#358F4E"/></g>`).join('')
    + `<g class="${u}bird"><path d="M40 46q6-7 12 0q6-7 12 0" fill="none" stroke="#4A5A40" stroke-width="2.4" stroke-linecap="round"/></g>`
    + `<g class="floaty"><g transform="translate(300 58)"><g class="flap" style="transform-origin:0px 0px"><ellipse cx="-5" cy="0" rx="5" ry="7" fill="#FFD60A"/><ellipse cx="5" cy="0" rx="5" ry="7" fill="#FF7AB6"/></g><circle r="1.5" fill="#2B2B33"/></g></g>`
    + `<path d="M0 168q200-16 400 0v52H0Z" fill="#5DBB63"/><path d="M0 188q200-12 400 0v32H0Z" fill="#4AA552"/>`
    + [[72, 198], [338, 204], [260, 200]].map(m => `<g transform="translate(${m[0]} ${m[1]})"><rect x="-3" y="-6" width="6" height="10" rx="2" fill="#fff"/><path d="M-10-6a10 9 0 0 1 20 0Z" fill="#E5383B"/><circle cx="-3" cy="-10" r="1.6" fill="#fff"/><circle cx="4" cy="-9" r="1.4" fill="#fff"/></g>`).join(''),
  mountains: u => sky(u, '#7EC8FF', '#E8F6FF')
    + `<style>@keyframes ${u}eagle{0%{transform:translate(430px,0)}100%{transform:translate(-470px,24px)}}.${u}eagle{animation:${u}eagle 21s linear infinite}</style>`
    + `<path d="M-20 178 90 60l60 70 50-56 120 104Z" fill="#8FA6C4"/><path d="M90 60l24 28-14-4-10 12-12-10-12 6Z" fill="#fff"/><path d="M200 74l22 22-12-2-10 10-12-10-8 4Z" fill="#fff"/><path d="M180 178 300 84l120 94Z" fill="#7B93B5"/><path d="M300 84l26 20-14-2-10 10-12-8-14 6Z" fill="#fff"/>`
    + `<g class="drift" fill="#fff" opacity=".9"><ellipse cx="60" cy="40" rx="30" ry="10"/></g><g class="drift d2" fill="#fff" opacity=".9"><ellipse cx="340" cy="34" rx="26" ry="9"/></g>`
    + `<g class="${u}eagle"><path d="M60 54q10-9 18 0q10-9 18 0" fill="none" stroke="#4A4038" stroke-width="3" stroke-linecap="round"/></g>`
    + `<path d="M0 170q200-18 400 0v50H0Z" fill="#7ED07A"/>` + pine(40, 168, .8) + pine(366, 172, .95) + pine(330, 166, .6),
  sakura: u => sky(u, '#FFD6E7', '#FFF4F9')
    + `<style>@keyframes ${u}bird{0%{transform:translate(430px,0)}100%{transform:translate(-470px,16px)}}.${u}bird{animation:${u}bird 19s linear infinite}</style>`
    + `<circle cx="332" cy="50" r="26" fill="#fff" opacity=".85"/>`
    + `<g class="${u}bird"><path d="M200 44q6-7 12 0q6-7 12 0" fill="none" stroke="#B07089" stroke-width="2.4" stroke-linecap="round"/></g>`
    + `<path d="M60 178c-4-50 4-80 24-106M72 122c-20-10-34-8-48-20M80 98c16-14 20-26 40-30" fill="none" stroke="#6B4423" stroke-width="9" stroke-linecap="round"/>`
    + [[24, 96, 20, '#FF9EC4'], [60, 64, 26, '#FFB8D4'], [100, 54, 24, '#FF9EC4'], [128, 64, 18, '#FFB8D4'], [40, 74, 18, '#FFC9DF'], [86, 84, 16, '#FF8DBB']].map(b => `<circle cx="${b[0]}" cy="${b[1]}" r="${b[2]}" fill="${b[3]}"/>`).join('')
    + `<path d="M0 172q200-20 400 0v48H0Z" fill="#B9E4A0"/>`
    + `<g class="snowfall" fill="#FF8DBB">` + [[150, 40], [200, 90], [250, 30], [300, 110], [360, 70], [180, 140], [120, 110]].map(p => `<ellipse cx="${p[0]}" cy="${p[1]}" rx="4" ry="2.5" transform="rotate(30 ${p[0]} ${p[1]})"/>`).join('') + `</g>`,
  newyear: u => sky(u, '#0F1B4D', '#3A4FA0')
    + [[30, 30], [84, 60], [150, 24], [214, 50], [260, 22], [20, 96], [190, 100]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="1.7" fill="#fff" opacity=".85"/>`).join('')
    + `<circle cx="70" cy="46" r="18" fill="#FFF1C9"/>`
    + `<g class="pulse" transform="translate(150 54)" stroke="#FFD60A" stroke-width="2" stroke-linecap="round">` + Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5; return `<path d="M0 0L${Math.round(16 * Math.cos(a))} ${Math.round(16 * Math.sin(a))}"/>`; }).join('') + `</g>`
    + `<g class="pulse d2" transform="translate(300 40)" stroke="#5EF2FF" stroke-width="2" stroke-linecap="round">` + Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5; return `<path d="M0 0L${Math.round(13 * Math.cos(a))} ${Math.round(13 * Math.sin(a))}"/>`; }).join('') + `</g>`
    + `<path d="M0 172q200-24 400 0v48H0Z" fill="#fff"/>`
    + `<g transform="translate(322 174)"><rect x="-6" y="-8" width="12" height="14" fill="#7A4A22"/><path d="M0-62 54-6H-54Z" fill="#1F8A54"/><path d="M0-94 44-38H-44Z" fill="#1F8A54"/><path d="M0-124 34-70H-34Z" fill="#1F8A54"/><path d="${STAR}" transform="translate(0 -126) scale(1.8)" fill="#FFD60A"/>`
    + [[-14, -86, '#FF453A'], [12, -72, '#FFD60A'], [-24, -50, '#5EF2FF'], [6, -44, '#FF7AB6'], [28, -22, '#FF453A'], [-34, -20, '#FFD60A'], [-6, -24, '#30D158']].map((o, i) => `<circle class="${i % 2 ? 'twinkle' : 'twinkle d2'}" cx="${o[0]}" cy="${o[1]}" r="5" fill="${o[2]}"/>`).join('') + `</g>`
    + `<g transform="translate(44 196)"><rect x="-16" y="-20" width="32" height="24" rx="3" fill="#E5383B"/><rect x="-3" y="-20" width="6" height="24" fill="#FFD60A"/><rect x="20" y="-14" width="24" height="18" rx="3" fill="#3D7BFF"/><rect x="29" y="-14" width="5" height="18" fill="#fff"/></g>`
    + `<g class="snowfall" fill="#fff">` + [[40, 20], [110, 80], [170, 40], [230, 110], [280, 60], [360, 30], [140, 130]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="2.6"/>`).join('') + `</g>`,
  castle: u => sky(u, '#6C5CE7', '#FFC9A8', '<stop offset=".6" stop-color="#C78BD8"/>')
    + [[40, 30], [96, 54], [330, 26], [372, 70]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="1.8" fill="#fff" opacity=".8"/>`).join('')
    + `<path class="shoot" d="M320 30l-18 8" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`
    + `<g fill="#3B2F6B"><rect x="150" y="84" width="100" height="96"/><rect x="130" y="62" width="34" height="118"/><rect x="236" y="62" width="34" height="118"/><path d="M126 62l21-30 21 30ZM232 62l21-30 21 30Z"/><rect x="186" y="52" width="28" height="40"/><path d="M182 52l18-26 18 26Z"/><path d="M164 84h10v-8h10v8h32v-8h10v8h10v8h-72Z"/></g>`
    + `<g fill="#FFE27A"><rect x="142" y="90" width="10" height="14" rx="5"/><rect x="248" y="90" width="10" height="14" rx="5"/><rect x="195" y="62" width="10" height="14" rx="5"/><rect x="170" y="110" width="10" height="14" rx="5"/><rect x="220" y="110" width="10" height="14" rx="5"/></g>`
    + `<path d="M188 180v-28a12 12 0 0 1 24 0v28Z" fill="#241B47"/><path d="M147 32V16l14 5-14 5M253 32V16l14 5-14 5M200 26V10l14 5-14 5" fill="#FF453A" stroke="#3B2F6B" stroke-width="2"/>`
    + `<path d="M0 174q200-22 400 0v46H0Z" fill="#4E9A62"/>`,
  volcano: u => sky(u, '#3A1420', '#FF8A4C', '<stop offset=".7" stop-color="#C2382E"/>')
    + `<g class="drift" fill="#6B5560" opacity=".7"><circle cx="196" cy="34" r="16"/><circle cx="216" cy="18" r="12"/><circle cx="180" cy="14" r="10"/></g>`
    + `<path d="M90 182 170 70h60l80 112Z" fill="#4A2A2A"/><path d="M170 70h60l-8 14-12-6-10 10-10-8-12 6Z" fill="#FF9F0A"/><path d="M196 78c-4 30 6 50-4 82M210 82c6 24-2 40 6 66" fill="none" stroke="#FF6A00" stroke-width="5" stroke-linecap="round"/>`
    + `<g class="bubbles" fill="#FF9F0A"><circle cx="190" cy="62" r="2.6"/><circle cx="204" cy="54" r="2"/><circle cx="214" cy="64" r="1.8"/><circle cx="198" cy="48" r="1.6"/></g>`
    + `<circle class="twinkle" cx="184" cy="54" r="5" fill="#FFD23F"/><circle class="twinkle d2" cx="214" cy="48" r="4" fill="#FF9F0A"/>`
    + `<path d="M0 176q200-16 400 0v44H0Z" fill="#2E1A1A"/><path d="M40 202q30-8 60 0M260 206q40-10 80 0" stroke="#FF6A00" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  candy: u => sky(u, '#FFC8E6', '#FFF1D6')
    + `<g class="drift" opacity=".95"><ellipse cx="80" cy="46" rx="36" ry="13" fill="#fff"/><ellipse cx="104" cy="38" rx="22" ry="12" fill="#FFE3F1"/></g><g class="drift d2" opacity=".95"><ellipse cx="310" cy="60" rx="30" ry="10" fill="#fff"/></g>`
    + `<g class="floaty"><path d="${HEART}" transform="translate(140 72) scale(.5)" fill="#FF7AB6"/></g><g class="floaty" style="animation-delay:-1.1s"><path d="${HEART}" transform="translate(286 92) scale(.4)" fill="#FF5A5F"/></g>`
    + `<path d="M0 156q110-44 220-6t180-16v86H0Z" fill="#FF9EC4"/><path d="M0 178q130-24 250-6t150-8v56H0Z" fill="#B5EAD7"/>`
    + [[52, 150, 1.1, '#FF453A'], [348, 144, 1.25, '#7C5CFF'], [300, 160, .8, '#FF9F0A']].map(l => `<g transform="translate(${l[0]} ${l[1]}) scale(${l[2]})"><rect x="-2.5" y="-8" width="5" height="44" rx="2" fill="#fff"/><circle cy="-26" r="20" fill="${l[3]}"/><path d="M-12-26a12 12 0 1 0 12-12a6.500 6.500 0 1 0 0 13" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/></g>`).join('')
    + [[120, 196, '#FFD60A'], [210, 206, '#FF7AB6'], [170, 190, '#5EC8FF'], [260, 198, '#fff']].map(d => `<circle cx="${d[0]}" cy="${d[1]}" r="5" fill="${d[2]}"/>`).join(''),
  concert: () => `<rect width="400" height="220" fill="#1A1033"/>`
    + `<g class="pulse"><path d="M60 0 16 172h104Z" fill="#FF2D95" opacity=".24"/></g><g class="pulse d2"><path d="M200 0l-58 172h116Z" fill="#5EF2FF" opacity=".2"/></g><g class="pulse"><path d="M340 0l-60 172h104Z" fill="#FFD60A" opacity=".2"/></g>`
    + `<path d="M0 0h40q-10 90 0 172H0ZM400 0h-40q10 90 0 172h40Z" fill="#B0281E"/><path d="M0 0h400v16H0Z" fill="#7A1A14"/>`
    + `<path d="M200 16v8" stroke="#8C9AB3" stroke-width="3"/><circle cx="200" cy="40" r="16" fill="#DCE3EE"/><path d="M186 34h28M185 44h30M194 26v28M206 26v28" stroke="#8C9AB3" stroke-width="1.5"/>`
    + `<circle class="twinkle" cx="170" cy="30" r="3" fill="#fff"/><circle class="twinkle d2" cx="232" cy="52" r="3" fill="#fff"/><circle class="twinkle d3" cx="214" cy="18" r="2.5" fill="#fff"/>`
    + `<rect y="170" width="400" height="50" fill="#3A2466"/><path d="M0 170h400" stroke="#5B3FA0" stroke-width="4"/>`
    + [50, 110, 170, 230, 290, 350].map((x, i) => `<circle class="${i % 2 ? 'twinkle' : 'twinkle d2'}" cx="${x}" cy="208" r="5" fill="${['#FF2D95', '#5EF2FF', '#FFD60A'][i % 3]}"/>`).join(''),
});

/* ---------- танцы и победные анимации ---------- */
const DANCES = [
  { id: 'sway', name: 'Качалка', price: 0, rar: 'c' },
  { id: 'hops', name: 'Прыг-скок', price: 90, rar: 'c' },
  { id: 'wave', name: 'Волна', price: 110, rar: 'c' },
  { id: 'twist', name: 'Твист', price: 180, rar: 'r' },
  { id: 'robo', name: 'Робот', price: 220, rar: 'r' },
  { id: 'spin', name: 'Вертушка', price: 280, rar: 'r' },
  { id: 'moon', name: 'Лунная походка', price: 380, rar: 'e' },
  { id: 'disco', name: 'Диско', price: 420, rar: 'e' },
  { id: 'flip', name: 'Сальто', price: 560, rar: 'e' },
  { id: 'fly', name: 'Левитация', price: 900, rar: 'l' },
];
const NOTE = `<svg class="thumb" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><path d="M19 34V12l18-4v22" fill="none" stroke="#FF375F" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="14" cy="35" rx="7" ry="5.500" fill="#FF375F"/><ellipse cx="32" cy="31" rx="7" ry="5.500" fill="#FF375F"/></svg>`;

/* ---------- кейсы ---------- */
const CASES = [
  { id: 'mini', name: 'Мини-кейс', price: 60, pool: null, odds: { c: 80, r: 18, e: 2 }, col: '#C9A77C', dark: '#8E6E45' },
  { id: 'head', name: 'Головные уборы', price: 140, pool: ['head'], odds: { c: 58, r: 30, e: 10, l: 2 }, col: '#FF9F0A', dark: '#B86A00' },
  { id: 'top', name: 'Верхняя одежда', price: 160, pool: ['top'], odds: { c: 58, r: 30, e: 10, l: 2 }, col: '#5E5CE6', dark: '#3533A8' },
  { id: 'legs', name: 'Штаны и ремни', price: 140, pool: ['legs', 'belt'], odds: { c: 58, r: 30, e: 10, l: 2 }, col: '#0A84FF', dark: '#005BBF' },
  { id: 'feet', name: 'Кроссовки и обувь', price: 150, pool: ['feet'], odds: { c: 58, r: 30, e: 10, l: 2 }, col: '#FF375F', dark: '#B81B3D' },
  { id: 'acc', name: 'Аксессуары', price: 140, pool: ['eyes', 'neck', 'watch', 'wrist'], odds: { c: 58, r: 30, e: 10, l: 2 }, col: '#30B158', dark: '#1B7A39' },
  { id: 'hand', name: 'В руки и за спину', price: 140, pool: ['hand', 'back'], odds: { c: 58, r: 30, e: 10, l: 2 }, col: '#AF52DE', dark: '#7A2BA6' },
  { id: 'set', name: 'Костюмы', price: 260, pool: 'set', odds: { c: 25, r: 45, e: 24, l: 6 }, col: '#E5383B', dark: '#A21F25' },
  { id: 'lux', name: 'Премиум', price: 700, pool: null, odds: { r: 30, e: 50, l: 20 }, col: '#FFC93C', dark: '#B88500' },
  { id: 'tac', name: 'Тактический кейс', price: 500, pool: 'cs', odds: { c: 50, r: 35, e: 12, l: 3 }, col: '#5B6B4E', dark: '#323C2B' },
  { id: 'snipe', name: 'Кейс «Снайпер»', price: 1000, pool: 'cs:hand', odds: { r: 55, e: 35, l: 10 }, col: '#3A5A7A', dark: '#1F3550' },
  { id: 'blade', name: 'Кейс «Клинок»', price: 2500, pool: 'cs:knife', odds: { e: 60, l: 40 }, col: '#1C1C22', dark: '#000000' },
];
const caseSVG = (cs, cls) => `<svg class="${cls || 'thumb'}" viewBox="0 0 64 56" aria-hidden="true" focusable="false"><path d="M23 15v-4a9 9 0 0 1 18 0v4" fill="none" stroke="${cs.dark}" stroke-width="4"/><rect x="6" y="14" width="52" height="37" rx="7" fill="${cs.col}" stroke="${cs.dark}" stroke-width="3"/><path d="M6 29h52" stroke="${cs.dark}" stroke-width="3"/><rect x="26" y="23" width="12" height="12" rx="3" fill="#fff" stroke="${cs.dark}" stroke-width="2"/><path d="M12 20v4M52 20v4M12 40v5M52 40v5" stroke="${cs.dark}" stroke-width="2.5" stroke-linecap="round"/></svg>`;

/* ---------- боссы ---------- */
const BOSSES = [
  { id: 'eater', name: 'Словоед', hp: 8, taunt: 'Ням! Твои слова — мой обед.', trophy: 't_maw' },
  { id: 'fog', name: 'Забывун', hp: 10, taunt: 'Ты всё-всё забудешь…', trophy: 't_cloud' },
  { id: 'tangle', name: 'Путаница', hp: 12, taunt: 'Сейчас я всё перепутаю!', trophy: 't_yarn' },
  { id: 'sloth', name: 'Ленивец Потом', hp: 14, taunt: 'Выучишь… как-нибудь потом…', trophy: 't_pillow' },
  { id: 'king', name: 'Король Ошибок', hp: 16, taunt: 'Ошибись — и корона моя навеки.', trophy: 't_crown' },
];
const bossShadow = `<ellipse cx="100" cy="200" rx="62" ry="8" fill="#000" opacity=".16"/>`;
const BOSS_ART = {
  eater: () => bossShadow
    + `<path d="M62 54 50 22 82 42ZM138 54l12-32-32 20Z" fill="#5B21B6"/><circle cx="100" cy="118" r="80" fill="#7C3AED"/>`
    + `<circle cx="68" cy="74" r="20" fill="#fff"/><circle cx="132" cy="74" r="20" fill="#fff"/><circle cx="72" cy="78" r="9" fill="#23232B"/><circle cx="128" cy="78" r="9" fill="#23232B"/><path d="M48 60l32 8M152 60l-32 8" stroke="#3B1A87" stroke-width="7" stroke-linecap="round"/>`
    + `<path d="M46 122h108q0 54-54 54T46 122Z" fill="#4C0519"/><ellipse cx="100" cy="162" rx="22" ry="9" fill="#FB7185"/><path d="M50 122 60 142 70 122 80 142 90 122 100 142 110 122 120 142 130 122 140 142 150 122Z" fill="#fff"/>`
    + `<text x="18" y="196" font-size="26" font-weight="800" fill="#C4B5FD" font-family="Nunito, ui-rounded, system-ui, sans-serif">Аа</text>`,
  fog: () => bossShadow
    + `<g fill="#9FB3C8"><circle cx="64" cy="96" r="40"/><circle cx="110" cy="74" r="50"/><circle cx="150" cy="104" r="38"/><rect x="30" y="96" width="156" height="60" rx="26"/></g><path d="M30 150q13 30 26 0 13 30 26 0 13 30 26 0 13 30 26 0 13 30 26 0 13 30 26 0v-30H30Z" fill="#9FB3C8"/>`
    + `<ellipse cx="84" cy="106" rx="15" ry="13" fill="#fff"/><ellipse cx="132" cy="106" rx="15" ry="13" fill="#fff"/><circle cx="86" cy="110" r="6" fill="#23232B"/><circle cx="130" cy="110" r="6" fill="#23232B"/><path d="M67 97h34M115 97h34" stroke="#7C93AB" stroke-width="11" stroke-linecap="round"/>`
    + `<path d="M92 136q16-10 32 0" fill="none" stroke="#4B5F76" stroke-width="5" stroke-linecap="round"/>`
    + `<g font-family="Nunito, ui-rounded, system-ui, sans-serif" font-weight="800" fill="#7C93AB"><text x="14" y="50" font-size="34">?</text><text x="164" y="44" font-size="26">?</text></g>`,
  tangle: () => bossShadow
    + `<path d="M70 176q-10 16 4 26M130 176q10 16-4 26M28 110q-16-10-14-28M172 110q16-10 14-28" fill="none" stroke="#FF5C8A" stroke-width="7" stroke-linecap="round"/><circle cx="100" cy="112" r="74" fill="#FF5C8A"/>`
    + `<path d="M40 90q60-50 120 0M34 122q66-44 132 4M44 152q56-36 112 0M70 44q-30 70 10 136M130 44q30 70-10 136" fill="none" stroke="#E11D62" stroke-width="4" stroke-linecap="round" opacity=".75"/>`
    + `<circle cx="74" cy="100" r="18" fill="#fff"/><circle cx="126" cy="100" r="18" fill="#fff"/><circle cx="81" cy="104" r="7" fill="#23232B"/><circle cx="119" cy="96" r="7" fill="#23232B"/>`
    + `<path d="M72 142l10-8 9 8 9-8 9 8 9-8 10 8" fill="none" stroke="#7A0F35" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`,
  sloth: () => bossShadow
    + `<path d="M36 120q-16 30 4 54M164 120q16 30-4 54" stroke="#8A7257" stroke-width="18" fill="none" stroke-linecap="round"/><ellipse cx="100" cy="134" rx="66" ry="64" fill="#A58B6F"/><ellipse cx="100" cy="154" rx="38" ry="36" fill="#C9B499"/>`
    + `<circle cx="100" cy="72" r="52" fill="#A58B6F"/><ellipse cx="100" cy="78" rx="40" ry="34" fill="#EADBC8"/><ellipse cx="78" cy="76" rx="16" ry="10" transform="rotate(-18 78 76)" fill="#5C4631"/><ellipse cx="122" cy="76" rx="16" ry="10" transform="rotate(18 122 76)" fill="#5C4631"/>`
    + `<path d="M70 76q8 5 16 0M114 76q8 5 16 0" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="100" cy="90" rx="7" ry="5" fill="#3A2A1C"/><path d="M90 100q10 7 20 0" stroke="#3A2A1C" stroke-width="3.5" fill="none" stroke-linecap="round"/>`
    + `<text class="zzz" x="152" y="40" font-size="30" font-weight="800" fill="#8A7257" font-family="Nunito, ui-rounded, system-ui, sans-serif">z</text>`,
  king: () => bossShadow
    + `<path d="M34 92q-24 70 0 110h132q24-40 0-110Z" fill="#7A1A14"/><rect x="36" y="56" width="128" height="140" rx="40" fill="#E5383B"/>`
    + `<path d="M52 62 44 14 74 38 100 6 126 38 156 14 148 62Z" fill="#33333D"/><rect x="52" y="50" width="96" height="14" rx="4" fill="#FFC93C"/>`
    + `<path d="M58 88l30 12M142 88l-30 12" stroke="#7A1A14" stroke-width="8" stroke-linecap="round"/><circle cx="76" cy="110" r="12" fill="#fff"/><circle cx="124" cy="110" r="12" fill="#fff"/><circle cx="79" cy="112" r="5.5" fill="#23232B"/><circle cx="121" cy="112" r="5.5" fill="#23232B"/>`
    + `<path d="M70 148q30-20 60 0" fill="none" stroke="#7A1A14" stroke-width="7" stroke-linecap="round"/><path d="M80 141l4 9 5-11ZM120 141l-4 9-5-11Z" fill="#fff"/>`
    + `<path d="M84 166l12 12M96 166l-12 12M104 166l12 12M116 166l-12 12" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
};
const bossSVG = id => `<svg class="boss-svg" viewBox="0 0 200 210" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${(BOSS_ART[id] || BOSS_ART.eater)()}</svg>`;

/* ---------- достижения ---------- */
ACHS.push(
  { id: 'boss1', name: 'Первая кровь', text: 'Победи босса', r: 60, test: c => c.s.bosses >= 1 },
  { id: 'boss5', name: 'Гроза боссов', text: 'Победи пять боссов', r: 250, test: c => c.s.bosses >= 5 },
  { id: 'dance3', name: 'Танцор', text: 'Собери три танца', r: 60, test: c => c.dances >= 3 }
);

/* ---------- костюмы для уже существующих вещей ---------- */
(() => {
  const tag = { halo: 'angel', wings: 'angel', pirate: 'pirate', patch: 'pirate', headband: 'ninja', astro: 'space', jetpack: 'space',
    knight: 'knight', sword: 'knight', shield: 'knight', wizard: 'wizard', wand: 'wizard', cowboy: 'cowboy', sheriff: 'cowboy',
    cowboyboots: 'cowboy', mohawk: 'rock', guitar: 'rock', studs: 'rock', b_spikes: 'rock', crown: 'royal', pearls: 'royal',
    b_gold: 'royal', chain: 'street', ushanka: 'winter', scarf: 'winter', valenki: 'winter', heromask: 'hero', cape: 'hero',
    shades: 'beach', flipflops: 'beach', surf: 'beach', lei: 'beach', b_sweat: 'sport', chef: 'chef' };
  for (const it of ITEMS) if (tag[it.id]) it.set = tag[it.id];
})();

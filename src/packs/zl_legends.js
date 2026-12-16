/* =====================================================================
   Lexify — пакет zl: персонажи-ЛЕГЕНДЫ (12 штук) + костюм «Химлаб».
   Оригинальные милые маскоты «в духе» узнаваемых архетипов — со своими
   именами и своим дизайном (никаких настоящих персонажей и брендов).
   ===================================================================== */
(() => {
  'use strict';

  /* голова-эллипс своего цвета (когда лицо и тело разного цвета) */
  const skin = col => `<ellipse cx="120" cy="98" rx="64" ry="58" fill="${col}"/>`;
  /* серьёзные/нахмуренные брови (клином к центру) */
  const brows = (col, y = 84, w = 3, l = 20) => `<path d="M82 ${y}l${l} ${w + 3}M158 ${y}l-${l} ${w + 3}" stroke="${col}" stroke-width="${w + 2}" stroke-linecap="round"/>`;

  /* ---------- персонажи ---------- */
  CHAR_LIST.push(
    { id: 'zl_gobbler', name: 'Пухля', price: 300, bio: 'Жёлтый обжора. Проглатывает новые слова не жуя — и просит добавки.' },
    { id: 'zl_pixel', name: 'Пиксель', price: 450, bio: 'Герой из старой игры. Собирает слова как монетки: дзынь — и в карман.' },
    { id: 'zl_rocker', name: 'Шипа', price: 600, bio: 'Рокер с ирокезом. Громче всех кричит верный ответ.' },
    { id: 'zl_plumber', name: 'Трубэн', price: 700, bio: 'Водопроводчик-герой. Прочистит любой затык в голове одним ключом.' },
    { id: 'zl_boxer', name: 'Апперкот', price: 900, bio: 'Боксёр. Выбивает забытые слова из памяти с одного удара.' },
    { id: 'zl_hero', name: 'Супер-Макс', price: 1100, bio: 'Супергерой в маске. Его суперсила — ни разу не сорвать серию.' },
    { id: 'zl_cowboy', name: 'Дикий Сэм', price: 1300, bio: 'Ковбой-дуэлянт. Отвечает быстрее, чем выхватывает кольт.' },
    { id: 'zl_ranger', name: 'Астра', price: 1500, bio: 'Космо-рейнджер. Прилетел за словами с другого конца галактики.' },
    { id: 'zl_detective', name: 'Мистер Мгла', price: 1700, bio: 'Маг-детектив. По одной букве раскроет, что за слово ты забыл.' },
    { id: 'zl_reaper', name: 'Костик', price: 2000, bio: 'Милый жнец. Косит только ошибки, слова бережёт до последнего.' },
    { id: 'zl_chemist', name: 'Профессор Кабум', price: 2400, bio: 'Химик в шляпе. Варит из скучных слов взрывоопасные знания.' },
    { id: 'zl_rich', name: 'Сэр Монетус', price: 3000, bio: 'Богач в цилиндре. Слова для него дороже золота — а золота у него много.' },
    { id: 'zl_street', name: 'Сидж', price: 800, bio: 'Парень с района. Учит слова под бит и со всеми на «ты».' },
    { id: 'zl_puss', name: 'Сапожок', price: 1200, bio: 'Кот в сапогах. Посмотрит большими глазами — и ты повторишь ещё разок.' },
    { id: 'zl_hitman', name: 'Мистер Тихий', price: 1600, bio: 'Агент в идеальном костюме. Устраняет ошибки без лишнего шума.' },
    { id: 'zl_darkcap', name: 'Капитан Апломб', price: 2200, bio: 'Тёмный капитан. Спасает мир, но хочет, чтобы его за это хвалили.' },
    { id: 'zl_warrior', name: 'Кратар', price: 2800, bio: 'Яростный воин. Боевой клич — и забытые слова разбегаются в страхе.' }
  );
  CHAR_LIST.sort((a, b) => a.price - b.price);

  Object.assign(CHAR_ART, {
    /* жёлтый обжора: пухлый, большой живот, щёки, крошки у рта */
    zl_gobbler: {
      body: '#FFD23F', dark: '#E8A91C', belly: '#FFE694', bellyBig: true, cheek: '#FF9BAA', mouthW: 14, mouthDy: 2,
      ears: (c, hat) => hat ? '' : `<path d="M112 46c-4-14 2-24 10-28-2 10 2 16 8 22Z" fill="#E8A91C"/>`,
      mask: () => `<g fill="#C98A1C"><circle cx="150" cy="132" r="2.4"/><circle cx="92" cy="134" r="2"/><circle cx="138" cy="140" r="1.8"/></g>`,
      nose: () => `<ellipse cx="120" cy="108" rx="5.5" ry="4" fill="#E8A91C"/>`,
      torso: c => `<path d="M100 176q20 8 40 0" fill="none" stroke="#E8A91C" stroke-width="3" stroke-linecap="round"/>`,
    },

    /* ретро-геймер: блочная пиксельная причёска, пиксельный узор */
    zl_pixel: {
      body: '#55C2F2', dark: '#2F9BD1', belly: '#CFEFFF', cheek: '#FF9BAA', eyeRx: 7, eyeRy: 8,
      head: () => skin('#FFD2AE'),
      ears: (c, hat) => hat ? '' :
        `<g fill="#6B4A2E"><rect x="58" y="44" width="124" height="10"/><rect x="58" y="34" width="20" height="12"/><rect x="88" y="26" width="24" height="12"/><rect x="128" y="30" width="20" height="12"/><rect x="162" y="34" width="20" height="12"/><rect x="58" y="54" width="12" height="20"/><rect x="170" y="54" width="12" height="20"/></g>`
        + `<g fill="#8A5E3A"><rect x="94" y="34" width="12" height="8"/><rect x="134" y="38" width="12" height="8"/></g>`,
      mask: () => `<g fill="#F4A98A"><rect x="80" y="112" width="8" height="8"/><rect x="152" y="112" width="8" height="8"/></g>`,
      torso: (c, u) => `<g clip-path="url(#${u}b)"><g fill="#2F9BD1"><rect x="100" y="172" width="10" height="10"/><rect x="130" y="172" width="10" height="10"/><rect x="115" y="188" width="10" height="10"/></g><g fill="#FFD23F"><rect x="110" y="172" width="10" height="10"/><rect x="120" y="188" width="10" height="10"/></g></g>`,
    },

    /* рокер: разноцветный ирокез, грим-молния на глазу, шипастый вид */
    zl_rocker: {
      body: '#3A3550', dark: '#2A2640', belly: null, cheek: null, mouthW: 11,
      head: () => skin('#F0C49A'),
      ears: (c, hat) => mir(`<circle cx="58" cy="104" r="11" fill="#F0C49A"/><circle cx="59" cy="104" r="5" fill="#D9A77E"/>`)
        + (hat ? '' : `<path d="M110 48 102 6 114 34 118-2 126 32 132 2 134 38 146 14 142 50Z" fill="#FF375F"/><path d="M118 44 116 10 124 34 128 6 130 42Z" fill="#FFD23F"/>`),
      mask: () => brows('#2A2640', 86, 3, 18) + `<path d="M150 72l-6 18 10 2-8 16" fill="none" stroke="#FFD23F" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`,
      nose: () => `<ellipse cx="120" cy="110" rx="4" ry="3" fill="#D9A77E"/>`,
      torso: (c, u) => `<path d="M104 160l-8 18h14l-10 20" fill="none" stroke="#FFD23F" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`,
    },

    /* водопроводчик: кепка, большие усы, синий комбинезон */
    zl_plumber: {
      body: '#E24B3A', dark: '#C23A2C', belly: null, cheek: '#F0958A', mouthDy: 10, mouthW: 8,
      head: () => skin('#F3C49A'),
      ears: (c, hat) => mir(`<circle cx="58" cy="102" r="11" fill="#F3C49A"/><circle cx="59" cy="102" r="5" fill="#DBA87C"/>`)
        + (hat ? '' : `<path d="M60 64C60 24 180 24 180 64 140 50 100 50 60 64Z" fill="#E24B3A"/><path d="M118 60C158 50 206 58 226 80 188 70 148 70 116 78Z" fill="#C23A2C"/><circle cx="120" cy="40" r="10" fill="#fff"/><path d="M116 40h8M120 36v8" stroke="#E24B3A" stroke-width="2.5" stroke-linecap="round"/>`),
      nose: () => `<ellipse cx="120" cy="106" rx="9" ry="7" fill="#F0A98A"/><circle cx="116" cy="103" r="2.5" fill="#fff" opacity=".5"/>`
        + `<path d="M120 118C110 110 94 110 84 118 80 122 74 121 72 116 74 130 96 136 110 128 115 125 118 123 120 121 122 123 125 125 130 128 144 136 166 130 168 116 166 121 160 122 156 118 146 110 130 110 120 118Z" fill="#5A3A22"/>`,
      torso: (c, u) => `<g clip-path="url(#${u}b)"><path d="M96 168h48v62H96Z" fill="#2E6BE6"/><path d="M96 168 86 142M144 168l10-26" stroke="#2E6BE6" stroke-width="9" stroke-linecap="round"/><rect x="110" y="182" width="20" height="16" rx="3" fill="#2457BF"/><circle cx="102" cy="176" r="4" fill="#FFD23F"/><circle cx="138" cy="176" r="4" fill="#FFD23F"/></g>`,
    },

    /* боксёр: решительный взгляд, приплюснутый нос, красные перчатки */
    zl_boxer: {
      body: '#D89A72', dark: '#BC8056', belly: null, cheek: null, mouthW: 10, mouthDy: 2,
      ears: (c, hat) => mir(`<circle cx="58" cy="104" r="12" fill="${c.body}"/><circle cx="59" cy="104" r="6" fill="${c.dark}"/>`),
      mask: () => brows('#8A5A38', 84, 4, 20) + `<path d="M150 118q10 2 12 10" fill="none" stroke="#C2282C" stroke-width="3" stroke-linecap="round"/>`,
      nose: () => `<ellipse cx="120" cy="109" rx="5.5" ry="4" fill="#BC8056"/>`,
      back: c => mir(`<g><ellipse cx="60" cy="210" rx="18" ry="20" fill="#E5383B"/><ellipse cx="60" cy="200" rx="18" ry="9" fill="#C2282C"/><path d="M44 208q-7 1-7 9t7 9" fill="none" stroke="#E5383B" stroke-width="7" stroke-linecap="round"/><rect x="50" y="224" width="20" height="8" rx="4" fill="#fff"/><path d="M53 222q7 6 14 0" fill="none" stroke="#C2282C" stroke-width="2"/></g>`),
    },

    /* супергерой: домино-маска, завиток чёлки, плащ, эмблема-звезда */
    zl_hero: {
      body: '#2E6BE6', dark: '#1F4FB5', belly: null, cheek: '#FF9BAA', mouthW: 10,
      head: () => skin('#F3C49A'),
      ears: (c, hat) => mir(`<circle cx="58" cy="104" r="11" fill="#F3C49A"/>`)
        + (hat ? '' : `<path d="M60 70C58 28 182 28 180 70 150 52 150 78 120 60 110 72 96 50 60 70Z" fill="#20242E"/><path d="M118 58c8-10 22-8 22 4-6-2-10 0-12 6Z" fill="#20242E"/>`),
      mask: () => `<path fill-rule="evenodd" d="M66 98c0-16 20-20 54-13 34-7 54-3 54 13 0 15-20 21-38 15-7-3-10-7-16-7s-9 4-16 7c-18 6-38 0-38-15ZM88 100a10 10 0 1 0 20 0a10 10 0 1 0-20 0ZM132 100a10 10 0 1 0 20 0a10 10 0 1 0-20 0Z" fill="#E5383B"/>`,
      nose: () => `<ellipse cx="120" cy="110" rx="3.5" ry="3" fill="#DBA87C"/>`,
      back: () => `<path d="M88 150C44 196 40 240 50 268c24-12 116-12 140 0 10-28 6-72-38-118Z" fill="#E5383B"/><path d="M88 150C62 190 64 236 76 262M152 150c26 40 24 86 12 112" fill="none" stroke="#B81B4B" stroke-width="3" opacity=".5"/>`,
      torso: (c, u) => `<g clip-path="url(#${u}b)"><circle cx="120" cy="188" r="22" fill="#FFD23F"/><path d="${STAR}" transform="translate(120 188) scale(2)" fill="#E5383B"/></g>`,
    },

    /* ковбой-дуэлянт: широкополая шляпа, усы, платок, звезда шерифа */
    zl_cowboy: {
      body: '#D9A05A', dark: '#BC8440', belly: null, cheek: '#F0958A', mouthDy: 8, mouthW: 8,
      ears: (c, hat) => mir(`<circle cx="58" cy="104" r="11" fill="${c.body}"/><circle cx="59" cy="104" r="5" fill="${c.dark}"/>`)
        + (hat ? '' : `<path d="M82 56C78 8 102 10 120 22 138 10 162 8 158 56Z" fill="#9A6A3C"/><path d="M82 48h76v8H82Z" fill="#6B4423"/><path d="M24 56C58 78 182 78 216 56 204 80 36 80 24 56Z" fill="#8A5E33"/>`),
      nose: () => `<ellipse cx="120" cy="106" rx="6" ry="5" fill="${'#C08A4C'}"/>`
        + `<path d="M120 116C112 110 100 111 92 117 96 122 108 121 120 118 132 121 144 122 148 117 140 111 128 110 120 116Z" fill="#7A4A22"/>`,
      torso: (c, u) => `<g clip-path="url(#${u}b)"><path d="M86 140q34 16 68 0l-34 40Z" fill="#E5383B"/><g fill="#fff"><circle cx="104" cy="152" r="2.4"/><circle cx="136" cy="152" r="2.4"/><circle cx="120" cy="164" r="2.4"/></g><circle cx="120" cy="200" r="11" fill="#FFD23F" stroke="#E0A21C" stroke-width="2"/><path d="${STAR}" transform="translate(120 200) scale(1.05)" fill="#fff"/></g>`,
    },

    /* космо-рейнджер: белый шлем, прозрачный визор, антенна, панель */
    zl_ranger: {
      body: '#E4E9F0', dark: '#BCC4D2', belly: null, cheek: null, line: '#C4CCDA', foot: '#AAB3C4', eye: '#2B2B33',
      ears: (c, hat) => mir(`<rect x="44" y="86" width="16" height="30" rx="7" fill="#BCC4D2"/>`)
        + (hat ? '' : `<path d="M120 42V22" stroke="#BCC4D2" stroke-width="5" stroke-linecap="round"/><circle class="blink-led" cx="120" cy="16" r="7" fill="#5EF2FF"/>`),
      mask: () => `<path d="M64 98C64 66 92 54 120 54S176 66 176 98 148 132 120 132 64 130 64 98Z" fill="#BFEAFF" opacity=".32"/>`
        + `<path d="M64 98C64 66 92 54 120 54S176 66 176 98" fill="none" stroke="#D6DEEA" stroke-width="5"/>`
        + `<path d="M78 74q18-14 38-12" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7"/>`,
      nose: () => '',
      torso: (c, u) => `<g clip-path="url(#${u}b)"><rect x="100" y="172" width="40" height="24" rx="7" fill="#BCC4D2"/><circle cx="110" cy="184" r="4" fill="#FF453A"/><circle cx="120" cy="184" r="4" fill="#FFD60A"/><circle cx="130" cy="184" r="4" fill="#30D158"/><path d="M98 206h44" stroke="#BCC4D2" stroke-width="4" stroke-linecap="round"/></g>`,
    },

    /* маг-детектив: шляпа с полями, плащ, курительная трубка с дымком */
    zl_detective: {
      body: '#47566B', dark: '#364354', belly: null, cheek: null, eye: '#2B2B33',
      head: () => skin('#E8C49E'),
      ears: (c, hat) => mir(`<circle cx="58" cy="104" r="11" fill="#E8C49E"/>`)
        + (hat ? '' : `<path d="M86 48C84 16 156 16 154 48Z" fill="#3E4A5E"/><path d="M44 52C78 38 162 38 196 52 162 64 78 64 44 52Z" fill="#2E3848"/><rect x="86" y="42" width="68" height="8" fill="#1F2733"/><circle cx="150" cy="30" r="4" fill="#7FD8F0"/>`),
      mask: () => `<path d="M82 84l20 5" stroke="#364354" stroke-width="4" stroke-linecap="round"/><path d="M158 82l-18 7" stroke="#364354" stroke-width="4" stroke-linecap="round"/>`,
      nose: () => `<ellipse cx="120" cy="108" rx="4.5" ry="3.5" fill="#D4AF86"/>`
        + `<g class="steam"><path d="M150 108q-5-8 0-16M160 110q5-8 0-16" fill="none" stroke="#C9CED8" stroke-width="2.5" stroke-linecap="round" opacity=".7"/></g>`
        + `<path d="M128 122q16 6 28 0l2 8q-16 6-30 0Z" fill="#5A3A22"/><rect x="152" y="118" width="12" height="16" rx="5" fill="#3A2416"/>`,
      back: () => `<path d="M86 150C48 192 46 238 54 266c24-10 110-10 132 0 8-28 6-70-38-116Z" fill="#2E3848"/><path d="M120 150v116" stroke="#1F2733" stroke-width="3" opacity=".5"/>`
        + `<g class="twinkle"><path d="${STAR}" transform="translate(40 120) scale(.9)" fill="#7FD8F0"/></g><circle class="twinkle d2" cx="206" cy="150" r="3" fill="#7FD8F0"/>`,
    },

    /* милый жнец: череп, тёмный капюшон, светящиеся глазки, коса за спиной */
    zl_reaper: {
      body: '#2E2A3C', dark: '#201D2C', belly: null, cheek: null, foot: '#161320',
      eye: '#8FE3C9', eyeRx: 7, eyeRy: 9, mouthCol: '#8FE3C9', mouthW: 7, mouthDy: 6,
      head: () => skin('#ECE7DE'),
      ears: (c, hat) => `<path d="M48 110C40 56 86 22 120 22S200 56 192 110C176 84 150 70 120 70S64 84 48 110Z" fill="#2E2A3C"/>`
        + `<path d="M62 104C58 64 90 40 120 40S182 64 178 104C164 86 144 78 120 78S76 86 62 104Z" fill="#241F30"/>`
        + (hat ? '' : ''),
      mask: () => `<g fill="#211D2C"><ellipse cx="98" cy="100" rx="14" ry="16"/><ellipse cx="142" cy="100" rx="14" ry="16"/></g>`,
      nose: () => `<path d="M116 116l4-9 4 9Z" fill="#C8C2B6"/>`
        + `<g stroke="#C8C2B6" stroke-width="2" stroke-linecap="round"><path d="M110 128v8M118 129v9M126 129v9M134 128v8"/></g>`,
      back: () => `<g><path d="M198 40 70 250" stroke="#6B4A2E" stroke-width="7" stroke-linecap="round"/><path d="M198 40C222 40 236 58 232 82 216 70 206 70 196 78 206 64 204 48 198 40Z" fill="#C9CED8" stroke="#9AA0AE" stroke-width="2" stroke-linejoin="round"/></g>`,
    },

    /* химик: лысина, круглые очки, бородка-клинышек, шляпа-федора, серьёзный */
    zl_chemist: {
      body: '#E8C49E', dark: '#D0A77E', belly: null, cheek: null, eye: '#2B2B33',
      ears: (c, hat) => mir(`<circle cx="58" cy="104" r="11" fill="${c.body}"/><circle cx="59" cy="104" r="5" fill="${c.dark}"/>`)
        + (hat ? '' : `<path d="M84 46C84 14 156 14 156 46Z" fill="#3A3340"/><path d="M48 50C80 36 160 36 192 50 160 62 80 62 48 50Z" fill="#2B2630"/><rect x="84" y="40" width="72" height="9" fill="#6B4A2E"/>`),
      mask: () => brows('#5A4632', 82, 3, 18)
        + `<g fill="none" stroke="#2B2B33" stroke-width="3.5"><circle cx="98" cy="100" r="16"/><circle cx="142" cy="100" r="16"/></g>`
        + `<path d="M114 100q6-4 12 0M82 98 62 94M158 98l20-4" fill="none" stroke="#2B2B33" stroke-width="3.5" stroke-linecap="round"/>`
        + `<path d="M103 113q17 8 34 0" fill="none" stroke="#6B5240" stroke-width="5" stroke-linecap="round"/>`
        + `<path d="M107 124q13 7 26 0 2 15-13 24-15-9-13-24Z" fill="#6B5240"/>`,
      nose: () => `<ellipse cx="120" cy="110" rx="4.5" ry="3.5" fill="#D4AF86"/>`,
      torso: (c, u) => `<g clip-path="url(#${u}b)"><rect x="70" y="150" width="100" height="80" fill="#3A3A44"/><path d="M110 150 120 172 130 150Z" fill="#2B2B33"/></g>`,
    },

    /* богач: цилиндр, монокль с цепочкой, закрученные усы, фрак с бабочкой */
    zl_rich: {
      body: '#2B2B38', dark: '#1D1D28', belly: null, cheek: '#F0958A', eye: '#2B2B33',
      head: () => skin('#F3C9A8'),
      ears: (c, hat) => mir(`<circle cx="58" cy="102" r="11" fill="#F3C9A8"/>`)
        + (hat ? '' : `<rect x="86" y="-18" width="68" height="64" rx="5" fill="#23232B"/><rect x="86" y="30" width="68" height="12" fill="#5A3A22"/><ellipse cx="120" cy="46" rx="60" ry="10" fill="#17171E"/>`),
      mask: () => `<path d="M92 86q10-4 18 2" fill="none" stroke="#C49A6C" stroke-width="3" stroke-linecap="round"/>`
        + `<circle cx="142" cy="100" r="16" fill="rgba(255,255,255,.28)" stroke="#E0A21C" stroke-width="3.5"/><path d="M156 112c8 12 7 28 2 42" fill="none" stroke="#E0A21C" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="1 6"/>`,
      nose: () => `<ellipse cx="120" cy="108" rx="4.5" ry="3.5" fill="#DBA87C"/>`
        + `<path d="M120 120c-6-6-14-6-22-2-5 3-9 1-9-4 0 10 12 14 20 9 5-3 8-5 11-7 3 2 6 4 11 7 8 5 20 1 20-9 0 5-4 7-9 4-8-4-16-4-22 2Z" fill="#4A3220"/>`,
      torso: (c, u) => `<g clip-path="url(#${u}b)"><path d="M78 140 120 196 162 140Z" fill="#fff"/><path d="M78 140 120 196 90 230H78ZM162 140 120 196 150 230h12Z" fill="#17171E"/><path d="M106 150 120 160 134 150 128 164 112 164Z" fill="#23232B"/><circle cx="120" cy="184" r="3" fill="#FFD23F"/><circle cx="120" cy="198" r="3" fill="#FFD23F"/></g>`,
    },

    /* парень с района: майка, кепка набок, золотая цепь, дружелюбный */
    zl_street: {
      body: '#EDEFF2', dark: '#CDD2DA', belly: null, cheek: '#F0958A', limb: '#E8C49E', foot: '#2B2B33', line: '#D5DAE2',
      head: () => skin('#E8C49E'),
      ears: (c, hat) => mir(`<circle cx="58" cy="104" r="11" fill="#E8C49E"/><circle cx="59" cy="104" r="5" fill="#D9A77E"/>`)
        + (hat ? '' : `<g transform="rotate(12 120 46)"><path d="M58 60C56 18 176 18 174 60 136 46 96 46 58 60Z" fill="#E5383B"/><path d="M116 52C156 42 206 50 226 72 188 62 148 62 114 70Z" fill="#C2282C"/><circle cx="116" cy="30" r="5" fill="#C2282C"/></g>`),
      nose: () => `<ellipse cx="120" cy="109" rx="4.5" ry="3.5" fill="#DBA87C"/>`,
      torso: (c, u) => `<g clip-path="url(#${u}b)"><path d="M98 140v70M142 140v70" stroke="#CDD2DA" stroke-width="3"/><path d="M90 150q30 40 60 0" fill="none" stroke="#E0A21C" stroke-width="4" stroke-linecap="round"/><path d="M90 150q30 40 60 0" fill="none" stroke="#FFD23F" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="1 5"/><rect x="112" y="166" width="16" height="12" rx="3" fill="#FFD23F" stroke="#E0A21C" stroke-width="1.5"/></g>`,
    },

    /* кот в сапогах: рыжий кот, шляпа с пером, большие глаза, сапоги, шпага */
    zl_puss: {
      body: '#FF8A3D', dark: '#E36E22', belly: '#FFF1E0', cheek: null, eyeStyle: 'big', mouthW: 7, mouthDy: 2, foot: '#6B4423',
      ears: (c, hat) => mir(`<path d="M62 76 68 24 110 46Z" fill="${c.body}"/><path d="M72 62 75 38 97 48Z" fill="#FFC2CF"/>`)
        + (hat ? '' : `<path d="M50 56C46 12 162 6 168 44 150 36 90 40 50 56Z" fill="#7A4A22"/><path d="M50 56C84 70 160 64 178 46 168 62 70 74 50 56Z" fill="#6B4020"/><path d="M150 44C170 18 196 10 214 18 196 26 184 40 180 56 172 48 160 46 150 44Z" fill="#E5383B"/>`),
      mask: () => `<path d="M118 42v16M104 46l3 13M134 46l-3 13" stroke="${'#E36E22'}" stroke-width="5" stroke-linecap="round"/>`,
      nose: () => `<path d="M115.5 110h9l-4.5 5.5Z" fill="#E8748A"/>` + mir(`<path d="M72 114H52M73 121l-18 5" stroke="#8A5A2B" stroke-width="2" stroke-linecap="round" opacity=".5"/>`),
      back: c => mir(`<path d="M90 230C80 226 82 216 90 212 86 220 92 226 100 226Z" fill="#8B5A2B"/>`)
        + `<g transform="rotate(18 180 206)"><rect x="177" y="150" width="6" height="56" rx="2" fill="#C9CED8"/><path d="M177 152l3-8 3 8Z" fill="#DCE3EE"/><rect x="170" y="204" width="20" height="5" rx="2.5" fill="#FFC93C"/><rect x="177" y="208" width="6" height="12" rx="2" fill="#7A4A22"/></g>`,
    },

    /* агент-киллер: лысый, идеальный чёрный костюм, галстук, наушник, серьёзный */
    zl_hitman: {
      body: '#1E1E26', dark: '#141419', belly: null, cheek: null, eye: '#2B2B33', mouthW: 7,
      head: () => skin('#E8C49E'),
      ears: (c, hat) => mir(`<circle cx="58" cy="104" r="11" fill="#E8C49E"/><circle cx="59" cy="104" r="5" fill="#D9A77E"/><path d="M62 112C72 120 72 134 66 146" fill="none" stroke="#2B2B33" stroke-width="2.5" stroke-linecap="round"/><circle cx="60" cy="110" r="3" fill="#33333D"/>`),
      mask: () => brows('#5A4632', 86, 3, 16),
      nose: () => `<ellipse cx="120" cy="109" rx="4.5" ry="3.5" fill="#D4AF86"/>`,
      torso: (c, u) => `<g clip-path="url(#${u}b)"><path d="M78 138 120 196 162 138Z" fill="#F3F4F8"/><path d="M78 138 120 196 92 230H78ZM162 138 120 196 148 230h14Z" fill="#14141A"/><path d="M112 150 120 160 128 150 125 200 115 200Z" fill="#8A1F2A"/><path d="M112 150 120 160 128 150 123 164 117 164Z" fill="#6B1621"/></g>`,
    },

    /* тёмный капитан: плащ, уверенная ухмылка, эмблема-молния в круге, голубые глаза */
    zl_darkcap: {
      body: '#2A3350', dark: '#1D2440', belly: null, cheek: null, eye: '#3D7BFF', noMouth: true,
      head: () => skin('#E8C49E'),
      ears: (c, hat) => mir(`<circle cx="58" cy="104" r="11" fill="#E8C49E"/>`)
        + (hat ? '' : `<path d="M58 66C56 26 182 26 180 66 160 44 150 60 120 48 96 60 82 44 58 66Z" fill="#23283D"/><path d="M120 48c10-10 24-8 24 4-6-2-12 0-14 6Z" fill="#23283D"/>`),
      mask: () => brows('#20283F', 86, 3, 16),
      nose: () => `<ellipse cx="120" cy="109" rx="4" ry="3.2" fill="#DBA87C"/>`
        + `<path d="M108 118q13 10 26 -1" fill="none" stroke="#7A2E3A" stroke-width="3.6" stroke-linecap="round"/>`,
      torso: (c, u) => `<g clip-path="url(#${u}b)"><circle cx="120" cy="188" r="21" fill="#1D2440" stroke="#FFD23F" stroke-width="3"/><path d="M124 173l-10 16h8l-8 16 18-20h-8l8-12Z" fill="#FFD23F"/></g>`,
      back: () => `<path d="M88 150C44 196 42 240 50 268c24-10 116-10 140 0 8-28 6-72-38-118Z" fill="#1A2035"/><path d="M88 150C62 190 64 236 76 262M152 150c26 40 24 86 12 112" fill="none" stroke="#10152A" stroke-width="3" opacity=".6"/>`,
    },

    /* яростный воин: лысый, рыжая борода, красные боевые полосы, клинки на цепях */
    zl_warrior: {
      body: '#CB8E6E', dark: '#AC7152', belly: '#E3BFA6', cheek: null, mouthW: 11, mouthDy: 2,
      ears: (c, hat) => mir(`<circle cx="58" cy="104" r="12" fill="${c.body}"/><circle cx="59" cy="104" r="6" fill="${c.dark}"/>`),
      mask: () => brows('#5A2E1A', 82, 4, 18)
        + `<path d="M86 70l10 24M98 66l6 26" stroke="#C23A2C" stroke-width="5" stroke-linecap="round"/>`
        + `<path d="M154 70l-10 24M142 66l-6 26" stroke="#C23A2C" stroke-width="5" stroke-linecap="round"/>`,
      nose: () => `<ellipse cx="120" cy="108" rx="6" ry="5" fill="#B5784F"/>`
        + `<path d="M100 112q20 10 40 0" fill="none" stroke="#C24A2C" stroke-width="6" stroke-linecap="round"/>`
        + `<path d="M84 118C82 146 98 168 120 168S158 146 156 118C148 128 140 128 132 126 126 134 114 134 108 126 100 128 92 128 84 118Z" fill="#C24A2C"/>`
        + `<path d="M96 138q24 14 48 0M104 152q16 8 32 0" fill="none" stroke="#A33A20" stroke-width="2.5" stroke-linecap="round"/>`,
      back: () => mir(`<g><path d="M70 150 30 60" stroke="#6B7280" stroke-width="3" stroke-linecap="round" stroke-dasharray="2 3"/><g transform="rotate(-24 30 60)"><rect x="25" y="20" width="10" height="46" rx="3" fill="#C9CED8"/><path d="M25 24l5-10 5 10Z" fill="#DCE3EE"/><rect x="19" y="64" width="22" height="5" rx="2.5" fill="#8A5E3A"/><rect x="26" y="68" width="8" height="12" rx="2" fill="#5A3A22"/></g></g>`),
      torso: (c, u) => `<g clip-path="url(#${u}b)"><path d="M100 150v70M120 146v74M140 150v70" stroke="#C23A2C" stroke-width="5" stroke-linecap="round"/></g>`,
    },
  });

  /* ---------- костюм «Химлаб» ---------- */
  SETS.push({ id: 'hazmat', name: 'Химлаб' });

  ITEMS.push(
    { id: 'zl_gasmask', slot: 'eyes', name: 'Противогаз', price: 360, rar: 'e', set: 'hazmat', shop: false, vb: '54 72 132 92' },
    { id: 'zl_hazsuit', slot: 'top', name: 'Костюм химзащиты', price: 340, rar: 'e', set: 'hazmat' },
    { id: 'zl_hazpants', slot: 'legs', name: 'Штаны химзащиты', price: 180, rar: 'r', set: 'hazmat' },
    { id: 'zl_hazboots', slot: 'feet', name: 'Боты химзащиты', price: 160, rar: 'r', set: 'hazmat' },
    { id: 'zl_flask', slot: 'hand', name: 'Колба с зельем', price: 200, rar: 'r', set: 'hazmat', vb: '150 134 84 96' }
  );

  Object.assign(ITEM_ART, {
    /* противогаз: жёлтые очки-гогглы + чёрный респиратор с фильтром */
    zl_gasmask: (u, c) => `<path d="M58 92 180 92" stroke="#2B2B33" stroke-width="6" stroke-linecap="round"/>`
      + `<g stroke="#2B2B33" stroke-width="4"><circle cx="98" cy="100" r="17" fill="#CFE8A6"/><circle cx="142" cy="100" r="17" fill="#CFE8A6"/></g>`
      + `<circle cx="93" cy="95" r="5" fill="#fff" opacity=".6"/><circle cx="137" cy="95" r="5" fill="#fff" opacity=".6"/>`
      + `<path d="M98 117C90 116 86 120 86 128 86 142 100 150 120 150S154 142 154 128C154 120 150 116 142 117 134 119 128 120 120 120S106 119 98 117Z" fill="#2B2B33"/>`
      + `<ellipse cx="120" cy="132" rx="20" ry="11" fill="#1A1A20"/>`
      + `<g stroke="#4A4A55" stroke-width="2" stroke-linecap="round"><path d="M112 128v8M120 127v9M128 128v8"/></g>`
      + `<ellipse cx="150" cy="138" rx="10" ry="12" fill="#17171C" stroke="#3A3A44" stroke-width="2"/><path d="M146 134h8M146 140h8" stroke="#4A4A55" stroke-width="2" stroke-linecap="round"/>`,

    /* жёлтый защитный костюм: торс, рукава, воротник, капюшон */
    zl_hazsuit: {
      body: () => `<rect x="70" y="136" width="100" height="78" fill="#F2C200"/>`
        + `<rect x="70" y="208" width="100" height="8" fill="#D9A300"/>`
        + `<path d="M120 142V214" stroke="#D9A300" stroke-width="2.5"/>`
        + `<rect x="98" y="186" width="24" height="18" rx="3" fill="#D9A300"/>`
        + `<path d="M78 198h22M140 176h24" stroke="#2B2B33" stroke-width="4" stroke-linecap="round" opacity=".55"/>`,
      sleeve: side => `<path d="${armLine(side, 0, 0)}" stroke="#F2C200" stroke-width="24" stroke-linecap="round"/>`
        + `<path d="${armLine(side, 0, 0.72)}" stroke="#F2C200" stroke-width="22" stroke-linecap="round"/>`
        + `<path d="${armLine(side, 0.66, 0.74)}" stroke="#2B2B33" stroke-width="22" stroke-linecap="round" opacity=".85"/>`,
      hood: () => `<path d="M78 166C74 146 96 136 120 136S166 146 162 166C150 156 136 152 120 152S90 156 78 166Z" fill="#F2C200" stroke="#D9A300" stroke-width="2"/>`
        + `<path d="M86 160C96 150 108 148 120 148S144 150 154 160" fill="none" stroke="#FFDE59" stroke-width="3"/>`,
    },

    /* жёлтые штаны хим-защиты со светоотражающей полосой на колене */
    zl_hazpants: {
      hip: () => `<rect x="70" y="196" width="100" height="40" fill="#F2C200"/><rect x="70" y="196" width="100" height="7" fill="#D9A300"/>`,
      legs: () => mir(`<rect x="93" y="210" width="22" height="46" rx="8" fill="#F2C200"/><rect x="93" y="236" width="22" height="6" fill="#EFEFEF"/><path d="M98 220v10" stroke="#D9A300" stroke-width="2"/>`),
    },

    /* жёлтые резиновые боты с чёрной подошвой */
    zl_hazboots: () => mir(`<path d="M90 230h24v18c9 0 11 7 10 14H84c-2-10 2-14 6-16Z" fill="#F2C200"/><rect x="90" y="228" width="24" height="7" rx="3" fill="#D9A300"/><rect x="82" y="258" width="44" height="8" rx="3" fill="#2B2B33"/><path d="M96 240h12" stroke="#EFEFEF" stroke-width="3" stroke-linecap="round"/>`),

    /* колба с зелёным зельем: пузырьки поднимаются, из горлышка парок */
    zl_flask: (u, c) => `<defs><clipPath id="${u}f"><path d="M174 182 170 206q-6 20 24 20t18-20l-4-24Z"/></clipPath></defs>`
      + `<g class="steam"><path d="M186 150q-5-8 0-16M196 150q5-8 0-16" fill="none" stroke="#9BE7A0" stroke-width="2.5" stroke-linecap="round" opacity=".7"/></g>`
      + `<path d="M186 208 198 160" stroke="#C9CED8" stroke-width="2" opacity=".4"/>`
      + `<rect x="181" y="150" width="18" height="34" rx="3" fill="rgba(220,235,245,.5)" stroke="#AEB8C6" stroke-width="2"/>`
      + `<path d="M174 182 169 208q-7 22 25 22t19-22l-5-26Z" fill="rgba(220,235,245,.4)" stroke="#AEB8C6" stroke-width="2.5" stroke-linejoin="round"/>`
      + `<g clip-path="url(#${u}f)"><path d="M168 198 170 206q-6 22 24 22t20-22l-2-8Z" fill="#3FC46A"/>`
      + `<g class="bubbles" fill="#BFF0C6"><circle cx="186" cy="214" r="2.4"/><circle cx="198" cy="210" r="1.8"/><circle cx="192" cy="218" r="1.4"/></g></g>`
      + `<rect x="179" y="144" width="22" height="9" rx="3" fill="#8A5E3A"/>`,
  });
})();

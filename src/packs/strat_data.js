/* =====================================================================
   Lexify — Стратегия «Властелины слов»: данные.
   ФАЗА 1: RTS со свободным движением (Rise of Nations / Reign of Nether).
   ФАЗА 2: ЭПОХИ от древности до будущего — исследования, новые войска и
   здания по эпохам, уран и ракетная шахта с ядерным оружием.
   ФАЗА 3: энергетика (⚡), ПВО (перехват ракет), гражданская авиация (аэропорт),
   поворот камеры и разрушение зданий с анимацией.
   Весь баланс — здесь, движок — src/feat/strategy.js.
   Экспортирует window.STRAT_DATA.
   ===================================================================== */
(function () {
  'use strict';

  /* ---------- ЭПОХИ ---------- */
  const ERAS = [
    { id: 0, name: 'Древность',            short: 'Древность' },
    { id: 1, name: 'Средневековье',        short: 'Средневековье' },
    { id: 2, name: 'Индустриальная эпоха', short: 'Индустрия' },
    { id: 3, name: 'Современность',        short: 'Современность' },
    { id: 4, name: 'Будущее',              short: 'Будущее' },
  ];
  // стоимость перехода в эпоху toEra и сколько верных ответов нужно
  const eraCost = toEra => ({ gold: 120 * toEra, food: 80 * toEra, wood: 60 * toEra });
  const eraNeed = toEra => toEra + 1; // верных ответов на слово для завершения

  /* ---------- РАСЫ ---------- */
  // emblem — внутренняя SVG-разметка герба (viewBox 0 0 24 24), рисуется поверх полос флага.
  const RACES = [
    { id: 'egypt', name: 'Египет', color: '#E0A500', flag: ['#E8C84B', '#1F6FB2', '#E8C84B'],
      emblem: '<path d="M3 18 12 8 21 18Z" fill="#D9A441"/><path d="M3 18h18" stroke="#6E4E16" stroke-width="1.2"/><circle cx="12" cy="6.5" r="3" fill="#FFE07A" stroke="#C98A1E" stroke-width="1"/>',
      tag: 'Золото +40%', desc: 'Пустынные рудокопы: копи дают куда больше золота.', bonus: { goldMul: 1.40 } },
    { id: 'rome', name: 'Рим', color: '#C0352B', flag: ['#B0231B', '#E8C84B', '#B0231B'],
      emblem: '<path d="M12 10c-2.6-2.2-5.4-2.4-8-1 2 1 3.4 2.3 4.8 3.8-1.4 0-2.8.5-3.8 1.6 1.9-.4 3.4 0 4.8 1 .3 1.4 1.1 2.4 2.2 2.8 1.1-.4 1.9-1.4 2.2-2.8 1.4-1 2.9-1.4 4.8-1-1-1.1-2.4-1.6-3.8-1.6 1.4-1.5 2.8-2.8 4.8-3.8-2.6-1.4-5.4-1.2-8 1Z" fill="#EBD27A" stroke="#7A5A14" stroke-width=".5"/><circle cx="12" cy="9.4" r="1.1" fill="#7A5A14"/>',
      tag: 'Живучесть +25%, башни крепче', desc: 'Легионы и крепости: войска живучее, башни сильнее.', bonus: { hpMul: 1.25, towerMul: 1.4 } },
    { id: 'vikings', name: 'Викинги', color: '#3E7CB1', flag: ['#2C5F82', '#CBD7E0', '#2C5F82'],
      emblem: '<path d="M6.5 6 17.5 18M17.5 6 6.5 18" stroke="#9A5A30" stroke-width="1.6" stroke-linecap="round"/><path d="M6.5 6C4.6 5.7 3.1 6.6 2.7 8.4c1.8.5 3.2.1 3.8-1ZM6.5 6C8.4 5.7 9.9 6.6 10.3 8.4c-1.8.5-3.2.1-3.8-1Z" fill="#E6EDF3" stroke="#7E8B96" stroke-width=".4"/><path d="M17.5 6c1.9-.3 3.4.6 3.8 2.4-1.8.5-3.2.1-3.8-1ZM17.5 6c-1.9-.3-3.4.6-3.8 2.4 1.8.5 3.2.1 3.8-1Z" fill="#E6EDF3" stroke="#7E8B96" stroke-width=".4"/>',
      tag: 'Урон войск +25%', desc: 'Берсерки севера: вся армия бьёт сильнее.', bonus: { dmgMul: 1.25 } },
    { id: 'aztec', name: 'Ацтеки', color: '#2EA06B', flag: ['#1C7A4E', '#E8C84B', '#1C7A4E'],
      emblem: '<g fill="#E8C84B"><path d="M12 2l1.5 3.2h-3zM12 22l1.5-3.2h-3zM2 12l3.2 1.5v-3zM22 12l-3.2 1.5v-3zM4.9 4.9l3.3 1-2.3 2.3zM19.1 4.9l-1 3.3-2.3-2.3zM4.9 19.1l1-3.3 2.3 2.3zM19.1 19.1l-3.3-1 2.3-2.3z"/></g><circle cx="12" cy="12" r="4.3" fill="#E8C84B" stroke="#7A4A14" stroke-width="1"/><circle cx="12" cy="12" r="1.5" fill="#7A4A14"/>',
      tag: 'Постройки дешевле на 30%', desc: 'Строители храмов: здания дёшевы.', bonus: { buildMul: 0.70 } },
    { id: 'mongols', name: 'Монголы', color: '#8A6A3B', flag: ['#6E5230', '#D9B877', '#6E5230'],
      emblem: '<path d="M2.5 11.5c3.2-3 6.3-3 9.5.2 3.2-3.2 6.3-3.2 9.5-.2-3.1 1.4-6.1 1.3-9.5-1.3-3.4 2.6-6.4 2.7-9.5 1.3Z" fill="#F0DCA8" stroke="#6E5230" stroke-width=".5"/><path d="M12 11.7v3" stroke="#6E5230" stroke-width="1.2"/>',
      tag: 'Найм на 35% быстрее', desc: 'Орда: войска обучаются молниеносно.', bonus: { trainMul: 0.65 } },
    { id: 'japan', name: 'Япония', color: '#D64763', flag: ['#FFFFFF', '#D64763', '#FFFFFF'],
      emblem: '<circle cx="12" cy="12" r="5.6" fill="#D64763"/>',
      tag: 'Еда и дерево +30%', desc: 'Трудолюбивый народ: фермы и леса щедрее.', bonus: { foodMul: 1.30, woodMul: 1.30 } },
  ];

  /* ---------- ВОЙСКА (с эпохой era) ----------
     era — минимальная эпоха; from — здание найма. */
  const UNITS = [
    // Древность / Средневековье
    { id: 'militia', name: 'Ополчение', kind: 'inf',  icon: 'sword',  era: 0, hp: 42,  dmg: 6,  range: 0.7, speed: 2.3, atkCd: 0.8, pop: 1, vsBld: 1.0, build: 3,  cost: { gold: 20, food: 10, wood: 0 },             from: 'barracks', tip: 'Дёшево и быстро. Основа армии.' },
    { id: 'archer',  name: 'Лучники',   kind: 'rng',  icon: 'target', era: 0, hp: 30,  dmg: 8,  range: 3.4, speed: 2.1, atkCd: 1.0, pop: 1, vsBld: 0.7, build: 4,  cost: { gold: 30, food: 5,  wood: 10 },            from: 'barracks', tip: 'Бьёт издалека. Хрупкие.' },
    { id: 'cavalry', name: 'Конница',   kind: 'cav',  icon: 'bolt',   era: 1, hp: 78,  dmg: 10, range: 0.8, speed: 3.6, atkCd: 0.8, pop: 2, vsBld: 1.0, build: 5,  cost: { gold: 45, food: 25, wood: 0 },             from: 'military', tip: 'Быстрая, живучая. Налёт.' },
    { id: 'ram',     name: 'Таран',     kind: 'siege',icon: 'flame',  era: 1, hp: 150, dmg: 16, range: 0.9, speed: 1.4, atkCd: 1.3, pop: 3, vsBld: 3.0, build: 8,  cost: { gold: 70, food: 15, wood: 25 },            from: 'military', tip: 'Крушит здания ×3.' },
    // Индустрия
    { id: 'musket',  name: 'Мушкетёры', kind: 'rng',  icon: 'target', era: 2, hp: 48,  dmg: 14, range: 3.7, speed: 2.1, atkCd: 1.1, pop: 1, vsBld: 0.9, build: 5,  cost: { gold: 45, food: 10, wood: 10 },            from: 'barracks', tip: 'Залп пороха — сильнее лучников.' },
    { id: 'cannon',  name: 'Пушка',     kind: 'siege',icon: 'flame',  era: 2, hp: 120, dmg: 28, range: 3.2, speed: 1.1, atkCd: 1.7, pop: 3, vsBld: 2.6, build: 9,  cost: { gold: 85, food: 10, wood: 35 },            from: 'factory',  tip: 'Дальнобойная осада. Бьёт по зданиям.' },
    // Современность
    { id: 'rifle',   name: 'Пехота',    kind: 'rng',  icon: 'target', era: 3, hp: 62,  dmg: 18, range: 4.1, speed: 2.4, atkCd: 0.8, pop: 1, vsBld: 1.0, build: 5,  cost: { gold: 55, food: 15, wood: 5 },             from: 'barracks', tip: 'Современные стрелки — скорострельны.' },
    { id: 'tank',    name: 'Танк',      kind: 'tank', icon: 'bolt',   era: 3, hp: 260, dmg: 36, range: 1.6, speed: 2.1, atkCd: 1.1, pop: 4, vsBld: 2.4, build: 12, cost: { gold: 140, food: 30, wood: 45 },           from: 'factory',  tip: 'Бронированный кулак эпохи.' },
    // Будущее
    { id: 'mech',    name: 'Шагоход',   kind: 'mech', icon: 'bolt',   era: 4, hp: 420, dmg: 54, range: 2.2, speed: 1.9, atkCd: 1.0, pop: 5, vsBld: 2.2, build: 16, cost: { gold: 220, food: 40, wood: 60, uran: 10 }, from: 'factory',  tip: 'Боевой робот будущего.' },
  ];

  /* ---------- ПОСТРОЙКИ (с эпохой era) ----------
     energyUse — потребление ⚡ Энергии (с эпохи ENERGY.era); energyGen — выработка ⚡ (электростанции).
     Ядро (Ратуша) энергии не требует и работает всегда — анти-тупик. */
  // cat — вкладка в меню «Строить»: eco (Экономика) · war (Военные) · sci (Наука) · energy (Энергия) · special (Особое).
  const BUILDINGS = [
    { id: 'townhall', name: 'Ратуша',          icon: 'townhall', cat: 'special', era: 0, hp: 600, pop: 10, gold: 6, food: 6, wood: 2, cost: { gold: 0, food: 0, wood: 0 }, desc: 'Сердце державы. Падёт — конец. Работает всегда.' },
    { id: 'house',    name: 'Дом',             icon: 'house',    cat: 'eco',    era: 0, hp: 160, pop: 5,  cost: { gold: 25, food: 10, wood: 15 }, desc: '+5 к пределу населения.' },
    { id: 'farm',     name: 'Ферма',           icon: 'farm',     cat: 'eco',    era: 0, hp: 140, food: 8, energyUse: 1, cost: { gold: 30, food: 0, wood: 15 }, desc: 'Еда при сборе дани.' },
    { id: 'mine',     name: 'Шахта',           icon: 'mine',     cat: 'eco',    era: 0, hp: 180, gold: 10, energyUse: 1, req: 'gold', cost: { gold: 45, food: 0, wood: 18 }, desc: 'Золото. Только на золотой жиле.' },
    { id: 'barracks', name: 'Казарма',         icon: 'barracks', cat: 'war',    era: 0, hp: 320, pop: 3, energyUse: 1, produces: ['militia', 'archer', 'musket', 'rifle'], cost: { gold: 55, food: 15, wood: 30 }, desc: 'Пехота и стрелки всех эпох.' },
    { id: 'academy',  name: 'Академия',        icon: 'academy',  cat: 'sci',    era: 0, hp: 260, energyUse: 1, research: true, cost: { gold: 70, food: 30, wood: 25 }, desc: 'Исследования: переход в новую эпоху.' },
    { id: 'military', name: 'Военный лагерь',  icon: 'military', cat: 'war',    era: 1, hp: 380, pop: 3, energyUse: 2, produces: ['cavalry', 'ram'], cost: { gold: 90, food: 25, wood: 45 }, desc: 'Конница и тараны.' },
    { id: 'tower',    name: 'Башня',           icon: 'tower',    cat: 'war',    era: 0, hp: 300, dmg: 12, range: 4.5, atkCd: 1.1, energyUse: 2, cost: { gold: 50, food: 10, wood: 25 }, desc: 'Сама бьёт врагов рядом.' },
    { id: 'solar',    name: 'Солнечная панель',icon: 'solar',    cat: 'energy', era: 2, hp: 110, energyGen: 8, cost: { gold: 30, food: 0, wood: 15 }, desc: 'Дешёвая ⚡энергия. Строй, если «обесточено».' },
    { id: 'coal',     name: 'Угольная станция',icon: 'coal',     cat: 'energy', era: 2, hp: 300, energyGen: 20, cost: { gold: 90, food: 0, wood: 40 }, desc: 'Много ⚡энергии из ресурсов. Коптит.' },
    { id: 'nuclear',  name: 'Атомная станция', icon: 'nuclear',  cat: 'energy', era: 4, hp: 360, energyGen: 60, cost: { gold: 220, food: 0, wood: 80, uran: 20 }, desc: 'Огромная ⚡энергия. Нужен уран.' },
    { id: 'pvo',      name: 'ПВО «Закрыть небо»', icon: 'pvo',   cat: 'war',    era: 3, hp: 280, energyUse: 3, aa: true, range: 6.5, aaChance: 0.9, cost: { gold: 120, food: 20, wood: 60, brick: 6 }, desc: 'Сбивает вражеские ракеты в радиусе. Улучшение = надёжнее перехват.' },
    { id: 'airport',  name: 'Аэропорт',        icon: 'airport',  cat: 'special',era: 3, hp: 300, energyUse: 3, airport: true, cost: { gold: 140, food: 30, wood: 70, brick: 8 }, desc: 'Доход от туризма (растёт с державой) + мгновенная переброска войск + авиалинии с союзниками.' },
    { id: 'factory',  name: 'Завод',           icon: 'factory',  cat: 'eco',    era: 2, hp: 420, gold: 12, food: 4, energyUse: 5, makes: { brick: 0.55 }, produces: ['cannon', 'tank', 'mech'], cost: { gold: 110, food: 30, wood: 55 }, desc: 'Пушки, танки, шагоходы + экономика. Делает Кирпич.' },
    { id: 'sawmill',  name: 'Лесопилка',       icon: 'sawmill',  cat: 'eco',    era: 2, hp: 240, wood: 4, energyUse: 2, makes: { lumber: 0.5 }, cost: { gold: 70, food: 10, wood: 45, brick: 6 }, desc: 'Пилит Доски. Чем ближе лес — тем быстрее. Нужен Кирпич.' },
    { id: 'uranmine', name: 'Урановая шахта',  icon: 'uranmine', cat: 'eco',    era: 4, hp: 220, uran: 6, energyUse: 3, req: 'uran', cost: { gold: 90, food: 0, wood: 40 }, desc: 'Добыча урана. Только на урановой жиле.' },
    { id: 'silo',     name: 'Ракетная шахта',  icon: 'silo',     cat: 'special',era: 4, hp: 420, energyUse: 4, missiles: true, cost: { gold: 160, food: 40, wood: 80, brick: 12, lumber: 18 }, desc: 'Разработка и пуск ракет, вплоть до ядерной. Нужны материалы.' },
  ];

  /* ---------- ЭНЕРГИЯ ⚡ (система #1) ----------
     era — с какой эпохи энергия вообще учитывается (до неё никакого дефицита — анти-тупик раннего гейма).
     floor — минимальная доля добычи/производства при полном обесточивании (никогда не 0 → всегда можно отстроиться).
     warnEvery — как часто (сек) напоминать игроку «не хватает энергии». */
  const ENERGY = { era: 2, floor: 0.4, warnEvery: 12 };

  /* ---------- МАТЕРИАЛЫ (крафт из зданий; тратятся на улучшения/постройки/торговлю) ----------
     makeBy — здание-производитель; икона в движке. Производство идёт тиком, пока здание стоит. */
  const MATERIALS = [
    { id: 'brick',  name: 'Кирпич', makeBy: 'factory', desc: 'Делает Завод. Нужен для улучшений зданий и Лесопилки.' },
    { id: 'lumber', name: 'Доска',  makeBy: 'sawmill',  desc: 'Пилит Лесопилка (быстрее у леса). Нужна для сильных улучшений и Ракетной шахты.' },
  ];

  /* ---------- УЛУЧШЕНИЕ ОТДЕЛЬНОГО ЗДАНИЯ (сток материалов) ----------
     Поднимает прочность и отдачу здания. cost(toLvl) — что стоит перейти на уровень toLvl. */
  const BLD_UPGRADE = {
    max: 3,
    hpMul: 0.3,    // +30% к прочности за уровень
    outMul: 0.25,  // +25% к производству/добыче за уровень
    cost: n => ({ brick: 2 + 6 * (n - 1), lumber: n >= 3 ? 6 : 0 }),
  };

  /* ---------- ТОРГОВЛЯ (цены за 1 единицу материала, в золоте) ----------
     buy — сколько золота платит ПОКУПАТЕЛЬ за единицу; sell — сколько получает ПРОДАВЕЦ.
     Союзникам — выгоднее (дешевле купить, дороже продать). qty — размер одной сделки. */
  const TRADE = {
    qty: 5,
    brick:  { buy: 7, sell: 4 },
    lumber: { buy: 9, sell: 5 },
    allyBuyMul: 0.8, allySellMul: 1.3,
    relGain: 2,       // +к отношениям за каждую сделку
    giftRel: 8,       // +к отношениям за подарок золота
  };

  /* ---------- РАКЕТЫ (эпоха Будущее) ----------
     dmg — урон в эпицентре; radius — радиус поражения (тайлов);
     speed — скорость снаряда (тайл/сек); uran — требуется урана. */
  const MISSILES = [
    { id: 'conv',      name: 'Обычная ракета',       era: 4, dmg: 140, radius: 2.2, speed: 9,  build: 6,  cost: { gold: 80,  food: 0,   wood: 40,  uran: 0 },  desc: 'Фугас по площади. Урана не требует.' },
    { id: 'cruise',    name: 'Крылатая ракета',      era: 4, dmg: 220, radius: 2.7, speed: 11, build: 9,  cost: { gold: 140, food: 0,   wood: 60,  uran: 8 },  desc: 'Точно и далеко. Немного урана.' },
    { id: 'ballistic', name: 'Баллистическая ракета',era: 4, dmg: 340, radius: 3.4, speed: 8,  build: 13, cost: { gold: 220, food: 20,  wood: 80,  uran: 20 }, desc: 'Тяжёлый удар по широкой зоне.' },
    { id: 'nuke',      name: 'Ядерная ракета',       era: 4, dmg: 950, radius: 5.5, speed: 6,  build: 20, cost: { gold: 420, food: 100, wood: 120, uran: 60 }, desc: 'Апокалипсис. Выжигает всё вокруг.' },
  ];

  /* ---------- УЛУЧШЕНИЯ (ветки; потолок растёт с эпохой) ---------- */
  const UPGRADES = [
    { id: 'eco',  track: 'eco',  name: 'Экономика', icon: 'coin',   max: 3, desc: '+20% к добыче ресурсов за уровень.', cost: l => ({ gold: 60 * l, food: 40 * l, wood: 20 * l }) },
    { id: 'army', track: 'army', name: 'Армия',     icon: 'sword',  max: 3, desc: '+15% к урону и живучести войск.',    cost: l => ({ gold: 80 * l, food: 30 * l, wood: 30 * l }) },
    { id: 'def',  track: 'def',  name: 'Оборона',   icon: 'shield', max: 3, desc: '+20% к прочности зданий и урону башен.', cost: l => ({ gold: 70 * l, food: 20 * l, wood: 40 * l }) },
  ];

  /* ---------- ЛИЧНОСТИ БОТОВ ----------
     tech — тяга к развитию эпох (как быстро боты идут в будущее). */
  const PERSONALITIES = [
    { id: 'aggr',   name: 'Агрессор',  w: { eco: .35, army: .95, expand: .4,  def: .25, aggro: .95, ally: .2,  tech: .55 } },
    { id: 'eco',    name: 'Торговец',  w: { eco: .95, army: .5,  expand: .55, def: .5,  aggro: .35, ally: .75, tech: .9 } },
    { id: 'def',    name: 'Хранитель', w: { eco: .6,  army: .55, expand: .3,  def: .95, aggro: .3,  ally: .6,  tech: .65 } },
    { id: 'expand', name: 'Колонист',  w: { eco: .7,  army: .6,  expand: .95, def: .45, aggro: .55, ally: .45, tech: .75 } },
  ];

  const START = { gold: 140, food: 110, wood: 70, uran: 0 };

  /* ---------- КАРТЫ ---------- */
  // Карты крупнее (≈ вдвое по каждой стороне) и с ОРГАНИЧНЫМ, неровным контуром суши
  // (береговая линия/материк новой формы каждую игру), окаймлённым горами — см. genGrid.
  const SIZES = {
    small:  { id: 'small',  name: 'Малая',   w: 40, h: 40, maxOpp: 2, par: 540,  coin: 90,  forest: 0.17, mtn: 0.045, gold: 6,  uran: 3, biomes: false },
    medium: { id: 'medium', name: 'Средняя', w: 56, h: 56, maxOpp: 3, par: 820,  coin: 140, forest: 0.18, mtn: 0.055, gold: 9,  uran: 4, biomes: false },
    large:  { id: 'large',  name: 'Большая', w: 72, h: 72, maxOpp: 5, par: 1180, coin: 210, forest: 0.20, mtn: 0.075, gold: 14, uran: 7, biomes: true },
  };

  /* ---------- СЛОЖНОСТЬ ----------
     eraCap — до какой эпохи доходят боты. */
  const DIFFS = {
    easy:   { id: 'easy',   name: 'Лёгкая',       eco: 0.42, think: 6.5, coin: 1.0, star: 0.0, wt: 1, eraCap: 2, grace: 210, ramp: 210, eraGate: 180, graceEco: 0.30, graceBld: 4, graceArmy: 2, postBld: 14, postArmy: 20, wave: 55 },
    medium: { id: 'medium', name: 'Средняя',      eco: 0.68, think: 5.0, coin: 1.4, star: 0.6, wt: 2, eraCap: 3, grace: 160, ramp: 180, eraGate: 135, graceEco: 0.40, graceBld: 5, graceArmy: 3, postBld: 18, postArmy: 26, wave: 45 },
    hard:   { id: 'hard',   name: 'Сложная',      eco: 0.95, think: 3.6, coin: 1.9, star: 1.1, wt: 2, eraCap: 4, grace: 115, ramp: 150, eraGate: 105, graceEco: 0.55, graceBld: 6, graceArmy: 6, postBld: 22, postArmy: 32, wave: 35 },
    insane: { id: 'insane', name: 'Очень сложная', eco: 1.25, think: 2.6, coin: 2.6, star: 1.7, wt: 3, eraCap: 4, grace: 85,  ramp: 120, eraGate: 85,  graceEco: 0.70, graceBld: 7, graceArmy: 8, postBld: 26, postArmy: 40, wave: 28 },
  };
  // grace — секунд мирного старта (боты не нападают); ramp — за сколько секунд агрессия/экономика выходят на максимум;
  // eraGate — минимум секунд на каждую эпоху у ботов (не дают им уйти в будущее слишком быстро).
  // graceEco — доля обычного дохода бота во время перемирия (чтобы не копил армию впрок);
  // graceBld/graceArmy — потолок зданий/войск у бота в перемирие (соизмеримо с игроком);
  // postBld/postArmy — куда растут эти потолки ПОСЛЕ перемирия (плавно за ramp секунд);
  // wave — за сколько секунд ПОСЛЕ перемирия первая атака бота нарастает от части армии до полной
  //        (чтобы новичок пережил первую волну, а не получил полный стек в t=0).

  const BIOMES = [
    { id: 'meadow', name: 'Луга',    base: 'grass',  forestMul: 1.0, goldMul: 1.0 },
    { id: 'forest', name: 'Лес',     base: 'forest', forestMul: 2.4, goldMul: 0.6 },
    { id: 'desert', name: 'Пустыня', base: 'desert', forestMul: 0.1, goldMul: 1.8 },
    { id: 'snow',   name: 'Снега',   base: 'snow',   forestMul: 0.5, goldMul: 0.9 },
    { id: 'swamp',  name: 'Болото',  base: 'swamp',  forestMul: 1.5, goldMul: 0.8 },
  ];
  const TERRAIN = {
    grass:    { a: '#86C06A', b: '#95CE78' },
    forest:   { a: '#5B9E4C', b: '#67A957', tree: '#2E7D46', tree2: '#3C9456', trunk: '#6B4A2E' },
    desert:   { a: '#E8CE86', b: '#F1DA98', tree: '#A6AB63', trunk: '#8A6E3A' },
    snow:     { a: '#DCE8F0', b: '#EDF4FA', tree: '#6A8C77', trunk: '#6E5A48' },
    swamp:    { a: '#627A52', b: '#6F875D', tree: '#39583C', trunk: '#4A3B2A' },
    water:    { a: '#3FA9E0', b: '#5BBDEC', deep: '#2E8FC4', foam: '#CDEBF8' },
    mountain: { a: '#A79B8E', b: '#BCB1A3', rock: '#857A6D', snow: '#F3EFE8' },
    gold:     '#FFCE3A', uran: '#86E85A',
  };

  const TIME = { dayLength: 70, startYear: 500, eraName: 'Эпохи' };

  const FACTION_COLORS = ['#C0352B', '#3E7CB1', '#2EA06B', '#8A6A3B', '#9B59B6', '#E0A500', '#D64763', '#16A085'];
  const NEUTRAL = '#9AA0A8';
  const ALLY_THRESH = 60;
  const WAR_THRESH = -40;
  const BUILD_RADIUS = 6;

  (typeof window !== 'undefined' ? window : globalThis).STRAT_DATA = {
    ERAS, eraCost, eraNeed, RACES, UNITS, BUILDINGS, MISSILES, UPGRADES, PERSONALITIES, START,
    SIZES, DIFFS, BIOMES, TERRAIN, TIME, FACTION_COLORS, NEUTRAL, ALLY_THRESH, WAR_THRESH, BUILD_RADIUS,
    MATERIALS, BLD_UPGRADE, TRADE, ENERGY,
  };
})();

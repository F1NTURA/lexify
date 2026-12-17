/* =====================================================================
   Lexify — Стратегия «Властелины слов»: данные (ФАЗА 1 — RTS со свободным
   движением, в духе Rise of Nations / Reign of Nether). Весь баланс и
   наполнение — здесь, чтобы расширять (эпохи, авиация, торговля, ядерное
   оружие и т.д.) без правки движка. Экспортирует window.STRAT_DATA.
   Движок — src/feat/strategy.js.
   ===================================================================== */
(function () {
  'use strict';

  /* ---------- РАСЫ (яркий бонус у каждой) ----------
     goldMul,foodMul,woodMul — добыча; dmgMul,hpMul — сила/живучесть войск;
     buildMul — цена построек; trainMul — скорость найма; towerMul — башни. */
  const RACES = [
    { id: 'egypt', name: 'Египет', color: '#E0A500', flag: ['#E8C84B', '#1F6FB2', '#E8C84B'],
      tag: 'Золото +40%', desc: 'Пустынные рудокопы: копи дают куда больше золота — экономика с перевесом.',
      bonus: { goldMul: 1.40 } },
    { id: 'rome', name: 'Рим', color: '#C0352B', flag: ['#B0231B', '#E8C84B', '#B0231B'],
      tag: 'Живучесть +25%, башни крепче', desc: 'Легионы и крепости: войска живучее, башни бьют сильнее.',
      bonus: { hpMul: 1.25, towerMul: 1.4 } },
    { id: 'vikings', name: 'Викинги', color: '#3E7CB1', flag: ['#2C5F82', '#CBD7E0', '#2C5F82'],
      tag: 'Урон войск +25%', desc: 'Берсерки севера: вся армия бьёт сильнее — ставка на напор.',
      bonus: { dmgMul: 1.25 } },
    { id: 'aztec', name: 'Ацтеки', color: '#2EA06B', flag: ['#1C7A4E', '#E8C84B', '#1C7A4E'],
      tag: 'Постройки дешевле на 30%', desc: 'Строители храмов: здания дёшевы — быстрый рост базы.',
      bonus: { buildMul: 0.70 } },
    { id: 'mongols', name: 'Монголы', color: '#8A6A3B', flag: ['#6E5230', '#D9B877', '#6E5230'],
      tag: 'Найм на 35% быстрее', desc: 'Орда: войска обучаются молниеносно — армия растёт на глазах.',
      bonus: { trainMul: 0.65 } },
    { id: 'japan', name: 'Япония', color: '#D64763', flag: ['#FFFFFF', '#D64763', '#FFFFFF'],
      tag: 'Еда и дерево +30%', desc: 'Трудолюбивый народ: фермы и леса кормят и снабжают щедрее.',
      bonus: { foodMul: 1.30, woodMul: 1.30 } },
  ];

  /* ---------- ВОЙСКА (реальное время) ----------
     hp — живучесть; dmg — урон за удар; range — дальность атаки (тайлов);
     speed — тайлов/сек; atkCd — перезарядка (сек); pop — население;
     vsBld — множитель урона по зданиям; r — радиус фигурки; build — время найма (сек);
     from — тип здания, где нанимают ('barracks'|'military'). */
  const UNITS = [
    { id: 'militia', name: 'Ополчение', kind: 'inf', icon: 'sword',  hp: 42,  dmg: 6,  range: 0.7, speed: 2.3, atkCd: 0.8, pop: 1, vsBld: 1.0, r: 7,  build: 3,  cost: { gold: 20, food: 10, wood: 0 },  from: 'barracks', tip: 'Дёшево и быстро. Основа армии.' },
    { id: 'archer',  name: 'Лучники',   kind: 'rng', icon: 'target', hp: 30,  dmg: 8,  range: 3.4, speed: 2.1, atkCd: 1.0, pop: 1, vsBld: 0.7, r: 7,  build: 4,  cost: { gold: 30, food: 5,  wood: 10 }, from: 'barracks', tip: 'Бьёт издалека. Хрупкие — берегите.' },
    { id: 'cavalry', name: 'Конница',   kind: 'cav', icon: 'bolt',   hp: 78,  dmg: 10, range: 0.8, speed: 3.6, atkCd: 0.8, pop: 2, vsBld: 1.0, r: 8,  build: 5,  cost: { gold: 45, food: 25, wood: 0 },  from: 'military', tip: 'Быстрая, живучая. Обход и налёт.' },
    { id: 'ram',     name: 'Таран',     kind: 'siege', icon: 'flame', hp: 150, dmg: 16, range: 0.9, speed: 1.4, atkCd: 1.3, pop: 3, vsBld: 3.0, r: 10, build: 8,  cost: { gold: 70, food: 15, wood: 25 }, from: 'military', tip: 'Тяжёлый (танк эпохи). Крушит здания ×3.' },
  ];

  /* ---------- ПОСТРОЙКИ ----------
     hp — прочность; pop — прибавка к пределу населения; gold/food/wood — вклад
     в добычу при «Сборе»; range — радиус атаки (башня); produces — кого нанимают;
     У КАЖДОГО здания есть цена дерева — без древесины строить нельзя. */
  const BUILDINGS = [
    { id: 'townhall', name: 'Ратуша',       icon: 'townhall', hp: 600, pop: 10, gold: 6, food: 6, wood: 2, cost: { gold: 0,  food: 0,  wood: 0 },  desc: 'Сердце державы. Падёт — конец. Исследования здесь.' },
    { id: 'house',    name: 'Дом',          icon: 'house',    hp: 160, pop: 5,  cost: { gold: 25, food: 10, wood: 15 }, desc: '+5 к пределу населения.' },
    { id: 'farm',     name: 'Ферма',        icon: 'farm',     hp: 140, food: 8, cost: { gold: 30, food: 0,  wood: 15 }, desc: 'Еда при сборе дани.' },
    { id: 'mine',     name: 'Шахта',        icon: 'mine',     hp: 180, gold: 10, req: 'gold', cost: { gold: 45, food: 0, wood: 18 }, desc: 'Золото при сборе. Только на золотой жиле.' },
    { id: 'barracks', name: 'Казарма',      icon: 'barracks', hp: 320, pop: 3,  produces: ['militia', 'archer'], cost: { gold: 55, food: 15, wood: 30 }, desc: 'Найм ополчения и лучников. +3 населения.' },
    { id: 'military', name: 'Военный лагерь', icon: 'military', hp: 380, pop: 3, produces: ['cavalry', 'ram'], cost: { gold: 90, food: 25, wood: 45 }, desc: 'Конница, тараны и улучшения армии.' },
    { id: 'tower',    name: 'Башня',        icon: 'tower',    hp: 300, dmg: 12, range: 4.5, atkCd: 1.1, cost: { gold: 50, food: 10, wood: 25 }, desc: 'Сама бьёт врагов рядом. Оборона базы.' },
  ];

  /* ---------- УЛУЧШЕНИЯ (ветки) ----------
     track: eco|army|def. effect применяется движком. Стоимость растёт за уровень. */
  const UPGRADES = [
    { id: 'eco',  track: 'eco',  name: 'Экономика', icon: 'coin',   max: 3, desc: '+20% к добыче ресурсов за уровень.', cost: l => ({ gold: 60 * l, food: 40 * l, wood: 20 * l }) },
    { id: 'army', track: 'army', name: 'Армия',     icon: 'sword',  max: 3, desc: '+15% к урону и +15% к живучести войск.', cost: l => ({ gold: 80 * l, food: 30 * l, wood: 30 * l }) },
    { id: 'def',  track: 'def',  name: 'Оборона',   icon: 'shield', max: 3, desc: '+20% к прочности зданий и урону башен.', cost: l => ({ gold: 70 * l, food: 20 * l, wood: 40 * l }) },
  ];

  /* ---------- ЛИЧНОСТИ БОТОВ ----------
     Разные «характеры» ИИ. w — веса поведения (0..1):
     eco — тяга к экономике, army — к войску, expand — к расширению базы,
     def — к башням/обороне, aggro — к атаке, ally — к союзам. */
  const PERSONALITIES = [
    { id: 'aggr',   name: 'Агрессор',    w: { eco: .35, army: .95, expand: .4,  def: .25, aggro: .95, ally: .2 } },
    { id: 'eco',    name: 'Торговец',    w: { eco: .95, army: .5,  expand: .55, def: .5,  aggro: .35, ally: .75 } },
    { id: 'def',    name: 'Хранитель',   w: { eco: .6,  army: .55, expand: .3,  def: .95, aggro: .3,  ally: .6 } },
    { id: 'expand', name: 'Колонист',    w: { eco: .7,  army: .6,  expand: .95, def: .45, aggro: .55, ally: .45 } },
  ];

  /* базовая добыча — вклад тайла/здания за один «Сбор» (word-gated) */
  const START = { gold: 140, food: 110, wood: 70 };

  /* ---------- РАЗМЕРЫ КАРТЫ (крупные поля для свободного движения) ---------- */
  const SIZES = {
    small:  { id: 'small',  name: 'Малая',   w: 20, h: 20, maxOpp: 2, par: 300, coin: 80,  forest: 0.18, mtn: 0.05, gold: 4,  biomes: false },
    medium: { id: 'medium', name: 'Средняя', w: 28, h: 28, maxOpp: 3, par: 480, coin: 120, forest: 0.20, mtn: 0.06, gold: 6,  biomes: false },
    large:  { id: 'large',  name: 'Большая', w: 38, h: 38, maxOpp: 5, par: 720, coin: 180, forest: 0.22, mtn: 0.09, gold: 10, biomes: true },
  };

  /* ---------- СЛОЖНОСТЬ ----------
     eco — множитель дохода ботов; think — период раздумий ИИ (сек, меньше = быстрее);
     coin/star — награды; wt — сложность слов. */
  const DIFFS = {
    easy:   { id: 'easy',   name: 'Лёгкая',       eco: 0.65, think: 5.0, coin: 1.0, star: 0.0, wt: 1 },
    medium: { id: 'medium', name: 'Средняя',      eco: 0.95, think: 3.6, coin: 1.4, star: 0.6, wt: 2 },
    hard:   { id: 'hard',   name: 'Сложная',      eco: 1.25, think: 2.6, coin: 1.9, star: 1.1, wt: 2 },
    insane: { id: 'insane', name: 'Очень сложная', eco: 1.6,  think: 1.8, coin: 2.6, star: 1.7, wt: 3 },
  };

  /* ---------- БИОМЫ (большая карта) ---------- */
  const BIOMES = [
    { id: 'meadow', name: 'Луга',    base: 'grass',  forestMul: 1.0, goldMul: 1.0 },
    { id: 'forest', name: 'Лес',     base: 'forest', forestMul: 2.4, goldMul: 0.6 },
    { id: 'desert', name: 'Пустыня', base: 'desert', forestMul: 0.1, goldMul: 1.8 },
    { id: 'snow',   name: 'Снега',   base: 'snow',   forestMul: 0.5, goldMul: 0.9 },
    { id: 'swamp',  name: 'Болото',  base: 'swamp',  forestMul: 1.5, goldMul: 0.8 },
  ];

  /* ---------- МЕСТНОСТЬ (цвета изо-карты) ---------- */
  const TERRAIN = {
    grass:    { a: '#7FB85C', b: '#8FC96A' },
    forest:   { a: '#4F8F43', b: '#5B9E4C', tree: '#2F6E33', trunk: '#7A5230' },
    desert:   { a: '#E3C77A', b: '#EAD48C', tree: '#9DA35A', trunk: '#8A6E3A' },
    snow:     { a: '#D9E4EC', b: '#E8F0F5', tree: '#5E7E6A', trunk: '#6E5A48' },
    swamp:    { a: '#5E6E4A', b: '#6B7C54', tree: '#3C5236', trunk: '#4A3B2A' },
    water:    { a: '#4FA3D1', b: '#5CB3DE', foam: '#BFE4F2' },
    mountain: { a: '#9A8E82', b: '#B2A698', rock: '#7A6E62', snow: '#EDE8E0' },
    gold:     '#FFD23F',
  };

  /* ---------- ВРЕМЯ: день/ночь и годы (задел под эпохи) ---------- */
  const TIME = { dayLength: 70, startYear: 1000, yearsPerDay: 5, eraName: 'Средние века' };

  const FACTION_COLORS = ['#C0352B', '#3E7CB1', '#2EA06B', '#8A6A3B', '#9B59B6', '#E0A500', '#D64763', '#16A085'];
  const NEUTRAL = '#9AA0A8';
  const ALLY_THRESH = 60;
  const WAR_THRESH = -40;
  const BUILD_RADIUS = 6;   // как далеко от своих зданий можно строить (тайлов)

  (typeof window !== 'undefined' ? window : globalThis).STRAT_DATA = {
    RACES, UNITS, BUILDINGS, UPGRADES, PERSONALITIES, START, SIZES, DIFFS, BIOMES, TERRAIN, TIME,
    FACTION_COLORS, NEUTRAL, ALLY_THRESH, WAR_THRESH, BUILD_RADIUS,
  };
})();

/* =====================================================================
   Lexify — Стратегия «Властелины слов»: данные (расы, войска, здания,
   карты, сложность, местность). Весь баланс и наполнение — здесь, чтобы
   расширять до 10 рас / новых юнитов без правки движка.
   Экспортирует window.STRAT_DATA. Движок — src/feat/strategy.js.
   Карта теперь плиточная (top-down): размеры = размеры сетки.
   ===================================================================== */
(function () {
  'use strict';

  /* ---------- РАСЫ (яркий бонус у каждой) ----------
     goldMul,foodMul — добыча; infMul,rngMul,cavMul — сила родов войск;
     atkMul,defMul — общая атака/оборона; towerMul — крепость башни;
     buildMul — цена построек; unitMul — цена войск. По умолчанию 1. */
  const RACES = [
    { id: 'egypt', name: 'Египет', color: '#E0A500', flag: ['#E8C84B', '#1F6FB2', '#E8C84B'],
      tag: 'Золото копей +40%', desc: 'Пустынные рудокопы. Богатые копи дают больше золота — экономика с перевесом.',
      bonus: { goldMul: 1.40 } },
    { id: 'rome', name: 'Рим', color: '#C0352B', flag: ['#B0231B', '#E8C84B', '#B0231B'],
      tag: 'Оборона +35%, башни крепче', desc: 'Легионы и крепости. Гарнизоны и башни держат удар — тяжело выбить с тайла.',
      bonus: { defMul: 1.35, towerMul: 1.4 } },
    { id: 'vikings', name: 'Викинги', color: '#3E7CB1', flag: ['#2C5F82', '#CBD7E0', '#2C5F82'],
      tag: 'Пехота +35% силы', desc: 'Берсерки севера. Свирепая пехота бьёт сильнее любой другой — напор в ближнем бою.',
      bonus: { infMul: 1.35 } },
    { id: 'aztec', name: 'Ацтеки', color: '#2EA06B', flag: ['#1C7A4E', '#E8C84B', '#1C7A4E'],
      tag: 'Постройки дешевле на 30%', desc: 'Строители храмов. Здания возводятся дёшево — быстрое развитие базы и много башен.',
      bonus: { buildMul: 0.70 } },
    { id: 'mongols', name: 'Монголы', color: '#8A6A3B', flag: ['#6E5230', '#D9B877', '#6E5230'],
      tag: 'Войска дешевле, конница +35%', desc: 'Орда всадников. Армии обходятся дёшево, а конница сметает всё на скаку.',
      bonus: { unitMul: 0.72, cavMul: 1.35 } },
    { id: 'japan', name: 'Япония', color: '#D64763', flag: ['#FFFFFF', '#D64763', '#FFFFFF'],
      tag: 'Стрелки +30%, точный удар', desc: 'Лучники-самураи. Стрелки бьют метко и почти игнорируют стены врага.',
      bonus: { rngMul: 1.30 } },
  ];

  /* ---------- ВОЙСКА ----------
     str — сила, pop — население, cost — золото/еда, move — дальность хода
     (тайлов за ход), pierce — доля бонуса башни, которую игнорируют. */
  const UNITS = [
    { id: 'inf', name: 'Ополчение', kind: 'inf', icon: 'sword', str: 3, pop: 1, move: 2, cost: { gold: 20, food: 10 }, pierce: 0 },
    { id: 'rng', name: 'Лучники', kind: 'rng', icon: 'target', str: 4, pop: 1, move: 2, cost: { gold: 35, food: 10 }, pierce: 0.5 },
    { id: 'cav', name: 'Конница', kind: 'cav', icon: 'bolt', str: 7, pop: 2, move: 3, cost: { gold: 55, food: 25 }, pierce: 0 },
  ];

  /* ---------- ПОСТРОЙКИ ----------
     У КАЖДОЙ есть стоимость дерева (wood) — без древесины строить нельзя!
     max — макс. уровень; req:'gold' — только на тайле с золотой жилой. */
  const BUILDINGS = [
    { id: 'house',    name: 'Усадьба', icon: 'house',    cost: { gold: 25, food: 10, wood: 12 }, max: 3, pop: 4,  desc: '+4 к пределу населения.' },
    { id: 'farm',     name: 'Ферма',   icon: 'farm',     cost: { gold: 30, food: 0,  wood: 15 }, max: 3, food: 9, desc: 'Еда при сборе дани (+за уровень).' },
    { id: 'barracks', name: 'Казарма', icon: 'barracks', cost: { gold: 55, food: 15, wood: 30 }, max: 2, pop: 3,  desc: 'Нанимать войско. +3 населения.' },
    { id: 'tower',    name: 'Башня',   icon: 'tower',    cost: { gold: 45, food: 10, wood: 25 }, max: 3, def: 10, desc: 'Оборона тайла (+за уровень).' },
    { id: 'mine',     name: 'Шахта',   icon: 'mine',     cost: { gold: 40, food: 0,  wood: 18 }, max: 3, gold: 14, req: 'gold', desc: 'Золото при сборе. Только на жиле.' },
  ];

  /* базовая добыча самого тайла */
  const BASE_YIELD = { base: { gold: 8, food: 8, pop: 6 }, plain: { gold: 3, food: 3, pop: 0 } };

  /* дерево */
  const CHOP_WOOD = 9;       // древесины за верный ответ при рубке
  const START = { gold: 90, food: 70, wood: 28 };  // стартовые ресурсы

  /* ---------- РАЗМЕРЫ КАРТЫ (размеры сетки) ----------
     w×h — тайлов; forest/mtn — доля леса/гор; gold — число золотых жил. */
  const SIZES = {
    small:  { id: 'small',  name: 'Малая',   w: 8,  h: 8,  maxOpp: 2, par: 12, coin: 70,  forest: 0.20, mtn: 0.05, gold: 3, biomes: false },
    medium: { id: 'medium', name: 'Средняя', w: 11, h: 11, maxOpp: 3, par: 18, coin: 110, forest: 0.22, mtn: 0.06, gold: 4, biomes: false },
    large:  { id: 'large',  name: 'Большая', w: 14, h: 14, maxOpp: 5, par: 26, coin: 170, forest: 0.24, mtn: 0.10, gold: 6, biomes: true },
  };

  /* БИОМЫ (на больших картах) — несколько ландшафтов. Все проходимы, кроме
     воды и гор. biome задаёт вид и чуть влияет на ресурсы. */
  const BIOMES = [
    { id: 'meadow', name: 'Луга',    base: 'grass',  forestMul: 1.0, goldMul: 1.0 },
    { id: 'forest', name: 'Лес',     base: 'forest', forestMul: 2.2, goldMul: 0.6 },
    { id: 'desert', name: 'Пустыня', base: 'desert', forestMul: 0.1, goldMul: 1.8 },
    { id: 'snow',   name: 'Снега',   base: 'snow',   forestMul: 0.5, goldMul: 0.9 },
    { id: 'swamp',  name: 'Болото',  base: 'swamp',  forestMul: 1.4, goldMul: 0.8 },
  ];

  /* ---------- СЛОЖНОСТЬ ----------
     eco — множитель дохода ботов (в т.ч. дерева), aggr — тяга к атаке,
     builds — действий стройки/найма за ход, coin/star — награды, wt — сложность слов. */
  const DIFFS = {
    easy:   { id: 'easy',   name: 'Лёгкая',       eco: 0.60, aggr: 0.28, builds: 1, coin: 1.0, star: 0.0, wt: 1 },
    medium: { id: 'medium', name: 'Средняя',      eco: 0.90, aggr: 0.48, builds: 2, coin: 1.4, star: 0.6, wt: 2 },
    hard:   { id: 'hard',   name: 'Сложная',      eco: 1.15, aggr: 0.66, builds: 3, coin: 1.9, star: 1.1, wt: 2 },
    insane: { id: 'insane', name: 'Очень сложная', eco: 1.45, aggr: 0.84, builds: 4, coin: 2.6, star: 1.7, wt: 3 },
  };

  /* ---------- МЕСТНОСТЬ (цвета top-down карты) ---------- */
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

  const FACTION_COLORS = ['#C0352B', '#3E7CB1', '#2EA06B', '#8A6A3B', '#9B59B6', '#E0A500', '#D64763', '#16A085'];
  const NEUTRAL = '#9AA0A8';
  const ALLY_THRESH = 60;
  const WAR_THRESH = -40;

  (typeof window !== 'undefined' ? window : globalThis).STRAT_DATA = {
    RACES, UNITS, BUILDINGS, BASE_YIELD, CHOP_WOOD, START, SIZES, DIFFS, TERRAIN, BIOMES,
    FACTION_COLORS, NEUTRAL, ALLY_THRESH, WAR_THRESH,
  };
})();

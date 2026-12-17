/* =====================================================================
   Lexify — Стратегия: данные (расы, войска, здания, карты, сложность).
   Всё, что задаёт баланс и наполнение игры «Властелины слов» — здесь,
   чтобы расширять до 10 рас / новых юнитов без правки движка.
   Экспортирует window.STRAT_DATA. Движок — src/feat/strategy.js.
   ===================================================================== */
(function () {
  'use strict';

  /* ---------- РАСЫ ----------
     Каждая раса — свой ЯРКИЙ бонус. bonus-множители по умолчанию 1.
       goldMul   — добыча золота в копях / на базе
       foodMul   — добыча еды на фермах
       infMul,rngMul,cavMul — сила пехоты / стрелков / конницы
       atkMul,defMul        — общий множитель к атаке / обороне
       buildMul  — стоимость построек
       unitMul   — стоимость войск
     color — фирменный цвет на карте. flag — полосы флага (для герба). */
  const RACES = [
    { id: 'egypt', name: 'Египет', color: '#E0A500', flag: ['#E8C84B', '#1F6FB2', '#E8C84B'],
      tag: 'Золото копей +40%', desc: 'Пустынные рудокопы. Богатые копи дают больше золота — экономика с перевесом.',
      bonus: { goldMul: 1.40 } },
    { id: 'rome', name: 'Рим', color: '#C0352B', flag: ['#B0231B', '#E8C84B', '#B0231B'],
      tag: 'Оборона +35%, башни крепче', desc: 'Легионы и крепости. Гарнизоны и башни держат удар — тяжело выбить из региона.',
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
     str — базовая сила, pop — население, cost — золото/еда, kind — для бонусов рас.
     pierce — доля бонуса башни, которую стрелки игнорируют. */
  const UNITS = [
    { id: 'inf', name: 'Ополчение', kind: 'inf', icon: 'sword', str: 3, pop: 1, cost: { gold: 20, food: 10 }, pierce: 0 },
    { id: 'rng', name: 'Лучники', kind: 'rng', icon: 'target', str: 4, pop: 1, cost: { gold: 35, food: 10 }, pierce: 0.5 },
    { id: 'cav', name: 'Конница', kind: 'cav', icon: 'bolt', str: 7, pop: 2, cost: { gold: 55, food: 25 }, pierce: 0 },
  ];

  /* ---------- ПОСТРОЙКИ ----------
     max — максимальный уровень (апгрейд повышает эффект).
     req: 'gold' — только на регионе с золотой жилой. */
  const BUILDINGS = [
    { id: 'farm',     name: 'Ферма',   icon: 'farm',     cost: { gold: 30, food: 0 },  max: 3, food: 9,  desc: 'Еда при сборе (+за уровень).' },
    { id: 'mine',     name: 'Шахта',   icon: 'mine',     cost: { gold: 45, food: 0 },  max: 3, gold: 14, req: 'gold', desc: 'Золото при сборе. Только на жиле.' },
    { id: 'barracks', name: 'Казарма', icon: 'barracks', cost: { gold: 60, food: 20 }, max: 2, pop: 3,  desc: 'Нанимать войско. +3 населения.' },
    { id: 'tower',    name: 'Башня',   icon: 'tower',    cost: { gold: 50, food: 10 }, max: 3, def: 10, desc: 'Оборона региона (+за уровень).' },
    { id: 'house',    name: 'Усадьба', icon: 'house',    cost: { gold: 25, food: 15 }, max: 3, pop: 4,  desc: '+4 к пределу населения.' },
  ];

  /* базовая добыча самого региона (база/обычный) */
  const BASE_YIELD = { base: { gold: 8, food: 8, pop: 6 }, plain: { gold: 3, food: 3, pop: 0 } };

  /* ---------- РАЗМЕРЫ КАРТЫ ----------
     regions — число регионов, golds — сколько из них с золотой жилой,
     par — эталон ходов для 3 звёзд, coin — базовая награда. */
  const SIZES = {
    small:  { id: 'small',  name: 'Малая',    regions: 7,  golds: 2, maxOpp: 2, par: 9,  coin: 70 },
    medium: { id: 'medium', name: 'Средняя',  regions: 11, golds: 3, maxOpp: 3, par: 14, coin: 110 },
    large:  { id: 'large',  name: 'Большая',  regions: 16, golds: 5, maxOpp: 5, par: 20, coin: 170 },
  };

  /* ---------- СЛОЖНОСТЬ ----------
     eco — множитель дохода ботов, aggr — порог/охота к атаке (0..1),
     builds — построек/найма за ход, coin — множитель награды, star — бонус к звёздам. */
  const DIFFS = {
    easy:   { id: 'easy',   name: 'Лёгкая',       eco: 0.60, aggr: 0.28, builds: 1, coin: 1.0, star: 0.0, wt: 1 },
    medium: { id: 'medium', name: 'Средняя',      eco: 0.90, aggr: 0.48, builds: 2, coin: 1.4, star: 0.6, wt: 2 },
    hard:   { id: 'hard',   name: 'Сложная',      eco: 1.15, aggr: 0.66, builds: 3, coin: 1.9, star: 1.1, wt: 2 },
    insane: { id: 'insane', name: 'Очень сложная', eco: 1.45, aggr: 0.84, builds: 4, coin: 2.6, star: 1.7, wt: 3 },
  };

  /* цвета для ботов (игрок получает цвет своей расы) */
  const FACTION_COLORS = ['#C0352B', '#3E7CB1', '#2EA06B', '#8A6A3B', '#9B59B6', '#E0A500', '#D64763', '#16A085'];
  const NEUTRAL = '#9AA0A8';

  const ALLY_THRESH = 60;   // союз, если отношения выше
  const WAR_THRESH = -40;   // открытая вражда ниже

  (typeof window !== 'undefined' ? window : globalThis).STRAT_DATA = {
    RACES, UNITS, BUILDINGS, BASE_YIELD, SIZES, DIFFS,
    FACTION_COLORS, NEUTRAL, ALLY_THRESH, WAR_THRESH,
  };
})();

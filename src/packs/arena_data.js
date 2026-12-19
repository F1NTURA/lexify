/* =====================================================================
   Lexify — «Арена рас»: КОНФИГ (данные) авто-батлера на линии.
   Отдельная игра от «Властелинов слов». Всё, что касается рас, зданий,
   уровней зданий, юнитов, способностей и баланса — живёт ЗДЕСЬ, чтобы
   добавление остальных 8 рас было чисто data-only.

   Экспорт через globalThis (валидатор-песочница без window):
     (typeof window!=='undefined'?window:globalThis).ARENA_DATA = {...}
   ===================================================================== */
(() => {
  'use strict';

  /* ---------- общий баланс матча ---------- */
  const BALANCE = {
    castleHp: 3000,
    startGold: 250,
    startWood: 20,
    baseIncome: 2,          // базовый золото/сек без зданий
    matchCap: 1800,         // 30 минут, сек
    maxBuildings: 20,       // ≤20 зданий на сторону
    maxRocket: 3,           // ≤3 ракетных шахты
    maxLumber: 1,           // ≤1 лесопилка
    blastRadiusFrac: 0.70,  // «Взрыв»: радиус = 70% дистанции замок-замок
    slotsPerBlock: 10,      // 10 слотов слева + 10 справа от дороги = 20 на сторону
    unitCap: 120,           // предохранитель по числу юнитов на сторону
    // --- визуальный масштаб боя (НЕ влияет на hp/dmg/range — только размер/коллизия/очередь) ---
    unitScale: 0.5,         // множитель к базовому sz юнита при спавне (меньше = мельче бойцы)
    unitSpacing: 1.05,      // интервал в очереди на дороге = sz*unitSpacing + unitGap
    unitGap: 1.4,           // добавочный зазор между бойцами в колонне
    laneSpread: 5.5,        // половина разброса бойцов поперёк дороги (field-units)
    // --- поведение боя ---
    kamikazeFuse: 1.0,      // сек «завода» камикадзе в радиусе цели перед взрывом (телеграф)
    chaseRadius: 16,        // радиус обнаружения/погони за вражеским юнитом (field-units)
    chaseLeash: 26,         // если залоченная цель ушла дальше — отпускаем (не бегаем по карте)
    // приоритет «фронта»: выше число — ближе к передовой; танк лидирует, стрелки сзади.
    // боец с большим приоритетом протискивается мимо своих с меньшим (стрелки/поддержка уступают).
    frontlinePriority: { 'танк': 3, 'ближний': 2, 'камикадзе': 2, 'призыватель': 1, 'дальний': 1 },
    // строй дальних/поддержки (низкий приоритет): не колонной гуськом, а широкой ШЕРЕНГОЙ поперёк дороги.
    rankDepth: 6,           // глубина «ряда» (field-units): соседи в этой полосе глубины считаются одним рядом
    rankGap: 1.2,           // добавочный боковой зазор между бойцами в шеренге
    // --- темп матча / строй массой ---
    spawnMult: 1.6,         // множитель периода спавна юнитов (>1 = реже спавнятся)
    speedMult: 0.62,        // множитель скорости всех юнитов (<1 = медленнее идут)
    separation: 9,          // сила бокового расталкивания союзников (горизонтальная куча вместо очереди)
    lineBias: 1.1,          // лёгкий сдвиг по приоритету фронта: танк чуть вперёд, стрелок чуть назад
  };

  /* ---------- сложность бота ---------- */
  // decision — пауза между решениями бота (сек, меньше = быстрее)
  // skill — вероятность «хорошего» решения (0..1)
  // econ — множитель дохода бота (небольшая фора на верхних уровнях)
  // abil — использует ли способности; blast — использует ли «Взрыв»
  // econ — множитель дохода бота (реальная фора, применяется в incomeStep)
  // startMult — множитель стартового золота бота (фора в начале)
  // buildBurst — сколько построек бот может поставить за одно решение (агрессия)
  const DIFFICULTY = {
    easy:   { id: 'easy',   name: 'Лёгкая',     decision: 3.0, skill: 0.45, econ: 0.78, startMult: 1.0, buildBurst: 1, abil: false, blast: false, reward: 50 },
    medium: { id: 'medium', name: 'Средняя',    decision: 2.0, skill: 0.68, econ: 0.98, startMult: 1.1, buildBurst: 2, abil: true,  blast: true,  reward: 100 },
    hard:   { id: 'hard',   name: 'Сложная',    decision: 1.1, skill: 0.90, econ: 1.70, startMult: 2.0, buildBurst: 3, abil: true,  blast: true,  reward: 150 },
    expert: { id: 'expert', name: 'Экспертная', decision: 0.75, skill: 0.97, econ: 2.40, startMult: 3.2, buildBurst: 5, abil: true,  blast: true,  reward: 250 },
  };
  const DIFF_ORDER = ['easy', 'medium', 'hard', 'expert'];

  /* ---------- вспомогательные конструкторы ---------- */
  // Уровень здания: gold — доход зол/сек; hp — прочность; prod — период спавна юнита (сек);
  //   um — множитель к базовым hp/dmg юнита на этом уровне; up — стоимость/время апгрейда ДО этого уровня.
  const L = (gold, hp, prod, um, upCost, upTime) =>
    ({ gold, hp, prod, um, up: { cost: upCost || 0, time: upTime || 0 } });

  /* ---------- МЕХАНИКИ ---------- */
  const MECH = {
    id: 'mech',
    name: 'Механики',
    tagline: 'Роботы и шестерёнки',
    palette: { main: '#4DA3FF', dark: '#1C4E8A', accent: '#FFD60A', metal: '#9AA7B4' },
    castleColor: '#6E7C8C',
    buildings: {
      coop: {
        id: 'coop', name: 'Курятник', group: 'combat', kind: 'unit', icon: 'star', color: '#E8C33A', shape: 'triangle',
        desc: 'Курица-камикадзе: быстрая, взрывается при столкновении.',
        unitName: 'Курица', cost: { gold: 60, wood: 0 },
        unit: { role: 'камикадзе', type: 'ground', hp: 40, dmg: 80, speed: 23, atkSpeed: 1.0, range: 5, special: 'kamikaze', aoe: 9, color: '#F2F2F2', shape: 'triangle', sprite: 'chicken', sz: 11 },
        levels: [L(2, 120, 4.0, 1.00, 0, 0), L(4, 180, 3.2, 1.25, 70, 8), L(6, 260, 2.6, 1.55, 140, 12)],
      },
      stable: {
        id: 'stable', name: 'Конюшня', group: 'combat', kind: 'unit', icon: 'flag', color: '#C98A4B', shape: 'diamond',
        desc: 'Боевой конь: быстрый ближний боец.',
        unitName: 'Конь', cost: { gold: 90, wood: 5 },
        unit: { role: 'ближний', type: 'ground', hp: 170, dmg: 30, speed: 18, atkSpeed: 1.1, range: 6, special: null, color: '#C98A4B', shape: 'diamond', sprite: 'horse', sz: 13 },
        levels: [L(2, 160, 6.0, 1.00, 0, 0), L(4, 240, 5.0, 1.25, 90, 10), L(6, 340, 4.2, 1.55, 180, 14)],
      },
      barracks: {
        id: 'barracks', name: 'Казарма', group: 'combat', kind: 'unit', icon: 'target', color: '#5BC0A8', shape: 'square',
        desc: 'Стрелок: бьёт издалека, слаб в ближнем бою.',
        unitName: 'Стрелок', cost: { gold: 110, wood: 8 },
        unit: { role: 'дальний', type: 'ground', hp: 95, dmg: 26, speed: 10, atkSpeed: 0.95, range: 30, special: 'ranged', color: '#5BC0A8', shape: 'square', sprite: 'gunner', sz: 12 },
        levels: [L(2, 120, 6.5, 1.00, 0, 0), L(4, 180, 5.4, 1.25, 110, 11), L(6, 250, 4.6, 1.55, 220, 15)],
      },
      factory: {
        id: 'factory', name: 'Завод роботов', group: 'combat', kind: 'unit', icon: 'robot', color: '#7F8CA0', shape: 'square',
        desc: 'Робот-танк: много HP, медленный, держит удар.',
        unitName: 'Робот', cost: { gold: 170, wood: 20 },
        unit: { role: 'танк', type: 'ground', hp: 560, dmg: 46, speed: 6, atkSpeed: 1.25, range: 7, special: null, color: '#8794A6', shape: 'square', sprite: 'robot', sz: 17 },
        levels: [L(2, 260, 9.0, 1.00, 0, 0), L(4, 380, 7.6, 1.25, 170, 14), L(6, 520, 6.6, 1.55, 340, 18)],
      },
      lumber: {
        id: 'lumber', name: 'Лесопилка', group: 'support', kind: 'lumber', icon: 'more', color: '#8B6A43', shape: 'house', max: 'maxLumber',
        desc: 'Перерабатывает золото в дерево. Без золота — стоит.',
        cost: { gold: 80, wood: 0 },
        // для лесопилки: gold тут = доход 0; свойства конверсии в lumberLevels
        levels: [L(0, 150, 0, 1, 0, 0), L(0, 220, 0, 1, 90, 10), L(0, 300, 0, 1, 180, 14)],
        lumber: [{ goldCost: 10, wood: 2 }, { goldCost: 14, wood: 3 }, { goldCost: 18, wood: 4 }],
      },
      rocket: {
        id: 'rocket', name: 'Ракетная шахта', group: 'support', kind: 'rocket', icon: 'rocket', color: '#B0564B', shape: 'tower', max: 'maxRocket',
        desc: 'Каждые ~30с бьёт ракетой по случайному врагу и области.',
        cost: { gold: 200, wood: 25 },
        levels: [L(2, 200, 0, 1, 0, 0), L(4, 300, 0, 1, 180, 14), L(6, 420, 0, 1, 360, 18)],
        rocketStats: [{ interval: 30, dmg: 180, radius: 14 }, { interval: 26, dmg: 240, radius: 16 }, { interval: 22, dmg: 320, radius: 18 }],
      },
      forge: {
        id: 'forge', name: 'Кузница', group: 'support', kind: 'buff', icon: 'flame', color: '#D98A2B', shape: 'tower',
        desc: 'Периодически усиливает ваши отряды (урон и скорость).',
        cost: { gold: 140, wood: 15 },
        levels: [L(2, 220, 0, 1, 0, 0), L(4, 320, 0, 1, 140, 12), L(6, 440, 0, 1, 280, 16)],
        buffStats: [{ interval: 14, radius: 24, mult: 1.3, dur: 6 }, { interval: 12, radius: 28, mult: 1.4, dur: 7 }, { interval: 10, radius: 32, mult: 1.5, dur: 8 }],
      },
    },
    buildOrder: ['coop', 'stable', 'barracks', 'factory', 'lumber', 'forge', 'rocket'],
    abilities: {
      lightning: { id: 'lightning', name: 'Молния', icon: 'bolt', color: '#FFD60A', effect: 'dmg', desc: 'Удар молнии по области: урон врагам.', gold: 60, cd: 12, radius: 16, dmg: 170, dur: 0 },
      slow:      { id: 'slow', name: 'Замедление', icon: 'cloud', color: '#5BC0E8', effect: 'slow', desc: 'Замедляет врагов в области.', gold: 45, cd: 14, radius: 18, mult: 0.45, dur: 5 },
      weaken:    { id: 'weaken', name: 'Ослабление', icon: 'shield', color: '#B06AE8', effect: 'weaken', desc: 'Снижает урон врагов в области.', gold: 45, cd: 16, radius: 18, mult: 0.55, dur: 6 },
      empower:   { id: 'empower', name: 'Усиление', icon: 'sparkle', color: '#30D158', effect: 'empower', desc: 'Усиливает ваши отряды в области.', gold: 55, cd: 16, radius: 18, mult: 1.45, dur: 6 },
    },
    abilityOrder: ['lightning', 'slow', 'weaken', 'empower'],
  };

  /* ---------- НЕЖИТЬ ---------- */
  const UNDEAD = {
    id: 'undead',
    name: 'Нежить',
    tagline: 'Кости, кровь и проклятия',
    palette: { main: '#8A4FBF', dark: '#3A1E52', accent: '#E5383B', metal: '#5A5466' },
    castleColor: '#4A3A55',
    buildings: {
      graveyard: {
        id: 'graveyard', name: 'Кладбище', group: 'combat', kind: 'unit', icon: 'sword', color: '#C7C3B8', shape: 'triangle',
        desc: 'Скелет: дешёвый и быстрый, давит числом.',
        unitName: 'Скелет', cost: { gold: 55, wood: 0 },
        unit: { role: 'ближний', type: 'ground', hp: 65, dmg: 18, speed: 14, atkSpeed: 1.0, range: 5, special: null, color: '#E4E0D2', shape: 'triangle', sprite: 'skeleton', sz: 11 },
        levels: [L(2, 120, 3.6, 1.00, 0, 0), L(4, 180, 3.0, 1.25, 65, 8), L(6, 250, 2.5, 1.55, 130, 12)],
      },
      crypt: {
        id: 'crypt', name: 'Склеп', group: 'combat', kind: 'unit', icon: 'shield', color: '#6E8C5A', shape: 'square',
        desc: 'Зомби: живучий и медленный, идёт напролом.',
        unitName: 'Зомби', cost: { gold: 120, wood: 10 },
        unit: { role: 'танк', type: 'ground', hp: 440, dmg: 36, speed: 5, atkSpeed: 1.3, range: 6, special: null, color: '#7CA05F', shape: 'square', sprite: 'zombie', sz: 16 },
        levels: [L(2, 240, 8.5, 1.00, 0, 0), L(4, 360, 7.2, 1.25, 130, 14), L(6, 500, 6.2, 1.55, 260, 18)],
      },
      manor: {
        id: 'manor', name: 'Особняк вампиров', group: 'combat', kind: 'unit', icon: 'flame', color: '#B0324A', shape: 'diamond',
        desc: 'Вампир: лечится при каждой атаке (вампиризм).',
        unitName: 'Вампир', cost: { gold: 150, wood: 14 },
        unit: { role: 'ближний', type: 'ground', hp: 210, dmg: 48, speed: 12, atkSpeed: 1.0, range: 7, special: 'lifesteal', lifesteal: 0.6, color: '#C23A54', shape: 'diamond', sprite: 'vampire', sz: 14 },
        levels: [L(2, 180, 7.5, 1.00, 0, 0), L(4, 260, 6.4, 1.25, 150, 13), L(6, 360, 5.6, 1.55, 300, 17)],
      },
      witch: {
        id: 'witch', name: 'Хижина ведьмы', group: 'combat', kind: 'unit', icon: 'wand', color: '#7A4FA8', shape: 'square',
        desc: 'Ведьма: бьёт издалека и призывает скелетов.',
        unitName: 'Ведьма', cost: { gold: 180, wood: 22 },
        unit: { role: 'призыватель', type: 'ground', hp: 120, dmg: 24, speed: 9, atkSpeed: 1.1, range: 26, special: 'summon', summonEvery: 6, color: '#9A5FC8', shape: 'square', sprite: 'witch', sz: 13,
                summonUnit: { role: 'ближний', type: 'ground', hp: 45, dmg: 14, speed: 15, atkSpeed: 1.0, range: 5, special: null, color: '#E4E0D2', shape: 'triangle', sprite: 'skeleton', sz: 9 } },
        levels: [L(2, 150, 10.0, 1.00, 0, 0), L(4, 220, 8.5, 1.25, 180, 15), L(6, 300, 7.2, 1.55, 360, 19)],
      },
      necropolis: {
        id: 'necropolis', name: 'Некрополь', group: 'support', kind: 'buff', icon: 'sparkle', color: '#5E3E7A', shape: 'tower',
        desc: 'Периодически усиливает нежить (урон и скорость).',
        cost: { gold: 140, wood: 15 },
        levels: [L(2, 220, 0, 1, 0, 0), L(4, 320, 0, 1, 140, 12), L(6, 440, 0, 1, 280, 16)],
        buffStats: [{ interval: 14, radius: 24, mult: 1.3, dur: 6 }, { interval: 12, radius: 28, mult: 1.4, dur: 7 }, { interval: 10, radius: 32, mult: 1.5, dur: 8 }],
      },
      altar: {
        id: 'altar', name: 'Алтарь проклятий', group: 'support', kind: 'curse', icon: 'bolt', color: '#7A2E4A', shape: 'tower',
        desc: 'Периодически ослабляет врагов рядом с фронтом.',
        cost: { gold: 160, wood: 18 },
        levels: [L(2, 220, 0, 1, 0, 0), L(4, 320, 0, 1, 160, 13), L(6, 440, 0, 1, 320, 17)],
        curseStats: [{ interval: 16, radius: 22, mult: 0.6, dur: 6 }, { interval: 14, radius: 26, mult: 0.55, dur: 7 }, { interval: 12, radius: 30, mult: 0.5, dur: 8 }],
      },
      lumber: {
        id: 'lumber', name: 'Лесопилка', group: 'support', kind: 'lumber', icon: 'more', color: '#6B5433', shape: 'house', max: 'maxLumber',
        desc: 'Перерабатывает золото в дерево. Без золота — стоит.',
        cost: { gold: 80, wood: 0 },
        levels: [L(0, 150, 0, 1, 0, 0), L(0, 220, 0, 1, 90, 10), L(0, 300, 0, 1, 180, 14)],
        lumber: [{ goldCost: 10, wood: 2 }, { goldCost: 14, wood: 3 }, { goldCost: 18, wood: 4 }],
      },
    },
    buildOrder: ['graveyard', 'crypt', 'manor', 'witch', 'necropolis', 'altar', 'lumber'],
    abilities: {
      deathbolt: { id: 'deathbolt', name: 'Тёмная молния', icon: 'bolt', color: '#B06AE8', effect: 'dmg', desc: 'Тёмный разряд по области: урон врагам.', gold: 60, cd: 12, radius: 16, dmg: 150, dur: 0 },
      plague:    { id: 'plague', name: 'Чума', icon: 'cloud', color: '#6E8C5A', effect: 'dmg', desc: 'Облако чумы: урон и замедление врагов.', gold: 55, cd: 16, radius: 16, dmg: 90, slow: 0.6, dur: 5 },
      terror:    { id: 'terror', name: 'Ужас', icon: 'shield', color: '#7A2E4A', effect: 'weaken', desc: 'Страх снижает урон врагов.', gold: 45, cd: 16, radius: 18, mult: 0.5, dur: 6 },
      bloodrage: { id: 'bloodrage', name: 'Жажда крови', icon: 'sparkle', color: '#E5383B', effect: 'empower', desc: 'Ваши отряды бьют сильнее и быстрее.', gold: 55, cd: 16, radius: 18, mult: 1.45, dur: 6 },
    },
    abilityOrder: ['deathbolt', 'plague', 'terror', 'bloodrage'],
  };

  /* ---------- коллекция рас (10; разблокированы 2) ---------- */
  // locked-расы — заглушки для экрана коллекции (полная гача позже).
  const RACES = {
    mech: MECH,
    undead: UNDEAD,
  };
  const COLLECTION = [
    { id: 'mech', name: 'Механики', locked: false, color: '#4DA3FF' },
    { id: 'undead', name: 'Нежить', locked: false, color: '#8A4FBF' },
    { id: 'egypt', name: 'Египтяне', locked: true, color: '#E0B84A' },
    { id: 'rome', name: 'Римляне', locked: true, color: '#C0392B' },
    { id: 'vikings', name: 'Викинги', locked: true, color: '#4A90A4' },
    { id: 'aztec', name: 'Ацтеки', locked: true, color: '#2E8B57' },
    { id: 'mongols', name: 'Монголы', locked: true, color: '#8B5A2B' },
    { id: 'japan', name: 'Самураи', locked: true, color: '#D14D6B' },
    { id: 'forest', name: 'Лесной народ', locked: true, color: '#3EA34B' },
    { id: 'crystal', name: 'Кристаллы', locked: true, color: '#5AC8E8' },
  ];

  const CASE_PRICE = 500;
  const DEFAULT_RACE = 'mech';

  (typeof window !== 'undefined' ? window : globalThis).ARENA_DATA = {
    BALANCE, DIFFICULTY, DIFF_ORDER, RACES, COLLECTION, CASE_PRICE, DEFAULT_RACE,
  };
})();

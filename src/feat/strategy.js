/* =====================================================================
   Lexify — Стратегия «Властелины слов».
   RTS-лайт в духе Reign of Nether. ИЗОМЕТРИЧЕСКАЯ карта-деревня (2.5D,
   вид под углом, ромбовидные тайлы, стиль Clash of Clans) на canvas:
   луга, реки, леса, горы и биомы, генерируется заново каждую игру.
   Видны отдельные здания-спрайты и фигурки войск. Доход и дипломатия
   завязаны на словесные вызовы (WordTask). ДЕРЕВО обязательно для любой
   постройки. Оверлей: window.Strategy.open(). Данные — strat_data.js.
   ===================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------------ */
  /*  Мосты к глобальным функциям приложения (мягко деградируют)         */
  /* ------------------------------------------------------------------ */
  const D = window.STRAT_DATA || {};
  const ic = (n, s) => (typeof icon === 'function' ? icon(n, s) : '');
  const COINIC = (typeof COIN !== 'undefined' && COIN) ? COIN : (typeof icon === 'function' ? icon('star', 16) : '●');
  const addCSSf = css => { try { if (typeof window.addCSS === 'function') window.addCSS(css); else { const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s); } } catch (e) { /* */ } };
  const addCoinsF = n => { try { if (typeof addCoins === 'function') addCoins(n); } catch (e) { /* */ } };
  const toastF = (h, ms) => { try { if (typeof toast === 'function') toast(h, ms); } catch (e) { /* */ } };
  const vibF = p => { try { if (typeof vib === 'function') vib(p); else if (navigator.vibrate) navigator.vibrate(p); } catch (e) { /* */ } };
  const sndF = n => { try { if (typeof Snd !== 'undefined' && Snd && Snd.play) Snd.play(n); } catch (e) { /* */ } };
  const markF = p => { try { if (typeof mark === 'function') mark(p || 'p'); } catch (e) { /* */ } };
  const getS = () => (typeof S !== 'undefined' && S) ? S : null;
  const mainLang = () => { const s = getS(); return (s && s.mainLang) || 'en'; };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rnd = n => Math.floor(Math.random() * n);
  const pick = a => a[rnd(a.length)];
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  function wtask(opts) {
    try { if (window.WordTask && WordTask.ask) { WordTask.ask(opts); return; } } catch (e) { /* */ }
    if (opts && opts.onDone) setTimeout(() => opts.onDone(true, null), 10);
  }
  function store() {
    const s = getS();
    if (!s) return { best: {}, games: 0, wins: 0 };
    s.ext = s.ext || {}; s.ext.strat = s.ext.strat || {};
    const st = s.ext.strat; st.best = st.best || {}; st.games = st.games || 0; st.wins = st.wins || 0;
    return st;
  }

  /* мелкие inline-иконки для панелей */
  const woodSVG = s => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="7" width="18" height="5" rx="2.5" fill="#A6703B"/><rect x="4" y="13" width="18" height="5" rx="2.5" fill="#8A5A2E"/><circle cx="4" cy="9.5" r="1.5" fill="#C9975A"/><circle cx="6" cy="15.5" r="1.5" fill="#B98A52"/></svg>`;
  const foodSVG = s => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8c-2-3-8-2-8 3.5C4 17 8 21 12 21s8-4 8-9.5C20 6 14 5 12 8Z" fill="#E0564B"/><path d="M12 8c0-2.5 1.5-4 4-4" stroke="#3E8E3E" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`;

  function crest(race, s) {
    const f = (race && race.flag) || ['#ccc', '#999', '#ccc'];
    const w = s || 40, h = Math.round(w * 1.15);
    return `<svg width="${w}" height="${h}" viewBox="0 0 40 46" aria-hidden="true">`
      + `<defs><clipPath id="cr${race ? race.id : 'x'}"><path d="M4 4h32v22c0 10-9 15-16 18-7-3-16-8-16-18Z"/></clipPath></defs>`
      + `<g clip-path="url(#cr${race ? race.id : 'x'})">`
      + `<rect x="0" y="0" width="40" height="16" fill="${f[0]}"/><rect x="0" y="15" width="40" height="16" fill="${f[1]}"/><rect x="0" y="30" width="40" height="16" fill="${f[2]}"/></g>`
      + `<path d="M4 4h32v22c0 10-9 15-16 18-7-3-16-8-16-18Z" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="2"/></svg>`;
  }

  /* ------------------------------------------------------------------ */
  /*  Константы / состояние                                              */
  /* ------------------------------------------------------------------ */
  const RACES = D.RACES || [];
  const UNITS = D.UNITS || [];
  const BUILDINGS = D.BUILDINGS || [];
  const BIOMES = D.BIOMES || [{ id: 'meadow', name: 'Луга', base: 'grass', forestMul: 1, goldMul: 1 }];
  const TER = D.TERRAIN || {};
  const bldById = id => BUILDINGS.find(b => b.id === id);
  const BASE_YIELD = D.BASE_YIELD || { base: { gold: 8, food: 8, pop: 6 }, plain: { gold: 3, food: 3, pop: 0 } };
  const CHOP_WOOD = D.CHOP_WOOD || 9;
  const START = D.START || { gold: 90, food: 70, wood: 28 };
  const ALLY = D.ALLY_THRESH != null ? D.ALLY_THRESH : 60;
  const NEUTRAL = D.NEUTRAL || '#9AA0A8';
  const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  /* изометрия: ромбовидные тайлы 2:1 */
  const TW = 58, TH = 29, HW = TW / 2, HH = TH / 2;
  const isoX = (x, y) => (x - y) * HW;
  const isoY = (x, y) => (x + y) * HH;

  let root = null, G = null, runToken = 0;
  let cv = null, ctx = null, rafId = 0, needDraw = true;

  const relKey = (i, j) => i < j ? i + '_' + j : j + '_' + i;
  const rel = (i, j) => i === j ? 100 : (G.rel[relKey(i, j)] || 0);
  const setRel = (i, j, v) => { if (i !== j) G.rel[relKey(i, j)] = clamp(Math.round(v), -100, 100); };
  const addRel = (i, j, d) => setRel(i, j, rel(i, j) + d);
  const allied = (i, j) => i === j ? true : rel(i, j) >= ALLY;
  const facOf = id => G.factions[id];

  const tileAt = (x, y) => (x < 0 || y < 0 || x >= G.grid.w || y >= G.grid.h) ? null : G.grid.tiles[y * G.grid.w + x];
  const neighbors = t => { const o = []; for (const d of DIRS) { const n = tileAt(t.x + d[0], t.y + d[1]); if (n) o.push(n); } return o; };
  const LAND = t => !!t && t.terrain !== 'water' && t.terrain !== 'mountain';
  const passable = t => LAND(t);                                   // лес+биомы проходимы; вода/горы — нет
  const buildableTerr = t => LAND(t) && t.terrain !== 'forest';    // строить на открытой земле
  const ownedTiles = fid => G.grid.tiles.filter(t => t.owner === fid);
  const aliveEnemies = () => G.factions.filter(f => f.id !== 0 && f.alive).length;
  const armyCount = a => (a.inf || 0) + (a.rng || 0) + (a.cav || 0);
  const emptyArmy = () => ({ inf: 0, rng: 0, cav: 0 });
  const frontier = (t, fid) => t.owner !== fid && neighbors(t).some(n => n.owner === fid);

  /* ------------------------------------------------------------------ */
  /*  ПРОЦЕДУРНАЯ ГЕНЕРАЦИЯ КАРТЫ (каждый раз новая)                      */
  /* ------------------------------------------------------------------ */
  function genGrid(size, nFac) {
    const w = size.w, h = size.h, N = w * h;
    const tiles = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++)
      tiles.push({ i: y * w + x, x, y, terrain: 'grass', base: 'grass', biome: BIOMES[0], owner: -1, bld: null, gold: false, trees: 0, army: emptyArmy(), harvested: false, isBase: false });
    const grid = { w, h, tiles, at: (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? null : tiles[y * w + x] };
    const at = grid.at;
    const nbrs = t => { const o = []; for (const d of DIRS) { const n = at(t.x + d[0], t.y + d[1]); if (n) o.push(n); } return o; };

    // 1) биомы (на больших картах) — несколько ландшафтов через Вороного
    if (size.biomes) {
      const seeds = [];
      for (let s = 0; s < 5; s++) seeds.push({ x: rnd(w), y: rnd(h), b: BIOMES[rnd(BIOMES.length)] });
      for (const t of tiles) {
        let best = seeds[0], bd = 1e9;
        for (const sd of seeds) { const d = (t.x - sd.x) * (t.x - sd.x) + (t.y - sd.y) * (t.y - sd.y); if (d < bd) { bd = d; best = sd; } }
        t.biome = best.b; t.base = best.b.base; t.terrain = best.b.base;
      }
    }

    // 2) реки — извилистые, от края к краю
    const nRiv = w <= 8 ? 1 : (w <= 11 ? 1 + rnd(2) : 2 + rnd(2));
    for (let r = 0; r < nRiv; r++) carveRiver(tiles, w, h, at);

    // 3) горы — непроходимые гряды (на больших — больше)
    growBlobs(tiles, at, nbrs, 'mountain', Math.max(1, Math.round(N * (size.mtn || 0.05) / 2.5)), 0.42, () => true);

    // 4) леса — кустятся, плотность зависит от биома
    growBlobs(tiles, at, nbrs, 'forest', Math.max(2, Math.round(N * (size.forest || 0.2) / 3)), 0.55,
      t => Math.random() < (t.biome ? t.biome.forestMul : 1) * 0.9);
    for (const t of tiles) if (t.terrain === 'forest') t.trees = 2 + rnd(4);

    // 5) золотые жилы — на открытой земле, в пустыне чаще
    let golds = size.gold || 3;
    const cand = tiles.filter(t => buildableTerr(wrap(t)));
    cand.sort((a, b) => ((b.biome ? b.biome.goldMul : 1) + Math.random()) - ((a.biome ? a.biome.goldMul : 1) + Math.random()));
    for (let i = 0; i < cand.length && golds > 0; i++) { if (Math.random() < 0.6) { cand[i].gold = true; golds--; } }

    // 6) связность: крупнейший материк, базы на нём, разнесены
    const comp = largestLand(tiles, at, nbrs);
    const bases = spreadInSet(tiles, comp, nFac);
    for (const bi of bases) { const t = tiles[bi]; t.terrain = t.base; t.trees = 0; t.gold = false; }
    grid._bases = bases;
    return grid;

    // локальный «обёртыватель» чтобы buildableTerr работал без G
    function wrap(t) { return { terrain: t.terrain }; }
  }

  function carveRiver(tiles, w, h, at) {
    const horiz = Math.random() < 0.5;
    let x = horiz ? 0 : rnd(w), y = horiz ? rnd(h) : 0;
    const len = (horiz ? w : h) * 2 + 4;
    for (let s = 0; s < len; s++) {
      const t = at(x, y); if (t) { t.terrain = 'water'; if (Math.random() < 0.3) { const t2 = at(x + (horiz ? 0 : 1), y + (horiz ? 1 : 0)); if (t2) t2.terrain = 'water'; } }
      if (horiz) { x++; y += rnd(3) - 1; } else { y++; x += rnd(3) - 1; }
      x = clamp(x, 0, w - 1); y = clamp(y, 0, h - 1);
      if ((horiz && x >= w - 1) || (!horiz && y >= h - 1)) { const tt = at(x, y); if (tt) tt.terrain = 'water'; break; }
    }
  }

  function growBlobs(tiles, at, nbrs, terrain, seeds, p, allow) {
    for (let s = 0; s < seeds; s++) {
      const start = tiles[rnd(tiles.length)];
      const queue = [start]; let steps = 3 + rnd(6);
      while (queue.length && steps > 0) {
        const t = queue.shift();
        if (!t || t.terrain === 'water' || t.terrain === 'mountain') continue;
        if (terrain === 'forest' && t.terrain === 'forest') { /* already */ }
        if ((terrain === 'mountain' || t.terrain !== 'forest') && allow(t)) { if (!(terrain === 'forest' && t.terrain === 'mountain')) t.terrain = terrain; }
        steps--;
        for (const n of nbrs(t)) if (Math.random() < p && n.terrain !== 'water' && n.terrain !== 'mountain') queue.push(n);
      }
    }
  }

  function largestLand(tiles, at, nbrs) {
    const seen = new Set(); let best = [];
    for (const t of tiles) {
      if (seen.has(t.i)) continue;
      if (!LAND(t)) { seen.add(t.i); continue; }
      const comp = [], q = [t]; seen.add(t.i);
      while (q.length) { const c = q.pop(); comp.push(c.i); for (const n of nbrs(c)) if (!seen.has(n.i) && LAND(n)) { seen.add(n.i); q.push(n); } }
      if (comp.length > best.length) best = comp;
    }
    return best;
  }

  function spreadInSet(tiles, comp, k) {
    if (!comp.length) return [tiles[0].i];
    const cx = comp.reduce((s, i) => s + tiles[i].x, 0) / comp.length;
    const cy = comp.reduce((s, i) => s + tiles[i].y, 0) / comp.length;
    const dd = (a, b) => (tiles[a].x - tiles[b].x) ** 2 + (tiles[a].y - tiles[b].y) ** 2;
    const chosen = [comp.reduce((bi, i) => ((tiles[i].x - cx) ** 2 + (tiles[i].y - cy) ** 2 > (tiles[bi].x - cx) ** 2 + (tiles[bi].y - cy) ** 2 ? i : bi), comp[0])];
    while (chosen.length < k && chosen.length < comp.length) {
      let best = -1, bd = -1;
      for (const i of comp) { if (chosen.includes(i)) continue; const md = Math.min.apply(null, chosen.map(c => dd(i, c))); if (md > bd) { bd = md; best = i; } }
      if (best < 0) break; chosen.push(best);
    }
    return chosen;
  }

  /* ------------------------------------------------------------------ */
  /*  Новая партия                                                        */
  /* ------------------------------------------------------------------ */
  const BOTNAMES = ['Орда', 'Легион', 'Клан', 'Держава', 'Союз', 'Империя'];

  function newGame(cfg) {
    const size = D.SIZES[cfg.size] || D.SIZES.medium;
    const diff = D.DIFFS[cfg.diff] || D.DIFFS.medium;
    const nOpp = clamp(cfg.nOpp || 1, 1, size.maxOpp);
    const nFac = nOpp + 1;
    const grid = genGrid(size, nFac);

    const playerRace = RACES.find(r => r.id === cfg.raceId) || RACES[0];
    const others = shuffle(RACES.filter(r => r.id !== playerRace.id).slice());
    const palette = (D.FACTION_COLORS || ['#C0352B', '#3E7CB1', '#2EA06B']).filter(c => c !== playerRace.color);
    shuffle(palette);

    const factions = [];
    for (let f = 0; f < nFac; f++) {
      const isP = f === 0;
      const race = isP ? playerRace : (others[(f - 1) % others.length] || RACES[0]);
      factions.push({
        id: f, isPlayer: isP, race, name: isP ? 'Ты' : (BOTNAMES[(f - 1) % BOTNAMES.length] + ' · ' + race.name),
        color: isP ? playerRace.color : (palette[(f - 1) % palette.length] || '#888'),
        gold: START.gold, food: START.food, wood: START.wood, alive: true,
      });
    }
    // базы со стартовой КАЗАРМОЙ и гарнизоном
    (grid._bases || []).forEach((bi, f) => {
      if (f >= nFac) return;
      const t = grid.tiles[bi];
      t.owner = f; t.isBase = true; t.bld = { id: 'barracks', lvl: 1 }; t.army = { inf: 3, rng: 0, cav: 0 };
    });
    // нейтральные «варвары» — редкие гарнизоны
    const neutralLand = grid.tiles.filter(t => t.owner === -1 && LAND(t));
    shuffle(neutralLand);
    const nGar = Math.round(neutralLand.length * 0.08);
    for (let i = 0; i < nGar; i++) neutralLand[i].army.inf = 1 + rnd(2);

    const relMap = {};
    for (let i = 0; i < nFac; i++) for (let j = i + 1; j < nFac; j++)
      relMap[relKey(i, j)] = (i === 0 || j === 0) ? 0 : (rnd(40) - 15);

    G = {
      cfg, size, diff, nOpp, grid, factions, rel: relMap,
      turn: 1, phase: 'player', selected: null, marchFrom: null, reach: null, busy: false,
      anim: null, over: null, startTime: Date.now(), epoch: ++runToken,
      cam: { scale: 1, ox: 0, oy: 0, fit: 1 }, camInit: false,
    };
    refreshAlive();
    return G;
  }

  /* ------------------------------------------------------------------ */
  /*  Экономика                                                           */
  /* ------------------------------------------------------------------ */
  function tileYield(t) {
    const fac = t.owner >= 0 ? facOf(t.owner) : null;
    const b = fac ? fac.race.bonus : {};
    let gold = 0, food = 0;
    if (t.isBase) { gold += BASE_YIELD.base.gold; food += BASE_YIELD.base.food; }
    else { gold += BASE_YIELD.plain.gold; food += BASE_YIELD.plain.food; }
    if (t.bld && t.bld.id === 'mine') gold += bldById('mine').gold * t.bld.lvl;
    if (t.bld && t.bld.id === 'farm') food += bldById('farm').food * t.bld.lvl;
    return { gold: Math.round(gold * (b.goldMul || 1)), food: Math.round(food * (b.foodMul || 1)) };
  }
  const produces = t => t.isBase || (t.bld && (t.bld.id === 'mine' || t.bld.id === 'farm'));

  function popCap(fid) {
    let cap = 0;
    for (const t of ownedTiles(fid)) {
      if (t.isBase) cap += BASE_YIELD.base.pop;
      if (t.bld && t.bld.id === 'house') cap += bldById('house').pop * t.bld.lvl;
      if (t.bld && t.bld.id === 'barracks') cap += bldById('barracks').pop * t.bld.lvl;
    }
    return cap;
  }
  function popUsed(fid) { let p = 0; for (const t of ownedTiles(fid)) for (const u of UNITS) p += (t.army[u.id] || 0) * u.pop; return p; }

  function bldCost(race, b) { const m = (race && race.bonus.buildMul) || 1; return { gold: Math.round((b.cost.gold || 0) * m), food: Math.round((b.cost.food || 0) * m), wood: Math.round((b.cost.wood || 0) * m) }; }
  function unitCost(race, u) { const m = (race && race.bonus.unitMul) || 1; return { gold: Math.round(u.cost.gold * m), food: Math.round(u.cost.food * m), wood: 0 }; }
  const canPay = (f, c) => f.gold >= (c.gold || 0) && f.food >= (c.food || 0) && f.wood >= (c.wood || 0);
  const pay = (f, c) => { f.gold -= c.gold || 0; f.food -= c.food || 0; f.wood -= c.wood || 0; };

  /* ------------------------------------------------------------------ */
  /*  Бой / движение                                                      */
  /* ------------------------------------------------------------------ */
  function armyPower(army, fac, attacking) {
    const b = fac ? fac.race.bonus : {};
    let p = 0, pierce = 0;
    for (const u of UNITS) {
      const c = army[u.id] || 0; if (!c) continue;
      let mul = 1;
      if (u.kind === 'inf') mul *= b.infMul || 1;
      if (u.kind === 'rng') mul *= b.rngMul || 1;
      if (u.kind === 'cav') mul *= b.cavMul || 1;
      const v = c * u.str * mul; p += v; pierce += v * (u.pierce || 0);
    }
    p *= attacking ? (b.atkMul || 1) : (b.defMul || 1);
    return { p, pierce };
  }
  function towerDef(t) {
    if (!t.bld || t.bld.id !== 'tower') return 0;
    const fac = t.owner >= 0 ? facOf(t.owner) : null;
    return t.bld.lvl * bldById('tower').def * ((fac && fac.race.bonus.towerMul) || 1);
  }
  function scaleArmy(a, f) {
    const o = { inf: Math.round((a.inf || 0) * f), rng: Math.round((a.rng || 0) * f), cav: Math.round((a.cav || 0) * f) };
    if (armyCount(o) === 0 && armyCount(a) > 0 && f > 0) { const k = a.cav ? 'cav' : a.inf ? 'inf' : 'rng'; o[k] = 1; }
    return o;
  }
  function resolveBattle(army, fid, dst) {
    const atkFac = facOf(fid), defFac = dst.owner >= 0 ? facOf(dst.owner) : null;
    const A = armyPower(army, atkFac, true), Dp = armyPower(dst.army, defFac, false);
    const defTotal = Dp.p + Math.max(0, towerDef(dst) - A.pierce);
    const a = A.p * (0.9 + Math.random() * 0.2), d = defTotal * (0.9 + Math.random() * 0.2);
    if (defFac && dst.owner !== fid) addRel(fid, dst.owner, -28);
    if (a > d) {
      const surv = scaleArmy(army, 1 - clamp((d / (a + d)) * 0.95, 0, 0.85));
      dst.army = surv; dst.owner = fid; refreshAlive();
      return { win: true, atk: Math.round(a), def: Math.round(d) };
    }
    dst.army = scaleArmy(dst.army, 1 - clamp((a / (a + d)) * 0.8, 0, 0.9));
    return { win: false, atk: Math.round(a), def: Math.round(d) };
  }
  // объединить/занять/атаковать тайл армией (без анимации — для ботов и как ядро)
  function resolveMove(army, fid, dst) {
    if (dst.owner === fid) { for (const u of UNITS) dst.army[u.id] = (dst.army[u.id] || 0) + (army[u.id] || 0); return { merge: true }; }
    if (dst.owner === -1 && armyCount(dst.army) === 0) { dst.owner = fid; dst.army = Object.assign(emptyArmy(), army); refreshAlive(); return { win: true, free: true }; }
    return resolveBattle(army, fid, dst);
  }
  function refreshAlive() { for (const f of G.factions) f.alive = ownedTiles(f.id).length > 0; }

  const moveRange = army => { let m = 99, any = false; for (const u of UNITS) if (army[u.id] > 0) { any = true; m = Math.min(m, u.move); } return any ? m : 0; };

  function bfsFrom(start, fid, range) {
    const dist = {}, par = {}; dist[start.i] = 0; const q = [start];
    while (q.length) {
      const c = q.shift(); if (dist[c.i] >= range) continue;
      for (const n of neighbors(c)) {
        const walk = passable(n) && (n.owner === fid || (n.owner === -1 && armyCount(n.army) === 0));
        if (walk && dist[n.i] == null) { dist[n.i] = dist[c.i] + 1; par[n.i] = c.i; q.push(n); }
      }
    }
    return { dist, par };
  }
  function reconstruct(par, start, toI) { const arr = [toI]; let i = toI; while (par[i] != null) { i = par[i]; arr.push(i); } arr.reverse(); return arr; }

  /* ------------------------------------------------------------------ */
  /*  Действия игрока                                                     */
  /* ------------------------------------------------------------------ */
  function startPlayerTurn() { for (const t of G.grid.tiles) t.harvested = false; G.phase = 'player'; G.marchFrom = null; G.reach = null; G.busy = false; markDraw(); renderChrome(); }

  function doHarvest(t) {
    if (t.harvested || G.busy || t.owner !== 0 || !produces(t)) return;
    const y = tileYield(t); G.busy = true;
    wtask({
      lang: mainLang(), type: 'mix', difficulty: clamp(1 + (G.diff.wt || 1), 1, 4),
      title: 'Сбор дани · ' + (t.isBase ? 'столица' : t.bld && t.bld.id === 'mine' ? 'рудник' : 'ферма'),
      reward: `+${y.gold} золота · +${y.food} еды`,
      onDone: ok => {
        G.busy = false; const f = facOf(0);
        if (ok) { f.gold += y.gold; f.food += y.food; sndF('right'); toastF(`${COINIC}<span>+${y.gold} золота · +${y.food} еды</span>`); }
        else { const g = Math.round(y.gold * 0.3), fd = Math.round(y.food * 0.3); f.gold += g; f.food += fd; toastF(`<span>Урожай скуден: +${g}/${fd}</span>`); }
        t.harvested = true; renderChrome();
      },
    });
  }

  function doChop(t) {
    if (G.busy || t.terrain !== 'forest' || t.trees <= 0) return;
    if (!(t.owner === 0 || frontier(t, 0))) { toastF('<span>Рубить можно свой или соседний лес</span>'); return; }
    if (t.harvested) { toastF('<span>Этот лес уже рубили в этот ход</span>'); return; }
    G.busy = true;
    wtask({
      lang: mainLang(), type: 'mix', difficulty: clamp(1 + (G.diff.wt || 1), 1, 4),
      title: 'Рубка леса', reward: `+${CHOP_WOOD} древесины`,
      onDone: ok => {
        G.busy = false; const f = facOf(0);
        const got = ok ? CHOP_WOOD : 2; f.wood += got; t.trees--; t.harvested = true;
        if (t.trees <= 0) t.terrain = t.base; // вырубленный лес → открытая земля (можно занять/строить)
        sndF(ok ? 'right' : 'wrong');
        toastF(`${woodSVG(15)}<span>+${got} древесины${t.trees <= 0 ? ' · лес сведён' : ''}</span>`);
        markDraw(); renderChrome();
      },
    });
  }

  function doBuild(t, bid) {
    const b = bldById(bid); if (!b) return;
    const f = facOf(0);
    const upgrading = t.bld && t.bld.id === bid;
    if (!buildableTerr(t)) { toastF('<span>Здесь строить нельзя</span>'); return; }
    if (t.bld && !upgrading) { toastF('<span>Тайл уже занят постройкой</span>'); return; }
    const claim = t.owner === -1;
    if (t.owner !== 0 && !(claim && frontier(t, 0))) { toastF('<span>Строить можно на своей или соседней земле</span>'); return; }
    if (b.req === 'gold' && !t.gold) { toastF('<span>Шахту ставят только на золотой жиле</span>'); return; }
    const lvl = t.bld ? t.bld.lvl : 0;
    if (lvl >= b.max) { toastF('<span>Уже максимальный уровень</span>'); return; }
    const c = bldCost(f.race, b);
    if (f.wood < c.wood) { toastF(`${woodSVG(15)}<span>Нужна древесина: ${c.wood}. Руби лес!</span>`); sndF('wrong'); return; }
    if (!canPay(f, c)) { toastF('<span>Не хватает золота или еды</span>'); sndF('wrong'); return; }
    pay(f, c);
    if (claim) t.owner = 0;
    t.bld = { id: bid, lvl: lvl + 1 };
    sndF('tap'); vibF(8); markDraw();
    toastF(`<span>${esc(b.name)} ${lvl + 1 > 1 ? '→ ур.' + (lvl + 1) : 'построена'}</span>`);
    renderChrome();
  }

  function doTrain(t, uid) {
    const u = UNITS.find(x => x.id === uid); if (!u) return;
    const f = facOf(0);
    if (!(t.bld && t.bld.id === 'barracks')) { toastF('<span>Нужна казарма</span>'); return; }
    if (popUsed(0) + u.pop > popCap(0)) { toastF('<span>Предел населения — построй усадьбу</span>'); sndF('wrong'); return; }
    const c = unitCost(f.race, u);
    if (!canPay(f, c)) { toastF('<span>Не хватает ресурсов</span>'); sndF('wrong'); return; }
    pay(f, c); t.army[uid] = (t.army[uid] || 0) + 1; sndF('tap'); vibF(8); markDraw(); renderChrome();
  }

  function enterMarch(t) {
    const mr = moveRange(t.army);
    if (mr <= 0) { toastF('<span>Здесь нет войска</span>'); return; }
    const { dist } = bfsFrom(t, 0, mr);
    const move = new Set(), atk = new Set();
    for (const o of G.grid.tiles) {
      const d = dist[o.i];
      if (d != null && d >= 1 && (o.owner === 0 || (o.owner === -1 && armyCount(o.army) === 0))) move.add(o.i);
    }
    for (const o of G.grid.tiles) {
      if (o.owner === 0 || !passable(o)) continue;
      if (!(o.owner >= 0 || armyCount(o.army) > 0)) continue; // пустой нейтрал — это move
      if (neighbors(o).some(n => dist[n.i] != null && dist[n.i] <= mr - 1)) atk.add(o.i);
    }
    if (!move.size && !atk.size) { toastF('<span>Некуда идти — вокруг вода/горы/свои</span>'); return; }
    G.marchFrom = t.i; G.reach = { move, atk }; markDraw(); renderChrome();
  }

  function doMarch(dst) {
    const src = G.grid.tiles[G.marchFrom];
    if (!src || !dst || armyCount(src.army) === 0) { G.marchFrom = null; G.reach = null; renderChrome(); return; }
    const isMove = G.reach.move.has(dst.i), isAtk = G.reach.atk.has(dst.i);
    if (!isMove && !isAtk) { toastF('<span>Недосягаемо</span>'); return; }
    const mr = moveRange(src.army);
    const { dist, par } = bfsFrom(src, 0, mr);
    let pathTiles;
    if (isMove) pathTiles = reconstruct(par, src.i, dst.i);
    else {
      let stag = null, bd = 1e9;
      for (const n of neighbors(dst)) if (dist[n.i] != null && dist[n.i] < bd) { bd = dist[n.i]; stag = n; }
      if (!stag) { toastF('<span>Нет подхода</span>'); return; }
      pathTiles = reconstruct(par, src.i, stag.i); pathTiles.push(dst.i);
    }
    const army = Object.assign(emptyArmy(), src.army);
    src.army = emptyArmy();
    const color = facOf(0).color;
    const pts = pathTiles.map(i => { const tt = G.grid.tiles[i]; return { x: isoX(tt.x, tt.y), y: isoY(tt.x, tt.y) }; });
    G.marchFrom = null; G.reach = null; G.busy = true;
    startAnim(pts, army, color, () => {
      let res;
      if (isMove) res = resolveMove(army, 0, dst);
      else res = resolveBattle(army, 0, dst);
      G.busy = false; G.selected = dst.i;
      if (res.merge || (isMove && res.win)) { sndF('tap'); if (res.free) toastF(`${ic('flag', 15)}<span>Земля занята</span>`); }
      else if (res.win) { sndF('win'); vibF(18); toastF(`${ic('flag', 16)}<span>Тайл захвачен! ${res.atk} против ${res.def}</span>`); }
      else { sndF('wrong'); vibF([20, 30, 20]); toastF(`${ic('shield', 16)}<span>Штурм отбит · ${res.atk} против ${res.def}</span>`); }
      markDraw();
      if (checkEnd()) return;
      renderChrome();
    });
  }

  function startAnim(pts, army, color, onDone) {
    if (!pts || pts.length < 2) { onDone(); return; }
    G.anim = { pts, seg: 0, p: 0, spd: 3.2, army, color, onDone, last: 0 };
    markDraw();
  }

  function doDiplomacy(fid) {
    if (G.busy) return;
    const f = facOf(fid); if (!f || !f.alive) return;
    if (allied(0, fid)) { toastF('<span>Союз уже заключён</span>'); return; }
    G.busy = true;
    wtask({
      lang: mainLang(), type: 'mix', difficulty: clamp(1 + (G.diff.wt || 1), 1, 4),
      title: 'Переговоры · ' + esc(f.name), reward: 'Верно — союз крепнет, ошибка — отношения падают',
      onDone: ok => {
        G.busy = false;
        if (ok) { addRel(0, fid, 34); sndF('right'); toastF(`${ic('check', 16)}<span>Отношения с «${esc(f.name)}» +34</span>`); }
        else { addRel(0, fid, -22); sndF('wrong'); vibF([15, 25]); toastF(`${ic('x', 16)}<span>Переговоры сорваны · −22</span>`); }
        renderDiplomacy();
      },
    });
  }

  /* ------------------------------------------------------------------ */
  /*  Ход ботов                                                           */
  /* ------------------------------------------------------------------ */
  function runBots() {
    for (const f of G.factions) {
      if (f.id === 0 || !f.alive) continue;
      const diff = G.diff, race = f.race, b = race.bonus;
      // доход (золото/еда/дерево)
      let gold = 6, food = 6, wood = 6;
      for (const t of ownedTiles(f.id)) { const y = tileYield(t); gold += y.gold; food += y.food; if (t.terrain === 'forest') wood += 3; }
      f.gold += Math.round(gold * diff.eco); f.food += Math.round(food * diff.eco); f.wood += Math.round(wood * diff.eco) + 3;

      let budget = diff.builds;
      // строить/улучшать на своих и занимать соседние тайлы
      const mine = ownedTiles(f.id);
      for (const t of mine) {
        if (budget <= 0) break;
        if (t.bld) { // апгрейд
          const bd = bldById(t.bld.id); if (t.bld.lvl < bd.max) { const c = bldCost(race, bd); if (canPay(f, c)) { pay(f, c); t.bld.lvl++; budget--; continue; } }
        } else if (buildableTerr(t)) {
          const bid = t.gold ? 'mine' : pick(['barracks', 'tower', 'farm', 'house']);
          const bd = bldById(bid); if (bd && !(bd.req === 'gold' && !t.gold)) { const c = bldCost(race, bd); if (canPay(f, c)) { pay(f, c); t.bld = { id: bid, lvl: 1 }; budget--; continue; } }
        }
      }
      // мирное расширение: занять соседний пустой тайл постройкой
      if (budget > 0) {
        const edges = [];
        for (const t of mine) for (const n of neighbors(t)) if (n.owner === -1 && buildableTerr(n) && armyCount(n.army) === 0 && !n.bld) edges.push(n);
        if (edges.length) { const n = edges[rnd(edges.length)]; const bid = n.gold ? 'mine' : pick(['farm', 'house', 'tower']); const bd = bldById(bid); if (bd && !(bd.req === 'gold' && !n.gold)) { const c = bldCost(race, bd); if (canPay(f, c)) { pay(f, c); n.owner = f.id; n.bld = { id: bid, lvl: 1 }; budget--; } } }
      }
      // найм
      const barr = ownedTiles(f.id).filter(t => t.bld && t.bld.id === 'barracks');
      let tb = diff.builds;
      while (tb > 0 && barr.length && popUsed(f.id) < popCap(f.id)) {
        const t = barr[rnd(barr.length)];
        let uid = 'inf';
        if (b.cavMul && f.gold > 70 && Math.random() < 0.5) uid = 'cav';
        else if (b.rngMul && Math.random() < 0.5) uid = 'rng';
        else uid = pick(['inf', 'inf', 'rng', 'cav']);
        const u = UNITS.find(x => x.id === uid), c = unitCost(race, u);
        if (popUsed(f.id) + u.pop > popCap(f.id) || !canPay(f, c)) { tb--; continue; }
        pay(f, c); t.army[uid] = (t.army[uid] || 0) + 1; tb--;
      }
      // атака соседних не-союзных тайлов
      const threshold = 1.7 - diff.aggr;
      for (const t of ownedTiles(f.id)) {
        if (armyCount(t.army) === 0) continue;
        const targets = neighbors(t).filter(n => passable(n) && n.owner !== f.id && !(n.owner >= 0 && allied(f.id, n.owner)));
        if (!targets.length) continue;
        targets.sort((a, c) => (armyPower(a.army, a.owner >= 0 ? facOf(a.owner) : null, false).p + towerDef(a)) - (armyPower(c.army, c.owner >= 0 ? facOf(c.owner) : null, false).p + towerDef(c)));
        const dst = targets[0];
        const myP = armyPower(t.army, f, true).p;
        const dP = armyPower(dst.army, dst.owner >= 0 ? facOf(dst.owner) : null, false).p + towerDef(dst) + 1;
        if (myP >= dP * threshold) { const army = Object.assign(emptyArmy(), t.army); t.army = emptyArmy(); resolveMove(army, f.id, dst); }
      }
      // дипломатия
      for (const o of G.factions) {
        if (o.id === f.id || !o.alive) continue;
        if (o.id > f.id && o.id !== 0) {
          const border = ownedTiles(f.id).some(t => neighbors(t).some(n => n.owner === o.id));
          addRel(f.id, o.id, border ? -(1 + Math.round(diff.aggr * 2)) : 1);
          if (Math.random() < 0.12) addRel(f.id, o.id, rnd(2) ? 18 : -18);
        }
      }
      if (Math.random() < 0.3) { const border = ownedTiles(f.id).some(t => neighbors(t).some(n => n.owner === 0)); addRel(0, f.id, border ? -1 : 2); }
    }
    refreshAlive();
  }

  /* ------------------------------------------------------------------ */
  /*  Конец игры / звёзды / награда                                       */
  /* ------------------------------------------------------------------ */
  function checkEnd() {
    refreshAlive();
    if (ownedTiles(0).length === 0) { G.over = 'lose'; renderResult(); return true; }
    if (aliveEnemies() === 0) { G.over = 'win'; renderResult(); return true; }
    return false;
  }
  function computeStars() { return clamp(Math.round((G.size.par / Math.max(G.turn, 1)) * 2.1 + (G.diff.star || 0)), 1, 5); }
  function computeCoins(stars) { return Math.round(G.size.coin * (G.diff.coin || 1) * (0.55 + stars * 0.11)); }
  function endGame(win) {
    const st = store(); st.games++;
    if (win) { st.wins++; const stars = computeStars(); st.best[G.cfg.raceId] = Math.max(st.best[G.cfg.raceId] || 0, stars); }
    markF('p');
  }

  /* ------------------------------------------------------------------ */
  /*  CANVAS: камера, отрисовка, ввод, цикл                               */
  /* ------------------------------------------------------------------ */
  const markDraw = () => { needDraw = true; };

  function mapBounds() {
    let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    for (const t of G.grid.tiles) { const cx = isoX(t.x, t.y), cy = isoY(t.x, t.y); if (cx < minX) minX = cx; if (cx > maxX) maxX = cx; if (cy < minY) minY = cy; if (cy > maxY) maxY = cy; }
    minX -= HW + 8; maxX += HW + 8; minY -= TH * 2.8; maxY += HH + 14; // запас под высоту зданий
    return { minX, maxX, minY, maxY };
  }
  function fitCamera() {
    if (!cv) return;
    const cw = cv.clientWidth || 360, ch = cv.clientHeight || 480;
    const b = mapBounds(); const W = b.maxX - b.minX, H = b.maxY - b.minY;
    const fit = Math.min(cw / W, ch / H) * 0.98;
    G.cam.fit = fit; G.cam.scale = fit; G.cam._b = b;
    G.cam.ox = (cw - W * fit) / 2 - b.minX * fit; G.cam.oy = (ch - H * fit) / 2 - b.minY * fit;
    G.camInit = true; markDraw();
  }
  function clampCam() {
    const cw = cv.clientWidth || 360, ch = cv.clientHeight || 480;
    const b = G.cam._b || mapBounds(); const s = G.cam.scale;
    const left = b.minX * s + G.cam.ox, right = b.maxX * s + G.cam.ox, top = b.minY * s + G.cam.oy, bot = b.maxY * s + G.cam.oy;
    const mw = right - left, mh = bot - top;
    if (mw <= cw) G.cam.ox += (cw - mw) / 2 - left; else { if (left > 20) G.cam.ox -= left - 20; else if (right < cw - 20) G.cam.ox += cw - 20 - right; }
    if (mh <= ch) G.cam.oy += (ch - mh) / 2 - top; else { if (top > 20) G.cam.oy -= top - 20; else if (bot < ch - 20) G.cam.oy += ch - 20 - bot; }
  }
  const s2w = (sx, sy) => ({ x: (sx - G.cam.ox) / G.cam.scale, y: (sy - G.cam.oy) / G.cam.scale });

  function setupCanvas(canvas) {
    cv = canvas; ctx = cv.getContext('2d');
    const pointers = new Map(); let moved = false, startPd = 0, lastDist = 0, lastMid = null;
    const pos = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left), y: (e.clientY - r.top) }; };
    cv.addEventListener('pointerdown', e => {
      cv.setPointerCapture && cv.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, pos(e)); moved = false; startPd = Date.now();
      if (pointers.size === 2) { const p = [...pointers.values()]; lastDist = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y); lastMid = { x: (p[0].x + p[1].x) / 2, y: (p[0].y + p[1].y) / 2 }; }
    });
    cv.addEventListener('pointermove', e => {
      if (!pointers.has(e.pointerId)) return;
      const prev = pointers.get(e.pointerId), cur = pos(e); pointers.set(e.pointerId, cur);
      if (pointers.size === 2) {
        const p = [...pointers.values()]; const dist = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y);
        const mid = { x: (p[0].x + p[1].x) / 2, y: (p[0].y + p[1].y) / 2 };
        if (lastDist) zoomAt(mid.x, mid.y, dist / lastDist);
        lastDist = dist; lastMid = mid; moved = true;
      } else {
        const dx = cur.x - prev.x, dy = cur.y - prev.y;
        if (Math.abs(dx) + Math.abs(dy) > 2) moved = true;
        G.cam.ox += dx; G.cam.oy += dy; clampCam(); markDraw();
      }
    });
    const up = e => {
      if (!pointers.has(e.pointerId)) return;
      const p = pointers.get(e.pointerId); pointers.delete(e.pointerId);
      if (pointers.size < 2) lastDist = 0;
      if (!moved && Date.now() - startPd < 400 && pointers.size === 0) tapTile(p.x, p.y);
    };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', e => { e.preventDefault(); zoomAt(pos(e).x, pos(e).y, e.deltaY < 0 ? 1.12 : 0.89); }, { passive: false });
  }
  function zoomAt(sx, sy, factor) {
    const before = s2w(sx, sy);
    G.cam.scale = clamp(G.cam.scale * factor, G.cam.fit * 0.6, G.cam.fit * 4.5);
    G.cam.ox = sx - before.x * G.cam.scale; G.cam.oy = sy - before.y * G.cam.scale;
    clampCam(); markDraw();
  }
  function tapTile(sx, sy) {
    if (!G || G.phase !== 'player' || G.busy) return;
    const w = s2w(sx, sy); const u = w.x / HW, v = w.y / HH;        // обратное изо-преобразование
    const tx = Math.round((u + v) / 2), ty = Math.round((v - u) / 2);
    const t = tileAt(tx, ty); if (!t) return;
    if (G.marchFrom != null) { if (G.reach && (G.reach.move.has(t.i) || G.reach.atk.has(t.i))) { doMarch(t); return; } G.marchFrom = null; G.reach = null; }
    G.selected = t.i; sndF('tap'); markDraw(); renderChrome();
  }

  function loop(ts) {
    if (!G || !cv) { rafId = 0; return; }
    // авто-подгон канвы под размер
    const dpr = window.devicePixelRatio || 1;
    const cw = cv.clientWidth || 360, ch = cv.clientHeight || 480;
    if (cv.width !== Math.round(cw * dpr) || cv.height !== Math.round(ch * dpr)) { cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr); if (!G.camInit) fitCamera(); else clampCam(); needDraw = true; }
    if (!G.camInit) fitCamera();
    // анимация марша
    if (G.anim) {
      if (!G.anim.last) G.anim.last = ts;
      const dt = Math.min(0.05, (ts - G.anim.last) / 1000); G.anim.last = ts;
      G.anim.p += dt * G.anim.spd;
      while (G.anim.p >= 1 && G.anim.seg < G.anim.pts.length - 2) { G.anim.p -= 1; G.anim.seg++; }
      if (G.anim.seg >= G.anim.pts.length - 2 && G.anim.p >= 1) { const cb = G.anim.onDone; G.anim = null; if (cb) cb(); }
      needDraw = true;
    }
    if (needDraw) { draw(ts); needDraw = false; }
    rafId = requestAnimationFrame(loop);
  }

  /* ---------- рисование (изометрия) ---------- */
  function draw(ts) {
    const dpr = window.devicePixelRatio || 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const cw = cv.clientWidth, ch = cv.clientHeight;
    const sky = ctx.createLinearGradient(0, 0, 0, ch); sky.addColorStop(0, '#BFE6F5'); sky.addColorStop(1, '#9FD2EA');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, cw, ch);
    ctx.save();
    ctx.translate(G.cam.ox, G.cam.oy); ctx.scale(G.cam.scale, G.cam.scale);
    const order = G.grid.tiles.slice().sort((a, b) => (a.x + a.y) - (b.x + b.y) || a.x - b.x);
    for (const t of order) { drawGround(t, ts); drawObjects(t, ts); }
    if (G.reach) {
      for (const i of G.reach.move) diamondOutline(G.grid.tiles[i], 'rgba(70,190,100,.95)', 'rgba(70,190,100,.26)');
      for (const i of G.reach.atk) diamondOutline(G.grid.tiles[i], 'rgba(233,60,63,.98)', 'rgba(233,60,63,.24)');
    }
    if (G.selected != null) diamondOutline(G.grid.tiles[G.selected], 'rgba(255,255,255,.95)', null, 3);
    if (G.anim) { const p = animPos(G.anim); drawTroops(p.x, p.y, armyCount(G.anim.army), G.anim.color); }
    ctx.restore();
  }
  function animPos(a) { const p0 = a.pts[a.seg], p1 = a.pts[Math.min(a.seg + 1, a.pts.length - 1)]; const k = clamp(a.p, 0, 1); return { x: p0.x + (p1.x - p0.x) * k, y: p0.y + (p1.y - p0.y) * k }; }

  function dcorners(t) { const cx = isoX(t.x, t.y), cy = isoY(t.x, t.y); return { cx, cy, N: [cx, cy - HH], E: [cx + HW, cy], S: [cx, cy + HH], W: [cx - HW, cy] }; }
  function diamondPath(d) { ctx.beginPath(); ctx.moveTo(d.N[0], d.N[1]); ctx.lineTo(d.E[0], d.E[1]); ctx.lineTo(d.S[0], d.S[1]); ctx.lineTo(d.W[0], d.W[1]); ctx.closePath(); }
  function poly(pts, stroke) { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.closePath(); ctx.fill(); if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke(); } }
  function dcornersAt(cx, cy, hw, hh) { return { N: [cx, cy - hh], E: [cx + hw, cy], S: [cx, cy + hh], W: [cx - hw, cy] }; }

  function drawGround(t, ts) {
    const d = dcorners(t);
    let col;
    if (t.terrain === 'water') col = TER.water;
    else if (t.terrain === 'forest' || t.terrain === 'mountain') col = TER[t.base] || TER.grass;
    else col = TER[t.terrain] || TER.grass;
    ctx.fillStyle = ((t.x + t.y) & 1) ? col.a : col.b; diamondPath(d); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.05)'; ctx.lineWidth = 1; ctx.stroke();
    if (t.terrain === 'water') { ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 1; const o = Math.sin(ts / 600 + t.x * 0.7) * 1.4; ctx.beginPath(); ctx.moveTo(d.cx - HW * 0.5, d.cy + o); ctx.quadraticCurveTo(d.cx, d.cy + 2 + o, d.cx + HW * 0.5, d.cy + o); ctx.stroke(); }
    if (t.owner >= 0) ownBorder(t, d);
  }
  function ownBorder(t, d) {
    const col = facOf(t.owner).color;
    ctx.fillStyle = hexA(col, 0.28); diamondPath(d); ctx.fill();
    ctx.strokeStyle = hexA(col, 0.95); ctx.lineWidth = 2.3;
    const edges = [[d.N, d.E, 0, -1], [d.E, d.S, 1, 0], [d.S, d.W, 0, 1], [d.W, d.N, -1, 0]];
    for (const [a, b, dx, dy] of edges) { const n = tileAt(t.x + dx, t.y + dy); if (!n || n.owner !== t.owner) { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); } }
  }
  function diamondOutline(t, stroke, fill, lw) { const d = dcorners(t); if (fill) { ctx.fillStyle = fill; diamondPath(d); ctx.fill(); } ctx.strokeStyle = stroke; ctx.lineWidth = lw || 2.3; diamondPath(d); ctx.stroke(); }

  function drawObjects(t, ts) {
    const cx = isoX(t.x, t.y), cy = isoY(t.x, t.y);
    if (t.terrain === 'mountain') drawMountain(cx, cy);
    else if (t.terrain === 'forest') drawTreesIso(cx, cy, t);
    if (t.gold && !(t.bld && t.bld.id === 'mine')) drawGoldIso(cx, cy);
    if (t.bld) drawBuilding(t.bld.id, cx, cy, t.owner >= 0 ? facOf(t.owner).color : '#888', t.bld.lvl, t.isBase);
    else if (t.isBase) drawCrownIso(cx, cy);
    const c = armyCount(t.army); if (c > 0) drawTroops(cx, cy, c, t.owner >= 0 ? facOf(t.owner).color : NEUTRAL);
  }

  // изо-блок (куб: верхняя грань + две боковые со светотенью); возвращает данные верха
  function isoBox(cx, cy, dx, h, top, left, right) {
    const dy = dx * 0.5;
    const bE = [cx + dx, cy], bS = [cx, cy + dy], bW = [cx - dx, cy];
    const tN = [cx, cy - dy - h], tE = [cx + dx, cy - h], tS = [cx, cy + dy - h], tW = [cx - dx, cy - h];
    ctx.fillStyle = left; poly([bW, bS, tS, tW], 'rgba(0,0,0,.15)');
    ctx.fillStyle = right; poly([bS, bE, tE, tS], 'rgba(0,0,0,.15)');
    ctx.fillStyle = top; poly([tN, tE, tS, tW], 'rgba(0,0,0,.12)');
    return { x: cx, y: cy - h, dx, dy, tN, tE, tS, tW };
  }
  function flag(x, y, col) { ctx.strokeStyle = '#5A4632'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 15); ctx.stroke(); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, y - 15); ctx.lineTo(x + 11, y - 12); ctx.lineTo(x, y - 9); ctx.closePath(); ctx.fill(); }
  function lvlBadge(x, y, col, lvl) { if (lvl <= 1) return; ctx.fillStyle = '#fff'; ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, 7, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = col; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(lvl), x, y); }

  function drawMountain(cx, cy) {
    const t = isoBox(cx, cy, HW * 0.84, TH * 1.5, '#B2A698', '#8E8276', '#6F665B');
    ctx.fillStyle = TER.mountain.snow || '#EDE8E0'; poly([t.tN, [t.tN[0] + t.dx * 0.5, t.tN[1] + t.dy * 0.5], [t.x, t.y], [t.tN[0] - t.dx * 0.5, t.tN[1] + t.dy * 0.5]]);
  }
  function drawTreesIso(cx, cy, t) {
    const g = TER.forest; const n = clamp(t.trees, 1, 3); const spots = [[-9, 2], [9, 3], [0, -3]];
    for (let i = 0; i < n; i++) {
      const x = cx + spots[i][0], y = cy + spots[i][1];
      ctx.fillStyle = 'rgba(0,0,0,.14)'; ctx.beginPath(); ctx.ellipse(x, y + 7, 7, 3, 0, 0, 7); ctx.fill();
      ctx.fillStyle = g.trunk; ctx.fillRect(x - 1.5, y, 3, 8);
      ctx.fillStyle = g.tree; ctx.beginPath(); ctx.arc(x, y - 2, 7, 0, 7); ctx.arc(x - 4, y + 1, 5, 0, 7); ctx.arc(x + 4, y + 1, 5, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.beginPath(); ctx.arc(x - 2, y - 4, 3, 0, 7); ctx.fill();
    }
  }
  function drawGoldIso(cx, cy) { ctx.fillStyle = 'rgba(0,0,0,.14)'; ctx.beginPath(); ctx.ellipse(cx + HW * 0.5, cy - 1, 7, 3.5, 0, 0, 7); ctx.fill(); ctx.fillStyle = TER.gold || '#FFD23F'; ctx.strokeStyle = '#C98600'; ctx.lineWidth = 1; for (const o of [[-3, 0], [3, 1], [0, -3]]) { ctx.beginPath(); ctx.arc(cx + HW * 0.5 + o[0], cy - 3 + o[1], 3, 0, 7); ctx.fill(); ctx.stroke(); } }
  function drawCrownIso(cx, cy) { ctx.fillStyle = '#F6C64B'; ctx.strokeStyle = '#B8860B'; ctx.lineWidth = 1; const w = 15, h = 8, y = cy - 4; ctx.beginPath(); ctx.moveTo(cx - w / 2, y + h); ctx.lineTo(cx - w / 2, y); ctx.lineTo(cx - w / 4, y + h * 0.5); ctx.lineTo(cx, y - 3); ctx.lineTo(cx + w / 4, y + h * 0.5); ctx.lineTo(cx + w / 2, y); ctx.lineTo(cx + w / 2, y + h); ctx.closePath(); ctx.fill(); ctx.stroke(); }

  function drawBuilding(id, cx, cy, col, lvl, isBase) {
    ctx.fillStyle = 'rgba(0,0,0,.16)'; ctx.beginPath(); ctx.ellipse(cx, cy + 3, HW * 0.62, HH * 0.6, 0, 0, 7); ctx.fill(); // тень
    if (id === 'house') {
      const b = isoBox(cx, cy, HW * 0.62, TH * 0.95, '#8A5A2E', '#EBD6AE', '#CDB184');
      isoBox(cx, b.y, HW * 0.68, TH * 0.5, '#C4503C', '#A33E2E', '#8C3324'); // крыша-колпак
      flag(cx, b.y - TH * 0.5, col);
      ctx.fillStyle = '#6E4B2E'; ctx.fillRect(cx - 3, cy - TH * 0.55, 6, TH * 0.55); // дверь
      lvlBadge(cx + HW * 0.55, cy - TH * 0.95, col, lvl);
    } else if (id === 'farm') {
      ctx.fillStyle = '#7CB342'; const fd = dcornersAt(cx, cy, HW * 0.9, HH * 0.9); diamondPath(fd); ctx.fill(); // поле
      ctx.strokeStyle = '#5E9A33'; ctx.lineWidth = 1; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(cx + k * 6 - HW * 0.3, cy + k * 3); ctx.lineTo(cx + k * 6 + HW * 0.3, cy + k * 3); ctx.stroke(); }
      const b = isoBox(cx - HW * 0.26, cy - HH * 0.2, HW * 0.4, TH * 0.75, '#A33E2E', '#D8C49E', '#BBA37C'); // амбар
      isoBox(cx - HW * 0.26, b.y, HW * 0.44, TH * 0.4, '#C4503C', '#A33E2E', '#8C3324');
      isoBox(cx + HW * 0.44, cy + HH * 0.1, HW * 0.17, TH * 1.1, '#CBB089', '#B59A72', '#9C825C'); // силос
      lvlBadge(cx + HW * 0.6, cy - TH * 0.9, col, lvl);
    } else if (id === 'barracks') {
      const b = isoBox(cx, cy, HW * 0.64, TH * 0.9, '#9FA6AD', '#C2C8CE', '#868D94');
      for (const p of [b.tN, b.tE, b.tS, b.tW]) { ctx.fillStyle = '#7C848C'; ctx.fillRect(p[0] - 2.5, p[1] - 6, 5, 6); } // зубцы
      ctx.fillStyle = '#4C4039'; ctx.fillRect(cx - 5, cy - TH * 0.55, 10, TH * 0.45); // ворота
      flag(cx + HW * 0.45, b.y, col);
      lvlBadge(cx + HW * 0.6, cy - TH, col, lvl);
    } else if (id === 'tower') {
      const h = TH * (2.0 + 0.4 * (lvl - 1));
      const b = isoBox(cx, cy, HW * 0.34, h, '#B9BEC4', '#D2D6DB', '#969CA3');
      for (const p of [b.tN, b.tE, b.tS, b.tW]) { ctx.fillStyle = '#8C939A'; ctx.fillRect(p[0] - 2.5, p[1] - 6, 5, 6); }
      ctx.fillStyle = '#4C4039'; ctx.fillRect(cx - 3, cy - h * 0.55, 6, h * 0.32); // бойница
      flag(cx, b.y, col);
    } else if (id === 'mine') {
      isoBox(cx, cy, HW * 0.6, TH * 0.7, '#9C8B6F', '#B6A585', '#7E6F55'); // холм
      ctx.fillStyle = '#2B2622'; ctx.beginPath(); ctx.moveTo(cx - 6, cy); ctx.lineTo(cx - 6, cy - TH * 0.45); ctx.quadraticCurveTo(cx, cy - TH * 0.7, cx + 6, cy - TH * 0.45); ctx.lineTo(cx + 6, cy); ctx.closePath(); ctx.fill(); // штольня
      ctx.strokeStyle = '#6E4B2E'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(cx - 7, cy + 1); ctx.lineTo(cx - 7, cy - TH * 0.5); ctx.lineTo(cx + 7, cy - TH * 0.5); ctx.lineTo(cx + 7, cy + 1); ctx.stroke(); // крепь
      ctx.fillStyle = TER.gold || '#FFD23F'; ctx.strokeStyle = '#C98600'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx + HW * 0.4, cy - 1, 3.4, 0, 7); ctx.fill(); ctx.stroke();
      lvlBadge(cx + HW * 0.5, cy - TH * 0.8, col, lvl);
    }
    if (isBase) drawCrownIso(cx, cy - TH * 1.7);
  }

  function figure(x, y, col) {
    ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.beginPath(); ctx.ellipse(x, y, 5, 2.2, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#3B3B44'; ctx.fillRect(x - 2.6, y - 5, 2, 5); ctx.fillRect(x + 0.6, y - 5, 2, 5); // ноги
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - 3.2, y - 5); ctx.lineTo(x + 3.2, y - 5); ctx.lineTo(x + 2.4, y - 12); ctx.lineTo(x - 2.4, y - 12); ctx.closePath(); ctx.fill(); // тело
    ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 0.6; ctx.stroke();
    ctx.fillStyle = '#F0C9A0'; ctx.beginPath(); ctx.arc(x, y - 14, 3, 0, 7); ctx.fill(); // голова
  }
  function drawTroops(cx, cy, count, col) {
    const base = cy + HH * 0.4; const n = Math.min(count, 3); const spots = [[-7, 2], [7, 2], [0, -2]];
    for (let i = 0; i < n; i++) figure(cx + spots[i][0], base + spots[i][1], col);
    ctx.fillStyle = '#fff'; ctx.strokeStyle = col; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(cx + 11, base - 16, 8, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = col; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(count), cx + 11, base - 16);
  }
  function hexA(hex, a) { const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex); if (!m) return hex; return `rgba(${parseInt(m[1], 16)},${parseInt(m[2], 16)},${parseInt(m[3], 16)},${a})`; }

  /* ------------------------------------------------------------------ */
  /*  РЕНДЕР интерфейса (HTML)                                            */
  /* ------------------------------------------------------------------ */
  function ensureRoot() {
    if (root && document.body.contains(root)) return root;
    root = document.createElement('div'); root.id = 'strat';
    (document.getElementById('app') || document.body).appendChild(root);
    return root;
  }
  function close() {
    runToken++; G = null; if (rafId) { cancelAnimationFrame(rafId); rafId = 0; } cv = null; ctx = null;
    if (root) { root.classList.add('st-closing'); const r = root; setTimeout(() => { if (r && r.parentNode) r.parentNode.removeChild(r); if (root === r) root = null; }, 200); }
  }

  const setupState = { size: 'medium', nOpp: 1, raceId: (RACES[0] && RACES[0].id) || 'egypt', diff: 'medium' };

  function renderSetup() {
    const el = ensureRoot(); el.className = 'st-on'; if (rafId) { cancelAnimationFrame(rafId); rafId = 0; } cv = null;
    const st = store();
    const sizeBtns = Object.values(D.SIZES).map(s => `<button class="st-chip ${setupState.size === s.id ? 'sel' : ''}" data-act="size" data-v="${s.id}">${esc(s.name)}<small>${s.w}×${s.h}${s.biomes ? ' · биомы' : ''}</small></button>`).join('');
    const maxOpp = (D.SIZES[setupState.size] || {}).maxOpp || 3; if (setupState.nOpp > maxOpp) setupState.nOpp = maxOpp;
    let oppBtns = ''; for (let n = 1; n <= maxOpp; n++) oppBtns += `<button class="st-chip ${setupState.nOpp === n ? 'sel' : ''}" data-act="opp" data-v="${n}">${n}<small>соперник${n > 1 ? (n < 5 ? 'а' : 'ов') : ''}</small></button>`;
    const diffBtns = Object.values(D.DIFFS).map(d => `<button class="st-chip ${setupState.diff === d.id ? 'sel' : ''}" data-act="diff" data-v="${d.id}">${esc(d.name)}</button>`).join('');
    const raceCards = RACES.map(r => {
      const best = st.best[r.id] || 0;
      const stars = best ? Array.from({ length: 5 }, (_, i) => `<span class="st-star ${i < best ? 'on' : ''}">${ic('star', 11)}</span>`).join('') : '<small>нет рекорда</small>';
      return `<button class="st-race ${setupState.raceId === r.id ? 'sel' : ''}" data-act="race" data-v="${r.id}" style="--rc:${r.color}"><div class="st-crest">${crest(r, 46)}</div><div class="st-race-b"><b>${esc(r.name)}</b><span class="st-tag">${esc(r.tag)}</span><p>${esc(r.desc)}</p><div class="st-best">${stars}</div></div></button>`;
    }).join('');
    el.innerHTML = `<div class="st-scrim"></div><div class="st-sheet st-setup">
      <header class="st-top"><div class="st-ttl">${ic('castle', 22)}<b>Властелины слов</b></div><button class="st-x" data-act="close" aria-label="Закрыть">${ic('x', 20)}</button></header>
      <div class="st-scroll">
        <p class="st-lead">Карта-вид сверху, каждый раз новая: луга, реки, леса и горы. Руби лес ради древесины, строй базу, отвечай на слова ради ресурсов, заключай союзы и захвати карту.</p>
        <h3 class="st-h">Размер карты</h3><div class="st-row">${sizeBtns}</div>
        <h3 class="st-h">Соперники</h3><div class="st-row">${oppBtns}</div>
        <h3 class="st-h">Народ и его дар</h3><div class="st-races">${raceCards}</div>
        <h3 class="st-h">Сложность бота</h3><div class="st-row">${diffBtns}</div>
      </div>
      <div class="st-foot"><button class="st-go" data-act="start">${ic('sword', 20)} В бой!</button></div></div>`;
    el.onclick = e => {
      const b = e.target.closest('[data-act]'); if (!b) return; const act = b.dataset.act, v = b.dataset.v;
      if (act === 'close') return close();
      if (act === 'size') { setupState.size = v; sndF('tap'); return renderSetup(); }
      if (act === 'opp') { setupState.nOpp = +v; sndF('tap'); return renderSetup(); }
      if (act === 'race') { setupState.raceId = v; sndF('tap'); return renderSetup(); }
      if (act === 'diff') { setupState.diff = v; sndF('tap'); return renderSetup(); }
      if (act === 'start') { sndF('win'); newGame({ size: setupState.size, nOpp: setupState.nOpp, raceId: setupState.raceId, diff: setupState.diff }); enterGame(); }
    };
  }

  function enterGame() {
    const el = ensureRoot(); el.className = 'st-on';
    el.innerHTML = `<div class="st-game">
      <header class="st-top" id="st-head"></header>
      <div class="st-legend" id="st-legend"></div>
      <div class="st-stage"><canvas id="st-canvas"></canvas>
        <div class="st-zoom"><button class="st-zb" data-act="zin">+</button><button class="st-zb" data-act="zout">−</button><button class="st-zb" data-act="zfit">${ic('target', 16)}</button></div>
        <div class="st-think" id="st-think"></div></div>
      <div class="st-panel" id="st-panel"></div>
      <div class="st-endbar" id="st-end"></div></div>`;
    const canvas = el.querySelector('#st-canvas');
    setupCanvas(canvas);
    G.camInit = false;
    el.onclick = onGameClick;
    renderChrome();
    needDraw = true; if (!rafId) rafId = requestAnimationFrame(loop);
  }

  function onGameClick(e) {
    const b = e.target.closest('[data-act]'); if (!b) return; const act = b.dataset.act;
    if (act === 'zin') return zoomAt(cv.clientWidth / 2, cv.clientHeight / 2, 1.2);
    if (act === 'zout') return zoomAt(cv.clientWidth / 2, cv.clientHeight / 2, 0.83);
    if (act === 'zfit') return fitCamera();
    if (act === 'quit') return confirmQuit();
    if (act === 'help') return renderHelp();
    if (act === 'diplo') return renderDiplomacy();
    if (G.phase !== 'player' || G.busy) return;
    const t = G.selected != null ? G.grid.tiles[G.selected] : null;
    if (act === 'deselect') { G.selected = null; markDraw(); return renderChrome(); }
    if (act === 'harvest' && t) return doHarvest(t);
    if (act === 'chop' && t) return doChop(t);
    if (act === 'buildMenu' && t) return renderBuildMenu(t);
    if (act === 'trainMenu' && t) return renderTrainMenu(t);
    if (act === 'march' && t) return enterMarch(t);
    if (act === 'cancelMarch') { G.marchFrom = null; G.reach = null; markDraw(); return renderChrome(); }
    if (act === 'endturn') return endTurn();
  }

  function renderChrome() {
    const el = root; if (!el) return;
    const head = el.querySelector('#st-head'), leg = el.querySelector('#st-legend'), pan = el.querySelector('#st-panel'), end = el.querySelector('#st-end'), think = el.querySelector('#st-think');
    if (!head) return;
    const f = facOf(0), cap = popCap(0), used = popUsed(0);
    head.innerHTML = `<div class="st-res">
      <span class="st-r">${COINIC}<b>${f.gold}</b></span>
      <span class="st-r">${foodSVG(15)}<b>${f.food}</b></span>
      <span class="st-r">${woodSVG(15)}<b>${f.wood}</b></span>
      <span class="st-r">${ic('shield', 15)}<b>${used}/${cap}</b></span>
      <span class="st-r turn">Ход ${G.turn}</span></div>
      <div class="st-top-b"><button class="st-ib" data-act="diplo">${ic('flag', 18)}</button><button class="st-ib" data-act="help">${ic('book', 18)}</button><button class="st-ib" data-act="quit">${ic('x', 18)}</button></div>`;
    leg.innerHTML = G.factions.filter(x => x.alive).map(x => `<span class="st-lg"><i style="background:${x.color}"></i>${esc(x.name)} · ${ownedTiles(x.id).length}${x.id !== 0 && allied(0, x.id) ? ' ' + ic('check', 11) : ''}</span>`).join('');
    pan.innerHTML = panelHTML();
    const busy = G.phase !== 'player' || G.busy;
    end.innerHTML = `<button class="st-end" data-act="endturn" ${busy ? 'disabled' : ''}>${ic('check', 18)} Завершить ход</button>`;
    think.innerHTML = G.phase !== 'player' ? `<div class="st-thinking">${ic('bolt', 20)} Ход соперников…</div>` : '';
  }

  function panelHTML() {
    if (G.marchFrom != null) { const src = G.grid.tiles[G.marchFrom]; return `<div class="st-p-h">${ic('target', 16)} Выбери тайл для похода (${armyCount(src.army)} воинов). Зелёный — занять, красный — атаковать.</div><button class="st-btn soft" data-act="cancelMarch">Отмена</button>`; }
    if (G.selected == null) return `<div class="st-p-h st-hint">Коснись тайла. ${ic('castle', 14)} твоя столица. Руби лес ради ${woodSVG(13)} древесины — без неё не построить.</div>`;
    const t = G.grid.tiles[G.selected];
    const mine = t.owner === 0;
    const owner = t.owner >= 0 ? esc(facOf(t.owner).name) : 'Ничья земля';
    const biome = G.size.biomes && t.biome ? ' · ' + esc(t.biome.name) : '';
    const terr = t.terrain === 'forest' ? 'Лес' : t.terrain === 'water' ? 'Вода' : t.terrain === 'mountain' ? 'Горы' : 'Земля';
    const bld = t.bld ? `${esc(bldById(t.bld.id).name)} ур.${t.bld.lvl}` : '';
    const armyStr = UNITS.map(u => (t.army[u.id] ? `<span class="st-bl">${ic(u.icon, 13)}${t.army[u.id]}</span>` : '')).join('');
    let acts = '';
    if (G.busy) acts = '';
    else if (mine) {
      acts = '<div class="st-acts">';
      if (produces(t)) acts += t.harvested ? `<button class="st-btn soft" disabled>Собрано</button>` : `<button class="st-btn gold" data-act="harvest">${COINIC} Сбор дани</button>`;
      if (t.terrain === 'forest' && t.trees > 0) acts += `<button class="st-btn wood" data-act="chop">${woodSVG(16)} Рубить лес</button>`;
      if (buildableTerr(t)) acts += `<button class="st-btn" data-act="buildMenu">${ic('castle', 16)} ${t.bld ? 'Улучшить' : 'Строить'}</button>`;
      if (t.bld && t.bld.id === 'barracks') acts += `<button class="st-btn" data-act="trainMenu">${ic('sword', 16)} Нанять</button>`;
      if (armyCount(t.army)) acts += `<button class="st-btn" data-act="march">${ic('flag', 16)} Поход</button>`;
      acts += '</div>';
    } else {
      acts = '<div class="st-acts">';
      if (t.terrain === 'forest' && t.trees > 0 && frontier(t, 0)) acts += `<button class="st-btn wood" data-act="chop">${woodSVG(16)} Рубить лес</button>`;
      if (buildableTerr(t) && t.owner === -1 && frontier(t, 0) && !t.bld) acts += `<button class="st-btn" data-act="buildMenu">${ic('castle', 16)} Занять и строить</button>`;
      acts += `<button class="st-btn soft" data-act="deselect">Закрыть</button></div>`;
    }
    return `<div class="st-p-h"><b>${t.isBase ? 'Столица' : terr}${t.gold ? ' · жила' : ''}${biome}</b> · ${owner}</div>
      <div class="st-p-row">${bld ? `<span class="st-bl">${ic('castle', 13)}${esc(bld)}</span>` : ''}${t.terrain === 'forest' ? `<span class="st-bl">${woodSVG(13)}лес ${t.trees}</span>` : ''}${armyStr || (t.owner >= 0 ? '' : '')}</div>${acts}`;
  }

  function endTurn() {
    G.phase = 'bots'; G.selected = null; G.marchFrom = null; G.reach = null; markDraw(); renderChrome();
    const ep = G.epoch;
    setTimeout(() => {
      if (!G || G.epoch !== ep) return;
      runBots(); markDraw();
      if (checkEnd()) return;
      G.turn++; startPlayerTurn();
    }, 520);
  }

  /* ---------- вложенные листы ---------- */
  function subSheet(html) {
    const el = ensureRoot(); let sub = el.querySelector('.st-sub');
    if (!sub) { sub = document.createElement('div'); sub.className = 'st-sub'; el.appendChild(sub); }
    sub.innerHTML = `<div class="st-sub-scrim" data-sub="close"></div><div class="st-sub-card">${html}</div>`;
    return sub;
  }
  function closeSub() { const el = ensureRoot(); const sub = el.querySelector('.st-sub'); if (sub) sub.remove(); }

  function renderBuildMenu(t) {
    const f = facOf(0);
    const list = (t.bld ? [bldById(t.bld.id)] : BUILDINGS);
    const rows = list.map(b => {
      const lvl = t.bld && t.bld.id === b.id ? t.bld.lvl : 0;
      const maxed = lvl >= b.max, locked = b.req === 'gold' && !t.gold;
      const c = bldCost(f.race, b);
      const noWood = f.wood < c.wood;
      const dis = maxed || locked || !canPay(f, c);
      const cost = maxed ? 'макс' : locked ? 'нужна жила' : `${COINIC}${c.gold}${c.food ? ' ' + foodSVG(11) + c.food : ''} ${woodSVG(11)}${c.wood}`;
      return `<button class="st-opt ${dis ? 'dis' : ''} ${noWood && !maxed && !locked ? 'nowood' : ''}" data-build="${b.id}" ${dis ? 'disabled' : ''}>
        <span class="st-opt-i">${ic('castle', 20)}</span>
        <span class="st-opt-m"><b>${esc(b.name)}${lvl ? ' · ур.' + lvl : ''}</b><small>${esc(b.desc)}</small></span>
        <span class="st-opt-c">${cost}</span></button>`;
    }).join('');
    const sub = subSheet(`<div class="st-sub-h"><b>${t.bld ? 'Улучшение' : 'Строительство'}</b><button class="st-x sm" data-sub="close">${ic('x', 18)}</button></div>
      <p class="st-note">${woodSVG(13)} Для любой постройки нужна древесина. Мало — руби лес.</p>${rows}`);
    sub.onclick = e => { if (e.target.closest('[data-sub="close"]')) return closeSub(); const b = e.target.closest('[data-build]'); if (!b || b.disabled) return; doBuild(t, b.dataset.build); renderBuildMenu(t); };
  }

  function renderTrainMenu(t) {
    const f = facOf(0); const cap = popCap(0), used = popUsed(0);
    const rows = UNITS.map(u => {
      const c = unitCost(f.race, u), b = f.race.bonus;
      const mul = u.kind === 'inf' ? (b.infMul || 1) : u.kind === 'rng' ? (b.rngMul || 1) : (b.cavMul || 1);
      const eff = Math.round(u.str * mul * (b.atkMul || 1) * 10) / 10;
      const dis = used + u.pop > cap || !canPay(f, c);
      return `<button class="st-opt ${dis ? 'dis' : ''}" data-unit="${u.id}" ${dis ? 'disabled' : ''}>
        <span class="st-opt-i">${ic(u.icon, 20)}</span>
        <span class="st-opt-m"><b>${esc(u.name)}</b><small>сила ${eff} · ход ${u.move} · ${u.pop} насел.${u.pierce ? ' · сквозь стены' : ''}</small></span>
        <span class="st-opt-c">${COINIC}${c.gold} ${foodSVG(11)}${c.food}</span></button>`;
    }).join('');
    const sub = subSheet(`<div class="st-sub-h"><b>Казарма · население ${used}/${cap}</b><button class="st-x sm" data-sub="close">${ic('x', 18)}</button></div>${rows}`);
    sub.onclick = e => { if (e.target.closest('[data-sub="close"]')) return closeSub(); const b = e.target.closest('[data-unit]'); if (!b || b.disabled) return; doTrain(t, b.dataset.unit); renderTrainMenu(t); };
  }

  function relMeter(v) { const pct = (v + 100) / 2; const col = v >= ALLY ? 'var(--green-ink,#30a14e)' : v <= -40 ? 'var(--red-ink,#e5383b)' : 'var(--gold-ink,#B87D0A)'; return `<div class="st-rel"><i style="width:${pct}%;background:${col}"></i></div>`; }
  function renderDiplomacy() {
    const rows = G.factions.filter(f => f.id !== 0 && f.alive).map(f => {
      const v = rel(0, f.id); const label = v >= ALLY ? 'союзник' : v <= -40 ? 'враг' : 'нейтралитет';
      return `<div class="st-diprow" style="--rc:${f.color}"><div class="st-dip-top"><span class="st-dot" style="background:${f.color}"></span><b>${esc(f.name)}</b><small>${esc(f.race.tag)}</small></div>${relMeter(v)}<div class="st-dip-bot"><small>${label} · ${v > 0 ? '+' : ''}${v}</small>${v >= ALLY ? `<span class="st-ally">${ic('check', 13)} союз</span>` : `<button class="st-btn sm" data-diplo="${f.id}">${ic('flag', 14)} Союз (слово)</button>`}</div></div>`;
    }).join('');
    const sub = subSheet(`<div class="st-sub-h"><b>Дипломатия</b><button class="st-x sm" data-sub="close">${ic('x', 18)}</button></div><p class="st-note">Верный ответ укрепляет союз (порог ${ALLY}), ошибка роняет отношения. Союзники не нападают.</p>${rows || '<p class="st-note">Соперников не осталось.</p>'}`);
    sub.onclick = e => { if (e.target.closest('[data-sub="close"]')) return closeSub(); const b = e.target.closest('[data-diplo]'); if (!b) return; doDiplomacy(+b.dataset.diplo); };
  }

  function renderHelp() {
    const sub = subSheet(`<div class="st-sub-h"><b>Как играть</b><button class="st-x sm" data-sub="close">${ic('x', 18)}</button></div><div class="st-help">
      <p><b>Цель.</b> Уничтожить всех соперников или занять всю карту.</p>
      <p><b>Карта.</b> Вид сверху: ${'зелёные'} луга, синие реки, леса, горы (непроходимы) и биомы на большой карте. Таскай пальцем — двигать, щипок — масштаб.</p>
      <p><b>Древесина.</b> ${woodSVG(13)} Руби лес («Рубить лес», ответ на слово). Без древесины НЕЛЬЗЯ построить ни одно здание.</p>
      <p><b>Ресурсы.</b> ${COINIC} золото и ${foodSVG(13)} еда — жми «Сбор дани» и верно отвечай на слово.</p>
      <p><b>Стройки.</b> Усадьба (население), ферма (еда), казарма (найм, старт уже стоит), башня (оборона), шахта (золото, на жиле). Строй на своей или соседней открытой земле — соседний тайл занимается.</p>
      <p><b>Армия.</b> Нанимай в казарме и веди «Походом»: зелёные тайлы — занять, красные — атаковать (бой по сумме сил, башня усиливает оборону).</p>
      <p><b>Дипломатия.</b> Союз через слово: верно — отношения вверх, ошибка — вниз. Боты дружат и воюют и между собой.</p>
      <p><b>Звёзды.</b> Чем быстрее победа и выше сложность — тем больше звёзд и монет.</p></div>`);
    sub.onclick = e => { if (e.target.closest('[data-sub="close"]')) closeSub(); };
  }

  function confirmQuit() {
    const sub = subSheet(`<div class="st-sub-h"><b>Покинуть битву?</b></div><p class="st-note">Текущая партия не сохранится.</p><button class="st-btn" data-q="stay">Остаться</button><button class="st-btn soft" data-q="leave">Выйти в меню</button>`);
    sub.onclick = e => { if (e.target.closest('[data-q="stay"]')) return closeSub(); if (e.target.closest('[data-q="leave"]')) { closeSub(); if (rafId) { cancelAnimationFrame(rafId); rafId = 0; } cv = null; G = null; renderSetup(); } };
  }

  function renderResult() {
    const win = G.over === 'win'; endGame(win);
    const stars = win ? computeStars() : 0, coins = win ? computeCoins(stars) : 0;
    if (win && coins) addCoinsF(coins);
    sndF(win ? 'win' : 'wrong');
    if (rafId) { cancelAnimationFrame(rafId); rafId = 0; } cv = null;
    const starRow = Array.from({ length: 5 }, (_, i) => `<span class="st-rstar ${i < stars ? 'on' : ''}">${ic('star', 30)}</span>`).join('');
    const el = ensureRoot(); el.className = 'st-on';
    el.innerHTML = `<div class="st-scrim"></div><div class="st-sheet st-result ${win ? 'win' : 'lose'}">
      <div class="st-res-ic">${win ? ic('castle', 56) : ic('shield', 56)}</div>
      <h2>${win ? 'Победа!' : 'Поражение'}</h2>
      <p class="st-note">${win ? `Карта покорена за ${G.turn} ходов.` : 'Твои земли захвачены. Попробуй иначе.'}</p>
      ${win ? `<div class="st-rstars">${starRow}</div>` : ''}
      ${win && coins ? `<div class="st-reward">${COINIC}<b>+${coins}</b> монет</div>` : ''}
      <button class="st-go" data-act="retry">${ic('swap', 18)} Новая партия</button>
      <button class="st-btn soft" data-act="close">Выйти</button></div>`;
    el.onclick = e => { const b = e.target.closest('[data-act]'); if (!b) return; if (b.dataset.act === 'retry') { G = null; renderSetup(); } if (b.dataset.act === 'close') close(); };
  }

  /* ------------------------------------------------------------------ */
  /*  Стили                                                               */
  /* ------------------------------------------------------------------ */
  addCSSf(`
#strat{position:fixed;inset:0;z-index:140;display:none;font-family:var(--display,inherit)}
#strat.st-on{display:block}
#strat.st-closing{opacity:0;transition:opacity .2s ease}
#strat .st-scrim{position:absolute;inset:0;background:rgba(8,10,16,.6);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}
.st-sheet{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(560px,94%);max-height:92vh;display:flex;flex-direction:column;background:var(--surface,#fff);color:var(--fg,#111);border-radius:24px;box-shadow:0 20px 60px rgba(0,0,0,.4);overflow:hidden;animation:st-pop .3s cubic-bezier(.2,.9,.25,1)}
@keyframes st-pop{from{transform:translate(-50%,-46%) scale(.96);opacity:0}to{transform:translate(-50%,-50%) scale(1);opacity:1}}
.st-top{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:12px 14px;border-bottom:1px solid var(--sep,#eee)}
.st-ttl{display:flex;align-items:center;gap:8px;font-weight:800;font-size:17px}
.st-x{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:rgba(127,127,127,.14);color:var(--fg,#111);border:0}
.st-x.sm{width:30px;height:30px}
.st-scroll{overflow-y:auto;padding:14px 16px;-webkit-overflow-scrolling:touch}
.st-lead,.st-note{color:var(--fg-2,#777);font-size:13px;line-height:1.45;margin:0 0 6px}
.st-note svg{vertical-align:-2px}
.st-h{font-size:13px;color:var(--fg-2,#777);font-weight:700;margin:16px 0 8px}
.st-row{display:flex;flex-wrap:wrap;gap:8px}
.st-chip{flex:1;min-width:86px;display:flex;flex-direction:column;align-items:center;gap:2px;padding:10px 8px;border-radius:14px;background:var(--sheet-surface,rgba(127,127,127,.09));color:var(--fg,#111);border:2px solid transparent;font-weight:700;font-size:14px;transition:.15s}
.st-chip small{font-weight:500;font-size:11px;color:var(--fg-2,#888)}
.st-chip.sel{border-color:var(--accent,#2E6BE6);background:var(--surface,#fff)}
.st-chip:active{transform:scale(.97)}
.st-races{display:flex;flex-direction:column;gap:8px}
.st-race{display:flex;gap:12px;align-items:flex-start;text-align:left;padding:11px 12px;border-radius:16px;background:var(--sheet-surface,rgba(127,127,127,.08));color:var(--fg,#111);border:2px solid transparent;transition:.15s}
.st-race.sel{border-color:var(--rc,#2E6BE6);background:var(--surface,#fff);box-shadow:0 4px 16px rgba(0,0,0,.08)}
.st-race:active{transform:scale(.99)}
.st-crest{flex:none}.st-race-b{min-width:0}.st-race-b b{font-size:16px}
.st-tag{display:block;font-size:12.5px;font-weight:700;color:var(--rc,#B87D0A);margin:1px 0 4px}
.st-race-b p{margin:0;font-size:12.5px;color:var(--fg-2,#777);line-height:1.35}
.st-best{display:flex;align-items:center;gap:2px;margin-top:5px;color:var(--gold-ink,#B87D0A)}
.st-best small{color:var(--fg-2,#aaa);font-size:11px}
.st-star{opacity:.28}.st-star.on{opacity:1}
.st-foot{padding:12px 16px calc(12px + env(safe-area-inset-bottom,0px));border-top:1px solid var(--sep,#eee)}
.st-go{width:100%;display:flex;align-items:center;justify-content:center;gap:8px;min-height:52px;border-radius:15px;background:var(--accent,#2E6BE6);color:#fff;font-size:17px;font-weight:800;border:0}
.st-go:active{transform:scale(.98)}
.st-game{position:absolute;inset:0;display:flex;flex-direction:column;background:var(--bg,#AEDFF0);color:var(--fg,#111)}
.st-game .st-top{background:var(--surface,#fff);padding:calc(8px + env(safe-area-inset-top,0px)) 12px 8px}
.st-res{display:flex;align-items:center;gap:9px;flex-wrap:wrap}
.st-r{display:inline-flex;align-items:center;gap:4px;font-weight:800;font-size:14.5px}
.st-r svg,.st-r .coin,.st-r .ic{width:16px;height:16px}
.st-r.turn{margin-left:auto;font-size:13px;color:var(--fg-2,#888);font-weight:700}
.st-top-b{display:flex;gap:6px}
.st-ib{width:36px;height:36px;border-radius:12px;display:grid;place-items:center;background:var(--sheet-surface,rgba(127,127,127,.12));color:var(--fg,#111);border:0}
.st-ib:active{transform:scale(.94)}
.st-legend{display:flex;gap:10px;overflow-x:auto;padding:7px 12px;background:var(--surface,#fff);border-bottom:1px solid var(--sep,#eee);white-space:nowrap}
.st-lg{display:inline-flex;align-items:center;gap:4px;font-size:12px;font-weight:700;color:var(--fg-2,#666)}
.st-lg i{width:10px;height:10px;border-radius:3px;display:inline-block}
.st-stage{position:relative;flex:1;min-height:0;overflow:hidden;background:#AEDFF0}
#st-canvas{width:100%;height:100%;display:block;touch-action:none}
.st-zoom{position:absolute;right:10px;bottom:10px;display:flex;flex-direction:column;gap:6px}
.st-zb{width:38px;height:38px;border-radius:11px;background:rgba(255,255,255,.92);color:#222;font-size:20px;font-weight:800;border:0;box-shadow:0 2px 8px rgba(0,0,0,.2);display:grid;place-items:center}
.st-zb:active{transform:scale(.94)}
.st-think{position:absolute;inset:0;display:grid;place-items:center;pointer-events:none}
.st-thinking{display:flex;align-items:center;gap:8px;background:var(--surface,#fff);color:var(--fg,#111);padding:12px 18px;border-radius:16px;box-shadow:0 10px 30px rgba(0,0,0,.25);font-weight:700;animation:st-pop .25s}
.st-panel{background:var(--surface,#fff);border-top:1px solid var(--sep,#eee);padding:10px 14px;min-height:54px}
.st-p-h{font-size:14px;font-weight:700;margin-bottom:7px}
.st-p-h.st-hint{color:var(--fg-2,#888);font-weight:500}
.st-p-h svg{vertical-align:-2px}
.st-p-row{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:9px;font-size:13px;min-height:2px}
.st-bl{display:inline-flex;align-items:center;gap:3px;font-weight:700;background:var(--sheet-surface,rgba(127,127,127,.1));padding:2px 7px;border-radius:9px;font-size:12.5px}
.st-acts{display:flex;gap:7px;flex-wrap:wrap}
.st-btn{flex:1;min-width:96px;display:flex;align-items:center;justify-content:center;gap:5px;min-height:46px;border-radius:13px;background:var(--sheet-surface,rgba(127,127,127,.12));color:var(--fg,#111);font-weight:700;font-size:14px;border:0;transition:.12s}
.st-btn:active{transform:scale(.97)}
.st-btn.gold{background:var(--gold-ink,#B87D0A);color:#fff}
.st-btn.wood{background:#8A5A2E;color:#fff}
.st-btn.soft{background:transparent;color:var(--fg-2,#888)}
.st-btn.sm{min-height:38px;min-width:0;padding:0 12px;font-size:13px;flex:none}
.st-btn[disabled]{opacity:.45}
.st-endbar{padding:10px 14px calc(10px + env(safe-area-inset-bottom,0px));background:var(--surface,#fff)}
.st-end{width:100%;display:flex;align-items:center;justify-content:center;gap:7px;min-height:50px;border-radius:14px;background:var(--accent,#2E6BE6);color:#fff;font-weight:800;font-size:16px;border:0}
.st-end:active{transform:scale(.98)}.st-end[disabled]{opacity:.5}
.st-sub{position:absolute;inset:0;z-index:5}
.st-sub-scrim{position:absolute;inset:0;background:rgba(8,10,16,.4)}
.st-sub-card{position:absolute;left:50%;bottom:0;transform:translateX(-50%);width:min(560px,100%);max-height:84vh;overflow-y:auto;background:var(--surface,#fff);color:var(--fg,#111);border-radius:22px 22px 0 0;padding:14px 16px calc(16px + env(safe-area-inset-bottom,0px));box-shadow:0 -12px 40px rgba(0,0,0,.3);animation:st-up .28s cubic-bezier(.2,.9,.25,1)}
@keyframes st-up{from{transform:translate(-50%,100%)}to{transform:translate(-50%,0)}}
.st-sub-h{display:flex;align-items:center;justify-content:space-between;font-size:16px;font-weight:800;margin-bottom:10px}
.st-opt{display:flex;align-items:center;gap:11px;width:100%;text-align:left;padding:11px 12px;border-radius:14px;background:var(--sheet-surface,rgba(127,127,127,.08));color:var(--fg,#111);border:0;margin-bottom:8px}
.st-opt:active{transform:scale(.99)}.st-opt.dis{opacity:.5}
.st-opt.nowood{box-shadow:0 0 0 1.5px #8A5A2E inset}
.st-opt-i{flex:none;width:34px;height:34px;border-radius:10px;display:grid;place-items:center;background:var(--surface,#fff);color:var(--accent,#2E6BE6)}
.st-opt-m{flex:1;min-width:0}.st-opt-m b{font-size:14.5px}.st-opt-m small{display:block;font-size:12px;color:var(--fg-2,#888)}
.st-opt-c{flex:none;display:inline-flex;align-items:center;gap:2px;font-weight:800;font-size:12.5px;color:var(--gold-ink,#B87D0A)}
.st-opt-c svg,.st-opt-c .coin{width:12px;height:12px;vertical-align:-1px}
.st-diprow{padding:11px 12px;border-radius:14px;background:var(--sheet-surface,rgba(127,127,127,.08));margin-bottom:9px}
.st-dip-top{display:flex;align-items:center;gap:7px;font-weight:700}
.st-dip-top small{color:var(--fg-2,#888);font-weight:500;margin-left:auto;font-size:11.5px}
.st-dot{width:11px;height:11px;border-radius:50%}
.st-rel{height:8px;border-radius:5px;background:rgba(127,127,127,.18);overflow:hidden;margin:8px 0}
.st-rel i{display:block;height:100%;transition:width .3s}
.st-dip-bot{display:flex;align-items:center;justify-content:space-between;gap:8px}
.st-dip-bot small{color:var(--fg-2,#888)}
.st-ally{display:inline-flex;align-items:center;gap:3px;color:var(--green-ink,#30a14e);font-weight:700;font-size:13px}
.st-help p{font-size:13px;line-height:1.5;margin:0 0 9px;color:var(--fg-2,#555)}
.st-help p svg{vertical-align:-2px}.st-help b{color:var(--fg,#111)}
.st-result{text-align:center;padding:26px 22px calc(22px + env(safe-area-inset-bottom,0px));align-items:center}
.st-res-ic{color:var(--accent,#2E6BE6);margin-bottom:6px}
.st-result.lose .st-res-ic{color:var(--red-ink,#e5383b)}
.st-result h2{font-size:26px;margin:0 0 4px}
.st-rstars{display:flex;gap:4px;margin:10px 0}
.st-rstar{color:var(--gold-ink,#B87D0A);opacity:.25;transition:.3s}.st-rstar.on{opacity:1;animation:st-pop .4s}
.st-reward{display:inline-flex;align-items:center;gap:6px;font-size:20px;font-weight:800;color:var(--gold-ink,#B87D0A);margin:6px 0 16px}
.st-reward .coin{width:22px;height:22px}
.st-result .st-go{margin-bottom:8px}
`);

  /* ------------------------------------------------------------------ */
  /*  Точка входа                                                         */
  /* ------------------------------------------------------------------ */
  function open() {
    if (!RACES.length || !D.SIZES) { toastF('<span>Данные стратегии не загружены</span>'); return; }
    if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    G = null; cv = null; runToken++;
    ensureRoot(); renderSetup();
  }

  window.Strategy = { open };
  try {
    if (window.__STRAT_TEST) window.Strategy.debug = { newGame, state: () => G, runBots, startPlayerTurn, doBuild, doChop, doHarvest, doTrain, enterMarch, resolveMove, resolveBattle, checkEnd, tileAt, neighbors, ownedTiles, popCap, popUsed, bfsFrom, LAND, buildableTerr, armyCount, moveRange };
  } catch (e) { /* */ }
})();

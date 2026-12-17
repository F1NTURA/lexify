/* =====================================================================
   Lexify — Стратегия «Властелины слов».
   Пошаговая RTS-лайт в духе Reign of Nether: расы, базы, экономика,
   армия, захват регионов, дипломатия и боты. Весь доход и дипломатия
   завязаны на словесные вызовы (WordTask) — отвечаешь верно → ресурсы
   и союзы. Самодостаточный оверлей: window.Strategy.open().
   Данные/баланс — src/packs/strat_data.js (window.STRAT_DATA).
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

  /* словесный вызов: при отсутствии примитива не блокируем игру (успех) */
  function wtask(opts) {
    try { if (window.WordTask && WordTask.ask) { WordTask.ask(opts); return; } } catch (e) { /* */ }
    if (opts && opts.onDone) setTimeout(() => opts.onDone(true, null), 10);
  }

  /* сохранение рекордов */
  function store() {
    const s = getS();
    if (!s) return { best: {}, games: 0, wins: 0 };
    s.ext = s.ext || {}; s.ext.strat = s.ext.strat || {};
    const st = s.ext.strat; st.best = st.best || {}; st.games = st.games || 0; st.wins = st.wins || 0;
    return st;
  }

  /* ------------------------------------------------------------------ */
  /*  Иконки построек (мелкие inline-SVG, без эмодзи)                     */
  /* ------------------------------------------------------------------ */
  const BPATH = {
    farm: '<path d="M4 21c0-5 3-8 8-8M20 21c0-5-3-8-8-8M12 13V5M12 5c-2 0-3-1-3-3 2 0 3 1 3 3M12 5c2 0 3-1 3-3-2 0-3 1-3 3"/>',
    mine: '<path d="M3 11 9 5m0 0 4 4m-4-4 2.5-2.5a3 3 0 0 1 4 4L13 9m-2 2 7 7-2 2-7-7"/>',
    barracks: '<path d="M4 20V9l3 2V7l3 2V5l2-1.5L14 5v4l3-2v4l3-2v11Z"/><path d="M10 20v-4h4v4"/>',
    tower: '<path d="M6 21V8l3-2V3h2v3h2V3h2v3l3 2v13M6 21h12"/>',
    house: '<path d="M4 11 12 4l8 7M6 10v10h12V10"/>',
  };
  const bIcon = (id, s) => `<svg width="${s || 18}" height="${s || 18}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${BPATH[id] || ''}</svg>`;

  /* герб расы: щит с полосами */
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
  /*  Генерация карты                                                     */
  /* ------------------------------------------------------------------ */
  function genPoints(n) {
    const cols = Math.max(2, Math.round(Math.sqrt(n * 1.25)));
    const rows = Math.ceil(n / cols);
    const cells = [];
    const m = 13, span = 100 - m * 2;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) cells.push({ r, c });
    shuffle(cells);
    const pts = [];
    for (let i = 0; i < n && i < cells.length; i++) {
      const { r, c } = cells[i];
      const x = m + (c + 0.5 + (Math.random() - 0.5) * 0.7) * (span / cols);
      const y = m + (r + 0.5 + (Math.random() - 0.5) * 0.7) * (span / rows);
      pts.push({ x: clamp(x, m, 100 - m), y: clamp(y, m, 100 - m) });
    }
    return pts;
  }

  function connect(pts) {
    const n = pts.length;
    const dist = (a, b) => Math.hypot(pts[a].x - pts[b].x, pts[a].y - pts[b].y);
    const edges = [];
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) edges.push([i, j, dist(i, j)]);
    edges.sort((a, b) => a[2] - b[2]);
    const adj = Array.from({ length: n }, () => new Set());
    const deg = Array(n).fill(0);
    const parent = Array.from({ length: n }, (_, i) => i);
    const find = x => { while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; } return x; };
    const uni = (a, b) => { a = find(a); b = find(b); if (a !== b) { parent[a] = b; return true; } return false; };
    const near = edges.length ? edges[Math.min(edges.length - 1, Math.floor(edges.length * 0.26))][2] : 0;
    for (const [i, j, d] of edges) {
      if (adj[i].has(j)) continue;
      const merged = uni(i, j);
      if (merged || (deg[i] < 3 && deg[j] < 3 && d <= near)) { adj[i].add(j); adj[j].add(i); deg[i]++; deg[j]++; }
    }
    for (let i = 0; i < n; i++) {
      if (deg[i] >= 2) continue;
      for (const [a, b] of edges) {
        if (a !== i && b !== i) continue;
        const o = a === i ? b : a;
        if (!adj[i].has(o)) { adj[i].add(o); adj[o].add(i); deg[i]++; deg[o]++; if (deg[i] >= 2) break; }
      }
    }
    return adj.map(s => [...s]);
  }

  function farthest(pts, k, avoid) {
    const ok = pts.map((_, i) => i).filter(i => !avoid || !avoid.has(i));
    if (!ok.length) return [];
    const cx = ok.reduce((s, i) => s + pts[i].x, 0) / ok.length;
    const cy = ok.reduce((s, i) => s + pts[i].y, 0) / ok.length;
    const dd = (a, b) => Math.hypot(pts[a].x - pts[b].x, pts[a].y - pts[b].y);
    const chosen = [ok.reduce((bi, i) => (Math.hypot(pts[i].x - cx, pts[i].y - cy) > Math.hypot(pts[bi].x - cx, pts[bi].y - cy) ? i : bi), ok[0])];
    while (chosen.length < k) {
      let best = -1, bd = -1;
      for (const i of ok) { if (chosen.includes(i)) continue; const md = Math.min.apply(null, chosen.map(c => dd(i, c))); if (md > bd) { bd = md; best = i; } }
      if (best < 0) break; chosen.push(best);
    }
    return chosen;
  }

  /* ------------------------------------------------------------------ */
  /*  Состояние игры                                                      */
  /* ------------------------------------------------------------------ */
  let root = null;   // корневой DOM-оверлей
  let G = null;      // текущая партия
  let runToken = 0;  // защита отложенных колбэков от повторного open()

  const RACES = D.RACES || [];
  const UNITS = D.UNITS || [];
  const BUILDINGS = D.BUILDINGS || [];
  const bldById = id => BUILDINGS.find(b => b.id === id);
  const BASE_YIELD = D.BASE_YIELD || { base: { gold: 8, food: 8, pop: 6 }, plain: { gold: 3, food: 3, pop: 0 } };
  const ALLY = D.ALLY_THRESH != null ? D.ALLY_THRESH : 60;

  const relKey = (i, j) => i < j ? i + '_' + j : j + '_' + i;
  const rel = (i, j) => i === j ? 100 : (G.rel[relKey(i, j)] || 0);
  const setRel = (i, j, v) => { if (i !== j) G.rel[relKey(i, j)] = clamp(Math.round(v), -100, 100); };
  const addRel = (i, j, d) => setRel(i, j, rel(i, j) + d);
  const allied = (i, j) => i === j ? true : rel(i, j) >= ALLY;
  const facOf = id => G.factions[id];
  const ownedRegions = fid => G.regions.filter(r => r.owner === fid);
  const aliveEnemies = () => G.factions.filter(f => f.id !== 0 && f.alive).length;

  function newGame(cfg) {
    const size = D.SIZES[cfg.size] || D.SIZES.medium;
    const diff = D.DIFFS[cfg.diff] || D.DIFFS.medium;
    const nOpp = clamp(cfg.nOpp || 1, 1, size.maxOpp);
    const nFac = nOpp + 1;

    const pts = genPoints(size.regions);
    const adj = connect(pts);
    const bases = farthest(pts, nFac);
    const avoid = new Set(bases);
    const golds = farthest(pts, size.golds, avoid);

    const regions = pts.map((p, i) => ({
      id: i, x: p.x, y: p.y, gold: golds.includes(i), owner: -1, base: false,
      bld: {}, army: { inf: 0, rng: 0, cav: 0 }, harvested: false,
    }));

    // расы: игрок — выбранная; боты — разные
    const playerRace = RACES.find(r => r.id === cfg.raceId) || RACES[0];
    const otherRaces = shuffle(RACES.filter(r => r.id !== playerRace.id).slice());
    const palette = (D.FACTION_COLORS || ['#C0352B', '#3E7CB1', '#2EA06B', '#8A6A3B']).filter(c => c !== playerRace.color);
    shuffle(palette);

    const factions = [];
    for (let f = 0; f < nFac; f++) {
      const isP = f === 0;
      const race = isP ? playerRace : (otherRaces[(f - 1) % otherRaces.length] || RACES[0]);
      factions.push({
        id: f, isPlayer: isP, race, name: isP ? 'Ты' : (botName(f) + ' · ' + race.name),
        color: isP ? playerRace.color : (palette[(f - 1) % palette.length] || '#888'),
        gold: 90, food: 70, alive: true, builds: 0,
      });
      const br = regions[bases[f]];
      br.owner = f; br.base = true; br.army = { inf: 3, rng: 0, cav: 0 };
      if (br.gold) br.bld.mine = 1; // базовая жила сразу разработана
    }

    // нейтральные «варвары» — лёгкий гарнизон, чтобы расширение требовало войск
    for (const r of regions) if (r.owner === -1) {
      const s = 1 + rnd(2); r.army.inf = s;
      if (r.gold && Math.random() < 0.5) r.army.inf += 1;
    }

    // отношения
    const relMap = {};
    for (let i = 0; i < nFac; i++) for (let j = i + 1; j < nFac; j++) {
      relMap[relKey(i, j)] = (i === 0 || j === 0) ? 0 : (rnd(40) - 15);
    }

    G = {
      cfg, size, diff, nOpp, regions, adj, factions, rel: relMap,
      turn: 1, phase: 'player', selected: null, moveFrom: null, busy: false,
      over: null, startTime: Date.now(), epoch: ++runToken,
    };
    refreshAlive();
  }

  const BOTNAMES = ['Орда', 'Легион', 'Клан', 'Держава', 'Союз', 'Империя'];
  function botName(f) { return BOTNAMES[(f - 1) % BOTNAMES.length]; }

  /* ---------- экономика ---------- */
  function regionYield(r) {
    const fac = r.owner >= 0 ? facOf(r.owner) : null;
    const b = fac ? fac.race.bonus : {};
    let gold = 0, food = 0;
    if (r.base) { gold += BASE_YIELD.base.gold; food += BASE_YIELD.base.food; }
    else { gold += BASE_YIELD.plain.gold; food += BASE_YIELD.plain.food; }
    const mine = bldById('mine'), farm = bldById('farm');
    if (r.bld.mine) gold += mine.gold * r.bld.mine;
    if (r.bld.farm) food += farm.food * r.bld.farm;
    gold = Math.round(gold * (b.goldMul || 1));
    food = Math.round(food * (b.foodMul || 1));
    return { gold, food };
  }

  function popCap(fid) {
    let cap = 0;
    for (const r of ownedRegions(fid)) {
      if (r.base) cap += BASE_YIELD.base.pop;
      cap += (r.bld.house || 0) * bldById('house').pop;
      cap += (r.bld.barracks || 0) * bldById('barracks').pop;
    }
    return cap;
  }
  function popUsed(fid) {
    let p = 0;
    for (const r of ownedRegions(fid)) for (const u of UNITS) p += (r.army[u.id] || 0) * u.pop;
    return p;
  }
  const armyCount = a => (a.inf || 0) + (a.rng || 0) + (a.cav || 0);

  function bldCost(race, b) { const m = (race && race.bonus.buildMul) || 1; return { gold: Math.round((b.cost.gold || 0) * m), food: Math.round((b.cost.food || 0) * m) }; }
  function unitCost(race, u) { const m = (race && race.bonus.unitMul) || 1; return { gold: Math.round(u.cost.gold * m), food: Math.round(u.cost.food * m) }; }
  const canPay = (fac, c) => fac.gold >= c.gold && fac.food >= c.food;
  const pay = (fac, c) => { fac.gold -= c.gold; fac.food -= c.food; };

  /* ---------- бой ---------- */
  function armyPower(army, fac, attacking) {
    const b = fac ? fac.race.bonus : {};
    let p = 0, pierce = 0;
    for (const u of UNITS) {
      const c = army[u.id] || 0; if (!c) continue;
      let mul = 1;
      if (u.kind === 'inf') mul *= b.infMul || 1;
      if (u.kind === 'rng') mul *= b.rngMul || 1;
      if (u.kind === 'cav') mul *= b.cavMul || 1;
      const v = c * u.str * mul;
      p += v; pierce += v * (u.pierce || 0);
    }
    p *= attacking ? (b.atkMul || 1) : (b.defMul || 1);
    return { p, pierce };
  }
  function towerDef(r) {
    const tl = r.bld.tower || 0; if (!tl) return 0;
    const fac = r.owner >= 0 ? facOf(r.owner) : null;
    const tm = (fac && fac.race.bonus.towerMul) || 1;
    return tl * bldById('tower').def * tm;
  }
  function scaleArmy(a, f) {
    const o = { inf: Math.round((a.inf || 0) * f), rng: Math.round((a.rng || 0) * f), cav: Math.round((a.cav || 0) * f) };
    if (armyCount(o) === 0 && armyCount(a) > 0 && f > 0) { // победитель не исчезает полностью
      const k = (a.cav ? 'cav' : a.inf ? 'inf' : 'rng'); o[k] = 1;
    }
    return o;
  }
  // возвращает {win, atk, def}
  function resolveBattle(src, dst, srcFid) {
    const atkFac = facOf(srcFid);
    const defFac = dst.owner >= 0 ? facOf(dst.owner) : null;
    const A = armyPower(src.army, atkFac, true);
    const Dp = armyPower(dst.army, defFac, false);
    const defTotal = Dp.p + Math.max(0, towerDef(dst) - A.pierce);
    const a = A.p * (0.9 + Math.random() * 0.2);
    const d = defTotal * (0.9 + Math.random() * 0.2);
    if (defFac && srcFid !== dst.owner) { addRel(srcFid, dst.owner, -28); } // атака портит отношения
    if (a > d) {
      const lossFrac = clamp((d / (a + d)) * 0.95, 0, 0.85);
      const survivors = scaleArmy(src.army, 1 - lossFrac);
      src.army = { inf: 0, rng: 0, cav: 0 };
      dst.army = { inf: 0, rng: 0, cav: 0 };
      capture(dst, srcFid, survivors);
      return { win: true, atk: Math.round(a), def: Math.round(d) };
    }
    const lossFrac = clamp((a / (a + d)) * 0.8, 0, 0.9);
    dst.army = scaleArmy(dst.army, 1 - lossFrac);
    src.army = { inf: 0, rng: 0, cav: 0 };
    return { win: false, atk: Math.round(a), def: Math.round(d) };
  }
  function capture(r, fid, army) {
    r.owner = fid; r.army = army || { inf: 0, rng: 0, cav: 0 }; r.harvested = false;
    if (r.base) r.base = false; // захваченная база перестаёт быть базой
    refreshAlive();
  }
  function refreshAlive() {
    for (const f of G.factions) { if (f.id === 0 && !f.isPlayer) continue; f.alive = ownedRegions(f.id).length > 0; }
  }
  function moveOrAttack(src, dst, fid) {
    if (dst.owner === fid) { // своё — объединить
      for (const u of UNITS) dst.army[u.id] = (dst.army[u.id] || 0) + (src.army[u.id] || 0);
      src.army = { inf: 0, rng: 0, cav: 0 };
      return { merge: true };
    }
    if (dst.owner === -1 && armyCount(dst.army) === 0) { // пустой нейтрал — просто занять
      capture(dst, fid, Object.assign({}, src.army)); src.army = { inf: 0, rng: 0, cav: 0 };
      return { win: true, atk: 0, def: 0, free: true };
    }
    return resolveBattle(src, dst, fid);
  }

  /* ------------------------------------------------------------------ */
  /*  Ход игрока: действия                                                */
  /* ------------------------------------------------------------------ */
  function startPlayerTurn() {
    for (const r of G.regions) r.harvested = false;
    G.phase = 'player'; G.moveFrom = null; G.busy = false;
    render();
  }

  function doBuild(r, bid) {
    const b = bldById(bid); if (!b) return;
    const fac = facOf(0);
    if (b.req === 'gold' && !r.gold) { toastF('<span>Шахту ставят только на золотой жиле</span>'); return; }
    const lvl = r.bld[bid] || 0;
    if (lvl >= b.max) { toastF('<span>Уже максимальный уровень</span>'); return; }
    const c = bldCost(fac.race, b);
    if (!canPay(fac, c)) { toastF('<span>Не хватает ресурсов</span>'); sndF('wrong'); return; }
    pay(fac, c); r.bld[bid] = lvl + 1; sndF('tap'); vibF(8);
    toastF(`${bIcon(bid, 16)}<span>${esc(b.name)} ${lvl + 1 > 1 ? '→ ур.' + (lvl + 1) : 'построена'}</span>`);
    render();
  }

  function doTrain(r, uid) {
    const u = UNITS.find(x => x.id === uid); if (!u) return;
    const fac = facOf(0);
    if (!(r.bld.barracks)) { toastF('<span>Нужна казарма</span>'); return; }
    if (popUsed(0) + u.pop > popCap(0)) { toastF('<span>Предел населения — построй усадьбу</span>'); sndF('wrong'); return; }
    const c = unitCost(fac.race, u);
    if (!canPay(fac, c)) { toastF('<span>Не хватает ресурсов</span>'); sndF('wrong'); return; }
    pay(fac, c); r.army[uid] = (r.army[uid] || 0) + 1; sndF('tap'); vibF(8);
    render();
  }

  // добыча ресурсов — словесный вызов
  function doHarvest(r) {
    if (r.harvested || G.busy) return;
    const y = regionYield(r);
    G.busy = true;
    wtask({
      lang: mainLang(), type: 'mix', difficulty: clamp(1 + (G.diff.wt || 1), 1, 4),
      title: 'Сбор дани · ' + (r.base ? 'столица' : r.gold ? 'рудник' : 'регион'),
      reward: `+${y.gold} золота · +${y.food} еды`,
      onDone: ok => {
        G.busy = false; const fac = facOf(0);
        if (ok) { fac.gold += y.gold; fac.food += y.food; sndF('right'); toastF(`${COINIC}<span>+${y.gold} золота · +${y.food} еды</span>`); }
        else { const g = Math.round(y.gold * 0.3), f = Math.round(y.food * 0.3); fac.gold += g; fac.food += f; toastF(`<span>Урожай скуден: +${g}/${f}</span>`); }
        r.harvested = true; render();
      },
    });
  }

  function doMoveTo(dst) {
    const src = G.regions[G.moveFrom];
    if (!dst || !src || armyCount(src.army) === 0) { G.moveFrom = null; render(); return; }
    if (!G.adj[src.id].includes(dst.id)) { toastF('<span>Только в соседний регион</span>'); return; }
    const tgtOwner = dst.owner;
    const res = moveOrAttack(src, dst, 0);
    G.moveFrom = null; G.selected = dst.id;
    if (res.merge) { sndF('tap'); }
    else if (res.win) { sndF('win'); vibF(18); toastF(`${ic('flag', 16)}<span>Регион захвачен!${res.free ? '' : ' ' + res.atk + ' против ' + res.def}</span>`); }
    else { sndF('wrong'); vibF([20, 30, 20]); toastF(`${ic('shield', 16)}<span>Штурм отбит · ${res.atk} против ${res.def}</span>`); }
    if (checkEnd()) return;
    render();
  }

  // дипломатия: предложить союз — словесный вызов
  function doDiplomacy(fid) {
    if (G.busy) return;
    const f = facOf(fid);
    if (!f || !f.alive) return;
    if (allied(0, fid)) { toastF('<span>Союз уже заключён</span>'); return; }
    G.busy = true;
    wtask({
      lang: mainLang(), type: 'mix', difficulty: clamp(1 + (G.diff.wt || 1), 1, 4),
      title: 'Переговоры · ' + esc(f.name),
      reward: 'Верно — союз крепнет, ошибка — отношения падают',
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
  function botFrontier(r, fid) { // соседние регионы не свои и не союзные
    return G.adj[r.id].map(i => G.regions[i]).filter(o => o.owner !== fid && !(o.owner >= 0 && allied(fid, o.owner)));
  }

  function runBots() {
    for (const f of G.factions) {
      if (f.id === 0 || !f.alive) continue;
      const diff = G.diff, race = f.race, b = race.bonus;
      // доход
      let gold = 6, food = 6;
      for (const r of ownedRegions(f.id)) { const y = regionYield(r); gold += y.gold; food += y.food; }
      f.gold += Math.round(gold * diff.eco); f.food += Math.round(food * diff.eco);

      let budget = diff.builds;
      // постройки
      for (const r of ownedRegions(f.id)) {
        if (budget <= 0) break;
        const front = botFrontier(r, f.id).length > 0;
        let order;
        if (r.gold && !r.bld.mine) order = ['mine'];
        else if (front) order = ['tower', 'barracks', 'house'];
        else order = ['barracks', 'farm', 'house', 'mine'];
        for (const bid of order) {
          if (budget <= 0) break;
          const bd = bldById(bid); if (!bd) continue;
          if (bd.req === 'gold' && !r.gold) continue;
          const lvl = r.bld[bid] || 0; if (lvl >= bd.max) continue;
          const c = bldCost(race, bd);
          if (canPay(f, c)) { pay(f, c); r.bld[bid] = lvl + 1; budget--; break; }
        }
      }
      // найм
      const barracks = ownedRegions(f.id).filter(r => r.bld.barracks);
      let trainBudget = diff.builds;
      while (trainBudget > 0 && barracks.length && popUsed(f.id) < popCap(f.id)) {
        const r = barracks[rnd(barracks.length)];
        // предпочтения по расе
        let uid = 'inf';
        if (b.cavMul && f.gold > 70 && Math.random() < 0.5) uid = 'cav';
        else if (b.rngMul && Math.random() < 0.5) uid = 'rng';
        else uid = pick(['inf', 'inf', 'rng', 'cav']);
        const u = UNITS.find(x => x.id === uid);
        const c = unitCost(race, u);
        if (popUsed(f.id) + u.pop > popCap(f.id) || !canPay(f, c)) { trainBudget--; continue; }
        pay(f, c); r.army[uid] = (r.army[uid] || 0) + 1; trainBudget--;
      }
      // атака
      const threshold = 1.7 - diff.aggr; // чем агрессивнее, тем меньше нужен перевес
      for (const r of ownedRegions(f.id)) {
        if (armyCount(r.army) === 0) continue;
        const targets = botFrontier(r, f.id);
        if (!targets.length) continue;
        const myP = armyPower(r.army, f, true).p;
        // цель: самая слабая / ценная
        targets.sort((a, c) => {
          const pa = armyPower(a.army, a.owner >= 0 ? facOf(a.owner) : null, false).p + towerDef(a) - (a.gold ? 5 : 0);
          const pc = armyPower(c.army, c.owner >= 0 ? facOf(c.owner) : null, false).p + towerDef(c) - (c.gold ? 5 : 0);
          return pa - pc;
        });
        const dst = targets[0];
        const dP = armyPower(dst.army, dst.owner >= 0 ? facOf(dst.owner) : null, false).p + towerDef(dst) + 1;
        if (myP >= dP * threshold) {
          const res = moveOrAttack(r, dst, f.id);
          if (res.win && dst.owner === 0) {/* отбор у игрока */ }
        }
      }
      // дипломатия ботов: дрейф + союзы/вражда между собой и к игроку
      for (const o of G.factions) {
        if (o.id === f.id || !o.alive) continue;
        if (o.id > f.id && o.id !== 0) { // пара ботов — считаем один раз
          const border = ownedRegions(f.id).some(r => G.adj[r.id].some(i => G.regions[i].owner === o.id));
          if (border) addRel(f.id, o.id, -(1 + Math.round(diff.aggr * 2)));
          else addRel(f.id, o.id, +1);
          if (Math.random() < 0.12) addRel(f.id, o.id, rnd(2) ? 18 : -18); // спонтанные сдвиги
        }
      }
      // медленное восстановление отношений с игроком, если нет вражды рядом
      if (Math.random() < 0.3) {
        const border = ownedRegions(f.id).some(r => G.adj[r.id].some(i => G.regions[i].owner === 0));
        addRel(0, f.id, border ? -1 : +2);
      }
    }
    refreshAlive();
  }

  /* ------------------------------------------------------------------ */
  /*  Проверка конца игры / звёзды / награда                              */
  /* ------------------------------------------------------------------ */
  function checkEnd() {
    refreshAlive();
    const mine = ownedRegions(0).length;
    if (mine === 0) { G.over = 'lose'; renderResult(); return true; }
    if (aliveEnemies() === 0) { G.over = 'win'; renderResult(); return true; }
    return false;
  }

  function computeStars() {
    const par = G.size.par;
    const ratio = par / Math.max(G.turn, 1);
    let base = ratio * 2.1 + (G.diff.star || 0);
    return clamp(Math.round(base), 1, 5);
  }
  function computeCoins(stars) {
    const base = G.size.coin * (G.diff.coin || 1) * (0.55 + stars * 0.11);
    return Math.round(base);
  }

  function endGame(win) {
    const st = store(); st.games++;
    if (win) {
      st.wins++;
      const stars = computeStars();
      const rid = G.cfg.raceId;
      st.best[rid] = Math.max(st.best[rid] || 0, stars);
    }
    markF('p');
  }

  /* ------------------------------------------------------------------ */
  /*  РЕНДЕР                                                              */
  /* ------------------------------------------------------------------ */
  function ensureRoot() {
    if (root && document.body.contains(root)) return root;
    root = document.createElement('div'); root.id = 'strat';
    (document.getElementById('app') || document.body).appendChild(root);
    return root;
  }

  function close() {
    runToken++; G = null;
    if (root) { root.classList.add('st-closing'); const r = root; setTimeout(() => { if (r && r.parentNode) r.parentNode.removeChild(r); if (root === r) root = null; }, 200); }
  }

  /* ---------- экран настройки ---------- */
  const setupState = { size: 'medium', nOpp: 1, raceId: (RACES[0] && RACES[0].id) || 'egypt', diff: 'medium' };

  function renderSetup() {
    const el = ensureRoot(); el.className = 'st-on';
    const st = store();
    const sizeBtns = Object.values(D.SIZES).map(s =>
      `<button class="st-chip ${setupState.size === s.id ? 'sel' : ''}" data-act="size" data-v="${s.id}">${esc(s.name)}<small>${s.regions} регионов</small></button>`).join('');
    const maxOpp = (D.SIZES[setupState.size] || {}).maxOpp || 3;
    if (setupState.nOpp > maxOpp) setupState.nOpp = maxOpp;
    let oppBtns = '';
    for (let n = 1; n <= maxOpp; n++) oppBtns += `<button class="st-chip ${setupState.nOpp === n ? 'sel' : ''}" data-act="opp" data-v="${n}">${n}<small>соперник${n > 1 ? (n < 5 ? 'а' : 'ов') : ''}</small></button>`;
    const diffBtns = Object.values(D.DIFFS).map(d =>
      `<button class="st-chip ${setupState.diff === d.id ? 'sel' : ''}" data-act="diff" data-v="${d.id}">${esc(d.name)}</button>`).join('');
    const raceCards = RACES.map(r => {
      const best = st.best[r.id] || 0;
      const stars = best ? Array.from({ length: 5 }, (_, i) => `<span class="st-star ${i < best ? 'on' : ''}">${ic('star', 11)}</span>`).join('') : '<small>нет рекорда</small>';
      return `<button class="st-race ${setupState.raceId === r.id ? 'sel' : ''}" data-act="race" data-v="${r.id}" style="--rc:${r.color}">
        <div class="st-crest">${crest(r, 46)}</div>
        <div class="st-race-b"><b>${esc(r.name)}</b><span class="st-tag">${esc(r.tag)}</span><p>${esc(r.desc)}</p><div class="st-best">${stars}</div></div></button>`;
    }).join('');

    el.innerHTML = `<div class="st-scrim"></div><div class="st-sheet st-setup">
      <header class="st-top"><div class="st-ttl">${ic('castle', 22)}<b>Властелины слов</b></div>
        <button class="st-x" data-act="close" aria-label="Закрыть">${ic('x', 20)}</button></header>
      <div class="st-scroll">
        <p class="st-lead">Пошаговая стратегия: строй базу, отвечай на слова ради ресурсов, заключай союзы и захвати карту.</p>
        <h3 class="st-h">Размер карты</h3><div class="st-row">${sizeBtns}</div>
        <h3 class="st-h">Соперники</h3><div class="st-row">${oppBtns}</div>
        <h3 class="st-h">Народ и его дар</h3><div class="st-races">${raceCards}</div>
        <h3 class="st-h">Сложность бота</h3><div class="st-row">${diffBtns}</div>
      </div>
      <div class="st-foot"><button class="st-go" data-act="start">${ic('sword', 20)} В бой!</button></div>
    </div>`;
    bindSetup(el);
  }

  function bindSetup(el) {
    el.onclick = e => {
      const btn = e.target.closest('[data-act]'); if (!btn) return;
      const act = btn.dataset.act, v = btn.dataset.v;
      if (act === 'close') return close();
      if (act === 'size') { setupState.size = v; sndF('tap'); return renderSetup(); }
      if (act === 'opp') { setupState.nOpp = +v; sndF('tap'); return renderSetup(); }
      if (act === 'race') { setupState.raceId = v; sndF('tap'); return renderSetup(); }
      if (act === 'diff') { setupState.diff = v; sndF('tap'); return renderSetup(); }
      if (act === 'start') { sndF('win'); newGame({ size: setupState.size, nOpp: setupState.nOpp, raceId: setupState.raceId, diff: setupState.diff }); startPlayerTurn(); }
    };
  }

  /* ---------- игровой экран ---------- */
  function regionNode(r) {
    const col = r.owner >= 0 ? facOf(r.owner).color : (D.NEUTRAL || '#9AA0A8');
    const sel = G.selected === r.id;
    const moveTarget = G.moveFrom != null && G.adj[G.moveFrom].includes(r.id);
    const cnt = armyCount(r.army);
    const dots = Object.keys(r.bld).filter(k => r.bld[k]).slice(0, 4)
      .map((k, i) => `<circle cx="${r.x - 3 + i * 2}" cy="${r.y + 4.4}" r="0.9" fill="#fff" opacity=".9"/>`).join('');
    return `<g class="st-node ${sel ? 'sel' : ''} ${moveTarget ? 'tgt' : ''}" data-r="${r.id}">
      <circle class="st-hit" cx="${r.x}" cy="${r.y}" r="7.5" fill="transparent"/>
      ${r.base ? `<circle cx="${r.x}" cy="${r.y}" r="6.3" fill="none" stroke="${col}" stroke-width="0.7" opacity=".55"/>` : ''}
      <circle class="st-disc" cx="${r.x}" cy="${r.y}" r="5" fill="${col}"/>
      ${r.gold ? `<circle cx="${r.x + 3.2}" cy="${r.y - 3.2}" r="1.7" fill="#FFD23F" stroke="#C98600" stroke-width=".5"/>` : ''}
      ${r.base ? `<path d="M${r.x - 2.3} ${r.y + 1.6}V${r.y - 1.4}l1.2 .8v-.8l1.1 .8v-.8l.8-.6.8 .6v.8l1.1-.8v.8l1.2-.8v3Z" fill="#fff" opacity=".92"/>`
        : cnt ? `<text x="${r.x}" y="${r.y + 1.6}" class="st-cnt" text-anchor="middle">${cnt}</text>` : ''}
      ${!r.base && cnt ? '' : dots}
      ${cnt && !r.base ? dots : ''}
    </g>`;
  }

  function mapSVG() {
    const edges = [];
    const seen = new Set();
    for (let i = 0; i < G.adj.length; i++) for (const j of G.adj[i]) {
      const k = relKey(i, j); if (seen.has(k)) continue; seen.add(k);
      const a = G.regions[i], b = G.regions[j];
      edges.push(`<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="st-edge"/>`);
    }
    return `<svg class="st-map" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet">
      <g>${edges.join('')}</g>${G.regions.map(regionNode).join('')}</svg>`;
  }

  function resBar() {
    const f = facOf(0);
    const cap = popCap(0), used = popUsed(0);
    return `<div class="st-res">
      <span class="st-r gold">${COINIC}<b>${f.gold}</b></span>
      <span class="st-r food">${ic('gift', 15)}<b>${f.food}</b></span>
      <span class="st-r pop">${ic('shield', 15)}<b>${used}/${cap}</b></span>
      <span class="st-r turn">Ход ${G.turn}</span></div>`;
  }

  function panel() {
    if (G.moveFrom != null) {
      const src = G.regions[G.moveFrom];
      return `<div class="st-panel"><div class="st-p-h">${ic('target', 16)} Выбери соседний регион для похода (${armyCount(src.army)} воинов)</div>
        <button class="st-btn soft" data-act="cancelMove">Отмена</button></div>`;
    }
    if (G.selected == null) {
      return `<div class="st-panel"><div class="st-p-h st-hint">Коснись региона. ${ic('castle', 14)} твоя столица — собирай дань и строй войско.</div></div>`;
    }
    const r = G.regions[G.selected];
    const mine = r.owner === 0;
    const ownerName = r.owner >= 0 ? esc(facOf(r.owner).name) : 'Нейтральный';
    const blds = BUILDINGS.map(b => { const l = r.bld[b.id] || 0; return l ? `<span class="st-bl">${bIcon(b.id, 13)}${l}</span>` : ''; }).join('');
    const armyStr = UNITS.map(u => (r.army[u.id] ? `<span class="st-bl">${ic(u.icon, 13)}${r.army[u.id]}</span>` : '')).join('') || '<small>пусто</small>';
    let acts = '';
    if (mine) {
      acts = `<div class="st-acts">
        ${!r.harvested ? `<button class="st-btn gold" data-act="harvest">${COINIC} Сбор дани</button>` : `<button class="st-btn soft" disabled>Собрано</button>`}
        <button class="st-btn" data-act="buildMenu">${bIcon('house', 16)} Строить</button>
        ${r.bld.barracks ? `<button class="st-btn" data-act="trainMenu">${ic('sword', 16)} Нанять</button>` : ''}
        ${armyCount(r.army) ? `<button class="st-btn" data-act="move">${ic('flag', 16)} Поход</button>` : ''}
      </div>`;
    } else {
      acts = `<div class="st-acts"><button class="st-btn soft" data-act="deselect">Закрыть</button></div>`;
    }
    return `<div class="st-panel">
      <div class="st-p-h"><b>${r.base ? 'Столица' : r.gold ? 'Золотая жила' : 'Регион'} #${r.id + 1}</b> · ${ownerName}</div>
      <div class="st-p-row">${blds || '<small>нет построек</small>'} <span class="st-sep"></span> ${armyStr}</div>
      ${acts}</div>`;
  }

  function render() {
    if (!G) return;
    const el = ensureRoot(); el.className = 'st-on';
    const busy = G.phase !== 'player' || G.busy;
    el.innerHTML = `<div class="st-game ${busy ? 'busy' : ''}">
      <header class="st-top">
        ${resBar()}
        <div class="st-top-b">
          <button class="st-ib" data-act="diplo" aria-label="Дипломатия">${ic('flag', 18)}</button>
          <button class="st-ib" data-act="help" aria-label="Правила">${ic('book', 18)}</button>
          <button class="st-ib" data-act="quit" aria-label="Выйти">${ic('x', 18)}</button>
        </div>
      </header>
      <div class="st-legend">${G.factions.filter(f => f.alive).map(f => `<span class="st-lg"><i style="background:${f.color}"></i>${esc(f.name)} · ${ownedRegions(f.id).length}${f.id !== 0 ? (allied(0, f.id) ? ' ' + ic('check', 11) : '') : ''}</span>`).join('')}</div>
      <div class="st-stage">${mapSVG()}</div>
      ${panel()}
      <div class="st-endbar"><button class="st-end" data-act="endturn" ${busy ? 'disabled' : ''}>${ic('check', 18)} Завершить ход</button></div>
      ${G.phase !== 'player' ? `<div class="st-thinking">${ic('bolt', 20)} Ход соперников…</div>` : ''}
    </div>`;
    bindGame(el);
  }

  function bindGame(el) {
    el.onclick = e => {
      const node = e.target.closest('[data-r]');
      if (node && G.phase === 'player' && !G.busy) {
        const r = G.regions[+node.dataset.r];
        if (!r) return;
        if (G.moveFrom != null) { doMoveTo(r); return; }
        G.selected = r.id; sndF('tap'); render(); return;
      }
      const btn = e.target.closest('[data-act]'); if (!btn) return;
      const act = btn.dataset.act;
      if (act === 'quit') return confirmQuit();
      if (act === 'help') return renderHelp();
      if (act === 'diplo') return renderDiplomacy();
      if (G.phase !== 'player' || G.busy) return;
      const r = G.selected != null ? G.regions[G.selected] : null;
      if (act === 'deselect') { G.selected = null; return render(); }
      if (act === 'harvest' && r) return doHarvest(r);
      if (act === 'buildMenu' && r) return renderBuildMenu(r);
      if (act === 'trainMenu' && r) return renderTrainMenu(r);
      if (act === 'move' && r) { G.moveFrom = r.id; sndF('tap'); return render(); }
      if (act === 'cancelMove') { G.moveFrom = null; return render(); }
      if (act === 'endturn') return endTurn();
    };
  }

  function endTurn() {
    G.phase = 'bots'; G.selected = null; G.moveFrom = null; render();
    const ep = G.epoch;
    setTimeout(() => {
      if (!G || G.epoch !== ep) return;
      runBots();
      if (checkEnd()) return;
      G.turn++;
      startPlayerTurn();
    }, 480);
  }

  /* ---------- вложенные листы (строить / нанять / дипломатия / помощь) ---------- */
  function subSheet(html) {
    const el = ensureRoot();
    let sub = el.querySelector('.st-sub');
    if (!sub) { sub = document.createElement('div'); sub.className = 'st-sub'; el.appendChild(sub); }
    sub.innerHTML = `<div class="st-sub-scrim" data-sub="close"></div><div class="st-sub-card">${html}</div>`;
    return sub;
  }
  function closeSub() { const el = ensureRoot(); const sub = el.querySelector('.st-sub'); if (sub) sub.remove(); }

  function renderBuildMenu(r) {
    const fac = facOf(0);
    const rows = BUILDINGS.map(b => {
      const l = r.bld[b.id] || 0, maxed = l >= b.max, locked = b.req === 'gold' && !r.gold;
      const c = bldCost(fac.race, b);
      const dis = maxed || locked || !canPay(fac, c);
      return `<button class="st-opt ${dis ? 'dis' : ''}" data-build="${b.id}" ${dis ? 'disabled' : ''}>
        <span class="st-opt-i">${bIcon(b.id, 20)}</span>
        <span class="st-opt-m"><b>${esc(b.name)}${l ? ' · ур.' + l : ''}</b><small>${esc(b.desc)}</small></span>
        <span class="st-opt-c">${maxed ? 'макс' : locked ? 'нужна жила' : `${COINIC}${c.gold}${c.food ? ' ' + ic('gift', 11) + c.food : ''}`}</span></button>`;
    }).join('');
    const sub = subSheet(`<div class="st-sub-h"><b>Строительство</b><button class="st-x sm" data-sub="close">${ic('x', 18)}</button></div>${rows}`);
    sub.onclick = e => {
      if (e.target.closest('[data-sub="close"]')) return closeSub();
      const b = e.target.closest('[data-build]'); if (!b || b.disabled) return;
      doBuild(r, b.dataset.build); renderBuildMenu(r);
    };
  }

  function renderTrainMenu(r) {
    const fac = facOf(0);
    const cap = popCap(0), used = popUsed(0);
    const rows = UNITS.map(u => {
      const c = unitCost(fac.race, u);
      const b = fac.race.bonus;
      let mul = u.kind === 'inf' ? (b.infMul || 1) : u.kind === 'rng' ? (b.rngMul || 1) : (b.cavMul || 1);
      const eff = Math.round(u.str * mul * (b.atkMul || 1) * 10) / 10;
      const dis = used + u.pop > cap || !canPay(fac, c);
      return `<button class="st-opt ${dis ? 'dis' : ''}" data-unit="${u.id}" ${dis ? 'disabled' : ''}>
        <span class="st-opt-i">${ic(u.icon, 20)}</span>
        <span class="st-opt-m"><b>${esc(u.name)}</b><small>сила ${eff} · ${u.pop} насел.${u.pierce ? ' · бьёт сквозь стены' : ''}</small></span>
        <span class="st-opt-c">${COINIC}${c.gold} ${ic('gift', 11)}${c.food}</span></button>`;
    }).join('');
    const sub = subSheet(`<div class="st-sub-h"><b>Казарма · население ${used}/${cap}</b><button class="st-x sm" data-sub="close">${ic('x', 18)}</button></div>${rows}`);
    sub.onclick = e => {
      if (e.target.closest('[data-sub="close"]')) return closeSub();
      const b = e.target.closest('[data-unit]'); if (!b || b.disabled) return;
      doTrain(r, b.dataset.unit); renderTrainMenu(r);
    };
  }

  function relMeter(v) {
    const pct = (v + 100) / 2; // 0..100
    const col = v >= ALLY ? 'var(--green-ink,#30a14e)' : v <= -40 ? 'var(--red-ink,#e5383b)' : 'var(--gold-ink,#B87D0A)';
    return `<div class="st-rel"><i style="width:${pct}%;background:${col}"></i></div>`;
  }
  function renderDiplomacy() {
    const rows = G.factions.filter(f => f.id !== 0 && f.alive).map(f => {
      const v = rel(0, f.id);
      const label = v >= ALLY ? 'союзник' : v <= -40 ? 'враг' : 'нейтралитет';
      return `<div class="st-diprow" style="--rc:${f.color}">
        <div class="st-dip-top"><span class="st-dot" style="background:${f.color}"></span><b>${esc(f.name)}</b><small>${f.race.tag}</small></div>
        ${relMeter(v)}
        <div class="st-dip-bot"><small>${label} · ${v > 0 ? '+' : ''}${v}</small>
          ${v >= ALLY ? `<span class="st-ally">${ic('check', 13)} союз</span>` : `<button class="st-btn sm" data-diplo="${f.id}">${ic('flag', 14)} Союз (слово)</button>`}</div></div>`;
    }).join('');
    const sub = subSheet(`<div class="st-sub-h"><b>Дипломатия</b><button class="st-x sm" data-sub="close">${ic('x', 18)}</button></div>
      <p class="st-note">Верный ответ укрепляет союз (порог ${ALLY}), ошибка роняет отношения. Союзники не нападают.</p>${rows || '<p class="st-note">Соперников не осталось.</p>'}`);
    sub.onclick = e => {
      if (e.target.closest('[data-sub="close"]')) return closeSub();
      const b = e.target.closest('[data-diplo]'); if (!b) return;
      doDiplomacy(+b.dataset.diplo);
    };
  }

  function renderHelp() {
    const sub = subSheet(`<div class="st-sub-h"><b>Как играть</b><button class="st-x sm" data-sub="close">${ic('x', 18)}</button></div>
      <div class="st-help">
        <p><b>Цель.</b> Уничтожить всех соперников или занять всю карту.</p>
        <p><b>Ресурсы.</b> ${COINIC} золото и ${ic('gift', 13)} еда. Жми «Сбор дани» в своих регионах и <b>верно отвечай на слово</b> — так приходит доход. Ошибка — лишь треть урожая.</p>
        <p><b>Стройки.</b> Шахта (золото, только на жиле), ферма (еда), казарма (найм войск, +население), башня (оборона), усадьба (+население).</p>
        <p><b>Армия.</b> Нанимай в казарме, веди «Походом» в соседний регион: пустой — займёшь, с врагом — бой по сумме сил (башня добавляет оборону, лучники бьют сквозь стены).</p>
        <p><b>Дипломатия.</b> Предложи союз — ответь на слово. Верно — отношения растут до союза, ошибка — падают. Боты тоже дружат и воюют между собой.</p>
        <p><b>Звёзды.</b> Чем быстрее победа и выше сложность — тем больше звёзд и монет.</p>
      </div>`);
    sub.onclick = e => { if (e.target.closest('[data-sub="close"]')) closeSub(); };
  }

  function confirmQuit() {
    const sub = subSheet(`<div class="st-sub-h"><b>Покинуть битву?</b></div>
      <p class="st-note">Текущая партия не сохранится.</p>
      <button class="st-btn" data-q="stay">Остаться</button>
      <button class="st-btn soft" data-q="leave">Выйти в меню</button>`);
    sub.onclick = e => {
      if (e.target.closest('[data-q="stay"]')) return closeSub();
      if (e.target.closest('[data-q="leave"]')) { closeSub(); G = null; renderSetup(); }
    };
  }

  /* ---------- экран итога ---------- */
  function renderResult() {
    const win = G.over === 'win';
    endGame(win);
    const stars = win ? computeStars() : 0;
    const coins = win ? computeCoins(stars) : 0;
    if (win && coins) addCoinsF(coins);
    sndF(win ? 'win' : 'wrong');
    const starRow = Array.from({ length: 5 }, (_, i) => `<span class="st-rstar ${i < stars ? 'on' : ''}">${ic('star', 30)}</span>`).join('');
    const el = ensureRoot(); el.className = 'st-on';
    el.innerHTML = `<div class="st-scrim"></div><div class="st-sheet st-result ${win ? 'win' : 'lose'}">
      <div class="st-res-ic">${win ? ic('castle', 56) : ic('shield', 56)}</div>
      <h2>${win ? 'Победа!' : 'Поражение'}</h2>
      <p class="st-note">${win ? `Карта покорена за ${G.turn} ходов.` : 'Твои земли захвачены. Попробуй иначе.'}</p>
      ${win ? `<div class="st-rstars">${starRow}</div>` : ''}
      ${win && coins ? `<div class="st-reward">${COINIC}<b>+${coins}</b> монет</div>` : ''}
      <button class="st-go" data-act="retry">${ic('swap', 18)} Новая партия</button>
      <button class="st-btn soft" data-act="close">Выйти</button>
    </div>`;
    el.onclick = e => {
      const b = e.target.closest('[data-act]'); if (!b) return;
      if (b.dataset.act === 'retry') { G = null; renderSetup(); }
      if (b.dataset.act === 'close') close();
    };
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
.st-lead,.st-note{color:var(--fg-2,#777);font-size:13.5px;line-height:1.4;margin:0 0 6px}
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
.st-crest{flex:none}
.st-race-b{min-width:0}
.st-race-b b{font-size:16px}
.st-tag{display:block;font-size:12.5px;font-weight:700;color:var(--rc,#B87D0A);margin:1px 0 4px}
.st-race-b p{margin:0;font-size:12.5px;color:var(--fg-2,#777);line-height:1.35}
.st-best{display:flex;align-items:center;gap:2px;margin-top:5px;color:var(--gold-ink,#B87D0A)}
.st-best small{color:var(--fg-2,#aaa);font-size:11px}
.st-star{opacity:.28}.st-star.on{opacity:1}
.st-foot{padding:12px 16px calc(12px + env(safe-area-inset-bottom,0px));border-top:1px solid var(--sep,#eee)}
.st-go{width:100%;display:flex;align-items:center;justify-content:center;gap:8px;min-height:52px;border-radius:15px;background:var(--accent,#2E6BE6);color:#fff;font-size:17px;font-weight:800;border:0}
.st-go:active{transform:scale(.98)}
/* игровой экран */
.st-game{position:absolute;inset:0;display:flex;flex-direction:column;background:var(--bg,#f2f2f7);color:var(--fg,#111)}
.st-game.busy{pointer-events:none}
.st-game .st-top{background:var(--surface,#fff);padding:calc(8px + env(safe-area-inset-top,0px)) 12px 8px}
.st-res{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.st-r{display:inline-flex;align-items:center;gap:4px;font-weight:800;font-size:15px}
.st-r .coin,.st-r .ic{width:16px;height:16px}
.st-r.turn{margin-left:auto;font-size:13px;color:var(--fg-2,#888);font-weight:700}
.st-top-b{display:flex;gap:6px}
.st-ib{width:36px;height:36px;border-radius:12px;display:grid;place-items:center;background:var(--sheet-surface,rgba(127,127,127,.12));color:var(--fg,#111);border:0}
.st-ib:active{transform:scale(.94)}
.st-legend{display:flex;gap:10px;overflow-x:auto;padding:7px 12px;background:var(--surface,#fff);border-bottom:1px solid var(--sep,#eee);white-space:nowrap}
.st-lg{display:inline-flex;align-items:center;gap:4px;font-size:12px;font-weight:700;color:var(--fg-2,#666)}
.st-lg i{width:10px;height:10px;border-radius:3px;display:inline-block}
.st-stage{flex:1;min-height:0;display:grid;place-items:center;padding:8px;overflow:hidden}
.st-map{width:100%;height:100%;max-width:min(560px,92vh);touch-action:manipulation}
.st-edge{stroke:rgba(127,127,127,.4);stroke-width:.5}
.st-node{cursor:pointer}
.st-node .st-disc{transition:transform .15s;transform-box:fill-box;transform-origin:center}
.st-node.sel .st-disc{stroke:var(--fg,#111);stroke-width:1}
.st-node.tgt .st-disc{stroke:var(--accent,#2E6BE6);stroke-width:1.1;animation:st-blink 1s infinite}
@keyframes st-blink{50%{opacity:.5}}
.st-cnt{font-size:4.6px;font-weight:800;fill:#fff}
.st-panel{background:var(--surface,#fff);border-top:1px solid var(--sep,#eee);padding:10px 14px;min-height:56px}
.st-p-h{font-size:14px;font-weight:700;margin-bottom:6px}
.st-p-h.st-hint,.st-hint{color:var(--fg-2,#888);font-weight:500}
.st-p-row{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:9px;font-size:13px}
.st-bl{display:inline-flex;align-items:center;gap:2px;font-weight:700;background:var(--sheet-surface,rgba(127,127,127,.1));padding:2px 7px;border-radius:9px;font-size:12.5px}
.st-sep{flex:1}
.st-acts{display:flex;gap:7px;flex-wrap:wrap}
.st-btn{flex:1;min-width:100px;display:flex;align-items:center;justify-content:center;gap:5px;min-height:46px;border-radius:13px;background:var(--sheet-surface,rgba(127,127,127,.12));color:var(--fg,#111);font-weight:700;font-size:14px;border:0;transition:.12s}
.st-btn:active{transform:scale(.97)}
.st-btn.gold{background:var(--gold-ink,#B87D0A);color:#fff}
.st-btn.soft{background:transparent;color:var(--fg-2,#888)}
.st-btn.sm{min-height:38px;min-width:0;padding:0 12px;font-size:13px}
.st-btn[disabled]{opacity:.45}
.st-endbar{padding:10px 14px calc(10px + env(safe-area-inset-bottom,0px));background:var(--surface,#fff)}
.st-end{width:100%;display:flex;align-items:center;justify-content:center;gap:7px;min-height:50px;border-radius:14px;background:var(--accent,#2E6BE6);color:#fff;font-weight:800;font-size:16px;border:0}
.st-end:active{transform:scale(.98)}.st-end[disabled]{opacity:.5}
.st-thinking{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:flex;align-items:center;gap:8px;background:var(--surface,#fff);color:var(--fg,#111);padding:12px 18px;border-radius:16px;box-shadow:0 10px 30px rgba(0,0,0,.25);font-weight:700;animation:st-pop .25s}
/* вложенные листы */
.st-sub{position:absolute;inset:0;z-index:5}
.st-sub-scrim{position:absolute;inset:0;background:rgba(8,10,16,.4)}
.st-sub-card{position:absolute;left:50%;bottom:0;transform:translateX(-50%);width:min(560px,100%);max-height:84vh;overflow-y:auto;background:var(--surface,#fff);color:var(--fg,#111);border-radius:22px 22px 0 0;padding:14px 16px calc(16px + env(safe-area-inset-bottom,0px));box-shadow:0 -12px 40px rgba(0,0,0,.3);animation:st-up .28s cubic-bezier(.2,.9,.25,1)}
@keyframes st-up{from{transform:translate(-50%,100%)}to{transform:translate(-50%,0)}}
.st-sub-h{display:flex;align-items:center;justify-content:space-between;font-size:16px;font-weight:800;margin-bottom:10px}
.st-opt{display:flex;align-items:center;gap:11px;width:100%;text-align:left;padding:11px 12px;border-radius:14px;background:var(--sheet-surface,rgba(127,127,127,.08));color:var(--fg,#111);border:0;margin-bottom:8px}
.st-opt:active{transform:scale(.99)}
.st-opt.dis{opacity:.5}
.st-opt-i{flex:none;width:34px;height:34px;border-radius:10px;display:grid;place-items:center;background:var(--surface,#fff);color:var(--accent,#2E6BE6)}
.st-opt-m{flex:1;min-width:0}.st-opt-m b{font-size:14.5px}.st-opt-m small{display:block;font-size:12px;color:var(--fg-2,#888)}
.st-opt-c{flex:none;display:inline-flex;align-items:center;gap:2px;font-weight:800;font-size:13.5px;color:var(--gold-ink,#B87D0A)}
.st-opt-c .coin,.st-opt-c .ic{width:13px;height:13px}
.st-diprow{padding:11px 12px;border-radius:14px;background:var(--sheet-surface,rgba(127,127,127,.08));margin-bottom:9px}
.st-dip-top{display:flex;align-items:center;gap:7px;font-weight:700}
.st-dip-top small{color:var(--fg-2,#888);font-weight:500;margin-left:auto;font-size:11.5px}
.st-dot{width:11px;height:11px;border-radius:50%}
.st-rel{height:8px;border-radius:5px;background:rgba(127,127,127,.18);overflow:hidden;margin:8px 0}
.st-rel i{display:block;height:100%;transition:width .3s}
.st-dip-bot{display:flex;align-items:center;justify-content:space-between;gap:8px}
.st-dip-bot small{color:var(--fg-2,#888)}
.st-ally{display:inline-flex;align-items:center;gap:3px;color:var(--green-ink,#30a14e);font-weight:700;font-size:13px}
.st-help p{font-size:13.5px;line-height:1.5;margin:0 0 9px;color:var(--fg-2,#555)}
.st-help b{color:var(--fg,#111)}
/* итог */
.st-result{text-align:center;padding:26px 22px calc(22px + env(safe-area-inset-bottom,0px));align-items:center}
.st-res-ic{color:var(--accent,#2E6BE6);margin-bottom:6px}
.st-result.lose .st-res-ic{color:var(--red-ink,#e5383b)}
.st-result h2{font-size:26px;margin:0 0 4px}
.st-rstars{display:flex;gap:4px;margin:10px 0}
.st-rstar{color:var(--gold-ink,#B87D0A);opacity:.25;transition:.3s}
.st-rstar.on{opacity:1;animation:st-pop .4s}
.st-reward{display:inline-flex;align-items:center;gap:6px;font-size:20px;font-weight:800;color:var(--gold-ink,#B87D0A);margin:6px 0 16px}
.st-reward .coin{width:22px;height:22px}
.st-result .st-go{margin-bottom:8px}
`);

  /* ------------------------------------------------------------------ */
  /*  Точка входа                                                         */
  /* ------------------------------------------------------------------ */
  function open() {
    if (!RACES.length) { toastF('<span>Данные стратегии не загружены</span>'); return; }
    G = null; runToken++;
    ensureRoot();
    renderSetup();
  }

  window.Strategy = { open };
})();

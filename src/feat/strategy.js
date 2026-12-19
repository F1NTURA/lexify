/* =====================================================================
   Lexify — Стратегия «Властелины слов». ФАЗА 1: RTS со СВОБОДНЫМ движением
   (в духе Rise of Nations / Reign of Nether). Изометрическая карта на
   canvas: луга, реки, леса, горы, биомы — генерируется заново каждую игру.
   Юниты ходят по полю в реальном времени (выделение тапом/рамкой, приказ —
   тап по точке), бьются при сближении. Есть здания-спрайты, роды войск,
   улучшения, разнохарактерные боты, цикл день/ночь и счёт лет.
   Добыча ресурсов и союзы — через словесные вызовы (WordTask). Дерево
   обязательно для построек. Оверлей: window.Strategy.open().
   Данные/баланс — src/packs/strat_data.js.
   ===================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------------ */
  /*  Мосты к глобальным функциям приложения                             */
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
  const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);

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

  const woodSVG = s => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="7" width="18" height="5" rx="2.5" fill="#A6703B"/><rect x="4" y="13" width="18" height="5" rx="2.5" fill="#8A5A2E"/><circle cx="4" cy="9.5" r="1.5" fill="#C9975A"/><circle cx="6" cy="15.5" r="1.5" fill="#B98A52"/></svg>`;
  const foodSVG = s => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8c-2-3-8-2-8 3.5C4 17 8 21 12 21s8-4 8-9.5C20 6 14 5 12 8Z" fill="#E0564B"/><path d="M12 8c0-2.5 1.5-4 4-4" stroke="#3E8E3E" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`;
  const sunSVG = s => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="#F3A712" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.5" fill="#FFCB47"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M19 5l-1.5 1.5M6.5 17.5 5 19"/></svg>`;
  const moonSVG = s => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z" fill="#CBD5E8"/></svg>`;
  const pauseSVG = s => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1.2"/><rect x="14" y="5" width="4" height="14" rx="1.2"/></svg>`;
  const playSVG = s => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5l11 7-11 7Z"/></svg>`;
  const rotSVG = s => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 0 1 15-6.7L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15 6.7L3 16"/><path d="M3 21v-5h5"/></svg>`;
  const menuSVG = s => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>`;
  const brickSVG = s => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="5" width="9" height="5.5" rx="1" fill="#C1562E"/><rect x="13" y="5" width="9" height="5.5" rx="1" fill="#A8461F"/><rect x="2" y="13" width="6" height="5.5" rx="1" fill="#A8461F"/><rect x="10" y="13" width="12" height="5.5" rx="1" fill="#C1562E"/></svg>`;
  const lumberSVG = s => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="6" width="20" height="4.5" rx="1.2" fill="#C9975A"/><rect x="2" y="12" width="20" height="4.5" rx="1.2" fill="#B07F42"/><rect x="2" y="6" width="3" height="4.5" rx="1" fill="#8A5A2E"/><rect x="2" y="12" width="3" height="4.5" rx="1" fill="#6E4A26"/></svg>`;
  const matSVG = (id, s) => id === 'brick' ? brickSVG(s) : id === 'lumber' ? lumberSVG(s) : woodSVG(s);
  // строка стоимости в материалах, напр. «🧱8 🪵6» (для подсказок «не хватает»)
  const matCostStr = c => MATERIALS.filter(m => c && c[m.id]).map(m => matSVG(m.id, 12) + c[m.id]).join(' ');

  function crest(race, s) {
    const f = (race && race.flag) || ['#ccc', '#999', '#ccc'];
    const w = s || 40, h = Math.round(w * 1.15);
    const rid = race ? race.id : 'x';
    const emblem = (race && race.emblem)
      ? `<circle cx="20" cy="22" r="11.5" fill="rgba(0,0,0,.18)" clip-path="url(#cr${rid})"/><g transform="translate(8.6,10.2) scale(.95)">${race.emblem}</g>`
      : '';
    return `<svg width="${w}" height="${h}" viewBox="0 0 40 46" aria-hidden="true">`
      + `<defs><clipPath id="cr${rid}"><path d="M4 4h32v22c0 10-9 15-16 18-7-3-16-8-16-18Z"/></clipPath></defs>`
      + `<g clip-path="url(#cr${rid})"><rect x="0" y="0" width="40" height="16" fill="${f[0]}"/><rect x="0" y="15" width="40" height="16" fill="${f[1]}"/><rect x="0" y="30" width="40" height="16" fill="${f[2]}"/></g>`
      + emblem
      + `<path d="M4 4h32v22c0 10-9 15-16 18-7-3-16-8-16-18Z" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="2"/></svg>`;
  }

  /* ------------------------------------------------------------------ */
  /*  Данные / изо-математика                                            */
  /* ------------------------------------------------------------------ */
  const RACES = D.RACES || [];
  const UNITS = D.UNITS || [];
  const BUILDINGS = D.BUILDINGS || [];
  const MISSILES = D.MISSILES || [];
  const UPGRADES = D.UPGRADES || [];
  const PERSONALITIES = D.PERSONALITIES || [{ id: 'eco', name: 'Торговец', w: {} }];
  const ERAS = D.ERAS || [{ id: 0, name: 'Эпоха', short: 'Эпоха' }];
  const eraCost = D.eraCost || (n => ({ gold: 100 * n, food: 60 * n, wood: 40 * n }));
  const eraNeed = D.eraNeed || (n => n + 1);
  const missDef = id => MISSILES.find(m => m.id === id);
  const eraName = n => (ERAS[clamp(n, 0, ERAS.length - 1)] || {}).name || 'Эпоха';
  const BIOMES = D.BIOMES || [{ id: 'meadow', name: 'Луга', base: 'grass', forestMul: 1, goldMul: 1 }];
  const TER = D.TERRAIN || {};
  const TIME = D.TIME || { dayLength: 70, startYear: 1000, eraName: 'Средние века' };
  const START = D.START || { gold: 140, food: 110, wood: 70 };
  const ALLY = D.ALLY_THRESH != null ? D.ALLY_THRESH : 60;
  const WARTH = D.WAR_THRESH != null ? D.WAR_THRESH : -40;
  const NEUTRAL = D.NEUTRAL || '#9AA0A8';
  const BUILD_RADIUS = D.BUILD_RADIUS || 6;
  const MATERIALS = D.MATERIALS || [];
  const MAT_IDS = MATERIALS.map(m => m.id);
  const RES_KEYS = ['gold', 'food', 'wood', 'uran'].concat(MAT_IDS);
  const matDef = id => MATERIALS.find(m => m.id === id);
  const TRADE = D.TRADE || { qty: 5, allyBuyMul: 0.8, allySellMul: 1.3, relGain: 2, giftRel: 8 };
  const BLD_UPGRADE = D.BLD_UPGRADE || { max: 1, hpMul: 0.3, outMul: 0.25, cost: () => ({}) };
  const ENERGY = D.ENERGY || { era: 2, floor: 0.4, warnEvery: 12 };
  const unitDef = id => UNITS.find(u => u.id === id);
  const bldDef = id => BUILDINGS.find(b => b.id === id);

  const TW = 54, TH = 27, HW = TW / 2, HH = TH / 2;
  // #4: ПОВОРОТ КАМЕРЫ. Карта квадратная (w==h). Перед изо-проекцией тайл поворачивается вокруг
  // центра сетки на 90°·G.rot (4 ориентации) — так гора больше не прячет жилу навсегда: повернул и увидел.
  // Проекция и обратная развёртка/порядок рисования пересчитываются под текущий поворот.
  const gridN = () => (G && G.grid) ? G.grid.w : 1;
  function rotXY(x, y) {
    const r = (G && G.rot) || 0; if (!r) return [x, y];
    const N = gridN() - 1;
    if (r === 1) return [y, N - x];
    if (r === 2) return [N - x, N - y];
    return [N - y, x];                 // r === 3
  }
  function unrotXY(rx, ry) {
    const r = (G && G.rot) || 0; if (!r) return [rx, ry];
    const N = gridN() - 1;
    if (r === 1) return [N - ry, rx];
    if (r === 2) return [N - rx, N - ry];
    return [ry, N - rx];               // r === 3
  }
  const isoX = (x, y) => { const p = rotXY(x, y); return (p[0] - p[1]) * HW; };
  const isoY = (x, y) => { const p = rotXY(x, y); return (p[0] + p[1]) * HH; };
  const dsum = (x, y) => { const p = rotXY(x, y); return p[0] + p[1]; };   // глубина отрисовки под текущий поворот
  const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const DIR8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  const AGGRO = 5.5;        // авто-реакция на врага (тайлов)
  const PAD = 7;            // декоративная кайма «мир за горами» (тайлов)

  let root = null, G = null, runToken = 0;
  let cv = null, ctx = null, rafId = 0, lastTs = 0, escHandler = null;

  const relKey = (i, j) => i < j ? i + '_' + j : j + '_' + i;
  const rel = (i, j) => i === j ? 100 : (G.rel[relKey(i, j)] || 0);
  const setRel = (i, j, v) => { if (i !== j) G.rel[relKey(i, j)] = clamp(Math.round(v), -100, 100); };
  const addRel = (i, j, d) => setRel(i, j, rel(i, j) + d);
  const allied = (i, j) => i === j ? true : rel(i, j) >= ALLY;
  const facOf = id => G.factions[id];

  const tileAt = (x, y) => (x < 0 || y < 0 || x >= G.grid.w || y >= G.grid.h) ? null : G.grid.tiles[y * G.grid.w + x];
  const LAND = t => !!t && t.terrain !== 'water' && t.terrain !== 'mountain';
  const passT = (x, y) => LAND(tileAt(Math.round(x), Math.round(y)));
  const buildableTerr = t => LAND(t) && t.terrain !== 'forest';
  const unitsOf = fid => G.units.filter(u => u.fac === fid);
  const bldsOf = fid => G.buildings.filter(b => b.fac === fid);
  const aliveEnemies = () => G.factions.filter(f => f.id !== 0 && f.alive).length;

  /* ------------------------------------------------------------------ */
  /*  ПРОЦЕДУРНАЯ ГЕНЕРАЦИЯ КАРТЫ                                         */
  /* ------------------------------------------------------------------ */
  // #5: органический контур материка — маска суши (1=суша, 0=за краем → горы).
  // Эллипс со случайной «волной» по углу + случайная лопасть-полуостров → каждый раз новая форма.
  function landMask(w, h) {
    const cx = (w - 1) / 2, cy = (h - 1) / 2, rx = w * 0.46, ry = h * 0.46;
    const sa = Math.random() * 6.283, sb = Math.random() * 6.283, sc = Math.random() * 6.283;
    const a1 = 0.14 + Math.random() * 0.12, a2 = 0.09 + Math.random() * 0.09, a3 = 0.05 + Math.random() * 0.07;
    const lAng = Math.random() * 6.283, lD = Math.min(w, h) * (0.18 + Math.random() * 0.12);
    const lcx = cx + Math.cos(lAng) * lD, lcy = cy + Math.sin(lAng) * lD, lr = Math.min(w, h) * (0.2 + Math.random() * 0.1);
    const m = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const dx = (x - cx) / rx, dy = (y - cy) / ry, ang = Math.atan2(dy, dx), d = Math.hypot(dx, dy);
      const wob = 1 + a1 * Math.sin(ang * 3 + sa) + a2 * Math.sin(ang * 5 + sb) + a3 * Math.sin(ang * 2 - sc);
      let land = d < 0.96 * wob;
      if (!land) { const ld = Math.hypot(x - lcx, y - lcy) / lr; if (ld < 1) land = true; }
      m[y * w + x] = land ? 1 : 0;
    }
    return m;
  }
  function genGrid(size, nFac) {
    const w = size.w, h = size.h;
    const tiles = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++)
      tiles.push({ i: y * w + x, x, y, terrain: 'grass', base: 'grass', biome: BIOMES[0], gold: false, uran: false });
    const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? null : tiles[y * w + x];
    const nbrs = t => { const o = []; for (const d of DIRS) { const n = at(t.x + d[0], t.y + d[1]); if (n) o.push(n); } return o; };

    if (size.biomes) {
      const seeds = []; const ns = 6;
      for (let s = 0; s < ns; s++) seeds.push({ x: rnd(w), y: rnd(h), b: BIOMES[rnd(BIOMES.length)] });
      for (const t of tiles) { let best = seeds[0], bd = 1e9; for (const sd of seeds) { const d = (t.x - sd.x) ** 2 + (t.y - sd.y) ** 2; if (d < bd) { bd = d; best = sd; } } t.biome = best.b; t.base = best.b.base; t.terrain = best.b.base; }
    }
    // #5: применяем маску суши — всё за контуром становится горами («край света»), повторяющим неровный берег
    const mask = landMask(w, h);
    for (const t of tiles) if (!mask[t.y * w + t.x]) { t.terrain = 'mountain'; t.base = t.base || 'grass'; }
    const nRiv = Math.max(1, Math.round((w + h) / 26));
    for (let r = 0; r < nRiv; r++) carveRiver(tiles, w, h, at);
    const N = w * h;
    growBlobs(tiles, at, nbrs, 'mountain', Math.max(2, Math.round(N * (size.mtn || 0.05) / 6)), 0.5, () => true);
    growBlobs(tiles, at, nbrs, 'forest', Math.max(3, Math.round(N * (size.forest || 0.2) / 8)), 0.6, t => Math.random() < (t.biome ? t.biome.forestMul : 1) * 0.85);
    for (const t of tiles) if (t.terrain === 'forest') t.trees = 2 + rnd(4);
    let golds = size.gold || 4;
    const cand = tiles.filter(t => buildableTerr(t));
    cand.sort(() => Math.random() - 0.5);
    for (let i = 0; i < cand.length && golds > 0; i++) { cand[i].gold = true; golds--; }
    // урановые жилы (для эпохи Будущее)
    let urans = size.uran || 3;
    for (let i = 0; i < cand.length && urans > 0; i++) { if (!cand[i].gold) { cand[i].uran = true; urans--; } }

    // жёсткая кромка по самому краю (на случай, если волна берега коснулась рамки) — «край света» непроходим
    for (const t of tiles) if (t.x < 1 || t.y < 1 || t.x >= w - 1 || t.y >= h - 1) { t.terrain = 'mountain'; t.trees = 0; t.gold = false; t.uran = false; }

    const comp = largestLand(tiles, at, nbrs);
    // базы: подальше от стен и на открытом месте
    const EDGE = clamp(Math.floor(Math.min(w, h) / 5), 3, 6);
    const openRoom = t => { let n = 0; for (let dx = -3; dx <= 3; dx++) for (let dy = -3; dy <= 3; dy++) { const tt = at(t.x + dx, t.y + dy); if (tt && tt.terrain !== 'water' && tt.terrain !== 'mountain' && tt.terrain !== 'forest') n++; } return n; };
    let core = comp.filter(i => { const t = tiles[i]; return t.x >= EDGE && t.y >= EDGE && t.x < w - EDGE && t.y < h - EDGE && openRoom(t) >= 11; });
    if (core.length < nFac) core = comp.filter(i => { const t = tiles[i]; return t.x >= 3 && t.y >= 3 && t.x < w - 3 && t.y < h - 3; });
    if (core.length < nFac) core = comp;
    const bases = spreadInSet(tiles, core, nFac);
    for (const bi of bases) {
      const t = tiles[bi]; t.terrain = t.base; t.trees = 0; t.gold = false; t.uran = false;
      // расчистим пятачок вокруг базы: убрать лес в радиусе 1, чтобы было где строить
      for (const d of DIR8) { const n = at(t.x + d[0], t.y + d[1]); if (n && n.terrain === 'forest') { n.terrain = n.base; n.trees = 0; } }
      // #3: гарантируем золотую жилу рядом с КАЖДОЙ базой (симметрично игроку и ботам) —
      // чтобы Шахта была доступна в раннем гейме и экономика была достижима
      let hasGold = false;
      for (let dx = -BUILD_RADIUS; dx <= BUILD_RADIUS && !hasGold; dx++) for (let dy = -BUILD_RADIUS; dy <= BUILD_RADIUS; dy++) { if (Math.abs(dx) + Math.abs(dy) > BUILD_RADIUS) continue; const n = at(t.x + dx, t.y + dy); if (n && n.gold) { hasGold = true; break; } }
      if (!hasGold) {
        let best = null, bd = 1e9;
        for (let dx = -4; dx <= 4; dx++) for (let dy = -4; dy <= 4; dy++) {
          const dd = dx * dx + dy * dy; if (dd < 4) continue;                 // не прямо под базой — в паре клеток
          const n = at(t.x + dx, t.y + dy); if (!n || !buildableTerr(n) || n.gold || n.uran || bases.includes(n.i)) continue;
          if (dd < bd) { bd = dd; best = n; }
        }
        if (best) best.gold = true;
      }
    }
    // #2: после расстановки баз — проверяем связность сушей и при нужде прорубаем перешеек
    ensureBaseConnectivity(tiles, w, h, bases);
    return { w, h, tiles, _bases: bases };
  }
  function carveRiver(tiles, w, h, at) {
    const horiz = Math.random() < 0.5;
    let x = horiz ? 0 : rnd(w), y = horiz ? rnd(h) : 0;
    const len = (horiz ? w : h) * 2 + 6;
    for (let s = 0; s < len; s++) {
      const t = at(x, y); if (t) { t.terrain = 'water'; if (Math.random() < 0.4) { const t2 = at(x + (horiz ? 0 : 1), y + (horiz ? 1 : 0)); if (t2) t2.terrain = 'water'; } }
      if (horiz) { x++; y += rnd(3) - 1; } else { y++; x += rnd(3) - 1; }
      x = clamp(x, 0, w - 1); y = clamp(y, 0, h - 1);
      if ((horiz && x >= w - 1) || (!horiz && y >= h - 1)) { const tt = at(x, y); if (tt) tt.terrain = 'water'; break; }
    }
  }
  function growBlobs(tiles, at, nbrs, terrain, seeds, p, allow) {
    for (let s = 0; s < seeds; s++) {
      const queue = [tiles[rnd(tiles.length)]]; let steps = 5 + rnd(10);
      while (queue.length && steps > 0) {
        const t = queue.shift();
        if (!t || t.terrain === 'water' || t.terrain === 'mountain') continue;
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
    if (!comp.length) return [0];
    const cx = comp.reduce((s, i) => s + tiles[i].x, 0) / comp.length, cy = comp.reduce((s, i) => s + tiles[i].y, 0) / comp.length;
    const dd = (a, b) => (tiles[a].x - tiles[b].x) ** 2 + (tiles[a].y - tiles[b].y) ** 2;
    const chosen = [comp.reduce((bi, i) => ((tiles[i].x - cx) ** 2 + (tiles[i].y - cy) ** 2 > (tiles[bi].x - cx) ** 2 + (tiles[bi].y - cy) ** 2 ? i : bi), comp[0])];
    while (chosen.length < k && chosen.length < comp.length) {
      let best = -1, bd = -1;
      for (const i of comp) { if (chosen.includes(i)) continue; const md = Math.min.apply(null, chosen.map(c => dd(i, c))); if (md > bd) { bd = md; best = i; } }
      if (best < 0) break; chosen.push(best);
    }
    return chosen;
  }
  // #2: гарантия связности — BFS по проходимой суше от базы игрока; при разрыве прорубаем тонкий
  // перешеек (вода/горы → суша) до ближайшего достижимого тайла, чтобы ни одна база не была заперта водой.
  function ensureBaseConnectivity(tiles, w, h, bases) {
    if (!bases || bases.length < 2) { for (const bi of bases || []) { const t = tiles[bi]; if (t && (t.terrain === 'water' || t.terrain === 'mountain')) { t.terrain = (t.base && t.base !== 'water' && t.base !== 'mountain') ? t.base : 'grass'; t.trees = 0; } } return; }
    const idx = (x, y) => y * w + x;
    const passable = i => { const t = tiles[i]; return !!t && t.terrain !== 'water' && t.terrain !== 'mountain'; };
    const makeLand = t => { if (!t) return; if (t.terrain === 'water' || t.terrain === 'mountain') { t.terrain = (t.base && t.base !== 'water' && t.base !== 'mountain') ? t.base : 'grass'; t.trees = 0; } };
    const flood = from => {
      const seen = new Uint8Array(w * h); if (!passable(from)) return seen; const q = [from]; seen[from] = 1;
      while (q.length) { const c = q.pop(), t = tiles[c]; for (const d of DIRS) { const nx = t.x + d[0], ny = t.y + d[1]; if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue; const ni = idx(nx, ny); if (!seen[ni] && passable(ni)) { seen[ni] = 1; q.push(ni); } } }
      return seen;
    };
    // L-образный коридор (строго 4-связный, чтобы A* не упёрся в срез угла): сперва по X, затем по Y
    const carveL = (aI, bI) => { const a = tiles[aI], b = tiles[bI]; let x = a.x, y = a.y; makeLand(tiles[idx(x, y)]); const sx = b.x > x ? 1 : -1; while (x !== b.x) { x += sx; makeLand(tiles[idx(x, y)]); } const sy = b.y > y ? 1 : -1; while (y !== b.y) { y += sy; makeLand(tiles[idx(x, y)]); } };
    for (const bi of bases) makeLand(tiles[bi]);
    for (let k = 1; k < bases.length; k++) {
      const seen = flood(bases[0]);
      if (seen[bases[k]]) continue;                              // уже достижима сушей — мост не нужен
      const bt = tiles[bases[k]]; let nearest = bases[0], bd = 1e9;
      for (let i = 0; i < w * h; i++) { if (!seen[i]) continue; const t = tiles[i]; const dd = Math.abs(t.x - bt.x) + Math.abs(t.y - bt.y); if (dd < bd) { bd = dd; nearest = i; } }
      carveL(bases[k], nearest);                                 // прорубаем перешеек к главной группе
    }
  }

  /* ------------------------------------------------------------------ */
  /*  Новая партия                                                        */
  /* ------------------------------------------------------------------ */
  const BOTNAMES = ['Орда', 'Легион', 'Клан', 'Держава', 'Союз', 'Империя'];
  let uidSeq = 1;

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
    const persPool = shuffle(PERSONALITIES.slice());

    const factions = [];
    for (let f = 0; f < nFac; f++) {
      const isP = f === 0;
      const race = isP ? playerRace : (others[(f - 1) % others.length] || RACES[0]);
      const pers = isP ? null : persPool[(f - 1) % persPool.length];
      factions.push({
        id: f, isPlayer: isP, race, pers, name: isP ? 'Ты' : (BOTNAMES[(f - 1) % BOTNAMES.length] + ' · ' + race.name + (pers ? ' (' + pers.name + ')' : '')),
        color: isP ? playerRace.color : (palette[(f - 1) % palette.length] || '#888'),
        gold: START.gold, food: START.food, wood: START.wood, uran: START.uran || 0, brick: 0, lumber: 0,
        up: { eco: 0, army: 0, def: 0 }, xp: 0, level: 1, era: 0, research: null, alive: true,
        thinkCd: 1 + f * 0.4, gatherCd: 0,
      });
    }
    G = {
      cfg, size, diff, nOpp, grid, factions, rel: {},
      units: [], buildings: [],
      time: 0, year: TIME.startYear, started: Date.now(), epoch: ++runToken,
      over: null, sel: [], selBld: null, placing: null, selectMode: false, launch: null, paused: false,
      box: null, markers: [], missiles: [], fx: [], planes: [], busy: false,
      cam: { scale: 1, ox: 0, oy: 0, fit: 1, _b: null }, camInit: false, terrain: null,
      rot: 0, msg: '',
    };
    for (let i = 0; i < nFac; i++) for (let j = i + 1; j < nFac; j++) G.rel[relKey(i, j)] = (i === 0 || j === 0) ? 0 : (rnd(40) - 15);

    (grid._bases || []).forEach((bi, f) => {
      if (f >= nFac) return;
      const t = grid.tiles[bi];
      addBuilding(f, 'townhall', t.x, t.y, true);
      // стартовая казарма рядом (гарантированно: при нужде расчистим лес)
      let spot = nearSpot(t.x, t.y, true);
      if (!spot) { const s2 = nearSpot(t.x, t.y, false); if (s2) { const tt = tileAt(s2.x, s2.y); if (tt) { tt.terrain = tt.base; tt.trees = 0; spot = s2; } } }
      if (spot) addBuilding(f, 'barracks', spot.x, spot.y, true);
      // стартовые ополченцы (игроку — чуть больше, чтобы было чем встретить первую волну)
      const nStart = f === 0 ? 5 : 3;
      for (let k = 0; k < nStart; k++) { const s = nearSpot(t.x, t.y, false); spawnUnit(f, 'militia', (s ? s.x : t.x) + (Math.random() - 0.5), (s ? s.y : t.y) + (Math.random() - 0.5)); }
    });
    return G;
  }

  function nearSpot(gx, gy, forBld) {
    let best = null, bd = 1e9;
    for (let dx = -7; dx <= 7; dx++) for (let dy = -7; dy <= 7; dy++) {
      if (!dx && !dy) continue;
      const x = gx + dx, y = gy + dy, t = tileAt(x, y); if (!t) continue;
      const ok = forBld ? (buildableTerr(t) && !bldAt(x, y)) : LAND(t);
      if (!ok) continue;
      const d = dx * dx + dy * dy; if (d < bd) { bd = d; best = { x, y }; }
    }
    return best;
  }
  const bldAt = (gx, gy) => G.buildings.find(b => b.gx === gx && b.gy === gy) || null;

  function addBuilding(fid, id, gx, gy, free) {
    const def = bldDef(id); if (!def) return null;
    const fac = facOf(fid);
    const hp = Math.round(def.hp * (1 + 0.2 * (fac ? fac.up.def : 0)) * (fac && fac.race.bonus.hpMul ? 1 : 1));
    const b = { uid: uidSeq++, fac: fid, id, def, gx, gy, hp, maxHp: hp, cd: 0, q: [] };
    G.buildings.push(b);
    return b;
  }
  function spawnUnit(fid, uid, x, y) {
    const def = unitDef(uid); if (!def) return null;
    const fac = facOf(fid);
    const hp = Math.round(def.hp * hpMul(fac));
    const u = { uid: uidSeq++, fac: fid, type: def, hp, maxHp: hp, x, y, path: null, order: 'idle', tgtU: null, tgtB: null, cd: 0, sel: false, hitFx: 0 };
    G.units.push(u); return u;
  }

  /* ------------------------------------------------------------------ */
  /*  Экономика / население / улучшения                                  */
  /* ------------------------------------------------------------------ */
  const ecoMul = fac => 1 + 0.2 * fac.up.eco;
  const dmgMul = fac => (fac.race.bonus.dmgMul || 1) * (1 + 0.15 * fac.up.army) * (1 + 0.02 * (fac.level - 1));
  const hpMul = fac => (fac.race.bonus.hpMul || 1) * (1 + 0.15 * fac.up.army);
  const trainMul = fac => (fac.race.bonus.trainMul || 1);
  const towerMul = fac => (fac.race.bonus.towerMul || 1) * (1 + 0.2 * fac.up.def);
  // #5: улучшенная казарма/лагерь/завод обучают быстрее — −10% ко времени найма за уровень здания
  const trainTime = (fac, def, b) => def.build * trainMul(fac) * (1 - 0.1 * (((b && b.lvl) || 1) - 1));

  // #5: улучшение здания даёт БОЛЬШЕ ФУНКЦИИ — дома/ратуша/казармы с уровнем поднимают предел населения (+40% за ур.)
  function popCap(fid) { let c = 0; for (const b of bldsOf(fid)) { if (!b.def.pop) continue; c += b.def.pop * (1 + 0.4 * ((b.lvl || 1) - 1)); } return Math.round(c); }
  function popUsed(fid) { let p = 0; for (const u of unitsOf(fid)) p += u.type.pop; return p; }

  function nearbyForests(fid) {
    const mine = bldsOf(fid); if (!mine.length) return 0;
    let n = 0;
    for (const t of G.grid.tiles) if (t.terrain === 'forest') { for (const b of mine) if (Math.abs(t.x - b.gx) + Math.abs(t.y - b.gy) <= 5) { n++; break; } }
    return n;
  }
  function gatherYield(fid) {
    const fac = facOf(fid), b = fac.race.bonus, m = ecoMul(fac);
    let gold = 0, food = 0, wood = 6 + nearbyForests(fid) * 1.2, uran = 0;
    for (const bl of bldsOf(fid)) {
      const lm = bldOutMul(bl); gold += (bl.def.gold || 0) * lm; food += (bl.def.food || 0) * lm; wood += (bl.def.wood || 0) * lm; uran += (bl.def.uran || 0) * lm;
      // #3 Аэропорт: туристический доход, растущий с числом зданий и эпохой
      if (bl.def.airport) gold += (4 + bldsOf(fid).length * 0.5) * (1 + 0.15 * (fac.era || 0)) * lm;
    }
    const ef = energyFactor(fid);     // #1 обесточивание режет добычу (но не ниже floor)
    return {
      gold: Math.round(gold * m * (b.goldMul || 1) * ef),
      food: Math.round(food * m * (b.foodMul || 1) * ef),
      wood: Math.round(wood * m * (b.woodMul || 1) * ef),
      uran: Math.round(uran * m * ef),
    };
  }
  // множитель отдачи здания от его УЛУЧШЕНИЯ (b.lvl): +outMul за уровень
  const bldOutMul = b => 1 + (BLD_UPGRADE.outMul || 0.25) * (((b && b.lvl) || 1) - 1);

  /* ---------- #1 ЭНЕРГИЯ ⚡ ----------
     Выработка станций против потребления зданий. При дефиците — «обесточивание»: добыча/производство
     проседают (но НИКОГДА ниже ENERGY.floor), а здания визуально тускнеют. Анти-тупик:
     система включается лишь с ENERGY.era, Ратуша без потребления, Солнечная панель всегда дешёвая. */
  function energyProd(fid) { let p = 0; for (const b of bldsOf(fid)) if (b.def.energyGen) p += b.def.energyGen * bldOutMul(b); return Math.round(p); }
  function energyUse(fid) { const f = facOf(fid); if (!f || (f.era || 0) < (ENERGY.era || 2)) return 0; let u = 0; for (const b of bldsOf(fid)) if (b.def.energyUse) u += b.def.energyUse; return u; }
  // доля отдачи при текущей энергии: 1 при профиците, иначе floor..1 пропорционально покрытию (не блокирует игрока)
  function energyFactor(fid) {
    const f = facOf(fid); if (!f || (f.era || 0) < (ENERGY.era || 2)) return 1;
    const u = energyUse(fid); if (u <= 0) return 1;
    const p = energyProd(fid); if (p >= u) return 1;
    const fl = ENERGY.floor != null ? ENERGY.floor : 0.4;
    return clamp(fl + (1 - fl) * (p / u), fl, 1);
  }
  const underPowered = fid => energyUse(fid) > energyProd(fid);
  // сколько лесных тайлов рядом с конкретным зданием (для Лесопилки) — кэшируем, местность статична
  function bldForests(b) {
    if (b._forests != null) return b._forests;
    let n = 0; for (const t of G.grid.tiles) if (t.terrain === 'forest' && Math.abs(t.x - b.gx) + Math.abs(t.y - b.gy) <= 4) n++;
    b._forests = n; return n;
  }
  // производство МАТЕРИАЛОВ зданием (Завод → Кирпич, Лесопилка → Доска): ровный ручеёк, пока здание стоит
  function accrueMaterials(b, dt) {
    const f = facOf(b.fac); if (!f) return;
    b._macc = b._macc || {};
    const eraMul = 1 + 0.15 * (f.era || 0), lvlMul = bldOutMul(b), ecoM = ecoMul(f), ef = energyFactor(b.fac);
    for (const k in b.def.makes) {
      let rate = (b.def.makes[k] || 0) * eraMul * lvlMul * ecoM * ef;
      if (k === 'lumber') rate *= (1 + 0.14 * bldForests(b));           // Лесопилка лучше работает у леса
      b._macc[k] = (b._macc[k] || 0) + rate * dt;
      const n = Math.floor(b._macc[k]);
      if (n > 0) { f[k] = (f[k] || 0) + n; b._macc[k] -= n; }
    }
  }
  // #3: пассивный доход (дробный накопитель, целые части капают в казну)
  function accruePassive(f, dt) {
    if (!f) return;
    const y = gatherYield(f.id);
    f._acc = f._acc || { gold: 0, food: 0, wood: 0, uran: 0 };
    const rate = dt / 8;                                  // один «сбор-эквивалент» примерно за 8 секунд
    for (const k of ['gold', 'food', 'wood', 'uran']) {
      f._acc[k] += (y[k] || 0) * rate;
      const n = Math.floor(f._acc[k]);
      if (n > 0) { f[k] += n; f._acc[k] -= n; }
    }
  }
  const bldCost = (race, def) => { const k = (race && race.bonus.buildMul) || 1; const c = def.cost || {}; const out = { gold: Math.round((c.gold || 0) * k), food: Math.round((c.food || 0) * k), wood: Math.round((c.wood || 0) * k) }; for (const m of MAT_IDS) if (c[m]) out[m] = c[m]; return out; };   // материалы не дешевеют от расового бонуса — они одинаково ценны
  // #6: мягкий потолок на башни — каждая следующая башня у этой фракции ДОРОЖЕ предыдущей (анти-черепаха).
  // Так стена из 5 башен перестаёт быть авто-победой, но одиночная оборона остаётся доступной.
  function effBldCost(f, def) {
    const c = bldCost(f.race, def);
    if (def.id === 'tower') { const n = bldsOf(f.id).filter(b => b.id === 'tower').length; const mul = 1 + 0.6 * n; c.gold = Math.round(c.gold * mul); c.wood = Math.round((c.wood || 0) * mul); if (c.food) c.food = Math.round(c.food * mul); }
    return c;
  }
  const canPay = (f, c) => RES_KEYS.every(k => (f[k] || 0) >= (c[k] || 0));
  const pay = (f, c) => { for (const k of RES_KEYS) if (c[k]) f[k] = (f[k] || 0) - c[k]; };
  function addXP(fid, n) { const f = facOf(fid); f.xp += n; const nl = Math.floor(Math.sqrt(f.xp / 40)) + 1; if (nl > f.level) { f.level = nl; if (fid === 0) toastF(`${ic('star', 16)}<span>Уровень державы ${nl}!</span>`); } }

  /* ------------------------------------------------------------------ */
  /*  A* по тайлам (для приказов движения)                               */
  /* ------------------------------------------------------------------ */
  function astar(sx, sy, dx, dy) {
    sx = Math.round(sx); sy = Math.round(sy); dx = Math.round(dx); dy = Math.round(dy);
    if (!passT(dx, dy)) { const alt = nearestPass(dx, dy); if (!alt) return null; dx = alt.x; dy = alt.y; }
    if (sx === dx && sy === dy) return [{ x: dx, y: dy }];
    const key = (x, y) => y * G.grid.w + x;
    const open = [{ x: sx, y: sy, g: 0, f: Math.abs(sx - dx) + Math.abs(sy - dy) }];
    const came = {}, gsc = { [key(sx, sy)]: 0 }, seen = new Set();
    let iter = 0, max = 6000;
    while (open.length && iter++ < max) {
      let bi = 0; for (let i = 1; i < open.length; i++) if (open[i].f < open[bi].f) bi = i;
      const cur = open.splice(bi, 1)[0]; const ck = key(cur.x, cur.y);
      if (cur.x === dx && cur.y === dy) { const path = [{ x: dx, y: dy }]; let k = ck; while (came[k]) { const p = came[k]; path.push({ x: p.x, y: p.y }); k = key(p.x, p.y); } path.reverse(); return path; }
      if (seen.has(ck)) continue; seen.add(ck);
      for (const d of DIR8) {
        const nx = cur.x + d[0], ny = cur.y + d[1];
        if (!passT(nx, ny)) continue;
        if (d[0] && d[1]) { if (!passT(cur.x + d[0], cur.y) || !passT(cur.x, cur.y + d[1])) continue; } // не срезать углы
        const nk = key(nx, ny), step = (d[0] && d[1]) ? 1.41 : 1;
        const ng = cur.g + step;
        if (gsc[nk] == null || ng < gsc[nk]) { gsc[nk] = ng; came[nk] = { x: cur.x, y: cur.y }; open.push({ x: nx, y: ny, g: ng, f: ng + Math.hypot(nx - dx, ny - dy) }); }
      }
    }
    return null;
  }
  function nearestPass(x, y) { for (let r = 1; r <= 6; r++) for (const d of DIR8) { const nx = x + d[0] * r, ny = y + d[1] * r; if (passT(nx, ny)) return { x: nx, y: ny }; } return null; }

  /* ------------------------------------------------------------------ */
  /*  Приказы юнитам                                                      */
  /* ------------------------------------------------------------------ */
  function orderMoveGroup(units, tx, ty, aggressive) {
    const live = units.filter(u => u && u.hp > 0);
    if (!live.length) return;
    const slots = formation(tx, ty, live.length);
    live.forEach((u, i) => {
      const s = slots[i] || { x: tx, y: ty };
      const path = astar(u.x, u.y, s.x, s.y);
      u.path = path ? path.slice() : [{ x: Math.round(s.x), y: Math.round(s.y) }];
      if (u.path.length) u.path[u.path.length - 1] = { x: s.x, y: s.y };
      u.order = aggressive ? 'attackMove' : 'move'; u.tgtU = null; u.tgtB = null;
    });
    G.markers.push({ x: tx, y: ty, t: 1.0, atk: !!aggressive });
  }
  function formation(cx, cy, n) {
    const out = []; if (n === 1) return [{ x: cx, y: cy }];
    const cols = Math.ceil(Math.sqrt(n)); const gap = 0.9;
    for (let i = 0; i < n; i++) { const r = Math.floor(i / cols), c = i % cols; out.push({ x: cx + (c - cols / 2 + 0.5) * gap, y: cy + (r - cols / 2 + 0.5) * gap }); }
    return out;
  }
  function orderAttackUnit(units, target) { for (const u of units) { u.order = 'attackUnit'; u.tgtU = target; u.tgtB = null; u.path = null; } G.markers.push({ x: target.x, y: target.y, t: 1.0, atk: true }); }
  function orderAttackBld(units, b) { for (const u of units) { u.order = 'attackBld'; u.tgtB = b; u.tgtU = null; u.path = null; } G.markers.push({ x: b.gx, y: b.gy, t: 1.0, atk: true }); }

  /* ------------------------------------------------------------------ */
  /*  Симуляция (реальное время)                                         */
  /* ------------------------------------------------------------------ */
  function simulate(dt) {
    if (!G || G.over) return;
    dt = Math.min(dt, 0.05);
    G.time += dt;
    G.year = TIME.startYear + Math.floor(G.time / TIME.dayLength);
    // кулдауны игрока
    const p = facOf(0); if (p.gatherCd > 0) p.gatherCd = Math.max(0, p.gatherCd - dt);
    // #3: пассивный ручеёк дохода игроку (помимо «Сбора») — ~1 «сбор-эквивалент» за 8с от зданий,
    // чтобы экономика не упиралась только в темп викторины и армию можно было копить
    accruePassive(p, dt);
    // #2: предупреждение «Волна идёт!» за несколько секунд до конца перемирия
    const grc = G.diff.grace || 0;
    if (!G._waveWarned && grc > 0 && G.time >= grc - 6 && G.time < grc + 2 && aliveEnemies() > 0) {
      G._waveWarned = true;
      toastF(`${ic('flame', 16)}<span><b>⚠ Волна идёт!</b> Перемирие кончается — готовь оборону</span>`, 3200);
      vibF([50, 40, 50]); sndF('wrong');
    }
    // маркеры приказов
    for (const m of G.markers) m.t -= dt; G.markers = G.markers.filter(m => m.t > 0);
    // ракеты в полёте
    for (const ms of G.missiles) { ms.t += dt; const p = clamp(ms.t / ms.dur, 0, 1); ms.x = ms.sx + (ms.tx - ms.sx) * p; ms.y = ms.sy + (ms.ty - ms.sy) * p; }
    // #2 ПВО: перехват вражеских ракет в радиусе (шанс/сила растут с уровнем здания)
    tickAirDefense(dt);
    const boom = G.missiles.filter(ms => ms.t >= ms.dur && !ms._dead); G.missiles = G.missiles.filter(ms => ms.t < ms.dur && !ms._dead);
    for (const ms of boom) explodeMissile(ms);
    // #3 гражданские самолёты (аэропорты): полёт и прибытие с доходом
    tickPlanes(dt);
    for (const fx of G.fx) fx.t += dt; G.fx = G.fx.filter(fx => fx.t < fx.dur);
    // #1 напоминание об энергии (троттлинг), пока игрок обесточен
    if (facOf(0).era >= (ENERGY.era || 2) && underPowered(0)) {
      if (G._enWarnT == null || G.time - G._enWarnT > (ENERGY.warnEvery || 12)) {
        G._enWarnT = G.time;
        toastF(`<span>⚡ <b>Не хватает энергии</b> — построй станцию (Солнечная панель дешёвая). Добыча просела.</span>`, 3400);
        sndF('wrong');
      }
    } else G._enWarnT = null;
    // производство в зданиях + башни
    for (const b of G.buildings) tickBuilding(b, dt);
    // юниты: движение + бой
    for (const u of G.units) tickUnit(u, dt);
    separate(dt);
    // чистка мёртвых
    G.units = G.units.filter(u => u.hp > 0);
    // #1d: убираем павших из выделения КАЖДЫЙ тик и перерисовываем панель, чтобы «Выбрано: N» не врало
    if (G.sel.length) { const before = G.sel.length; G.sel = G.sel.filter(u => u.hp > 0); if (G.sel.length !== before) refreshPanel(); }
    if (G.selBld && G.buildings.indexOf(G.selBld) < 0) { G.selBld = null; refreshPanel(); }
    // #1b: сводка потерь игрока
    flushLosses();
    // боты
    for (const f of G.factions) { if (f.id === 0 || !f.alive) continue; f.thinkCd -= dt; if (f.thinkCd <= 0) { f.thinkCd = G.diff.think * (0.8 + Math.random() * 0.4); botThink(f); } }
    checkEnd();
  }

  function tickBuilding(b, dt) {
    // #3 аэропорт: периодически выпускает гражданский самолёт к своему/союзному аэропорту или ратуше
    if (b.def.airport) {
      b._planeCd = (b._planeCd == null ? Math.random() * 5 : b._planeCd) - dt;
      if (b._planeCd <= 0) {
        b._planeCd = 7 + Math.random() * 7;
        const dests = G.buildings.filter(o => o !== b && (o.id === 'airport' || o.id === 'townhall') && (o.fac === b.fac || allied(b.fac, o.fac)));
        if (dests.length) { const d = dests[rnd(dests.length)]; const dur = Math.max(2.5, dist(b.gx, b.gy, d.gx, d.gy) / 6); G.planes.push({ fac: b.fac, sx: b.gx, sy: b.gy, tx: d.gx, ty: d.gy, t: 0, dur, ally: d.fac !== b.fac, destFac: d.fac, seed: Math.random() * 6.283 }); }
      }
      return;
    }
    // производство материалов (Завод/Лесопилка) — идёт у всех фракций, пока здание стоит
    if (b.def.makes) accrueMaterials(b, dt);
    // ракетная шахта: разработка ракет
    if (b.def.missiles) {
      if (b.q && b.q.length) {
        b.q[0].t -= dt;
        if (b.q[0].t <= 0) {
          const j = b.q.shift();
          if (b.fac === 0) { b.ready = b.ready || []; b.ready.push(j.missile.id); toastF(`${ic('flame', 14)}<span>${esc(j.missile.name)} готова к пуску</span>`); }
          else { const tgt = enemyTarget(facOf(b.fac)); if (tgt) { const dur = Math.max(1, dist(b.gx, b.gy, tgt.gx, tgt.gy) / (j.missile.speed || 8)); G.missiles.push({ fac: b.fac, def: j.missile, sx: b.gx, sy: b.gy, tx: tgt.gx, ty: tgt.gy, x: b.gx, y: b.gy, t: 0, dur }); } }
        }
      }
      return;
    }
    // производство
    if (b.q.length) {
      b.q[0].t -= dt;
      if (b.q[0].t <= 0) {
        const job = b.q[0];
        if (popUsed(b.fac) + job.def.pop <= popCap(b.fac)) {
          b.q.shift();
          const s = nearSpot(b.gx, b.gy, false) || { x: b.gx, y: b.gy };
          const nu = spawnUnit(b.fac, job.def.id, s.x + (Math.random() - 0.5) * 0.6, s.y + (Math.random() - 0.5) * 0.6);
          if (b.fac === 0 && nu) toastF(`${uMenuIcon(job.def.id, 14)}<span>${esc(job.def.name)} готов${job.def.id === 'cavalry' ? 'а' : job.def.id === 'archer' ? 'ы' : ''}</span>`);
          if (b.rally && nu) orderMoveGroup([nu], b.rally.x, b.rally.y, true);
        } else { b.q[0].t = 0.5; } // ждём население
      }
    }
    // башня стреляет
    if (b.def.dmg && b.def.range) {
      b.cd -= dt;
      if (b.cd <= 0) {
        // #5: улучшенная башня бьёт сильнее и дальше (+22% урона, +10% дальности за уровень)
        const lvl = b.lvl || 1, rng = b.def.range * (1 + 0.1 * (lvl - 1)), dmg = b.def.dmg * (1 + 0.22 * (lvl - 1)) * towerMul(facOf(b.fac));
        let best = null, bd = rng;
        for (const u of G.units) { if (u.fac === b.fac || allied(b.fac, u.fac)) continue; const d = dist(u.x, u.y, b.gx, b.gy); if (d <= bd) { bd = d; best = u; } }
        if (best) { best.hp -= dmg; best.hitFx = 0.2; markCombat(best); b.cd = b.def.atkCd || 1.1; if (best.hp <= 0) onUnitKilled(best, b.fac); }
      }
    }
  }

  function enemyNear(u, range) {
    let best = null, bd = range;
    for (const o of G.units) { if (o.hp <= 0 || o.fac === u.fac || allied(u.fac, o.fac)) continue; const d = dist(u.x, u.y, o.x, o.y); if (d < bd) { bd = d; best = o; } }
    return best;
  }
  function enemyBldNear(u, range) {
    let best = null, bd = range;
    for (const b of G.buildings) { if (b.fac === u.fac || allied(u.fac, b.fac)) continue; const d = dist(u.x, u.y, b.gx, b.gy); if (d < bd) { bd = d; best = b; } }
    return best;
  }

  // переход из (ox,oy) в (nx,ny) допустим: целевой тайл проходим и не срезаем угол гор/воды
  function passStep(ox, oy, nx, ny) {
    if (!passT(nx, ny)) return false;
    const ocx = Math.round(ox), ocy = Math.round(oy), ncx = Math.round(nx), ncy = Math.round(ny);
    if (ocx !== ncx && ocy !== ncy) { if (!LAND(tileAt(ncx, ocy)) || !LAND(tileAt(ocx, ncy))) return false; }
    return true;
  }
  // прямая видимость по земле (для выбора: идти прямо или искать обход)
  function lineClear(ax, ay, bx, by) {
    const d = Math.hypot(bx - ax, by - ay); const n = Math.max(1, Math.ceil(d / 0.45));
    let px = ax, py = ay;
    for (let i = 1; i <= n; i++) { const t = i / n, nx = ax + (bx - ax) * t, ny = ay + (by - ay) * t; if (!passStep(px, py, nx, ny)) return false; px = nx; py = ny; }
    return true;
  }
  function tickUnit(u, dt) {
    if (u.hitFx > 0) u.hitFx -= dt;
    // страховка: если юнит каким-то образом оказался в непроходимом тайле — вытолкнуть
    if (!passT(u.x, u.y)) { const np = nearestPass(Math.round(u.x), Math.round(u.y)); if (np) { u.x = np.x; u.y = np.y; } }
    const t = u.type;
    // выбор цели
    if (u.order === 'attackUnit' && (!u.tgtU || u.tgtU.hp <= 0)) { u.tgtU = null; u.order = 'idle'; }
    if (u.order === 'attackBld' && (!u.tgtB || u.tgtB.hp <= 0)) { u.tgtB = null; u.order = 'idle'; }
    if ((u.order === 'idle' || u.order === 'attackMove')) {
      const e = enemyNear(u, AGGRO);
      if (e) { u.tgtU = e; }
      else if (u.order === 'idle') { const eb = enemyBldNear(u, AGGRO - 1); if (eb) u.tgtB = eb; }
    }
    // бой
    const target = (u.tgtU && u.tgtU.hp > 0) ? u.tgtU : null;
    const tb = (!target && u.tgtB && u.tgtB.hp > 0) ? u.tgtB : null;
    if (target || tb) {
      const tx = target ? target.x : tb.gx, ty = target ? target.y : tb.gy;
      const reach = t.range + (tb ? 0.7 : 0.2);
      const d = dist(u.x, u.y, tx, ty);
      if (d <= reach) {
        u.path = null;
        u.cd -= dt;
        if (u.cd <= 0) {
          u.cd = t.atkCd;
          const dmg = t.dmg * dmgMul(facOf(u.fac));
          if (target) { target.hp -= dmg; target.hitFx = 0.2; markCombat(target); if (target.hp <= 0) onUnitKilled(target, u.fac); }
          else { tb.hp -= dmg * (t.vsBld || 1); if (tb.fac === 0 && u.fac !== 0) warnAttack(tb); if (tb.hp <= 0) onBldKilled(tb, u.fac); }
        }
      } else if (lineClear(u.x, u.y, tx, ty)) {
        u.path = null; stepToward(u, tx, ty, dt);         // путь свободен — идём прямо
      } else {                                             // между нами препятствие — обходим по A*
        u.repathCd = (u.repathCd || 0) - dt;
        if (!u.path || !u.path.length || u.repathCd <= 0) { u.path = astar(u.x, u.y, tx, ty); u.repathCd = 1.0 + Math.random() * 0.6; if (u.path && u.path.length) u.path[u.path.length - 1] = { x: tx, y: ty }; }
        if (u.path && u.path.length) { if (stepToward(u, u.path[0].x, u.path[0].y, dt)) u.path.shift(); }
        else stepToward(u, tx, ty, dt);
      }
      return;
    }
    // движение по приказу
    if (u.path && u.path.length) {
      const wp = u.path[0];
      if (stepToward(u, wp.x, wp.y, dt)) u.path.shift();
      if (!u.path.length) u.order = 'idle';
    }
  }
  function stepToward(u, tx, ty, dt) {
    let dx = tx - u.x, dy = ty - u.y; const d = Math.hypot(dx, dy);
    if (d < 1e-4) return true;
    const step = u.type.speed * dt;
    let nx, ny;
    if (step >= d) { nx = tx; ny = ty; } else { nx = u.x + dx / d * step; ny = u.y + dy / d * step; }
    if (passStep(u.x, u.y, nx, ny)) { u.x = nx; u.y = ny; }          // честная проверка перехода (без клипа сквозь горы/углы)
    else if (passStep(u.x, u.y, nx, u.y)) u.x = nx;                  // скольжение вдоль стены по X
    else if (passStep(u.x, u.y, u.x, ny)) u.y = ny;                  // по Y
    return d - step <= 0.12;
  }
  function separate(dt) {
    const n = G.units.length;
    for (let i = 0; i < n; i++) {
      const a = G.units[i];
      for (let j = i + 1; j < n; j++) {
        const b = G.units[j];
        const dx = b.x - a.x, dy = b.y - a.y; const d2 = dx * dx + dy * dy;
        if (d2 > 0.3 || d2 < 1e-6) continue;                          // мягче: раздвигаем только при реальном наложении
        const d = Math.sqrt(d2), push = (0.55 - d) * 0.3;
        const ux = dx / d * push, uy = dy / d * push;
        if (passStep(a.x, a.y, a.x - ux, a.y - uy)) { a.x -= ux; a.y -= uy; }
        if (passStep(b.x, b.y, b.x + ux, b.y + uy)) { b.x += ux; b.y += uy; }
      }
    }
  }
  function warnAttack(b) {
    if (!G) return;
    const n = G.time;
    // помечаем задетое здание — для мигания на карте и миникарте
    if (b) { b._hurt = n; G._attackBld = b; }
    G._attackT = n;                                   // пока свежо — висит баннер «НА БАЗУ НАПАЛИ!»
    if (G._warnT != null && n - G._warnT < 6) return; // троттлим только звук/вибро/тост, не сам баннер
    G._warnT = n;
    toastF(`${ic('flame', 16)}<span><b>⚠ НА БАЗУ НАПАЛИ!</b></span>`, 2600);
    vibF([60, 50, 60, 50, 90]); sndF('wrong');
    updateBanner();
  }
  // база под атакой, если по нашему зданию били недавно
  const underAttack = () => G && G._attackT != null && (G.time - G._attackT) < 6;
  // наш отряд в бою недавно (для привлечения внимания к сражению, #1)
  const underCombat = () => G && G._combatT != null && (G.time - G._combatT) < 4;
  // #1c: отметить место боя, когда по НАШЕМУ юниту прилетело — чтобы подсветить и навести камеру
  function markCombat(u) { if (!u || u.fac !== 0) return; G._combatT = G.time; G._combatX = u.x; G._combatY = u.y; }
  // точка боя за экраном? (тогда покажем баннер «К бою» — иначе видно по вспышкам)
  function combatOffscreen() {
    if (!underCombat() || !cv || G._combatX == null) return false;
    const sx = isoX(G._combatX, G._combatY) * G.cam.scale + G.cam.ox, sy = isoY(G._combatX, G._combatY) * G.cam.scale + G.cam.oy;
    const cw = cv.clientWidth || 360, ch = cv.clientHeight || 480;
    return sx < 24 || sx > cw - 24 || sy < 24 || sy > ch - 24;
  }
  function locateBase() {
    if (!G || !cv) return;
    let b = (G._attackBld && G.buildings.indexOf(G._attackBld) >= 0) ? G._attackBld : null;
    if (!b) b = bldsOf(0).find(x => x.id === 'townhall') || bldsOf(0)[0];
    if (!b) return;
    const cw = cv.clientWidth || 360, ch = cv.clientHeight || 480;
    G.cam.ox = cw / 2 - isoX(b.gx, b.gy) * G.cam.scale;
    G.cam.oy = ch / 2 - (isoY(b.gx, b.gy) - TH) * G.cam.scale;
    clampCam(); sndF('tap');
  }
  function locateFight() {
    if (!G || !cv || G._combatX == null) return;
    const cw = cv.clientWidth || 360, ch = cv.clientHeight || 480;
    G.cam.ox = cw / 2 - isoX(G._combatX, G._combatY) * G.cam.scale;
    G.cam.oy = ch / 2 - (isoY(G._combatX, G._combatY) - TH) * G.cam.scale;
    clampCam(); sndF('tap');
  }
  function onUnitKilled(victim, killerFac) {
    victim.hp = 0;
    // #1a: видимый эффект гибели (крестик + облачко) на месте юнита
    if (G) G.fx.push({ kind: 'death', x: victim.x, y: victim.y, t: 0, dur: 0.6 });
    // звук гибели (троттлим, чтобы в свалке не трещало)
    if (G && (G._deathSndT == null || G.time - G._deathSndT > 0.28)) { sndF(victim.fac === 0 ? 'wrong' : 'tap'); G._deathSndT = G.time; }
    // #1b: считаем потери игрока → потом единый тост «−N · войско потеряно»
    if (victim.fac === 0 && G) { G._lossBuf = (G._lossBuf || 0) + 1; markCombat(victim); vibF(18); }
    if (killerFac != null) addXP(killerFac, 4);
    if (victim.fac !== killerFac && killerFac != null) addRel(victim.fac, killerFac, -4);
  }
  // #1b: раз в ~1.2с показываем сводный тост о потерях (не спамим на каждую смерть)
  function flushLosses() {
    if (!G || !G._lossBuf) return;
    if (G._lossToastT != null && G.time - G._lossToastT < 1.2) return;
    const n = G._lossBuf; G._lossBuf = 0; G._lossToastT = G.time;
    toastF(`${ic('shield', 15)}<span><b>−${n}</b> · войско потеряно</span>`, 1900);
  }
  // #1d: панель «Выбрано: N» не должна считать мёртвых — перерисовываем при изменении
  function refreshPanel() { const el = root; if (!el) return; const pan = el.querySelector('#st-panel'); if (pan) pan.innerHTML = panelHTML(); }
  function onBldKilled(b, killerFac) {
    b.hp = 0;
    // #5 анимация разрушения: обвал + пыль/обломки + догорающие руины вместо мгновенного исчезновения
    if (G) {
      const big = b.id === 'townhall' || b.id === 'factory' || b.id === 'nuclear';
      const tall = b.id === 'tower' || b.id === 'silo';
      G.fx.push({ kind: 'wreck', x: b.gx, y: b.gy, t: 0, dur: big ? 2.4 : 1.8, col: (facOf(b.fac) || {}).color || '#888', big, tall, seed: Math.random() * 6.283 });
      if (G._boomSndT == null || G.time - G._boomSndT > 0.2) { sndF('wrong'); G._boomSndT = G.time; }
      if (b.fac === 0) vibF([30, 30, 50]);
    }
    G.buildings = G.buildings.filter(x => x !== b);
    if (killerFac != null) addXP(killerFac, 12);
    if (b.id === 'townhall') eliminate(b.fac, killerFac);
  }
  function eliminate(fid, by) {
    const f = facOf(fid); if (!f || !f.alive) return;
    f.alive = false;
    G.buildings = G.buildings.filter(b => b.fac !== fid);
    G.units = G.units.filter(u => u.fac !== fid);
    if (fid !== 0) toastF(`${ic('flag', 16)}<span>«${esc(f.name)}» повержен${by === 0 ? ' тобой' : ''}!</span>`);
  }
  function checkEnd() {
    if (G.over) return true;
    const pAlive = bldsOf(0).some(b => b.id === 'townhall');
    if (!pAlive) { G.over = 'lose'; renderResult(); return true; }
    if (aliveEnemies() === 0) { G.over = 'win'; renderResult(); return true; }
    return false;
  }

  /* ------------------------------------------------------------------ */
  /*  Боты с разными характерами                                          */
  /* ------------------------------------------------------------------ */
  // 0 во время перемирия → 1 после того, как экономика/агрессия бота полностью разогналась (за ramp секунд)
  function graceRamp() {
    const grace = G.diff.grace || 0, ramp = G.diff.ramp || 150;
    if (G.time < grace) return 0;
    return clamp((G.time - grace) / Math.max(1, ramp), 0, 1);
  }
  const inGrace = () => G.time < (G.diff.grace || 0);
  // множитель дохода бота: в перемирие — крошечный ручеёк, после — плавный разгон до полного
  function botEcoFactor() {
    if (inGrace()) return G.diff.graceEco != null ? G.diff.graceEco : 0.35;
    return clamp(0.45 + 0.55 * graceRamp(), 0.45, 1);
  }
  // потолок зданий/войск у бота: низкий в перемирие, затем растёт до post* за ramp секунд
  const botBldCap = () => inGrace() ? (G.diff.graceBld || 5) : Math.round((G.diff.graceBld || 5) + ((G.diff.postBld || 18) - (G.diff.graceBld || 5)) * graceRamp());
  const botArmyCap = () => inGrace() ? (G.diff.graceArmy || 5) : Math.round((G.diff.graceArmy || 5) + ((G.diff.postArmy || 26) - (G.diff.graceArmy || 5)) * graceRamp());

  function botThink(f) {
    const w = f.pers ? f.pers.w : { eco: .6, army: .6, expand: .5, def: .5, aggro: .5, ally: .5, tech: .6 };
    const eco = G.diff.eco * botEcoFactor();  // раннее перемирие сильно тормозит экономику бота (баланс)
    // авто-добыча (боты не отвечают на слова)
    const y = gatherYield(f.id);
    f.gold += Math.round((y.gold + 6) * eco); f.food += Math.round((y.food + 5) * eco); f.wood += Math.round((y.wood + 4) * eco);
    f.uran += Math.round((y.uran || 0) * eco) + (f.era >= 4 ? Math.round(1.5 * eco) : 0); // уран в эпоху будущего
    // развитие эпохи (боты — без слов): есть минимум времени на эпоху (eraGate), чтобы не улетали в будущее
    const cap = G.diff.eraCap || 2, gate = G.diff.eraGate || 120;
    const canEra = f.era < cap && G.time >= (f.era + 1) * gate && bldsOf(f.id).some(b => b.id === 'academy');
    let saveEra = false;
    if (canEra) { const c = eraCost(f.era + 1); if (canPay(f, c) && Math.random() < (w.tech || .6) * 0.4) { pay(f, c); f.era++; } else if (f.gold < c.gold && Math.random() < (w.tech || .6) * 0.6) saveEra = true; }
    // строительство
    const myB = bldsOf(f.id);
    const counts = {}; for (const b of myB) counts[b.id] = (counts[b.id] || 0) + 1;
    let wish = null;
    const nMil = (counts.barracks || 0) + (counts.military || 0);
    // #1 энергия: обесточенный бот первым делом строит дешёвую станцию (сам не попадает в тупик)
    if (f.era >= (ENERGY.era || 2) && underPowered(f.id)) wish = (f.era >= 4 && (f.uran || 0) >= 20 && Math.random() < 0.4) ? 'nuclear' : (Math.random() < 0.35 && canPay(f, effBldCost(f, bldDef('coal')))) ? 'coal' : 'solar';
    else if (!counts.academy && Math.random() < (w.tech || .6)) wish = 'academy';
    else if (f.era >= 2 && !counts.factory && Math.random() < w.army) wish = 'factory';
    else if (f.era >= 2 && counts.factory && !counts.sawmill && (f.brick || 0) >= 6 && Math.random() < (w.eco || .6)) wish = 'sawmill';
    else if (f.era >= 3 && (counts.pvo || 0) < 1 && Math.random() < (w.def || .5)) wish = 'pvo';       // #2 боты закрывают небо
    else if (f.era >= 3 && !counts.airport && Math.random() < (w.eco || .6) * 0.5) wish = 'airport';    // #3 боты строят аэропорт
    else if (f.era >= 4 && !counts.silo && Math.random() < w.aggro) wish = 'silo';
    else if (f.era >= 4 && !counts.uranmine && uranTileNear(f)) wish = 'uranmine';
    else if (Math.random() < w.eco && (counts.farm || 0) < 2 + Math.round(w.eco * 2)) wish = 'farm';
    else if (Math.random() < w.eco * 0.8 && goldTileNear(f) && (counts.mine || 0) < 2) wish = 'mine';
    else if (f.era >= 1 && Math.random() < w.army && nMil < 1 + Math.round(w.army * 2)) wish = Math.random() < 0.5 ? 'barracks' : 'military';
    else if (Math.random() < w.army && (counts.barracks || 0) < 2) wish = 'barracks';
    else if (Math.random() < w.def && (counts.tower || 0) < 1 + Math.round(w.def * 3)) wish = 'tower';
    else if (Math.random() < w.expand) wish = 'house';
    // потолок построек: в перемирие бот не застраивает всю карту, после — плавно расширяется
    if (wish && !saveEra && myB.length < botBldCap()) botBuild(f, wish);
    // ракеты (эпоха будущего)
    if (f.era >= 4) { const silo = bldsOf(f.id).find(b => b.id === 'silo'); if (silo && (silo.q || []).length < 1 && Math.random() < w.aggro * 0.3) { const opts = MISSILES.filter(m => canPay(f, m.cost)); if (opts.length) { const m = opts[rnd(opts.length)]; pay(f, m.cost); silo.q = silo.q || []; silo.q.push({ missile: m, t: m.build }); } } }
    // найм (разнообразно)
    botTrain(f, w);
    // улучшения
    if (Math.random() < 0.3) botUpgrade(f, w);
    // материалы: иногда улучшаем своё здание за Кирпич/Доску
    if (Math.random() < 0.25) botMatUpgrade(f, w);
    // лёгкая торговля с другими ботами + предложение торговли игроку
    botTrade(f, w);
    // манёвры армией
    botArmy(f, w);
    // дипломатия
    for (const o of G.factions) {
      if (o.id === f.id || !o.alive) continue;
      if (o.id > f.id) { const border = near(f, o); addRel(f.id, o.id, border ? -(1 + Math.round((1 - w.ally) * 3)) : Math.round(w.ally * 2)); if (Math.random() < 0.1) addRel(f.id, o.id, (Math.random() < w.ally) ? 16 : -16); }
    }
    if (Math.random() < 0.3) { const border = near(f, facOf(0)); const d = border ? -1 : Math.round(w.ally * 2); addRel(0, f.id, (f._war0 && d > 0) ? 0 : d); }
  }
  function goldTileNear(f) { for (const b of bldsOf(f.id)) for (let dx = -BUILD_RADIUS; dx <= BUILD_RADIUS; dx++) for (let dy = -BUILD_RADIUS; dy <= BUILD_RADIUS; dy++) { const t = tileAt(b.gx + dx, b.gy + dy); if (t && t.gold && !bldAt(t.x, t.y)) return t; } return null; }
  function uranTileNear(f) { for (const b of bldsOf(f.id)) for (let dx = -BUILD_RADIUS; dx <= BUILD_RADIUS; dx++) for (let dy = -BUILD_RADIUS; dy <= BUILD_RADIUS; dy++) { const t = tileAt(b.gx + dx, b.gy + dy); if (t && t.uran && !bldAt(t.x, t.y)) return t; } return null; }
  function near(a, b) { for (const ba of bldsOf(a.id)) for (const bb of bldsOf(b.id)) if (Math.abs(ba.gx - bb.gx) + Math.abs(ba.gy - bb.gy) < 10) return true; return false; }
  function botBuild(f, id) {
    const def = bldDef(id); if (!def || def.era > f.era) return;
    const c = effBldCost(f, def); if (!canPay(f, c)) return;
    const spot = botPlace(f, def);
    if (spot) { pay(f, c); addBuilding(f.id, id, spot.x, spot.y, false); }
  }
  function botPlace(f, def) {
    const myB = bldsOf(f.id); if (!myB.length) return null;
    for (let tries = 0; tries < 28; tries++) {
      const anchor = myB[rnd(myB.length)];
      const x = anchor.gx + rnd(2 * BUILD_RADIUS + 1) - BUILD_RADIUS, y = anchor.gy + rnd(2 * BUILD_RADIUS + 1) - BUILD_RADIUS;
      const t = tileAt(x, y); if (!t || !buildableTerr(t) || bldAt(x, y)) continue;
      if (def.req === 'gold' && !t.gold) continue;
      if (def.req === 'uran' && !t.uran) continue;
      return { x, y };
    }
    return null;
  }
  function botTrain(f, w) {
    const prod = bldsOf(f.id).filter(b => b.def.produces && b.q.length < 2);
    if (!prod.length) return;
    if (popUsed(f.id) >= popCap(f.id)) return;
    // потолок армии: в перемирие — маленький (соизмеримо с игроком), после — плавно растёт за ramp секунд
    if (unitsOf(f.id).length >= botArmyCap()) return;
    // не ставим юнита в очередь каждый «тик» — найм размерен (в перемирие ещё реже)
    if (Math.random() > 0.35 + (w.army || .5) * 0.5) return;
    if (inGrace() && Math.random() > 0.45) return;
    const b = prod[rnd(prod.length)];
    const opts = b.def.produces.filter(id => unitDef(id).era <= f.era);
    if (!opts.length) return;
    let uid = opts[rnd(opts.length)];
    // предпочтения по характеру/эпохе: тянутся к сильнейшему доступному
    if (w.aggro > 0.6) { for (const pref of ['mech', 'tank', 'ram', 'cannon']) if (opts.includes(pref) && Math.random() < 0.5) { uid = pref; break; } }
    if (w.army > 0.6) { for (const pref of ['tank', 'cavalry', 'rifle', 'musket']) if (opts.includes(pref) && Math.random() < 0.4) { uid = pref; break; } }
    // #6: против вражеских башен ИИ тянется к осадным/дальнобойным (ломать черепаху, а не гибнуть в ближнем).
    // Чем выше сложность — тем надёжнее этот выбор (на высшей ИИ реально угрожает туртлу).
    if (enemyTowers(f)) { const bias = 0.5 + (G.diff.star || 0) * 0.22; for (const pref of ['cannon', 'ram', 'tank', 'mech', 'rifle', 'musket', 'archer']) if (opts.includes(pref) && Math.random() < bias) { uid = pref; break; } }
    const def = unitDef(uid), c = uCost(def);
    if (!canPay(f, c)) return;
    pay(f, c); b.q.push({ def, t: trainTime(f, def, b) });
  }
  function botUpgrade(f, w) {
    const order = w.eco > w.army ? ['eco', 'army', 'def'] : (w.def > w.army ? ['def', 'army', 'eco'] : ['army', 'eco', 'def']);
    for (const tr of order) { const up = UPGRADES.find(u => u.id === tr); if (up && f.up[tr] < upMax(up, f)) { const c = up.cost(f.up[tr] + 1); if (canPay(f, c)) { pay(f, c); f.up[tr]++; return; } } }
  }
  function botArmy(f, w) {
    const army = unitsOf(f.id);
    if (!army.length) return;
    const myTH = bldsOf(f.id).find(b => b.id === 'townhall');
    // всегда защищаем базу от вторжения
    const threat = myTH ? G.units.find(u => u.fac !== f.id && !allied(f.id, u.fac) && dist(u.x, u.y, myTH.gx, myTH.gy) < 9) : null;
    if (threat) { orderAttackUnit(army, threat); return; }
    // РАННЕЕ ПЕРЕМИРИЕ: в начале игры боты не нападают
    const grace = G.diff.grace || 120;
    if (G.time < grace) { if (myTH && Math.random() < 0.3) orderMoveGroup(army, myTH.gx + rnd(5) - 2, myTH.gy + rnd(5) - 2, false); return; }
    // нарастающая агрессия после перемирия
    const ramp = clamp((G.time - grace) / (G.diff.ramp || 150), 0, 1);
    const aggro = w.aggro * (0.3 + 0.7 * ramp);
    const pushAt = Math.max(4, Math.round(6 + (1 - w.aggro) * 8 - ramp * 7)); // порог атаки падает со временем
    if (w.def > 0.85 && ramp < 0.55) { if (myTH && Math.random() < 0.4) orderMoveGroup(army, myTH.gx + rnd(5) - 2, myTH.gy + rnd(5) - 2, false); return; }
    if (army.length >= pushAt && Math.random() < aggro) {
      let tgt = enemyTarget(f);
      // #6: ломаем черепаху — если у врага есть башни и у нас набралось ≥2 осадных/дальнобойных,
      // фокусируем именно башню этими юнитами (ближний бой не бросаем в мясорубку под башни).
      const siege = army.filter(u => u.type.kind === 'siege' || u.type.kind === 'rng' || u.type.kind === 'tank' || u.type.kind === 'mech');
      const tt = towerTargetFor(f);
      const breakTowers = !!tt && siege.length >= 2;
      if (breakTowers) tgt = tt;
      if (tgt) {
        // #2: первая волна нарастает — в первые секунды после перемирия бот бросает в бой ЛИШЬ часть армии,
        // растущую до полной за diff.wave секунд (остальные ждут дома). Новичок переживает первый натиск.
        const sinceGrace = G.time - grace, wave = G.diff.wave || 45;
        const commit = clamp(0.3 + 0.7 * (sinceGrace / wave), 0.3, 1);
        let force = breakTowers ? siege : army;
        if (commit < 0.999 && force.length > 2) {
          const n = Math.max(2, Math.round(force.length * commit));
          const tx = tgt.gx != null ? tgt.gx : tgt.x, ty = tgt.gy != null ? tgt.gy : tgt.y;
          force = force.slice().sort((a, b) => dist(a.x, a.y, tx, ty) - dist(b.x, b.y, tx, ty)).slice(0, n);
        }
        if (tgt.gx != null) orderAttackBld(force, tgt); else orderAttackUnit(force, tgt);
      }
    }
  }
  // бот улучшает одно из своих зданий, если хватает материалов
  function botMatUpgrade(f, w) {
    const cand = bldsOf(f.id).filter(b => bldUpgradeCost(b) && canPay(f, bldUpgradeCost(b)));
    if (!cand.length) return;
    // приоритет — производящим/экономическим зданиям
    cand.sort((a, b) => (b.def.makes || b.def.gold ? 1 : 0) - (a.def.makes || a.def.gold ? 1 : 0));
    const b = cand[0], c = bldUpgradeCost(b);
    pay(f, c); b.lvl = (b.lvl || 1) + 1; const grow = 1 + (BLD_UPGRADE.hpMul || 0.3); b.maxHp = Math.round(b.maxHp * grow); b.hp = Math.round(b.hp * grow);
  }
  // лёгкая торговля: бот сбывает излишек материала тому, кто в нём нуждается; изредка зовёт игрока
  function botTrade(f, w) {
    const qty = TRADE.qty || 5;
    for (const m of MATERIALS) {
      if (!facMakes(f.id, m.id) || (f[m.id] || 0) < qty * 2) continue;     // продаём только при явном излишке
      // ищем покупателя среди ДРУГИХ ботов (не воюем, он не производит сам)
      const buyer = G.factions.find(o => o.id !== 0 && o.id !== f.id && o.alive && !atWar(f.id, o.id) && !facMakes(o.id, m.id) && o.gold >= (TRADE[m.id] ? TRADE[m.id].sell * qty : 999));
      if (buyer && Math.random() < 0.3 * (w.eco || .6)) {
        const p = (TRADE[m.id].sell) * qty; f[m.id] -= qty; buyer[m.id] = (buyer[m.id] || 0) + qty; buyer.gold -= p; f.gold += p; addRel(f.id, buyer.id, TRADE.relGain || 2);
      }
    }
    // предложение торговли игроку (если не воюем и есть взаимный интерес), с троттлингом
    if (atWar(0, f.id) || f._wantsTrade) return;
    if (G._offerT != null && G.time - G._offerT < 35) return;
    const canOfferSell = MATERIALS.some(m => facMakes(f.id, m.id) && (f[m.id] || 0) >= qty && !facMakes(0, m.id));  // у них есть то, чего у игрока нет
    const canOfferBuy = MATERIALS.some(m => !facMakes(f.id, m.id) && facMakes(0, m.id) && (facOf(0)[m.id] || 0) >= qty); // игрок производит то, что им нужно
    if ((canOfferSell || canOfferBuy) && Math.random() < 0.12) {
      f._wantsTrade = true; G._offerT = G.time;
      toastF(`${ic('swap', 15)}<span>«${esc(f.name)}» предлагает торговлю — открой ${ic('flag', 12)} Дипломатию</span>`, 3600);
      vibF(12);
    }
  }
  function enemyTarget(f) {
    const myTH = bldsOf(f.id)[0]; if (!myTH) return null;
    let best = null, bd = 1e9;
    for (const b of G.buildings) { if (b.fac === f.id || allied(f.id, b.fac)) continue; const d = Math.hypot(b.gx - myTH.gx, b.gy - myTH.gy) - (b.id === 'townhall' ? 6 : 0); if (d < bd) { bd = d; best = b; } }
    return best;
  }
  // #6: у кого-то рядом есть вражеские башни? и ближайшая такая башня (её ИИ бьёт в первую очередь осадой)
  const enemyTowers = f => G.buildings.some(b => b.id === 'tower' && b.fac !== f.id && !allied(f.id, b.fac));
  function towerTargetFor(f) {
    const myTH = bldsOf(f.id)[0]; if (!myTH) return null;
    let best = null, bd = 1e9;
    for (const b of G.buildings) { if (b.id !== 'tower' || b.fac === f.id || allied(f.id, b.fac)) continue; const d = Math.hypot(b.gx - myTH.gx, b.gy - myTH.gy); if (d < bd) { bd = d; best = b; } }
    return best;
  }

  /* ------------------------------------------------------------------ */
  /*  Действия игрока                                                     */
  /* ------------------------------------------------------------------ */
  function doGather() {
    const f = facOf(0);
    if (G.busy || f.gatherCd > 0) return;
    // #3: доход «Сбора» заметно щедрее, а первые сборы ещё богаче — чтобы армию реально было на что собрать
    const base = gatherYield(0);
    const gn = f._gathers || 0;
    const boost = gn < 4 ? 2.2 : 1.5;          // первые 4 сбора — ×2.2, далее ×1.5
    const kick = gn < 4 ? 10 : 4;              // плюс стартовый бонус золота
    const y = {
      gold: Math.round(base.gold * boost) + kick,
      food: Math.round(base.food * boost) + Math.round(kick * 0.6),
      wood: Math.round(base.wood * boost) + Math.round(kick * 0.6),
      uran: base.uran || 0,
    };
    G.busy = true;
    wtask({
      lang: mainLang(), type: 'mix', difficulty: clamp(1 + (G.diff.wt || 1), 1, 4),
      title: 'Сбор дани', reward: `+${y.gold} золота · +${y.food} еды · +${y.wood} дерева`,
      onDone: ok => {
        G.busy = false;
        f._gathers = gn + 1;
        if (ok) { f.gold += y.gold; f.food += y.food; f.wood += y.wood; f.uran += y.uran || 0; addXP(0, 5); sndF('right'); toastF(`${COINIC}<span>+${y.gold} · ${foodSVG(14)}+${y.food} · ${woodSVG(14)}+${y.wood}${y.uran ? ' · ☢+' + y.uran : ''}</span>`); }
        else { f.gold += Math.round(y.gold * 0.3); f.food += Math.round(y.food * 0.3); f.wood += Math.round(y.wood * 0.3); f.uran += Math.round((y.uran || 0) * 0.3); toastF('<span>Казна пополнилась скудно</span>'); }
        f.gatherCd = 4; renderChrome();
      },
    });
  }
  // валидные тайлы под постройку def для фракции fid (в радиусе своих зданий)
  function placeValid(def, fid) {
    const mine = bldsOf(fid); if (!mine.length) return [];
    const out = [], seen = new Set();
    for (const b of mine) for (let dx = -BUILD_RADIUS; dx <= BUILD_RADIUS; dx++) for (let dy = -BUILD_RADIUS; dy <= BUILD_RADIUS; dy++) {
      if (Math.abs(dx) + Math.abs(dy) > BUILD_RADIUS) continue;
      const x = b.gx + dx, y = b.gy + dy, k = x + ',' + y; if (seen.has(k)) continue; seen.add(k);
      const t = tileAt(x, y); if (!t || !buildableTerr(t) || bldAt(x, y)) continue;
      if (def.req === 'gold' && !t.gold) continue;
      if (def.req === 'uran' && !t.uran) continue;
      out.push(t);
    }
    return out;
  }
  // причина, по которой здание нельзя строить сейчас ('' = можно)
  function buildReason(def, f) {
    if (def.era > f.era) return 'эпоха: ' + eraName(def.era);
    const c = effBldCost(f, def);
    if (f.wood < c.wood) return 'мало древесины';
    for (const m of MATERIALS) if (c[m.id] && (f[m.id] || 0) < c[m.id]) return 'нужен ' + m.name.toLowerCase();
    if (!canPay(f, c)) return 'мало ресурсов';
    if (!placeValid(def, f.id).length) return def.req === 'gold' ? 'нет жилы рядом' : def.req === 'uran' ? 'нет урана рядом' : 'нет места';
    return '';
  }
  function tryPlace(gx, gy) {
    const id = G.placing; const def = bldDef(id); if (!def) return;
    const f = facOf(0); const t = tileAt(gx, gy);
    if (!t || !buildableTerr(t)) { toastF('<span>Тут строить нельзя</span>'); return; }
    if (bldAt(gx, gy)) { toastF('<span>Тайл занят</span>'); return; }
    if (def.era > f.era) { toastF('<span>Недоступно в этой эпохе</span>'); return; }
    if (def.req === 'gold' && !t.gold) { toastF('<span>Шахту — только на золотой жиле</span>'); return; }
    if (def.req === 'uran' && !t.uran) { toastF('<span>Урановую шахту — только на урановой жиле</span>'); return; }
    if (!bldsOf(0).some(b => Math.abs(b.gx - gx) + Math.abs(b.gy - gy) <= BUILD_RADIUS)) { toastF('<span>Слишком далеко от своих зданий</span>'); return; }
    const c = effBldCost(f, def);
    if (f.wood < c.wood) { toastF(`${woodSVG(14)}<span>Нужна древесина: ${c.wood}</span>`); sndF('wrong'); return; }
    for (const m of MATERIALS) if (c[m.id] && (f[m.id] || 0) < c[m.id]) { toastF(`${matSVG(m.id, 14)}<span>Нужно ${esc(m.name)}: ${c[m.id]} — делай на Заводе/Лесопилке</span>`); sndF('wrong'); return; }
    if (!canPay(f, c)) { toastF('<span>Не хватает золота или еды</span>'); sndF('wrong'); return; }
    pay(f, c); addBuilding(0, id, gx, gy, false); sndF('tap'); vibF(8);
    G.placing = null; G.placeSet = null; G._ghost = null;
    toastF(`<span>${esc(def.name)} построен${def.id === 'farm' || def.id === 'mine' ? 'а' : ''}</span>`); renderChrome();
  }
  function doTrain(b, uid) {
    const def = unitDef(uid); if (!def) return;
    const f = facOf(0);
    if (def.era > f.era) { toastF('<span>Нужна более поздняя эпоха</span>'); return; }
    if (b.q.length >= 5) { toastF('<span>Очередь полна</span>'); return; }
    if (popUsed(0) + def.pop > popCap(0)) { toastF('<span>Предел населения — строй дома</span>'); sndF('wrong'); return; }
    const c = uCost(def);
    if (!canPay(f, c)) { toastF('<span>Не хватает ресурсов</span>'); sndF('wrong'); return; }
    pay(f, c); b.q.push({ def, t: trainTime(f, def, b) }); sndF('tap'); renderChrome();
  }
  const upMax = (up, fac) => up.max + fac.era;   // эпоха открывает новые уровни улучшений
  function doUpgrade(trackId) {
    const up = UPGRADES.find(u => u.id === trackId); if (!up) return;
    const f = facOf(0); if (f.up[trackId] >= upMax(up, f)) { toastF('<span>Потолок этой эпохи</span>'); return; }
    const c = up.cost(f.up[trackId] + 1);
    if (!canPay(f, c)) { toastF('<span>Не хватает ресурсов</span>'); sndF('wrong'); return; }
    pay(f, c); f.up[trackId]++; sndF('right'); vibF(10);
    toastF(`${ic('star', 15)}<span>${esc(up.name)} → ур.${f.up[trackId]}</span>`); renderUpgrades();
  }

  /* ---- исследования (переход в новую эпоху, word-gated) ---- */
  function doResearch() {
    if (G.busy) return;
    const f = facOf(0);
    if (f.era >= ERAS.length - 1) { toastF('<span>Достигнута последняя эпоха</span>'); return; }
    if (!bldsOf(0).some(b => b.id === 'academy')) { toastF('<span>Нужна Академия</span>'); return; }
    const toEra = f.era + 1;
    if (!f.research) { const c = eraCost(toEra); if (!canPay(f, c)) { toastF('<span>Не хватает ресурсов на развитие</span>'); sndF('wrong'); return; } pay(f, c); f.research = { to: toEra, need: eraNeed(toEra), got: 0 }; }
    G.busy = true;
    wtask({
      lang: mainLang(), type: 'mix', difficulty: clamp(1 + (G.diff.wt || 1), 1, 4),
      title: 'Исследование · ' + eraName(toEra), reward: `Прогресс эпохи ${f.research.got + 1}/${f.research.need}`,
      onDone: ok => {
        G.busy = false;
        if (ok) { f.research.got++; sndF('right'); if (f.research.got >= f.research.need) { f.era = toEra; f.research = null; vibF(22); toastF(`${ic('star', 18)}<span>Новая эпоха: ${esc(eraName(toEra))}!</span>`, 3400); } else toastF(`${ic('book', 15)}<span>Исследование ${f.research.got}/${f.research.need}</span>`); }
        else { sndF('wrong'); toastF('<span>Исследование застопорилось</span>'); }
        renderAcademy();
      },
    });
  }

  /* ---- ракеты: разработка, пуск, полёт, взрыв ---- */
  const uCost = u => ({ gold: u.cost.gold || 0, food: u.cost.food || 0, wood: u.cost.wood || 0, uran: u.cost.uran || 0 });
  function doDevelopMissile(silo, mid) {
    const m = missDef(mid); if (!m) return; const f = facOf(0);
    silo.q = silo.q || []; if (silo.q.length >= 3) { toastF('<span>Очередь полна</span>'); return; }
    if ((m.cost.uran || 0) > f.uran) { toastF('<span>Нужен уран — построй урановую шахту</span>'); sndF('wrong'); return; }
    if (!canPay(f, m.cost)) { toastF('<span>Не хватает ресурсов</span>'); sndF('wrong'); return; }
    pay(f, m.cost); silo.q.push({ missile: m, t: m.build }); sndF('tap'); renderSilo(silo);
  }
  function startLaunch(silo, mid) { if (!(silo.ready || []).includes(mid)) return; G.launch = { silo, mid }; closeSub(); toastF('<span>Наведение: тапни — навести прицел (карту можно двигать), <b>двойной тап</b> — пуск</span>', 4200); renderChrome(); }
  function fireMissile(gx, gy) {
    const silo = G.launch.silo, m = missDef(G.launch.mid);
    const i = (silo.ready || []).indexOf(G.launch.mid); if (i >= 0) silo.ready.splice(i, 1);
    const dur = Math.max(1.0, dist(silo.gx, silo.gy, gx, gy) / (m.speed || 8));
    G.missiles.push({ fac: silo.fac, def: m, sx: silo.gx, sy: silo.gy, tx: gx, ty: gy, x: silo.gx, y: silo.gy, t: 0, dur });
    G.fx.push({ kind: 'launch', x: silo.gx, y: silo.gy, t: 0, dur: 0.6, seed: Math.random() * 6.283 });  // дымок старта
    G.launch = null; sndF('tap'); vibF(15); renderChrome();
  }
  function explodeMissile(ms) {
    const d = ms.def;
    // #5 ядерный гриб держится заметно дольше (медленный столб + долгое оседающее облако)
    const dur = d.id === 'nuke' ? 5.0 : d.id === 'ballistic' ? 1.0 : 0.8;
    G.fx.push({ kind: 'boom', x: ms.tx, y: ms.ty, t: 0, dur, max: d.radius, mid: d.id, nuke: d.id === 'nuke', seed: Math.random() * 6.283 });
    sndF('win'); vibF(d.id === 'nuke' ? [40, 30, 60, 30, 90] : 25);
    for (const u of G.units) { if (u.fac === ms.fac || allied(ms.fac, u.fac)) continue; const dd = dist(u.x, u.y, ms.tx, ms.ty); if (dd <= d.radius) { u.hp -= d.dmg * (1 - dd / d.radius * 0.55); u.hitFx = 0.3; if (u.hp <= 0) onUnitKilled(u, ms.fac); } }
    for (const b of G.buildings.slice()) { if (b.fac === ms.fac || allied(ms.fac, b.fac)) continue; const dd = dist(b.gx, b.gy, ms.tx, ms.ty); if (dd <= d.radius) { b.hp -= d.dmg * (1 - dd / d.radius * 0.5); if (b.fac === 0) warnAttack(b); if (b.hp <= 0) onBldKilled(b, ms.fac); } }
    G.units = G.units.filter(u => u.hp > 0);
    if (ms.fac === 0) toastF(`${ic('flame', 16)}<span>${esc(d.name)} поразила цель!</span>`);
    else { const th = bldsOf(0)[0]; if (th && dist(th.gx, th.gy, ms.tx, ms.ty) < d.radius + 4) toastF(`${ic('flame', 16)}<span>По нам выпустили ${esc(d.name)}!</span>`); }
  }
  // #2 ПВО: вражеские ракеты, летящие сквозь радиус ПВО, сбиваются (взрыв в воздухе).
  // Шанс/сила перехвата растут с УРОВНЕМ улучшения здания — лучше апгрейд = надёжнее небо.
  function tickAirDefense(dt) {
    if (!G.missiles.length) return;
    const aa = G.buildings.filter(b => b.def.aa);
    if (!aa.length) return;
    for (const ms of G.missiles) {
      if (ms._dead) continue;
      for (const b of aa) {
        if (b.fac === ms.fac || allied(b.fac, ms.fac)) continue;     // своё/союзное ПВО не трогает
        const lvl = b.lvl || 1, rng = b.def.range * (1 + 0.08 * (lvl - 1));
        if (dist(ms.x, ms.y, b.gx, b.gy) > rng) continue;
        const rate = (b.def.aaChance || 0.9) * (1 + 0.3 * (lvl - 1));
        if (Math.random() < 1 - Math.exp(-rate * dt)) {
          ms._dead = true;
          const p = clamp(ms.t / ms.dur, 0, 1), arcH = ms.def.id === 'ballistic' ? 72 : ms.def.id === 'nuke' ? 60 : ms.def.id === 'cruise' ? 30 : 42;
          G.fx.push({ kind: 'boom', x: ms.x, y: ms.y, t: 0, dur: 0.55, max: 1.1, mid: 'intercept', nuke: false, seed: Math.random() * 6.283, air: Math.sin(p * Math.PI) * arcH + 6 });
          sndF('tap');
          if (ms.fac === 0) toastF(`${ic('shield', 14)}<span>Нашу «${esc(ms.def.name)}» сбило ПВО врага</span>`, 2200);
          else if (b.fac === 0) { toastF(`${ic('shield', 14)}<span>ПВО сбило «${esc(ms.def.name)}» врага!</span>`, 2400); vibF(12); }
          break;
        }
      }
    }
  }
  // #3 гражданские самолёты: летят аэропорт→аэропорт/ратуша (своё/союзное), на прилёте дают доход,
  // союзный рейс — авиаторговля (доход обоим + капля отношений).
  function tickPlanes(dt) {
    if (!G.planes.length) return;
    for (const pl of G.planes) pl.t += dt;
    const done = G.planes.filter(pl => pl.t >= pl.dur); G.planes = G.planes.filter(pl => pl.t < pl.dur);
    for (const pl of done) {
      const f = facOf(pl.fac); if (f && f.alive) f.gold += 3;
      if (pl.ally) { const o = facOf(pl.destFac); if (o && o.alive) { o.gold += 3; addRel(pl.fac, pl.destFac, 1); } }
    }
  }
  // #3 мгновенная переброска: выбранный отряд (или вся армия) телепортируется к аэропорту — авиалифт
  function doAirlift(airport) {
    if (!airport || airport.fac !== 0) return;
    let group = G.sel.filter(u => u && u.hp > 0 && u.fac === 0);
    if (!group.length) group = unitsOf(0);
    if (!group.length) { toastF('<span>Нет войск для переброски</span>'); sndF('wrong'); return; }
    if (airport._alCd && G.time < airport._alCd) { toastF(`<span>Аэропорт перезаряжается (${Math.ceil(airport._alCd - G.time)}с)</span>`); return; }
    airport._alCd = G.time + 12;
    for (const u of group) { const s = nearSpot(airport.gx, airport.gy, false) || { x: airport.gx, y: airport.gy }; u.x = s.x + (Math.random() - 0.5); u.y = s.y + (Math.random() - 0.5); u.path = null; u.order = 'idle'; u.tgtU = null; u.tgtB = null; }
    G.fx.push({ kind: 'airlift', x: airport.gx, y: airport.gy, t: 0, dur: 0.8, seed: Math.random() * 6.283 });
    sndF('win'); vibF(12); toastF(`${ic('shield', 14)}<span>Переброшено по воздуху: ${group.length}</span>`); closeSub(); renderChrome();
  }
  // #1: объявить войну — разрывает союз и гарантированно ставит отношения ниже порога войны,
  // после чего юниты/башни/ракеты игрока снова наносят урон этой фракции (проверки идут по ЖИВОМУ allied/atWar).
  function doDeclareWar(fid) {
    const o = facOf(fid); if (!o || !o.alive) return;
    const wasAlly = allied(0, fid);
    setRel(0, fid, Math.min(rel(0, fid), WARTH - 20));   // −60: уверенно состояние войны
    o._war0 = true;                                       // игрок объявил войну — бот сам не мирится
    sndF('wrong'); vibF([40, 30, 60]);
    toastF(`${ic('flame', 16)}<span>Война объявлена «${esc(o.name)}»${wasAlly ? ' · союз разорван' : ''}! Теперь по ним бьют войска и ракеты</span>`, 3200);
    renderDiplomacy();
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
        else { addRel(0, fid, -22); sndF('wrong'); toastF(`${ic('x', 16)}<span>Переговоры сорваны · −22</span>`); }
        renderDiplomacy();
      },
    });
  }

  /* ---- улучшение отдельного здания за материалы (сток Кирпича/Доски) ---- */
  const bldLvl = b => b.lvl || 1;
  function bldUpgradeCost(b) { const n = bldLvl(b) + 1; if (n > (BLD_UPGRADE.max || 1)) return null; return BLD_UPGRADE.cost(n); }
  // #5: что даёт следующий уровень здания (кроме прочности) — для подсказки в панели улучшения
  function bldUpgradeBenefit(b) {
    const p = ['+прочность'];
    if (b.def.pop) p.push('+население');
    if (b.id === 'tower') p.push('+урон и дальность');
    if (b.def.aa) p.push('+надёжность перехвата');
    if (b.def.energyGen) p.push('+энергия');
    if (b.def.produces) p.push('быстрее найм');
    if (b.def.makes || b.def.gold || b.def.food || b.def.wood || b.def.uran || b.def.airport) p.push('+выход');
    return p.filter((v, i) => p.indexOf(v) === i).join(' · ');
  }
  function doBuildingUpgrade(b) {
    if (!b || b.fac !== 0) return;
    const c = bldUpgradeCost(b); const f = facOf(0);
    if (!c) { toastF('<span>Здание улучшено до предела</span>'); return; }
    if (!canPay(f, c)) { toastF(`<span>Нужно ${matCostStr(c)} — делай на Заводе/Лесопилке</span>`); sndF('wrong'); return; }
    pay(f, c); b.lvl = bldLvl(b) + 1;
    const grow = 1 + (BLD_UPGRADE.hpMul || 0.3);
    b.maxHp = Math.round(b.maxHp * grow); b.hp = Math.round(b.hp * grow);
    sndF('right'); vibF(12);
    toastF(`${bMenuIcon(b.id, 15)}<span>${esc(b.def.name)} → ур.${b.lvl}: ${esc(bldUpgradeBenefit(b))}</span>`);
    renderChrome();
  }

  /* ---- подарок золота: мгновенно поднимает отношения ---- */
  function doGift(fid, amount) {
    const f = facOf(0), o = facOf(fid); if (!o || !o.alive) return;
    if (f.gold < amount) { toastF('<span>Не хватает золота на подарок</span>'); sndF('wrong'); return; }
    f.gold -= amount; o.gold += amount;
    const g = Math.max(1, Math.round((TRADE.giftRel || 8) * (amount / 50)));
    addRel(0, fid, g); sndF('tap'); vibF(8);
    toastF(`${COINIC}<span>Подарок «${esc(o.name)}»: −${amount} золота · отношения +${g}</span>`);
    renderDiplomacy();
  }

  /* ---- ТОРГОВЛЯ материалами ↔ золото между фракциями ---- */
  const atWar = (a, b) => a !== b && rel(a, b) <= WARTH;
  const relStatus = v => v >= ALLY ? 'союз' : v <= WARTH ? 'война' : 'нейтралитет';
  // производит ли фракция данный материал (есть здание-изготовитель)
  const facMakes = (fid, mat) => bldsOf(fid).some(b => b.def.makes && b.def.makes[mat]);
  // цена за 1 единицу: dir='buy' (игрок покупает у них) или 'sell' (игрок продаёт им), с учётом союза
  function unitPrice(fid, mat, dir) {
    const base = (TRADE[mat] && TRADE[mat][dir]) || 0; if (!base) return 0;
    if (allied(0, fid)) return Math.max(1, Math.round(base * (dir === 'buy' ? (TRADE.allyBuyMul || 0.8) : (TRADE.allySellMul || 1.3))));
    return base;
  }
  // фракция ПРОДАЁТ материал игроку: производит его и есть запас
  const facSells = (fid, mat) => facMakes(fid, mat) && (facOf(fid)[mat] || 0) >= (TRADE.qty || 5);
  // фракция ПОКУПАЕТ материал у игрока: сама его НЕ производит (дефицит)
  const facWants = (fid, mat) => !facMakes(fid, mat);
  function doBuy(fid, mat) {
    const qty = TRADE.qty || 5, f = facOf(0), o = facOf(fid);
    if (atWar(0, fid)) { toastF('<span>С врагом не торгуют</span>'); return; }
    if ((o[mat] || 0) < qty) { toastF('<span>У них нет столько товара</span>'); sndF('wrong'); return; }
    const price = unitPrice(fid, mat, 'buy') * qty;
    if (f.gold < price) { toastF('<span>Не хватает золота</span>'); sndF('wrong'); return; }
    f.gold -= price; o.gold += price; o[mat] -= qty; f[mat] = (f[mat] || 0) + qty;
    addRel(0, fid, TRADE.relGain || 2); sndF('tap'); vibF(6);
    toastF(`${matSVG(mat, 14)}<span>Куплено ${qty} ${esc(matDef(mat).name)} за ${price} золота</span>`);
    renderTrade(fid);
  }
  function doSell(fid, mat) {
    const qty = TRADE.qty || 5, f = facOf(0), o = facOf(fid);
    if (atWar(0, fid)) { toastF('<span>С врагом не торгуют</span>'); return; }
    if ((f[mat] || 0) < qty) { toastF('<span>У тебя нет столько товара</span>'); sndF('wrong'); return; }
    const price = unitPrice(fid, mat, 'sell') * qty;
    if (o.gold < price) { toastF('<span>У них не хватает золота на закупку</span>'); sndF('wrong'); return; }
    f[mat] -= qty; o.gold -= price; o[mat] = (o[mat] || 0) + qty; f.gold += price;
    addRel(0, fid, TRADE.relGain || 2); sndF('tap'); vibF(6);
    toastF(`${COINIC}<span>Продано ${qty} ${esc(matDef(mat).name)} за ${price} золота</span>`);
    renderTrade(fid);
  }

  /* ------------------------------------------------------------------ */
  /*  Итог / звёзды / награда                                            */
  /* ------------------------------------------------------------------ */
  function computeStars() { const secs = (Date.now() - G.started) / 1000; return clamp(Math.round((G.size.par / Math.max(secs, 30)) * 2.2 + (G.diff.star || 0)), 1, 5); }
  function computeCoins(stars) { return Math.round(G.size.coin * (G.diff.coin || 1) * (0.55 + stars * 0.11)); }
  function endGame(win) { const st = store(); st.games++; if (win) { st.wins++; const s = computeStars(); st.best[G.cfg.raceId] = Math.max(st.best[G.cfg.raceId] || 0, s); } markF('p'); }

  /* ================================================================== */
  /*  КАМЕРА / ИЗО-РЕНДЕР                                                 */
  /* ================================================================== */
  function mapBounds() {
    // #4 границы по 4 углам сетки через текущую (повёрнутую) проекцию — инвариантны к повороту для квадратной карты
    const w = G.grid.w, h = G.grid.h, cs = [[0, 0], [w - 1, 0], [0, h - 1], [w - 1, h - 1]];
    let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    for (const c of cs) { const x = isoX(c[0], c[1]), y = isoY(c[0], c[1]); if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y; }
    return { minX: minX - HW - 8, maxX: maxX + HW + 8, minY: minY - TH * 3, maxY: maxY + HH + 16 };
  }
  function fitCamera() {
    if (!cv) return;
    const cw = cv.clientWidth || 360, ch = cv.clientHeight || 480;
    const b = mapBounds(); const W = b.maxX - b.minX, H = b.maxY - b.minY;
    const fit = Math.min(cw / W, ch / H) * 0.98;
    G.cam.fit = fit; G.cam.scale = clamp(G.cam.scale || fit, fit, Math.max(fit * 4.5, 2.6)); G.cam._b = b;
    if (!G.camInit) { G.cam.scale = fit; G.cam.ox = (cw - W * fit) / 2 - b.minX * fit; G.cam.oy = (ch - H * fit) / 2 - b.minY * fit; G.camInit = true; }
    clampCam();
  }
  // #3: старт игры — не показываем всю карту целиком, а приближаемся к СВОЕЙ Ратуше (база крупным планом),
  // чтобы сразу видеть свою базу. Кнопка-прицел и свободный пан/зум по-прежнему доступны.
  function spawnCamera() {
    if (!cv || !G) return;
    const cw = cv.clientWidth || 360, ch = cv.clientHeight || 480;
    const maxZ = Math.max(G.cam.fit * 5, 2.8);
    const target = clamp(cw / (22 * HW), G.cam.fit, maxZ);   // ~22 тайла по ширине экрана = база и округа
    G.cam.scale = target;
    const th = bldsOf(0).find(b => b.id === 'townhall') || bldsOf(0)[0];
    if (th) { G.cam.ox = cw / 2 - isoX(th.gx, th.gy) * G.cam.scale; G.cam.oy = ch / 2 - (isoY(th.gx, th.gy) - TH) * G.cam.scale; }
    clampCam();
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
  // #4 обратная развёртка учитывает поворот: экран → повёрнутые изо-координаты → реальный тайл
  function screenToTileF(sx, sy) { const w = s2w(sx, sy); const u = w.x / HW, v = w.y / HH; const r = unrotXY((u + v) / 2, (v - u) / 2); return { x: r[0], y: r[1] }; }

  /* ---- офскрин-кэш местности (статика) + декоративный «мир за горами» ---- */
  function bakeBounds() {
    const w = G.grid.w, h = G.grid.h, P = PAD, cs = [[-P, -P], [w - 1 + P, -P], [-P, h - 1 + P], [w - 1 + P, h - 1 + P]];
    let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    for (const c of cs) { const x = isoX(c[0], c[1]), y = isoY(c[0], c[1]); if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y; }
    return { minX: minX - HW - 8, maxX: maxX + HW + 8, minY: minY - TH * 3, maxY: maxY + HH + 16 };
  }
  function decoHash(x, y) { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }
  function decoTerrain(gx, gy) { const n = decoHash(gx, gy); if (n < 0.08) return 'water'; if (n < 0.2) return 'mountain'; if (n < 0.62) return 'forest'; return 'grass'; }
  function bakeTerrain() {
    try {
      const b = bakeBounds(); const W = Math.ceil(b.maxX - b.minX), H = Math.ceil(b.maxY - b.minY);
      if (W <= 0 || H <= 0 || W > 8000 || H > 8000) throw 0;
      const c = document.createElement('canvas'); c.width = W; c.height = H;
      const g = c.getContext('2d'); if (!g) throw 0;
      const save = ctx; ctx = g; ctx.save(); ctx.translate(-b.minX, -b.minY);
      const w = G.grid.w, h = G.grid.h, P = PAD, list = [];
      for (let gx = -P; gx < w + P; gx++) for (let gy = -P; gy < h + P; gy++) {
        if (gx >= 0 && gy >= 0 && gx < w && gy < h) list.push(G.grid.tiles[gy * w + gx]);
        else list.push({ x: gx, y: gy, terrain: decoTerrain(gx, gy), base: 'grass', trees: 2 + Math.floor(decoHash(gx + 9, gy) * 3), gold: false, deco: true });
      }
      list.sort((a, b2) => dsum(a.x, a.y) - dsum(b2.x, b2.y) || a.x - b2.x);
      for (const t of list) groundTile(t);
      for (const t of list) terrainObj(t);
      ctx.restore(); ctx = save;
      G.terrain = { canvas: c, x: b.minX, y: b.minY };
    } catch (e) { G.terrain = null; }
  }

  const simPaused = () => G.paused || G.busy || !!(root && root.querySelector('.st-sub'));
  function loop(ts) {
    if (!G || !cv) { rafId = 0; return; }
    const dpr = window.devicePixelRatio || 1;
    const cw = cv.clientWidth || 360, ch = cv.clientHeight || 480;
    // ВАЖНО: камера двигается только по воле игрока (#4). При изменении размера холста (панель
    // снизу меняет высоту при выборе войск/зданий) НЕ дёргаем мир: привязываем камеру к той же
    // точке мира в центре вьюпорта, чтобы картинка не «съезжала» и тап не промахивался.
    if (cv.width !== Math.round(cw * dpr) || cv.height !== Math.round(ch * dpr)) {
      if (G.camInit && G._vpW && G._vpH && (G._vpW !== cw || G._vpH !== ch)) {
        const wc = { x: (G._vpW / 2 - G.cam.ox) / G.cam.scale, y: (G._vpH / 2 - G.cam.oy) / G.cam.scale };
        cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
        G.cam.ox = cw / 2 - wc.x * G.cam.scale; G.cam.oy = ch / 2 - wc.y * G.cam.scale; clampCam();
      } else {
        cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr); if (!G.camInit) fitCamera();
      }
    }
    G._vpW = cw; G._vpH = ch;
    const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016; lastTs = ts;
    const paused = simPaused();
    if (!paused) simulate(dt);
    draw(ts, paused);
    G._hud = (G._hud || 0) + dt; if (G._hud > 0.4) { G._hud = 0; if (!G.over) { updateHUD(); updateBanner(); } }
    rafId = requestAnimationFrame(loop);
  }

  function dayDarkness() { const phase = (G.time % TIME.dayLength) / TIME.dayLength; return (1 - Math.cos(phase * 2 * Math.PI)) / 2; } // 0 полдень … 1 полночь

  // #2 кольца радиуса ПВО (мир-пространство; окружность в тайлах → изо-эллипс, как у прицела ракеты)
  function drawAARings(ts) {
    const pulse = 0.5 + 0.5 * Math.sin((ts || 0) / 400);
    for (const b of G.buildings) {
      if (!b.def.aa || b.fac !== 0) continue;                 // показываем только СВОИ ПВО
      const sel = b === G.selBld, cx = isoX(b.gx, b.gy), cy = isoY(b.gx, b.gy), rad = b.def.range * (1 + 0.08 * ((b.lvl || 1) - 1)) * HW;
      if (sel) { ctx.fillStyle = 'rgba(90,180,255,.08)'; ctx.beginPath(); ctx.ellipse(cx, cy, rad, rad * 0.5, 0, 0, 7); ctx.fill(); }
      ctx.strokeStyle = sel ? `rgba(90,180,255,${(0.7 + 0.25 * pulse).toFixed(2)})` : 'rgba(90,180,255,.26)';
      ctx.lineWidth = sel ? 2.2 : 1.4; ctx.setLineDash(sel ? [] : [5, 5]);
      ctx.beginPath(); ctx.ellipse(cx, cy, rad, rad * 0.5, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    }
    if (G.placing === 'pvo' && G._ghost) { const def = bldDef('pvo'), cx = isoX(G._ghost.x, G._ghost.y), cy = isoY(G._ghost.x, G._ghost.y), rad = def.range * HW; ctx.strokeStyle = `rgba(90,180,255,${(0.6 + 0.3 * pulse).toFixed(2)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(cx, cy, rad, rad * 0.5, 0, 0, 7); ctx.stroke(); }
  }

  function draw(ts, paused) {
    const dpr = window.devicePixelRatio || 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const cw = cv.clientWidth, ch = cv.clientHeight;
    const dk = dayDarkness();
    const sky = ctx.createLinearGradient(0, 0, 0, ch);
    sky.addColorStop(0, mix('#BFE6F5', '#10204A', dk)); sky.addColorStop(1, mix('#9FD2EA', '#0B1838', dk));
    ctx.fillStyle = sky; ctx.fillRect(0, 0, cw, ch);
    ctx.save();
    ctx.translate(G.cam.ox, G.cam.oy); ctx.scale(G.cam.scale, G.cam.scale);
    if (G.terrain && G.terrain.canvas) ctx.drawImage(G.terrain.canvas, G.terrain.x, G.terrain.y);
    else { const order = G.grid.tiles.slice().sort((a, b) => dsum(a.x, a.y) - dsum(b.x, b.y)); for (const t of order) groundTile(t); for (const t of order) terrainObj(t); }
    // подсветка мест под постройку — ЯРКО-СИНЯЯ/БЕЛАЯ (не путать с зелёной территорией врага, #4)
    if (G.placing && G.placeSet) {
      const pulse = 0.28 + 0.2 * (0.5 + 0.5 * Math.sin(ts / 240));
      const vein = bldDef(G.placing).req; // 'gold'|'uran'|undefined
      for (const i of G.placeSet) {
        const t = G.grid.tiles[i], d = dcorners(t);
        ctx.fillStyle = `rgba(70,170,255,${pulse})`; diamondPath(d); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 2; diamondPath(d); ctx.stroke();
        ctx.strokeStyle = 'rgba(70,170,255,.95)'; ctx.lineWidth = 1; diamondPath(d); ctx.stroke();
        if (vein) { // доп. метка на жиле
          const cx = isoX(t.x, t.y), cy = isoY(t.x, t.y); ctx.fillStyle = vein === 'uran' ? (TER.uran || '#7CE84B') : (TER.gold || '#FFD23F'); ctx.strokeStyle = '#333'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, 4, 0, 7); ctx.fill(); ctx.stroke();
        }
      }
    }
    // кольцо вокруг выбранного здания
    if (G.selBld && G.buildings.indexOf(G.selBld) >= 0) { const d = dcorners(G.selBld); ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 2.6; diamondPath(d); ctx.stroke(); }
    // #2 радиус ПВО: слабое кольцо у своих ПВО, яркое — у выбранного и при установке
    drawAARings(ts);
    // маркеры приказов
    for (const m of G.markers) { const x = isoX(m.x, m.y), y = isoY(m.x, m.y), r = 10 * m.t + 4; ctx.strokeStyle = m.atk ? 'rgba(233,60,63,.9)' : 'rgba(80,200,110,.9)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); }
    // динамика: здания + юниты в одном порядке глубины
    const draws = [];
    for (const b of G.buildings) draws.push({ d: dsum(b.gx, b.gy) + 0.2, f: () => drawBuilding(b) });
    for (const u of G.units) draws.push({ d: dsum(u.x, u.y) + 0.5, f: () => drawUnit(u) });
    draws.sort((a, b) => a.d - b.d);
    for (const o of draws) o.f();
    // #4: ракеты в полёте — у каждого типа свой силуэт, дуга и дымный след
    for (const ms of G.missiles) {
      const p = clamp(ms.t / ms.dur, 0, 1), d = ms.def, isNuke = d.id === 'nuke';
      const arcH = d.id === 'ballistic' ? 72 : isNuke ? 60 : d.id === 'cruise' ? 30 : 42;
      const curX = isoX(ms.x, ms.y), curY = isoY(ms.x, ms.y) - Math.sin(p * Math.PI) * arcH - 6;
      const txx = isoX(ms.tx, ms.ty), tyy = isoY(ms.tx, ms.ty);
      ctx.strokeStyle = isNuke ? 'rgba(120,255,120,.45)' : 'rgba(255,255,255,.28)'; ctx.setLineDash([2, 3]); ctx.beginPath(); ctx.moveTo(curX, curY); ctx.lineTo(txx, tyy); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.beginPath(); ctx.ellipse(txx, tyy, 5, 2.5, 0, 0, 7); ctx.fill();
      const trail = isNuke ? '160,230,160' : d.id === 'cruise' ? '210,220,235' : d.id === 'ballistic' ? '255,210,150' : '230,210,200';
      for (let s = 1; s <= 7; s++) { const pp = p - s * 0.035; if (pp <= 0) break; const sx = isoX(ms.sx + (ms.tx - ms.sx) * pp, ms.sy + (ms.ty - ms.sy) * pp), sy = isoY(ms.sx + (ms.tx - ms.sx) * pp, ms.sy + (ms.ty - ms.sy) * pp) - Math.sin(pp * Math.PI) * arcH - 6; ctx.fillStyle = `rgba(${trail},${(0.4 * (1 - s / 7)).toFixed(2)})`; ctx.beginPath(); ctx.arc(sx, sy, (isNuke ? 3.6 : 2.6) * (1 - s / 9), 0, 7); ctx.fill(); }
      const ang = Math.atan2(tyy - curY, txx - curX);
      ctx.save(); ctx.translate(curX, curY); ctx.rotate(ang + Math.PI / 2); drawMissileBody(d); ctx.restore();
    }
    // #4: взрывы — огненный шар + ударная волна + дым/обломки; ядерная — гриб и столб
    for (const fx of G.fx) {
      const p = clamp(fx.t / fx.dur, 0, 1), cx = isoX(fx.x, fx.y), cy = isoY(fx.x, fx.y);
      if (fx.kind === 'death') {
        // #1a: гибель юнита — серое облачко + красный крестик, тают
        const a = 1 - p, r = 5 + p * 4, yy = cy - 6;
        ctx.fillStyle = `rgba(120,120,128,${(a * 0.4).toFixed(2)})`; ctx.beginPath(); ctx.arc(cx, yy, r * 0.9, 0, 7); ctx.fill();
        ctx.strokeStyle = `rgba(214,45,45,${(a * 0.95).toFixed(2)})`; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(cx - r, yy - r); ctx.lineTo(cx + r, yy + r); ctx.moveTo(cx + r, yy - r); ctx.lineTo(cx - r, yy + r); ctx.stroke(); ctx.lineCap = 'butt';
        continue;
      }
      if (fx.kind === 'launch') {
        for (let i = 0; i < 4; i++) { const a = i * 1.57 + (fx.seed || 0); const dd = 6 + p * 11; ctx.fillStyle = `rgba(205,205,210,${((1 - p) * 0.5).toFixed(2)})`; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * dd, cy + Math.sin(a) * dd * 0.5 + 2, (1 - p) * 4 + 1, 0, 7); ctx.fill(); }
        continue;
      }
      const seed = fx.seed || 0;
      if (fx.kind === 'wreck') {
        // #5 обвал здания: оседающий силуэт + пыль + догорающее пламя + куча обломков
        const collapse = 1 - Math.min(1, p * 1.4);
        const H = fx.tall ? TH * 2.8 : fx.big ? TH * 2.4 : TH * 1.5;
        if (collapse > 0.02) { ctx.fillStyle = `rgba(58,52,58,${(0.82 * collapse).toFixed(2)})`; const hh = H * collapse; ctx.fillRect(cx - HW * 0.4, cy - hh, HW * 0.8, hh); ctx.fillStyle = `rgba(30,26,30,${(0.5 * collapse).toFixed(2)})`; ctx.fillRect(cx, cy - hh, HW * 0.4, hh); }
        const nd = fx.big ? 9 : 6;
        for (let i = 0; i < nd; i++) { const a = seed + i * (6.283 / nd), dd = HW * (0.3 + p * 1.3); const sx = cx + Math.cos(a) * dd, sy = cy + Math.sin(a) * dd * 0.5 - p * 10; const sr = (fx.big ? 6 : 4) * (1 - p * 0.6) + 1.5; ctx.fillStyle = `rgba(150,140,132,${((1 - p) * 0.5).toFixed(2)})`; ctx.beginPath(); ctx.arc(sx, sy, sr, 0, 7); ctx.fill(); }
        ctx.fillStyle = `rgba(92,82,76,${(0.7 * clamp(p * 1.6, 0, 1)).toFixed(2)})`; ctx.beginPath(); ctx.ellipse(cx, cy + 2, HW * 0.58, HH * 0.6, 0, 0, 7); ctx.fill();
        ctx.fillStyle = '#6E6258'; for (const o of [[-5, 1], [4, 2], [0, -1], [7, 0], [-8, 2]]) ctx.fillRect(cx + o[0], cy + o[1], 3, 2.4);
        if (p < 0.6) { const ff = 1 - p / 0.6, flick = 0.6 + 0.4 * Math.sin(G.time * 18 + seed); ctx.fillStyle = `rgba(255,${Math.round(130 + 70 * flick)},50,${(ff * 0.65).toFixed(2)})`; for (let i = 0; i < 3; i++) { const fxp = cx + (i - 1) * 5; ctx.beginPath(); ctx.ellipse(fxp, cy - 4 - 4 * flick, 3, 6 * flick + 3, 0, 0, 7); ctx.fill(); } }
        continue;
      }
      if (fx.kind === 'airlift') {
        ctx.strokeStyle = `rgba(90,180,255,${((1 - p) * 0.8).toFixed(2)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(cx, cy, 14 * (0.4 + p), 14 * (0.4 + p) * 0.5, 0, 0, 7); ctx.stroke();
        ctx.save(); ctx.translate(cx, cy - 10 - p * 26); ctx.globalAlpha = 1 - p * 0.7; drawPlaneGlyph('#ECF2F8'); ctx.globalAlpha = 1; ctx.restore();
        continue;
      }
      // boom (огненный шар / перехват ПВО / ядерный гриб)
      const R = (fx.max || 2) * HW, nuke = fx.nuke, by = cy - (fx.air || 0);
      if (nuke) {
        // #5 долгий ядерный гриб: быстрый флеш → медленный столб → растущая шапка → долгое оседание
        const lf = clamp((fx.dur - fx.t) / 1.6, 0, 1);
        if (fx.t < 0.6) { const fp = fx.t / 0.6; ctx.fillStyle = `rgba(255,255,235,${(1 - fp).toFixed(2)})`; ctx.beginPath(); ctx.ellipse(cx, cy, R * (0.5 + fp * 0.7), R * (0.5 + fp * 0.7) * 0.55, 0, 0, 7); ctx.fill(); }
        if (fx.t < 1.1) { const rp = fx.t / 1.1; ctx.strokeStyle = `rgba(180,255,180,${((1 - rp) * 0.7).toFixed(2)})`; ctx.lineWidth = 4 * (1 - rp * 0.6); ctx.beginPath(); ctx.ellipse(cx, cy, R * (0.3 + rp * 1.3), R * (0.3 + rp * 1.3) * 0.5, 0, 0, 7); ctx.stroke(); }
        const rise = clamp(fx.t / 2.2, 0, 1), stemH = R * 2.0 * rise;
        ctx.fillStyle = `rgba(120,120,96,${(lf * 0.4).toFixed(2)})`; ctx.beginPath(); ctx.ellipse(cx, cy, R * 0.9, R * 0.5, 0, 0, 7); ctx.fill();
        const stemG = ctx.createLinearGradient(cx, cy, cx, cy - stemH); stemG.addColorStop(0, `rgba(255,150,50,${(lf * 0.8).toFixed(2)})`); stemG.addColorStop(1, `rgba(180,150,110,${(lf * 0.7).toFixed(2)})`);
        ctx.fillStyle = stemG; ctx.fillRect(cx - R * 0.2, cy - stemH, R * 0.4, stemH);
        const capY = cy - stemH, capR = R * (0.5 + rise * 1.0);
        ctx.fillStyle = `rgba(230,210,170,${(lf * 0.85).toFixed(2)})`; ctx.beginPath(); ctx.ellipse(cx, capY, capR, capR * 0.62, 0, 0, 7); ctx.fill();
        ctx.fillStyle = `rgba(255,170,70,${(lf * 0.5).toFixed(2)})`; ctx.beginPath(); ctx.ellipse(cx, capY + capR * 0.1, capR * 0.7, capR * 0.4, 0, 0, 7); ctx.fill();
        ctx.fillStyle = `rgba(150,230,150,${(lf * 0.3).toFixed(2)})`; ctx.beginPath(); ctx.ellipse(cx, capY - capR * 0.25, capR * 0.8, capR * 0.42, 0, 0, 7); ctx.fill();
        const nk = 10; for (let i = 0; i < nk; i++) { const a = seed + i * (6.283 / nk), hy = cy - stemH * ((i % 5) / 5), dd = R * (0.22 + 0.14 * Math.sin(a * 2 + fx.t)); ctx.fillStyle = `rgba(160,150,120,${(lf * 0.28).toFixed(2)})`; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * dd, hy, R * 0.13, 0, 7); ctx.fill(); }
        continue;
      }
      const ringP = clamp(p * 1.3, 0, 1);
      ctx.strokeStyle = 'rgba(255,180,90,' + ((1 - ringP) * 0.8).toFixed(2) + ')'; ctx.lineWidth = 3 * (1 - ringP * 0.6); ctx.beginPath(); ctx.ellipse(cx, by, R * (0.3 + ringP * 1.1), R * (0.3 + ringP * 1.1) * 0.5, 0, 0, 7); ctx.stroke();
      if (p < 0.35) { const fp = p / 0.35; ctx.fillStyle = 'rgba(255,245,210,' + ((1 - fp) * 0.9).toFixed(2) + ')'; ctx.beginPath(); ctx.ellipse(cx, by, R * (0.5 + fp * 0.5), R * (0.5 + fp * 0.5) * 0.55, 0, 0, 7); ctx.fill(); }
      const fb = R * (0.3 + p * 0.75); const grad = ctx.createRadialGradient(cx, by - fb * 0.3, 1, cx, by, fb);
      grad.addColorStop(0, `rgba(255,250,210,${(1 - p).toFixed(2)})`); grad.addColorStop(0.42, `rgba(255,170,60,${((1 - p) * 0.9).toFixed(2)})`); grad.addColorStop(1, 'rgba(170,60,20,0)');
      ctx.fillStyle = grad; ctx.beginPath(); ctx.ellipse(cx, by - fb * 0.2, fb, fb * 0.7, 0, 0, 7); ctx.fill();
      const n = 7;
      for (let i = 0; i < n; i++) { const a = seed + i * (6.283 / n), dd = R * (0.2 + p * 1.0); const sx = cx + Math.cos(a) * dd, sy = by + Math.sin(a) * dd * 0.5 - p * R * 0.2, sr = 3.5 * (1 - p) + 1; ctx.fillStyle = `rgba(92,82,76,${((1 - p) * 0.5).toFixed(2)})`; ctx.beginPath(); ctx.arc(sx, sy, sr, 0, 7); ctx.fill(); }
    }
    // #3 гражданские самолёты в полёте (высоко над землёй, со следом)
    for (const pl of G.planes) {
      const p = clamp(pl.t / pl.dur, 0, 1);
      const gx2 = pl.sx + (pl.tx - pl.sx) * p, gy2 = pl.sy + (pl.ty - pl.sy) * p;
      const alt = 34 + Math.sin(p * Math.PI) * 10;
      const px = isoX(gx2, gy2), py = isoY(gx2, gy2) - alt;
      ctx.fillStyle = 'rgba(0,0,0,.14)'; ctx.beginPath(); ctx.ellipse(isoX(gx2, gy2), isoY(gx2, gy2), 4, 2, 0, 0, 7); ctx.fill();
      const ex = isoX(pl.sx, pl.sy), ey = isoY(pl.sx, pl.sy) - 34, ang = Math.atan2((isoY(pl.tx, pl.ty) - 34) - ey, isoX(pl.tx, pl.ty) - ex);
      ctx.save(); ctx.translate(px, py); ctx.rotate(ang); drawPlaneGlyph(pl.ally ? '#CFE8CF' : '#EDF2F8'); ctx.restore();
    }
    // #6: прицел наведения ракеты (камеру во время наведения можно двигать)
    if (G.launch && G.launch.aim) {
      const ax = isoX(G.launch.aim.x, G.launch.aim.y), ay = isoY(G.launch.aim.x, G.launch.aim.y), m = missDef(G.launch.mid), rad = (m ? m.radius : 2) * HW, ph = 0.5 + 0.5 * Math.sin((ts || 0) / 160);
      ctx.strokeStyle = `rgba(233,60,63,${(0.6 + 0.3 * ph).toFixed(2)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(ax, ay, rad, rad * 0.5, 0, 0, 7); ctx.stroke();
      ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.ellipse(ax, ay, rad * 0.5, rad * 0.25, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      ctx.beginPath(); ctx.moveTo(ax - 11, ay); ctx.lineTo(ax + 11, ay); ctx.moveTo(ax, ay - 6); ctx.lineTo(ax, ay + 6); ctx.stroke();
    }
    // режим стройки — призрак
    if (G.placing && G._ghost) drawGhost(G._ghost.x, G._ghost.y);
    ctx.restore();
    // ночная вуаль (экран)
    if (dk > 0.02) { ctx.fillStyle = `rgba(16,24,60,${(dk * 0.42).toFixed(3)})`; ctx.fillRect(0, 0, cw, ch); }
    // мягкая виньетка по краям
    if (!G._vig || G._vigW !== cw || G._vigH !== ch) { const vg = ctx.createRadialGradient(cw / 2, ch * 0.46, Math.min(cw, ch) * 0.34, cw / 2, ch * 0.5, Math.max(cw, ch) * 0.72); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(8,14,28,0.26)'); G._vig = vg; G._vigW = cw; G._vigH = ch; }
    ctx.fillStyle = G._vig; ctx.fillRect(0, 0, cw, ch);
    // рамка выделения
    if (G.box) { const x = Math.min(G.box.x0, G.box.x1), y = Math.min(G.box.y0, G.box.y1), w = Math.abs(G.box.x1 - G.box.x0), h = Math.abs(G.box.y1 - G.box.y0); ctx.strokeStyle = 'rgba(70,160,255,.95)'; ctx.fillStyle = 'rgba(70,160,255,.14)'; ctx.lineWidth = 1.5; ctx.fillRect(x, y, w, h); ctx.strokeRect(x, y, w, h); }
    drawMinimap(cw, ch);
    if (paused && G.paused) { ctx.fillStyle = 'rgba(10,16,30,.4)'; ctx.fillRect(0, 0, cw, ch); ctx.fillStyle = '#fff'; ctx.font = 'bold 22px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('ПАУЗА', cw / 2, ch / 2); ctx.font = '13px sans-serif'; ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.fillText('нажми «Играть», чтобы продолжить', cw / 2, ch / 2 + 22); }
  }
  // мини-карта (нижний левый угол): территория + базы + жилы
  function drawMinimap(cw, ch) {
    const w = G.grid.w, h = G.grid.h;
    const S = Math.max(2, Math.floor(Math.min(84, cw * 0.26) / Math.max(w, h)));
    const mw = w * S, mh = h * S, mx = 8, my = ch - mh - 8;
    ctx.save();
    ctx.fillStyle = 'rgba(14,20,34,.55)'; roundRectPath(mx - 3, my - 3, mw + 6, mh + 6, 7); ctx.fill();
    if (!G._mini || G._miniW !== w) bakeMinimap();
    if (G._mini) ctx.drawImage(G._mini, mx, my, mw, mh);
    for (const t of G.grid.tiles) { if (t.gold) { ctx.fillStyle = TER.gold || '#FFD23F'; ctx.fillRect(mx + t.x * S, my + t.y * S, Math.max(2, S), Math.max(2, S)); } else if (t.uran) { ctx.fillStyle = TER.uran || '#7CE84B'; ctx.fillRect(mx + t.x * S, my + t.y * S, Math.max(2, S), Math.max(2, S)); } }
    for (const b of G.buildings) { const col = facOf(b.fac) ? facOf(b.fac).color : '#999'; const big = b.id === 'townhall'; ctx.fillStyle = col; const r = big ? Math.max(3, S + 1) : Math.max(2, S - 1); ctx.fillRect(mx + b.gx * S - (big ? 1 : 0), my + b.gy * S - (big ? 1 : 0), r, r); if (big) { ctx.strokeStyle = b.fac === 0 ? '#fff' : 'rgba(0,0,0,.6)'; ctx.lineWidth = 1; ctx.strokeRect(mx + b.gx * S - 1, my + b.gy * S - 1, r + 1, r + 1); } }
    // мигающая красная метка на атакованном нашем здании
    for (const b of G.buildings) { if (b.fac !== 0 || b._hurt == null || (G.time - b._hurt) >= 5) continue; const ph = 0.5 + 0.5 * Math.sin(G.time * 9); ctx.strokeStyle = `rgba(233,45,45,${(0.5 + 0.5 * ph).toFixed(2)})`; ctx.lineWidth = 1.5; const rr = Math.max(4, S + 3 + 2 * ph); ctx.strokeRect(mx + b.gx * S - rr / 2 + S / 2, my + b.gy * S - rr / 2 + S / 2, rr, rr); }
    ctx.restore();
  }
  function roundRectPath(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function bakeMinimap() {
    try {
      const w = G.grid.w, h = G.grid.h; const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); if (!g) throw 0;
      for (const t of G.grid.tiles) { let col; if (t.terrain === 'water') col = '#3a7ea8'; else if (t.terrain === 'mountain') col = '#6b6257'; else if (t.terrain === 'forest') col = '#3c7a3e'; else col = (TER[t.terrain] && TER[t.terrain].a) || '#7FB85C'; g.fillStyle = col; g.fillRect(t.x, t.y, 1, 1); }
      G._mini = c; G._miniW = w;
    } catch (e) { G._mini = null; G._miniW = w; }
  }
  function mix(a, b, t) { const pa = hx(a), pb = hx(b); return `rgb(${Math.round(pa[0] + (pb[0] - pa[0]) * t)},${Math.round(pa[1] + (pb[1] - pa[1]) * t)},${Math.round(pa[2] + (pb[2] - pa[2]) * t)})`; }
  function hx(h) { const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(h); return m ? [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)] : [0, 0, 0]; }
  function hexA(hex, a) { const p = hx(hex); return `rgba(${p[0]},${p[1]},${p[2]},${a})`; }
  function darken(hex, t) { return mix(hex, '#000000', t); }

  function dcorners(t) { const cx = isoX(t.x, t.y), cy = isoY(t.x, t.y); return { cx, cy, N: [cx, cy - HH], E: [cx + HW, cy], S: [cx, cy + HH], W: [cx - HW, cy] }; }
  function diamondPath(d) { ctx.beginPath(); ctx.moveTo(d.N[0], d.N[1]); ctx.lineTo(d.E[0], d.E[1]); ctx.lineTo(d.S[0], d.S[1]); ctx.lineTo(d.W[0], d.W[1]); ctx.closePath(); }
  function poly(pts, stroke) { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.closePath(); ctx.fill(); if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke(); } }
  function groundTile(t) {
    const d = dcorners(t);
    let col;
    if (t.terrain === 'water') col = TER.water;
    else if (t.terrain === 'forest' || t.terrain === 'mountain') col = TER[t.base] || TER.grass;
    else col = TER[t.terrain] || TER.grass;
    ctx.fillStyle = ((t.x + t.y) & 1) ? col.a : col.b; diamondPath(d); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.05)'; ctx.lineWidth = 1; ctx.stroke();
    if (t.terrain === 'water') { ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.moveTo(d.cx - HW * 0.5, d.cy); ctx.quadraticCurveTo(d.cx, d.cy + 2, d.cx + HW * 0.5, d.cy); ctx.stroke(); }
  }
  function terrainObj(t) {
    const cx = isoX(t.x, t.y), cy = isoY(t.x, t.y);
    if (t.terrain === 'mountain') drawMountain(cx, cy, t);
    else if (t.terrain === 'forest') drawTrees(cx, cy, t);
    if (t.gold && !bldAt(t.x, t.y)) drawGold(cx, cy);
    if (t.uran && !bldAt(t.x, t.y)) drawUranTile(cx, cy);
  }
  function drawUranTile(cx, cy) { ctx.fillStyle = 'rgba(80,220,60,.22)'; ctx.beginPath(); ctx.ellipse(cx, cy + 1, 11, 5.5, 0, 0, 7); ctx.fill(); ctx.fillStyle = TER.uran || '#7CE84B'; ctx.strokeStyle = '#3B8A1F'; ctx.lineWidth = 1; for (const o of [[-3, 0], [3, 1], [0, -3]]) { ctx.beginPath(); ctx.arc(cx + o[0], cy - 2 + o[1], 2.8, 0, 7); ctx.fill(); ctx.stroke(); } }
  function isoBox(cx, cy, dx, h, top, left, right) {
    const dy = dx * 0.5;
    const bN = [cx, cy - dy], bE = [cx + dx, cy], bS = [cx, cy + dy], bW = [cx - dx, cy];
    const tN = [cx, cy - dy - h], tE = [cx + dx, cy - h], tS = [cx, cy + dy - h], tW = [cx - dx, cy - h];
    ctx.fillStyle = left; poly([bW, bS, tS, tW]);
    ctx.fillStyle = right; poly([bS, bE, tE, tS]);
    ctx.fillStyle = top; poly([tN, tE, tS, tW]);
    // чёткий контур силуэта (глубина)
    ctx.strokeStyle = 'rgba(28,22,38,.42)'; ctx.lineWidth = 1.1; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(bW[0], bW[1]); ctx.lineTo(bS[0], bS[1]); ctx.lineTo(bE[0], bE[1]); ctx.lineTo(tE[0], tE[1]); ctx.lineTo(tN[0], tN[1]); ctx.lineTo(tW[0], tW[1]); ctx.closePath(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(bS[0], bS[1]); ctx.lineTo(tS[0], tS[1]); ctx.stroke(); // ребро между боковыми гранями
    // верхний блик
    ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(tW[0], tW[1]); ctx.lineTo(tN[0], tN[1]); ctx.lineTo(tE[0], tE[1]); ctx.stroke();
    return { x: cx, y: cy - h, dx, dy, tN, tE, tS, tW };
  }
  function flag(x, y, col) { ctx.strokeStyle = '#5A4632'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 15); ctx.stroke(); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, y - 15); ctx.lineTo(x + 11, y - 12); ctx.lineTo(x, y - 9); ctx.closePath(); ctx.fill(); }
  function drawMountain(cx, cy, t) {
    const g = TER.mountain;
    const n = t ? decoHash(t.x * 3 + 7, t.y * 3 + 2) : 0.5;   // детерминированная вариация высоты
    const H = TH * (1.25 + n * 1.7), w = HW * (0.96 + n * 0.12);
    const apex = [cx, cy - H], bL = [cx - w, cy + HH * 0.22], bR = [cx + w, cy + HH * 0.22], bB = [cx, cy + HH * 0.58];
    // мягкая тень у подножия
    ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.beginPath(); ctx.ellipse(cx, cy + HH * 0.5, w * 0.95, HH * 0.6, 0, 0, 7); ctx.fill();
    // вспомогательный пик-сосед (ощущение хребта)
    if (n > 0.4) { const sx = cx - w * 0.6, sh = H * (0.5 + n * 0.2); ctx.fillStyle = g.rock; poly([[sx, cy - sh], [sx - w * 0.52, cy + HH * 0.22], [sx + w * 0.34, cy + HH * 0.22]]); ctx.strokeStyle = 'rgba(40,34,30,.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(sx - w * 0.52, cy + HH * 0.22); ctx.lineTo(sx, cy - sh); ctx.stroke(); }
    // основная гора: светлая и теневая грани
    ctx.fillStyle = g.b; poly([apex, bL, bB]);               // освещённая
    ctx.fillStyle = g.rock; poly([apex, bR, bB]);            // в тени
    // контур и гребень
    ctx.strokeStyle = 'rgba(38,32,28,.42)'; ctx.lineWidth = 1.1; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(bL[0], bL[1]); ctx.lineTo(apex[0], apex[1]); ctx.lineTo(bR[0], bR[1]); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(apex[0], apex[1]); ctx.lineTo(bB[0], bB[1]); ctx.stroke();
    // скальные сколы (пара штрихов на теневой грани)
    ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(cx + w * 0.2, cy - H * 0.55); ctx.lineTo(cx + w * 0.45, cy - H * 0.2); ctx.stroke();
    // снежная шапка на высоких вершинах
    if (n > 0.32) { const sc = H * (0.2 + n * 0.14); ctx.fillStyle = g.snow; ctx.beginPath(); ctx.moveTo(apex[0], apex[1]); ctx.lineTo(cx - w * 0.3, cy - H + sc); ctx.lineTo(cx - w * 0.08, cy - H + sc * 0.6); ctx.lineTo(cx + w * 0.12, cy - H + sc); ctx.lineTo(cx + w * 0.3, cy - H + sc * 0.8); ctx.closePath(); ctx.fill(); }
  }
  function drawTrees(cx, cy, t) {
    const g = TER.forest; const n = clamp(t.trees || 2, 1, 3); const spots = [[-9, 2], [9, 3], [0, -3]];
    for (let i = 0; i < n; i++) { const x = cx + spots[i][0], y = cy + spots[i][1]; ctx.fillStyle = 'rgba(0,0,0,.13)'; ctx.beginPath(); ctx.ellipse(x, y + 7, 7.5, 3, 0, 0, 7); ctx.fill(); ctx.fillStyle = g.trunk; ctx.fillRect(x - 1.5, y, 3, 8); ctx.fillStyle = g.tree; ctx.beginPath(); ctx.arc(x, y - 2, 7, 0, 7); ctx.arc(x - 4, y + 1, 5, 0, 7); ctx.arc(x + 4, y + 1, 5, 0, 7); ctx.fill(); ctx.fillStyle = g.tree2 || g.tree; ctx.beginPath(); ctx.arc(x - 1, y - 1, 4.5, 0, 7); ctx.arc(x + 3, y, 3.5, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.beginPath(); ctx.arc(x - 2.5, y - 4, 2.6, 0, 7); ctx.fill(); }
  }
  function drawGold(cx, cy) { ctx.fillStyle = 'rgba(0,0,0,.14)'; ctx.beginPath(); ctx.ellipse(cx, cy + 2, 8, 4, 0, 0, 7); ctx.fill(); ctx.fillStyle = TER.gold || '#FFD23F'; ctx.strokeStyle = '#C98600'; ctx.lineWidth = 1; for (const o of [[-3, 0], [3, 1], [0, -3]]) { ctx.beginPath(); ctx.arc(cx + o[0], cy - 2 + o[1], 3, 0, 7); ctx.fill(); ctx.stroke(); } }

  /* ---- ЗДАНИЯ: красивые детальные изо-спрайты. Палитра и архитектура зависят от РАСЫ,
         а рост/детализация — от ЭПОХИ фракции (чем дальше эпоха, тем выше/наряднее здание). ---- */
  const BPAL = {
    egypt:   { wall: '#DCBE78', roof: '#D7A63E', stone: '#CBB488', trim: '#8A5A2E', shape: 'pyramid', rH: 0.95, tS: 0.08 },  // песчаник, пирамидальные кровли
    rome:    { wall: '#ECE4D0', roof: '#C0402F', stone: '#E2DAC6', trim: '#B0231B', shape: 'hip',     rH: 0.95, tS: 0.30, columns: 1 }, // мрамор + колонны, черепичные крыши
    vikings: { wall: '#8A5A2E', roof: '#4E8734', stone: '#73492A', trim: '#301F11', shape: 'gable',   rH: 1.35, tS: 0.05 },  // дерево + дерновые двускатные крыши
    aztec:   { wall: '#9B885F', roof: '#249C66', stone: '#8A7752', trim: '#4A3B2A', shape: 'step',     rH: 0.85, tS: 0.5 },   // каменные ступенчатые пирамиды
    mongols: { wall: '#E4D8BE', roof: '#C9742E', stone: '#CBB98F', trim: '#6E5230', shape: 'dome',     rH: 1.1,  tS: 0.3 },   // юрты/шатры с куполами
    japan:   { wall: '#F0EADF', roof: '#3C4A58', stone: '#E6DFD2', trim: '#D64763', shape: 'pagoda',   rH: 0.75, tS: 0.2 },   // пагоды с изогнутыми карнизами
  };
  function bPal(rid) { return BPAL[rid] || { wall: '#E0D4B8', roof: '#C4503C', stone: '#CBBE9E', trim: '#6E4B2E', shape: 'hip', rH: 0.95, tS: 0.28 }; }
  function shades(hex) { return { t: mix(hex, '#ffffff', 0.2), l: hex, r: darken(hex, 0.24) }; }
  // крыша-шатёр (вальмовая; при малом tS — пирамидальная)
  function roofHip(cx, topY, dx, h, tS, R) {
    const dy = dx * 0.5;
    const eN = [cx, topY - dy], eE = [cx + dx, topY], eS = [cx, topY + dy], eW = [cx - dx, topY];
    const ty = topY - h, rx = dx * tS, ry = dy * tS;
    const rN = [cx, ty - ry], rE = [cx + rx, ty], rS = [cx, ty + ry], rW = [cx - rx, ty];
    ctx.fillStyle = R.r; poly([eN, eW, rW, rN]);
    ctx.fillStyle = R.l; poly([eN, eE, rE, rN]);
    ctx.fillStyle = R.t; poly([rN, rE, rS, rW]);
    ctx.fillStyle = R.l; poly([eW, eS, rS, rW]);
    ctx.fillStyle = R.r; poly([eS, eE, rE, rS]);
    ctx.strokeStyle = 'rgba(28,22,38,.4)'; ctx.lineWidth = 1; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(eW[0], eW[1]); ctx.lineTo(eS[0], eS[1]); ctx.lineTo(eE[0], eE[1]); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(eS[0], eS[1]); ctx.lineTo(rS[0], rS[1]); ctx.stroke();
    return { ty, rN, rE, rS, rW };
  }
  // двускатная крыша (конёк по оси N-S) — для длинных домов викингов
  function roofGable(cx, topY, dx, h, R) {
    const dy = dx * 0.5;
    const eN = [cx, topY - dy], eE = [cx + dx, topY], eS = [cx, topY + dy], eW = [cx - dx, topY];
    const rN = [cx, topY - dy - h], rS = [cx, topY + dy - h];
    ctx.fillStyle = R.r; poly([rN, eN, eE, eS, rS]);
    ctx.fillStyle = R.l; poly([rN, eN, eW, eS, rS]);
    ctx.strokeStyle = 'rgba(0,0,0,.32)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(rN[0], rN[1]); ctx.lineTo(rS[0], rS[1]); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(rN[0], rN[1] + 1.2); ctx.lineTo(rS[0], rS[1] + 1.2); ctx.stroke();
    return { ty: topY - h, rN, rS };
  }
  // купол (юрты монголов, академия)
  function roofDome(cx, topY, dx, h, R) {
    const dy = dx * 0.5;
    ctx.fillStyle = R.r; ctx.beginPath(); ctx.ellipse(cx, topY, dx, dy, 0, 0, 7); ctx.fill();
    ctx.fillStyle = R.l; ctx.beginPath(); ctx.moveTo(cx - dx, topY); ctx.bezierCurveTo(cx - dx, topY - h * 1.35, cx + dx, topY - h * 1.35, cx + dx, topY); ctx.closePath(); ctx.fill();
    ctx.fillStyle = R.t; ctx.beginPath(); ctx.moveTo(cx - dx * 0.55, topY - dy * 0.1); ctx.bezierCurveTo(cx - dx * 0.65, topY - h, cx + dx * 0.1, topY - h * 1.12, cx + dx * 0.18, topY - h * 0.9); ctx.bezierCurveTo(cx - dx * 0.1, topY - h * 0.7, cx - dx * 0.35, topY - dy * 0.2, cx - dx * 0.55, topY - dy * 0.1); ctx.fill();
    ctx.strokeStyle = 'rgba(28,22,38,.4)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(cx - dx, topY); ctx.bezierCurveTo(cx - dx, topY - h * 1.35, cx + dx, topY - h * 1.35, cx + dx, topY); ctx.stroke();
    return { ty: topY - h };
  }
  // пагода (Япония): несколько ярусов широких изогнутых крыш
  function roofPagoda(cx, topY, dx, h, R, n) {
    n = n || 2; let y = topY, w = dx * 1.12, ty = y;
    for (let i = 0; i < n; i++) {
      roofHip(cx, y, w, h * 0.55, 0.26, R);
      ctx.strokeStyle = R.r; ctx.lineWidth = 1.4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(cx - w, y); ctx.lineTo(cx - w - 2.6, y - 2.6); ctx.moveTo(cx + w, y); ctx.lineTo(cx + w + 2.6, y - 2.6); ctx.stroke(); ctx.lineCap = 'butt';
      ty = y - h * 0.55; y -= h * 0.5; w *= 0.72;
    }
    return { ty };
  }
  // выбор крыши по стилю расы
  function addRoof(P, RS, cx, topY, dx, hPx) {
    if (P.shape === 'pyramid') return roofHip(cx, topY, dx, hPx, 0.08, RS);
    if (P.shape === 'gable') return roofGable(cx, topY, dx, hPx, RS);
    if (P.shape === 'dome') return roofDome(cx, topY, dx, hPx, RS);
    if (P.shape === 'pagoda') return roofPagoda(cx, topY, dx, hPx, RS, 2);
    if (P.shape === 'step') { const r = roofHip(cx, topY, dx, hPx, 0.5, RS); const SS = shades(P.stone); isoBox(cx, r.ty, dx * 0.42, hPx * 0.45, SS.t, SS.l, SS.r); return r; }
    return roofHip(cx, topY, dx, hPx, P.tS, RS);
  }
  // окна (светящиеся) по видимой грани коробки: side 'L' (W→S) или 'R' (S→E)
  function faceGrid(cx, cy, dx, h, side, rows, cols, col) {
    const dy = dx * 0.5;
    const O = side === 'L' ? { ox: cx - dx, oy: cy, ux: dx, uy: dy } : { ox: cx, oy: cy + dy, ux: dx, uy: -dy };
    const pw = 0.56 / cols, ph = 0.64 / rows;
    ctx.fillStyle = col;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const u = (c + 0.5) / cols, v = 0.16 + (r + 0.5) / rows * 0.72;
      const Pp = (uu, vv) => [O.ox + uu * O.ux, O.oy + uu * O.uy - vv * h];
      poly([Pp(u - pw / 2, v - ph / 2), Pp(u + pw / 2, v - ph / 2), Pp(u + pw / 2, v + ph / 2), Pp(u - pw / 2, v + ph / 2)]);
    }
  }
  // корпус ракеты для рендера в полёте (нос направлен в −Y; поворот задаётся вызывающим)
  function drawMissileBody(d) {
    const L = d.id === 'ballistic' ? 16 : d.id === 'nuke' ? 15 : d.id === 'cruise' ? 13 : 11;
    const W = d.id === 'ballistic' ? 4.2 : d.id === 'nuke' ? 4.6 : d.id === 'cruise' ? 3 : 3.2;
    ctx.fillStyle = '#FFD23F'; ctx.beginPath(); ctx.moveTo(0, L * 0.5 + 5); ctx.lineTo(W * 0.7, L * 0.5); ctx.lineTo(-W * 0.7, L * 0.5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#FF8A2B'; ctx.beginPath(); ctx.moveTo(0, L * 0.5 + 2.5); ctx.lineTo(W * 0.45, L * 0.5); ctx.lineTo(-W * 0.45, L * 0.5); ctx.closePath(); ctx.fill();
    if (d.id === 'conv') {
      ctx.fillStyle = '#C0392B'; ctx.fillRect(-W / 2, -L * 0.3, W, L * 0.8);
      ctx.fillStyle = '#8E2A1F'; ctx.beginPath(); ctx.moveTo(0, -L * 0.55); ctx.lineTo(W / 2, -L * 0.3); ctx.lineTo(-W / 2, -L * 0.3); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#C0392B'; ctx.beginPath(); ctx.moveTo(-W / 2, L * 0.3); ctx.lineTo(-W, L * 0.5); ctx.lineTo(-W / 2, L * 0.5); ctx.closePath(); ctx.moveTo(W / 2, L * 0.3); ctx.lineTo(W, L * 0.5); ctx.lineTo(W / 2, L * 0.5); ctx.closePath(); ctx.fill();
    } else if (d.id === 'cruise') {
      ctx.fillStyle = '#8894A0'; ctx.fillRect(-W / 2, -L * 0.4, W, L * 0.9);
      ctx.fillStyle = '#AEB8C2'; ctx.beginPath(); ctx.moveTo(0, -L * 0.6); ctx.lineTo(W / 2, -L * 0.35); ctx.lineTo(-W / 2, -L * 0.35); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#6E7A86'; ctx.fillRect(-W * 1.6, -L * 0.05, W * 1.2, 2); ctx.fillRect(W * 0.4, -L * 0.05, W * 1.2, 2);
      ctx.fillStyle = '#4A90D9'; ctx.fillRect(-W / 2, -L * 0.1, W, 2);
    } else if (d.id === 'ballistic') {
      ctx.fillStyle = '#6E747A'; ctx.fillRect(-W / 2, -L * 0.35, W, L * 0.85);
      ctx.fillStyle = '#3A3F45'; ctx.beginPath(); ctx.moveTo(0, -L * 0.6); ctx.lineTo(W / 2, -L * 0.3); ctx.lineTo(-W / 2, -L * 0.3); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#E5403B'; ctx.fillRect(-W / 2, -L * 0.1, W, 2.5);
      ctx.fillStyle = '#9AA1A9'; ctx.beginPath(); ctx.moveTo(-W / 2, L * 0.4); ctx.lineTo(-W * 1.3, L * 0.55); ctx.lineTo(-W / 2, L * 0.55); ctx.closePath(); ctx.moveTo(W / 2, L * 0.4); ctx.lineTo(W * 1.3, L * 0.55); ctx.lineTo(W / 2, L * 0.55); ctx.closePath(); ctx.fill();
    } else { // nuke
      ctx.fillStyle = '#2E3A2E'; ctx.fillRect(-W / 2, -L * 0.3, W, L * 0.8);
      ctx.fillStyle = '#1C241C'; ctx.beginPath(); ctx.moveTo(0, -L * 0.62); ctx.lineTo(W / 2, -L * 0.28); ctx.lineTo(-W / 2, -L * 0.28); ctx.closePath(); ctx.fill();
      const gl = 0.5 + 0.5 * Math.sin(Date.now() / 120); ctx.fillStyle = `rgba(100,255,120,${(0.6 + 0.4 * gl).toFixed(2)})`; ctx.beginPath(); ctx.arc(0, -L * 0.1, 2.2, 0, 7); ctx.fill();
      ctx.fillStyle = '#F0C64B'; ctx.fillRect(-W / 2, L * 0.1, W, 2);
    }
  }
  // #3 силуэт гражданского самолётика (нос в +X); поворот задаёт вызывающий
  function drawPlaneGlyph(col) {
    ctx.fillStyle = col || '#ECF2F8'; ctx.strokeStyle = 'rgba(0,0,0,.28)'; ctx.lineWidth = 0.6;
    ctx.beginPath(); ctx.moveTo(-1, 0); ctx.lineTo(-4, 6); ctx.lineTo(-2, 0); ctx.closePath(); ctx.moveTo(-1, 0); ctx.lineTo(-4, -6); ctx.lineTo(-2, 0); ctx.closePath(); ctx.fill();   // крылья
    ctx.beginPath(); ctx.moveTo(7, 0); ctx.lineTo(-5, 2.4); ctx.lineTo(-3, 0); ctx.lineTo(-5, -2.4); ctx.closePath(); ctx.fill(); ctx.stroke();   // фюзеляж
    ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(-6, 2.6); ctx.lineTo(-4.5, 0); ctx.closePath(); ctx.fill();   // хвост
  }

  function drawBuilding(b) {
    const cx = isoX(b.gx, b.gy), cy = isoY(b.gx, b.gy);
    const fac = facOf(b.fac);
    const col = fac ? fac.color : '#888';
    const P = bPal(fac && fac.race ? fac.race.id : '');
    const WS = shades(P.wall), SS = shades(P.stone), RS = shades(P.roof);
    // #5: визуальный ТИР здания определяется прежде всего его УЛУЧШЕНИЕМ (ур.1→2→3), эпоха лишь добавляет
    // (дом: шалаш→дом→высотка по уровню; небоскрёб — только у улучшенного здания в поздней эпохе).
    const tier = clamp(((b.lvl || 1) - 1) + (fac ? Math.floor((fac.era || 0) / 2) : 0), 0, 4);
    const wallBox = (x, y, dx, h) => isoBox(x, y, dx, h, WS.t, WS.l, WS.r);
    const stoneBox = (x, y, dx, h) => isoBox(x, y, dx, h, SS.t, SS.l, SS.r);
    const WIN = hexA('#FFE2A0', .9), WIN2 = hexA('#FFCE7A', .5);
    ctx.fillStyle = 'rgba(0,0,0,.14)'; ctx.beginPath(); ctx.ellipse(cx, cy + 4, HW * 0.82, HH * 0.82, 0, 0, 7); ctx.fill();
    // #3: кольцо принадлежности цветом фракции на земле под зданием
    ctx.strokeStyle = col; ctx.lineWidth = 2.2; const d0 = dcorners(b); diamondPath(d0); ctx.stroke();
    // наше здание под атакой — пульсирующее красное кольцо + восклицание (чтобы нельзя было пропустить)
    if (b.fac === 0 && b._hurt != null && (G.time - b._hurt) < 5) {
      const ph = 0.5 + 0.5 * Math.sin(G.time * 9);
      ctx.save();
      ctx.strokeStyle = `rgba(233,45,45,${(0.55 + 0.45 * ph).toFixed(2)})`; ctx.lineWidth = 3 + 2 * ph; diamondPath(d0); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy - TH * 2.2, 10 + 3 * ph, 0, 7); ctx.stroke();
      ctx.fillStyle = `rgba(233,45,45,${(0.5 + 0.5 * ph).toFixed(2)})`; ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('!', cx, cy - TH * 2.2);
      ctx.restore();
    }
    const id = b.id;
    if (id === 'townhall') {
      // величественная ратуша: каменное основание + стены со светящимися окнами + кровля расы + ярус/башенка
      const h1 = TH * (1.0 + tier * 0.08);
      stoneBox(cx, cy, HW * 0.86, TH * 0.4);
      const base = wallBox(cx, cy - TH * 0.4, HW * 0.78, h1);
      faceGrid(cx, cy - TH * 0.4, HW * 0.78, h1, 'L', 2, 3, WIN);
      faceGrid(cx, cy - TH * 0.4, HW * 0.78, h1, 'R', 2, 3, WIN2);
      ctx.fillStyle = P.trim; ctx.fillRect(cx - 5, cy - TH * 0.5, 10, TH * 0.55);        // большие ворота
      const up = wallBox(cx, base.y, HW * 0.46, TH * 0.5);                               // второй ярус
      const r = addRoof(P, RS, cx, up.y, HW * 0.54, TH * P.rH);
      flag(cx, (r.ty || up.y) - 2, col);
    } else if (id === 'house') {
      // #3 эволюция по эпохам: шалаш → домик → двухэтажка → многоэтажка → небоскрёб
      if (tier <= 0) {
        const base = wallBox(cx, cy, HW * 0.5, TH * 0.5); addRoof(P, RS, cx, base.y, HW * 0.56, TH * P.rH * 0.8);
        ctx.fillStyle = P.trim; ctx.fillRect(cx - 2.5, cy - TH * 0.28, 5, TH * 0.28);
      } else if (tier === 1) {
        const base = wallBox(cx, cy, HW * 0.56, TH * 0.8); addRoof(P, RS, cx, base.y, HW * 0.62, TH * P.rH);
        faceGrid(cx, cy, HW * 0.56, TH * 0.8, 'L', 1, 2, WIN);
        ctx.fillStyle = P.trim; ctx.fillRect(cx - 2.5, cy - TH * 0.4, 5, TH * 0.4);
      } else if (tier === 2) {
        const b1 = wallBox(cx, cy, HW * 0.58, TH * 0.75); const b2 = wallBox(cx, b1.y, HW * 0.52, TH * 0.65);
        faceGrid(cx, cy, HW * 0.58, TH * 0.75, 'L', 1, 2, WIN); faceGrid(cx, cy, HW * 0.58, TH * 0.75, 'R', 1, 2, WIN2);
        faceGrid(cx, b1.y, HW * 0.52, TH * 0.65, 'L', 1, 2, WIN);
        addRoof(P, RS, cx, b2.y, HW * 0.56, TH * P.rH * 0.9);
      } else if (tier === 3) {
        let y = cy; for (let i = 0; i < 3; i++) { const bb = wallBox(cx, y, HW * 0.56, TH * 0.68); faceGrid(cx, y, HW * 0.56, TH * 0.68, 'L', 1, 3, WIN); faceGrid(cx, y, HW * 0.56, TH * 0.68, 'R', 1, 3, WIN2); y = bb.y; }
        addRoof(P, RS, cx, y, HW * 0.5, TH * P.rH * 0.55);
      } else {
        // небоскрёб будущего: стекло-сталь + акцентная полоса расы + антенна
        const GL = { t: '#AEC6DA', l: '#8AA6C0', r: '#64829E' };
        const base = isoBox(cx, cy, HW * 0.46, TH * 3.0, GL.t, GL.l, GL.r);
        faceGrid(cx, cy, HW * 0.46, TH * 3.0, 'L', 6, 3, hexA('#CFEBFF', .8)); faceGrid(cx, cy, HW * 0.46, TH * 3.0, 'R', 6, 3, hexA('#7FB6DC', .55));
        ctx.fillStyle = col; ctx.fillRect(cx - HW * 0.22, cy - TH * 3.0 + 2, HW * 0.44, 3);
        ctx.strokeStyle = '#8A94A0'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(cx, base.y); ctx.lineTo(cx, base.y - 11); ctx.stroke(); ctx.fillStyle = '#E5403B'; ctx.beginPath(); ctx.arc(cx, base.y - 11, 1.8, 0, 7); ctx.fill();
      }
    } else if (id === 'farm') {
      const big = tier >= 2;
      ctx.fillStyle = '#7CB342'; const fd = { N: [cx, cy - HH * 0.95], E: [cx + HW * 0.95, cy], S: [cx, cy + HH * 0.95], W: [cx - HW * 0.95, cy] }; diamondPath(fd); ctx.fill();
      ctx.strokeStyle = '#5E9A33'; ctx.lineWidth = 1; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(cx + k * 6 - HW * 0.3, cy + k * 3); ctx.lineTo(cx + k * 6 + HW * 0.3, cy + k * 3); ctx.stroke(); }
      const bn = wallBox(cx - HW * 0.24, cy - HH * 0.18, HW * (big ? 0.46 : 0.38), TH * (big ? 0.9 : 0.7));
      roofGable(cx - HW * 0.24, bn.y, HW * (big ? 0.5 : 0.42), TH * 0.5, RS);
      stoneBox(cx + HW * 0.44, cy + HH * 0.1, HW * 0.15, TH * (big ? 1.3 : 1.0));          // силос
      if (big) { ctx.fillStyle = '#E7C24B'; ctx.beginPath(); ctx.ellipse(cx + HW * 0.18, cy + HH * 0.22, 6, 4, 0, 0, 7); ctx.fill(); } // стог
    } else if (id === 'mine') {
      stoneBox(cx, cy, HW * 0.6, TH * 0.7);
      ctx.fillStyle = '#241F1B'; ctx.beginPath(); ctx.moveTo(cx - 6, cy); ctx.lineTo(cx - 6, cy - TH * 0.45); ctx.quadraticCurveTo(cx, cy - TH * 0.72, cx + 6, cy - TH * 0.45); ctx.lineTo(cx + 6, cy); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = P.trim; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(cx - 7, cy + 1); ctx.lineTo(cx - 7, cy - TH * 0.5); ctx.lineTo(cx + 7, cy - TH * 0.5); ctx.lineTo(cx + 7, cy + 1); ctx.stroke();
      ctx.strokeStyle = '#5A4A38'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(cx + 4, cy + 2); ctx.lineTo(cx + HW * 0.5, cy + 4); ctx.stroke();  // рельсы
      ctx.fillStyle = TER.gold || '#FFD23F'; ctx.strokeStyle = '#C98600'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx + HW * 0.42, cy + 1, 3.4, 0, 7); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#8A94A0'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(cx - HW * 0.42, cy - 7); ctx.lineTo(cx - HW * 0.26, cy - TH * 0.5); ctx.stroke(); // кирка
    } else if (id === 'barracks') {
      const base = wallBox(cx, cy, HW * 0.66, TH * (0.9 + tier * 0.06));
      addRoof(P, RS, cx, base.y, HW * 0.72, TH * P.rH * 0.75);
      ctx.fillStyle = P.trim; ctx.fillRect(cx - 5, cy - TH * 0.55, 10, TH * 0.48);        // ворота
      ctx.strokeStyle = '#EDEDED'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(cx - 5, cy - TH * 0.95); ctx.lineTo(cx + 5, cy - TH * 0.6); ctx.moveTo(cx + 5, cy - TH * 0.95); ctx.lineTo(cx - 5, cy - TH * 0.6); ctx.stroke(); // скрещённые мечи
      flag(cx + HW * 0.5, base.y, col);
    } else if (id === 'military') {
      const base = isoBox(cx, cy, HW * 0.74, TH * (1.0 + tier * 0.05), darken(P.wall, .1), mix(P.wall, '#000', .02), darken(P.wall, .3)); // тёмный форт
      for (const p of [base.tN, base.tE, base.tS, base.tW]) { ctx.fillStyle = darken(P.wall, .34); ctx.fillRect(p[0] - 3, p[1] - 6, 6, 6); } // зубцы
      ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(cx, base.y - TH * 0.95); ctx.lineTo(cx - HW * 0.42, base.y + TH * 0.2); ctx.lineTo(cx + HW * 0.42, base.y + TH * 0.2); ctx.closePath(); ctx.fill(); // шатёр расы
      ctx.strokeStyle = 'rgba(0,0,0,.3)'; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.beginPath(); ctx.moveTo(cx, base.y - TH * 0.95); ctx.lineTo(cx - HW * 0.42, base.y + TH * 0.2); ctx.lineTo(cx - HW * 0.1, base.y + TH * 0.2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#241F1B'; ctx.fillRect(cx - 4, cy - TH * 0.5, 8, TH * 0.5);
      flag(cx - HW * 0.5, base.y, col);
    } else if (id === 'tower') {
      const h = TH * (2.1 + tier * 0.4);                                                   // башня растёт с эпохой
      const base = stoneBox(cx, cy, HW * 0.34, h);
      for (const p of [base.tN, base.tE, base.tS, base.tW]) { ctx.fillStyle = SS.r; ctx.fillRect(p[0] - 2.5, p[1] - 6, 5, 6); } // зубцы
      addRoof(P, RS, cx, base.y, HW * 0.4, TH * 0.8);
      ctx.fillStyle = '#241F1B'; ctx.fillRect(cx - 2.5, cy - h * 0.5, 5, h * 0.26);         // бойница
      flag(cx, base.y - TH * 0.5, col);
    } else if (id === 'academy') {
      const base = wallBox(cx, cy, HW * 0.6, TH * 0.9);
      ctx.fillStyle = WS.t; for (let i = -1; i <= 1; i++) ctx.fillRect(cx + i * 7 - 1.3, cy - TH * 0.85, 2.6, TH * 0.8); // колоннада
      roofDome(cx, base.y, HW * 0.4, TH * 1.0, { t: mix('#4A74B0', '#fff', .22), l: '#4A74B0', r: darken('#4A74B0', .24) }); // купол знаний
      ctx.fillStyle = '#F0C64B'; ctx.beginPath(); ctx.arc(cx, base.y - TH * 1.0, 2.4, 0, 7); ctx.fill();
      ctx.fillStyle = P.trim; ctx.fillRect(cx - 3, cy - TH * 0.45, 6, TH * 0.45);
      flag(cx + HW * 0.45, base.y, col);
    } else if (id === 'factory') {
      const base = isoBox(cx, cy, HW * 0.72, TH * (1.0 + tier * 0.05), '#A6ABB2', '#8A8F96', '#73777D');
      ctx.fillStyle = '#5E6269'; for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(cx + i * 11 - 6, base.y + 2); ctx.lineTo(cx + i * 11, base.y - 6); ctx.lineTo(cx + i * 11 + 6, base.y + 2); ctx.closePath(); ctx.fill(); } // пилообразная крыша
      isoBox(cx + HW * 0.42, base.y + TH * 0.1, HW * 0.12, TH * 1.0, '#8A7258', '#6E5A48', '#5A4A3A'); // труба
      ctx.fillStyle = 'rgba(185,185,185,.5)'; ctx.beginPath(); ctx.arc(cx + HW * 0.42, base.y - TH * 0.95, 5, 0, 7); ctx.arc(cx + HW * 0.56, base.y - TH * 1.3, 4, 0, 7); ctx.arc(cx + HW * 0.3, base.y - TH * 1.25, 3.4, 0, 7); ctx.fill(); // дым
      faceGrid(cx, cy, HW * 0.72, TH * 1.0, 'L', 2, 4, hexA('#FFE08A', .7));
      flag(cx - HW * 0.45, base.y, col);
    } else if (id === 'sawmill') {
      // деревянный навес с двускатной крышей + штабель брёвен + дисковая пила
      const woodPal = { t: mix('#A6703B', '#fff', .2), l: '#A6703B', r: darken('#A6703B', .24) };
      const base = isoBox(cx - HW * 0.1, cy, HW * 0.5, TH * 0.7, woodPal.t, woodPal.l, woodPal.r);
      roofGable(cx - HW * 0.1, base.y, HW * 0.56, TH * 0.5, { t: mix('#5A7A3A', '#fff', .2), l: '#5A7A3A', r: darken('#5A7A3A', .24) });
      // штабель брёвен справа
      ctx.fillStyle = '#C9975A'; for (const o of [[0, 2], [7, 2], [3.5, -2]]) { ctx.beginPath(); ctx.ellipse(cx + HW * 0.42 + o[0] * 0.5, cy + 3 + o[1], 3.2, 2.2, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#8A5A2E'; ctx.lineWidth = 0.8; ctx.stroke(); ctx.fillStyle = '#B07F42'; ctx.beginPath(); ctx.arc(cx + HW * 0.42 + o[0] * 0.5, cy + 3 + o[1], 1.1, 0, 7); ctx.fill(); ctx.fillStyle = '#C9975A'; }
      // дисковая пила
      ctx.fillStyle = '#9AA1A9'; ctx.beginPath(); ctx.arc(cx - HW * 0.28, cy - 2, 4.2, 0, 7); ctx.fill(); ctx.strokeStyle = '#5A5F66'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx - HW * 0.28, cy - 2, 4.2, 0, 7); ctx.stroke(); ctx.fillStyle = '#5A5F66'; ctx.beginPath(); ctx.arc(cx - HW * 0.28, cy - 2, 1.2, 0, 7); ctx.fill();
      flag(cx - HW * 0.1, base.y, col);
    } else if (id === 'uranmine') {
      const base = isoBox(cx, cy, HW * 0.58, TH * 0.65, '#86936B', '#6E7A5A', '#5A6448');
      ctx.fillStyle = '#241F1B'; ctx.beginPath(); ctx.moveTo(cx - 6, cy); ctx.lineTo(cx - 6, cy - TH * 0.4); ctx.quadraticCurveTo(cx, cy - TH * 0.62, cx + 6, cy - TH * 0.4); ctx.lineTo(cx + 6, cy); ctx.closePath(); ctx.fill();
      const gl = 0.5 + 0.5 * Math.sin(G.time * 3 + b.gx);
      ctx.fillStyle = `rgba(124,232,75,${(0.25 + 0.22 * gl).toFixed(2)})`; ctx.beginPath(); ctx.ellipse(cx, cy - 2, 10, 5, 0, 0, 7); ctx.fill();
      ctx.fillStyle = TER.uran || '#7CE84B'; for (const o of [[-3, -2], [3, -1], [0, 2]]) { ctx.beginPath(); ctx.arc(cx + o[0], cy - 2 + o[1], 2.3, 0, 7); ctx.fill(); }
      ctx.fillStyle = '#F4D03F'; ctx.beginPath(); ctx.arc(cx, base.y - 2, 4.5, 0, 7); ctx.fill(); ctx.fillStyle = '#222'; for (let a = 0; a < 3; a++) { ctx.beginPath(); ctx.moveTo(cx, base.y - 2); ctx.arc(cx, base.y - 2, 4.5, a * 2.094 - 0.5, a * 2.094 + 0.5); ctx.closePath(); ctx.fill(); } ctx.fillStyle = '#F4D03F'; ctx.beginPath(); ctx.arc(cx, base.y - 2, 1.4, 0, 7); ctx.fill(); // радиация
    } else if (id === 'silo') {
      const base = isoBox(cx, cy, HW * 0.6, TH * 0.6, '#9AA1A9', '#7C838B', '#676D74');
      ctx.fillStyle = '#4E545A'; ctx.beginPath(); ctx.moveTo(cx - 8, base.y + TH * 0.3); ctx.lineTo(cx - 6, base.y - TH * 1.3); ctx.lineTo(cx + 6, base.y - TH * 1.3); ctx.lineTo(cx + 8, base.y + TH * 0.3); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#E2E2E2'; ctx.beginPath(); ctx.moveTo(cx, base.y - TH * 1.9); ctx.lineTo(cx + 4, base.y - TH * 1.25); ctx.lineTo(cx - 4, base.y - TH * 1.25); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#D9443B'; ctx.fillRect(cx - 4, base.y - TH * 1.25, 8, TH * 0.45);
      ctx.fillStyle = '#3A3F45'; ctx.fillRect(cx - 4, base.y - TH * 0.8, 8, TH * 0.3);
      ctx.fillStyle = '#F0C64B'; for (let i = 0; i < 3; i++) ctx.fillRect(cx - 8 + i * 5.5, base.y + TH * 0.12, 3, 3); // предупреждающие полосы
    } else if (id === 'solar') {
      // #1 солнечная панель: наклонные синие фотопанели на опорах
      stoneBox(cx, cy, HW * 0.5, TH * 0.28);
      const pN = [cx - HW * 0.5, cy - TH * 0.9], pE = [cx + HW * 0.5, cy - TH * 0.55], pS = [cx + HW * 0.1, cy - TH * 0.25], pW = [cx - HW * 0.9, cy - TH * 0.6];
      ctx.fillStyle = '#2E5C9E'; poly([pN, pE, pS, pW], 'rgba(0,0,0,.35)');
      ctx.strokeStyle = 'rgba(150,200,255,.7)'; ctx.lineWidth = 0.8; for (let i = 1; i < 3; i++) { ctx.beginPath(); ctx.moveTo(pN[0] + (pW[0] - pN[0]) * i / 3, pN[1] + (pW[1] - pN[1]) * i / 3); ctx.lineTo(pE[0] + (pS[0] - pE[0]) * i / 3, pE[1] + (pS[1] - pE[1]) * i / 3); ctx.stroke(); }
      ctx.fillStyle = '#6E5A48'; ctx.fillRect(cx - 1.4, cy - TH * 0.5, 2.8, TH * 0.5);
      ctx.fillStyle = `rgba(255,220,90,${(0.3 + 0.3 * (0.5 + 0.5 * Math.sin(G.time * 2 + b.gx))).toFixed(2)})`; ctx.beginPath(); ctx.arc(cx + HW * 0.1, cy - TH * 0.6, 3, 0, 7); ctx.fill();
    } else if (id === 'coal') {
      // #1 угольная станция: тёмный корпус + две коптящие трубы
      const base = isoBox(cx, cy, HW * 0.64, TH * (0.9 + tier * 0.05), '#8A8F96', '#6E737A', '#595E64');
      isoBox(cx - HW * 0.3, base.y + TH * 0.1, HW * 0.12, TH * 1.1, '#5A4A3A', '#4A3B2E', '#3A2E24');
      isoBox(cx + HW * 0.22, base.y + TH * 0.1, HW * 0.12, TH * 1.3, '#5A4A3A', '#4A3B2E', '#3A2E24');
      const sm = 0.5 + 0.5 * Math.sin(G.time * 1.5 + b.gx);
      ctx.fillStyle = `rgba(70,66,64,${(0.35 + 0.15 * sm).toFixed(2)})`; ctx.beginPath(); ctx.arc(cx + HW * 0.22, base.y - TH * 1.4, 5, 0, 7); ctx.arc(cx + HW * 0.34, base.y - TH * 1.8, 4, 0, 7); ctx.arc(cx - HW * 0.3, base.y - TH * 1.2, 4.2, 0, 7); ctx.fill();
      ctx.fillStyle = '#2A2A2E'; ctx.fillRect(cx - 6, cy - TH * 0.45, 12, TH * 0.4);
      flag(cx - HW * 0.5, base.y, col);
    } else if (id === 'nuclear') {
      // #1 атомная станция: градирня-купол + реакторный блок с символом атома
      const base = isoBox(cx, cy, HW * 0.56, TH * 0.75, '#C4CBD2', '#A6ADB4', '#8A9198');
      ctx.fillStyle = '#D6DCE2'; ctx.beginPath(); ctx.moveTo(cx - HW * 0.5, base.y + TH * 0.1); ctx.quadraticCurveTo(cx - HW * 0.2, base.y - TH * 1.0, cx - HW * 0.42, base.y - TH * 1.5); ctx.lineTo(cx + HW * 0.1, base.y - TH * 1.5); ctx.quadraticCurveTo(cx - HW * 0.08, base.y - TH * 1.0, cx + HW * 0.2, base.y + TH * 0.1); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 1; ctx.stroke();
      const sm = 0.5 + 0.5 * Math.sin(G.time * 1.2 + b.gx); ctx.fillStyle = `rgba(230,235,240,${(0.3 + 0.2 * sm).toFixed(2)})`; ctx.beginPath(); ctx.arc(cx - HW * 0.16, base.y - TH * 1.7, 5, 0, 7); ctx.arc(cx - HW * 0.02, base.y - TH * 2.0, 4, 0, 7); ctx.fill();
      ctx.fillStyle = '#F4D03F'; ctx.beginPath(); ctx.arc(cx + HW * 0.34, cy - TH * 0.4, 5, 0, 7); ctx.fill(); ctx.strokeStyle = '#1A6B2E'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(cx + HW * 0.34, cy - TH * 0.4, 2, 0, 7); for (let a = 0; a < 3; a++) ctx.ellipse(cx + HW * 0.34, cy - TH * 0.4, 5, 2, a * 1.05, 0, 7); ctx.stroke();
    } else if (id === 'pvo') {
      // #2 ПВО: бункер + вращающийся радар + спарка ракет-перехватчиков
      const base = isoBox(cx, cy, HW * 0.58, TH * 0.62, '#6E7A66', '#5A6454', '#4A5246');
      ctx.save(); ctx.translate(cx, base.y - 2); const rot = G.time * 1.6 + b.gx;
      ctx.fillStyle = '#9AA6AE'; ctx.beginPath(); ctx.ellipse(0, 0, Math.abs(9 * Math.cos(rot)) + 0.001, 4.5, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#5A646C'; ctx.lineWidth = 1; ctx.stroke();
      ctx.restore();
      ctx.fillStyle = '#3A3F45'; ctx.fillRect(cx - 1.4, base.y - 6, 2.8, 6);
      ctx.fillStyle = '#C0392B'; for (let i = 0; i < 2; i++) { const mx = cx + HW * 0.34 + i * 4; ctx.beginPath(); ctx.moveTo(mx, cy - TH * 0.2); ctx.lineTo(mx + 1.6, cy - TH * 0.85); ctx.lineTo(mx - 1.6, cy - TH * 0.85); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#E8E8E8'; ctx.fillRect(mx - 1.2, cy - TH * 0.5, 2.4, TH * 0.3); ctx.fillStyle = '#C0392B'; }
      flag(cx - HW * 0.5, base.y, col);
    } else if (id === 'airport') {
      // #3 аэропорт: ВПП с разметкой + диспетчерская вышка + ангар
      ctx.fillStyle = '#5A5F66'; const rd = { N: [cx, cy - HH * 0.95], E: [cx + HW * 0.95, cy], S: [cx, cy + HH * 0.95], W: [cx - HW * 0.95, cy] }; diamondPath(rd); ctx.fill();
      ctx.strokeStyle = '#E8E4D8'; ctx.lineWidth = 1.6; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(cx - HW * 0.55, cy - HH * 0.28); ctx.lineTo(cx + HW * 0.55, cy + HH * 0.28); ctx.stroke(); ctx.setLineDash([]);
      const tw = isoBox(cx - HW * 0.3, cy - HH * 0.2, HW * 0.14, TH * 1.4, '#E6EAF0', '#C8CED6', '#A8AEB6');
      ctx.fillStyle = '#4A90D9'; ctx.fillRect(cx - HW * 0.3 - 4, tw.y + 2, 8, 4);
      ctx.fillStyle = '#F0C64B'; ctx.beginPath(); ctx.arc(cx - HW * 0.3, tw.y - 1, 1.8, 0, 7); ctx.fill();
      isoBox(cx + HW * 0.34, cy + HH * 0.14, HW * 0.26, TH * 0.5, '#AEB6BE', '#9098A0', '#787E86');   // ангар
      ctx.save(); ctx.translate(cx + HW * 0.1, cy - TH * 0.5); ctx.rotate(0.3); drawPlaneGlyph('#ECF2F8'); ctx.restore();
      flag(cx - HW * 0.5, cy - HH * 0.3, col);
    }
    // #1 ОБЕСТОЧЕНО (brownout): здание тускнеет (увязано с ночной вуалью) + мигающий знак ⚡
    if (underPowered(b.fac)) {
      const fl = 0.5 + 0.5 * Math.sin(G.time * 5 + b.gx * 1.3);
      const d0b = dcorners(b);
      ctx.fillStyle = `rgba(14,16,34,${(0.3 + 0.16 * fl).toFixed(2)})`;
      ctx.beginPath(); ctx.moveTo(d0b.N[0], d0b.N[1] - TH * 2.2); ctx.lineTo(d0b.E[0], d0b.E[1] - TH * 1.0); ctx.lineTo(d0b.S[0], d0b.S[1]); ctx.lineTo(d0b.W[0], d0b.W[1] - TH * 1.0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = `rgba(255,196,60,${(0.55 + 0.4 * fl).toFixed(2)})`; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('⚡', cx, cy - TH * 1.4);
    }
    // #3: над Ратушей — метка ВЫ / ВРАГ, чтобы сразу понять, где чья база
    if (id === 'townhall') {
      const me = b.fac === 0, lbl = me ? 'ВЫ' : 'ВРАГ', ly = cy - TH * 2.6;
      ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const wpx = ctx.measureText ? (ctx.measureText(lbl).width + 10) : 30;
      ctx.fillStyle = me ? '#2E8B4E' : '#C0352B'; roundRectPath(cx - wpx / 2, ly - 8, wpx, 16, 8); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 1.2; roundRectPath(cx - wpx / 2, ly - 8, wpx, 16, 8); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.fillText(lbl, cx, ly);
    }
    // полоска здоровья при повреждении
    if (b.hp < b.maxHp) hpBar(cx, cy - TH * 1.9, b.hp / b.maxHp, 20);
    // очередь производства
    if (b.q && b.q.length) { ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(cx - 12, cy - TH * 2.1, 24, 4); ctx.fillStyle = '#6FD08C'; const jb = (b.q[0].def || b.q[0].missile); const prog = 1 - clamp(b.q[0].t / ((jb && jb.build) || 1), 0, 1); ctx.fillRect(cx - 12, cy - TH * 2.1, 24 * prog, 4); }
  }
  function drawGhost(gx, gy) { const cx = isoX(gx, gy), cy = isoY(gx, gy); const t = tileAt(gx, gy); const ok = !!(t && G.placeSet && G.placeSet.has(t.i)); const d = { N: [cx, cy - HH], E: [cx + HW, cy], S: [cx, cy + HH], W: [cx - HW, cy] }; ctx.fillStyle = ok ? 'rgba(70,170,255,.6)' : 'rgba(233,60,63,.5)'; diamondPath(d); ctx.fill(); ctx.strokeStyle = ok ? '#fff' : '#E5403B'; ctx.lineWidth = 2; diamondPath(d); ctx.stroke(); }

  /* ---- юниты (фигурки по родам войск) ---- */
  function drawUnit(u) {
    const x = isoX(u.x, u.y), y = isoY(u.x, u.y), col = facOf(u.fac).color;
    ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(x, y, 5.5, 2.4, 0, 0, 7); ctx.fill();
    if (u.sel) { ctx.strokeStyle = '#5CE07A'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(x, y, 8, 3.6, 0, 0, 7); ctx.stroke(); }
    const k = u.type.kind;
    if (k === 'cav') { ctx.fillStyle = '#6B4A2E'; ctx.fillRect(x - 6, y - 8, 12, 5); ctx.fillRect(x - 5, y - 4, 2, 4); ctx.fillRect(x + 3, y - 4, 2, 4); ctx.beginPath(); ctx.arc(x + 6, y - 9, 2.4, 0, 7); ctx.fill(); figure(x - 1, y - 8, col); }
    else if (k === 'siege') { ctx.fillStyle = '#7A5230'; ctx.fillRect(x - 8, y - 9, 16, 8); ctx.fillStyle = '#5A3C22'; ctx.fillRect(x - 10, y - 5, 20, 3); ctx.fillStyle = '#3B2A1A'; ctx.beginPath(); ctx.arc(x - 6, y - 1, 2.6, 0, 7); ctx.arc(x + 6, y - 1, 2.6, 0, 7); ctx.fill(); ctx.fillStyle = col; ctx.fillRect(x - 2, y - 13, 4, 5); }
    else if (k === 'tank') { ctx.fillStyle = '#3B3F44'; ctx.fillRect(x - 10, y - 4, 20, 4); ctx.fillStyle = darken(col, .15); ctx.fillRect(x - 9, y - 9, 18, 6); ctx.fillStyle = darken(col, .35); ctx.fillRect(x - 5, y - 14, 10, 6); ctx.strokeStyle = '#222'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + 3, y - 11); ctx.lineTo(x + 13, y - 12); ctx.stroke(); }
    else if (k === 'mech') { ctx.strokeStyle = darken(col, .25); ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(x - 4, y); ctx.lineTo(x - 5, y - 9); ctx.moveTo(x + 4, y); ctx.lineTo(x + 5, y - 9); ctx.stroke(); ctx.fillStyle = col; ctx.fillRect(x - 6, y - 19, 12, 11); ctx.fillStyle = '#9FE0FF'; ctx.fillRect(x - 3, y - 16, 6, 3); ctx.strokeStyle = '#555'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + 6, y - 16); ctx.lineTo(x + 13, y - 17); ctx.stroke(); }
    else { figure(x, y, col); if (k === 'rng') { ctx.strokeStyle = '#6E4B2E'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(x + 5, y - 10, 5, -1.1, 1.1); ctx.stroke(); } else { ctx.strokeStyle = '#DDD'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x + 4, y - 15); ctx.lineTo(x + 7, y - 6); ctx.stroke(); } }
    if (u.hitFx > 0) {
      ctx.fillStyle = 'rgba(255,70,60,.5)'; ctx.beginPath(); ctx.arc(x, y - 8, 9, 0, 7); ctx.fill();
      // #1c: наш юнит под уроном — пульсирующее жёлтое кольцо, чтобы заметить бой
      if (u.fac === 0) { const ph = 0.5 + 0.5 * Math.sin(G.time * 12); ctx.strokeStyle = `rgba(255,210,60,${(0.5 + 0.4 * ph).toFixed(2)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y, 11 + 3 * ph, 5 + 1.5 * ph, 0, 0, 7); ctx.stroke(); }
    }
    if (u.hp < u.maxHp) hpBar(x, y - 20, u.hp / u.maxHp, 16);
  }
  function figure(x, y, col) {
    ctx.fillStyle = '#34343E'; ctx.fillRect(x - 2.6, y - 5, 2, 5); ctx.fillRect(x + 0.6, y - 5, 2, 5);
    ctx.fillStyle = col; ctx.strokeStyle = 'rgba(20,16,28,.55)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x - 3.2, y - 5); ctx.lineTo(x + 3.2, y - 5); ctx.lineTo(x + 2.4, y - 12); ctx.lineTo(x - 2.4, y - 12); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.fillRect(x - 2.2, y - 11.5, 4.4, 1.5); // блик на плечах
    ctx.fillStyle = '#F2CBA2'; ctx.beginPath(); ctx.arc(x, y - 14, 3, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(20,16,28,.5)'; ctx.lineWidth = 0.8; ctx.stroke();
  }
  function hpBar(x, y, frac, w) { ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(x - w / 2, y, w, 3); ctx.fillStyle = frac > 0.5 ? '#5CE07A' : frac > 0.25 ? '#F3C53B' : '#E5403B'; ctx.fillRect(x - w / 2, y, w * clamp(frac, 0, 1), 3); }

  /* ================================================================== */
  /*  ВВОД                                                               */
  /* ================================================================== */
  function setupCanvas(canvas) {
    cv = canvas; ctx = cv.getContext('2d');
    const pointers = new Map(); let moved = false, startPd = 0, lastDist = 0, startScr = null;
    const pos = e => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    cv.addEventListener('pointerdown', e => {
      cv.setPointerCapture && cv.setPointerCapture(e.pointerId);
      const p = pos(e); pointers.set(e.pointerId, p); moved = false; startPd = Date.now(); startScr = p;
      if (G.selectMode && pointers.size === 1 && !G.launch && !G.placing) G.box = { x0: p.x, y0: p.y, x1: p.x, y1: p.y };
      if (G.placing && pointers.size === 1) { const tf = screenToTileF(p.x, p.y); G._ghost = { x: Math.round(tf.x), y: Math.round(tf.y) }; }
      if (pointers.size === 2) { const a = [...pointers.values()]; lastDist = Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y); }
    });
    cv.addEventListener('pointermove', e => {
      if (!pointers.has(e.pointerId)) return;
      const prev = pointers.get(e.pointerId), cur = pos(e); pointers.set(e.pointerId, cur);
      // #4: во время стройки И наведения ракеты карту можно свободно двигать/масштабировать;
      // постановка/пуск — отдельным осознанным ТАПОМ (перетаскивание помечается moved → ничего не ставит).
      if (pointers.size === 2) { const a = [...pointers.values()]; const d = Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y); const mid = { x: (a[0].x + a[1].x) / 2, y: (a[0].y + a[1].y) / 2 }; if (lastDist) zoomAt(mid.x, mid.y, d / lastDist); lastDist = d; moved = true; G.box = null; return; }
      if (G.box) { G.box.x1 = cur.x; G.box.y1 = cur.y; moved = true; return; }
      const dx = cur.x - prev.x, dy = cur.y - prev.y; if (Math.abs(dx) + Math.abs(dy) > 2) moved = true;
      G.cam.ox += dx; G.cam.oy += dy; clampCam();
      if (G.placing) { const tf = screenToTileF(cur.x, cur.y); G._ghost = { x: Math.round(tf.x), y: Math.round(tf.y) }; }
    });
    const up = e => {
      if (!pointers.has(e.pointerId)) return;
      const p = pointers.get(e.pointerId); pointers.delete(e.pointerId);
      if (pointers.size < 2) lastDist = 0;
      if (G.box) { if (moved) boxSelect(G.box); G.box = null; if (!moved) tap(p.x, p.y); return; }
      if (!moved && Date.now() - startPd < 450 && pointers.size === 0) tap(p.x, p.y);
    };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', e => { e.preventDefault(); const p = pos(e); zoomAt(p.x, p.y, e.deltaY < 0 ? 1.12 : 0.89); }, { passive: false });
  }
  function zoomAt(sx, sy, f) { const before = s2w(sx, sy); G.cam.scale = clamp(G.cam.scale * f, G.cam.fit, Math.max(G.cam.fit * 5, 2.8)); G.cam.ox = sx - before.x * G.cam.scale; G.cam.oy = sy - before.y * G.cam.scale; clampCam(); }
  // #4 поворот изо-вида на 90° (4 ориентации): пересобираем кэш местности, удерживаем ту же точку мира
  // в центре экрана — так можно «заглянуть» за гору, скрывавшую золотую/урановую жилу. Зум/пан работают везде.
  function rotateView() {
    if (!G || !cv) return;
    const cw = cv.clientWidth || 360, ch = cv.clientHeight || 480;
    const c = screenToTileF(cw / 2, ch / 2);          // реальный тайл в центре до поворота
    G.rot = ((G.rot || 0) + 1) % 4;
    bakeTerrain();                                    // местность запечена под новый поворот
    G.cam.ox = cw / 2 - isoX(c.x, c.y) * G.cam.scale; // та же точка остаётся в центре
    G.cam.oy = ch / 2 - isoY(c.x, c.y) * G.cam.scale;
    clampCam(); sndF('tap'); vibF(6);
    const names = ['С', 'В', 'Ю', 'З'];
    toastF(`${rotSVG(14)}<span>Поворот карты · вид с ${names[G.rot]}</span>`, 1400);
  }

  function screenUnitHit(sx, sy) {
    const w = s2w(sx, sy); let best = null, bd = 18 / G.cam.scale;
    for (const u of G.units) { const ux = isoX(u.x, u.y), uy = isoY(u.x, u.y) - 8; const d = Math.hypot(w.x - ux, w.y - uy); if (d < bd) { bd = d; best = u; } }
    return best;
  }
  // #1: щедрая зона попадания по зданию — его тайл + поля + высота спрайта (спрайт нарисован ВЫШЕ своего тайла)
  function screenBldHit(sx, sy) {
    let best = null, bestDepth = -1;
    for (const b of G.buildings) {
      const bx = isoX(b.gx, b.gy) * G.cam.scale + G.cam.ox, by = isoY(b.gx, b.gy) * G.cam.scale + G.cam.oy;
      const halfW = (HW + 11) * G.cam.scale, up = TH * 2.9 * G.cam.scale, down = (HH + 11) * G.cam.scale;
      if (sx >= bx - halfW && sx <= bx + halfW && sy >= by - up && sy <= by + down) { const depth = dsum(b.gx, b.gy); if (depth > bestDepth) { bestDepth = depth; best = b; } }
    }
    return best;
  }

  function tap(sx, sy) {
    if (!G || G.over) return;
    if (G.busy) return;
    if (G.launch) {
      // #6: одиночный тап — навести (можно потом двигать карту), двойной тап по точке — ПУСК
      const tf = screenToTileF(sx, sy), gx = Math.round(tf.x), gy = Math.round(tf.y), now = Date.now(), la = G.launch._lastAim;
      if (la && now - la.t < 360 && Math.abs(la.sx - sx) < 30 && Math.abs(la.sy - sy) < 30) { fireMissile(gx, gy); return; }
      G.launch.aim = { x: gx, y: gy }; G.launch._lastAim = { t: now, sx, sy }; sndF('tap'); updateBanner(); return;
    }
    if (G.placing) { const tf = screenToTileF(sx, sy); tryPlace(Math.round(tf.x), Math.round(tf.y)); G._ghost = null; return; }
    const u = screenUnitHit(sx, sy);
    const b = screenBldHit(sx, sy);
    const mine = G.sel.filter(x => x.hp > 0);
    // 1) свой юнит под пальцем — выбрать его
    if (u && u.fac === 0 && !(b && b.fac === 0)) { clearSel(); u.sel = true; G.sel = [u]; G.selBld = null; sndF('tap'); renderChrome(); return; }
    // 2) СВОЁ здание — всегда открыть его панель (приоритет над приказом движения, #1)
    if (b && b.fac === 0) { clearSel(); G.selBld = b; sndF('tap'); vibF(6); renderChrome(); return; }
    // 2b) чужая Ратуша без выделения — открыть дипломатию (подарки/торговля/союз)
    if (!mine.length && b && b.fac !== 0 && b.id === 'townhall') { sndF('tap'); vibF(6); return renderDiplomacy(b.fac); }
    // 3) с выделением: враг — атака
    if (mine.length && u && u.fac !== 0 && !allied(0, u.fac)) { orderAttackUnit(mine, u); sndF('tap'); return; }
    if (mine.length && b && b.fac !== 0 && !allied(0, b.fac)) { orderAttackBld(mine, b); sndF('tap'); return; }
    // 4) с выделением на пустой земле — приказ идти
    if (mine.length) { const tf = screenToTileF(sx, sy); const dest = passT(tf.x, tf.y) ? tf : (nearestPass(Math.round(tf.x), Math.round(tf.y)) || tf); orderMoveGroup(mine, dest.x, dest.y, true); sndF('tap'); return; }
    // 5) пусто — снять выделение
    clearSel(); renderChrome();
  }
  function clearSel() { for (const u of G.sel) u.sel = false; G.sel = []; G.selBld = null; }
  function boxSelect(box) {
    clearSel();
    const x0 = Math.min(box.x0, box.x1), x1 = Math.max(box.x0, box.x1), y0 = Math.min(box.y0, box.y1), y1 = Math.max(box.y0, box.y1);
    const out = [];
    for (const u of G.units) { if (u.fac !== 0) continue; const sx = isoX(u.x, u.y) * G.cam.scale + G.cam.ox, sy = (isoY(u.x, u.y) - 8) * G.cam.scale + G.cam.oy; if (sx >= x0 && sx <= x1 && sy >= y0 && sy <= y1) { u.sel = true; out.push(u); } }
    G.sel = out; G.selBld = null; if (out.length) sndF('tap'); renderChrome();
  }
  function selectAllArmy() { clearSel(); G.sel = unitsOf(0); for (const u of G.sel) u.sel = true; renderChrome(); }
  // быстрый выбор всех своих юнитов одного рода (для экрана «Армия»)
  function selectByType(id) { clearSel(); G.sel = unitsOf(0).filter(u => u.type.id === id); for (const u of G.sel) u.sel = true; if (G.sel.length) sndF('tap'); renderChrome(); }
  // быстрый выбор по классу (kind), напр. все дальнобойные/осадные
  function selectByKind(kind) { clearSel(); G.sel = unitsOf(0).filter(u => u.type.kind === kind); for (const u of G.sel) u.sel = true; if (G.sel.length) sndF('tap'); renderChrome(); }
  // здание-производитель данного юнита (с наименьшей очередью) — чтобы обучать прямо с экрана «Армия»
  function producerFor(uid) {
    const def = unitDef(uid); if (!def) return null;
    const cand = bldsOf(0).filter(b => b.def.produces && b.def.produces.includes(uid) && (b.q ? b.q.length < 5 : true));
    if (!cand.length) return bldsOf(0).find(b => b.def.produces && b.def.produces.includes(uid)) || null;
    cand.sort((a, b) => (a.q ? a.q.length : 0) - (b.q ? b.q.length : 0));
    return cand[0];
  }
  // быстрый пуск: найти свой силос с готовой ракетой данного класса и начать наведение
  function launchFromStock(mid) { const silo = bldsOf(0).find(b => b.def.missiles && (b.ready || []).includes(mid)); if (silo) startLaunch(silo, mid); }

  /* ================================================================== */
  /*  HUD / интерфейс (HTML)                                             */
  /* ================================================================== */
  function ensureRoot() { if (root && document.body.contains(root)) return root; root = document.createElement('div'); root.id = 'strat'; (document.getElementById('app') || document.body).appendChild(root); return root; }
  function close() { runToken++; G = null; if (rafId) { cancelAnimationFrame(rafId); rafId = 0; } cv = null; ctx = null; lastTs = 0; if (escHandler) { try { document.removeEventListener('keydown', escHandler); } catch (e) { /* */ } escHandler = null; } if (root) { root.classList.add('st-closing'); const r = root; setTimeout(() => { if (r && r.parentNode) r.parentNode.removeChild(r); if (root === r) root = null; }, 200); } }

  const setupState = { size: 'medium', nOpp: 1, raceId: (RACES[0] && RACES[0].id) || 'egypt', diff: 'medium' };
  // состояние вкладок новых экранов (Строить / Армия)
  const uiState = { buildTab: 'eco', armyTab: 'ground' };

  function renderSetup() {
    const el = ensureRoot(); el.className = 'st-on'; if (rafId) { cancelAnimationFrame(rafId); rafId = 0; } cv = null;
    const st = store();
    const sizeBtns = Object.values(D.SIZES).map(s => `<button class="st-chip ${setupState.size === s.id ? 'sel' : ''}" data-act="size" data-v="${s.id}">${esc(s.name)}<small>${s.w}×${s.h}${s.biomes ? ' · биомы' : ''}</small></button>`).join('');
    const maxOpp = (D.SIZES[setupState.size] || {}).maxOpp || 3; if (setupState.nOpp > maxOpp) setupState.nOpp = maxOpp;
    let oppBtns = ''; for (let n = 1; n <= maxOpp; n++) oppBtns += `<button class="st-chip ${setupState.nOpp === n ? 'sel' : ''}" data-act="opp" data-v="${n}">${n}<small>соперник${n > 1 ? (n < 5 ? 'а' : 'ов') : ''}</small></button>`;
    const diffBtns = Object.values(D.DIFFS).map(d => `<button class="st-chip ${setupState.diff === d.id ? 'sel' : ''}" data-act="diff" data-v="${d.id}">${esc(d.name)}</button>`).join('');
    const raceCards = RACES.map(r => { const best = st.best[r.id] || 0; const stars = best ? Array.from({ length: 5 }, (_, i) => `<span class="st-star ${i < best ? 'on' : ''}">${ic('star', 11)}</span>`).join('') : '<small>нет рекорда</small>'; return `<button class="st-race ${setupState.raceId === r.id ? 'sel' : ''}" data-act="race" data-v="${r.id}" style="--rc:${r.color}"><div class="st-crest">${crest(r, 46)}</div><div class="st-race-b"><b>${esc(r.name)}</b><span class="st-tag">${esc(r.tag)}</span><p>${esc(r.desc)}</p><div class="st-best">${stars}</div></div></button>`; }).join('');
    el.innerHTML = `<div class="st-scrim"></div><div class="st-sheet st-setup">
      <header class="st-top"><div class="st-ttl">${ic('castle', 22)}<b>Властелины слов</b></div><button class="st-x" data-act="close">${ic('x', 20)}</button></header>
      <div class="st-scroll">
        <p class="st-lead">RTS со свободным движением: выделяй войска (тап или рамка) и веди их куда угодно, строй базу, добывай ресурсы словами, воюй и правь. Карта новая каждый раз.</p>
        <h3 class="st-h">Размер карты</h3><div class="st-row">${sizeBtns}</div>
        <h3 class="st-h">Соперники</h3><div class="st-row">${oppBtns}</div>
        <h3 class="st-h">Народ и его дар</h3><div class="st-races">${raceCards}</div>
        <h3 class="st-h">Сложность</h3><div class="st-row">${diffBtns}</div>
      </div>
      <div class="st-foot"><button class="st-go" data-act="start">${ic('sword', 20)} В бой!</button></div></div>`;
    el.onclick = e => { const b = e.target.closest('[data-act]'); if (!b) return; const a = b.dataset.act, v = b.dataset.v; if (a === 'close') return close(); if (a === 'size') { setupState.size = v; } else if (a === 'opp') { setupState.nOpp = +v; } else if (a === 'race') { setupState.raceId = v; } else if (a === 'diff') { setupState.diff = v; } else if (a === 'start') { sndF('win'); newGame({ size: setupState.size, nOpp: setupState.nOpp, raceId: setupState.raceId, diff: setupState.diff }); return enterGame(); } sndF('tap'); renderSetup(); };
  }

  function enterGame() {
    const el = ensureRoot(); el.className = 'st-on';
    el.innerHTML = `<div class="st-game">
      <header class="st-top" id="st-head"></header>
      <div class="st-legend" id="st-legend"></div>
      <div class="st-stage"><canvas id="st-canvas"></canvas>
        <div class="st-banner" id="st-banner"></div>
        <div class="st-zoom"><button class="st-zb" data-act="rotate" title="Повернуть карту (видно за горами)">${rotSVG(18)}</button><button class="st-zb" data-act="zin">+</button><button class="st-zb" data-act="zout">−</button><button class="st-zb" data-act="zfit">${ic('target', 16)}</button></div></div>
      <div class="st-panel" id="st-panel"></div>
      <div class="st-bar" id="st-bar"></div></div>`;
    setupCanvas(el.querySelector('#st-canvas'));
    G.camInit = false; fitCamera(); spawnCamera(); bakeTerrain();
    el.onclick = onGameClick;
    if (!escHandler) { escHandler = e => { if (!G || !cv || e.key !== 'Escape') return; if (G.placing) { G.placing = null; G._ghost = null; G.placeSet = null; } else if (G.launch) { G.launch = null; } else { clearSel(); } renderChrome(); }; try { document.addEventListener('keydown', escHandler); } catch (e) { /* */ } }
    renderChrome();
    // #6: разовое вступление — цель партии и подсказка про экономику
    setTimeout(() => { if (G && !G.over) toastF(`${ic('castle', 16)}<span><b>Цель:</b> снеси Ратушу врага (метка ВРАГ над базой), свою сбереги. Строй <b>Шахту</b> на золотой жиле — это путь к сильной армии.</span>`, 6000); }, 500);
    lastTs = 0; if (!rafId) rafId = requestAnimationFrame(loop);
  }

  function onGameClick(e) {
    const b = e.target.closest('[data-act]'); if (!b) return; const act = b.dataset.act;
    if (act === 'zin') return zoomAt(cv.clientWidth / 2, cv.clientHeight / 2, 1.25);
    if (act === 'zout') return zoomAt(cv.clientWidth / 2, cv.clientHeight / 2, 0.8);
    if (act === 'zfit') { G.camInit = false; return fitCamera(); }
    if (act === 'rotate') return rotateView();
    if (act === 'locate') return locateBase();
    if (act === 'locateFight') return locateFight();
    if (act === 'quit') return confirmQuit();
    if (act === 'help') return renderHelp();
    if (act === 'diplo' || act === 'politics') return renderDiplomacy(b.dataset.fid != null ? +b.dataset.fid : null);
    if (act === 'army') return renderArmy();
    if (act === 'more') return renderMore();
    if (act === 'upg' || act === 'science') return renderAcademy();
    if (act === 'gather') return doGather();
    if (act === 'buildMenu') return renderBuildMenu();
    if (act === 'selectMode') { G.selectMode = !G.selectMode; sndF('tap'); return renderChrome(); }
    if (act === 'selAll') { selectAllArmy(); return; }
    if (act === 'pause') { G.paused = !G.paused; lastTs = 0; sndF('tap'); return renderChrome(); }
    if (act === 'deselectUnits') { clearSel(); sndF('tap'); return renderChrome(); }
    if (act === 'cancelPlace') { G.placing = null; G._ghost = null; G.placeSet = null; return renderChrome(); }
    if (act === 'cancelLaunch') { G.launch = null; return renderChrome(); }
    if (act === 'bldUp' && G.selBld) return doBuildingUpgrade(G.selBld);
    if (act === 'airlift' && G.selBld) return doAirlift(G.selBld);
    if (act === 'trainMenu' && G.selBld) return renderTrainMenu(G.selBld);
    if (act === 'siloMenu' && G.selBld) return renderSilo(G.selBld);
    if (act === 'science') return renderAcademy();
    if (act === 'rally' && G.selBld) { toastF('<span>Тапни точку сбора на карте…</span>'); G._rallyFor = G.selBld; return; }
  }

  function updateHUD() {
    const head = root && root.querySelector('#st-head'); if (!head) return;
    const f = facOf(0);
    const dk = dayDarkness();
    const showU = f.uran > 0 || f.era >= 4 || bldsOf(0).some(b => b.id === 'uranmine');
    // материалы показываем, когда они есть или стоит производящее здание
    const matHtml = MATERIALS.map(m => ((f[m.id] || 0) > 0 || bldsOf(0).some(b => b.def.makes && b.def.makes[m.id]))
      ? `<span class="st-r mat" title="${esc(m.name)} — ${esc(m.desc)}">${matSVG(m.id, 15)}<b>${f[m.id] || 0}</b></span>` : '').join('');
    // #5: подписи-подсказки, чтобы не путать ресурсы, армию и предел населения
    const popTitle = `Население: воинов ${popUsed(0)} из предела ${popCap(0)} (строй Дома, чтобы поднять предел)`;
    // #1 ⚡ энергия: показываем с эпохи ENERGY.era или если есть энерго-здания; красный+пульс при дефиците
    const eProd = energyProd(0), eUse = energyUse(0), showE = f.era >= (ENERGY.era || 2) || bldsOf(0).some(b => b.def.energyGen || b.def.energyUse);
    const eLow = showE && underPowered(0);
    const eTitle = eLow ? 'Не хватает энергии — построй станцию (добыча просела)' : 'Энергия: выработка / потребление';
    const energyHtml = showE ? `<span class="st-r energy${eLow ? ' low' : ''}" title="${esc(eTitle)}">⚡<b>${eProd}/${eUse}</b></span>` : '';
    const army = unitsOf(0).length;
    const armyTitle = `Армия: ${army} воинов (насел. ${popUsed(0)}/${popCap(0)}). Нажми — экран «Армия».`;
    head.innerHTML = `<div class="st-res">
      <span class="st-r" title="Золото">${COINIC}<b>${f.gold}</b></span><span class="st-r" title="Еда">${foodSVG(15)}<b>${f.food}</b></span><span class="st-r" title="Древесина">${woodSVG(15)}<b>${f.wood}</b></span>
      ${matHtml}
      ${showU ? `<span class="st-r uran" title="Уран">☢<b>${f.uran}</b></span>` : ''}
      ${energyHtml}
      <span class="st-r pop" title="${esc(popTitle)}">${ic('shield', 15)}<b>${popUsed(0)}/${popCap(0)}</b></span>
      <span class="st-r army" data-act="army" role="button" title="${esc(armyTitle)}">⚔<b>${army}</b></span></div>
      <div class="st-time" title="Год и эпоха">${dk < 0.5 ? sunSVG(16) : moonSVG(16)}<b>${G.year}</b><span class="st-era">${esc((ERAS[f.era] || {}).short || '')}</span></div>
      <div class="st-top-b"><button class="st-ib ${G.paused ? 'on' : ''}" data-act="pause" aria-label="Пауза">${G.paused ? playSVG(18) : pauseSVG(18)}</button><button class="st-ib" data-act="more" aria-label="Меню">${menuSVG(18)}</button></div>`;
    const leg = root.querySelector('#st-legend');
    // #5: в легенде — герб расы, цвет фракции, здания (⌂) и воины (⚔); тап по чужому открывает его карточку в «Политике»
    if (leg) leg.innerHTML = G.factions.filter(x => x.alive).map(x => `<span class="st-lg" ${x.id !== 0 ? `data-act="politics" data-fid="${x.id}" role="button"` : ''} title="${esc((x.isPlayer ? 'Ты' : x.name))}: зданий ${bldsOf(x.id).length}, воинов ${unitsOf(x.id).length}"><i style="background:${x.color}"></i>${x.race ? `<span class="st-lg-cr">${crest(x.race, 13)}</span>` : ''}${esc(x.isPlayer ? 'Ты' : (x.race ? x.race.name : x.name))} · ${bldsOf(x.id).length}${ic('castle', 10)} ${unitsOf(x.id).length}${ic('sword', 10)}${x.id !== 0 && allied(0, x.id) ? ' ' + ic('check', 10) : ''}</span>`).join('');
  }

  function updateBanner() {
    const ban = root && root.querySelector('#st-banner'); if (!ban) return;
    const grace = G.diff.grace || 0;
    if (underAttack()) { ban.className = 'st-banner on alarm'; ban.innerHTML = `<span>${ic('flame', 16)} <b>⚠ НА БАЗУ НАПАЛИ!</b></span><button class="st-ban-x" data-act="locate">${ic('target', 15)} К базе</button>`; }
    else if (combatOffscreen()) { ban.className = 'st-banner on alarm'; ban.innerHTML = `<span>${ic('sword', 16)} <b>⚔ Бой! твои войска гибнут</b></span><button class="st-ban-x" data-act="locateFight">${ic('target', 15)} К бою</button>`; }
    else if (G.placing) { const d = bldDef(G.placing); const vein = d.req === 'gold' ? ' — тапни золотую жилу' : d.req === 'uran' ? ' — тапни урановую жилу' : ' — тапни зелёную клетку'; ban.className = 'st-banner on'; ban.innerHTML = `<span>${bMenuIcon(G.placing, 15)} Строительство: <b>${esc(d.name)}</b>${vein} · карту можно двигать</span><button class="st-ban-x" data-act="cancelPlace">${ic('x', 16)} Отмена</button>`; }
    else if (G.launch) { const m = missDef(G.launch.mid); const aimed = !!G.launch.aim; ban.className = 'st-banner on fire'; ban.innerHTML = `<span>${ic('flame', 15)} <b>${esc(m.name)}</b>: ${aimed ? 'двойной тап по точке — <b>ПУСК</b>' : 'тапни — навести прицел'} · карту можно двигать</span><button class="st-ban-x" data-act="cancelLaunch">${ic('x', 16)} Отмена</button>`; }
    else if (G.time < grace) { const left = Math.max(0, Math.ceil(grace - G.time)); ban.className = 'st-banner on peace'; ban.innerHTML = `<span>${ic('shield', 15)} Мир: <b>${left}с</b> · цель — снести Ратушу врага (метка ВРАГ), свою сберечь. Шахта на золотой жиле = сильная экономика</span>`; }
    else { ban.className = 'st-banner'; ban.innerHTML = ''; }
  }
  function renderChrome() {
    const el = root; if (!el || !el.querySelector('#st-head')) return;
    updateHUD(); updateBanner();
    const pan = el.querySelector('#st-panel'), bar = el.querySelector('#st-bar');
    pan.innerHTML = panelHTML();
    const f = facOf(0);
    const army = unitsOf(0).length;
    const offers = G.factions.some(x => x.id !== 0 && x.alive && x._wantsTrade);
    bar.innerHTML = `
      <button class="st-abtn door gold ${f.gatherCd > 0 ? 'cd' : ''}" data-act="gather" title="Ответь на слово — получи золото, еду и дерево">${COINIC}<span>${f.gatherCd > 0 ? Math.ceil(f.gatherCd) + 'с' : 'Сбор'}</span></button>
      <button class="st-abtn door build" data-act="buildMenu">${ic('castle', 18)}<span>Строить</span></button>
      <button class="st-abtn door army" data-act="army">⚔<span>Армия${army ? ' <i class="st-badge">' + army + '</i>' : ''}</span></button>
      <button class="st-abtn door ally" data-act="politics">${ic('flag', 18)}<span>Политика${offers ? ' <i class="st-badge dot"></i>' : ''}</span></button>
      <button class="st-abtn door build" data-act="science">${ic('book', 18)}<span>Наука</span></button>
      <button class="st-abtn door" data-act="more">${menuSVG(18)}<span>Ещё</span></button>`;
  }
  function panelHTML() {
    if (G.launch) { const m = missDef(G.launch.mid); return `<div class="st-p-h st-hint">${ic('flame', 15)} <b>${esc(m.name)}</b>: тапни — навести прицел (карту можно двигать/масштабировать), <b>двойной тап</b> по точке — пуск.</div><button class="st-btn soft wide" data-act="cancelLaunch">${ic('x', 15)} Отмена наведения</button>`; }
    if (G.placing) { const d = bldDef(G.placing); const n = G.placeSet ? G.placeSet.size : 0; const hint = d.req === 'gold' ? 'Тапни по подсвеченной золотой жиле.' : d.req === 'uran' ? 'Тапни по подсвеченной урановой жиле.' : 'Тапни по зелёной подсвеченной клетке.'; return `<div class="st-p-h st-hint">${bMenuIcon(G.placing, 15)} <b>${esc(d.name)}</b>: ${hint} Карту можно двигать и масштабировать — постановка по тапу. (${n} мест)</div><button class="st-btn soft wide" data-act="cancelPlace">${ic('x', 15)} Отмена стройки</button>`; }
    if (G.selBld) {
      const b = G.selBld; const prod = (b.def.produces || []).filter(id => unitDef(id).era <= facOf(0).era);
      let a = '<div class="st-acts">';
      if (prod.length) { a += `<button class="st-btn" data-act="trainMenu">${uMenuIcon('militia', 16)} Обучить</button>`; a += `<button class="st-btn soft" data-act="rally">${ic('flag', 16)} Точка сбора</button>`; }
      if (b.def.research) a += `<button class="st-btn" data-act="science">${ic('book', 16)} Исследования</button>`;
      if (b.def.missiles) a += `<button class="st-btn" data-act="siloMenu">${ic('flame', 16)} Ракеты${b.ready && b.ready.length ? ' (' + b.ready.length + ')' : ''}</button>`;
      if (b.def.airport) a += `<button class="st-btn" data-act="airlift">${ic('shield', 16)} Переброска войск</button>`;
      // сток материалов: улучшение этого здания за Кирпич/Доску (+прочность и больше функции)
      const upc = bldUpgradeCost(b);
      let upHint = '';
      if (upc) { const can = canPay(facOf(0), upc); a += `<button class="st-btn ${can ? '' : 'soft'}" data-act="bldUp">${ic('star', 16)} Улучшить → ур.${bldLvl(b) + 1} <span class="st-cost">${matCostStr(upc)}</span></button>`; upHint = `<div class="st-p-h st-hint">${ic('star', 13)} Улучшение до ур.${bldLvl(b) + 1}: ${esc(bldUpgradeBenefit(b))}</div>`; }
      else upHint = `<div class="st-p-h st-hint">Здание улучшено до предела (ур.${bldLvl(b)}).</div>`;
      a += '</div>';
      const hasAct = true;
      const q = (b.q && b.q.length) ? `<div class="st-p-row">${b.q.map(j => `<span class="st-bl">${j.def ? uMenuIcon(j.def.id, 12) : ic('flame', 12)}${Math.ceil(j.t)}с</span>`).join('')}</div>` : '';
      const makes = b.def.makes ? `<div class="st-p-h st-hint">${MATERIALS.filter(m => b.def.makes[m.id]).map(m => matSVG(m.id, 13) + ' ' + esc(m.name)).join(', ')} — производит, пока стоит</div>` : (prod.length || b.def.research || b.def.missiles ? '' : `<div class="st-p-h st-hint">${esc(b.def.desc || '')}</div>`);
      const lvl = bldLvl(b) > 1 ? ` · ур.${bldLvl(b)}` : '';
      return `<div class="st-p-h">${bMenuIcon(b.id, 15)} <b>${esc(b.def.name)}</b>${lvl} · прочность ${Math.ceil(b.hp)}/${b.maxHp}</div>${q}${makes}${upHint}${hasAct ? a : ''}`;
    }
    if (G.sel.length) {
      const by = {}; for (const u of G.sel) by[u.type.id] = (by[u.type.id] || 0) + 1;
      const chips = Object.keys(by).map(id => { const d = unitDef(id); return `<span class="st-bl">${uMenuIcon(id, 13)}${esc(d.name)} ×${by[id]}</span>`; }).join('');
      return `<div class="st-p-h"><b>Выбрано: ${G.sel.length} ${G.sel.length === 1 ? 'юнит' : G.sel.length < 5 ? 'юнита' : 'юнитов'}</b></div><div class="st-p-row">${chips}</div><div class="st-acts"><div class="st-p-h st-hint" style="flex:1">Тапни поле — идти · тапни врага — атаковать</div><button class="st-btn sm" data-act="deselectUnits">${ic('x', 14)} Снять</button></div>`;
    }
    return `<div class="st-p-h st-hint">Тап по юниту — выбрать, «Рамка» — область, «Все» — вся армия. Тап по казарме/лагерю/заводу — обучать войска (по Ратуше — только сведения). Жми «Сбор», чтобы ответить на слово и получить ресурсы, и «Строить» для ${woodSVG(13)} шахт и зданий.</div>`;
  }

  /* ---- вложенные листы ---- */
  function subSheet(html) { const el = ensureRoot(); let sub = el.querySelector('.st-sub'); if (!sub) { sub = document.createElement('div'); sub.className = 'st-sub'; el.appendChild(sub); } sub.innerHTML = `<div class="st-sub-scrim" data-sub="close"></div><div class="st-sub-card">${html}</div>`; return sub; }
  function closeSub() { const el = ensureRoot(); const sub = el.querySelector('.st-sub'); if (sub) sub.remove(); }

  // Отдельная узнаваемая иконка для КАЖДОГО здания (без чужих запасных глифов)
  const BICON = {
    townhall: '<path d="M3 21h18M5 21v-8m4 8v-8m6 8v-8m4 8v-8M4 13 12 7l8 6ZM12 7V4l3 1-3 1"/>',
    house:    '<path d="M4 21v-9l8-6 8 6v9M4 21h16M10 21v-5h4v5"/>',
    farm:     '<path d="M3 21v-7l5-3 5 3v7M3 21h10M6.5 21v-4h3v4M18 21V9m-2 0a2 2 0 0 1 4 0v12"/>',
    mine:     '<path d="M4 20 15 9M11 5.3A7 7 0 0 1 19 9.8M19.7 5.3A7 7 0 0 0 14.5 13M13 7l4 4"/>',
    barracks: '<path d="M4 21h16M6 21v-8l6-4 6 4v8M12 9V5l3 1-3 1M9 21v-5a3 3 0 0 1 6 0v5"/>',
    academy:  '<path d="M12 6 3 10l9 4 9-4-9-4ZM7 12v4c0 1.3 2.5 2.4 5 2.4s5-1.1 5-2.4v-4M21 10v4"/>',
    military: '<path d="M4 4 13 13m1 1 1.5 4.5L18 16l-4.5-1.5M4 4l-.8 3L6 7.5M20 4l-9 9m-1 1-1.5 4.5L6 16l4.5-1.5M20 4l.8 3L18 7.5"/>',
    tower:    '<path d="M7 21V8L5 7V4h2v2h2V4h2v2h2V4h2v2h2v3l-2 1v13M5 21h14M10 21v-5h4v5"/>',
    factory:  '<path d="M3 21V10l5 3V10l5 3V7l6 4v10ZM3 21h18M7 7V4h2v3"/>',
    sawmill:  '<circle cx="8" cy="13" r="4.5"/><path d="M8 8.5V13l3 1M4 21h16M6 17v4m12-4v4M13 10l7-4M13 12l7 2"/>',
    uranmine: '<circle cx="12" cy="12" r="1.8"/><path d="M12 10.2 9.7 4.2m2.3 6L14.3 4.2M12 13.8 9.7 19.8m2.3-6L14.3 19.8M10.2 12 4.2 9.8m6 2.2L4.2 14.2m10-2.2 6-2.2m-6 2.2 6 2.2"/>',
    silo:     '<path d="M12 2c2.4 1.8 3.5 4.6 3.5 7.5 0 2.4-1 4.7-3.5 6.4-2.5-1.7-3.5-4-3.5-6.4C8.5 6.6 9.6 3.8 12 2ZM12 5.5v3M9.3 14l-2 4.2m7.4-4.2 2 4.2M10 20.2h4"/>',
    solar:    '<path d="M5 14h14l-1.5-7h-11L5 14ZM4 14h16M8.5 7v7M15.5 7v7M12 7v7M3 7.5 20.5 7M12 4.5V2M6 4 4.8 2.6M18 4l1.2-1.4"/>',
    coal:     '<path d="M4 21V8h3V4h2v4h3l2-3 2 3h3v13ZM4 21h16M7 4V3M12.5 8c1 1 1 2.5 0 3.5m3-3.5c1.5 1.5 1.5 3.5 0 5"/>',
    nuclear:  '<path d="M4 21c1-5 3-9 8-9s7 4 8 9ZM4 21h16M12 12V8m-2.3-.5A3 3 0 0 1 14 7M12 4.2a1 1 0 1 0 .01 0M9.4 9.2a1 1 0 1 0 .01 0m5.2 0a1 1 0 1 0 .01 0"/>',
    pvo:      '<path d="M4 21V13h10v8M4 21h12M6 13l1.5-3h5L14 13M18 10 21 7m-3 3V6m0 4 3 3M9 17v4"/>',
    airport:  '<path d="M3 15l8-2 2-7a1.3 1.3 0 0 1 2.5 0l1 7 4 1v2l-6-.7-2 3.2-1.5-.3.8-3.2-4 .3-1 1.6-1.3-.3.5-1.7Z"/>',
  };
  const bMenuIcon = (id, s) => { const p = BICON[id]; const sz = s || 20; return p ? `<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>` : ic('castle', sz); };
  // Отдельная узнаваемая иконка для КАЖДОГО рода войск (без запасных глифов-карандашей)
  const UICON = {
    militia: '<path d="M12 2v11M9 5l3-3 3 3M9 13h6M11 13v4m2-4v4M8.5 17h7"/>',                 // меч (ополчение)
    archer:  '<path d="M7 3C12 7 12 17 7 21M7 3v18M4 12h15M15 9l5 3-5 3"/>',                     // лук со стрелой (лучники)
    cavalry: '<path d="M7 20v-8a5 5 0 0 1 10 0v8M4 20h3m0-2.5v2.5M17 20h3m-3-2.5v2.5"/>',        // подкова (конница)
    ram:     '<path d="M3 12h13M16 8.5l5 3.5-5 3.5V8.5ZM8 8v8M12 8v8"/>',                        // таран (бревно с металлическим наконечником)
    musket:  '<path d="M4 17 18 5M18 5l3-3M9 12l2.5 2.5M4 17l-1.6 2.6 2.6-1"/>',                  // мушкет со штыком
    cannon:  '<circle cx="7" cy="16" r="3"/><path d="M9.3 14 19 9M19 9l1-3-3.6 1M9.3 15.5 7.8 17"/>', // пушка (ствол + колесо)
    rifle:   '<path d="M3 10h16M19 10l1.5 1.5-1.5 1.5M9 11v4M13 11l-1.5 3.5M3 10v2.5"/>',          // винтовка (пехота) с магазином
    tank:    '<path d="M3 15.5h17v3H3zM7 15l1-3h5.5l1 3M13.5 11h7"/>',                            // танк (корпус, башня, ствол)
    mech:    '<path d="M9 4h6v5H9zM11 6.5h2M11 9l-3 11M13 9l3 11M6 20h4M14 20h4M9.2 6 6 7.2m8.8-1.2 3.2 1.2"/>', // шагоход (двуногий робот)
  };
  const uMenuIcon = (id, s) => { const p = UICON[id]; const sz = s || 20; return p ? `<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>` : ic('sword', sz); };
  const BUILD_TABS = [
    { id: 'eco', name: 'Экономика', ic: 'coin' },
    { id: 'war', name: 'Военные', ic: 'sword' },
    { id: 'sci', name: 'Наука', ic: 'book' },
    { id: 'energy', name: 'Энергия', ic: 'bolt' },
    { id: 'special', name: 'Особое', ic: 'star' },
  ];
  function buildCard(b, f) {
    const c = effBldCost(f, b);
    const reqNote = b.req === 'gold' ? ' · на золотой жиле' : b.req === 'uran' ? ' · на урановой жиле' : '';
    const reason = buildReason(b, f);
    const dis = !!reason;
    const matc = MATERIALS.filter(m => c[m.id]).map(m => ' ' + matSVG(m.id, 11) + c[m.id]).join('');
    const cost = `<span class="st-cost">${COINIC}${c.gold}${c.food ? ' ' + foodSVG(11) + c.food : ''} ${woodSVG(11)}${c.wood}${matc}</span>`;
    const tail = dis ? `${cost}<span class="st-reason">${esc(reason)}</span>` : `${cost}<span class="st-ok">${ic('check', 12)} можно</span>`;
    return `<button class="st-opt ${dis ? 'dis' : 'go'}" data-bld="${b.id}" ${dis ? 'disabled' : ''}><span class="st-opt-i">${bMenuIcon(b.id, 20)}</span><span class="st-opt-m"><b>${esc(b.name)}</b><small>${esc(b.desc)}${reqNote}</small></span><span class="st-opt-c col">${tail}</span></button>`;
  }
  function renderBuildMenu() {
    const f = facOf(0);
    // доступные вкладки — только те, где есть здания этой/будущих эпох (townhall не строим)
    const inTab = (b, t) => (b.cat || 'special') === t;
    const list = BUILDINGS.filter(b => b.id !== 'townhall');
    if (!list.some(b => inTab(b, uiState.buildTab))) uiState.buildTab = 'eco';
    const tabIc = id => id === 'energy' ? '⚡' : id === 'eco' ? COINIC : ic(id === 'war' ? 'sword' : id === 'sci' ? 'book' : 'star', 14);
    const tabs = BUILD_TABS.map(t => {
      const n = list.filter(b => inTab(b, t.id) && b.era <= f.era).length;   // сколько сейчас доступно
      return `<button class="st-tab ${uiState.buildTab === t.id ? 'on' : ''}" data-btab="${t.id}">${tabIc(t.id)} ${esc(t.name)}${n ? `<i class="st-tcount">${n}</i>` : ''}</button>`;
    }).join('');
    const rows = list.filter(b => inTab(b, uiState.buildTab)).sort((a, b) => a.era - b.era).map(b => buildCard(b, f)).join('') || '<p class="st-note">В этой категории пока ничего.</p>';
    const hasGoldNear = !!goldTileNear(f);
    const veinHint = uiState.buildTab === 'eco' ? `<p class="st-note">Шахту ставь на золотую жилу, урановую — на урановую жилу. Жилы видны на карте и миникарте. ${hasGoldNear ? 'Золотая жила рядом есть ✓' : 'Золотой жилы рядом нет — расширяйся к ближайшей.'}</p>` : '';
    const sub = subSheet(`<div class="st-sub-h"><b>${ic('castle', 17)} Строить</b><button class="st-x sm" data-sub="close">${ic('x', 18)}</button></div><div class="st-tabs">${tabs}</div><p class="st-note">Зелёные — можно строить. Выбери — и на карте подсветятся СИНИЕ клетки. ${woodSVG(13)} Нужна древесина.</p>${rows}${veinHint}`);
    sub.onclick = e => {
      if (e.target.closest('[data-sub="close"]')) return closeSub();
      const tb = e.target.closest('[data-btab]'); if (tb) { uiState.buildTab = tb.dataset.btab; sndF('tap'); return renderBuildMenu(); }
      const b = e.target.closest('[data-bld]'); if (!b || b.disabled) return;
      const def = bldDef(b.dataset.bld); const valid = placeValid(def, 0);
      if (!valid.length) { toastF(`<span>${esc(buildReason(def, f) || 'Нет места')}</span>`); sndF('wrong'); return; }
      G.placing = def.id; G.placeSet = new Set(valid.map(t => t.i)); G._ghost = null;
      closeSub(); sndF('tap'); renderChrome();
    };
  }
  /* ---- ЭКРАН «АРМИЯ»: ростер по родам войск + быстрый выбор + найм + ракеты/ПВО ---- */
  const ARMY_TABS = [
    { id: 'ground', name: 'Наземные', ic: 'sword' },
    { id: 'air', name: 'Авиация', ic: 'target' },
    { id: 'missiles', name: 'Ракеты', ic: 'flame' },
    { id: 'defense', name: 'ПВО', ic: 'shield' },
  ];
  // человекочитаемый класс рода войск
  const KIND_NAME = { inf: 'Пехота', rng: 'Стрелки', cav: 'Конница', siege: 'Осадные', tank: 'Бронетехника', mech: 'Шагоходы' };
  function renderArmy() {
    const f = facOf(0), cap = popCap(0), used = popUsed(0);
    const army = unitsOf(0);
    const counts = {}; for (const u of army) counts[u.type.id] = (counts[u.type.id] || 0) + 1;
    const tabs = ARMY_TABS.map(t => `<button class="st-tab ${uiState.armyTab === t.id ? 'on' : ''}" data-atab="${t.id}">${ic(t.ic, 14)} ${esc(t.name)}</button>`).join('');
    let body = '';
    if (uiState.armyTab === 'ground') {
      // перечисляем все наземные рода, что игрок ИМЕЕТ или может обучать (по эпохе)
      const ground = UNITS.filter(u => u.era <= f.era || counts[u.id]);
      const rows = ground.map(u => {
        const have = counts[u.id] || 0;
        const prod = producerFor(u.id);
        const canTrain = prod && u.era <= f.era;
        const c = uCost(u);
        const trainDis = !canTrain || used + u.pop > cap || !canPay(f, c);
        const sel = have ? `<button class="st-btn sm" data-seltype="${u.id}">${ic('target', 13)} Выделить ${have}</button>` : '';
        const train = prod ? `<button class="st-btn sm ${trainDis ? 'accent soft' : 'accent'}" data-train="${u.id}" ${trainDis ? 'disabled' : ''}>+ Обучить <span class="st-cost">${COINIC}${c.gold}</span></button>` : `<small class="st-note" style="margin:0">нужно здание найма</small>`;
        const stat = `⚔${u.dmg} · ❤${u.hp}${u.range > 1 ? ' · дальн.' : ''} · ${u.pop} насел.`;
        return `<div class="st-rost ${have ? '' : 'empty'}"><span class="st-opt-i">${uMenuIcon(u.id, 20)}</span><span class="st-opt-m"><b>${esc(u.name)} <span class="st-cnt">×${have}</span></b><small>${KIND_NAME[u.kind] || ''} · ${stat}</small></span><div class="st-rost-a">${sel}${train}</div></div>`;
      }).join('');
      body = `<div class="st-acts" style="margin-bottom:8px"><button class="st-btn accent wide" data-act2="selAll">${ic('flag', 15)} Выделить всю армию (${army.length})</button></div>${rows || '<p class="st-note">Войск пока нет — обучай в Казарме/Лагере/Заводе.</p>'}`;
    } else if (uiState.armyTab === 'air') {
      const airports = bldsOf(0).filter(b => b.def.airport).length;
      body = `<p class="st-note">Управляемых авиа-юнитов в игре нет. Гражданские авиалинии и переброску войск даёт <b>Аэропорт</b> (построено: ${airports}). Выбери аэропорт на карте → «Переброска войск».</p>`;
    } else if (uiState.armyTab === 'missiles') {
      // ракеты в запасе по классам (суммарно по всем силосам) + очередь разработки
      const silos = bldsOf(0).filter(b => b.def.missiles);
      const ready = {}; let queued = 0;
      for (const s of silos) { for (const mid of (s.ready || [])) ready[mid] = (ready[mid] || 0) + 1; queued += (s.q || []).length; }
      if (!silos.length) body = `<p class="st-note">Нет Ракетной шахты. Построй её (эпоха Будущее), чтобы разрабатывать и запускать ракеты — вплоть до ядерной.</p>`;
      else {
        const rows = MISSILES.map(m => {
          const n = ready[m.id] || 0;
          const launch = n ? `<button class="st-btn sm accent" data-mlaunch="${m.id}">${ic('target', 13)} Пуск (${n})</button>` : `<small class="st-note" style="margin:0">нет готовых · разработай в силосе</small>`;
          return `<div class="st-rost ${n ? '' : 'empty'}"><span class="st-opt-i">${ic('flame', 20)}</span><span class="st-opt-m"><b>${esc(m.name)} <span class="st-cnt">×${n}</span></b><small>урон ${m.dmg} · радиус ${m.radius}</small></span><div class="st-rost-a">${launch}</div></div>`;
        }).join('');
        body = `<p class="st-note">Шахт: ${silos.length}${queued ? ` · в разработке: ${queued}` : ''}. Разработка — в самом силосе (тап по нему на карте).</p>${rows}`;
      }
    } else {
      const pvo = bldsOf(0).filter(b => b.def.aa);
      const rows = pvo.length ? pvo.map(b => `<div class="st-rost"><span class="st-opt-i">${bMenuIcon('pvo', 20)}</span><span class="st-opt-m"><b>${esc(b.def.name)} <span class="st-cnt">ур.${b.lvl || 1}</span></b><small>радиус ${(b.def.range * (1 + 0.08 * ((b.lvl || 1) - 1))).toFixed(1)} · перехват ${Math.round((b.def.aaChance || .9) * (1 + 0.3 * ((b.lvl || 1) - 1)) * 100)}%</small></span></div>`).join('') : `<p class="st-note">ПВО не построено. ПВО «Закрыть небо» сбивает вражеские ракеты в своём радиусе (эпоха Современность). Строй во вкладке «Строить → Военные».</p>`;
      body = rows;
    }
    const sub = subSheet(`<div class="st-sub-h"><b>⚔ Армия · ${used}/${cap}</b><button class="st-x sm" data-sub="close">${ic('x', 18)}</button></div><div class="st-tabs">${tabs}</div>${body}`);
    sub.onclick = e => {
      if (e.target.closest('[data-sub="close"]')) return closeSub();
      const tb = e.target.closest('[data-atab]'); if (tb) { uiState.armyTab = tb.dataset.atab; sndF('tap'); return renderArmy(); }
      const a2 = e.target.closest('[data-act2]'); if (a2) { if (a2.dataset.act2 === 'selAll') { selectAllArmy(); closeSub(); } return; }
      const st = e.target.closest('[data-seltype]'); if (st) { selectByType(st.dataset.seltype); closeSub(); return; }
      const tr = e.target.closest('[data-train]'); if (tr && !tr.disabled) { const prod = producerFor(tr.dataset.train); if (prod) { doTrain(prod, tr.dataset.train); renderArmy(); } return; }
      const ml = e.target.closest('[data-mlaunch]'); if (ml) { launchFromStock(ml.dataset.mlaunch); return; }
    };
  }
  /* ---- ЭКРАН «ЕЩЁ»: второстепенные действия вынесены с главной панели ---- */
  function renderMore() {
    const names = ['С', 'В', 'Ю', 'З'];
    const sub = subSheet(`<div class="st-sub-h"><b>${menuSVG(17)} Ещё</b><button class="st-x sm" data-sub="close">${ic('x', 18)}</button></div>
      <div class="st-more">
        <button class="st-opt" data-more="selAll"><span class="st-opt-i">${ic('flag', 20)}</span><span class="st-opt-m"><b>Выделить всю армию</b><small>вся армия под управление</small></span></button>
        <button class="st-opt ${G.selectMode ? 'go' : ''}" data-more="selectMode"><span class="st-opt-i">${ic('target', 20)}</span><span class="st-opt-m"><b>Рамка выделения ${G.selectMode ? '(вкл)' : '(выкл)'}</b><small>выделять войска прямоугольником</small></span></button>
        <button class="st-opt" data-more="rotate"><span class="st-opt-i">${rotSVG(20)}</span><span class="st-opt-m"><b>Повернуть карту · вид с ${names[G.rot || 0]}</b><small>заглянуть за гору</small></span></button>
        <button class="st-opt" data-more="pause"><span class="st-opt-i">${G.paused ? playSVG(20) : pauseSVG(20)}</span><span class="st-opt-m"><b>${G.paused ? 'Продолжить' : 'Пауза'}</b><small>остановить/возобновить игру</small></span></button>
        <button class="st-opt" data-more="help"><span class="st-opt-i">${ic('book', 20)}</span><span class="st-opt-m"><b>Как играть</b><small>правила и подсказки</small></span></button>
        <button class="st-opt dis" data-more="quit" style="opacity:1"><span class="st-opt-i" style="color:var(--red-ink,#e5383b)">${ic('x', 20)}</span><span class="st-opt-m"><b>Покинуть битву</b><small>выйти из партии</small></span></button>
      </div>`);
    sub.onclick = e => {
      if (e.target.closest('[data-sub="close"]')) return closeSub();
      const m = e.target.closest('[data-more]'); if (!m) return; const a = m.dataset.more;
      if (a === 'selAll') { selectAllArmy(); closeSub(); }
      else if (a === 'selectMode') { G.selectMode = !G.selectMode; sndF('tap'); renderChrome(); renderMore(); }
      else if (a === 'rotate') { closeSub(); rotateView(); }
      else if (a === 'pause') { G.paused = !G.paused; lastTs = 0; sndF('tap'); renderChrome(); renderMore(); }
      else if (a === 'help') { renderHelp(); }
      else if (a === 'quit') { confirmQuit(); }
    };
  }
  function renderTrainMenu(b) {
    const f = facOf(0), cap = popCap(0), used = popUsed(0);
    const avail = (b.def.produces || []).filter(id => unitDef(id).era <= f.era);
    const rows = avail.map(id => { const u = unitDef(id); const c = u.cost; const dis = used + u.pop > cap || !canPay(f, uCost(u)); return `<button class="st-opt ${dis ? 'dis' : ''}" data-unit="${id}" ${dis ? 'disabled' : ''}><span class="st-opt-i">${uMenuIcon(id, 20)}</span><span class="st-opt-m"><b>${esc(u.name)}</b><small>⚔${u.dmg} ❤${u.hp}${u.range > 1 ? ' · дальн.' : ''} · ${u.pop} насел. · ${u.build}с${u.vsBld > 1 ? ' · ×' + u.vsBld + ' зданиям' : ''}</small></span><span class="st-opt-c">${COINIC}${c.gold}${c.food ? ' ' + foodSVG(11) + c.food : ''}${c.wood ? ' ' + woodSVG(11) + c.wood : ''}${c.uran ? ' ☢' + c.uran : ''}</span></button>`; }).join('');
    const locked = (b.def.produces || []).filter(id => unitDef(id).era > f.era).map(id => esc(unitDef(id).name));
    const note = locked.length ? `<p class="st-note">Откроются в новых эпохах: ${locked.join(', ')}.</p>` : '';
    const sub = subSheet(`<div class="st-sub-h"><b>${esc(b.def.name)} · ${used}/${cap}</b><button class="st-x sm" data-sub="close">${ic('x', 18)}</button></div>${rows || '<p class="st-note">Пока нечего обучать.</p>'}${note}`);
    sub.onclick = e => { if (e.target.closest('[data-sub="close"]')) return closeSub(); const el = e.target.closest('[data-unit]'); if (!el || el.disabled) return; doTrain(b, el.dataset.unit); renderTrainMenu(b); };
  }
  function renderAcademy() {
    const f = facOf(0);
    const hasAc = bldsOf(0).some(b => b.id === 'academy');
    const last = f.era >= ERAS.length - 1;
    let eraBlock;
    if (last) eraBlock = `<div class="st-era-box"><b>Эпоха: ${esc(eraName(f.era))}</b><small>Вершина прогресса достигнута — эпоха Будущего.</small></div>`;
    else {
      const toEra = f.era + 1, c = eraCost(toEra);
      const prog = f.research ? f.research.got : 0, need = f.research ? f.research.need : eraNeed(toEra);
      const pips = Array.from({ length: need }, (_, i) => `<i class="${i < prog ? 'on' : ''}"></i>`).join('');
      eraBlock = `<div class="st-era-box"><b>${esc(eraName(f.era))} → ${esc(eraName(toEra))}</b>
        <small>${hasAc ? (f.research ? 'Отвечай верно, чтобы завершить исследование.' : 'Стоимость: ' + COINIC + c.gold + ' ' + foodSVG(11) + c.food + ' ' + woodSVG(11) + c.wood) : 'Нужна Академия для развития эпох.'}</small>
        <div class="st-pips big">${pips}</div>
        <button class="st-btn" data-era="1" ${hasAc ? '' : 'disabled'}>${ic('book', 16)} ${f.research ? 'Исследовать (' + prog + '/' + need + ')' : 'Развитие эпохи (слово)'}</button></div>`;
    }
    const rows = UPGRADES.map(u => { const mx = upMax(u, f); const lv = f.up[u.id]; const maxed = lv >= mx; const c = maxed ? null : u.cost(lv + 1); const dis = maxed || !canPay(f, c); const pips = Array.from({ length: mx }, (_, i) => `<i class="${i < lv ? 'on' : ''}"></i>`).join(''); return `<button class="st-opt ${dis ? 'dis' : ''}" data-up="${u.id}" ${dis ? 'disabled' : ''}><span class="st-opt-i">${ic(u.icon === 'coin' ? 'star' : u.icon, 20)}</span><span class="st-opt-m"><b>${esc(u.name)} <span class="st-pips">${pips}</span></b><small>${esc(u.desc)}</small></span><span class="st-opt-c">${maxed ? 'макс' : `${COINIC}${c.gold} ${foodSVG(11)}${c.food} ${woodSVG(11)}${c.wood}`}</span></button>`; }).join('');
    const sub = subSheet(`<div class="st-sub-h"><b>Академия</b><button class="st-x sm" data-sub="close">${ic('x', 18)}</button></div>${eraBlock}<h4 class="st-sub-h2">Улучшения</h4>${rows}`);
    sub.onclick = e => { if (e.target.closest('[data-sub="close"]')) return closeSub(); if (e.target.closest('[data-era]')) return doResearch(); const b = e.target.closest('[data-up]'); if (!b || b.disabled) return; doUpgrade(b.dataset.up); };
  }
  function renderUpgrades() { renderAcademy(); }
  function renderSilo(silo) {
    const f = facOf(0);
    const ready = silo.ready || [];
    const readyRows = ready.length ? ready.map(mid => { const m = missDef(mid); return `<button class="st-opt" data-launch="${mid}"><span class="st-opt-i">${ic('flame', 20)}</span><span class="st-opt-m"><b>Пуск: ${esc(m.name)}</b><small>урон ${m.dmg} · радиус ${m.radius}</small></span><span class="st-opt-c">${ic('target', 14)}</span></button>`; }).join('') : '<p class="st-note">Готовых ракет нет — разработай ниже.</p>';
    const devRows = MISSILES.map(m => { const dis = !canPay(f, m.cost); const need = m.cost.uran || 0; return `<button class="st-opt ${dis ? 'dis' : ''}" data-dev="${m.id}" ${dis ? 'disabled' : ''}><span class="st-opt-i">${ic('flame', 20)}</span><span class="st-opt-m"><b>${esc(m.name)}</b><small>${esc(m.desc)} · ${m.build}с</small></span><span class="st-opt-c">${COINIC}${m.cost.gold}${m.cost.wood ? ' ' + woodSVG(11) + m.cost.wood : ''}${need ? ' ☢' + need : ''}</span></button>`; }).join('');
    const q = (silo.q || []).length ? `<div class="st-p-row" style="margin:4px 0 8px">${silo.q.map(j => `<span class="st-bl">${ic('flame', 12)}${Math.ceil(j.t)}с</span>`).join('')}</div>` : '';
    const sub = subSheet(`<div class="st-sub-h"><b>Ракетная шахта</b><button class="st-x sm" data-sub="close">${ic('x', 18)}</button></div><h4 class="st-sub-h2">Готовы к пуску</h4>${readyRows}<h4 class="st-sub-h2">Разработать</h4>${q}${devRows}`);
    sub.onclick = e => { if (e.target.closest('[data-sub="close"]')) return closeSub(); const l = e.target.closest('[data-launch]'); if (l) return startLaunch(silo, l.dataset.launch); const d = e.target.closest('[data-dev]'); if (d && !d.disabled) doDevelopMissile(silo, d.dataset.dev); };
  }
  function relMeter(v) { const pct = (v + 100) / 2; const col = v >= ALLY ? 'var(--green-ink,#30a14e)' : v <= -40 ? 'var(--red-ink,#e5383b)' : 'var(--gold-ink,#B87D0A)'; return `<div class="st-rel"><i style="width:${pct}%;background:${col}"></i></div>`; }
  // статусная «пилюля» с цветным маркером
  function statusPill(v) {
    if (v >= ALLY) return `<span class="st-pill ally">🟢 Союз</span>`;
    if (v <= WARTH) return `<span class="st-pill war">🔴 Война</span>`;
    return `<span class="st-pill neu">⚪ Нейтралитет</span>`;
  }
  function renderDiplomacy(focusFid) {
    const cards = G.factions.filter(f => f.id !== 0 && f.alive).map(f => {
      const v = rel(0, f.id), war = v <= WARTH, ally = v >= ALLY;
      const offer = f._wantsTrade ? `<span class="st-offer">${ic('swap', 12)} хотят торговать</span>` : '';
      const gift = `<button class="st-btn sm" data-gift="${f.id}">${COINIC} Подарить 50</button>`;
      const trade = `<button class="st-btn sm ${war ? 'soft' : ''}" data-trade="${f.id}" ${war ? 'disabled' : ''}>${ic('swap', 14)} Торговать</button>`;
      const alli = ally ? `<span class="st-ally">${ic('check', 13)} союзник</span>` : `<button class="st-btn sm ally-b" data-diplo="${f.id}">${ic('flag', 14)} Союз (слово)</button>`;
      const warBtn = war ? '' : `<button class="st-btn sm war-b" data-war="${f.id}">${ic('flame', 14)} Объявить войну</button>`;
      const race = f.race ? f.race.name : '';
      return `<div class="st-fac ${ally ? 'is-ally' : war ? 'is-war' : ''}" data-fcard="${f.id}">
        <div class="st-fac-top">
          <span class="st-fac-crest">${crest(f.race, 34)}</span>
          <div class="st-fac-id"><b>${esc(race || f.name)}</b><small>${esc(f.name)}${f.pers ? ' · ' + f.pers.name : ''}</small></div>
          <span class="st-swatch" style="background:${f.color}" title="Цвет на карте"></span>
        </div>
        <div class="st-fac-rel">${relMeter(v)}<div class="st-fac-relrow">${statusPill(v)}<small>${v > 0 ? '+' : ''}${v}</small>${offer}</div></div>
        <div class="st-acts st-fac-acts">${gift}${trade}${alli}${warBtn}</div></div>`;
    }).join('');
    const sub = subSheet(`<div class="st-sub-h"><b>${ic('flag', 17)} Политика</b><button class="st-x sm" data-sub="close">${ic('x', 18)}</button></div><p class="st-note">Подарки и торговля крепят отношения. Союз (порог ${ALLY}) — через верный ответ на слово; с врагами (${WARTH} и ниже) торговать нельзя. Тап по вражеской Ратуше на карте открывает её карточку.</p><div class="st-facs">${cards || '<p class="st-note">Соперников не осталось.</p>'}</div>`);
    sub.onclick = e => {
      if (e.target.closest('[data-sub="close"]')) return closeSub();
      const g = e.target.closest('[data-gift]'); if (g) return doGift(+g.dataset.gift, 50);
      const t = e.target.closest('[data-trade]'); if (t && !t.disabled) return renderTrade(+t.dataset.trade);
      const wr = e.target.closest('[data-war]'); if (wr) return doDeclareWar(+wr.dataset.war);
      const b = e.target.closest('[data-diplo]'); if (b) return doDiplomacy(+b.dataset.diplo);
    };
    // фокус на карточке конкретной фракции (тап по её Ратуше/легенде)
    if (focusFid != null) { try { const card = sub.querySelector(`[data-fcard="${focusFid}"]`); if (card) { card.classList.add('focus'); setTimeout(() => { try { card.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e2) { card.scrollIntoView(); } }, 30); } } catch (e3) { /* */ } }
  }
  function renderTrade(fid) {
    const o = facOf(fid); if (!o || !o.alive) return renderDiplomacy();
    o._wantsTrade = false;                                   // открыли торговлю — предложение принято
    const f = facOf(0), v = rel(0, fid), qty = TRADE.qty || 5;
    if (atWar(0, fid)) { subSheet(`<div class="st-sub-h"><b>Торговля · ${esc(o.name)}</b><button class="st-x sm" data-sub="close">${ic('x', 18)}</button></div><p class="st-note">Идёт война (${v}). Сначала помирись — дари золото, чтобы поднять отношения.</p>`).onclick = e => { if (e.target.closest('[data-sub="close"]')) closeSub(); }; return; }
    const allyNote = allied(0, fid) ? ` <span class="st-ok">${ic('check', 11)} союзные цены</span>` : '';
    const rows = MATERIALS.map(m => {
      const name = esc(m.name), stockO = o[m.id] || 0, stockP = f[m.id] || 0;
      let btns = '';
      if (facSells(fid, m.id)) { const p = unitPrice(fid, m.id, 'buy') * qty; const dis = stockO < qty || f.gold < p; btns += `<button class="st-btn sm ${dis ? 'soft' : ''}" data-buy="${m.id}" ${dis ? 'disabled' : ''}>Купить ${qty} · ${COINIC}${p}</button>`; }
      if (facWants(fid, m.id)) { const p = unitPrice(fid, m.id, 'sell') * qty; const dis = stockP < qty || o.gold < p; btns += `<button class="st-btn sm ${dis ? 'soft' : ''}" data-sell="${m.id}" ${dis ? 'disabled' : ''}>Продать ${qty} · ${COINIC}${p}</button>`; }
      if (!btns) btns = `<small class="st-note" style="margin:0">нет сделок по этому товару</small>`;
      const role = facMakes(fid, m.id) ? 'продаёт' : 'нуждается';
      return `<div class="st-diprow"><div class="st-dip-top">${matSVG(m.id, 16)}<b>${name}</b><small>${role} · у них ${stockO}, у тебя ${stockP}</small></div><div class="st-acts" style="margin-top:4px">${btns}</div></div>`;
    }).join('');
    const sub = subSheet(`<div class="st-sub-h"><b>Торговля · ${esc(o.name)}</b><button class="st-x sm" data-sub="close">${ic('x', 18)}</button></div><p class="st-note">Их казна: ${COINIC}${o.gold}. Каждая сделка чуть крепит отношения.${allyNote}</p>${rows}<button class="st-btn soft wide" data-back="1">${ic('flag', 15)} Назад к дипломатии</button>`);
    sub.onclick = e => {
      if (e.target.closest('[data-sub="close"]')) return closeSub();
      if (e.target.closest('[data-back]')) return renderDiplomacy();
      const bb = e.target.closest('[data-buy]'); if (bb && !bb.disabled) return doBuy(fid, bb.dataset.buy);
      const ss = e.target.closest('[data-sell]'); if (ss && !ss.disabled) return doSell(fid, ss.dataset.sell);
    };
  }
  function renderHelp() {
    const sub = subSheet(`<div class="st-sub-h"><b>Как играть</b><button class="st-x sm" data-sub="close">${ic('x', 18)}</button></div><div class="st-help">
      <p><b>Движение.</b> Тап по юниту — выбрать; кнопка «Рамка» — выделить область перетаскиванием; «Все» — вся армия. Тапни точку — отряд пойдёт туда и будет драться по пути; тапни врага/здание — атака.</p>
      <p><b>Камера.</b> Таскай пальцем — двигать, щипок/колесо — масштаб, кнопка-прицел — показать всю карту.</p>
      <p><b>Ресурсы.</b> ${COINIC} золото, ${foodSVG(13)} еда, ${woodSVG(13)} дерево. Жми «Сбор» и верно отвечай на слово — доход зависит от ферм/шахт и близости лесов.</p>
      <p><b>Стройки.</b> «Строить» → выбери здание → тапни землю у базы. Без дерева не построить. Казарма и Военный лагерь создают войска.</p>
      <p><b>Войска.</b> Ополчение (дёшево), Лучники (бьют издали), Конница (быстрая), Таран (крушит здания). Выбери здание → «Обучить».</p>
      <p><b>Наука и эпохи.</b> Построй Академию, жми «Наука» и верным ответом веди державу сквозь эпохи: Древность → Средневековье → Индустрия → Современность → Будущее. Новые эпохи открывают войска, здания и улучшения.</p>
      <p><b>Будущее.</b> ☢ Добывай уран (Урановая шахта на зелёной жиле). В Ракетной шахте разрабатывай ракеты — вплоть до ЯДЕРНОЙ — и бей по площади: выбери ракету, затем тапни цель на карте.</p>
      <p><b>⚡ Энергия.</b> С Индустрии зданиям нужна энергия. Строй <b>Солнечную панель</b> (дёшево), <b>Угольную</b> или <b>Атомную</b> станцию. Если энергии не хватает (чип ⚡ красный) — добыча проседает и здания тускнеют, но Ратуша и Сбор работают всегда: всегда можно отстроиться.</p>
      <p><b>ПВО «Закрыть небо».</b> Строит купол над базой и сбивает вражеские ракеты в своём радиусе (кольцо видно при выборе/установке). Улучшай ПВО — перехват надёжнее.</p>
      <p><b>Аэропорт.</b> Доход от туризма (растёт с державой), авиалинии с союзниками и кнопка «Переброска войск» — мгновенно собрать армию к аэропорту.</p>
      <p><b>Поворот карты.</b> Кнопка ${rotSVG(13)} рядом с зумом поворачивает вид на 90° — можно заглянуть за гору, если она прячет золотую или урановую жилу.</p>
      <p><b>Материалы.</b> ${brickSVG(13)} Кирпич делает Завод, ${lumberSVG(13)} Доску — Лесопилка (быстрее у леса). Трать их на «Улучшить здание» (прочнее и продуктивнее), Лесопилку и Ракетную шахту.</p>
      <p><b>Дипломатия и торговля.</b> Тапни вражескую Ратушу или жми ${ic('flag', 13)} сверху. Дари золото и торгуй материалами (${COINIC} ↔ ${brickSVG(12)}${lumberSVG(12)}) — это растит отношения; с союзниками цены выгоднее, с врагами торговать нельзя. Союз крепи верным ответом на слово.</p>
      <p><b>Улучшения.</b> Экономика, Армия, Оборона — ветки растут с эпохой.</p>
      <p><b>Победа.</b> Разрушь Ратуши всех врагов. Потеряешь свою — поражение. Чем быстрее и сложнее — тем больше звёзд и монет.</p></div>`);
    sub.onclick = e => { if (e.target.closest('[data-sub="close"]')) closeSub(); };
  }
  function confirmQuit() {
    const sub = subSheet(`<div class="st-sub-h"><b>Покинуть битву?</b></div><p class="st-note">Партия не сохранится.</p><button class="st-btn" data-q="stay">Остаться</button><button class="st-btn soft" data-q="leave">Выйти</button>`);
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
    const yrs = G.year - TIME.startYear;
    el.innerHTML = `<div class="st-scrim"></div><div class="st-sheet st-result ${win ? 'win' : 'lose'}">
      <div class="st-res-ic">${win ? ic('castle', 56) : ic('shield', 56)}</div><h2>${win ? 'Победа!' : 'Поражение'}</h2>
      <p class="st-note">${win ? `Враги повержены за ${yrs} лет правления.` : 'Твоя Ратуша пала.'}</p>
      ${win ? `<div class="st-rstars">${starRow}</div>` : ''}${win && coins ? `<div class="st-reward">${COINIC}<b>+${coins}</b> монет</div>` : ''}
      <button class="st-go" data-act="retry">${ic('swap', 18)} Новая партия</button><button class="st-btn soft" data-act="close">Выйти</button></div>`;
    el.onclick = e => { const b = e.target.closest('[data-act]'); if (!b) return; if (b.dataset.act === 'retry') { G = null; renderSetup(); } if (b.dataset.act === 'close') close(); };
  }

  /* ================================================================== */
  /*  Стили                                                              */
  /* ================================================================== */
  addCSSf(`
#strat{position:fixed;inset:0;z-index:140;display:none;font-family:var(--display,inherit)}
#strat.st-on{display:block}
#strat.st-closing{opacity:0;transition:opacity .2s ease}
#strat .st-scrim{position:absolute;inset:0;background:rgba(8,10,16,.6);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}
.st-sheet{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(560px,94%);max-height:92vh;display:flex;flex-direction:column;background:var(--surface,#fff);color:var(--fg,#111);border-radius:24px;box-shadow:0 20px 60px rgba(0,0,0,.4);overflow:hidden;animation:st-pop .3s cubic-bezier(.2,.9,.25,1)}
@keyframes st-pop{from{transform:translate(-50%,-46%) scale(.96);opacity:0}to{transform:translate(-50%,-50%) scale(1);opacity:1}}
.st-top{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:12px 14px;border-bottom:1px solid var(--sep,#eee)}
.st-ttl{display:flex;align-items:center;gap:8px;font-weight:800;font-size:17px}
.st-x{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:rgba(127,127,127,.14);color:var(--fg,#111);border:0}
.st-x.sm{width:30px;height:30px}
.st-scroll{overflow-y:auto;padding:14px 16px;-webkit-overflow-scrolling:touch}
.st-lead,.st-note{color:var(--fg-2,#777);font-size:13px;line-height:1.45;margin:0 0 6px}.st-note svg{vertical-align:-2px}
.st-h{font-size:13px;color:var(--fg-2,#777);font-weight:700;margin:16px 0 8px}
.st-row{display:flex;flex-wrap:wrap;gap:8px}
.st-chip{flex:1;min-width:84px;display:flex;flex-direction:column;align-items:center;gap:2px;padding:10px 8px;border-radius:14px;background:var(--sheet-surface,rgba(127,127,127,.09));color:var(--fg,#111);border:2px solid transparent;font-weight:700;font-size:14px}
.st-chip small{font-weight:500;font-size:11px;color:var(--fg-2,#888)}
.st-chip.sel{border-color:var(--accent,#2E6BE6);background:var(--surface,#fff)}
.st-races{display:flex;flex-direction:column;gap:8px}
.st-race{display:flex;gap:12px;align-items:flex-start;text-align:left;padding:11px 12px;border-radius:16px;background:var(--sheet-surface,rgba(127,127,127,.08));color:var(--fg,#111);border:2px solid transparent}
.st-race.sel{border-color:var(--rc,#2E6BE6);background:var(--surface,#fff);box-shadow:0 4px 16px rgba(0,0,0,.08)}
.st-crest{flex:none}.st-race-b{min-width:0}.st-race-b b{font-size:16px}
.st-tag{display:block;font-size:12.5px;font-weight:700;color:var(--rc,#B87D0A);margin:1px 0 4px}
.st-race-b p{margin:0;font-size:12.5px;color:var(--fg-2,#777);line-height:1.35}
.st-best{display:flex;align-items:center;gap:2px;margin-top:5px;color:var(--gold-ink,#B87D0A)}.st-best small{color:var(--fg-2,#aaa);font-size:11px}
.st-star{opacity:.28}.st-star.on{opacity:1}
.st-foot{padding:12px 16px calc(12px + env(safe-area-inset-bottom,0px));border-top:1px solid var(--sep,#eee)}
.st-go{width:100%;display:flex;align-items:center;justify-content:center;gap:8px;min-height:52px;border-radius:15px;background:var(--accent,#2E6BE6);color:#fff;font-size:17px;font-weight:800;border:0}
.st-go:active{transform:scale(.98)}
.st-game{position:absolute;inset:0;display:flex;flex-direction:column;background:#9FD2EA;color:var(--fg,#111)}
.st-game .st-top{background:var(--surface,#fff);padding:calc(7px + env(safe-area-inset-top,0px)) 10px 7px;gap:6px}
.st-res{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
.st-r{display:inline-flex;align-items:center;gap:3px;font-weight:800;font-size:13.5px}
.st-r svg,.st-r .coin,.st-r .ic{width:15px;height:15px}
.st-time{display:inline-flex;align-items:center;gap:4px;font-weight:800;font-size:13px;color:var(--fg-2,#555)}
.st-top-b{display:flex;gap:5px;margin-left:auto}
.st-ib{width:34px;height:34px;border-radius:11px;display:grid;place-items:center;background:var(--sheet-surface,rgba(127,127,127,.12));color:var(--fg,#111);border:0}
.st-legend{display:flex;gap:9px;overflow-x:auto;padding:6px 10px;background:var(--surface,#fff);border-bottom:1px solid var(--sep,#eee);white-space:nowrap}
.st-lg{display:inline-flex;align-items:center;gap:3px;font-size:11.5px;font-weight:700;color:var(--fg-2,#666)}
.st-lg i{width:9px;height:9px;border-radius:3px;display:inline-block}.st-lg svg{width:10px;height:10px;vertical-align:-1px}
.st-stage{position:relative;flex:1;min-height:0;overflow:hidden;background:#9FD2EA}
#st-canvas{width:100%;height:100%;display:block;touch-action:none}
.st-zoom{position:absolute;right:10px;bottom:10px;display:flex;flex-direction:column;gap:6px}
.st-zb{width:38px;height:38px;border-radius:11px;background:rgba(255,255,255,.92);color:#222;font-size:20px;font-weight:800;border:0;box-shadow:0 2px 8px rgba(0,0,0,.2);display:grid;place-items:center}
.st-panel{background:var(--surface,#fff);border-top:1px solid var(--sep,#eee);padding:8px 12px;min-height:46px}
.st-p-h{font-size:13.5px;font-weight:700;margin-bottom:5px}.st-p-h.st-hint{color:var(--fg-2,#888);font-weight:500}.st-p-h svg{vertical-align:-2px}
.st-p-row{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:4px;font-size:12.5px}
.st-bl{display:inline-flex;align-items:center;gap:3px;font-weight:700;background:var(--sheet-surface,rgba(127,127,127,.1));padding:2px 7px;border-radius:9px;font-size:12px}
.st-acts{display:flex;gap:7px;flex-wrap:wrap}
.st-btn{flex:1;min-width:110px;display:flex;align-items:center;justify-content:center;gap:5px;min-height:44px;border-radius:13px;background:var(--sheet-surface,rgba(127,127,127,.12));color:var(--fg,#111);font-weight:700;font-size:14px;border:0}
.st-btn.soft{background:transparent;color:var(--fg-2,#888)}.st-btn.sm{min-height:36px;min-width:0;padding:0 12px;font-size:13px;flex:none}
.st-bar{display:flex;gap:6px;padding:8px 10px calc(8px + env(safe-area-inset-bottom,0px));background:var(--surface,#fff);border-top:1px solid var(--sep,#eee)}
.st-abtn{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:50px;border-radius:13px;background:var(--sheet-surface,rgba(127,127,127,.12));color:var(--fg,#111);font-weight:700;font-size:12px;border:0}
.st-abtn svg,.st-abtn .coin{width:17px;height:17px}
.st-abtn.gold{background:var(--gold-ink,#B87D0A);color:#fff}.st-abtn.cd{opacity:.6}.st-abtn.on{background:var(--accent,#2E6BE6);color:#fff}
.st-abtn:active{transform:scale(.96)}
.st-abtn-sub{font-size:9px;font-weight:700;opacity:.85;line-height:1;margin-top:1px}
.st-sub{position:absolute;inset:0;z-index:5}
.st-sub-scrim{position:absolute;inset:0;background:rgba(8,10,16,.4)}
.st-sub-card{position:absolute;left:50%;bottom:0;transform:translateX(-50%);width:min(560px,100%);max-height:80vh;overflow-y:auto;background:var(--surface,#fff);color:var(--fg,#111);border-radius:22px 22px 0 0;padding:14px 16px calc(16px + env(safe-area-inset-bottom,0px));box-shadow:0 -12px 40px rgba(0,0,0,.3);animation:st-up .28s cubic-bezier(.2,.9,.25,1)}
@keyframes st-up{from{transform:translate(-50%,100%)}to{transform:translate(-50%,0)}}
.st-sub-h{display:flex;align-items:center;justify-content:space-between;font-size:16px;font-weight:800;margin-bottom:10px}
.st-opt{display:flex;align-items:center;gap:11px;width:100%;text-align:left;padding:11px 12px;border-radius:14px;background:var(--sheet-surface,rgba(127,127,127,.08));color:var(--fg,#111);border:0;margin-bottom:8px}
.st-opt.dis{opacity:.5}.st-opt.nowood{box-shadow:0 0 0 1.5px #8A5A2E inset}
.st-opt-i{flex:none;width:34px;height:34px;border-radius:10px;display:grid;place-items:center;background:var(--surface,#fff);color:var(--accent,#2E6BE6)}
.st-opt-m{flex:1;min-width:0}.st-opt-m b{font-size:14px}.st-opt-m small{display:block;font-size:11.5px;color:var(--fg-2,#888)}
.st-opt-c{flex:none;display:inline-flex;align-items:center;gap:2px;font-weight:800;font-size:12px;color:var(--gold-ink,#B87D0A)}.st-opt-c svg,.st-opt-c .coin{width:12px;height:12px;vertical-align:-1px}
.st-pips{display:inline-flex;gap:2px;vertical-align:1px}.st-pips i{width:7px;height:7px;border-radius:50%;background:rgba(127,127,127,.3)}.st-pips i.on{background:var(--gold-ink,#B87D0A)}
.st-diprow{padding:11px 12px;border-radius:14px;background:var(--sheet-surface,rgba(127,127,127,.08));margin-bottom:9px}
.st-dip-top{display:flex;align-items:center;gap:7px;font-weight:700}.st-dip-top small{color:var(--fg-2,#888);font-weight:500;margin-left:auto;font-size:11.5px}
.st-dot{width:11px;height:11px;border-radius:50%}
.st-rel{height:8px;border-radius:5px;background:rgba(127,127,127,.18);overflow:hidden;margin:8px 0}.st-rel i{display:block;height:100%}
.st-dip-bot{display:flex;align-items:center;justify-content:space-between;gap:8px}.st-dip-bot small{color:var(--fg-2,#888)}
.st-ally{display:inline-flex;align-items:center;gap:3px;color:var(--green-ink,#30a14e);font-weight:700;font-size:13px}
.st-help p{font-size:13px;line-height:1.5;margin:0 0 9px;color:var(--fg-2,#555)}.st-help p svg{vertical-align:-2px}.st-help b{color:var(--fg,#111)}
.st-result{text-align:center;padding:26px 22px calc(22px + env(safe-area-inset-bottom,0px));align-items:center}
.st-res-ic{color:var(--accent,#2E6BE6);margin-bottom:6px}.st-result.lose .st-res-ic{color:var(--red-ink,#e5383b)}
.st-result h2{font-size:26px;margin:0 0 4px}
.st-rstars{display:flex;gap:4px;margin:10px 0}.st-rstar{color:var(--gold-ink,#B87D0A);opacity:.25}.st-rstar.on{opacity:1}
.st-reward{display:inline-flex;align-items:center;gap:6px;font-size:20px;font-weight:800;color:var(--gold-ink,#B87D0A);margin:6px 0 16px}.st-reward .coin{width:22px;height:22px}
.st-result .st-go{margin-bottom:8px}
`);

  addCSSf(`
.st-r.uran b{color:#3B8A1F}
.st-era{font-size:10.5px;font-weight:700;color:var(--fg-2,#888);margin-left:3px}
.st-era-box{background:var(--sheet-surface,rgba(127,127,127,.08));border-radius:14px;padding:11px 12px;margin-bottom:12px}
.st-era-box b{font-size:14.5px}
.st-era-box small{display:block;color:var(--fg-2,#888);font-size:12px;margin:3px 0 7px;line-height:1.35}.st-era-box small svg,.st-era-box small .coin{width:11px;height:11px;vertical-align:-1px}
.st-era-box .st-btn{margin-top:2px;width:100%}
.st-sub-h2{font-size:13px;font-weight:800;color:var(--fg-2,#777);margin:12px 0 7px}
.st-pips.big{display:flex;gap:4px;margin:2px 0 8px}.st-pips.big i{width:10px;height:10px;border-radius:50%;background:rgba(127,127,127,.3)}.st-pips.big i.on{background:var(--gold-ink,#B87D0A)}
/* UX-проход: баннер режима, причины, состояния кнопок */
.st-banner{position:absolute;top:8px;left:50%;transform:translateX(-50%);max-width:94%;display:none}
.st-banner.on{display:flex;align-items:center;gap:8px;background:var(--accent,#2E6BE6);color:#fff;padding:7px 8px 7px 13px;border-radius:14px;box-shadow:0 6px 18px rgba(0,0,0,.32);font-weight:700;font-size:13px;animation:st-pop .2s}
.st-banner.on.fire{background:#C0352B}
.st-banner.on.alarm{background:linear-gradient(180deg,#ff5a4f,#C0352B);font-size:14px;box-shadow:0 8px 26px rgba(192,53,43,.55);animation:st-alarm .7s ease-in-out infinite}
@keyframes st-alarm{0%,100%{transform:translateX(-50%) scale(1);filter:brightness(1)}50%{transform:translateX(-50%) scale(1.045);filter:brightness(1.25)}}
.st-banner.on.alarm .st-ban-x{background:rgba(255,255,255,.9);color:#C0352B;animation:st-locpulse .7s ease-in-out infinite}
@keyframes st-locpulse{0%,100%{box-shadow:0 0 0 0 rgba(255,255,255,.6)}50%{box-shadow:0 0 0 6px rgba(255,255,255,0)}}
.st-banner span{min-width:0}.st-banner b{font-weight:800}.st-banner svg{vertical-align:-2px}
.st-ban-x{flex:none;display:inline-flex;align-items:center;gap:3px;background:rgba(255,255,255,.22);color:#fff;border:0;border-radius:10px;padding:7px 11px;font-weight:700;font-size:13px}
.st-ban-x:active{transform:scale(.95)}
.st-opt{min-height:58px}
.st-opt.dis{opacity:.72}
.st-opt.go{box-shadow:0 0 0 2px var(--green-ink,#30a14e) inset}
.st-opt-c.col{flex-direction:column;align-items:flex-end;gap:3px;text-align:right}
.st-cost{display:inline-flex;align-items:center;gap:2px;color:var(--gold-ink,#B87D0A);font-weight:800;font-size:12px}
.st-cost svg,.st-cost .coin{width:12px;height:12px;vertical-align:-1px}
.st-reason{font-size:10.5px;font-weight:800;color:var(--red-ink,#e5383b);background:var(--red-soft,rgba(229,56,59,.14));padding:2px 7px;border-radius:8px;white-space:nowrap}
.st-ok{font-size:11px;font-weight:800;color:var(--green-ink,#30a14e)}.st-ok svg{vertical-align:-1px}
.st-btn.wide{flex:1;width:100%}
.st-abtn{min-height:52px}
.st-abtn:disabled{opacity:.5}
`);

  /* === РЕДИЗАЙН: чистый современный мобильный RTS-вид === */
  addCSSf(`
.st-game{background:linear-gradient(180deg,#A9DCEB,#8FcFE6)}
.st-game .st-top{box-shadow:0 2px 10px rgba(16,30,60,.08);position:relative;z-index:2;gap:7px}
.st-res{gap:6px}
.st-r{background:var(--sheet-surface,rgba(120,130,150,.12));padding:4px 9px;border-radius:999px;font-size:13px;box-shadow:inset 0 0 0 1px rgba(255,255,255,.35)}
.st-r.uran{background:rgba(124,232,75,.16)}
.st-time{background:var(--sheet-surface,rgba(120,130,150,.12));padding:4px 9px;border-radius:999px}
.st-era{color:var(--accent,#2E6BE6)}
.st-ib{background:var(--sheet-surface,rgba(120,130,150,.14));box-shadow:0 1px 3px rgba(0,0,0,.08)}
.st-ib:active{transform:scale(.92)}
.st-legend{box-shadow:0 1px 6px rgba(16,30,60,.06);gap:6px}
.st-lg{background:var(--sheet-surface,rgba(120,130,150,.1));padding:3px 8px;border-radius:999px}
.st-zb{background:rgba(255,255,255,.95);box-shadow:0 3px 10px rgba(0,0,0,.22);border:1px solid rgba(255,255,255,.7)}
.st-panel{box-shadow:0 -2px 10px rgba(16,30,60,.06)}
.st-bar{box-shadow:0 -2px 12px rgba(16,30,60,.1);gap:7px;padding-top:9px}
.st-abtn{background:linear-gradient(180deg,#ffffff,#eef1f6);color:#1b2230;box-shadow:0 2px 6px rgba(20,30,60,.12),inset 0 0 0 1px rgba(255,255,255,.6);border-radius:15px;font-weight:800}
.st-abtn.gold{background:linear-gradient(180deg,#F6C64B,#D99A06);color:#3a2a00;box-shadow:0 3px 8px rgba(200,150,0,.35)}
.st-abtn.on{background:linear-gradient(180deg,#5B8DEF,#2E6BE6);color:#fff;box-shadow:0 3px 8px rgba(46,107,230,.4)}
.st-abtn:active{transform:translateY(1px) scale(.98)}
.st-end{background:linear-gradient(180deg,#5B8DEF,#2E6BE6);box-shadow:0 4px 12px rgba(46,107,230,.4);border-radius:15px}
.st-go{background:linear-gradient(180deg,#5B8DEF,#2E6BE6);box-shadow:0 5px 16px rgba(46,107,230,.4)}
.st-sheet,.st-sub-card{box-shadow:0 24px 70px rgba(10,16,34,.5)}
.st-opt{background:var(--surface,#fff);box-shadow:0 2px 8px rgba(20,30,60,.08),inset 0 0 0 1px rgba(127,140,160,.12);border-radius:16px}
.st-opt.go{box-shadow:0 3px 10px rgba(48,161,78,.18),0 0 0 2px var(--green-ink,#30a14e) inset}
.st-opt:active{transform:scale(.985)}
.st-opt-i{background:linear-gradient(180deg,#f4f6fa,#e7ebf2);box-shadow:inset 0 0 0 1px rgba(127,140,160,.15)}
.st-chip{background:var(--surface,#fff);box-shadow:0 2px 6px rgba(20,30,60,.07),inset 0 0 0 1px rgba(127,140,160,.14)}
.st-chip.sel{box-shadow:0 3px 10px rgba(46,107,230,.2),inset 0 0 0 2px var(--accent,#2E6BE6)}
.st-race{box-shadow:0 2px 8px rgba(20,30,60,.06)}
.st-bl{background:var(--sheet-surface,rgba(120,130,150,.12));box-shadow:inset 0 0 0 1px rgba(255,255,255,.3)}
.st-banner.on{box-shadow:0 8px 22px rgba(0,0,0,.35);background:linear-gradient(180deg,#4f86ee,#2E6BE6)}
.st-banner.on.fire{background:linear-gradient(180deg,#d14a40,#B0231B)}
.st-banner.on.peace{background:linear-gradient(180deg,#3a9a5e,#2E7D46)}
.st-ib.on{background:linear-gradient(180deg,#5B8DEF,#2E6BE6);color:#fff}
`);

  /* #7: верхняя панель ресурсов/эпохи — адаптив для узких телефонов (чипы переносятся и ужимаются,
     ничего не обрезается; учтены safe-area сверху/по бокам) */
  addCSSf(`
.st-game .st-top{flex-wrap:wrap;row-gap:5px;align-items:center;padding-left:max(10px,env(safe-area-inset-left,0px));padding-right:max(10px,env(safe-area-inset-right,0px))}
.st-res{flex-wrap:wrap;overflow:visible;flex:1 1 auto;min-width:0;gap:5px}
.st-time{flex:0 0 auto}
.st-top-b{flex:0 0 auto;margin-left:auto}
@media (max-width:480px){
  .st-game .st-top{gap:5px}
  .st-r{font-size:12px;padding:3px 7px;gap:2px}
  .st-r svg,.st-r .coin,.st-r .ic{width:13px;height:13px}
  .st-time{font-size:11.5px;padding:3px 7px;gap:3px}
  .st-era{font-size:9.5px}
  .st-ib{width:30px;height:30px;border-radius:9px}
  .st-top-b{gap:4px}
  .st-legend{gap:5px;padding:5px 8px}
}
@media (max-width:360px){
  .st-r{font-size:11px;padding:2px 6px}
  .st-r svg,.st-r .coin,.st-r .ic{width:12px;height:12px}
  .st-ib{width:28px;height:28px}
}
`);

  /* материалы в HUD, статусы дипломатии, значок предложения торговли */
  addCSSf(`
.st-r.mat{background:rgba(193,86,46,.14)}
.st-r.mat b{color:#9A3F1E}
.st-r.energy{background:rgba(255,196,60,.18)}
.st-r.energy b{color:#A6760A}
.st-r.energy.low{background:rgba(229,56,59,.2);animation:st-alarm 1s ease-in-out infinite}
.st-r.energy.low b{color:#C0352B}
.st-stat{font-weight:800;text-transform:uppercase;font-size:10px;letter-spacing:.3px;padding:1px 6px;border-radius:7px}
.st-stat.war{color:#fff;background:var(--red-ink,#e5383b)}
.st-stat.neu{color:var(--fg,#333);background:rgba(127,127,127,.2)}
.st-stat.ally{color:#fff;background:var(--green-ink,#30a14e)}
.st-offer{margin-left:auto;display:inline-flex;align-items:center;gap:3px;font-size:11px;font-weight:800;color:#fff;background:linear-gradient(180deg,#5B8DEF,#2E6BE6);padding:2px 8px;border-radius:9px;animation:st-alarm 1.1s ease-in-out infinite}
.st-offer svg{vertical-align:-1px}
.st-dip-bot{flex-wrap:wrap}
.st-diprow .st-acts .st-btn{min-width:0;flex:1 1 auto;font-size:12.5px;padding:0 10px}
.st-btn .st-cost{margin-left:2px}
.st-btn .st-cost svg{width:12px;height:12px;vertical-align:-2px}
`);

  /* ============================================================= */
  /*  РЕДИЗАЙН HUD: 3 слоя + единый визуальный язык                */
  /* ============================================================= */
  addCSSf(`
/* 1) ВЕРХНЯЯ ПАНЕЛЬ — тёмные контрастные «пилюли» (конец светлого-на-светлом) */
.st-game .st-top{background:linear-gradient(180deg,#eef3f9,#e3eaf3)}
.st-r{background:#1b2431;color:#fff;box-shadow:inset 0 0 0 1px rgba(255,255,255,.1)}
.st-r b{color:#fff}
.st-r svg{filter:drop-shadow(0 0 1px rgba(0,0,0,.35))}
.st-r.uran{background:#14321a}.st-r.uran b{color:#9BEB78}
.st-r.mat{background:#2e1d14}.st-r.mat b{color:#F0A878}
.st-r.energy{background:#33290d}.st-r.energy b{color:#FFCF5A}
.st-r.energy.low{background:#3a1416}.st-r.energy.low b{color:#FF8A8A}
.st-r.pop{background:#1b2431}
.st-r.army{background:#331a22;box-shadow:inset 0 0 0 1px rgba(255,120,120,.4);cursor:pointer}
.st-r.army b{color:#FFC7C7}
.st-time{background:#1b2431;color:#eaf0f8}.st-time b{color:#fff}
.st-era{color:#7fb6ff}
.st-ib{background:#1b2431;color:#fff;box-shadow:inset 0 0 0 1px rgba(255,255,255,.1)}
.st-ib.on{background:linear-gradient(180deg,#5B8DEF,#2E6BE6);color:#fff}
.st-legend{background:linear-gradient(180deg,#eef3f9,#e3eaf3)}
.st-lg{background:#1b2431;color:#e6ecf4}
.st-lg-cr{display:inline-flex;vertical-align:-3px;margin:0 2px 0 1px}.st-lg-cr svg{width:12px;height:14px}
/* 2) НИЖНЯЯ КОМАНДНАЯ ПАНЕЛЬ — 6 «дверей» единого стиля */
.st-bar{gap:5px}
.st-abtn.door{flex-direction:column;gap:3px;min-width:0;padding:7px 2px;min-height:52px}
.st-abtn.door>svg,.st-abtn.door{font-size:11px}
.st-abtn.door>svg{width:19px;height:19px}
.st-abtn.door>span{font-size:10.5px;line-height:1;font-weight:800;display:inline-flex;align-items:center;gap:3px}
.st-abtn.door.cd{opacity:.6}
.st-abtn.door.build>svg{color:#2E6BE6}
.st-abtn.door.ally>svg{color:#2E8B4E}
.st-abtn.door.army{color:#8a1f2b}
.st-badge{font-style:normal;font-size:9px;font-weight:800;background:rgba(0,0,0,.18);color:inherit;padding:0 4px;border-radius:6px}
.st-badge.dot{display:inline-block;width:7px;height:7px;padding:0;border-radius:50%;background:var(--red-ink,#e5383b)}
/* ТАБЫ (Строить / Армия) */
.st-tabs{display:flex;gap:6px;overflow-x:auto;margin:2px 0 10px;-webkit-overflow-scrolling:touch}
.st-tab{flex:0 0 auto;display:inline-flex;align-items:center;gap:4px;padding:8px 12px;border-radius:999px;background:var(--sheet-surface,rgba(120,130,150,.14));color:var(--fg-2,#667);font-weight:800;font-size:12.5px;border:0;white-space:nowrap}
.st-tab svg,.st-tab .coin{width:14px;height:14px;vertical-align:-2px}
.st-tab.on{background:linear-gradient(180deg,#5B8DEF,#2E6BE6);color:#fff;box-shadow:0 3px 8px rgba(46,107,230,.3)}
.st-tcount{font-size:10px;background:rgba(0,0,0,.14);padding:0 5px;border-radius:7px;margin-left:1px}
.st-tab.on .st-tcount{background:rgba(255,255,255,.26)}
/* РОСТЕР (Армия) — единый «card» */
.st-rost{display:flex;align-items:center;gap:11px;padding:9px 11px;border-radius:15px;background:var(--surface,#fff);box-shadow:0 2px 8px rgba(20,30,60,.08),inset 0 0 0 1px rgba(127,140,160,.12);margin-bottom:8px}
.st-rost.empty{opacity:.66}
.st-cnt{font-size:12.5px;color:var(--accent,#2E6BE6);font-weight:800}
.st-rost.empty .st-cnt{color:var(--fg-2,#999)}
.st-rost-a{flex:none;display:flex;flex-direction:column;gap:5px;align-items:flex-end}
.st-btn.accent{background:linear-gradient(180deg,#5B8DEF,#2E6BE6);color:#fff}
.st-btn.accent .st-cost{color:#fff}
.st-btn.accent.soft{background:var(--sheet-surface,rgba(127,127,127,.12));color:var(--fg-2,#999)}
/* КАРТОЧКИ ФРАКЦИЙ (Политика) */
.st-facs{display:flex;flex-direction:column;gap:10px}
.st-fac{padding:12px;border-radius:16px;background:var(--surface,#fff);border-left:4px solid var(--neutral,#9AA0A8);box-shadow:0 2px 10px rgba(20,30,60,.1),inset 0 0 0 1px rgba(127,140,160,.1)}
.st-fac.is-ally{border-left-color:var(--green-ink,#30a14e)}
.st-fac.is-war{border-left-color:var(--red-ink,#e5383b)}
.st-fac.focus{box-shadow:0 0 0 2px var(--accent,#2E6BE6),0 8px 22px rgba(46,107,230,.3)}
.st-fac-top{display:flex;align-items:center;gap:10px}
.st-fac-crest{flex:none;line-height:0}
.st-fac-id{flex:1;min-width:0}.st-fac-id b{font-size:15px}.st-fac-id small{display:block;color:var(--fg-2,#888);font-size:11.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.st-swatch{flex:none;width:22px;height:22px;border-radius:7px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.25),0 1px 3px rgba(0,0,0,.2)}
.st-fac-rel{margin:9px 0 2px}
.st-fac-relrow{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.st-fac-relrow small{color:var(--fg-2,#888);font-weight:800}
.st-pill{font-weight:800;font-size:11px;padding:3px 9px;border-radius:999px}
.st-pill.ally{background:rgba(48,161,78,.18);color:#1f8f42}
.st-pill.war{background:rgba(229,56,59,.18);color:#d4342f}
.st-pill.neu{background:rgba(127,127,127,.18);color:var(--fg-2,#777)}
.st-fac-acts{margin-top:10px}
.st-fac-acts .st-btn{min-width:0;flex:1 1 44%;font-size:12.5px;padding:0 9px}
.st-btn.war-b{color:var(--red-ink,#e5383b)}
.st-btn.ally-b{color:#1f8f42}
.st-more{display:flex;flex-direction:column;gap:3px}
@media (max-width:420px){ .st-abtn.door>span{font-size:9.5px} .st-abtn.door{padding:6px 1px} }
`);

  /* ================================================================== */
  /*  Точка входа                                                        */
  /* ================================================================== */
  function open() {
    if (!RACES.length || !D.SIZES) { toastF('<span>Данные стратегии не загружены</span>'); return; }
    if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    G = null; cv = null; lastTs = 0; runToken++;
    ensureRoot(); renderSetup();
  }

  window.Strategy = { open };
  try {
    if (window.__STRAT_TEST) window.Strategy.debug = {
      newGame, state: () => G, simulate, botThink, doGather, tryPlace, doTrain, doUpgrade, doResearch, spawnUnit, addBuilding,
      orderMoveGroup, orderAttackBld, astar, checkEnd, bldsOf, unitsOf, popCap, popUsed, gatherYield, bakeTerrain,
      draw: () => draw(0), facOf: id => facOf(id), eliminate, doDevelopMissile, startLaunch, fireMissile, explodeMissile,
      unitDef, bldDef, missDef, MISSILES, ERAS, uCost,
      doBuildingUpgrade, bldUpgradeCost, doGift, doBuy, doSell, facSells, facWants, facMakes, unitPrice, accrueMaterials, tickBuilding, MATERIALS, TRADE,
      energyProd, energyUse, energyFactor, underPowered, tickAirDefense, tickPlanes, doAirlift, rotateView, screenToTileF, rotXY, unrotXY, onBldKilled, ENERGY,
      renderDiplomacy, renderArmy, renderBuildMenu, renderMore, renderAcademy, renderTrade, crest, panelHTML, selectByType, producerFor, uiState,
    };
  } catch (e) { /* */ }
})();

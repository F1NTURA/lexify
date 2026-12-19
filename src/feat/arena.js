'use strict';
/* =====================================================================
   Lexify — «Арена рас»: расовый авто-батлер на линии + база/оборона.
   Отдельная игра от «Властелинов слов». Два ресурса матча (золото/дерево),
   20 слотов на сторону, дорога по центру, замок-цель 3000 HP. Постройка,
   апгрейды, авто-отряды, способности, «Взрыв» — всё словесно (кроме
   апгрейда/сноса). Пока 2 расы: Механики и Нежить.

   Публичное API:  window.Arena = { open }
   Состояние:      S.ext.arena  (выбранная раса / сложность / разблок.)
   Данные:         window.ARENA_DATA  (src/packs/arena_data.js)
   Все глобали приложения — через typeof-гварды. Текст — русский, без эмодзи.
   ===================================================================== */
(() => {
  /* ---------- безопасные обёртки над глобалями приложения ---------- */
  const _icon = (n, s) => { try { return (typeof icon === 'function') ? icon(n, s) : ''; } catch (e) { return ''; } };
  const _COIN = () => { try { return (typeof COIN !== 'undefined') ? COIN : '<span>¤</span>'; } catch (e) { return '<span>¤</span>'; } };
  const _toast = (h, m) => { try { if (typeof toast === 'function') toast(h, m); } catch (e) { /* */ } };
  const _snd = (n, x) => { try { if (typeof Snd !== 'undefined' && Snd && Snd.play) Snd.play(n, x); } catch (e) { /* */ } };
  const _vib = p => { try { if (typeof vib === 'function') vib(p); else if (navigator.vibrate) navigator.vibrate(p); } catch (e) { /* */ } };
  const _addCoins = n => { try { if (typeof addCoins === 'function') addCoins(n); } catch (e) { /* */ } };
  const _mark = p => { try { if (typeof mark === 'function') mark(p); } catch (e) { /* */ } };
  const S_ = () => { try { return (typeof S !== 'undefined') ? S : null; } catch (e) { return null; } };
  const coins = () => { const s = S_(); return (s && typeof s.coins === 'number') ? s.coins : 0; };
  const mainLang = () => { const s = S_(); return (s && s.mainLang) || 'en'; };
  const WT = () => { try { return (typeof window !== 'undefined' && window.WordTask) || null; } catch (e) { return null; } };
  const D = () => { try { return (typeof window !== 'undefined' ? window : globalThis).ARENA_DATA; } catch (e) { return null; } };
  const addStyle = css => { try { if (typeof window.addCSS === 'function') window.addCSS(css); else { const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); } } catch (e) { /* */ } };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rnd = n => Math.floor(Math.random() * n);
  const pick = a => a[rnd(a.length)];
  const nf = n => { n = Math.floor(n); return n >= 10000 ? (n / 1000).toFixed(n % 1000 ? 1 : 0) + 'k' : String(n); };

  /* ---------- геометрия поля (field-units) ---------- */
  const FW = 90, FH = 160;
  const ROAD_X = 45, ROAD_HW = 9;
  const CASTLE = { e: { x: 45, y: 15 }, p: { x: 45, y: 145 } };
  const CASTLE_R = 9;            // игровой радиус достижимости замка (НЕ визуальный размер)
  const CASTLE_W = 20, CASTLE_H = 15; // визуальный размер замка (field-units)
  const SLOT_SZ = 9;
  const WALL = 3;
  const foe = s => s === 'p' ? 'e' : 'p';
  const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
  const castleGap = dist(CASTLE.e.x, CASTLE.e.y, CASTLE.p.x, CASTLE.p.y);

  /* слоты: 10 слева (2 кол × 5 ряд) + 10 справа на сторону */
  function buildSlots() {
    const slots = [];
    const colsL = [12, 25], colsR = [65, 78];
    const rowsP = [86, 98, 110, 122, 134];
    const rowsE = [26, 38, 50, 62, 74];
    let id = 0;
    const add = (side, x, y) => slots.push({ id: id++, side, x, y, b: null });
    for (const y of rowsP) { for (const x of colsL) add('p', x, y); for (const x of colsR) add('p', x, y); }
    for (const y of rowsE) { for (const x of colsL) add('e', x, y); for (const x of colsR) add('e', x, y); }
    return slots;
  }

  /* ---------- стойкое хранилище (меню) ---------- */
  function store() {
    const d = D();
    const def = { sel: (d && d.DEFAULT_RACE) || 'mech', diff: 'medium', unlocked: ['mech', 'undead'] };
    const S = S_(); if (!S) return def;
    if (!S.ext || typeof S.ext !== 'object') S.ext = {};
    let a = S.ext.arena;
    if (!a || typeof a !== 'object') a = S.ext.arena = { sel: def.sel, diff: def.diff, unlocked: def.unlocked.slice() };
    if (!Array.isArray(a.unlocked) || !a.unlocked.length) a.unlocked = ['mech', 'undead'];
    if (!a.sel || !(d && d.RACES && d.RACES[a.sel])) a.sel = def.sel;
    if (!a.diff || !(d && d.DIFFICULTY && d.DIFFICULTY[a.diff])) a.diff = 'medium';
    return a;
  }

  /* ---------- хост-оверлей ---------- */
  let host = null, RUN = 0, G = null;
  function ensureHost() {
    if (host && document.body.contains(host)) return host;
    host = document.getElementById('arenagame');
    if (!host) { host = document.createElement('div'); host.id = 'arenagame'; (document.getElementById('app') || document.body).appendChild(host); }
    return host;
  }
  function stopMatch() { if (G && G.raf) cancelAnimationFrame(G.raf); if (G) { G.over = true; G.run = -1; } G = null; }
  function closeAll() { stopMatch(); RUN++; if (host) { host.className = ''; host.innerHTML = ''; } }

  /* =====================================================================
     СОЗДАНИЕ МАТЧА (чистое состояние, без DOM — пригодно для тестов)
     ===================================================================== */
  function makeGame(raceId, diffId, botRaceId) {
    const d = D();
    const B = d.BALANCE;
    const raceP = d.RACES[raceId] || d.RACES[d.DEFAULT_RACE];
    const botId = botRaceId || (Object.keys(d.RACES).filter(k => k !== raceId)[0]) || raceId;
    const raceE = d.RACES[botId] || raceP;
    const diff = d.DIFFICULTY[diffId] || d.DIFFICULTY.medium;
    const g = {
      run: RUN, B, diff,
      race: { p: raceP, e: raceE },
      res: { p: { gold: B.startGold, wood: B.startWood }, e: { gold: B.startGold * (diff.startMult || 1), wood: B.startWood } },
      castle: {
        p: { hp: B.castleHp, max: B.castleHp, hit: 0 },
        e: { hp: B.castleHp, max: B.castleHp, hit: 0 },
      },
      slots: buildSlots(),
      buildings: [], units: [], effects: [],
      time: 0, over: false, result: null,
      blastUsed: { p: false, e: false },
      abilCd: { p: {}, e: {} },
      botAcc: 0,
      mode: 'idle', pending: null, aim: null,
      freeze: false, last: 0, raf: 0, uid: 1,
      canvas: null, ctx: null, view: { scale: 1, ox: 0, oy: 0, cw: 0, ch: 0 },
      coinsAward: 0,
    };
    return g;
  }

  const bdefs = (g, side) => g.race[side].buildings;
  const slotAt = (g, side, id) => g.slots.find(s => s.id === id && s.side === side);
  const countKind = (g, side, defId) => g.buildings.filter(b => b.side === side && b.def.id === defId).length;
  const sideCount = (g, side) => g.buildings.filter(b => b.side === side).length;

  function canBuild(g, side, defId, slot) {
    const def = bdefs(g, side)[defId]; if (!def) return 'нет здания';
    if (!slot || slot.side !== side || slot.b) return 'нельзя сюда';
    if (sideCount(g, side) >= g.B.maxBuildings) return 'лимит зданий';
    if (def.max && countKind(g, side, defId) >= g.B[def.max]) return 'достигнут предел';
    const r = g.res[side];
    if (r.gold < def.cost.gold) return 'мало золота';
    if (r.wood < (def.cost.wood || 0)) return 'мало дерева';
    return null;
  }

  function createBuilding(g, side, slotId, defId) {
    const slot = slotAt(g, side, slotId);
    const err = canBuild(g, side, defId, slot);
    if (err) return null;
    const def = bdefs(g, side)[defId];
    const r = g.res[side];
    r.gold -= def.cost.gold; r.wood -= (def.cost.wood || 0);
    const lvl0 = def.levels[0];
    const b = {
      uid: g.uid++, side, slot, def, race: g.race[side],
      level: 0, hp: lvl0.hp, maxHp: lvl0.hp,
      prodTimer: (lvl0.prod || 0) * (g.B.spawnMult || 1),
      rocketTimer: def.kind === 'rocket' ? Math.min(8, def.rocketStats ? def.rocketStats[0].interval : 30) : 0,
      auraTimer: (def.kind === 'buff' || def.kind === 'curse') ? 6 : 0,
      upgrading: null, goldSpent: def.cost.gold, born: 0.4,
    };
    slot.b = b; g.buildings.push(b);
    return b;
  }

  function startUpgrade(g, b) {
    if (b.upgrading || b.level >= 2) return false;
    const next = b.def.levels[b.level + 1];
    const cost = next.up.cost, time = next.up.time;
    if (g.res[b.side].gold < cost) return false;
    g.res[b.side].gold -= cost;
    b.goldSpent += cost;
    b.upgrading = { to: b.level + 1, left: time, total: time };
    return true;
  }
  function demolish(g, b) {
    const refund = Math.floor(b.goldSpent * 0.5);
    g.res[b.side].gold += refund;
    if (b.slot) b.slot.b = null;
    b.dead = true;
    g.buildings = g.buildings.filter(x => x !== b);
    return refund;
  }

  /* ---------- юниты ---------- */
  function spawnUnit(g, side, udef, x, y, level) {
    if (g.units.filter(u => u.side === side && !u.dead).length >= g.B.unitCap) return null;
    const um = level ? (udef._um || 1) : 1;
    const spread = g.B.laneSpread != null ? g.B.laneSpread : (ROAD_HW - 2.5);
    const lane = (Math.random() * 2 - 1) * spread;
    const u = {
      uid: g.uid++, side, def: udef,
      role: udef.role, type: udef.type, special: udef.special || null,
      x, y, lane,
      hp: udef.hp * um, maxHp: udef.hp * um, dmg: udef.dmg * um,
      speed: udef.speed, atkSpeed: udef.atkSpeed, range: udef.range,
      aoe: udef.aoe || 0, lifesteal: udef.lifesteal || 0,
      color: udef.color, shape: udef.shape, sprite: udef.sprite || null, lvl: udef._lvl || 0, sz: udef.sz * (g.B.unitScale || 1),
      phase: 'approach', atkCd: 0,
      summonT: udef.special === 'summon' ? (udef.summonEvery || 6) : 0,
      summonUnit: udef.summonUnit || null,
      slowT: 0, slowM: 1, weakT: 0, weakM: 1, empT: 0, empM: 1,
      born: 0.3, atkAnim: 0, hitAnim: 0, dead: false, dieT: 0,
      target: null, atkGate: false, fuseT: null, fuseMax: 0,
    };
    g.units.push(u);
    return u;
  }

  const effDmg = (g, u) => u.dmg * (u.empT > g.time ? u.empM : 1) * (u.weakT > g.time ? u.weakM : 1);
  const effSpeed = (g, u) => u.speed * (u.slowT > g.time ? u.slowM : 1) * (u.empT > g.time ? 1.25 : 1) * (g.B.speedMult || 1);

  function pushEffect(g, e) { e.t = 0; e.life = e.life || 0.5; g.effects.push(e); }
  function hitCastle(g, side, dmg) { const c = g.castle[side]; c.hp = Math.max(0, c.hp - dmg); c.hit = 0.2; c.dmgAcc = (c.dmgAcc || 0) + dmg; c.shake = 0.28; }
  function castleDmgStep(g) {
    for (const side of ['p', 'e']) {
      const c = g.castle[side];
      if (c.shake > 0) c.shake = Math.max(0, c.shake - 0.05);
      if ((c.dmgAcc || 0) > 0 && g.time - (c.dmgLast || 0) > 0.4) {
        const cc = CASTLE[side];
        pushEffect(g, { kind: 'dmgnum', x: cc.x, y: cc.y + (side === 'e' ? CASTLE_H / 2 : -CASTLE_H / 2), val: Math.round(c.dmgAcc), life: 0.95, dir: side === 'e' ? 1 : -1 });
        c.dmgAcc = 0; c.dmgLast = g.time;
      }
    }
  }

  function explode(g, u) {
    // камикадзе: урон всем врагам в радиусе aoe + замок, затем смерть
    const en = foe(u.side);
    const R = u.aoe || 9;
    for (const o of g.units) { if (o.dead || o.side !== en) continue; if (dist(o.x, o.y, u.x, u.y) <= R) { o.hp -= effDmg(g, u); o.hitAnim = 0.18; } }
    if (dist(u.x, u.y, CASTLE[en].x, CASTLE[en].y) <= R + CASTLE_R) hitCastle(g, en, effDmg(g, u));
    pushEffect(g, { kind: 'boom', x: u.x, y: u.y, r: R, life: 0.42, col: '#FF9F2A' });
    u.hp = 0; u.dead = true; u.dieT = 0.2;
    _snd('wrong', 0.5);
  }

  /* =====================================================================
     ШАГ СИМУЛЯЦИИ (dt-based, без DOM)
     ===================================================================== */
  function step(g, dt) {
    if (g.over) return;
    g.time += dt;
    incomeStep(g, 'p', dt); incomeStep(g, 'e', dt);
    buildingsStep(g, dt);
    unitsStep(g, dt);
    cooldownStep(g, dt);
    botStep(g, dt);
    effectsStep(g, dt);
    castleDmgStep(g);
    checkEnd(g);
  }

  function incomeStep(g, side, dt) {
    const r = g.res[side];
    let income = g.B.baseIncome, drain = 0, wood = 0;
    for (const b of g.buildings) {
      if (b.side !== side) continue;
      const lv = b.def.levels[b.level];
      income += lv.gold || 0;
      if (b.def.kind === 'lumber' && !b.upgrading) {
        const c = b.def.lumber[b.level];
        drain += c.goldCost; wood += c.wood;
      }
    }
    if (side === 'e') income *= (g.diff.econ || 1);   // экономическая фора бота
    r.gold += income * dt;
    if (drain > 0) {
      const need = drain * dt;
      const frac = r.gold >= need ? 1 : (need > 0 ? Math.max(0, r.gold / need) : 0);
      r.gold -= need * frac; r.wood += wood * dt * frac;
    }
    if (r.gold < 0) r.gold = 0;
    r._net = income - drain; r._wood = wood;
  }

  function buildingsStep(g, dt) {
    for (const b of g.buildings) {
      if (b.born > 0) b.born = Math.max(0, b.born - dt);
      if (b.upgrading) {
        b.upgrading.left -= dt;
        if (b.upgrading.left <= 0) {
          const to = b.upgrading.to; b.upgrading = null; b.level = to;
          const lv = b.def.levels[to];
          const add = lv.hp - b.maxHp; b.maxHp = lv.hp; b.hp = Math.min(lv.hp, b.hp + Math.max(0, add));
          pushEffect(g, { kind: 'ring', x: b.slot.x, y: b.slot.y, r: 8, life: 0.5, col: '#FFD60A' });
        }
        continue; // во время апгрейда производство на паузе
      }
      const def = b.def, lv = def.levels[b.level];
      if (def.kind === 'unit') {
        b.prodTimer -= dt;
        if (b.prodTimer <= 0) {
          b.prodTimer += lv.prod * (g.B.spawnMult || 1);
          const ud = Object.assign({}, def.unit); ud._um = lv.um; ud._lvl = b.level;
          const dx = b.slot.x + (b.slot.x < ROAD_X ? 2 : -2);
          spawnUnit(g, b.side, ud, dx, b.slot.y, true);
          pushEffect(g, { kind: 'ring', x: b.slot.x, y: b.slot.y, r: 5, life: 0.3, col: def.color });
        }
      } else if (def.kind === 'rocket') {
        b.rocketTimer -= dt;
        if (b.rocketTimer <= 0) {
          const st = def.rocketStats[b.level];
          const en = foe(b.side);
          const targets = g.units.filter(u => !u.dead && u.side === en);
          if (targets.length) {
            const tgt = pick(targets);
            pushEffect(g, { kind: 'rocket', x0: b.slot.x, y0: b.slot.y, x: tgt.x, y: tgt.y, life: 0.75, col: '#FF5A4A' });
            for (const o of targets) if (dist(o.x, o.y, tgt.x, tgt.y) <= st.radius) { o.hp -= st.dmg; o.hitAnim = 0.18; }
            pushEffect(g, { kind: 'boom', x: tgt.x, y: tgt.y, r: st.radius, life: 1.1, col: '#FF7A2A', delay: 0.6 });
            _snd('wrong', 0.4);
            b.rocketTimer = st.interval;
          } else { b.rocketTimer = 3; }
        }
      } else if (def.kind === 'buff') {
        b.auraTimer -= dt;
        if (b.auraTimer <= 0) {
          const st = def.buffStats[b.level]; b.auraTimer = st.interval;
          let n = 0;
          for (const u of g.units) { if (u.dead || u.side !== b.side) continue; u.empT = g.time + st.dur; u.empM = st.mult; n++; }
          if (n) pushEffect(g, { kind: 'ring', x: b.slot.x, y: b.slot.y, r: 10, life: 0.55, col: '#30D158' });
        }
      } else if (def.kind === 'curse') {
        b.auraTimer -= dt;
        if (b.auraTimer <= 0) {
          const st = def.curseStats[b.level]; b.auraTimer = st.interval;
          const en = foe(b.side); let n = 0;
          for (const u of g.units) { if (u.dead || u.side !== en) continue; u.weakT = g.time + st.dur; u.weakM = st.mult; n++; }
          if (n) pushEffect(g, { kind: 'ring', x: b.slot.x, y: b.slot.y, r: 10, life: 0.55, col: '#B06AE8' });
        }
      }
    }
  }

  // ближайший живой враг-ЮНИТ в радиусе (для захвата/погони)
  function detectTarget(g, u, radius) {
    const en = foe(u.side);
    let best = null, bd = Infinity;
    for (const o of g.units) {
      if (o.dead || o.side !== en) continue;
      const dd = dist(o.x, o.y, u.x, u.y);
      if (dd <= radius && dd < bd) { bd = dd; best = o; }
    }
    return best;
  }
  // приоритет «фронта»: больше — ближе к передовой (танк лидирует)
  function frontPri(g, u) {
    const m = (g.B && g.B.frontlinePriority) || null;
    const v = m && m[u.role];
    return v != null ? v : 2;
  }

  function doAttack(g, u, dt, tgt, en) {
    u.atkCd -= dt;
    if (u.atkCd <= 0) {
      u.atkCd = 1 / u.atkSpeed; u.atkAnim = 0.2;
      const dmg = effDmg(g, u);
      const tx = tgt ? tgt.x : CASTLE[en].x, ty = tgt ? tgt.y : CASTLE[en].y;
      if (tgt) { tgt.hp -= dmg; tgt.hitAnim = 0.18; }
      else hitCastle(g, en, dmg);
      if (u.lifesteal) u.hp = Math.min(u.maxHp, u.hp + dmg * u.lifesteal);
      if (u.special === 'ranged' || u.range > 12)
        pushEffect(g, { kind: 'shot', x0: u.x, y0: u.y, x: tx, y: ty, life: 0.26, col: u.color });
      // искра удара/попадания
      pushEffect(g, { kind: 'spark', x: tx, y: ty, life: 0.24, col: tgt ? '#FFE48A' : '#FFC23F', seed: (g.uid + u.atkCd * 97) });
      _snd('tap', 0.2);
    }
  }
  // камикадзе: «завод» (телеграф) в радиусе цели, затем взрыв
  function kamikazeFuse(g, u, dt) {
    if (u.fuseT == null) { u.fuseT = (g.B.kamikazeFuse != null ? g.B.kamikazeFuse : 1.0); u.fuseMax = u.fuseT; _snd('tap', 0.3); }
    u.fuseT -= dt;
    if (u.fuseT <= 0) explode(g, u);
  }

  function unitsStep(g, dt) {
    const alive = [];
    for (const u of g.units) {
      if (u.dead) { u.dieT -= dt; if (u.dieT > 0) alive.push(u); continue; }
      if (u.born > 0) u.born = Math.max(0, u.born - dt);
      if (u.atkAnim > 0) u.atkAnim -= dt;
      if (u.hitAnim > 0) u.hitAnim -= dt;

      // призыв
      if (u.special === 'summon' && u.summonUnit) {
        u.summonT -= dt;
        if (u.summonT <= 0) {
          u.summonT += (u.def.summonEvery || 6);
          spawnUnit(g, u.side, Object.assign({ _um: 1 }, u.summonUnit), u.x + (Math.random() * 4 - 2), u.y, true);
          pushEffect(g, { kind: 'ring', x: u.x, y: u.y, r: 4, life: 0.3, col: '#9A5FC8' });
        }
      }

      const dir = u.side === 'p' ? -1 : 1;     // forward по y
      const targetX = ROAD_X + u.lane;

      if (u.phase === 'approach') {
        const sp = effSpeed(g, u) * dt;
        if (u.x < targetX) u.x = Math.min(targetX, u.x + sp * 1.6);
        else if (u.x > targetX) u.x = Math.max(targetX, u.x - sp * 1.6);
        if (Math.abs(u.x - targetX) < 1.2) u.phase = 'march';
        alive.push(u); continue;
      }

      // ===== БОЙ · ПРИОРИТЕТ ЦЕЛЕЙ · ПОГОНЯ =====
      const en = foe(u.side);
      const B = g.B;
      const cDist = dist(u.x, u.y, CASTLE[en].x, CASTLE[en].y);
      const castleInRange = cDist <= u.range + CASTLE_R;

      // мёртвую цель сбрасываем (переключение возможно ТОЛЬКО когда боец не занят)
      if (u.target && (u.target.dead || u.target.hp <= 0)) u.target = null;

      // ВОРОТА ЗАМКА: если уже ломаем ворота — фокус ПОЛНЫЙ, цель не меняем никогда
      if (u.atkGate) {
        if (u.special === 'kamikaze') kamikazeFuse(g, u, dt);
        else doAttack(g, u, dt, null, en);
        alive.push(u); continue;
      }

      // захват новой цели — ТОЛЬКО если сейчас не заняты (нет залоченной цели)
      if (!u.target) {
        const det = detectTarget(g, u, Math.max(u.range, B.chaseRadius || 16));
        if (det) u.target = det;
      } else if (dist(u.x, u.y, u.target.x, u.target.y) > (B.chaseLeash || 26)) {
        u.target = null; // цель убежала слишком далеко — отпускаем (можно перезахватить)
      }

      // есть залоченная цель-юнит — держимся за неё до её смерти (не переключаемся)
      if (u.target) {
        const td = dist(u.x, u.y, u.target.x, u.target.y);
        if (td <= u.range) {
          if (u.special === 'kamikaze') kamikazeFuse(g, u, dt);
          else doAttack(g, u, dt, u.target, en);
        } else {
          // ПОГОНЯ по вектору к цели (диагональ/перехват), в пределах дороги
          if (u.special === 'kamikaze') u.fuseT = null; // отошёл — сброс завода
          const dx = u.target.x - u.x, dy = u.target.y - u.y;
          const dd = Math.hypot(dx, dy) || 1, st = effSpeed(g, u) * dt;
          u.x += dx / dd * st; u.y += dy / dd * st;
          u.x = clamp(u.x, ROAD_X - ROAD_HW + 1.2, ROAD_X + ROAD_HW - 1.2);
        }
        alive.push(u); continue;
      }

      // цели-юнита нет: в радиусе замка — ломаем ВОРОТА (и ЛОЧИМ фокус на них)
      if (castleInRange) {
        u.atkGate = true;
        if (u.special === 'kamikaze') kamikazeFuse(g, u, dt);
        else doAttack(g, u, dt, null, en);
        alive.push(u); continue;
      }

      // иначе — марш ВПЕРЁД массой: горизонтальная куча, а не вертикальная очередь
      if (u.special === 'kamikaze') u.fuseT = null;
      const myPri = frontPri(g, u);
      let ny = u.y + dir * effSpeed(g, u) * dt;
      // дрейф к своей полосе (широкий разброс поперёк дороги)
      let nx = u.x + ((ROAD_X + u.lane) - u.x) * Math.min(1, dt * 0.7);
      // приоритет фронта: танк(3) чуть ВПЕРЁД, стрелок(1) чуть НАЗАД — но без «очереди»
      ny += dir * (myPri - 2) * (B.lineBias || 1.1) * dt;
      // сепарация: расталкиваемся с близкими союзниками ПРЕИМУЩЕСТВЕННО вбок → куча расходится в ширину
      let sx = 0, sy = 0;
      for (const o of g.units) {
        if (o === u || o.dead || o.side !== u.side) continue;
        const dxo = u.x - o.x, dyo = u.y - o.y;
        const minD = (u.sz + o.sz) * 0.5 + (B.unitGap || 0);
        const dd = Math.hypot(dxo, dyo);
        if (dd < minD) {
          if (dd < 0.01) { sx += (u.uid % 2 ? 1 : -1) * 0.5; }
          else { const f = (minD - dd) / minD; sx += (dxo / dd) * f; sy += (dyo / dd) * f * 0.3; }
        }
      }
      const sepK = (B.separation || 9) * dt;
      nx += clamp(sx, -3, 3) * sepK;
      ny += clamp(sy, -3, 3) * sepK;
      u.y = ny;
      u.x = clamp(nx, ROAD_X - ROAD_HW + 1.5, ROAD_X + ROAD_HW - 1.5);
      alive.push(u);
    }
    // смерть
    for (const u of alive) { if (!u.dead && u.hp <= 0) { u.dead = true; u.dieT = 0.3; pushEffect(g, { kind: 'poof', x: u.x, y: u.y, r: u.sz * 0.6, life: 0.42, col: u.color, seed: u.uid }); _snd('tap', 0.15); } }
    g.units = alive.filter(u => !(u.dead && u.dieT <= 0));
  }

  function cooldownStep(g, dt) {
    for (const side of ['p', 'e']) {
      const cd = g.abilCd[side];
      for (const k in cd) if (cd[k] > 0) cd[k] = Math.max(0, cd[k] - dt);
    }
  }

  function effectsStep(g, dt) {
    for (const e of g.effects) e.t += dt;
    g.effects = g.effects.filter(e => e.t < e.life);
  }

  function checkEnd(g) {
    if (g.over) return;
    if (g.castle.e.hp <= 0) return endMatch(g, 'win');
    if (g.castle.p.hp <= 0) return endMatch(g, 'lose');
    if (g.time >= g.B.matchCap) {
      const pp = g.castle.p.hp / g.castle.p.max, ep = g.castle.e.hp / g.castle.e.max;
      endMatch(g, pp > ep ? 'win' : pp < ep ? 'lose' : 'draw');
    }
  }

  /* =====================================================================
     СПОСОБНОСТИ / ВЗРЫВ (ядро — без DOM)
     ===================================================================== */
  function castAbility(g, side, abilId, cx, cy) {
    const ab = g.race[side].abilities[abilId]; if (!ab) return false;
    if ((g.abilCd[side][abilId] || 0) > 0) return false;
    if (g.res[side].gold < ab.gold) return false;
    g.res[side].gold -= ab.gold;
    g.abilCd[side][abilId] = ab.cd;
    const en = foe(side);
    if (ab.effect === 'dmg') {
      for (const u of g.units) { if (u.dead || u.side !== en) continue; if (dist(u.x, u.y, cx, cy) <= ab.radius) { u.hp -= ab.dmg || 0; u.hitAnim = 0.18; if (ab.slow) { u.slowT = g.time + (ab.dur || 4); u.slowM = ab.slow; } } }
      pushEffect(g, { kind: 'boom', x: cx, y: cy, r: ab.radius, life: 0.5, col: ab.color });
    } else if (ab.effect === 'slow') {
      for (const u of g.units) { if (u.dead || u.side !== en) continue; if (dist(u.x, u.y, cx, cy) <= ab.radius) { u.slowT = g.time + ab.dur; u.slowM = ab.mult; } }
      pushEffect(g, { kind: 'ring', x: cx, y: cy, r: ab.radius, life: 0.6, col: ab.color });
    } else if (ab.effect === 'weaken') {
      for (const u of g.units) { if (u.dead || u.side !== en) continue; if (dist(u.x, u.y, cx, cy) <= ab.radius) { u.weakT = g.time + ab.dur; u.weakM = ab.mult; } }
      pushEffect(g, { kind: 'ring', x: cx, y: cy, r: ab.radius, life: 0.6, col: ab.color });
    } else if (ab.effect === 'empower') {
      for (const u of g.units) { if (u.dead || u.side !== side) continue; if (dist(u.x, u.y, cx, cy) <= ab.radius) { u.empT = g.time + ab.dur; u.empM = ab.mult; } }
      pushEffect(g, { kind: 'ring', x: cx, y: cy, r: ab.radius, life: 0.6, col: ab.color });
    }
    _snd('right', 0.4);
    return true;
  }

  function doBlast(g, side) {
    if (g.blastUsed[side]) return false;
    g.blastUsed[side] = true;
    const en = foe(side);
    const R = castleGap * g.B.blastRadiusFrac;
    const cx = CASTLE[side].x, cy = CASTLE[side].y;
    let killed = 0;
    for (const u of g.units) { if (u.dead || u.side !== en) continue; if (dist(u.x, u.y, cx, cy) <= R) { u.hp = 0; u.dead = true; u.dieT = 0.28; killed++; } }
    pushEffect(g, { kind: 'blast', x: cx, y: cy, r: R, life: 0.9, col: '#FF453A' });
    _snd('wrong', 0.7); _vib([30, 40, 30]);
    return killed;
  }

  /* =====================================================================
     БОТ ИИ (управляет стороной 'e')
     ===================================================================== */
  function botStep(g, dt) {
    g.botAcc += dt;
    if (g.botAcc < g.diff.decision) return;
    g.botAcc = 0;
    if (Math.random() > g.diff.skill) return;   // «промах» слабого бота
    botDecide(g);
  }

  function emptyEnemySlot(g) {
    const free = g.slots.filter(s => s.side === 'e' && !s.b);
    return free.length ? pick(free) : null;
  }
  function botBuild(g, defId) {
    const slot = emptyEnemySlot(g); if (!slot) return false;
    return !!createBuilding(g, 'e', slot.id, defId);
  }

  function botDecide(g) {
    const r = g.res.e;
    const defs = bdefs(g, 'e');
    const order = g.race.e.buildOrder;
    const combat = order.filter(id => defs[id] && defs[id].kind === 'unit');
    // 1) лесопилка пораньше (дерево)
    if (!countKind(g, 'e', 'lumber') && r.gold >= (defs.lumber ? defs.lumber.cost.gold + 30 : 999) && sideCount(g, 'e') < g.B.maxBuildings) {
      if (botBuild(g, 'lumber')) return;
    }
    // 2) апгрейд (иногда)
    if (Math.random() < 0.28) {
      const up = g.buildings.filter(b => b.side === 'e' && !b.upgrading && b.level < 2 && r.gold >= b.def.levels[b.level + 1].up.cost);
      if (up.length) { startUpgrade(g, pick(up)); return; }
    }
    // 3) способность / взрыв при обороне
    const pUnits = g.units.filter(u => !u.dead && u.side === 'p');
    const nearCastle = pUnits.filter(u => dist(u.x, u.y, CASTLE.e.x, CASTLE.e.y) <= castleGap * 0.45);
    if (g.diff.blast && !g.blastUsed.e && g.castle.e.hp / g.castle.e.max < 0.35 && nearCastle.length >= 2) { doBlast(g, 'e'); return; }
    if (g.diff.abil && nearCastle.length >= 3) {
      const abIds = g.race.e.abilityOrder.filter(id => { const a = g.race.e.abilities[id]; return a.effect === 'dmg' && (g.abilCd.e[id] || 0) <= 0 && r.gold >= a.gold; });
      if (abIds.length) {
        // центр масс вражеского кластера
        let sx = 0, sy = 0; for (const u of nearCastle) { sx += u.x; sy += u.y; }
        if (castAbility(g, 'e', abIds[0], sx / nearCastle.length, sy / nearCastle.length)) return;
      }
    }
    // 4) усиление при пуше
    if (g.diff.abil) {
      const eUnits = g.units.filter(u => !u.dead && u.side === 'e');
      if (eUnits.length >= 4) {
        const empIds = g.race.e.abilityOrder.filter(id => { const a = g.race.e.abilities[id]; return a.effect === 'empower' && (g.abilCd.e[id] || 0) <= 0 && r.gold >= a.gold; });
        if (empIds.length && Math.random() < 0.5) { let sx = 0, sy = 0; for (const u of eUnits) { sx += u.x; sy += u.y; } if (castAbility(g, 'e', empIds[0], sx / eUnits.length, sy / eUnits.length)) return; }
      }
    }
    // 5) агрессивная застройка: тратим золото пока есть (несколько построек за решение)
    let acted = 0; const burst = g.diff.buildBurst || 2;
    while (sideCount(g, 'e') < g.B.maxBuildings && acted < burst) {
      const afford = combat.filter(id => { const d = defs[id]; return r.gold >= d.cost.gold && r.wood >= (d.cost.wood || 0); });
      if (!afford.length) break;
      afford.sort((a, b) => countKind(g, 'e', a) - countKind(g, 'e', b));
      const best = afford[0];
      const pickId = Math.random() < g.diff.skill ? best : pick(afford);
      if (!botBuild(g, pickId)) break;
      acted++;
    }
    // 6) всё застроено / не по карману новое — вкладываемся в апгрейды
    if (acted === 0) {
      const up = g.buildings.filter(b => b.side === 'e' && !b.upgrading && b.level < 2 && r.gold >= b.def.levels[b.level + 1].up.cost);
      while (up.length && r.gold >= up[0].def.levels[up[0].level + 1].up.cost) { const b = up.shift(); startUpgrade(g, b); }
    }
  }

  /* =====================================================================
     ЗАПУСК МАТЧА + DOM/РЕНДЕР
     ===================================================================== */
  function startMatch(raceId, diffId) {
    const d = D(); if (!d) { _toast('Арена', 'Данные не загружены'); return; }
    stopMatch(); RUN++;
    G = makeGame(raceId, diffId); G.run = RUN;
    const race = G.race.p, raceE = G.race.e;
    const el = ensureHost(); el.className = 'ar-on';
    el.innerHTML = `
<div class="ar-match">
  <div class="ar-hud">
    <button class="ar-x" data-ar="quit" aria-label="Выход">${_icon('x', 20)}</button>
    <div class="ar-res">
      <span class="ar-chip ar-gold">${coinSvg('#FFD23F')}<b id="ar-gold">0</b><i id="ar-goldrate"></i></span>
      <span class="ar-chip ar-wood">${woodSvg()}<b id="ar-wood">0</b><i id="ar-woodrate"></i></span>
    </div>
    <div class="ar-timer" id="ar-timer">30:00</div>
  </div>
  <div class="ar-field"><canvas class="ar-canvas"></canvas>
    <div class="ar-ctx" id="ar-ctx"></div>
  </div>
  <div class="ar-bottom">
    <button class="ar-act ar-build" data-ar="build">${_icon('castle', 22)}<span>Стройка</span></button>
    <button class="ar-act ar-abil" data-ar="abil">${_icon('bolt', 22)}<span>Способности</span></button>
    <button class="ar-act ar-blast" data-ar="blast">${_icon('flame', 22)}<span>Взрыв 1/1</span></button>
  </div>
</div>`;
    G.canvas = el.querySelector('.ar-canvas'); G.ctx = G.canvas.getContext('2d');
    bindMatch(el);
    G.last = 0;
    G.raf = requestAnimationFrame(loop);
  }

  function loop(now) {
    if (!G || G.run !== RUN) return;
    if (G.over) return;
    if (!G.last) G.last = now;
    let dt = (now - G.last) / 1000; G.last = now;
    if (dt > 0.05) dt = 0.05;
    if (!G.freeze) step(G, dt);
    render();
    if (G && !G.over && G.run === RUN) G.raf = requestAnimationFrame(loop);
    else if (G && G.over) { render(); showResult(); }
  }

  /* ---------- управление в матче ---------- */
  function bindMatch(el) {
    el.querySelector('.ar-bottom').addEventListener('click', e => {
      const b = e.target.closest('[data-ar]'); if (!b) return;
      const act = b.dataset.ar; _snd('tap');
      if (act === 'build') openBuildMenu();
      else if (act === 'abil') openAbilMenu();
      else if (act === 'blast') tryBlast();
    });
    el.querySelector('.ar-hud').addEventListener('click', e => {
      if (e.target.closest('[data-ar="quit"]')) { _snd('tap'); confirmQuit(); }
    });
    const cv = G.canvas;
    const toField = ev => {
      const r = cv.getBoundingClientRect();
      const px = (ev.touches ? ev.touches[0].clientX : ev.clientX) - r.left;
      const py = (ev.touches ? ev.touches[0].clientY : ev.clientY) - r.top;
      const v = G.view;
      return { x: (px - v.ox) / v.scale, y: (py - v.oy) / v.scale };
    };
    cv.addEventListener('pointermove', ev => {
      if (!G || G.over) return;
      if (G.mode === 'target') { const f = toField(ev); G.aim = f; }
    });
    cv.addEventListener('pointerdown', ev => {
      if (!G || G.over) return;
      const f = toField(ev);
      if (G.mode === 'place') return onPlaceTap(f);
      if (G.mode === 'target') { G.aim = f; return onTargetTap(f); }
      // idle: тап по зданию → детали
      onIdleTap(f);
    });
  }

  function setMode(mode, pending) { G.mode = mode; G.pending = pending || null; if (mode !== 'target') G.aim = null; updateCtx(); }
  function updateCtx() {
    const c = document.getElementById('ar-ctx'); if (!c) return;
    if (G.mode === 'place') { c.className = 'ar-ctx show'; c.innerHTML = `Выберите слот для: <b>${esc(G.pending.name)}</b> · <button data-arc="cancel">Отмена</button>`; }
    else if (G.mode === 'target') { c.className = 'ar-ctx show'; c.innerHTML = `Коснитесь области для: <b>${esc(G.pending.name)}</b> · <button data-arc="cancel">Отмена</button>`; }
    else { c.className = 'ar-ctx'; c.innerHTML = ''; }
    const cb = c.querySelector('[data-arc="cancel"]'); if (cb) cb.onclick = () => { _snd('tap'); setMode('idle'); };
  }

  function onIdleTap(f) {
    // тап по построенному зданию игрока
    let hit = null, hd = 1e9;
    for (const b of G.buildings) { if (b.side !== 'p') continue; const d = dist(f.x, f.y, b.slot.x, b.slot.y); if (d < SLOT_SZ && d < hd) { hd = d; hit = b; } }
    if (hit) openBuildingDetail(hit);
  }
  function onPlaceTap(f) {
    let slot = null, sd = 1e9;
    for (const s of G.slots) { if (s.side !== 'p' || s.b) continue; const d = dist(f.x, f.y, s.x, s.y); if (d < SLOT_SZ && d < sd) { sd = d; slot = s; } }
    if (!slot) { _toast('Арена', 'Выберите пустой слот на своей стороне'); return; }
    const def = G.pending;
    const err = canBuild(G, 'p', def.id, slot);
    if (err) { _toast('Нельзя', err); _snd('wrong'); return; }
    const sid = slot.id; const dname = def.name;
    setMode('idle');
    wordGate({ title: 'Постройка', reward: `${dname} · ${def.cost.gold}${def.cost.wood ? ' · дерево ' + def.cost.wood : ''}` }, ok => {
      if (!ok) { _toast('Мимо', 'Постройка отменена'); return; }
      const b = createBuilding(G, 'p', sid, def.id);
      if (b) { _snd('right'); _toast('Готово', dname + ' построено'); }
    });
  }
  function onTargetTap(f) {
    const ab = G.pending;
    const cx = clamp(f.x, WALL, FW - WALL), cy = clamp(f.y, WALL, FH - WALL);
    if (G.res.p.gold < ab.gold) { _toast('Нельзя', 'Мало золота'); _snd('wrong'); setMode('idle'); return; }
    if ((G.abilCd.p[ab.id] || 0) > 0) { _toast('Нельзя', 'Перезарядка'); setMode('idle'); return; }
    setMode('idle');
    wordGate({ title: 'Способность', reward: `${ab.name} · ${ab.gold} золота` }, ok => {
      if (!ok) { _toast('Мимо', 'Способность отменена'); return; }
      if (castAbility(G, 'p', ab.id, cx, cy)) _toast('Применено', ab.name);
    });
  }

  function tryBlast() {
    if (G.blastUsed.p) { _toast('Взрыв', 'Уже использован'); return; }
    wordGate({ title: 'Экстренный взрыв', reward: 'Уничтожит врагов у вашего замка' }, ok => {
      if (!ok) { _toast('Мимо', 'Заряд сохранён'); return; }
      const n = doBlast(G, 'p');
      _toast('Взрыв!', n ? ('Уничтожено врагов: ' + n) : 'Врагов рядом не было');
      syncBlastBtn();
    });
  }
  function syncBlastBtn() { const b = host && host.querySelector('.ar-blast'); if (b) { b.classList.toggle('used', G.blastUsed.p); const s = b.querySelector('span'); if (s) s.textContent = G.blastUsed.p ? 'Взрыв 0/1' : 'Взрыв 1/1'; } }

  /* ---------- словесный замок (фриз матча) ---------- */
  function wordGate(opts, cb) {
    const wt = WT();
    if (!wt || !wt.ask) { cb(true); return; }   // нет словаря — не блокируем
    G.freeze = true;
    wt.ask({
      lang: mainLang(), type: 'mix', difficulty: 2,
      title: opts.title, reward: opts.reward,
      onDone: ok => { G.freeze = false; G.last = 0; cb(!!ok); },
    });
  }

  /* ---------- меню постройки ---------- */
  function openBuildMenu() {
    const defs = bdefs(G, 'p');
    const order = G.race.p.buildOrder;
    const card = def => {
      const err = canBuild(G, 'p', def.id, { side: 'p', b: null });
      const afford = !(err === 'мало золота' || err === 'мало дерева' || err === 'лимит зданий' || err === 'достигнут предел');
      const lv = def.levels[0];
      return `<button class="ar-bcard${afford ? '' : ' dim'}" data-build="${def.id}">
        <span class="ar-bic" style="--c:${def.color}">${_icon(def.icon, 22)}</span>
        <span class="ar-bmain"><b>${esc(def.name)}</b><small>${esc(def.desc)}</small>
          <span class="ar-btags">${def.kind === 'unit' ? `<i class="tag">${esc(def.unitName)}</i>` : `<i class="tag">${esc(def.group === 'support' ? 'вспом.' : 'бой')}</i>`}${lv.gold ? `<i class="tag gold">+${lv.gold}/с</i>` : ''}</span>
        </span>
        <span class="ar-bcost">${coinSvg('#FFD23F', 14)}${def.cost.gold}${def.cost.wood ? `<br>${woodSvg(14)}${def.cost.wood}` : ''}</span>
      </button>`;
    };
    const grp = (title, kinds) => {
      const ids = order.filter(id => kinds.includes(defs[id].group));
      if (!ids.length) return '';
      return `<div class="ar-bgrp">${esc(title)}</div>` + ids.map(id => card(defs[id])).join('');
    };
    sheet(`<div class="ar-sh-h">Стройка</div>
      <div class="ar-blist">${grp('Боевые', ['combat'])}${grp('Вспомогательные', ['support'])}</div>`, sh => {
      sh.querySelector('.ar-blist').addEventListener('click', e => {
        const b = e.target.closest('[data-build]'); if (!b) return;
        const def = defs[b.dataset.build];
        _snd('tap'); closeSheet();
        setMode('place', def);
      });
    });
  }

  /* ---------- детали здания (апгрейд/снос) ---------- */
  function openBuildingDetail(b) {
    const def = b.def;
    const cur = def.levels[b.level], nxt = b.level < 2 ? def.levels[b.level + 1] : null;
    const line = (label, a, bv) => `<div class="ar-dl"><span>${esc(label)}</span><b>${a}${bv != null ? ` <i>→ ${bv}</i>` : ''}</b></div>`;
    let stats = '';
    stats += line('Уровень', (b.level + 1), nxt ? (b.level + 2) : null);
    stats += line('Прочность', Math.round(cur.hp), nxt ? Math.round(nxt.hp) : null);
    if (cur.gold) stats += line('Золото/сек', '+' + cur.gold, nxt ? '+' + nxt.gold : null);
    if (def.kind === 'unit') stats += line('Спавн, сек', cur.prod.toFixed(1), nxt ? nxt.prod.toFixed(1) : null) + line('Сила юнита', '×' + cur.um.toFixed(2), nxt ? '×' + nxt.um.toFixed(2) : null);
    if (def.kind === 'lumber') { const c = def.lumber[b.level], n2 = nxt ? def.lumber[b.level + 1] : null; stats += line('Дерево/сек', '+' + c.wood, n2 ? '+' + n2.wood : null) + line('Золото/сек', '−' + c.goldCost, n2 ? '−' + n2.goldCost : null); }
    if (def.kind === 'rocket') { const c = def.rocketStats[b.level], n2 = nxt ? def.rocketStats[b.level + 1] : null; stats += line('Урон', c.dmg, n2 ? n2.dmg : null) + line('Интервал, с', c.interval, n2 ? n2.interval : null); }
    const upCost = nxt ? nxt.up.cost : 0, upTime = nxt ? nxt.up.time : 0;
    const canUp = nxt && !b.upgrading && G.res.p.gold >= upCost;
    const refund = Math.floor(b.goldSpent * 0.5);
    sheet(`<div class="ar-sh-h"><span class="ar-bic" style="--c:${def.color}">${_icon(def.icon, 20)}</span> ${esc(def.name)}</div>
      <div class="ar-dstats">${stats}</div>
      ${b.upgrading ? `<div class="ar-dnote">Идёт улучшение… ${Math.ceil(b.upgrading.left)}с</div>` : ''}
      <div class="ar-drow">
        ${nxt ? `<button class="ar-dbtn primary${canUp ? '' : ' dim'}" data-det="up">Улучшить · ${coinSvg('#FFD23F', 13)}${upCost} · ${upTime}с</button>` : `<button class="ar-dbtn dim">Максимальный уровень</button>`}
      </div>
      <button class="ar-dbtn danger" data-det="demo">Снести (возврат ${coinSvg('#FFD23F', 13)}${refund})</button>`, sh => {
      sh.addEventListener('click', e => {
        const t = e.target.closest('[data-det]'); if (!t) return;
        if (t.dataset.det === 'up') {
          if (startUpgrade(G, b)) { _snd('right'); closeSheet(); _toast('Улучшение', def.name + ' → ур.' + (b.upgrading.to + 1)); }
          else { _toast('Нельзя', 'Мало золота'); _snd('wrong'); }
        } else if (t.dataset.det === 'demo') {
          if (t.dataset.ok) { const r = demolish(G, b); _snd('tap'); closeSheet(); _toast('Снесено', 'Возврат ' + r + ' золота'); }
          else { t.dataset.ok = '1'; t.textContent = 'Точно снести?'; }
        }
      });
    });
  }

  /* ---------- меню способностей ---------- */
  function openAbilMenu() {
    const abs = G.race.p.abilities, order = G.race.p.abilityOrder;
    const card = ab => {
      const cd = G.abilCd.p[ab.id] || 0;
      const afford = G.res.p.gold >= ab.gold && cd <= 0;
      return `<button class="ar-acard${afford ? '' : ' dim'}" data-abil="${ab.id}">
        <span class="ar-bic" style="--c:${ab.color}">${_icon(ab.icon, 20)}</span>
        <span class="ar-bmain"><b>${esc(ab.name)}</b><small>${esc(ab.desc)}</small>
          <span class="ar-btags"><i class="tag gold">${ab.gold} зол.</i><i class="tag">перезар. ${ab.cd}с</i>${ab.dur ? `<i class="tag">${ab.dur}с</i>` : ''}</span></span>
        <span class="ar-bcost">${cd > 0 ? Math.ceil(cd) + 'с' : _icon('next', 18)}</span>
      </button>`;
    };
    sheet(`<div class="ar-sh-h">Способности</div><div class="ar-blist">${order.map(id => card(abs[id])).join('')}</div>`, sh => {
      sh.querySelector('.ar-blist').addEventListener('click', e => {
        const b = e.target.closest('[data-abil]'); if (!b) return;
        const ab = abs[b.dataset.abil];
        if ((G.abilCd.p[ab.id] || 0) > 0) { _toast('Перезарядка', Math.ceil(G.abilCd.p[ab.id]) + 'с'); return; }
        if (G.res.p.gold < ab.gold) { _toast('Нельзя', 'Мало золота'); _snd('wrong'); return; }
        _snd('tap'); closeSheet(); setMode('target', ab);
      });
    });
  }

  /* ---------- лист (bottom sheet) ---------- */
  function sheet(html, onReady) {
    closeSheet();
    const wrap = document.createElement('div'); wrap.className = 'ar-sheet';
    wrap.innerHTML = `<div class="ar-sh-scrim" data-arc="close"></div><div class="ar-sh-card">${html}</div>`;
    ensureHost().appendChild(wrap);
    wrap.querySelector('.ar-sh-scrim').onclick = () => closeSheet();
    requestAnimationFrame(() => wrap.classList.add('in'));
    if (onReady) onReady(wrap.querySelector('.ar-sh-card'));
  }
  function closeSheet() { const w = host && host.querySelector('.ar-sheet'); if (w) w.remove(); }

  function confirmQuit() {
    sheet(`<div class="ar-sh-h">Выйти из матча?</div><div class="ar-dnote">Прогресс матча не сохранится.</div>
      <div class="ar-drow"><button class="ar-dbtn" data-arc="close">Остаться</button><button class="ar-dbtn danger" data-q="yes">Выйти</button></div>`, sh => {
      sh.querySelector('[data-arc="close"]').onclick = () => closeSheet();
      sh.querySelector('[data-q="yes"]').onclick = () => { closeSheet(); stopMatch(); showMenu(); };
    });
  }

  /* =====================================================================
     РЕНДЕР (canvas, 2D top-down)
     ===================================================================== */
  function render() {
    if (!G || !G.canvas) return;
    const cv = G.canvas, ctx = G.ctx;
    const cw = cv.clientWidth, ch = cv.clientHeight;
    if (!cw || !ch) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (cv.width !== Math.round(cw * dpr) || cv.height !== Math.round(ch * dpr)) { cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr); }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cw, ch);
    const scale = Math.min(cw / FW, ch / FH), ox = (cw - FW * scale) / 2, oy = (ch - FH * scale) / 2;
    G.view = { scale, ox, oy, cw, ch };
    const X = x => ox + x * scale, Y = y => oy + y * scale, SC = v => v * scale;

    // фон: трава (яркая, верх чуть темнее — сторона врага)
    const gg = ctx.createLinearGradient(0, Y(0), 0, Y(FH));
    gg.addColorStop(0, '#84BF3D'); gg.addColorStop(1, '#6FAA2F');
    ctx.fillStyle = gg; ctx.fillRect(X(0), Y(0), SC(FW), SC(FH));
    ctx.fillStyle = 'rgba(0,0,0,.05)'; ctx.fillRect(X(0), Y(0), SC(FW), SC(FH / 2));
    // декор: деревья, камни, цветы, травка по краям
    drawDecor(ctx, X, Y, SC);
    // каменная дорога
    drawRoad(ctx, X, Y, SC);
    // ограды баз с угловыми башнями
    drawEnclosure(ctx, X, Y, SC, 'e');
    drawEnclosure(ctx, X, Y, SC, 'p');

    // слоты (пунктир)
    for (const s of G.slots) {
      if (s.b) continue;
      const highlight = G.mode === 'place' && s.side === 'p';
      ctx.save();
      ctx.setLineDash([SC(1.6), SC(1.4)]);
      ctx.lineWidth = Math.max(1, SC(0.5));
      ctx.strokeStyle = highlight ? 'rgba(255,214,10,.95)' : 'rgba(255,255,255,.42)';
      const half = SLOT_SZ / 2;
      ctx.strokeRect(X(s.x - half), Y(s.y - half), SC(SLOT_SZ), SC(SLOT_SZ));
      if (highlight) { ctx.fillStyle = 'rgba(255,214,10,.12)'; ctx.fillRect(X(s.x - half), Y(s.y - half), SC(SLOT_SZ), SC(SLOT_SZ)); }
      ctx.restore();
    }

    // замки
    drawCastle(ctx, X, Y, SC, 'e'); drawCastle(ctx, X, Y, SC, 'p');

    // здания
    for (const b of G.buildings) drawBuilding(ctx, X, Y, SC, b);

    // юниты (сначала дальние по y для псевдо-глубины)
    const us = G.units.slice().sort((a, b2) => a.y - b2.y);
    for (const u of us) drawUnit(ctx, X, Y, SC, u);

    // эффекты
    for (const e of G.effects) drawEffect(ctx, X, Y, SC, e);

    // прицел способности / предпросмотр взрыва
    if (G.mode === 'target' && G.aim) drawAim(ctx, X, Y, SC, G.aim.x, G.aim.y, G.pending.radius, G.pending.color);

    hudSync();
  }

  /* ---------- декор поля: кусты / дорога / ограды / пилюли ---------- */
  function bush(ctx, X, Y, SC, x, y) {
    ctx.fillStyle = '#5E9A28';
    for (const p of [[0, 0, 2.6], [-1.8, 0.4, 1.8], [1.8, 0.4, 1.8]]) { ctx.beginPath(); ctx.arc(X(x + p[0]), Y(y + p[1]), SC(p[2]), 0, 7); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.beginPath(); ctx.arc(X(x - 0.6), Y(y - 0.9), SC(1), 0, 7); ctx.fill();
  }
  function tree(ctx, X, Y, SC, x, y, sc) {
    sc = sc || 1;
    ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.beginPath(); ctx.ellipse(X(x), Y(y + 2.6 * sc), SC(2.8 * sc), SC(1 * sc), 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#7A5230'; roundRect(ctx, X(x - 0.55 * sc), Y(y), SC(1.1 * sc), SC(2.8 * sc), SC(0.4 * sc)); ctx.fill();
    ctx.fillStyle = '#3E8028'; ctx.beginPath(); ctx.arc(X(x - 1.1 * sc), Y(y - 0.6 * sc), SC(1.9 * sc), 0, 7); ctx.arc(X(x + 1.1 * sc), Y(y - 0.6 * sc), SC(1.9 * sc), 0, 7); ctx.fill();
    ctx.fillStyle = '#4C9A34'; ctx.beginPath(); ctx.arc(X(x), Y(y - 1.8 * sc), SC(2.6 * sc), 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.beginPath(); ctx.arc(X(x - 0.9 * sc), Y(y - 2.5 * sc), SC(1 * sc), 0, 7); ctx.fill();
  }
  function rock(ctx, X, Y, SC, x, y) {
    ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(X(x), Y(y + 1), SC(1.9), SC(0.7), 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#9AA0A6'; ctx.beginPath(); ctx.ellipse(X(x), Y(y), SC(1.6), SC(1.1), 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#B7BDC3'; ctx.beginPath(); ctx.ellipse(X(x - 0.3), Y(y - 0.35), SC(0.8), SC(0.5), 0, 0, 7); ctx.fill();
  }
  function flower(ctx, X, Y, SC, x, y, c) {
    ctx.strokeStyle = '#3E8028'; ctx.lineWidth = Math.max(1, SC(0.3)); ctx.beginPath(); ctx.moveTo(X(x), Y(y)); ctx.lineTo(X(x), Y(y - 1.5)); ctx.stroke();
    ctx.fillStyle = c; for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; ctx.beginPath(); ctx.arc(X(x) + Math.cos(a) * SC(0.65), Y(y - 1.7) + Math.sin(a) * SC(0.65), SC(0.5), 0, 7); ctx.fill(); }
    ctx.fillStyle = '#FFD23F'; ctx.beginPath(); ctx.arc(X(x), Y(y - 1.7), SC(0.45), 0, 7); ctx.fill();
  }
  function tuft(ctx, X, Y, SC, x, y) {
    ctx.strokeStyle = '#5E9A28'; ctx.lineWidth = Math.max(1, SC(0.35)); ctx.lineCap = 'round';
    for (const dx of [-0.6, 0, 0.6]) { ctx.beginPath(); ctx.moveTo(X(x + dx), Y(y)); ctx.lineTo(X(x + dx * 1.3), Y(y - 1.3)); ctx.stroke(); }
  }
  const DECOR = [
    ['tree', 3, 36, 1.1], ['tree', 87, 36, 1.0], ['tree', 3.5, 126, 1.05], ['tree', 86.5, 124, 1.15],
    ['rock', 4, 66], ['rock', 86, 58], ['rock', 3.5, 100], ['rock', 86.5, 110],
    ['flower', 2, 48, '#E5679A'], ['flower', 88, 72, '#F2C14E'], ['flower', 3, 88, '#8A6AE8'], ['flower', 87, 96, '#E5679A'], ['flower', 2.5, 116, '#F2C14E'], ['flower', 88, 120, '#8A6AE8'],
    ['tuft', 5, 42], ['tuft', 85, 50], ['tuft', 5, 80], ['tuft', 85, 86], ['tuft', 5, 120], ['tuft', 85, 128], ['tuft', 2, 30], ['tuft', 88, 136],
    ['bush', 9, 10], ['bush', 81, 10], ['bush', 10, 151], ['bush', 80, 151],
  ];
  function drawDecor(ctx, X, Y, SC) {
    for (const d of DECOR) {
      if (d[0] === 'tree') tree(ctx, X, Y, SC, d[1], d[2], d[3]);
      else if (d[0] === 'rock') rock(ctx, X, Y, SC, d[1], d[2]);
      else if (d[0] === 'flower') flower(ctx, X, Y, SC, d[1], d[2], d[3]);
      else if (d[0] === 'tuft') tuft(ctx, X, Y, SC, d[1], d[2]);
      else bush(ctx, X, Y, SC, d[1], d[2]);
    }
  }

  function drawRoad(ctx, X, Y, SC) {
    const rx0 = ROAD_X - ROAD_HW, rx1 = ROAD_X + ROAD_HW, y0 = 6, y1 = FH - 6;
    ctx.fillStyle = '#D8C29A'; ctx.fillRect(X(rx0), Y(y0), SC(ROAD_HW * 2), SC(y1 - y0));
    const bw = (ROAD_HW * 2) / 3, bh = 4;
    for (let ry = y0, row = 0; ry < y1; ry += bh, row++) {
      const off = (row % 2) ? bw / 2 : 0;
      for (let rx = rx0 - bw + off; rx < rx1 + bw; rx += bw) {
        const cx0 = Math.max(rx0, rx), cx1 = Math.min(rx1, rx + bw - 0.5), cy1 = Math.min(y1, ry + bh - 0.5);
        if (cx1 <= cx0 || cy1 <= ry) continue;
        ctx.fillStyle = ((row + Math.round(rx)) % 2) ? '#DECBA4' : '#D1BA8E';
        roundRect(ctx, X(cx0), Y(ry), SC(cx1 - cx0), SC(cy1 - ry), SC(0.8)); ctx.fill();
      }
    }
    ctx.strokeStyle = 'rgba(120,96,60,.5)'; ctx.lineWidth = Math.max(1, SC(0.8));
    ctx.strokeRect(X(rx0), Y(y0), SC(ROAD_HW * 2), SC(y1 - y0));
  }

  function drawEnclosure(ctx, X, Y, SC, side) {
    const e = side === 'e';
    const x0 = 6, x1 = 84, y0 = e ? 23 : 83, y1 = e ? 77 : 137;
    const g0 = ROAD_X - ROAD_HW - 0.5, g1 = ROAD_X + ROAD_HW + 0.5;
    const stone = '#E7E0D1', dark = '#C7BEAA', th = 2.2;
    const hbar = (xa, xb, yy) => {
      if (xb <= xa) return;
      ctx.fillStyle = dark; roundRect(ctx, X(xa), Y(yy - th / 2) + SC(0.4), SC(xb - xa), SC(th), SC(th / 2)); ctx.fill();
      ctx.fillStyle = stone; roundRect(ctx, X(xa), Y(yy - th / 2), SC(xb - xa), SC(th * 0.7), SC(th / 2)); ctx.fill();
    };
    const vbar = (xx, ya, yb) => {
      if (yb <= ya) return;
      ctx.fillStyle = dark; roundRect(ctx, X(xx - th / 2) + SC(0.4), Y(ya), SC(th), SC(yb - ya), SC(th / 2)); ctx.fill();
      ctx.fillStyle = stone; roundRect(ctx, X(xx - th / 2), Y(ya), SC(th * 0.7), SC(yb - ya), SC(th / 2)); ctx.fill();
    };
    hbar(x0, g0, y0); hbar(g1, x1, y0); hbar(x0, g0, y1); hbar(g1, x1, y1);
    vbar(x0, y0, y1); vbar(x1, y0, y1);
    const top = e ? '#E5423B' : '#3E7BDA';
    for (const p of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) {
      const px = p[0], py = p[1];
      ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(X(px), Y(py + 2.4), SC(2.4), SC(1), 0, 0, 7); ctx.fill();
      ctx.fillStyle = dark; roundRect(ctx, X(px - 2), Y(py - 2), SC(4), SC(4), SC(1)); ctx.fill();
      ctx.fillStyle = stone; roundRect(ctx, X(px - 2), Y(py - 2), SC(4), SC(2.6), SC(1)); ctx.fill();
      ctx.fillStyle = top; ctx.beginPath(); ctx.moveTo(X(px), Y(py - 5.2)); ctx.lineTo(X(px + 2.4), Y(py - 2.2)); ctx.lineTo(X(px - 2.4), Y(py - 2.2)); ctx.closePath(); ctx.fill();
      ctx.fillStyle = shade(top, -24); ctx.beginPath(); ctx.moveTo(X(px), Y(py - 5.2)); ctx.lineTo(X(px + 2.4), Y(py - 2.2)); ctx.lineTo(X(px), Y(py - 2.2)); ctx.closePath(); ctx.fill();
    }
  }

  // пилюля с заливкой-долей (HP замка): тёмный фон + цветная часть + текст
  function pill(ctx, X, Y, SC, fx, fy, text, col, pct) {
    const px = X(fx), py = Y(fy);
    ctx.font = `800 ${Math.max(9, SC(3.4))}px system-ui`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const tw = ctx.measureText(text).width, padX = Math.max(7, SC(2.6)), h = Math.max(15, SC(5.2)), w = tw + padX * 2;
    ctx.fillStyle = 'rgba(0,0,0,.32)'; roundRect(ctx, px - w / 2, py - h / 2 + SC(0.8), w, h, h / 2); ctx.fill();
    ctx.fillStyle = '#2a2320'; roundRect(ctx, px - w / 2, py - h / 2, w, h, h / 2); ctx.fill();
    ctx.save(); roundRect(ctx, px - w / 2, py - h / 2, w, h, h / 2); ctx.clip();
    ctx.fillStyle = col; ctx.fillRect(px - w / 2, py - h / 2, w * clamp(pct, 0, 1), h);
    ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.fillRect(px - w / 2, py - h / 2, w, h * 0.42);
    ctx.restore();
    ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = Math.max(1, SC(0.5)); roundRect(ctx, px - w / 2, py - h / 2, w, h, h / 2); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.fillText(text, px, py + 0.5);
    ctx.textBaseline = 'alphabetic';
  }
  // маленькая тёмная пилюля-ярлык (таймер спавна 0:09)
  function tagPill(ctx, X, Y, SC, fx, fy, text) {
    const px = X(fx), py = Y(fy);
    ctx.font = `700 ${Math.max(8, SC(2.8))}px system-ui`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const tw = ctx.measureText(text).width, padX = Math.max(4, SC(1.5)), h = Math.max(12, SC(3.9)), w = tw + padX * 2;
    ctx.fillStyle = 'rgba(18,20,26,.82)'; roundRect(ctx, px - w / 2, py - h / 2, w, h, h / 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillText(text, px, py + 0.3);
    ctx.textBaseline = 'alphabetic';
  }

  function drawCastle(ctx, X, Y, SC, side) {
    const c = CASTLE[side], st = G.castle[side];
    const race = G.race[side];
    const body = race.castleColor || '#8A8A92';
    const accent = (race.palette && race.palette.main) || (side === 'p' ? '#3E7BDA' : '#E5423B');
    const w = CASTLE_W, h = CASTLE_H, cy = c.y;
    const shk = st.shake > 0 ? Math.sin((typeof performance !== 'undefined' ? performance.now() : 0) / 16) * st.shake * 2.2 : 0;
    const cx = c.x + shk;
    ctx.save();
    if (st.hit > 0) st.hit -= 0.016;
    // тень-платформа
    ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(X(cx), Y(cy + h / 2 + 1.5), SC(w / 2 + 2), SC(3.4), 0, 0, 7); ctx.fill();
    // боковые башни с конусами
    const towerW = 5;
    for (const tx of [cx - w / 2 + 1.5, cx + w / 2 - 1.5]) {
      const tg = ctx.createLinearGradient(X(tx - towerW / 2), 0, X(tx + towerW / 2), 0);
      tg.addColorStop(0, shade(body, -14)); tg.addColorStop(.5, shade(body, 16)); tg.addColorStop(1, shade(body, -14));
      ctx.fillStyle = tg; roundRect(ctx, X(tx - towerW / 2), Y(cy - h / 2 - 1), SC(towerW), SC(h + 1), SC(1)); ctx.fill();
      ctx.fillStyle = accent; ctx.beginPath(); ctx.moveTo(X(tx), Y(cy - h / 2 - 5.5)); ctx.lineTo(X(tx + towerW / 2 + 0.5), Y(cy - h / 2 - 1)); ctx.lineTo(X(tx - towerW / 2 - 0.5), Y(cy - h / 2 - 1)); ctx.closePath(); ctx.fill();
      ctx.fillStyle = shade(accent, -26); ctx.beginPath(); ctx.moveTo(X(tx), Y(cy - h / 2 - 5.5)); ctx.lineTo(X(tx + towerW / 2 + 0.5), Y(cy - h / 2 - 1)); ctx.lineTo(X(tx), Y(cy - h / 2 - 1)); ctx.closePath(); ctx.fill();
    }
    // центральный корпус
    const bg = ctx.createLinearGradient(0, Y(cy - h / 2), 0, Y(cy + h / 2));
    bg.addColorStop(0, shade(body, 18)); bg.addColorStop(1, shade(body, -18));
    ctx.fillStyle = bg; roundRect(ctx, X(cx - w / 2 + 1.5), Y(cy - h / 2 + 1), SC(w - 3), SC(h - 1), SC(1.5)); ctx.fill();
    // зубцы
    ctx.fillStyle = shade(body, -8);
    const bn = 4, cw = (w - 6) / (bn * 2 - 1);
    for (let i = 0; i < bn; i++) { const bx = cx - w / 2 + 2.5 + i * cw * 2; ctx.fillRect(X(bx), Y(cy - h / 2 - 1.4), SC(cw), SC(2.2)); }
    // ворота-арка
    ctx.fillStyle = shade(body, -34); roundRect(ctx, X(cx - 3), Y(cy - 1), SC(6), SC(h / 2 + 1), SC(1.4)); ctx.fill();
    ctx.fillStyle = accent; ctx.globalAlpha = .9; roundRect(ctx, X(cx - 2.1), Y(cy + 0.2), SC(4.2), SC(h / 2 - 0.4), SC(1)); ctx.fill(); ctx.globalAlpha = 1;
    // флаг по центру
    ctx.strokeStyle = '#8a7d66'; ctx.lineWidth = Math.max(1, SC(0.5)); ctx.beginPath(); ctx.moveTo(X(cx), Y(cy - h / 2 - 1.5)); ctx.lineTo(X(cx), Y(cy - h / 2 - 7)); ctx.stroke();
    ctx.fillStyle = accent; ctx.beginPath(); ctx.moveTo(X(cx), Y(cy - h / 2 - 7)); ctx.lineTo(X(cx + 3.6), Y(cy - h / 2 - 5.8)); ctx.lineTo(X(cx), Y(cy - h / 2 - 4.6)); ctx.closePath(); ctx.fill();
    // вспышка удара
    if (st.hit > 0) { ctx.fillStyle = 'rgba(255,80,60,.35)'; roundRect(ctx, X(cx - w / 2 + 1.5), Y(cy - h / 2 + 1), SC(w - 3), SC(h - 1), SC(1.5)); ctx.fill(); }
    ctx.restore();
    // HP-пилюля (на поле у врага / у нижней кромки у игрока)
    const by = cy + h / 2 + 3.6;
    pill(ctx, X, Y, SC, cx, by, Math.ceil(st.hp) + ' / ' + st.max, side === 'p' ? '#34C759' : '#E5423B', st.hp / st.max);
  }

  function chimneySmoke(ctx, SC, t, x, y) {
    for (let i = 0; i < 3; i++) {
      const p = ((t * 0.55 + i * 0.34) % 1);
      ctx.globalAlpha = (1 - p) * 0.5;
      ctx.fillStyle = '#eef2f5';
      ctx.beginPath(); ctx.arc(x + Math.sin((p + i) * 3) * SC(0.5), y - SC(0.8) - p * SC(4.2), SC(0.7 + p * 0.9), 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawBuilding(ctx, X, Y, SC, b) {
    const s = b.slot, col = b.def.color, w = SLOT_SZ - 1.2, h = SLOT_SZ - 1.2;
    const grow = b.born > 0 ? (1 - b.born / 0.4) : 1;
    const k = 0.5 + 0.5 * grow;
    const dark = b.race && b.race.id === 'undead';
    const stone = dark ? '#6E6270' : '#D9C7A6', stoneSh = dark ? '#524857' : '#B79C74';
    const roof = col, isTower = b.def.shape === 'tower';
    const produces = b.def.kind === 'unit' || b.def.kind === 'lumber' || b.def.id === 'forge' || b.def.id === 'factory';
    const now2 = (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;
    const lvK = 1 + b.level * 0.11;   // здание растёт с уровнем
    ctx.save();
    ctx.translate(X(s.x), Y(s.y)); ctx.scale(k * lvK, k * lvK);
    // мягкая тень
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(0, SC(h / 2 + 0.6), SC(w / 2 + 0.8), SC(2.1), 0, 0, 7); ctx.fill();

    if (isTower) {
      const tw = w * 0.64;
      const tg = ctx.createLinearGradient(-SC(tw / 2), 0, SC(tw / 2), 0);
      tg.addColorStop(0, stoneSh); tg.addColorStop(.5, stone); tg.addColorStop(1, stoneSh);
      ctx.fillStyle = tg; roundRect(ctx, -SC(tw / 2), -SC(h / 2) + SC(1), SC(tw), SC(h - 1), SC(1.2)); ctx.fill();
      ctx.fillStyle = stoneSh;
      for (let i = 0; i < 3; i++) ctx.fillRect(-SC(tw / 2) + i * SC(tw / 3) + SC(0.2), -SC(h / 2) + SC(0.4), SC(tw / 3 - 0.6), SC(1.5));
      if (b.def.id === 'rocket') {
        ctx.fillStyle = '#E04B3C'; ctx.beginPath(); ctx.moveTo(0, -SC(h / 2) - SC(3)); ctx.lineTo(SC(1.7), -SC(h / 2) + SC(0.8)); ctx.lineTo(-SC(1.7), -SC(h / 2) + SC(0.8)); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#f4f4f4'; ctx.fillRect(-SC(0.4), -SC(h / 2) - SC(1.6), SC(0.8), SC(1.6));
      } else {
        ctx.fillStyle = roof; ctx.beginPath(); ctx.moveTo(0, -SC(h / 2) - SC(2.8)); ctx.lineTo(SC(tw / 2 + 0.5), -SC(h / 2) + SC(0.8)); ctx.lineTo(-SC(tw / 2 - 0.5), -SC(h / 2) + SC(0.8)); ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = dark ? '#C23A54' : 'rgba(255,220,120,.95)'; roundRect(ctx, -SC(1), -SC(0.8), SC(2), SC(3), SC(0.8)); ctx.fill();
      if (produces) chimneySmoke(ctx, SC, now2, SC(tw / 2 - 0.6), -SC(h / 2));
    } else {
      const wallTop = -SC(h / 2) + SC(2.4);
      const wbody = ctx.createLinearGradient(0, wallTop, 0, SC(h / 2));
      wbody.addColorStop(0, stone); wbody.addColorStop(1, stoneSh);
      // труба за крышей
      if (produces) { ctx.fillStyle = stoneSh; roundRect(ctx, SC(w / 2 - 2.6), -SC(h / 2) - SC(0.4), SC(1.5), SC(3), SC(0.3)); ctx.fill(); }
      ctx.fillStyle = wbody; roundRect(ctx, -SC(w / 2), wallTop, SC(w), SC(h) - SC(2.4), SC(1.2)); ctx.fill();
      // крыша двускатная с навесом
      ctx.fillStyle = roof; ctx.beginPath(); ctx.moveTo(-SC(w / 2 + 0.9), wallTop + SC(0.4)); ctx.lineTo(0, -SC(h / 2) - SC(2.4)); ctx.lineTo(SC(w / 2 + 0.9), wallTop + SC(0.4)); ctx.closePath(); ctx.fill();
      ctx.fillStyle = shade(roof, -22); ctx.beginPath(); ctx.moveTo(SC(w / 2 + 0.9), wallTop + SC(0.4)); ctx.lineTo(0, -SC(h / 2) - SC(2.4)); ctx.lineTo(0, wallTop + SC(0.4)); ctx.closePath(); ctx.fill();
      // дверь
      ctx.fillStyle = dark ? '#2a1420' : '#6B4A2A'; roundRect(ctx, -SC(1.3), SC(h / 2) - SC(3.2), SC(2.6), SC(3.2), SC(0.8)); ctx.fill();
      // окна светятся
      ctx.fillStyle = 'rgba(255,214,120,.95)';
      roundRect(ctx, SC(0.7), wallTop + SC(0.7), SC(1.7), SC(1.7), SC(0.4)); ctx.fill();
      roundRect(ctx, -SC(2.4), wallTop + SC(0.7), SC(1.7), SC(1.7), SC(0.4)); ctx.fill();
      // эмблема на фронтоне (череп/шестерёнка)
      if (dark) { ctx.fillStyle = '#EDE9DB'; ctx.beginPath(); ctx.arc(0, -SC(h / 2) + SC(0.1), SC(1), 0, 7); ctx.fill(); ctx.fillStyle = '#262626'; ctx.beginPath(); ctx.arc(-SC(0.4), -SC(h / 2), SC(0.3), 0, 7); ctx.arc(SC(0.4), -SC(h / 2), SC(0.3), 0, 7); ctx.fill(); }
      else { ctx.fillStyle = '#FFD60A'; ctx.beginPath(); ctx.arc(0, -SC(h / 2) + SC(0.1), SC(0.9), 0, 7); ctx.fill(); ctx.fillStyle = shade(roof, -18); ctx.beginPath(); ctx.arc(0, -SC(h / 2) + SC(0.1), SC(0.4), 0, 7); ctx.fill(); }
      if (produces) chimneySmoke(ctx, SC, now2, SC(w / 2 - 1.85), -SC(h / 2) - SC(0.4));
    }
    // тир: флажки по числу уровней + золотая кайма на максимуме
    if (b.level >= 1) {
      const topY = -SC(h / 2) - SC(isTower ? 3.4 : 2.4);
      for (let i = 0; i < b.level; i++) {
        const fx = (i - (b.level - 1) / 2) * SC(2.4);
        ctx.strokeStyle = '#8a7d66'; ctx.lineWidth = Math.max(1, SC(0.4)); ctx.beginPath(); ctx.moveTo(fx, topY + SC(2.4)); ctx.lineTo(fx, topY); ctx.stroke();
        ctx.fillStyle = roof; ctx.beginPath(); ctx.moveTo(fx, topY); ctx.lineTo(fx + SC(2), topY + SC(0.7)); ctx.lineTo(fx, topY + SC(1.4)); ctx.closePath(); ctx.fill();
      }
    }
    if (b.level >= 2 && !isTower) {
      ctx.strokeStyle = '#FFD23F'; ctx.lineWidth = Math.max(1, SC(0.6));
      roundRect(ctx, -SC(w / 2), -SC(h / 2) + SC(2.4), SC(w), SC(h) - SC(2.4), SC(1.2)); ctx.stroke();
    }
    // уровень (пипсы)
    ctx.fillStyle = '#FFD60A';
    for (let i = 0; i <= b.level; i++) { ctx.beginPath(); ctx.arc(-SC(w / 2) + SC(1) + i * SC(1.8), SC(h / 2) - SC(0.9), SC(0.7), 0, 7); ctx.fill(); }
    ctx.restore();

    // HP если повреждено
    if (b.hp < b.maxHp - 0.5) {
      const bw = w; ctx.fillStyle = 'rgba(0,0,0,.5)'; roundRect(ctx, X(s.x - bw / 2), Y(s.y - h / 2 - 2.5), SC(bw), SC(1.4), SC(.7)); ctx.fill();
      ctx.fillStyle = '#FF9F0A'; roundRect(ctx, X(s.x - bw / 2), Y(s.y - h / 2 - 2.5), SC(bw * clamp(b.hp / b.maxHp, 0, 1)), SC(1.4), SC(.7)); ctx.fill();
    }
    // прогресс апгрейда
    if (b.upgrading) {
      const p = 1 - b.upgrading.left / b.upgrading.total;
      ctx.strokeStyle = '#FFD60A'; ctx.lineWidth = SC(1.2); ctx.beginPath();
      ctx.arc(X(s.x), Y(s.y), SC(w / 2 + 1.5), -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2); ctx.stroke();
    } else if (b.def.kind === 'unit') {
      // таймер спавна (пилюля 0:09 над домиком)
      const left = Math.max(0, Math.ceil(b.prodTimer));
      tagPill(ctx, X, Y, SC, s.x, s.y - (SLOT_SZ / 2) - 2.6, '0:' + (left < 10 ? '0' + left : left));
    }
  }

  /* ---------- персонажи (мультяшки на канвасе, по u.sprite) ---------- */
  function drawChar(ctx, X, Y, SC, u, ax, ay, r, col, dir, teamCol) {
    const lvl = u.lvl || 0;
    r *= (lvl === 0 ? 0.9 : lvl === 2 ? 1.14 : 1);   // размер растёт с уровнем здания
    const cx = X(ax), cy = Y(ay), s = SC(r), C = col, fwd = dir;
    const sp = u.sprite || '';
    const disc = (dx, dy, rr, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(cx + dx * s, cy + dy * s, rr * s, 0, 7); ctx.fill(); };
    const oval = (dx, dy, rx, ry, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(cx + dx * s, cy + dy * s, rx * s, ry * s, 0, 0, 7); ctx.fill(); };
    const box = (dx, dy, w, h, c, rad) => { ctx.fillStyle = c; roundRect(ctx, cx + (dx - w / 2) * s, cy + (dy - h / 2) * s, w * s, h * s, (rad == null ? 0.15 : rad) * s); ctx.fill(); };
    const line = (x1, y1, x2, y2, c, w) => { ctx.strokeStyle = c; ctx.lineWidth = Math.max(1, w * s); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx + x1 * s, cy + y1 * s); ctx.lineTo(cx + x2 * s, cy + y2 * s); ctx.stroke(); };
    const tri = (p, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(cx + p[0] * s, cy + p[1] * s); for (let i = 2; i < p.length; i += 2) ctx.lineTo(cx + p[i] * s, cy + p[i + 1] * s); ctx.closePath(); ctx.fill(); };

    if (sp === 'chicken') {
      if (lvl === 0) {
        // Ур.1 — цыплёнок с гранатой
        oval(0, 0.22, 0.64, 0.58, '#F7D14E');
        disc(0, -0.4, 0.42, '#F7D14E');
        tri([-0.1, -0.42, 0.1, -0.42, 0, -0.42 + fwd * 0.36], '#F2A33A');
        disc(0.04, -0.46, 0.09, '#222');
        tri([-0.07, -0.74, 0.07, -0.74, 0, -0.9], '#E5423B');
        disc(0.3, 0.34, 0.22, '#3C7A3A'); box(0.3, 0.16, 0.16, 0.12, '#2a2a2a', 0.04); disc(0.38, 0.08, 0.06, '#FFD23F');
        line(-0.16, 0.74, -0.16, 0.98, '#F2A33A', 0.12); line(0.16, 0.74, 0.16, 0.98, '#F2A33A', 0.12);
      } else if (lvl === 1) {
        // Ур.2 — курица с TNT
        oval(0, 0.18, 0.74, 0.66, '#F2F2F2');
        disc(0, -0.5, 0.46, '#F2F2F2');
        disc(-0.05, -0.92, 0.12, '#E5423B'); disc(0.12, -0.88, 0.11, '#E5423B'); tri([-0.12, -0.78, 0.18, -0.78, 0.03, -1.0], '#E5423B');
        tri([-0.12, -0.5, 0.12, -0.5, 0, -0.5 + fwd * 0.42], '#F2A33A');
        disc(0.04, -0.56, 0.1, '#222');
        box(0, 0.32, 0.6, 0.44, '#C0392B', 0.1); box(0, 0.32, 0.6, 0.14, '#8f2a20', 0.05); line(0.22, 0.14, 0.34, -0.02, '#F7D154', 0.09);
        line(-0.18, 0.78, -0.18, 1.04, '#F2A33A', 0.13); line(0.18, 0.78, 0.18, 1.04, '#F2A33A', 0.13);
      } else {
        // Ур.3 — робо-курица с ракетой
        oval(0, 0.18, 0.76, 0.66, '#C7D0DA'); oval(0, 0.2, 0.46, 0.4, '#9AA7B4');
        disc(0, -0.5, 0.46, '#C7D0DA');
        box(-0.2, -0.54, 0.5, 0.22, '#1b2026', 0.06); disc(0.06, -0.52, 0.12, '#FF5A4A');
        tri([-0.1, -0.84, 0.14, -0.84, 0.02, -1.02], '#E5423B');
        tri([-0.12, -0.5, 0.12, -0.5, 0, -0.5 + fwd * 0.42], '#FFC24A');
        box(-0.32, 0.26, 0.24, 0.62, '#E5E7EB', 0.1); tri([-0.32, -0.08, -0.18, 0.12, -0.46, 0.12], '#E04B3C'); tri([-0.32, 0.56, -0.48, 0.72, -0.16, 0.72], '#FFB020');
        line(0.3, -0.82, 0.3, -1.02, '#9AA7B4', 0.1); disc(0.3, -1.05, 0.07, '#FF5A4A');
        line(-0.18, 0.78, -0.18, 1.0, '#9AA7B4', 0.13); line(0.18, 0.78, 0.18, 1.0, '#9AA7B4', 0.13);
      }
    } else if (sp === 'horse') {
      oval(0, 0.22, 0.82, 0.58, C);
      line(-0.3, 0.74, -0.3, 1.02, shade(C, -26), 0.14); line(0.3, 0.74, 0.3, 1.02, shade(C, -26), 0.14);
      box(0, 0.16, 0.72, 0.32, teamCol, 0.12); disc(0, 0.16, 0.12, '#FFD60A');
      disc(0, -0.28, 0.4, C); oval(0, -0.1, 0.3, 0.34, C);
      tri([-0.22, -0.56, -0.06, -0.56, -0.15, -0.84], shade(C, -18)); tri([0.22, -0.56, 0.06, -0.56, 0.15, -0.84], shade(C, -18));
      box(-0.26, -0.22, 0.18, 0.66, shade(C, -30), 0.08);
      disc(0.12, -0.28, 0.08, '#222');
    } else if (sp === 'gunner') {
      box(-0.5, 0.22, 0.2, 0.42, shade(C, -14), 0.2); box(0.5, 0.22, 0.2, 0.42, shade(C, -14), 0.2);
      box(0, 0.32, 0.9, 0.82, C, 0.3);
      line(0.14, 0.22, 0.14, 0.22 + fwd * 0.9, '#2a2f36', 0.2); box(0.14, 0.24, 0.32, 0.26, '#3a4049', 0.12);
      box(0, -0.42, 0.78, 0.58, shade(C, 12), 0.3);
      box(-0.12, -0.42, 0.52, 0.2, '#15201f', 0.08); disc(0.02, -0.42, 0.12, '#FFE14D');
    } else if (sp === 'robot') {
      box(-0.64, 0.2, 0.3, 0.62, shade(C, -12), 0.2); box(0.64, 0.2, 0.3, 0.62, shade(C, -12), 0.2);
      box(0, 0.32, 1.08, 0.94, C, 0.26);
      box(0, 0.34, 0.5, 0.5, shade(C, -20), 0.12); disc(0, 0.34, 0.17, '#FFD60A'); disc(0, 0.34, 0.08, '#8a6a00');
      box(0, -0.5, 0.84, 0.68, shade(C, 12), 0.26);
      box(-0.16, -0.5, 0.56, 0.22, '#15191f', 0.08); disc(0.04, -0.5, 0.11, '#FFE14D');
      line(0.26, -0.84, 0.26, -1.06, shade(C, -6), 0.08); disc(0.26, -1.08, 0.08, '#E5423B');
    } else if (sp === 'skeleton') {
      line(0.52, 0.4, 0.74, -0.62, '#C7CDD6', 0.17); box(0.55, 0.42, 0.42, 0.14, '#8a6b45', 0.05);
      box(0, 0.34, 0.86, 0.82, '#CFCABA', 0.34);
      line(-0.24, 0.12, -0.24, 0.56, '#9c978a', 0.1); line(0, 0.08, 0, 0.6, '#9c978a', 0.1); line(0.24, 0.12, 0.24, 0.56, '#9c978a', 0.1);
      disc(0, -0.55, 0.6, '#EDE9DB'); oval(0, -0.36, 0.48, 0.26, '#EDE9DB');
      disc(-0.22, -0.6, 0.16, '#262626'); disc(0.22, -0.6, 0.16, '#262626');
      box(0, -0.32, 0.34, 0.14, '#b7b2a3', 0.04);
    } else if (sp === 'zombie') {
      box(-0.5, 0.26, 0.22, 0.52, shade(C, -14), 0.2); box(0.52, 0.28, 0.22, 0.52, shade(C, -14), 0.2);
      box(0, 0.34, 0.98, 0.9, C, 0.3);
      disc(0.22, 0.4, 0.12, shade(C, -20));
      disc(0, -0.42, 0.52, shade(C, 8));
      disc(-0.2, -0.46, 0.15, '#f4f4f4'); disc(-0.2, -0.46, 0.07, '#222');
      line(0.1, -0.56, 0.32, -0.4, '#1c3a18', 0.12); line(0.32, -0.56, 0.1, -0.4, '#1c3a18', 0.12);
      line(-0.18, -0.2, 0.18, -0.2, '#1c3a18', 0.1);
    } else if (sp === 'vampire') {
      tri([-0.72, -0.28, 0.72, -0.28, 0, 1.18], '#170f15'); tri([-0.44, -0.2, 0.44, -0.2, 0, 0.92], shade(C, -28));
      box(0, 0.34, 0.68, 0.84, C, 0.3);
      tri([-0.5, -0.12, -0.04, -0.52, -0.12, 0.12], '#170f15'); tri([0.5, -0.12, 0.04, -0.52, 0.12, 0.12], '#170f15');
      disc(0, -0.54, 0.42, '#EAE2E4');
      tri([-0.44, -0.72, 0.44, -0.72, 0, -0.48], '#170f15');
      disc(-0.16, -0.56, 0.08, '#C23A54'); disc(0.16, -0.56, 0.08, '#C23A54');
      tri([-0.1, -0.4, -0.02, -0.4, -0.06, -0.28], '#fff'); tri([0.1, -0.4, 0.02, -0.4, 0.06, -0.28], '#fff');
    } else if (sp === 'witch') {
      line(0.5, 0.62, 0.56, -0.56, '#6a4a2a', 0.12);
      box(0, 0.4, 0.8, 0.78, C, 0.3);
      disc(0, -0.34, 0.4, '#E6D9C2');
      disc(-0.14, -0.37, 0.07, '#222'); disc(0.14, -0.37, 0.07, '#222');
      box(0, -0.58, 0.98, 0.16, shade(C, -26), 0.08);
      tri([-0.5, -0.6, 0.5, -0.6, 0.16, -1.24], shade(C, -16));
      disc(0.16, -1.24, 0.07, '#FFD60A');
      disc(0.57, -0.62, 0.19, '#C58BFF'); disc(0.57, -0.62, 0.09, '#fff');
    } else {
      // запасной вид (будущие расы без sprite): форма с бликом
      ctx.fillStyle = C; drawShape(ctx, X, Y, SC, u.shape, ax, ay, r, null);
      ctx.save(); ctx.globalAlpha *= 0.5; disc(-0.28, -0.32, 0.34, shade(u.color, 55)); ctx.restore();
    }
    // маркер тира (у курицы — отдельные формы, ей не нужен)
    if (sp !== 'chicken') {
      if (lvl >= 2) {
        const sy = -1.12, R = 0.3;
        ctx.fillStyle = '#FFD23F'; ctx.beginPath();
        for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = (i % 2 ? R * 0.45 : R) * s; const px = cx + Math.cos(a) * rr, py = cy + sy * s + Math.sin(a) * rr; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
        ctx.closePath(); ctx.fill();
      } else if (lvl === 1) {
        ctx.strokeStyle = '#FFD23F'; ctx.lineWidth = Math.max(1, 0.13 * s); ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(cx - 0.22 * s, cy + 0.44 * s); ctx.lineTo(cx, cy + 0.3 * s); ctx.lineTo(cx + 0.22 * s, cy + 0.44 * s); ctx.stroke();
      }
    }
  }

  function drawUnit(ctx, X, Y, SC, u) {
    const r = u.sz / 2;
    const now = (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;
    const grow = u.born > 0 ? (0.4 + 0.6 * (1 - u.born / 0.3)) : 1;
    let k = grow;
    if (u.dead) k *= Math.max(0, u.dieT / 0.28);
    const dir = u.side === 'p' ? -1 : 1; // «вперёд» по экрану

    // камикадзе: завод перед взрывом — пульсация + мигание + растущая искра
    const fusing = !u.dead && u.fuseT != null && u.fuseT > 0;
    let fuseP = 0, blink = 0;
    if (fusing) {
      const fm = u.fuseMax || (G.B && G.B.kamikazeFuse) || 1;
      fuseP = clamp(1 - u.fuseT / fm, 0, 1);
      blink = 0.5 + 0.5 * Math.sin(now * (10 + fuseP * 26));
      k *= 1 + 0.22 * fuseP + 0.12 * blink;
    } else if (u.atkAnim > 0) {
      k *= 1 + 0.14 * (u.atkAnim / 0.2);
    }
    let col = u.color;
    if (u.hitAnim > 0) col = '#fff';
    else if (fusing) col = blink > 0.5 ? '#FF4530' : shade(u.color, 40);

    // выпад при атаке — лёгкое смещение к врагу
    let ax = u.x, ay = u.y;
    if (!u.dead && u.atkAnim > 0 && !fusing) ay += dir * r * 0.5 * (u.atkAnim / 0.2);
    else if (!u.dead && !fusing && (u.phase === 'march' || u.phase === 'approach')) ay += Math.sin(now * 9 + u.uid * 1.7) * r * 0.12; // покачивание при ходьбе

    ctx.save();
    ctx.globalAlpha = u.dead ? Math.max(0, u.dieT / 0.28) : 1;
    // мягкая тень
    ctx.fillStyle = 'rgba(0,0,0,.32)'; ctx.beginPath(); ctx.ellipse(X(u.x), Y(u.y + r * 0.8), SC(r * k * 1.05), SC(r * 0.42 * k), 0, 0, 7); ctx.fill();

    // ореол завода камикадзе (позади тела)
    if (fusing) {
      ctx.globalAlpha = (0.25 + 0.45 * blink) * (u.dead ? 0 : 1);
      const gr = ctx.createRadialGradient(X(ax), Y(ay), SC(r * 0.3), X(ax), Y(ay), SC(r * (2 + fuseP * 2.2)));
      gr.addColorStop(0, 'rgba(255,120,40,.9)'); gr.addColorStop(1, 'rgba(255,69,58,0)');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(X(ax), Y(ay), SC(r * (2 + fuseP * 2.2)), 0, 7); ctx.fill();
      ctx.globalAlpha = u.dead ? 0 : 1;
    }

    // цветной «пол»-диск стороны (чтобы различать команды)
    const teamCol = u.side === 'p' ? '#2E6BE6' : (G.race.e.palette ? G.race.e.palette.main : '#E5383B');
    const curAlpha = u.dead ? Math.max(0, u.dieT / 0.28) : 1;
    ctx.globalAlpha = curAlpha * 0.5;
    ctx.fillStyle = teamCol; ctx.beginPath(); ctx.ellipse(X(ax), Y(ay + r * 0.78), SC(r * 0.98 * k), SC(r * 0.4 * k), 0, 0, 7); ctx.fill();
    ctx.globalAlpha = curAlpha;
    // персонаж по спрайту (визуально крупнее footprint — коллизии/спейсинг не меняются)
    // тёмная контур-обводка (как «стикер»), чтобы силуэт читался на светлой дороге
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = Math.max(1.5, SC(0.55));
    drawChar(ctx, X, Y, SC, u, ax, ay, r * k * 1.2, col, dir, teamCol);
    ctx.restore();
    ctx.globalAlpha = curAlpha;
    if (fusing) {
      ctx.fillStyle = '#fff'; ctx.globalAlpha = 0.6 + 0.4 * blink;
      ctx.beginPath(); ctx.arc(X(ax), Y(ay), SC(r * 0.3 * (0.6 + blink)), 0, 7); ctx.fill();
      ctx.globalAlpha = 1;
    }
    ctx.restore();

    // баффы индикаторы
    if (!u.dead) {
      if (u.empT > G.time) ringHint(ctx, X, Y, SC, u.x, u.y, r, '#30D158');
      else if (u.slowT > G.time) ringHint(ctx, X, Y, SC, u.x, u.y, r, '#5BC0E8');
      else if (u.weakT > G.time) ringHint(ctx, X, Y, SC, u.x, u.y, r, '#B06AE8');
      // HP (скруглённый, с рамкой — читаемо и у мелких бойцов)
      if (u.hp < u.maxHp - 0.5) {
        const bw = Math.max(u.sz + 1, 5);
        const bh = Math.max(2.2, SC(1.1));
        const by = Y(u.y - r - 2.4);
        const bx = X(u.x - bw / 2), bwpx = SC(bw);
        ctx.fillStyle = 'rgba(0,0,0,.6)'; roundRect(ctx, bx - 0.5, by - 0.5, bwpx + 1, bh + 1, bh * 0.5); ctx.fill();
        const pct = clamp(u.hp / u.maxHp, 0, 1);
        ctx.fillStyle = u.side === 'p' ? (pct > 0.35 ? '#30D158' : '#FF9F0A') : (pct > 0.35 ? '#FF6B5A' : '#FF9F0A');
        roundRect(ctx, bx, by, bwpx * pct, bh, bh * 0.5); ctx.fill();
      }
    }
  }
  function ringHint(ctx, X, Y, SC, x, y, r, col) { ctx.strokeStyle = col; ctx.lineWidth = SC(0.5); ctx.beginPath(); ctx.arc(X(x), Y(y), SC(r + 1.4), 0, 7); ctx.stroke(); }

  function drawShape(ctx, X, Y, SC, shape, x, y, r, _c) {
    ctx.beginPath();
    if (shape === 'square') { ctx.rect(X(x - r), Y(y - r), SC(r * 2), SC(r * 2)); }
    else if (shape === 'triangle') { ctx.moveTo(X(x), Y(y - r)); ctx.lineTo(X(x + r), Y(y + r)); ctx.lineTo(X(x - r), Y(y + r)); ctx.closePath(); }
    else if (shape === 'diamond') { ctx.moveTo(X(x), Y(y - r)); ctx.lineTo(X(x + r), Y(y)); ctx.lineTo(X(x), Y(y + r)); ctx.lineTo(X(x - r), Y(y)); ctx.closePath(); }
    else { ctx.arc(X(x), Y(y), SC(r), 0, 7); }
    ctx.fill();
  }

  function drawEffect(ctx, X, Y, SC, e) {
    const delay = e.delay || 0;
    if (e.t < delay) return;
    const p = (e.t - delay) / (e.life - delay);
    ctx.save();
    if (e.kind === 'boom') {
      const rr = e.r * (0.35 + p * 0.85);
      const g2 = ctx.createRadialGradient(X(e.x), Y(e.y), SC(rr * 0.15), X(e.x), Y(e.y), SC(rr));
      g2.addColorStop(0, 'rgba(255,240,180,' + (1 - p) + ')'); g2.addColorStop(0.5, 'rgba(255,150,50,' + (1 - p) * 0.9 + ')'); g2.addColorStop(1, 'rgba(255,90,40,0)');
      ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(X(e.x), Y(e.y), SC(rr), 0, 7); ctx.fill();
      ctx.globalAlpha = (1 - p) * 0.8; ctx.strokeStyle = '#fff'; ctx.lineWidth = SC(0.9); ctx.beginPath(); ctx.arc(X(e.x), Y(e.y), SC(rr), 0, 7); ctx.stroke();
    } else if (e.kind === 'ring') {
      ctx.globalAlpha = 1 - p; ctx.strokeStyle = e.col; ctx.lineWidth = SC(1); ctx.beginPath(); ctx.arc(X(e.x), Y(e.y), SC(e.r * (0.3 + p)), 0, 7); ctx.stroke();
    } else if (e.kind === 'spark') {
      // звёздочка-удар: короткие лучи + ядро
      const n = 6, rr = e.r || 3.2, sd = e.seed || 1;
      ctx.globalAlpha = 1 - p; ctx.strokeStyle = e.col; ctx.lineWidth = SC(0.7); ctx.lineCap = 'round';
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + sd;
        const r0 = (0.3 + p * 0.6) * 2.4, r1 = (0.8 + p * 1.1) * 2.4;
        ctx.beginPath(); ctx.moveTo(X(e.x) + Math.cos(a) * SC(r0), Y(e.y) + Math.sin(a) * SC(r0)); ctx.lineTo(X(e.x) + Math.cos(a) * SC(r1), Y(e.y) + Math.sin(a) * SC(r1)); ctx.stroke();
      }
      ctx.globalAlpha = (1 - p) * 0.9; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(X(e.x), Y(e.y), SC(1.1 * (1 - p * 0.6)), 0, 7); ctx.fill();
    } else if (e.kind === 'poof') {
      // гибель: облачко + разлетающиеся частицы цвета юнита
      ctx.globalAlpha = (1 - p) * 0.55; ctx.fillStyle = '#d9d9d9';
      ctx.beginPath(); ctx.arc(X(e.x), Y(e.y), SC((e.r || 3) * (0.5 + p * 1.1)), 0, 7); ctx.fill();
      const sd = e.seed || 1;
      ctx.globalAlpha = 1 - p; ctx.fillStyle = e.col;
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 + sd, d = p * (e.r || 3) * 1.6;
        ctx.beginPath(); ctx.arc(X(e.x) + Math.cos(a) * SC(d), Y(e.y) + Math.sin(a) * SC(d) - SC(p * 1.5), SC(0.9 * (1 - p)), 0, 7); ctx.fill();
      }
    } else if (e.kind === 'shot') {
      const x = e.x0 + (e.x - e.x0) * p, y = e.y0 + (e.y - e.y0) * p;
      ctx.globalAlpha = 1 - p * 0.4; ctx.strokeStyle = e.col; ctx.lineWidth = SC(0.9); ctx.lineCap = 'round';
      const xb = e.x0 + (e.x - e.x0) * Math.max(0, p - 0.18), yb = e.y0 + (e.y - e.y0) * Math.max(0, p - 0.18);
      ctx.beginPath(); ctx.moveTo(X(xb), Y(yb)); ctx.lineTo(X(x), Y(y)); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(X(x), Y(y), SC(0.8), 0, 7); ctx.fill();
    } else if (e.kind === 'rocket') {
      const x = e.x0 + (e.x - e.x0) * p, y = e.y0 + (e.y - e.y0) * p;
      const ang = Math.atan2(e.y - e.y0, e.x - e.x0);
      // хвост-дым
      for (let i = 1; i <= 4; i++) {
        const q = Math.max(0, p - i * 0.07);
        ctx.globalAlpha = (1 - p) * (0.5 - i * 0.08);
        ctx.fillStyle = i < 2 ? '#FFD23F' : '#cfcfcf';
        ctx.beginPath(); ctx.arc(X(e.x0 + (e.x - e.x0) * q), Y(e.y0 + (e.y - e.y0) * q), SC(1.4 - i * 0.2), 0, 7); ctx.fill();
      }
      // корпус ракеты
      ctx.globalAlpha = 1; ctx.save(); ctx.translate(X(x), Y(y)); ctx.rotate(ang);
      ctx.fillStyle = '#E5E7EB'; roundRect(ctx, -SC(2.2), -SC(0.9), SC(4.4), SC(1.8), SC(0.8)); ctx.fill();
      ctx.fillStyle = '#E04B3C'; ctx.beginPath(); ctx.moveTo(SC(2.2), 0); ctx.lineTo(SC(1), -SC(0.9)); ctx.lineTo(SC(1), SC(0.9)); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#FFB020'; ctx.beginPath(); ctx.moveTo(-SC(2.2), 0); ctx.lineTo(-SC(3.4), -SC(0.7)); ctx.lineTo(-SC(3.4), SC(0.7)); ctx.closePath(); ctx.fill();
      ctx.restore();
    } else if (e.kind === 'dmgnum') {
      const oy = (e.dir || -1) * (3 + p * 7);
      ctx.globalAlpha = 1 - p * p; ctx.textAlign = 'center'; ctx.font = `800 ${Math.max(10, SC(4.2))}px system-ui`;
      ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillText('−' + e.val, X(e.x) + 1, Y(e.y + oy) + 1);
      ctx.fillStyle = '#FF6B5A'; ctx.fillText('−' + e.val, X(e.x), Y(e.y + oy));
    } else if (e.kind === 'blast') {
      ctx.globalAlpha = (1 - p) * 0.9; const rr = e.r * p;
      const g2 = ctx.createRadialGradient(X(e.x), Y(e.y), SC(rr * 0.2), X(e.x), Y(e.y), SC(rr));
      g2.addColorStop(0, 'rgba(255,220,120,.5)'); g2.addColorStop(0.7, 'rgba(255,69,58,.35)'); g2.addColorStop(1, 'rgba(255,69,58,0)');
      ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(X(e.x), Y(e.y), SC(rr), 0, 7); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = SC(1.4); ctx.globalAlpha = (1 - p); ctx.beginPath(); ctx.arc(X(e.x), Y(e.y), SC(rr), 0, 7); ctx.stroke();
    }
    ctx.restore();
  }

  function drawAim(ctx, X, Y, SC, x, y, r, col) {
    ctx.save();
    ctx.fillStyle = col + ''; ctx.globalAlpha = 0.15; ctx.beginPath(); ctx.arc(X(x), Y(y), SC(r), 0, 7); ctx.fill();
    ctx.globalAlpha = 0.9; ctx.strokeStyle = col; ctx.lineWidth = SC(0.8); ctx.setLineDash([SC(2), SC(1.5)]); ctx.beginPath(); ctx.arc(X(x), Y(y), SC(r), 0, 7); ctx.stroke();
    ctx.restore();
  }

  function roundRect(ctx, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function shade(hex, amt) {
    const m = /^#?([0-9a-f]{6})$/i.exec(hex); if (!m) return hex; let n = parseInt(m[1], 16);
    let r = (n >> 16) + amt, g = ((n >> 8) & 255) + amt, b = (n & 255) + amt;
    r = clamp(r, 0, 255); g = clamp(g, 0, 255); b = clamp(b, 0, 255);
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  /* ---------- HUD ---------- */
  function hudSync() {
    const q = id => document.getElementById(id); if (!q('ar-gold')) return;
    const p = G.res.p;
    q('ar-gold').textContent = nf(p.gold);
    const net = Math.round(p._net || G.B.baseIncome);
    q('ar-goldrate').textContent = (net >= 0 ? '+' : '') + net + '/с';
    q('ar-wood').textContent = nf(p.wood);
    q('ar-woodrate').textContent = '+' + Math.round(p._wood || 0) + '/с';
    const left = Math.max(0, G.B.matchCap - G.time);
    const mm = Math.floor(left / 60), ss = Math.floor(left % 60);
    const t = q('ar-timer'); t.textContent = mm + ':' + (ss < 10 ? '0' + ss : ss); t.classList.toggle('low', left < 60);
  }

  /* =====================================================================
     ЭКРАН РЕЗУЛЬТАТА
     ===================================================================== */
  function endMatch(g, result) {
    if (g.over) return;
    g.over = true; g.result = result;
    if (result === 'win') g.coinsAward = g.diff.reward;
    else if (result === 'draw') g.coinsAward = Math.floor(g.diff.reward / 2);
    else g.coinsAward = 0;
  }

  function showResult() {
    if (!G || !G._awarded) {
      if (G) { G._awarded = true; if (G.coinsAward > 0) { _addCoins(G.coinsAward); } _mark('p'); }
    }
    const res = G.result;
    const title = res === 'win' ? 'Победа!' : res === 'lose' ? 'Поражение' : 'Ничья';
    const mm = Math.floor(G.time / 60), ss = Math.floor(G.time % 60);
    const pPct = Math.round(G.castle.p.hp / G.castle.p.max * 100), ePct = Math.round(G.castle.e.hp / G.castle.e.max * 100);
    const diffId = G.diff.id, raceId = G.race.p.id;
    sheet(`<div class="ar-res-ic ${res}">${_icon(res === 'win' ? 'trophy' : res === 'draw' ? 'shield' : 'flag', 46)}</div>
      <div class="ar-res-t">${title}</div>
      <div class="ar-res-sub">Длительность ${mm}:${ss < 10 ? '0' + ss : ss} · Сложность: ${esc(G.diff.name)}</div>
      <div class="ar-res-hp"><span>Ваш замок<br><b>${pPct}%</b></span><span>Замок врага<br><b>${ePct}%</b></span></div>
      ${G.coinsAward > 0 ? `<div class="ar-reward">${coinSvg('#FFD23F', 22)} +${G.coinsAward}</div>` : `<div class="ar-res-sub">Монеты только за победу</div>`}
      <div class="ar-drow"><button class="ar-dbtn" data-r="menu">В меню</button><button class="ar-dbtn primary" data-r="again">Ещё раз</button></div>`, sh => {
      sh.querySelector('[data-r="menu"]').onclick = () => { closeSheet(); stopMatch(); showMenu(); };
      sh.querySelector('[data-r="again"]').onclick = () => { closeSheet(); startMatch(raceId, diffId); };
    });
    _snd(res === 'win' ? 'win' : 'lose');
  }

  /* =====================================================================
     ГЛАВНОЕ МЕНЮ
     ===================================================================== */
  function showMenu() {
    const d = D(); if (!d) { _toast('Арена', 'Данные не загружены'); return; }
    const a = store();
    const race = d.RACES[a.sel] || d.RACES[d.DEFAULT_RACE];
    const el = ensureHost(); el.className = 'ar-on';
    const diffBtns = d.DIFF_ORDER.map(k => { const df = d.DIFFICULTY[k]; return `<button class="ar-diff${a.diff === k ? ' on' : ''}" data-diff="${k}"><b>${esc(df.name)}</b><small>${coinSvg('#FFD23F', 12)}${df.reward}</small></button>`; }).join('');
    const coll = d.COLLECTION.map(c => `<button class="ar-coll${c.locked ? ' lock' : ''}${a.sel === c.id ? ' on' : ''}" data-coll="${c.id}" ${c.locked ? 'data-locked="1"' : ''}>
      <span class="ar-coll-ic" style="--c:${c.color}">${c.locked ? _icon('lock', 18) : _icon('castle', 18)}</span>
      <span>${esc(c.name)}</span></button>`).join('');
    const unlockedN = d.COLLECTION.filter(c => !c.locked).length;
    el.innerHTML = `
<div class="ar-menu">
  <div class="ar-m-top">
    <button class="ar-x" data-arm="quit" aria-label="Закрыть">${_icon('back', 20)}</button>
    <div class="ar-m-title">Арена рас</div>
    <div class="ar-m-coins">${_COIN()}<b>${nf(coins())}</b></div>
  </div>
  <div class="ar-preview" style="--rc:${race.palette.main};--rd:${race.palette.dark}">
    <div class="ar-pv-name">${esc(race.name)}</div>
    <div class="ar-pv-sub">${esc(race.tagline)}</div>
    <div class="ar-pv-stage">${previewSVG(race)}</div>
    <button class="ar-m-change" data-arm="change">${_icon('swap', 16)} Сменить расу</button>
  </div>
  <div class="ar-m-label">Сложность бота</div>
  <div class="ar-diffs">${diffBtns}</div>
  <button class="ar-play" data-arm="play">${swordsSvg(26)}<span class="ar-play-t">Играть<small>против бота</small></span></button>
  <div class="ar-m-label">Коллекция рас <span class="ar-coll-n">${unlockedN}/10</span></div>
  <div class="ar-colls">${coll}</div>
  <button class="ar-case" data-arm="case">${_icon('gift', 18)} Кейс · 500 монет</button>
</div>`;
    bindMenu(el);
  }

  function bindMenu(el) {
    el.addEventListener('click', e => {
      const t = e.target.closest('[data-arm],[data-diff],[data-coll]');
      if (!t) return;
      const a = store();
      if (t.dataset.arm === 'quit') { _snd('tap'); closeAll(); }
      else if (t.dataset.arm === 'change') { _snd('tap'); cycleRace(); }
      else if (t.dataset.arm === 'play') { _snd('tap'); startMatch(a.sel, a.diff); }
      else if (t.dataset.arm === 'case') { _snd('tap'); _toast('Кейс', 'Гача-кейсы появятся в следующем обновлении'); }
      else if (t.dataset.diff) { _snd('tap'); a.diff = t.dataset.diff; _mark('p'); showMenu(); }
      else if (t.dataset.coll) {
        if (t.dataset.locked) { _toast('Заблокировано', 'Эта раса откроется позже'); _snd('wrong'); return; }
        _snd('tap'); a.sel = t.dataset.coll; _mark('p'); showMenu();
      }
    });
  }
  function cycleRace() {
    const d = D(); const a = store();
    const un = d.COLLECTION.filter(c => !c.locked).map(c => c.id);
    const i = un.indexOf(a.sel); a.sel = un[(i + 1) % un.length]; _mark('p'); showMenu();
  }

  function previewSVG(race) {
    const p = race.palette, body = race.castleColor || '#8A8A92', acc = p.main, dark = race.id === 'undead';
    const units = race.buildOrder.filter(id => race.buildings[id].kind === 'unit').slice(0, 4).map(id => race.buildings[id].unit);
    const fig = (x, u) => {
      const c = u.color, robo = u.sprite === 'robot';
      const comb = u.sprite === 'chicken' ? `<path d="M${x - 3} 73 q1.5 -4 3 -1 q1.5 -3 3 1 z" fill="#E5423B"/><path d="M${x + 3} 77 l4 1 l-4 1 z" fill="#F2A33A"/>` : '';
      const hat = u.sprite === 'witch' ? `<path d="M${x - 6} 72 l12 0 l-4 -12 z" fill="${shade(c, -16)}"/>` : '';
      return `<g>
        <ellipse cx="${x}" cy="93" rx="8" ry="2.6" fill="rgba(0,0,0,.18)"/>
        <ellipse cx="${x}" cy="85" rx="7" ry="8" fill="${c}" stroke="rgba(0,0,0,.28)" stroke-width="1.2"/>
        <circle cx="${x}" cy="75" r="5.4" fill="${robo ? '#C7D0DA' : c}" stroke="rgba(0,0,0,.28)" stroke-width="1.2"/>
        <circle cx="${x - 2}" cy="74.5" r="1.3" fill="#1b2026"/><circle cx="${x + 2}" cy="74.5" r="1.3" fill="#1b2026"/>
        ${comb}${hat}
      </g>`;
    };
    let figs = ''; const xs = [50, 82, 118, 150]; units.forEach((u, i) => { if (xs[i] != null) figs += fig(xs[i], u); });
    return `<svg viewBox="0 0 200 118" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
      <defs><radialGradient id="pvgrass" cx="50%" cy="38%" r="72%"><stop offset="0%" stop-color="#8FCB45"/><stop offset="100%" stop-color="#69A52B"/></radialGradient></defs>
      <ellipse cx="100" cy="98" rx="94" ry="19" fill="url(#pvgrass)"/>
      <ellipse cx="100" cy="60" rx="46" ry="7" fill="rgba(0,0,0,.18)"/>
      <rect x="60" y="24" width="12" height="34" rx="2" fill="${shade(body, -12)}"/><rect x="128" y="24" width="12" height="34" rx="2" fill="${shade(body, -12)}"/>
      <path d="M60 25 l6 -10 l6 10 z" fill="${acc}"/><path d="M128 25 l6 -10 l6 10 z" fill="${acc}"/>
      <rect x="74" y="20" width="52" height="38" rx="3" fill="${body}"/>
      <rect x="76" y="14" width="8" height="7" fill="${shade(body, -16)}"/><rect x="90" y="14" width="8" height="7" fill="${shade(body, -16)}"/><rect x="102" y="14" width="8" height="7" fill="${shade(body, -16)}"/><rect x="116" y="14" width="8" height="7" fill="${shade(body, -16)}"/>
      <rect x="92" y="38" width="16" height="20" rx="2" fill="${shade(body, -32)}"/><rect x="95" y="41" width="10" height="17" rx="2" fill="${acc}"/>
      <line x1="100" y1="14" x2="100" y2="4" stroke="#8a7d66" stroke-width="1.4"/><path d="M100 4 l9 3 l-9 3 z" fill="${acc}"/>
      <circle cx="100" cy="30" r="4.4" fill="${dark ? '#EDE9DB' : '#FFD60A'}"/>${dark ? `<circle cx="98.3" cy="29.5" r="1" fill="#262626"/><circle cx="101.7" cy="29.5" r="1" fill="#262626"/>` : `<circle cx="100" cy="30" r="1.8" fill="${shade(acc, -20)}"/>`}
      ${figs}
    </svg>`;
  }

  /* ---------- маленькие SVG для HUD (без эмодзи) ---------- */
  function coinSvg(fill, s) { s = s || 16; return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" class="ic"><circle cx="12" cy="12" r="10" fill="${fill || '#FFD23F'}"/><circle cx="12" cy="12" r="7" fill="none" stroke="rgba(0,0,0,.25)" stroke-width="1.5"/></svg>`; }
  function woodSvg(s) { s = s || 16; return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" class="ic"><rect x="4" y="9" width="16" height="6" rx="3" fill="#A9784B"/><rect x="4" y="9" width="16" height="2" fill="#C89A68"/><circle cx="7" cy="12" r="1.4" fill="#7A5230"/></svg>`; }
  function swordsSvg(s) { s = s || 24; return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" class="ic" fill="none" stroke="#fff" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 4.5 14 15"/><path d="M20.5 4.5 10 15"/><path d="M12 13.5 8.5 17l-1.5-1.5L10.5 12"/><path d="M12 13.5 15.5 17l1.5-1.5L13.5 12"/><path d="M5.5 18.5 8 16M18.5 18.5 16 16"/></svg>`; }

  /* =====================================================================
     ВХОД + СТИЛИ + ТЕСТ-ХУК
     ===================================================================== */
  function open() {
    if (!D()) { _toast('Арена', 'Данные игры не загружены'); return; }
    ensureHost(); closeAll(); ensureHost();
    host.className = 'ar-on';
    showMenu();
  }

  addStyle(`
#arenagame{position:fixed;inset:0;z-index:96;display:none}
#arenagame.ar-on{display:block}
#arenagame *{box-sizing:border-box}
.ar-match,.ar-menu{position:absolute;inset:0;display:flex;flex-direction:column;background:var(--bg,#0b0f14);color:#fff;font-family:var(--display,system-ui);padding-top:env(safe-area-inset-top,0px)}
.ar-menu{overflow-y:auto;padding-bottom:calc(20px + env(safe-area-inset-bottom,0px))}
.ar-x{flex:none;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:rgba(127,127,127,.2);color:#fff;border:0}

.ar-hud{flex:none;display:flex;align-items:center;gap:8px;padding:7px 10px}
.ar-res{flex:1;display:flex;gap:8px;justify-content:center}
.ar-chip{display:inline-flex;align-items:center;gap:4px;background:rgba(0,0,0,.4);border:1px solid rgba(255,255,255,.12);padding:4px 9px;border-radius:12px;font-weight:800;font-size:14px}
.ar-chip i{font-size:10px;font-weight:700;opacity:.75;margin-left:1px}
.ar-gold i{color:#FFD23F}.ar-wood i{color:#C89A68}
.ar-timer{flex:none;font:800 16px var(--display);min-width:46px;text-align:right}
.ar-timer.low{color:#FF453A;animation:ar-pulse 1s infinite}
@keyframes ar-pulse{50%{opacity:.5}}

.ar-field{position:relative;flex:1;overflow:hidden;touch-action:none}
.ar-canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.ar-ctx{position:absolute;left:10px;right:10px;bottom:8px;display:none;align-items:center;justify-content:center;gap:8px;background:rgba(10,12,18,.82);border:1px solid rgba(255,214,10,.4);color:#fff;padding:8px 12px;border-radius:12px;font-size:13px;text-align:center}
.ar-ctx.show{display:flex}
.ar-ctx b{color:#FFD60A}
.ar-ctx button{background:rgba(255,255,255,.14);border:0;color:#fff;padding:5px 10px;border-radius:9px;font-weight:700;font-size:12px}

.ar-bottom{flex:none;display:flex;gap:8px;padding:9px 10px calc(9px + env(safe-area-inset-bottom,0px));background:var(--surface,#141820);border-top:1px solid rgba(255,255,255,.08)}
.ar-act{flex:1;display:flex;flex-direction:column;align-items:center;gap:2px;padding:9px 4px;border-radius:14px;background:var(--surface-2,#222a35);color:#fff;border:0;font-weight:700;font-size:12px}
.ar-act:active{transform:scale(.96)}
.ar-blast{background:#8a1f1a;color:#ffd7d2}
.ar-blast.used{background:rgba(127,127,127,.2);color:rgba(255,255,255,.4)}

/* листы */
.ar-sheet{position:absolute;inset:0;z-index:20;display:flex;align-items:flex-end;justify-content:center}
.ar-sh-scrim{position:absolute;inset:0;background:rgba(0,0,0,.5);opacity:0;transition:opacity .22s}
.ar-sheet.in .ar-sh-scrim{opacity:1}
.ar-sh-card{position:relative;width:min(520px,100%);max-height:84vh;overflow-y:auto;background:var(--surface,#161b24);color:#fff;border-radius:22px 22px 0 0;padding:16px 16px calc(18px + env(safe-area-inset-bottom,0px));transform:translateY(100%);transition:transform .28s cubic-bezier(.2,.9,.25,1);box-shadow:0 -12px 40px rgba(0,0,0,.5)}
.ar-sheet.in .ar-sh-card{transform:translateY(0)}
.ar-sh-h{display:flex;align-items:center;gap:8px;font:800 19px var(--display);margin-bottom:12px}
.ar-bgrp{font:700 12px var(--display);text-transform:uppercase;letter-spacing:.5px;color:#8b93a0;margin:12px 2px 6px}
.ar-blist{display:flex;flex-direction:column;gap:8px}
.ar-bcard,.ar-acard{display:flex;align-items:center;gap:11px;text-align:left;background:var(--surface-2,#222a35);border:1px solid rgba(255,255,255,.07);border-radius:15px;padding:10px;color:#fff}
.ar-bcard:active,.ar-acard:active{transform:scale(.98)}
.ar-bcard.dim,.ar-acard.dim{opacity:.5}
.ar-bic{flex:none;width:40px;height:40px;border-radius:11px;display:grid;place-items:center;color:#fff;background:var(--c,#555)}
.ar-bmain{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.ar-bmain b{font-size:15px}
.ar-bmain small{font-size:11.5px;color:#9aa3b0;line-height:1.25}
.ar-btags{display:flex;flex-wrap:wrap;gap:4px;margin-top:3px}
.ar-btags .tag{font-size:10px;font-weight:700;background:rgba(255,255,255,.08);padding:2px 6px;border-radius:7px;color:#c3cad4}
.ar-btags .tag.gold{background:rgba(255,210,63,.16);color:#FFD23F}
.ar-bcost{flex:none;text-align:right;font-weight:800;font-size:13px;color:#FFD23F;line-height:1.5}
.ar-bcost .ic{vertical-align:-2px}

.ar-dstats{display:flex;flex-direction:column;gap:6px;margin-bottom:12px}
.ar-dl{display:flex;justify-content:space-between;font-size:14px;background:rgba(255,255,255,.04);padding:8px 11px;border-radius:10px}
.ar-dl b{font-weight:800}.ar-dl i{color:#30D158;font-style:normal;font-weight:800}
.ar-dnote{font-size:13px;color:#FFD60A;text-align:center;margin-bottom:10px}
.ar-drow{display:flex;gap:8px;margin-bottom:8px}
.ar-dbtn{flex:1;display:flex;align-items:center;justify-content:center;gap:5px;min-height:48px;border-radius:13px;background:var(--surface-2,#222a35);color:#fff;font-weight:700;font-size:14px;border:0}
.ar-dbtn:active{transform:scale(.98)}
.ar-dbtn.primary{background:var(--accent,#2E6BE6)}
.ar-dbtn.danger{background:#7a241f;color:#ffd7d2;width:100%}
.ar-dbtn.dim{opacity:.5}

.ar-res-ic{display:grid;place-items:center;margin:4px 0 2px;color:#FFD23F}
.ar-res-ic.lose{color:#8b93a0}.ar-res-ic.draw{color:#9aa3b0}
.ar-res-t{font:900 26px var(--display);text-align:center}
.ar-res-sub{font-size:13px;color:#9aa3b0;text-align:center;margin:4px 0 12px}
.ar-res-hp{display:flex;gap:10px;margin-bottom:12px}
.ar-res-hp span{flex:1;text-align:center;background:rgba(255,255,255,.05);border-radius:12px;padding:10px;font-size:12px;color:#9aa3b0}
.ar-res-hp b{display:block;font-size:22px;color:#fff;margin-top:3px}
.ar-reward{display:flex;align-items:center;justify-content:center;gap:7px;font:900 26px var(--display);color:#FFD23F;margin-bottom:12px}

/* меню */
.ar-m-top{flex:none;display:flex;align-items:center;gap:10px;padding:8px 12px}
.ar-m-title{flex:1;text-align:center;font:800 18px var(--display)}
.ar-m-coins{display:flex;align-items:center;gap:5px;font-weight:800;font-size:15px}
.ar-m-coins .coin,.ar-m-coins svg{width:20px;height:20px}
.ar-preview{margin:6px 12px 0;border-radius:20px;padding:14px;background:linear-gradient(160deg,var(--rc,#357),var(--rd,#123));position:relative;overflow:hidden}
.ar-pv-name{font:900 22px var(--display)}
.ar-pv-sub{font-size:12.5px;opacity:.8;margin-bottom:6px}
.ar-pv-stage{height:140px}
.ar-m-change{margin-top:6px;display:inline-flex;align-items:center;gap:6px;background:rgba(0,0,0,.3);border:1px solid rgba(255,255,255,.2);color:#fff;padding:7px 13px;border-radius:11px;font-weight:700;font-size:13px}
.ar-m-label{display:flex;align-items:center;justify-content:space-between;font:700 12px var(--display);text-transform:uppercase;letter-spacing:.5px;color:#8b93a0;margin:16px 14px 7px}
.ar-coll-n{color:#FFD23F;font-size:12px}
.ar-diffs{display:grid;grid-template-columns:repeat(4,1fr);gap:7px;padding:0 12px}
.ar-diff{display:flex;flex-direction:column;align-items:center;gap:2px;padding:9px 3px;border-radius:13px;background:var(--surface-2,#222a35);color:#fff;border:2px solid transparent;font-size:12px}
.ar-diff b{font-size:12px}.ar-diff small{display:flex;align-items:center;gap:2px;font-size:10px;color:#FFD23F}
.ar-diff.on{border-color:var(--accent,#2E6BE6);background:rgba(46,107,230,.2)}
.ar-play{margin:16px 12px 0;display:flex;align-items:center;justify-content:center;gap:8px;min-height:56px;border-radius:16px;background:var(--accent,#2E6BE6);color:#fff;font:800 17px var(--display);border:0}
.ar-play:active{transform:scale(.98)}
.ar-colls{display:grid;grid-template-columns:repeat(2,1fr);gap:7px;padding:0 12px}
.ar-coll{display:flex;align-items:center;gap:8px;padding:9px;border-radius:13px;background:var(--surface-2,#222a35);color:#fff;border:2px solid transparent;font-size:13px;font-weight:700}
.ar-coll.on{border-color:var(--accent,#2E6BE6)}
.ar-coll.lock{opacity:.45}
.ar-coll-ic{flex:none;width:30px;height:30px;border-radius:9px;display:grid;place-items:center;background:var(--c,#555);color:#fff}
.ar-case{margin:14px 12px 0;display:flex;align-items:center;justify-content:center;gap:7px;min-height:46px;border-radius:13px;background:var(--surface-2,#222a35);color:#FFD23F;font-weight:700;font-size:14px;border:1px solid rgba(255,210,63,.3)}
`);

  /* ---------- «чанки»-глянец кнопок (вид как в референсе) ---------- */
  addStyle(`
.ar-play{background:linear-gradient(180deg,#4A93FF,#2E6BE6);border-radius:18px;font-size:19px;gap:12px;text-shadow:0 1px 2px rgba(0,0,0,.28);box-shadow:inset 0 2px 0 rgba(255,255,255,.4),0 5px 0 #1E4FB0,0 9px 14px rgba(0,0,0,.35)}
.ar-play:active{transform:translateY(4px);box-shadow:inset 0 2px 0 rgba(255,255,255,.4),0 1px 0 #1E4FB0,0 3px 8px rgba(0,0,0,.3)}
.ar-play svg{filter:drop-shadow(0 1px 1px rgba(0,0,0,.3))}
.ar-play-t{display:flex;flex-direction:column;align-items:flex-start;line-height:1.02;font:900 21px var(--display)}
.ar-play-t small{font-size:12px;font-weight:700;opacity:.92;letter-spacing:.2px}
.ar-diff{box-shadow:inset 0 1px 0 rgba(255,255,255,.08),0 3px 0 rgba(0,0,0,.35);border-radius:14px}
.ar-diff:active{transform:translateY(2px)}
.ar-diff.on{background:linear-gradient(180deg,#4A93FF,#2E6BE6);border-color:transparent;box-shadow:inset 0 1px 0 rgba(255,255,255,.4),0 3px 0 #1E4FB0}
.ar-diff.on b,.ar-diff.on small{color:#fff}
.ar-case{background:linear-gradient(180deg,#FFCE4D,#F0A92E);color:#5a3a00;font-weight:800;border:0;box-shadow:inset 0 2px 0 rgba(255,255,255,.55),0 4px 0 #C87E1E,0 7px 12px rgba(0,0,0,.3)}
.ar-case:active{transform:translateY(3px);box-shadow:inset 0 2px 0 rgba(255,255,255,.55),0 1px 0 #C87E1E}
.ar-coll{box-shadow:inset 0 1px 0 rgba(255,255,255,.06),0 3px 0 rgba(0,0,0,.3);border-radius:14px}
.ar-coll.on{background:linear-gradient(180deg,#2f3b4d,#283240);box-shadow:inset 0 1px 0 rgba(255,255,255,.3),0 3px 0 #1E4FB0}
.ar-preview{box-shadow:inset 0 2px 0 rgba(255,255,255,.22),0 7px 18px rgba(0,0,0,.4)}
.ar-m-change{box-shadow:0 3px 0 rgba(0,0,0,.3)}
.ar-m-change:active{transform:translateY(2px)}
/* нижние кнопки матча — цветные, объёмные */
.ar-act{border-radius:16px;box-shadow:inset 0 2px 0 rgba(255,255,255,.18),0 4px 0 rgba(0,0,0,.42)}
.ar-act:active{transform:translateY(3px);box-shadow:inset 0 2px 0 rgba(255,255,255,.18),0 1px 0 rgba(0,0,0,.42)}
.ar-build{background:linear-gradient(180deg,#FFC84E,#F0A32E);color:#5a3a00;box-shadow:inset 0 2px 0 rgba(255,255,255,.5),0 4px 0 #C87E1E}
.ar-build:active{box-shadow:inset 0 2px 0 rgba(255,255,255,.5),0 1px 0 #C87E1E}
.ar-abil{background:linear-gradient(180deg,#4A93FF,#2E6BE6);color:#fff;box-shadow:inset 0 2px 0 rgba(255,255,255,.35),0 4px 0 #1E4FB0}
.ar-abil:active{box-shadow:inset 0 2px 0 rgba(255,255,255,.35),0 1px 0 #1E4FB0}
.ar-blast{background:linear-gradient(180deg,#FF5B52,#E5423B);color:#fff;box-shadow:inset 0 2px 0 rgba(255,255,255,.3),0 4px 0 #B32820}
.ar-blast:active{box-shadow:inset 0 2px 0 rgba(255,255,255,.3),0 1px 0 #B32820}
.ar-blast.used{background:rgba(127,127,127,.3);color:rgba(255,255,255,.5);box-shadow:none}
/* карточки стройки/способностей — лёгкий объём */
.ar-bcard,.ar-acard{box-shadow:inset 0 1px 0 rgba(255,255,255,.06),0 2px 0 rgba(0,0,0,.25)}
.ar-dbtn.primary{box-shadow:inset 0 2px 0 rgba(255,255,255,.35),0 4px 0 #1E4FB0}
.ar-dbtn.primary:active{transform:translateY(3px);box-shadow:inset 0 2px 0 rgba(255,255,255,.35),0 1px 0 #1E4FB0}
`);

  /* публичное API */
  window.Arena = { open };

  /* ---------- debug / тест-хук (инертен в проде) ---------- */
  window.__ARENA_TEST = {
    config: () => D(),
    makeGame, step,
    createBuilding, startUpgrade, demolish, castAbility, doBlast, spawnUnit,
    /* headless: прогнать матч и вернуть исход (проверка логики боя/экономики) */
    simulate(opts) {
      opts = opts || {};
      RUN++;
      const g = makeGame(opts.race || 'mech', opts.diff || 'medium', opts.botRace);
      g.run = RUN;
      // стартовая застройка обеих сторон (без словесного замка)
      const seed = (side, ids) => { const free = g.slots.filter(s => s.side === side && !s.b); ids.forEach((id, i) => { if (free[i]) { g.res[side].gold += 1000; createBuilding(g, side, free[i].id, id); } }); };
      seed('p', opts.pBuild || ['coop', 'stable', 'barracks', 'lumber']);
      seed('e', opts.eBuild || g.race.e.buildOrder.filter(id => g.race.e.buildings[id].kind === 'unit').slice(0, 3));
      const dur = opts.seconds || 240, dt = opts.dt || 0.1;
      // активный игрок (для честной оценки баланса): периодически строит/улучшает сторону 'p'
      const pAI = opts.pAI, pEvery = opts.pDecision || 1.6; let pClock = 0;
      const playerTurn = () => {
        const r = g.res.p, defs = g.race.p.buildings, order = g.race.p.buildOrder;
        const combat = order.filter(id => defs[id] && defs[id].kind === 'unit');
        if (!countKind(g, 'p', 'lumber') && defs.lumber && r.gold >= defs.lumber.cost.gold + 30 && sideCount(g, 'p') < g.B.maxBuildings) { if (botBuild && createBuilding(g, 'p', (g.slots.find(s => s.side === 'p' && !s.b) || {}).id, 'lumber')) return; }
        let acted = 0;
        while (sideCount(g, 'p') < g.B.maxBuildings && acted < 2) {
          const afford = combat.filter(id => { const d = defs[id]; return r.gold >= d.cost.gold && r.wood >= (d.cost.wood || 0); });
          if (!afford.length) break;
          afford.sort((a, b) => countKind(g, 'p', a) - countKind(g, 'p', b));
          const slot = g.slots.find(s => s.side === 'p' && !s.b); if (!slot) break;
          if (!createBuilding(g, 'p', slot.id, afford[0])) break; acted++;
        }
        if (!acted) { const up = g.buildings.filter(b => b.side === 'p' && !b.upgrading && b.level < 2 && r.gold >= b.def.levels[b.level + 1].up.cost); if (up.length) startUpgrade(g, up[0]); }
      };
      let steps = 0;
      while (!g.over && g.time < dur) { step(g, dt); if (pAI) { pClock += dt; if (pClock >= pEvery) { pClock = 0; playerTurn(); } } steps++; if (steps > 200000) break; }
      return {
        result: g.result || (g.time >= dur ? 'timeout' : 'running'),
        time: +g.time.toFixed(1),
        pHp: Math.round(g.castle.p.hp), eHp: Math.round(g.castle.e.hp),
        pUnits: g.units.filter(u => u.side === 'p' && !u.dead).length,
        eUnits: g.units.filter(u => u.side === 'e' && !u.dead).length,
        pGold: Math.round(g.res.p.gold), pWood: Math.round(g.res.p.wood),
        buildings: g.buildings.length, steps,
      };
    },
  };
})();

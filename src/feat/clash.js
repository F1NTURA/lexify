'use strict';
/* =====================================================================
   Lexify — «Клэш слов»: клэш-ройал-подобная линейная битва.
   ЭЛИКСИР добывается ТОЛЬКО правильными ответами на словесные вызовы
   (window.WordTask.ask), а не временем. Копишь эликсир → выставляешь
   отряды на двух линиях → уничтожаешь башню короля противника.

   Публичное API:  window.ClashGame = { open: function(){...} }
   Состояние (лучшие звёзды/уровень): S.ext.clash
   Все глобали приложения — через typeof-гварды.
   ===================================================================== */
(() => {
  /* ---------- безопасные обёртки над глобалями приложения ---------- */
  const _icon = (n, s) => { try { return (typeof icon === 'function') ? icon(n, s) : ''; } catch (e) { return ''; } };
  const _COIN = () => { try { return (typeof COIN !== 'undefined') ? COIN : '•'; } catch (e) { return '•'; } };
  const _toast = (h, m) => { try { if (typeof toast === 'function') toast(h, m); } catch (e) { /* */ } };
  const _snd = (n, x) => { try { if (typeof Snd !== 'undefined' && Snd && Snd.play) Snd.play(n, x); } catch (e) { /* */ } };
  const _vib = p => { try { if (typeof vib === 'function') vib(p); else if (navigator.vibrate) navigator.vibrate(p); } catch (e) { /* */ } };
  const _addCoins = n => { try { if (typeof addCoins === 'function') addCoins(n); } catch (e) { /* */ } };
  const _mark = p => { try { if (typeof mark === 'function') mark(p); } catch (e) { /* */ } };
  const S_ = () => { try { return (typeof S !== 'undefined') ? S : null; } catch (e) { return null; } };
  const mainLang = () => { const s = S_(); return (s && s.mainLang) || undefined; };
  const addStyle = css => { try { if (typeof window.addCSS === 'function') window.addCSS(css); else { const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); } } catch (e) { /* */ } };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rnd = n => Math.floor(Math.random() * n);
  const pick = a => a[rnd(a.length)];

  /* ---------- баланс ---------- */
  const MATCH = 150;            // длительность матча, сек
  const SUDDEN = 30;            // последние N сек — внезапная смерть (двойной урон)
  const ELIX_MAX = 10;
  const ELIX_START = 6;
  const ELIX_OK = 4;           // эликсир за верный ответ (копим)
  const ELIX_BAD = 3;          // штраф: сколько эликсира СНИМАЕТ неверный ответ
  const MAX_UNITS = 26;        // предохранитель по числу отрядов на сторону
  const LANES = [28, 72];      // центр линий, % по ширине

  // по уровням сложности: лёгкий, средний, сложный, очень сложный
  const LV_NAME = ['Лёгкий', 'Средний', 'Сложный', 'Очень сложный'];
  const E_RATE = [0.72, 0.98, 1.28, 1.65];   // эликсир бота в секунду — быстрый поток отрядов
  const E_MULT = [0.85, 1.00, 1.15, 1.32];   // множитель силы отрядов бота
  const BOT_INT = [1.05, 0.80, 0.58, 0.42];  // как часто бот принимает решение, сек — агрессивно
  const DEF_PROB = [0.45, 0.62, 0.78, 0.92]; // вероятность, что бот защищается, а не пушит
  const BURST_PROB = [0.25, 0.4, 0.55, 0.7]; // шанс выставить сразу две карты (волна давления)

  // отряды. speed — %/сек по высоте поля; range/радиусы — в % высоты.
  // Урон и HP подняты, башни ослаблены — пуш реально ломает башни.
  const UNIT = {
    swarm:  { name: 'Рой',      role: 'Быстрый', cost: 2, count: 3, hp: 52,  dmg: 24, iv: 0.65, speed: 15, range: 5,  sz: 24, ic: 'star',   col: '#30D158', targetsTowers: false },
    archer: { name: 'Лучница',  role: 'Стрелок', cost: 3, count: 1, hp: 96,  dmg: 34, iv: 0.85, speed: 10, range: 24, sz: 30, ic: 'target', col: '#BF5AF2', targetsTowers: false },
    knight: { name: 'Богатырь', role: 'Боец',    cost: 4, count: 1, hp: 360, dmg: 88, iv: 0.95, speed: 9,  range: 6,  sz: 38, ic: 'sword',  col: '#FF9F0A', targetsTowers: false },
    giant:  { name: 'Таран',    role: 'Танк',    cost: 5, count: 1, hp: 880, dmg: 120, iv: 1.0, speed: 6,  range: 7,  sz: 50, ic: 'shield', col: '#0A84FF', targetsTowers: true },
    bolt:   { name: 'Молния',   role: 'Удар',    cost: 3, count: 0, kind: 'spell', dmg: 170, towerDmg: 200, ic: 'bolt', col: '#FFD60A' },
  };
  const CARDS = ['swarm', 'archer', 'knight', 'giant', 'bolt'];

  // башни — ослаблены: HP ниже, стреляют реже и слабее, радиус короче.
  const T_LANE_HP = 260, T_KING_HP = 420;
  const T_SHOT = 26, T_IV = 1.05, T_RANGE = 18;
  const STRUCT_HALF = 6;       // «радиус» башни в % для сближения

  /* ---------- состояние матча ---------- */
  let G = null;
  let RUN = 0;                  // поколение матча — старые таймеры/кадры игнорируются
  let host = null;             // корневой оверлей

  const king = side => G.towers.find(t => t.side === side && t.kind === 'king');

  function makeTowers() {
    const t = [];
    const mk = (side, kind, lane, x, y, hp) => t.push({ side, kind, lane, x, y, hp, maxHp: hp, atk: Math.random() * T_IV, dead: false, el: null, hpEl: null });
    // враг сверху
    mk('e', 'king', -1, 50, 8, T_KING_HP);
    mk('e', 'lane', 0, LANES[0], 17, T_LANE_HP);
    mk('e', 'lane', 1, LANES[1], 17, T_LANE_HP);
    // игрок снизу
    mk('p', 'king', -1, 50, 92, T_KING_HP);
    mk('p', 'lane', 0, LANES[0], 83, T_LANE_HP);
    mk('p', 'lane', 1, LANES[1], 83, T_LANE_HP);
    return t;
  }

  function newGame(level) {
    RUN++;
    G = {
      run: RUN, level,
      time: MATCH, over: false, result: null, sudden: false,
      pElixir: ELIX_START, eElixir: ELIX_START,
      units: [], uid: 0,
      towers: makeTowers(),
      sel: null, busyAsk: false,
      downs: { p: 0, e: 0 },     // сколько башен потеряла сторона
      eRate: E_RATE[level], eMult: E_MULT[level], botNext: BOT_INT[level], botAcc: 0,
      raf: 0, last: 0,
    };
  }

  /* ---------- геометрия ---------- */
  let arena = null;
  const aw = () => (arena ? arena.clientWidth : 360);
  const ah = () => (arena ? arena.clientHeight : 560);
  const laneX = lane => LANES[lane] / 100 * aw();

  /* ---------- отряды ---------- */
  function unitArt(def, side) {
    const col = side === 'p' ? 'var(--accent)' : 'var(--red-ink)';
    return `<div class="cu-core" style="background:${col}">${_icon(def.ic, Math.round(def.sz * 0.52))}</div>`;
  }
  function spawnUnit(type, lane, side, y, idx, n) {
    if (G.units.filter(u => u.side === side && !u.dead).length >= MAX_UNITS) return;
    const def = UNIT[type];
    const mult = side === 'e' ? G.eMult : 1;
    const spread = (n > 1) ? ((idx - (n - 1) / 2) * 18) : ((Math.random() - 0.5) * 12);
    const u = {
      id: ++G.uid, type, side, lane, y,
      jit: spread,
      hp: Math.round(def.hp * (type === 'giant' ? 1 : mult)),
      maxHp: Math.round(def.hp * (type === 'giant' ? 1 : mult)),
      dmg: def.dmg * mult, iv: def.iv, speed: def.speed, range: def.range, sz: def.sz,
      targetsTowers: !!def.targetsTowers, atk: 0, dead: false, el: null, hpEl: null, coreEl: null,
    };
    const el = document.createElement('div');
    el.className = 'cu cu-' + side;
    el.style.setProperty('--sz', def.sz + 'px');
    el.innerHTML = `<div class="cu-hp"><i></i></div><div class="cu-body">${unitArt(def, side)}</div>`;
    arena.appendChild(el);
    u.el = el; u.hpEl = el.querySelector('.cu-hp i'); u.coreEl = el.querySelector('.cu-core');
    G.units.push(u);
    posUnit(u);
    return u;
  }
  function posUnit(u) {
    const x = laneX(u.lane) + u.jit;
    const y = u.y / 100 * ah();
    u.el.style.transform = `translate3d(${x}px,${y}px,0)`;
  }
  function hurtUnit(u, dmg) {
    if (u.dead) return;
    u.hp -= dmg;
    if (u.coreEl) { u.coreEl.classList.remove('hit'); void u.coreEl.offsetWidth; u.coreEl.classList.add('hit'); }
    if (u.hp <= 0) killUnit(u);
  }
  function killUnit(u) {
    if (u.dead) return;
    u.dead = true;
    if (u.el) { u.el.classList.add('cu-die'); const el = u.el; setTimeout(() => { if (el && el.parentNode) el.parentNode.removeChild(el); }, 260); }
  }

  /* ---------- башни ---------- */
  function hurtTower(t, dmg) {
    if (t.dead) return;
    t.hp -= (G.sudden ? dmg * 1.6 : dmg);
    if (t.el) { t.el.classList.remove('hit'); void t.el.offsetWidth; t.el.classList.add('hit'); }
    if (t.hp <= 0) {
      t.hp = 0; t.dead = true; G.downs[t.side]++;
      if (t.el) t.el.classList.add('ct-dead');
      _snd('hit'); _vib([20, 40, 20]);
      floatText(t.x, t.y, t.side === 'e' ? 'Башня пала!' : 'Башня потеряна', t.side === 'e' ? 'good' : 'bad');
    }
  }

  /* ---------- наведение ---------- */
  function laneStruct(side, lane) {
    const foe = side === 'p' ? 'e' : 'p';
    const lt = G.towers.find(t => t.side === foe && t.kind === 'lane' && t.lane === lane && !t.dead);
    if (lt) return lt;
    return G.towers.find(t => t.side === foe && t.kind === 'king' && !t.dead);
  }
  function acquire(u) {
    if (!u.targetsTowers) {
      let best = null, bd = 1e9;
      for (const o of G.units) {
        if (o.dead || o.side === u.side || o.lane !== u.lane) continue;
        const d = Math.abs(o.y - u.y);
        if (d < bd) { bd = d; best = o; }
      }
      if (best && bd <= u.range) return { kind: 'unit', obj: best, y: best.y };
    }
    const s = laneStruct(u.side, u.lane);
    if (s) return { kind: 'tower', obj: s, y: s.y };
    return null;
  }

  /* ---------- шаг симуляции ---------- */
  function step(dt) {
    // эликсир бота
    G.eElixir = Math.min(ELIX_MAX, G.eElixir + G.eRate * dt);
    botTick(dt);

    // отряды: наведение, движение, атака
    for (const u of G.units) {
      if (u.dead) continue;
      const tgt = acquire(u);
      if (!tgt) continue;
      const stopDist = tgt.kind === 'tower' ? (u.range + STRUCT_HALF * 0.8) : (u.range * 0.9);
      const dist = Math.abs(u.y - tgt.y);
      if (dist > stopDist) {
        const dir = tgt.y < u.y ? -1 : 1;
        const stepPx = Math.min(u.speed * dt, dist - stopDist);
        u.y = clamp(u.y + dir * stepPx, 3, 97);
        posUnit(u);
      } else {
        u.atk -= dt;
        if (u.atk <= 0) {
          u.atk = u.iv;
          const dmg = u.dmg * (G.sudden ? 1.6 : 1);
          if (tgt.kind === 'unit') { hurtUnit(tgt.obj, dmg); bump(u); }
          else { hurtTower(tgt.obj, dmg); bump(u); }
          _snd('tick');
        }
      }
    }

    // башни отстреливают ближайший вражеский отряд в радиусе
    for (const t of G.towers) {
      if (t.dead) continue;
      t.atk -= dt;
      if (t.atk > 0) continue;
      let best = null, bd = 1e9;
      for (const u of G.units) {
        if (u.dead || u.side === t.side) continue;
        const dy = Math.abs(u.y - t.y);
        const dx = Math.abs(LANES[u.lane] - t.x);
        if (dy <= T_RANGE && dx <= 48) { const d = dy + dx * 0.3; if (d < bd) { bd = d; best = u; } }
      }
      if (best) { t.atk = T_IV; hurtUnit(best, T_SHOT * (G.sudden ? 1.6 : 1)); shot(t, best); }
    }

    // чистим мёртвых из массива
    if (G.units.length > 40) G.units = G.units.filter(u => !u.dead);

    // башни HP
    for (const t of G.towers) if (t.hpEl) { const f = clamp(t.hp / t.maxHp, 0, 1); t.hpEl.style.transform = 'scaleX(' + f + ')'; }
    for (const u of G.units) if (!u.dead && u.hpEl) { const f = clamp(u.hp / u.maxHp, 0, 1); u.hpEl.style.transform = 'scaleX(' + f + ')'; }

    // победа/поражение
    const ek = king('e'), pk = king('p');
    if (ek.dead) return endGame('win');
    if (pk.dead) return endGame('lose');

    // время
    G.time -= dt;
    if (!G.sudden && G.time <= SUDDEN) { G.sudden = true; banner('Внезапная смерть!'); }
    updateHud();
    if (G.time <= 0) return timeUp();
  }

  function bump(u) { if (u.coreEl) { u.coreEl.classList.remove('atk'); void u.coreEl.offsetWidth; u.coreEl.classList.add('atk'); } }

  /* ---------- бот: быстрый, агрессивный, постоянный поток ---------- */
  const afUnits = () => CARDS.filter(id => UNIT[id].kind !== 'spell' && UNIT[id].cost <= G.eElixir);

  function botTick(dt) {
    G.botAcc += dt;
    if (G.botAcc < G.botNext) return;
    G.botAcc = 0;
    G.botNext = BOT_INT[G.level] * (0.7 + Math.random() * 0.45);

    // почти не копит: раскошеливается, как только появился дешёвый отряд —
    // отсюда постоянный видимый поток десанта.
    const cheapest = Math.min.apply(null, CARDS.filter(id => UNIT[id].kind !== 'spell').map(id => UNIT[id].cost));
    if (G.eElixir < cheapest) return;

    // карта угроз и своих сил по линиям
    const threats = G.units.filter(u => u.side === 'p' && !u.dead && u.y < 60);
    const pThreat = [0, 0]; for (const u of threats) pThreat[u.lane] += u.maxHp;
    const eForce = [0, 0]; for (const u of G.units) if (u.side === 'e' && !u.dead) eForce[u.lane] += u.maxHp;
    const swarmy = threats.filter(u => u.type === 'swarm').length >= 2;
    const heavy = threats.some(u => u.maxHp >= 300);

    // молния по скоплению роя (хороший размен)
    if (swarmy && UNIT.bolt.cost <= G.eElixir && Math.random() < 0.3 + 0.12 * G.level) {
      const l = pThreat[0] >= pThreat[1] ? 0 : 1;
      G.eElixir -= UNIT.bolt.cost; castSpell('bolt', l, 'e'); return;
    }

    const units = afUnits();
    if (!units.length) return;
    let lane, choice;

    if (threats.length && Math.random() < DEF_PROB[G.level]) {
      // ЗАЩИТА: встречаем на линии главной угрозы правильной контр-картой
      lane = pThreat[0] >= pThreat[1] ? 0 : 1;
      if (heavy && units.includes('swarm')) choice = 'swarm';        // рой обгрызает танка
      else if (swarmy && units.includes('knight')) choice = 'knight'; // боец чистит рой
      else if (units.includes('archer')) choice = 'archer';
      else choice = units[0];
    } else {
      // АТАКА: давим постоянно — пушим линию, где уже есть свои, иначе более слабую башню игрока
      if (eForce[0] || eForce[1]) lane = eForce[0] >= eForce[1] ? 0 : 1;
      else {
        const l0 = G.towers.find(t => t.side === 'p' && t.kind === 'lane' && t.lane === 0);
        const l1 = G.towers.find(t => t.side === 'p' && t.kind === 'lane' && t.lane === 1);
        lane = (l0 && l1 && !l0.dead && !l1.dead) ? (l0.hp <= l1.hp ? 0 : 1) : (l0 && l0.dead ? 0 : l1 && l1.dead ? 1 : rnd(2));
      }
      // на высоких уровнях охотнее ставит танка во главе волны
      if (units.includes('giant') && Math.random() < 0.28 + 0.12 * G.level) choice = 'giant';
      else choice = weighted(units, G.level);
    }
    if (!choice) return;
    G.eElixir -= UNIT[choice].cost;
    deploy(choice, lane, 'e');

    // ВОЛНА ДАВЛЕНИЯ: при излишке эликсира сразу докидывает вторую карту
    if (Math.random() < BURST_PROB[G.level]) {
      const u2 = afUnits();
      if (u2.length) {
        const c2 = weighted(u2, G.level);
        const l2 = Math.random() < 0.6 ? lane : (lane === 0 ? 1 : 0);
        G.eElixir -= UNIT[c2].cost;
        deploy(c2, l2, 'e');
      }
    }
  }
  function weighted(ids, lv) {
    // на высоких уровнях выше вес дорогих карт
    const w = ids.map(id => ({ id, w: 1 + (lv >= 2 ? UNIT[id].cost * 0.5 : (6 - UNIT[id].cost) * 0.4) }));
    let s = w.reduce((a, b) => a + b.w, 0), r = Math.random() * s;
    for (const x of w) { r -= x.w; if (r <= 0) return x.id; }
    return ids[0];
  }

  /* ---------- развёртывание ---------- */
  function deploy(type, lane, side) {
    const def = UNIT[type];
    if (def.kind === 'spell') { castSpell(type, lane, side); return; }
    const y0 = side === 'p' ? 79 : 21;
    const n = def.count || 1;
    for (let i = 0; i < n; i++) spawnUnit(type, lane, side, y0 + (Math.random() - 0.5) * 3, i, n);
    _snd('tap'); _vib(10);
    deployFx(lane, y0, side);
  }
  function castSpell(type, lane, side) {
    const def = UNIT[type], foe = side === 'p' ? 'e' : 'p';
    const mult = side === 'e' ? G.eMult : 1;
    for (const u of G.units) { if (u.dead || u.side !== foe || u.lane !== lane) continue; hurtUnit(u, def.dmg * mult); }
    const lt = G.towers.find(t => t.side === foe && t.kind === 'lane' && t.lane === lane && !t.dead);
    if (lt) hurtTower(lt, def.towerDmg * mult);
    _snd('hit'); _vib([15, 20, 15]);
    spellFx(lane, side);
  }

  /* ---------- игрок: тап по полю ---------- */
  function onArenaTap(e) {
    if (!G || G.over) return;
    if (!G.sel) return;
    const def = UNIT[G.sel];
    if (def.cost > Math.floor(G.pElixir)) { _toast(`${_icon('bolt', 16)}<span>Мало эликсира — ответь за эликсир</span>`, 1800); return; }
    const r = arena.getBoundingClientRect();
    const cx = (e.touches && e.touches[0] ? e.touches[0].clientX : e.clientX) - r.left;
    const lane = cx < r.width / 2 ? 0 : 1;
    G.pElixir -= def.cost;
    deploy(G.sel, lane, 'p');
    selectCard(null);
    renderCards();
    updateHud();
  }

  /* ---------- эликсир за ответ ---------- */
  function askForElixir() {
    if (!G || G.over || G.busyAsk) return;
    const lvl = clamp(G.level + 1, 1, 4);
    if (typeof window.WordTask === 'undefined' || !window.WordTask.ask) {
      // запасной путь: нет примитива — просто выдаём эликсир
      gainElixir(true); return;
    }
    G.busyAsk = true;
    try {
      window.WordTask.ask({
        lang: mainLang(), type: 'mix', difficulty: lvl,
        title: 'Ответь — получи эликсир', reward: `Верно +${ELIX_OK} · ошибка −${ELIX_BAD} эликсира`,
        onDone: (ok) => { G.busyAsk = false; gainElixir(ok); },
      });
    } catch (e) { G.busyAsk = false; gainElixir(true); }
  }
  function gainElixir(ok) {
    if (!G || G.over) return;
    // верно — копим эликсир; неверно — штраф, эликсир снимается (к нулю)
    if (ok) G.pElixir = Math.min(ELIX_MAX, G.pElixir + ELIX_OK);
    else G.pElixir = Math.max(0, G.pElixir - ELIX_BAD);
    const bar = host && host.querySelector('.cl-elix');
    if (bar) floatText(50, 0, (ok ? '+' + ELIX_OK : '−' + ELIX_BAD), ok ? 'elix' : 'bad', bar);
    _snd(ok ? 'coin' : 'wrong'); _vib(ok ? 14 : [30, 40, 30]);
    renderCards(); updateHud();
  }

  /* ---------- эффекты ---------- */
  function shot(t, u) {
    const b = document.createElement('div'); b.className = 'cl-shot';
    b.style.left = t.x + '%'; b.style.top = t.y + '%';
    const tx = (LANES[u.lane] - t.x), ty = (u.y - t.y);
    b.style.setProperty('--tx', tx + 'vw'); b.style.setProperty('--ty', ty + 'vh');
    arena.appendChild(b); setTimeout(() => b.remove(), 280);
  }
  function deployFx(lane, y, side) {
    const d = document.createElement('div'); d.className = 'cl-pop';
    d.style.left = LANES[lane] + '%'; d.style.top = y + '%';
    arena.appendChild(d); setTimeout(() => d.remove(), 420);
  }
  function spellFx(lane, side) {
    const d = document.createElement('div'); d.className = 'cl-bolt';
    d.style.left = LANES[lane] + '%';
    d.style.top = (side === 'p' ? 17 : 83) + '%';
    arena.appendChild(d); setTimeout(() => d.remove(), 480);
  }
  function floatText(xPct, yPct, text, kind, inBox) {
    const d = document.createElement('div'); d.className = 'cl-float cl-f-' + (kind || 'good');
    d.textContent = text;
    if (inBox) { d.style.left = '50%'; d.style.top = '0'; inBox.appendChild(d); }
    else { d.style.left = xPct + '%'; d.style.top = yPct + '%'; arena.appendChild(d); }
    setTimeout(() => d.remove(), 1000);
  }
  function banner(text) {
    if (!arena) return;
    const d = document.createElement('div'); d.className = 'cl-banner'; d.textContent = text;
    arena.appendChild(d); setTimeout(() => d.remove(), 1600);
  }

  /* ---------- HUD ---------- */
  function updateHud() {
    if (!host) return;
    const tEl = host.querySelector('.cl-timer');
    if (tEl) { const s = Math.max(0, Math.ceil(G.time)); tEl.textContent = Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); tEl.classList.toggle('low', G.sudden); }
    const pe = host.querySelector('.cl-elix-fill'); if (pe) pe.style.width = (G.pElixir / ELIX_MAX * 100) + '%';
    const pn = host.querySelector('.cl-elix-num'); if (pn) pn.textContent = Math.floor(G.pElixir);
    const ee = host.querySelector('.cl-efill-e'); if (ee) ee.style.width = (G.eElixir / ELIX_MAX * 100) + '%';
  }
  function selectCard(id) {
    G.sel = (G.sel === id) ? null : id;
    host.querySelectorAll('.cl-card').forEach(c => c.classList.toggle('on', c.dataset.id === G.sel));
    const hint = host.querySelector('.cl-hint');
    if (hint) hint.classList.toggle('show', !!G.sel);
  }
  function renderCards() {
    if (!host) return;
    host.querySelectorAll('.cl-card').forEach(c => {
      const id = c.dataset.id, cost = UNIT[id].cost;
      const can = cost <= Math.floor(G.pElixir);
      c.classList.toggle('dim', !can);
      if (!can && G.sel === id) selectCard(null);
    });
  }

  /* ---------- цикл ---------- */
  function loop(now) {
    if (!G || G.over || G.run !== RUN) return;
    if (!G.last) G.last = now;
    const dt = Math.min((now - G.last) / 1000, 0.05);
    G.last = now;
    step(dt);
    if (G && !G.over && G.run === RUN) G.raf = requestAnimationFrame(loop);
  }

  /* ---------- итоги ---------- */
  function timeUp() {
    const ek = king('e'), pk = king('p');
    const diff = G.downs.e - G.downs.p;             // врагу снесли больше — хорошо
    let win;
    if (diff > 0) win = true;
    else if (diff < 0) win = false;
    else win = (ek.maxHp - ek.hp) > (pk.maxHp - pk.hp); // по урону королю
    endGame(win ? 'win' : 'lose', true);
  }
  function stars(byTime) {
    const ek = king('e'), pk = king('p');
    let st = 2;
    if (!ek.dead && byTime) st = 2;                         // победа по времени — скромно
    if (G.downs.e >= 3) st++;                               // снесли все вражеские башни
    if (pk.hp / pk.maxHp > 0.6) st++;                       // своя база почти цела
    if (!byTime && G.time > MATCH * 0.45) st++;             // быстрый разгром короля
    return clamp(st, 1, 5);
  }
  function endGame(result, byTime) {
    if (!G || G.over) return;
    G.over = true; G.result = result;
    if (G.raf) cancelAnimationFrame(G.raf);
    const st = result === 'win' ? stars(!!byTime) : 0;
    let coins = 0;
    if (result === 'win') {
      coins = 24 * (G.level + 1) + st * 10;
      _addCoins(coins);
      // лучший результат
      const S = S_();
      if (S) {
        if (!S.ext || typeof S.ext !== 'object') S.ext = {};
        const c = S.ext.clash && typeof S.ext.clash === 'object' ? S.ext.clash : (S.ext.clash = { best: {}, wins: 0 });
        if (!c.best || typeof c.best !== 'object') c.best = {};
        c.best[G.level] = Math.max(c.best[G.level] || 0, st);
        c.wins = (c.wins || 0) + 1;
        c.lastLevel = G.level;
        _mark('p');
      }
      _snd('win'); _vib([30, 40, 30, 40, 60]);
    } else { _snd('lose'); _vib([60, 40, 60]); }
    showResult(result, st, coins);
  }

  /* ---------- экраны ---------- */
  function starRow(n, max) {
    let out = '';
    for (let i = 0; i < (max || 5); i++) out += `<span class="cl-star${i < n ? ' on' : ''}">${_icon('star', 26)}</span>`;
    return out;
  }
  function showResult(result, st, coins) {
    const win = result === 'win';
    const best = (() => { const S = S_(); return (S && S.ext && S.ext.clash && S.ext.clash.best && S.ext.clash.best[G.level]) || 0; })();
    const screen = document.createElement('div');
    screen.className = 'cl-screen';
    screen.innerHTML = `
      <div class="cl-panel ${win ? 'win' : 'lose'}">
        <div class="cl-res-ic">${_icon(win ? 'castle' : 'shield', 44)}</div>
        <h2 class="cl-res-t">${win ? 'Победа!' : 'Поражение'}</h2>
        <div class="cl-stars">${starRow(st)}</div>
        ${win ? `<div class="cl-reward">${_COIN()}<b>+${coins}</b></div>` : `<p class="cl-res-sub">Накопи больше эликсира — отвечай быстрее и выставляй отряды.</p>`}
        <div class="cl-res-meta">Уровень: ${esc(LV_NAME[G.level])} · Лучшее: ${starRow(best, 5).replace(/cl-star/g, 'cl-star sm')}</div>
        <div class="cl-res-btns">
          <button class="cl-btn primary" data-cl="retry">${_icon('swap', 18)}Ещё раз</button>
          <button class="cl-btn" data-cl="menu">${_icon('list', 18)}Выбор уровня</button>
        </div>
      </div>`;
    host.appendChild(screen);
    requestAnimationFrame(() => screen.classList.add('in'));
    screen.addEventListener('click', e => {
      const b = e.target.closest('[data-cl]'); if (!b) return;
      if (b.dataset.cl === 'retry') { const lv = G.level; screen.remove(); startMatch(lv); }
      else { screen.remove(); showMenu(); }
    });
  }

  function showMenu() {
    teardownArena();
    const S = S_();
    const best = (S && S.ext && S.ext.clash && S.ext.clash.best) || {};
    const wins = (S && S.ext && S.ext.clash && S.ext.clash.wins) || 0;
    const menu = document.createElement('div');
    menu.className = 'cl-screen cl-menu';
    menu.innerHTML = `
      <div class="cl-panel menu">
        <div class="cl-logo">${_icon('castle', 40)}</div>
        <h2 class="cl-res-t">Клэш слов</h2>
        <p class="cl-res-sub">Отвечай на слова — копи эликсир — сноси башни противника. Побед: ${wins}</p>
        <div class="cl-levels">
          ${LV_NAME.map((n, i) => `<button class="cl-lv" data-lv="${i}"><span class="cl-lv-n">${esc(n)}</span><span class="cl-lv-s">${starRow(best[i] || 0, 5).replace(/cl-star/g, 'cl-star sm')}</span></button>`).join('')}
        </div>
        <button class="cl-btn ghost" data-cl="close">${_icon('x', 18)}Закрыть</button>
      </div>`;
    host.appendChild(menu);
    requestAnimationFrame(() => menu.classList.add('in'));
    menu.addEventListener('click', e => {
      const lv = e.target.closest('[data-lv]');
      if (lv) { menu.remove(); startMatch(+lv.dataset.lv); return; }
      if (e.target.closest('[data-cl="close"]')) closeAll();
    });
  }

  /* ---------- сборка боевого экрана ---------- */
  function buildBattle() {
    const wrap = document.createElement('div');
    wrap.className = 'cl-battle';
    wrap.innerHTML = `
      <div class="cl-top">
        <button class="cl-x" data-cl="quit" aria-label="Выйти">${_icon('x', 20)}</button>
        <div class="cl-ebar"><span class="cl-ebar-ic">${_icon('bolt', 14)}</span><div class="cl-ebar-track"><i class="cl-efill-e"></i></div></div>
        <div class="cl-timer">2:30</div>
      </div>
      <div class="cl-arena"></div>
      <div class="cl-dock">
        <div class="cl-hint">${_icon('target', 14)}<span>Выбери линию (нажми на поле)</span></div>
        <div class="cl-elix">
          <span class="cl-elix-ic">${_icon('bolt', 16)}</span>
          <div class="cl-elix-track"><i class="cl-elix-fill"></i></div>
          <span class="cl-elix-num">6</span>
          <button class="cl-ask" data-cl="ask">${_icon('bolt', 18)}Ответить</button>
        </div>
        <div class="cl-cards"></div>
      </div>`;
    host.appendChild(wrap);
    arena = wrap.querySelector('.cl-arena');

    // карты
    const cardsBox = wrap.querySelector('.cl-cards');
    cardsBox.innerHTML = CARDS.map(id => {
      const d = UNIT[id];
      return `<button class="cl-card" data-id="${id}">
        <span class="cl-card-art" style="--c:${d.col}">${_icon(d.ic, 22)}</span>
        <span class="cl-card-name">${esc(d.name)}</span>
        <span class="cl-card-cost">${_icon('bolt', 12)}${d.cost}</span>
      </button>`;
    }).join('');

    // башни + разметка поля
    arena.innerHTML = `<div class="cl-mid"></div><div class="cl-lane-sep"></div>`;
    for (const t of G.towers) {
      const el = document.createElement('div');
      el.className = `ct ct-${t.side} ct-${t.kind}`;
      el.style.left = t.x + '%'; el.style.top = t.y + '%';
      el.innerHTML = `<div class="ct-body">${_icon(t.kind === 'king' ? 'castle' : 'flag', t.kind === 'king' ? 26 : 20)}</div><div class="ct-hp"><i></i></div>`;
      arena.appendChild(el);
      t.el = el; t.hpEl = el.querySelector('.ct-hp i');
    }

    // события
    wrap.addEventListener('click', e => {
      const b = e.target.closest('[data-cl]');
      if (b) {
        if (b.dataset.cl === 'ask') { askForElixir(); return; }
        if (b.dataset.cl === 'quit') { confirmQuit(); return; }
      }
      const card = e.target.closest('.cl-card');
      if (card) { if (!card.classList.contains('dim')) { selectCard(card.dataset.id); _snd('flip'); } return; }
    });
    arena.addEventListener('click', onArenaTap);

    renderCards(); updateHud();
    window.addEventListener('resize', reflow);
  }
  function reflow() { if (G && !G.over) for (const u of G.units) if (!u.dead) posUnit(u); }
  function teardownArena() {
    window.removeEventListener('resize', reflow);
    const b = host && host.querySelector('.cl-battle');
    if (b) b.remove();
    arena = null;
  }
  function confirmQuit() {
    if (!G || G.over) { showMenu(); return; }
    const sc = document.createElement('div'); sc.className = 'cl-screen in';
    sc.innerHTML = `<div class="cl-panel"><h2 class="cl-res-t">Выйти из боя?</h2><p class="cl-res-sub">Матч не будет засчитан.</p><div class="cl-res-btns"><button class="cl-btn primary" data-q="stay">Остаться</button><button class="cl-btn" data-q="leave">Выйти</button></div></div>`;
    host.appendChild(sc);
    sc.addEventListener('click', e => {
      const b = e.target.closest('[data-q]'); if (!b) return;
      if (b.dataset.q === 'stay') sc.remove();
      else { if (G.raf) cancelAnimationFrame(G.raf); G.over = true; sc.remove(); showMenu(); }
    });
  }

  function startMatch(level) {
    teardownArena();
    newGame(level);
    buildBattle();
    // дождаться раскладки поля перед первым кадром
    requestAnimationFrame(() => { G.last = 0; G.raf = requestAnimationFrame(loop); });
  }

  /* ---------- жизненный цикл оверлея ---------- */
  function ensureHost() {
    if (host) return host;
    host = document.createElement('div');
    host.id = 'clashgame';
    (document.getElementById('app') || document.body).appendChild(host);
    return host;
  }
  function closeAll() {
    if (G && G.raf) cancelAnimationFrame(G.raf);
    G = null; RUN++;
    if (host) { host.innerHTML = ''; host.className = ''; }
    arena = null;
    window.removeEventListener('resize', reflow);
  }

  function open() {
    ensureHost();
    closeAll();           // полный сброс — работает при повторном открытии
    ensureHost();
    host.className = 'cl-on';
    showMenu();
  }

  /* ---------- стили ---------- */
  addStyle(`
#clashgame{position:fixed;inset:0;z-index:95;display:none}
#clashgame.cl-on{display:block}
#clashgame *{box-sizing:border-box}
.cl-battle{position:absolute;inset:0;display:flex;flex-direction:column;background:var(--bg,#000);color:var(--fg,#fff);font-family:var(--display,system-ui);padding-top:env(safe-area-inset-top,0px)}
.cl-top{flex:none;display:flex;align-items:center;gap:10px;padding:8px 12px}
.cl-x{flex:none;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:rgba(127,127,127,.18);color:var(--fg,#fff);border:0}
.cl-ebar{flex:1;display:flex;align-items:center;gap:6px;color:var(--red-ink,#f66)}
.cl-ebar-track{flex:1;height:7px;border-radius:5px;background:rgba(127,127,127,.22);overflow:hidden}
.cl-efill-e{display:block;height:100%;width:60%;background:var(--red-ink,#f66);transition:width .25s linear}
.cl-timer{flex:none;font:800 18px var(--display);min-width:52px;text-align:right}
.cl-timer.low{color:var(--red-ink,#f66);animation:cl-pulse 1s infinite}
@keyframes cl-pulse{50%{opacity:.5}}

.cl-arena{position:relative;flex:1;overflow:hidden;background:
  radial-gradient(120% 60% at 50% 0%, rgba(255,69,58,.14), transparent 60%),
  radial-gradient(120% 60% at 50% 100%, rgba(10,132,255,.16), transparent 60%),
  linear-gradient(180deg, #243b2e, #1c2e3a);
  touch-action:manipulation}
.cl-mid{position:absolute;left:0;right:0;top:50%;height:2px;background:rgba(255,255,255,.14)}
.cl-lane-sep{position:absolute;left:50%;top:6%;bottom:6%;width:2px;transform:translateX(-50%);background:rgba(255,255,255,.08)}

.ct{position:absolute;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;gap:3px;pointer-events:none;z-index:2}
.ct-body{width:46px;height:46px;border-radius:12px;display:grid;place-items:center;color:#fff;box-shadow:0 4px 12px rgba(0,0,0,.4),inset 0 0 0 2px rgba(255,255,255,.25)}
.ct-king .ct-body{width:58px;height:58px;border-radius:15px}
.ct-e .ct-body{background:linear-gradient(160deg,#ff6b60,#c4241a)}
.ct-p .ct-body{background:linear-gradient(160deg,#4da3ff,#0062cc)}
.ct-hp{width:44px;height:5px;border-radius:4px;background:rgba(0,0,0,.4);overflow:hidden}
.ct-king .ct-hp{width:56px}
.ct-hp i{display:block;height:100%;width:100%;transform-origin:left;background:#30D158;transition:transform .15s linear}
.ct-e .ct-hp i{background:#FFD60A}
.ct.hit .ct-body{animation:cl-hit .18s}
.ct.ct-dead{opacity:.28;filter:grayscale(1)}
@keyframes cl-hit{50%{transform:scale(1.12);filter:brightness(1.5)}}

.cu{position:absolute;left:0;top:0;width:0;height:0;will-change:transform;z-index:3}
.cu-body{position:absolute;transform:translate(-50%,-50%)}
.cu-core{width:var(--sz);height:var(--sz);border-radius:50%;display:grid;place-items:center;color:#fff;box-shadow:0 3px 8px rgba(0,0,0,.45),inset 0 0 0 2px rgba(255,255,255,.35)}
.cu-p .cu-core{outline:2px solid rgba(10,132,255,.5);outline-offset:1px}
.cu-e .cu-core{outline:2px solid rgba(255,69,58,.5);outline-offset:1px}
.cu-core.hit{animation:cl-uhit .2s}
.cu-core.atk{animation:cl-atk .18s}
@keyframes cl-uhit{50%{filter:brightness(1.8);transform:scale(.88)}}
@keyframes cl-atk{50%{transform:scale(1.18)}}
.cu-hp{position:absolute;transform:translate(-50%,calc(-50% - var(--sz)/2 - 7px));width:calc(var(--sz) + 4px);height:4px;border-radius:3px;background:rgba(0,0,0,.5);overflow:hidden}
.cu-hp i{display:block;height:100%;width:100%;transform-origin:left;background:#30D158}
.cu-e .cu-hp i{background:#FF9F0A}
.cu-die{opacity:0;transition:opacity .26s ease}
.cu-die .cu-core{transition:transform .26s ease;transform:scale(.3)}

.cl-shot{position:absolute;width:7px;height:7px;border-radius:50%;background:#FFD60A;box-shadow:0 0 8px #FFD60A;transform:translate(-50%,-50%);animation:cl-shot .26s linear forwards;z-index:4}
@keyframes cl-shot{to{transform:translate(-50%,-50%) translate(var(--tx),var(--ty));opacity:.2}}
.cl-pop{position:absolute;width:40px;height:40px;border-radius:50%;transform:translate(-50%,-50%);border:3px solid rgba(255,255,255,.8);animation:cl-pop .42s ease-out forwards;z-index:4}
@keyframes cl-pop{from{opacity:.9;width:10px;height:10px}to{opacity:0;width:66px;height:66px}}
.cl-bolt{position:absolute;width:56px;height:46%;transform:translate(-50%,-50%);background:radial-gradient(circle,rgba(255,214,10,.9),rgba(255,214,10,0) 70%);animation:cl-bolt .48s ease-out forwards;z-index:5}
@keyframes cl-bolt{from{opacity:1;filter:brightness(2)}to{opacity:0}}
.cl-float{position:absolute;transform:translate(-50%,-50%);font:800 15px var(--display);pointer-events:none;animation:cl-float 1s ease-out forwards;z-index:6;white-space:nowrap}
.cl-f-good{color:#30D158}.cl-f-bad{color:#FF453A}.cl-f-elix{color:#FFD60A;font-size:18px}
@keyframes cl-float{from{opacity:0;transform:translate(-50%,-50%) translateY(6px)}20%{opacity:1}to{opacity:0;transform:translate(-50%,-50%) translateY(-28px)}}
.cl-banner{position:absolute;left:50%;top:40%;transform:translate(-50%,-50%);font:900 26px var(--display);color:#FFD60A;text-shadow:0 2px 12px rgba(0,0,0,.6);pointer-events:none;animation:cl-banner 1.6s ease-out forwards;z-index:7}
@keyframes cl-banner{0%{opacity:0;transform:translate(-50%,-50%) scale(.6)}20%{opacity:1;transform:translate(-50%,-50%) scale(1)}80%{opacity:1}to{opacity:0}}

.cl-dock{flex:none;padding:10px 12px calc(10px + env(safe-area-inset-bottom,0px));background:var(--surface,#1c1c1e);border-top:1px solid var(--sep,rgba(255,255,255,.1))}
.cl-hint{display:none;align-items:center;gap:6px;justify-content:center;font-size:12.5px;color:var(--accent,#0A84FF);margin-bottom:6px;font-weight:700}
.cl-hint.show{display:flex;animation:cl-pulse 1.2s infinite}
.cl-elix{position:relative;display:flex;align-items:center;gap:8px;margin-bottom:10px}
.cl-elix-ic{color:#FFD60A;flex:none}
.cl-elix-track{flex:1;height:14px;border-radius:8px;background:rgba(127,127,127,.22);overflow:hidden;position:relative}
.cl-elix-fill{display:block;height:100%;width:60%;background:linear-gradient(90deg,#FFB648,#FFD60A);transition:width .2s linear}
.cl-elix-num{flex:none;font:800 16px var(--display);color:#FFD60A;min-width:20px;text-align:center}
.cl-ask{flex:none;display:flex;align-items:center;gap:5px;height:38px;padding:0 14px;border-radius:12px;background:var(--accent,#0A84FF);color:#fff;font:700 14px var(--display);border:0}
.cl-ask:active{transform:scale(.96)}
.cl-cards{display:flex;gap:8px}
.cl-card{flex:1;display:flex;flex-direction:column;align-items:center;gap:3px;padding:8px 4px 6px;border-radius:14px;background:var(--surface-2,#2c2c2e);color:var(--fg,#fff);border:2px solid transparent;transition:transform .12s,border-color .15s,opacity .15s}
.cl-card:active{transform:scale(.95)}
.cl-card.on{border-color:var(--accent,#0A84FF);box-shadow:0 0 0 3px var(--accent-soft,rgba(10,132,255,.25))}
.cl-card.dim{opacity:.42}
.cl-card-art{width:40px;height:40px;border-radius:11px;display:grid;place-items:center;color:#fff;background:var(--c,#555)}
.cl-card-name{font-size:11px;font-weight:700;line-height:1}
.cl-card-cost{display:flex;align-items:center;gap:2px;font:800 12px var(--display);color:#FFD60A}

.cl-screen{position:absolute;inset:0;z-index:10;display:grid;place-items:center;padding:20px;background:rgba(0,0,0,.55);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);opacity:0;transition:opacity .25s}
.cl-screen.in{opacity:1}
.cl-panel{width:min(400px,100%);background:var(--surface,#1c1c1e);color:var(--fg,#fff);border-radius:24px;padding:26px 22px;text-align:center;box-shadow:var(--float-shadow,0 14px 44px rgba(0,0,0,.5));transform:scale(.9);transition:transform .28s var(--spring,cubic-bezier(.34,1.56,.64,1))}
.cl-screen.in .cl-panel{transform:scale(1)}
.cl-panel.win .cl-res-ic{color:#FFD60A}.cl-panel.lose .cl-res-ic{color:var(--fg-2,#888)}
.cl-res-ic,.cl-logo{margin-bottom:6px;color:var(--accent,#0A84FF)}
.cl-res-t{font:900 26px var(--display);margin:0 0 10px}
.cl-res-sub{font-size:14px;color:var(--fg-2,#aaa);margin:0 0 16px;line-height:1.4}
.cl-stars{display:flex;justify-content:center;gap:4px;margin-bottom:14px}
.cl-star{color:rgba(127,127,127,.35);transform:scale(.9)}
.cl-star.on{color:#FFD60A;animation:cl-starpop .4s var(--spring,cubic-bezier(.34,1.56,.64,1)) both}
.cl-star.sm{transform:scale(.52)}
@keyframes cl-starpop{from{transform:scale(0) rotate(-40deg)}to{transform:scale(.9) rotate(0)}}
.cl-reward{display:flex;align-items:center;justify-content:center;gap:6px;font:900 24px var(--display);color:var(--gold-ink,#FFD66B);margin-bottom:12px}
.cl-res-meta{display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap;font-size:12.5px;color:var(--fg-2,#aaa);margin-bottom:16px}
.cl-res-btns{display:flex;gap:10px}
.cl-btn{flex:1;display:flex;align-items:center;justify-content:center;gap:6px;min-height:50px;border-radius:15px;background:var(--surface-2,#2c2c2e);color:var(--fg,#fff);font:700 15px var(--display);border:0}
.cl-btn:active{transform:scale(.97)}
.cl-btn.primary{background:var(--accent,#0A84FF);color:#fff}
.cl-btn.ghost{background:transparent;color:var(--fg-2,#aaa);min-height:44px;margin-top:10px}
.cl-levels{display:grid;gap:9px;margin:4px 0 14px}
.cl-lv{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:54px;padding:0 16px;border-radius:15px;background:var(--surface-2,#2c2c2e);color:var(--fg,#fff);border:0}
.cl-lv:active{transform:scale(.98)}
.cl-lv-n{font:700 16px var(--display)}
.cl-lv-s{display:flex;gap:1px}
`);

  window.ClashGame = { open };
})();

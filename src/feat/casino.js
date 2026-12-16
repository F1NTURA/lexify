/* =====================================================================
   Studiare PRO — «Казино»: лобби и десять игр на игровые монеты.
   ACT.casino() открывает полноэкранную панель (назад / Escape закрывают).
   Работает только при S.ext.pro === true. Никаких реальных денег.
   Память: S.ext.casino = { day, n: {игра: раундов сегодня}, bet, auto, pr, pk, wheelDay }
   ===================================================================== */
(() => {
  'use strict';
  if (typeof ACT === 'undefined' || typeof HOOK === 'undefined') return;

  const LIMIT = 30, MINB = 10, MAXB = 500, WHEEL_COST = 50;
  const LADDER = [10, 20, 30, 50, 75, 100, 150, 200, 250, 300, 400, 500];
  const pro = () => !!(S && S.ext && S.ext.pro === true);
  const R = () => { try { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] / 4294967296; } catch (e) { return Math.random(); } };
  const ri = n => Math.floor(R() * n);
  const rp = a => a[ri(a.length)];
  const RM = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const D = ms => (RM() ? Math.min(ms, 260) : ms);
  const fx = m => (m >= 100 ? m.toFixed(0) : m.toFixed(2)).replace('.', ',') + '×';

  function C() {
    let c = S.ext.casino;
    if (!c || typeof c !== 'object') c = S.ext.casino = {};
    if (c.day !== dayKey()) { c.day = dayKey(); c.n = {}; }
    if (!c.n || typeof c.n !== 'object') c.n = {};
    if (!(c.bet >= MINB && c.bet <= MAXB)) c.bet = 50;
    return c;
  }
  const used = g => C().n[g] || 0;
  const left = g => Math.max(0, LIMIT - used(g));
  const credit = n => { if (n > 0) { addCoins(n); mark('p'); } };

  /* ---------- звук ---------- */
  const tn = (f, t0, d, type, v) => { if (!S || !S.set.sound) return; Snd.unlock(); if (!Snd.ctx) return; try { Snd.tone(f, t0, d, type, v); } catch (e) { /* без звука */ } };
  const sfx = {
    chip: () => { tn(2300, 0, 0.03, 'square', 0.022); tn(1700, 0.035, 0.05, 'square', 0.018); },
    tick: () => tn(1700 + R() * 400, 0, 0.018, 'square', 0.018),
    stop: () => { tn(190, 0, 0.07, 'square', 0.05); tn(95, 0.02, 0.12, 'sine', 0.08); },
    boom: () => { [196, 147, 110, 73].forEach((f, i) => tn(f, i * 0.05, 0.32, 'sawtooth', 0.05)); },
    ping: k => tn(780 + k * 70, 0, 0.05, 'triangle', 0.035),
    rise: m => tn(320 + Math.min(m, 25) * 55, 0, 0.04, 'sine', 0.025),
    gem: k => { const b = 880 * Math.pow(2, Math.min(k, 14) / 12); tn(b, 0, 0.08, 'triangle', 0.07); tn(b * 1.5, 0.05, 0.13, 'triangle', 0.05); },
    thud: () => { tn(120, 0, 0.09, 'sine', 0.12); tn(70, 0.03, 0.12, 'sine', 0.1); },
    jack: () => { for (let i = 0; i < 12; i++) tn(523 * Math.pow(2, (i % 6) / 5), i * 0.08, 0.2, 'triangle', 0.09); },
  };

  /* ---------- панель и состояние игры ---------- */
  const P = { el: null, view: 'lobby' };
  let TOK = 0;
  let G = { tok: 0, timers: [], busy: false, settle: null };
  function later(fn, ms) { const tok = G.tok; const t = setTimeout(() => { if (G.tok === tok) fn(); }, ms); G.timers.push(t); return t; }
  function frame(fn) { const tok = G.tok; const loop = ts => { if (G.tok !== tok) return; if (fn(ts) !== false) requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
  function stopGame() {
    const g = G;
    if (g.settle) { const f = g.settle; g.settle = null; try { f(); } catch (e) { /* без доплаты */ } }
    g.timers.forEach(clearTimeout);
    G = { tok: ++TOK, timers: [], busy: false, settle: null };
    if (P.el) P.el.classList.remove('cz-busy');
  }
  function busy(on) { G.busy = on; if (P.el) P.el.classList.toggle('cz-busy', !!on); }
  const ok = () => P.el && pro();

  function take(g, amt) {
    if (!pro()) { toast('Казино работает только в PRO'); return false; }
    if (left(g) <= 0) { toast(`На сегодня в «${META[g].name}» всё — ${LIMIT} раундов. Завтра снова!`); Snd.play('wrong'); return false; }
    if (S.coins < amt) { toast(S.coins < MINB ? 'Нужно хотя бы 10 монет. Заработай их на уроках!' : 'Не хватает монет на такую ставку'); Snd.play('wrong'); vib(20); return false; }
    addCoins(-amt); C().n[g] = used(g) + 1; mark('p'); sfx.chip(); vib(8); upLeft();
    return true;
  }
  const leftText = g => (g === 'wheel' && C().wheelDay !== dayKey() ? 'Сегодня есть бесплатный прокрут' : `Раундов сегодня: ${left(g)} из ${LIMIT}`);
  function upLeft() { const e = $('#cz-left'); if (e && META[P.view]) e.textContent = leftText(P.view); }

  function burstAt(el, n) { try { const r = el.getBoundingClientRect(); FX.burst(r.left + r.width / 2, r.top + r.height / 2, n || 30); } catch (e) { FX.burst(); } }
  /* выплата с эффектами: pay — сколько вернуть, bet — сколько стоил раунд */
  function payout(pay, bet, el, label, jack) {
    credit(pay);
    if (pay > bet) {
      const big = pay >= bet * 5;
      Snd.play(big ? 'win' : 'coin'); vib(big ? [15, 40, 25] : 12);
      if (el) burstAt(el, big ? 70 : 30);
      if (jack || (pay >= bet * 10 && pay >= 300)) bigWin(pay, label, jack);
    } else if (pay > 0) { Snd.play('coin'); vib(8); }
    else { Snd.play('lose'); vib(30); }
  }
  function bigWin(n, label, jack) {
    if (jack) sfx.jack();
    if (typeof celebrate !== 'function') { FX.burst(null, null, 120); return; }
    celebrate({ rar: jack ? 'l' : 'e', name: '+' + nf(n), art: `<div class="cz-bigcoin">${COIN}</div>`, label: label || 'Крупный выигрыш' });
    const t = $$('.celebrate .rar-tag').pop(); if (t) t.textContent = jack ? 'Джекпот' : 'Крупный выигрыш';
  }
  function res(html, kind) {
    const e = $('#cz-res'); if (!e) return;
    e.className = 'cz-res' + (kind ? ' ' + kind : '');
    e.innerHTML = html; void e.offsetWidth; e.classList.add('pop');
  }

  /* ---------- ставка ---------- */
  const betVal = () => clamp(Math.round(C().bet), MINB, MAXB);
  function betHTML() {
    return `<div class="cz-betbox cz-lk"><div class="cz-bet-row"><span class="cz-lbl">Ставка</span><button class="cz-st" data-act="cz-bet" data-d="-1" aria-label="Меньше">−</button><b class="cz-bv" id="cz-bv">${COIN}<span>${betVal()}</span></b><button class="cz-st" data-act="cz-bet" data-d="1" aria-label="Больше">+</button></div>
<div class="cz-chips">${[10, 50, 100, 250, 500].map(v => `<button class="cz-chip v${v}" data-act="cz-bet" data-v="${v}" aria-label="Ставка ${v}">${v}</button>`).join('')}<button class="cz-chip vmax" data-act="cz-bet" data-v="max">Макс</button></div></div>`;
  }
  function setBet(el) {
    if (G.busy || !P.el) return;
    let v = betVal();
    if (el.dataset.v) v = el.dataset.v === 'max' ? clamp(Math.floor(S.coins), MINB, MAXB) : +el.dataset.v;
    else if (+el.dataset.d > 0) v = LADDER.find(x => x > v) || MAXB;
    else v = LADDER.slice().reverse().find(x => x < v) || MINB;
    C().bet = v; mark('p', false); sfx.chip(); vib(5);
    const b = $('#cz-bv span'); if (b) { b.textContent = v; const p = b.parentNode; p.classList.remove('bump'); void p.offsetWidth; p.classList.add('bump'); }
    if (v > S.coins) toast('Монет меньше, чем ставка');
    if (G.onBet) G.onBet();
  }

  /* ---------- соседи по столу ---------- */
  const CAST = {
    mochi: 'care', cat: 'ironic', bunny: 'cheer', frog: 'cheer', panda: 'sleepy', fox: 'ironic', penguin: 'royal', capy: 'sage', robot: 'robot', dragon: 'coach',
    bear: 'care', axolotl: 'cheer', alien: 'space', dino: 'coach', ogre: 'bully', unicorn: 'drama',
    c1_chick: 'nerd', c1_hamster: 'care', c1_mouse: 'shy', c1_duckling: 'shy', c1_piglet: 'cheer', c1_sheep: 'sleepy', c1_hedgehog: 'nerd', c1_cow: 'nerd', c1_owl: 'nerd',
    c1_koala: 'sleepy', c1_fawn: 'shy', c1_monkey: 'bully', c1_raccoon: 'bully', c1_elephant: 'sage', c1_giraffe: 'royal', c1_redpanda: 'sleepy', c1_tiger: 'coach', c1_lion: 'royal',
    c2_snowman: 'sage', c2_shroom: 'shy', c2_cactus: 'ironic', c2_ghost: 'drama', c2_slime: 'space', c2_pumpkin: 'drama', c2_zombie: 'sleepy', c2_yeti: 'bully', c2_jelly: 'space',
    c2_vamp: 'drama', c2_imp: 'ironic', c2_fairy: 'cheer', c2_turtle: 'sage', c2_gnome: 'coach', c2_cherub: 'drama', c2_golem: 'sage', c2_cybercat: 'robot', c2_phoenix: 'coach',
    c3_toast: 'drama', c3_egg: 'sage', c3_potato: 'sleepy', c3_strawberry: 'shy', c3_snail: 'sage', c3_donut: 'care', c3_ladybug: 'nerd', c3_cupcake: 'care', c3_bee: 'coach',
    c3_sushi: 'sage', c3_boba: 'cheer', c3_avocado: 'care', c3_parrot: 'pirate', c3_flamingo: 'royal', c3_seal: 'cheer', c3_whale: 'pirate', c3_octopus: 'pirate', c3_shark: 'pirate',
  };
  const MAN_OF = { cheer: 'loud', coach: 'loud', pirate: 'loud', bully: 'loud', ironic: 'cool', royal: 'cool', sage: 'wise', nerd: 'wise', space: 'wise', robot: 'robot', care: 'soft', shy: 'soft', sleepy: 'soft', drama: 'drama' };
  const MANS = ['loud', 'cool', 'wise', 'soft', 'drama', 'robot'];
  const RISK = { loud: 0.75, drama: 0.92, cool: 0.5, robot: 0.45, wise: 0.28, soft: 0.18 };
  function manner(id) {
    const a = CAST[id]; if (a && MAN_OF[a]) return MAN_OF[a];
    let h = 7; for (const ch of String(id)) h = (h * 31 + ch.charCodeAt(0)) | 0;
    return MANS[Math.abs(h) % MANS.length];
  }
  /* {p} — на что ставили, {x} — множитель */
  const LINES = {
    loud: {
      win: ['Есть! Я в плюсе!', 'Ха! Вот это я понимаю!', 'Забрал! Учитесь, пока я добрый!'],
      lose: ['Эх! Ещё разок!', 'Ничего, отыграюсь!', 'Мимо! Да как так-то!'],
      told: ['Я же говорил — {p}!', 'Говорил же: {p}! Слушать надо!', '{p}! Я знал! Знал!'],
      youWin: ['Вот это ты дал!', 'Красиво! Так держать!', 'Ого! Угостишь потом?'],
      youLose: ['Не беда, следующая твоя!', 'Ничего! Монеты ещё набьём на уроках!'],
      cash: ['Забираю на {x}! Удача любит смелых, но не жадных!', '{x} — и я в кассу!'],
      hold: ['Я держу! До {x}!', 'Ещё! Ещё! Лечу дальше!'],
      bust: ['Улетело! Эх, надо было брать!', 'Сгорело! Зато красиво летели!'],
      advise: ['Забирай, пока не поздно!', 'Эй, жми «Забрать»! Сейчас!'],
    },
    cool: {
      win: ['Ну надо же. Плюс.', 'Предсказуемо.', 'Неплохо. Даже очень.'],
      lose: ['Бывает.', 'Казино всегда в плюсе. Я в курсе.', 'Мелочь. Никто не видел.'],
      told: ['Я ведь говорил: {p}.', 'Как и ожидалось — {p}.'],
      youWin: ['Ну надо же. Поздравляю.', 'Неплохо сыграно. Для новичка.'],
      youLose: ['Казино передаёт привет.', 'Ничего. Это останется между нами.'],
      cash: ['{x}. Мне хватит.', 'Забираю на {x}. Жадность — не мой стиль.'],
      hold: ['Подожду. Мне не к спеху.', 'Рано. Совсем рано.'],
      bust: ['Ну, бывает.', 'Хм. Надо было раньше.'],
      advise: ['Я бы уже забрал. Просто мысль.', 'Самое время уйти красиво.'],
    },
    wise: {
      win: ['Терпение окупается.', 'Вероятность сегодня на моей стороне.'],
      lose: ['Матожидание неумолимо.', 'Проиграть — тоже опыт.', 'Монета ушла. Мудрость осталась.'],
      told: ['Чутьё подсказывало: {p}.', 'Я ставил на {p} не случайно.'],
      youWin: ['Хороший ход. Теперь важно вовремя остановиться.', 'Мудро.'],
      youLose: ['Монеты приходят и уходят. Слова — остаются.', 'Шанс был честным. Не в этот раз.'],
      cash: ['{x} — достаточно.', 'Беру {x}. Кто вовремя ушёл, тот выиграл.'],
      hold: ['Наблюдаю.', 'Ещё немного терпения.'],
      bust: ['Даже мудрецы ошибаются.', 'Риск был виден заранее.'],
      advise: ['Помни: краш может прийти в любой миг.', 'Синица в руке, друг мой.'],
    },
    soft: {
      win: ['Ой… я выиграл…', 'Ура… тихонько…', 'Повезло… приятно…'],
      lose: ['Ой… ну ладно…', 'Не повезло… ничего…'],
      told: ['Я так и думал… {p}…', 'Сердце шептало: {p}…'],
      youWin: ['Как здорово… поздравляю…', 'Ты молодец…'],
      youLose: ['Не расстраивайся… бывает…', 'Обнимаю… следующая будет лучше…'],
      cash: ['Я… заберу на {x}… можно?', 'Хватит… {x}…'],
      hold: ['Страшно… но держу…'],
      bust: ['Ой… улетело…', 'Ну вот… я же боялся…'],
      advise: ['Может… заберёшь? Мне страшно…', 'Забери, пожалуйста…'],
    },
    drama: {
      win: ['Триумф! Аплодисменты!', 'Судьба улыбнулась мне!'],
      lose: ['Какая трагедия!', 'О нет! Всё пропало! Ну, почти.'],
      told: ['Я чувствовал это сердцем — {p}!', '{p}! Как в кино!'],
      youWin: ['Браво! Какой момент!', 'Это кино! Ты звезда!'],
      youLose: ['Драма! Но финал ещё впереди!', 'Слёзы! Но мы вернёмся!'],
      cash: ['Ухожу на пике — {x}!'],
      hold: ['Всё или ничего!', 'Только вперёд, к звёздам!'],
      bust: ['Ах! Звезда погасла!', 'Падение! Какой сюжет!'],
      advise: ['Сейчас или никогда — забирай!'],
    },
    robot: {
      win: ['Прибыль зафиксирована.', 'Результат: плюс. Отлично.'],
      lose: ['Ошибка: монеты утеряны.', 'Перерасчёт стратегии…'],
      told: ['Прогноз подтверждён: {p}.'],
      youWin: ['Твой выигрыш внесён в журнал.', 'Расчёт: удачно.'],
      youLose: ['Вероятность проигрыша была ненулевой.', 'Сбой удачи. Перезагрузка.'],
      cash: ['Вывод на {x}. Алгоритм доволен.'],
      hold: ['Цель: {x}. Ожидание.'],
      bust: ['Краш. Сбой расчёта.'],
      advise: ['Рекомендация: забрать сейчас.'],
    },
  };
  const AVA = {};
  function ava(id) {
    if (AVA[id] == null) { try { AVA[id] = charSVG(id, {}, { mood: 'idle' }).replace('viewBox="0 -60 240 350"', 'viewBox="32 4 176 176"'); } catch (e) { AVA[id] = ''; } }
    return AVA[id];
  }
  function crew(n) {
    const me = S.team && S.team[0];
    const pool = shuffle(CHAR_LIST.filter(c => typeof CHAR_ART === 'undefined' || CHAR_ART[c.id]).map(c => c.id).filter(id => id !== me));
    return pool.slice(0, n).map(id => { const m = manner(id); return { id, name: charName(id), man: m, risk: RISK[m], net: 0 }; });
  }
  function crewHTML(title, cells) {
    const cr = G.crew || [];
    return `<section class="cz-crew"><div class="cz-crew-h">${esc(title)}</div>${cells === false ? '' : `<div class="cz-npcs" style="--n:${cr.length}">${cr.map((p, i) => `<div class="cz-npc" id="cz-n${i}"><span class="cz-ava">${ava(p.id)}</span><b class="cz-nn">${esc(p.name)}</b><span class="cz-nb" id="cz-nb${i}">ждёт</span><span class="cz-nd" id="cz-nd${i}"></span></div>`).join('')}</div>`}<div class="cz-chat" id="cz-chat" aria-live="polite"></div></section>`;
  }
  function nBet(i, txt, amt) { const e = $('#cz-nb' + i); if (!e) return; e.innerHTML = (amt ? `<i class="cz-dot"></i>${amt} · ` : '') + esc(txt); e.classList.add('on'); const d = $('#cz-nd' + i); if (d && amt) { d.textContent = ''; d.className = 'cz-nd'; } }
  function nMood(i, m) {
    const s = $('#cz-n' + i + ' svg'); if (!s) return;
    s.setAttribute('data-mood', m); later(() => s.setAttribute('data-mood', 'idle'), 2400);
  }
  function nRes(i, d) {
    const p = G.crew && G.crew[i]; if (!p) return;
    p.net += d;
    const e = $('#cz-nd' + i); if (!e) return;
    e.textContent = d > 0 ? '+' + nf(d) : d < 0 ? '−' + nf(-d) : '±0';
    e.className = 'cz-nd ' + (d > 0 ? 'z-up' : 'z-down'); void e.offsetWidth; e.classList.add('pop');
    nMood(i, d > 0 ? 'happy' : 'sad');
  }
  function talk(i, ev, vars) {
    const p = G.crew && G.crew[i]; if (!p) return;
    const L = (LINES[p.man] || LINES.cool)[ev]; if (!L) return;
    chat(p, rp(L).replace(/\{(\w)\}/g, (m, k) => (vars && vars[k] != null ? vars[k] : '')));
  }
  function chat(p, text) {
    const box = $('#cz-chat'); if (!box) return;
    const d = document.createElement('div'); d.className = 'cz-msg';
    d.innerHTML = `<span class="cz-ava sm">${ava(p.id)}</span><span class="cz-mt"><b>${esc(p.name)}</b> ${esc(text)}</span>`;
    box.prepend(d); while (box.children.length > 2) box.lastChild.remove();
  }
  const npcAmt = p => { const b = rp([10, 20, 25, 50, 50, 100, 150]); return Math.min(MAXB, b * (p.risk > 0.6 ? rp([1, 2, 3]) : 1)); };
  /* итог раунда за столом: r — [{i, won, pay, amt, p}] */
  function chatter(rs, youWon) {
    rs.forEach(r => nRes(r.i, r.won ? r.pay - r.amt : -r.amt));
    const w = rs.filter(r => r.won), l = rs.filter(r => !r.won);
    let first = -1;
    if (w.length && R() < 0.85) { const r = rp(w); talk(r.i, r.p && R() < 0.6 ? 'told' : 'win', { p: r.p }); first = r.i; }
    else if (l.length && R() < 0.7) { const r = rp(l); talk(r.i, 'lose'); first = r.i; }
    if (youWon != null && R() < 0.7) later(() => {
      const ids = (G.crew || []).map((_, i) => i).filter(i => i !== first);
      if (ids.length) talk(rp(ids), youWon ? 'youWin' : 'youLose');
    }, D(700));
  }

  /* ---------- карты ---------- */
  const SUITS = ['s', 'h', 'd', 'c'];
  const SUIT_NAME = { s: 'пики', h: 'черви', d: 'бубны', c: 'трефы' };
  const RK = { 11: 'В', 12: 'Д', 13: 'К', 14: 'Т' };
  const rkName = r => RK[r] || String(r);
  function suitG(s, x, y, k, col) {
    let sh;
    if (s === 'h') sh = '<path d="M12 21.5S2.5 15.6 2.5 9.1C2.5 5.9 4.9 3.5 7.8 3.5c1.9 0 3.3 1 4.2 2.6.9-1.6 2.3-2.6 4.2-2.6 2.9 0 5.3 2.4 5.3 5.6 0 6.5-9.5 12.4-9.5 12.4Z"/>';
    else if (s === 'd') sh = '<path d="M12 1.8 20.6 12 12 22.2 3.4 12Z"/>';
    else if (s === 's') sh = '<path d="M12 1.8C9.3 6 3 9.4 3 14.2c0 2.8 2.1 4.6 4.5 4.6 1.5 0 2.7-.6 3.5-1.6-.3 1.9-1.2 3.3-2.6 4.4h7.2c-1.4-1.1-2.3-2.5-2.6-4.4.8 1 2 1.6 3.5 1.6 2.4 0 4.5-1.8 4.5-4.6C21 9.4 14.7 6 12 1.8Z"/>';
    else sh = '<circle cx="12" cy="7" r="4.4"/><circle cx="6.8" cy="13.6" r="4.4"/><circle cx="17.2" cy="13.6" r="4.4"/><path d="M10.7 12.5h2.6l1.6 9.3H9.1Z"/>';
    return `<g transform="translate(${x} ${y}) scale(${k}) translate(-12 -12)" fill="${col}">${sh}</g>`;
  }
  function cardHTML(c, o) {
    o = o || {};
    const cls = 'cz-card' + (o.cls ? ' ' + o.cls : '');
    if (!c || o.back) {
      const dots = [];
      for (let i = 0; i < 5; i++) for (let j = 0; j < 7; j++) dots.push(`<path d="M${12 + i * 9} ${13 + j * 10}l3 3.5-3 3.5-3-3.5Z"/>`);
      return `<div class="${cls} back"${o.attr || ''}><svg viewBox="0 0 60 84" aria-hidden="true"><rect x=".75" y=".75" width="58.5" height="82.5" rx="7" fill="#fff" stroke="#D9D9DE" stroke-width="1.5"/><rect x="5" y="5" width="50" height="74" rx="4.5" fill="#B3253A"/><g fill="rgba(255,255,255,.26)">${dots.join('')}</g><rect x="7.5" y="7.5" width="45" height="69" rx="3" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1"/></svg></div>`;
    }
    const red = c.s === 'h' || c.s === 'd', col = red ? '#D7263D' : '#1C1C1E', t = rkName(c.r);
    const corner = `<text x="7.5" y="17" font-size="${t.length > 1 ? 12.5 : 14}" font-weight="800" fill="${col}" font-family="system-ui, sans-serif" text-anchor="middle" transform="translate(${t.length > 1 ? 1.5 : 0} 0)">${t}</text>${suitG(c.s, 8, 25, 0.34, col)}`;
    const mid = c.r >= 11
      ? `<rect x="15" y="20" width="30" height="44" rx="4" fill="${red ? 'rgba(215,38,61,.08)' : 'rgba(28,28,30,.06)'}" stroke="${col}" stroke-opacity=".35"/><text x="30" y="47" font-size="22" font-weight="800" fill="${col}" font-family="Georgia, serif" text-anchor="middle">${t}</text>${suitG(c.s, 30, 58, 0.3, col)}${c.r === 13 || c.r === 12 ? `<path d="M23 27l2.5 3 4.5-5 4.5 5 2.5-3-1 6H24Z" fill="#E0A800"/>` : ''}`
      : suitG(c.s, 30, 42, c.r === 14 ? 1.15 : 0.95, col);
    return `<div class="${cls}${red ? ' red' : ''}"${o.attr || ''}><svg viewBox="0 0 60 84" role="img" aria-label="${t} ${SUIT_NAME[c.s]}"><rect x=".75" y=".75" width="58.5" height="82.5" rx="7" fill="#fff" stroke="#D9D9DE" stroke-width="1.5"/>${corner}<g transform="rotate(180 30 42)">${corner}</g>${mid}</svg></div>`;
  }

  /* ---------- иконки лобби ---------- */
  const W = 'fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"';
  const IC = {
    roulette: `<circle cx="24" cy="24" r="18" ${W}/><circle cx="24" cy="24" r="9" ${W}/>${Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return `<path d="M${(24 + 9 * Math.cos(a)).toFixed(1)} ${(24 + 9 * Math.sin(a)).toFixed(1)}L${(24 + 18 * Math.cos(a)).toFixed(1)} ${(24 + 18 * Math.sin(a)).toFixed(1)}" stroke="#fff" stroke-width="2" opacity=".7"/>`; }).join('')}<circle cx="24" cy="10.5" r="3.2" fill="#fff"/>`,
    slots: `<rect x="6" y="9" width="32" height="30" rx="6" ${W}/><path d="M16.5 15v18M27.5 15v18" stroke="#fff" stroke-width="2" opacity=".6"/><path d="M42 12v12" ${W}/><circle cx="42" cy="10" r="3" fill="#fff"/><path d="M11 21h2.5M21.5 21H24M32.5 21H35" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`,
    crash: `<path d="M6 40h36M6 40V8" stroke="#fff" stroke-width="2.5" opacity=".55" stroke-linecap="round"/><path d="M8 38c12-2 20-10 28-26" ${W}/><circle cx="36" cy="12" r="4" fill="#fff"/>`,
    mines: `${[0, 1, 2].map(i => [0, 1, 2].map(j => `<rect x="${7 + i * 12}" y="${7 + j * 12}" width="10" height="10" rx="2.5" fill="#fff" opacity="${(i + j) % 3 === 1 ? 1 : 0.35}"/>`).join('')).join('')}`,
    plinko: `${[0, 1, 2, 3].map(r => Array.from({ length: r + 2 }, (_, j) => `<circle cx="${24 + (j - (r + 1) / 2) * 9}" cy="${14 + r * 7}" r="1.9" fill="#fff" opacity=".8"/>`).join('')).join('')}<circle cx="28" cy="7" r="4" fill="#FFD23F"/><path d="M6 41h36" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`,
    dice: `<rect x="5" y="13" width="20" height="20" rx="5" ${W} transform="rotate(-12 15 23)"/><rect x="23" y="15" width="20" height="20" rx="5" fill="#fff" transform="rotate(10 33 25)"/><circle cx="15" cy="23" r="2.2" fill="#fff"/><circle cx="29" cy="20" r="1.9" fill="#555"/><circle cx="33" cy="25" r="1.9" fill="#555"/><circle cx="37" cy="30" r="1.9" fill="#555"/>`,
    hilo: `<rect x="7" y="9" width="18" height="26" rx="3" fill="#fff" opacity=".45" transform="rotate(-10 16 22)"/><rect x="19" y="11" width="18" height="26" rx="3" fill="#fff"/><path d="M41 18l3-4 3 4M41 30l3 4 3-4" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${suitG('h', 28, 24, 0.45, '#D7263D')}`,
    wheel: `<circle cx="24" cy="26" r="17" ${W}/>${Array.from({ length: 6 }, (_, i) => { const a = i * Math.PI / 3; return `<path d="M24 26L${(24 + 17 * Math.cos(a)).toFixed(1)} ${(26 + 17 * Math.sin(a)).toFixed(1)}" stroke="#fff" stroke-width="2" opacity=".7"/>`; }).join('')}<path d="M19 3h10l-5 8Z" fill="#fff"/><circle cx="24" cy="26" r="3.5" fill="#fff"/>`,
    poker: `<rect x="6" y="12" width="17" height="25" rx="3" fill="#fff" opacity=".4" transform="rotate(-16 14 24)"/><rect x="15" y="9" width="17" height="25" rx="3" fill="#fff" opacity=".7"/><rect x="24" y="11" width="17" height="25" rx="3" fill="#fff" transform="rotate(14 32 24)"/>${suitG('s', 33, 24, 0.42, '#1C1C1E')}`,
    coin: `<ellipse cx="24" cy="24" rx="16" ry="17" ${W}/><ellipse cx="24" cy="24" rx="10" ry="11" stroke="#fff" stroke-width="2" fill="none" opacity=".6"/><path d="M24 17v14M20 20.5l4-3.5" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none"/>`,
    bj: `<rect x="9" y="8" width="20" height="29" rx="3.5" fill="#fff" opacity=".45" transform="rotate(-10 19 22)"/><rect x="19" y="11" width="20" height="29" rx="3.5" fill="#fff"/><text x="29" y="31" font-size="12" font-weight="900" fill="#111" text-anchor="middle" font-family="system-ui, sans-serif">21</text>`,
  };
  const icSVG = id => `<svg viewBox="0 0 48 48" aria-hidden="true">${IC[id]}</svg>`;

  const META = {
    roulette: { name: 'Рулетка', sub: 'Европейская, 0–36', c: ['#12884C', '#065A2E'] },
    slots: { name: 'Слоты', sub: 'Три короны — джекпот', c: ['#D0245E', '#7B1040'] },
    crash: { name: 'Краш', sub: 'Забери до взрыва', c: ['#2647A8', '#0B1A4A'] },
    mines: { name: 'Мины', sub: 'Поле 5×5', c: ['#46566E', '#141C2B'] },
    plinko: { name: 'Плинко', sub: 'Шарик и штырьки', c: ['#7A33E0', '#3B0F8C'] },
    dice: { name: 'Кости', sub: 'Больше, меньше, семь', c: ['#C92A2A', '#7F1010'] },
    hilo: { name: 'Хай-лоу', sub: 'Старше или младше', c: ['#12857C', '#064E48'] },
    wheel: { name: 'Колесо фортуны', sub: 'Раз в день бесплатно', c: ['#E08A0B', '#93400E'] },
    poker: { name: 'Видео-покер', sub: 'Пара от вальта', c: ['#2563EB', '#1E2F80'] },
    coin: { name: 'Монетка', sub: 'Орёл или решка', c: ['#B7791F', '#6B3A10'] },
  };
  const ORDER = ['roulette', 'slots', 'crash', 'mines', 'plinko', 'dice', 'hilo', 'wheel', 'poker', 'coin'];

  /* ---------- оболочка ---------- */
  function headHTML(title, sub) {
    return `<header class="cz-head"><button class="icon-btn" data-act="cz-back" aria-label="${P.view === 'lobby' ? 'Закрыть казино' : 'К списку игр'}">${icon('back')}</button><div class="cz-ttl"><b>${esc(title)}</b><small id="cz-left">${esc(sub)}</small></div>${coinPill()}</header>`;
  }
  function open(el) {
    if (!pro()) { toast('Казино доступно в PRO-версии'); return; }
    const sc = el && el.closest && el.closest('.scrim'); if (sc) closeSheet(sc);
    if (P.el) return;
    const p = document.createElement('div');
    p.className = 'cz-panel'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-modal', 'true'); p.setAttribute('aria-label', 'Казино');
    ($('#app') || document.body).appendChild(p);
    P.el = p; lobby(); Snd.play('tap');
  }
  function closePanel() {
    if (!P.el) return;
    stopGame();
    const p = P.el; P.el = null; P.view = 'lobby';
    p.classList.add('out'); setTimeout(() => p.remove(), 260);
    flushLocal();
  }
  function back() { Snd.play('tap'); if (P.view !== 'lobby') lobby(); else closePanel(); }

  function lobby() {
    stopGame(); P.view = 'lobby';
    const c = C(), free = c.wheelDay !== dayKey();
    const tile = id => {
      const m = META[id], l = left(id);
      const badge = id === 'wheel' && free ? '<span class="cz-tl free">Бесплатно</span>' : `<span class="cz-tl${l ? '' : ' none'}">${l ? l + ' из ' + LIMIT : 'Завтра'}</span>`;
      return `<button class="cz-tile" data-act="cz-go" data-g="${id}" style="--t1:${m.c[0]};--t2:${m.c[1]}"><span class="cz-ti">${icSVG(id)}</span><b>${m.name}</b><small>${m.sub}</small>${badge}</button>`;
    };
    const bj = typeof ACT.bj === 'function' ? `<button class="cz-tile" data-act="cz-bj" style="--t1:#2B3240;--t2:#0B0E14"><span class="cz-ti">${icSVG('bj')}</span><b>21</b><small>Против дилера</small><span class="cz-tl">Стол</span></button>` : '';
    P.el.innerHTML = headHTML('Казино', 'Только игровые монеты') + `<div class="cz-scroll"><div class="cz-wrap">
<div class="cz-hero"><div class="cz-hero-t">Добро пожаловать за столы</div><p>Ставки — монетами из уроков, от 10 до 500. В каждой игре до ${LIMIT} раундов в день.</p></div>
${free ? `<button class="cz-free" data-act="cz-go" data-g="wheel"><span class="cz-ti">${icSVG('wheel')}</span><span class="cz-free-t"><b>Колесо фортуны</b><small>Сегодня прокрут бесплатный</small></span>${icon('next', 20)}</button>` : ''}
<div class="cz-grid">${ORDER.map(tile).join('')}${bj}</div>
<p class="cz-note">Математика честная: у казино небольшое преимущество, как в настоящем. Играй ради азарта, а монеты зарабатывай словами.</p>
</div></div>`;
  }
  function gameView(id, html) {
    P.view = id;
    P.el.innerHTML = headHTML(META[id].name, leftText(id)) + `<div class="cz-scroll"><div class="cz-wrap cz-g cz-${id}">${html}</div></div>`;
    const sc = $('.cz-scroll', P.el); if (sc) sc.scrollTop = 0;
  }
  const resHTML = t => `<div class="cz-res" id="cz-res" aria-live="polite">${t || ''}</div>`;

  /* =====================================================================
     1. РУЛЕТКА
     ===================================================================== */
  const RL_ORDER = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
  const RL_RED = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
  const rlCol = n => (n === 0 ? 'g' : RL_RED.has(n) ? 'r' : 'b');
  const RL_B = {
    red: { t: 'Красное', x: 2, p: 'красное', w: n => rlCol(n) === 'r' },
    black: { t: 'Чёрное', x: 2, p: 'чёрное', w: n => rlCol(n) === 'b' },
    even: { t: 'Чёт', x: 2, p: 'чёт', w: n => n > 0 && n % 2 === 0 },
    odd: { t: 'Нечет', x: 2, p: 'нечет', w: n => n % 2 === 1 },
    low: { t: '1–18', x: 2, p: '1–18', w: n => n >= 1 && n <= 18 },
    high: { t: '19–36', x: 2, p: '19–36', w: n => n >= 19 },
    d1: { t: '1–12', x: 3, p: 'первая дюжина', w: n => n >= 1 && n <= 12 },
    d2: { t: '13–24', x: 3, p: 'вторая дюжина', w: n => n >= 13 && n <= 24 },
    d3: { t: '25–36', x: 3, p: 'третья дюжина', w: n => n >= 25 },
  };
  const rlWin = (s, n) => (s.k === 'n' ? s.n === n : RL_B[s.k].w(n));
  const rlX = s => (s.k === 'n' ? 36 : RL_B[s.k].x);
  const rlName = s => (s.k === 'n' ? 'число ' + s.n : RL_B[s.k].p);
  const rlShort = s => (s.k === 'n' ? '№' + s.n : RL_B[s.k].t.toLowerCase());
  function rlWheel() {
    const a = 360 / 37, rad = d => d * Math.PI / 180;
    const pt = (r, d) => [(r * Math.sin(rad(d))).toFixed(2), (-r * Math.cos(rad(d))).toFixed(2)];
    let s = '';
    RL_ORDER.forEach((n, i) => {
      const a0 = (i - 0.5) * a, a1 = (i + 0.5) * a;
      const [x0, y0] = pt(106, a0), [x1, y1] = pt(106, a1), [x2, y2] = pt(70, a1), [x3, y3] = pt(70, a0);
      s += `<path d="M${x0} ${y0}A106 106 0 0 1 ${x1} ${y1}L${x2} ${y2}A70 70 0 0 0 ${x3} ${y3}Z" fill="${n === 0 ? '#1E9E57' : RL_RED.has(n) ? '#C8233A' : '#18181C'}"/>`;
      const [tx, ty] = pt(97, i * a);
      s += `<text x="${tx}" y="${ty}" transform="rotate(${(i * a).toFixed(2)} ${tx} ${ty})" class="rl-num">${n}</text>`;
      const [lx0, ly0] = pt(70, a0), [lx1, ly1] = pt(88, a0);
      s += `<path d="M${lx0} ${ly0}L${lx1} ${ly1}" stroke="#E7C36A" stroke-width=".9"/>`;
    });
    const spokes = Array.from({ length: 4 }, (_, i) => `<rect x="-2.2" y="-46" width="4.4" height="92" rx="2.2" fill="#E7C36A" transform="rotate(${i * 45})"/>`).join('');
    return `<g class="rl-wheel" id="rl-wheel">${s}<circle r="79" fill="none" stroke="rgba(0,0,0,.28)" stroke-width="18"/><circle r="88" fill="none" stroke="#E7C36A" stroke-width="1"/><circle r="70" fill="#7A4A22" stroke="#E7C36A" stroke-width="1.5"/><circle r="58" fill="#8F5A2B"/>${spokes}<circle r="12" fill="#E7C36A"/><circle r="5" fill="#B8862F"/></g>`;
  }
  function roulette() {
    G.crew = crew(3); G.sel = G.sel || null;
    const ob = k => `<button class="rl-b${k === 'red' ? ' r' : k === 'black' ? ' k' : ''}" data-act="cz-rl" data-k="${k}" aria-pressed="false">${RL_B[k].t}<small>×${RL_B[k].x}</small></button>`;
    const nums = `<button class="rl-n g" data-act="cz-rl" data-k="n" data-n="0" aria-pressed="false">0</button>` + Array.from({ length: 36 }, (_, i) => `<button class="rl-n ${rlCol(i + 1)}" data-act="cz-rl" data-k="n" data-n="${i + 1}" aria-pressed="false">${i + 1}</button>`).join('');
    gameView('roulette', `<div class="cz-felt rl-felt"><div class="rl-box"><svg class="rl-svg" viewBox="-120 -120 240 240" aria-hidden="true"><circle r="118" fill="#4A2A12"/><circle r="114" fill="#6B3D1A" stroke="#E7C36A" stroke-width="1.5"/><circle r="106.5" fill="#2A1608"/>${rlWheel()}<g class="rl-ballrot" id="rl-ballrot"><circle class="rl-ball" id="rl-ball" r="5" cy="0" fill="#fff" stroke="#C9C9C9" stroke-width="1"/></g></svg><div class="rl-ptr"></div><div class="rl-out" id="rl-out"></div></div><div class="rl-hist" id="rl-hist" aria-label="Последние числа"></div></div>
${crewHTML('За столом')}${resHTML('Выбери ставку и крути колесо')}
<div class="rl-bets cz-lk"><div class="rl-row c2">${ob('red')}${ob('black')}</div><div class="rl-row c4">${['even', 'odd', 'low', 'high'].map(ob).join('')}</div><div class="rl-row c3">${['d1', 'd2', 'd3'].map(ob).join('')}</div>
<details class="rl-more"><summary>Число <small>×36</small></summary><div class="rl-grid">${nums}</div></details></div>
${betHTML()}<button class="btn btn-primary btn-lg cz-go" id="cz-go" data-act="cz-rl-spin">Крутить</button>`);
    G.rw = 0; G.rb = 0; G.hist = [];
    const ball = $('#rl-ball'); ball.style.transform = 'translateY(-110px)';
    G.onBet = rlLabel; rlLabel();
  }
  function rlLabel() {
    const b = $('#cz-go'); if (!b) return;
    b.textContent = G.sel ? `Крутить · ${rlName(G.sel)} · ${betVal()}` : 'Выбери ставку';
    b.disabled = !G.sel;
    $$('.cz-roulette [data-act="cz-rl"]').forEach(x => {
      const on = !!G.sel && x.dataset.k === G.sel.k && (G.sel.k !== 'n' || +x.dataset.n === G.sel.n);
      x.setAttribute('aria-pressed', String(on));
    });
  }
  function rlPick(el) {
    if (G.busy) return;
    G.sel = el.dataset.k === 'n' ? { k: 'n', n: +el.dataset.n } : { k: el.dataset.k };
    Snd.play('tap'); vib(5); rlLabel();
  }
  function npcRl() {
    const r = R();
    if (r < 0.45) return { k: R() < 0.5 ? 'red' : 'black' };
    if (r < 0.63) return { k: rp(['even', 'odd', 'low', 'high']) };
    if (r < 0.83) return { k: rp(['d1', 'd2', 'd3']) };
    return { k: 'n', n: ri(37) };
  }
  function rlSpin() {
    if (G.busy || !ok()) return;
    if (!G.sel) { toast('Выбери, на что ставишь'); return; }
    const bet = betVal(); if (!take('roulette', bet)) return;
    busy(true);
    const sel = G.sel, i = ri(37), n = RL_ORDER[i], won = rlWin(sel, n), pay = won ? bet * rlX(sel) : 0;
    G.settle = () => credit(pay);
    const nb = G.crew.map((p, j) => { const s = npcRl(p), amt = npcAmt(p); nBet(j, rlShort(s), amt); return { i: j, s, amt }; });
    const out = $('#rl-out'); out.className = 'rl-out'; out.textContent = '';
    res('Ставки приняты…');
    const dur = D(5200), a = 360 / 37;
    const wheel = $('#rl-wheel'), rot = $('#rl-ballrot'), ball = $('#rl-ball');
    G.rw += 360 * 2 + ri(360);
    const target = G.rw + i * a;
    const d = (((G.rb - target) % 360) + 360) % 360;
    G.rb = G.rb - d - 360 * 4;
    wheel.style.transition = `transform ${dur}ms cubic-bezier(.12,.6,.2,1)`; wheel.style.transform = `rotate(${G.rw}deg)`;
    rot.style.transition = `transform ${dur}ms cubic-bezier(.1,.5,.16,1)`; rot.style.transform = `rotate(${G.rb}deg)`;
    ball.style.transition = 'none'; ball.style.transform = 'translateY(-110px)'; void ball.getBoundingClientRect();
    ball.style.transition = `transform ${Math.round(dur * 0.3)}ms cubic-bezier(.5,0,.4,1.5) ${Math.round(dur * 0.62)}ms`; ball.style.transform = 'translateY(-79px)';
    if (!RM()) { let t = 0, gap = 40; while (t < dur - 200) { later(sfx.tick, t); t += gap; gap *= 1.075; } }
    later(() => {
      G.settle = null;
      sfx.thud();
      out.textContent = n; out.className = 'rl-out on ' + rlCol(n);
      G.hist.unshift(n); G.hist = G.hist.slice(0, 12);
      $('#rl-hist').innerHTML = G.hist.map((x, k) => `<span class="rl-h ${rlCol(x)}${k ? '' : ' new'}">${x}</span>`).join('');
      const cn = rlCol(n) === 'g' ? 'зеро' : rlCol(n) === 'r' ? 'красное' : 'чёрное';
      if (won) res(`${n}, ${cn} — выигрыш <b>+${nf(pay)}</b>`, 'win'); else res(`${n}, ${cn} — ставка не сыграла`, 'lose');
      payout(pay, bet, out, 'Рулетка · ' + n);
      chatter(nb.map(r => { const w = rlWin(r.s, n); return { i: r.i, won: w, amt: r.amt, pay: w ? r.amt * rlX(r.s) : 0, p: rlName(r.s) }; }), won);
      busy(false); rlLabel();
    }, dur + 120);
  }

  /* =====================================================================
     2. СЛОТЫ
     ===================================================================== */
  const SL = [['crown', 4], ['chest', 8], ['star', 12], ['coin', 16], ['a', 20], ['b', 20], ['c', 20]];
  const SL_CH = { a: 'mochi', b: 'cat', c: 'frog' };
  const SL_N = { crown: 'короны', chest: 'сундука', star: 'звезды', coin: 'монеты' };
  const SYM = {
    crown: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M7 35 5 14l11 9 8-14 8 14 11-9-2 21Z" fill="#FFC21A" stroke="#B37A00" stroke-width="2.5" stroke-linejoin="round"/><rect x="7" y="34" width="34" height="6" rx="2" fill="#F0A800" stroke="#B37A00" stroke-width="2"/><circle cx="24" cy="26" r="3.2" fill="#E5384F"/><circle cx="14.5" cy="28" r="2.2" fill="#2F7DE1"/><circle cx="33.5" cy="28" r="2.2" fill="#2F7DE1"/></svg>',
    chest: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M6 21c0-7 5-11 18-11s18 4 18 11Z" fill="#C0743A" stroke="#6E3A14" stroke-width="2.5" stroke-linejoin="round"/><rect x="6" y="20" width="36" height="20" rx="3" fill="#A35A26" stroke="#6E3A14" stroke-width="2.5"/><rect x="7.5" y="19" width="33" height="4.5" fill="#F2B632"/><rect x="20" y="18" width="8" height="13" rx="2" fill="#F2B632" stroke="#9A6A00" stroke-width="1.5"/><circle cx="24" cy="25.5" r="1.8" fill="#6E3A14"/></svg>',
    star: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 5l5.6 11.6 12.7 1.7-9.3 8.8 2.3 12.6L24 33.6l-11.3 6.1 2.3-12.6-9.3-8.8 12.7-1.7Z" fill="#FFD23F" stroke="#E08A00" stroke-width="2.5" stroke-linejoin="round"/></svg>',
    coin: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="#F2A900"/><circle cx="12" cy="12" r="8" fill="#FFD23F"/><path d="M12 6.5v11M9.5 8.5 12 6.5" stroke="#C98600" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg>',
  };
  const slSym = k => SYM[k] || `<span class="sl-ch">${ava(SL_CH[k])}</span>`;
  function slRoll() { let r = R() * 100; for (const [k, w] of SL) { r -= w; if (r < 0) return k; } return 'c'; }
  function slPay(s) {
    const [x, y, z] = s, cr = s.filter(v => v === 'crown').length, co = s.filter(v => v === 'coin').length, ch = s.every(v => 'abc'.includes(v));
    if (x === y && y === z) {
      if (x === 'crown') return { x: 250, n: 'Три короны — джекпот!', jack: true };
      if (SL_N[x]) return { x: { chest: 40, star: 20, coin: 12 }[x], n: 'Три ' + SL_N[x] };
      return { x: 8, n: 'Три ' + charName(SL_CH[x]) };
    }
    if (cr === 2) return { x: 8, n: 'Две короны' };
    if (ch) return { x: 2, n: 'Три героя' };
    if (co === 2) return { x: 2, n: 'Две монеты' };
    if (cr === 1) return { x: 1, n: 'Корона вернула ставку' };
    return { x: 0, n: '' };
  }
  const slCells = list => list.map(k => `<div class="sl-cell">${slSym(k)}</div>`).join('');
  function slots() {
    G.crew = crew(4);
    G.vis = [0, 1, 2].map(() => [slRoll(), slRoll(), slRoll()]);
    const tri = (k, n) => Array.from({ length: n }, () => `<span class="sl-mini">${slSym(k)}</span>`).join('');
    const row = (l, x) => `<div class="cz-pt-r"><span class="cz-pt-s">${l}</span><b>×${x}</b></div>`;
    const any = '<span class="sl-mini sl-any">любой</span>';
    gameView('slots', `<div class="cz-felt sl-felt"><div class="sl-top"><span>ДЖЕКПОТ</span><b>×250</b></div><div class="sl-mach" id="sl-mach">${[0, 1, 2].map(i => `<div class="sl-reel"><div class="sl-strip" id="sl-s${i}">${slCells(G.vis[i])}</div></div>`).join('')}<div class="sl-line"></div></div></div>
${resHTML('Три в ряд по центральной линии')}${betHTML()}<button class="btn btn-primary btn-lg cz-go" id="cz-go" data-act="cz-sl-spin">Крутить</button>
<details class="cz-pt"><summary>Таблица выплат</summary>${row(tri('crown', 3), 250)}${row(tri('chest', 3), 40)}${row(tri('star', 3), 20)}${row(tri('coin', 3), 12)}${row(tri('a', 3) + ' и др.', 8)}${row(tri('crown', 2) + any, 8)}${row('<span class="sl-mini">' + slSym('a') + '</span><span class="sl-mini">' + slSym('b') + '</span><span class="sl-mini">' + slSym('c') + '</span> любые герои', 2)}${row(tri('coin', 2) + any, 2)}${row(tri('crown', 1) + any + any, 1)}<p class="cz-pt-n">Выплата — ставка × множитель. Казино в среднем оставляет себе около 3%.</p></details>
${crewHTML('У соседних автоматов', false).replace('<div class="cz-chat"', '<div class="sl-feed" id="sl-feed"></div><div class="cz-chat"')}`);
    G.onBet = () => { const b = $('#cz-go'); if (b) b.textContent = `Крутить · ${betVal()}`; };
    G.onBet();
    const loop = () => { slFeed(); later(loop, D(2800 + ri(4200)) + (RM() ? 4000 : 0)); };
    later(loop, 900);
  }
  function slFeed() {
    const box = $('#sl-feed'); if (!box || !G.crew) return;
    const i = ri(G.crew.length), p = G.crew[i], amt = npcAmt(p), r = [slRoll(), slRoll(), slRoll()], pr = slPay(r), win = Math.floor(amt * pr.x);
    p.net += win - amt;
    const d = document.createElement('div'); d.className = 'sl-fe';
    d.innerHTML = `<span class="cz-ava sm">${ava(p.id)}</span><span class="sl-ft"><b>${esc(p.name)}</b> ${win > amt ? `<em class="z-up">+${nf(win - amt)}</em> · ${esc(pr.n.toLowerCase())}` : win === amt ? 'вернул ставку' : `−${amt}`}</span><span class="sl-fr">${r.map(k => `<span class="sl-mini">${slSym(k)}</span>`).join('')}</span>`;
    box.prepend(d); while (box.children.length > 4) box.lastChild.remove();
    if (win >= amt * 8 && R() < 0.8) talk(i, 'win');
    else if (win > amt && R() < 0.3) talk(i, 'win');
    else if (win === 0 && R() < 0.12) talk(i, 'lose');
  }
  function slSpin() {
    if (G.busy || !ok()) return;
    const bet = betVal(); if (!take('slots', bet)) return;
    busy(true);
    const resu = [slRoll(), slRoll(), slRoll()], pr = slPay(resu), pay = Math.floor(bet * pr.x);
    G.settle = () => credit(pay);
    const mach = $('#sl-mach'); mach.classList.remove('win', 'jack');
    res('Крутим…');
    let maxd = 0;
    resu.forEach((k, i) => {
      const strip = $('#sl-s' + i);
      const cells = G.vis[i].concat(Array.from({ length: 12 + i * 5 }, slRoll), [slRoll(), k, slRoll()]);
      strip.innerHTML = slCells(cells);
      strip.style.transition = 'none'; strip.style.transform = 'translateY(0)'; void strip.offsetWidth;
      const dur = D(1000 + i * 480); maxd = Math.max(maxd, dur);
      strip.classList.add('z-spin');
      strip.style.transition = `transform ${dur}ms cubic-bezier(.22,.65,.32,1.06)`;
      strip.style.transform = `translateY(${-((cells.length - 3) / cells.length) * 100}%)`;
      G.vis[i] = cells.slice(-3);
      later(() => { strip.classList.remove('z-spin'); sfx.stop(); vib(6); }, dur - 60);
    });
    if (!RM()) for (let t = 0; t < maxd - 250; t += 75) later(sfx.tick, t);
    later(() => {
      G.settle = null;
      if (pay > 0) { mach.classList.add(pr.jack ? 'jack' : 'win'); res(`${esc(pr.n)} — <b>+${nf(pay)}</b>`, pay > bet ? 'win' : ''); }
      else res('Пусто. Ещё разок?', 'lose');
      payout(pay, bet, mach, pr.n, pr.jack);
      if (pay > bet * 4 && R() < 0.8) later(() => talk(ri(G.crew.length), 'youWin'), D(600));
      busy(false);
    }, maxd + 80);
  }

  /* =====================================================================
     3. КРАШ
     ===================================================================== */
  const CK = 0.12, AUTO = [0, 1.5, 2, 3, 5, 10];
  const crM = () => Math.exp(CK * ((performance.now() - G.t0) / 1000));
  function crash() {
    G.crew = crew(4); G.phase = 'idle'; G.hist = [];
    const c = C(); if (!AUTO.includes(c.auto)) c.auto = 0;
    gameView('crash', `<div class="cz-felt cr-felt" id="cr-felt"><svg class="cr-svg" viewBox="0 0 320 180" aria-hidden="true"><defs><linearGradient id="cz-crg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5EE1A0" stop-opacity=".45"/><stop offset="1" stop-color="#5EE1A0" stop-opacity="0"/></linearGradient></defs>
${[0, 1, 2, 3].map(k => `<path d="M30 ${12 + k * 52}H314" stroke="rgba(255,255,255,.09)" stroke-width="1"/>`).join('')}<text class="cr-y" id="cr-y0" x="25" y="171">1×</text><text class="cr-y" id="cr-y1" x="25" y="93">1,5×</text><text class="cr-y" id="cr-y2" x="25" y="16">2×</text>
<path id="cr-area" fill="url(#cz-crg)" d=""/><path id="cr-path" fill="none" stroke="#5EE1A0" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" d=""/><circle id="cr-dot" r="6" cx="30" cy="168" fill="#fff"/></svg>
<div class="cr-m" id="cr-m">1,00×</div><div class="cr-st" id="cr-st">Сделай ставку</div><div class="cr-hist" id="cr-hist"></div></div>
${crewHTML('В этом раунде')}${resHTML('Множитель растёт, пока не взорвётся. Успей забрать!')}
<div class="cz-sub cz-lk"><span class="cz-lbl">Авто-вывод</span><div class="cz-seg" id="cr-auto">${AUTO.map(v => `<button data-act="cz-cr-auto" data-v="${v}" aria-pressed="${c.auto === v}">${v ? fx(v).replace(/,?0+×$/, '×') : 'Нет'}</button>`).join('')}</div></div>
${betHTML()}<button class="btn btn-primary btn-lg cz-go" id="cz-go" data-act="cz-cr-go">Ставка</button>`);
    G.onBet = crLabel; crLabel();
    G.crew.forEach((p, i) => nBet(i, 'ждёт раунд'));
  }
  function crLabel() {
    const b = $('#cz-go'); if (!b) return;
    if (G.phase === 'fly' && !G.cashed) { b.className = 'btn btn-lg cz-go cz-cash'; b.textContent = `Забрать ${nf(Math.floor(G.bet * Math.min(crM(), G.cp)))}`; }
    else if (G.phase === 'fly') { b.className = 'btn btn-lg cz-go cz-soft'; b.disabled = true; b.textContent = `Забрано +${nf(G.cashed)}`; }
    else { b.className = 'btn btn-primary btn-lg cz-go'; b.disabled = false; b.textContent = `${G.phase === 'done' ? 'Ещё раунд' : 'Ставка'} · ${betVal()}`; }
  }
  function npcTarget(p) {
    const r = p.risk, u = R();
    const t = r < 0.3 ? 1.1 + u * 0.7 : r < 0.6 ? 1.4 + u * 1.9 : r < 0.85 ? 1.8 + u * u * 9 : 2.5 + u * u * 30;
    return Math.floor(t * 100) / 100;
  }
  function crGo() {
    if (!ok()) return;
    if (G.phase === 'fly') { crCash(); return; }
    if (G.busy) return;
    const bet = betVal(); if (!take('crash', bet)) return;
    let cp = Math.floor((0.97 / (1 - R())) * 100) / 100;
    cp = clamp(cp, 1, 1000);
    Object.assign(G, { phase: 'fly', cp, bet, cashed: 0, t0: performance.now(), lastTick: 0, said: {}, advAt: 1.5 + R() * 1.2 });
    busy(true);
    $('#cr-felt').classList.remove('boom', 'cashed');
    $('#cr-st').textContent = 'Летим!';
    res('Жми «Забрать», пока не взорвалось');
    G.crew.forEach((p, i) => { p.amt = npcAmt(p); p.tg = npcTarget(p); p.out = 0; nBet(i, 'в игре', p.amt); });
    G.settle = () => { if (G.phase === 'fly' && !G.cashed) { const m = crM(); if (m < G.cp) credit(Math.floor(G.bet * m)); } };
    crLabel();
    frame(crTick);
  }
  function crTick() {
    let m = crM();
    if (m >= G.cp) { crDraw(Math.log(G.cp) / CK, G.cp); crBoom(); return false; }
    const t = (performance.now() - G.t0) / 1000;
    const auto = C().auto;
    if (!G.cashed && auto && m >= auto) crCash(auto);
    G.crew.forEach((p, i) => {
      if (p.out || m < p.tg) return;
      p.out = p.tg; const win = Math.floor(p.amt * p.tg);
      nBet(i, 'забрал ' + fx(p.tg)); nRes(i, win - p.amt);
      if (!G.said.cash && R() < 0.6) { G.said.cash = 1; talk(i, 'cash', { x: fx(p.tg) }); }
    });
    if (!G.said.hold && m >= 2) {
      G.said.hold = 1;
      const ins = G.crew.map((p, i) => i).filter(i => !G.crew[i].out);
      if (ins.length && R() < 0.75) { const i = rp(ins); talk(i, 'hold', { x: fx(G.crew[i].tg) }); }
    }
    if (!G.said.adv && !G.cashed && m >= G.advAt) {
      G.said.adv = 1;
      if (R() < 0.7) { const ids = G.crew.map((p, i) => i).sort((a, b) => G.crew[a].risk - G.crew[b].risk); talk(ids[0], 'advise'); }
    }
    const step = Math.floor(m * 10);
    if (step !== G.lastTick && !RM()) { G.lastTick = step; sfx.rise(m); }
    crDraw(t, m);
    if (!G.cashed) crLabel();
  }
  function crDraw(t, m) {
    const xmax = Math.max(8, t * 1.15), ymax = Math.max(2, m * 1.18);
    const X = s => 30 + (s / xmax) * 282, Y = v => 168 - ((v - 1) / (ymax - 1)) * 156;
    const N = 40; let d = '';
    for (let j = 0; j <= N; j++) { const s = (t * j) / N; d += (j ? 'L' : 'M') + X(s).toFixed(1) + ' ' + Y(Math.exp(CK * s)).toFixed(1); }
    const ex = X(t), ey = Y(m);
    $('#cr-path').setAttribute('d', d);
    $('#cr-area').setAttribute('d', d + `L${ex.toFixed(1)} 168L30 168Z`);
    const dot = $('#cr-dot'); dot.setAttribute('cx', ex.toFixed(1)); dot.setAttribute('cy', ey.toFixed(1));
    $('#cr-y1').textContent = fx(1 + (ymax - 1) / 2).replace(/,?0+×$/, '×');
    $('#cr-y2').textContent = fx(ymax).replace(/,?0+×$/, '×');
    $('#cr-m').textContent = fx(m);
  }
  function crCash(at) {
    if (G.phase !== 'fly' || G.cashed) return;
    const m = at || crM(); if (m >= G.cp) return;
    const win = Math.floor(G.bet * m);
    G.cashed = win;
    $('#cr-felt').classList.add('cashed');
    $('#cr-st').textContent = 'Ты забрал на ' + fx(m);
    res(`Забрано на ${fx(m)} — <b>+${nf(win)}</b>`, 'win');
    payout(win, G.bet, $('#cr-m'), 'Краш · ' + fx(m));
    if (R() < 0.5) later(() => talk(ri(G.crew.length), 'youWin'), D(500));
    crLabel();
  }
  function crBoom() {
    G.phase = 'done'; G.settle = null;
    const felt = $('#cr-felt'); felt.classList.add('boom');
    $('#cr-m').textContent = fx(G.cp);
    $('#cr-st').textContent = G.cp <= 1 ? 'Взрыв на старте!' : 'Взрыв на ' + fx(G.cp);
    sfx.boom(); vib([40, 30, 60]);
    const lost = G.crew.map((p, i) => i).filter(i => !G.crew[i].out);
    lost.forEach(i => { nBet(i, 'сгорело'); nRes(i, -G.crew[i].amt); });
    if (lost.length && R() < 0.8) talk(rp(lost), 'bust');
    if (!G.cashed) {
      res(`Взорвалось на ${fx(G.cp)}. Ставка ${nf(G.bet)} сгорела`, 'lose');
      Snd.play('lose');
      const ids = G.crew.map((p, i) => i).filter(i => !lost.includes(i));
      if (R() < 0.6) later(() => talk(ids.length ? rp(ids) : ri(G.crew.length), 'youLose'), D(800));
    }
    G.hist.unshift(G.cp); G.hist = G.hist.slice(0, 8);
    $('#cr-hist').innerHTML = G.hist.map(v => `<span class="${v < 2 ? 'lo' : 'hi'}">${fx(v)}</span>`).join('');
    later(() => { busy(false); crLabel(); }, D(700));
    crLabel(); const b = $('#cz-go'); if (b) b.disabled = true;
  }

  /* =====================================================================
     4. МИНЫ
     ===================================================================== */
  const mnX = (m, k) => { let f = 1; for (let i = 0; i < k; i++) f *= (25 - i) / (25 - m - i); return 0.97 * f; };
  const GEM = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M8 15 14 7h12l6 8-12 18Z" fill="#3EE08F"/><path d="M8 15h24L20 33Z" fill="#1FB870"/><path d="M14 7l-2 8h16l-2-8" fill="#8FF5C2" opacity=".75"/></svg>';
  const BOMB = '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="19" cy="23" r="11" fill="#1A1A1F"/><circle cx="15" cy="19" r="3" fill="#fff" opacity=".35"/><path d="M26 14l4-4" stroke="#8A6A3A" stroke-width="3" stroke-linecap="round"/><circle cx="31" cy="9" r="3" fill="#FF8A00"/><circle cx="31" cy="9" r="1.4" fill="#FFE27A"/></svg>';
  function mines() {
    const c = C(); if (!(c.mn >= 1 && c.mn <= 10)) c.mn = 3;
    G.phase = 'idle';
    gameView('mines', `<div class="cz-felt mn-felt"><div class="mn-info" id="mn-info"></div><div class="mn-grid" id="mn-grid">${Array.from({ length: 25 }, (_, i) => `<button class="mn-t" data-act="cz-mn" data-i="${i}" aria-label="Клетка ${i + 1}"><span class="mn-in"></span></button>`).join('')}</div></div>
${resHTML('Открывай клетки и не попадись на мину')}
<div class="cz-sub cz-lk"><span class="cz-lbl">Мин на поле</span><div class="cz-step"><button class="cz-st" data-act="cz-mn-n" data-d="-1" aria-label="Меньше мин">−</button><b id="mn-n">${c.mn}</b><button class="cz-st" data-act="cz-mn-n" data-d="1" aria-label="Больше мин">+</button></div></div>
${betHTML()}<button class="btn btn-primary btn-lg cz-go" id="cz-go" data-act="cz-mn-go">Играть</button>`);
    G.onBet = mnUI; mnUI();
  }
  function mnUI() {
    const c = C(), m = G.phase === 'play' ? G.m : c.mn, k = G.k || 0;
    const inf = $('#mn-info'), b = $('#cz-go'); if (!inf || !b) return;
    if (G.phase === 'play') {
      inf.innerHTML = `<span>Открыто <b>${k}</b></span><span>Сейчас <b>${k ? fx(mnX(m, k)) : '—'}</b></span><span>Дальше <b>${fx(mnX(m, k + 1))}</b></span>`;
      b.className = 'btn btn-lg cz-go ' + (k ? 'cz-cash' : 'cz-soft');
      b.disabled = !k; b.textContent = k ? `Забрать ${nf(Math.floor(G.bet * mnX(m, k)))}` : 'Открой клетку';
    } else {
      inf.innerHTML = `<span>Мин <b>${m}</b></span><span>Первая клетка <b>${fx(mnX(m, 1))}</b></span><span>Шанс <b>${Math.round((25 - m) / 25 * 100)}%</b></span>`;
      b.className = 'btn btn-primary btn-lg cz-go'; b.disabled = false; b.textContent = `Играть · ${betVal()}`;
    }
  }
  function mnN(el) {
    if (G.busy) return;
    const c = C(); c.mn = clamp((c.mn || 3) + +el.dataset.d, 1, 10); mark('p', false);
    $('#mn-n').textContent = c.mn; Snd.play('tap'); mnUI();
  }
  function mnGo() {
    if (!ok()) return;
    if (G.phase === 'play') { if (G.k) mnCash(); return; }
    const bet = betVal(); if (!take('mines', bet)) return;
    const m = C().mn, cells = shuffle(Array.from({ length: 25 }, (_, i) => i));
    Object.assign(G, { phase: 'play', bet, m, k: 0, mines: new Set(cells.slice(0, m)), open: new Set() });
    busy(true);
    $$('#mn-grid .mn-t').forEach(t => { t.className = 'mn-t live'; t.querySelector('.mn-in').innerHTML = ''; });
    G.settle = () => { if (G.phase === 'play') credit(G.k ? Math.floor(G.bet * mnX(G.m, G.k)) : G.bet); };
    res('Поле готово. Удачи!');
    mnUI();
  }
  function mnTap(el) {
    if (G.phase !== 'play') { if (G.phase !== 'busy') { res('Сначала сделай ставку'); Snd.play('tap'); } return; }
    const i = +el.dataset.i; if (G.open.has(i)) return;
    G.open.add(i);
    if (G.mines.has(i)) {
      G.phase = 'over'; G.settle = null;
      el.className = 'mn-t boom'; el.querySelector('.mn-in').innerHTML = BOMB;
      sfx.boom(); vib([50, 30, 60]);
      later(() => mnReveal(i), D(350));
      res(`Мина! Ставка ${nf(G.bet)} сгорела`, 'lose'); Snd.play('lose');
      busy(false); G.k = 0;
      const b = $('#cz-go'); b.className = 'btn btn-primary btn-lg cz-go'; b.textContent = `Ещё раз · ${betVal()}`; b.disabled = false;
      return;
    }
    G.k++;
    el.className = 'mn-t gem'; el.querySelector('.mn-in').innerHTML = GEM;
    sfx.gem(G.k); vib(6);
    if (G.k >= 25 - G.m) { mnCash(); return; }
    mnUI();
  }
  function mnReveal(hit) {
    $$('#mn-grid .mn-t').forEach((t, i) => {
      if (G.open.has(i) && i !== hit) return;
      if (i === hit) return;
      t.className = 'mn-t shown ' + (G.mines.has(i) ? 'bomb' : 'gem'); t.querySelector('.mn-in').innerHTML = G.mines.has(i) ? BOMB : GEM;
    });
  }
  function mnCash() {
    if (G.phase !== 'play' || !G.k) return;
    const mult = mnX(G.m, G.k), win = Math.floor(G.bet * mult);
    G.phase = 'over'; G.settle = null; busy(false);
    res(`${G.k} ${plural(G.k, 'клетка', 'клетки', 'клеток')}, ${fx(mult)} — <b>+${nf(win)}</b>`, 'win');
    payout(win, G.bet, $('#mn-grid'), 'Мины · ' + fx(mult));
    mnReveal(-1);
    G.k = 0;
    const b = $('#cz-go'); b.className = 'btn btn-primary btn-lg cz-go'; b.textContent = `Ещё раз · ${betVal()}`; b.disabled = false;
  }

  /* =====================================================================
     5. ПЛИНКО
     ===================================================================== */
  const PL = {
    8: { low: [5.5, 1.9, 1.1, 1, 0.5], mid: [12, 3, 1.25, 0.7, 0.4], high: [28, 4, 1.45, 0.3, 0.2] },
    10: { low: [8.9, 3, 1.4, 1, 1, 0.5], mid: [20, 5, 2, 1.35, 0.6, 0.4], high: [70, 10, 3, 0.88, 0.3, 0.2] },
    12: { low: [10, 3, 1.6, 1.3, 1.1, 0.92, 0.6], mid: [30, 10, 4, 2, 1.05, 0.6, 0.3], high: [150, 24, 8, 2, 0.68, 0.2, 0.2] },
  };
  const plMult = (n, k) => { const h = PL[n][k]; return h.concat(h.slice(0, -1).reverse()); };
  const RISK_N = { low: 'Низкий', mid: 'Средний', high: 'Высокий' };
  const mTxt = v => (v >= 10 ? String(Math.round(v)) : String(v).replace('.', ','));
  function plinko() {
    const c = C(); if (![8, 10, 12].includes(c.pr)) c.pr = 10; if (!PL[8][c.pk]) c.pk = 'mid';
    G.crew = crew(3); G.balls = []; G.flash = {}; G.slotHit = {};
    gameView('plinko', `<div class="cz-felt pl-felt"><canvas id="pl-cv" aria-label="Доска плинко"></canvas></div>
${crewHTML('Бросают рядом')}${resHTML('Шарик падает через штырьки в лунку с множителем')}
<div class="cz-sub pl-set"><span class="cz-lbl">Риск</span><div class="cz-seg">${['low', 'mid', 'high'].map(k => `<button data-act="cz-pl-set" data-k="pk" data-v="${k}" aria-pressed="${c.pk === k}">${RISK_N[k]}</button>`).join('')}</div></div>
<div class="cz-sub pl-set"><span class="cz-lbl">Лунок</span><div class="cz-seg">${[8, 10, 12].map(n => `<button data-act="cz-pl-set" data-k="pr" data-v="${n}" aria-pressed="${c.pr === n}">${n + 1}</button>`).join('')}</div></div>
${betHTML()}<button class="btn btn-primary btn-lg cz-go" id="cz-go" data-act="cz-pl-go">Бросить</button>`);
    G.onBet = () => { const b = $('#cz-go'); if (b) b.textContent = `Бросить · ${betVal()}`; };
    G.onBet();
    plGeo(); plDraw();
  }
  function plGeo() {
    const cv = $('#pl-cv'); if (!cv) return;
    const c = C(), n = c.pr, w = Math.max(240, cv.parentElement.clientWidth - 16);
    const s = w / (n + 2), dy = s * 0.86, top = s * 1.1, slotH = Math.max(22, s * 0.95);
    const h = top + (n - 1) * dy + s * 0.75 + slotH + 6;
    const r = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(w * r); cv.height = Math.round(h * r); cv.style.width = w + 'px'; cv.style.height = h + 'px';
    G.geo = { cv, ctx: cv.getContext('2d'), r, w, h, n, s, dy, top, slotY: top + (n - 1) * dy + s * 0.75, slotH, pr: Math.max(2.2, s * 0.1), br: Math.max(4.5, s * 0.22), mult: plMult(n, c.pk) };
  }
  function plSlotCol(p, n) {
    const t = Math.abs(p - n / 2) / (n / 2);
    return `hsl(${Math.round(48 - 62 * t)}, 95%, ${Math.round(58 - 6 * t)}%)`;
  }
  function plPos(b, now) {
    const g = G.geo, at = (r, p) => [g.w / 2 + (p - r / 2) * g.s, g.top + r * g.dy - g.pr - g.br];
    const t = clamp((now - b.t0) / b.dur, 0, 1);
    if (b.seg < 0) { const a = [g.w / 2 + b.jit, g.top - g.s * 1.05], e = at(0, 0); return [a[0] + (e[0] - a[0]) * t, a[1] + (e[1] - a[1]) * t * t]; }
    const a = at(b.seg, b.pos[b.seg]);
    const e = b.seg < g.n - 1 ? at(b.seg + 1, b.pos[b.seg + 1]) : [g.w / 2 + (b.pos[g.n] - g.n / 2) * g.s, g.slotY + g.slotH * 0.42];
    return [a[0] + (e[0] - a[0]) * t, a[1] + (e[1] - a[1]) * t - g.s * 0.42 * 4 * t * (1 - t)];
  }
  function plDraw(now) {
    const g = G.geo; if (!g) return;
    now = now || performance.now();
    const x = g.ctx; x.setTransform(g.r, 0, 0, g.r, 0, 0); x.clearRect(0, 0, g.w, g.h);
    for (let r = 0; r < g.n; r++) for (let j = 0; j < r + 3; j++) {
      const px = g.w / 2 + (j - (r + 2) / 2) * g.s, py = g.top + r * g.dy;
      const f = G.flash[r + ':' + (j - 1)], lit = f && now - f < 220;
      if (lit) { x.fillStyle = 'rgba(255,214,90,.35)'; x.beginPath(); x.arc(px, py, g.pr * 3.2, 0, 7); x.fill(); }
      x.fillStyle = lit ? '#FFE27A' : 'rgba(255,255,255,.85)'; x.beginPath(); x.arc(px, py, g.pr, 0, 7); x.fill();
    }
    const fs = Math.max(8.5, Math.min(13, g.s * 0.36));
    x.font = `800 ${fs}px ui-rounded, system-ui, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
    g.mult.forEach((m, p) => {
      const cx = g.w / 2 + (p - g.n / 2) * g.s, hit = G.slotHit[p], dyb = hit && now - hit < 260 ? 4 * Math.sin(((now - hit) / 260) * Math.PI) : 0;
      const bw = g.s - 3, bx = cx - bw / 2, by = g.slotY + dyb;
      x.fillStyle = plSlotCol(p, g.n); x.beginPath();
      if (x.roundRect) x.roundRect(bx, by, bw, g.slotH, 5); else x.rect(bx, by, bw, g.slotH);
      x.fill();
      x.fillStyle = 'rgba(40,20,0,.85)'; x.fillText(mTxt(m), cx, by + g.slotH / 2 + 0.5);
    });
    for (const b of G.balls) {
      const [bx, by] = plPos(b, now);
      if (b.me) { x.fillStyle = 'rgba(255,210,63,.28)'; x.beginPath(); x.arc(bx, by, g.br * 1.9, 0, 7); x.fill(); }
      x.fillStyle = b.col; x.beginPath(); x.arc(bx, by, g.br, 0, 7); x.fill();
      x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = 1.2; x.stroke();
    }
  }
  function plRun() {
    if (G.plRun) return; G.plRun = true;
    frame(now => {
      for (const b of G.balls.slice()) {
        while (now - b.t0 >= b.dur && !b.done) {
          b.t0 += b.dur; b.seg++;
          const g = G.geo;
          if (b.seg <= g.n - 1) { G.flash[b.seg + ':' + b.pos[b.seg]] = now; if (b.me && !RM()) sfx.ping(b.seg); }
          if (b.seg > g.n - 1) { b.done = true; plLand(b, now); }
          b.dur = D(b.seg < g.n - 1 ? 125 : 170);
        }
      }
      G.balls = G.balls.filter(b => !b.done);
      plDraw(now);
      if (!G.balls.length) { G.plRun = false; plLock(false); later(() => plDraw(), 300); return false; }
      return true;
    });
  }
  function plBall(me, col, bet, who) {
    const g = G.geo, n = g.n, pos = [0];
    for (let r = 0; r < n; r++) pos.push(pos[r] + (R() < 0.5 ? 1 : 0));
    const mult = g.mult[pos[n]], pay = Math.floor(bet * mult);
    const b = { me, col, bet, pay, mult, who, pos, seg: -1, t0: performance.now(), dur: D(230), jit: (R() - 0.5) * 4, done: false };
    G.balls.push(b); plLock(true); plRun();
    return b;
  }
  function plLock(on) { $$('.pl-set button').forEach(b => { b.disabled = on; }); }
  function plLand(b, now) {
    G.slotHit[b.pos[G.geo.n]] = now;
    if (b.me) {
      b.paid = true;
      sfx.thud();
      res(`Лунка ${mTxt(b.mult)}× — ${b.pay >= b.bet ? `<b>+${nf(b.pay)}</b>` : `вернулось ${nf(b.pay)} из ${nf(b.bet)}`}`, b.pay > b.bet ? 'win' : b.pay < b.bet ? 'lose' : '');
      credit(b.pay);
      if (b.pay > b.bet) { Snd.play(b.mult >= 5 ? 'win' : 'coin'); vib(b.mult >= 5 ? [15, 40, 25] : 10); if (b.mult >= 5) burstAt($('#pl-cv'), 50); if (b.pay >= b.bet * 10 && b.pay >= 300) bigWin(b.pay, 'Плинко · ' + mTxt(b.mult) + '×'); }
      if (b.mult >= 10 && R() < 0.8) talk(ri(G.crew.length), 'youWin');
    } else if (b.who != null) {
      nRes(b.who, b.pay - b.bet);
      if (b.mult >= 3 && R() < 0.7) talk(b.who, 'win');
      else if (b.mult < 0.5 && R() < 0.2) talk(b.who, 'lose');
    }
  }
  function plGo() {
    if (!ok()) return;
    const bet = betVal(); if (!take('plinko', bet)) return;
    plBall(true, '#FFD23F', bet);
    G.settle = () => { for (const b of G.balls) if (b.me && !b.paid) credit(b.pay); };
    G.crew.forEach((p, i) => {
      if (R() < 0.4) later(() => {
        if (!G.geo) return;
        const amt = npcAmt(p); nBet(i, 'бросил', amt);
        plBall(false, (typeof CHAR_ART !== 'undefined' && CHAR_ART[p.id] && CHAR_ART[p.id].body) || '#9AD', amt, i);
      }, 150 + ri(700));
    });
  }
  function plSet(el) {
    if (G.balls && G.balls.length) return;
    const c = C(), k = el.dataset.k;
    c[k] = k === 'pr' ? +el.dataset.v : el.dataset.v; mark('p', false);
    $$(`.pl-set [data-k="${k}"]`).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === String(c[k]))));
    Snd.play('tap'); plGeo(); plDraw();
  }
  window.addEventListener('resize', () => { if (P.el && P.view === 'plinko' && G.geo) { plGeo(); plDraw(); } });

  /* =====================================================================
     6. КОСТИ
     ===================================================================== */
  const PIPS = { 1: [[2, 2]], 2: [[1, 1], [3, 3]], 3: [[1, 1], [2, 2], [3, 3]], 4: [[1, 1], [3, 1], [1, 3], [3, 3]], 5: [[1, 1], [3, 1], [2, 2], [1, 3], [3, 3]], 6: [[1, 1], [3, 1], [1, 2], [3, 2], [1, 3], [3, 3]] };
  const dieSVG = v => `<svg viewBox="0 0 60 60" role="img" aria-label="${v}"><rect x="2" y="2" width="56" height="56" rx="13" fill="#FFFDF8" stroke="#E4DCCB" stroke-width="2"/>${PIPS[v].map(([a, b]) => `<circle cx="${a * 15}" cy="${b * 15}" r="5.3" fill="${v === 1 ? '#D7263D' : '#1C1C1E'}"/>`).join('')}</svg>`;
  const DC = {
    hi: { t: 'Больше 7', x: 2.35, p: 'больше семи', w: (a, b) => a + b > 7 },
    lo: { t: 'Меньше 7', x: 2.35, p: 'меньше семи', w: (a, b) => a + b < 7 },
    seven: { t: 'Ровно 7', x: 5.8, p: 'семёрка', w: (a, b) => a + b === 7 },
    dbl: { t: 'Дубль', x: 5.8, p: 'дубль', w: (a, b) => a === b },
  };
  function dice() {
    G.crew = crew(3); G.sel = null;
    gameView('dice', `<div class="cz-felt dc-felt"><div class="dc-dice"><div class="dc-die" id="dc-d0">${dieSVG(3)}</div><div class="dc-die" id="dc-d1">${dieSVG(4)}</div></div><div class="dc-sum" id="dc-sum">Сумма —</div></div>
${crewHTML('За столом')}${resHTML('Выбери ставку и бросай')}
<div class="dc-opts cz-lk">${Object.keys(DC).map(k => `<button class="dc-o" data-act="cz-dc" data-k="${k}" aria-pressed="false"><b>${DC[k].t}</b><small>×${String(DC[k].x).replace('.', ',')} · ${k === 'hi' || k === 'lo' ? '42%' : '17%'}</small></button>`).join('')}</div>
${betHTML()}<button class="btn btn-primary btn-lg cz-go" id="cz-go" data-act="cz-dc-go" disabled>Выбери ставку</button>`);
    G.onBet = dcLabel;
  }
  function dcLabel() {
    const b = $('#cz-go'); if (!b) return;
    b.disabled = !G.sel; b.textContent = G.sel ? `Бросить · ${DC[G.sel].p} · ${betVal()}` : 'Выбери ставку';
    $$('.dc-o').forEach(o => o.setAttribute('aria-pressed', String(o.dataset.k === G.sel)));
  }
  function dcGo() {
    if (G.busy || !ok() || !G.sel) return;
    const bet = betVal(); if (!take('dice', bet)) return;
    busy(true);
    const a = 1 + ri(6), b = 1 + ri(6), k = G.sel, won = DC[k].w(a, b), pay = won ? Math.floor(bet * DC[k].x) : 0;
    G.settle = () => credit(pay);
    const nb = G.crew.map((p, i) => { const s = rp(['hi', 'hi', 'lo', 'lo', 'seven', 'dbl']), amt = npcAmt(p); nBet(i, DC[s].t.toLowerCase(), amt); return { i, s, amt }; });
    const d0 = $('#dc-d0'), d1 = $('#dc-d1'), dur = D(1000);
    [d0, d1].forEach(d => { d.classList.remove('land'); void d.offsetWidth; d.classList.add('roll'); });
    $('#dc-sum').textContent = 'Катятся…'; res('Кубики летят…');
    if (!RM()) for (let t = 0; t < dur - 120; t += 85) later(() => { d0.innerHTML = dieSVG(1 + ri(6)); d1.innerHTML = dieSVG(1 + ri(6)); sfx.tick(); }, t);
    later(() => {
      G.settle = null;
      d0.innerHTML = dieSVG(a); d1.innerHTML = dieSVG(b);
      [d0, d1].forEach(d => { d.classList.remove('roll'); void d.offsetWidth; d.classList.add('land'); });
      sfx.thud(); vib(10);
      $('#dc-sum').innerHTML = `Сумма <b>${a + b}</b>${a === b ? ' · дубль' : ''}`;
      if (won) res(`${a} и ${b} — ${DC[k].p}! <b>+${nf(pay)}</b>`, 'win'); else res(`${a} и ${b} — не ${DC[k].p}`, 'lose');
      payout(pay, bet, $('#dc-sum'), 'Кости');
      chatter(nb.map(r => { const w = DC[r.s].w(a, b); return { i: r.i, won: w, amt: r.amt, pay: w ? Math.floor(r.amt * DC[r.s].x) : 0, p: DC[r.s].p }; }), won);
      busy(false); dcLabel();
    }, dur);
  }

  /* =====================================================================
     7. ХАЙ-ЛОУ
     ===================================================================== */
  const drawCard = () => ({ r: 2 + ri(13), s: rp(SUITS) });
  const hlP = (r, hi) => (hi ? (15 - r) / 13 : (r - 1) / 13);
  const hlX = p => Math.floor((0.97 / p) * 100) / 100;
  function hilo() {
    G.phase = 'idle'; G.trail = [];
    gameView('hilo', `<div class="cz-felt hl-felt"><div class="hl-trail" id="hl-trail"></div><div class="hl-main"><div class="hl-deck">${cardHTML(null, { back: 1 })}</div><div class="hl-cur" id="hl-cur">${cardHTML(null, { back: 1 })}</div></div><div class="hl-m" id="hl-m">Серия ×1,00</div></div>
${resHTML('Угадай: следующая карта старше или младше? Равная тоже засчитывается')}
<div class="hl-ctl" id="hl-ctl"></div>${betHTML()}<button class="btn btn-primary btn-lg cz-go" id="cz-go" data-act="cz-hl-go">Начать</button>`);
    G.onBet = hlUI; hlUI();
  }
  function hlUI() {
    const ctl = $('#hl-ctl'), b = $('#cz-go'); if (!ctl || !b) return;
    if (G.phase === 'play') {
      const r = G.cur.r, ph = hlP(r, true), pl = hlP(r, false);
      const btn = (hi, p) => p >= 1 || p <= 0 ? `<button class="hl-b" disabled><b>${hi ? 'Старше' : 'Младше'}</b><small>нельзя</small></button>`
        : `<button class="hl-b ${hi ? 'z-up' : 'z-dn'}" data-act="cz-hl" data-hi="${hi ? 1 : 0}"><b>${hi ? 'Старше или равно' : 'Младше или равно'}</b><small>${fx(hlX(p))} · ${Math.round(p * 100)}%</small></button>`;
      ctl.innerHTML = `<div class="hl-row">${btn(true, ph)}${btn(false, pl)}</div><button class="btn btn-soft btn-sm hl-skip" data-act="cz-hl-skip">Пропустить карту</button>`;
      b.className = 'btn btn-lg cz-go ' + (G.steps ? 'cz-cash' : 'cz-soft'); b.disabled = !G.steps;
      b.textContent = G.steps ? `Забрать ${nf(Math.floor(G.bet * G.M))}` : 'Сначала угадай карту';
    } else {
      ctl.innerHTML = '';
      b.className = 'btn btn-primary btn-lg cz-go'; b.disabled = false; b.textContent = `${G.phase === 'idle' ? 'Начать' : 'Ещё раз'} · ${betVal()}`;
    }
    const m = $('#hl-m'); if (m) m.textContent = `Серия ${G.steps || 0} · ${fx(G.M || 1)}`;
  }
  function hlShow(c, cls) { const e = $('#hl-cur'); e.innerHTML = cardHTML(c, { cls: 'z-flip ' + (cls || '') }); Snd.play('flip'); }
  function hlTrail(c) {
    G.trail.unshift(c); G.trail = G.trail.slice(0, 7);
    $('#hl-trail').innerHTML = G.trail.map(x => cardHTML(x, { cls: 'z-mini' })).join('');
  }
  function hlGo() {
    if (!ok()) return;
    if (G.phase === 'play') { hlCash(); return; }
    const bet = betVal(); if (!take('hilo', bet)) return;
    Object.assign(G, { phase: 'play', bet, M: 1, steps: 0, cur: drawCard(), trail: [] });
    $('#hl-trail').innerHTML = '';
    busy(true);
    G.settle = () => { if (G.phase === 'play') credit(G.steps ? Math.floor(G.bet * G.M) : G.bet); };
    hlShow(G.cur); res('Старше или младше?'); hlUI();
  }
  function hlGuess(el) {
    if (G.phase !== 'play' || G.lock) return;
    const hi = el.dataset.hi === '1', p = hlP(G.cur.r, hi), nx = drawCard();
    const won = hi ? nx.r >= G.cur.r : nx.r <= G.cur.r;
    G.lock = true; later(() => { G.lock = false; }, D(380));
    hlTrail(G.cur); G.cur = nx;
    if (won) {
      G.M = Math.floor(G.M * hlX(p) * 100) / 100; G.steps++;
      hlShow(nx, 'ok'); Snd.play('right', G.steps); vib(6);
      res(`${rkName(nx.r)} — угадал! Серия ${fx(G.M)}`, 'win');
    } else {
      G.phase = 'over'; G.settle = null; busy(false);
      hlShow(nx, 'bad'); Snd.play('wrong'); vib(30);
      res(`${rkName(nx.r)} — мимо. Ставка ${nf(G.bet)} сгорела`, 'lose');
      G.steps = 0; G.M = 1;
    }
    hlUI();
  }
  function hlSkip() {
    if (G.phase !== 'play' || G.lock) return;
    G.lock = true; later(() => { G.lock = false; }, D(380));
    hlTrail(G.cur); G.cur = drawCard(); hlShow(G.cur); res('Карта пропущена'); hlUI();
  }
  function hlCash() {
    if (G.phase !== 'play' || !G.steps) return;
    const win = Math.floor(G.bet * G.M);
    G.phase = 'over'; G.settle = null; busy(false);
    res(`Серия ${G.steps}, ${fx(G.M)} — <b>+${nf(win)}</b>`, 'win');
    payout(win, G.bet, $('#hl-cur'), 'Хай-лоу · ' + fx(G.M));
    G.steps = 0; G.M = 1; hlUI();
  }

  /* =====================================================================
     8. КОЛЕСО ФОРТУНЫ
     ===================================================================== */
  const WH = [
    { v: 500, t: 'Джекпот', c: '#F5B700', jack: true }, { v: 10, c: '#3B82F6' }, { v: 0, c: '#4B5563' }, { v: 20, c: '#10B981' },
    { v: 0, c: '#4B5563' }, { v: 30, c: '#EF4444' }, { v: 10, c: '#3B82F6' }, { v: 0, c: '#4B5563' },
    { v: 100, t: '×2', c: '#A855F7' }, { v: 20, c: '#10B981' }, { v: 0, c: '#4B5563' }, { v: 40, c: '#F97316' },
    { v: 10, c: '#3B82F6' }, { v: 0, c: '#4B5563' }, { v: 25, c: '#EC4899' }, { v: 15, c: '#14B8A6' },
  ];
  function wheelSVG() {
    const n = WH.length, a = 360 / n, rad = d => d * Math.PI / 180, pt = (r, d) => [(r * Math.sin(rad(d))).toFixed(2), (-r * Math.cos(rad(d))).toFixed(2)];
    return WH.map((w, i) => {
      const [x0, y0] = pt(108, (i - 0.5) * a), [x1, y1] = pt(108, (i + 0.5) * a);
      const lbl = w.t || (w.v ? String(w.v) : 'Мимо'), [tx, ty] = pt(72, i * a);
      return `<path d="M0 0L${x0} ${y0}A108 108 0 0 1 ${x1} ${y1}Z" fill="${w.c}" stroke="rgba(255,255,255,.55)" stroke-width="1"/><text x="${tx}" y="${ty}" transform="rotate(${(i * a - 90).toFixed(1)} ${tx} ${ty})" class="wh-t${lbl.length > 4 ? ' sm' : ''}">${lbl}</text>`;
    }).join('');
  }
  function wheel() {
    G.wa = 0;
    gameView('wheel', `<div class="cz-felt wh-felt"><div class="wh-box"><svg class="wh-svg" viewBox="-120 -120 240 240" aria-hidden="true"><circle r="118" fill="#3A1A05"/><circle r="114" fill="none" stroke="#F5C451" stroke-width="3"/>${Array.from({ length: 16 }, (_, i) => { const d = (i + 0.5) * 22.5 * Math.PI / 180; return `<circle cx="${(113 * Math.sin(d)).toFixed(1)}" cy="${(-113 * Math.cos(d)).toFixed(1)}" r="2.6" class="wh-bulb${i % 2 ? ' d2' : ''}"/>`; }).join('')}<g id="wh-rot" class="wh-rot">${wheelSVG()}</g><circle r="20" fill="#F5C451" stroke="#9A6A00" stroke-width="2"/><path d="${STAR}" transform="scale(1.5)" fill="#9A6A00"/></svg><div class="wh-ptr"></div></div></div>
${resHTML('Сектора равные — шансы честные. «×2» — удвоенный прокрут, 100 монет')}
<p class="cz-hint">Раз в день прокрут бесплатный, дальше — ${WHEEL_COST} монет.</p>
<button class="btn btn-primary btn-lg cz-go" id="cz-go" data-act="cz-wh-go"></button>`);
    whLabel();
  }
  function whLabel() {
    const b = $('#cz-go'); if (!b) return;
    const free = C().wheelDay !== dayKey();
    b.className = 'btn btn-lg cz-go ' + (free ? 'cz-cash' : 'btn-primary');
    b.textContent = free ? 'Крутить бесплатно' : `Крутить · ${WHEEL_COST}`;
  }
  function whGo() {
    if (G.busy || !ok()) return;
    const c = C(), free = c.wheelDay !== dayKey();
    if (free) { c.wheelDay = dayKey(); mark('p'); sfx.chip(); }
    else if (!take('wheel', WHEEL_COST)) return;
    upLeft();
    busy(true);
    const n = WH.length, a = 360 / n, i = ri(n), w = WH[i], pay = w.v;
    G.settle = () => credit(pay);
    const jit = (R() - 0.5) * a * 0.7, target = -i * a + jit;
    const d = (((target - G.wa) % 360) + 360) % 360;
    G.wa += 360 * 5 + d;
    const dur = D(4600), rot = $('#wh-rot');
    rot.style.transition = `transform ${dur}ms cubic-bezier(.12,.68,.15,1)`; rot.style.transform = `rotate(${G.wa}deg)`;
    res('Крутится…');
    $('#cz-go').disabled = true;
    if (!RM()) { let t = 0, gap = 35; while (t < dur - 250) { later(sfx.tick, t); t += gap; gap *= 1.07; } }
    later(() => {
      G.settle = null; busy(false);
      if (!pay) res('Мимо. В следующий раз повезёт!', 'lose');
      else res(`${w.jack ? 'ДЖЕКПОТ' : w.t === '×2' ? 'Удвоение' : 'Выигрыш'} — <b>+${nf(pay)}</b>`, 'win');
      payout(pay, free ? 0 : WHEEL_COST, $('.wh-box'), w.jack ? 'Колесо фортуны' : 'Колесо', !!w.jack);
      $('#cz-go').disabled = false; whLabel();
    }, dur + 100);
  }

  /* =====================================================================
     9. ВИДЕО-ПОКЕР (Jacks or Better)
     ===================================================================== */
  const PK = [['royal', 'Роял-флеш', 250], ['sf', 'Стрит-флеш', 50], ['four', 'Каре', 25], ['fh', 'Фулл-хаус', 9], ['flush', 'Флеш', 5], ['str', 'Стрит', 4], ['three', 'Тройка', 3], ['two', 'Две пары', 2], ['jb', 'Пара от вальта', 1]];
  function pkEval(h) {
    const rs = h.map(c => c.r).sort((a, b) => a - b), fl = h.every(c => c.s === h[0].s), cnt = {};
    rs.forEach(r => { cnt[r] = (cnt[r] || 0) + 1; });
    const v = Object.values(cnt).sort((a, b) => b - a), uniq = v.length === 5;
    const st = uniq && (rs[4] - rs[0] === 4 || rs.join() === '2,3,4,5,14');
    if (st && fl) return rs[0] === 10 ? 'royal' : 'sf';
    if (v[0] === 4) return 'four';
    if (v[0] === 3 && v[1] === 2) return 'fh';
    if (fl) return 'flush';
    if (st) return 'str';
    if (v[0] === 3) return 'three';
    if (v[0] === 2 && v[1] === 2) return 'two';
    if (v[0] === 2 && +Object.keys(cnt).find(k => cnt[k] === 2) >= 11) return 'jb';
    return null;
  }
  function poker() {
    G.phase = 'idle'; G.hand = null;
    gameView('poker', `<div class="cz-felt pk-felt"><div class="pk-table" id="pk-pay">${PK.map(p => `<div class="pk-r" data-k="${p[0]}"><span>${p[1]}</span><b>×${p[2]}</b></div>`).join('')}</div>
<div class="pk-hand" id="pk-hand">${Array.from({ length: 5 }, (_, i) => `<button class="pk-c" data-act="cz-pk-h" data-i="${i}" aria-pressed="false" aria-label="Карта ${i + 1}"><span class="pk-hold">Держу</span>${cardHTML(null, { back: 1 })}</button>`).join('')}</div></div>
${resHTML('Раздай карты, оставь нужные и замени остальные')}${betHTML()}<button class="btn btn-primary btn-lg cz-go" id="cz-go" data-act="cz-pk-go">Раздать</button>`);
    G.onBet = pkLabel; pkLabel();
  }
  function pkLabel() {
    const b = $('#cz-go'); if (!b) return;
    if (G.phase === 'hold') { b.className = 'btn btn-lg cz-go cz-cash'; b.textContent = 'Заменить'; }
    else { b.className = 'btn btn-primary btn-lg cz-go'; b.textContent = `${G.phase === 'idle' ? 'Раздать' : 'Ещё раздача'} · ${betVal()}`; }
  }
  function pkHi(k) { $$('#pk-pay .pk-r').forEach(r => r.classList.toggle('on', r.dataset.k === k)); }
  function pkRender(anim) {
    $$('#pk-hand .pk-c').forEach((el, i) => {
      const fresh = anim && anim.includes(i);
      el.setAttribute('aria-pressed', String(!!G.hold[i]));
      el.classList.toggle('held', !!G.hold[i]);
      const old = el.querySelector('.cz-card'); if (fresh || !old || old.classList.contains('back')) {
        old && old.remove();
        el.insertAdjacentHTML('beforeend', cardHTML(G.hand[i], { cls: fresh ? 'z-deal' : '', attr: fresh ? ` style="animation-delay:${anim.indexOf(i) * 80}ms"` : '' }));
      }
    });
  }
  function pkGo() {
    if (!ok() || G.lock) return;
    if (G.phase === 'hold') { pkDraw(); return; }
    const bet = betVal(); if (!take('poker', bet)) return;
    const deck = []; for (const s of SUITS) for (let r = 2; r <= 14; r++) deck.push({ r, s });
    shuffle(deck); for (let i = deck.length - 1; i > 0; i--) { const j = ri(i + 1); const t = deck[i]; deck[i] = deck[j]; deck[j] = t; }
    Object.assign(G, { phase: 'hold', bet, deck, hand: deck.slice(0, 5), hold: [false, false, false, false, false], di: 5 });
    busy(true);
    G.settle = () => { if (G.phase === 'hold') { pkFinish(true); } };
    pkRender([0, 1, 2, 3, 4]); Snd.play('flip');
    const k = pkEval(G.hand); pkHi(k);
    res(k ? `На руке: ${PK.find(p => p[0] === k)[1].toLowerCase()}. Отметь карты, которые держишь` : 'Нажми на карты, которые хочешь оставить');
    pkLabel();
  }
  function pkHold(el) {
    if (G.phase !== 'hold') return;
    const i = +el.dataset.i; G.hold[i] = !G.hold[i];
    Snd.play('tap'); vib(5); pkRender([]);
  }
  function pkDraw() {
    const fresh = [];
    for (let i = 0; i < 5; i++) if (!G.hold[i]) { G.hand[i] = G.deck[G.di++]; fresh.push(i); }
    G.lock = true; later(() => { G.lock = false; }, D(400));
    pkRender(fresh); if (fresh.length) Snd.play('flip');
    pkFinish(false);
  }
  function pkFinish(silent) {
    if (silent) for (let i = 0; i < 5; i++) if (!G.hold[i]) G.hand[i] = G.deck[G.di++];
    const k = pkEval(G.hand), row = PK.find(p => p[0] === k), pay = row ? G.bet * row[2] : 0;
    G.phase = 'done'; G.settle = null;
    if (silent) { credit(pay); return; }
    busy(false); pkHi(k);
    G.hold = [false, false, false, false, false];
    $$('#pk-hand .pk-c').forEach(el => { el.classList.remove('held'); el.setAttribute('aria-pressed', 'false'); });
    if (pay) res(`${row[1]} — <b>+${nf(pay)}</b>`, pay > G.bet ? 'win' : ''); else res('Ничего не собралось', 'lose');
    later(() => payout(pay, G.bet, $('#pk-hand'), row ? row[1] : '', k === 'royal'), D(250));
    pkLabel();
  }

  /* =====================================================================
     10. МОНЕТКА
     ===================================================================== */
  const HEADS = `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="#E9A800"/><circle cx="50" cy="50" r="41" fill="#FFCD3C"/><circle cx="50" cy="50" r="36" fill="none" stroke="#C98600" stroke-width="2" stroke-dasharray="2 4"/><path d="M50 30c4 0 7 3 7 7 0 2-1 3-2 4l9-4c3-1 6 0 8 3-5 1-9 4-12 8 4 0 7 2 8 5-6-1-10 0-13 3l2 8h-14l2-8c-3-3-7-4-13-3 1-3 4-5 8-5-3-4-7-7-12-8 2-3 5-4 8-3l9 4c-1-1-2-2-2-4 0-4 3-7 7-7Z" fill="#B07400"/></svg>`;
  const TAILS = `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="#E9A800"/><circle cx="50" cy="50" r="41" fill="#FFCD3C"/><circle cx="50" cy="50" r="36" fill="none" stroke="#C98600" stroke-width="2" stroke-dasharray="2 4"/><text x="50" y="66" text-anchor="middle" font-size="44" font-weight="900" fill="#B07400" font-family="Georgia, serif">1</text></svg>`;
  function coin() {
    G.ca = 0; G.hist = [];
    gameView('coin', `<div class="cz-felt cf-felt"><div class="cf-stage"><div class="cf-lift" id="cf-lift"><div class="cf-coin" id="cf-coin"><div class="cf-face h">${HEADS}</div><div class="cf-face t">${TAILS}</div></div></div><div class="cf-shadow" id="cf-sh"></div></div><div class="cf-hist" id="cf-hist"></div></div>
${resHTML('Выбери сторону — монетка взлетит сразу')}${betHTML()}
<div class="cf-row"><button class="btn btn-lg cf-b" data-act="cz-cf" data-v="h">Орёл <small>×1,95</small></button><button class="btn btn-lg cf-b" data-act="cz-cf" data-v="t">Решка <small>×1,95</small></button></div>`);
  }
  function cfGo(el) {
    if (G.busy || !ok()) return;
    const bet = betVal(); if (!take('coin', bet)) return;
    busy(true);
    const want = el.dataset.v, got = R() < 0.5 ? 'h' : 't', won = want === got, pay = won ? Math.floor(bet * 1.95) : 0;
    G.settle = () => credit(pay);
    const cur = ((G.ca % 360) + 360) % 360, end = got === 'h' ? 0 : 180;
    G.ca += 360 * 5 + ((end - cur + 360) % 360);
    const dur = D(1400), cn = $('#cf-coin'), lift = $('#cf-lift'), sh = $('#cf-sh');
    cn.style.transition = `transform ${dur}ms cubic-bezier(.25,.6,.3,1)`; cn.style.transform = `rotateX(${G.ca}deg)`;
    [lift, sh].forEach(x => { x.style.animationDuration = dur + 'ms'; x.classList.remove('go'); void x.offsetWidth; x.classList.add('go'); });
    sfx.chip(); res(`Ставка на ${want === 'h' ? 'орла' : 'решку'}…`);
    if (!RM()) for (let t = 0; t < dur * 0.7; t += 110) later(() => tn(2400, 0, 0.015, 'triangle', 0.02), t);
    later(() => {
      G.settle = null; busy(false); sfx.thud();
      G.hist.unshift(got); G.hist = G.hist.slice(0, 14);
      $('#cf-hist').innerHTML = G.hist.map((x, i) => `<span class="${x}${i ? '' : ' new'}">${x === 'h' ? 'О' : 'Р'}</span>`).join('');
      if (won) res(`${got === 'h' ? 'Орёл' : 'Решка'}! <b>+${nf(pay)}</b>`, 'win'); else res(`${got === 'h' ? 'Орёл' : 'Решка'}. Не угадал`, 'lose');
      payout(pay, bet, $('#cf-coin'), 'Монетка');
    }, dur + 40);
  }

  /* ---------- действия ---------- */
  const OPEN = { roulette, slots, crash, mines, plinko, dice, hilo, wheel, poker, coin };
  const guard = f => (el, e) => { if (ok()) f(el, e); };
  Object.assign(ACT, {
    casino: el => open(el),
    'cz-back': () => back(),
    'cz-go': guard(el => { const f = OPEN[el.dataset.g]; if (f) { Snd.play('tap'); stopGame(); f(); } }),
    'cz-bj': () => { if (typeof ACT.bj === 'function') { Snd.play('tap'); ACT.bj(); } },
    'cz-bet': guard(setBet),
    'cz-rl': guard(rlPick),
    'cz-rl-spin': guard(rlSpin),
    'cz-sl-spin': guard(slSpin),
    'cz-cr-go': guard(crGo),
    'cz-cr-auto': guard(el => { if (G.busy) return; const c = C(); c.auto = +el.dataset.v; mark('p', false); Snd.play('tap'); $$('#cr-auto button').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.v === c.auto))); }),
    'cz-mn': guard(mnTap),
    'cz-mn-n': guard(mnN),
    'cz-mn-go': guard(mnGo),
    'cz-pl-go': guard(plGo),
    'cz-pl-set': guard(plSet),
    'cz-dc': guard(el => { if (G.busy) return; G.sel = el.dataset.k; Snd.play('tap'); vib(5); dcLabel(); }),
    'cz-dc-go': guard(dcGo),
    'cz-hl': guard(hlGuess),
    'cz-hl-skip': guard(hlSkip),
    'cz-hl-go': guard(hlGo),
    'cz-wh-go': guard(whGo),
    'cz-pk-h': guard(pkHold),
    'cz-pk-go': guard(pkGo),
    'cz-cf': guard(cfGo),
  });

  /* «Назад» на Android и Escape: модуль грузится раньше boot(), обработчики срабатывают первыми */
  const onTop = () => !!P.el && !$('#sheets .scrim') && !$('.celebrate') && (!$('#test') || $('#test').hidden);
  window.addEventListener('popstate', e => {
    if (!onTop()) return;
    e.stopImmediatePropagation();
    back();
    try { history.pushState({ studiare: 1 }, ''); } catch (err) { /* история недоступна */ }
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || !onTop()) return;
    e.preventDefault(); e.stopImmediatePropagation(); back();
  });
  window.addEventListener('pagehide', () => { if (P.el) stopGame(); });

  /* =====================================================================
     ОФОРМЛЕНИЕ
     ===================================================================== */
  addCSS(`
.cz-panel { position: fixed; inset: 0; z-index: 55; background: var(--bg); color: var(--fg); display: flex; flex-direction: column; animation: cz-in .42s var(--ease); }
.cz-panel.out { animation: cz-out .26s ease forwards; pointer-events: none; }
@keyframes cz-in { from { transform: translateY(28px); opacity: 0; } }
@keyframes cz-out { to { transform: translateY(24px); opacity: 0; } }
.cz-head { flex: none; display: flex; align-items: center; gap: 12px; padding: calc(env(safe-area-inset-top, 0px) + 10px) var(--gr) 10px var(--gl); max-width: 592px; width: 100%; margin: 0 auto; }
.cz-ttl { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.cz-ttl b { font: 800 20px var(--display); letter-spacing: -.01em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.cz-ttl small { font-size: 12.5px; color: var(--fg-2); font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.cz-scroll { flex: 1; overflow-y: auto; overflow-x: hidden; overscroll-behavior: contain; -webkit-overflow-scrolling: touch; padding: 4px var(--gr) calc(env(safe-area-inset-bottom, 0px) + 32px) var(--gl); }
.cz-wrap { max-width: 560px; margin: 0 auto; display: flex; flex-direction: column; gap: 14px; }
.cz-busy .cz-lk { opacity: .45; pointer-events: none; }
.cz-lk { transition: opacity .25s; }

/* лобби */
.cz-hero { padding: 18px 18px 16px; border-radius: 24px; color: #fff; background: radial-gradient(130% 120% at 0% 0%, #1A8F52 0%, #0B4F2D 55%, #082E1C 100%); box-shadow: var(--card-shadow); position: relative; overflow: hidden; }
.cz-hero::after { content: ''; position: absolute; right: -30px; top: -30px; width: 140px; height: 140px; border-radius: 50%; border: 14px dashed rgba(255,255,255,.12); }
.cz-hero-t { font: 800 21px var(--display); margin-bottom: 4px; }
.cz-hero p { margin: 0; font-size: 14.5px; line-height: 1.4; opacity: .9; max-width: 32ch; }
.cz-free { display: flex; align-items: center; gap: 12px; padding: 12px 14px; border-radius: 20px; background: var(--gold-soft); color: var(--gold-ink); text-align: left; transition: transform .2s var(--spring); }
.cz-free:active { transform: scale(.97); }
.cz-free .cz-ti { background: linear-gradient(150deg, #E08A0B, #93400E); }
.cz-free-t { flex: 1; display: flex; flex-direction: column; }
.cz-free-t b { font-size: 16px; color: var(--fg); }
.cz-free-t small { font-size: 13px; font-weight: 600; }
.cz-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
.cz-tile { position: relative; display: flex; flex-direction: column; align-items: flex-start; gap: 2px; padding: 12px 12px 12px; border-radius: 22px; background: var(--surface); box-shadow: var(--card-shadow); text-align: left; transition: transform .2s var(--spring); min-width: 0; }
.cz-tile:active { transform: scale(.95); }
.cz-tile b { font-size: 16px; margin-top: 8px; }
.cz-tile small { font-size: 12.5px; color: var(--fg-2); line-height: 1.25; }
.cz-ti { width: 48px; height: 48px; flex: none; border-radius: 14px; display: grid; place-items: center; background: linear-gradient(150deg, var(--t1), var(--t2)); box-shadow: inset 0 1px 0 rgba(255,255,255,.25); }
.cz-ti svg { width: 36px; height: 36px; }
.cz-tl { position: absolute; top: 12px; right: 10px; font-size: 11.5px; font-weight: 700; color: var(--fg-2); background: var(--fill); border-radius: 9px; padding: 3px 7px; font-variant-numeric: tabular-nums; }
.cz-tl.none { color: var(--red-ink); background: var(--red-soft); }
.cz-tl.free { color: var(--gold-ink); background: var(--gold-soft); }
.cz-note, .cz-hint { margin: 0; font-size: 13px; color: var(--fg-3); line-height: 1.4; text-align: center; padding: 0 8px; }

/* общие детали игры */
.cz-felt { position: relative; border-radius: 26px; padding: 16px; color: #fff; background: radial-gradient(120% 90% at 50% 0%, #17834B, #0A4A2A); box-shadow: inset 0 0 0 1px rgba(255,255,255,.07), var(--card-shadow); overflow: hidden; }
.cz-res { min-height: 22px; text-align: center; font-size: 15px; font-weight: 600; color: var(--fg-2); line-height: 1.35; padding: 0 6px; }
.cz-res.win { color: var(--green-ink); }
.cz-res.lose { color: var(--red-ink); }
.cz-res b { font: 800 17px var(--display); }
.cz-res.pop { animation: cz-pop .4s var(--spring); }
@keyframes cz-pop { from { transform: scale(.92); opacity: .3; } }
.cz-betbox { display: flex; flex-direction: column; gap: 8px; }
.cz-bet-row { display: flex; align-items: center; gap: 8px; background: var(--surface); border-radius: 18px; padding: 6px 6px 6px 14px; box-shadow: var(--card-shadow); }
.cz-lbl { font-size: 14px; font-weight: 600; color: var(--fg-2); }
.cz-st { width: 46px; height: 40px; flex: none; border-radius: 12px; background: var(--fill); color: var(--fg); font-size: 22px; font-weight: 600; display: grid; place-items: center; transition: transform .16s var(--spring); }
.cz-st:active { transform: scale(.9); }
.cz-bv { flex: 1; display: flex; align-items: center; justify-content: center; gap: 6px; font: 800 22px var(--display); font-variant-numeric: tabular-nums; }
.cz-bv .coin { width: 22px; height: 22px; }
.cz-bv.bump { animation: bump .4s var(--spring); }
.cz-chips { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 6px; }
.cz-chip { --ch: #5B6B7F; width: 100%; max-width: 46px; aspect-ratio: 1; justify-self: center; border-radius: 50%; padding: 0; display: grid; place-items: center; color: #fff; font: 800 14px var(--display); background: radial-gradient(circle, var(--ch) 52%, transparent 53%), repeating-conic-gradient(var(--ch) 0 22.5deg, rgba(255,255,255,.85) 22.5deg 45deg); box-shadow: 0 2px 5px rgba(0,0,0,.18), inset 0 0 0 2px var(--ch); transition: transform .16s var(--spring); text-shadow: 0 1px 1px rgba(0,0,0,.3); }
.cz-chip:active { transform: scale(.9) rotate(-8deg); }
.cz-chip.v50 { --ch: #D7263D; } .cz-chip.v100 { --ch: #1E9E57; } .cz-chip.v250 { --ch: #1F6FEB; } .cz-chip.v500 { --ch: #26262B; } .cz-chip.vmax { --ch: #8E3BD9; font-size: 12px; }
.cz-go { width: 100%; }
.cz-go:disabled { opacity: .5; }
.btn.cz-cash { background: var(--green); color: #fff; }
.btn.cz-soft { background: var(--fill); color: var(--fg-2); }
.cz-sub { display: flex; align-items: center; gap: 10px; }
.cz-sub .cz-lbl { width: 82px; flex: none; }
.cz-seg { flex: 1; display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); gap: 3px; background: var(--fill); border-radius: 12px; padding: 3px; }
.cz-seg button { min-height: 34px; border-radius: 9px; font-size: 14px; font-weight: 600; color: var(--fg-2); transition: background-color .2s, color .2s; white-space: nowrap; }
.cz-seg button[aria-pressed="true"] { background: var(--surface); color: var(--fg); box-shadow: 0 1px 3px rgba(0,0,0,.14); }
.cz-seg button:disabled { opacity: .5; }
.cz-step { display: flex; align-items: center; gap: 10px; }
.cz-step b { min-width: 28px; text-align: center; font: 800 20px var(--display); }
.cz-pt { background: var(--surface); border-radius: 18px; box-shadow: var(--card-shadow); padding: 0 14px; }
.cz-pt summary { min-height: 46px; display: flex; align-items: center; font-weight: 600; cursor: pointer; list-style: none; }
.cz-pt summary::-webkit-details-marker { display: none; }
.cz-pt summary::after { content: ''; margin-left: auto; width: 8px; height: 8px; border-right: 2px solid var(--fg-3); border-bottom: 2px solid var(--fg-3); transform: rotate(45deg); transition: transform .25s var(--ease); }
.cz-pt[open] summary::after { transform: rotate(225deg); }
.cz-pt-r { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 6px 0; border-top: 1px solid var(--sep); font-size: 13px; color: var(--fg-2); }
.cz-pt-r b { font: 800 15px var(--display); color: var(--fg); }
.cz-pt-s { display: flex; align-items: center; gap: 3px; flex-wrap: wrap; }
.cz-pt-n { font-size: 12.5px; color: var(--fg-3); margin: 6px 0 12px; }

/* соседи */
.cz-crew { display: flex; flex-direction: column; gap: 8px; }
.cz-crew-h { font-size: 13px; font-weight: 700; color: var(--fg-3); text-transform: uppercase; letter-spacing: .04em; padding-left: 4px; }
.cz-npcs { display: grid; grid-template-columns: repeat(var(--n), minmax(0, 1fr)); gap: 8px; }
.cz-npc { background: var(--surface); border-radius: 18px; box-shadow: var(--card-shadow); padding: 8px 4px 7px; display: flex; flex-direction: column; align-items: center; gap: 1px; min-width: 0; }
.cz-ava { width: 40px; height: 40px; flex: none; border-radius: 50%; background: var(--fill); overflow: hidden; display: block; }
.cz-ava svg { width: 100%; height: 100%; display: block; }
.cz-ava.sm { width: 28px; height: 28px; }
.cz-nn { font-size: 13px; max-width: 100%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-top: 2px; }
.cz-nb { font-size: 11.5px; color: var(--fg-3); max-width: 100%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; display: flex; align-items: center; gap: 3px; }
.cz-nb.on { color: var(--fg-2); }
.cz-dot { width: 8px; height: 8px; border-radius: 50%; background: #D7263D; box-shadow: 0 0 0 1.5px #fff, 0 0 0 2.5px #D7263D; flex: none; margin-right: 2px; }
.cz-nd { font: 800 13px var(--display); min-height: 17px; font-variant-numeric: tabular-nums; }
.cz-nd.z-up { color: var(--green-ink); } .cz-nd.z-down { color: var(--red-ink); }
.cz-nd.pop { animation: cz-pop .4s var(--spring); }
.cz-chat { display: flex; flex-direction: column; gap: 6px; }
.cz-chat:empty { display: none; }
.cz-msg { display: flex; align-items: center; gap: 8px; font-size: 14px; line-height: 1.3; animation: cz-msg .35s var(--ease); }
.cz-msg + .cz-msg { opacity: .55; }
.cz-mt { background: var(--surface); border-radius: 4px 14px 14px 14px; padding: 7px 11px; box-shadow: var(--card-shadow); min-width: 0; }
.cz-mt b { font-weight: 700; margin-right: 3px; }
@keyframes cz-msg { from { transform: translateY(-6px); opacity: 0; } }

/* рулетка */
.rl-felt { padding: 14px 12px 12px; display: flex; flex-direction: column; align-items: center; gap: 10px; }
.rl-box { position: relative; width: min(270px, 74vw); aspect-ratio: 1; }
.rl-svg { width: 100%; height: 100%; display: block; filter: drop-shadow(0 8px 18px rgba(0,0,0,.35)); }
.rl-wheel, .rl-ballrot, .rl-ball { transform-box: view-box; transform-origin: 0 0; }
.rl-num { font: 700 8.6px system-ui, sans-serif; fill: #fff; text-anchor: middle; dominant-baseline: central; }
.rl-ptr { position: absolute; left: 50%; top: -4px; width: 14px; height: 14px; margin-left: -7px; background: #F5C451; clip-path: polygon(0 0, 100% 0, 50% 100%); }
.rl-out { position: absolute; left: 50%; top: 50%; width: 58px; height: 58px; margin: -29px 0 0 -29px; border-radius: 50%; display: grid; place-items: center; font: 800 26px var(--display); color: #fff; opacity: 0; transform: scale(.5); transition: transform .4s var(--spring), opacity .2s; box-shadow: 0 0 0 3px #F5C451, 0 6px 16px rgba(0,0,0,.4); }
.rl-out.on { opacity: 1; transform: none; }
.rl-out.r { background: #C8233A; } .rl-out.b { background: #18181C; } .rl-out.g { background: #1E9E57; }
.rl-hist { display: flex; gap: 5px; min-height: 26px; flex-wrap: nowrap; overflow: hidden; max-width: 100%; }
.rl-h { flex: none; min-width: 26px; height: 26px; border-radius: 13px; display: grid; place-items: center; font: 800 12.5px var(--display); padding: 0 4px; box-shadow: inset 0 0 0 1.5px rgba(255,255,255,.25); }
.rl-h.r { background: #C8233A; } .rl-h.b { background: #18181C; } .rl-h.g { background: #1E9E57; }
.rl-h.new { animation: cz-pop .45s var(--spring); box-shadow: 0 0 0 2px #F5C451; }
.rl-bets { display: flex; flex-direction: column; gap: 6px; }
.rl-row { display: grid; gap: 6px; }
.rl-row.c2 { grid-template-columns: 1fr 1fr; } .rl-row.c3 { grid-template-columns: repeat(3, 1fr); } .rl-row.c4 { grid-template-columns: repeat(4, 1fr); }
.rl-b { min-height: 46px; border-radius: 14px; background: var(--surface); box-shadow: var(--card-shadow); font-weight: 700; font-size: 15px; display: flex; flex-direction: column; align-items: center; justify-content: center; line-height: 1.1; transition: transform .16s var(--spring), box-shadow .2s, background-color .2s; }
.rl-b small { font-size: 11.5px; font-weight: 600; color: var(--fg-3); margin-top: 2px; }
.rl-b.r { color: #fff; background: #C8233A; } .rl-b.k { color: #fff; background: #26262B; box-shadow: inset 0 0 0 1px rgba(255,255,255,.12), var(--card-shadow); }
.rl-b.r small, .rl-b.k small { color: rgba(255,255,255,.75); }
.rl-b:active, .rl-n:active { transform: scale(.94); }
.rl-b[aria-pressed="true"], .rl-n[aria-pressed="true"] { box-shadow: 0 0 0 3px var(--accent), var(--card-shadow); }
.rl-more { background: var(--surface); border-radius: 14px; box-shadow: var(--card-shadow); padding: 0 10px; }
.rl-more summary { min-height: 44px; display: flex; align-items: center; justify-content: center; gap: 6px; font-weight: 700; cursor: pointer; list-style: none; }
.rl-more summary::-webkit-details-marker { display: none; }
.rl-more summary small { color: var(--fg-3); font-weight: 600; }
.rl-grid { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 5px; padding: 2px 0 10px; }
.rl-n { height: 36px; border-radius: 10px; padding: 0; display: grid; place-items: center; box-shadow: inset 0 0 0 1px rgba(255,255,255,.1); color: #fff; font: 800 14px var(--display); transition: transform .16s var(--spring); }
.rl-n.r { background: #C8233A; } .rl-n.b { background: #26262B; } .rl-n.g { background: #1E9E57; grid-column: 1 / -1; }

/* слоты */
.sl-felt { background: radial-gradient(120% 100% at 50% 0%, #B71C55, #5C0C30); padding: 12px 14px 16px; }
.sl-top { display: flex; justify-content: center; align-items: baseline; gap: 8px; margin-bottom: 10px; font: 800 13px var(--display); letter-spacing: .12em; color: #FFD66B; }
.sl-top b { font-size: 20px; letter-spacing: 0; color: #fff; }
.sl-mach { position: relative; display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; padding: 6px; border-radius: 18px; background: linear-gradient(#F5C451, #B37A00); box-shadow: 0 6px 18px rgba(0,0,0,.35); transition: box-shadow .3s; }
.sl-mach.win { box-shadow: 0 0 0 3px #FFE27A, 0 0 28px rgba(255,214,90,.75); }
.sl-mach.jack { animation: sl-jack .5s ease-in-out 4; box-shadow: 0 0 0 4px #FFE27A, 0 0 40px rgba(255,214,90,.95); }
@keyframes sl-jack { 50% { transform: scale(1.03); } }
.sl-reel { --h: 68px; height: calc(var(--h) * 3); overflow: hidden; border-radius: 12px; background: linear-gradient(#E7DFCF, #FFFDF6 30%, #FFFDF6 70%, #E7DFCF); position: relative; }
.sl-strip { will-change: transform; }
.sl-strip.z-spin .sl-cell { filter: blur(1.2px); }
.sl-cell { height: var(--h); display: grid; place-items: center; }
.sl-cell > svg, .sl-ch { width: 50px; height: 50px; display: block; }
.sl-ch { border-radius: 50%; overflow: hidden; background: #F3E9FF; box-shadow: inset 0 0 0 2px rgba(0,0,0,.06); }
.sl-ch svg { width: 100%; height: 100%; display: block; }
.sl-line { position: absolute; left: 2px; right: 2px; top: 50%; height: 0; border-top: 2px dashed rgba(215,38,61,.55); pointer-events: none; }
.sl-mini { width: 22px; height: 22px; display: inline-block; flex: none; }
.sl-mini > svg, .sl-mini .sl-ch { width: 22px; height: 22px; }
.sl-any { width: auto; height: auto; font-size: 11px; color: var(--fg-3); padding: 0 4px; border: 1px dashed var(--sep); border-radius: 6px; }
.sl-feed { display: flex; flex-direction: column; gap: 6px; }
.sl-fe { display: flex; align-items: center; gap: 8px; background: var(--surface); border-radius: 14px; padding: 6px 10px 6px 6px; box-shadow: var(--card-shadow); font-size: 13.5px; animation: cz-msg .35s var(--ease); min-width: 0; }
.sl-fe + .sl-fe { opacity: .8; }
.sl-ft { flex: 1; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: var(--fg-2); }
.sl-ft b { color: var(--fg); display: inline; }
.sl-ft em { display: inline; font-style: normal; font-weight: 800; color: var(--green-ink); }
.sl-fr { display: flex; gap: 2px; flex: none; }
.sl-fr .sl-mini, .sl-fr .sl-mini > svg, .sl-fr .sl-ch { width: 18px; height: 18px; }

/* краш */
.cr-felt { background: radial-gradient(120% 100% at 30% 0%, #1D3B8F, #081236); padding: 12px 10px 10px; }
.cr-svg { width: 100%; display: block; }
.cr-y { font: 600 9px system-ui, sans-serif; fill: rgba(255,255,255,.5); text-anchor: end; }
.cr-m { position: absolute; left: 0; right: 0; top: 26%; text-align: center; font: 800 44px var(--display); font-variant-numeric: tabular-nums; text-shadow: 0 2px 12px rgba(0,0,0,.4); pointer-events: none; }
.cr-st { position: absolute; left: 0; right: 0; top: calc(26% + 54px); text-align: center; font-size: 13.5px; font-weight: 600; opacity: .8; pointer-events: none; }
.cr-felt.cashed .cr-m { color: #7DF0B5; }
.cr-felt.boom { animation: cr-shake .45s; }
.cr-felt.boom .cr-m { color: #FF6B6B; }
.cr-felt.boom #cr-path { stroke: #FF6B6B; }
.cr-felt.boom #cr-dot { fill: #FF6B6B; }
@keyframes cr-shake { 20% { transform: translateX(-6px); } 40% { transform: translateX(6px); } 60% { transform: translateX(-3px); } 80% { transform: translateX(3px); } }
.cr-hist { display: flex; gap: 5px; overflow: hidden; min-height: 22px; padding: 2px 4px 0; }
.cr-hist span { flex: none; font: 800 11.5px var(--display); padding: 3px 7px; border-radius: 8px; background: rgba(94,225,160,.18); color: #7DF0B5; }
.cr-hist span.lo { background: rgba(255,107,107,.18); color: #FF9C9C; }

/* мины */
.mn-felt { background: radial-gradient(120% 100% at 50% 0%, #2C3A52, #0F1624); padding: 12px; }
.mn-info { display: flex; justify-content: space-between; gap: 6px; font-size: 12.5px; color: rgba(255,255,255,.7); margin: 0 4px 10px; }
.mn-info b { color: #fff; font: 800 14px var(--display); margin-left: 2px; }
.mn-grid { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 7px; }
.mn-t { aspect-ratio: 1; border-radius: 12px; background: linear-gradient(#4B5A75, #3A475E); box-shadow: inset 0 -3px 0 rgba(0,0,0,.25), inset 0 1px 0 rgba(255,255,255,.12); display: grid; place-items: center; transition: transform .18s var(--spring), background .25s; }
.mn-t.live { background: linear-gradient(#5A6C8E, #46567A); }
.mn-t.live:active { transform: scale(.9); }
.mn-in { width: 74%; height: 74%; display: grid; place-items: center; }
.mn-in svg { width: 100%; height: 100%; }
.mn-t.gem { background: #16352A; box-shadow: inset 0 0 0 2px rgba(62,224,143,.45); }
.mn-t.gem .mn-in, .mn-t.boom .mn-in { animation: mn-pop .4s var(--spring); }
.mn-t.boom { background: #6B1B24; box-shadow: inset 0 0 0 2px #FF6B6B; animation: cr-shake .4s; }
.mn-t.shown { opacity: .55; background: #1E2738; box-shadow: none; }
@keyframes mn-pop { from { transform: scale(.2) rotate(-20deg); opacity: 0; } }

/* плинко */
.pl-felt { background: radial-gradient(120% 100% at 50% 0%, #2B1C6B, #120B33); padding: 10px 8px; display: flex; justify-content: center; }
#pl-cv { display: block; }

/* кости */
.dc-felt { padding: 22px 14px 16px; display: flex; flex-direction: column; align-items: center; gap: 12px; }
.dc-dice { display: flex; gap: 22px; }
.dc-die { width: 84px; height: 84px; filter: drop-shadow(0 6px 10px rgba(0,0,0,.35)); }
.dc-die svg { width: 100%; height: 100%; display: block; }
.dc-die.roll { animation: dc-roll .5s linear infinite; }
.dc-die.roll + .dc-die.roll { animation-direction: reverse; animation-duration: .45s; }
.dc-die.land { animation: dc-land .45s var(--spring); }
@keyframes dc-roll { 0% { transform: translateY(0) rotate(0); } 25% { transform: translateY(-18px) rotate(90deg); } 50% { transform: translateY(0) rotate(180deg); } 75% { transform: translateY(-10px) rotate(270deg); } 100% { transform: translateY(0) rotate(360deg); } }
@keyframes dc-land { 0% { transform: scale(1.15); } 100% { transform: none; } }
.dc-sum { font-size: 15px; font-weight: 600; opacity: .9; }
.dc-sum b { font: 800 24px var(--display); margin-left: 4px; }
.dc-opts { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.dc-o { min-height: 58px; border-radius: 16px; background: var(--surface); box-shadow: var(--card-shadow); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; transition: transform .16s var(--spring), box-shadow .2s; }
.dc-o b { font-size: 16px; }
.dc-o small { font-size: 12px; color: var(--fg-3); font-weight: 600; }
.dc-o:active { transform: scale(.95); }
.dc-o[aria-pressed="true"] { box-shadow: 0 0 0 3px var(--accent), var(--card-shadow); }

/* карты */
.cz-card { width: 100%; aspect-ratio: 60 / 84; display: block; filter: drop-shadow(0 3px 6px rgba(0,0,0,.25)); }
.cz-card svg { width: 100%; height: 100%; display: block; }
.cz-card.z-flip, .cz-card.z-deal { animation: cz-flip .42s var(--ease) both; }
@keyframes cz-flip { from { transform: perspective(500px) rotateY(80deg) translateY(-6px); opacity: .2; } }
.cz-card.ok { filter: drop-shadow(0 0 10px rgba(94,225,160,.9)); }
.cz-card.bad { filter: drop-shadow(0 0 10px rgba(255,107,107,.95)); }

/* хай-лоу */
.hl-felt { background: radial-gradient(120% 100% at 50% 0%, #138C80, #063F3A); padding: 14px; display: flex; flex-direction: column; align-items: center; gap: 12px; }
.hl-trail { display: flex; gap: 4px; min-height: 42px; align-self: stretch; justify-content: center; overflow: hidden; }
.hl-trail .cz-card { width: 30px; flex: none; opacity: .85; }
.hl-trail .cz-card:first-child { animation: cz-pop .35s var(--spring); }
.hl-main { display: flex; align-items: center; gap: 18px; }
.hl-deck { width: 74px; opacity: .9; transform: rotate(-6deg); }
.hl-cur { width: 118px; }
.hl-m { font: 800 16px var(--display); opacity: .95; }
.hl-ctl { display: flex; flex-direction: column; gap: 8px; }
.hl-ctl:empty { display: none; }
.hl-row { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.hl-b { min-height: 62px; border-radius: 16px; background: var(--surface); box-shadow: var(--card-shadow); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px; padding: 6px; transition: transform .16s var(--spring); }
.hl-b b { font-size: 14.5px; }
.hl-b small { font-size: 12.5px; color: var(--fg-2); font-weight: 600; }
.hl-b.z-up b { color: var(--green-ink); } .hl-b.z-dn b { color: var(--red-ink); }
.hl-b:active { transform: scale(.95); }
.hl-b:disabled { opacity: .45; }
.hl-skip { align-self: center; }

/* колесо фортуны */
.wh-felt { background: radial-gradient(120% 100% at 50% 0%, #7A2E0A, #2E1003); display: flex; justify-content: center; padding: 22px 12px 18px; }
.wh-box { position: relative; width: min(290px, 78vw); aspect-ratio: 1; }
.wh-svg { width: 100%; height: 100%; display: block; filter: drop-shadow(0 8px 20px rgba(0,0,0,.45)); }
.wh-rot { transform-box: view-box; transform-origin: 0 0; }
.wh-t { font: 800 12px var(--display), system-ui, sans-serif; fill: #fff; text-anchor: middle; dominant-baseline: central; paint-order: stroke; stroke: rgba(0,0,0,.25); stroke-width: 2px; }
.wh-t.sm { font-size: 9.5px; }
.wh-bulb { fill: #FFE9A8; animation: wh-blink 1.2s ease-in-out infinite; }
.wh-bulb.d2 { animation-delay: .6s; }
@keyframes wh-blink { 50% { fill: #A86A12; } }
.wh-ptr { position: absolute; left: 50%; top: -10px; width: 26px; height: 30px; margin-left: -13px; background: #fff; clip-path: polygon(0 0, 100% 0, 50% 100%); filter: drop-shadow(0 2px 3px rgba(0,0,0,.4)); }

/* видео-покер */
.pk-felt { background: radial-gradient(120% 100% at 50% 0%, #1F4FC4, #0E1E5C); padding: 12px 10px 14px; display: flex; flex-direction: column; gap: 12px; }
.pk-table { display: grid; grid-template-columns: 1fr 1fr; gap: 2px 14px; font-size: 12.5px; padding: 4px 6px; }
.pk-r { display: flex; justify-content: space-between; color: rgba(255,255,255,.72); padding: 2px 6px; border-radius: 6px; transition: background .2s, color .2s; }
.pk-r b { color: #FFD66B; font-weight: 800; }
.pk-r.on { background: #FFD66B; color: #2A1A00; }
.pk-r.on b { color: #2A1A00; }
.pk-hand { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 6px; }
.pk-c { position: relative; display: flex; flex-direction: column; align-items: center; gap: 4px; padding-top: 22px; transition: transform .2s var(--spring); }
.pk-c.held { transform: translateY(-4px); }
.pk-hold { position: absolute; top: 0; left: 50%; transform: translateX(-50%) scale(.8); font-size: 10.5px; font-weight: 800; padding: 2px 6px; border-radius: 7px; background: #FFD66B; color: #2A1A00; opacity: 0; transition: opacity .2s, transform .25s var(--spring); white-space: nowrap; }
.pk-c.held .pk-hold { opacity: 1; transform: translateX(-50%); }
.pk-c.held .cz-card { filter: drop-shadow(0 0 0 #FFD66B) drop-shadow(0 0 6px rgba(255,214,102,.9)); }

/* монетка */
.cf-felt { background: radial-gradient(120% 100% at 50% 0%, #22407F, #0B1633); display: flex; flex-direction: column; align-items: center; gap: 10px; padding: 26px 14px 14px; }
.cf-stage { position: relative; width: 150px; height: 200px; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; perspective: 700px; }
.cf-lift { width: 130px; height: 130px; position: relative; z-index: 1; margin-bottom: 18px; }
.cf-lift.go { animation: cf-lift 1.4s cubic-bezier(.3,.6,.4,1) both; }
@keyframes cf-lift { 0% { transform: translateY(0); } 45% { transform: translateY(-62px) scale(1.08); } 85% { transform: translateY(4px); } 100% { transform: translateY(0); } }
.cf-coin { width: 100%; height: 100%; position: relative; transform-style: preserve-3d; }
.cf-face { position: absolute; inset: 0; backface-visibility: hidden; -webkit-backface-visibility: hidden; filter: drop-shadow(0 4px 10px rgba(0,0,0,.35)); }
.cf-face svg { width: 100%; height: 100%; display: block; }
.cf-face.t { transform: rotateX(180deg); }
.cf-shadow { position: absolute; bottom: 4px; width: 100px; height: 14px; border-radius: 50%; background: rgba(0,0,0,.35); }
.cf-shadow.go { animation: cf-sh 1.4s cubic-bezier(.3,.6,.4,1) both; }
@keyframes cf-sh { 45% { transform: scale(.55); opacity: .5; } }
.cf-hist { display: flex; gap: 4px; min-height: 24px; flex-wrap: wrap; justify-content: center; }
.cf-hist span { width: 24px; height: 24px; border-radius: 50%; display: grid; place-items: center; font: 800 11.5px var(--display); background: rgba(255,205,60,.2); color: #FFD66B; }
.cf-hist span.t { background: rgba(255,255,255,.14); color: #fff; }
.cf-hist span.new { animation: cz-pop .4s var(--spring); }
.cf-row { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.cf-b { background: var(--gold-soft); color: var(--gold-ink); flex-direction: column; gap: 0; line-height: 1.15; }
.cf-b small { font-size: 12.5px; }
.cz-busy .cf-b { opacity: .5; pointer-events: none; }

.cz-bigcoin { width: 120px; height: 120px; display: grid; place-items: center; }
.cz-bigcoin .coin { width: 110px; height: 110px; }

@media (max-width: 360px) {
  .cz-chip { font-size: 12.5px; }
  .cz-sub .cz-lbl { width: 66px; font-size: 13px; }
  .sl-reel { --h: 60px; }
}
@media (prefers-reduced-motion: reduce) {
  .cz-panel, .cz-panel *, .cz-panel *::before, .cz-panel *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; }
}
`);
})();

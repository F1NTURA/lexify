'use strict';
/* =====================================================================
   Studiare — боссы: прогресс к боссу, карточка на главной и бой
   Состояние: S.ext.boss = { i, r, prog, ready }
     i — номер текущего босса в BOSSES; r — круг (после последнего босса
     всё идёт заново, здоровье +4 за круг); prog — уроков до появления;
     ready — босс пришёл и ждёт боя.
   ===================================================================== */
(() => {
  const NEED = 4;                              // уроков до появления босса
  const LESSONS = ['cards', 'blitz', 'gram', 'level', 'course'];  // что считается уроком
  const GLOAT = ['Ха-ха! Мимо!', 'Слабовато!', 'Ням, вкусная ошибка.', 'Ещё попытка?', 'Я же говорил!'];
  const OUCH = ['Ай!', 'Нечестно!', 'Уф…', 'Ой-ой!', 'Больно же!'];
  const WIN_SAY = ['Мы его сделали!', 'Вот это бой!', 'Босс повержен — слова наши!'];
  const LOSE_SAY = ['Ничего, в следующий раз точно победим.', 'Подучим слова — и реванш.', 'Он просто нас разогрел.'];
  let run = 0;                                 // номер боя: таймеры старого боя не трогают новый

  /* ---------- состояние ---------- */
  function state() {
    if (!S.ext || typeof S.ext !== 'object') S.ext = {};
    let b = S.ext.boss;
    if (!b || typeof b !== 'object') b = S.ext.boss = { i: 0, r: 0, prog: 0, ready: false };
    b.i = Math.max(0, Math.floor(+b.i || 0)) % Math.max(1, BOSSES.length);
    b.r = Math.max(0, Math.floor(+b.r || 0));
    b.prog = clamp(Math.floor(+b.prog || 0), 0, NEED - 1);
    b.ready = !!b.ready;
    return b;
  }
  const bossOf = b => BOSSES[b.i] || BOSSES[0];
  const hpOf = (boss, r) => boss.hp + 4 * r;
  const trophyOf = boss => ITEMS.find(x => x.id === boss.trophy) || null;
  const owns = id => (typeof own === 'function' ? own(id) : !!(S.inv && S.inv[id] > 0));
  const reward = r => 120 + 40 * r;
  const lessonsN = n => n + ' ' + plural(n, 'урок', 'урока', 'уроков');

  /* бой идёт только в языке, где хотя бы 4 разных перевода */
  function fits(id) {
    if (!id || !langById(id)) return false;
    const list = words(id).list;
    return list.length >= 4 && new Set(list.map(w => norm(w.t))).size >= 4;
  }
  function pickLang(pref) {
    for (const id of [pref, S.lastLang]) if (fits(id)) return id;
    const l = allLangs().find(x => fits(x.id));
    return l ? l.id : null;
  }

  /* таймер, который сработает, только пока идёт тот же бой */
  function later(fn, ms) { const id = run; setTimeout(() => { if (T.on && T.mode === 'boss' && T.bzRun === id) fn(); }, ms); }
  function restart(el, cls, ms) {
    if (!el) return;
    el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
    clearTimeout(el['_bz' + cls]); el['_bz' + cls] = setTimeout(() => el.classList.remove(cls), ms);
  }
  /* босс стоит на земле: картинку прижимаем к низу рамки */
  const bossArt = id => bossSVG(id).replace('<svg ', '<svg preserveAspectRatio="xMidYMax meet" ');
  const heart = on => `<svg class="bz-heart${on ? '' : ' off'}" viewBox="-20 -17 40 32" aria-hidden="true" focusable="false"><path d="${HEART}"/></svg>`;

  /* ---------- главная ---------- */
  function homeCard() {
    if (!BOSSES.length) return '';
    const b = state(), boss = bossOf(b);
    if (b.ready) {
      const tr = trophyOf(boss), prize = tr && !owns(tr.id) ? `${nf(reward(b.r))} монет и трофей` : `${nf(reward(b.r))} монет`;
      return `<section class="card bz-home ready" aria-label="Босс">
<div class="bz-art"><div class="bz-sprite">${bossSVG(boss.id)}</div></div>
<div class="bz-main"><span class="bz-h">${icon('bolt', 14)}Босс пришёл${b.r ? ` · круг ${b.r + 1}` : ''}</span>
<span class="bz-name">${esc(boss.name)}</span><span class="bz-taunt">«${esc(boss.taunt)}»</span>
<span class="bz-meta">Здоровье ${hpOf(boss, b.r)} · ${prize}</span>
<button class="btn btn-primary bz-go" data-act="boss-go">${icon('bolt', 18)}В бой</button></div></section>`;
    }
    return `<section class="card bz-home" aria-label="Следующий босс">
<div class="bz-art sil">${bossSVG(boss.id)}</div>
<div class="bz-main"><span class="bz-h">${icon('bolt', 14)}Следующий босс</span>
<span class="bz-line">До босса: ${b.prog} из ${NEED} уроков</span>
<span class="bar bz-bar"><i style="width:${(b.prog / NEED) * 100}%"></i></span>
<span class="bz-sub">Урок — любой пройденный тест: карточки, «Молния», грамматика</span></div></section>`;
  }

  /* ---------- прогресс: каждые 4 урока приходит босс ---------- */
  function onFinish(mode) {
    if (!LESSONS.includes(mode) || !BOSSES.length) return;
    const b = state();
    let chip;
    if (b.ready) chip = `${icon('bolt', 15)}Босс ждёт на главной`;
    else {
      b.prog++;
      if (b.prog >= NEED) {
        b.prog = 0; b.ready = true;
        const boss = bossOf(b);
        chip = `${icon('bolt', 15)}Пришёл босс: ${esc(boss.name)}`;
        toast(`${icon('bolt', 18)}<span>Пришёл босс <b>${esc(boss.name)}</b>! Ждёт на главной</span>`, 3600);
        setTimeout(() => { Snd.play('drum'); vib([20, 50, 20, 50, 60]); }, 650);
        setTimeout(() => Snd.play('hit'), 1650);
      } else chip = `${icon('bolt', 15)}До босса: ${b.prog} из ${NEED}`;
      mark('p');
    }
    /* результаты рисуются сразу после хуков — добавим к ним плашку */
    setTimeout(() => {
      const res = $('#test .results'); if (!res || $('.bz-move', res)) return;
      let mv = $('.res-moves', res);
      if (!mv) { mv = document.createElement('div'); mv.className = 'res-moves'; res.insertBefore(mv, $('.res-foot', res)); }
      mv.insertAdjacentHTML('beforeend', `<span class="move bz-move">${chip}</span>`);
    }, 0);
  }

  /* ---------- бой ---------- */
  function startBoss(pref) {
    if (!BOSSES.length) return;
    const b = state();
    if (!b.ready) { const n = NEED - b.prog; toast(`До босса ещё ${lessonsN(n)}`); return; }
    const lang = pickLang(pref);
    if (!lang) { toast('Для боя нужно хотя бы 4 слова'); return; }
    Snd.unlock();
    clearInterval(T.timer); clearTimeout(T.sayT);
    const boss = bossOf(b), hp = hpOf(boss, b.r);
    run++;
    Object.assign(T, {
      on: true, done: false, mode: 'boss', lang, combo: 0, maxCombo: 0, coins: 0, xp: 0, right: 0, wrong: 0, first: 0, firstRight: 0, cleared: 0,
      lock: true, bet: 0, lastProof: false, proofs: 0, caught: null, caughtSaid: false, score: 0, answers: 0, before: new Map(), queue: [], card: null,
      cur: null, flipped: false, left: 0, total: 0, streakUp: 0,
      bzRun: run, boss: boss.id, round: b.r, hp, maxHp: hp, hearts: 3, recent: [], trophy: null, won: false,
    });
    const team = S.team.slice(0, 3), order = team.length === 3 ? [team[1], team[0], team[2]] : team;
    const actors = order.map(id => `<div class="actor" data-id="${id}">${charSVG(id, S.outfits[id] || {}, { mood: 'idle' })}</div>`).join('');
    const el = $('#test');
    el.hidden = false; el.classList.remove('out');
    el.innerHTML = `<div class="t-wrap bz-wrap">
<header class="t-top"><button class="icon-btn" data-act="t-close" aria-label="Выйти из боя">${icon('x')}</button><div class="bz-hearts" id="bz-hearts" role="img" aria-label="Жизни: 3 из 3">${heart(1)}${heart(1)}${heart(1)}</div><span class="pill" id="t-coins">${COIN}<b>+0</b></span></header>
<div class="stage t-stage bz-stage" id="t-stage">${sceneSVG(S.scene)}<div class="bz-team n${order.length}">${actors}</div>
<div class="bz-foe"><div class="bz-hp"><b class="bz-hp-name">${esc(boss.name)}</b><div class="bz-hp-row"><div class="bz-hp-bar"><i id="bz-hp-i" style="width:100%"></i></div><span id="bz-hp-n">${hp}/${hp}</span></div></div><div class="bz-body" id="bz-body"><div class="bz-sprite">${bossArt(boss.id)}</div></div></div>
<div class="bz-combo" id="bz-combo" hidden></div></div>
<div class="bz-q" id="bz-q" aria-live="polite"></div>
<div class="opts bz-opts" id="bz-opts"></div>
</div>`;
    later(() => bossSay(boss.taunt, 2600), 500);
    nextQ();
  }

  function nextQ() {
    const list = words(T.lang).list, l = langById(T.lang);
    if (!l || list.length < 4) return;
    const now = Date.now();
    let pool = list.filter(w => !T.recent.includes(w.i));
    if (!pool.length) pool = list;
    /* слабые и просроченные слова попадаются чаще */
    const weight = w => 1 + (w.b < 4 ? 1.5 : 0) + (w.d <= now ? 1 : 0) + Math.min(w.x || 0, 3) * 0.5;
    let r = Math.random() * pool.reduce((a, w) => a + weight(w), 0), w = pool[pool.length - 1];
    for (const x of pool) { r -= weight(x); if (r <= 0) { w = x; break; } }
    T.recent.push(w.i);
    while (T.recent.length > Math.min(4, list.length - 1)) T.recent.shift();
    const rev = new Set(list.map(x => norm(x.w))).size >= 4 && Math.random() < 0.3;
    const key = rev ? 'w' : 't', correct = w[key];
    const seen = new Set([norm(correct)]), opts = [correct];
    for (const x of shuffle(list.slice())) { const v = x[key]; if (!seen.has(norm(v))) { seen.add(norm(v)); opts.push(v); if (opts.length === 4) break; } }
    shuffle(opts);
    T.cur = { w, rev, opts, ans: opts.indexOf(correct) };
    const shown = rev ? w.t : w.w;
    const q = $('#bz-q'), o = $('#bz-opts'); if (!q || !o) return;
    q.innerHTML = `<span class="bz-q-h"><span class="flag sm">${flagSVG(l)}</span>${rev ? 'Как это будет: ' + esc(l.name) : esc(l.name) + ' · что это значит?'}</span><span class="bz-word ${fit(shown)}">${esc(shown)}</span>`
      + (!rev && Speech.can() ? `<button class="icon-btn sm bz-spk" data-act="bz-speak" aria-label="Произнести">${icon('speaker', 18)}</button>` : '');
    restart(q, 'in', 400);
    o.innerHTML = opts.map((v, i) => `<button class="opt bz-opt" data-act="bz-opt" data-i="${i}"><span class="bz-k" aria-hidden="true">${i + 1}</span>${esc(v)}</button>`).join('');
    if (!rev && S.set.speak) Speech.say(w.w, l);
    T.lock = false;
  }

  function answer(i) {
    if (!T.on || T.mode !== 'boss' || T.done || T.lock || !T.cur) return;
    const q = T.cur; if (!(i >= 0 && i < q.opts.length)) return;
    T.lock = true; T.answers++;
    S.daily.cards++; dayRec().cards++;
    const btns = $$('#bz-opts .opt');
    if (i === q.ans) {
      if (btns[i]) btns[i].classList.add('ok');
      T.right++; T.combo++; T.maxCombo = Math.max(T.maxCombo, T.combo);
      const dmg = T.combo >= 3 ? 2 : 1;
      T.hp = Math.max(0, T.hp - dmg);
      T.coins += dmg; addCoins(dmg); floatCoin(dmg);
      T.xp += 2; addXP(2);
      Snd.play('hit'); Snd.play('right', T.combo); vib(14);
      react('jump', 'happy');
      strike(dmg); combo();
      mark('p');
      if (T.hp <= 0) return victory();
      if (T.combo === 3) say('Комбо! Удар вдвое сильнее!', 1800);
      else if (Math.random() < 0.3) bossSay(pick(OUCH), 1100);
      later(nextQ, 700);
    } else {
      if (btns[i]) btns[i].classList.add('bad');
      if (btns[q.ans]) btns[q.ans].classList.add('ok');
      T.wrong++; T.combo = 0; T.hearts = Math.max(0, T.hearts - 1);
      if (q.w.d > Date.now()) { q.w.d = Date.now(); mark(T.lang); }
      Snd.play('wrong'); vib([30, 40, 30]);
      lunge(); combo();
      mark('p');
      if (T.hearts <= 0) return defeat();
      later(nextQ, 1500);
    }
  }

  function strike(dmg) {
    const body = $('#bz-body'); if (!body) return;
    restart(body, 'hit', 520);
    const d = document.createElement('div');
    d.className = 'bz-dmg' + (dmg > 1 ? ' crit' : ''); d.textContent = '−' + dmg;
    body.appendChild(d); setTimeout(() => d.remove(), 950);
    const bar = $('#bz-hp-i'), n = $('#bz-hp-n');
    if (bar) { bar.style.width = (T.hp / T.maxHp) * 100 + '%'; bar.classList.toggle('low', T.hp / T.maxHp <= 0.3); }
    if (n) n.textContent = `${T.hp}/${T.maxHp}`;
  }
  function lunge() {
    restart($('#bz-body'), 'lunge', 620);
    bossSay(pick(GLOAT), 1300);
    later(() => {
      Snd.play('hit');
      restart($('#test .bz-wrap'), 'quake', 460);
      const hs = $$('#bz-hearts .bz-heart'), h = hs[T.hearts];
      if (h) h.classList.add('off');
      const box = $('#bz-hearts'); if (box) box.setAttribute('aria-label', `Жизни: ${T.hearts} из 3`);
      react('droop', 'sad');
    }, 240);
  }
  function combo() {
    const c = $('#bz-combo'); if (!c) return;
    if (T.combo >= 3) { c.hidden = false; c.innerHTML = `${icon('bolt', 14)}Комбо ${T.combo} · удар ×2`; restart(c, 'bump', 420); }
    else c.hidden = true;
  }
  function bossSay(text, ms) {
    const foe = $('#test .bz-foe'); if (!foe) return;
    const old = $('.bz-say', foe); if (old) old.remove();
    const b = document.createElement('div'); b.className = 'bz-say'; b.textContent = text;
    foe.appendChild(b); setTimeout(() => b.remove(), ms || 1600);
  }

  /* общее для победы и поражения: бой засчитан как завершённая сессия */
  function wrapUp() {
    S.stats.sessions++;
    const su = touchStreak(); if (su) T.streakUp = su;
    for (const f of HOOK.finish) { try { f('boss'); } catch (e) { /* модуль */ } }
    mark('p'); checkAch();
  }

  function victory() {
    T.done = true; T.lock = true; T.won = true;
    const b = state(), boss = BOSSES.find(x => x.id === T.boss) || bossOf(b);
    /* награда сразу — даже если закрыть бой во время анимации */
    const coins = reward(T.round), xp = 30 + 10 * T.round;
    T.coins += coins; addCoins(coins);
    T.xp += xp; addXP(xp);
    S.stats.bosses = (S.stats.bosses || 0) + 1;
    const tr = trophyOf(boss);
    if (tr && !owns(tr.id) && typeof invAdd === 'function') { invAdd(tr.id); T.trophy = tr.id; }
    if (window.epicScreen) window.epicScreen({ l1: 'Босс повержен', l2: boss.name, sub: 'Победа №' + S.stats.bosses, hue: 'red', art: typeof bossSVG === 'function' ? bossSVG(boss.id) : '', items: [[COIN, '+' + coins + ' монет'], [icon('star', 20), '+' + xp + ' опыта']].concat(T.trophy && typeof ITEM !== 'undefined' && ITEM[T.trophy] ? [[icon('target', 20), 'Трофей: ' + ITEM[T.trophy].name]] : []), button: 'Дальше' });
    b.i = BOSSES.indexOf(boss) + 1;
    if (b.i >= BOSSES.length) { b.i = 0; b.r++; }
    b.ready = false; b.prog = 0;
    wrapUp();
    later(() => {
      const foe = $('#test .bz-foe'), body = $('#bz-body');
      if (foe) { foe.classList.add('dead'); const s = $('.bz-say', foe); if (s) s.remove(); }
      if (body) { body.classList.remove('hit'); body.classList.add('fall'); }
      Snd.play('win'); vib([20, 60, 30]);
      const r = body && body.getBoundingClientRect();
      FX.burst(r ? r.left + r.width / 2 : null, r ? r.top + r.height / 2 : null, 120);
      react('jump', 'happy'); say(pick(WIN_SAY), 2200);
    }, 450);
    later(() => { floatCoin(coins); FX.burst(null, window.innerHeight * 0.3, 70); }, 1150);
    later(() => results(true), 2300);
  }

  function defeat() {
    T.done = true; T.lock = true; T.won = false;
    wrapUp();
    later(() => {
      Snd.play('lose');
      restart($('#bz-body'), 'gloat', 1300);
      bossSay('Приходи, когда подучишь слова!', 2200);
    }, 800);
    later(() => results(false), 2600);
  }

  function results(win) {
    const b = state(), boss = BOSSES.find(x => x.id === T.boss) || BOSSES[0];
    const moves = [];
    if (win) {
      const it = T.trophy && ITEMS.find(x => x.id === T.trophy);
      if (it) moves.push(`<button class="move s bz-wear" data-act="bz-wear" data-id="${it.id}"><span class="bz-thumb">${itemThumb(it.id)}</span><span>Трофей: ${esc(it.name)} · надеть</span></button>`);
      moves.push(`<span class="move bz-move">${icon('bolt', 15)}Следующий босс — через ${lessonsN(NEED)}</span>`);
    } else moves.push(`<span class="move r">${esc(boss.name)} ждёт реванша</span>`);
    if (T.streakUp) moves.push(`<span class="move s">${icon('flame', 15)}Серия ${daysN(S.streak.n)}</span>`);
    const dealt = T.maxHp - T.hp;
    $('#test').innerHTML = resultsHTML(win ? 'Босс повержен!' : 'Босс оказался сильнее', pick(win ? WIN_SAY : LOSE_SAY),
      [[`${dealt}/${T.maxHp}`, 'урона боссу'], [`${T.right}/${T.answers}`, 'верных ответов'], [`${COIN}+${nf(T.coins)}`, 'монет'], [`+${T.xp}`, 'опыта']],
      moves, win ? (b.ready ? 'Следующий бой' : 'Учить дальше') : 'Реванш');
    const stg = $('#t-stage');
    if (!win && stg) {
      $$('.actor', stg).forEach(a => { a.className = 'actor'; const c = $('.chr', a); if (c) c.dataset.mood = 'sad'; });
      stg.insertAdjacentHTML('beforeend', `<div class="bz-peek">${bossArt(boss.id)}</div>`);
    }
  }

  function wear(el) {
    const it = ITEMS.find(x => x.id === el.dataset.id); if (!it || !owns(it.id)) return;
    const who = S.team.includes(S.sel) ? S.sel : S.team[0];
    outfit(who)[it.slot] = it.id; mark('p');
    Snd.play('coin'); vib(12);
    const a = $(`#t-stage .actor[data-id="${who}"]`);
    if (a) { a.innerHTML = charSVG(who, S.outfits[who], { mood: 'happy' }); a.classList.remove('jump'); void a.offsetWidth; a.classList.add('jump'); }
    el.disabled = true;
    const t = el.lastElementChild; if (t) t.textContent = `Надето: ${it.name}`;
  }

  /* ---------- регистрация ---------- */
  HOOK.home.push(homeCard);
  HOOK.finish.push(onFinish);
  HOOK.again.boss = () => { const lang = T.lang; if (state().ready) startBoss(lang); else startTest(lang, 'cards'); };
  Object.assign(ACT, {
    'boss-go': () => startBoss(),
    'bz-opt': el => answer(+el.dataset.i),
    'bz-speak': () => { if (T.on && T.cur) Speech.say(T.cur.w.w, langById(T.lang)); },
    'bz-wear': el => wear(el),
  });
  document.addEventListener('keydown', e => {
    if (!T.on || T.mode !== 'boss' || T.done || e.metaKey || e.ctrlKey || e.altKey) return;
    if ($('#sheets .scrim') || /^(INPUT|TEXTAREA)$/.test((e.target && e.target.tagName) || '')) return;
    const n = '1234'.indexOf(e.key);
    if (n >= 0 && e.key.length === 1) { e.preventDefault(); answer(n); }
  });

  addCSS(`
:root { --bz-sil: var(--fg); --bz-sil-bg: var(--fill); }
@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { --bz-sil: var(--bg); --bz-sil-bg: var(--fill-2); } }
:root[data-theme="dark"] { --bz-sil: var(--bg); --bz-sil-bg: var(--fill-2); }

/* карточка на главной */
.bz-home { display: flex; align-items: center; gap: 14px; }
.bz-home.ready { background: var(--purple-soft); }
.bz-art { width: 104px; height: 110px; flex: none; border-radius: 22px; background: var(--surface); padding: 8px; display: grid; place-items: center; }
.bz-art svg { width: 100%; height: 100%; overflow: visible; }
.bz-art.sil { background: var(--bz-sil-bg); }
.bz-art.sil svg *:not([fill="none"]) { fill: var(--bz-sil) !important; }
.bz-art.sil svg [stroke]:not([stroke="none"]) { stroke: var(--bz-sil) !important; }
.bz-main { flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: flex-start; gap: 3px; }
.bz-h { font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: .05em; color: var(--purple-ink); display: flex; align-items: center; gap: 5px; }
.bz-name { font: 800 21px/1.15 var(--display); overflow-wrap: anywhere; }
.bz-taunt { font-size: 14px; line-height: 1.3; color: var(--fg-2); }
.bz-meta { font-size: 13px; font-weight: 600; color: var(--fg-2); }
.bz-go { margin-top: 7px; min-height: 42px; padding: 0 20px; border-radius: 14px; font-size: 16px; gap: 6px; }
.bz-line { font-size: 16px; font-weight: 600; line-height: 1.25; }
.bz-bar { display: block; width: 100%; margin: 3px 0 2px; }
.bz-bar i { background: var(--purple); }
.bz-sub { font-size: 13px; line-height: 1.3; color: var(--fg-2); }
.move.bz-move { background: var(--purple-soft); color: var(--purple-ink); display: inline-flex; align-items: center; gap: 5px; }

/* бой */
.bz-hearts { flex: 1; display: flex; justify-content: center; gap: 6px; }
.bz-heart { width: 30px; height: 25px; }
.bz-heart path { fill: var(--red); transition: fill .3s; }
.bz-heart.off path { fill: var(--fill-2); }
.bz-heart.off { animation: bz-heart .5s var(--spring); }
.bz-stage.t-stage { flex: 1 1 auto; height: auto; min-height: 170px; max-height: 330px; transition: box-shadow .25s; }
.bz-stage .bubble { max-width: 52%; }
.bz-team { position: absolute; left: 0; width: 58%; top: 10%; bottom: 5%; display: flex; justify-content: center; align-items: flex-end; pointer-events: none; }
.bz-team .actor { height: auto; max-height: 100%; width: 74%; margin: 0 -10%; }
.bz-team.n2 .actor { width: 62%; margin: 0 -12%; }
.bz-team.n3 .actor { width: 54%; margin: 0 -14%; }
.bz-team.n3 .actor:nth-child(2) { width: 62%; z-index: 1; }
.bz-foe { position: absolute; top: 8px; right: 6px; bottom: 5%; width: 43%; display: flex; flex-direction: column; gap: 6px; z-index: 2; }
.bz-hp { flex: none; background: var(--surface); border-radius: 12px; padding: 5px 9px 7px; box-shadow: var(--card-shadow); transition: opacity .35s; }
.bz-hp-name { display: block; font: 800 13px/1.2 var(--display); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bz-hp-row { display: flex; align-items: center; gap: 6px; margin-top: 3px; }
.bz-hp-row span { flex: none; font-size: 11px; font-weight: 700; color: var(--fg-2); font-variant-numeric: tabular-nums; }
.bz-hp-bar { flex: 1; height: 7px; border-radius: 4px; background: var(--fill); overflow: hidden; }
.bz-hp-bar i { display: block; height: 100%; border-radius: 4px; background: var(--green); transition: width .45s var(--ease), background-color .3s; }
.bz-hp-bar i.low { background: var(--red); }
.bz-foe.dead .bz-hp { opacity: 0; }
.bz-body { position: relative; flex: 1; min-height: 0; }
.bz-sprite { width: 100%; height: 100%; transform-origin: 50% 100%; animation: bz-idle 2.6s ease-in-out infinite; }
.bz-sprite svg { width: 100%; height: 100%; overflow: visible; }
.bz-body.hit .bz-sprite { animation: bz-hit .5s linear; }
.bz-body.lunge .bz-sprite { animation: bz-lunge .6s var(--ease); }
.bz-body.gloat .bz-sprite { animation: bz-gloat .42s ease-in-out 3; }
.bz-body.fall .bz-sprite { animation: bz-fall 1.2s var(--ease) forwards; }
.bz-wrap.quake { animation: bz-quake .45s linear; }
.bz-wrap.quake .bz-stage { box-shadow: 0 0 0 3px var(--red); }
.bz-dmg { position: absolute; left: 50%; top: 24%; z-index: 4; pointer-events: none; font: 800 24px/1.2 var(--display); color: var(--red-ink); background: var(--surface); border-radius: 14px; padding: 2px 12px; box-shadow: var(--float-shadow); animation: bz-dmg .9s var(--ease) forwards; }
.bz-dmg.crit { background: var(--red); color: var(--on-accent); font-size: 30px; }
.bz-say { position: absolute; top: 17%; right: 68%; z-index: 5; max-width: 150px; width: max-content; background: var(--surface); color: var(--fg); border-radius: 16px 16px 5px 16px; padding: 7px 11px; font-size: 13px; font-weight: 600; line-height: 1.25; box-shadow: var(--float-shadow); transform-origin: 100% 100%; animation: pop .34s var(--spring); }
.bz-combo { position: absolute; left: 10px; bottom: 10px; z-index: 3; display: flex; align-items: center; gap: 4px; background: var(--surface); color: var(--orange-ink); border-radius: 12px; padding: 4px 10px; font: 800 13px var(--display); box-shadow: var(--card-shadow); }
.bz-combo.bump { animation: bump .4s var(--spring); }
.bz-q { flex: none; position: relative; display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 12px 48px 14px; text-align: center; background: var(--surface); border-radius: 22px; box-shadow: var(--card-shadow), 0 0 0 1px var(--sep); }
.bz-q.in { animation: bz-in .34s var(--ease); }
.bz-q-h { display: inline-flex; align-items: center; gap: 7px; font-size: 13px; font-weight: 600; color: var(--fg-2); }
.bz-word { font: 800 32px/1.12 var(--display); max-width: 100%; overflow-wrap: anywhere; text-wrap: balance; }
.bz-word.m { font-size: 27px; } .bz-word.s { font-size: 22px; } .bz-word.xs { font-size: 18px; }
.bz-spk { position: absolute; top: 10px; right: 10px; }
.bz-opts { flex: none; margin-top: auto; grid-template-columns: repeat(2, minmax(0, 1fr)); }
.bz-opt { position: relative; min-height: 62px; padding: 10px 14px; font-size: 16px; display: flex; align-items: center; justify-content: center; }
.bz-k { position: absolute; top: 5px; left: 9px; font-size: 11px; font-weight: 700; color: var(--fg-3); }
.opt.ok .bz-k, .opt.bad .bz-k { color: inherit; opacity: .7; }
.bz-peek { position: absolute; right: -4%; bottom: 5%; height: 62%; aspect-ratio: 200 / 210; z-index: 2; pointer-events: none; animation: bz-peek .6s var(--spring) both; }
.bz-peek svg { width: 100%; height: 100%; }
.bz-wear { display: inline-flex; align-items: center; gap: 6px; text-align: left; }
.bz-wear:disabled { cursor: default; }
.bz-thumb { width: 26px; height: 26px; flex: none; }
.bz-thumb svg { width: 100%; height: 100%; }
@media (hover: none) { .bz-k { display: none; } }
@media (min-height: 700px) { .bz-opts { grid-template-columns: minmax(0, 1fr); } .bz-opt { min-height: 56px; } }
@media (max-height: 640px) { .bz-word { font-size: 26px; } .bz-opt { min-height: 52px; } .bz-q { padding-block: 8px 10px; } }

@keyframes bz-idle { 50% { transform: translateY(-3%) scale(1.015, .985); } }
@keyframes bz-hit {
  0%, 100% { transform: none; filter: none; }
  12% { transform: translateX(9px) rotate(4deg) scale(.97); filter: brightness(2.2) saturate(.4); }
  26% { transform: translateX(-8px) rotate(-3deg); filter: none; }
  40% { transform: translateX(6px) rotate(2deg); filter: brightness(2.2) saturate(.4); }
  56% { transform: translateX(-4px) rotate(-1deg); filter: none; }
  74% { transform: translateX(2px); }
}
@keyframes bz-lunge { 0%, 100% { transform: none; } 28% { transform: translateX(10%) scale(.95, 1.04) rotate(4deg); } 46% { transform: translateX(-62%) scale(1.14) rotate(-6deg); } 62% { transform: translateX(-52%) scale(1.08) rotate(-4deg); } }
@keyframes bz-gloat { 50% { transform: translateY(-9%) scale(1.04, .97); } }
@keyframes bz-fall { 0% { transform: none; opacity: 1; } 18% { transform: translateY(-6%) rotate(-7deg); } 60% { transform: rotate(84deg) translateY(4%); opacity: 1; } 100% { transform: rotate(90deg) translate(10%, -10%) scale(.6); opacity: 0; } }
@keyframes bz-quake { 0%, 100% { transform: none; } 15% { transform: translate(-7px, 2px); } 30% { transform: translate(6px, -3px); } 45% { transform: translate(-5px, 1px); } 60% { transform: translate(4px, 2px); } 75% { transform: translate(-2px, -1px); } }
@keyframes bz-dmg { 0% { opacity: 0; transform: translate(-50%, 12px) scale(.5); } 22% { opacity: 1; transform: translate(-50%, 0) scale(1.18); } 40% { transform: translate(-50%, -4px) scale(1); } 75% { opacity: 1; } 100% { opacity: 0; transform: translate(-50%, -44px) scale(.95); } }
@keyframes bz-heart { 30% { transform: scale(1.35) rotate(-8deg); } }
@keyframes bz-in { from { opacity: 0; transform: translateY(8px) scale(.98); } }
@keyframes bz-peek { from { opacity: 0; transform: translateX(60%); } }
@media (prefers-reduced-motion: reduce) {
  .bz-sprite, .bz-wrap.quake, .bz-heart.off, .bz-q.in, .bz-peek, .bz-dmg, .bz-body .bz-sprite { animation: none !important; }
  .bz-dmg { transform: translate(-50%, 0); }
  .bz-body.hit .bz-sprite { filter: brightness(1.7); }
  .bz-body.fall .bz-sprite { opacity: 0; transition: opacity .3s; }
}
`);
})();

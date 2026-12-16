/* =====================================================================
   Studiare — грамматика: лист с правилом (открывается со страницы уровня,
   src/feat/course.js) и тренировка «вставь пропуск» (T.mode = 'gram', во весь экран #test)
   Данные: GRAMMAR[lang] = [{ id, name, level, rule, table?, qs: [{ q, a, o[], tr, ex }] }]
   Лучшие результаты: S.ext.gram[topicId] = % (0–100)
   ===================================================================== */
(() => {
  'use strict';

  const QN = 10;                        // вопросов за тренировку
  const PERFECT = { coins: 20, xp: 10 }; // бонус за 10 из 10
  const XP_RIGHT = 4, XP_WRONG = 1;
  const AUTO_NEXT = 1100;               // мс до следующего вопроса после верного ответа
  const SAY = {
    start: ['Десять предложений — и правило твоё.', 'Смотрим на окончания!', 'Правило — в дело.', 'Заполняем пропуски. Поехали!'],
    wrong: ['Почти! Глянь пояснение.', 'Коварное правило. Разберём.', 'Теперь запомним наверняка.', 'Ошибка — тоже урок.'],
    hard: ['Правило с характером. Перечитай его и попробуй ещё раз.', 'Теперь видно, что подтянуть.'],
  };

  /* ---------- данные и прогресс ---------- */
  const topics = lang => {
    const list = typeof GRAMMAR !== 'undefined' && GRAMMAR && Array.isArray(GRAMMAR[lang]) ? GRAMMAR[lang] : [];
    return list.filter(t => t && t.id && Array.isArray(t.qs) && t.qs.length);
  };
  const topicOf = (lang, id) => topics(lang).find(t => t.id === id);
  const store = () => {
    const e = S.ext;
    if (!e.gram || typeof e.gram !== 'object' || Array.isArray(e.gram)) e.gram = {};
    return e.gram;
  };
  const bestOf = id => { const g = S.ext && S.ext.gram, v = g && g[id]; return typeof v === 'number' ? v : null; };
  const elide = a => /['’]$/.test(a); /* L', un', dall' — без пробела после апострофа */
  const fillQ = q => (elide(q.a) ? q.q.replace(/___\s*/, q.a) : q.q.replace('___', q.a));

  /* ---------- кусочки интерфейса ---------- */
  const lvCls = lv => ({ A: 'a', B: 'b', C: 'c' }[String(lv || '').trim().charAt(0).toUpperCase()] || 'x');
  const lvHTML = lv => (lv ? `<span class="gr-lvl ${lvCls(lv)}">${esc(lv)}</span>` : '');
  const barHTML = b => `<span class="gr-bar${b == null ? '' : b >= 80 ? ' g' : ' o'}"><i style="width:${b || 0}%"></i></span>`;
  const bestLine = (b, label) => `<span class="gr-best"><span>${b == null ? 'Не пройдено' : label}</span>${b == null ? '' : `<b class="num">${b}%</b>`}</span>`;

  /* Ленты тем на экране языка больше нет: темы открываются со страницы уровня
     (src/feat/course.js) кнопками data-act="gram-topic" data-lang data-id. */

  /* ---------- лист темы ---------- */
  function topicSheet(lang, id) {
    const t = topicOf(lang, id); if (!t) return;
    const b = bestOf(t.id), n = Math.min(QN, t.qs.length);
    const rows = Array.isArray(t.table) ? t.table.filter(r => r != null) : [];
    sheet(`<div class="gr-sh-top">${lvHTML(t.level)}<span class="sub">${n} ${plural(n, 'вопрос', 'вопроса', 'вопросов')} за тренировку</span></div>
<h2 class="sheet-title">${esc(t.name)}</h2>
${t.rule ? `<p class="gr-rule">${esc(t.rule)}</p>` : ''}
${rows.length ? `<div class="gr-tbl-wrap"><table class="gr-tbl"><tbody>${rows.map(r => `<tr>${(Array.isArray(r) ? r : [r]).map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : ''}
<div class="gr-best-card">${bestLine(b, 'Лучший результат')}${barHTML(b)}</div>
<button class="btn btn-primary btn-lg" data-act="gram-go" data-lang="${esc(lang)}" data-id="${esc(t.id)}">Тренировать</button>
<button class="btn btn-soft" data-act="close">Закрыть</button>`);
  }

  /* ---------- тренировка ---------- */
  function startGram(lang, id) {
    const t = topicOf(lang, id), l = langById(lang);
    if (!t || !l) return;
    const qs = shuffle(t.qs.filter(q => q && q.q && q.a != null).slice()).slice(0, QN).map(q => ({
      q: String(q.q), a: String(q.a), tr: q.tr ? String(q.tr) : '', ex: q.ex ? String(q.ex) : '',
      opts: shuffle(Array.from(new Set([q.a].concat(Array.isArray(q.o) ? q.o : []).map(String)))),
    }));
    if (!qs.length) { toast('В этой теме пока нет вопросов'); return; }
    Snd.unlock();
    clearInterval(T.timer); clearTimeout(T.sayT);
    if (T.gram) clearTimeout(T.gram.t);
    Object.assign(T, {
      on: true, done: false, mode: 'gram', lang, combo: 0, maxCombo: 0, coins: 0, xp: 0, right: 0, wrong: 0, first: 0, firstRight: 0,
      cleared: 0, lock: false, bet: 0, lastProof: false, proofs: 0, caught: null, caughtSaid: false, score: 0, answers: 0,
      before: new Map(), queue: [], card: null, cur: null, flipped: false, left: 0, streakUp: 0, total: qs.length,
      gram: { id: t.id, name: t.name || '', level: t.level || '', tts: l.tts || '', qs, i: 0, picked: -1, t: 0 },
    });
    S.lastLang = lang; mark('p');
    const el = $('#test');
    el.hidden = false; el.classList.remove('out');
    el.innerHTML = `<div class="t-wrap">
<header class="t-top"><button class="icon-btn" data-act="t-close" aria-label="Закрыть тренировку">${icon('x')}</button><div class="t-progress" id="t-prog"><i></i></div><span class="pill" id="t-coins">${COIN}<b>+0</b></span></header>
${stageHTML({ cls: 't-stage gr-stage', id: 't-stage', extra: `<div class="combo" id="t-combo" hidden></div>` })}
<div class="gr-body" id="gr-body"></div>
<div class="gr-foot" id="gr-foot"></div>
</div>`;
    renderQ();
    say(pick(SAY.start), 2200);
  }

  function setProg() { const i = $('#t-prog i'); if (i) i.style.width = (T.total ? (T.cleared / T.total) * 100 : 0) + '%'; }

  function renderQ() {
    const g = T.gram, q = g && g.qs[g.i], body = $('#gr-body'), foot = $('#gr-foot');
    if (!q || !body) return;
    g.picked = -1; T.lock = false;
    const k = q.q.indexOf('___');
    const before = k < 0 ? q.q + ' ' : q.q.slice(0, k), after0 = k < 0 ? '' : q.q.slice(k + 3);
    const after = elide(q.a) ? after0.replace(/^\s+/, '') : after0;
    const len = Array.from(q.q).length, sz = len <= 46 ? '' : len <= 90 ? ' m' : ' s';
    const one = q.opts.some(o => Array.from(o).length > 16);
    body.innerHTML = `<div class="gr-card">
<div class="gr-meta">${lvHTML(g.level)}<span class="gr-topic">${esc(g.name)}</span><span class="gr-grow"></span><span class="num gr-cnt">${g.i + 1}/${g.qs.length}</span></div>
<p class="gr-q${sz}"${g.tts ? ` lang="${esc(g.tts)}"` : ''}>${esc(before)}<span class="gr-gap" id="gr-gap"> </span>${esc(after).replace(/___/g, '…')}</p>
<p class="gr-tr" id="gr-tr" hidden></p>
</div>
<div class="gr-opts${one ? ' one' : ''}" id="gr-opts" role="group" aria-label="Варианты ответа">${q.opts.map((o, i) => `<button class="gr-opt" data-act="gram-pick" data-i="${i}"${g.tts ? ` lang="${esc(g.tts)}"` : ''}>${i < 9 ? `<span class="gr-key" aria-hidden="true">${i + 1}</span>` : ''}<span>${esc(o)}</span></button>`).join('')}</div>`;
    if (foot) foot.innerHTML = '';
    body.scrollTop = 0;
    body.classList.remove('gr-in'); void body.offsetWidth; body.classList.add('gr-in');
    setProg();
  }

  function choose(i) {
    const g = T.gram;
    if (!T.on || T.done || T.mode !== 'gram' || !g || T.lock) return;
    const q = g.qs[g.i]; if (!q || !(i >= 0 && i < q.opts.length)) return;
    T.lock = true; g.picked = i;
    const ok = q.opts[i] === q.a;
    T.answers++; T.cleared++;
    $$('#gr-opts .gr-opt').forEach((b, j) => {
      b.disabled = true;
      b.classList.add(q.opts[j] === q.a ? 'ok' : j === i ? 'bad' : 'dim');
    });
    const gap = $('#gr-gap'); if (gap) { gap.textContent = q.a; gap.classList.add(ok ? 'ok' : 'fix'); }
    const meta = $('#gr-body .gr-meta');
    if (meta && Speech.can()) meta.insertAdjacentHTML('beforeend', `<button class="icon-btn sm gr-spk" data-act="gram-speak" aria-label="Произнести предложение">${icon('speaker', 18)}</button>`);
    let coins = 0, xp = XP_WRONG;
    if (ok) {
      T.right++; T.combo++; T.maxCombo = Math.max(T.maxCombo, T.combo);
      coins = Math.round(2 * comboMult(T.combo)); xp = XP_RIGHT;
      const tr = $('#gr-tr'); if (tr && q.tr) { tr.textContent = q.tr; tr.hidden = false; }
    } else { T.wrong++; T.combo = 0; }
    if (coins) { T.coins += coins; addCoins(coins); floatCoin(coins); }
    T.xp += xp; addXP(xp);
    mark('p');
    updateTop(); setProg();
    if (ok) {
      Snd.play('right', T.combo); vib(14); react('jump', 'happy');
      if (T.combo === 3) say(pick(PHRASES.combo3));
      else if (T.combo === 6) { say(pick(PHRASES.combo6)); FX.burst(null, window.innerHeight * 0.25, 40); }
      else if (T.combo === 10) { say(pick(PHRASES.combo10), 2400); FX.burst(); }
      else if (Math.random() < 0.25) say(pick(PHRASES.right));
      const qi = g.i;
      clearTimeout(g.t);
      g.t = setTimeout(() => { if (T.on && T.gram === g && g.i === qi) next(); }, AUTO_NEXT);
    } else {
      Snd.play('wrong'); vib([20, 30, 20]); react('droop', 'sad');
      if (Math.random() < 0.7) say(pick(SAY.wrong), 2200);
      showFb(q, g.i + 1 >= g.qs.length);
    }
  }

  function showFb(q, last) {
    const foot = $('#gr-foot'); if (!foot) return;
    foot.innerHTML = `<div class="gr-fb" role="status"><div class="gr-fb-h"><span class="gr-fb-ic">${icon('x', 15)}</span><span>Правильно: <b>${esc(q.a)}</b></span></div>${q.ex ? `<p class="gr-fb-ex">${esc(q.ex)}</p>` : ''}${q.tr ? `<p class="gr-fb-tr">${esc(q.tr)}</p>` : ''}<button class="btn btn-primary btn-lg" data-act="gram-next">${last ? 'Итоги' : 'Дальше'}</button></div>`;
  }

  function next() {
    const g = T.gram;
    if (!T.on || T.done || T.mode !== 'gram' || !g || !T.lock || g.picked < 0) return;
    clearTimeout(g.t);
    g.i++;
    if (g.i >= g.qs.length) finish(); else renderQ();
  }

  function finish() {
    const g = T.gram; if (!g || T.done) return;
    T.done = true; T.lock = true; clearTimeout(g.t);
    const n = T.answers, pct = n ? Math.round((T.right / n) * 100) : 0, perfect = n >= QN && T.wrong === 0;
    const best = store(), prev = typeof best[g.id] === 'number' ? best[g.id] : null;
    best[g.id] = Math.max(prev || 0, pct);
    const moves = [];
    if (perfect) {
      addCoins(PERFECT.coins); T.coins += PERFECT.coins; T.xp += PERFECT.xp; addXP(PERFECT.xp);
      S.daily.c.perfect = (S.daily.c.perfect || 0) + 1;
      moves.push(`<span class="move s">${icon('star', 15)}${n} из ${n} · +${PERFECT.coins}</span>`);
    }
    if (prev != null && pct > prev) moves.push(`<span class="move g">Новый рекорд: ${pct}%</span>`);
    S.daily.cards += n; dayRec().cards += n; S.stats.sessions++;
    const su = touchStreak(); if (su) T.streakUp = su;
    if (T.streakUp) moves.push(`<span class="move s">${icon('flame', 15)}Серия ${daysN(S.streak.n)}</span>`);
    for (const f of HOOK.finish) { try { f('gram'); } catch (e) { /* модуль */ } }
    mark('p'); checkAch();
    const bubble = pick(pct >= 90 ? PHRASES.finishGreat : pct >= 60 ? PHRASES.finishOk : SAY.hard);
    $('#test').innerHTML = resultsHTML(g.name || 'Грамматика', bubble, [[`${T.right}/${n}`, 'верно'], [`${COIN}+${nf(T.coins)}`, 'монет'], [`+${T.xp}`, 'опыта'], [`${best[g.id]}%`, 'лучший результат']], moves, 'Ещё раз');
    Snd.play('win'); FX.burst(null, window.innerHeight * 0.3, perfect ? 120 : 50);
  }

  HOOK.again.gram = () => { const g = T.gram; if (g) startGram(T.lang, g.id); };

  Object.assign(ACT, {
    'gram-topic': el => { Snd.play('tap'); topicSheet(el.dataset.lang, el.dataset.id); },
    'gram-go': el => { const sc = el.closest('.scrim'); if (sc) closeSheet(sc); startGram(el.dataset.lang, el.dataset.id); },
    'gram-pick': el => choose(+el.dataset.i),
    'gram-next': () => next(),
    'gram-speak': () => { const g = T.gram, q = g && g.qs[g.i]; if (q) Speech.say(fillQ(q), langById(T.lang)); },
  });

  /* клавиши: 1–4 — вариант, Enter — дальше */
  document.addEventListener('keydown', e => {
    if (!T.on || T.mode !== 'gram' || T.done || !T.gram || e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
    if ($('#sheets .scrim') || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || '')) return;
    if (/^[1-9]$/.test(e.key)) { if (!T.lock) { e.preventDefault(); choose(+e.key - 1); } }
    else if (e.key === 'Enter' && T.lock && T.gram.picked >= 0) { e.preventDefault(); next(); }
  });

  addCSS(`
.gr-lvl { flex: none; font: 800 12px/1 var(--display); letter-spacing: .03em; padding: 5px 8px; border-radius: 8px; background: var(--fill); color: var(--fg-2); }
.gr-lvl.a { background: var(--green-soft); color: var(--green-ink); }
.gr-lvl.b { background: var(--accent-soft); color: var(--accent-ink); }
.gr-lvl.c { background: var(--purple-soft); color: var(--purple-ink); }
.gr-lvl.x { background: var(--orange-soft); color: var(--orange-ink); }
.gr-best { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; width: 100%; font-size: 12.5px; font-weight: 600; color: var(--fg-2); }
.gr-best b { font: 800 15px var(--display); color: var(--fg); }
.gr-bar { display: block; width: 100%; height: 6px; border-radius: 3px; background: var(--fill); overflow: hidden; }
.gr-bar i { display: block; height: 100%; border-radius: 3px; background: var(--fill-2); transition: width .5s var(--ease); }
.gr-bar.g i { background: var(--green); }
.gr-bar.o i { background: var(--orange); }

.gr-sh-top { display: flex; align-items: center; gap: 10px; }
.gr-rule { font-size: 16px; line-height: 1.45; color: var(--fg); white-space: pre-line; overflow-wrap: anywhere; }
.gr-tbl-wrap { background: var(--surface); border-radius: 18px; box-shadow: var(--card-shadow); overflow-x: auto; flex: none; }
.gr-tbl { width: 100%; border-collapse: collapse; font-size: 15px; }
.gr-tbl td { padding: 10px 14px; border-top: 1px solid var(--sep); vertical-align: top; overflow-wrap: anywhere; }
.gr-tbl tr:first-child td { border-top: 0; }
.gr-tbl td:first-child { color: var(--fg-2); font-weight: 600; }
.gr-tbl td + td { color: var(--fg); font-weight: 700; }
.gr-best-card { background: var(--surface); border-radius: 18px; box-shadow: var(--card-shadow); padding: 12px 14px 14px; display: flex; flex-direction: column; gap: 8px; flex: none; }
.gr-best-card .gr-best { font-size: 15px; }
.gr-best-card .gr-best b { font-size: 18px; }

#test .gr-stage { height: clamp(96px, 17vh, 150px); }
.gr-body { flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; display: flex; flex-direction: column; gap: 12px; padding: 2px 3px 6px; margin: 0 -3px; }
.gr-body.gr-in .gr-card { animation: gr-in .34s var(--ease) both; }
.gr-body.gr-in .gr-opts { animation: gr-in .34s .05s var(--ease) both; }
.gr-card { flex: 1 0 auto; min-height: 150px; background: var(--surface); border-radius: 26px; box-shadow: var(--card-shadow), 0 0 0 1px var(--sep); padding: 14px 18px 20px; display: flex; flex-direction: column; gap: 12px; }
.gr-card::after { content: ""; flex: none; margin-top: auto; }
.gr-card .gr-q { margin-top: auto; }
.gr-meta { display: flex; align-items: center; gap: 8px; min-height: 34px; font-size: 13px; font-weight: 600; color: var(--fg-2); }
.gr-topic { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.gr-grow { flex: 1; }
.gr-cnt { flex: none; }
.gr-spk { animation: gr-pop .3s var(--spring); }
.gr-q { font: 700 25px/1.45 var(--display); color: var(--fg); overflow-wrap: anywhere; text-wrap: pretty; }
.gr-q.m { font-size: 21px; } .gr-q.s { font-size: 18px; }
.gr-gap { display: inline-block; min-width: 3.4em; padding: 0 .3em; margin: 0 .04em; border-radius: 10px; line-height: 1.32; text-align: center; background: var(--accent-soft); color: var(--accent-ink); box-shadow: inset 0 -3px 0 var(--accent); transition: background-color .25s, color .25s, box-shadow .25s; }
.gr-gap.ok, .gr-gap.fix { background: var(--green-soft); color: var(--green-ink); box-shadow: inset 0 -3px 0 var(--green); }
.gr-gap.ok { animation: gr-pop .42s var(--spring); }
.gr-gap.fix { animation: gr-in .3s var(--ease); }
.gr-tr { font-size: 15px; line-height: 1.35; color: var(--fg-2); animation: gr-in .3s var(--ease); }
.gr-opts { flex: none; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
.gr-opts.one { grid-template-columns: minmax(0, 1fr); }
.gr-opts:not(.one) .gr-opt:last-child:nth-child(odd) { grid-column: 1 / -1; }
.gr-opt { position: relative; min-height: 56px; border-radius: 18px; background: var(--surface); color: var(--fg); box-shadow: var(--card-shadow), 0 0 0 1px var(--sep); padding: 10px 14px; font-size: 17px; font-weight: 600; line-height: 1.25; display: flex; align-items: center; justify-content: center; text-align: center; overflow-wrap: anywhere; transition: transform .18s var(--spring), background-color .2s, color .2s, box-shadow .2s, opacity .25s; }
.gr-opt:active:not(:disabled) { transform: scale(.96); }
.gr-opt:disabled { cursor: default; }
.gr-opt.ok { background: var(--green-soft); color: var(--green-ink); box-shadow: inset 0 0 0 2px var(--green); }
.gr-opt.bad { background: var(--red-soft); color: var(--red-ink); box-shadow: inset 0 0 0 2px var(--red); animation: gr-shake .42s var(--ease); }
.gr-opt.dim { opacity: .4; }
.gr-key { display: none; position: absolute; left: 10px; top: 50%; width: 20px; height: 20px; margin-top: -10px; border-radius: 6px; background: var(--fill); color: var(--fg-2); font: 700 12px/20px var(--font); text-align: center; }
.gr-opt.ok .gr-key, .gr-opt.bad .gr-key { background: transparent; color: inherit; }
@media (hover: hover) and (pointer: fine) {
  .gr-key { display: block; }
  .gr-opt { padding-left: 38px; padding-right: 38px; }
  .gr-opt:hover:not(:disabled) { background: var(--surface-2); }
}
.gr-foot { flex: none; }
.gr-foot:empty { display: none; }
.gr-fb { background: var(--surface); border-radius: 24px; box-shadow: var(--card-shadow), 0 0 0 1px var(--sep); padding: 14px 16px 16px; display: flex; flex-direction: column; gap: 8px; animation: gr-up .38s var(--ease); }
.gr-fb-h { display: flex; align-items: center; gap: 10px; font-size: 16px; font-weight: 600; color: var(--fg); }
.gr-fb-h b { color: var(--green-ink); font-weight: 800; }
.gr-fb-ic { width: 26px; height: 26px; border-radius: 50%; display: grid; place-items: center; flex: none; background: var(--red-soft); color: var(--red-ink); }
.gr-fb-ex { font-size: 15px; line-height: 1.4; color: var(--fg); overflow-wrap: anywhere; }
.gr-fb-tr { font-size: 14px; line-height: 1.35; color: var(--fg-2); overflow-wrap: anywhere; }
.gr-fb .btn { margin-top: 4px; }
@media (max-height: 640px) {
  .gr-q { font-size: 21px; } .gr-q.m { font-size: 18px; } .gr-q.s { font-size: 16px; }
  .gr-opt { min-height: 48px; }
  .gr-card { padding: 10px 16px 14px; gap: 8px; }
}
@keyframes gr-in { from { opacity: 0; transform: translateY(10px); } }
@keyframes gr-up { from { opacity: 0; transform: translateY(26px); } }
@keyframes gr-pop { 0% { transform: scale(.7); opacity: 0; } 100% { transform: none; opacity: 1; } }
@keyframes gr-shake { 20% { transform: translateX(-6px); } 40% { transform: translateX(5px); } 60% { transform: translateX(-3px); } 80% { transform: translateX(2px); } }
@media (prefers-reduced-motion: reduce) {
  .gr-card, .gr-opts, .gr-opt, .gr-gap, .gr-tr, .gr-fb, .gr-spk, .gr-bar i { animation: none !important; transition: none !important; }
}
`);
})();

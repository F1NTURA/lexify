/* =====================================================================
   Studiare — «Быстрая проверка» уровня (вкладка «Экзамен» страницы уровня,
   src/feat/course.js): мини-тест из 10 слов (T.mode = 'level', во весь экран #test)
   Данные: LEVEL_WORDS[lang] = { A1: [[слово, перевод, заметка?], ...], ... }
   Лучшие результаты: S.ext.levels[lang + level] = % (0–100)
   ===================================================================== */
(() => {
  'use strict';

  const ORDER = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
  const NAMES = { A1: 'Начальный', A2: 'Базовый', B1: 'Средний', B2: 'Выше среднего', C1: 'Продвинутый', C2: 'Свободный' };
  const QN = 10;                 // слов в проверке
  const PASS = 0.8;              // 8 из 10 — уровень твой
  const REV = 0.3;               // доля вопросов «наоборот»: перевод → слово
  const XP_RIGHT = 3, XP_WRONG = 1;
  const COIN_RIGHT = 1, COIN_PASS = 5, COIN_LATE = 2, FULL_RUNS = 3; // максимум 10 + 5 = 15 монет
  const NEXT_OK = 850, NEXT_BAD = 1700;
  const PO = { en: 'по-английски', it: 'по-итальянски', de: 'по-немецки', fr: 'по-французски', es: 'по-испански', pt: 'по-португальски', pl: 'по-польски', tr: 'по-турецки', ja: 'по-японски', ko: 'по-корейски' };
  const ARTS = { de: /^(der|die|das)\s+/, en: /^(the|to)\s+/, it: /^(il|lo|la|i|gli|le)\s+|^l['’]\s*/, fr: /^(le|la|les)\s+|^l['’]\s*/, es: /^(el|la|los|las)\s+/ };
  const SAY = {
    start: lv => [`Проверим ${lv}. Десять слов!`, 'Четыре варианта, один верный.', 'Читай внимательно, спешить некуда.', `Уровень ${lv}? Сейчас узнаем.`],
    wrong: ['Это слово заберём в колоду.', 'Ничего, запомним.', 'Коварное. Отметим его.'],
  };

  /* ---------- данные и прогресс ---------- */
  const clean = list => (Array.isArray(list) ? list : [])
    .filter(x => Array.isArray(x) && x[0] && x[1])
    .map(x => ({ w: String(x[0]).trim().slice(0, 80), t: String(x[1]).trim().slice(0, 80), n: x[2] ? String(x[2]).trim().slice(0, 80) : '' }));
  const src = lang => (typeof LEVEL_WORDS !== 'undefined' && LEVEL_WORDS && LEVEL_WORDS[lang] && typeof LEVEL_WORDS[lang] === 'object' ? LEVEL_WORDS[lang] : null);
  const levelsOf = lang => { const s = src(lang); return s ? ORDER.filter(k => clean(s[k]).length >= 4) : []; };
  const store = () => {
    const e = S.ext;
    if (!e.levels || typeof e.levels !== 'object' || Array.isArray(e.levels)) e.levels = {};
    return e.levels;
  };
  const grp = lv => ({ A: 'a', B: 'b', C: 'c' }[String(lv).charAt(0)] || 'a');
  const nextLevel = (lang, lv) => { const ls = levelsOf(lang), i = ls.indexOf(lv); return i >= 0 && i + 1 < ls.length ? ls[i + 1] : null; };
  const bare = (lang, s) => { const r = ARTS[lang]; return r ? norm(s).replace(r, '') : norm(s); };
  const inDeck = (lang, w) => { const a = norm(w), b = bare(lang, w); return words(lang).list.some(x => norm(x.w) === a || bare(lang, x.w) === b); };
  const size = s => { const n = Array.from(String(s)).reduce((a, ch) => a + (ch.charCodeAt(0) > 0x2E80 ? 2 : 1), 0); return n <= 10 ? '' : n <= 16 ? 'm' : n <= 24 ? 's' : 'xs'; };
  const enough = n => Math.ceil(n * PASS);

  /* Ряда уровней внизу экрана языка больше нет: «Быстрая проверка» живёт во вкладке
     «Экзамен» страницы уровня (src/feat/course.js) — кнопка data-act="lv-go" data-lang data-lv. */

  /* ---------- проверка ---------- */
  function startLevel(lang, lv) {
    const l = langById(lang), s = src(lang);
    if (!l || !s || !levelsOf(lang).includes(lv)) { toast('Для этого уровня пока нет слов'); return; }
    const seen = new Set(), pool = [];
    for (const x of clean(s[lv])) { const k = norm(x.w); if (!seen.has(k)) { seen.add(k); pool.push(x); } }
    const qs = shuffle(pool.slice()).slice(0, QN).map(x => {
      const rev = Math.random() < REV, key = rev ? 'w' : 't';
      const used = new Set([norm(x[key])]), opts = [x[key]];
      for (const y of shuffle(pool.slice())) {
        if (opts.length >= 4) break;
        const v = y[key]; if (!used.has(norm(v))) { used.add(norm(v)); opts.push(v); }
      }
      shuffle(opts);
      return { w: x.w, t: x.t, n: x.n, rev, opts, a: opts.findIndex(o => norm(o) === norm(x[key])), picked: -1, ok: false };
    });
    Snd.unlock();
    clearInterval(T.timer); clearTimeout(T.sayT);
    if (T.lvl) clearTimeout(T.lvl.t);
    const full = ((S.daily && S.daily.lvRuns) || 0) < FULL_RUNS;
    Object.assign(T, {
      on: true, done: false, mode: 'level', lang, combo: 0, maxCombo: 0, coins: 0, xp: 0, right: 0, wrong: 0, first: 0, firstRight: 0,
      cleared: 0, lock: false, bet: 0, lastProof: false, proofs: 0, caught: null, caughtSaid: false, score: 0, answers: 0,
      before: new Map(), queue: [], card: null, cur: null, flipped: false, left: 0, streakUp: 0, total: qs.length,
      lvl: { level: lv, qs, i: 0, t: 0, wait: false, full, tts: l.tts || '', items: null, added: 0 },
    });
    S.lastLang = lang; mark('p');
    const el = $('#test');
    el.hidden = false; el.classList.remove('out');
    el.innerHTML = `<div class="t-wrap">
<header class="t-top"><button class="icon-btn" data-act="t-close" aria-label="Закрыть проверку">${icon('x')}</button><div class="t-progress" id="t-prog"><i></i></div><span class="pill" id="t-coins">${COIN}<b>+0</b></span></header>
${stageHTML({ cls: 't-stage lv-stage', id: 't-stage', extra: `<div class="combo" id="t-combo" hidden></div>` })}
<div class="lv-body" id="lv-body"></div>
</div>`;
    renderQ();
    say(pick(SAY.start(lv)), 2200);
  }

  function setProg() { const i = $('#t-prog i'); if (i) i.style.width = (T.total ? (T.cleared / T.total) * 100 : 0) + '%'; }

  function renderQ() {
    const g = T.lvl, q = g && g.qs[g.i], body = $('#lv-body');
    if (!q || !body) return;
    T.lock = false; g.wait = false;
    const shown = q.rev ? q.t : q.w;
    const ask = q.rev ? (PO[T.lang] ? `Как это ${PO[T.lang]}?` : 'Как это сказать?') : 'Что это значит?';
    const fl = g.tts ? ` lang="${esc(g.tts)}"` : '';
    const one = q.opts.some(o => Array.from(o).length > 15);
    body.innerHTML = `<div class="lv-card" data-act="lv-skip">
<div class="lv-meta"><span class="lv-chip g-${grp(g.level)}">${g.level}</span><span class="lv-ask">${esc(ask)}</span><span class="lv-grow"></span>${!q.rev && Speech.can() ? `<button class="icon-btn sm" data-act="lv-speak" aria-label="Произнести">${icon('speaker', 18)}</button>` : ''}<span class="num lv-cnt">${g.i + 1}/${g.qs.length}</span></div>
<div class="lv-mid"><div class="lv-word ${size(shown)}"${q.rev ? '' : fl}>${esc(shown)}</div><div class="lv-note" id="lv-note"${q.rev || !q.n ? ' hidden' : ''}>${q.rev ? '' : esc(q.n)}</div></div>
</div>
<div class="lv-opts${one ? ' one' : ''}" role="group" aria-label="Варианты ответа">${q.opts.map((o, i) => `<button class="lv-opt" data-act="lv-pick" data-i="${i}"${q.rev ? fl : ''}><span class="lv-key" aria-hidden="true">${i + 1}</span><span>${esc(o)}</span></button>`).join('')}</div>`;
    body.scrollTop = 0;
    body.classList.remove('lv-in'); void body.offsetWidth; body.classList.add('lv-in');
    setProg();
    if (!q.rev && S.set.speak) Speech.say(q.w, langById(T.lang));
  }

  function choose(i) {
    const g = T.lvl;
    if (!T.on || T.done || T.mode !== 'level' || !g || T.lock) return;
    const q = g.qs[g.i]; if (!q || !(i >= 0 && i < q.opts.length)) return;
    T.lock = true; q.picked = i; q.ok = i === q.a;
    T.answers++; T.cleared++;
    $$('#lv-body .lv-opt').forEach((b, j) => { b.disabled = true; b.classList.add(j === q.a ? 'ok' : j === i ? 'bad' : 'dim'); });
    if (q.rev) { const nt = $('#lv-note'); if (nt) { nt.textContent = q.n ? `${q.w} · ${q.n}` : q.w; nt.hidden = false; } }
    let coins = 0, xp = XP_WRONG;
    if (q.ok) {
      T.right++; T.combo++; T.maxCombo = Math.max(T.maxCombo, T.combo); xp = XP_RIGHT;
      if (g.full) coins = COIN_RIGHT;
    } else { T.wrong++; T.combo = 0; }
    if (coins) { T.coins += coins; addCoins(coins); floatCoin(coins); }
    T.xp += xp; addXP(xp);
    mark('p');
    updateTop(); setProg();
    if (q.ok) {
      Snd.play('right', T.combo); vib(14); react('jump', 'happy');
      if (T.combo === 3) say(line('combo3'));
      else if (T.combo === 6) { say(line('combo6')); FX.burst(null, window.innerHeight * 0.25, 40); }
      else if (T.combo === 10) { say(line('combo10'), 2400); FX.burst(); }
      else if (Math.random() < 0.25) say(line('right', { w: { w: q.w, t: q.t } }));
    } else {
      Snd.play('wrong'); vib([20, 30, 20]); react('droop', 'sad');
      say(Math.random() < 0.7 ? `${q.w} — ${q.t}` : pick(SAY.wrong), NEXT_BAD + 300);
    }
    if (S.set.speak && q.rev) Speech.say(q.w, langById(T.lang));
    g.wait = true; clearTimeout(g.t);
    const qi = g.i;
    g.t = setTimeout(() => { if (T.on && T.lvl === g && g.i === qi) next(); }, q.ok ? NEXT_OK : NEXT_BAD);
  }

  function next() {
    const g = T.lvl;
    if (!T.on || T.done || T.mode !== 'level' || !g || !g.wait) return;
    clearTimeout(g.t); g.wait = false;
    g.i++;
    if (g.i >= g.qs.length) finish(); else renderQ();
  }

  /* ---------- итоги ---------- */
  function finish() {
    const g = T.lvl; if (!g || T.done) return;
    T.done = true; T.lock = true; clearTimeout(g.t);
    const n = g.qs.length, pct = n ? Math.round((T.right / n) * 100) : 0, pass = T.right >= enough(n);
    const best = store(), key = T.lang + g.level, prev = typeof best[key] === 'number' ? best[key] : null;
    best[key] = Math.max(prev || 0, pct);
    S.daily.lvRuns = (S.daily.lvRuns || 0) + 1;
    const moves = [];
    if (pass) {
      const bonus = g.full ? COIN_PASS : COIN_LATE;
      addCoins(bonus); T.coins += bonus;
      moves.push(`<span class="move s">${icon('star', 15)}Уровень пройден · +${bonus}</span>`);
    }
    if (prev != null && pct > prev) moves.push(`<span class="move g">Новый рекорд: ${pct}%</span>`);
    if (!g.full) moves.push(`<span class="move o">После трёх проверок за день монет меньше</span>`);
    S.daily.cards += n; dayRec().cards += n; S.stats.sessions++;
    const su = touchStreak(); if (su) T.streakUp = su;
    if (T.streakUp) moves.push(`<span class="move s">${icon('flame', 15)}Серия ${daysN(S.streak.n)}</span>`);
    const nxt = pass ? nextLevel(T.lang, g.level) : null;
    if (nxt) moves.push(`<button class="move g lv-next" data-act="lv-go" data-lang="${esc(T.lang)}" data-lv="${nxt}">Проверить ${nxt}${icon('next', 14)}</button>`);
    for (const f of HOOK.finish) { try { f('level'); } catch (e) { /* модуль */ } }
    mark('p'); checkAch();
    g.items = g.qs.map(q => { const has = inDeck(T.lang, q.w); return { w: q.w, t: q.t, n: q.n, ok: q.ok, has, on: !q.ok && !has }; });
    $('#test').innerHTML = resultsLV(pct, pass, prev, moves, nxt);
    if (pass) { Snd.play('win'); FX.burst(null, window.innerHeight * 0.3, pct === 100 ? 120 : 80); }
    else if (pct >= 60) { Snd.play('proof'); FX.burst(null, window.innerHeight * 0.3, 30); }
    else Snd.play('flip');
  }

  function verdict(n, pass, nxt) {
    const lv = T.lvl.level, near = T.right >= Math.ceil(n * 0.6), need = enough(n) - T.right;
    if (pass) return [`Уровень ${lv} твой`, nxt ? `Слова этого уровня тебе знакомы. Дальше — ${nxt}.` : 'Это самый высокий уровень в проверке. Браво!'];
    if (near) return [`Почти ${lv}`, `Ещё ${need} ${plural(need, 'верный ответ', 'верных ответа', 'верных ответов')} — и уровень твой.`];
    return [`${lv} пока впереди`, 'Отметь незнакомые слова — выучим их в карточках и вернёмся.'];
  }

  function resultsLV(pct, pass, prev, moves, nxt) {
    const g = T.lvl, n = g.qs.length, lv = g.level, v = verdict(n, pass, nxt);
    const bubble = line(pct >= 90 ? 'finishGreat' : pct >= 60 ? 'finishOk' : 'finishHard', { acc: pct / 100 });
    const best = Math.max(prev || 0, pct);
    return `<div class="t-wrap">
<header class="t-top"><button class="icon-btn" data-act="t-close" aria-label="Закрыть">${icon('x')}</button><div class="t-progress"><i style="width:100%"></i></div><span class="pill">${COIN}<b>+${nf(T.coins)}</b></span></header>
${stageHTML({ cls: 't-stage lv-stage', id: 't-stage', mood: pct >= 60 ? 'happy' : 'sad', anim: pass ? 'dance-' + S.dance : '', bubble })}
<div class="results lv-res">
<div class="lv-verdict"><span class="lv-chip g-${grp(lv)}">${lv} · ${esc(NAMES[lv] || '')}</span><h2 class="res-title">${esc(v[0])}</h2><div class="lv-dots" role="img" aria-label="Верно ${T.right} из ${n}">${g.qs.map((q, i) => `<i class="${q.ok ? 'ok' : 'no'}" style="animation-delay:${120 + i * 45}ms"></i>`).join('')}</div><p class="lv-vsub">${esc(v[1])}</p></div>
<div class="res-grid"><div class="res-box"><b>${T.right}/${n}</b><span>верно</span></div><div class="res-box"><b>${COIN}+${nf(T.coins)}</b><span>монет</span></div><div class="res-box"><b>+${T.xp}</b><span>опыта</span></div><div class="res-box"><b>${best}%</b><span>лучший результат</span></div></div>
${moves.length ? `<div class="res-moves">${moves.join('')}</div>` : ''}
<section class="lv-words" aria-label="Слова из проверки"><div class="lv-words-h"><h3 class="lv-h3">Слова из проверки</h3><span class="sub">Отмеченные попадут в «Мои слова»</span></div><div class="lv-list" id="lv-list">${listHTML()}</div></section>
<div class="lv-foot" id="lv-foot">${footHTML()}</div>
</div></div>`;
  }

  function listHTML() {
    const g = T.lvl, fl = g.tts ? ` lang="${esc(g.tts)}"` : '';
    return g.items.map((it, i) => {
      const res = `<span class="lv-res-ic ${it.ok ? 'ok' : 'no'}" aria-label="${it.ok ? 'Верно' : 'Ошибка'}">${icon(it.ok ? 'check' : 'x', 14)}</span>`;
      const main = `<span class="lv-w-main"><b${fl}>${esc(it.w)}</b><span>${esc(it.t)}</span></span>`;
      return it.has
        ? `<div class="lv-w has">${res}${main}<span class="lv-has">уже есть</span></div>`
        : `<button class="lv-w" role="checkbox" aria-checked="${it.on}" data-act="lv-tog" data-i="${i}">${res}${main}<span class="lv-cb" aria-hidden="true">${icon('check', 15)}</span></button>`;
    }).join('');
  }

  function footHTML() {
    const g = T.lvl, n = g.items.filter(x => x.on && !x.has).length, free = g.items.some(x => !x.has);
    const add = n
      ? `<button class="btn btn-primary btn-lg" data-act="lv-add">${icon('plus', 20)}Добавить ${wordsN(n)} в колоду</button>`
      : g.added
        ? `<button class="btn btn-lg lv-done" disabled>${icon('check', 20)}В колоде: ${wordsN(g.added)}</button>`
        : `<button class="btn btn-primary btn-lg" disabled>${free ? 'Отметь слова для колоды' : 'Все слова уже в колоде'}</button>`;
    return `${add}<div class="row-btns"><button class="btn btn-soft" data-act="t-again">${icon('flip', 18)}Ещё раз</button><button class="btn btn-soft" data-act="t-close">Готово</button></div>`;
  }

  function toggle(i) {
    const g = T.lvl; if (!T.on || T.mode !== 'level' || !g || !g.items) return;
    const it = g.items[i]; if (!it || it.has) return;
    it.on = !it.on; Snd.play('tap'); vib(6);
    const b = $(`#lv-list [data-i="${i}"]`); if (b) b.setAttribute('aria-checked', String(it.on));
    const f = $('#lv-foot'); if (f) f.innerHTML = footHTML();
  }

  function addChecked(btn) {
    const g = T.lvl; if (!T.on || T.mode !== 'level' || !g || !g.items) return;
    const lang = T.lang, list = words(lang).list; let n = 0;
    for (const it of g.items) {
      if (!it.on || it.has) continue;
      it.on = false; it.has = true;
      if (inDeck(lang, it.w)) continue;
      list.push(newWord(it.w, it.t, it.n)); n++;
    }
    if (n) {
      g.added += n;
      S.stats.added += n; S.daily.c.add = (S.daily.c.add || 0) + n;
      mark(lang); mark('p'); checkAch();
      Snd.play('proof'); vib(14);
      const r = btn && btn.getBoundingClientRect(); if (r) FX.burst(r.left + r.width / 2, r.top, 28);
      toast(`${icon('check', 18)}<span>В колоду: <b>${wordsN(n)}</b></span>`);
    } else toast('Эти слова уже есть в колоде');
    const l = $('#lv-list'); if (l) l.innerHTML = listHTML();
    const f = $('#lv-foot'); if (f) f.innerHTML = footHTML();
  }

  HOOK.again.level = () => { const g = T.lvl; if (g) startLevel(T.lang, g.level); };

  Object.assign(ACT, {
    'lv-go': el => { Snd.play('tap'); startLevel(el.dataset.lang, el.dataset.lv); },
    'lv-pick': el => choose(+el.dataset.i),
    'lv-skip': () => next(),
    'lv-speak': () => { const g = T.lvl, q = g && g.qs[g.i]; if (q) Speech.say(q.w, langById(T.lang)); },
    'lv-tog': el => toggle(+el.dataset.i),
    'lv-add': el => addChecked(el),
  });

  /* клавиши: 1–4 — вариант, Enter или пробел — сразу дальше */
  document.addEventListener('keydown', e => {
    if (!T.on || T.mode !== 'level' || T.done || !T.lvl || e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
    if ($('#sheets .scrim') || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || '')) return;
    if (/^[1-4]$/.test(e.key)) { if (!T.lock) { e.preventDefault(); choose(+e.key - 1); } }
    else if ((e.key === 'Enter' || e.key === ' ') && T.lvl.wait) { e.preventDefault(); next(); }
  });

  addCSS(`
#test .lv-stage { height: clamp(96px, 17vh, 150px); }
.lv-body { flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; display: flex; flex-direction: column; gap: 12px; padding: 2px 3px 6px; margin: 0 -3px; }
.lv-body.lv-in .lv-card { animation: lv-in .34s var(--ease) both; }
.lv-body.lv-in .lv-opts { animation: lv-in .34s .05s var(--ease) both; }
.lv-card { flex: 1 0 auto; min-height: 150px; background: var(--surface); border-radius: 26px; box-shadow: var(--card-shadow), 0 0 0 1px var(--fill); padding: 14px 18px 20px; display: flex; flex-direction: column; gap: 10px; }
.lv-meta { display: flex; align-items: center; gap: 8px; min-height: 34px; font-size: 13px; font-weight: 600; color: var(--fg-2); }
.lv-ask { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.lv-grow { flex: 1; }
.lv-cnt { flex: none; }
.lv-mid { margin: auto 0; display: flex; flex-direction: column; align-items: center; gap: 8px; text-align: center; padding-bottom: 6px; }
.lv-word { font: 800 38px/1.12 var(--display); color: var(--fg); overflow-wrap: anywhere; max-width: 100%; text-wrap: balance; }
.lv-word.m { font-size: 31px; } .lv-word.s { font-size: 25px; } .lv-word.xs { font-size: 21px; }
.lv-note { font-size: 15px; line-height: 1.35; color: var(--fg-2); overflow-wrap: anywhere; animation: lv-in .3s var(--ease); }
.lv-chip { flex: none; font: 800 12px/1 var(--display); letter-spacing: .03em; padding: 5px 9px; border-radius: 8px; background: var(--fill); color: var(--fg-2); white-space: nowrap; }
.lv-chip.g-a { background: var(--green-soft); color: var(--green-ink); }
.lv-chip.g-b { background: var(--accent-soft); color: var(--accent-ink); }
.lv-chip.g-c { background: var(--purple-soft); color: var(--purple-ink); }
.lv-opts { flex: none; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
.lv-opts.one { grid-template-columns: minmax(0, 1fr); }
.lv-opts:not(.one) > .lv-opt:last-child:nth-child(odd) { grid-column: 1 / -1; }
.lv-opt { position: relative; min-height: 58px; border-radius: 18px; background: var(--surface); color: var(--fg); box-shadow: var(--card-shadow), 0 0 0 1px var(--fill); padding: 10px 14px; font-size: 17px; font-weight: 600; line-height: 1.25; display: flex; align-items: center; justify-content: center; text-align: center; overflow-wrap: anywhere; transition: transform .18s var(--spring), background-color .2s, color .2s, box-shadow .2s, opacity .25s; }
.lv-opt:active:not(:disabled) { transform: scale(.96); }
.lv-opt:disabled { cursor: default; }
.lv-opt.ok { background: var(--green-soft); color: var(--green-ink); box-shadow: inset 0 0 0 2px var(--green); animation: lv-pop .42s var(--spring); }
.lv-opt.bad { background: var(--red-soft); color: var(--red-ink); box-shadow: inset 0 0 0 2px var(--red); animation: lv-shake .42s var(--ease); }
.lv-opt.dim { opacity: .4; }
.lv-key { display: none; position: absolute; left: 10px; top: 50%; width: 20px; height: 20px; margin-top: -10px; border-radius: 6px; background: var(--fill); color: var(--fg-2); font: 700 12px/20px var(--font); text-align: center; }
.lv-opt.ok .lv-key, .lv-opt.bad .lv-key { background: transparent; color: inherit; }
@media (hover: hover) and (pointer: fine) {
  .lv-key { display: block; }
  .lv-opt { padding-left: 38px; padding-right: 38px; }
  .lv-opt:hover:not(:disabled) { box-shadow: var(--card-shadow), inset 0 0 0 2px var(--accent-soft); }
}

.lv-res { padding-bottom: 0; }
.lv-res > * { flex-shrink: 0; }
.lv-verdict { display: flex; flex-direction: column; align-items: center; gap: 9px; text-align: center; padding-top: 2px; }
.lv-dots { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; }
.lv-dots i { width: 10px; height: 10px; border-radius: 50%; background: var(--fill); animation: lv-dot .36s var(--spring) both; }
.lv-dots i.ok { background: var(--green); } .lv-dots i.no { background: var(--red); }
.lv-vsub { font-size: 15px; line-height: 1.4; color: var(--fg-2); max-width: 34ch; text-wrap: balance; }
.move.lv-next { display: inline-flex; align-items: center; gap: 4px; transition: transform .18s var(--spring); }
.move.lv-next:active { transform: scale(.95); }
.lv-words-h { display: flex; align-items: baseline; justify-content: space-between; flex-wrap: wrap; gap: 2px 10px; margin-bottom: 8px; }
.lv-h3 { font: 800 19px/1.2 var(--display); }
.lv-list { background: var(--surface); border-radius: 22px; box-shadow: var(--card-shadow); overflow: hidden; }
.lv-w { display: flex; align-items: center; gap: 12px; width: 100%; min-height: 58px; padding: 10px 14px; position: relative; text-align: left; transition: background-color .2s; }
.lv-w + .lv-w::before { content: ""; position: absolute; top: 0; left: 52px; right: 0; height: 1px; background: var(--fill); }
button.lv-w:active { background: var(--fill); }
.lv-res-ic { width: 26px; height: 26px; border-radius: 50%; display: grid; place-items: center; flex: none; }
.lv-res-ic.ok { background: var(--green-soft); color: var(--green-ink); }
.lv-res-ic.no { background: var(--red-soft); color: var(--red-ink); }
.lv-w-main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 1px; }
.lv-w-main b { font-size: 16px; font-weight: 700; line-height: 1.25; color: var(--fg); overflow-wrap: anywhere; }
.lv-w-main span { font-size: 14px; line-height: 1.3; color: var(--fg-2); overflow-wrap: anywhere; }
.lv-cb { width: 26px; height: 26px; border-radius: 50%; flex: none; display: grid; place-items: center; color: transparent; box-shadow: inset 0 0 0 2px var(--fg-2); opacity: .4; transition: background-color .2s, box-shadow .2s, color .2s, opacity .2s; }
.lv-w[aria-checked="true"] .lv-cb { opacity: 1; background: var(--accent-soft); color: var(--accent-ink); box-shadow: inset 0 0 0 2px var(--accent); animation: lv-pop .32s var(--spring); }
.lv-has { flex: none; font-size: 12px; font-weight: 700; padding: 4px 8px; border-radius: 8px; background: var(--fill); color: var(--fg-2); white-space: nowrap; }
.lv-w.has .lv-w-main { opacity: .72; }
.lv-foot { position: sticky; bottom: 0; z-index: 2; margin-top: auto; display: flex; flex-direction: column; gap: 10px; padding: 18px 0 4px; background: linear-gradient(to bottom, transparent, var(--bg) 16px); }
.lv-foot .btn.lv-done, .lv-foot .btn.lv-done:disabled { opacity: 1; background: var(--green-soft); color: var(--green-ink); animation: lv-pop .4s var(--spring); }
@media (max-height: 640px) {
  .lv-word { font-size: 32px; } .lv-word.m { font-size: 27px; } .lv-word.s { font-size: 22px; } .lv-word.xs { font-size: 19px; }
  .lv-opt { min-height: 50px; }
  .lv-card { padding: 10px 16px 14px; gap: 6px; min-height: 120px; }
}
@keyframes lv-in { from { opacity: 0; transform: translateY(10px); } }
@keyframes lv-pop { 0% { transform: scale(.82); } 100% { transform: none; } }
@keyframes lv-dot { from { opacity: 0; transform: scale(.2); } }
@keyframes lv-shake { 20% { transform: translateX(-6px); } 40% { transform: translateX(5px); } 60% { transform: translateX(-3px); } 80% { transform: translateX(2px); } }
@media (prefers-reduced-motion: reduce) {
  .lv-card, .lv-opts, .lv-opt, .lv-note, .lv-dots i, .lv-cb, .lv-foot .btn { animation: none !important; transition: none !important; }
}
`);
})();

/* =====================================================================
   Lexify — «Курс по уровням»
   · экран языка (HOOK.lang): лента A1…C1 и кнопка «По темам»;
   · страница уровня (своя панель #course поверх экрана): Слова | Грамматика | Экзамен;
   · страница «По темам» и страница темы (наборы со всех уровней);
   · тест по набору / вперемешку / по теме и экзамен уровня (T.mode = 'course', #test).
   Данные: VOCAB[lang][lv] = [{ id, name, tag, words }], GRAMMAR[lang] (поле level),
           LEVEL_WORDS[lang][lv] (быстрая проверка из levels.js), VOCAB_TAGS.
   Прогресс: S.ext.course = { sets: { setId: % }, mix: { 'lang:ключ': % },
                              exam: { lang+lv: { b: лучший %, n: попыток, ok: время первой сдачи } } }
   Слово из набора попадает в колоду с полем g = tag набора.
   ===================================================================== */
(() => {
  'use strict';

  const LVS = ['A1', 'A2', 'B1', 'B2', 'C1'];
  const NAMES = { A1: 'Начальный', A2: 'Базовый', B1: 'Средний', B2: 'Выше среднего', C1: 'Продвинутый' };
  const LONG = { A1: 'Начальный уровень', A2: 'Базовый уровень', B1: 'Средний уровень', B2: 'Уровень выше среднего', C1: 'Продвинутый уровень' };
  const SET_QN = 15, MIX_QN = 20, EXAM_QN = 20, EXAM_GRAM = 7, MIN_Q = 8;
  const PASS = 0.8, REV = 0.3, GRAM_OK = 80;
  const XP_W = 3, XP_G = 4, XP_BAD = 1, FULL_RUNS = 5;
  const NEXT_OK = 850, NEXT_BAD = 1700, NEXT_G = 1200;
  const CHEST_FOR = { B1: 'silver', B2: 'silver', C1: 'gold' };
  const RAR = { A1: 'r', A2: 'r', B1: 'e', B2: 'e', C1: 'l' };
  const TABS = [['words', 'Слова'], ['gram', 'Грамматика'], ['exam', 'Экзамен']];
  const PO = { en: 'по-английски', it: 'по-итальянски', de: 'по-немецки', fr: 'по-французски', es: 'по-испански', pt: 'по-португальски', pl: 'по-польски', tr: 'по-турецки', ja: 'по-японски', ko: 'по-корейски' };
  const ARTS = { de: /^(der|die|das)\s+/, en: /^(the|to)\s+/, it: /^(il|lo|la|i|gli|le)\s+|^l['’]\s*/, fr: /^(le|la|les)\s+|^l['’]\s*/, es: /^(el|la|los|las)\s+/, pt: /^(o|a|os|as)\s+/ };
  const SAY = {
    set: n => [`Набор «${n}». Поехали!`, 'Четыре варианта, один верный.', 'Проверим, что уже знакомо.'],
    mix: ['Всё вперемешку — не зевай!', 'Слова из разных наборов. Внимательно!', 'Перемешал как следует.'],
    exam: lv => [`Экзамен ${lv}. Удачи!`, 'Слова и грамматика вперемешку.', `Покажем, что ${lv} твой!`],
    wrong: ['Это слово заберём в колоду.', 'Ничего, запомним.', 'Коварное. Отметим его.'],
    gwrong: ['Почти! Глянь пояснение.', 'Коварное правило. Разберём.', 'Ошибка — тоже урок.'],
  };

  /* ---------- помощники ---------- */
  const grp = lv => ({ A: 'a', B: 'b', C: 'c' }[String(lv || '').charAt(0)] || 'a');
  const gc = lv => 'cr-g' + grp(lv);
  const lvNum = lv => LVS.indexOf(lv) + 1;
  const num = v => (typeof v === 'number' && isFinite(v) ? v : null);
  const txt = (v, n) => String(v == null ? '' : v).trim().slice(0, n || 80);
  const bare = (lang, s) => { const r = ARTS[lang]; return r ? norm(s).replace(r, '') : norm(s); };
  const span = lvs => (!lvs.length ? '' : lvs.length === 1 ? lvs[0] : lvs[0] + '–' + lvs[lvs.length - 1]);
  const lvsOf = sets => LVS.filter(lv => sets.some(s => s.lv === lv));
  const setsN = n => n + ' ' + plural(n, 'набор', 'набора', 'наборов');
  const qsN = n => n + ' ' + plural(n, 'вопрос', 'вопроса', 'вопросов');
  const size = s => { const n = Array.from(String(s)).reduce((a, ch) => a + (ch.charCodeAt(0) > 0x2E80 ? 2 : 1), 0); return n <= 10 ? '' : n <= 16 ? 'm' : n <= 24 ? 's' : 'xs'; };
  const elide = a => /['’]$/.test(a);
  const fillQ = q => (elide(q.a) ? q.q.replace(/___\s*/, q.a) : q.q.replace('___', q.a));
  const dateRU = t => new Date(t).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
  const ttsAttr = lang => { const l = langById(lang); return l && l.tts ? ` lang="${esc(l.tts)}"` : ''; };
  const TAGS = () => (typeof VOCAB_TAGS !== 'undefined' && Array.isArray(VOCAB_TAGS) ? VOCAB_TAGS : []);
  const knownTag = id => TAGS().some(t => t.id === id);
  const tagName = id => { const t = TAGS().find(x => x.id === id); return t ? String(t.name) : 'Разное'; };

  /* ---------- данные: наборы уровня (кэш, пока массив не сменился) ---------- */
  const cache = {};
  function level(lang, lv) {
    const V = typeof VOCAB !== 'undefined' && VOCAB ? VOCAB[lang] : null;
    const raw = V && Array.isArray(V[lv]) ? V[lv] : null, len = raw ? raw.length : 0, key = lang + '|' + lv, c = cache[key];
    if (c && c.raw === raw && c.len === len) return c;
    const sets = [], all = [], seen = new Set();
    for (const s of raw || []) {
      if (!s || !s.id || !Array.isArray(s.words)) continue;
      const tag = s.tag ? txt(s.tag, 40) : '', ws = [], own = new Set();
      for (const x of s.words) {
        if (!Array.isArray(x) || !x[0] || !x[1]) continue;
        const w = { w: txt(x[0]), t: txt(x[1]), n: x[2] ? txt(x[2]) : '', e: x[3] ? txt(x[3], 180) : '', et: x[4] ? txt(x[4], 180) : '', p: x[5] ? txt(x[5], 40) : '', g: tag, lv }, k = norm(w.w);
        if (!k || own.has(k)) continue;
        w.k = k; w.bk = bare(lang, w.w);   // ключи для быстрой сверки с колодой
        own.add(k); ws.push(w);
        if (!seen.has(k)) { seen.add(k); all.push(w); }
      }
      if (ws.length) sets.push({ id: txt(s.id, 80), name: txt(s.name || s.id, 60), tag, lv, words: ws });
    }
    return (cache[key] = { raw, len, sets, words: all });
  }
  function uniqWords(sets) {
    const seen = new Set(), out = [];
    for (const s of sets) for (const w of s.words) { const k = w.k || norm(w.w); if (!seen.has(k)) { seen.add(k); out.push(w); } }
    return out;
  }
  /* темы-ситуации: [{ id, name, sets }] в порядке VOCAB_TAGS; неизвестные теги — в «Разное» */
  function tagIndex(lang) {
    const map = new Map();
    for (const lv of LVS) for (const s of level(lang, lv).sets) {
      const id = knownTag(s.tag) ? s.tag : 'other';
      let e = map.get(id);
      if (!e) map.set(id, (e = { id, name: tagName(id), sets: [] }));
      e.sets.push(s);
    }
    const order = TAGS().map(t => t.id), rank = id => { const i = order.indexOf(id); return i < 0 ? 999 : i; };
    return Array.from(map.values()).sort((a, b) => rank(a.id) - rank(b.id));
  }
  const tagEntry = (lang, id) => tagIndex(lang).find(e => e.id === id) || null;

  const topicsOf = (lang, lv) => (typeof GRAMMAR !== 'undefined' && GRAMMAR && Array.isArray(GRAMMAR[lang]) ? GRAMMAR[lang] : [])
    .filter(t => t && t.id && Array.isArray(t.qs) && t.qs.length && String(t.level || '').trim().toUpperCase().slice(0, 2) === lv);
  const gramBest = id => num(S.ext.gram && S.ext.gram[id]);
  const validQ = q => q && q.q && q.a != null && Array.isArray(q.o) && q.o.length > 0;
  function quickList(lang, lv) {
    const src = typeof LEVEL_WORDS !== 'undefined' && LEVEL_WORDS ? LEVEL_WORDS[lang] : null, seen = new Set(), out = [];
    for (const x of src && Array.isArray(src[lv]) ? src[lv] : []) {
      if (!Array.isArray(x) || !x[0] || !x[1]) continue;
      const w = { w: txt(x[0]), t: txt(x[1]), n: x[2] ? txt(x[2]) : '', g: '', lv }, k = norm(w.w);
      if (k && !seen.has(k)) { seen.add(k); out.push(w); }
    }
    return out;
  }
  const quickBest = (lang, lv) => num(S.ext.levels && S.ext.levels[lang + lv]);

  /* ---------- прогресс ---------- */
  function store() {
    const e = S.ext;
    if (!e.course || typeof e.course !== 'object' || Array.isArray(e.course)) e.course = {};
    const c = e.course;
    for (const k of ['sets', 'mix', 'exam']) if (!c[k] || typeof c[k] !== 'object' || Array.isArray(c[k])) c[k] = {};
    return c;
  }
  const peek = (k, id) => { const c = S.ext.course; return c && c[k] && typeof c[k] === 'object' ? c[k][id] : undefined; };
  const setBest = id => num(peek('sets', id));
  const mixKey = o => (o.tag ? `tag:${o.tag}:${o.lv || 'all'}` : 'lv:' + o.lv);
  const mixBest = (lang, key) => num(peek('mix', lang + ':' + key));
  const examRec = (lang, lv) => { const r = peek('exam', lang + lv); return r && typeof r === 'object' ? r : null; };

  /* слова колоды: сравнение без регистра и без артикля; принимает строку или слово набора (с готовыми ключами) */
  function deck(lang) {
    const a = new Set(), b = new Set();
    for (const x of words(lang).list) { a.add(norm(x.w)); const k = bare(lang, x.w); if (k) b.add(k); }
    return w => (typeof w === 'string' ? a.has(norm(w)) || b.has(bare(lang, w)) : w.k ? a.has(w.k) || b.has(w.bk) : a.has(norm(w.w)) || b.has(bare(lang, w.w)));
  }
  const countIn = (list, inD) => { let n = 0; for (const w of list) if (inD(w)) n++; return n; };

  function examPlan(lang, lv) {
    const L = level(lang, lv), vocab = L.words.length >= 4, ws = vocab ? L.words : quickList(lang, lv);
    const ts = topicsOf(lang, lv), gN = ts.reduce((a, t) => a + t.qs.filter(validQ).length, 0), wN = ws.length >= 4 ? ws.length : 0;
    let nG = Math.min(gN, wN ? EXAM_GRAM : EXAM_QN);
    const nW = Math.min(wN, EXAM_QN - nG);
    if (nW + nG < EXAM_QN) nG = Math.min(gN, EXAM_QN - nW);
    return { ws, ts, nW, nG, n: nW + nG, vocab };
  }
  const hasLevel = (lang, lv) => level(lang, lv).sets.length > 0 || topicsOf(lang, lv).length > 0 || quickList(lang, lv).length >= 4;

  function lvStats(lang, lv, inD) {
    const L = level(lang, lv), ts = topicsOf(lang, lv), total = L.words.length, got = total ? countIn(L.words, inD) : 0;
    const gDone = ts.filter(t => (gramBest(t.id) || 0) >= GRAM_OK).length, ex = examRec(lang, lv), ok = !!(ex && ex.ok);
    const parts = [];
    if (total) parts.push([got / total, 2]);
    if (ts.length) parts.push([gDone / ts.length, 1.5]);
    if (ok || examPlan(lang, lv).n >= MIN_Q) parts.push([ok ? 1 : 0, 1]);
    const wsum = parts.reduce((a, p) => a + p[1], 0);
    return { total, got, gDone, gTotal: ts.length, ok, best: ex ? num(ex.b) : null, pct: wsum ? parts.reduce((a, p) => a + p[0] * p[1], 0) / wsum : 0 };
  }

  /* ---------- добавление в колоду (с темой набора в поле g) ---------- */
  function addWords(lang, list) {
    const inD = deck(lang), mine = words(lang).list, seen = new Set();
    let n = 0;
    for (const it of list) {
      const w = txt(it.w), t = txt(it.t), k = norm(w);
      if (!w || !t || seen.has(k) || inD(w)) continue;
      seen.add(k);
      const nw = newWord(w, t, it.n ? txt(it.n) : '', { e: it.e, et: it.et, p: it.p });
      if (it.g) nw.g = it.g;   // тема набора — по ней ядро фильтрует тренировки колоды
      mine.push(nw); n++;
    }
    if (!n) { toast('Эти слова уже есть в колоде'); return 0; }
    S.stats.added += n; S.daily.c.add = (S.daily.c.add || 0) + n;
    const gift = Math.min(n, Math.max(0, 20 - (S.daily.addCoins || 0)));
    S.daily.addCoins = (S.daily.addCoins || 0) + gift; addCoins(gift);
    mark(lang); mark('p');
    if (UI.lang === lang && !T.on) renderLangDyn();
    checkAch();
    toast(`${icon('check', 18)}<span>В колоду: <b>${wordsN(n)}</b></span>`);
    return n;
  }
  function burstAt(el, n) { try { const r = el.getBoundingClientRect(); FX.burst(r.left + r.width / 2, r.top, n || 28); } catch (e) { /* без конфетти */ } }

  /* ---------- общие кусочки ---------- */
  const meter = p => `<span class="cr-meter"><i style="width:${(clamp(p || 0, 0, 1) * 100).toFixed(1)}%"></i></span>`;
  const pctHTML = b => (b == null ? '' : `<span class="cr-pct${b >= 80 ? ' g' : ''}">${b}%</span>`);
  const chev = () => `<span class="cr-chev">${icon('next', 16)}</span>`;
  function ring(p, label) {
    const c = 2 * Math.PI * 25, v = clamp(p || 0, 0, 1);
    return `<div class="cr-ring" role="img" aria-label="${esc(label)}: ${Math.round(v * 100)}%"><svg viewBox="0 0 60 60" aria-hidden="true" focusable="false"><circle class="trk" cx="30" cy="30" r="25"/><circle class="val" cx="30" cy="30" r="25" style="--c:${c.toFixed(1)}" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${(c * (1 - v)).toFixed(1)}"/></svg><b class="num">${Math.round(v * 100)}%</b></div>`;
  }
  const emptyHTML = (ic, title, text, extra) => `<div class="card cr-empty"><span class="cr-empty-ic">${icon(ic, 26)}</span><h3>${esc(title)}</h3><p>${esc(text)}</p>${extra || ''}</div>`;
  function medalSVG(lv, off) {
    return `<svg class="cr-medal ${gc(lv)}${off ? ' off' : ''}" viewBox="0 0 64 76" aria-hidden="true" focusable="false"><path class="cr-rb" d="M17 2h12l7 26H24Z"/><path class="cr-rb2" d="M47 2H35l-7 26h12Z"/><circle class="cr-rim" cx="32" cy="48" r="25"/><circle class="cr-face" cx="32" cy="48" r="19"/><text class="cr-mt" x="32" y="54.5" text-anchor="middle">${esc(lv)}</text></svg>`;
  }
  function setRow(s, i, inD) {
    const n = s.words.length, d = countIn(s.words, inD), full = d >= n;
    return `<button class="cr-row" data-act="cr-set" data-lv="${s.lv}" data-id="${esc(s.id)}"><span class="cr-ic${full ? ' full' : ''}">${full ? icon('check', 16) : i + 1}</span><span class="cr-row-main"><span class="cr-row-title">${esc(s.name)}</span><span class="cr-row-sub">${wordsN(n)}${d ? ` · ${full ? 'все в колоде' : d + ' в колоде'}` : ''}</span></span>${pctHTML(setBest(s.id))}${chev()}</button>`;
  }

  /* =====================================================================
     ЭКРАН ЯЗЫКА: лента уровней и «По темам»
     ===================================================================== */
  function cardHTML(lang, lv, s, cur, has) {
    const wTxt = s.total ? `${s.got}/${s.total}` : 'скоро', gTxt = s.gTotal ? `${s.gDone}/${s.gTotal}` : '—';
    const label = `${lv}, ${NAMES[lv]}: ${s.total ? `слов в колоде ${s.got} из ${s.total}` : 'слова скоро'}, ${s.gTotal ? `тем грамматики пройдено ${s.gDone} из ${s.gTotal}` : 'грамматики пока нет'}${s.ok ? ', экзамен сдан' : ''}`;
    return `<button class="cr-card ${gc(lv)}${cur ? ' cur' : ''}${has ? '' : ' soon'}" data-act="cr-open" data-lang="${esc(lang)}" data-lv="${lv}" aria-label="${esc(label)}">
<span class="cr-card-top"><span class="cr-code">${lv}</span>${s.ok ? `<span class="cr-star" title="Экзамен сдан">${icon('star', 14)}</span>` : ''}</span>
<span class="cr-name">${NAMES[lv]}</span>
<span class="cr-stat"><span>Слова</span><b class="num">${wTxt}</b></span>${meter(s.total ? s.got / s.total : 0)}
<span class="cr-stat"><span>Грамматика</span><b class="num">${gTxt}</b></span>${meter(s.gTotal ? s.gDone / s.gTotal : 0)}
</button>`;
  }
  function secHTML(lang) {
    if (!LVS.some(lv => hasLevel(lang, lv))) return '';
    const inD = deck(lang), st = {};
    for (const lv of LVS) st[lv] = lvStats(lang, lv, inD);
    const mine = LVS.slice().reverse().find(lv => st[lv].ok);
    const cur = LVS.find(lv => hasLevel(lang, lv) && !st[lv].ok);
    const tags = tagIndex(lang);
    return `<section class="cr-sec" id="cr-sec" data-lang="${esc(lang)}" aria-label="Курс по уровням">
<div class="cr-sec-h"><h2 class="h2">Курс по уровням</h2>${mine ? `<span class="cr-mine">Сдан <b class="${gc(mine)}">${mine}</b></span>` : '<span class="sub">от A1 до C1</span>'}</div>
<div class="cr-strip">${LVS.map(lv => cardHTML(lang, lv, st[lv], lv === cur, hasLevel(lang, lv))).join('')}</div>
${tags.length ? `<button class="card cr-topics" data-act="cr-tags" data-lang="${esc(lang)}"><span class="cr-topics-ic">${icon('list', 20)}</span><span class="cr-row-main"><span class="cr-row-title">По темам</span><span class="cr-row-sub">Слова под задачу: больница, работа, магазин, дорога</span></span><span class="cr-topics-n num">${tags.length}</span>${chev()}</button>` : ''}
</section>`;
  }
  /* лента не прыгает при перерисовке; в первый раз — к текущему уровню */
  function placeStrip(x) {
    const s = $('#cr-sec .cr-strip'); if (!s) return;
    if (x != null) { s.scrollLeft = x; return; }
    const cur = s.querySelector('.cr-card.cur'), cards = $$('.cr-card', s);
    if (!cur || cards.indexOf(cur) < 2) return;
    s.scrollLeft += cur.getBoundingClientRect().left - s.getBoundingClientRect().left - (parseFloat(getComputedStyle(s).paddingLeft) || 0);
  }
  function refreshSec() {
    const old = $('#cr-sec');
    if (!old || !UI.lang || old.dataset.lang !== UI.lang) return;
    const s = old.querySelector('.cr-strip'), x = s ? s.scrollLeft : null;
    const box = document.createElement('div'); box.innerHTML = secHTML(UI.lang);
    const nu = box.firstElementChild;
    if (!nu) { old.remove(); return; }
    old.replaceWith(nu); placeStrip(x);
  }

  HOOK.lang.push(lang => {
    if (P.open) { if (P.lang === lang) { cancelAnimationFrame(P.raf); P.raf = requestAnimationFrame(refresh); } else close(); }
    const old = $('#cr-sec'), keep = old && old.dataset.lang === lang ? old.querySelector('.cr-strip') : null, x = keep ? keep.scrollLeft : null;
    const html = secHTML(lang);
    if (html) requestAnimationFrame(() => placeStrip(x));
    return html;
  });

  /* =====================================================================
     ПАНЕЛЬ: уровень, «По темам», тема — свой маленький стек экранов
     ===================================================================== */
  const P = { open: false, lang: null, stack: [], tab: 'words', el: null, raf: 0, t: 0 };
  const top = () => P.stack[P.stack.length - 1];

  function panel() {
    if (P.el) return P.el;
    const el = document.createElement('div');
    el.id = 'course'; el.className = 'cr-panel'; el.hidden = true;
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
    ($('#app') || document.body).appendChild(el);
    return (P.el = el);
  }
  function viewHTML() {
    const v = top(), l = langById(P.lang);
    if (!v || !l) return '';
    const nav = `<header class="navbar"><button class="backbtn" data-act="cr-back">${icon('back', 24)}Назад</button><div class="top-pills">${coinPill()}</div></header>`;
    if (v.v === 'level') return nav + levelHTML(v, l);
    if (v.v === 'tags') return nav + tagsHTML(l);
    return nav + tagHTML(v, l);
  }
  function paint(anim) {
    const el = P.el, v = top(); if (!el || !v) return;
    const l = langById(P.lang);
    el.setAttribute('aria-label', v.v === 'level' ? `${v.lv} · ${l ? l.name : ''}` : v.v === 'tags' ? 'По темам' : tagName(v.id));
    el.innerHTML = `<div class="col cr-col${v.v === 'level' ? ' ' + gc(v.lv) : ''}${anim ? ' cr-' + anim : ''}">${viewHTML()}</div>`;
  }
  function openView(lang, view) {
    if (!langById(lang)) return;
    const el = panel();
    clearTimeout(P.t);
    P.lang = lang; P.stack = [view]; P.open = true;
    paint('open');
    el.classList.remove('out'); el.hidden = false; el.scrollTop = 0;
    Snd.play('tap'); vib(6);
  }
  function pushView(view) {
    const v = top(); if (!P.open || !v) return;
    v.y = P.el.scrollTop;
    P.stack.push(view); paint('fwd'); P.el.scrollTop = 0;
    Snd.play('tap');
  }
  function back() {
    if (!P.open) return;
    if (P.stack.length > 1) { P.stack.pop(); paint('back'); P.el.scrollTop = top().y || 0; return; }
    close();
  }
  function close() {
    if (!P.open) return;
    P.open = false; cancelAnimationFrame(P.raf);
    const el = P.el; el.classList.add('out');
    P.t = setTimeout(() => { el.hidden = true; el.classList.remove('out'); el.innerHTML = ''; }, 300);
    refreshSec();
  }
  function refresh() {
    if (!P.open || !P.el || !langById(P.lang)) return;
    const y = P.el.scrollTop; paint(''); P.el.scrollTop = y;
  }

  /* ---------- страница уровня ---------- */
  function levelHTML(v, l) {
    return `<div class="cr-head"><span class="flag">${flagSVG(l)}</span><div class="cr-head-main"><h1 class="cr-title">${v.lv} · ${esc(l.name)}</h1><p class="sub">${LONG[v.lv]}</p></div></div>
<div id="cr-sum">${lvSumHTML(v.lv)}</div>
${segHTML()}
<div class="cr-body" id="cr-body">${tabHTML(v.lv)}</div>`;
  }
  function lvSumHTML(lv) {
    const s = lvStats(P.lang, lv, deck(P.lang));
    const exam = s.ok ? `<b class="cr-ok">${icon('star', 13)}сдан${s.best != null ? ' · ' + s.best + '%' : ''}</b>` : `<b>${s.best != null ? 'лучший ' + s.best + '%' : 'не сдан'}</b>`;
    return `<section class="card cr-sum">${ring(s.pct, 'Прогресс уровня')}<div class="cr-sum-main">
<div class="cr-sum-row"><span>Слова в колоде</span><b class="num">${s.total ? `${s.got} из ${s.total}` : 'скоро'}</b></div>${meter(s.total ? s.got / s.total : 0)}
<div class="cr-sum-row"><span>Темы грамматики</span><b class="num">${s.gTotal ? `${s.gDone} из ${s.gTotal}` : 'пока нет'}</b></div>${meter(s.gTotal ? s.gDone / s.gTotal : 0)}
<div class="cr-sum-row"><span>Экзамен</span>${exam}</div>
</div></section>`;
  }
  function segHTML() {
    const i = Math.max(0, TABS.findIndex(t => t[0] === P.tab));
    return `<div class="cr-seg" role="tablist" aria-label="Разделы уровня" style="--i:${i}"><span class="cr-seg-thumb" aria-hidden="true"></span>${TABS.map(t => `<button role="tab" aria-selected="${t[0] === P.tab}" data-act="cr-tab" data-tab="${t[0]}">${t[1]}</button>`).join('')}</div>`;
  }
  const tabHTML = lv => (P.tab === 'gram' ? gramTab(lv) : P.tab === 'exam' ? examTab(lv) : wordsTab(lv));

  function wordsTab(lv) {
    const L = level(P.lang, lv);
    if (!L.sets.length) {
      const q = quickList(P.lang, lv).length >= 4;
      return emptyHTML('list', `Наборы ${lv} ещё в пути`, `Слова этого уровня скоро появятся.${q ? ' Пока можно пройти быструю проверку' : ''}${topicsOf(P.lang, lv).length ? (q ? ' или заняться грамматикой.' : ' Пока можно заняться грамматикой.') : q ? '.' : ''}`, q ? `<button class="btn btn-tint" data-act="cr-tab" data-tab="exam">К быстрой проверке</button>` : '');
    }
    const inD = deck(P.lang), mb = mixBest(P.lang, 'lv:' + lv), qn = Math.min(MIX_QN, L.words.length);
    return `<button class="card cr-mix" data-act="cr-mix" data-lv="${lv}"${L.words.length < 4 ? ' disabled' : ''}><span class="cr-mix-ic">${icon('swap', 21)}</span><span class="cr-row-main"><span class="cr-row-title">Все вперемешку</span><span class="cr-row-sub">${qsN(qn)} из всех наборов${mb != null ? ' · лучший ' + mb + '%' : ''}</span></span>${chev()}</button>
<div class="cr-list-h"><span>${setsN(L.sets.length)}</span><span>${wordsN(L.words.length)}</span></div>
<div class="group cr-list">${L.sets.map((s, i) => setRow(s, i, inD)).join('')}</div>`;
  }

  function gramTab(lv) {
    const ts = topicsOf(P.lang, lv);
    if (!ts.length) return emptyHTML('edit', `Грамматики ${lv} пока нет`, 'Темы для этого уровня ещё пишутся. Загляни позже, а пока — слова и экзамен.', level(P.lang, lv).sets.length ? `<button class="btn btn-tint" data-act="cr-tab" data-tab="words">К словам</button>` : '');
    const done = ts.filter(t => (gramBest(t.id) || 0) >= GRAM_OK).length;
    return `<div class="cr-list-h"><span>${ts.length} ${plural(ts.length, 'тема', 'темы', 'тем')}</span><span>пройдено ${done}</span></div>
<div class="group cr-list">${ts.map((t, i) => {
      const b = gramBest(t.id), ok = (b || 0) >= GRAM_OK, n = Math.min(10, t.qs.length);
      return `<button class="cr-row" data-act="gram-topic" data-lang="${esc(P.lang)}" data-id="${esc(t.id)}"><span class="cr-ic${ok ? ' full' : ''}">${ok ? icon('check', 16) : i + 1}</span><span class="cr-row-main"><span class="cr-row-title">${esc(t.name)}</span><span class="cr-row-sub">${b == null ? `Правило и ${qsN(n)}` : ok ? 'Тема пройдена' : 'Нужно 80% — попробуй ещё'}</span></span>${pctHTML(b)}${chev()}</button>`;
    }).join('')}</div>
<p class="cr-hint">Тема пройдена, когда в тренировке верно 80% ответов.</p>`;
  }

  function examTab(lv) {
    const p = examPlan(P.lang, lv), q = quickList(P.lang, lv), qb = quickBest(P.lang, lv);
    const quick = q.length >= 4 ? `<section class="cr-quick-sec"><h2 class="h2">Быстрая проверка</h2><div class="card cr-quick"><p class="cr-quick-t">10 слов из базового списка ${lv}: понять за пару минут, насколько уровень уже знаком.</p><div class="cr-quick-f">${qb != null ? `<span class="cr-pct${qb >= 80 ? ' g' : ''}">лучший ${qb}%</span>` : '<span class="sub">ещё не проходил</span>'}<button class="btn btn-tint btn-sm" data-act="lv-go" data-lang="${esc(P.lang)}" data-lv="${lv}">${icon('bolt', 16)}Проверить</button></div></div></section>` : '';
    if (p.n < MIN_Q) return emptyHTML('lock', 'Экзамен пока закрыт', `Для экзамена ${lv} нужны слова или грамматика этого уровня — они скоро появятся.`) + quick;
    const r = examRec(P.lang, lv), ok = !!(r && r.ok), best = r ? num(r.b) : null, need = Math.ceil(p.n * PASS), ch = CHEST_FOR[lv];
    const facts = [
      p.nW ? ['list', `${qsN(p.nW)} на слова ${p.vocab ? 'из всех наборов' : 'уровня'}`] : null,
      p.nG ? ['edit', `${qsN(p.nG)} на грамматику ${lv}`] : null,
      ['target', `Сдан, если верно ${need} из ${p.n}`],
    ].filter(Boolean);
    const reward = `<span class="cr-rw">${COIN}<b>${nf(100 * lvNum(lv))}</b></span>${ch ? `<span class="cr-rw">${chestSVG(ch, false, 'cr-chest')}<b>${esc(chestTier(ch).name)}</b></span>` : ''}`;
    const sub = ok ? `Сдан ${dateRU(r.ok)}${best != null ? ' · лучший ' + best + '%' : ''}` : best != null ? `Лучший результат ${best}% · нужно 80%` : `${qsN(p.n)} вперемешку`;
    return `<section class="card cr-exam${ok ? ' ok' : ''}">
<div class="cr-exam-top">${medalSVG(lv, !ok)}<div class="cr-head-main"><h2 class="cr-exam-title">Экзамен ${lv}</h2><p class="sub">${esc(sub)}</p></div></div>
<ul class="cr-facts">${facts.map(f => `<li><span class="cr-fact-ic">${icon(f[0], 16)}</span><span>${esc(f[1])}</span></li>`).join('')}</ul>
${ok ? '' : `<div class="cr-reward"><span class="cr-reward-l">Награда за сдачу</span><span class="cr-reward-v">${reward}</span></div>`}
<button class="btn ${ok ? 'btn-soft' : 'btn-primary'} btn-lg" data-act="cr-exam" data-lv="${lv}">${ok ? 'Пересдать' : best != null ? 'Попробовать снова' : 'Начать экзамен'}</button>
</section>${quick}`;
  }

  function setTab(tab) {
    const v = top();
    if (!v || v.v !== 'level' || !TABS.some(t => t[0] === tab) || P.tab === tab) return;
    const from = TABS.findIndex(t => t[0] === P.tab), to = TABS.findIndex(t => t[0] === tab);
    P.tab = tab; Snd.play('tap'); vib(6);
    const seg = $('#course .cr-seg');
    if (seg) { seg.style.setProperty('--i', to); $$('[role="tab"]', seg).forEach(b => b.setAttribute('aria-selected', String(b.dataset.tab === tab))); }
    const body = $('#cr-body'); if (!body) return;
    body.innerHTML = tabHTML(v.lv);
    body.classList.remove('cr-r', 'cr-l'); void body.offsetWidth; body.classList.add(to > from ? 'cr-r' : 'cr-l');
  }

  /* ---------- «По темам» ---------- */
  function tagsHTML(l) {
    const idx = tagIndex(P.lang), inD = deck(P.lang);
    const head = `<div class="cr-head"><span class="flag">${flagSVG(l)}</span><div class="cr-head-main"><h1 class="cr-title">По темам</h1><p class="sub">${esc(l.name)} · слова под задачу</p></div></div>`;
    if (!idx.length) return head + emptyHTML('list', 'Тем пока нет', 'Наборы слов ещё в пути — темы появятся вместе с ними.');
    return `${head}<p class="cr-hint cr-lead">Больница, работа, магазин, дорога — выбери ситуацию и учи только нужные слова. Внутри — наборы всех уровней.</p>
<div class="cr-tags">${idx.map(e => {
      const ws = uniqWords(e.sets), got = countIn(ws, inD);
      return `<button class="cr-tile" data-act="cr-tag" data-id="${esc(e.id)}"><span class="cr-tile-name">${esc(e.name)}</span><span class="cr-tile-meta">${setsN(e.sets.length)} · ${span(lvsOf(e.sets))}</span><span class="cr-tile-foot">${meter(ws.length ? got / ws.length : 0)}<span class="num">${got}/${ws.length}</span></span></button>`;
    }).join('')}</div>`;
  }

  function tagHTML(v, l) {
    const e = tagEntry(P.lang, v.id);
    if (!e) return emptyHTML('list', 'Тема не найдена', 'Похоже, наборов этой темы больше нет.');
    const lvs = lvsOf(e.sets);
    if (v.lv !== 'all' && !lvs.includes(v.lv)) v.lv = 'all';
    return `<div class="cr-head"><span class="flag">${flagSVG(l)}</span><div class="cr-head-main"><h1 class="cr-title">${esc(e.name)}</h1><p class="sub">${esc(l.name)} · ${setsN(e.sets.length)} · ${span(lvs)}</p></div></div>
${lvs.length > 1 ? `<div class="cr-chips" role="radiogroup" aria-label="Уровень">${['all'].concat(lvs).map(k => `<button role="radio" aria-checked="${v.lv === k}" data-act="cr-tag-lv" data-lv="${k}">${k === 'all' ? 'Все уровни' : k}</button>`).join('')}</div>` : ''}
<div id="cr-tagdyn" class="cr-tagdyn">${tagDynHTML(e, v)}</div>`;
  }
  function tagDynHTML(e, v) {
    const sets = e.sets.filter(s => v.lv === 'all' || s.lv === v.lv), ws = uniqWords(sets), inD = deck(P.lang), got = countIn(ws, inD), free = ws.length - got;
    const b = mixBest(P.lang, mixKey({ tag: e.id, lv: v.lv })), qn = Math.min(MIX_QN, ws.length), lvs = lvsOf(sets);
    const scope = lvs.length > 1 ? `${span(lvs)} вперемешку` : `уровень ${lvs[0] || ''}`;
    const groups = LVS.map(lv => {
      const ss = sets.filter(s => s.lv === lv);
      return ss.length ? `<h3 class="cr-lv-h"><span class="lv-chip g-${grp(lv)}">${lv}</span>${NAMES[lv]}</h3><div class="group cr-list">${ss.map((s, i) => setRow(s, i, inD)).join('')}</div>` : '';
    }).join('');
    return `<section class="card cr-sum">${ring(ws.length ? got / ws.length : 0, 'Слова темы в колоде')}<div class="cr-sum-main">
<div class="cr-sum-row"><span>Слова в колоде</span><b class="num">${got} из ${ws.length}</b></div>${meter(ws.length ? got / ws.length : 0)}
<div class="cr-sum-row"><span>Тест по теме</span><b class="num">${b != null ? 'лучший ' + b + '%' : 'ещё не было'}</b></div>
</div></section>
<div class="cr-acts">
<button class="btn btn-primary btn-lg btn-two" data-act="cr-tag-test"${ws.length < 4 ? ' disabled' : ''}><span>Тест по теме</span><small>${qsN(qn)} · ${esc(scope)}</small></button>
${free ? `<button class="btn btn-tint" data-act="cr-tag-add">${icon('plus', 20)}Добавить все слова темы · ${free}</button>` : `<button class="btn cr-done" disabled>${icon('check', 20)}Все слова темы в колоде</button>`}
</div>
${groups}`;
  }
  function setTagLv(lv) {
    const v = top(); if (!v || v.v !== 'tag' || v.lv === lv) return;
    const e = tagEntry(P.lang, v.id); if (!e) return;
    v.lv = lv; Snd.play('tap'); vib(6);
    $$('#course .cr-chips [role="radio"]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.lv === lv)));
    const d = $('#cr-tagdyn'); if (!d) return;
    d.innerHTML = tagDynHTML(e, v);
    d.classList.remove('cr-fade'); void d.offsetWidth; d.classList.add('cr-fade');
  }
  function tagSets() {
    const v = top(), e = v && v.v === 'tag' ? tagEntry(P.lang, v.id) : null;
    return e ? e.sets.filter(s => v.lv === 'all' || s.lv === v.lv) : [];
  }

  /* ---------- лист набора ---------- */
  const findSet = (lang, lv, id) => level(lang, lv).sets.find(s => s.id === id) || null;
  function setSheetHTML(s) {
    const inD = deck(P.lang), marks = s.words.map(w => inD(w)), d = marks.filter(Boolean).length, n = s.words.length, free = n - d;
    const qn = Math.min(SET_QN, n), fl = ttsAttr(P.lang), tag = s.tag ? tagName(knownTag(s.tag) ? s.tag : 'other') : '';
    return `<div class="cr-sh-top"><span class="lv-chip g-${grp(s.lv)}">${s.lv}</span>${tag ? `<span class="cr-sh-tag">${esc(tag)}</span>` : ''}<span class="cr-grow"></span>${pctHTML(setBest(s.id))}</div>
<h2 class="sheet-title">${esc(s.name)}</h2>
<p class="sheet-text cr-sh-sub">${wordsN(n)} · ${d >= n ? 'все уже в колоде' : d ? `в колоде ${d} из ${n}` : 'в колоде пока нет'}</p>
<div class="cr-sh-acts">
<button class="btn btn-primary btn-lg btn-two" data-act="cr-set-test" data-lv="${s.lv}" data-id="${esc(s.id)}"><span>Тест по набору</span><small>${qsN(qn)} · 4 варианта ответа</small></button>
${free ? `<button class="btn btn-tint" data-act="cr-set-add" data-lv="${s.lv}" data-id="${esc(s.id)}">${icon('plus', 20)}Добавить все в колоду · ${free}</button>` : `<button class="btn cr-done" disabled>${icon('check', 20)}Все слова уже в колоде</button>`}
</div>
<div class="cr-wl">${s.words.map((w, i) => `<div class="cr-w${marks[i] ? ' has' : ''}"><div class="cr-w-main"><span class="cr-w-line"><b${fl}>${esc(w.w)}</b><span class="cr-w-t"> — ${esc(w.t)}</span></span>${w.n ? `<small>${esc(w.n)}</small>` : ''}</div>${marks[i] ? `<span class="cr-in">${icon('check', 12)}в колоде</span>` : ''}</div>`).join('')}</div>
<button class="btn btn-soft" data-act="close">Закрыть</button>`;
  }
  function setSheet(lv, id) {
    const s = findSet(P.lang, lv, id); if (!s) return;
    Snd.play('tap');
    sheet(setSheetHTML(s));
  }
  function repaintSheet(sc, s) {
    const sh = sc && sc.querySelector('.sheet'); if (!sh) return;
    const y = sh.scrollTop; sh.innerHTML = '<div class="grabber"></div>' + setSheetHTML(s); sh.scrollTop = y;
  }

  /* =====================================================================
     ТЕСТ: по набору, вперемешку, по теме, экзамен (T.mode = 'course')
     ===================================================================== */
  function wordQ(x, pool, near) {
    const rev = Math.random() < REV, key = rev ? 'w' : 't', used = new Set([norm(x[key])]), opts = [x[key]];
    const take = (list, upto) => {
      if (!list || !list.length) return;
      for (let i = 0; opts.length < upto && i < 40; i++) { const v = list[rnd(list.length)][key], k = norm(v); if (!used.has(k)) { used.add(k); opts.push(v); } }
    };
    take(near, 3);                 // до двух вариантов из того же набора или темы
    take(pool, 4);                 // остальное — из уровня
    for (const y of pool) { if (opts.length >= 4) break; const k = norm(y[key]); if (!used.has(k)) { used.add(k); opts.push(y[key]); } }
    shuffle(opts);
    return { k: 'w', w: x.w, t: x.t, n: x.n, e: x.e, et: x.et, p: x.p, g: x.g || '', lv: x.lv, rev, opts, ai: opts.findIndex(o => norm(o) === norm(x[key])), picked: -1, ok: false };
  }
  function gramQ(q, t, lv) {
    const a = String(q.a), opts = shuffle(Array.from(new Set([a].concat(q.o.map(String)))));
    return { k: 'g', q: String(q.q), a, tr: q.tr ? String(q.tr) : '', ex: q.ex ? String(q.ex) : '', topic: String(t.name || 'Грамматика'), tid: String(t.id), lv, opts, ai: opts.indexOf(a), picked: -1, ok: false };
  }
  /* грамматика по кругу из всех тем уровня, чтобы покрыть их ровнее */
  function gramQs(ts, k, lv) {
    const lists = shuffle(ts.map(t => ({ t, qs: shuffle(t.qs.filter(validQ)) })));
    const out = [];
    while (out.length < k) {
      let took = false;
      for (const e of lists) { if (out.length >= k) break; const q = e.qs.pop(); if (q) { out.push(gramQ(q, e.t, lv)); took = true; } }
      if (!took) break;
    }
    return out;
  }

  function build(o) {
    if (o.kind === 'set') {
      const L = level(o.lang, o.lv), s = findSet(o.lang, o.lv, o.set);
      if (!s) return { err: 'Набор не найден' };
      const pool = L.words.length >= 4 ? L.words : s.words;
      if (pool.length < 4) return { err: 'Для теста нужно хотя бы 4 слова' };
      return { title: s.name, chip: o.lv, qs: shuffle(s.words.slice()).slice(0, SET_QN).map(x => wordQ(x, pool, s.words)) };
    }
    if (o.kind === 'mix') {
      let ws, title, sets;
      if (o.tag) { const e = tagEntry(o.lang, o.tag); sets = e ? e.sets.filter(s => !o.lv || o.lv === 'all' || s.lv === o.lv) : []; ws = uniqWords(sets); title = tagName(o.tag); }
      else { sets = level(o.lang, o.lv).sets; ws = level(o.lang, o.lv).words; title = 'Все вперемешку'; }
      if (ws.length < 4) return { err: 'Для теста нужно хотя бы 4 слова' };
      const qs = shuffle(ws.slice()).slice(0, MIX_QN).map(x => { const L = level(o.lang, x.lv); return wordQ(x, L.words.length >= 4 ? L.words : ws, o.tag ? ws : null); });
      return { title, chip: o.tag ? span(lvsOf(sets)) : o.lv, qs };
    }
    const p = examPlan(o.lang, o.lv);
    if (p.n < MIN_Q) return { err: 'Для экзамена пока не хватает вопросов' };
    const wq = shuffle(p.ws.slice()).slice(0, p.nW).map(x => wordQ(x, p.ws));
    return { title: 'Экзамен ' + o.lv, chip: o.lv, qs: shuffle(wq.concat(gramQs(p.ts, p.nG, o.lv))) };
  }

  function start(o) {
    const l = langById(o.lang); if (!l) return;
    const b = build(o);
    if (b.err) { toast(b.err); return; }
    Snd.unlock();
    clearInterval(T.timer); clearTimeout(T.sayT);
    if (T.crs) clearTimeout(T.crs.t);
    const full = ((S.daily && S.daily.crsRuns) || 0) < FULL_RUNS;
    Object.assign(T, {
      on: true, done: false, mode: 'course', lang: o.lang, combo: 0, maxCombo: 0, coins: 0, xp: 0, right: 0, wrong: 0, first: 0, firstRight: 0,
      cleared: 0, lock: false, bet: 0, lastProof: false, proofs: 0, caught: null, caughtSaid: false, score: 0, answers: 0,
      before: new Map(), queue: [], card: null, cur: null, flipped: false, left: 0, streakUp: 0, total: b.qs.length,
      crs: { o, kind: o.kind, lang: o.lang, lv: o.lv, title: b.title, chip: b.chip, qs: b.qs, i: 0, t: 0, wait: false, full, tts: l.tts || '', items: null, gmiss: null, added: 0, cel: null },
    });
    S.lastLang = o.lang; mark('p');
    const el = $('#test');
    el.hidden = false; el.classList.remove('out');
    el.innerHTML = `<div class="t-wrap">
<header class="t-top"><button class="icon-btn" data-act="t-close" aria-label="Закрыть тест">${icon('x')}</button><div class="t-progress" id="t-prog"><i></i></div><span class="pill" id="t-coins">${COIN}<b>+0</b></span></header>
${stageHTML({ cls: 't-stage cr-stage', id: 't-stage', extra: `<div class="combo" id="t-combo" hidden></div>` })}
<div class="lv-body" id="cr-q"></div>
<div class="gr-foot" id="cr-foot"></div>
</div>`;
    renderQ();
    say(pick(o.kind === 'exam' ? SAY.exam(o.lv) : o.kind === 'set' ? SAY.set(b.title) : SAY.mix), 2200);
  }

  function setProg() { const i = $('#t-prog i'); if (i) i.style.width = (T.total ? (T.cleared / T.total) * 100 : 0) + '%'; }

  function renderQ() {
    const g = T.crs, q = g && g.qs[g.i], body = $('#cr-q');
    if (!q || !body) return;
    T.lock = false; g.wait = false;
    const foot = $('#cr-foot'); if (foot) foot.innerHTML = '';
    const lv = q.lv || g.lv || '', fl = g.tts ? ` lang="${esc(g.tts)}"` : '';
    const ask = q.k === 'g' ? q.topic : q.rev ? (PO[g.lang] ? `Как это ${PO[g.lang]}?` : 'Как это сказать?') : 'Что это значит?';
    const spk = q.k === 'w' && !q.rev && Speech.can() ? `<button class="icon-btn sm" data-act="cr-speak" aria-label="Произнести">${icon('speaker', 18)}</button>` : '';
    let mid;
    if (q.k === 'w') {
      const shown = q.rev ? q.t : q.w;
      mid = `<div class="lv-mid"><div class="lv-word ${size(shown)}"${q.rev ? '' : fl}>${esc(shown)}</div><div class="lv-note" id="cr-note"${q.rev || !q.n ? ' hidden' : ''}>${q.rev ? '' : esc(q.n)}</div></div>`;
    } else {
      const k = q.q.indexOf('___'), before = k < 0 ? q.q + ' ' : q.q.slice(0, k), after0 = k < 0 ? '' : q.q.slice(k + 3), after = elide(q.a) ? after0.replace(/^\s+/, '') : after0;
      const len = Array.from(q.q).length, sz = len <= 46 ? '' : len <= 90 ? ' m' : ' s';
      mid = `<div class="lv-mid cr-gmid"><p class="gr-q${sz}"${fl}>${esc(before)}<span class="gr-gap" id="cr-gap">&nbsp;</span>${esc(after).replace(/___/g, '…')}</p><p class="gr-tr" id="cr-tr" hidden></p></div>`;
    }
    const one = q.opts.some(o => Array.from(o).length > 15), ofl = q.k === 'g' || q.rev ? fl : '';
    body.innerHTML = `<div class="lv-card" data-act="cr-skip">
<div class="lv-meta">${lv ? `<span class="lv-chip g-${grp(lv)}">${esc(lv)}</span>` : ''}<span class="lv-ask">${esc(ask)}</span><span class="lv-grow"></span>${spk}<span class="num lv-cnt">${g.i + 1}/${g.qs.length}</span></div>
${mid}</div>
<div class="lv-opts${one ? ' one' : ''}" role="group" aria-label="Варианты ответа">${q.opts.map((o, i) => `<button class="lv-opt" data-act="cr-pick" data-i="${i}"${ofl}><span class="lv-key" aria-hidden="true">${i + 1}</span><span>${esc(o)}</span></button>`).join('')}</div>`;
    body.scrollTop = 0;
    body.classList.remove('lv-in'); void body.offsetWidth; body.classList.add('lv-in');
    setProg();
    if (q.k === 'w' && !q.rev && S.set.speak) Speech.say(q.w, langById(T.lang));
  }

  function choose(i) {
    const g = T.crs;
    if (!T.on || T.done || T.mode !== 'course' || !g || T.lock) return;
    const q = g.qs[g.i]; if (!q || !(i >= 0 && i < q.opts.length)) return;
    T.lock = true; q.picked = i; q.ok = i === q.ai;
    T.answers++; T.cleared++;
    $$('#cr-q .lv-opt').forEach((b, j) => { b.disabled = true; b.classList.add(j === q.ai ? 'ok' : j === i ? 'bad' : 'dim'); });
    if (q.k === 'w') {
      const nt = $('#cr-note');
      if (nt) {
        const parts = [];
        if (q.rev) parts.push(q.n ? `${q.w} · ${q.n}` : q.w); else if (q.p) parts.push(q.p);
        if (q.e) parts.push(q.e + (q.et ? ' — ' + q.et : ''));
        if (parts.length) { nt.innerHTML = parts.map(esc).join('<br>'); nt.hidden = false; }
      }
    }
    if (q.k === 'g') {
      const gap = $('#cr-gap'); if (gap) { gap.textContent = q.a; gap.classList.add(q.ok ? 'ok' : 'fix'); }
      const tr = $('#cr-tr'); if (tr && q.tr) { tr.textContent = q.tr; tr.hidden = false; }
    }
    let coins = 0, xp = XP_BAD;
    if (q.ok) { T.right++; T.combo++; T.maxCombo = Math.max(T.maxCombo, T.combo); xp = q.k === 'g' ? XP_G : XP_W; if (g.full) coins = 1; }
    else { T.wrong++; T.combo = 0; }
    if (coins) { T.coins += coins; addCoins(coins); floatCoin(coins); }
    T.xp += xp; addXP(xp);
    mark('p');
    updateTop(); setProg();
    if (q.ok) {
      Snd.play('right', T.combo); vib(14); react('jump', 'happy');
      if (T.combo === 3) say(line('combo3'));
      else if (T.combo === 6) { say(line('combo6')); FX.burst(null, window.innerHeight * 0.25, 40); }
      else if (T.combo === 10) { say(line('combo10'), 2400); FX.burst(); }
      else if (q.k === 'w' && Math.random() < 0.25) say(line('right', { w: { w: q.w, t: q.t } }));
    } else {
      Snd.play('wrong'); vib([20, 30, 20]); react('droop', 'sad');
      if (q.k === 'w') say(Math.random() < 0.7 ? `${q.w} — ${q.t}` : pick(SAY.wrong), NEXT_BAD + 300);
      else if (Math.random() < 0.6) say(pick(SAY.gwrong), 2200);
    }
    if (S.set.speak && q.k === 'w' && q.rev) Speech.say(q.w, langById(T.lang));
    g.wait = true; clearTimeout(g.t);
    if (!q.ok && q.k === 'g') { showFb(q, g.i + 1 >= g.qs.length); return; }
    const qi = g.i;
    g.t = setTimeout(() => { if (T.on && T.crs === g && g.i === qi) next(); }, q.ok ? (q.k === 'g' ? NEXT_G : NEXT_OK) : NEXT_BAD);
  }
  function showFb(q, last) {
    const f = $('#cr-foot'); if (!f) return;
    f.innerHTML = `<div class="gr-fb" role="status"><div class="gr-fb-h"><span class="gr-fb-ic">${icon('x', 15)}</span><span>Правильно: <b>${esc(q.a)}</b></span></div>${q.ex ? `<p class="gr-fb-ex">${esc(q.ex)}</p>` : ''}<button class="btn btn-primary btn-lg" data-act="cr-next">${last ? 'Итоги' : 'Дальше'}</button></div>`;
  }
  function next() {
    const g = T.crs;
    if (!T.on || T.done || T.mode !== 'course' || !g || !g.wait) return;
    clearTimeout(g.t); g.wait = false; g.i++;
    if (g.i >= g.qs.length) finish(); else renderQ();
  }

  /* ---------- итоги ---------- */
  function finish() {
    const g = T.crs; if (!g || T.done) return;
    T.done = true; T.lock = true; clearTimeout(g.t);
    const n = g.qs.length, pct = n ? Math.round((T.right / n) * 100) : 0, pass = T.right >= Math.ceil(n * PASS);
    const c = store(), moves = [];
    let prev = null, first = false;
    if (g.kind === 'set') { prev = num(c.sets[g.o.set]); c.sets[g.o.set] = Math.max(prev || 0, pct); }
    else if (g.kind === 'mix') { const k = g.lang + ':' + mixKey(g.o); prev = num(c.mix[k]); c.mix[k] = Math.max(prev || 0, pct); }
    else {
      const k = g.lang + g.lv, r = c.exam[k] && typeof c.exam[k] === 'object' ? c.exam[k] : (c.exam[k] = {});
      prev = num(r.b); r.b = Math.max(prev || 0, pct); r.n = (r.n || 0) + 1;
      if (pass && !r.ok) {
        first = true; r.ok = Date.now();
        const coins = 100 * lvNum(g.lv); addCoins(coins); T.coins += coins;
        moves.push(`<span class="move s">${icon('star', 15)}Экзамен ${g.lv} сдан · +${nf(coins)}</span>`);
        const ch = CHEST_FOR[g.lv];
        if (ch) { giveChest(ch); moves.push(`<span class="move s">${icon('gift', 15)}${esc(chestTier(ch).name)} — на главной</span>`); }
        g.cel = { rar: RAR[g.lv] || 'r', name: `Экзамен ${g.lv}`, art: medalSVG(g.lv), label: `${LONG[g.lv]} сдан` };
      }
    }
    if (prev != null && pct > prev) moves.push(`<span class="move g">Новый рекорд: ${pct}%</span>`);
    S.daily.crsRuns = (S.daily.crsRuns || 0) + 1;
    if (!g.full) moves.push(`<span class="move o">После пяти тестов за день монет за ответы нет</span>`);
    S.daily.cards += n; dayRec().cards += n; S.stats.sessions++;
    const su = touchStreak(); if (su) T.streakUp = su;
    if (T.streakUp) moves.push(`<span class="move s">${icon('flame', 15)}Серия ${daysN(S.streak.n)}</span>`);
    for (const f of HOOK.finish) { try { f('course'); } catch (e) { /* модуль */ } }
    mark('p'); checkAch();
    const inD = deck(g.lang);
    g.items = g.qs.filter(q => q.k === 'w').map(q => { const has = inD(q.w); return { w: q.w, t: q.t, n: q.n, e: q.e, et: q.et, p: q.p, g: q.g, ok: q.ok, has, on: !q.ok && !has }; });
    g.gmiss = g.qs.filter(q => q.k === 'g' && !q.ok);
    $('#test').innerHTML = resultsHTML(pct, pass, prev, moves, first);
    if (pass) { Snd.play('win'); FX.burst(null, window.innerHeight * 0.3, pct === 100 ? 120 : 80); }
    else if (pct >= 60) { Snd.play('proof'); FX.burst(null, window.innerHeight * 0.3, 30); }
    else Snd.play('flip');
    if (g.cel) { const cel = g.cel; if (window.epicScreen) window.epicScreen({ l1: 'Экзамен сдан', l2: 'Уровень ' + g.lv, sub: cel.label, hue: 'blue', art: cel.art, items: [[icon('star', 20), 'Значок уровня ' + g.lv + ' на карточке'], [icon('gift', 20), 'Награда уже у тебя']], button: 'Ура!' }); else setTimeout(() => { if (T.crs === g) celebrate(cel); }, 700); }
  }

  function verdict(g, n, pass, first) {
    const need = Math.ceil(n * PASS), left = need - T.right, near = T.right >= Math.ceil(n * 0.6);
    if (g.kind === 'exam') {
      if (pass) return [`Экзамен ${g.lv} сдан`, first ? `${LONG[g.lv]} покорён — награда уже у тебя.` : 'Уровень подтверждён. Так держать!'];
      if (near) return [`Почти ${g.lv}`, `Ещё ${left} ${plural(left, 'верный ответ', 'верных ответа', 'верных ответов')} — и экзамен сдан.`];
      return [`${g.lv} пока впереди`, 'Подучи наборы слов и темы грамматики — и возвращайся.'];
    }
    if (T.right === n) return ['Без единой ошибки', 'Все слова знакомы. Можно браться за следующий набор.'];
    if (pass) return ['Почти всё знакомо', 'Отметь незнакомые слова — выучим их в карточках.'];
    if (near) return ['Неплохо для начала', 'Забери незнакомые слова в колоду и вернись к тесту.'];
    return ['Есть что подучить', 'Отмеченные слова попадут в колоду — с них и начнём.'];
  }

  function resultsHTML(pct, pass, prev, moves, first) {
    const g = T.crs, n = g.qs.length, v = verdict(g, n, pass, first), fl = g.tts ? ` lang="${esc(g.tts)}"` : '';
    const bubble = line(pct >= 90 ? 'finishGreat' : pct >= 60 ? 'finishOk' : 'finishHard', { acc: pct / 100 });
    const best = Math.max(prev || 0, pct);
    const chip = g.chip ? `<span class="lv-chip g-${grp(g.chip)}">${esc(g.chip)}</span>` : '';
    const wordsSec = g.items.length ? `<section class="lv-words" aria-label="Слова из теста"><div class="lv-words-h"><h3 class="lv-h3">Слова из ${g.kind === 'exam' ? 'экзамена' : 'теста'}</h3><span class="sub">Отмеченные попадут в «Мои слова»</span></div><div class="lv-list" id="cr-list">${listHTML()}</div></section>` : '';
    const gramSec = g.gmiss.length ? `<section class="lv-words" aria-label="Ошибки в грамматике"><div class="lv-words-h"><h3 class="lv-h3">Ошибки в грамматике</h3><span class="sub">Нажми, чтобы открыть тему</span></div><div class="lv-list">${g.gmiss.map(q => `<button class="lv-w" data-act="gram-topic" data-lang="${esc(g.lang)}" data-id="${esc(q.tid)}"><span class="lv-res-ic no">${icon('x', 14)}</span><span class="lv-w-main"><b${fl}>${esc(fillQ(q))}</b><span>${esc(q.topic)}</span></span>${chev()}</button>`).join('')}</div></section>` : '';
    return `<div class="t-wrap">
<header class="t-top"><button class="icon-btn" data-act="t-close" aria-label="Закрыть">${icon('x')}</button><div class="t-progress"><i style="width:100%"></i></div><span class="pill">${COIN}<b>+${nf(T.coins)}</b></span></header>
${stageHTML({ cls: 't-stage cr-stage', id: 't-stage', mood: pct >= 60 ? 'happy' : 'sad', anim: pass ? 'dance-' + S.dance : '', bubble })}
<div class="results lv-res">
<div class="lv-verdict"><span class="cr-res-top">${chip}<span class="cr-res-name">${esc(g.title)}</span></span><h2 class="res-title">${esc(v[0])}</h2><div class="lv-dots" role="img" aria-label="Верно ${T.right} из ${n}">${g.qs.map((q, i) => `<i class="${q.ok ? 'ok' : 'no'}" style="animation-delay:${120 + i * 40}ms"></i>`).join('')}</div><p class="lv-vsub">${esc(v[1])}</p></div>
<div class="res-grid"><div class="res-box"><b>${T.right}/${n}</b><span>верно</span></div><div class="res-box"><b>${COIN}+${nf(T.coins)}</b><span>монет</span></div><div class="res-box"><b>+${T.xp}</b><span>опыта</span></div><div class="res-box"><b>${best}%</b><span>лучший результат</span></div></div>
${moves.length ? `<div class="res-moves">${moves.join('')}</div>` : ''}
${wordsSec}${gramSec}
<div class="lv-foot" id="cr-rfoot">${footHTML()}</div>
</div></div>`;
  }
  function listHTML() {
    const g = T.crs, fl = g.tts ? ` lang="${esc(g.tts)}"` : '';
    return g.items.map((it, i) => {
      const res = `<span class="lv-res-ic ${it.ok ? 'ok' : 'no'}" aria-label="${it.ok ? 'Верно' : 'Ошибка'}">${icon(it.ok ? 'check' : 'x', 14)}</span>`;
      const main = `<span class="lv-w-main"><b${fl}>${esc(it.w)}</b><span>${esc(it.t)}</span></span>`;
      return it.has
        ? `<div class="lv-w has">${res}${main}<span class="lv-has">уже есть</span></div>`
        : `<button class="lv-w" role="checkbox" aria-checked="${it.on}" data-act="cr-tog" data-i="${i}">${res}${main}<span class="lv-cb" aria-hidden="true">${icon('check', 15)}</span></button>`;
    }).join('');
  }
  function footHTML() {
    const g = T.crs, items = g.items || [], n = items.filter(x => x.on && !x.has).length, free = items.some(x => !x.has);
    const add = !items.length ? ''
      : n ? `<button class="btn btn-primary btn-lg" data-act="cr-add">${icon('plus', 20)}Добавить ${wordsN(n)} в колоду</button>`
        : g.added ? `<button class="btn btn-lg lv-done" disabled>${icon('check', 20)}В колоде: ${wordsN(g.added)}</button>`
          : `<button class="btn btn-primary btn-lg" disabled>${free ? 'Отметь слова для колоды' : 'Все слова уже в колоде'}</button>`;
    return `${add}<div class="row-btns"><button class="btn btn-soft" data-act="t-again">${icon('flip', 18)}Ещё раз</button><button class="btn ${items.length ? 'btn-soft' : 'btn-primary'}" data-act="t-close">Готово</button></div>`;
  }
  function toggle(i) {
    const g = T.crs; if (!T.on || T.mode !== 'course' || !g || !g.items) return;
    const it = g.items[i]; if (!it || it.has) return;
    it.on = !it.on; Snd.play('tap'); vib(6);
    const b = $(`#cr-list [data-i="${i}"]`); if (b) b.setAttribute('aria-checked', String(it.on));
    const f = $('#cr-rfoot'); if (f) f.innerHTML = footHTML();
  }
  function addChecked(btn) {
    const g = T.crs; if (!T.on || T.mode !== 'course' || !g || !g.items) return;
    const sel = g.items.filter(it => it.on && !it.has);
    if (btn) burstAt(btn);
    const n = addWords(g.lang, sel);
    for (const it of sel) { it.on = false; it.has = true; }
    if (n) { g.added += n; Snd.play('proof'); vib(14); }
    const l = $('#cr-list'); if (l) l.innerHTML = listHTML();
    const f = $('#cr-rfoot'); if (f) f.innerHTML = footHTML();
  }

  HOOK.again.course = () => { const g = T.crs; if (g) start(g.o); };

  /* =====================================================================
     ДЕЙСТВИЯ, «Назад» на Android и Escape
     ===================================================================== */
  Object.assign(ACT, {
    'cr-open': el => openView(el.dataset.lang, { v: 'level', lv: LVS.includes(el.dataset.lv) ? el.dataset.lv : 'A1' }),
    'cr-tags': el => openView(el.dataset.lang, { v: 'tags' }),
    'cr-tag': el => pushView({ v: 'tag', id: el.dataset.id, lv: 'all' }),
    'cr-back': () => { Snd.play('tap'); back(); },
    'cr-tab': el => setTab(el.dataset.tab),
    'cr-tag-lv': el => setTagLv(el.dataset.lv),
    'cr-set': el => setSheet(el.dataset.lv, el.dataset.id),
    'cr-set-test': el => { const sc = el.closest('.scrim'); if (sc) closeSheet(sc); start({ kind: 'set', lang: P.lang, lv: el.dataset.lv, set: el.dataset.id }); },
    'cr-set-add': el => {
      const s = findSet(P.lang, el.dataset.lv, el.dataset.id); if (!s) return;
      burstAt(el);
      if (addWords(P.lang, s.words)) { Snd.play('proof'); vib(14); }
      repaintSheet(el.closest('.scrim'), s); refresh(); refreshSec();
    },
    'cr-mix': el => start({ kind: 'mix', lang: P.lang, lv: el.dataset.lv }),
    'cr-tag-test': () => { const v = top(); if (v && v.v === 'tag') start({ kind: 'mix', lang: P.lang, tag: v.id, lv: v.lv }); },
    'cr-tag-add': el => {
      const sets = tagSets(); if (!sets.length) return;
      burstAt(el);
      const list = []; for (const s of sets) for (const w of s.words) list.push(w);
      if (addWords(P.lang, list)) { Snd.play('proof'); vib(14); }
      refresh(); refreshSec();
    },
    'cr-exam': el => start({ kind: 'exam', lang: P.lang, lv: el.dataset.lv }),
    'cr-pick': el => choose(+el.dataset.i),
    'cr-skip': () => next(),
    'cr-next': () => next(),
    'cr-speak': () => { const g = T.crs, q = g && g.qs[g.i]; if (q && q.k === 'w') Speech.say(q.w, langById(T.lang)); },
    'cr-tog': el => toggle(+el.dataset.i),
    'cr-add': el => addChecked(el),
  });

  /* Панель открыта, а сверху нет ни листа, ни теста — «назад» листает её стек.
     Модуль грузится раньше boot(), поэтому этот обработчик срабатывает первым. */
  const panelOnTop = () => P.open && !T.on && !$('#sheets .scrim') && $('#test').hidden && !$('.celebrate');
  window.addEventListener('popstate', e => {
    if (!panelOnTop()) return;
    e.stopImmediatePropagation();
    back();
    try { history.pushState({ studiare: 1 }, ''); } catch (err) { /* история недоступна */ }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { if (panelOnTop()) { e.preventDefault(); back(); } return; }
    if (!T.on || T.mode !== 'course' || T.done || !T.crs || e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
    if ($('#sheets .scrim') || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || '')) return;
    if (/^[1-4]$/.test(e.key)) { if (!T.lock) { e.preventDefault(); choose(+e.key - 1); } }
    else if ((e.key === 'Enter' || e.key === ' ') && T.crs.wait) { e.preventDefault(); next(); }
  });

  addCSS(`
:root { --cr-thumb: var(--surface); }
@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { --cr-thumb: var(--fill-2); } }
:root[data-theme="dark"] { --cr-thumb: var(--fill-2); }
.cr-ga { --cr-c: var(--green); --cr-ink: var(--green-ink); --cr-soft: var(--green-soft); }
.cr-gb { --cr-c: var(--accent); --cr-ink: var(--accent-ink); --cr-soft: var(--accent-soft); }
.cr-gc { --cr-c: var(--purple); --cr-ink: var(--purple-ink); --cr-soft: var(--purple-soft); }

/* экран языка */
.cr-sec { display: flex; flex-direction: column; gap: 10px; }
.cr-sec-h { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; }
.cr-sec-h .h2 { margin: 0; }
.cr-mine { font-size: 14px; font-weight: 600; color: var(--fg-2); white-space: nowrap; }
.cr-mine b { font: 800 16px var(--display); margin-left: 2px; color: var(--cr-ink); }
.cr-strip { display: flex; gap: 10px; overflow-x: auto; scrollbar-width: none; scroll-snap-type: x mandatory; scroll-padding-inline: var(--gl) var(--gr); overscroll-behavior-x: contain; margin: 0 calc(-1 * var(--gr)) -8px calc(-1 * var(--gl)); padding: 2px var(--gr) 10px var(--gl); }
.cr-strip::-webkit-scrollbar { display: none; }
.cr-card { flex: none; width: 142px; scroll-snap-align: start; background: var(--surface); border-radius: 22px; box-shadow: var(--card-shadow); padding: 13px 14px 15px; display: flex; flex-direction: column; gap: 6px; text-align: left; transition: transform .2s var(--spring), box-shadow .25s; }
.cr-card:active { transform: scale(.95); }
.cr-card.cur { box-shadow: var(--card-shadow), inset 0 0 0 2px var(--cr-c); }
.cr-card.soon { opacity: .6; }
.cr-card-top { display: flex; align-items: center; justify-content: space-between; min-height: 28px; }
.cr-code { font: 800 26px/1 var(--display); letter-spacing: -.01em; color: var(--cr-ink); }
.cr-star { width: 26px; height: 26px; border-radius: 50%; display: grid; place-items: center; background: var(--gold-soft); color: var(--gold); animation: cr-pop .5s var(--spring); }
.cr-name { font-size: 13px; font-weight: 600; color: var(--fg-2); margin-bottom: 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.cr-stat { display: flex; align-items: baseline; justify-content: space-between; gap: 6px; font-size: 12.5px; font-weight: 600; color: var(--fg-2); margin-top: 2px; }
.cr-stat b { font: 800 13.5px var(--display); color: var(--fg); white-space: nowrap; }
.cr-meter { display: block; height: 5px; border-radius: 3px; background: var(--fill); overflow: hidden; }
.cr-meter i { display: block; height: 100%; border-radius: 3px; background: var(--cr-c, var(--accent)); transition: width .5s var(--ease); }
.cr-topics { display: flex; align-items: center; gap: 12px; width: 100%; padding: 12px 12px 12px 14px; text-align: left; transition: transform .18s var(--spring); }
.cr-topics:active { transform: scale(.98); }
.cr-topics-ic { width: 38px; height: 38px; border-radius: 12px; display: grid; place-items: center; flex: none; background: var(--orange-soft); color: var(--orange-ink); }
.cr-topics-n { flex: none; font: 800 15px var(--display); color: var(--fg-2); }

/* панель */
.cr-panel { position: fixed; inset: 0; z-index: 30; background: var(--bg); overflow-y: auto; overflow-x: hidden; overscroll-behavior: contain; -webkit-overflow-scrolling: touch; padding: calc(env(safe-area-inset-top, 0px) + 14px) var(--gr) calc(env(safe-area-inset-bottom, 0px) + 32px) var(--gl); box-shadow: var(--float-shadow); animation: cr-in .42s var(--ease); }
.cr-panel.out { animation: cr-out .3s var(--ease) forwards; pointer-events: none; }
.cr-col { gap: 16px; }
.cr-col.cr-fwd { animation: cr-fwd .36s var(--ease); }
.cr-col.cr-back { animation: cr-bk .36s var(--ease); }
.cr-col.cr-open .cr-ring .val { animation: cr-ring .9s .18s var(--ease) both; }
.cr-head { display: flex; align-items: center; gap: 12px; }
.cr-head-main { min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.cr-title { font: 800 28px/1.12 var(--display); letter-spacing: -.01em; text-wrap: balance; overflow-wrap: anywhere; }
.cr-grow { flex: 1; }
.cr-hint { font-size: 13px; line-height: 1.4; color: var(--fg-2); padding: 0 4px; }
.cr-lead { font-size: 14.5px; margin-top: -4px; }

.cr-sum { display: flex; align-items: center; gap: 16px; padding: 14px 16px; }
.cr-ring { position: relative; width: 66px; height: 66px; flex: none; }
.cr-ring svg { width: 100%; height: 100%; transform: rotate(-90deg); }
.cr-ring circle { fill: none; stroke-width: 6; }
.cr-ring .trk { stroke: var(--fill); }
.cr-ring .val { stroke: var(--cr-c, var(--accent)); stroke-linecap: round; transition: stroke-dashoffset .6s var(--ease); }
.cr-ring b { position: absolute; inset: 0; display: grid; place-items: center; font: 800 16px var(--display); }
.cr-sum-main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 5px; }
.cr-sum-row { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; font-size: 13.5px; font-weight: 600; color: var(--fg-2); }
.cr-sum-row b { display: inline-flex; align-items: center; gap: 3px; font: 800 14.5px var(--display); color: var(--fg); white-space: nowrap; }
.cr-sum-row b.cr-ok { color: var(--gold-ink); }
.cr-sum-row b.cr-ok .ic { color: var(--gold); }
.cr-sum .cr-meter { margin-bottom: 4px; }

.cr-seg { position: relative; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); background: var(--fill); border-radius: 12px; padding: 2px; }
.cr-seg-thumb { position: absolute; top: 2px; bottom: 2px; left: 2px; width: calc((100% - 4px) / 3); border-radius: 10px; background: var(--cr-thumb); box-shadow: var(--card-shadow); transform: translateX(calc(var(--i, 0) * 100%)); transition: transform .36s var(--ease); }
.cr-seg button { position: relative; z-index: 1; min-height: 34px; border-radius: 10px; padding: 0 6px; font-size: 14px; font-weight: 600; color: var(--fg-2); text-align: center; transition: color .25s; }
.cr-seg button[aria-selected="true"] { color: var(--fg); }

.cr-body, .cr-tagdyn { display: flex; flex-direction: column; gap: 12px; }
.cr-body.cr-r { animation: cr-r .32s var(--ease); }
.cr-body.cr-l { animation: cr-l .32s var(--ease); }
.cr-tagdyn.cr-fade { animation: cr-up .3s var(--ease); }
.cr-list-h { display: flex; justify-content: space-between; gap: 10px; font-size: 13px; font-weight: 600; color: var(--fg-2); padding: 0 4px; margin: 2px 0 -4px; }
.cr-row { display: flex; align-items: center; gap: 12px; width: 100%; min-height: 60px; padding: 10px 12px 10px 14px; position: relative; text-align: left; transition: background-color .2s; }
.cr-row + .cr-row::before { content: ""; position: absolute; top: 0; left: 58px; right: 0; height: 1px; background: var(--sep); }
.cr-row:active { background: var(--fill); }
.cr-ic { width: 32px; height: 32px; border-radius: 10px; display: grid; place-items: center; flex: none; background: var(--fill); color: var(--fg-2); font: 800 14px var(--display); font-variant-numeric: tabular-nums; }
.cr-ic.full { background: var(--green-soft); color: var(--green-ink); }
.cr-row-main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.cr-row-title { font-size: 16px; font-weight: 600; line-height: 1.25; color: var(--fg); overflow-wrap: anywhere; }
.cr-row-sub { font-size: 13px; line-height: 1.3; color: var(--fg-2); }
.cr-pct { flex: none; font: 800 13px var(--display); padding: 4px 8px; border-radius: 8px; background: var(--fill); color: var(--fg-2); white-space: nowrap; font-variant-numeric: tabular-nums; }
.cr-pct.g { background: var(--green-soft); color: var(--green-ink); }
.cr-chev { flex: none; display: grid; color: var(--fg-3); }
.cr-mix { display: flex; align-items: center; gap: 12px; width: 100%; padding: 12px 12px 12px 14px; text-align: left; transition: transform .18s var(--spring), opacity .2s; }
.cr-mix:active:not(:disabled) { transform: scale(.98); }
.cr-mix:disabled { opacity: .5; }
.cr-mix-ic { width: 38px; height: 38px; border-radius: 12px; display: grid; place-items: center; flex: none; background: var(--cr-soft, var(--accent-soft)); color: var(--cr-ink, var(--accent-ink)); }

.cr-empty { display: flex; flex-direction: column; align-items: center; gap: 8px; text-align: center; padding: 26px 18px 22px; }
.cr-empty-ic { width: 54px; height: 54px; border-radius: 18px; display: grid; place-items: center; background: var(--fill); color: var(--fg-2); margin-bottom: 4px; }
.cr-empty h3 { font: 800 19px/1.2 var(--display); }
.cr-empty p { font-size: 14.5px; line-height: 1.4; color: var(--fg-2); max-width: 32ch; text-wrap: balance; }
.cr-empty .btn { margin-top: 6px; }

.cr-exam { display: flex; flex-direction: column; gap: 14px; padding: 18px 16px 16px; }
.cr-exam-top { display: flex; align-items: center; gap: 14px; }
.cr-exam-top .cr-medal { width: 54px; height: 64px; flex: none; }
.cr-exam.ok .cr-medal { animation: cr-pop .6s var(--spring); }
.cr-exam-title { font: 800 22px/1.15 var(--display); }
.cr-facts { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
.cr-facts li { display: flex; align-items: center; gap: 10px; font-size: 14.5px; line-height: 1.3; }
.cr-fact-ic { width: 28px; height: 28px; border-radius: 9px; display: grid; place-items: center; flex: none; background: var(--cr-soft); color: var(--cr-ink); }
.cr-reward { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 6px 12px; padding: 10px 12px; border-radius: 14px; background: var(--gold-soft); }
.cr-reward-l { font-size: 13px; font-weight: 600; color: var(--gold-ink); }
.cr-reward-v { display: flex; align-items: center; flex-wrap: wrap; gap: 6px 12px; }
.cr-rw { display: inline-flex; align-items: center; gap: 5px; }
.cr-rw b { font: 800 14.5px var(--display); color: var(--fg); }
.cr-rw .coin { width: 18px; height: 18px; }
.cr-chest { width: 24px; height: 21px; flex: none; }
.cr-quick-sec .h2 { margin: 6px 0 10px; }
.cr-quick { display: flex; flex-direction: column; gap: 12px; }
.cr-quick-t { font-size: 14.5px; line-height: 1.4; color: var(--fg-2); }
.cr-quick-f { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.cr-medal .cr-rb { fill: var(--cr-c); }
.cr-medal .cr-rb2 { fill: var(--cr-ink); }
.cr-medal .cr-rim { fill: var(--gold); }
.cr-medal .cr-face { fill: var(--surface); }
.cr-medal .cr-mt { font: 800 17px var(--display); fill: var(--gold-ink); }
.cr-medal.off .cr-rb, .cr-medal.off .cr-rb2, .cr-medal.off .cr-rim { fill: var(--fill-2); }
.cr-medal.off .cr-mt { fill: var(--fg-3); }

.cr-tags { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
.cr-tile { min-width: 0; min-height: 116px; background: var(--surface); border-radius: 20px; box-shadow: var(--card-shadow); padding: 13px 14px 14px; display: flex; flex-direction: column; gap: 4px; text-align: left; transition: transform .18s var(--spring); }
.cr-tile:active { transform: scale(.96); }
.cr-tile-name { font: 800 16px/1.2 var(--display); color: var(--fg); overflow-wrap: anywhere; hyphens: auto; }
.cr-tile-meta { font-size: 12.5px; font-weight: 600; color: var(--fg-2); }
.cr-tile-foot { margin-top: auto; padding-top: 6px; display: flex; align-items: center; gap: 8px; font: 800 12.5px var(--display); color: var(--fg-2); }
.cr-tile-foot .cr-meter { flex: 1; --cr-c: var(--green); }
.cr-chips { display: flex; gap: 8px; overflow-x: auto; scrollbar-width: none; margin: 0 calc(-1 * var(--gr)) 0 calc(-1 * var(--gl)); padding: 2px var(--gr) 2px var(--gl); }
.cr-chips::-webkit-scrollbar { display: none; }
.cr-chips button { flex: none; min-height: 36px; padding: 0 14px; border-radius: 18px; background: var(--fill); color: var(--fg); font-size: 14px; font-weight: 600; transition: background-color .22s, color .22s, transform .18s var(--spring); }
.cr-chips button:active { transform: scale(.94); }
.cr-chips button[aria-checked="true"] { background: var(--fg); color: var(--bg); }
.cr-acts, .cr-sh-acts { display: flex; flex-direction: column; gap: 10px; flex: none; }
.btn.cr-done, .btn.cr-done:disabled { opacity: 1; background: var(--green-soft); color: var(--green-ink); }
.cr-lv-h { display: flex; align-items: center; gap: 8px; font: 800 17px/1.2 var(--display); padding: 0 2px; margin: 6px 0 -2px; }
.cr-tagdyn .cr-sum .cr-meter { --cr-c: var(--green); }
.cr-tagdyn .cr-sum .cr-ring { --cr-c: var(--green); }

/* лист набора */
.cr-sh-top { display: flex; align-items: center; gap: 8px; min-height: 26px; }
.cr-sh-tag { min-width: 0; font-size: 13px; font-weight: 600; color: var(--fg-2); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.cr-sh-sub { margin-top: -8px; }
.cr-wl { flex: none; background: var(--surface); border-radius: 18px; box-shadow: var(--card-shadow); overflow: hidden; }
.cr-w { display: flex; align-items: center; gap: 10px; min-height: 46px; padding: 10px 14px; position: relative; }
.cr-w + .cr-w::before { content: ""; position: absolute; top: 0; left: 14px; right: 0; height: 1px; background: var(--sep); }
.cr-w-main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.cr-w-line { font-size: 15.5px; line-height: 1.3; overflow-wrap: anywhere; }
.cr-w-line b { font-weight: 700; color: var(--fg); }
.cr-w-t { color: var(--fg-2); }
.cr-w small { font-size: 12.5px; line-height: 1.3; color: var(--fg-2); opacity: .85; overflow-wrap: anywhere; }
.cr-in { flex: none; display: inline-flex; align-items: center; gap: 3px; padding: 3px 7px; border-radius: 8px; background: var(--green-soft); color: var(--green-ink); font-size: 11.5px; font-weight: 700; white-space: nowrap; }

/* тест */
#test .cr-stage { height: clamp(96px, 17vh, 150px); }
.cr-gmid .gr-q { text-align: center; }
.cr-res-top { display: inline-flex; align-items: center; justify-content: center; gap: 8px; max-width: 100%; }
.cr-res-name { min-width: 0; font-size: 14px; font-weight: 600; color: var(--fg-2); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.lv-w .cr-chev { margin-left: auto; }

@keyframes cr-in { from { transform: translateX(100%); } }
@keyframes cr-out { to { transform: translateX(100%); } }
@keyframes cr-fwd { from { opacity: 0; transform: translateX(32px); } }
@keyframes cr-bk { from { opacity: 0; transform: translateX(-32px); } }
@keyframes cr-r { from { opacity: 0; transform: translateX(18px); } }
@keyframes cr-l { from { opacity: 0; transform: translateX(-18px); } }
@keyframes cr-up { from { opacity: 0; transform: translateY(8px); } }
@keyframes cr-pop { 0% { transform: scale(.6); opacity: 0; } 100% { transform: none; opacity: 1; } }
@keyframes cr-ring { from { stroke-dashoffset: var(--c); } }
@media (prefers-reduced-motion: reduce) {
  .cr-panel { animation: fade-in .2s ease; }
  .cr-panel.out { animation: fade-out .2s ease forwards; }
  .cr-col, .cr-body, .cr-tagdyn, .cr-star, .cr-medal, .cr-ring .val, .cr-seg-thumb, .cr-meter i, .cr-card, .cr-tile, .cr-row, .cr-mix, .cr-chips button { animation: none !important; transition: none !important; }
}
`);
})();

'use strict';
/* =====================================================================
   Lexify — «Дуэт»: совместная учёба вдвоём в реальном времени.
   Двое заходят с РАЗНЫХ устройств по коду-паролю, их колоды слов
   объединяются, и оба проходятся по общей перемешанной колоде.
   Прогресс НЕ сохраняется (SRS не трогаем, статусы слов не меняем).

   Синхронизация — Firestore (window.firebase, compat SDK уже подключён):
     rooms/{code}                     — комната: игроки, режим, состояние, общая колода
     rooms/{code}/answers/{uid}_{idx} — дельты ответов (минимальные записи)
   Низкая задержка: мгновенные onSnapshot-подписки, оптимистичный UI
   (действие применяется локально сразу), пишем только дельты.

   Публичное API:  window.Coop = { open }
   Весь текст русский, без эмодзи (иконки — inline SVG).
   ===================================================================== */
(() => {
  /* ---------- безопасные обёртки над глобалями приложения ---------- */
  const _esc = s => { try { return (typeof esc === 'function') ? esc(s) : String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); } catch (e) { return ''; } };
  const _icon = (n, s) => { try { return (typeof icon === 'function') ? icon(n, s) : ''; } catch (e) { return ''; } };
  const _snd = (n, x) => { try { if (typeof Snd !== 'undefined' && Snd && Snd.play) Snd.play(n, x); } catch (e) { /* */ } };
  const _vib = p => { try { if (typeof vib === 'function') vib(p); else if (navigator.vibrate) navigator.vibrate(p); } catch (e) { /* */ } };
  const _toast = (h, m) => { try { if (typeof toast === 'function') toast(h, m); } catch (e) { /* */ } };
  const _shuffle = a => { try { return (typeof shuffle === 'function') ? shuffle(a) : a; } catch (e) { return a; } };
  const S_ = () => { try { return (typeof S !== 'undefined') ? S : null; } catch (e) { return null; } };
  const addStyle = css => { try { if (typeof addCSS === 'function') addCSS(css); else { const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); } } catch (e) { /* */ } };
  const inClaude = () => !!(window.claude && typeof window.claude.use === 'function');

  /* статус слова: 0 не знаю / 1 учу / 2 знаю (как в приложении) */
  const stOf = w => (typeof st === 'function' ? st(w) : (w.b <= 0 ? 0 : w.b < 4 ? 1 : 2));

  /* ---------- добавление НОВОГО слова в свою колоду (единственная запись в реальные данные) ---------- */
  const _norm = s => { try { return (typeof norm === 'function') ? norm(s) : String(s || '').trim().toLowerCase(); } catch (e) { return String(s || '').trim().toLowerCase(); } };
  function deckStore(lang) { try { return (typeof words === 'function') ? words(lang) : null; } catch (e) { return null; } }
  function wordInDeck(lang, w) { const s = deckStore(lang); return !!(s && Array.isArray(s.list) && s.list.some(x => _norm(x.w) === _norm(w))); }
  // добавляем новую карточку {w,t,lang} в колоду игрока; статусы/SRS существующих слов НЕ трогаем
  function saveToDeck(c) {
    try {
      if (!c || !c.lang || !c.w || !c.t) return false;
      if (typeof newWord !== 'function') return false;
      const s = deckStore(c.lang); if (!s || !Array.isArray(s.list)) return false;
      if (s.list.some(x => _norm(x.w) === _norm(c.w))) return 'dup';
      s.list.push(newWord(String(c.w).slice(0, 80), String(c.t).slice(0, 80), ''));
      try { if (typeof mark === 'function') { mark(c.lang); mark('p'); } } catch (e) { /* */ }
      return true;
    } catch (e) { return false; }
  }
  function saveBtnHTML(c, cls) {
    const dup = wordInDeck(c.lang, c.w);
    return `<button class="coop-save${dup ? ' done' : ''}${cls ? ' ' + cls : ''}" data-coop="save" data-w="${_esc(c.w)}" data-t="${_esc(c.t)}" data-lang="${_esc(c.lang)}"${dup ? ' disabled' : ''}>${_icon(dup ? 'check' : 'plus', 15)}<span>${dup ? 'в колоде' : 'в колоду'}</span></button>`;
  }
  function doSave(btn) {
    if (!btn || btn.disabled) return;
    const c = { w: btn.dataset.w, t: btn.dataset.t, lang: btn.dataset.lang };
    const r = saveToDeck(c);
    if (r === true) { btn.classList.add('done'); btn.disabled = true; btn.innerHTML = `${_icon('check', 15)}<span>в колоде</span>`; _snd('tap'); _vib(8); _toast(`${_icon('check', 18)}<span>Добавлено в колоду</span>`); }
    else if (r === 'dup') { btn.classList.add('done'); btn.disabled = true; btn.innerHTML = `${_icon('check', 15)}<span>в колоде</span>`; _toast('Уже в колоде'); }
    else { _toast('Не удалось добавить'); }
  }

  /* ---------- Firestore (общий инстанс приложения) ---------- */
  function fdb() {
    try {
      const fb = window.firebase;
      if (!fb || !window.FIREBASE_CONFIG || inClaude()) return null;
      if (!fb.apps || !fb.apps.length) return null;   // fbsync.js инициализирует приложение
      if (typeof fb.firestore !== 'function') return null;
      return fb.firestore();
    } catch (e) { return null; }
  }
  function myUid() { try { const u = window.firebase.auth().currentUser; return u ? u.uid : null; } catch (e) { return null; } }
  function myName() {
    try { const u = window.firebase.auth().currentUser; if (u && (u.displayName || u.email)) return (u.displayName || u.email).slice(0, 40); } catch (e) { /* */ }
    const s = S_(); return (s && s.name) ? String(s.name).slice(0, 40) : 'Игрок';
  }
  const available = () => !!fdb() && !!myUid();

  /* ---------- мои слова для сессии ---------- */
  // активные (учу/не знаю) по всем языкам; если пусто — текущая колода целиком.
  function myWords() {
    const out = [];
    try {
      const langs = (typeof allLangs === 'function') ? allLangs() : [];
      for (const l of langs) {
        const store = (typeof words === 'function') ? words(l.id) : null;
        const list = (store && Array.isArray(store.list)) ? store.list : [];
        for (const w of list) { if (stOf(w) < 2) out.push({ w: w.w, t: w.t, lang: l.id, ln: l.name || l.id }); }
      }
      if (!out.length) {
        const s = S_();
        const cur = (s && s.mainLang) || (s && s.lastLang) || (langs[0] && langs[0].id);
        if (cur) {
          const store = (typeof words === 'function') ? words(cur) : null;
          const list = (store && Array.isArray(store.list)) ? store.list : [];
          const ln = (typeof langById === 'function' && langById(cur)) ? langById(cur).name : cur;
          for (const w of list) out.push({ w: w.w, t: w.t, lang: cur, ln });
        }
      }
    } catch (e) { /* пусто */ }
    // чистим и ограничиваем размер, чтобы запись в комнату была лёгкой
    const seen = new Set(), clean = [];
    for (const c of out) {
      const ww = String(c.w || '').slice(0, 60), tt = String(c.t || '').slice(0, 80);
      if (!ww || !tt) continue;
      const k = c.lang + '|' + ww.toLowerCase(); if (seen.has(k)) continue; seen.add(k);
      clean.push({ w: ww, t: tt, lang: c.lang, ln: String(c.ln || '').slice(0, 24) });
      if (clean.length >= 150) break;
    }
    return clean;
  }

  /* ---------- детерминированный перемешиватель по общему сиду ---------- */
  function seededShuffle(arr, seed) {
    const a = arr.slice();
    let s = (seed >>> 0) || 1;
    const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  /* ===================================================================
     СОСТОЯНИЕ МОДУЛЯ
     =================================================================== */
  let host = null, db = null, uid = null;
  let roomCode = null, roomRef = null, ansCol = null;
  let unsubRoom = null, unsubAns = null;
  let room = null;                 // последний снимок комнаты
  let deck = [];                   // общая колода на этот раунд (построена из room.cards + seed)
  let viewIdx = -1;                // какой общий idx сейчас отрисован (для безопасной перерисовки)
  let answers = {};                // { 'uid_idx': {a:1|0, uid} }
  const localAns = {};             // мои оптимистичные ответы (idx -> 1|0), чтобы не моргало
  let starting = false;

  const MODE_KEYS = ['cards', 'type', 'choice', 'assemble', 'mixed'];
  const MIX_SEQ = ['cards', 'type', 'choice', 'assemble'];   // чередование в «Всё вместе»
  const FLOWS = {
    sync: { name: 'Одновременно', sub: 'оба отвечают сразу', ic: 'target' },
    turns: { name: 'По очереди', sub: 'ход переходит игрокам', ic: 'swap' },
  };

  const MODES = {
    cards: { name: 'Карточки', sub: 'свайп знаю / не знаю', ic: 'cards' },
    type: { name: 'Ввод слова', sub: 'напиши перевод', ic: 'edit' },
    choice: { name: 'Выбор из 4', sub: 'угадай из вариантов', ic: 'list' },
    assemble: { name: 'Собрать слово', sub: 'из кусочков по порядку', ic: 'sparkle' },
    mixed: { name: 'Всё вместе', sub: 'типы чередуются по карточкам', ic: 'dice' },
  };
  // тип ответа на карте idx (учитывает «Всё вместе»)
  function effMode(idx) {
    const rm = (room && room.mode) || 'cards';
    if (rm !== 'mixed') return rm;
    return MIX_SEQ[((idx % MIX_SEQ.length) + MIX_SEQ.length) % MIX_SEQ.length];
  }

  /* ---------- хост-оверлей ---------- */
  function ensureHost() {
    if (host && document.body.contains(host)) return host;
    host = document.getElementById('coopgame');
    if (!host) { host = document.createElement('div'); host.id = 'coopgame'; (document.getElementById('app') || document.body).appendChild(host); }
    return host;
  }

  function cleanup() {
    if (unsubRoom) { try { unsubRoom(); } catch (e) { /* */ } unsubRoom = null; }
    if (unsubAns) { try { unsubAns(); } catch (e) { /* */ } unsubAns = null; }
    // пытаемся отметить выход (не критично)
    try {
      if (roomRef && uid) {
        const patch = {}; patch['players.' + uid + '.left'] = true;
        roomRef.update(patch).catch(() => { /* */ });
      }
    } catch (e) { /* */ }
    roomRef = null; ansCol = null; room = null; roomCode = null;
    deck = []; answers = {}; viewIdx = -1;
    for (const k in localAns) delete localAns[k];
  }
  function closeAll() { cleanup(); if (host) { host.className = ''; host.innerHTML = ''; } }

  /* ===================================================================
     ЭКРАНЫ
     =================================================================== */
  function open() {
    const el = ensureHost();
    db = fdb(); uid = myUid();
    el.className = 'coop-on';
    if (!db || !uid) return showNeedAuth();
    showStart();
  }

  function showNeedAuth() {
    const el = ensureHost();
    const why = !fdb() ? 'Совместный режим работает через облако. Войди в аккаунт Google в «Прогресс → Данные», чтобы играть вдвоём.'
      : 'Чтобы играть вдвоём, нужен вход в аккаунт Google (в «Прогресс → Данные»).';
    el.innerHTML = `
<div class="coop-scr">
  ${topBar('Дуэт')}
  <div class="coop-pad coop-center">
    <div class="coop-big-ic">${twoUsersSVG(46)}</div>
    <div class="coop-h1">Учимся вдвоём</div>
    <p class="coop-note">${_esc(why)}</p>
    <button class="coop-btn ghost" data-coop="close">Понятно</button>
  </div>
</div>`;
    bindBasic(el);
  }

  function showStart() {
    const el = ensureHost();
    el.innerHTML = `
<div class="coop-scr">
  ${topBar('Дуэт')}
  <div class="coop-pad coop-center">
    <div class="coop-big-ic">${twoUsersSVG(46)}</div>
    <div class="coop-h1">Учимся вдвоём</div>
    <p class="coop-note">Ваши колоды слов объединяются, и вы вдвоём проходите все карточки. Прогресс не сохраняется — это просто совместная тренировка.</p>
    <button class="coop-btn primary" data-coop="create">${_icon('plus', 20)} Создать комнату</button>
    <div class="coop-or">или войти по коду</div>
    <div class="coop-join">
      <input class="coop-code-in" id="coop-code" inputmode="latin" autocapitalize="characters" autocomplete="off" maxlength="5" placeholder="КОД">
      <button class="coop-btn" data-coop="join">Войти</button>
    </div>
  </div>
</div>`;
    bindBasic(el);
    const inp = el.querySelector('#coop-code');
    if (inp) inp.addEventListener('input', () => { inp.value = inp.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5); });
  }

  /* ---------- создание / вход ---------- */
  function randCode() {
    const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // без похожих символов
    let s = ''; for (let i = 0; i < 4; i++) s += abc[Math.floor(Math.random() * abc.length)];
    return s;
  }

  async function createRoom() {
    if (starting) return; starting = true;
    const mine = myWords();
    if (!mine.length) { _toast('Сначала добавь слова в свою колоду'); starting = false; return; }
    let code = randCode(), ok = false, lastErr = null;
    for (let tries = 0; tries < 6 && !ok; tries++) {
      code = randCode();
      try {
        const ref = db.collection('rooms').doc(code);
        const snap = await ref.get();
        if (snap.exists && snap.data() && (Date.now() - (snap.data().ts || 0) < 6 * 3600e3)) continue; // занято
        const players = {};
        players[uid] = { name: myName(), ready: false, left: false };
        await ref.set({
          host: uid, ts: Date.now(), phase: 'lobby', mode: 'cards', flow: 'sync', idx: 0, seed: (Math.random() * 1e9) | 0,
          players, cards: { [uid]: mine }, count: 0,
        });
        roomCode = code; roomRef = ref; ansCol = ref.collection('answers');
        ok = true;
      } catch (e) { lastErr = e; if (coopErr(e)) break; /* иначе пробуем другой код */ }
    }
    starting = false;
    if (!ok) { _toast(coopErr(lastErr) || 'Не получилось создать комнату — попробуй ещё раз'); return; }
    _snd('tap');
    subscribeRoom();
  }

  async function joinRoom(code) {
    if (starting) return;
    code = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
    if (code.length < 4) { _toast('Введи код из 4 символов'); return; }
    starting = true;
    const mine = myWords();
    if (!mine.length) { _toast('Сначала добавь слова в свою колоду'); starting = false; return; }
    try {
      const ref = db.collection('rooms').doc(code);
      const snap = await ref.get();
      if (!snap.exists) { _toast('Комната не найдена — проверь код'); starting = false; return; }
      const d = snap.data() || {};
      if (d.phase && d.phase !== 'lobby') { _toast('Игра уже идёт — попроси создать новую'); starting = false; return; }
      const nPlayers = Object.keys(d.players || {}).filter(k => !(d.players[k] && d.players[k].left)).length;
      if (nPlayers >= 2 && !(d.players && d.players[uid])) { _toast('В комнате уже двое'); starting = false; return; }
      const patch = {};
      patch['players.' + uid] = { name: myName(), ready: false, left: false };
      patch['cards.' + uid] = mine;
      await ref.update(patch);
      roomCode = code; roomRef = ref; ansCol = ref.collection('answers');
      _snd('tap');
      subscribeRoom();
    } catch (e) { _toast(coopErr(e) || 'Не удалось войти в комнату'); }
    starting = false;
  }

  // понятная причина ошибки Firestore
  function coopErr(e) {
    if (!e) return null;
    const c = ((e && (e.code || e.message)) || '') + '';
    if (/permission[-_]denied/i.test(c)) return 'Нет доступа к базе — добавь правила Firestore для rooms/ (см. инструкцию)';
    if (/unauthenticated/i.test(c)) return 'Нужен вход в Google (Прогресс → Данные)';
    if (/unavailable|network|offline/i.test(c)) return 'Нет сети — проверь интернет';
    return null;
  }

  /* ---------- подписка на комнату (realtime) ---------- */
  function subscribeRoom() {
    if (unsubRoom) { try { unsubRoom(); } catch (e) { /* */ } }
    unsubRoom = roomRef.onSnapshot(snap => {
      if (!snap.exists) { _toast('Комната закрыта'); closeAll(); return; }
      const prevPhase = room ? room.phase : null;
      room = snap.data() || {};
      if (room.phase === 'play' && prevPhase !== 'play') enterPlay();
      if (room.phase === 'lobby') renderLobby();
      else if (room.phase === 'play') { maybeAdvance(); syncView(); }   // общий idx мог сдвинуться
      else if (room.phase === 'done') renderDone();
    }, () => { _toast('Потеряна связь с комнатой'); });
  }

  const activePlayers = () => {
    const p = (room && room.players) || {};
    return Object.keys(p).filter(k => p[k] && !p[k].left).map(k => Object.assign({ uid: k }, p[k]));
  };

  /* ---------- лобби ---------- */
  function renderLobby() {
    const el = ensureHost();
    const players = activePlayers();
    const me = (room.players || {})[uid] || {};
    const bothReady = players.length === 2 && players.every(p => p.ready);
    const isHost = room.host === uid;
    const modeCards = MODE_KEYS.map(m => {
      const on = (room.mode || 'cards') === m;
      const lock = !isHost;
      return `<button class="coop-mode${on ? ' on' : ''}${lock ? ' lock' : ''}" data-coop="mode" data-m="${m}">
        <span class="coop-mode-ic">${_icon(MODES[m].ic, 20)}</span>
        <span class="coop-mode-tx"><b>${_esc(MODES[m].name)}</b><small>${_esc(MODES[m].sub)}</small></span>
        ${on ? `<span class="coop-mode-ok">${_icon('check', 18)}</span>` : ''}
      </button>`;
    }).join('');
    const flowCards = Object.keys(FLOWS).map(f => {
      const on = (room.flow || 'sync') === f;
      const lock = !isHost;
      return `<button class="coop-flow${on ? ' on' : ''}${lock ? ' lock' : ''}" data-coop="flow" data-f="${f}">
        ${_icon(FLOWS[f].ic, 18)}<span><b>${_esc(FLOWS[f].name)}</b><small>${_esc(FLOWS[f].sub)}</small></span>
      </button>`;
    }).join('');
    const slot = p => p
      ? `<div class="coop-pl${p.ready ? ' ready' : ''}"><span class="coop-pl-av">${_icon('star', 18)}</span><b>${_esc(p.name || 'Игрок')}</b><small>${p.uid === uid ? 'ты' : 'напарник'}</small><span class="coop-pl-st">${p.ready ? _icon('check', 18) + ' готов' : 'ждём…'}</span></div>`
      : `<div class="coop-pl empty"><span class="coop-pl-av">${_icon('plus', 18)}</span><b>Свободно</b><small>ждём второго</small></div>`;
    const p1 = players.find(p => p.uid === uid) || null;
    const p2 = players.find(p => p.uid !== uid) || null;
    let totalWords = 0; try { const c = room.cards || {}; for (const k in c) if (Array.isArray(c[k])) totalWords += c[k].length; } catch (e) { /* */ }

    el.innerHTML = `
<div class="coop-scr">
  ${topBar('Комната')}
  <div class="coop-pad">
    <div class="coop-code-box">
      <div class="coop-code-label">Код комнаты</div>
      <div class="coop-code-big" id="coop-code-big">${_esc(roomCode)}</div>
      <button class="coop-btn ghost sm" data-coop="copy">${_icon('copy', 16)} Скопировать код</button>
      <div class="coop-code-hint">Передай код напарнику — он вводит его в «Дуэт».</div>
    </div>
    <div class="coop-players">${slot(p1)}${slot(p2)}</div>
    <div class="coop-sec-h">Как играем${isHost ? '' : ' (выбирает создатель)'}</div>
    <div class="coop-flows">${flowCards}</div>
    <div class="coop-sec-h">Режим ответа${isHost ? '' : ' (выбирает создатель)'}</div>
    <div class="coop-modes">${modeCards}</div>
    <div class="coop-sec-h">Общая колода</div>
    <div class="coop-deck-info">${_icon('cards', 18)} ${totalWords} ${plur(totalWords)} от вас двоих${players.length < 2 ? ' · ждём второго игрока' : ''}</div>
    <button class="coop-btn ${me.ready ? 'ghost' : 'primary'} big" data-coop="ready">${me.ready ? 'Отменить готовность' : 'Готов'}</button>
    ${bothReady ? `<div class="coop-startnote">${_icon('check', 16)} Оба готовы — старт…</div>` : (players.length < 2 ? `<div class="coop-startnote wait">Нужен второй игрок</div>` : `<div class="coop-startnote wait">Ждём, пока оба нажмут «Готов»</div>`)}
  </div>
</div>`;
    bindBasic(el);

    // хост стартует игру, когда оба готовы (оптимистично — только хост пишет phase)
    if (bothReady && isHost && room.phase === 'lobby') startGame();
  }

  const plur = n => { const a = Math.abs(n) % 100, b = a % 10; if (a > 10 && a < 20) return 'слов'; if (b > 1 && b < 5) return 'слова'; if (b === 1) return 'слово'; return 'слов'; };

  function setMode(m) {
    if (!MODES[m] || !roomRef) return;
    if (room.host !== uid) { _toast('Режим выбирает создатель комнаты'); return; }
    _snd('tap');
    if (room) room.mode = m;              // оптимистично
    renderLobby();
    roomRef.update({ mode: m }).catch(() => { /* */ });
  }
  function setFlow(f) {
    if (!FLOWS[f] || !roomRef) return;
    if (room.host !== uid) { _toast('Выбирает создатель комнаты'); return; }
    _snd('tap');
    if (room) room.flow = f;              // оптимистично
    renderLobby();
    roomRef.update({ flow: f }).catch(() => { /* */ });
  }

  /* ---------- ЕДИНЫЙ общий индекс карты (lockstep): оба всегда на одной карте ---------- */
  const isTurns = () => (room && room.flow) === 'turns';
  function playerOrder() {
    const ps = activePlayers().map(p => p.uid);
    const h = room && room.host;
    const hostU = ps.indexOf(h) >= 0 ? h : ps[0];
    const other = ps.find(u => u !== hostU);
    return [hostU, other].filter(Boolean);
  }
  // ОБЩИЙ индекс из комнаты — одинаков у обоих, двигается только когда ответили оба
  const curIdx = () => (room && room.idx) || 0;
  function answeredBy(u, idx) { return u === uid ? (myAnswerFor(idx) !== undefined) : !!answers[u + '_' + idx]; }
  function bothAnswered(idx) { const o = playerOrder(); if (o.length < 2) return answeredBy(uid, idx); return o.every(u => answeredBy(u, idx)); }
  function firstTurnFor(idx) { const o = playerOrder(); if (o.length < 2) return o[0]; return (idx % 2 === 0) ? o[0] : o[1]; }
  function turnHolder(idx) {
    const o = playerOrder(); if (o.length < 2) return uid;
    const first = firstTurnFor(idx), second = o.find(u => u !== first);
    if (!answeredBy(first, idx)) return first;
    if (!answeredBy(second, idx)) return second;
    return null; // оба ответили — пора к следующей карте
  }
  const isMyTurn = () => (!isTurns() ? true : turnHolder(curIdx()) === uid);
  // могу ли я отвечать на текущую карту прямо сейчас
  function canAnswerNow() {
    const idx = curIdx();
    if (myAnswerFor(idx) !== undefined) return false;   // я уже ответил на этой карте — жду второго
    return !isTurns() || turnHolder(idx) === uid;        // «по очереди» — только в свой ход
  }
  // переход общего idx вперёд — идемпотентно, когда ответили ОБА (может вызвать любой клиент)
  function maybeAdvance() {
    if (!room || room.phase !== 'play' || !roomRef) return;
    const idx = curIdx();
    if (idx >= deck.length) return;
    if (!bothAnswered(idx)) return;
    if (curIdx() !== idx) return;                        // уже сдвинут
    room.idx = idx + 1;                                  // оптимистично локально
    try { roomRef.update({ idx: idx + 1 }).catch(() => { /* */ }); } catch (e) { /* */ }
    syncView();
  }
  // перерисовать игру безопасно (не стирая ввод активного игрока)
  function syncView() {
    if (!room || room.phase !== 'play') return;
    if (curIdx() >= deck.length) { renderOwnDone(); return; }
    const idx = curIdx();
    if (idx !== viewIdx) { renderPlay(); return; }        // карта сменилась — всегда перерисовать
    if (isTurns()) {
      const holder = turnHolder(idx);
      if (holder === uid && myAnswerFor(idx) === undefined) { refreshPeerMarks(); return; } // мой активный ход — не рушим ввод
      renderPlay(); return;                               // жду/смотрю — безопасно
    }
    if (myAnswerFor(idx) !== undefined) { renderPlay(); return; } // я ответил — обновить «ждём напарника»
    refreshPeerMarks();                                   // «одновременно», я ещё отвечаю — не трогаем ввод
  }
  function turnName(u) {
    if (!u) return '';
    if (u === uid) return 'твой ход';
    const p = room && room.players && room.players[u] ? room.players[u].name : null;
    return 'ход напарника' + (p ? ' (' + p + ')' : '');
  }

  function toggleReady() {
    if (!roomRef) return;
    const me = (room.players || {})[uid] || {};
    const next = !me.ready;
    _snd('tap'); _vib(8);
    if (room.players && room.players[uid]) room.players[uid].ready = next;   // оптимистично
    renderLobby();
    const patch = {}; patch['players.' + uid + '.ready'] = next;
    roomRef.update(patch).catch(() => { /* */ });
  }

  async function startGame() {
    if (!roomRef || room.phase !== 'lobby') return;
    // строим общий порядок карт из обеих колод + сид (один раз, пишет только хост)
    try {
      await roomRef.update({ phase: 'play', idx: 0, count: buildDeckOrder().length });
    } catch (e) { /* второй клиент увидит phase через снапшот */ }
  }

  /* объединяем колоды обоих игроков в один список (владелец + слово) */
  function buildDeckOrder() {
    const cards = (room && room.cards) || {};
    const union = [];
    const uids = Object.keys(cards);
    for (const owner of uids) {
      const arr = Array.isArray(cards[owner]) ? cards[owner] : [];
      for (const c of arr) union.push({ w: c.w, t: c.t, lang: c.lang, ln: c.ln, owner });
    }
    // дедуп по языку+слову (одинаковые слова не повторяем)
    const seen = new Set(), dedup = [];
    for (const c of union) { const k = (c.lang || '') + '|' + String(c.w).toLowerCase(); if (seen.has(k)) continue; seen.add(k); dedup.push(c); }
    return seededShuffle(dedup, room.seed || 1);
  }

  /* ===================================================================
     ИГРА
     =================================================================== */
  function enterPlay() {
    deck = buildDeckOrder();
    viewIdx = -1;
    for (const k in localAns) delete localAns[k];
    for (const k in asmState) delete asmState[k];
    // подписка на ответы (дельты обоих игроков)
    if (unsubAns) { try { unsubAns(); } catch (e) { /* */ } }
    answers = {};
    unsubAns = ansCol.onSnapshot(s => {
      s.docChanges().forEach(ch => {
        if (ch.type === 'removed') { delete answers[ch.doc.id]; return; }
        answers[ch.doc.id] = ch.doc.data() || {};
      });
      if (!room || room.phase !== 'play') { refreshPeerMarks(); return; }
      maybeAdvance();   // ответил второй → общий idx += 1 (идемпотентно)
      syncView();       // безопасная перерисовка (не стирая ввод активного игрока)
    }, () => { /* */ });
    syncView();
  }

  const partnerUid = () => activePlayers().map(p => p.uid).find(u => u !== uid) || null;

  function myAnswerFor(idx) { return (idx in localAns) ? localAns[idx] : (answers[uid + '_' + idx] ? answers[uid + '_' + idx].a : undefined); }
  function peerAnswerFor(idx) { const pu = partnerUid(); if (!pu) return undefined; const a = answers[pu + '_' + idx]; return a ? a.a : undefined; }

  function renderPlay() {
    if (!deck.length) deck = buildDeckOrder();
    const el = ensureHost();
    const idx = curIdx();
    if (idx >= deck.length) return renderOwnDone();
    viewIdx = idx;
    const turns = isTurns();
    const iAnswered = myAnswerFor(idx) !== undefined;
    const holder = turns ? turnHolder(idx) : null;
    const canAnswer = canAnswerNow();
    // мягкий статус
    let banner = '';
    if (iAnswered) banner = `<div class="coop-turn wait">${_icon('cloud', 16)} Ты ответил · ждём напарника…</div>`;
    else if (turns) banner = `<div class="coop-turn ${holder === uid ? 'me' : 'wait'}">${_icon(holder === uid ? 'target' : 'cloud', 16)} ${_esc(holder ? turnName(holder) : 'переход к следующей карте…')}</div>`;
    el.innerHTML = `
<div class="coop-scr">
  ${topBar('Дуэт', true)}
  <div class="coop-play">
    <div class="coop-prog"><div class="coop-prog-bar" style="width:${Math.round(idx / deck.length * 100)}%"></div></div>
    <div class="coop-prog-txt"><span>${idx + 1} / ${deck.length}</span><span class="coop-peer-prog" id="coop-peer"></span></div>
    ${banner}
    <div class="coop-card-wrap${canAnswer ? '' : ' coop-locked'}" id="coop-cardwrap"></div>
  </div>
</div>`;
    bindBasic(el);
    renderCard(canAnswer);
    refreshPeerMarks();
  }

  function card() { return deck[curIdx()]; }

  function renderCard(mine) {
    const wrap = document.getElementById('coop-cardwrap'); if (!wrap) return;
    const c = card(); if (!c) return;
    if (mine === undefined) mine = isMyTurn();
    const ownerName = ownerLabel(c.owner);
    const already = myAnswerFor(curIdx());
    const rm = effMode(curIdx());
    const tag = ((room && room.mode) === 'mixed') ? MODES[rm].name : '';
    if (rm === 'type') return renderType(wrap, c, ownerName, mine, tag);
    if (rm === 'choice') return renderChoice(wrap, c, ownerName, mine, tag);
    if (rm === 'assemble') return renderAssemble(wrap, c, ownerName, mine, tag);
    return renderFlash(wrap, c, ownerName, already, mine, tag);
  }
  const mixTag = tag => tag ? `<div class="coop-mixtag">${_icon('dice', 13)} ${_esc(tag)}</div>` : '';

  function ownerLabel(owner) {
    if (owner === uid) return 'твоё слово';
    const p = (room && room.players && room.players[owner]) ? room.players[owner].name : null;
    return p ? 'слово: ' + p : 'слово напарника';
  }

  /* ---------- режим 1: карточки (свайп/тап, как в ревью) ---------- */
  function renderFlash(wrap, c, ownerName, already, mine, tag) {
    const dis = mine ? '' : ' disabled';
    wrap.innerHTML = `
<div class="coop-flash">
  ${mixTag(tag)}
  <div class="coop-owner ${c.owner === uid ? 'mine' : 'peer'}">${_esc(ownerName)} · ${_esc(c.ln || '')}</div>
  <div class="coop-card-area">
    <div class="coop-card" id="coop-flip">
      <div class="coop-card-in">
        <div class="coop-card-face front"><div class="coop-word">${_esc(c.w)}</div><div class="coop-tap">нажми — перевод · тяни ← не знаю · знаю →</div></div>
        <div class="coop-card-face back"><div class="coop-word">${_esc(c.t)}</div><div class="coop-card-foot">вправо — знаю, влево — не знаю</div>${saveBtnHTML(c, 'on-card')}</div>
      </div>
      <div class="coop-stamp yes">Знаю</div>
      <div class="coop-stamp no">Не знаю</div>
    </div>
  </div>
  <div class="coop-peermark" id="coop-peermark"></div>
  <div class="coop-ans-row">
    <button class="coop-ans no" data-coop="ans" data-a="0"${dis}>${_icon('x', 24)}<span>Не знаю</span></button>
    <button class="coop-ans yes" data-coop="ans" data-a="1"${dis}>${_icon('check', 24)}<span>Знаю</span></button>
  </div>
</div>`;
    const cardEl = wrap.querySelector('#coop-flip');
    if (cardEl && already !== undefined) cardEl.classList.add('flipped');
    if (mine && cardEl) bindSwipe(cardEl);
    refreshPeerMarks();
  }

  /* ---------- режим 2: ввод слова ---------- */
  function renderType(wrap, c, ownerName, mine, tag) {
    wrap.innerHTML = `
<div class="coop-type">
  ${mixTag(tag)}
  <div class="coop-owner ${c.owner === uid ? 'mine' : 'peer'}">${_esc(ownerName)} · ${_esc(c.ln || '')}</div>
  <div class="coop-prompt">${_esc(c.w)}</div>
  <div class="coop-sub">${mine ? 'напиши перевод' : 'ждём ход напарника'}</div>
  <input class="coop-field" id="coop-type-in" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="перевод…"${mine ? '' : ' disabled'}>
  <div class="coop-peermark" id="coop-peermark"></div>
  <button class="coop-btn primary big" data-coop="type-check"${mine ? '' : ' disabled'}>Проверить</button>
  <div class="coop-saverow">${saveBtnHTML(c)}</div>
</div>`;
    const inp = wrap.querySelector('#coop-type-in');
    if (inp && mine) { setTimeout(() => { try { inp.focus(); } catch (e) { /* */ } }, 40); inp.addEventListener('keydown', e => { if (e.key === 'Enter') checkType(); }); }
    refreshPeerMarks();
  }

  function checkType() {
    const inp = document.getElementById('coop-type-in'); if (!inp) return;
    const c = card(); if (!c) return;
    const norm = s => String(s || '').trim().toLowerCase().replace(/[.,!?;:]/g, '').replace(/ё/g, 'е').replace(/\s+/g, ' ');
    const good = norm(inp.value) && norm(inp.value) === norm(c.t);
    answerCard(good ? 1 : 0, { reveal: c.t, correct: good });
  }

  /* ---------- режим 3: выбор из 4 ---------- */
  function renderChoice(wrap, c, ownerName, mine, tag) {
    const opts = choiceOptions(c);
    wrap.innerHTML = `
<div class="coop-choice">
  ${mixTag(tag)}
  <div class="coop-owner ${c.owner === uid ? 'mine' : 'peer'}">${_esc(ownerName)} · ${_esc(c.ln || '')}</div>
  <div class="coop-prompt">${_esc(c.w)}</div>
  <div class="coop-sub">${mine ? 'выбери перевод' : 'ждём ход напарника'}</div>
  <div class="coop-opts">${opts.map((o, i) => `<button class="coop-opt" data-coop="choice" data-i="${i}" data-ok="${o === c.t ? 1 : 0}"${mine ? '' : ' disabled'}>${_esc(o)}</button>`).join('')}</div>
  <div class="coop-peermark" id="coop-peermark"></div>
  <div class="coop-saverow">${saveBtnHTML(c)}</div>
</div>`;
    refreshPeerMarks();
  }

  /* ---------- режим 4: собрать слово (из кусочков по порядку) ---------- */
  function pieces(word) {
    try { if (window.WordTask && typeof window.WordTask.chunk === 'function') { const p = window.WordTask.chunk(word); if (p && p.length) return p; } } catch (e) { /* */ }
    // запасной разбор: по 2-3 символа
    const s = String(word), out = []; const sz = s.length > 8 ? 3 : 2;
    for (let i = 0; i < s.length; i += sz) out.push(s.slice(i, i + sz));
    return out.length ? out : [s];
  }
  const nospace = s => _norm(s).replace(/\s+/g, '');
  const asmState = {}; // idx -> { tiles:[{v,used}], built:[tileIndex] }
  function renderAssemble(wrap, c, ownerName, mine, tag) {
    const idx = curIdx();
    if (!asmState[idx]) {
      const raw = pieces(c.t).map((v, i) => ({ v: v, i: i }));
      const order = _shuffle(raw.map((_, i) => i));
      asmState[idx] = { tiles: raw, order: order, built: [] };
    }
    const S = asmState[idx];
    const target = nospace(c.t);
    const builtStr = nospace(S.built.map(i => S.tiles[i].v).join(''));
    const full = S.built.length >= S.tiles.length;
    wrap.innerHTML = `
<div class="coop-assemble">
  ${mixTag(tag)}
  <div class="coop-owner ${c.owner === uid ? 'mine' : 'peer'}">${_esc(ownerName)} · ${_esc(c.ln || '')}</div>
  <div class="coop-prompt">${_esc(c.w)}</div>
  <div class="coop-sub">${mine ? 'собери перевод из кусочков' : 'ждём ход напарника'}</div>
  <div class="coop-asm-built" id="coop-asm-built">${S.built.length ? S.built.map((ti, pos) => `<button class="coop-asm-tile built" data-coop="asm-un" data-pos="${pos}"${mine ? '' : ' disabled'}>${_esc(S.tiles[ti].v)}</button>`).join('') : '<span class="coop-asm-ph">нажимай кусочки по порядку…</span>'}</div>
  <div class="coop-asm-pool">${S.order.map(ti => { const used = S.built.includes(ti); return `<button class="coop-asm-tile${used ? ' used' : ''}" data-coop="asm-add" data-ti="${ti}"${(used || !mine) ? ' disabled' : ''}>${_esc(S.tiles[ti].v)}</button>`; }).join('')}</div>
  <div class="coop-peermark" id="coop-peermark"></div>
  <div class="coop-asm-actions">
    <button class="coop-btn ghost sm" data-coop="asm-reset"${mine ? '' : ' disabled'}>${_icon('back', 15)} Сброс</button>
    <button class="coop-btn ${full ? 'primary' : ''} sm" data-coop="asm-check"${mine && S.built.length ? '' : ' disabled'}>Проверить</button>
    <button class="coop-btn ghost sm" data-coop="asm-giveup"${mine ? '' : ' disabled'}>Не знаю</button>
  </div>
  <div class="coop-saverow">${saveBtnHTML(c)}</div>
</div>`;
    // авто-проверка, когда собрано полностью и верно
    if (mine && full && builtStr === target) setTimeout(() => asmCheck(true), 150);
    refreshPeerMarks();
  }
  function asmAdd(ti) {
    const idx = curIdx(), S = asmState[idx]; if (!S) return;
    ti = +ti; if (S.built.includes(ti)) return;
    S.built.push(ti); _snd('tap');
    renderCard(true);
  }
  function asmUn(pos) {
    const idx = curIdx(), S = asmState[idx]; if (!S) return;
    pos = +pos; if (pos < 0 || pos >= S.built.length) return;
    S.built.splice(pos, 1); _snd('tap');
    renderCard(true);
  }
  function asmReset() { const idx = curIdx(), S = asmState[idx]; if (S) { S.built = []; _snd('tap'); renderCard(true); } }
  function asmCheck(auto) {
    const idx = curIdx(), S = asmState[idx]; if (!S) return;
    const c = card(); if (!c) return;
    const ok = nospace(S.built.map(i => S.tiles[i].v).join('')) === nospace(c.t);
    if (!ok && !auto) {
      // подсветим неверный сбор, но засчитаем как «не знаю»
      const box = document.getElementById('coop-asm-built'); if (box) box.classList.add('bad');
      answerCard(0, { delay: 500 });
    } else if (ok) {
      const box = document.getElementById('coop-asm-built'); if (box) box.classList.add('ok');
      answerCard(1, { delay: auto ? 350 : 250 });
    }
  }
  function asmGiveup() { answerCard(0, {}); }

  function choiceOptions(c) {
    const pool = [];
    for (const d of deck) if (d.t && d.t !== c.t && d.lang === c.lang) pool.push(d.t);
    for (const d of deck) if (d.t && d.t !== c.t && !pool.includes(d.t)) pool.push(d.t);
    _shuffle(pool);
    const opts = [c.t];
    for (const o of pool) { if (opts.length >= 4) break; if (!opts.includes(o)) opts.push(o); }
    return _shuffle(opts);
  }

  function pickChoice(btn) {
    if (!btn || btn.dataset.done) return;
    const c = card(); if (!c) return;
    const ok = btn.dataset.ok === '1';
    const box = btn.closest('.coop-opts');
    if (box) box.querySelectorAll('.coop-opt').forEach(o => { o.dataset.done = '1'; if (o.dataset.ok === '1') o.classList.add('ok'); });
    if (!ok) btn.classList.add('bad');
    answerCard(ok ? 1 : 0, { delay: 650 });
  }

  /* ---------- ответ по ТЕКУЩЕЙ общей карте: оптимистично + дельта в облако ---------- */
  // карта НЕ листается сама: общий idx двигается только когда ответили ОБА (maybeAdvance)
  function answerCard(a, opts) {
    opts = opts || {};
    if (!canAnswerNow()) { if (isTurns() && turnHolder(curIdx()) !== uid) _toast('Сейчас ход напарника'); return; }
    const idx = curIdx();
    localAns[idx] = a;
    answers[uid + '_' + idx] = { a: a ? 1 : 0, uid: uid }; // локально — сразу видно, что я ответил
    _snd(a ? 'right' : 'wrong'); _vib(a ? 12 : [20, 30, 20]);
    // дельта в облако (минимальная запись: только мой ответ по этой карте)
    try { if (ansCol) ansCol.doc(uid + '_' + idx).set({ a: a ? 1 : 0, uid: uid, at: Date.now() }); } catch (e) { /* */ }
    const go = () => {
      maybeAdvance();                         // ответили оба? → общий idx += 1 (идемпотентно)
      if (curIdx() === idx) {                  // ещё не сдвинулось — показать «ты ответил, ждём»
        if (curIdx() >= deck.length) renderOwnDone(); else renderPlay();
      }
    };
    if (opts.delay) setTimeout(go, opts.delay); else setTimeout(go, 180);
  }

  /* отметка ответа партнёра на текущей карте + его прогресс */
  function refreshPeerMarks() {
    const peer = document.getElementById('coop-peermark');
    if (peer) {
      const idx = curIdx();
      const iAnswered = myAnswerFor(idx) !== undefined;
      const pa = peerAnswerFor(idx);
      // вердикт напарника показываем только ПОСЛЕ своего ответа (чтобы не подсказывал)
      if (!iAnswered) peer.innerHTML = pa !== undefined ? `<span class="coop-peerchip">${_icon('check', 14)} напарник ответил</span>` : '';
      else peer.innerHTML = pa === undefined ? `<span class="coop-peerchip">${_icon('cloud', 14)} ждём напарника…</span>` :
        `<span class="coop-peerchip ${pa ? 'yes' : 'no'}">${_icon(pa ? 'check' : 'x', 14)} напарник: ${pa ? 'знает' : 'не знает'}</span>`;
    }
    const pp = document.getElementById('coop-peer');
    if (pp) {
      const pu = partnerUid();
      let pidx = 0; if (pu) { for (let i = 0; i < deck.length; i++) if (answers[pu + '_' + i]) pidx = Math.max(pidx, i + 1); }
      pp.innerHTML = pu ? `напарник: ${pidx} / ${deck.length}` : '';
    }
  }

  /* ---------- я прошёл все карты — жду/смотрю итог ---------- */
  function renderOwnDone() {
    const el = ensureHost();
    const mine = myStats();
    // слова для добавления в свою колоду: сперва слова напарника, которых у меня нет, затем остальные
    const uniq = [], seen = new Set();
    for (const c of deck) { const k = (c.lang || '') + '|' + _norm(c.w); if (seen.has(k)) continue; seen.add(k); uniq.push(c); }
    const miss = uniq.filter(c => !wordInDeck(c.lang, c.w));
    miss.sort((a, b) => (a.owner === uid ? 1 : 0) - (b.owner === uid ? 1 : 0)); // чужие сверху
    const saveList = miss.length
      ? `<div class="coop-sec-h" style="text-align:left;width:100%;max-width:440px">Добавить слова к себе в колоду</div>
         <div class="coop-save-list">${miss.slice(0, 40).map(c => `<div class="coop-save-item"><div class="coop-save-w"><b>${_esc(c.w)}</b><span>${_esc(c.t)}${c.owner !== uid ? ' · от напарника' : ''}</span></div>${saveBtnHTML(c, 'listbtn')}</div>`).join('')}</div>`
      : `<p class="coop-note">Все слова из этой сессии уже есть в твоей колоде.</p>`;
    el.innerHTML = `
<div class="coop-scr">
  ${topBar('Дуэт')}
  <div class="coop-pad coop-center">
    <div class="coop-big-ic">${_icon('check', 44)}</div>
    <div class="coop-h1">Ты прошёл все карточки!</div>
    <div class="coop-stat-row"><span class="coop-stat ok">${mine.yes} знаю</span><span class="coop-stat no">${mine.no} не знаю</span></div>
    <p class="coop-note" id="coop-wait-peer"></p>
    ${saveList}
    <button class="coop-btn ghost" data-coop="finish">Завершить</button>
  </div>
</div>`;
    bindBasic(el);
    updateWaitPeer();
    // отметим, что я закончил
    try { if (roomRef) { const patch = {}; patch['players.' + uid + '.done'] = true; roomRef.update(patch).catch(() => { /* */ }); } } catch (e) { /* */ }
  }

  function updateWaitPeer() {
    const n = document.getElementById('coop-wait-peer'); if (!n) return;
    const pu = partnerUid();
    if (!pu) { n.textContent = 'Напарник вышел. Можно завершить.'; return; }
    let pidx = 0; for (let i = 0; i < deck.length; i++) if (answers[pu + '_' + i]) pidx = Math.max(pidx, i + 1);
    const pdone = room && room.players && room.players[pu] && room.players[pu].done;
    n.textContent = pdone ? 'Оба закончили!' : `Напарник ещё учит: ${pidx} / ${deck.length}`;
  }

  function myStats() {
    let yes = 0, no = 0;
    for (let i = 0; i < deck.length; i++) { const a = myAnswerFor(i); if (a === 1) yes++; else if (a === 0) no++; }
    return { yes, no };
  }
  function peerStats() {
    const pu = partnerUid(); let yes = 0, no = 0;
    if (pu) for (let i = 0; i < deck.length; i++) { const a = answers[pu + '_' + i]; if (!a) continue; if (a.a) yes++; else no++; }
    return { yes, no, has: !!pu };
  }

  function renderDone() { /* комната помечена done — показываем итог */ renderOwnDone(); }

  /* ===================================================================
     ОБЩИЕ ЭЛЕМЕНТЫ / ПРИВЯЗКИ
     =================================================================== */
  function topBar(title, showPeer) {
    return `<div class="coop-top">
      <button class="coop-x" data-coop="close" aria-label="Закрыть">${_icon('back', 20)}</button>
      <div class="coop-top-t">${_esc(title)}</div>
      <div class="coop-top-r">${roomCode ? `<span class="coop-top-code">${_icon('cloud', 14)} ${_esc(roomCode)}</span>` : ''}</div>
    </div>`;
  }

  function bindBasic(el) {
    if (el._coopBound === RUNTOKEN) { /* перепривязываем только при новом экране */ }
    el.onclick = ev => {
      const b = ev.target.closest('[data-coop]'); if (!b) return;
      const act = b.dataset.coop;
      if (act === 'close') return confirmClose();
      if (act === 'create') return createRoom();
      if (act === 'join') { const inp = el.querySelector('#coop-code'); return joinRoom(inp ? inp.value : ''); }
      if (act === 'copy') return copyCode();
      if (act === 'mode') return setMode(b.dataset.m);
      if (act === 'flow') return setFlow(b.dataset.f);
      if (act === 'ready') return toggleReady();
      if (act === 'flip') { flipCoopCard(); return; }
      if (act === 'ans') return answerCard(+b.dataset.a, {});
      if (act === 'type-check') return checkType();
      if (act === 'choice') return pickChoice(b);
      if (act === 'asm-add') return asmAdd(b.dataset.ti);
      if (act === 'asm-un') return asmUn(b.dataset.pos);
      if (act === 'asm-reset') return asmReset();
      if (act === 'asm-check') return asmCheck(false);
      if (act === 'asm-giveup') return asmGiveup();
      if (act === 'save') return doSave(b);
      if (act === 'finish') return confirmClose(true);
    };
  }
  let RUNTOKEN = 0;

  function confirmClose(soft) {
    if (soft) { closeAll(); return; }
    // в лобби/игре — просто выходим (прогресс не сохраняется)
    closeAll();
  }

  function copyCode() {
    const t = roomCode || '';
    const done = () => { _toast(`${_icon('copy', 18)}<span>Код скопирован</span>`); _snd('tap'); };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(t).then(done, fallback); }
      else fallback();
    } catch (e) { fallback(); }
    function fallback() { const ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); done(); } catch (e2) { _toast('Код: ' + t); } ta.remove(); }
  }

  /* свайп карточки — как в основном ревью (тянется за пальцем, тонируется, штампы, порог) */
  const clampN = (v, a, b) => v < a ? a : v > b ? b : v;
  function bindSwipe(card) {
    if (!card) return;
    let sx = 0, sy = 0, dx = 0, dy = 0, drag = false, moved = false, t0 = 0, pid = null, flung = false;
    card.addEventListener('pointerdown', ev => {
      if (ev.target.closest('button')) return;      // кнопка «+ в колоду» на обороте
      pid = ev.pointerId; try { card.setPointerCapture(pid); } catch (e) { /* */ }
      sx = ev.clientX; sy = ev.clientY; dx = dy = 0; drag = true; moved = false; flung = false; t0 = performance.now();
      card.classList.remove('settle'); card.classList.add('dragging');
    });
    card.addEventListener('pointermove', ev => {
      if (!drag || ev.pointerId !== pid) return;
      dx = ev.clientX - sx; dy = ev.clientY - sy;
      if (Math.abs(dx) > 7 || Math.abs(dy) > 7) moved = true;
      if (!moved) return;
      card.style.transform = `translate(${dx}px, ${dy * 0.3}px) rotate(${dx / 20}deg)`;
      const p = clampN(Math.abs(dx) / 100, 0, 1);
      card.style.setProperty('--yes', dx > 0 ? p : 0); card.style.setProperty('--no', dx < 0 ? p : 0);
    });
    const end = ev => {
      if (!drag || (ev.pointerId != null && ev.pointerId !== pid)) return;
      drag = false; card.classList.remove('dragging');
      if (ev.type === 'pointercancel') { moved = true; dx = 0; }
      if (!moved) { flipCoopCard(card); return; }
      const v = dx / Math.max(1, performance.now() - t0);
      if (dx > 88 || (dx > 36 && v > 0.55)) flingCard(card, 1);
      else if (dx < -88 || (dx < -36 && v < -0.55)) flingCard(card, -1);
      else { card.classList.add('settle'); card.style.transform = ''; card.style.setProperty('--yes', 0); card.style.setProperty('--no', 0); }
    };
    card.addEventListener('pointerup', end);
    card.addEventListener('pointercancel', end);
    function flingCard(cardEl, dir) {
      if (flung) return; flung = true;
      cardEl.classList.add('fly');
      cardEl.style.transform = `translate(${dir * Math.max(window.innerWidth, 420) * 0.95}px, -24px) rotate(${dir * 22}deg)`;
      cardEl.style.opacity = '0';
      cardEl.style.setProperty('--yes', dir > 0 ? 1 : 0); cardEl.style.setProperty('--no', dir < 0 ? 1 : 0);
      answerCard(dir > 0 ? 1 : 0, {});
    }
  }
  function flipCoopCard(cardEl) {
    if (!cardEl) cardEl = document.getElementById('coop-flip');
    if (!cardEl) return;
    cardEl.classList.toggle('flipped'); _snd('flip'); _vib(6);
  }

  /* ---------- иконка двух человек ---------- */
  function twoUsersSVG(s) {
    s = s || 40;
    return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="8.5" cy="8" r="3"/><path d="M3 20c0-3 2.4-5 5.5-5s5.5 2 5.5 5"/>
      <circle cx="16.5" cy="9" r="2.4"/><path d="M14.5 15.3c2.6-.6 6.5.6 6.5 4.7"/></svg>`;
  }

  /* ===================================================================
     ВХОД + СТИЛИ
     =================================================================== */
  function openEntry() { RUNTOKEN++; open(); }

  addStyle(`
#coopgame{position:fixed;inset:0;z-index:97;display:none}
#coopgame.coop-on{display:block}
#coopgame *{box-sizing:border-box}
.coop-scr{position:absolute;inset:0;display:flex;flex-direction:column;background:var(--bg,#0b0f14);color:var(--fg,#fff);font-family:var(--display,system-ui);overflow-y:auto;padding-top:env(safe-area-inset-top,0)}
.coop-top{flex:none;display:flex;align-items:center;gap:10px;padding:10px 12px}
.coop-x{flex:none;width:36px;height:36px;border-radius:50%;display:grid;place-items:center;background:var(--surface-2,rgba(127,127,127,.18));color:inherit;border:0}
.coop-top-t{flex:1;text-align:center;font:800 18px var(--display)}
.coop-top-r{min-width:36px;display:flex;justify-content:flex-end}
.coop-top-code{display:inline-flex;align-items:center;gap:4px;font:700 12px var(--display);background:rgba(90,170,90,.18);color:#4caf50;padding:3px 8px;border-radius:9px}
.coop-pad{flex:1;padding:8px 16px 24px;max-width:560px;width:100%;margin:0 auto;display:flex;flex-direction:column;gap:12px}
.coop-center{align-items:center;text-align:center;justify-content:center}
.coop-big-ic{color:var(--accent,#2E6BE6);margin:6px 0}
.coop-h1{font:900 24px var(--display)}
.coop-note{font-size:14px;color:var(--muted,#9aa3b0);line-height:1.5;max-width:420px;margin:0 auto}
.coop-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:50px;padding:0 18px;border-radius:15px;border:0;font:800 16px var(--display);background:var(--surface-2,#222a35);color:var(--fg,#fff);cursor:pointer}
.coop-btn:active{transform:translateY(2px)}
.coop-btn.primary{background:var(--accent,#2E6BE6);color:#fff;box-shadow:inset 0 2px 0 rgba(255,255,255,.3),0 4px 0 rgba(0,0,0,.25)}
.coop-btn.ghost{background:transparent;border:1.5px solid var(--border,rgba(127,127,127,.35))}
.coop-btn.big{width:100%}
.coop-btn.sm{min-height:38px;font-size:13px;padding:0 12px}
.coop-or{text-align:center;font-size:12px;color:var(--muted,#9aa3b0);text-transform:uppercase;letter-spacing:.5px}
.coop-join{display:flex;gap:8px;width:100%;max-width:340px}
.coop-code-in{flex:1;min-width:0;text-align:center;font:900 22px/1 var(--display);letter-spacing:6px;text-transform:uppercase;background:var(--surface-2,#222a35);border:1.5px solid var(--border,rgba(127,127,127,.3));border-radius:14px;color:var(--fg,#fff);padding:12px}
.coop-code-box{text-align:center;background:var(--surface,#161b24);border:1px solid var(--border,rgba(127,127,127,.18));border-radius:18px;padding:16px 14px;display:flex;flex-direction:column;align-items:center;gap:8px}
.coop-code-label{font:700 11px var(--display);text-transform:uppercase;letter-spacing:1px;color:var(--muted,#9aa3b0)}
.coop-code-big{font:900 40px/1 var(--display);letter-spacing:8px;color:var(--accent,#2E6BE6)}
.coop-code-hint{font-size:12px;color:var(--muted,#9aa3b0)}
.coop-players{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.coop-pl{display:flex;flex-direction:column;align-items:center;gap:3px;padding:14px 8px;border-radius:15px;background:var(--surface-2,#222a35);border:2px solid transparent;text-align:center}
.coop-pl.ready{border-color:#34C759}
.coop-pl.empty{opacity:.55;border:2px dashed var(--border,rgba(127,127,127,.3));background:transparent}
.coop-pl-av{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:var(--accent,#2E6BE6);color:#fff}
.coop-pl b{font-size:14px}
.coop-pl small{font-size:11px;color:var(--muted,#9aa3b0)}
.coop-pl-st{font-size:11px;font-weight:700;margin-top:2px;display:inline-flex;align-items:center;gap:3px}
.coop-pl.ready .coop-pl-st{color:#34C759}
.coop-sec-h{font:700 12px var(--display);text-transform:uppercase;letter-spacing:.5px;color:var(--muted,#9aa3b0);margin-top:4px}
.coop-flows{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.coop-flow{display:flex;align-items:center;gap:8px;padding:11px;border-radius:14px;background:var(--surface-2,#222a35);border:2px solid transparent;color:inherit;text-align:left;cursor:pointer}
.coop-flow.on{border-color:var(--accent,#2E6BE6)}
.coop-flow.lock{opacity:.7}
.coop-flow span b{display:block;font-size:14px}.coop-flow span small{font-size:11px;color:var(--muted,#9aa3b0)}
.coop-turn{display:flex;align-items:center;justify-content:center;gap:6px;font:800 13px var(--display);padding:7px 10px;border-radius:11px;margin-bottom:10px}
.coop-turn.me{background:rgba(52,199,89,.16);color:#34C759}
.coop-turn.wait{background:rgba(176,106,232,.16);color:#C58BFF}
.coop-locked{opacity:.75}
.coop-locked .coop-ans,.coop-locked .coop-opt,.coop-locked .coop-field,.coop-locked .coop-btn{filter:grayscale(.5)}
.coop-modes{display:flex;flex-direction:column;gap:8px}
.coop-mode{display:flex;align-items:center;gap:11px;padding:11px;border-radius:14px;background:var(--surface-2,#222a35);border:2px solid transparent;color:inherit;text-align:left;cursor:pointer}
.coop-mode.on{border-color:var(--accent,#2E6BE6)}
.coop-mode.lock{opacity:.7}
.coop-mode-ic{flex:none;width:38px;height:38px;border-radius:11px;display:grid;place-items:center;background:var(--accent,#2E6BE6);color:#fff}
.coop-mode-tx{flex:1}.coop-mode-tx b{display:block;font-size:15px}.coop-mode-tx small{font-size:12px;color:var(--muted,#9aa3b0)}
.coop-mode-ok{color:var(--accent,#2E6BE6)}
.coop-deck-info{display:flex;align-items:center;gap:8px;font-size:13px;color:var(--muted,#9aa3b0);background:var(--surface-2,#222a35);padding:10px 12px;border-radius:12px}
.coop-startnote{text-align:center;font:700 13px var(--display);color:#34C759;display:flex;align-items:center;justify-content:center;gap:5px}
.coop-startnote.wait{color:var(--muted,#9aa3b0)}
/* игра */
.coop-play{flex:1;display:flex;flex-direction:column;padding:4px 16px 20px;max-width:560px;width:100%;margin:0 auto}
.coop-prog{height:8px;border-radius:5px;background:var(--surface-2,#222a35);overflow:hidden;margin-top:4px}
.coop-prog-bar{height:100%;background:var(--accent,#2E6BE6);border-radius:5px;transition:width .25s}
.coop-prog-txt{display:flex;justify-content:space-between;font-size:12px;color:var(--muted,#9aa3b0);margin:6px 2px 10px}
.coop-card-wrap{flex:1;display:flex;flex-direction:column;justify-content:center}
.coop-owner{text-align:center;font:700 12px var(--display);padding:4px 10px;border-radius:9px;align-self:center;margin-bottom:12px}
.coop-owner.mine{background:rgba(46,107,230,.18);color:#5B9BFF}
.coop-owner.peer{background:rgba(176,106,232,.18);color:#C58BFF}
.coop-flash,.coop-type,.coop-choice,.coop-assemble{display:flex;flex-direction:column;align-items:center;gap:14px}
.coop-card-area{position:relative;width:100%;max-width:420px;height:210px;perspective:1100px}
.coop-card{position:absolute;inset:0;border-radius:20px;cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none;will-change:transform;--yes:0;--no:0}
.coop-card.dragging{cursor:grabbing}
.coop-card.settle{transition:transform .42s cubic-bezier(.2,1.1,.3,1)}
.coop-card.fly{transition:transform .36s ease,opacity .36s ease}
.coop-card-in{position:absolute;inset:0;transform-style:preserve-3d;transition:transform .5s cubic-bezier(.2,.8,.25,1)}
.coop-card.flipped .coop-card-in{transform:rotateY(180deg)}
.coop-card-face{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:9px;border-radius:20px;background:var(--surface,#161b24);border:1px solid var(--border,rgba(127,127,127,.18));backface-visibility:hidden;box-shadow:0 8px 24px rgba(0,0,0,.25);padding:14px}
.coop-card-face.back{transform:rotateY(180deg);background:var(--accent,#2E6BE6);color:#fff;border:0}
.coop-card::before,.coop-card::after{content:"";position:absolute;inset:0;border-radius:20px;pointer-events:none;z-index:3}
.coop-card::before{box-shadow:inset 0 0 0 4px #34C759;opacity:var(--yes)}
.coop-card::after{box-shadow:inset 0 0 0 4px #E5423B;opacity:var(--no)}
.coop-stamp{position:absolute;top:16px;padding:4px 11px;border:3.5px solid currentColor;border-radius:11px;font:800 18px var(--display);letter-spacing:.05em;pointer-events:none;z-index:4;background:var(--surface,#161b24)}
.coop-stamp.yes{left:14px;color:#34C759;transform:rotate(-12deg);opacity:var(--yes)}
.coop-stamp.no{right:14px;color:#E5423B;transform:rotate(12deg);opacity:var(--no)}
.coop-card-foot{font-size:11px;opacity:.85}
.coop-word{font:900 30px var(--display);text-align:center;padding:0 10px}
.coop-tap{font-size:12px;color:var(--muted,#9aa3b0);text-align:center}
.coop-mixtag{display:inline-flex;align-items:center;gap:5px;font:800 11px var(--display);text-transform:uppercase;letter-spacing:.5px;color:#C58BFF;background:rgba(176,106,232,.16);padding:4px 10px;border-radius:9px}
.coop-save{display:inline-flex;align-items:center;gap:5px;font:700 13px var(--display);padding:7px 13px;border-radius:11px;border:1.5px solid var(--border,rgba(127,127,127,.35));background:var(--surface-2,#222a35);color:var(--fg,#fff);cursor:pointer}
.coop-save.on-card{background:rgba(255,255,255,.18);border-color:rgba(255,255,255,.3);color:#fff}
.coop-save:active{transform:translateY(1px)}
.coop-save.done{opacity:.6}
.coop-saverow{display:flex;justify-content:center}
/* собрать слово */
.coop-asm-built{min-height:48px;width:100%;max-width:440px;display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:center;padding:10px;border-radius:14px;border:1.5px dashed var(--border,rgba(127,127,127,.35));background:var(--surface,#161b24)}
.coop-asm-built.ok{border-color:#34C759;background:rgba(52,199,89,.12)}
.coop-asm-built.bad{border-color:#E5423B;background:rgba(229,66,59,.12)}
.coop-asm-ph{font-size:12px;color:var(--muted,#9aa3b0)}
.coop-asm-pool{display:flex;flex-wrap:wrap;gap:7px;justify-content:center;width:100%;max-width:440px}
.coop-asm-tile{min-height:42px;padding:0 13px;border-radius:11px;border:0;font:800 17px var(--display);background:var(--surface-2,#222a35);color:var(--fg,#fff);cursor:pointer;box-shadow:inset 0 1px 0 rgba(255,255,255,.08),0 2px 0 rgba(0,0,0,.25)}
.coop-asm-tile:active{transform:translateY(1px)}
.coop-asm-tile.built{background:var(--accent,#2E6BE6);color:#fff}
.coop-asm-tile.used{opacity:.25;pointer-events:none}
.coop-asm-actions{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}
.coop-save-list{display:flex;flex-direction:column;gap:7px;width:100%;max-width:440px;margin-bottom:6px}
.coop-save-item{display:flex;align-items:center;gap:10px;padding:9px 11px;border-radius:12px;background:var(--surface-2,#222a35)}
.coop-save-w{flex:1;min-width:0;text-align:left}.coop-save-w b{display:block;font-size:14px}.coop-save-w span{font-size:12px;color:var(--muted,#9aa3b0)}
.coop-ans-row{display:flex;gap:12px;width:100%;max-width:420px}
.coop-ans{flex:1;display:flex;flex-direction:column;align-items:center;gap:3px;min-height:66px;border-radius:16px;border:0;font:800 14px var(--display);color:#fff;cursor:pointer}
.coop-ans:active{transform:translateY(2px)}
.coop-ans.no{background:#E5423B}.coop-ans.yes{background:#34C759}
.coop-peermark{min-height:22px;display:flex;justify-content:center}
.coop-peerchip{display:inline-flex;align-items:center;gap:4px;font:700 12px var(--display);padding:3px 9px;border-radius:9px;background:var(--surface-2,#222a35)}
.coop-peerchip.yes{color:#34C759}.coop-peerchip.no{color:#E5423B}
.coop-prompt{font:900 30px var(--display);text-align:center;padding:0 16px}
.coop-sub{font-size:13px;color:var(--muted,#9aa3b0)}
.coop-field{width:100%;max-width:420px;text-align:center;font:800 20px var(--display);background:var(--surface,#161b24);border:1.5px solid var(--border,rgba(127,127,127,.3));border-radius:14px;color:var(--fg,#fff);padding:14px}
.coop-opts{display:flex;flex-direction:column;gap:9px;width:100%;max-width:420px}
.coop-opt{min-height:54px;border-radius:14px;border:1.5px solid var(--border,rgba(127,127,127,.25));background:var(--surface,#161b24);color:var(--fg,#fff);font:700 16px var(--display);cursor:pointer;padding:0 14px}
.coop-opt:active{transform:translateY(1px)}
.coop-opt.ok{background:#34C759;color:#fff;border-color:#34C759}
.coop-opt.bad{background:#E5423B;color:#fff;border-color:#E5423B}
.coop-stat-row{display:flex;gap:10px;justify-content:center}
.coop-stat{font:800 15px var(--display);padding:8px 14px;border-radius:12px;background:var(--surface-2,#222a35)}
.coop-stat.ok{color:#34C759}.coop-stat.no{color:#E5423B}
`);

  /* публичное API */
  window.Coop = { open: openEntry, available };

  /* кнопка на главном экране «Учить» (видна всем) */
  try {
    if (typeof HOOK === 'object' && HOOK && Array.isArray(HOOK.home)) {
      HOOK.home.push(() => {
        // показываем, только если есть облако (иначе совместный режим не заработает)
        if (inClaude()) return '';
        return `<section class="coop-entry"><button class="coop-entry-b" data-act="coop-open">
          <span class="coop-entry-ic">${twoUsersSVG(26)}</span>
          <span class="coop-entry-tx"><b>Учимся вдвоём</b><small>совместная тренировка по коду</small></span>
          <span class="coop-entry-go">${_icon('next', 18)}</span>
        </button></section>`;
      });
    }
    if (typeof ACT === 'object' && ACT) {
      ACT['coop-open'] = () => { _snd('tap'); openEntry(); };
    }
  } catch (e) { /* интеграция необязательна */ }

  addStyle(`
.coop-entry{margin-top:10px}
.coop-entry-b{display:flex;align-items:center;gap:12px;width:100%;padding:13px 14px;border-radius:16px;border:0;cursor:pointer;color:#fff;text-align:left;background:linear-gradient(135deg,#6a5cff,#2E6BE6);box-shadow:0 6px 16px rgba(46,107,230,.3)}
.coop-entry-b:active{transform:translateY(2px)}
.coop-entry-ic{flex:none;width:42px;height:42px;border-radius:12px;display:grid;place-items:center;background:rgba(255,255,255,.2)}
.coop-entry-tx{flex:1}.coop-entry-tx b{display:block;font:800 16px var(--display)}.coop-entry-tx small{font-size:12px;opacity:.9}
.coop-entry-go{opacity:.9}
`);
})();

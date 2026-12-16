(() => {
  'use strict';
  /* =====================================================================
     Облако через Firebase (для версии на GitHub Pages).
     Вход через Google → прогресс хранится в Firestore: users/{uid}/data/{profile|w_<язык>}
     и синхронизируется между устройствами. Логику слияния берём из Cloud (app.js).
     Без firebase-config.js или в версии по ссылке Claude модуль ничего не делает.
     Ещё: сводка игрока для админки (users/{uid}), входящие подарки и приколы
     (users/{uid}/inbox — обрабатывает admin.js через window.LexInbox) и API для
     админки window.LexFB. Админы — window.LEXIFY_ADMINS в firebase-config.js.
     ===================================================================== */

  /* просим браузер не удалять данные приложения при нехватке места */
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { /* не страшно */ }

  /* скрипты Firebase подключены с defer — запускаемся, когда они догрузятся */
  const start = () => {
  const cfg = window.FIREBASE_CONFIG, fb = window.firebase;
  const inClaude = !!(window.claude && typeof window.claude.use === 'function');
  if (!cfg || !cfg.apiKey || !fb || inClaude) return;

  let auth, db, user = null, unsub = null, unsubIn = null, busy = false;
  try { fb.initializeApp(cfg); auth = fb.auth(); db = fb.firestore(); } catch (e) { return; }

  function attach(u) {
    if (unsub) { try { unsub(); } catch (e) { /* уже */ } unsub = null; }
    if (unsubIn) { try { unsubIn(); } catch (e) { /* уже */ } unsubIn = null; }
    user = u || null;
    if (!user && window.LexLive) window.LexLive.attach(null);
    if (!user) { Cloud.col = null; Cloud.ready = false; Cloud.status = 'off'; Cloud.dirty.clear(); syncUI(); refresh(); return; }
    const col = db.collection('users').doc(user.uid).collection('data');
    Cloud.col = col; Cloud.ready = false; Cloud.status = 'wait'; syncUI();
    unsub = col.onSnapshot(s => { Cloud.onSnap(s); refresh(); if (Cloud.ready) summarySoon(); }, () => { Cloud.status = 'err'; Cloud.ready = false; syncUI(); });
    /* входящие: подарки, сообщения и приколы от админа */
    unsubIn = db.collection('users').doc(user.uid).collection('inbox').onSnapshot(s => {
      for (const ch of s.docChanges()) {
        if (ch.type !== 'added' || !window.LexInbox) continue;
        const ref = ch.doc.ref;
        window.LexInbox.receive(ch.doc.id, ch.doc.data() || {}, () => ref.delete().catch(() => { /* удалим в следующий раз */ }));
      }
    }, () => { /* нет доступа к inbox — правила старые, подарков просто не будет */ });
    if (window.LexLive) window.LexLive.attach(user.uid);
    setTimeout(grantAdminItems, 2500);
    refresh();
  }
  /* админу — все админские вещи в гардероб */
  function grantAdminItems() {
    if (!isAdmin() || typeof ITEMS === 'undefined' || !S || !S.inv) return;
    let n = 0;
    for (const it of ITEMS) if (it.admin && !S.inv[it.id]) { if (typeof invAdd === 'function') { invAdd(it.id); n++; } }
    if (n) { mark('p'); if (typeof toast === 'function') toast(`${icon('star', 18)}<span>Админские вещи в гардеробе · ${n}</span>`, 2800); }
  }

  /* ---------- сводка игрока для админки: users/{uid}, не чаще раза в 30 с ---------- */
  let sumAt = 0, sumTimer = 0;
  function summary() {
    let total = 0, known = 0;
    for (const l of allLangs()) for (const w of words(l.id).list) { total++; if (w.b >= 4) known++; }
    const lv = levelInfo();
    return {
      name: (user.displayName || user.email || 'Игрок').slice(0, 60), photo: user.photoURL || '',
      level: lv.L, title: lv.title, coins: Math.round(S.coins || 0), xp: Math.round(S.xp || 0),
      streak: S.streak.n || 0, best: Math.max(S.streak.best || 0, S.streak.n || 0), words: total, known,
      mainLang: S.mainLang || '', cefr: S.level || '', lastSeen: Date.now(), pranks: S.set.pranks !== false, watch: S.set.watch !== false,
    };
  }
  async function writeSummary() {
    clearTimeout(sumTimer); sumTimer = 0;
    if (!user || !S) return;
    sumAt = Date.now();
    try { await db.collection('users').doc(user.uid).set(summary(), { merge: true }); } catch (e) { /* не страшно — попробуем позже */ }
  }
  function summarySoon() {
    if (!user || sumTimer) return;
    sumTimer = setTimeout(writeSummary, Math.max(1500, 30000 - (Date.now() - sumAt)));
  }
  const flush0 = Cloud.flush.bind(Cloud);
  Cloud.flush = async function () { const r = await flush0(); if (user) summarySoon(); return r; };
  setInterval(() => { if (user && !document.hidden) summarySoon(); }, 60000);

  const isAdmin = () => !!(user && Array.isArray(window.LEXIFY_ADMINS) && window.LEXIFY_ADMINS.includes(user.uid));
  window.LexFB = {
    uid: () => (user ? user.uid : null),
    name: () => (user ? user.displayName || user.email || 'Админ' : 'Админ'),
    isAdmin,
    async players() {
      const s = await db.collection('users').orderBy('lastSeen', 'desc').limit(500).get();
      return s.docs.map(d => Object.assign({ uid: d.id }, d.data()));
    },
    /* «Смотреть экран»: users/{uid}/live/{req|screen|cmd} */
    liveSet: (uid, name, data) => db.collection('users').doc(uid).collection('live').doc(name).set(data),
    liveSub: (uid, name, cb) => db.collection('users').doc(uid).collection('live').doc(name).onSnapshot(d => cb(d.exists ? d.data() : null), () => cb(null)),
    async send(uids, msg) {
      const list = Array.isArray(uids) ? uids : [uids];
      for (let i = 0; i < list.length; i += 400) {
        const b = db.batch();
        for (const id of list.slice(i, i + 400)) b.set(db.collection('users').doc(id).collection('inbox').doc(), msg);
        await b.commit();
      }
    },
  };
  const copyText = t => {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(t);
    const ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } finally { ta.remove(); }
    return Promise.resolve();
  };
  const refresh = () => { if (typeof UI !== 'undefined' && UI.tab === 'stats' && !UI.lang && typeof renderStats === 'function') renderStats(); };
  auth.onAuthStateChanged(attach);
  auth.getRedirectResult().catch(() => { /* вход не через перенаправление */ });

  /* ---------- вход через Google Identity Services (надёжно в установленном PWA, где popup/redirect теряют сессию) ---------- */
  const GCID = window.LEXIFY_GOOGLE_CLIENT_ID || '';
  let gisInit = false, gisBad = false;
  function loadGIS(cb) {
    const have = () => window.google && window.google.accounts && window.google.accounts.id;
    if (have()) return cb(true);
    if (gisBad) return cb(false);
    if (!document.getElementById('gis-sdk')) {
      const s = document.createElement('script'); s.id = 'gis-sdk'; s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.defer = true;
      s.onerror = () => { gisBad = true; };
      document.head.appendChild(s);
    }
    let n = 0; const t = setInterval(() => { if (have()) { clearInterval(t); cb(true); } else if (++n > 40 || gisBad) { clearInterval(t); cb(false); } }, 150);
  }
  function initGIS(cb) {
    if (!GCID) return cb(false);
    loadGIS(ok => {
      if (!ok) return cb(false);
      if (!gisInit) {
        try {
          google.accounts.id.initialize({
            client_id: GCID, auto_select: false,
            callback: async resp => {
              if (!resp || !resp.credential || busy) return;
              busy = true;
              try { await auth.signInWithCredential(fb.auth.GoogleAuthProvider.credential(resp.credential)); toast(`${icon('cloud', 18)}<span>Вход выполнен — синхронизирую прогресс</span>`, 2600); }
              catch (e) { toast('Не получилось войти: ' + esc((e && e.code) || 'нет связи')); }
              busy = false;
            },
          });
          gisInit = true;
        } catch (e) { return cb(false); }
      }
      cb(true);
    });
  }
  function mountGIS() {
    const box = document.getElementById('gsi-btn'); if (!box || user || box.dataset.on) return;
    box.dataset.on = '1';
    initGIS(ok => {
      const b = document.getElementById('gsi-btn'); if (!b) return;
      if (!ok) { delete b.dataset.on; return; }
      try {
        google.accounts.id.renderButton(b, { type: 'standard', theme: 'filled_blue', size: 'large', shape: 'pill', text: 'signin_with', logo_alignment: 'center', width: Math.min(300, Math.max(220, b.clientWidth || 280)) });
        b.classList.add('ready');
      } catch (e) { delete b.dataset.on; b.classList.remove('ready'); }
    });
  }
  if (typeof MutationObserver !== 'undefined') {
    let moQ = false;
    const mo = new MutationObserver(() => { if (moQ) return; moQ = true; requestAnimationFrame(() => { moQ = false; const b = document.getElementById('gsi-btn'); if (b && !b.classList.contains('ready') && !user) mountGIS(); }); });
    try { mo.observe(document.documentElement, { childList: true, subtree: true }); } catch (e) { /* ок */ }
  }
  addCSS('.gsi-wrap{display:flex;flex-direction:column;align-items:center;gap:10px;padding:4px 0}.gsi-btn{display:flex;justify-content:center;min-height:0;color-scheme:light}.gsi-btn:empty{display:none}.gsi-fallback{opacity:.75}');

  /* строка в «Прогресс → Данные» */
  window.acctRow = () => {
    if (user) {
      const name = user.displayName || user.email || 'аккаунт Google';
      return `<div class="row"><span class="row-ic green">${icon('cloud', 19)}</span><div class="row-main"><div class="row-title">${esc(name)}</div><div class="row-sub">Прогресс сохраняется в облаке и есть на всех устройствах с этим входом</div></div><button class="btn btn-soft btn-sm" data-act="fb-out">Выйти</button></div>`
        + `<div class="row"><div class="row-main"><div class="row-sub">Твой UID: <code class="fb-uid">${esc(user.uid)}</code></div></div><button class="btn btn-soft btn-sm" data-act="fb-uid">Скопировать</button></div>`
        + (isAdmin() && ACT['adm-open'] ? `<button class="row" data-act="adm-open"><span class="row-ic" style="background:var(--purple-soft);color:var(--purple-ink)">${icon('star', 19)}</span><span class="row-main"><span class="row-title">Админка</span><span class="row-sub" style="display:block">Игроки, подарки и приколы</span></span></button>` : '');
    }
    return `<div class="gsi-wrap"><div id="gsi-btn" class="gsi-btn" aria-label="Войти через Google"></div><button class="row gsi-fallback" data-act="fb-in"><span class="row-ic">${icon('cloud', 19)}</span><span class="row-main"><span class="row-title">Войти через Google</span><span class="row-sub" style="display:block">Прогресс будет в облаке: не пропадёт и откроется на любом телефоне</span></span></button></div>`;
  };

  addCSS('.fb-uid{font:12px ui-monospace,SFMono-Regular,Menlo,monospace;word-break:break-all;user-select:all;color:var(--fg)}');
  Object.assign(ACT, {
    'fb-uid': () => { if (!user) return; copyText(user.uid).then(() => toast(`${icon('copy', 18)}<span>UID скопирован</span>`), () => toast('Не получилось скопировать — выдели UID вручную')); },
    'fb-in': async () => {
      if (busy) return; busy = true;
      const prov = new fb.auth.GoogleAuthProvider();
      prov.setCustomParameters({ prompt: 'select_account' });   // всегда даём выбрать аккаунт
      try { await auth.signInWithPopup(prov); toast(`${icon('cloud', 18)}<span>Вход выполнен — синхронизирую прогресс</span>`, 2600); }
      catch (e) {
        const code = (e && e.code) || '';
        if (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment') { try { await auth.signInWithRedirect(prov); } catch (e2) { toast('Не получилось войти. Попробуй открыть сайт в Chrome'); } }
        else if (code !== 'auth/popup-closed-by-user' && code !== 'auth/cancelled-popup-request') toast('Не получилось войти: ' + esc(code || 'нет связи'));
      }
      busy = false;
    },
    'fb-out': () => confirmSheet('Выйти из аккаунта?', 'Прогресс останется и на этом устройстве, и в облаке. Войдёшь снова — всё подтянется.', 'Выйти', async () => {
      try { await Cloud.flush(); } catch (e) { /* что успели */ }
      try { if (window.google && window.google.accounts && window.google.accounts.id) google.accounts.id.disableAutoSelect(); } catch (e) { /* нет GIS */ }
      try { await auth.signOut(); } catch (e) { /* уже */ }
      toast('Вы вышли из аккаунта');
    }),
  });
  refresh();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

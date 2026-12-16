(() => {
  'use strict';
  /* =====================================================================
     Облако через Firebase (для версии на GitHub Pages).
     Вход через Google → прогресс хранится в Firestore: users/{uid}/data/{profile|w_<язык>}
     и синхронизируется между устройствами. Логику слияния берём из Cloud (app.js).
     Без firebase-config.js или в версии по ссылке Claude модуль ничего не делает.
     ===================================================================== */

  /* просим браузер не удалять данные приложения при нехватке места */
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { /* не страшно */ }

  /* скрипты Firebase подключены с defer — запускаемся, когда они догрузятся */
  const start = () => {
  const cfg = window.FIREBASE_CONFIG, fb = window.firebase;
  const inClaude = !!(window.claude && typeof window.claude.use === 'function');
  if (!cfg || !cfg.apiKey || !fb || inClaude) return;

  let auth, db, user = null, unsub = null, busy = false;
  try { fb.initializeApp(cfg); auth = fb.auth(); db = fb.firestore(); } catch (e) { return; }

  function attach(u) {
    if (unsub) { try { unsub(); } catch (e) { /* уже */ } unsub = null; }
    user = u || null;
    if (!user) { Cloud.col = null; Cloud.ready = false; Cloud.status = 'off'; Cloud.dirty.clear(); syncUI(); refresh(); return; }
    const col = db.collection('users').doc(user.uid).collection('data');
    Cloud.col = col; Cloud.ready = false; Cloud.status = 'wait'; syncUI();
    unsub = col.onSnapshot(s => { Cloud.onSnap(s); refresh(); }, () => { Cloud.status = 'err'; Cloud.ready = false; syncUI(); });
    refresh();
  }
  const refresh = () => { if (typeof UI !== 'undefined' && UI.tab === 'stats' && !UI.lang && typeof renderStats === 'function') renderStats(); };
  auth.onAuthStateChanged(attach);
  auth.getRedirectResult().catch(() => { /* вход не через перенаправление */ });

  /* строка в «Прогресс → Данные» */
  window.acctRow = () => {
    if (user) {
      const name = user.displayName || user.email || 'аккаунт Google';
      return `<div class="row"><span class="row-ic green">${icon('cloud', 19)}</span><div class="row-main"><div class="row-title">${esc(name)}</div><div class="row-sub">Прогресс сохраняется в облаке и есть на всех устройствах с этим входом</div></div><button class="btn btn-soft btn-sm" data-act="fb-out">Выйти</button></div>`;
    }
    return `<button class="row" data-act="fb-in"><span class="row-ic">${icon('cloud', 19)}</span><span class="row-main"><span class="row-title">Войти через Google</span><span class="row-sub" style="display:block">Прогресс будет в облаке: не пропадёт и откроется на любом телефоне</span></span></button>`;
  };

  Object.assign(ACT, {
    'fb-in': async () => {
      if (busy) return; busy = true;
      const prov = new fb.auth.GoogleAuthProvider();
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
      try { await auth.signOut(); } catch (e) { /* уже */ }
      toast('Вы вышли из аккаунта');
    }),
  });
  refresh();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

(() => {
  'use strict';
  /* =====================================================================
     Админка и «подарки/приколы».
     • Входящие (users/{uid}/inbox) приходят из fbsync.js в window.LexInbox.receive:
       coins | item | chest | msg — через эпичный экран, prank — временные безвредные шутки.
     • Админка — полноэкранная панель со списком игроков (window.LexFB из fbsync.js).
     • Отладка без Firebase: в консоли ADMIN_MOCK() — фейковые игроки, всё сразу применяется к себе.
     ===================================================================== */

  const RM = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const PRANK_GAP = 12000; /* пауза между приколами (тест 12 с; для релиза можно 120000) */
  let MOCK = false;

  const PRANKS = [
    { id: 'flip', name: 'Вверх ногами', text: 'Экран переворачивается на 15 секунд' },
    { id: 'gravity', name: 'Гравитация', text: 'Блоки падают вниз и разлетаются, через 4 с собираются' },
    { id: 'flee', name: 'Убегающие кнопки', text: '20 секунд кнопки отпрыгивают от пальца' },
    { id: 'mirror', name: 'Сломанный язык', text: '30 секунд весь текст задом наперёд' },
    { id: 'drain', name: 'Слив монет', text: '30 секунд баланс «утекает», потом возвращается. Монеты не тратятся' },
    { id: 'ban', name: 'Бан за читерство', text: 'Красный экран блокировки с таймером, через 10 с — «прощён»' },
  ];
  const PRANK = Object.fromEntries(PRANKS.map(p => [p.id, p]));
  const pranksOn = () => true; /* приколы нельзя отключить — всегда включены */

  /* ---------- стили ---------- */
  addCSS(`
.adm{position:fixed;inset:0;z-index:50;background:var(--bg);color:var(--fg);display:flex;flex-direction:column;animation:adm-in .32s var(--ease)}
.adm-top{padding:calc(env(safe-area-inset-top,0px) + 12px) var(--gr) 10px var(--gl);display:flex;flex-direction:column;gap:10px;border-bottom:1px solid var(--sep);background:var(--bg)}
.adm-bar{display:flex;align-items:center;gap:10px}.adm-bar h1{font:800 26px var(--display);flex:1;margin:0}
.adm-bar .sub{font-size:13px;color:var(--fg-2)}
.adm-list{flex:1;overflow-y:auto;padding:12px var(--gr) calc(env(safe-area-inset-bottom,0px) + 24px) var(--gl);-webkit-overflow-scrolling:touch}
.adm-mock{font-size:12px;font-weight:700;color:var(--orange-ink);background:var(--orange-soft);border-radius:8px;padding:3px 8px}
.adm-av{width:44px;height:44px;border-radius:50%;flex:none;display:grid;place-items:center;font:800 16px var(--display);color:#fff;overflow:hidden;position:relative}
.adm-av img{width:100%;height:100%;object-fit:cover}
.adm-av.big{width:64px;height:64px;font-size:22px}
.adm-on{position:absolute;right:1px;bottom:1px;width:11px;height:11px;border-radius:50%;background:var(--green);box-shadow:0 0 0 2px var(--surface)}
.adm-meta{display:flex;flex-wrap:wrap;gap:4px 10px;font-size:12.5px;color:var(--fg-2);margin-top:3px}
.adm-meta span{display:inline-flex;align-items:center;gap:3px}.adm-meta .coin{width:13px;height:13px}
.adm-empty{text-align:center;color:var(--fg-2);padding:40px 10px;font-size:15px}
.adm-sec{display:flex;flex-direction:column;gap:8px}.adm-sec h3{font-size:13px;font-weight:600;text-transform:uppercase;letter-spacing:.04em;color:var(--fg-2);margin:0 4px}
.adm-chips{display:flex;gap:8px;flex-wrap:wrap}
.adm-chips .btn{flex:1}
.adm-chest{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.adm-chest button{background:var(--sheet-surface);border-radius:16px;padding:8px 4px;display:flex;flex-direction:column;align-items:center;gap:4px;font-size:11.5px;font-weight:600;color:var(--fg);transition:transform .18s var(--spring)}
.adm-chest button:active,.adm-pr:active{transform:scale(.96)}
.adm-chest svg{width:48px;height:42px}
.adm-pranks{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.adm-pr{background:var(--sheet-surface);border-radius:16px;padding:10px 12px;text-align:left;display:flex;flex-direction:column;gap:3px;transition:transform .18s var(--spring);color:var(--fg)}
.adm-pr b{font-size:14.5px}.adm-pr small{font-size:12px;color:var(--fg-2);line-height:1.25}
.adm-pr[disabled]{opacity:.45}
.adm-items{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;max-height:52vh;overflow-y:auto;padding:2px}
.adm-items .it{background:var(--sheet-surface)}
.adm-items .it-name{font-size:12px;font-weight:600;line-height:1.2}
.adm-note{font-size:13px;color:var(--fg-2);margin:0 4px}
.adm-tx{min-height:72px!important}
/* приколы */
#app.adm-flip{transform:rotate(180deg);transition:transform 1.2s var(--ease)}
#app.adm-unflip{transition:transform 1.2s var(--ease)}
.adm-stop{position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + var(--tabh) + 14px);transform:translateX(-50%);z-index:86;background:var(--surface);color:var(--fg);box-shadow:var(--float-shadow);border-radius:20px;padding:6px 6px 6px 14px;display:flex;align-items:center;gap:10px;font-size:13.5px;font-weight:600;white-space:nowrap;animation:adm-pop .3s var(--spring)}
.adm-stop button{background:var(--accent);color:var(--on-accent);border-radius:14px;padding:6px 12px;font-size:13px;font-weight:700}
.adm-grav{animation:adm-grav 3.9s cubic-bezier(.45,.05,.55,.95) both;animation-delay:var(--dl,0s)}
@keyframes adm-grav{0%{transform:none}28%{transform:translateY(var(--dy)) rotate(calc(var(--rot) * .25));animation-timing-function:ease-out}36%{transform:translateY(calc(var(--dy) - 46px)) rotate(calc(var(--rot) * .4));animation-timing-function:ease-in}44%{transform:translateY(var(--dy)) rotate(calc(var(--rot) * .5))}60%,74%{transform:translate(var(--dx),calc(var(--dy) - 24px)) rotate(var(--rot))}100%{transform:none}}
.adm-fl{transition:transform .28s var(--spring)!important}
[data-coins].adm-leak b{color:var(--red-ink)}
[data-coins].adm-leak{box-shadow:0 0 0 2px var(--red-soft)}
.adm-ban{position:fixed;inset:0;z-index:86;background:linear-gradient(170deg,#8E1010,#4A0606);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:24px;text-align:center;animation:adm-fade .35s ease both;cursor:pointer}
.adm-ban .ic{width:64px;height:64px;opacity:.95}
.adm-ban h2{font:800 28px var(--display);margin:0;line-height:1.15}
.adm-ban p{margin:0;font-size:16px;opacity:.85;max-width:300px}
.adm-ban .tm{font:800 44px ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.04em;background:rgba(0,0,0,.25);border-radius:16px;padding:8px 18px;font-variant-numeric:tabular-nums}
.adm-ban small{font-size:13px;opacity:.6}
.adm-ban.ok{background:linear-gradient(170deg,#1E7A3A,#0C3D1C);transition:background .6s}
.adm-ban.out,.adm-stop.out{animation:adm-fade-out .35s ease forwards}
@keyframes adm-in{from{opacity:0;transform:translateY(24px)}}
@keyframes adm-pop{from{opacity:0;transform:translateX(-50%) scale(.85)}}
@keyframes adm-fade{from{opacity:0}}
@keyframes adm-fade-out{to{opacity:0}}
@media (prefers-reduced-motion: reduce){
  .adm{animation:none}
  #app.adm-flip,#app.adm-unflip{transition:none}
  .adm-grav{animation:adm-grav-rm 3.9s ease both}
  .adm-fl{transition:none!important}
  .adm-stop{animation:none}
}
@keyframes adm-grav-rm{0%,100%{transform:none;opacity:1}30%,70%{transform:translateY(10px);opacity:.6}}
`);

  /* ---------- общие помощники ---------- */
  const isBusy = () => (typeof T !== 'undefined' && T.on) || !!document.querySelector('.pro-rv, .celebrate, .adm-ban')
    || $$('#sheets .scrim').some(s => !s.classList.contains('adm-sh')) || document.hidden;
  const ago = t => {
    const m = Math.floor((Date.now() - (t || 0)) / 60000);
    if (!t) return 'давно';
    if (m < 2) return 'сейчас в игре';
    if (m < 60) return 'был ' + m + ' мин назад';
    const h = Math.floor(m / 60);
    if (h < 24) return 'был ' + h + ' ч назад';
    const d = Math.floor(h / 24);
    return 'был ' + d + ' ' + plural(d, 'день', 'дня', 'дней') + ' назад';
  };
  const hue = s => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) % 360; return h; };
  const initials = n => String(n || '?').trim().split(/\s+/).slice(0, 2).map(w => (w.match(/[\p{L}\p{N}]/u) || [''])[0]).join('').toUpperCase() || '?';
  const avatar = (p, big) => `<span class="adm-av${big ? ' big' : ''}" style="background:hsl(${hue(p.uid || p.name)} 55% 48%)">${p.photo ? `<img src="${esc(p.photo)}" alt="" referrerpolicy="no-referrer" loading="lazy" onerror="this.remove()">` : ''}${p.photo ? '' : esc(initials(p.name))}${Date.now() - (p.lastSeen || 0) < 120000 ? '<i class="adm-on"></i>' : ''}</span>`;
  const langName = id => { const l = (typeof LANGS !== 'undefined' && LANGS.find(x => x.id === id)) || (S && S.langs.find(x => x.id === id)); return l ? l.name : (id ? String(id).toUpperCase() : ''); };
  const setPill = n => $$('[data-coins] b').forEach(b => { b.textContent = nf(Math.max(0, n)); });
  const restorePill = () => { $$('[data-coins]').forEach(p => p.classList.remove('adm-leak')); setPill(S.coins); };
  const admSheet = (html, o) => { const sh = sheet(html, o); sh.classList.add('adm-sh'); return sh; };

  /* ---------- звук (умеренная громкость) ---------- */
  const ac = () => { if (!S || !S.set.sound) return null; Snd.unlock(); return Snd.ctx || null; };
  function drip() {
    const c = ac(); if (!c) return;
    try {
      const t = c.currentTime, o = c.createOscillator(), g = c.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(1300 + Math.random() * 300, t); o.frequency.exponentialRampToValueAtTime(420, t + 0.13);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.06, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
      o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + 0.2);
    } catch (e) { /* без звука */ }
  }
  function siren() {
    const c = ac(); if (!c) return;
    try {
      const t = c.currentTime, o = c.createOscillator(), g = c.createGain();
      o.type = 'triangle';
      for (let i = 0; i < 3; i++) { o.frequency.setValueAtTime(660, t + i * 0.5); o.frequency.linearRampToValueAtTime(880, t + i * 0.5 + 0.25); o.frequency.linearRampToValueAtTime(660, t + i * 0.5 + 0.5); }
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.07, t + 0.05); g.gain.setValueAtTime(0.07, t + 1.4); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.55);
      o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + 1.6);
    } catch (e) { /* без звука */ }
  }

  /* =====================================================================
     ВХОДЯЩИЕ
     ===================================================================== */
  const seen = new Set();
  const doneIds = () => { const d = LS.get('adm.done'); return Array.isArray(d) ? d : []; };
  const markDone = id => { const d = doneIds().filter(x => x !== id); d.push(id); LS.set('adm.done', d.slice(-150)); };
  const prankQ = [];
  let prankNow = null;

  function receive(id, m, del) {
    if (!id || seen.has(id)) return;
    seen.add(id);
    const finish = () => { markDone(id); try { del(); } catch (e) { /* уже */ } };
    if (doneIds().includes(id)) { finish(); return; }
    m = m || {};
    const type = String(m.type || ''), from = String(m.from || 'Админ').slice(0, 40), text = String(m.text || '').slice(0, 300);
    if (type === 'prank') {
      if (!PRANK[m.value] || !pranksOn()) { finish(); return; }
      prankQ.push({ id, kind: m.value, from, text, finish });
      return;
    }
    const gift = giftScreen(type, m.value, from, text, m);
    if (!gift) { finish(); return; }
    const done = () => { gift.apply(); mark('p'); finish(); if (!(typeof T !== 'undefined' && T.on)) render(); };
    if (window.epicScreen) window.epicScreen(Object.assign({}, gift.screen, { onDone: done }));
    else { done(); toast(`${icon('gift', 18)}<span>${esc(gift.screen.l2)}</span>`, 3000); }
  }

  function giftScreen(type, value, from, text, m) {
    const extra = text ? [[icon('edit', 20), text]] : [];
    const fromIt = [icon('star', 20), 'От: ' + from];
    /* маскот админа, если он его прислал (иначе — свой) */
    const adminChar = m && m.fromChar && typeof CHAR_ART !== 'undefined' && CHAR_ART[m.fromChar] ? m.fromChar : S.team[0];
    const adminFit = m && m.fromChar && m.fromOutfit && typeof m.fromOutfit === 'object' ? m.fromOutfit : (m && m.fromChar ? {} : S.outfits[S.team[0]] || {});
    const adminDance = (m && typeof m.fromDance === 'string' && /^[\w-]{1,24}$/.test(m.fromDance)) ? m.fromDance : (S.dance || 'sway');
    const mascotHTML = `<span class="cel-actor actor dance-${adminDance}">${charSVG(adminChar, adminFit, { mood: 'happy' })}</span>`;
    if (type === 'coins') {
      const n = Math.round(+value);
      if (!(n > 0) || n > 1000000) return null;
      return { apply: () => { addCoins(n); Snd.play('coin'); }, screen: { l1: 'Вам выдано', l2: nf(n) + ' ' + plural(n, 'монета', 'монеты', 'монет'), sub: 'Подарок от админа', hue: 'gold', art: `<span class="adm-coin-art">${COIN}</span>`, items: [[COIN, '+' + nf(n) + ' на баланс'], fromIt].concat(extra), button: 'Забрать' } };
    }
    if (type === 'item') {
      const it = typeof ITEM !== 'undefined' && ITEM[value];
      if (!it) return null;
      return { apply: () => invAdd(it.id, 1), screen: { l1: 'Вам выдано', l2: it.name, sub: (RARITY[it.rar] || {}).name || 'Подарок от админа', hue: 'purple', art: itemThumb(it.id), items: [[icon('shirt', 20), 'Вещь уже в инвентаре'], fromIt].concat(extra), button: 'Забрать' } };
    }
    if (type === 'chest') {
      const t = typeof CHEST_TIERS !== 'undefined' && CHEST_TIERS.find(x => x.id === value);
      if (!t) return null;
      return { apply: () => giveChest(t.id, 1), screen: { l1: 'Вам выдано', l2: t.name, sub: 'Подарок от админа', hue: 'gold', art: chestSVG(t.id, false, 'adm-chest-art'), items: [[icon('gift', 20), 'Сундук ждёт на главной'], fromIt].concat(extra), button: 'Забрать' } };
    }
    if (type === 'exam') {
      const LVS = ['A1', 'A2', 'B1', 'B2', 'C1'];
      const lv = String((m && m.lv) || value || '').toUpperCase().slice(0, 2);
      const lang = String((m && m.lang) || '').slice(0, 4);
      const li = LVS.indexOf(lv);
      if (li < 0 || !lang || !langById(lang)) return null;
      const lname = typeof langName === 'function' ? langName(lang) : lang;
      return {
        apply: () => {
          S.ext.course = (S.ext.course && typeof S.ext.course === 'object') ? S.ext.course : {};
          S.ext.course.exam = (S.ext.course.exam && typeof S.ext.course.exam === 'object') ? S.ext.course.exam : {};
          for (let i = 0; i <= li; i++) {
            const k = lang + LVS[i], r = (S.ext.course.exam[k] && typeof S.ext.course.exam[k] === 'object') ? S.ext.course.exam[k] : (S.ext.course.exam[k] = {});
            if (!r.ok) r.ok = Date.now();
            r.b = Math.max(+r.b || 0, 100); r.n = (r.n || 0) + 1;
          }
          if (lang !== S.mainLang) { S.mainLang = S.mainLang || lang; }
          Snd.play('win');
        },
        screen: { l1: 'Уровень засчитан', l2: lv + ' · ' + lname, sub: 'Решение админа', hue: 'blue', art: `<span class="adm-coin-art">${icon('star', 92)}</span>`, items: [[icon('star', 20), 'Экзамен ' + lv + ' отмечен сданным'], [icon('target', 20), 'Лёгкие слова больше не будут мешать'], fromIt].concat(extra), button: 'Принять' } };
    }
    if (type === 'msg') {
      if (!text) return null;
      return { apply: () => {}, screen: { l1: 'Сообщение', l2: from, sub: text, hue: 'blue', art: mascotHTML, items: [[icon('star', 20), 'Сообщение от админа']], button: 'Понятно' } };
    }
    return null;
  }
  addCSS('.epic .adm-coin-art .coin{width:120px;height:120px}.epic .adm-chest-art{width:140px;height:122px}');

  /* очередь приколов: по одному, не чаще раза в 2 минуты, только когда игрок свободен */
  setInterval(() => {
    if (!prankQ.length || prankNow) return;
    if (!pranksOn()) { while (prankQ.length) prankQ.shift().finish(); return; }
    if (isBusy()) return;
    const last = +LS.get('adm.lastPrank') || 0;
    if (!MOCK && Date.now() - last < PRANK_GAP) return;
    const p = prankQ.shift();
    LS.set('adm.lastPrank', Date.now());
    p.finish();
    runPrank(p.kind, p.from);
  }, 1000);

  window.LexInbox = { receive };

  /* =====================================================================
     ПРИКОЛЫ — всё временное и само откатывается
     ===================================================================== */
  function runPrank(kind, from) {
    const fn = PRANK_FN[kind];
    if (!fn) return;
    let ended = false, chip = null;
    const cleanups = [];
    const end = () => {
      if (ended) return; ended = true;
      cleanups.splice(0).reverse().forEach(f => { try { f(); } catch (e) { /* дальше */ } });
      if (chip) { chip.classList.add('out'); const c = chip; setTimeout(() => c.remove(), 360); }
      prankNow = null;
    };
    const ctx = {
      from,
      on: f => cleanups.push(f),
      after: (ms, f) => { const t = setTimeout(() => { if (!ended) f(); }, ms); cleanups.push(() => clearTimeout(t)); },
      every: (ms, f) => { const t = setInterval(() => { if (!ended) f(); }, ms); cleanups.push(() => clearInterval(t)); },
      end,
      chip(label) {
        chip = document.createElement('div');
        chip.className = 'adm-stop';
        chip.innerHTML = `<span>${esc(label || 'Прикол от админа')}</span><button type="button">Вернуть</button>`;
        chip.querySelector('button').addEventListener('click', e => { e.stopPropagation(); end(); });
        document.body.appendChild(chip);
      },
    };
    prankNow = { kind, end };
    try { fn(ctx); } catch (e) { end(); }
  }

  const PRANK_FN = {
    flip(x) {
      const app = $('#app');
      app.classList.remove('adm-unflip'); app.classList.add('adm-flip');
      x.chip('Мир перевернулся · ' + x.from);
      x.on(() => { app.classList.remove('adm-flip'); app.classList.add('adm-unflip'); setTimeout(() => app.classList.remove('adm-unflip'), 1300); });
      x.after(15000, () => { x.end(); toast(`${icon('sparkle', 18)}<span>Привет от админа</span>`); });
    },

    gravity(x) {
      const H = window.innerHeight;
      const els = $$('.screen:not([hidden]) .col > *').concat($$('#tabbar')).filter(el => { const r = el.getBoundingClientRect(); return r.height > 0 && r.top < H && r.bottom > 0; }).slice(0, 16);
      if (!els.length) { x.end(); return; }
      Snd.play('hit');
      els.forEach((el, i) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--dy', Math.max(0, H - r.bottom - 4 + Math.random() * 8) + 'px');
        el.style.setProperty('--dx', Math.round((Math.random() - 0.5) * 220) + 'px');
        el.style.setProperty('--rot', Math.round((Math.random() - 0.5) * 50) + 'deg');
        el.style.setProperty('--dl', (i * 0.04).toFixed(2) + 's');
        el.classList.add('adm-grav');
      });
      x.after(900, () => vib([20, 30, 20]));
      x.on(() => els.forEach(el => { el.classList.remove('adm-grav'); ['--dy', '--dx', '--rot', '--dl'].forEach(k => el.style.removeProperty(k)); }));
      x.after(4700, () => { x.end(); toast(`${icon('sparkle', 18)}<span>Всё собралось обратно. Привет от админа</span>`); });
    },

    flee(x) {
      const moved = new Map();
      const sel = '#app button, #app .row, #app [data-act]';
      const nudge = (el, dx, dy) => {
        const o = moved.get(el) || { x: 0, y: 0, prev: el.style.transform };
        o.x = clamp(o.x + dx, -140, 140); o.y = clamp(o.y + dy, -140, 140);
        moved.set(el, o);
        el.classList.add('adm-fl');
        el.style.transform = `translate(${o.x}px, ${o.y}px)`;
      };
      const near = e => {
        if (e.pointerType !== 'mouse') return;
        for (const el of $$(sel)) {
          if (el.closest('.adm-stop')) continue;
          const r = el.getBoundingClientRect();
          if (!r.width || r.width > window.innerWidth * 0.8) continue;
          const cx = r.left + r.width / 2, cy = r.top + r.height / 2, dx = cx - e.clientX, dy = cy - e.clientY, d = Math.hypot(dx, dy);
          if (d < 70) { const k = 60 / Math.max(d, 10); nudge(el, dx * k, dy * k); }
        }
      };
      const tap = e => {
        if (e.pointerType === 'mouse') return;
        const el = e.target.closest && e.target.closest(sel);
        if (!el || el.closest('.adm-stop')) return;
        const a = Math.random() * Math.PI * 2, d = 80 + Math.random() * 60;
        nudge(el, Math.cos(a) * d, Math.sin(a) * d);
        vib(8);
      };
      document.addEventListener('pointermove', near, true);
      document.addEventListener('pointerdown', tap, true);
      x.chip('Кнопки убегают · ' + x.from);
      x.on(() => {
        document.removeEventListener('pointermove', near, true);
        document.removeEventListener('pointerdown', tap, true);
        moved.forEach((o, el) => { el.style.transform = o.prev || ''; setTimeout(() => el.classList.remove('adm-fl'), 320); });
      });
      x.after(20000, () => { x.end(); toast(`${icon('sparkle', 18)}<span>Кнопки устали бегать. Привет от админа</span>`); });
    },

    mirror(x) {
      const app = $('#app'), orig = new Map();
      let busy = false;
      const rev = s => Array.from(s).reverse().join('');
      const walk = root => {
        if (root.nodeType === 3) { flipNode(root); return; }
        if (root.nodeType !== 1) return;
        const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => {
          const p = n.parentElement;
          if (!p || /^(SCRIPT|STYLE|TEXTAREA|INPUT)$/.test(p.tagName) || p.closest('svg, .adm-stop, .adm') || !n.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
          return NodeFilter.FILTER_ACCEPT;
        } });
        const list = []; while (tw.nextNode()) list.push(tw.currentNode);
        list.forEach(flipNode);
      };
      const flipNode = n => {
        if (orig.has(n) || !n.nodeValue.trim()) return;
        const p = n.parentElement;
        if (!p || p.closest('svg, .adm-stop, .adm, textarea')) return;
        orig.set(n, n.nodeValue); n.nodeValue = rev(n.nodeValue);
      };
      busy = true; walk(app); busy = false;
      const mo = new MutationObserver(ms => { if (busy) return; busy = true; for (const m of ms) m.addedNodes.forEach(walk); busy = false; });
      mo.observe(app, { childList: true, subtree: true });
      x.chip('Язык сломался · ' + x.from);
      x.on(() => { mo.disconnect(); orig.forEach((v, n) => { if (n.isConnected && n.nodeValue === rev(v)) n.nodeValue = v; }); orig.clear(); });
      x.after(30000, () => { x.end(); toast(`${icon('sparkle', 18)}<span>Язык починен. Привет от админа</span>`); });
    },

    drain(x) {
      const start = S.coins, T0 = Date.now(), DUR = 27000;
      let shown = start;
      const tick = () => {
        const k = clamp((Date.now() - T0) / DUR, 0, 1);
        shown = Math.round(start * (1 - k));
        $$('[data-coins]').forEach(p => p.classList.add('adm-leak'));
        setPill(shown);
      };
      tick();
      x.every(120, tick);
      x.every(420, () => { if (shown > 0) drip(); });
      x.chip('Монеты утекают · ' + x.from);
      const back = () => {
        const from = shown, t0 = Date.now();
        $$('[data-coins]').forEach(p => p.classList.remove('adm-leak'));
        const step = () => {
          const k = clamp((Date.now() - t0) / 1400, 0, 1), e = 1 - Math.pow(1 - k, 3);
          setPill(from + (S.coins - from) * e);
          if (k < 1) requestAnimationFrame(step); else restorePill();
        };
        requestAnimationFrame(step);
      };
      x.on(back);
      x.after(30000, () => { x.end(); Snd.play('coin'); toast(`${COIN}<span>Шутка: все монеты на месте. Привет от админа</span>`, 3000); });
    },

    ban(x) {
      const ov = document.createElement('div');
      ov.className = 'adm-ban'; ov.setAttribute('role', 'alertdialog'); ov.setAttribute('aria-label', 'Аккаунт заблокирован');
      ov.innerHTML = `${icon('lock', 64)}<h2>Аккаунт заблокирован</h2><p>Обнаружена накрутка монет. Доступ к игре закрыт.</p><div class="tm">23:59:59</div><small>Обжалованию не подлежит</small>`;
      document.body.appendChild(ov);
      siren(); vib([60, 80, 60]);
      let left = 24 * 3600 - 1;
      const tm = ov.querySelector('.tm');
      x.every(1000, () => { left--; tm.textContent = [Math.floor(left / 3600), Math.floor(left / 60) % 60, left % 60].map(pad2).join(':'); });
      const forgive = () => {
        if (ov.classList.contains('ok')) return;
        ov.classList.add('ok');
        ov.innerHTML = `${icon('check', 64)}<h2>Ладно, прощён</h2><p>Это была шутка. Ничего не заблокировано, всё на месте.</p><small>Привет от ${esc(x.from)}</small>`;
        Snd.play('win');
        x.after(2600, x.end);
      };
      const t0 = Date.now();
      ov.addEventListener('click', () => { if (Date.now() - t0 < 800) return; if (ov.classList.contains('ok')) x.end(); else forgive(); });
      x.on(() => { ov.classList.add('out'); setTimeout(() => ov.remove(), 360); });
      x.after(10000, forgive);
    },
  };


  /* =====================================================================
     «СМОТРЕТЬ ЭКРАН»: трансляция игрока (users/{uid}/live/screen) и
     управление кликами (live/cmd). Запрос — live/req { on, admin, t }.
     ===================================================================== */
  const LIVE_LIMIT = 400000, REQ_FRESH = 120000;
  const watchOn = () => !!S && S.set.watch !== false;
  /* в тестовом режиме — шина в памяти вместо Firestore */
  const BUS = { docs: {}, subs: {} };
  const busSet = (name, data) => { BUS.docs[name] = data; (BUS.subs[name] || []).slice().forEach(f => setTimeout(() => f(data), 30)); return Promise.resolve(); };
  const busSub = (name, cb) => { (BUS.subs[name] = BUS.subs[name] || []).push(cb); if (BUS.docs[name]) setTimeout(() => cb(BUS.docs[name]), 30); return () => { BUS.subs[name] = (BUS.subs[name] || []).filter(f => f !== cb); }; };
  const lset = (uidv, name, data) => (MOCK ? busSet(name, data) : window.LexFB.liveSet(uidv, name, data));
  const lsub = (uidv, name, cb) => (MOCK ? busSub(name, cb) : window.LexFB.liveSub(uidv, name, cb));

  addCSS(`
.adm-eyes{position:fixed;top:calc(env(safe-area-inset-top,0px) + 8px);left:50%;transform:translateX(-50%);z-index:95;display:flex;align-items:center;gap:10px;background:#111113;color:#fff;border-radius:14px;padding:8px 14px 8px 10px;box-shadow:0 8px 28px rgba(0,0,0,.32),0 0 0 1px rgba(255,255,255,.08) inset;max-width:calc(100% - 32px);animation:adm-eyes-in .45s var(--ease) both;pointer-events:none}
.adm-eyes.out{animation:adm-eyes-out .3s ease forwards}
.adm-eyes svg{width:34px;height:20px;flex:none}
.adm-eyes b{display:block;font-size:13.5px;font-weight:700;line-height:1.2;white-space:nowrap}
.adm-eyes small{display:block;font-size:11.5px;color:rgba(255,255,255,.62);line-height:1.2;white-space:nowrap}
.adm-eyes .pp{animation:adm-look 3.2s ease-in-out infinite}
.adm-eyes .lid{transform-box:fill-box;transform-origin:center;animation:adm-blink 4.2s ease-in-out infinite}
@keyframes adm-look{0%,12%{transform:translateX(0)}25%,40%{transform:translateX(-2.6px)}55%,70%{transform:translateX(2.6px)}85%,100%{transform:translateX(0)}}
@keyframes adm-blink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.08)}}
@keyframes adm-eyes-in{from{opacity:0;transform:translate(-50%,-24px) scale(.96)}}
@keyframes adm-eyes-out{to{opacity:0;transform:translate(-50%,-16px) scale(.96)}}
.adm-live{position:fixed;inset:0;z-index:70;background:var(--bg);color:var(--fg);display:flex;flex-direction:column;animation:adm-in .3s var(--ease)}
.adm-live-top{padding:calc(env(safe-area-inset-top,0px) + 12px) var(--gr) 10px var(--gl);display:flex;align-items:center;gap:10px;border-bottom:1px solid var(--sep)}
.adm-live-top .nm{flex:1;min-width:0}.adm-live-top b{display:block;font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.adm-air{font-size:12.5px;font-weight:700;color:var(--red-ink)}.adm-air.wait{color:var(--fg-2)}
.adm-air i{display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--red);margin-right:5px;vertical-align:1px}
.adm-air.wait i{background:var(--fg-3)}
.adm-live-body{flex:1;min-height:0;display:flex;align-items:flex-start;justify-content:center;padding:12px;overflow:hidden}
.adm-frame{position:relative;border-radius:22px;overflow:hidden;box-shadow:var(--float-shadow);background:var(--bg);flex:none;touch-action:none}
.adm-copy{position:absolute;left:0;top:0;transform-origin:0 0;overflow:hidden;background:var(--bg);transform:scale(var(--k,1))}
.adm-copy *,.adm-copy *::before,.adm-copy *::after{animation:none!important;transition:none!important}
.adm-copy [data-act]{cursor:pointer}
.adm-ink{position:fixed;inset:0;width:100%;height:100%;z-index:96;pointer-events:none}
.adm-ink-l{position:absolute;inset:0;width:100%;height:100%;z-index:5;pointer-events:none}
.adm-ink path,.adm-ink-l path{fill:none;stroke:#FF6A00;stroke-opacity:.78;stroke-width:4px;stroke-linecap:round;stroke-linejoin:round;vector-effect:non-scaling-stroke;transition:opacity .6s ease}
.adm-ink path.fade,.adm-ink-l path.fade{opacity:0}
.adm-frame.draw{cursor:crosshair}.adm-frame.draw .adm-copy [data-act]{cursor:crosshair}
.adm-draw[aria-pressed="true"]{background:#FF6A00;color:#fff}
.adm-live-wait{position:absolute;inset:0;display:grid;place-items:center;text-align:center;padding:20px;color:var(--fg-2);font-size:14px}
.adm-live-foot{padding:0 var(--gr) calc(env(safe-area-inset-bottom,0px) + 12px) var(--gl);font-size:12px;color:var(--fg-2);text-align:center}
@media (prefers-reduced-motion: reduce){.adm-eyes,.adm-eyes .pp,.adm-eyes .lid,.adm-live{animation:none}}
`);
  const EYES = `<svg viewBox="0 0 34 20" aria-hidden="true"><g class="lid"><ellipse cx="9" cy="10" rx="7.5" ry="8.5" fill="#fff"/><circle class="pp" cx="9" cy="11" r="3.6" fill="#111113"/></g><g class="lid"><ellipse cx="25" cy="10" rx="7.5" ry="8.5" fill="#fff"/><circle class="pp" cx="25" cy="11" r="3.6" fill="#111113"/></g></svg>`;

  /* маркер: SVG-слой, штрихи в долях 0..1, каждый гаснет через 3 с после завершения */
  function inkLayer(cls) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', cls); svg.setAttribute('viewBox', '0 0 1 1'); svg.setAttribute('preserveAspectRatio', 'none'); svg.setAttribute('aria-hidden', 'true');
    const map = new Map();
    const fade = (id, o) => {
      if (o.fading) return; o.fading = true; clearTimeout(o.stall);
      o.t1 = setTimeout(() => o.el.classList.add('fade'), 2400);
      o.t2 = setTimeout(() => { o.el.remove(); map.delete(id); }, 3000);
    };
    return {
      svg,
      put(st) {
        if (!st || !st.id || !Array.isArray(st.pts) || !st.pts.length) return;
        let o = map.get(st.id);
        if (!o) { o = { el: document.createElementNS('http://www.w3.org/2000/svg', 'path') }; svg.appendChild(o.el); map.set(st.id, o); }
        const pts = st.pts.filter(q => Array.isArray(q) && isFinite(q[0]) && isFinite(q[1])).slice(0, 2000);
        if (!pts.length) return;
        o.el.setAttribute('d', 'M' + pts.map(q => (+q[0]).toFixed(4) + ' ' + (+q[1]).toFixed(4)).join('L') + (pts.length === 1 ? 'l.0001 0' : ''));
        clearTimeout(o.stall);
        if (st.done) fade(st.id, o); else o.stall = setTimeout(() => fade(st.id, o), 4000);
      },
      clear() { map.forEach(o => { clearTimeout(o.t1); clearTimeout(o.t2); clearTimeout(o.stall); }); map.clear(); svg.remove(); },
    };
  }

  /* ---------- сторона игрока ---------- */
  const L = { me: null, unReq: null, unCmd: null, on: false, ctl: false, mo: null, deb: 0, lastHtml: '', lastAt: 0, pill: null, since: 0, lastCmd: 0, chk: 0, req: null, unDraw: null, ink: null, lastDraw: 0 };
  function liveAttach(me) {
    if (L.unReq) { try { L.unReq(); } catch (e) { /* уже */ } L.unReq = null; }
    liveStop();
    L.me = me;
    if (!me) return;
    L.unReq = lsub(me, 'req', r => { L.req = r; liveCheck(); });
  }
  function liveCheck() {
    const r = L.req;
    const ok = !!(r && r.on && watchOn() && (MOCK || Date.now() - (+r.t || 0) < REQ_FRESH));
    if (ok && !L.on) liveStart(r); else if (!ok && L.on) liveStop();
  }
  function liveStart(r) {
    L.on = true; L.ctl = false; L.since = Date.now(); L.lastHtml = ''; L.lastCmd = Date.now() - 1;
    L.pill = document.createElement('div');
    L.pill.className = 'adm-eyes'; L.pill.setAttribute('role', 'status');
    document.body.appendChild(L.pill); drawPill();
    L.mo = new MutationObserver(liveSoon);
    for (const id of ['screens', 'test', 'sheets', 'toasts', 'tabbar']) { const el = document.getElementById(id); if (el) L.mo.observe(el, { childList: true, subtree: true, attributes: true, characterData: true }); }
    document.addEventListener('scroll', liveSoon, true);
    window.addEventListener('resize', liveSoon);
    L.unCmd = lsub(L.me, 'cmd', onCmd);
    L.ink = inkLayer('adm-ink'); document.body.appendChild(L.ink.svg); L.lastDraw = Date.now() - 1;
    L.unDraw = lsub(L.me, 'draw', d => {
      if (!L.on || !d || !(+d.t > L.lastDraw) || !Array.isArray(d.strokes)) return;
      L.lastDraw = +d.t;
      if (!L.ctl) { L.ctl = true; drawPill(); }
      d.strokes.forEach(st => {
        let pts = st.pts;
        if (!pts && Array.isArray(st.flat)) { pts = []; for (let i = 0; i + 1 < st.flat.length; i += 2) pts.push([st.flat[i], st.flat[i + 1]]); }
        L.ink.put({ id: st.id, pts, done: st.done });
      });
    });
    L.chk = setInterval(liveCheck, 10000);
    livePush();
  }
  function liveStop() {
    if (!L.on) return;
    L.on = false;
    if (L.mo) { L.mo.disconnect(); L.mo = null; }
    document.removeEventListener('scroll', liveSoon, true);
    window.removeEventListener('resize', liveSoon);
    if (L.unCmd) { try { L.unCmd(); } catch (e) { /* уже */ } L.unCmd = null; }
    if (L.unDraw) { try { L.unDraw(); } catch (e) { /* уже */ } L.unDraw = null; }
    if (L.ink) { L.ink.clear(); L.ink = null; }
    clearTimeout(L.deb); L.deb = 0; clearInterval(L.chk);
    if (L.pill) { const p = L.pill; L.pill = null; p.classList.add('out'); setTimeout(() => p.remove(), 320); }
  }
  function drawPill() {
    if (!L.pill) return;
    L.pill.innerHTML = `${EYES}<span><b>За вами наблюдают${L.ctl ? '…' : ''}</b><small>Админ смотрит ваш экран${L.ctl ? ' и управляет' : ''}</small></span>`;
  }
  function liveSoon() {
    if (!L.on || L.deb) return;
    L.deb = setTimeout(() => { L.deb = 0; const wait = 1000 - (Date.now() - L.lastAt); if (wait > 0) L.deb = setTimeout(() => { L.deb = 0; livePush(); }, wait); else livePush(); }, 700);
  }
  const testOn = () => typeof T !== 'undefined' && T.on && !$('#test').hidden;
  const activeScreen = () => (testOn() ? $('#test') : $('#screens .screen:not([hidden])'));
  const topSheet = () => $$('#sheets .scrim').filter(s => !s.classList.contains('adm-sh') && !s._closing).pop() || null;
  function shrink(html) {
    if (html.length <= LIVE_LIMIT) return html;
    const tpl = document.createElement('template'); tpl.innerHTML = html;
    tpl.content.querySelectorAll('.grid2 .it-art, .grid3 .it-art, .case-inside .peek, .it-art, .peek, .prize-art, .wish-art').forEach(e => { e.innerHTML = ''; });
    let out = tpl.innerHTML;
    if (out.length <= LIVE_LIMIT) return out;
    tpl.content.querySelectorAll('svg').forEach(sv => { if (sv.outerHTML.length > 1500) { const v = sv.getAttribute('viewBox'); sv.innerHTML = `<rect width="100%" height="100%" rx="12" fill="rgba(128,128,128,.18)"/>`; if (v) sv.setAttribute('viewBox', v); } });
    out = tpl.innerHTML;
    return out.length <= LIVE_LIMIT ? out : '<div class="screen"><p class="adm-empty">Экран слишком большой для трансляции</p></div>';
  }
  function capture() {
    const scr = activeScreen(), sh = topSheet(), tst = $('#toasts'), tab = $('#tabbar');
    const parts = [];
    if (scr) { const c = scr.cloneNode(true); c.classList.remove('enter', 'push'); c.removeAttribute('hidden'); parts.push(c.outerHTML); }
    if (tab && !testOn()) parts.push(tab.outerHTML);
    if (sh) parts.push(sh.outerHTML.replace(/ class="scrim[^"]*"/, ' class="scrim"'));
    if (tst && tst.children.length) parts.push(tst.outerHTML);
    return { html: shrink(parts.join('')), scroll: scr && !testOn() ? Math.round(scr.scrollTop) : 0 };
  }
  function livePush() {
    if (!L.on) return;
    const c = capture();
    const key = c.html + '|' + c.scroll + '|' + window.innerWidth + 'x' + window.innerHeight;
    if (key === L.lastHtml) return;
    L.lastHtml = key; L.lastAt = Date.now();
    lset(L.me, 'screen', { html: c.html, w: window.innerWidth, h: window.innerHeight, scroll: c.scroll, t: Date.now() }).catch(() => { L.lastHtml = ''; });
  }
  function onCmd(c) {
    if (!L.on || !c || !(+c.t > L.lastCmd)) return;
    L.lastCmd = +c.t;
    if (!L.ctl) { L.ctl = true; drawPill(); }
    if (c.type === 'scroll') { const scr = !testOn() && $('#screens .screen:not([hidden])'); if (scr) scr.scrollTop = Math.max(0, +c.y || 0); return; }
    if (c.type !== 'click') return;
    const data = c.data || (c.act ? { act: c.act, id: c.id, kind: c.kind, i: c.i, n: c.n } : null);
    if (!data || !data.act) return;
    const roots = [topSheet(), activeScreen(), testOn() ? null : $('#tabbar')].filter(Boolean);
    const keys = Object.keys(data).filter(k => data[k] != null && data[k] !== '');
    for (const r of roots) {
      const el = $$('[data-act="' + CSS.escape(String(data.act)) + '"]', r).find(e => keys.every(k => e.dataset[k] === String(data[k])));
      if (el) { el.click(); liveSoon(); return; }
    }
  }
  window.LexLive = { attach: liveAttach };

  /* ---------- сторона админа: просмотр ---------- */
  function openViewer(p) {
    const target = MOCK ? 'me' : p.uid;
    const v = document.createElement('div');
    v.className = 'adm-live'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-modal', 'true'); v.setAttribute('aria-label', 'Экран игрока');
    v.innerHTML = `<div class="adm-live-top">${avatar(p)}<div class="nm"><b>${esc(p.name || 'Игрок')}</b><span class="adm-air wait" data-air><i></i>Подключаюсь…</span></div><button class="btn btn-soft btn-sm adm-draw" data-lv-draw aria-pressed="false">${icon('edit', 16)}Рисовать</button><button class="btn btn-soft btn-sm" data-lv-close>Закрыть</button></div>
<div class="adm-live-body" data-body><div class="adm-frame" data-frame style="width:300px;height:520px"><div class="adm-copy" data-copy></div><div class="adm-live-wait" data-wait>Жду экран игрока…</div></div></div>
<p class="adm-live-foot" data-foot>Нажимай на кнопки в копии — они нажмутся у игрока. Свайп или колесо — прокрутка.</p>`;
    document.body.appendChild(v);
    const frame = v.querySelector('[data-frame]'), copy = v.querySelector('[data-copy]'), air = v.querySelector('[data-air]'), wait = v.querySelector('[data-wait]'), body = v.querySelector('[data-body]');
    let last = null, k = 1, closed = false, gotAt = 0;
    const req = () => lset(target, 'req', { on: true, admin: adminName(), t: Date.now() }).catch(() => { air.textContent = 'Нет доступа к live — обнови правила Firestore'; });
    req();
    const reqT = setInterval(req, 45000);
    const fit = () => {
      if (!last) return;
      const bw = body.clientWidth - 24, bh = body.clientHeight - 24;
      k = Math.min(1, bw / last.w, bh / last.h);
      frame.style.width = Math.round(last.w * k) + 'px'; frame.style.height = Math.round(last.h * k) + 'px';
      copy.style.width = last.w + 'px'; copy.style.height = last.h + 'px'; copy.style.setProperty('--k', k);
    };
    const setScroll = y => { const sc = copy.querySelector('.screen'); if (sc) sc.scrollTop = y; };
    let prevHtml = '', localScrollAt = 0;
    const un = lsub(target, 'screen', d => {
      if (closed || !d || typeof d.html !== 'string') return;
      last = { w: +d.w || 390, h: +d.h || 800, scroll: +d.scroll || 0 };
      gotAt = Date.now();
      /* перерисовываем копию только когда разметка реально изменилась — иначе прокрутка дёргается */
      if (d.html !== prevHtml) { const keep = copy.querySelector('.screen'); const sv = keep ? keep.scrollTop : null; prevHtml = d.html; copy.innerHTML = d.html; fit(); if (sv != null && Date.now() - localScrollAt < 1500) setScroll(sv); else setScroll(last.scroll); }
      else if (Date.now() - localScrollAt > 1500) setScroll(last.scroll);
      wait.hidden = true;
      air.className = 'adm-air'; air.innerHTML = '<i></i>В эфире';
    });
    const stale = setInterval(() => {
      if (!gotAt) { if (Date.now() - startAt > 15000) wait.textContent = 'Игрок не отвечает: он не в сети или запретил смотреть экран'; return; }
      const s = Math.round((Date.now() - gotAt) / 1000);
      v.querySelector('[data-foot]').textContent = s > 3 ? `Экран не менялся ${s} с` : 'Нажимай на кнопки в копии — они нажмутся у игрока. Свайп или колесо — прокрутка.';
    }, 1000);
    const startAt = Date.now();
    window.addEventListener('resize', fit);
    const cmd = c => lset(target, 'cmd', Object.assign({ t: Date.now() }, c)).catch(() => {});
    /* маркер */
    let drawing = false, cur = null, sendT = 0, lastSend = 0;
    const ink = inkLayer('adm-ink-l'); frame.appendChild(ink.svg);
    const drawBtn = v.querySelector('[data-lv-draw]');
    drawBtn.addEventListener('click', e => { e.stopPropagation(); drawing = !drawing; drawBtn.setAttribute('aria-pressed', String(drawing)); frame.classList.toggle('draw', drawing); v.querySelector('[data-foot]').textContent = drawing ? 'Рисуй по экрану — игрок увидит маркер, штрих исчезнет через 3 с' : 'Нажимай на кнопки в копии — они нажмутся у игрока. Свайп или колесо — прокрутка.'; });
    const ptOf = e => { const r = frame.getBoundingClientRect(); return [clamp((e.clientX - r.left) / r.width, 0, 1), clamp((e.clientY - r.top) / r.height, 0, 1)]; };
    /* Firestore не принимает массив массивов — шлём точки одним плоским списком [x0,y0,x1,y1,…] */
    const sendDraw = () => { clearTimeout(sendT); sendT = 0; if (!cur) return; lastSend = Date.now(); const flat = []; cur.pts.forEach(q => { flat.push(+(+q[0]).toFixed(4), +(+q[1]).toFixed(4)); }); lset(target, 'draw', { strokes: [{ id: cur.id, flat, done: !!cur.done }], t: Date.now() }).catch(() => {}); };
    const drawSoon = () => { if (sendT) return; sendT = setTimeout(sendDraw, Math.max(0, 100 - (Date.now() - lastSend))); };
    frame.addEventListener('pointerdown', e => {
      if (!drawing) return;
      e.preventDefault(); e.stopPropagation();
      try { frame.setPointerCapture(e.pointerId); } catch (er) { /* без захвата */ }
      cur = { id: uid(), pts: [ptOf(e)], done: false };
      ink.put(cur); drawSoon();
    });
    frame.addEventListener('pointermove', e => {
      if (!drawing || !cur || cur.done) return;
      const q = ptOf(e), l = cur.pts[cur.pts.length - 1];
      if (Math.hypot((q[0] - l[0]) * frame.clientWidth, (q[1] - l[1]) * frame.clientHeight) < 2) return;
      if (cur.pts.length < 1500) cur.pts.push(q);
      ink.put(cur); drawSoon();
    });
    const endStroke = () => { if (!cur || cur.done) return; cur.done = true; ink.put(cur); sendDraw(); };
    frame.addEventListener('pointerup', endStroke); frame.addEventListener('pointercancel', endStroke);
    copy.addEventListener('click', e => {
      e.preventDefault(); e.stopPropagation();
      if (moved || drawing) return;
      const el = e.target.closest('[data-act]');
      if (!el || !copy.contains(el)) return;
      const data = {};
      for (const k in el.dataset) data[k] = el.dataset[k];
      cmd({ type: 'click', data });
      Snd.play('tap');
    });
    let sy = null, sy0 = 0, moved = false, sT = 0;
    const scrollTo = y => {
      const sc = copy.querySelector('.screen'); if (!sc) return;
      sc.scrollTop = Math.max(0, y);                 // мгновенно в копии
      if (last) last.scroll = sc.scrollTop;
      localScrollAt = Date.now();                     // не даём снимку перебить наш скролл
      clearTimeout(sT); sT = setTimeout(() => cmd({ type: 'scroll', y: Math.round(sc.scrollTop) }), 120);
    };
    frame.addEventListener('wheel', e => { e.preventDefault(); if (drawing) return; const sc = copy.querySelector('.screen'); if (sc) scrollTo(sc.scrollTop + e.deltaY / k); }, { passive: false });
    frame.addEventListener('pointerdown', e => { if (drawing || e.pointerType === 'mouse') return; const sc = copy.querySelector('.screen'); sy = e.clientY; sy0 = sc ? sc.scrollTop : 0; moved = false; });
    frame.addEventListener('pointermove', e => { if (sy == null) return; const dy = e.clientY - sy; if (Math.abs(dy) > 6) moved = true; if (moved) scrollTo(sy0 - dy / k); });
    const upP = () => { sy = null; setTimeout(() => { moved = false; }, 30); };
    frame.addEventListener('pointerup', upP); frame.addEventListener('pointercancel', upP);
    const close = () => {
      if (closed) return; closed = true;
      clearInterval(reqT); clearInterval(stale); window.removeEventListener('resize', fit); clearTimeout(sendT); ink.clear();
      try { un(); } catch (e) { /* уже */ }
      lset(target, 'req', { on: false, admin: adminName(), t: Date.now() }).catch(() => {});
      v.remove();
    };
    v.querySelector('[data-lv-close]').addEventListener('click', e => { e.stopPropagation(); close(); });
    v.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  }

  /* =====================================================================
     НАСТРОЙКА У ИГРОКА: «Приколы от админа»
     ===================================================================== */
  const renderStats0 = renderStats;
  renderStats = function () {
    if (S && S.set) S.set.pranks = true;
    if (S && S.set.watch === undefined) S.set.watch = true;
    renderStats0.apply(this, arguments);
  };

  /* =====================================================================
     АДМИНКА
     ===================================================================== */
  const A = { list: [], q: '', panel: null, loading: false, err: '' };
  const api = () => (MOCK ? MOCK_API : window.LexFB);
  const adminName = () => (api() ? api().name() : 'Админ');

  async function openPanel() {
    if (A.panel) A.panel.remove();
    const p = document.createElement('div');
    p.className = 'adm'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-modal', 'true'); p.setAttribute('aria-label', 'Админка');
    p.innerHTML = `<div class="adm-top"><div class="adm-bar"><h1>Админка</h1>${MOCK ? '<span class="adm-mock">тест</span>' : ''}<button class="btn btn-tint btn-sm" data-act="adm-all">Всем</button><button class="btn btn-soft btn-sm" data-act="adm-close">Готово</button></div>
<input class="field" type="search" placeholder="Поиск по имени, языку или UID" aria-label="Поиск игрока" data-adm-q autocomplete="off"><div class="adm-bar"><span class="sub" data-adm-count></span></div></div><div class="adm-list" data-adm-list></div>`;
    $('#app').appendChild(p);
    A.panel = p;
    const q = p.querySelector('[data-adm-q]');
    q.value = A.q;
    q.addEventListener('input', () => { A.q = q.value; drawList(); });
    A.loading = true; A.err = ''; drawList();
    try { A.list = (await api().players()).sort((a, b) => (b.lastSeen || 0) - (a.lastSeen || 0)); }
    catch (e) { A.err = (e && e.code === 'permission-denied') ? 'Нет доступа. Проверь, что твой UID есть в правилах Firestore (isAdmin).' : 'Не получилось загрузить игроков: ' + ((e && (e.code || e.message)) || 'нет связи'); }
    A.loading = false; drawList();
  }
  function closePanel() { if (!A.panel) return; const p = A.panel; A.panel = null; p.remove(); }

  function drawList() {
    const box = A.panel && A.panel.querySelector('[data-adm-list]');
    if (!box) return;
    const cnt = A.panel.querySelector('[data-adm-count]');
    if (A.loading) { box.innerHTML = '<p class="adm-empty">Загружаю игроков…</p>'; cnt.textContent = ''; return; }
    if (A.err) { box.innerHTML = `<p class="adm-empty">${esc(A.err)}</p>`; cnt.textContent = ''; return; }
    const q = norm(A.q);
    const list = A.list.filter(p => !q || norm([p.name, p.uid, langName(p.mainLang), p.title].join(' ')).includes(q));
    cnt.textContent = `${A.list.length} ${plural(A.list.length, 'игрок', 'игрока', 'игроков')}` + (q ? ` · найдено ${list.length}` : '') + ' · по последнему входу';
    box.innerHTML = list.length ? `<div class="group">${list.map(p => `<button class="row" data-act="adm-player" data-id="${esc(p.uid)}">${avatar(p)}<span class="row-main"><span class="row-title" style="display:block">${esc(p.name || 'Без имени')}</span><span class="adm-meta"><span>Ур. ${+p.level || 1} · ${esc(p.title || '')}</span><span>${COIN}${nf(+p.coins || 0)}</span><span>${icon('flame', 13)}${+p.streak || 0}</span><span>${wordsN(+p.words || 0)}</span>${p.mainLang ? `<span>${esc(langName(p.mainLang))}${p.cefr ? ' ' + esc(p.cefr) : ''}</span>` : ''}<span>${esc(ago(p.lastSeen))}</span></span></span></button>`).join('')}</div>`
      : `<p class="adm-empty">${q ? 'Никого не нашлось' : 'Пока нет игроков. Они появятся после первого входа через Google.'}</p>`;
  }

  /* карточка игрока или «Всем» */
  function playerSheet(p) {
    const all = !p;
    const head = all
      ? `<div class="center" style="display:flex;flex-direction:column;gap:4px"><h2 class="sheet-title">Всем игрокам</h2><p class="sheet-text">${A.list.length} ${plural(A.list.length, 'игрок', 'игрока', 'игроков')} получат то же самое</p></div>`
      : `<div style="display:flex;gap:14px;align-items:center">${avatar(p, true)}<div style="min-width:0"><h2 class="sheet-title" style="text-align:left">${esc(p.name || 'Без имени')}</h2><div class="adm-meta"><span>Ур. ${+p.level || 1} · ${esc(p.title || '')}</span><span>${COIN}${nf(+p.coins || 0)}</span><span>${icon('flame', 13)}${+p.streak || 0} (лучшая ${+p.best || 0})</span><span>${wordsN(+p.words || 0)}, знает ${+p.known || 0}</span>${p.mainLang ? `<span>${esc(langName(p.mainLang))}${p.cefr ? ' · ' + esc(p.cefr) : ''}</span>` : ''}<span>${esc(ago(p.lastSeen))}</span></div></div></div>`;
    const noPr = !all && p.pranks === false, noW = !all && p.watch === false;
    const exLangs = (typeof allLangs === 'function' ? allLangs() : (typeof LANGS !== 'undefined' ? LANGS : [])).filter(l => l && l.id);
    const exDefault = (p && p.mainLang) || (exLangs[0] && exLangs[0].id) || 'en';
    const exOpts = exLangs.map(l => `<option value="${esc(l.id)}"${l.id === exDefault ? ' selected' : ''}>${esc(l.name)}</option>`).join('');
    const sh = admSheet(`${head}
${all ? '' : `<button class="btn btn-tint" data-adm-watch${noW ? ' disabled' : ''}>${icon('target', 18)}${noW ? 'Смотреть экран · игрок запретил' : 'Смотреть экран'}</button>`}
<div class="adm-sec"><h3>Сообщение</h3><textarea class="field adm-tx" data-adm-text maxlength="300" placeholder="Текст — придёт отдельно или вместе с подарком"></textarea><button class="btn btn-soft" data-adm-send="msg">${icon('edit', 18)}Отправить сообщение</button></div>
<div class="adm-sec"><h3>Монеты</h3><div class="adm-chips">${[100, 500, 1000, 5000].map(n => `<button class="btn btn-soft btn-sm" data-adm-preset="${n}">${nf(n)}</button>`).join('')}</div><div style="display:flex;gap:8px"><input class="field" type="number" inputmode="numeric" min="1" max="1000000" value="500" data-adm-coins aria-label="Сколько монет"><button class="btn btn-gold" data-adm-send="coins" style="flex:none">${COIN}Выдать</button></div></div>
<div class="adm-sec"><h3>Вещь</h3><button class="btn btn-soft" data-adm-items>${icon('shirt', 18)}Выбрать и выдать вещь</button></div>
<div class="adm-sec"><h3>Сундук</h3><div class="adm-chest">${CHEST_TIERS.map(t => `<button data-adm-chest="${t.id}">${chestSVG(t.id)}<span>${esc(t.name.replace(' сундук', ''))}</span></button>`).join('')}</div></div>
<div class="adm-sec"><h3>Уровень / экзамены</h3><p class="adm-note">Отметить экзамен сданным — уровни ниже засчитаются тоже. Лёгкие слова перестанут мешать в тренировках.</p>${exOpts ? `<select class="field" data-adm-exlang aria-label="Язык">${exOpts}</select>` : ''}<div class="adm-chips">${['A1', 'A2', 'B1', 'B2', 'C1'].map(lv => `<button class="btn btn-soft btn-sm" data-adm-exam="${lv}">${lv}</button>`).join('')}</div></div>
<div class="adm-sec"><h3>Приколы</h3>${noPr ? '<p class="adm-note">Игрок выключил приколы — они не дойдут.</p>' : '<p class="adm-note">Временные и безобидные. У игрока не чаще раза в 2 минуты, остальные ждут в очереди.</p>'}<div class="adm-pranks">${PRANKS.map(r => `<button class="adm-pr" data-adm-prank="${r.id}"${noPr ? ' disabled' : ''}><b>${esc(r.name)}</b><small>${esc(r.text)}</small></button>`).join('')}</div></div>
<button class="btn btn-soft" data-act="close">Закрыть</button>`);
    const txt = () => sh.querySelector('[data-adm-text]').value.trim().slice(0, 300);
    const coinsIn = sh.querySelector('[data-adm-coins]');
    sh.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b || b.disabled) return;
      if (b.hasAttribute('data-adm-watch')) { closeSheet(sh); if (MOCK) { closePanel(); liveAttach('me'); } openViewer(p); return; }
      if (b.dataset.admPreset) { coinsIn.value = b.dataset.admPreset; Snd.play('tap'); return; }
      if (b.hasAttribute('data-adm-items')) { itemSheet(it => send(p, { type: 'item', value: it.id, text: txt() }, 'вещь «' + it.name + '»')); return; }
      if (b.dataset.admChest) { const t = CHEST_TIERS.find(x => x.id === b.dataset.admChest); send(p, { type: 'chest', value: t.id, text: txt() }, t.name.toLowerCase()); return; }
      if (b.dataset.admPrank) { send(p, { type: 'prank', value: b.dataset.admPrank, text: '' }, 'прикол «' + PRANK[b.dataset.admPrank].name + '»'); return; }
      if (b.dataset.admExam) { const lv = b.dataset.admExam, sel = sh.querySelector('[data-adm-exlang]'), lang = sel ? sel.value : exDefault; send(p, { type: 'exam', lang, lv, text: txt() }, 'уровень ' + lv + ' (' + langName(lang) + ')'); return; }
      const k = b.dataset.admSend;
      if (k === 'msg') { if (!txt()) { toast('Сначала напиши текст'); return; } send(p, { type: 'msg', value: '', text: txt() }, 'сообщение'); }
      if (k === 'coins') { const n = Math.round(+coinsIn.value); if (!(n > 0 && n <= 1000000)) { toast('Сумма от 1 до 1 000 000'); return; } send(p, { type: 'coins', value: n, text: txt() }, nf(n) + ' ' + plural(n, 'монету', 'монеты', 'монет')); }
    });
  }

  function itemSheet(cb) {
    const list = ITEMS.slice().sort((a, b) => RAR_N[b.rar] - RAR_N[a.rar] || a.name.localeCompare(b.name, 'ru'));
    const cats = [['all', 'Все']].concat(SLOTS.filter(s => list.some(i => i.slot === s.id)).map(s => [s.id, s.name]));
    let cat = 'all';
    const sh = admSheet(`<h2 class="sheet-title">Выдать вещь</h2><input class="field" type="search" placeholder="Поиск по названию" aria-label="Поиск вещи" data-adm-iq autocomplete="off"><div class="cats" data-adm-cats role="tablist">${cats.map(c => `<button class="cat" data-adm-cat="${c[0]}" aria-selected="${c[0] === 'all'}">${esc(c[1])}</button>`).join('')}</div><div class="adm-items" data-adm-grid></div><button class="btn btn-soft" data-act="close">Отмена</button>`);
    const grid = sh.querySelector('[data-adm-grid]'), q = sh.querySelector('[data-adm-iq]');
    sh.querySelector('[data-adm-cats]').addEventListener('click', e => { const b = e.target.closest('[data-adm-cat]'); if (!b) return; cat = b.dataset.admCat; $$('[data-adm-cat]', sh).forEach(x => x.setAttribute('aria-selected', String(x === b))); draw(); });
    const draw = () => {
      const s = norm(q.value);
      const f = list.filter(it => (cat === 'all' || it.slot === cat) && (!s || norm(it.name).includes(s) || norm((RARITY[it.rar] || {}).name).includes(s))).slice(0, 200);
      grid.innerHTML = f.length ? f.map(it => `<button class="it" data-adm-it="${esc(it.id)}" title="${esc((RARITY[it.rar] || {}).name || '')}"><i class="rar ${it.rar}"></i><span class="it-art">${itemThumb(it.id)}</span><span class="it-name">${esc(it.name)}</span></button>`).join('') : '<p class="adm-note" style="grid-column:1/-1">Ничего не нашлось</p>';
    };
    draw(); q.addEventListener('input', draw);
    grid.addEventListener('click', e => { const b = e.target.closest('[data-adm-it]'); if (!b) return; const it = ITEM[b.dataset.admIt]; if (!it) return; closeSheet(sh); cb(it); });
  }

  async function send(p, body, what) {
    const mascot = { fromChar: S.team[0], fromOutfit: S.outfits[S.team[0]] || {}, fromDance: S.dance || 'sway' };
    const msg = Object.assign({ from: adminName(), t: Date.now() }, mascot, body);
    const go = async () => {
      try {
        if (MOCK) {
          $$('#sheets .scrim').forEach(s => closeSheet(s));
          if (body.type === 'prank') closePanel();
          setTimeout(() => receive('mock' + uid(), msg, () => {}), 300);
          toast(`${icon('check', 18)}<span>Тест: ${esc(what)} — применяю к себе</span>`, 2200);
          return;
        }
        const uids = p ? [p.uid] : A.list.map(x => x.uid);
        if (!uids.length) { toast('Некому отправлять'); return; }
        await api().send(uids, msg);
        Snd.play('coin');
        toast(`${icon('check', 18)}<span>Отправлено: ${esc(what)}${p ? ' · ' + esc(p.name || '') : ' · всем (' + uids.length + ')'}</span>`, 2600);
      } catch (e) { toast('Не отправилось: ' + esc((e && (e.code || e.message)) || 'нет связи'), 3200); }
    };
    if (!p && !MOCK) confirmSheet('Отправить всем?', `${what[0].toUpperCase() + what.slice(1)} получат ${A.list.length} ${plural(A.list.length, 'игрок', 'игрока', 'игроков')}.`, 'Отправить всем', go);
    else go();
  }

  const toggle0 = ACT.toggle;
  ACT.toggle = (el, e) => { toggle0(el, e); if (el.dataset.key === 'watch') liveCheck(); };
  Object.assign(ACT, {
    'adm-open': () => { if (MOCK || (window.LexFB && window.LexFB.isAdmin())) openPanel(); },
    'adm-close': () => closePanel(),
    'adm-all': () => playerSheet(null),
    'adm-player': el => { const p = A.list.find(x => x.uid === el.dataset.id); if (p) playerSheet(p); },
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && A.panel && !$('#sheets .scrim')) closePanel(); });

  /* =====================================================================
     ОТЛАДКА: ADMIN_MOCK() в консоли
     ===================================================================== */
  const MOCK_NAMES = ['Аня Смирнова', 'Максим К.', 'Lena Weber', 'Дима', 'Sofia Rossi', 'Олег Петров', 'Катя', 'Иван Иванов', 'Marco', 'Полина', 'Тимур Б.', 'Юля'];
  const MOCK_API = {
    name: () => 'Админ (тест)',
    players: async () => {
      const now = Date.now(), langs = ['en', 'it', 'de', 'es', 'fr', ''], cefr = ['A1', 'A2', 'B1', 'B2', ''];
      const fake = MOCK_NAMES.map((n, i) => {
        const L = 1 + ((i * 7) % 24); let title = TITLES[0][1]; for (const t of TITLES) if (L >= t[0]) title = t[1];
        return { uid: 'mock' + (1000 + i * 37).toString(36) + 'Xy' + i, name: n, photo: '', level: L, title, coins: (i * 913) % 7000, xp: L * 300, streak: (i * 5) % 40, best: (i * 9) % 60, words: 20 + i * 47, known: 5 + i * 13, mainLang: langs[i % langs.length], cefr: cefr[i % cefr.length], lastSeen: now - [0.5, 3, 15, 50, 130, 400, 1500, 3000, 9000, 20000, 40000, 90000][i] * 60000, pranks: i !== 4 };
      });
      const lv = levelInfo();
      fake.unshift({ uid: 'me', name: 'Я (это устройство)', photo: '', level: lv.L, title: lv.title, coins: S.coins, xp: S.xp, streak: S.streak.n, best: S.streak.best, words: totals().slice(0, 3).reduce((a, b) => a + b, 0), known: totals()[2], mainLang: S.mainLang || '', cefr: S.level || '', lastSeen: Date.now(), pranks: pranksOn(), watch: watchOn() });
      return fake;
    },
    send: async () => {},
  };
  window.ADMIN_MOCK = () => {
    MOCK = true;
    if (typeof UI !== 'undefined' && UI.tab === 'stats' && !UI.lang) renderStats();
    openPanel();
    return 'Админка в тестовом режиме: действия применяются к этому устройству';
  };
})();

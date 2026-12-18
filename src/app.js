'use strict';
/* =====================================================================
   Lexify — логика: состояние, обучение, тест, магазин, синхронизация
   ===================================================================== */
const APP_VER = '1.0';

/* ---------- помощники ---------- */
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = n => Math.floor(Math.random() * n);
const pick = a => a[rnd(a.length)];
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
const uid = () => Math.random().toString(36).slice(2, 8) + (Date.now() % 46656).toString(36);
const pad2 = n => String(n).padStart(2, '0');
const DAY = 86400000;
const dayKey = d => { d = d || new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); };
const parseDay = k => { const p = String(k).split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); };
const dayDiff = (a, b) => Math.round((parseDay(b) - parseDay(a)) / DAY);
const plural = (n, one, few, many) => { const a = Math.abs(n) % 100, b = a % 10; if (a > 10 && a < 20) return many; if (b > 1 && b < 5) return few; if (b === 1) return one; return many; };
const nf = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const norm = s => String(s || '').trim().toLowerCase();
const wordsN = n => n + ' ' + plural(n, 'слово', 'слова', 'слов');
const daysN = n => n + ' ' + plural(n, 'день', 'дня', 'дней');
function seedRand(str) {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  return function () { h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
}
function inTime(ms) {
  if (ms <= 0) return 'сейчас';
  const m = Math.round(ms / 60000);
  if (m < 60) return 'через ' + Math.max(1, m) + ' мин';
  const h = Math.round(m / 60);
  if (h < 24) return 'через ' + h + ' ч';
  return 'через ' + Math.round(h / 24) + ' дн';
}

/* ---------- хранилище ---------- */
const LS = {
  get(k) { try { const v = localStorage.getItem('studiare.' + k); return v ? JSON.parse(v) : null; } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem('studiare.' + k, JSON.stringify(v)); return true; } catch (e) { return false; } },
  del(k) { try { localStorage.removeItem('studiare.' + k); } catch (e) { /* нет доступа — не страшно */ } },
};

/* ---------- состояние ---------- */
let S = null;            // профиль
const W = {};            // слова: id языка → {u, list}
let SYNC = {};           // отметки синхронизации этого устройства
let AWAY = 0;            // сколько дней не заходили
const UI = { tab: 'home', lang: null, cat: 'chars', boardAll: false, line: '', shopLine: '', shopMode: 'shop', invSlot: 'all', up: [], upMode: 'rand', upTarget: null };

/* Точки подключения модулей (src/feat/*.js регистрируются до запуска) */
const HOOK = {
  home: [],      // () => html — блоки на главной после «Сундука/Розыска»
  lang: [],      // (langId) => html — блоки на экране языка после кнопок теста
  finish: [],    // (mode) => void — после любой завершённой сессии (cards, blitz, gram, boss)
  streak: [],    // (days) => void — когда серия выросла
  again: {},     // mode → () => void — кнопка «Ещё» на экране результатов
  flame: null,   // (days, size) => html — огонёк серии (по умолчанию простая иконка)
  stage: [],     // (o) => html — слои на сцене между фоном и персонажами (o — опции stageHTML)
  langBottom: [], // (langId) => html — блоки в самом низу экрана языка
  line: null,    // (kind, ctx) => string|null — реплика персонажа с характером; null — взять обычную
  homeLine: null, // () => string|null — фраза на главной
};
function coachOnly(kind, ctx) { try { return (HOOK.line && HOOK.line(kind, ctx || {})) || null; } catch (e) { return null; } }
function line(kind, ctx) { try { const t = HOOK.line && HOOK.line(kind, ctx || {}); if (t) return t; } catch (e) { /* обычная фраза */ } return pick(PHRASES[kind] || PHRASES.right); }
function addCSS(css) { try { const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); } catch (e) { /* без стилей */ } }

/* интервалы повторения по «коробкам»: 0 — не знаю, 1–3 — учу, 4+ — знаю */
const IV = [0, 4 * 3600000, DAY, 3 * DAY, 7 * DAY, 16 * DAY, 35 * DAY, 90 * DAY];
const st = w => (w.b <= 0 ? 0 : w.b < 4 ? 1 : 2);
const CHEST_NEED = 30;
const START_COINS = 100;
const DAY_LIMIT_MIN = 120; /* сколько минут в день можно заниматься в тестах */
const studyMin = () => Math.floor(((S.days[dayKey()] || {}).ms || 0) / 60000);
const overLimit = () => studyMin() >= DAY_LIMIT_MIN;
const STREAK_NEED = 10;

function defProfile() {
  return {
    v: 1, u: 0, coins: START_COINS, xp: 0,
    chars: ['mochi'], inv: {}, scenes: ['meadow'], team: ['mochi'], sel: 'mochi', outfits: {}, scene: 'meadow', names: {},
    dances: ['sway'], dance: 'sway', skins: ['plain'], skin: 'plain', fxs: ['basic'], fx: 'basic', chests: { wood: 0, silver: 0, gold: 0, legend: 0 }, ext: {},
    streak: { n: 0, last: '', best: 0, freeze: 0, lost: 0, frozen: 0 },
    days: {}, daily: null,
    chest: { p: 0, ready: 0 },
    stats: { cards: 0, right: 0, wrong: 0, bestCombo: 0, sessions: 0, caught: 0, proofs: 0, blitzBest: 0, added: 0, chests: 0, earned: 0, spent: 0, owl: 0, bosses: 0, cases: 0, upgrades: 0, sold: 0 },
    ach: {}, wish: null, wanted: null,
    set: { sound: true, haptic: true, dir: 'fwd', size: 15, goal: 50, proof: true, speak: false, reveal: true },
    langs: [], lastLang: null, intro: false, lastSeen: 0,
  };
}
function mergeProfile(p) {
  const d = defProfile();
  if (!p || typeof p !== 'object') return d;
  const out = Object.assign({}, d, p);
  for (const k of ['streak', 'chest', 'stats', 'set', 'chests']) out[k] = Object.assign({}, d[k], p[k] || {});
  for (const k of ['chars', 'scenes', 'team', 'langs', 'dances', 'skins', 'fxs']) if (!Array.isArray(out[k])) out[k] = d[k].slice();
  for (const k of ['outfits', 'days', 'ach', 'inv', 'names', 'ext']) if (!out[k] || typeof out[k] !== 'object' || Array.isArray(out[k])) out[k] = {};
  if (Array.isArray(p.items)) { for (const id of p.items) if (!out.inv[id]) out.inv[id] = 1; }
  delete out.items;
  if (out.chest && out.chest.ready > 0) { out.chests.wood = (out.chests.wood || 0) + out.chest.ready; out.chest = Object.assign({}, out.chest, { ready: 0 }); }
  if (!out.dances.includes('sway')) out.dances.unshift('sway');
  if (!out.skins.includes('plain')) out.skins.unshift('plain');
  if (!out.fxs.includes('basic')) out.fxs.unshift('basic');
  if (!out.dances.includes(out.dance)) out.dance = 'sway';
  if (!out.skins.includes(out.skin)) out.skin = 'plain';
  if (!out.fxs.includes(out.fx)) out.fx = 'basic';
  if (!out.chars.includes('mochi')) out.chars.unshift('mochi');
  if (!out.scenes.includes('meadow')) out.scenes.unshift('meadow');
  out.team = out.team.filter(id => out.chars.includes(id) && CHAR_ART[id]).slice(0, 3);
  if (!out.team.length) out.team = ['mochi'];
  if (!out.team.includes(out.sel)) out.sel = out.team[0];
  if (!out.scenes.includes(out.scene)) out.scene = 'meadow';
  return out;
}
const allLangs = () => LANGS.concat(S.langs);
const langById = id => allLangs().find(l => l.id === id);
function words(id) { if (!W[id]) W[id] = LS.get('w.' + id) || { u: 0, list: [] }; if (!Array.isArray(W[id].list)) W[id].list = []; return W[id]; }
const findWord = (lang, id) => words(lang).list.find(w => w.i === id);
const charName = id => (S && S.names && S.names[id]) || (CHAR_LIST.find(c => c.id === id) || CHAR_LIST[0]).name;
const outfit = id => S.outfits[id] || (S.outfits[id] = {});
const newWord = (w, t, n, more) => { const o = { i: uid(), w, t, n: n || '', b: 0, d: 0, s: 0, r: 0, x: 0, k: 0, h: 0, c: Date.now(), l: 0 }; if (more) { if (more.e) o.e = String(more.e).slice(0, 180); if (more.et) o.et = String(more.et).slice(0, 180); if (more.p) o.p = String(more.p).slice(0, 40); } return o; };
/* уровень слова и уровень игрока: A1..C1 → 1..5, 0 = без уровня */
const LV_ORDER = ['A1', 'A2', 'B1', 'B2', 'C1'];
const lvIndex = lv => LV_ORDER.indexOf(String(lv || '').toUpperCase().slice(0, 2)) + 1;
function userLevel(lang) {
  let best = 0;
  const ex = S.ext && S.ext.course && S.ext.course.exam;
  if (ex) for (let i = 0; i < LV_ORDER.length; i++) { const r = ex[lang + LV_ORDER[i]]; if (r && r.ok) best = Math.max(best, i + 1); }
  if (lang === S.mainLang && S.level) best = Math.max(best, lvIndex(S.level));
  return best;
}

function counts(id) {
  const now = Date.now(); const c = [0, 0, 0, 0];
  for (const w of words(id).list) { c[st(w)]++; if (w.d <= now) c[3]++; }
  return c;
}
function totals() {
  const t = [0, 0, 0, 0];
  for (const l of allLangs()) { const c = counts(l.id); for (let i = 0; i < 4; i++) t[i] += c[i]; }
  return t;
}

/* сохранение: локально сразу, в облако — с задержкой */
const dirtyLocal = new Set();
let persistTimer = 0;
function mark(part, touch) {
  if (touch !== false) {
    const now = Date.now();
    if (part === 'p') S.u = now; else words(part).u = now;
    Cloud.mark(part === 'p' ? 'profile' : 'w_' + part);
  }
  dirtyLocal.add(part);
  if (!persistTimer) persistTimer = setTimeout(flushLocal, 150);
}
function flushLocal() {
  clearTimeout(persistTimer); persistTimer = 0;
  for (const p of dirtyLocal) { if (p === 'p') LS.set('p', S); else LS.set('w.' + p, W[p]); }
  dirtyLocal.clear();
}

/* ---------- уровни ---------- */
const xpNeed = L => 20 * (L - 1) * (L + 2);
function levelOf(xp) { let L = 1; while (xpNeed(L + 1) <= xp) L++; return L; }
function levelInfo() {
  const L = levelOf(S.xp), a = xpNeed(L), b = xpNeed(L + 1);
  let title = TITLES[0][1];
  for (const t of TITLES) if (L >= t[0]) title = t[1];
  return { L, title, cur: S.xp - a, need: b - a, pct: clamp((S.xp - a) / (b - a), 0, 1) };
}

/* ---------- день, серия, задания ---------- */
function dayRec() { const k = dayKey(); return S.days[k] || (S.days[k] = { cards: 0, right: 0, xp: 0 }); }
function pickQuests(date) {
  const r = seedRand('q' + date);
  const keys = Object.keys(QUESTS).filter(k => k !== 'cards' && k !== 'right');
  for (let i = keys.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = keys[i]; keys[i] = keys[j]; keys[j] = t; }
  return [r() < 0.5 ? 'cards' : 'right', keys[0], keys[1]];
}
function pickDeal(date) {
  const pool = ITEMS.filter(i => !own(i.id) && i.price >= 80 && i.shop !== false && !i.boss);
  if (!pool.length) return null;
  return pool[Math.floor(seedRand('d' + date)() * pool.length)].id;
}
function pickWanted() {
  const cur = S.wanted && findWord(S.wanted.lang, S.wanted.id);
  if (cur && cur.b < 4 && (cur.h || 0) < 3) return;
  let best = null;
  for (const l of allLangs()) for (const w of words(l.id).list) if (w.x >= 2 && w.b < 4 && (!best || w.x > best.w.x)) best = { lang: l.id, w };
  S.wanted = best ? { lang: best.lang, id: best.w.i } : null;
  if (best) best.w.h = 0;
}
function pickWish() {
  const cur = S.wish && ITEMS.find(i => i.id === S.wish);
  if (cur && !own(cur.id)) return;
  const pool = ITEMS.filter(i => !own(i.id) && i.shop !== false && !i.boss);
  if (!pool.length) { S.wish = null; return; }
  const near = pool.filter(i => i.price > S.coins && i.price <= S.coins + 500);
  S.wish = pick(near.length ? near : pool).id;
}
function rollDay() {
  const today = dayKey();
  if (S.daily && S.daily.date === today) return false;
  const last = S.streak.last;
  if (last && S.streak.n > 0) {
    const missed = dayDiff(last, today) - 1;
    if (missed > 0) {
      if (S.streak.freeze >= missed) {
        S.streak.freeze -= missed; S.streak.frozen = missed;
        const y = new Date(); y.setDate(y.getDate() - 1); S.streak.last = dayKey(y);
      } else { S.streak.lost = S.streak.n; S.streak.n = 0; }
    }
  }
  S.daily = { date: today, xp: 0, cards: 0, c: { cards: 0, right: 0, combo: 0, add: 0, promote: 0, blitz: 0, proof: 0, perfect: 0 }, quests: pickQuests(today), claimed: [], allBonus: false, blitzRuns: 0, deal: pickDeal(today), dealBought: false, addCoins: 0 };
  pickWanted(); pickWish();
  const keys = Object.keys(S.days).sort();
  while (keys.length > 60) delete S.days[keys.shift()];
  return true;
}
function touchStreak() {
  const today = dayKey();
  if (S.streak.last === today || S.daily.cards < STREAK_NEED) return 0;
  S.streak.n++; S.streak.last = today; S.streak.best = Math.max(S.streak.best, S.streak.n); S.streak.lost = 0; S.streak.frozen = 0;
  for (const f of HOOK.streak) { try { f(S.streak.n); } catch (e) { /* модуль не должен ломать серию */ } }
  const bonus = Math.min(5 + S.streak.n * 3, 50);
  addCoins(bonus);
  toast(`${icon('flame', 18)}<span>Серия: <b>${daysN(S.streak.n)}</b> · +${bonus}</span>`, 3000);
  return bonus;
}

/* ---------- монеты, опыт, достижения ---------- */
function addCoins(n) {
  if (!n) return;
  S.coins = Math.max(0, S.coins + n);
  if (n > 0) S.stats.earned += n; else S.stats.spent -= n;
  $$('[data-coins]').forEach(p => { const b = p.querySelector('b'); if (b) b.textContent = nf(S.coins); p.classList.remove('bump'); void p.offsetWidth; p.classList.add('bump'); });
}
function addXP(n) {
  if (!n) return;
  const before = levelOf(S.xp), goal = S.set.goal, was = S.daily.xp;
  S.xp += n; S.daily.xp += n; dayRec().xp += n;
  const after = levelOf(S.xp);
  if (after > before) {
    const bonus = 30 + after * 10;
    addCoins(bonus);
    let title = TITLES[0][1]; for (const t of TITLES) if (after >= t[0]) title = t[1];
    const newTitle = TITLES.some(t => t[0] === after);
    if (window.epicScreen) window.epicScreen({ l1: 'Новый уровень', l2: 'Уровень ' + after, sub: newTitle ? 'Новое звание: ' + title : title,
      art: charSVG(S.team[0], S.outfits[S.team[0]] || {}, { mood: 'happy' }),
      items: [[COIN, '+' + bonus + ' монет'], [icon('star', 20), newTitle ? 'Звание «' + title + '»' : 'До уровня ' + (after + 1) + ' — ' + (xpNeed(after + 1) - xpNeed(after)) + ' XP']], button: 'Ура!' });
    else { Snd.play('win'); FX.burst(); toast(`${icon('sparkle', 18)}<span>Уровень <b>${after}</b>! +${bonus}</span>`, 3400); }
  }
  if (was < goal && S.daily.xp >= goal) { addCoins(20); toast(`${icon('star', 18)}<span>Цель дня взята · +20</span>`, 3000); }
}
function achCtx() {
  let total = 0, known = 0, langs = 0;
  for (const l of allLangs()) { const list = words(l.id).list; if (list.length) langs++; total += list.length; for (const w of list) if (w.b >= 4) known++; }
  return { total, known, langs, s: S.stats, streak: Math.max(S.streak.n, S.streak.best), items: ownedCount(), chars: S.chars.length, dances: S.dances.length };
}
function checkAch() {
  const c = achCtx(); let got = false;
  for (const a of ACHS) {
    if (!S.ach[a.id] && a.test(c)) {
      S.ach[a.id] = Date.now(); addCoins(a.r); got = true;
      toast(`${icon('star', 18)}<span>Достижение «${esc(a.name)}» · <b>+${a.r}</b></span>`, 3400);
    }
  }
  if (got) { mark('p'); Snd.play('win'); }
}

/* ---------- звук, вибрация, эффекты ---------- */
const Snd = {
  ctx: null,
  unlock() {
    if (!S || !S.set.sound) return;
    try {
      if (!this.ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; this.ctx = new AC(); }
      if (this.ctx.state === 'suspended') this.ctx.resume();
    } catch (e) { this.ctx = null; }
  },
  tone(f, t0, dur, type, vol) {
    const c = this.ctx, t = c.currentTime + t0, o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.1, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + 0.03);
  },
  play(name, n) {
    if (!S || !S.set.sound) return;
    this.unlock();
    if (!this.ctx) return;
    try {
      if (name === 'right') { const b = 523.25 * Math.pow(2, Math.min(n || 0, 12) / 12); this.tone(b, 0, 0.1, 'triangle', 0.13); this.tone(b * 1.5, 0.07, 0.17, 'triangle', 0.11); }
      else if (name === 'wrong') { this.tone(196, 0, 0.18, 'sine', 0.15); this.tone(147, 0.1, 0.24, 'sine', 0.13); }
      else if (name === 'flip') this.tone(880, 0, 0.04, 'triangle', 0.05);
      else if (name === 'tap') this.tone(660, 0, 0.035, 'sine', 0.05);
      else if (name === 'tick') this.tone(1400, 0, 0.025, 'square', 0.03);
      else if (name === 'hit') { this.tone(110, 0, 0.12, 'square', 0.09); this.tone(70, 0.05, 0.18, 'sine', 0.12); }
      else if (name === 'lose') [392, 330, 262].forEach((f, i) => this.tone(f, i * 0.14, 0.26, 'triangle', 0.1));
      else if (name === 'coin') { this.tone(1318, 0, 0.07, 'square', 0.035); this.tone(1760, 0.06, 0.15, 'square', 0.035); }
      else if (name === 'proof') [659, 880, 1175].forEach((f, i) => this.tone(f, i * 0.08, 0.14, 'triangle', 0.11));
      else if (name === 'win') [523, 659, 784, 1047].forEach((f, i) => this.tone(f, i * 0.09, 0.24, 'triangle', 0.12));
      else if (name === 'drum') for (let i = 0; i < 8; i++) this.tone(120 + i * 6, i * 0.12, 0.08, 'square', 0.04);
    } catch (e) { /* звук не критичен */ }
  },
};
function vib(p) {
  try {
    if (!S.set.haptic || !navigator.vibrate) return;
    if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
    navigator.vibrate(p);
  } catch (e) { /* нет вибрации */ }
}

const FX = {
  parts: [], raf: 0, cv: null, c: null,
  size() { const cv = this.cv, r = Math.min(window.devicePixelRatio || 1, 2); cv.width = window.innerWidth * r; cv.height = window.innerHeight * r; this.c.setTransform(r, 0, 0, r, 0, 0); },
  burst(x, y, n) {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!this.cv) { this.cv = $('#fx'); this.c = this.cv.getContext('2d'); this.size(); }
    x = x == null ? window.innerWidth / 2 : x; y = y == null ? window.innerHeight * 0.35 : y;
    const cols = ['#FF453A', '#FF9F0A', '#FFD60A', '#30D158', '#0A84FF', '#BF5AF2', '#FF375F'];
    for (let i = 0; i < (n || 70); i++) {
      const a = Math.random() * Math.PI * 2, v = 4 + Math.random() * 9;
      this.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 5, r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.4, s: 5 + Math.random() * 6, col: pick(cols), life: 1 });
    }
    if (!this.raf) this.raf = requestAnimationFrame(() => this.loop());
  },
  loop() {
    const c = this.c; c.clearRect(0, 0, window.innerWidth, window.innerHeight);
    this.parts = this.parts.filter(p => p.life > 0 && p.y < window.innerHeight + 30);
    for (const p of this.parts) {
      p.vy += 0.32; p.vx *= 0.985; p.x += p.vx; p.y += p.vy; p.r += p.vr; p.life -= 0.011;
      c.save(); c.translate(p.x, p.y); c.rotate(p.r); c.globalAlpha = clamp(p.life * 1.6, 0, 1); c.fillStyle = p.col; c.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); c.restore();
    }
    this.raf = this.parts.length ? requestAnimationFrame(() => this.loop()) : 0;
  },
};

/* ---------- озвучка слов ---------- */
const Speech = {
  claude: null, voices: [],
  async init() {
    try {
      if ('speechSynthesis' in window) {
        const load = () => { this.voices = speechSynthesis.getVoices() || []; };
        load(); speechSynthesis.addEventListener('voiceschanged', load);
      }
      if (window.claude && typeof window.claude.use === 'function') this.claude = await window.claude.use('tts');
    } catch (e) { this.claude = null; }
  },
  can() { return 'speechSynthesis' in window || !!this.claude; },
  say(text, lang) {
    const code = (lang && (lang.tts || lang.code)) || '';
    if (!text) return;
    const short = code.slice(0, 2).toLowerCase();
    try {
      const v = short && this.voices.find(x => (x.lang || '').toLowerCase().replace('_', '-').startsWith(short));
      if ('speechSynthesis' in window && (v || !this.claude)) {
        const u = new SpeechSynthesisUtterance(text);
        if (code) u.lang = code;
        if (v) u.voice = v;
        u.rate = 0.9; speechSynthesis.cancel(); speechSynthesis.speak(u);
        return;
      }
      if (this.claude) this.claude.speak(String(text).slice(0, 300), short ? { language: short } : undefined).catch(() => {});
    } catch (e) { /* без озвучки */ }
  },
};

/* ---------- синхронизация между устройствами (когда открыто по ссылке Claude) ---------- */
const Cloud = {
  col: null, ready: false, status: 'off', dirty: new Set(), timer: 0, busy: false, pending: null,
  async init() {
    const cl = window.claude;
    if (!cl || typeof cl.use !== 'function') return;
    try {
      const got = await Promise.all([cl.use('user'), cl.use('db')]);
      const user = got[0], db = got[1];
      if (!user || !db) return;
      const id = await user.id();
      if (!id) return;
      this.col = db.collection('data/users/' + id);
      this.status = 'wait'; syncUI();
      setTimeout(() => { if (this.status === 'wait') { this.status = 'err'; syncUI(); } }, 12000);
      this.col.onSnapshot(s => this.onSnap(s), () => { this.status = 'err'; this.ready = false; syncUI(); });
    } catch (e) { this.status = 'off'; }
  },
  localIds() { return ['profile'].concat(allLangs().map(l => 'w_' + l.id)); },
  localU(id) { return id === 'profile' ? (S.u || 0) : (words(id.slice(2)).u || 0); },
  body(id) { return id === 'profile' ? { u: S.u || 0, s: JSON.stringify(S) } : { u: words(id.slice(2)).u || 0, s: JSON.stringify(words(id.slice(2)).list) }; },
  score(id, d) {
    if (id === 'profile') return (d.xp || 0) + ((d.stats && d.stats.cards) || 0) + (Array.isArray(d.items) ? d.items.length * 50 : 0) + (Array.isArray(d.chars) ? d.chars.length * 100 : 0);
    return Array.isArray(d) ? d.reduce((a, w) => a + 10 + (w.s || 0), 0) : 0;
  },
  onSnap(snap) {
    if (snap.metadata && snap.metadata.fromCache) return;
    const remote = {};
    for (const d of snap.docs) { const b = d.data(); if (b && typeof b.s === 'string') remote[d.id] = b; }
    const adopt = {}; let n = 0;
    const ids = new Set(Object.keys(remote).concat(this.localIds()));
    for (const id of ids) {
      const r = remote[id], lu = this.localU(id), su = SYNC[id] || 0;
      if (!r) { if (lu > 0) this.dirty.add(id); continue; }
      const ru = r.u || 0;
      if (ru === lu) { SYNC[id] = ru; this.dirty.delete(id); continue; }
      const remoteChanged = ru !== su, localChanged = lu !== su && lu > 0;
      let take = false;
      if (remoteChanged && !localChanged) take = true;
      else if (remoteChanged && localChanged) {
        let rd = null; try { rd = JSON.parse(r.s); } catch (e) { rd = null; }
        if (rd) { const rs = this.score(id, rd), ls = this.score(id, id === 'profile' ? S : words(id.slice(2)).list); take = rs > ls || (rs === ls && ru > lu); }
      }
      if (take) { adopt[id] = r; n++; this.dirty.delete(id); } else this.dirty.add(id);
    }
    const first = !this.ready;
    this.ready = true; this.status = 'on';
    if (n) { if (T.on) this.pending = Object.assign(this.pending || {}, adopt); else this.apply(adopt, first); }
    LS.set('sync', SYNC); syncUI();
    if (this.dirty.size) this.flushSoon();
  },
  apply(ad, quiet) {
    for (const id in ad) {
      let data; try { data = JSON.parse(ad[id].s); } catch (e) { continue; }
      if (id === 'profile') { S = mergeProfile(data); S.u = ad[id].u; rollDay(); LS.set('p', S); }
      else { const l = id.slice(2); W[l] = { u: ad[id].u, list: Array.isArray(data) ? data : [] }; LS.set('w.' + l, W[l]); }
      SYNC[id] = ad[id].u;
    }
    LS.set('sync', SYNC);
    if (S.intro) $$('#sheets .scrim').forEach(s => { if (s.querySelector('[data-act="intro-ok"]')) closeSheet(s); });
    refreshLine(); render();
    if (!quiet) toast(`${icon('cloud', 18)}<span>Прогресс обновлён с другого устройства</span>`);
  },
  applyPending() { if (this.pending) { const p = this.pending; this.pending = null; this.apply(p); } },
  mark(id) { if (!this.col) return; this.dirty.add(id); this.flushSoon(); },
  flushSoon() { if (!this.ready) return; clearTimeout(this.timer); this.timer = setTimeout(() => this.flush(), 2500); },
  async flush() {
    if (!this.ready || this.busy || !this.dirty.size) return;
    this.busy = true; clearTimeout(this.timer);
    const ids = Array.from(this.dirty); this.dirty.clear();
    let bad = '';
    for (const id of ids) {
      const b = this.body(id);
      try { await this.col.doc(id).set(b); SYNC[id] = b.u; }
      catch (e) { if (e && e.code === 'invalid_argument') bad = 'big'; else { bad = bad || 'err'; this.dirty.add(id); } }
    }
    LS.set('sync', SYNC); this.busy = false; this.status = bad || 'on'; syncUI();
    if (this.dirty.size && !bad) this.flushSoon();
  },
};
function syncText() {
  return { off: 'Прогресс хранится на этом устройстве', wait: 'Подключаю синхронизацию…', on: 'Прогресс синхронизируется между устройствами', err: 'Нет связи с облаком. Прогресс сохранён на устройстве', big: 'Слов слишком много для облака. Прогресс сохранён на устройстве' }[Cloud.status];
}
function syncUI() { const el = $('#sync-status'); if (el) el.textContent = syncText(); }

/* ---------- листы и уведомления ---------- */
function sheet(html, o) {
  o = o || {};
  const wrap = document.createElement('div');
  wrap.className = 'scrim';
  wrap.innerHTML = `<div class="sheet" role="dialog" aria-modal="true"><div class="grabber"></div>${html}</div>`;
  if (!o.modal) wrap.addEventListener('click', e => { if (e.target === wrap) closeSheet(wrap); });
  wrap._onClose = o.onClose;
  $('#sheets').appendChild(wrap);
  return wrap;
}
function closeSheet(wrap) {
  wrap = wrap || $('#sheets .scrim:last-child');
  if (!wrap || wrap._closing) return;
  wrap._closing = true; wrap.classList.add('out');
  setTimeout(() => { wrap.remove(); if (wrap._onClose) wrap._onClose(); }, 220);
}
function toast(html, ms) {
  const box = $('#toasts');
  while (box.children.length > 2) box.firstChild.remove();
  const t = document.createElement('div');
  t.className = 'toast'; t.innerHTML = html; box.appendChild(t);
  setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 300); }, ms || 2400);
}
/* подтверждение вводом слова — для того, что нельзя вернуть */
function confirmTyped(word, title, text, yes, cb) {
  const sh = sheet(`<div class="center" style="display:flex;flex-direction:column;gap:6px"><h2 class="sheet-title">${esc(title)}</h2><p class="sheet-text">${esc(text)}</p></div>
<div><label class="label" for="cf-word">Чтобы подтвердить, впиши слово ${esc(word)}</label><input class="field" id="cf-word" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="${esc(word)}"></div>
<button class="btn btn-danger btn-lg" data-yes disabled>${esc(yes)}</button><button class="btn btn-soft" data-act="close">Отмена</button>`);
  const inp = sh.querySelector('#cf-word'), btn = sh.querySelector('[data-yes]');
  inp.addEventListener('input', () => { btn.disabled = inp.value.trim().toUpperCase() !== word; });
  btn.addEventListener('click', () => { if (btn.disabled) return; closeSheet(sh); cb(); });
  setTimeout(() => inp.focus(), 380);
}
function confirmSheet(title, text, yes, cb, danger) {
  const sh = sheet(`<div class="center" style="display:flex;flex-direction:column;gap:6px"><h2 class="sheet-title">${esc(title)}</h2><p class="sheet-text">${esc(text)}</p></div><button class="btn ${danger ? 'btn-danger' : 'btn-primary'} btn-lg" data-yes>${esc(yes)}</button><button class="btn btn-soft" data-act="close">Отмена</button>`);
  sh.querySelector('[data-yes]').addEventListener('click', () => { closeSheet(sh); cb(); });
}

/* ---------- общие кусочки интерфейса ---------- */
const coinPill = () => `<span class="pill" data-coins>${COIN}<b>${nf(S.coins)}</b></span>`;
const flameHTML = (n, size) => (HOOK.flame ? HOOK.flame(n, size) : icon('flame', size));
const streakPill = () => `<button class="pill pill-streak${S.streak.last === dayKey() ? ' lit' : ''}" data-act="streak-map" aria-label="Серия дней: ${S.streak.n}">${flameHTML(S.streak.n, 18)}<b>${S.streak.n}</b></button>`;
function stageHTML(o) {
  o = o || {};
  const team = S.team.slice(0, 3);
  const order = team.length === 3 ? [team[1], team[0], team[2]] : team;
  const actors = order.map(id => {
    const inner = charSVG(id, S.outfits[id] || {}, { mood: o.mood || 'idle' });
    return o.pick
      ? `<button class="actor${S.sel === id ? ' sel' : ''}" data-act="pick-actor" data-id="${id}" aria-label="Одевать: ${esc(charName(id))}">${inner}</button>`
      : `<div class="actor${o.anim ? ' ' + o.anim : ''}" data-id="${id}">${inner}</div>`;
  }).join('');
  const layers = HOOK.stage.map(f => { try { return f(o) || ''; } catch (e) { return ''; } }).join('');
  const fx = `<div class="stage-fx"><div class="stage-spot"></div><div class="stage-bokeh">${Array.from({ length: 6 }, (_, i) => `<i style="left:${[12, 30, 52, 70, 84, 44][i]}%;top:${[30, 62, 24, 54, 38, 74][i]}%;--d:${(i * 1.7).toFixed(1)}s;--s:${[12, 20, 9, 16, 11, 22][i]}px"></i>`).join('')}</div></div>`;
  return `<div class="stage ${o.cls || ''}"${o.id ? ` id="${o.id}"` : ''}>${sceneSVG(S.scene)}${fx}${layers}<div class="actors n${order.length}">${actors}</div>${o.bubble ? `<div class="bubble">${esc(o.bubble)}</div>` : ''}${o.extra || ''}</div>`;
}
function refreshLine() {
  try { const h = HOOK.homeLine && HOOK.homeLine(); if (h) { UI.line = h; return; } } catch (e) { /* обычная фраза */ }
  const t = totals(), n = S.streak.n, d = S.daily, hour = new Date().getHours();
  let s;
  if (S.streak.lost) s = `Серия в ${daysN(S.streak.lost)} сгорела. Начнём новую — я рядом.`;
  else if (S.streak.frozen) s = 'Заморозка спасла серию. Сегодня не пропускаем!';
  else if (AWAY >= 2) s = `Тебя не было ${daysN(AWAY)}. Я успел выучить потолок наизусть.`;
  else if (!(t[0] + t[1] + t[2])) s = line('idleNoWords');
  else if (S.streak.last !== dayKey() && n > 0 && hour >= 18) s = `Серия ${daysN(n)} под угрозой. Одна сессия — и она спасена.`;
  else if (d.xp >= S.set.goal) s = line('idleDone');
  else if (t[3] > 0) s = `${t[3]} ${plural(t[3], 'слово ждёт', 'слова ждут', 'слов ждут')} повторения.`;
  else s = line('idleEmptyDue');
  UI.line = s;
}

/* ---------- навигация ---------- */
function renderTabbar() {
  const tabs = [['home', 'cards', 'Учить'], ['shop', 'shirt', 'Гардероб'], ['stats', 'chart', 'Прогресс']];
  $('#tabbar').innerHTML = `<div class="tabs">${tabs.map(t => `<button class="tab" data-act="tab" data-tab="${t[0]}"${UI.tab === t[0] ? ' aria-current="page"' : ''}>${icon(t[1], 25)}<span>${t[2]}</span></button>`).join('')}</div>`;
}
function show(id, anim) {
  $$('.screen').forEach(s => { s.hidden = s.id !== id; s.classList.remove('enter', 'push'); });
  const el = $('#' + id);
  if (anim) { void el.offsetWidth; el.classList.add(anim); }
}
function go(tab) {
  const same = UI.tab === tab && !UI.lang;
  UI.tab = tab; UI.lang = null;
  if (tab === 'home') refreshLine();
  renderTabbar(); render();
  show('scr-' + tab, same ? '' : 'enter');
  if (same) $('#scr-' + tab).scrollTo({ top: 0, behavior: 'smooth' });
}
function openLang(id) {
  if (!langById(id)) return;
  UI.tab = 'home'; UI.lang = id; UI.boardAll = false;
  S.lastLang = id; mark('p', false);
  renderTabbar(); renderLang();
  show('scr-lang', 'push');
  $('#scr-lang').scrollTop = 0;
}
function render() {
  if (UI.lang) return renderLang();
  if (UI.tab === 'shop') return renderShop();
  if (UI.tab === 'stats') return renderStats();
  renderHome();
}

/* ---------- главная ---------- */
function langTile(l) {
  const c = counts(l.id), n = c[0] + c[1] + c[2];
  const bar = n ? ['r', 'o', 'g'].map((k, i) => (c[i] ? `<i class="${k}" style="flex:${c[i]}"></i>` : '')).join('') : '';
  const main = S.mainLang === l.id;
  return `<button class="lang-tile${main ? ' main' : ''}" data-act="open-lang" data-id="${esc(l.id)}"><span class="lang-tile-top"><span class="flag">${flagSVG(l)}</span>${main ? `<span class="main-badge">Основной</span>` : ''}${c[3] ? `<span class="due-badge">${c[3]} ${plural(c[3], 'ждёт', 'ждут', 'ждут')}</span>` : ''}</span><span class="lang-name">${esc(l.name)}</span><span class="tribar">${bar}</span><span class="lang-sub">${n ? wordsN(n) : 'Пока пусто'}</span></button>`;
}
function questRow(k) {
  const q = QUESTS[k], d = S.daily, p = Math.min(d.c[k] || 0, q.n), done = p >= q.n, claimed = d.claimed.includes(k);
  return `<div class="row${claimed ? ' q-done' : ''}"><div class="row-main"><div class="row-title">${esc(q.text(q.n))}</div>${claimed ? '' : `<div class="bar${done ? ' green' : ''}"><i style="width:${(p / q.n) * 100}%"></i></div>`}</div>${claimed ? `<span class="q-check">${icon('check', 18)}</span>` : done ? `<button class="btn btn-gold btn-sm" data-act="claim" data-id="${k}">${COIN}+${q.r}</button>` : `<span class="row-val num">${p}/${q.n}</span>`}</div>`;
}
function renderHome() {
  const d = S.daily, goal = S.set.goal, pct = clamp(d.xp / goal, 0, 1), circ = 2 * Math.PI * 36, lv = levelInfo(), today = dayKey();
  const langs = allLangs().slice().sort((a, b) => (b.id === S.mainLang) - (a.id === S.mainLang));
  const pref = S.mainLang && langById(S.mainLang) && words(S.mainLang).list.length ? S.mainLang : S.lastLang;
  const lastOk = pref && langById(pref) && words(pref).list.length ? langById(pref) : langs.find(l => words(l.id).list.length);
  const lc = lastOk ? counts(lastOk.id) : null;
  const need = Math.max(0, STREAK_NEED - d.cards);
  const streakLine = S.streak.last === today
    ? `Серия ${daysN(S.streak.n)} — сегодня продлена`
    : S.streak.n > 0 ? `Серия ${daysN(S.streak.n)} · ещё ${need} ${plural(need, 'карточка', 'карточки', 'карточек')}, чтобы продлить`
      : `Ещё ${need} ${plural(need, 'карточка', 'карточки', 'карточек')} — и начнётся серия`;
  const wantedW = S.wanted && findWord(S.wanted.lang, S.wanted.id);
  const chestLeft = CHEST_NEED - S.chest.p;
  const wish = S.wish && ITEMS.find(i => i.id === S.wish);
  const date = new Date().toLocaleDateString('ru-RU', { weekday: 'short', day: 'numeric', month: 'long' });
  $('#scr-home').innerHTML = `<div class="col">
<header class="top"><div><p class="eyebrow">${esc(date)}</p><h1 class="title">Сегодня</h1></div><div class="top-pills">${streakPill()}${coinPill()}</div></header>
<button class="stage-btn" data-act="tab" data-tab="shop" aria-label="Открыть гардероб" style="display:block;width:100%">${stageHTML({ bubble: UI.line, mood: S.streak.lost ? 'sad' : 'idle', extra: `<span class="stage-tag">${icon('shirt', 14)}Гардероб</span>` })}</button>
${lastOk ? `<button class="btn btn-primary btn-lg btn-two" data-act="quick" data-id="${esc(lastOk.id)}"><span>${lc[3] ? 'Учить' : 'Потренироваться'}: ${esc(lastOk.name)}</span><small>${lc[3] ? `${lc[3]} ${plural(lc[3], 'слово ждёт', 'слова ждут', 'слов ждут')}` : 'повторять пока нечего — разминка'}</small></button>` : ''}
<section class="card today"><div class="ring${pct >= 1 ? ' done' : ''}"><svg viewBox="0 0 84 84"><circle class="trk" cx="42" cy="42" r="36"/><circle class="val" cx="42" cy="42" r="36" stroke-dasharray="${circ}" stroke-dashoffset="${circ * (1 - pct)}"/></svg><div class="ring-in"><b>${Math.min(d.xp, 999)}</b><span>из ${goal} XP</span></div></div>
<div class="today-main"><div class="today-line">${flameHTML(S.streak.n, 18)}<span>${streakLine}</span></div><div><div class="lvl"><span>Уровень ${lv.L} · ${esc(lv.title)}</span><span class="num">${lv.cur}/${lv.need}</span></div><div class="bar"><i style="width:${lv.pct * 100}%"></i></div></div></div></section>
<div class="duo">
<button class="card mini${chestsReady() ? ' ready' : ''}" data-act="chest"><span class="mini-h">${icon('gift', 15)}Сундуки</span>${chestSVG(bestChest())}<span class="grow"></span>${chestsReady() ? `<span class="mini-big">Открыть · ${chestsReady()}</span>` : `<span class="mini-sub">ещё ${chestLeft} ${plural(chestLeft, 'верный ответ', 'верных ответа', 'верных ответов')}</span><span class="bar gold"><i style="width:${(S.chest.p / CHEST_NEED) * 100}%"></i></span>`}</button>
${wantedW ? `<button class="card mini wanted" data-act="quick" data-id="${esc(S.wanted.lang)}"><span class="mini-h">${icon('target', 15)}Розыск</span><span class="mini-big">${esc(wantedW.w)}</span><span class="mini-sub">ошибок: ${wantedW.x} · награда ${30 + 10 * Math.min(wantedW.x, 9)}</span><span class="grow"></span><span class="dots" aria-label="Поймано ${wantedW.h || 0} из 3">${[0, 1, 2].map(i => `<i${i < (wantedW.h || 0) ? ' class="on"' : ''}></i>`).join('')}</span><span class="mini-sub">3 верных ответа подряд</span></button>`
    : `<div class="card mini wanted"><span class="mini-h">${icon('target', 15)}Розыск</span><span class="mini-sub">Сюда попадёт слово, в котором ты ошибёшься дважды. За поимку — награда.</span></div>`}
</div>
${HOOK.home.map(f => { try { return f() || ''; } catch (e) { return ''; } }).join('')}
${wish ? `<button class="card wish" data-act="item" data-id="${wish.id}"><span class="wish-art">${itemThumb(wish.id)}</span><span class="row-main"><span class="row-sub">${esc(charName(S.team[0]))} мечтает</span><span class="row-title" style="display:block">${esc(wish.name)}</span><span class="bar gold" style="display:block"><i style="width:${clamp(S.coins / wish.price, 0, 1) * 100}%"></i></span></span><span class="row-val num" style="display:inline-flex;align-items:center;gap:4px">${COIN}${nf(wish.price)}</span></button>` : ''}
<section><h2 class="h2">Задания дня</h2><div class="group">${d.quests.map(questRow).join('')}</div>${d.allBonus ? '' : `<p class="sub" style="margin-top:8px">Все три — и получишь серебряный сундук.</p>`}</section>
<section><h2 class="h2">Языки</h2><div class="lang-grid">${langs.map(langTile).join('')}<button class="lang-tile lang-add" data-act="add-lang">${icon('plus', 20)}Свой язык</button></div></section>
</div>`;
}

/* ---------- экран языка ---------- */
function renderLang() {
  const l = langById(UI.lang);
  if (!l) { UI.lang = null; return go('home'); }
  const ex = (STARTER[l.id] || [])[9] || ['слово', 'перевод'];
  $('#scr-lang').innerHTML = `<div class="col">
<header class="navbar"><button class="backbtn" data-act="back">${icon('back', 24)}Языки</button><div class="top-pills">${coinPill()}<button class="icon-btn" data-act="lang-menu" aria-label="Действия с языком">${icon('more')}</button></div></header>
<div class="lang-head"><span class="flag xl">${flagSVG(l)}</span><div><h1 class="title">${esc(l.name)}</h1><p class="sub" id="lang-sub"></p></div></div>
<div id="lang-dyn" style="display:flex;flex-direction:column;gap:12px"></div>
${HOOK.lang.map(f => { try { return f(l.id) || ''; } catch (e) { return ''; } }).join('')}
<form class="card add" id="add-form" autocomplete="off" novalidate>
<div class="add-fields"><div><label class="label" for="add-w">Слово</label><input class="field" id="add-w" name="w" placeholder="${esc(ex[0])}" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="next" maxlength="80"></div><div><label class="label" for="add-t">Перевод</label><input class="field" id="add-t" name="t" placeholder="${esc(ex[1])}" autocapitalize="off" enterkeyhint="done" maxlength="80"></div></div>
<div><label class="label" for="add-n">Заметка — необязательно</label><input class="field" id="add-n" placeholder="подсказка, пример, транскрипция" autocapitalize="off" maxlength="80"></div>
<button class="btn btn-tint" type="submit">${icon('plus', 20)}Добавить слово</button>
<div class="add-foot"><button type="button" class="link" data-act="bulk">Добавить списком</button>${STARTER[l.id] ? `<button type="button" class="link" data-act="starter">Стартовый набор</button>` : ''}</div>
</form>
<div id="board-wrap" style="display:flex;flex-direction:column;gap:10px"></div>
${HOOK.langBottom.map(f => { try { return f(l.id) || ''; } catch (e) { return ''; } }).join('')}
</div>`;
  renderLangDyn();
}
function renderLangDyn(freshId) {
  const l = langById(UI.lang); if (!l) return;
  const c = counts(l.id), n = c[0] + c[1] + c[2], now = Date.now();
  const sub = $('#lang-sub'); if (sub) sub.textContent = (l.native ? l.native + ' · ' : '') + (n ? wordsN(n) : 'слов пока нет');
  const dyn = $('#lang-dyn'); if (!dyn) return;
  const tp = deckTopic(l.id), tw = topicWords(l.id), due = tw.filter(w => w.d <= now).length;
  const tLabel = tp === 'all' ? '' : tp === 'own' ? ': свои слова' : ': ' + tagName(tp);
  dyn.innerHTML = n ? `${topicChips(l.id)}<button class="btn btn-primary btn-lg btn-two" data-act="start"><span>Начать тест${esc(tLabel)}</span><small>${due ? `${due} ${plural(due, 'слово ждёт', 'слова ждут', 'слов ждут')} повторения` : 'повторять пока нечего — будет разминка'}</small></button>
<div class="row-btns"><button class="btn btn-soft" data-act="blitz">${icon('bolt', 18)}Молния</button><button class="btn btn-soft" data-act="bet">${icon('dice', 18)}Пари</button></div>`
    : `<div class="card empty"><div class="actor-solo actor">${charSVG(S.team[0], S.outfits[S.team[0]] || {}, { mood: 'happy' })}</div><p class="sheet-text">Запиши первое слово ниже${STARTER[l.id] ? ' или возьми готовый набор из 12 слов' : ''}.</p>${STARTER[l.id] ? `<button class="btn btn-primary" data-act="starter">Взять стартовый набор</button>` : ''}</div>`;
  const bw = $('#board-wrap'); if (!bw) return;
  const cols = [[], [], []];
  for (const w of words(l.id).list) cols[st(w)].push(w);
  cols[0].sort((a, b) => b.c - a.c);
  cols[1].sort((a, b) => (a.d - b.d));
  cols[2].sort((a, b) => (b.b - a.b) || (b.r - a.r));
  const names = ['Не знаю', 'Учу', 'Знаю'], cls = ['r', 'o', 'g'];
  const empty = ['Новые и трудные слова.', 'Слова, которые уже вспоминаются.', 'Держатся в памяти неделю и дольше.'];
  const cap = UI.boardAll ? 1e9 : 40; let hidden = 0;
  const colHTML = i => {
    const list = cols[i]; hidden += Math.max(0, list.length - cap);
    return `<div class="colm ${cls[i]}"><div class="colm-h"><span>${names[i]}</span><span class="num">${list.length}</span></div>${list.length ? list.slice(0, cap).map(w => `<button class="chipw${w.d <= now && i > 0 ? ' due' : ''}${w.i === freshId ? ' new' : ''}" data-act="word" data-id="${w.i}"><b>${esc(w.w)}</b><span>${esc(w.t)}</span></button>`).join('') : `<div class="colm-empty">${empty[i]}</div>`}</div>`;
  };
  bw.innerHTML = n ? `<div style="display:flex;align-items:center;gap:10px;margin:6px 0 0"><h2 class="h2" style="margin:0;flex:1">Мои слова</h2><button class="btn btn-soft btn-sm" data-act="my-words">${icon('copy', 16)}Списком · для ChatGPT</button></div><div class="board">${colHTML(0)}${colHTML(1)}${colHTML(2)}</div>${hidden ? `<button class="btn btn-soft" data-act="board-all">Показать все слова (ещё ${hidden})</button>` : ''}<p class="board-note">Точка — слово пора повторить</p>` : '';
}
function addWord() {
  const iw = $('#add-w'), it = $('#add-t'); if (!iw || !it) return;
  const w = iw.value.trim(), t = it.value.trim();
  if (!w) { iw.focus(); return; }
  if (!t) { it.focus(); return; }
  const store = words(UI.lang);
  if (store.list.some(x => norm(x.w) === norm(w))) { toast('Такое слово уже есть'); iw.select(); return; }
  const ino = $('#add-n'), nw = newWord(w, t, ino ? ino.value.trim() : '');
  store.list.push(nw);
  if (ino) ino.value = '';
  S.stats.added++; S.daily.c.add++;
  if (S.daily.addCoins < 20) { S.daily.addCoins++; addCoins(1); }
  mark(UI.lang); mark('p');
  iw.value = ''; it.value = ''; iw.focus();
  Snd.play('tap'); vib(8);
  renderLangDyn(nw.i);
  checkAch();
}
function addMany(pairs) {
  const store = words(UI.lang); let n = 0;
  for (const p of pairs) {
    const w = String(p[0] || '').trim().slice(0, 80), t = String(p[1] || '').trim().slice(0, 80);
    if (!w || !t || store.list.some(x => norm(x.w) === norm(w))) continue;
    store.list.push(newWord(w, t, p[2])); n++;
  }
  if (n) {
    S.stats.added += n; S.daily.c.add += n;
    const gift = Math.min(n, Math.max(0, 20 - S.daily.addCoins)); S.daily.addCoins += gift; addCoins(gift);
    mark(UI.lang); mark('p'); renderLangDyn(); checkAch();
  }
  toast(n ? `Добавлено: ${wordsN(n)}` : 'Новых слов не нашлось');
  return n;
}
function wordSheet(id) {
  const w = findWord(UI.lang, id); if (!w) return;
  const names = ['Не знаю', 'Учу', 'Знаю'], s = st(w);
  const tagCls = ['move r', 'move o', 'move g'][s];
  sheet(`<div class="sheet-h"><h2 class="sheet-title">${esc(w.w)}</h2>${Speech.can() ? `<button class="icon-btn" data-act="speak-word" data-id="${w.i}" aria-label="Произнести">${icon('speaker')}</button>` : ''}</div>
<div class="stat-line"><span class="${tagCls}" style="padding:3px 9px;font-size:13px">${names[s]}</span><span>показов: ${w.s}</span><span>верно: ${w.r}</span><span>ошибок: ${w.x}</span><span>повтор: ${inTime(w.d - Date.now())}</span></div>
<div><label class="label" for="ed-w">Слово</label><input class="field" id="ed-w" value="${esc(w.w)}" maxlength="80" autocapitalize="off"></div>
<div><label class="label" for="ed-t">Перевод</label><input class="field" id="ed-t" value="${esc(w.t)}" maxlength="80" autocapitalize="off"></div>
<div><label class="label" for="ed-n">Заметка — видна после ответа</label><input class="field" id="ed-n" value="${esc(w.n)}" maxlength="80" autocapitalize="off" placeholder="необязательно"></div>
<button class="btn btn-primary" data-act="save-word" data-id="${w.i}">Сохранить</button>
<div class="row-btns"><button class="btn btn-soft" data-act="reset-word" data-id="${w.i}">Учить заново</button><button class="btn btn-danger" data-act="del-word" data-id="${w.i}">Удалить</button></div>`);
}

/* ---------- «Мои слова»: просмотр по статусам + копирование для нейросетей ---------- */
function copyStr(text, msg) {
  const done = () => { toast(`${icon('check', 18)}<span>${esc(msg || 'Скопировано')}</span>`, 2800); try { Snd.play('tap'); } catch (e) { /* тихо */ } };
  const fb = () => {
    const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
    document.body.appendChild(ta); ta.focus(); ta.select();
    try { document.execCommand('copy'); done(); } catch (e) { toast('Не удалось скопировать — выдели текст вручную'); }
    ta.remove();
  };
  try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fb); else fb(); } catch (e) { fb(); }
}
function wordsByStatus(lang) {
  const g = [[], [], []];
  for (const w of words(lang).list) g[st(w)].push(w);
  g[0].sort((a, b) => b.c - a.c); g[1].sort((a, b) => a.d - b.d); g[2].sort((a, b) => (b.b - a.b) || (b.r - a.r));
  return g;
}
function myWordsText(lang) {
  const l = langById(lang), g = wordsByStatus(lang), total = g[0].length + g[1].length + g[2].length;
  const sec = (name, arr) => `${name} (${arr.length}):\n${arr.length ? arr.map(w => `${w.w} — ${w.t}`).join('\n') : '—'}`;
  return `Мои слова — ${l ? l.name : lang} (${total})\n\n${sec('НЕ ЗНАЮ', g[0])}\n\n${sec('УЧУ', g[1])}\n\n${sec('ЗНАЮ', g[2])}`;
}
function aiPrompt(lang, kind) {
  const l = langById(lang), name = l ? l.name : lang, g = wordsByStatus(lang);
  const cap = (arr, n) => arr.slice(0, n).map(w => `${w.w} (${w.t})`).join(', ') + (arr.length > n ? ` … (+${arr.length - n})` : '');
  const lists = `\n\nСЛОВА, КОТОРЫЕ Я УЧУ (используй их как можно чаще):\n${cap(g[1], 150) || '—'}`
    + `\n\nСЛОВА, КОТОРЫЕ Я ЗНАЮ (вставляй иногда для повторения):\n${cap(g[2], 60) || '—'}`
    + `\n\nСЛОВА, КОТОРЫЕ Я ПОКА НЕ ЗНАЮ (вводи аккуратно, по 1–2 за сообщение, сразу с переводом):\n${cap(g[0], 60) || '—'}`;
  if (kind === 'story') return `Придумай короткую, простую и увлекательную историю на языке «${name}», включив в неё как можно больше слов из моих списков ниже — особенно из «УЧУ». Выделяй эти слова жирным и давай перевод сложных мест в скобках. Пиши на начальном уровне, короткими фразами. После истории задай мне 3 вопроса по ней на «${name}».${lists}`;
  return `Ты — дружелюбный собеседник, помогаешь мне учить язык «${name}». Веди со мной живой простой диалог на «${name}», ЧАСТО вплетая слова из моих списков ниже, чтобы я их запоминал. Делай упор на слова из «УЧУ». Новые слова из «НЕ ЗНАЮ» вводи по 1–2 за сообщение сразу с переводом в скобках. Сложные места переводи в скобках. Пиши короткими простыми фразами и всегда заканчивай вопросом ко мне. Начни первым: поздоровайся и задай вопрос.${lists}`;
}
addCSS('.mw-acts{display:flex;flex-wrap:wrap;gap:8px;margin:4px 0 12px}.mw-acts .btn{flex:1 1 44%}'
  + '.mw-sec{margin-bottom:12px}.mw-sec-h{display:flex;justify-content:space-between;align-items:center;font:700 14px var(--display);padding:7px 11px;border-radius:12px 12px 0 0}'
  + '.mw-sec-h.r{background:var(--red-soft);color:var(--red-ink)}.mw-sec-h.o{background:var(--orange-soft,#ffe9cf);color:var(--orange-ink,#b5650a)}.mw-sec-h.g{background:var(--green-soft);color:var(--green-ink)}'
  + '.mw-list{max-height:40vh;overflow:auto;background:var(--sheet-surface,rgba(127,127,127,.07));border-radius:0 0 12px 12px}'
  + '.mw-w{display:flex;justify-content:space-between;gap:12px;padding:8px 11px;border-bottom:1px solid var(--sep)}.mw-w:last-child{border-bottom:0}.mw-w b{font-weight:600}.mw-w span{color:var(--fg-2);text-align:right}');
function myWordsSheet() {
  const lang = UI.lang, l = langById(lang); if (!l) return;
  const g = wordsByStatus(lang), total = g[0].length + g[1].length + g[2].length;
  if (!total) { toast('Сначала добавь слова'); return; }
  const names = ['Не знаю', 'Учу', 'Знаю'], cls = ['r', 'o', 'g'];
  const sec = i => `<div class="mw-sec"><div class="mw-sec-h ${cls[i]}"><span>${names[i]}</span><span class="num">${g[i].length}</span></div>${g[i].length ? `<div class="mw-list">${g[i].map(w => `<div class="mw-w"><b>${esc(w.w)}</b><span>${esc(w.t)}</span></div>`).join('')}</div>` : '<div class="colm-empty">пусто</div>'}</div>`;
  sheet(`<h2 class="sheet-title">Мои слова · ${esc(l.name)}</h2>
<p class="sheet-text">${wordsN(total)}. Скопируй их для ChatGPT и других нейросетей — болтать и учить с твоими словами.</p>
<div class="mw-acts"><button class="btn btn-tint" data-act="copy-words">${icon('copy', 18)}Скопировать слова</button><button class="btn btn-primary" data-act="copy-ai-talk">${icon('sparkle', 18)}Промпт: поговори</button><button class="btn btn-primary" data-act="copy-ai-story">${icon('book', 18)}Промпт: история</button></div>
${sec(0)}${sec(1)}${sec(2)}
<button class="btn btn-soft" data-act="close">Закрыть</button>`);
}
function bulkSheet() {
  sheet(`<h2 class="sheet-title">Добавить списком</h2><p class="sheet-text">Каждая пара с новой строки: слово, тире, перевод. Подойдут и знак «=», и табуляция.</p>
<div><label class="label" for="bulk-text">Слова</label><textarea class="field" id="bulk-text" rows="7" placeholder="cane — собака&#10;gatto — кошка&#10;latte = молоко" autocapitalize="off" spellcheck="false"></textarea></div>
<button class="btn btn-primary btn-lg" data-act="bulk-add">Добавить</button><button class="btn btn-soft" data-act="close">Отмена</button>`);
}
function parseBulk(text) {
  const out = [];
  for (const line of String(text).split(/\r?\n/)) {
    const m = line.split(/\s+[-–—]\s+|\t|\s*=\s*|\s*;\s*/);
    if (m.length >= 2 && m[0].trim() && m[1].trim()) out.push([m[0], m[1]]);
  }
  return out;
}
function langMenu() {
  const l = langById(UI.lang); if (!l) return;
  const custom = S.langs.some(x => x.id === l.id);
  sheet(`<h2 class="sheet-title">${esc(l.name)}</h2><div class="group">
${STARTER[l.id] ? `<button class="row" data-act="starter"><span class="row-ic green">${icon('sparkle', 19)}</span><span class="row-main"><span class="row-title">Стартовый набор</span><span class="row-sub" style="display:block">12 частых слов с переводом</span></span></button>` : ''}
<button class="row" data-act="bulk"><span class="row-ic">${icon('list', 19)}</span><span class="row-main"><span class="row-title">Добавить списком</span></span></button>
<button class="row" data-act="reset-lang"><span class="row-ic gold">${icon('flip', 19)}</span><span class="row-main"><span class="row-title">Учить всё заново</span><span class="row-sub" style="display:block">Слова останутся, прогресс обнулится</span></span></button>
<button class="row" data-act="clear-lang"><span class="row-ic" style="background:var(--red-soft);color:var(--red-ink)">${icon('trash', 19)}</span><span class="row-main"><span class="row-title">${custom ? 'Удалить язык' : 'Удалить все слова'}</span></span></button>
</div><button class="btn btn-soft" data-act="close">Закрыть</button>`);
}
function addLangSheet() {
  sheet(`<h2 class="sheet-title">Свой язык</h2>
<div><label class="label" for="nl-name">Название</label><input class="field" id="nl-name" maxlength="24" placeholder="Греческий"></div>
<div><label class="label" for="nl-code">Код для озвучки — необязательно</label><input class="field" id="nl-code" maxlength="8" placeholder="el, nl, sv, zh…" autocapitalize="off" spellcheck="false"></div>
<button class="btn btn-primary btn-lg" data-act="add-lang-ok">Добавить</button><button class="btn btn-soft" data-act="close">Отмена</button>`);
  setTimeout(() => { const i = $('#nl-name'); if (i) i.focus(); }, 380);
}

/* ---------- гардероб и магазин ---------- */
const priceOf = it => (S.daily.deal === it.id && !S.daily.dealBought ? Math.round(it.price * 0.6) : it.price);
function shopSay(text) {
  UI.shopLine = text; clearTimeout(shopSay.t);
  shopSay.t = setTimeout(() => { UI.shopLine = ''; const b = $('#shop-stage .bubble'); if (b) b.remove(); }, 2800);
}
function tryOn(charId, of, mood) {
  return `<div class="tryon">${sceneSVG(S.scene)}<div class="actors n1"><div class="actor jump">${charSVG(charId, of, { mood: mood || 'happy' })}</div></div></div>`;
}

/* ---------- прогресс и настройки ---------- */
function renderStats() {
  const lv = levelInfo(), t = totals(), all = t[0] + t[1] + t[2];
  const days = []; const now = new Date();
  for (let i = 6; i >= 0; i--) { const d = new Date(now); d.setDate(d.getDate() - i); const k = dayKey(d); days.push({ k, n: (S.days[k] || {}).cards || 0, d: d.toLocaleDateString('ru-RU', { weekday: 'short' }).slice(0, 2), now: i === 0 }); }
  const max = Math.max(10, ...days.map(d => d.n));
  const pool = [];
  for (const l of allLangs()) for (const w of words(l.id).list) pool.push({ w, l });
  const best = pool.filter(x => x.w.b >= 1 && x.w.r > 0).sort((a, b) => (b.w.b - a.w.b) || (b.w.r - a.w.r) || (a.w.x - b.w.x)).slice(0, 5);
  const hard = pool.filter(x => x.w.x > 0).sort((a, b) => (b.w.x - a.w.x) || (a.w.b - b.w.b)).slice(0, 5);
  const topW = x => `<div class="top-w"><b>${esc(x.w.w)}</b><span>${esc(x.w.t)} · ${esc(x.l.name)}</span></div>`;
  const sw = (key, label, sub) => `<div class="row"><div class="row-main"><div class="row-title">${label}</div>${sub ? `<div class="row-sub">${sub}</div>` : ''}</div><button class="switch" role="switch" aria-checked="${!!S.set[key]}" aria-label="${label}" data-act="toggle" data-key="${key}"></button></div>`;
  const seg = (key, label, opts) => `<div class="row stack"><div class="row-title">${label}</div><div class="seg">${opts.map(o => `<button data-act="seg" data-key="${key}" data-val="${o[0]}" aria-pressed="${String(S.set[key]) === String(o[0])}">${o[1]}</button>`).join('')}</div></div>`;
  const acc = S.stats.cards ? Math.round((S.stats.right / S.stats.cards) * 100) : 0;
  $('#scr-stats').innerHTML = `<div class="col">
<header class="top"><div><p class="eyebrow">Что уже в голове</p><h1 class="title">Прогресс</h1></div><div class="top-pills">${streakPill()}${coinPill()}</div></header>
<section class="card level"><div class="level-n">${lv.L}</div><div class="level-main"><div class="row-title">${esc(lv.title)}</div><div class="lvl" style="margin-top:2px"><span>до уровня ${lv.L + 1}</span><span class="num">${lv.cur}/${lv.need} XP</span></div><div class="bar"><i style="width:${lv.pct * 100}%"></i></div></div></section>
<div class="tri"><div class="tri-box r"><b>${t[0]}</b><span>Не знаю</span></div><div class="tri-box o"><b>${t[1]}</b><span>Учу</span></div><div class="tri-box g"><b>${t[2]}</b><span>Знаю</span></div></div>
<section class="card"><h2 class="h2">Карточки за неделю</h2><div class="week">${days.map(d => `<div class="wk${d.n ? ' has' : ''}${d.now ? ' now' : ''}"><span class="wk-n">${d.n || ''}</span><span class="wk-b" style="height:${Math.max(4, (d.n / max) * 76)}%"></span><span class="wk-d">${d.d}</span></div>`).join('')}</div></section>
<div class="group"><div class="row"><div class="row-main"><div class="row-title">Сегодня в тестах</div><div class="bar${overLimit() ? ' gold' : ''}"><i style="width:${clamp(studyMin() / DAY_LIMIT_MIN, 0, 1) * 100}%"></i></div></div><span class="row-val num">${studyMin()} из ${DAY_LIMIT_MIN} мин</span></div><div class="row"><div class="row-main"><div class="row-title">Всего слов</div></div><span class="row-val num">${all}</span></div><div class="row"><div class="row-main"><div class="row-title">Пройдено карточек</div></div><span class="row-val num">${nf(S.stats.cards)}</span></div><div class="row"><div class="row-main"><div class="row-title">Верно с первого раза</div></div><span class="row-val num">${acc}%</span></div><div class="row"><div class="row-main"><div class="row-title">Лучшее комбо</div></div><span class="row-val num">${S.stats.bestCombo}</span></div><div class="row"><div class="row-main"><div class="row-title">Лучшая серия</div></div><span class="row-val num">${daysN(Math.max(S.streak.best, S.streak.n))}</span></div><div class="row"><div class="row-main"><div class="row-title">Рекорд в «Молнии»</div></div><span class="row-val num">${S.stats.blitzBest}</span></div></div>
${best.length || hard.length ? `<section class="card tops"><div class="top-list g"><h3>Знаю лучше всего</h3>${best.length ? best.map(topW).join('') : '<span class="row-sub">Появятся после первых тестов</span>'}</div><div class="top-list r"><h3>Даются тяжело</h3>${hard.length ? hard.map(topW).join('') : '<span class="row-sub">Пока ни одной ошибки</span>'}</div></section>` : ''}
<section><h2 class="h2">Достижения · ${Object.keys(S.ach).length}/${ACHS.length}</h2><div class="achs">${ACHS.map(a => `<div class="ach${S.ach[a.id] ? ' got' : ''}"><span class="ach-ic">${icon(S.ach[a.id] ? 'star' : 'lock', 20)}</span><b>${esc(a.name)}</b><span>${esc(a.text)}</span></div>`).join('')}</div></section>
<section><h2 class="h2">Настройки</h2><div class="group">
${sw('sound', 'Звуки')}${sw('haptic', 'Вибрация')}${sw('reveal', 'Перевод после ответа', 'Коротко показывать слово, перевод и заметку')}${Speech.can() ? sw('speak', 'Произносить слова', 'Озвучивать каждую новую карточку') : ''}
${seg('dir', 'Что показывать на карточке', [['fwd', 'Слово'], ['rev', 'Перевод'], ['mix', 'Вперемешку']])}
${seg('size', 'Карточек в сессии', [[10, '10'], [15, '15'], [20, '20'], [30, '30']])}
${seg('goal', 'Цель дня, XP', [[30, '30'], [50, '50'], [100, '100'], [150, '150']])}
</div></section>
<section><h2 class="h2">Обучение</h2><div class="group"><button class="row" data-act="ob-open"><span class="row-ic">${icon('target', 19)}</span><span class="row-main"><span class="row-title">Основной язык и уровень</span><span class="row-sub" style="display:block">${S.mainLang && langById(S.mainLang) ? esc(langById(S.mainLang).name) + (S.level ? ' · ' + esc(S.level) : '') : 'не выбран'}</span></span></button></div></section>
<section><h2 class="h2">Данные</h2><div class="group">
<div class="row"><span class="row-ic">${icon('cloud', 19)}</span><div class="row-main"><div class="row-title" id="sync-status">${esc(syncText())}</div></div></div>
${window.acctRow ? window.acctRow() : ''}<button class="row" data-act="backup"><span class="row-ic green">${icon('copy', 19)}</span><span class="row-main"><span class="row-title">Резервная копия</span><span class="row-sub" style="display:block">Скопировать прогресс или перенести с другого устройства</span></span></button>
<button class="row" data-act="reset-all"><span class="row-ic" style="background:var(--red-soft);color:var(--red-ink)">${icon('trash', 19)}</span><span class="row-main"><span class="row-title">Начать с нуля</span></span></button>
</div></section>
<div class="share-row"><claude-share></claude-share></div>
<p class="foot">Lexify ${APP_VER}</p>
</div>`;
}
/* Резервная копия: base64 + подпись, чтобы её нельзя было подправить руками */
function sig(str) {
  let h1 = 0xdeadbeef ^ 0x5a17, h2 = 0x41c6ce57 ^ 0x5a17;
  for (let i = 0; i < str.length; i++) { const c = str.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (h2 >>> 0).toString(36) + (h1 >>> 0).toString(36);
}
const B64 = { enc: s => btoa(unescape(encodeURIComponent(s))), dec: s => decodeURIComponent(escape(atob(s))) };
function packBackup(obj) { const j = JSON.stringify(obj); return 'STD1.' + B64.enc(j) + '.' + sig('studiare·' + j); }
function unpackBackup(text) {
  const t = String(text || '').trim().replace(/\s+/g, '');
  const m = /^STD1\.([A-Za-z0-9+/=]+)\.([a-z0-9]+)$/.exec(t);
  if (!m) return null;
  let j; try { j = B64.dec(m[1]); } catch (e) { return false; }
  if (sig('studiare·' + j) !== m[2]) return false;
  try { return JSON.parse(j); } catch (e) { return false; }
}
function backupSheet() {
  const data = packBackup({ app: 'studiare', v: 1, p: S, w: W });
  sheet(`<h2 class="sheet-title">Резервная копия</h2><p class="sheet-text">Скопируй этот текст и сохрани в заметках. Чтобы перенести прогресс, вставь его в поле ниже на другом устройстве.</p>
<div><label class="label" for="bk-out">Твой прогресс</label><textarea class="field" id="bk-out" rows="3" readonly style="min-height:84px;font-size:12px"></textarea></div>
<button class="btn btn-tint" data-act="bk-copy">${icon('copy', 19)}Скопировать</button>
<div><label class="label" for="bk-in">Восстановить из копии</label><textarea class="field" id="bk-in" rows="3" style="min-height:84px;font-size:12px" placeholder="Вставь сюда сохранённый текст" spellcheck="false"></textarea></div>
<button class="btn btn-soft" data-act="bk-restore">Восстановить</button><button class="btn btn-soft" data-act="close">Закрыть</button>`);
  $('#bk-out').value = data;
}
function showIntro() {
  sheet(`<div class="hero-actor actor wave">${charSVG('mochi', {}, { mood: 'happy' })}</div>
<div class="center" style="display:flex;flex-direction:column;gap:6px"><h2 class="sheet-title">Привет! Я Мочи</h2><p class="sheet-text">Буду учить слова вместе с тобой.</p></div>
<div class="intro-list">
<div class="intro-item"><span class="row-ic">${icon('cards', 20)}</span><span><b>Листай карточки.</b> Вправо — знаю, влево — не знаю.</span></div>
<div class="intro-item"><span class="row-ic green">${icon('sparkle', 20)}</span><span><b>Я слежу за памятью</b> и сам подбираю, что и когда повторить.</span></div>
<div class="intro-item"><span class="row-ic gold">${icon('shirt', 20)}</span><span><b>За ответы идут монеты.</b> На них одеваем меня и зовём друзей на поле. Держи ${nf(START_COINS)} для начала.</span></div>
</div><button class="btn btn-primary btn-lg" data-act="intro-ok">Начать</button>`, { modal: true });
}

/* =====================================================================
   ТЕСТ
   ===================================================================== */
const T = { on: false };
const comboMult = c => (c >= 10 ? 3 : c >= 6 ? 2 : c >= 3 ? 1.5 : 1);
const fit = t => { const n = Array.from(String(t)).reduce((a, ch) => a + (ch.charCodeAt(0) > 0x2E80 ? 2 : 1), 0); return n <= 9 ? '' : n <= 16 ? 'm' : n <= 28 ? 's' : 'xs'; };

/* Тема колоды: 'all' — все вперемешку, 'own' — свои слова без темы, иначе id из VOCAB_TAGS (поле w.g) */
const deckTopic = lang => ((S.ext.topic && S.ext.topic[lang]) || 'all');
function topicWords(lang, t) {
  t = t || deckTopic(lang);
  const list = words(lang).list;
  if (t === 'all') return list;
  if (t === 'focus') { const out = list.filter(w => w.f); return out.length ? out : list; }
  const out = list.filter(w => (t === 'own' ? !w.g : w.g === t));
  return out.length ? out : list;
}
const tagName = id => ((typeof VOCAB_TAGS !== 'undefined' && VOCAB_TAGS.find(t => t.id === id)) || { name: id }).name;
function topicChips(lang) {
  const list = words(lang).list, cnt = {};
  let own = 0, foc = 0;
  for (const w of list) { if (w.f) foc++; if (w.g) cnt[w.g] = (cnt[w.g] || 0) + 1; else own++; }
  const tags = Object.keys(cnt);
  if (!tags.length && !foc) return '';
  let cur = deckTopic(lang);
  if (cur === 'focus' && !foc) cur = 'all';
  if (cur !== 'all' && cur !== 'own' && cur !== 'focus' && !cnt[cur]) cur = 'all';
  const chip = (id, name, n, cls) => `<button class="cat topic-chip${cls ? ' ' + cls : ''}" data-act="deck-topic" data-id="${esc(id)}" aria-selected="${cur === id}">${esc(name)}${n != null ? ` <small class="num">${n}</small>` : ''}</button>`;
  return `<div class="cats topic-row" role="tablist" aria-label="Тема тренировки">${chip('all', 'Все вперемешку')}${foc ? chip('focus', 'На изучении', foc, 'chip-focus') : ''}${own ? chip('own', 'Свои слова', own) : ''}${tags.sort((a, b) => cnt[b] - cnt[a]).map(t => chip(t, tagName(t), cnt[t])).join('')}</div>`;
}
function buildQueue(langId, size) {
  const now = Date.now(), list = topicWords(langId), uLv = userLevel(langId);
  /* «слишком лёгкое»: освоено (box ≥4) и на 2+ уровня ниже текущего — не навязываем */
  const easy = w => uLv >= 2 && w.b >= 4 && w.lv && lvIndex(w.lv) <= uLv - 2;
  const rev = list.filter(w => w.d <= now && w.b > 0).sort((a, b) => a.d - b.d);
  const red = list.filter(w => w.d <= now && w.b === 0).sort((a, b) => ((b.s > 0) - (a.s > 0)) || (a.c - b.c));
  const nRev = Math.min(rev.length, Math.max(Math.ceil(size * 0.5), size - red.length));
  let es = rev.slice(0, nRev).concat(red.slice(0, size - nRev)).map(w => ({ w, early: false }));
  if (es.length < size) {
    const rest = list.filter(w => w.d > now).sort((a, b) => (a.b - b.b) || (a.d - b.d)).slice(0, size - es.length);
    es = es.concat(rest.map(w => ({ w, early: true })));
  }
  /* проверка памяти: известные слова, которые дольше всех не показывались */
  const chk = list.filter(w => w.b >= 4 && !easy(w) && !es.some(x => x.w === w) && now - (w.l || w.c || 0) > 3 * DAY)
    .sort((a, b) => (a.l || a.c || 0) - (b.l || b.c || 0)).slice(0, Math.max(1, Math.round(size * 0.12)));
  for (const w of chk) es.push({ w, early: false, check: true });
  if (S.wanted && S.wanted.lang === langId) {
    const ww = list.find(w => w.i === S.wanted.id);
    if (ww) { let e = es.find(x => x.w === ww); if (!e) { e = { w: ww, early: ww.d > now }; es.push(e); } e.hunt = true; }
  }
  shuffle(es);
  for (const e of es) { e.dir = S.set.dir === 'mix' ? (Math.random() < 0.5 ? 'fwd' : 'rev') : S.set.dir; e.again = false; }
  return es;
}
function startTest(langId, mode, o) {
  o = o || {};
  if (!langById(langId)) return;
  const list = topicWords(langId);
  if (!list.length) { toast('Сначала добавь слова'); return; }
  if (mode === 'blitz' && list.length < 4) { toast('Для «Молнии» нужно хотя бы 4 слова'); return; }
  Snd.unlock();
  clearInterval(T.timer); clearTimeout(T.sayT);
  Object.assign(T, { on: true, done: false, mode, lang: langId, combo: 0, maxCombo: 0, coins: 0, xp: 0, right: 0, wrong: 0, first: 0, firstRight: 0, cleared: 0, lock: false, bet: o.bet || 0, lastProof: false, proofs: 0, caught: null, caughtSaid: false, score: 0, answers: 0, before: new Map(), queue: [], card: null, cur: null, flipped: false, left: 60, streakUp: 0 });
  S.lastLang = langId;
  if (mode === 'cards') { T.queue = buildQueue(langId, S.set.size); T.total = T.queue.length; for (const e of T.queue) T.before.set(e.w.i, st(e.w)); }
  if (T.bet) addCoins(-T.bet);
  mark('p');
  const el = $('#test'), blitz = mode === 'blitz';
  el.hidden = false; el.classList.remove('out');
  el.innerHTML = `<div class="t-wrap">
<header class="t-top"><button class="icon-btn" data-act="t-close" aria-label="Закрыть тест">${icon('x')}</button><div class="t-progress${blitz ? ' time' : ''}" id="t-prog"><i${blitz ? ' style="width:100%"' : ''}></i></div><span class="pill" id="t-coins">${COIN}<b>+0</b></span></header>
${stageHTML({ cls: 't-stage', id: 't-stage', extra: blitz ? `<div class="score" id="t-score">0</div>` : `<div class="combo" id="t-combo" hidden></div>` })}
<div class="deck" id="t-deck"></div>
<div class="t-actions"><button class="t-act no" data-act="t-no"><span class="round">${icon('x', 30)}</span>${blitz ? 'Неверно' : 'Не знаю'}</button>${blitz ? '' : `<button class="t-act mid" data-act="t-flip"><span class="round">${icon('flip', 24)}</span>Перевернуть</button>`}<button class="t-act yes" data-act="t-yes"><span class="round">${icon('check', 30)}</span>${blitz ? 'Верно' : 'Знаю'}</button></div>
</div>`;
  say(T.bet ? 'Пари принято. Проверок будет больше!' : line('start'), 2000);
  if (blitz) {
    nextBlitz();
    T.timer = setInterval(() => { if (!T.on || T.done) return; T.left -= 0.25; const i = $('#t-prog i'); if (i) i.style.width = clamp(T.left / 60, 0, 1) * 100 + '%'; if (T.left <= 0) finishBlitz(); }, 250);
  } else showCards(false);
}
function say(text, ms) {
  const stg = $('#t-stage'); if (!stg) return;
  const old = stg.querySelector('.bubble'); if (old) old.remove();
  const b = document.createElement('div'); b.className = 'bubble'; b.textContent = text; stg.appendChild(b);
  clearTimeout(T.sayT); T.sayT = setTimeout(() => b.remove(), ms || 1900);
}
function react(kind, mood) {
  $$('#t-stage .actor').forEach(a => {
    const svg = a.querySelector('.chr'); if (!svg) return;
    svg.dataset.mood = mood; a.classList.remove('jump', 'droop'); void a.offsetWidth; a.classList.add(kind);
    clearTimeout(a._t); a._t = setTimeout(() => { a.classList.remove(kind); svg.dataset.mood = T.combo >= 6 ? 'happy' : 'idle'; }, 820);
  });
}
function floatCoin(n) {
  const pill = $('#t-coins'), wrap = $('#test .t-wrap'); if (!pill || !wrap) return;
  pill.querySelector('b').textContent = '+' + nf(T.coins);
  pill.classList.remove('bump'); void pill.offsetWidth; pill.classList.add('bump');
  const r = pill.getBoundingClientRect(), wr = wrap.getBoundingClientRect();
  const f = document.createElement('div'); f.className = 'float-coin'; f.innerHTML = `+${n}`;
  f.style.top = r.bottom - wr.top + 6 + 'px'; f.style.right = wr.right - r.right + 'px';
  wrap.style.position = 'relative'; wrap.appendChild(f); setTimeout(() => f.remove(), 900);
}
function updateTop() {
  const i = $('#t-prog i'); if (i && T.mode === 'cards') i.style.width = (T.total ? (T.cleared / T.total) * 100 : 0) + '%';
  const cb = $('#t-combo'), stg = $('#t-stage');
  if (cb) {
    if (T.combo >= 3) { cb.hidden = false; cb.innerHTML = `×${comboMult(T.combo)}<small>${T.combo} подряд</small>`; cb.classList.remove('bump'); void cb.offsetWidth; cb.classList.add('bump'); }
    else cb.hidden = true;
  }
  if (stg) { const fever = T.combo >= 6; stg.classList.toggle('fever', fever); $$('.actor', stg).forEach(a => a.classList.toggle('dance-' + S.dance, fever)); }
  const sc = $('#t-score'); if (sc) sc.textContent = T.score;
}

/* ---------- «Учить отдельно» (колода «На изучении») и «Пояснить глубже» ---------- */
/* пример к слову: из самого слова, иначе из общей базы примеров VOCAB_EX[lang][слово] */
function exData(w, lang) {
  if (!w) return { e: '', et: '', p: '', n: '' };
  if (w.e || w.p) return { e: w.e || '', et: w.et || '', p: w.p || '', n: w.n || '' };
  let m = null;
  try { const L = lang || (typeof T !== 'undefined' && T.lang); if (typeof VOCAB_EX !== 'undefined' && VOCAB_EX && L && VOCAB_EX[L]) m = VOCAB_EX[L][String(w.w).trim().toLowerCase()]; } catch (e) { /* нет базы */ }
  return m ? { e: m[0] || '', et: m[1] || '', p: m[2] || '', n: w.n || '' } : { e: '', et: '', p: '', n: w.n || '' };
}
function explainable(w, lang) { const d = exData(w, lang); return !!(d.e || d.p || (w && w.n && String(w.n).length > 1)); }
function explainHTML(w, lang) {
  const d = exData(w, lang);
  if (!(d.e || d.p || (w && w.n && String(w.n).length > 1))) return '';
  let r = '';
  if (d.p) r += `<span class="xp-pos">${esc(d.p)}</span>`;
  if (w.n) r += `<div class="xp-note">${esc(w.n)}</div>`;
  if (d.e) r += `<div class="xp-ex"><b>${esc(d.e)}</b>${d.et ? `<span>${esc(d.et)}</span>` : ''}</div>`;
  return `<div class="xplain" hidden>${r}</div>`;
}
const focusBtn = w => `<button class="icon-btn sm fbtn${w.f ? ' on' : ''}" data-act="t-focus" aria-label="Учить отдельно" aria-pressed="${!!w.f}">${icon('flag', 16)}</button>`;
const explainBtn = w => explainable(w) ? `<button class="icon-btn sm" data-act="t-explain" aria-label="Пояснить">${icon('book', 16)}</button>` : '';
/* слово текущей карточки/блица — для кнопок на ней */
const curWord = () => (T.mode === 'blitz' ? (T.cur && T.cur.w) : (T.queue && T.queue[0] && T.queue[0].w)) || null;
function toggleFocus() {
  const w = curWord(); if (!w) return;
  w.f = !w.f; mark(T.lang); mark('p'); Snd.play('tap'); vib(8);
  $$('#t-deck .fbtn').forEach(b => { b.classList.toggle('on', !!w.f); b.setAttribute('aria-pressed', String(!!w.f)); });
  toast(w.f ? `${icon('flag', 18)}<span>В колоду «На изучении»</span>` : '<span>Убрано из «На изучении»</span>', 1600);
}
function toggleExplain() {
  const p = $('#t-deck .fcard:not(.gone) .xplain'); if (!p) return;
  p.hidden = !p.hidden; Snd.play('tap');
}
addCSS('.fbtn.on{color:var(--red-ink);background:var(--red-soft)}.chip-focus[aria-selected="true"]{background:var(--red-ink);color:#fff}'
  + '.xplain{margin-top:10px;padding:10px 12px;border-radius:14px;background:var(--surface-2,rgba(127,127,127,.1));text-align:left;font-size:13.5px;line-height:1.4;display:flex;flex-direction:column;gap:6px}'
  + '.xp-pos{align-self:flex-start;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.3px;color:var(--fg-2);background:rgba(127,127,127,.14);padding:2px 8px;border-radius:8px}'
  + '.xp-note{color:var(--fg-2)}.xp-ex b{display:block;font-weight:600}.xp-ex span{display:block;color:var(--fg-2);margin-top:2px}');
function cardEl(e) {
  const l = langById(T.lang), rev = e.dir === 'rev';
  const front = rev ? e.w.t : e.w.w, back = rev ? e.w.w : e.w.t;
  const tags = (e.hunt ? `<span class="tag hunt">Розыск</span>` : '') + (e.check && !e.again ? `<span class="tag check">Проверка памяти</span>` : '') + (e.again ? `<span class="tag again">Ещё раз</span>` : e.w.s === 0 ? `<span class="tag new">Новое</span>` : '');
  const spk = Speech.can() ? `<button class="icon-btn sm" data-act="t-speak" aria-label="Произнести">${icon('speaker', 18)}</button>` : '';
  const head = `<span class="fc-lang"><span class="flag sm">${flagSVG(l)}</span>${rev ? 'Как это будет: ' : ''}${esc(l.name)}</span>`;
  const d = document.createElement('div');
  d.className = 'fcard skin-' + S.skin;
  d.innerHTML = `<div class="fcard-in"><div class="face front"><div class="fc-top">${head}${tags}<span class="grow"></span>${rev ? '' : spk}</div><div class="fc-word ${fit(front)}">${esc(front)}</div>${!rev && e.w.n ? `<div class="fc-note">${esc(e.w.n)}</div>` : ''}<div class="fc-foot">${rev ? 'Вспомни слово и нажми' : 'Нажми, чтобы увидеть перевод'}</div></div>`
    + `<div class="face back"><div class="fc-top"><span class="back-label">${rev ? esc(l.name) : 'Перевод'}</span><span class="grow"></span>${focusBtn(e.w)}${explainBtn(e.w)}<button class="icon-btn sm" data-act="t-note" aria-label="Заметка к слову">${icon('edit', 16)}</button>${rev ? spk : ''}</div><div class="fc-word ${fit(back)}">${esc(back)}</div>${e.w.n && !explainable(e.w) ? `<div class="fc-note">${esc(e.w.n)}</div>` : ''}<div class="fc-sub">${esc(front)}</div>${explainHTML(e.w)}<div class="fc-foot">Вправо — знаю, влево — не знаю</div></div></div>`
    + `<div class="stamp yes">Знаю</div><div class="stamp no">Не знаю</div>`;
  return d;
}
function showCards(anim) {
  const deck = $('#t-deck'); if (!deck) return;
  $$('.fcard:not(.gone)', deck).forEach(c => c.remove());
  const cur = T.queue[0], nxt = T.queue[1];
  if (nxt) { const n = cardEl(nxt); n.classList.add('under'); n.setAttribute('aria-hidden', 'true'); deck.appendChild(n); }
  if (cur) {
    const c = cardEl(cur); if (anim) c.classList.add('rise');
    deck.appendChild(c); bindSwipe(c); T.card = c; T.flipped = false;
    if (S.set.speak && cur.dir !== 'rev') Speech.say(cur.w.w, langById(T.lang));
  }
}
function bindSwipe(card) {
  let sx = 0, sy = 0, dx = 0, dy = 0, drag = false, moved = false, t0 = 0, pid = null;
  card.addEventListener('pointerdown', ev => {
    if (T.lock || ev.target.closest('button')) return;
    pid = ev.pointerId; try { card.setPointerCapture(pid); } catch (e) { /* не страшно */ }
    sx = ev.clientX; sy = ev.clientY; dx = dy = 0; drag = true; moved = false; t0 = performance.now();
    card.classList.remove('settle', 'rise'); card.classList.add('dragging');
  });
  card.addEventListener('pointermove', ev => {
    if (!drag || ev.pointerId !== pid) return;
    dx = ev.clientX - sx; dy = ev.clientY - sy;
    if (Math.abs(dx) > 7 || Math.abs(dy) > 7) moved = true;
    if (!moved) return;
    card.style.transform = `translate(${dx}px, ${dy * 0.3}px) rotate(${dx / 20}deg)`;
    const p = clamp(Math.abs(dx) / 100, 0, 1);
    card.style.setProperty('--yes', dx > 0 ? p : 0); card.style.setProperty('--no', dx < 0 ? p : 0);
  });
  const end = ev => {
    if (!drag || (ev.pointerId != null && ev.pointerId !== pid)) return;
    drag = false; card.classList.remove('dragging');
    if (ev.type === 'pointercancel') moved = true, dx = 0;
    if (!moved) { if (T.mode === 'cards') flipCard(); return; }
    const v = dx / Math.max(1, performance.now() - t0);
    if (dx > 88 || (dx > 36 && v > 0.55)) fling(card, 1);
    else if (dx < -88 || (dx < -36 && v < -0.55)) fling(card, -1);
    else { card.classList.add('settle'); card.style.transform = ''; card.style.setProperty('--yes', 0); card.style.setProperty('--no', 0); }
  };
  card.addEventListener('pointerup', end); card.addEventListener('pointercancel', end);
}
function flipCard() {
  if (!T.on || T.lock || !T.card || T.mode !== 'cards') return;
  T.flipped = !T.flipped; T.card.classList.toggle('flipped', T.flipped);
  Snd.play('flip'); vib(6);
  const e = T.queue[0];
  if (T.flipped && e && S.set.speak && e.dir === 'rev') Speech.say(e.w.w, langById(T.lang));
}
function fling(card, dir) {
  if (T.lock) return;
  T.lock = true; vib(12);
  flyOut(card, dir);
  setTimeout(() => { if (!T.on) return; if (T.mode === 'blitz') blitzAnswer(dir > 0); else cardAnswer(dir > 0); }, 240);
}
function swipeBtn(dir) { if (T.on && !T.lock && !T.done && T.card) fling(T.card, dir); }

function wantProof(e) {
  if (e.again || T.lastProof) return false;
  if (words(T.lang).list.length < 4) return false;
  if (T.bet) return Math.random() < 0.5;
  if (e.early || T.first < 2) return false;
  return Math.random() < (e.w.s === 0 ? 0.4 : 0.22);
}
function askProof(e) {
  return new Promise(res => {
    const key = e.dir === 'rev' ? 'w' : 't', correct = e.w[key];
    const seen = new Set([norm(correct)]), opts = [correct];
    for (const x of shuffle(words(T.lang).list.slice())) { const v = x[key]; if (!seen.has(norm(v))) { seen.add(norm(v)); opts.push(v); if (opts.length === 4) break; } }
    if (opts.length < 3) { res(null); return; }
    shuffle(opts);
    say(line('proofAsk'), 2600);
    $$('#t-stage .chr').forEach(c => { c.dataset.mood = 'wow'; });
    const sh = sheet(`<div class="center" style="display:flex;flex-direction:column;gap:6px"><span class="rar-tag e">${icon('target', 16)}Докажи!</span><p class="sheet-text">${e.dir === 'rev' ? 'Как это сказать?' : 'Что это значит?'}</p></div><div class="proof-word">${esc(e.dir === 'rev' ? e.w.t : e.w.w)}</div><div class="opts">${opts.map((o, i) => `<button class="opt" data-i="${i}">${esc(o)}</button>`).join('')}</div>`, { modal: true });
    let done = false;
    sh.addEventListener('click', ev => {
      const b = ev.target.closest('.opt'); if (!b || done) return;
      done = true;
      const ok = opts[+b.dataset.i] === correct;
      b.classList.add(ok ? 'ok' : 'bad');
      if (!ok) $$('.opt', sh).forEach(x => { if (opts[+x.dataset.i] === correct) x.classList.add('ok'); });
      Snd.play(ok ? 'proof' : 'wrong'); vib(ok ? 15 : [30, 40, 30]);
      setTimeout(() => { closeSheet(sh); res(ok); }, ok ? 520 : 1350);
    });
  });
}
function huntStep(w) {
  w.h = (w.h || 0) + 1;
  if (w.h < 3) return;
  const reward = 30 + 10 * Math.min(w.x, 9);
  addCoins(reward); T.coins += reward; S.stats.caught++; T.caught = { w, reward };
  S.wanted = null; pickWanted();
  toast(`${icon('target', 18)}<span>Слово «${esc(w.w)}» поймано · <b>+${reward}</b></span>`, 3400);
}
async function cardAnswer(know) {
  const e = T.queue.shift(); if (!e) return;
  const w = e.w, now = Date.now(), first = !e.again;
  let proofOK = false, proofFail = false;
  if (know && wantProof(e)) {
    const ok = await askProof(e);
    if (!T.on) return;
    if (ok === true) proofOK = true; else if (ok === false) { proofFail = true; know = false; }
    T.lastProof = ok !== null;
  } else T.lastProof = false;
  const wasRed = w.b === 0, prevSeen = w.s;
  w.l = now;
  if (first) { w.s++; T.first++; S.daily.cards++; S.daily.c.cards++; dayRec().cards++; S.stats.cards++; }
  let coins = 0, xp = 0;
  if (know) {
    T.cleared++;
    if (!first) { w.d = now; coins = 1; xp = 2; }
    else {
      T.firstRight++; T.right++; S.stats.right++; S.daily.c.right++; dayRec().right++;
      T.combo++; T.maxCombo = Math.max(T.maxCombo, T.combo);
      if (e.early) { coins = 1; xp = 2; }
      else {
        w.r++; w.k = (w.k || 0) + 1;
        w.b = prevSeen === 0 && w.b === 0 ? 2 : Math.min(w.b + 1, 7);
        if (proofOK) w.b = Math.min(w.b + 1, 7);
        w.d = now + IV[w.b];
        coins = 3 + (w.b >= 5 ? 2 : w.b >= 4 ? 1 : 0); xp = 5;
        if (wasRed) S.daily.c.promote++;
        S.chest.p++;
        if (S.chest.p >= CHEST_NEED) { S.chest.p -= CHEST_NEED; S.chest.n = (S.chest.n || 0) + 1; giveChest(S.chest.n % 4 === 0 ? 'silver' : 'wood'); toast(`${icon('gift', 18)}<span>Сундук готов! Открой на главной</span>`, 3000); }
      }
      if (proofOK) { coins += 5; xp += 3; S.stats.proofs++; S.daily.c.proof++; T.proofs++; }
      coins = Math.round(coins * comboMult(T.combo) * setMult());
      if (e.hunt) huntStep(w);
    }
  } else {
    T.wrong++; T.combo = 0; xp = 1;
    if (first) { S.stats.wrong++; w.x++; w.k = 0; w.b = w.b >= 4 ? 1 : 0; if (e.hunt) w.h = 0; }
    w.d = now;
    T.queue.splice(Math.min(T.queue.length, 2 + rnd(3)), 0, { w, early: false, again: true, dir: e.dir, hunt: false });
  }
  S.daily.c.combo = Math.max(S.daily.c.combo, T.combo); S.stats.bestCombo = Math.max(S.stats.bestCombo, T.combo);
  if (coins) { T.coins += coins; addCoins(coins); floatCoin(coins); }
  T.xp += xp; addXP(xp);
  const su = touchStreak(); if (su) T.streakUp = su;
  mark(T.lang); mark('p');
  revealWord(w, know);
  if (know) {
    Snd.play('right', T.combo); vib(14); react('jump', 'happy');
    if (proofOK) say(line('proofOk', { w }));
    else if (T.caught && !T.caughtSaid) { T.caughtSaid = true; say(line('caught'), 2600); FX.burst(); }
    else if (first && T.combo === 3) say(line('combo3'));
    else if (first && T.combo === 6) { say(line('combo6')); FX.burst(null, window.innerHeight * 0.25, 40); }
    else if (first && T.combo === 10) { say(line('combo10'), 2400); FX.burst(); }
    else if (!first) say(line('again', { w }));
    else { const h = coachOnly('right', { w }); if (h) say(h, 2300); else if (Math.random() < 0.22) say(pick(PHRASES.right)); }
  } else {
    Snd.play('wrong'); vib([20, 30, 20]); react('droop', 'sad');
    if (proofFail) say(line('proofFail', { w }), 2400); else { const h = coachOnly('wrong', { w }); if (h) say(h, 2600); else if (Math.random() < 0.6) say(pick(PHRASES.wrong)); }
  }
  updateTop();
  if (T.queue.length) { showCards(true); T.lock = false; } else finishCards();
}
function resultsHTML(title, bubble, boxes, moves, again) {
  return `<div class="t-wrap">
<header class="t-top"><button class="icon-btn" data-act="t-close" aria-label="Закрыть">${icon('x')}</button><div class="t-progress"><i style="width:100%"></i></div><span class="pill">${COIN}<b>+${nf(T.coins)}</b></span></header>
${stageHTML({ cls: 't-stage', id: 't-stage', mood: 'happy', anim: 'dance-' + S.dance, bubble })}
<div class="results"><h2 class="res-title">${esc(title)}</h2>
<div class="res-grid">${boxes.map(b => `<div class="res-box"><b>${b[0]}</b><span>${b[1]}</span></div>`).join('')}</div>
${moves.length ? `<div class="res-moves">${moves.join('')}</div>` : ''}
<div class="res-foot"><button class="btn btn-primary btn-lg" data-act="t-again">${again}</button><button class="btn btn-soft" data-act="t-close">Готово</button></div></div></div>`;
}
function finishCards() {
  T.done = true; T.lock = true;
  const hour = new Date().getHours();
  if (T.wrong === 0 && T.first >= 8) S.daily.c.perfect++;
  S.stats.sessions++;
  if (hour >= 23 || hour < 4) S.stats.owl = 1;
  const acc = T.first ? T.firstRight / T.first : 0;
  const moves = [];
  if (T.bet) {
    if (acc >= 0.8) { addCoins(T.bet * 2); T.coins += T.bet * 2; moves.push(`<span class="move s">${COIN}Пари выиграно · +${T.bet * 2}</span>`); }
    else moves.push(`<span class="move r">Пари проиграно · −${T.bet}</span>`);
  }
  let up1 = 0, up2 = 0, down = 0;
  T.before.forEach((b, id) => { const w = findWord(T.lang, id); if (!w) return; const a = st(w); if (a > b) { if (a === 2) up2++; else up1++; } else if (a < b) down++; });
  if (up1) moves.push(`<span class="move o">+${up1} в «Учу»</span>`);
  if (up2) moves.push(`<span class="move g">+${up2} в «Знаю»</span>`);
  if (down) moves.push(`<span class="move r">${down} ${plural(down, 'вернулось', 'вернулись', 'вернулись')} назад</span>`);
  if (T.streakUp) moves.push(`<span class="move s">${icon('flame', 15)}Серия ${daysN(S.streak.n)}</span>`);
  if (T.caught) moves.push(`<span class="move s">${icon('target', 15)}Поймано: ${esc(T.caught.w.w)}</span>`);
  for (const f of HOOK.finish) { try { f('cards'); } catch (e) { /* модуль */ } }
  mark('p'); checkAch();
  const bubble = line(acc >= 0.9 ? 'finishGreat' : acc >= 0.6 ? 'finishOk' : 'finishHard', { acc });
  $('#test').innerHTML = resultsHTML('Сессия пройдена', bubble, [[`${T.firstRight}/${T.first}`, 'с первого раза'], [`${COIN}+${nf(T.coins)}`, 'монет'], [`+${T.xp}`, 'опыта'], [T.maxCombo, 'лучшее комбо']], moves, 'Ещё сессия');
  Snd.play('win'); FX.burst(null, window.innerHeight * 0.3, acc >= 0.9 ? 120 : 60);
}

/* «Молния»: слово и вариант перевода — вправо, если пара верная */
/* выбор слова для «Молнии» с учётом уровня: освоенные и слишком лёгкие — реже, слова уровня и «на изучении» — чаще */
function blitzWord(list, uLv, avoid) {
  const wt = w => {
    let s = 1;
    if (w.b >= 4) s *= 0.35;
    if (w.f) s *= 1.7;
    if (w.lv && uLv) { const d = lvIndex(w.lv) - uLv; if (d <= -2) s *= 0.12; else if (d === -1) s *= 0.5; else if (d >= 1) s *= 1.3; }
    return Math.max(0.02, s);
  };
  let tot = 0; for (const w of list) if (w !== avoid) tot += wt(w);
  if (!(tot > 0)) return pick(list);
  let r = Math.random() * tot;
  for (const w of list) { if (w === avoid) continue; r -= wt(w); if (r <= 0) return w; }
  return list[list.length - 1] === avoid && list.length > 1 ? list[0] : list[list.length - 1];
}
function nextBlitz() {
  const all = words(T.lang).list, pool = topicWords(T.lang), list = pool.length >= 4 ? pool : all, l = langById(T.lang);
  let w = blitzWord(list, userLevel(T.lang), T.cur && list.length > 1 ? T.cur.w : null);
  let shown = w.t;
  if (Math.random() < 0.5) { const others = all.filter(x => norm(x.t) !== norm(w.t)); if (others.length) shown = pick(others).t; }
  T.cur = { w, shown, truth: norm(shown) === norm(w.t) };
  const deck = $('#t-deck'); if (!deck) return;
  $$('.fcard:not(.gone)', deck).forEach(c => c.remove());
  const d = document.createElement('div');
  d.className = 'fcard rise skin-' + S.skin;
  d.innerHTML = `<div class="fcard-in"><div class="face front"><div class="fc-top"><span class="fc-lang"><span class="flag sm">${flagSVG(l)}</span>${esc(l.name)}</span><span class="grow"></span>${focusBtn(w)}${explainBtn(w)}</div><div class="fc-word ${fit(w.w)}">${esc(w.w)}</div><div class="fc-eq">это</div><div class="fc-word ${fit(shown) || 'm'}">${esc(shown)}</div>${explainHTML(w)}<div class="fc-foot">Вправо — верно, влево — неверно</div></div></div><div class="stamp yes">Верно</div><div class="stamp no">Неверно</div>`;
  deck.appendChild(d); bindSwipe(d); T.card = d;
}
function blitzAnswer(saysTrue) {
  if (!T.on || T.done) return;
  const c = T.cur, ok = saysTrue === c.truth;
  T.answers++;
  if (ok) {
    T.score++; T.combo++; T.maxCombo = Math.max(T.maxCombo, T.combo);
    Snd.play('right', T.combo); vib(12); react('jump', 'happy');
    if (T.combo === 5 || T.combo === 10) say(line('combo6'));
  } else {
    T.combo = 0; T.left = Math.max(0, T.left - 3);
    if (c.w.d > Date.now()) { c.w.d = Date.now(); mark(T.lang); }
    Snd.play('wrong'); vib([20, 30, 20]); react('droop', 'sad');
    say(`${c.w.w} — ${c.w.t}`, 2400);
  }
  updateTop();
  if (T.left <= 0) return finishBlitz();
  nextBlitz(); T.lock = false;
}
function finishBlitz() {
  if (T.done) return;
  T.done = true; T.lock = true; clearInterval(T.timer);
  const full = S.daily.blitzRuns < 3;
  const coins = Math.round(Math.min(T.score, 40) * (full ? 1 : 0.25));
  S.daily.blitzRuns++;
  const record = T.score > S.stats.blitzBest;
  S.stats.blitzBest = Math.max(S.stats.blitzBest, T.score);
  S.daily.c.blitz = Math.max(S.daily.c.blitz, T.score);
  S.daily.cards += T.answers; dayRec().cards += T.answers; S.stats.sessions++;
  T.coins += coins; addCoins(coins); T.xp = T.score; addXP(T.score);
  const su = touchStreak(); if (su) T.streakUp = su;
  for (const f of HOOK.finish) { try { f('blitz'); } catch (e) { /* модуль */ } }
  mark('p'); checkAch();
  const moves = [];
  if (record && T.score > 0) moves.push(`<span class="move s">${icon('star', 15)}Новый рекорд</span>`);
  if (!full) moves.push(`<span class="move o">После трёх забегов в день монет меньше</span>`);
  if (T.streakUp) moves.push(`<span class="move s">${icon('flame', 15)}Серия ${daysN(S.streak.n)}</span>`);
  $('#test').innerHTML = resultsHTML('Время вышло', T.score >= 15 ? 'Молниеносно!' : T.score >= 8 ? 'Хороший темп.' : 'Разогрелись — в следующий раз быстрее.', [[T.score, 'очков'], [S.stats.blitzBest, 'рекорд'], [`${COIN}+${nf(T.coins)}`, 'монет'], [T.maxCombo, 'лучшее комбо']], moves, 'Ещё забег');
  Snd.play('win'); FX.burst(null, window.innerHeight * 0.3, record ? 120 : 50);
}
function closeTest() {
  if (!T.on) return;
  T.on = false; clearInterval(T.timer); clearTimeout(T.sayT);
  $$('#sheets .scrim').forEach(s => s.remove());
  const el = $('#test'); el.classList.add('out');
  setTimeout(() => { el.hidden = true; el.innerHTML = ''; el.classList.remove('out'); }, 260);
  flushLocal(); refreshLine(); render(); Cloud.applyPending();
}
function betSheet() {
  const n = Math.min(words(UI.lang).list.length, S.set.size);
  if (n < 8) { toast('Для пари нужно хотя бы 8 слов'); return; }
  if (S.coins < 10) { toast('Для пари нужно хотя бы 10 монет'); return; }
  const who = charName(S.team[0]);
  const sh = sheet(`<div class="center" style="display:flex;flex-direction:column;gap:6px"><h2 class="sheet-title">Пари с ${esc(who)}</h2><p class="sheet-text">Ответь верно с первого раза на 80% карточек — и ставка удвоится. Проверок «Докажи!» будет больше, так что просто свайпать вправо не выйдет.</p></div>
<div class="stakes">${[10, 25, 50].map(v => `<button class="stake" data-v="${v}" aria-pressed="${v === 10}"${S.coins < v ? ' disabled' : ''}>${v}<small>→ ${v * 2}</small></button>`).join('')}</div>
<button class="btn btn-primary btn-lg" data-go>Спорим!</button><button class="btn btn-soft" data-act="close">Не сегодня</button>`);
  let stake = 10;
  sh.addEventListener('click', ev => {
    const b = ev.target.closest('.stake');
    if (b && !b.disabled) { stake = +b.dataset.v; $$('.stake', sh).forEach(x => x.setAttribute('aria-pressed', String(x === b))); Snd.play('tap'); }
    if (ev.target.closest('[data-go]')) { const lang = UI.lang; sh.remove(); startTest(lang, 'cards', { bet: stake }); }
  });
}

/* =====================================================================
   ДЕЙСТВИЯ
   ===================================================================== */
const ACT = {
  tab: el => go(el.dataset.tab),
  back: () => { UI.lang = null; refreshLine(); renderTabbar(); renderHome(); show('scr-home', 'enter'); },
  'open-lang': el => openLang(el.dataset.id),
  quick: el => { const id = el.dataset.id; if (langById(id)) startTest(id, 'cards'); },
  start: () => startTest(UI.lang, 'cards'),
  'deck-topic': el => { S.ext.topic = S.ext.topic || {}; S.ext.topic[UI.lang] = el.dataset.id; mark('p', false); Snd.play('tap'); const x = $('.topic-row'); const keep = x ? x.scrollLeft : 0; renderLangDyn(); const y = $('.topic-row'); if (y) y.scrollLeft = keep; },
  blitz: () => startTest(UI.lang, 'blitz'),
  bet: () => betSheet(),
  close: el => closeSheet(el.closest('.scrim')),
  'intro-ok': el => { S.intro = true; mark('p'); closeSheet(el.closest('.scrim')); Snd.play('tap'); if (!S.mainLang) setTimeout(() => onboardSheet(1), 260); },
  claim: el => {
    const k = el.dataset.id, q = QUESTS[k], d = S.daily;
    if (!q || d.claimed.includes(k) || (d.c[k] || 0) < q.n) return;
    d.claimed.push(k); addCoins(q.r); Snd.play('coin'); vib(12);
    const r = el.getBoundingClientRect(); FX.burst(r.left + r.width / 2, r.top, 26);
    if (!d.allBonus && d.quests.every(x => d.claimed.includes(x))) { d.allBonus = true; giveChest('silver'); toast(`${icon('gift', 18)}<span>Все задания выполнены — держи серебряный сундук</span>`, 3200); }
    mark('p'); renderHome();
  },
  chest: () => { void 0; { const n = CHEST_NEED - S.chest.p; toast(`До сундука ${n} ${plural(n, 'верный ответ', 'верных ответа', 'верных ответов')}`); } },
  'add-lang': () => addLangSheet(),
  'add-lang-ok': el => {
    const name = ($('#nl-name').value || '').trim(), code = ($('#nl-code').value || '').trim().replace(/[^a-zA-Z-]/g, '');
    if (!name) { $('#nl-name').focus(); return; }
    const l = { id: 'x' + uid(), name: name.slice(0, 24), native: '', tts: code, color: FLAG_COLORS[S.langs.length % FLAG_COLORS.length] };
    S.langs.push(l); W[l.id] = { u: 0, list: [] };
    mark('p'); closeSheet(el.closest('.scrim')); openLang(l.id);
  },
  'lang-menu': () => langMenu(),
  bulk: () => { closeSheet(); setTimeout(bulkSheet, $('#sheets .scrim') ? 240 : 0); },
  'bulk-add': el => { const n = addMany(parseBulk($('#bulk-text').value)); if (n) closeSheet(el.closest('.scrim')); },
  starter: () => { closeSheet(); addMany(STARTER[UI.lang] || []); },
  'board-all': () => { UI.boardAll = true; renderLangDyn(); },
  'my-words': () => myWordsSheet(),
  'copy-words': () => copyStr(myWordsText(UI.lang), 'Слова скопированы'),
  'copy-ai-talk': () => copyStr(aiPrompt(UI.lang, 'talk'), 'Промпт скопирован — вставь в ChatGPT'),
  'copy-ai-story': () => copyStr(aiPrompt(UI.lang, 'story'), 'Промпт скопирован — вставь в ChatGPT'),
  word: el => wordSheet(el.dataset.id),
  'speak-word': el => { const w = findWord(UI.lang, el.dataset.id); if (w) Speech.say(w.w, langById(UI.lang)); },
  'save-word': el => {
    const w = findWord(UI.lang, el.dataset.id); if (!w) return;
    const nw = $('#ed-w').value.trim(), nt = $('#ed-t').value.trim();
    if (!nw || !nt) { toast('Слово и перевод не могут быть пустыми'); return; }
    w.w = nw; w.t = nt; w.n = $('#ed-n').value.trim();
    mark(UI.lang); closeSheet(el.closest('.scrim')); renderLangDyn();
  },
  'reset-word': el => {
    const w = findWord(UI.lang, el.dataset.id); if (!w) return;
    Object.assign(w, { b: 0, d: 0, s: 0, r: 0, x: 0, k: 0, h: 0 });
    mark(UI.lang); closeSheet(el.closest('.scrim')); renderLangDyn(); toast('Слово вернулось в «Не знаю»');
  },
  'del-word': el => {
    const store = words(UI.lang), i = store.list.findIndex(w => w.i === el.dataset.id); if (i < 0) return;
    store.list.splice(i, 1);
    if (S.wanted && S.wanted.id === el.dataset.id) { S.wanted = null; pickWanted(); mark('p'); }
    mark(UI.lang); closeSheet(el.closest('.scrim')); renderLangDyn(); toast('Слово удалено');
  },
  'reset-lang': () => {
    closeSheet();
    setTimeout(() => confirmSheet('Учить всё заново?', 'Слова останутся, но все вернутся в «Не знаю».', 'Обнулить прогресс', () => {
      for (const w of words(UI.lang).list) Object.assign(w, { b: 0, d: 0, s: 0, r: 0, x: 0, k: 0, h: 0 });
      mark(UI.lang); pickWanted(); mark('p'); renderLangDyn();
    }, true), 240);
  },
  'clear-lang': () => {
    const id = UI.lang, custom = S.langs.some(x => x.id === id);
    closeSheet();
    setTimeout(() => confirmTyped('УДАЛИТЬ', custom ? 'Удалить язык?' : 'Удалить все слова?', 'Слова этого языка исчезнут навсегда.', 'Удалить', () => {
      words(id).list = []; mark(id);
      if (custom) S.langs = S.langs.filter(x => x.id !== id);
      if (S.wanted && S.wanted.lang === id) S.wanted = null;
      if (S.lastLang === id) S.lastLang = null;
      pickWanted(); mark('p');
      if (custom) ACT.back(); else renderLangDyn();
    }, true), 240);
  },
  /* гардероб */
  cat: el => { UI.cat = el.dataset.id; Snd.play('tap'); renderShop(); },
  'pick-actor': el => { S.sel = el.dataset.id; mark('p'); Snd.play('tap'); renderShop(); },
  item: el => {
    const it = ITEMS.find(i => i.id === el.dataset.id); if (!it) return;
    if (!own(it.id)) return buySheet('item', it.id);
    const of = outfit(S.sel);
    if (of[it.slot] === it.id) delete of[it.slot]; else of[it.slot] = it.id;
    mark('p'); Snd.play('tap'); vib(8);
    if (UI.tab !== 'shop' || UI.lang) { UI.cat = it.slot; go('shop'); } else renderShop();
  },
  char: el => { const id = el.dataset.id; if (S.chars.includes(id)) charSheet(id); else buySheet('char', id); },
  'char-sel': el => { S.sel = el.dataset.id; mark('p'); closeSheet(el.closest('.scrim')); renderShop(); },
  'char-in': el => {
    const id = el.dataset.id;
    if (S.team.length >= 3) { toast('На поле помещаются трое. Сначала убери кого-нибудь'); return; }
    S.team.push(id); S.sel = id; mark('p'); closeSheet(el.closest('.scrim')); shopSay(line('newFriend')); renderShop();
  },
  'char-out': el => {
    const id = el.dataset.id; if (S.team.length <= 1) return;
    S.team = S.team.filter(x => x !== id); if (S.sel === id) S.sel = S.team[0];
    mark('p'); closeSheet(el.closest('.scrim')); renderShop();
  },
  'char-main': el => { const id = el.dataset.id; S.team = [id].concat(S.team.filter(x => x !== id)); mark('p'); closeSheet(el.closest('.scrim')); renderShop(); },
  scene: el => { const id = el.dataset.id; if (!S.scenes.includes(id)) return buySheet('scene', id); S.scene = id; mark('p'); Snd.play('tap'); renderShop(); },
  bonus: el => buySheet('bonus', el.dataset.id),
  buy: el => buy(el.dataset.kind, el.dataset.id),
  /* настройки */
  toggle: el => { const k = el.dataset.key; S.set[k] = !S.set[k]; el.setAttribute('aria-checked', String(S.set[k])); mark('p'); if (k === 'sound' && S.set.sound) Snd.play('tap'); vib(8); },
  seg: el => { const k = el.dataset.key, v = el.dataset.val; S.set[k] = /^\d+$/.test(v) ? +v : v; mark('p'); Snd.play('tap'); renderStats(); },
  backup: () => backupSheet(),
  'bk-copy': () => {
    const ta = $('#bk-out'); if (!ta) return;
    const done = () => toast('Скопировано');
    const fallback = () => { ta.focus(); ta.select(); toast('Текст выделен — скопируй его'); };
    try { navigator.clipboard.writeText(ta.value).then(done, fallback); } catch (e) { fallback(); }
  },
  'bk-restore': el => {
    const d = unpackBackup($('#bk-in').value);
    if (d === false) { toast('Копия изменена или повреждена — восстановить нельзя'); return; }
    if (!d || d.app !== 'studiare' || !d.p || !d.w) { toast('Это не похоже на копию Lexify'); return; }
    const now = Date.now();
    S = mergeProfile(d.p); rollDay(); S.u = now;
    for (const k of Object.keys(W)) delete W[k];
    for (const l of allLangs()) { const src = d.w[l.id]; W[l.id] = { u: now, list: src && Array.isArray(src.list) ? src.list : [] }; mark(l.id); }
    mark('p'); flushLocal(); closeSheet(el.closest('.scrim')); refreshLine(); renderTabbar(); render(); toast('Прогресс восстановлен');
  },
  'reset-all': () => confirmTyped('УДАЛИТЬ', 'Начать с нуля?', 'Слова, монеты, вещи и персонажи исчезнут на всех устройствах. Вернуть их не получится.', 'Стереть всё', () => {
    const ids = allLangs().map(l => l.id);
    S = defProfile(); S.intro = true; rollDay();
    for (const id of ids) { W[id] = { u: 0, list: [] }; mark(id); }
    mark('p'); flushLocal(); go('home'); toast('Чистый лист. Поехали заново');
  }, true),
  /* тест */
  't-close': () => closeTest(),
  't-yes': () => swipeBtn(1),
  't-no': () => swipeBtn(-1),
  't-flip': () => flipCard(),
  't-focus': () => toggleFocus(),
  't-explain': () => toggleExplain(),
  't-speak': () => { const e = T.queue[0]; if (e) Speech.say(e.w.w, langById(T.lang)); },
  't-again': () => { const l = T.lang, m = T.mode; if (HOOK.again[m]) HOOK.again[m](); else startTest(l, m); },
};

/* ---------- запуск ---------- */
function boot() {
  S = mergeProfile(LS.get('p'));
  for (const l of allLangs()) words(l.id);
  SYNC = LS.get('sync') || {};
  AWAY = S.lastSeen ? Math.floor((Date.now() - S.lastSeen) / DAY) : 0;
  rollDay();
  S.lastSeen = Date.now(); mark('p', false);
  refreshLine(); renderTabbar(); render();

  document.addEventListener('click', e => {
    const el = e.target.closest('[data-act]'); if (!el || el.disabled) return;
    const f = ACT[el.dataset.act]; if (f) f(el, e);
  });
  document.addEventListener('submit', e => { if (e.target && e.target.id === 'add-form') { e.preventDefault(); addWord(); } });
  document.addEventListener('pointerdown', () => Snd.unlock(), { passive: true });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { const s = $('#sheets .scrim:last-child'); if (s && !s._closing && s.querySelector('[data-act="close"]')) closeSheet(s); else if (T.on && !s) closeTest(); return; }
    if (!T.on || $('#sheets .scrim') || /^(INPUT|TEXTAREA)$/.test((e.target && e.target.tagName) || '')) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); swipeBtn(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); swipeBtn(-1); }
    else if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); flipCard(); }
  });
  window.addEventListener('resize', () => { if (FX.cv) FX.size(); });
  window.addEventListener('pagehide', () => { flushLocal(); Cloud.flush(); });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { flushLocal(); Cloud.flush(); }
    else if (rollDay()) { mark('p', false); if (!T.on) { refreshLine(); render(); } }
  });

  const trap = () => { try { history.pushState({ studiare: 1 }, ''); } catch (e) { /* история недоступна */ } };
  trap();
  window.addEventListener('popstate', () => {
    const sh = $('#sheets .scrim:last-child');
    if (sh) { if (!sh._closing && sh.querySelector('[data-act="close"]')) closeSheet(sh); trap(); }
    else if (T.on) { closeTest(); trap(); }
    else if (UI.lang) { ACT.back(); trap(); }
    else if (UI.tab !== 'home') { go('home'); trap(); }
    else { try { history.back(); } catch (e) { /* выходим как обычно */ } }
  });

  /* учёт времени в тестах и дневной лимит */
  let tick = 0;
  setInterval(() => {
    if (!T.on || document.hidden) return;
    const r = dayRec(); r.ms = (r.ms || 0) + 5000;
    if (++tick % 6 === 0) mark('p', false);
  }, 5000);
  const restSheet = () => sheet(`<div class="hero-actor actor">${charSVG(S.team[0], S.outfits[S.team[0]] || {}, { mood: 'sleep' })}</div><div class="center" style="display:flex;flex-direction:column;gap:6px"><h2 class="sheet-title">На сегодня всё</h2><p class="sheet-text">Сегодня уже ${Math.floor(DAY_LIMIT_MIN / 60)} часа занятий — это дневной максимум. Памяти тоже нужен отдых: слова лучше укладываются после сна. Завтра продолжим! Гардероб, кейсы и участок открыты.</p></div><button class="btn btn-primary btn-lg" data-act="close">Хорошо</button>`);
  let wasHidden = true;
  new MutationObserver(() => {
    const t = $('#test'), vis = !t.hidden;
    if (vis && wasHidden && overLimit()) { T.on = false; clearInterval(T.timer); t.hidden = true; t.innerHTML = ''; restSheet(); render(); }
    wasHidden = !vis;
  }).observe($('#test'), { attributes: true, attributeFilter: ['hidden'] });

  Cloud.init(); Speech.init();
  if (!S.intro) setTimeout(() => { if (!S.intro) showIntro(); }, 450);
  else if (!S.mainLang) setTimeout(() => { if (!S.mainLang && !$('#sheets .scrim')) onboardSheet(1); }, 450);
}

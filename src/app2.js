'use strict';
/* =====================================================================
   Lexify — гардероб 2.0: инвентарь, сундуки, кейсы, улучшения, костюмы,
   танцы, скины карточек и анимации ответа
   ===================================================================== */

const ITEM = Object.fromEntries(ITEMS.map(i => [i.id, i]));
const SLOT_NAME = Object.fromEntries(SLOTS.map(s => [s.id, s.name]));
const RAR_N = { c: 0, r: 1, e: 2, l: 3 };

/* ---------- инвентарь ---------- */
function own(id) { return !!(S && S.inv && S.inv[id] > 0); }
function invAdd(id, n) { if (ITEM[id]) S.inv[id] = (S.inv[id] || 0) + (n || 1); }
function invTake(id, n) {
  const left = (S.inv[id] || 0) - (n || 1);
  if (left > 0) { S.inv[id] = left; return; }
  delete S.inv[id];
  for (const c in S.outfits) for (const sl in S.outfits[c]) if (S.outfits[c][sl] === id) delete S.outfits[c][sl];
}
function ownedCount() { return Object.keys(S.inv).filter(id => S.inv[id] > 0 && ITEM[id]).length; }

/* ---------- сундуки разных уровней ---------- */
const CHEST_TIERS = [
  { id: 'wood', name: 'Деревянный сундук', price: 120, col: '#B46A2A', dark: '#7A4A22', band: '#FFC93C', coins: [30, 80], item: 0.2, odds: { c: 85, r: 15 } },
  { id: 'silver', name: 'Серебряный сундук', price: 320, col: '#AEB9CB', dark: '#6F7C92', band: '#FFFFFF', coins: [80, 180], item: 0.45, odds: { c: 45, r: 45, e: 10 } },
  { id: 'gold', name: 'Золотой сундук', price: 800, col: '#FFC93C', dark: '#B88500', band: '#FFF1C9', coins: [200, 400], item: 0.75, odds: { r: 50, e: 42, l: 8 } },
  { id: 'legend', name: 'Легендарный сундук', price: 2000, col: '#7C3AED', dark: '#4C1D95', band: '#5EF2FF', coins: [400, 900], item: 1, odds: { e: 60, l: 40 } },
];
const chestTier = id => CHEST_TIERS.find(t => t.id === id) || CHEST_TIERS[0];
function chestSVG(tier, open, cls) {
  const t = chestTier(tier);
  return `<svg class="${cls || 'chest-svg'}" viewBox="0 0 64 56" aria-hidden="true" focusable="false">`
    + (open
      ? `<path d="M8 22 12 4h40l4 18Z" fill="${t.dark}"/><path d="M12 8h40" stroke="${t.band}" stroke-width="4"/><ellipse cx="32" cy="24" rx="20" ry="6" fill="#FFE27A"/>`
      : `<path d="M8 26c0-10 8-16 24-16s24 6 24 16Z" fill="${t.col}"/><path d="M8 26c0-10 8-16 24-16s24 6 24 16" fill="none" stroke="${t.dark}" stroke-width="3"/>`)
    + `<rect x="8" y="24" width="48" height="26" rx="5" fill="${t.col}" stroke="${t.dark}" stroke-width="3"/><path d="M20 24v26M44 24v26" stroke="${t.band}" stroke-width="4"/><rect x="27" y="28" width="10" height="12" rx="3" fill="${t.band}" stroke="${t.dark}" stroke-width="2"/>`
    + (tier === 'legend' ? `<path d="${STAR}" transform="translate(32 15) scale(.9)" fill="#5EF2FF"/>` : '')
    + `</svg>`;
}
function giveChest(tier, n) { S.chests[tier] = (S.chests[tier] || 0) + (n || 1); mark('p'); }
const chestsReady = () => CHEST_TIERS.reduce((a, t) => a + (S.chests[t.id] || 0), 0);
const bestChest = () => (CHEST_TIERS.slice().reverse().find(t => S.chests[t.id] > 0) || CHEST_TIERS[0]).id;
const sellPrice = it => Math.max(5, Math.round(it.price * 0.4));
const priceRar = p => (p < 150 ? 'c' : p < 400 ? 'r' : p < 900 ? 'e' : 'l');
const upgradable = it => it && !it.boss && !it.excl && !it.admin;

/* ---------- костюмы ---------- */
const SET_ITEMS = {};
for (const it of ITEMS) if (it.set && !it.boss) (SET_ITEMS[it.set] = SET_ITEMS[it.set] || []).push(it);
const setName = id => (SETS.find(s => s.id === id) || { name: id }).name;
const setSlots = id => new Set((SET_ITEMS[id] || []).map(i => i.slot)).size;
function setBonusFor(charId) {
  const of = S.outfits[charId] || {}, cnt = {};
  for (const sl in of) { const it = ITEM[of[sl]]; if (it && it.set) cnt[it.set] = (cnt[it.set] || 0) + 1; }
  let best = null;
  for (const k in cnt) {
    const n = cnt[k], full = setSlots(k), m = n >= full && full >= 4 ? 1.25 : n >= 3 ? 1.1 : 1;
    if (m > 1 && (!best || m > best.m)) best = { id: k, n, full, m };
  }
  return best;
}
function setMult() { let m = 1; for (const id of S.team) { const b = setBonusFor(id); if (b && b.m > m) m = b.m; } return m; }

/* ---------- частицы: конфетти, звёзды, сердца, дым, искры, кольца ---------- */
FX.burst = function (x, y, n, kind) {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!this.cv) { this.cv = $('#fx'); this.c = this.cv.getContext('2d'); this.size(); }
  kind = kind || 'confetti';
  x = x == null ? window.innerWidth / 2 : x; y = y == null ? window.innerHeight * 0.35 : y;
  const pal = { confetti: ['#FF453A', '#FF9F0A', '#FFD60A', '#30D158', '#0A84FF', '#BF5AF2', '#FF375F'], star: ['#FFD60A', '#FFE27A', '#FFFFFF', '#FFB340'], heart: ['#FF375F', '#FF7AB6', '#FF9EC4'], smoke: ['#9AA0AE', '#B7BDC9', '#7D8392'], spark: ['#FFE27A', '#FFFFFF', '#FFB340'], ring: ['#5EF2FF', '#BF5AF2', '#FFD60A'] }[kind] || ['#FFD60A'];
  const count = kind === 'ring' ? Math.min(n || 3, 4) : (n || 70);
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2, v = kind === 'smoke' ? 0.5 + Math.random() * 1.6 : kind === 'spark' ? 6 + Math.random() * 9 : 3 + Math.random() * 8;
    this.parts.push({ kind, x, y, vx: Math.cos(a) * v, vy: kind === 'smoke' ? -0.6 - Math.random() * 1.6 : Math.sin(a) * v - (kind === 'confetti' ? 5 : 2.5), r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.3, s: kind === 'smoke' ? 10 + Math.random() * 10 : kind === 'ring' ? 10 + i * 18 : 5 + Math.random() * 7, col: pick(pal), life: 1, d: kind === 'ring' ? 0.022 : kind === 'smoke' ? 0.014 : kind === 'spark' ? 0.03 : 0.011 });
  }
  if (!this.raf) this.raf = requestAnimationFrame(() => this.loop());
};
FX.loop = function () {
  const c = this.c, W = window.innerWidth, H = window.innerHeight;
  c.clearRect(0, 0, W, H);
  this.parts = this.parts.filter(p => p.life > 0 && p.y < H + 40);
  for (const p of this.parts) {
    const g = p.kind === 'smoke' ? -0.015 : p.kind === 'ring' ? 0 : p.kind === 'confetti' ? 0.32 : 0.16;
    p.vy += g; p.vx *= 0.985; p.x += p.vx; p.y += p.vy; p.r += p.vr; p.life -= p.d;
    c.save(); c.globalAlpha = clamp(p.life * 1.6, 0, 1); c.translate(p.x, p.y); c.rotate(p.r); c.fillStyle = p.col; c.strokeStyle = p.col;
    if (p.kind === 'confetti') c.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
    else if (p.kind === 'star') { c.beginPath(); for (let k = 0; k < 10; k++) { const rr = k % 2 ? p.s * 0.42 : p.s; c.lineTo(Math.cos(k * Math.PI / 5) * rr, Math.sin(k * Math.PI / 5) * rr); } c.closePath(); c.fill(); }
    else if (p.kind === 'heart') { const s = p.s / 8; c.scale(s, s); c.beginPath(); c.moveTo(0, 3); c.bezierCurveTo(-8, -3, -4, -9, 0, -4); c.bezierCurveTo(4, -9, 8, -3, 0, 3); c.fill(); }
    else if (p.kind === 'smoke') { p.s += 0.35; c.globalAlpha *= 0.5; c.beginPath(); c.arc(0, 0, p.s, 0, 6.29); c.fill(); }
    else if (p.kind === 'spark') { c.rotate(Math.atan2(p.vy, p.vx) - p.r); c.lineWidth = 2.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-p.s, 0); c.lineTo(p.s, 0); c.stroke(); }
    else if (p.kind === 'ring') { p.s += 2.6; c.globalAlpha *= 0.6; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, p.s, 0, 6.29); c.stroke(); }
    else { c.beginPath(); c.arc(0, 0, p.s / 2, 0, 6.29); c.fill(); }
    c.restore();
  }
  this.raf = this.parts.length ? requestAnimationFrame(() => this.loop()) : 0;
};

/* ---------- торжество: чем реже вещь, тем ярче ---------- */
function celebrate(o) {
  const r = o.rar || 'c';
  Snd.play(r === 'l' ? 'win' : r === 'e' ? 'proof' : 'coin');
  vib(r === 'l' ? [20, 60, 20, 60, 50] : r === 'e' ? [15, 40, 25] : 12);
  if (r === 'c') { FX.burst(null, window.innerHeight * 0.3, 26, 'confetti'); return; }
  const ov = document.createElement('div');
  ov.className = 'celebrate cel-' + r;
  ov.setAttribute('role', 'status');
  ov.innerHTML = `<div class="cel-rays"></div><div class="cel-card"><div class="cel-art">${o.art || ''}</div><span class="rar-tag ${r}">${RARITY[r].name}</span><b class="cel-name">${esc(o.name)}</b><span class="cel-label">${esc(o.label || 'Новое!')}</span></div>`;
  $('#app').appendChild(ov);
  FX.burst(null, window.innerHeight * 0.42, r === 'l' ? 150 : r === 'e' ? 90 : 45, r === 'l' ? 'star' : 'confetti');
  if (r === 'l') { setTimeout(() => FX.burst(null, window.innerHeight * 0.42, 110, 'confetti'), 520); setTimeout(() => FX.burst(null, window.innerHeight * 0.42, 3, 'ring'), 200); }
  if (r === 'e') setTimeout(() => FX.burst(null, window.innerHeight * 0.42, 2, 'ring'), 150);
  let done = false;
  const close = () => { if (done) return; done = true; ov.classList.add('out'); setTimeout(() => ov.remove(), 320); };
  ov.addEventListener('click', close);
  setTimeout(close, r === 'l' ? 3400 : r === 'e' ? 2500 : 1700);
}
const celebrateItem = (it, label) => celebrate({ rar: it.rar, name: it.name, art: itemThumb(it.id), label });

/* ---------- выбор вещи по редкости ---------- */
function rollFrom(pool, odds) {
  const byR = {};
  for (const i of pool) (byR[i.rar] = byR[i.rar] || []).push(i);
  const opts = Object.keys(odds).filter(r => odds[r] > 0 && byR[r] && byR[r].length);
  if (!opts.length) return pick(pool);
  let t = Math.random() * opts.reduce((a, r) => a + odds[r], 0);
  for (const r of opts) { t -= odds[r]; if (t <= 0) return pick(byR[r]); }
  return pick(byR[opts[opts.length - 1]]);
}
function casePoolTest(cs, i) {
  if (cs.pool === null) return !i.cs;
  if (cs.pool === 'set') return !!i.set;
  if (cs.pool === 'cs') return !!i.cs;
  if (cs.pool === 'cs:hand') return !!i.cs && i.slot === 'hand';
  if (cs.pool === 'cs:knife') return !!i.cs && i.knife;
  return cs.pool.includes(i.slot) && !i.cs;
}
const casePool = cs => ITEMS.filter(i => !i.boss && !i.excl && !i.admin && casePoolTest(cs, i));

/* ---------- сундуки ---------- */
function chestsSheet() {
  const left = CHEST_NEED - S.chest.p;
  sheet(`<h2 class="sheet-title">Сундуки</h2><p class="sheet-text">Деревянный — за каждые ${CHEST_NEED} верных ответов, каждый четвёртый — серебряный. Серебряный ещё и за все задания дня. Золотые и легендарные — за серию дней и в гардеробе.</p>
<div class="group">${CHEST_TIERS.map(t => { const n = S.chests[t.id] || 0; return `<div class="row"><span class="chest-ic">${chestSVG(t.id)}</span><div class="row-main"><div class="row-title">${t.name}</div><div class="row-sub">${nf(t.coins[0])}–${nf(t.coins[1])} монет · вещь ${Math.round(t.item * 100)}%</div></div>${n ? `<button class="btn btn-primary btn-sm" data-act="chest-open" data-id="${t.id}">Открыть${n > 1 ? ' · ' + n : ''}</button>` : `<button class="btn btn-soft btn-sm" data-act="buy-sheet" data-kind="chest" data-id="${t.id}">${COIN}${nf(t.price)}</button>`}</div>`; }).join('')}</div>
<div><div class="lvl"><span>До деревянного сундука</span><span class="num">${S.chest.p}/${CHEST_NEED}</span></div><div class="bar gold"><i style="width:${(S.chest.p / CHEST_NEED) * 100}%"></i></div><p class="row-sub" style="margin-top:6px">ещё ${left} ${plural(left, 'верный ответ', 'верных ответа', 'верных ответов')}</p></div>
<button class="btn btn-soft" data-act="close">Закрыть</button>`);
}
function openChestTier(tier, bought) {
  const t = chestTier(tier);
  if (!bought) { if (!(S.chests[tier] > 0)) return; S.chests[tier]--; }
  S.stats.chests++;
  const coins = t.coins[0] + rnd(t.coins[1] - t.coins[0] + 1);
  const item = Math.random() < t.item ? rollFrom(ITEMS.filter(i => !i.boss && !i.excl && !i.admin), t.odds) : null;
  if (item) invAdd(item.id);
  S.coins += coins; S.stats.earned += coins;
  mark('p');
  const sh = sheet(`<div class="center" style="display:flex;flex-direction:column;gap:10px"><h2 class="sheet-title">${esc(t.name)}</h2><div class="chest-open shake chest-${tier}">${chestSVG(tier)}</div><div data-prize class="chest-prize"></div></div><button class="btn btn-primary btn-lg" data-act="close" data-ok hidden>Забрать</button>`, { modal: true, onClose: () => { render(); checkAch(); } });
  Snd.play('drum');
  setTimeout(() => {
    const box = $('.chest-open', sh), out = $('[data-prize]', sh); if (!box || !out) return;
    box.classList.remove('shake'); box.classList.add('opened'); box.innerHTML = chestSVG(tier, true);
    out.innerHTML = `<div class="prize">${COIN}+${nf(coins)}</div>` + (item ? `<div class="chest-item r-${item.rar}"><span class="prize-art sm">${itemThumb(item.id)}</span><span><span class="rar-tag ${item.rar}">${RARITY[item.rar].name}</span><b style="display:block;margin-top:4px">${esc(item.name)}</b></span></div>` : '');
    $('[data-ok]', sh).hidden = false;
    $$('[data-coins]').forEach(p => { const b = p.querySelector('b'); if (b) b.textContent = nf(S.coins); });
    FX.burst(null, window.innerHeight * 0.45, tier === 'legend' ? 140 : tier === 'gold' ? 100 : 60, tier === 'gold' || tier === 'legend' ? 'star' : 'confetti');
    if (item && item.rar !== 'c') setTimeout(() => celebrateItem(item, 'Из сундука'), 450); else { Snd.play('win'); vib([15, 50, 25]); }
  }, tier === 'legend' ? 1600 : 1100);
}

/* ---------- кейсы с рулеткой ---------- */
function caseOpenBtn(cs, n) {
  const total = cs.price * n, can = S.coins >= total;
  return `<button class="btn btn-primary btn-lg" data-act="case-open" data-id="${cs.id}" data-n="${n}"${can ? '' : ' disabled'}>${can ? `Открыть${n > 1 ? ' ×' + n : ''} за ${nf(total)}` : `Не хватает ${nf(total - S.coins)}`}</button>`;
}
function caseSheet(id) {
  const cs = CASES.find(c => c.id === id); if (!cs) return;
  const pool = casePool(cs), tot = Object.values(cs.odds).reduce((a, b) => a + b, 0);
  const inside = pool.slice().sort((a, b) => RAR_N[b.rar] - RAR_N[a.rar] || b.price - a.price);
  const n = clamp(UI.caseN || 1, 1, 5);
  const sh = sheet(`<div class="case-hero" style="--cc:${cs.col}">${caseSVG(cs, 'case-big')}</div>
<div class="center" style="display:flex;flex-direction:column;gap:4px"><h2 class="sheet-title">${esc(cs.name)}</h2><p class="sheet-text">${pool.length} ${plural(pool.length, 'вещь', 'вещи', 'вещей')} внутри. Повторы тоже выпадают — их можно продать или пустить в улучшение.</p></div>
<div class="odds">${['c', 'r', 'e', 'l'].filter(r => cs.odds[r]).map(r => `<div class="odd"><i class="rar ${r}"></i><span>${RARITY[r].name}</span><b class="num">${Math.round((cs.odds[r] / tot) * 100)}%</b></div>`).join('')}</div>
<div><p class="label">Сколько открыть</p><div class="seg case-n">${[1, 2, 3, 4, 5].map(k => `<button data-k="${k}" aria-pressed="${k === n}">×${k}</button>`).join('')}</div></div>
<div data-openbtn>${caseOpenBtn(cs, n)}</div>
<div><p class="label">Что внутри · нажми, чтобы рассмотреть</p><div class="case-inside">${inside.map(i => `<button class="peek r-${i.rar}${own(i.id) ? ' owned' : ''}" data-act="case-peek" data-case="${cs.id}" data-id="${i.id}" aria-label="${esc(i.name)}">${itemThumb(i.id)}</button>`).join('')}</div></div>
<button class="btn btn-soft" data-act="close">Закрыть</button>`);
  sh.addEventListener('click', ev => {
    const k = ev.target.closest('.case-n button'); if (!k) return;
    UI.caseN = +k.dataset.k; Snd.play('tap');
    $$('.case-n button', sh).forEach(x => x.setAttribute('aria-pressed', String(x === k)));
    $('[data-openbtn]', sh).innerHTML = caseOpenBtn(cs, UI.caseN);
  });
}
function casePeekSheet(id, caseId) {
  const it = ITEM[id]; if (!it) return;
  const cs = CASES.find(c => c.id === caseId);
  let chance = '';
  if (cs) {
    const pool = casePool(cs), byR = pool.filter(i => i.rar === it.rar).length;
    const rs = Object.keys(cs.odds).filter(r => cs.odds[r] > 0 && pool.some(i => i.rar === r));
    const tot = rs.reduce((a, r) => a + cs.odds[r], 0);
    const pr = tot && byR ? (cs.odds[it.rar] / tot) / byR * 100 : 0;
    chance = `<p class="sheet-text">Редкость «${RARITY[it.rar].name.toLowerCase()}» выпадает в ${Math.round((cs.odds[it.rar] / tot) * 100)}% открытий, именно эта вещь — ${pr >= 1 ? pr.toFixed(1) : pr.toFixed(2)}%.</p>`;
  }
  const n = S.inv[id] || 0;
  sheet(`${tryOn(S.sel, Object.assign({}, outfit(S.sel), { [it.slot]: id }), 'wow')}<div class="center" style="display:flex;flex-direction:column;gap:6px;align-items:center"><h2 class="sheet-title">${esc(it.name)}</h2><div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center"><span class="rar-tag ${it.rar}">${RARITY[it.rar].name}</span><span class="rar-tag c">${esc(SLOT_NAME[it.slot] || '')}</span>${n ? `<span class="rar-tag c">у тебя ×${n}</span>` : ''}${it.set ? `<span class="rar-tag set">Костюм «${esc(setName(it.set))}»</span>` : ''}</div>${chance}<p class="sheet-text">Стоимость ${COIN}${nf(it.price)} · продажа за ${nf(sellPrice(it))}</p></div><button class="btn btn-soft btn-lg" data-act="close">Назад</button>`);
}
function openCase(id, n) {
  n = clamp(+n || 1, 1, 5);
  const cs = CASES.find(c => c.id === id); if (!cs || !casePool(cs).length || S.coins < cs.price * n) return;
  $$('#sheets .scrim').forEach(s => s.remove());
  addCoins(-cs.price * n); S.stats.cases += n;
  const pool = casePool(cs), prizes = Array.from({ length: n }, () => rollFrom(pool, cs.odds));
  for (const p of prizes) invAdd(p.id);
  mark('p');
  const multi = n > 1, N = 46, P = 40, STEP = multi ? 72 : 100, HALF = multi ? 32 : 46;
  const reels = prizes.map(prize => Array.from({ length: N }, (_, i) => (i === P ? prize : rollFrom(pool, cs.odds))));
  const sh = sheet(`<h2 class="sheet-title">${esc(cs.name)}${multi ? ' ×' + n : ''}</h2><div class="reels${multi ? ' multi' : ''}">${reels.map(cells => `<div class="reel"><div class="reel-strip">${cells.map(it => `<div class="reel-cell r-${it.rar}">${itemThumb(it.id)}</div>`).join('')}</div><i class="reel-mark"></i></div>`).join('')}</div><div data-res class="case-res"></div><div class="case-btns" data-btns hidden></div>`, { modal: true, onClose: () => { render(); checkAch(); } });
  const els = $$('.reel', sh);
  const durs = prizes.map((_, i) => 4800 + i * 450);
  requestAnimationFrame(() => requestAnimationFrame(() => {
    els.forEach((reel, i) => {
      const strip = $('.reel-strip', reel);
      const target = P * STEP + HALF - reel.clientWidth / 2 + (Math.random() * (multi ? 40 : 64) - (multi ? 20 : 32));
      strip.style.transition = `transform ${durs[i]}ms cubic-bezier(.06,.62,.1,1)`;
      strip.style.transform = `translateX(${-target}px)`;
    });
    const strip0 = $('.reel-strip', els[0]), reel0 = els[0];
    let last = 0; const t0 = performance.now();
    const tick = () => {
      let x = 0; try { x = new DOMMatrixReadOnly(getComputedStyle(strip0).transform).m41; } catch (e) { x = 0; }
      const k = Math.floor((-x + reel0.clientWidth / 2) / STEP);
      if (k !== last) { last = k; Snd.play('tick'); vib(7); }
      if (performance.now() - t0 < durs[0] && sh.isConnected) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }));
  els.forEach((reel, i) => setTimeout(() => { if (sh.isConnected) { $$('.reel-cell', reel)[P].classList.add('win'); if (multi) Snd.play('coin'); } }, durs[i] + 80));
  setTimeout(() => {
    if (!sh.isConnected) return;
    const res = $('[data-res]', sh), btns = $('[data-btns]', sh);
    const best = prizes.slice().sort((a, b) => RAR_N[b.rar] - RAR_N[a.rar] || b.price - a.price)[0];
    const sellSum = prizes.reduce((a, p) => a + sellPrice(p), 0);
    if (multi) {
      $('.reels', sh).classList.add('done');
      res.innerHTML = `<p class="label case-got">Выпало · нажми, чтобы рассмотреть</p><div class="case-multi">${prizes.map(p => `<div class="case-mini r-${p.rar}" data-act="case-peek" data-id="${p.id}" role="button" tabindex="0"><span class="peek r-${p.rar}">${itemThumb(p.id)}</span><b>${esc(p.name)}</b><span class="rar-tag ${p.rar}">${RARITY[p.rar].name}</span></div>`).join('')}</div>`;
      btns.innerHTML = `<button class="btn btn-primary btn-lg" data-act="close">Забрать всё</button><div class="row-btns"><button class="btn btn-soft btn-two" data-act="case-sell-all" data-ids="${prizes.map(p => p.id).join(',')}"><span>Продать всё</span><small>+${nf(sellSum)}</small></button><button class="btn btn-tint btn-two" data-act="case-open" data-id="${cs.id}" data-n="${n}"${S.coins < cs.price * n ? ' disabled' : ''}><span>Ещё ×${n}</span><small>${nf(cs.price * n)}</small></button></div>`;
    } else {
      const prize = prizes[0], cnt = S.inv[prize.id] || 0;
      res.innerHTML = `<div class="case-prize r-${prize.rar}"><span class="rar-tag ${prize.rar}">${RARITY[prize.rar].name}</span><b>${esc(prize.name)}</b><span class="row-sub">${cnt > 1 ? 'Уже было · теперь ×' + cnt : 'Новинка в инвентаре'}</span></div>`;
      btns.innerHTML = `<button class="btn btn-primary btn-lg" data-act="close">Забрать</button><div class="row-btns"><button class="btn btn-soft btn-two" data-act="case-sell" data-id="${prize.id}"><span>Продать</span><small>+${nf(sellPrice(prize))}</small></button><button class="btn btn-tint btn-two" data-act="case-open" data-id="${cs.id}" data-n="1"${S.coins < cs.price ? ' disabled' : ''}><span>Ещё</span><small>${nf(cs.price)}</small></button></div>`;
    }
    btns.hidden = false;
    if (best.rar === 'c') { Snd.play('coin'); FX.burst(null, window.innerHeight * 0.4, 30); } else celebrateItem(best, multi ? 'Лучшее из ' + n + ' кейсов' : 'Выпало из кейса');
  }, durs[durs.length - 1] + 150);
}
/* ---------- улучшение ---------- */
function upOdds(n) {
  const fail = Math.max(8, 20 - (n - 1) * 2.4), up = 28 + (n - 1) * 1.6, slight = 30;
  return [['up', up, 'Дороже', '×1,3–2,5', 'var(--green)'], ['slight', slight, 'Чуть дешевле', '×0,8–1', 'var(--accent)'], ['cheap', 100 - fail - up - slight, 'Дешевле', '×0,4–0,8', 'var(--orange)'], ['fail', fail, 'Сгорит', 'всё пропадёт', 'var(--red)']];
}
const upChance = (V, P) => clamp((0.92 * V) / P, 0.01, 0.92);
const upValue = () => UI.up.reduce((a, id) => a + (ITEM[id] ? ITEM[id].price : 0), 0);
function pickByValue(V, kind) {
  const range = { up: [1.3, 2.5], slight: [0.8, 0.99], cheap: [0.4, 0.79] }[kind];
  const lo = V * range[0], hi = V * range[1], mid = (lo + hi) / 2;
  const all = ITEMS.filter(upgradable);
  const inRange = all.filter(i => i.price >= lo && i.price <= hi);
  if (inRange.length) return pick(inRange);
  return all.reduce((b, i) => (Math.abs(i.price - mid) < Math.abs(b.price - mid) ? i : b), all[0]);
}
function runUpgrade() {
  const ids = UI.up.slice(); if (!ids.length) return;
  const V = upValue();
  let segs, outcome, prize = null;
  if (UI.upMode === 'target') {
    const tg = ITEM[UI.upTarget]; if (!tg) { toast('Сначала выбери, какую вещь хочешь'); return; }
    const p = upChance(V, tg.price);
    segs = [['win', p * 100, 'var(--green)'], ['fail', 100 - p * 100, 'var(--red)']];
    outcome = Math.random() < p ? 'win' : 'fail';
    if (outcome === 'win') prize = tg;
  } else {
    const od = upOdds(ids.length);
    segs = od.map(o => [o[0], o[1], o[4]]);
    let t = Math.random() * 100; outcome = 'fail';
    for (const o of od) { t -= o[1]; if (t <= 0) { outcome = o[0]; break; } }
    if (outcome !== 'fail') prize = pickByValue(V, outcome);
  }
  for (const id of ids) invTake(id);
  UI.up = []; S.stats.upgrades++;
  if (prize) invAdd(prize.id);
  mark('p');
  let acc = 0; const grad = segs.map(sg => { const a = acc; acc += sg[1]; return `${sg[2]} ${a}% ${acc}%`; }).join(', ');
  let start = 0; for (const sg of segs) { if (sg[0] === outcome) break; start += sg[1]; }
  const seg = segs.find(sg => sg[0] === outcome);
  const landPct = start + seg[1] * (0.15 + Math.random() * 0.7);
  const R = 360 * 6 - landPct * 3.6;
  const sh = sheet(`<h2 class="sheet-title">Улучшение</h2><div class="wheel-wrap"><div class="wheel" style="background:conic-gradient(${grad})"></div><div class="wheel-hub">${COIN}<b class="num">${nf(V)}</b></div><i class="wheel-needle"></i></div><div data-res class="case-res"></div><div data-btns hidden class="case-btns"><button class="btn btn-primary btn-lg" data-act="close">Готово</button></div>`, { modal: true, onClose: () => { render(); checkAch(); } });
  const wheel = $('.wheel', sh);
  requestAnimationFrame(() => requestAnimationFrame(() => {
    wheel.style.transition = 'transform 3.8s cubic-bezier(.12,.68,.1,1)'; wheel.style.transform = `rotate(${R}deg)`;
    let last = 0; const t0 = performance.now();
    const tick = () => {
      let deg = 0; try { const m = new DOMMatrixReadOnly(getComputedStyle(wheel).transform); deg = (Math.atan2(m.b, m.a) * 180) / Math.PI; } catch (e) { deg = 0; }
      const k = Math.floor((deg + 360) / 24);
      if (k !== last) { last = k; Snd.play('tick'); vib(7); }
      if (performance.now() - t0 < 3800 && sh.isConnected) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }));
  setTimeout(() => {
    if (!sh.isConnected) return;
    const res = $('[data-res]', sh);
    if (prize) {
      const k = prize.price / V;
      res.innerHTML = `<div class="case-prize r-${prize.rar}"><span class="prize-art">${itemThumb(prize.id)}</span><span class="rar-tag ${prize.rar}">${RARITY[prize.rar].name}</span><b>${esc(prize.name)}</b><span class="row-sub">${UI.upMode === 'target' ? 'Получилось!' : k >= 1 ? 'Дороже! ' : k >= 0.8 ? 'Почти столько же. ' : 'Дешевле. '}Стоимость ${nf(prize.price)} вместо ${nf(V)}</span></div>`;
      if (prize.rar === 'c') { Snd.play('coin'); FX.burst(null, window.innerHeight * 0.4, 30); } else celebrateItem(prize, 'Улучшение удалось');
    } else {
      res.innerHTML = `<div class="case-prize burn"><span class="burn-ic">${icon('flame', 44)}</span><b>Сгорело</b><span class="row-sub">Вещи на ${nf(V)} монет пропали. В следующий раз повезёт.</span></div>`;
      Snd.play('lose'); vib([40, 60, 40]); FX.burst(null, window.innerHeight * 0.4, 40, 'smoke');
    }
    $('[data-btns]', sh).hidden = false;
  }, 3900);
}
function targetSheet() {
  const V = upValue(), slot = UI.tgSlot || 'head';
  const list = ITEMS.filter(i => upgradable(i) && i.slot === slot).sort((a, b) => a.price - b.price);
  const sh = sheet(`<h2 class="sheet-title">Какую вещь хочешь?</h2><p class="sheet-text">${V ? `Вклад: ${nf(V)}. Чем дороже цель относительно вклада, тем меньше шанс.` : 'Сначала положи вещи в улучшение — тогда появятся шансы.'}</p>
<div class="cats in-sheet">${SLOTS.map(s => `<button class="cat" data-act="tg-slot" data-id="${s.id}" aria-selected="${slot === s.id}">${s.name}</button>`).join('')}</div>
<div class="grid3">${list.map(i => `<button class="it${UI.upTarget === i.id ? ' on' : ''}" data-act="tg-pick" data-id="${i.id}"><i class="rar ${i.rar}"></i><span class="it-art">${itemThumb(i.id)}</span><span class="it-name">${esc(i.name)}</span><span class="it-meta">${COIN}${nf(i.price)}</span>${V ? `<span class="chance num">${Math.round(upChance(V, i.price) * 100)}%</span>` : ''}</button>`).join('')}</div>
<button class="btn btn-soft" data-act="close">Закрыть</button>`);
  sh.dataset.kind = 'target';
}

/* ---------- магазин ---------- */
const SHOP_CATS = [['chars', 'Персонажи'], ['sets', 'Костюмы']].concat(SLOTS.map(s => [s.id, s.name]), [['scenes', 'Фоны'], ['chests', 'Сундуки'], ['dances', 'Танцы'], ['skins', 'Карточки'], ['fx', 'Анимации ответа'], ['bonus', 'Бонусы']]);
const charRar = ch => priceRar(ch.price);
function itemMeta(it) {
  const of = outfit(S.sel), on = of[it.slot] === it.id;
  if (on) return `<span class="it-meta onn">Надето</span>`;
  if (own(it.id)) return `<span class="it-meta own">Надеть${S.inv[it.id] > 1 ? ' · ×' + S.inv[it.id] : ''}</span>`;
  if (it.boss) return `<span class="it-meta own">${icon('target', 13)}Трофей</span>`;
  if (it.admin) return `<span class="it-meta own">${icon('star', 13)}Админ</span>`;
  if (it.excl) return `<span class="it-meta own">${icon('flame', 13)}За серию</span>`;
  if (it.shop === false) return `<span class="it-meta own">${icon('lock', 13)}В кейсах</span>`;
  const pr = priceOf(it);
  return `<span class="it-meta">${COIN}${pr < it.price ? `<span class="old">${it.price}</span>` : ''}${nf(pr)}</span>`;
}
const itemTile = (it, act) => `<button class="it${outfit(S.sel)[it.slot] === it.id ? ' on' : ''}${!own(it.id) && (it.shop === false || it.boss || it.excl) ? ' locked' : ''}" data-act="${act || 'item'}" data-id="${it.id}" title="${RARITY[it.rar].name}"><i class="rar ${it.rar}"></i>${it.set ? `<i class="set-dot" title="Костюм"></i>` : ''}<span class="it-art">${itemThumb(it.id)}</span><span class="it-name">${esc(it.name)}</span>${itemMeta(it)}</button>`;
const shopOrder = it => (it.boss || it.excl ? 3 : it.shop === false ? 2 : 1) * 1e6 + RAR_N[it.rar] * 1e5 + it.price;
const danceActor = (id, extra) => `<span class="mini-actor actor dance-${id}">${charSVG(S.sel, S.outfits[S.sel] || {}, { mood: 'happy' })}</span>${extra || ''}`;
/* пример слова основного языка — для витрин скинов и анимаций */
function sampleWord(i) {
  const id = (S && S.mainLang && langById(S.mainLang)) ? S.mainLang : (S && S.lastLang && langById(S.lastLang) ? S.lastLang : 'en');
  const l = langById(id) || LANGS[0], st = STARTER[l.id] || STARTER.en;
  const w = st[(i || 0) % st.length];
  return { lang: l.native || l.name, w: w[0], t: w[1] };
}
const skinDemo = id => { const x = sampleWord(0); return `<span class="skin-demo"><span class="fcard skin-${id}"><span class="fcard-in"><span class="face front"><span class="fc-top"><span class="fc-lang">${esc(x.lang)}</span></span><span class="fc-word">${esc(x.w)}</span><span class="fc-foot">${esc(x.t)}</span></span></span></span></span>`; };
function shopGrid() {
  const cat = UI.cat;
  if (cat === 'chars') return `<div class="grid3">${CHAR_LIST.map(ch => { const ow = S.chars.includes(ch.id); return `<button class="it${S.sel === ch.id ? ' on' : ''}" data-act="char" data-id="${ch.id}"><i class="rar ${charRar(ch)}"></i><span class="it-art char" data-lazy="char:${ch.id}"></span>${S.team.includes(ch.id) ? `<span class="team-badge">на поле</span>` : ''}<span class="it-name">${esc(ow ? charName(ch.id) : ch.name)}</span><span class="it-meta${ow ? ' own' : ''}">${ow ? (S.sel === ch.id ? 'Одеваем' : 'Твой') : COIN + nf(ch.price)}</span></button>`; }).join('')}</div>`;
  if (cat === 'sets') return `<div class="sets">${SETS.filter(s => SET_ITEMS[s.id]).map(s => { const items = SET_ITEMS[s.id], have = items.filter(i => own(i.id)).length, of = outfit(S.sel); return `<div class="card set-card"><div class="set-h"><b>${esc(s.name)}</b><span class="num">${have}/${items.length}</span></div><div class="set-items">${items.map(i => `<button class="set-it${own(i.id) ? ' own' : ''}${of[i.slot] === i.id ? ' on' : ''}" data-act="item-info" data-id="${i.id}" aria-label="${esc(i.name)}"><i class="rar ${i.rar}"></i>${itemThumb(i.id)}</button>`).join('')}</div><div class="set-f"><span class="row-sub">3 вещи — +10% монет · весь костюм — +25%</span>${have ? `<button class="btn btn-tint btn-sm" data-act="set-wear" data-id="${s.id}">Надеть</button>` : ''}</div></div>`; }).join('')}</div>`;
  if (cat === 'scenes') return `<div class="grid2">${SCENES.map(sc => { const ow = S.scenes.includes(sc.id), on = S.scene === sc.id; return `<button class="it${on ? ' on' : ''}" data-act="scene" data-id="${sc.id}"><i class="rar ${priceRar(sc.price)}"></i><span class="it-art scene" data-lazy="scene:${sc.id}"></span><span class="it-name">${esc(sc.name)}</span><span class="it-meta${on ? ' onn' : ow ? ' own' : ''}">${on ? 'Выбран' : ow ? 'Выбрать' : COIN + nf(sc.price)}</span></button>`; }).join('')}</div>`;
  if (cat === 'chests') return `<div class="grid2">${CHEST_TIERS.map(t => `<button class="it" data-act="buy-sheet" data-kind="chest" data-id="${t.id}"><i class="rar ${priceRar(t.price)}"></i><span class="it-art icon">${chestSVG(t.id, false, 'thumb')}</span><span class="it-name">${esc(t.name)}</span><span class="it-meta">${COIN}${nf(t.price)}</span>${S.chests[t.id] ? `<span class="team-badge">есть ${S.chests[t.id]}</span>` : ''}</button>`).join('')}</div>`;
  if (cat === 'dances') return `<div class="grid3">${DANCES.map(d => { const ow = S.dances.includes(d.id), on = S.dance === d.id; return `<button class="it${on ? ' on' : ''}" data-act="dance" data-id="${d.id}"><i class="rar ${d.rar}"></i><span class="it-art char">${danceActor(d.id)}</span><span class="it-name">${esc(d.name)}</span><span class="it-meta${on ? ' onn' : ow ? ' own' : ''}">${on ? 'Выбран' : ow ? 'Выбрать' : COIN + nf(d.price)}</span></button>`; }).join('')}</div><p class="foot">Выбранный танец твоя команда танцует после каждой сессии и на серии из 6 верных ответов.</p>`;
  if (cat === 'skins') return `<div class="grid3">${CARD_SKINS.map(k => { const ow = S.skins.includes(k.id), on = S.skin === k.id; return `<button class="it${on ? ' on' : ''}" data-act="skin" data-id="${k.id}"><i class="rar ${k.rar}"></i><span class="it-art skinbox">${skinDemo(k.id)}</span><span class="it-name">${esc(k.name)}</span><span class="it-meta${on ? ' onn' : ow ? ' own' : ''}">${on ? 'Выбран' : ow ? 'Выбрать' : COIN + nf(k.price)}</span></button>`; }).join('')}</div>`;
  if (cat === 'fx') return `<div class="grid3">${ANSWER_FX.map(f => { const ow = S.fxs.includes(f.id), on = S.fx === f.id; return `<button class="it${on ? ' on' : ''}" data-act="fx" data-id="${f.id}"><i class="rar ${f.rar}"></i><span class="it-art icon fx-ic r-${f.rar}">${icon(f.id === 'basic' ? 'swap' : 'sparkle', 40)}</span><span class="it-name">${esc(f.name)}</span><span class="it-meta${on ? ' onn' : ow ? ' own' : ''}">${on ? 'Выбрана' : ow ? 'Выбрать' : COIN + nf(f.price)}</span></button>`; }).join('')}</div>`;
  if (cat === 'bonus') return `<div class="grid2">${BONUSES.filter(b => b.id !== 'chest').map(b => `<button class="it" data-act="buy-sheet" data-kind="bonus" data-id="${b.id}"><span class="it-art icon" style="aspect-ratio:2/1">${icon('snow', 44)}</span><span class="it-name">${esc(b.name)}</span><span class="it-meta">${COIN}${nf(b.price)}</span><span class="row-sub">у тебя: ${S.streak.freeze} из 2</span></button>`).join('')}</div>`;
  const isAdm = !!(window.LexFB && window.LexFB.isAdmin && window.LexFB.isAdmin());
  const list = ITEMS.filter(i => i.slot === cat && (!i.admin || own(i.id) || isAdm)).sort((a, b) => shopOrder(a) - shopOrder(b));
  return `<div class="grid3">${list.map(it => itemTile(it)).join('')}</div>`;
}
function shopHTML() {
  const deal = S.daily.deal && !S.daily.dealBought && !own(S.daily.deal) ? ITEM[S.daily.deal] : null;
  return `${deal ? `<button class="deal" data-act="item-info" data-id="${deal.id}"><span class="deal-art">${itemThumb(deal.id)}</span><span class="deal-main"><span class="deal-h">Витрина дня · −40%</span><span class="row-title" style="display:block">${esc(deal.name)}</span><span class="row-sub">до полуночи</span></span><span class="it-meta">${COIN}<span class="old">${deal.price}</span>${nf(priceOf(deal))}</span></button>` : ''}
<div class="cats" role="tablist">${SHOP_CATS.filter(c => !SLOT_NAME[c[0]] || ITEMS.some(i => i.slot === c[0] && (!i.admin || own(i.id) || (window.LexFB && window.LexFB.isAdmin && window.LexFB.isAdmin())))).map(c => `<button class="cat" role="tab" data-act="cat" data-id="${c[0]}" aria-selected="${UI.cat === c[0]}">${c[1]}</button>`).join('')}</div>
${shopGrid()}
<p class="foot legend">${Object.keys(RARITY).map(k => `<span><i class="rar ${k}"></i>${RARITY[k].name}</span>`).join('')}<span><i class="set-dot"></i>Часть костюма</span></p>`;
}
function casesHTML() {
  return `<p class="sub">Внутри — вещи своей категории. Чем реже вещь, тем меньше шанс. Повторы можно продать или улучшить.</p><div class="grid2">${CASES.filter(cs => casePool(cs).length).map(cs => { const tot = Object.values(cs.odds).reduce((a, b) => a + b, 0); return `<button class="case-card" data-act="case" data-id="${cs.id}" style="--cc:${cs.col}"><span class="case-art">${caseSVG(cs, 'case-svg')}</span><b>${esc(cs.name)}</b><span class="case-odds">${['c', 'r', 'e', 'l'].filter(r => cs.odds[r]).map(r => `<span><i class="rar ${r}"></i>${Math.round((cs.odds[r] / tot) * 100)}%</span>`).join('')}</span><span class="it-meta">${COIN}${nf(cs.price)}</span></button>`; }).join('')}</div>`;
}
function invList() { return Object.keys(S.inv).filter(id => S.inv[id] > 0 && ITEM[id]).map(id => ITEM[id]).sort((a, b) => RAR_N[b.rar] - RAR_N[a.rar] || b.price - a.price); }
function invHTML() {
  const all = invList();
  if (!all.length) return `<div class="card empty"><p class="sheet-text">Инвентарь пуст. Купи вещь в магазине или открой кейс.</p><button class="btn btn-primary" data-act="shop-mode" data-id="cases">К кейсам</button></div>`;
  const slots = SLOTS.filter(s => all.some(i => i.slot === s.id));
  const f = UI.invSlot !== 'all' && slots.some(s => s.id === UI.invSlot) ? UI.invSlot : 'all';
  const list = f === 'all' ? all : all.filter(i => i.slot === f);
  const total = all.reduce((a, i) => a + i.price * S.inv[i.id], 0);
  return `<div class="inv-sum"><span>${all.length} ${plural(all.length, 'вещь', 'вещи', 'вещей')}</span><span>стоимость ${COIN}<b class="num">${nf(total)}</b></span></div>
<div class="cats" role="tablist"><button class="cat" data-act="inv-slot" data-id="all" aria-selected="${f === 'all'}">Все</button>${slots.map(s => `<button class="cat" data-act="inv-slot" data-id="${s.id}" aria-selected="${f === s.id}">${s.name}</button>`).join('')}</div>
<div class="grid3">${list.map(it => `<button class="it${outfit(S.sel)[it.slot] === it.id ? ' on' : ''}" data-act="item-info" data-id="${it.id}"><i class="rar ${it.rar}"></i>${S.inv[it.id] > 1 ? `<span class="cnt">×${S.inv[it.id]}</span>` : ''}<span class="it-art">${itemThumb(it.id)}</span><span class="it-name">${esc(it.name)}</span><span class="it-meta own">${outfit(S.sel)[it.slot] === it.id ? 'Надето' : COIN + nf(it.price)}</span></button>`).join('')}</div>`;
}
function upHTML() {
  const V = upValue(), n = UI.up.length, tg = UI.upMode === 'target' ? ITEM[UI.upTarget] : null;
  const pool = invList().filter(upgradable);
  const left = id => (S.inv[id] || 0) - UI.up.filter(x => x === id).length;
  let odds;
  if (UI.upMode === 'target') {
    odds = tg ? `<button class="target" data-act="tg-open"><span class="wish-art">${itemThumb(tg.id)}</span><span class="row-main"><span class="row-sub">Цель</span><span class="row-title" style="display:block">${esc(tg.name)}</span><span class="row-sub">${COIN}${nf(tg.price)}</span></span><span class="chance-big num">${V ? Math.round(upChance(V, tg.price) * 100) + '%' : '—'}</span></button>`
      : `<button class="btn btn-tint" data-act="tg-open">${icon('target', 19)}Выбрать вещь, которую хочу</button>`;
  } else odds = `<div class="up-odds">${upOdds(Math.max(1, n)).map(o => `<div class="up-odd"><i style="background:${o[4]}"></i><span>${o[2]} <small>${o[3]}</small></span><b class="num">${Math.round(o[1])}%</b></div>`).join('')}</div>`;
  return `<section class="card up">
<div class="seg"><button data-act="up-mode" data-id="rand" aria-pressed="${UI.upMode !== 'target'}">Случайно</button><button data-act="up-mode" data-id="target" aria-pressed="${UI.upMode === 'target'}">Выбрать вещь</button></div>
<div class="up-slots">${Array.from({ length: 6 }, (_, i) => UI.up[i] ? `<button class="up-slot full r-${ITEM[UI.up[i]].rar}" data-act="up-del" data-i="${i}" aria-label="Убрать ${esc(ITEM[UI.up[i]].name)}">${itemThumb(UI.up[i])}</button>` : `<span class="up-slot">${icon('plus', 18)}</span>`).join('')}</div>
<div class="up-sum"><span>Вклад</span><span>${COIN}<b class="num">${nf(V)}</b></span></div>
${odds}
<button class="btn btn-primary btn-lg" data-act="up-go"${n && (UI.upMode !== 'target' || tg) ? '' : ' disabled'}>Улучшить</button>
<p class="row-sub">Положи от 1 до 6 вещей. Они исчезнут в любом случае, а взамен выпадет одна новая — или ничего.</p>
</section>
<h2 class="h2">Твои вещи</h2>
${pool.length ? `<div class="grid3">${pool.map(it => { const l = left(it.id); return `<button class="it${l ? '' : ' used'}" data-act="up-add" data-id="${it.id}"${l ? '' : ' disabled'}><i class="rar ${it.rar}"></i>${l > 1 ? `<span class="cnt">×${l}</span>` : ''}<span class="it-art">${itemThumb(it.id)}</span><span class="it-name">${esc(it.name)}</span><span class="it-meta">${COIN}${nf(it.price)}</span></button>`; }).join('')}</div>` : `<p class="sub">Пока нечего улучшать. Купи вещь или открой кейс.</p>`}`;
}
let lazyObs = null;
function lazyFill(root) {
  const els = $$('[data-lazy]', root);
  if (!els.length) return;
  const fill = el => { const [k, id] = el.dataset.lazy.split(':'); el.innerHTML = k === 'scene' ? sceneSVG(id, 'scene-thumb') : charSVG(id, S.chars.includes(id) ? S.outfits[id] || {} : {}, {}); el.removeAttribute('data-lazy'); };
  if (!('IntersectionObserver' in window)) { els.forEach(fill); return; }
  if (lazyObs) lazyObs.disconnect();
  lazyObs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { lazyObs.unobserve(e.target); fill(e.target); } }), { rootMargin: '300px' });
  els.forEach(el => lazyObs.observe(el));
}
function fitDemos(root) { $$('.skin-demo', root).forEach(d => { const w = d.parentElement.clientWidth; if (w) d.style.transform = `scale(${w / 220})`; }); }
function renderShop() {
  const el = $('#scr-shop'), catsEl = $('.cats', el), keepX = catsEl ? catsEl.scrollLeft : 0, keepY = el.scrollTop;
  const b = setBonusFor(S.sel);
  const modes = [['shop', 'Магазин'], ['cases', 'Кейсы'], ['inv', 'Инвентарь'], ['up', 'Улучшение']];
  const body = UI.shopMode === 'cases' ? casesHTML() : UI.shopMode === 'inv' ? invHTML() : UI.shopMode === 'up' ? upHTML() : shopHTML();
  el.innerHTML = `<div class="col">
<header class="top"><div><p class="eyebrow">Команда на поле</p><h1 class="title">Гардероб</h1></div><div class="top-pills">${coinPill()}</div></header>
${stageHTML({ pick: true, id: 'shop-stage', bubble: UI.shopLine })}
<p class="sel-line">Одеваем: <b>${esc(charName(S.sel))}</b>${b ? ` · <span class="set-on">«${esc(setName(b.id))}» +${Math.round((b.m - 1) * 100)}% монет</span>` : ''}</p>
<div class="seg seg-modes">${modes.map(m => `<button data-act="shop-mode" data-id="${m[0]}" aria-pressed="${UI.shopMode === m[0]}">${m[1]}</button>`).join('')}</div>
${body}
</div>`;
  const c2 = $('.cats', el); if (c2) c2.scrollLeft = keepX;
  el.scrollTop = keepY;
  lazyFill(el); fitDemos(el);
}

/* ---------- листы покупки и вещи ---------- */
/* NFT-подача вещи: переливающийся фон, лучи, блик и искры — чем реже, тем ярче */
function nftCard(it) {
  const spk = { c: 0, r: 4, e: 8, l: 14 }[it.rar] || 0;
  const sparks = Array.from({ length: spk }, () => `<i class="nft-spark" style="left:${(8 + Math.random() * 84).toFixed(1)}%;top:${(8 + Math.random() * 84).toFixed(1)}%;animation-delay:${(Math.random() * 2.2).toFixed(2)}s"></i>`).join('');
  return `<div class="nft-card nft-${it.rar}"><div class="nft-rays"></div><div class="nft-grid"></div>${sparks}<div class="nft-shine"></div><div class="nft-item">${itemThumb(it.id)}</div><div class="nft-tag rar-tag ${it.rar}">${RARITY[it.rar].name}</div></div>`;
}
function itemSheet(id) {
  const it = ITEM[id]; if (!it) return;
  const n = S.inv[id] || 0, of = outfit(S.sel), on = of[it.slot] === id, pr = priceOf(it);
  const setInfo = it.set ? (() => { const items = SET_ITEMS[it.set] || []; return `<span class="rar-tag set">Костюм «${esc(setName(it.set))}» · у тебя ${items.filter(i => own(i.id)).length} из ${items.length}</span>`; })() : '';
  const where = it.boss ? `Трофей за победу над боссом${(BOSSES.find(b => b.id === it.boss) || {}).name ? ' «' + esc(BOSSES.find(b => b.id === it.boss).name) + '»' : ''}.`
    : it.admin ? 'Админская вещь: только у админа или как подарок от него.'
    : it.excl ? 'Эксклюзив: только награда за серию дней.'
    : it.shop === false ? 'Не продаётся. Выпадает из кейсов: ' + CASES.filter(cs => casePool(cs).includes(it)).map(cs => '«' + cs.name + '»').join(', ') + '.' : '';
  let btns = '';
  if (n) {
    btns = `<button class="btn btn-primary btn-lg" data-act="equip" data-id="${id}">${on ? 'Снять' : `Надеть на ${esc(charName(S.sel))}`}</button>`
      + (upgradable(it) ? `<div class="row-btns"><button class="btn btn-soft" data-act="inv-sell" data-id="${id}">Продать за ${nf(sellPrice(it))}</button><button class="btn btn-tint" data-act="inv-up" data-id="${id}">В улучшение</button></div>` : '');
  } else if (!it.boss && !it.excl && it.shop !== false) {
    btns = `<div class="price-line">${COIN}${pr < it.price ? `<span class="old" style="font-size:18px">${it.price}</span>` : ''}<span>${nf(pr)}</span></div><button class="btn btn-primary btn-lg" data-act="buy" data-kind="item" data-id="${id}"${S.coins >= pr ? '' : ' disabled'}>${S.coins >= pr ? 'Купить' : `Не хватает ${nf(pr - S.coins)}`}</button>`;
  } else if (it.shop === false && !it.boss && !it.excl && !it.admin) btns = `<button class="btn btn-tint btn-lg" data-act="to-cases">Открыть кейсы</button>`;
  sheet(`${nftCard(it)}${tryOn(S.sel, Object.assign({}, of, { [it.slot]: id }), on ? 'happy' : 'wow')}<div class="center" style="display:flex;flex-direction:column;gap:6px;align-items:center"><h2 class="sheet-title">${esc(it.name)}</h2><div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center"><span class="rar-tag ${it.rar}">${RARITY[it.rar].name}</span>${n ? `<span class="rar-tag c">у тебя ×${n}</span>` : ''}${setInfo}</div>${where ? `<p class="sheet-text">${where}</p>` : ''}</div>${btns}<button class="btn btn-soft" data-act="close">Закрыть</button>`);
}
function buySheet(kind, id) {
  if (kind === 'item') return itemSheet(id);
  let name = '', price = 0, art = '', text = '', rar = 'c', extra = '';
  if (kind === 'char') { const ch = CHAR_LIST.find(c => c.id === id); if (!ch) return; name = ch.name; price = ch.price; rar = charRar(ch); art = tryOn(id, {}); text = ch.bio; }
  else if (kind === 'scene') { const sc = SCENES.find(s => s.id === id); if (!sc) return; name = sc.name; price = sc.price; rar = priceRar(price); art = `<div class="scene-big">${sceneSVG(id, 'scene-thumb')}</div>`; text = 'Фон для поля, на котором проходят тесты.'; }
  else if (kind === 'dance') { const d = DANCES.find(x => x.id === id); if (!d) return; name = d.name; price = d.price; rar = d.rar; art = `<div class="tryon">${sceneSVG(S.scene)}<div class="actors n1"><div class="actor dance-${id}">${charSVG(S.sel, S.outfits[S.sel] || {}, { mood: 'happy' })}</div></div></div>`; text = 'Команда танцует его после сессий и на серии верных ответов.'; }
  else if (kind === 'skin') { const k = CARD_SKINS.find(x => x.id === id); if (!k) return; name = k.name; price = k.price; rar = k.rar; art = (x => `<div class="skin-big"><div class="fcard skin-${id}"><div class="fcard-in"><div class="face front"><div class="fc-top"><span class="fc-lang">${esc(x.lang)}</span></div><div class="fc-word">${esc(x.w)}</div><div class="fc-foot">Нажми, чтобы увидеть перевод</div></div></div></div></div>`)(sampleWord(1)); text = 'Новый вид карточек в тестах.'; }
  else if (kind === 'fx') { const f = ANSWER_FX.find(x => x.id === id); if (!f) return; name = f.name; price = f.price; rar = f.rar; art = `<div class="fx-demo" data-fx="${id}"></div>`; text = 'Как улетает карточка после ответа.'; extra = `<div class="row-btns"><button class="btn btn-soft" data-act="fx-demo" data-id="${id}" data-dir="-1">${icon('x', 18)}Не знаю</button><button class="btn btn-soft" data-act="fx-demo" data-id="${id}" data-dir="1">${icon('check', 18)}Знаю</button></div>`; }
  else if (kind === 'chest') { const t = chestTier(id); name = t.name; price = t.price; rar = priceRar(price); art = `<div class="chest-open">${chestSVG(id)}</div>`; text = `${nf(t.coins[0])}–${nf(t.coins[1])} монет и вещь с шансом ${Math.round(t.item * 100)}%. Открывается сразу.`; }
  else { const b = BONUSES.find(x => x.id === id); if (!b) return; name = b.name; price = b.price; text = b.text; art = `<div class="chest-open" style="display:grid;place-items:center;color:var(--accent-ink)">${icon('snow', 96)}</div>`; if (id === 'freeze' && S.streak.freeze >= 2) { toast('Больше двух заморозок не унести'); return; } }
  const can = S.coins >= price;
  const sh = sheet(`${art}<div class="center" style="display:flex;flex-direction:column;gap:6px;align-items:center"><h2 class="sheet-title">${esc(name)}</h2><span class="rar-tag ${rar}">${RARITY[rar].name}</span><p class="sheet-text">${esc(text)}</p></div>${extra}
<div class="price-line">${COIN}<span>${nf(price)}</span></div>
<button class="btn btn-primary btn-lg" data-act="buy" data-kind="${kind}" data-id="${id}"${can ? '' : ' disabled'}>${can ? 'Купить' : `Не хватает ${nf(price - S.coins)}`}</button>
<button class="btn btn-soft" data-act="close">${can ? 'Не сейчас' : 'Пойду заработаю'}</button>`);
  if (kind === 'fx') fxDemo(sh, id, 1);
}
function fxDemo(root, id, dir) {
  const box = $('.fx-demo', root); if (!box) return;
  const f = ANSWER_FX.find(x => x.id === id); if (!f) return;
  box.innerHTML = '';
  const card = document.createElement('div');
  card.className = 'fcard skin-' + S.skin;
  card.innerHTML = `<div class="fcard-in"><div class="face front"><div class="fc-word m">${esc(sampleWord(2).w)}</div></div></div><div class="stamp yes">Знаю</div><div class="stamp no">Не знаю</div>`;
  box.appendChild(card);
  setTimeout(() => flyOut(card, dir, f), 350);
}
function buy(kind, id) {
  let price = 0, cel = null, msg = line('bought', { kind, id });
  if (kind === 'item') {
    const it = ITEM[id]; if (!it || it.shop === false || it.boss || it.excl) return;
    price = priceOf(it); if (S.coins < price) return;
    if (S.daily.deal === id) S.daily.dealBought = true;
    invAdd(id); outfit(S.sel)[it.slot] = id;
    if (S.wish === id) { msg = 'Мечта сбылась! Спасибо!'; addXP(20); S.wish = null; pickWish(); }
    cel = { rar: it.rar, name: it.name, art: itemThumb(id), label: 'Куплено' };
  } else if (kind === 'char') {
    const ch = CHAR_LIST.find(c => c.id === id); if (!ch || S.chars.includes(id)) return;
    price = ch.price; if (S.coins < price) return;
    S.chars.push(id);
    if (S.team.length < 3) S.team.push(id); else S.team[2] = id;
    S.sel = id; msg = line('newFriend', { kind, id });
    cel = { rar: charRar(ch), name: ch.name, art: charSVG(id, {}, { mood: 'happy' }), label: 'Новый друг в команде' };
  } else if (kind === 'scene') {
    const sc = SCENES.find(s => s.id === id); if (!sc || S.scenes.includes(id)) return;
    price = sc.price; if (S.coins < price) return;
    S.scenes.push(id); S.scene = id; msg = 'Новый вид из окна!';
    cel = { rar: priceRar(price), name: sc.name, art: `<span class="cel-scene">${sceneSVG(id, 'scene-thumb')}</span>`, label: 'Новый фон' };
  } else if (kind === 'dance') {
    const d = DANCES.find(x => x.id === id); if (!d || S.dances.includes(id)) return;
    price = d.price; if (S.coins < price) return;
    S.dances.push(id); S.dance = id; msg = 'Смотри, как я умею!';
    cel = { rar: d.rar, name: d.name, art: `<span class="cel-actor actor dance-${id}">${charSVG(S.sel, S.outfits[S.sel] || {}, { mood: 'happy' })}</span>`, label: 'Новый танец' };
  } else if (kind === 'skin') {
    const k = CARD_SKINS.find(x => x.id === id); if (!k || S.skins.includes(id)) return;
    price = k.price; if (S.coins < price) return;
    S.skins.push(id); S.skin = id;
    cel = { rar: k.rar, name: k.name, art: `<span class="cel-skin">${skinDemo(id)}</span>`, label: 'Новые карточки' };
  } else if (kind === 'fx') {
    const f = ANSWER_FX.find(x => x.id === id); if (!f || S.fxs.includes(id)) return;
    price = f.price; if (S.coins < price) return;
    S.fxs.push(id); S.fx = id;
    cel = { rar: f.rar, name: f.name, art: icon('sparkle', 80), label: 'Новая анимация ответа' };
  } else if (kind === 'chest') {
    const t = chestTier(id); price = t.price; if (S.coins < price) return;
    addCoins(-price); mark('p'); closeSheet();
    setTimeout(() => openChestTier(id, true), 260);
    return;
  } else {
    const b = BONUSES.find(x => x.id === id); if (!b) return;
    price = b.price; if (S.coins < price) return;
    if (id === 'freeze') { if (S.streak.freeze >= 2) return; S.streak.freeze++; msg = 'Серия под защитой.'; }
  }
  addCoins(-price); mark('p'); closeSheet();
  if (cel) setTimeout(() => { celebrate(cel); const ov = $('.celebrate:last-child .cel-art'); if (ov) fitDemos(ov); }, 120);
  if (UI.tab !== 'shop' || UI.lang) { UI.tab = 'shop'; UI.lang = null; renderTabbar(); show('scr-shop', 'enter'); }
  shopSay(msg); renderShop();
  $$('#shop-stage .actor').forEach(a => { if (kind !== 'item' || a.dataset.id === S.sel) { a.classList.add('jump'); const c = a.querySelector('.chr'); c.dataset.mood = 'happy'; setTimeout(() => { a.classList.remove('jump'); c.dataset.mood = 'idle'; }, 1300); } });
  checkAch();
}
function charSheet(id) {
  const ch = CHAR_LIST.find(c => c.id === id); if (!ch) return;
  const inTeam = S.team.includes(id), b = setBonusFor(id);
  sheet(`${tryOn(id, S.outfits[id] || {}, 'idle')}<div class="center" style="display:flex;flex-direction:column;gap:6px;align-items:center"><h2 class="sheet-title">${esc(charName(id))}</h2><p class="sheet-text">${esc(ch.bio)}</p>${b ? `<span class="rar-tag set">Костюм «${esc(setName(b.id))}» · +${Math.round((b.m - 1) * 100)}% монет</span>` : ''}</div>
<div><label class="label" for="nm">Имя</label><div class="name-row"><input class="field" id="nm" value="${esc(charName(id))}" maxlength="16" autocomplete="off"><button class="btn btn-tint" data-act="char-name" data-id="${id}">Сохранить</button></div></div>
${inTeam ? (S.sel === id ? '' : `<button class="btn btn-primary btn-lg" data-act="char-sel" data-id="${id}">Одевать</button>`) : `<button class="btn btn-primary btn-lg" data-act="char-in" data-id="${id}">Поставить на поле</button>`}
${inTeam && S.team[0] !== id ? `<button class="btn btn-tint" data-act="char-main" data-id="${id}">Сделать главным</button>` : ''}
${inTeam && S.team.length > 1 ? `<button class="btn btn-soft" data-act="char-out" data-id="${id}">Убрать с поля</button>` : ''}
<button class="btn btn-soft" data-act="close">Закрыть</button>`);
}

/* ---------- карточки: скин, улёт, перевод после ответа, заметки ---------- */
function flyOut(card, dir, fxOverride) {
  const fx = fxOverride || (S.fx !== 'basic' && ANSWER_FX.find(f => f.id === S.fx));
  const side = fx && fx.id !== 'basic' ? (dir > 0 ? fx.yes : fx.no) : null;
  const m = /translate\(([-\d.]+)px,\s*([-\d.]+)px\)\s*rotate\(([-\d.]+)deg\)/.exec(card.style.transform || '');
  card.classList.remove('settle', 'rise', 'dragging');
  card.classList.add('gone');
  card.style.setProperty(dir > 0 ? '--yes' : '--no', 1);
  if (side && side.cls) {
    card.style.setProperty('--dx', (m ? m[1] : 0) + 'px'); card.style.setProperty('--dy', (m ? m[2] : 0) + 'px'); card.style.setProperty('--rot', (m ? m[3] : 0) + 'deg');
    card.style.transform = ''; void card.offsetWidth; card.classList.add(side.cls);
    if (side.burst) { const r = card.getBoundingClientRect(); FX.burst(r.left + r.width / 2, r.top + r.height / 2, 46, side.burst); }
    setTimeout(() => card.remove(), Math.min(side.ms || 600, 900) + 60);
  } else {
    card.classList.add('fly');
    card.style.transform = `translate(${dir * Math.max(window.innerWidth, 420) * 0.95}px, -24px) rotate(${dir * 24}deg)`;
    card.style.opacity = '0';
    setTimeout(() => card.remove(), 420);
  }
}
function revealWord(w, know) {
  if (!(S.set.reveal || w.n)) return;
  const stg = $('#t-stage'); if (!stg) return;
  let el = $('.t-reveal', stg);
  if (!el) { el = document.createElement('div'); stg.appendChild(el); }
  el.className = 't-reveal ' + (know ? 'ok' : 'no');
  el.innerHTML = `<span class="tw"><b>${esc(w.w)}</b> — ${esc(w.t)}</span>${w.n ? `<span class="tn">${esc(w.n)}</span>` : ''}`;
  void el.offsetWidth; el.classList.add('show');
  clearTimeout(revealWord.t); revealWord.t = setTimeout(() => el.classList.remove('show'), w.n ? 2800 : 1800);
}
function noteSheet(lang, id, done) {
  const w = findWord(lang, id); if (!w) return;
  sheet(`<h2 class="sheet-title">Заметка к «${esc(w.w)}»</h2><p class="sheet-text">Будет видна на обороте карточки и сразу после ответа.</p><div><label class="label" for="note-in">Заметка</label><textarea class="field" id="note-in" rows="3" maxlength="140" placeholder="например: похоже на «аквариум» — вода">${esc(w.n)}</textarea></div><button class="btn btn-primary btn-lg" data-act="note-save" data-lang="${esc(lang)}" data-id="${id}">Сохранить</button><button class="btn btn-soft" data-act="close">Отмена</button>`);
  noteSheet.done = done;
  setTimeout(() => { const t = $('#note-in'); if (t) t.focus(); }, 380);
}

/* ---------- стили пакетов (скины, анимации, танцы) ---------- */
addCSS([].concat(CARD_SKINS.map(k => k.css || ''), ANSWER_FX.map(f => f.css || ''), DANCES.map(d => d.css || '')).join('\n'));

/* ---------- действия ---------- */
Object.assign(ACT, {
  'shop-mode': el => { UI.shopMode = el.dataset.id; Snd.play('tap'); if (UI.tab !== 'shop' || UI.lang) { closeSheet(); go('shop'); } else renderShop(); },
  cat: el => { UI.cat = el.dataset.id; Snd.play('tap'); renderShop(); },
  'pick-actor': el => { S.sel = el.dataset.id; mark('p'); Snd.play('tap'); renderShop(); },
  item: el => {
    const it = ITEM[el.dataset.id]; if (!it) return;
    if (!own(it.id)) return itemSheet(it.id);
    const of = outfit(S.sel);
    if (of[it.slot] === it.id) delete of[it.slot]; else of[it.slot] = it.id;
    mark('p'); Snd.play('tap'); vib(8);
    if (UI.tab !== 'shop' || UI.lang) { UI.cat = it.slot; UI.shopMode = 'shop'; go('shop'); } else renderShop();
  },
  'item-info': el => itemSheet(el.dataset.id),
  equip: el => {
    const it = ITEM[el.dataset.id]; if (!it || !own(it.id)) return;
    const of = outfit(S.sel); if (of[it.slot] === it.id) delete of[it.slot]; else of[it.slot] = it.id;
    mark('p'); closeSheet(el.closest('.scrim')); Snd.play('tap');
    if (UI.tab !== 'shop' || UI.lang) go('shop'); else renderShop();
  },
  'buy-sheet': el => buySheet(el.dataset.kind, el.dataset.id),
  buy: el => buy(el.dataset.kind, el.dataset.id),
  char: el => { const id = el.dataset.id; if (S.chars.includes(id)) charSheet(id); else buySheet('char', id); },
  'char-sel': el => { S.sel = el.dataset.id; mark('p'); closeSheet(el.closest('.scrim')); renderShop(); },
  'char-in': el => {
    const id = el.dataset.id;
    if (S.team.length >= 3) { toast('На поле помещаются трое. Сначала убери кого-нибудь'); return; }
    S.team.push(id); S.sel = id; mark('p'); closeSheet(el.closest('.scrim')); shopSay(pick(PHRASES.newFriend)); renderShop();
  },
  'char-out': el => { const id = el.dataset.id; if (S.team.length <= 1) return; S.team = S.team.filter(x => x !== id); if (S.sel === id) S.sel = S.team[0]; mark('p'); closeSheet(el.closest('.scrim')); renderShop(); },
  'char-main': el => { const id = el.dataset.id; S.team = [id].concat(S.team.filter(x => x !== id)); mark('p'); closeSheet(el.closest('.scrim')); renderShop(); },
  'char-name': el => {
    const id = el.dataset.id, v = ($('#nm').value || '').trim().slice(0, 16);
    const def = (CHAR_LIST.find(c => c.id === id) || {}).name;
    if (v && v !== def) S.names[id] = v; else delete S.names[id];
    mark('p'); closeSheet(el.closest('.scrim')); toast(`Имя сохранено: ${esc(charName(id))}`); refreshLine(); render();
  },
  scene: el => { const id = el.dataset.id; if (!S.scenes.includes(id)) return buySheet('scene', id); S.scene = id; mark('p'); Snd.play('tap'); renderShop(); },
  dance: el => {
    const id = el.dataset.id; if (!S.dances.includes(id)) return buySheet('dance', id);
    S.dance = id; mark('p'); Snd.play('tap'); renderShop();
    $$('#shop-stage .actor').forEach(a => { a.classList.add('dance-' + id); setTimeout(() => a.classList.remove('dance-' + id), 2600); });
  },
  skin: el => { const id = el.dataset.id; if (!S.skins.includes(id)) return buySheet('skin', id); S.skin = id; mark('p'); Snd.play('tap'); renderShop(); },
  fx: el => { const id = el.dataset.id; if (!S.fxs.includes(id)) return buySheet('fx', id); S.fx = id; mark('p'); Snd.play('tap'); renderShop(); },
  'fx-demo': el => fxDemo(el.closest('.sheet'), el.dataset.id, +el.dataset.dir),
  bonus: el => buySheet('bonus', el.dataset.id),
  'set-wear': el => {
    const items = SET_ITEMS[el.dataset.id] || [], of = outfit(S.sel); let n = 0;
    for (const it of items) if (own(it.id)) { of[it.slot] = it.id; n++; }
    mark('p'); Snd.play('coin'); vib(12);
    const b = setBonusFor(S.sel);
    shopSay(b ? `Костюм собран! +${Math.round((b.m - 1) * 100)}% монет` : `Надето вещей: ${n}. Для бонуса нужно три`);
    renderShop();
  },
  /* сундуки */
  chest: () => chestsSheet(),
  'chest-open': el => { const id = el.dataset.id; closeSheet(el.closest('.scrim')); setTimeout(() => openChestTier(id), 240); },
  /* кейсы */
  case: el => caseSheet(el.dataset.id),
  'case-open': el => openCase(el.dataset.id, el.dataset.n),
  'case-peek': el => { Snd.play('tap'); casePeekSheet(el.dataset.id, el.dataset.case); },
  'case-sell-all': el => {
    let sum = 0, k = 0;
    for (const id of (el.dataset.ids || '').split(',')) { const it = ITEM[id]; if (it && own(id)) { invTake(id); sum += sellPrice(it); k++; } }
    if (!k) return;
    addCoins(sum); S.stats.sold += k; mark('p'); Snd.play('coin');
    closeSheet(el.closest('.scrim')); toast(`Продано вещей: ${k} · +${nf(sum)}`);
  },
  'case-sell': el => {
    const it = ITEM[el.dataset.id]; if (!it || !own(it.id)) return;
    invTake(it.id); addCoins(sellPrice(it)); S.stats.sold++; mark('p'); Snd.play('coin');
    closeSheet(el.closest('.scrim')); toast(`Продано: ${esc(it.name)} · +${sellPrice(it)}`);
  },
  'to-cases': el => { closeSheet(el.closest('.scrim')); UI.shopMode = 'cases'; go('shop'); },
  /* инвентарь */
  'inv-slot': el => { UI.invSlot = el.dataset.id; Snd.play('tap'); renderShop(); },
  'inv-sell': el => {
    const it = ITEM[el.dataset.id]; if (!it || !own(it.id) || !upgradable(it)) return;
    invTake(it.id); addCoins(sellPrice(it)); S.stats.sold++; mark('p'); Snd.play('coin');
    closeSheet(el.closest('.scrim')); toast(`Продано: ${esc(it.name)} · +${sellPrice(it)}`); render();
  },
  'inv-up': el => {
    const id = el.dataset.id; closeSheet(el.closest('.scrim'));
    if (UI.up.length < 6 && (S.inv[id] || 0) > UI.up.filter(x => x === id).length) UI.up.push(id);
    UI.shopMode = 'up'; if (UI.tab !== 'shop' || UI.lang) go('shop'); else renderShop();
  },
  /* улучшение */
  'up-mode': el => { UI.upMode = el.dataset.id; Snd.play('tap'); renderShop(); },
  'up-add': el => {
    const id = el.dataset.id;
    if (UI.up.length >= 6) { toast('Можно положить до шести вещей'); return; }
    if ((S.inv[id] || 0) <= UI.up.filter(x => x === id).length) return;
    UI.up.push(id); Snd.play('tap'); vib(8); renderShop();
  },
  'up-del': el => { UI.up.splice(+el.dataset.i, 1); Snd.play('tap'); renderShop(); },
  'up-go': () => runUpgrade(),
  'tg-open': () => targetSheet(),
  'tg-slot': el => { UI.tgSlot = el.dataset.id; closeSheet(el.closest('.scrim')); setTimeout(targetSheet, 0); },
  'tg-pick': el => { UI.upTarget = el.dataset.id; closeSheet(el.closest('.scrim')); Snd.play('tap'); renderShop(); },
  /* заметки */
  't-note': () => {
    const e = T.queue && T.queue[0]; if (!e) return;
    noteSheet(T.lang, e.w.i, () => {
      const back = T.card && $('.face.back', T.card); if (!back) return;
      let n = $('.fc-note', back);
      if (!e.w.n) { if (n) n.remove(); return; }
      if (!n) { n = document.createElement('div'); n.className = 'fc-note'; const fw = $('.fc-word', back); if (fw) fw.after(n); }
      n.textContent = e.w.n;
    });
  },
  'note-save': el => {
    const w = findWord(el.dataset.lang, el.dataset.id); if (!w) return;
    w.n = ($('#note-in').value || '').trim().slice(0, 140);
    mark(el.dataset.lang); closeSheet(el.closest('.scrim'));
    if (noteSheet.done) { noteSheet.done(); noteSheet.done = null; }
    toast(w.n ? 'Заметка сохранена' : 'Заметка удалена');
    if (!T.on && UI.lang) renderLangDyn();
  },
  'word-note': el => noteSheet(UI.lang, el.dataset.id),
});

/* ---------- стартовая настройка: основной язык и уровень ---------- */
const LEVELS = [['A0', 'С нуля', 'не знаю ни слова'], ['A1', 'A1', 'простые фразы'], ['A2', 'A2', 'бытовые темы'], ['B1', 'B1', 'могу общаться'], ['B2', 'B2', 'свободно на многие темы'], ['C1', 'C1', 'почти как носитель'], ['?', 'Не знаю', 'проверю уровень']];
function onboardSheet(step) {
  $$('#sheets .scrim').forEach(x => { if (x.dataset.ob) x.remove(); });
  let html;
  if (step === 1) {
    html = `<div class="center" style="display:flex;flex-direction:column;gap:6px"><span class="eyebrow">Шаг 1 из 2</span><h2 class="sheet-title">Какой язык учим?</h2><p class="sheet-text">Он станет основным: на нём будут кнопка «Учить», задания и примеры. Остальные языки останутся доступны.</p></div>
<div class="ob-langs">${LANGS.map(l => `<button class="ob-lang${S.mainLang === l.id ? ' on' : ''}" data-act="ob-lang" data-id="${l.id}"><span class="flag">${flagSVG(l)}</span><span><b>${esc(l.name)}</b><small>${esc(l.native)}</small></span></button>`).join('')}</div>`;
  } else {
    const l = langById(S.mainLang) || LANGS[0];
    html = `<div class="center" style="display:flex;flex-direction:column;gap:6px;align-items:center"><span class="eyebrow">Шаг 2 из 2</span><span class="flag xl">${flagSVG(l)}</span><h2 class="sheet-title">${/ий$/.test(l.name) ? `Какой у тебя уровень ${esc(l.name.toLowerCase().replace(/ий$/, 'ого'))}?` : `Какой у тебя уровень? ${esc(l.name)}`}</h2><p class="sheet-text">Подберу слова и темы под уровень. Его всегда можно поменять в «Прогрессе».</p></div>
<div class="ob-levels">${LEVELS.map(v => `<button class="ob-level${S.level === v[0] ? ' on' : ''}" data-act="ob-level" data-id="${v[0]}"><b>${esc(v[1])}</b><small>${esc(v[2])}</small></button>`).join('')}</div>
<button class="btn btn-soft" data-act="ob-back">${icon('back', 18)}Другой язык</button>`;
  }
  const sh = sheet(html, { modal: !S.mainLang });
  sh.dataset.ob = '1';
}
function finishOnboard(level) {
  S.level = level === '?' ? null : level;
  const id = S.mainLang;
  S.lastLang = id;
  let added = 0;
  if (!words(id).list.length && STARTER[id]) {
    for (const p of STARTER[id]) words(id).list.push(newWord(p[0], p[1], p[2]));
    added = STARTER[id].length; mark(id);
  }
  mark('p');
  $$('#sheets .scrim').forEach(x => { if (x.dataset.ob) closeSheet(x); });
  refreshLine(); UI.lang = null; UI.tab = 'home'; renderTabbar(); render(); show('scr-home', 'enter');
  const l = langById(id);
  toast(`${icon('target', 18)}<span>Основной язык: <b>${esc(l.name)}</b>${S.level && S.level !== 'A0' ? ' · ' + S.level : ''}${added ? ' · ' + added + ' слов для старта' : ''}</span>`, 3200);
  if (level === '?' && LEVEL_WORDS[id]) setTimeout(() => { openLang(id); toast('Пройди «Быструю проверку» в курсе по уровням'); }, 600);
}
Object.assign(ACT, {
  'ob-open': () => onboardSheet(1),
  'ob-lang': el => { S.mainLang = el.dataset.id; mark('p'); Snd.play('tap'); onboardSheet(2); },
  'ob-back': () => onboardSheet(1),
  'ob-level': el => { Snd.play('coin'); finishOnboard(el.dataset.id); },
});

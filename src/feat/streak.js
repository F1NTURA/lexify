'use strict';
/* =====================================================================
   Studiare — серия дней как в TikTok: огонёк по уровням, карта серии
   с вехами и наградами, прыжки персонажа по дням.
   Точки подключения: HOOK.flame, HOOK.streak, HOOK.home, ACT['streak-map'].
   Состояние: S.ext.streak = { seen, claimed }
     seen    — до какого дня игрок уже видел карту (для прыжков);
     claimed — вехи, награды за которые забраны в текущей серии
               (серия сгорела — список очищается, вещи повторно не выдаются).
   ===================================================================== */
(() => {
  const RM = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const f1 = v => Math.round(v * 10) / 10;
  const lit = () => S.streak.last === dayKey();
  const dayWord = n => plural(n, 'день', 'дня', 'дней');
  const cardsN = n => n + ' ' + plural(n, 'карточка', 'карточки', 'карточек');
  const coinsWord = n => plural(n, 'монета', 'монеты', 'монет');
  const ITM = id => (typeof ITEM !== 'undefined' && ITEM[id]) || ITEMS.find(i => i.id === id) || null;
  const owns = id => (typeof own === 'function' ? own(id) : !!(S.inv && S.inv[id] > 0));
  const tierName = id => (typeof chestTier === 'function' ? chestTier(id).name : 'Сундук');

  /* ---------- уровни огонька ---------- */
  const RAINBOW = ['#FF2D55', '#FF9F0A', '#FFD60A', '#30D158', '#0A84FF', '#BF5AF2'];
  const TIERS = [
    { min: 0, a: '#D1D1D6', b: '#8E8E93', i: '#E5E5EA', c: '#F7F7F9' },
    { min: 1, a: '#FFB340', b: '#FF8500', i: '#FFD66B', c: '#FFF5D1' },
    { min: 3, a: '#FFC400', b: '#FF5A00', i: '#FFE476', c: '#FFFCEB', g: 'rgba(255,115,0,.6)' },
    { min: 7, a: '#FF7896', b: '#FF2056', i: '#FFB8A0', c: '#FFF2EC', g: 'rgba(255,40,90,.55)' },
    { min: 14, a: '#E39BFF', b: '#8A2BE2', i: '#F5CFFF', c: '#FFF7FF', g: 'rgba(170,70,240,.7)', x: 1 },
    { min: 30, a: '#8CE9FF', b: '#0A62FF', i: '#D2F6FF', c: '#FFFFFF', g: 'rgba(30,140,255,.7)', x: 1 },
    { min: 60, a: '#FF5E8A', b: '#7A5CFF', i: '#FFFFFF', c: '#FFFFFF', g: 'rgba(255,80,170,.6)', x: 2, rb: 1 },
    { min: 100, a: '#FFE680', b: '#E29600', i: '#FFF3BF', c: '#FFFFFF', g: 'rgba(255,190,0,.85)', x: 2, sp: 1 },
  ];
  const tierOf = d => { let t = TIERS[0]; for (const x of TIERS) if (d >= x.min) t = x; return t; };
  const tierBg = t => (t.rb ? `linear-gradient(135deg,${RAINBOW.join(',')})` : `linear-gradient(160deg,${t.a},${t.b})`);

  const P_OUT = 'M16 2C17.6 7.2 24.6 10.2 24.6 19.2 24.6 24.9 20.7 29.5 16 29.5S7.4 24.9 7.4 19.6C7.4 15.8 9.1 13.3 11.3 11.4 11.6 14 12.7 15.5 14.2 15.9 13.3 10.9 14.2 6.1 16 2Z';
  const P_IN = 'M16 12.6C17 15.9 21 17.7 21 22.4 21 25.4 18.8 27.6 16 27.6S11 25.4 11 22.7C11 20.5 12.3 19.1 13.4 18.2 13.7 19.6 14.4 20.4 15.3 20.6 14.9 17.9 15.2 15.1 16 12.6Z';
  const P_LR = 'M24.4 6.2C28 9.4 29.2 13.6 27.8 18.8 27.1 16.8 25.8 15.4 24.2 15 25.1 12.2 25.3 9.1 24.4 6.2Z';
  const P_LL = 'M7.6 6.2C4 9.4 2.8 13.6 4.2 18.8 4.9 16.8 6.2 15.4 7.8 15 6.9 12.2 6.7 9.1 7.6 6.2Z';
  const SPK = 'M0-3.4.9-.9 3.4 0 .9.9 0 3.4-.9.9-3.4 0-.9-.9Z';
  const SPARKS = [[4.4, 9.5, 1], [27.6, 4.6, 0.8], [28.4, 25, 0.95], [3.6, 24.5, 0.7]];
  let FID = 0;

  /* огонёк серии: 0 — серый, дальше цвет, свечение, языки и искры по уровням */
  function flame(days, size) {
    days = Math.max(0, Math.floor(+days || 0)); size = size || 22;
    const t = tierOf(days), id = 'zsf' + (++FID);
    const stops = t.rb ? RAINBOW.map((c, i) => `<stop offset="${f1(i / (RAINBOW.length - 1))}" stop-color="${c}"/>`).join('') : `<stop offset="0" stop-color="${t.a}"/><stop offset="1" stop-color="${t.b}"/>`;
    const cls = 'zs-fl' + (days ? '' : ' zs-off') + (t.g ? ' zs-glow' : '') + (t.rb ? ' zs-rb' : '');
    const st = t.g ? ` style="--zg:${t.g};--zr:${f1(Math.max(1.2, size * 0.085))}px"` : '';
    return `<svg class="${cls}" width="${size}" height="${size}" viewBox="0 0 32 32" aria-hidden="true" focusable="false"${st}><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops}</linearGradient></defs>`
      + (t.x ? `<path class="zs-lk" d="${P_LR}" fill="url(#${id})"/>` : '')
      + (t.x > 1 ? `<path class="zs-lk d2" d="${P_LL}" fill="url(#${id})"/>` : '')
      + `<g class="zs-fo"><path d="${P_OUT}" fill="url(#${id})"/><g class="zs-fi"><path d="${P_IN}" fill="${t.i}"${t.rb ? ' opacity=".9"' : ''}/><ellipse cx="16" cy="24.4" rx="2.7" ry="3.1" fill="${t.c}"/></g></g>`
      + (t.sp ? SPARKS.map((p, i) => `<g transform="translate(${p[0]} ${p[1]}) scale(${p[2]})"><path class="zs-sp d${i}" d="${SPK}" fill="#FFC400"/></g>`).join('') : '')
      + '</svg>';
  }

  /* ---------- вехи и призы ---------- */
  const PRIZES = {
    3: [{ coins: 50 }],
    5: [{ chest: 'wood' }],
    7: [{ item: 'zs_torch' }],
    10: [{ chest: 'silver' }, { coins: 100 }],
    15: [{ item: 'zs_scarf' }],
    20: [{ chest: 'gold' }],
    25: [{ item: 'zs_kicks' }],
    30: [{ item: 'zs_halo' }, { coins: 300 }],
    40: [{ item: 'zs_band' }, { chest: 'gold' }],
    50: [{ item: 'zs_wings' }],
    75: [{ chest: 'legend' }, { coins: 500 }],
    100: [{ item: 'zs_watch' }, { coins: 1000 }],
    150: [{ item: 'zs_cape' }, { chest: 'legend' }],
    200: [{ item: 'zs_aura' }, { chest: 'legend' }],
    365: [{ item: 'zs_crown' }, { chest: 'legend', n: 2 }, { coins: 3650 }],
  };
  const MILES = Object.keys(PRIZES).map(Number).sort((a, b) => a - b);
  const LAST = MILES[MILES.length - 1];
  /* после года — каждые 50 дней легендарный сундук */
  const prizeAt = d => PRIZES[d] || (d > LAST && d % 50 === 0 ? [{ chest: 'legend' }, { coins: 1000 }] : null);
  const isMile = d => d > 0 && !!prizeAt(d);
  const nextMile = n => { for (const m of MILES) if (m > n) return m; return (Math.floor(n / 50) + 1) * 50; };
  const prevMile = n => { for (let d = n; d > 0; d--) if (prizeAt(d)) return d; return 0; };
  const milesUpTo = n => { const out = MILES.filter(m => m <= n); for (let m = LAST + 50 - (LAST % 50); m <= n; m += 50) out.push(m); return out; };

  const partName = p => (p.coins ? `${nf(p.coins)} ${coinsWord(p.coins)}` : p.chest ? tierName(p.chest) + (p.n > 1 ? ' ×' + p.n : '') : (ITM(p.item) || {}).name || 'Сюрприз');
  const partsName = ps => ps.map(partName).join(' + ');
  const COINS_SVG = `<svg class="zs-coins" viewBox="0 0 48 48" aria-hidden="true" focusable="false">${[[15, 32], [33, 32], [24, 18]].map(([x, y]) => `<g transform="translate(${x} ${y})"><circle r="11.5" fill="#F2A900"/><circle r="8.8" fill="#FFD23F"/><path d="${STAR}" transform="scale(.85)" fill="#C98600"/></g>`).join('')}</svg>`;
  const partArt = p => (p.chest && typeof chestSVG === 'function' ? chestSVG(p.chest, false, 'zs-chest') : p.item && ITM(p.item) ? itemThumb(p.item) : COINS_SVG);
  const smallArt = p => `<span class="zs-chip-art">${partArt(p)}</span>`;

  /* ---------- состояние ---------- */
  function zs() {
    if (!S.ext || typeof S.ext !== 'object') S.ext = {};
    const n = S.streak.n;
    let x = S.ext.streak;
    if (!x || typeof x !== 'object') x = S.ext.streak = { seen: n, claimed: [] };
    if (!Array.isArray(x.claimed)) x.claimed = [];
    if (typeof x.seen !== 'number' || !(x.seen >= 0)) x.seen = n;
    if (x.seen > n) { x.seen = n; x.claimed = []; }   // серия сгорела — новая серия, награды заново
    return x;
  }
  const readyMiles = n => { const x = zs(); return milesUpTo(n).filter(m => !x.claimed.includes(m)); };

  /* ---------- карта серии ---------- */
  let M = null;          // открытая карта
  let changed = false;   // что-то забрали или надели — перерисовать экран при закрытии
  const FLAG = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M6 21V4"/><path d="M6 4h11l-2.5 4.5L17 13H6Z" fill="currentColor"/></svg>`;

  /* какие дни показать: ~10 до и после текущего, ближайшую крупную награду и всё, что ждёт */
  function buildList(n) {
    const lo = Math.max(0, n - 10), hi = n + 10, set = new Set();
    for (let d = lo; d <= hi; d++) set.add(d);
    const nm = nextMile(n); set.add(nm);
    if (nm <= hi) set.add(nextMile(hi));
    for (const m of readyMiles(n)) set.add(m);
    const days = Array.from(set).sort((a, b) => a - b), out = [];
    days.forEach((d, i) => { if (i && d - days[i - 1] > 1) out.push({ gap: d - days[i - 1] - 1, to: d }); out.push({ d }); });
    return out;
  }
  function layout(list, W, top) {
    const A = Math.min(W * 0.26, 118), cx = W / 2;
    let y = top;
    return list.map((e, k) => {
      if (k) {
        const p = list[k - 1];
        const gap = e.gap != null || p.gap != null, mile = isMile(e.d) || isMile(p.d);
        y += gap ? (mile ? 86 : 56) : mile ? 100 : 84;
      }
      return { x: Math.round(cx + A * Math.sin(k * 0.95 - 0.4)), y };
    });
  }
  /* отрезок i → i+1 сглаженной тропинки (Катмулл-Ром) */
  function curve(pts, i) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    return `C${f1(p1.x + (p2.x - p0.x) / 6)} ${f1(p1.y + (p2.y - p0.y) / 6)} ${f1(p2.x - (p3.x - p1.x) / 6)} ${f1(p2.y - (p3.y - p1.y) / 6)} ${p2.x} ${p2.y}`;
  }
  const side = (p, gap) => (p.x <= M.W / 2 ? `left:${p.x + gap}px` : `right:${M.W - p.x + gap}px`);

  function dayNode(d, p) {
    const m = M, t = tierOf(d), on = d <= m.shown, next = d === m.n + 1 && !lit();
    const cls = 'zs-n' + (on ? ' on' : '') + (d === m.shown ? ' cur' : '') + (next ? ' next' : '') + (d === 0 ? ' zs-start' : '');
    const tag = next ? `<span class="zs-tag" style="top:${p.y}px;${side(p, 30)}">Сегодня</span>`
      : d === 0 ? `<span class="zs-tag s" style="top:${p.y}px;${side(p, 30)}">Старт</span>` : '';
    return `<div class="${cls}" data-d="${d}" style="left:${p.x}px;top:${p.y}px;--zn:${tierBg(t)};--zc:${t.g || t.b}">${d === 0 ? FLAG : d}</div>${tag}`;
  }
  function mileInner(d, p) {
    const m = M, x = zs(), parts = prizeAt(d), t = tierOf(d);
    const got = x.claimed.includes(d), reached = d <= m.shown, st = got ? 'got' : reached ? 'ready' : 'soon';
    const right = p.x <= m.W / 2;
    const act = st === 'ready' ? `<button class="zs-claim" data-act="zs-claim" data-day="${d}">Забрать</button>`
      : st === 'got' ? `<small class="ok">${icon('check', 13)}Получено</small>`
        : `<small>через ${daysN(d - m.shown)}</small>`;
    return `<button class="zs-m ${st}${reached ? ' reached' : ''}${d === m.shown ? ' cur' : ''}" data-act="zs-prize" data-day="${d}" style="left:${p.x}px;top:${p.y}px;--zn:${tierBg(t)};--zc:${t.g || t.b}" aria-label="${esc(daysN(d) + ': ' + partsName(parts))}">${partArt(parts[0])}<i class="zs-m-d">${d}</i>${got ? `<span class="zs-ok">${icon('check', 12)}</span>` : ''}</button>`
      + `<div class="zs-lab${right ? '' : ' r'}" style="top:${p.y - 28}px;${right ? `left:${p.x + 44}px;right:12px` : `right:${m.W - p.x + 44}px;left:12px`}"><b>${daysN(d)}</b><span>${esc(partsName(parts))}</span>${act}</div>`;
  }
  const meHTML = () => { const id = S.team[0]; return charSVG(id, S.outfits[id] || {}, { mood: !S.streak.n && S.streak.lost ? 'sad' : 'happy' }); };
  /* левый верхний угол персонажа (58×85), который стоит на дне d */
  function posOf(d) {
    const k = M.list.findIndex(e => e.d === d), p = M.pts[Math.max(0, k)];
    return { x: p.x - 29, y: p.y - (isMile(d) ? 32 : 24) + 7 - 79 };
  }
  function setMe(p) { M.mePos = p; M.me.style.transform = `translate(${p.x}px,${p.y}px)`; }

  function draw() {
    const m = M; if (!m) return;
    const W = m.map.clientWidth || 360;
    const list = buildList(m.n), pts = layout(list, W, list[0].d === m.shown || list[0].d === 0 ? 116 : 64), H = pts[pts.length - 1].y + 130;
    m.list = list; m.pts = pts; m.W = W;
    const rid = 'zsr' + (++FID);
    let full = `M${pts[0].x} ${pts[0].y}`, segs = '';
    for (let i = 0; i < pts.length - 1; i++) {
      const c = curve(pts, i), e = list[i + 1], to = e.d != null ? e.d : e.to, t = tierOf(to);
      full += c;
      segs += `<path class="zs-seg${to <= m.shown ? ' on' : ''}" data-to="${to}" d="M${pts[i].x} ${pts[i].y}${c}" pathLength="1" stroke="${t.rb ? `url(#${rid})` : t.b}"/>`;
    }
    let nodes = '';
    list.forEach((e, k) => {
      const p = pts[k];
      if (e.gap != null) nodes += `<div class="zs-gap" style="left:${p.x}px;top:${p.y}px">${e.to <= m.n ? daysN(e.gap) + ' позади' : 'ещё ' + daysN(e.gap)}</div>`;
      else if (isMile(e.d)) nodes += `<div class="zs-mw" data-mile="${e.d}">${mileInner(e.d, p)}</div>`;
      else nodes += dayNode(e.d, p);
    });
    m.track.style.height = H + 'px';
    m.track.innerHTML = `<svg class="zs-path" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true" focusable="false"><defs><linearGradient id="${rid}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${W}" y2="0">${RAINBOW.map((c, i) => `<stop offset="${f1(i / 5)}" stop-color="${c}"/>`).join('')}</linearGradient></defs><path class="zs-road" d="${full}"/><path class="zs-dots" d="${full}"/>${segs}</svg>`
      + nodes + `<p class="zs-more" style="top:${H - 64}px">Каждый день — шаг к новой награде</p>`
      + `<button class="zs-me" data-act="zs-me" aria-label="${esc(charName(S.team[0]))} на ${daysN(m.shown)}">${meHTML()}</button>`;
    m.me = m.track.querySelector('.zs-me');
    setMe(posOf(m.shown));
  }
  function refreshMiles() {
    const m = M; if (!m) return;
    m.track.querySelectorAll('.zs-mw').forEach(w => { const d = +w.dataset.mile, k = m.list.findIndex(e => e.d === d); if (k >= 0) w.innerHTML = mileInner(d, m.pts[k]); });
  }
  const pop = el => { if (!el) return; el.classList.remove('zs-pop'); void el.offsetWidth; el.classList.add('zs-pop'); };
  function follow(y, instant) {
    const m = M; if (!m) return;
    const top = Math.max(0, y + 42 - m.map.clientHeight * 0.48);
    if (instant || RM()) m.map.scrollTop = top; else m.map.scrollTo({ top, behavior: 'smooth' });
  }

  /* прыжок дугой от a к b, с приседанием на взлёте и посадке */
  function hop(a, b, ms) {
    const me = M.me;
    setMe(b);
    if (!me.animate) return Promise.resolve();
    const H = 34 + Math.min(30, Math.abs(b.x - a.x) * 0.12), K = [];
    for (let i = 0; i <= 12; i++) {
      const t = i / 12, x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t - 4 * H * t * (1 - t);
      const s = i === 0 || i === 12 ? 'scale(1.08,.9)' : t < 0.3 ? 'scale(.95,1.07)' : t > 0.75 ? 'scale(.97,1.03)' : 'scale(1,1)';
      K.push({ transform: `translate(${f1(x)}px,${f1(y)}px) ${s}`, offset: t });
    }
    const an = me.animate(K, { duration: ms, easing: 'linear' });
    return new Promise(res => {
      an.onfinish = () => { me.animate([{ transform: `translate(${b.x}px,${b.y}px) scale(1.08,.9)` }, { transform: `translate(${b.x}px,${b.y}px)` }], { duration: 240, easing: 'cubic-bezier(.34,1.56,.64,1)' }); res(); };
      an.oncancel = () => res();
    });
  }
  function land(d, k) {
    const m = M, prev = m.shown, tierUp = tierOf(d) !== tierOf(prev);
    m.shown = d;
    m.track.querySelectorAll('.zs-n.cur').forEach(x => x.classList.remove('cur'));
    const nn = m.track.querySelector(`.zs-n[data-d="${d}"]`);
    if (nn) { nn.classList.add('on', 'cur'); pop(nn); }
    refreshMiles();
    if (isMile(d)) pop(m.track.querySelector(`.zs-mw[data-mile="${d}"] .zs-m`));
    const nb = m.sh.querySelector('[data-zs-n]'), nw = m.sh.querySelector('[data-zs-w]');
    if (nb) { nb.textContent = d; pop(nb); }
    if (nw) nw.textContent = dayWord(d) + ' подряд';
    if (tierUp) {
      const fl = m.sh.querySelector('[data-zs-fl]');
      if (fl) { fl.innerHTML = flame(d, 76); pop(fl); const r = fl.getBoundingClientRect(); FX.burst(r.left + r.width / 2, r.top + r.height / 2, 40); }
    }
    Snd.play('right', k); vib(8);
  }
  async function runHops() {
    const m = M;
    if (!m || m.shown >= m.n) return;
    m.busy = true;
    const ms = m.n - m.shown > 6 ? 400 : 500;
    let k = 0;
    while (M === m && m.shown < m.n && !m.sh._closing) {
      const d = m.shown + 1, a = posOf(m.shown), b = posOf(d);
      follow(b.y);
      m.track.querySelectorAll(`.zs-seg[data-to="${d}"]`).forEach(s => { s.style.setProperty('--zs-hop', Math.round(ms * 0.85) + 'ms'); s.classList.add('on'); });
      await hop(a, b, ms);
      if (M !== m) return;
      land(d, k++);
    }
    m.busy = false;
    if (M !== m) return;
    const node = m.track.querySelector(`.zs-mw[data-mile="${m.n}"] .zs-m`) || m.track.querySelector(`.zs-n[data-d="${m.n}"]`);
    if (node) { const r = node.getBoundingClientRect(); FX.burst(r.left + r.width / 2, r.top, isMile(m.n) ? 80 : 34); }
    Snd.play(isMile(m.n) ? 'win' : 'proof'); vib([12, 40, 18]);
  }
  function jumpInPlace() {
    const m = M; if (!m || m.busy || !m.me || !m.me.animate || RM()) return;
    const p = m.mePos, b = `translate(${p.x}px,${p.y}px)`;
    m.me.animate([{ transform: b }, { transform: `${b} scale(1.07,.92)`, offset: 0.15 }, { transform: `translate(${p.x}px,${p.y - 30}px) scale(.96,1.05)`, offset: 0.5 }, { transform: `${b} scale(1.06,.93)`, offset: 0.85 }, { transform: b }], { duration: 560, easing: 'ease-in-out' });
    Snd.play('tap'); vib(8);
  }

  function heroHTML(shown) {
    const n = S.streak.n, t = tierOf(n), nx = TIERS[TIERS.indexOf(t) + 1];
    const need = Math.max(0, (typeof STREAK_NEED === 'number' ? STREAK_NEED : 10) - ((S.daily && S.daily.cards) || 0));
    let st;
    if (lit()) st = `<p class="zs-st ok">${icon('check', 15)}Сегодня серия продлена</p>`;
    else if (n && S.streak.frozen) st = `<p class="zs-st ice">${icon('snow', 15)}Заморозка спасла серию. Ещё ${cardsN(need)} сегодня</p>`;
    else if (n) st = `<p class="zs-st warn">${icon('flame', 15)}Ещё ${cardsN(need)} сегодня</p>`;
    else if (S.streak.lost) st = `<p class="zs-st bad">Серия в ${daysN(S.streak.lost)} сгорела. Начнём новую</p>`;
    else st = `<p class="zs-st warn">${icon('flame', 15)}${cardsN(need)} — и серия начнётся</p>`;
    return `<div class="zs-head"><h2 class="sheet-title">Серия</h2><button class="icon-btn" data-act="close" aria-label="Закрыть">${icon('x')}</button></div>
<div class="zs-hero"><div class="zs-hfl" data-zs-fl>${flame(shown, 76)}</div><div class="zs-hm"><div class="zs-big"><b data-zs-n>${shown}</b><span data-zs-w>${dayWord(shown)} подряд</span></div>${st}</div></div>
<div class="zs-tiles"><div class="zs-tile"><span>Рекорд</span><b>${daysN(Math.max(S.streak.best, n))}</b></div><button class="zs-tile" data-act="zs-freeze"><span>Заморозки</span><b>${icon('snow', 15)}${S.streak.freeze} из 2</b></button>`
      + (nx ? `<div class="zs-tile"><span>Новый огонь</span><b>${flame(nx.min, 18)}${nx.min - n} ${dayWord(nx.min - n)}</b></div>` : `<div class="zs-tile"><span>Огонь</span><b>${flame(n, 18)}Высший</b></div>`)
      + '</div>';
  }

  function openMap() {
    if (M && !M.sh._closing && document.body.contains(M.sh)) return;
    const x = zs(), n = S.streak.n;
    const from = RM() ? n : clamp(x.seen, Math.max(0, n - 10), n);
    if (x.seen !== n) { x.seen = n; mark('p'); }
    changed = false;
    const m = {};
    const onResize = () => { clearTimeout(m.rt); m.rt = setTimeout(() => { if (M === m && !m.busy) { const k = m.map.scrollTop; draw(); m.map.scrollTop = k; } }, 160); };
    const sh = sheet(heroHTML(from) + '<div class="zs-map" data-zs-map><div class="zs-track"></div></div>', {
      onClose: () => { window.removeEventListener('resize', onResize); if (M === m) M = null; if (changed) { changed = false; render(); } },
    });
    sh.querySelector('.sheet').classList.add('zs-sheet');
    const map = sh.querySelector('[data-zs-map]');
    Object.assign(m, { sh, map, track: map.firstElementChild, n, shown: from, busy: false });
    M = m;
    draw();
    follow(posOf(from).y, true);
    window.addEventListener('resize', onResize);
    if (from < n) { m.busy = true; setTimeout(runHops, 560); }
  }

  /* ---------- призы: просмотр, получение, примерка ---------- */
  function stagePreview(id) {
    const c = S.team[0], it = ITM(id), of = Object.assign({}, S.outfits[c] || {}, { [it.slot]: id });
    return `<div class="tryon zs-try">${sceneSVG(S.scene)}<div class="actors n1"><div class="actor jump">${charSVG(c, of, { mood: 'happy' })}</div></div></div>`;
  }
  function chestLine(p) {
    const t = typeof chestTier === 'function' ? chestTier(p.chest) : null;
    return t && t.coins ? `${t.name}: ${t.coins[0]}–${t.coins[1]} монет и шанс ${Math.round(t.item * 100)}% на вещь.` : '';
  }
  function prizeSheet(d) {
    const parts = prizeAt(d); if (!parts) return;
    const x = zs(), n = S.streak.n, got = x.claimed.includes(d), ready = !got && d <= n;
    const ip = parts.find(p => p.item && ITM(p.item)), it = ip && ITM(ip.item);
    const art = it ? stagePreview(it.id) : `<div class="zs-reward-art">${partArt(parts[0])}</div>`;
    const lines = [];
    if (it) lines.push(`Примеряет ${charName(S.team[0])}. Эксклюзив: в магазине и кейсах такого нет.`);
    parts.filter(p => p.chest).forEach(p => lines.push(chestLine(p)));
    lines.push(got ? 'Награда уже получена в этой серии.' : ready ? 'Серия дошла до этой отметки — награда ждёт.' : `Осталось ${daysN(d - n)}. Не пропускай ни дня — и награда твоя.`);
    sheet(`${art}<div class="center zs-rw"><span class="zs-pd">${flame(d, 18)}${daysN(d)} подряд</span><h2 class="sheet-title">${esc(partsName(parts))}</h2>${it ? `<span class="rar-tag ${it.rar}">${esc(RARITY[it.rar].name)} · эксклюзив</span>` : ''}<p class="sheet-text">${esc(lines.join(' '))}</p></div>`
      + (ready ? `<button class="btn btn-primary btn-lg" data-act="zs-claim" data-day="${d}">Забрать</button>` : '')
      + `<button class="btn btn-soft" data-act="close">${ready ? 'Позже' : 'Понятно'}</button>`);
  }
  function claim(d, el) {
    const x = zs(), parts = prizeAt(d);
    if (!parts || d > S.streak.n || x.claimed.includes(d)) return;
    x.claimed.push(d);
    const got = [];
    for (const p of parts) {
      if (p.coins) { addCoins(p.coins); got.push({ p }); }
      else if (p.chest) {
        if (typeof giveChest === 'function') giveChest(p.chest, p.n || 1);
        else { S.chests = S.chests || {}; S.chests[p.chest] = (S.chests[p.chest] || 0) + (p.n || 1); }
        got.push({ p });
      } else if (p.item) {
        const it = ITM(p.item);
        if (it && !owns(it.id) && typeof invAdd === 'function') { invAdd(it.id); got.push({ p, item: it }); }
        else { const c = it ? Math.round(it.price / 2) : 300; addCoins(c); got.push({ p, dup: it, coins: c }); }
      }
    }
    mark('p'); changed = true;
    Snd.play('win'); vib([15, 50, 25]);
    if (el && el.isConnected) { const r = el.getBoundingClientRect(); FX.burst(r.left + r.width / 2, r.top + r.height / 2, 90); }
    else FX.burst(null, null, 90);
    refreshMiles();
    try { checkAch(); } catch (e) { /* достижения не критичны */ }
    setTimeout(() => rewardSheet(d, got), 280);
  }
  function rewardSheet(d, got) {
    const item = got.find(g => g.item);
    const art = item ? stagePreview(item.item.id) : `<div class="zs-reward-art zs-pop">${partArt(got[0].p)}</div>`;
    const chips = got.map(g => `<span class="zs-chip">${g.dup ? `${COIN}+${nf(g.coins)}` : smallArt(g.p) + esc(partName(g.p))}</span>`).join('');
    const notes = [];
    if (got.some(g => g.p.chest)) notes.push('Сундук уже у тебя — открой, когда захочешь.');
    if (item) notes.push('Вещь уже в гардеробе.');
    got.filter(g => g.dup).forEach(g => notes.push(`«${g.dup ? g.dup.name : 'Вещь'}» у тебя уже есть — вместо неё ${nf(g.coins)} ${coinsWord(g.coins)}.`));
    sheet(`${art}<div class="center zs-rw"><span class="zs-pd">${flame(d, 18)}${daysN(d)} подряд</span><h2 class="sheet-title">Награда получена!</h2><div class="zs-chips">${chips}</div>${notes.length ? `<p class="sheet-text">${esc(notes.join(' '))}</p>` : ''}</div>`
      + (item ? `<button class="btn btn-primary btn-lg" data-act="zs-wear" data-id="${item.item.id}">Надеть на ${esc(charName(S.team[0]))}</button><button class="btn btn-soft" data-act="close">Позже</button>`
        : `<button class="btn btn-primary btn-lg" data-act="close">Отлично</button>`));
  }
  function wear(id, el) {
    const it = ITM(id), c = S.team[0];
    if (!it || !owns(id)) return;
    (S.outfits[c] || (S.outfits[c] = {}))[it.slot] = id;
    mark('p'); Snd.play('tap'); vib(10);
    closeSheet(el.closest('.scrim'));
    toast(`${icon('shirt', 18)}<span>${esc(charName(c))} в обновке: ${esc(it.name)}</span>`);
    if (M && M.me) { M.me.innerHTML = meHTML(); setTimeout(jumpInPlace, 260); changed = true; } else render();
  }

  /* ---------- подключение к ядру ---------- */
  HOOK.flame = flame;

  HOOK.streak.push(days => {
    if (!S.ext || typeof S.ext !== 'object') S.ext = {};
    let x = S.ext.streak;
    if (!x || typeof x !== 'object') x = S.ext.streak = { seen: Math.max(0, days - 1), claimed: [] };
    if (typeof x.seen === 'number' && x.seen >= days) { x.seen = days - 1; x.claimed = []; }   // новая серия после сгоревшей
    zs();
    mark('p');
    if (prizeAt(days) && !x.claimed.includes(days)) setTimeout(() => toast(`${flame(days, 20)}<span>Новая награда за серию · <b>${daysN(days)}</b></span>`, 3400), 700);
  });

  HOOK.home.push(() => {
    const n = S.streak.n, ready = readyMiles(n);
    if (ready.length) {
      const d = ready[0], parts = prizeAt(d);
      return `<button class="card zs-home ready" data-act="streak-map"><span class="zs-home-art">${partArt(parts[0])}</span><span class="zs-home-main"><span class="mini-h">${flame(n, 15)}Награда за серию</span><span class="zs-home-t">${esc(partsName(parts))}</span><span class="zs-home-s">${ready.length > 1 ? `и ещё ${ready.length - 1} ${plural(ready.length - 1, 'награда ждёт', 'награды ждут', 'наград ждут')}` : `за ${daysN(d)} подряд`}</span></span><span class="zs-home-go">Забрать</span></button>`;
    }
    const m = nextMile(n), pv = prevMile(n), parts = prizeAt(m), pct = clamp((n - pv) / Math.max(1, m - pv), 0, 1);
    return `<button class="card zs-home" data-act="streak-map"><span class="zs-home-art">${partArt(parts[0])}</span><span class="zs-home-main"><span class="mini-h">${flame(n, 15)}Серия · ещё ${daysN(m - n)}</span><span class="zs-home-t">${esc(partsName(parts))}</span><span class="bar gold"><i style="width:${f1(pct * 100)}%"></i></span></span></button>`;
  });

  Object.assign(ACT, {
    'streak-map': () => openMap(),
    'zs-prize': el => prizeSheet(+el.dataset.day),
    'zs-claim': el => {
      const d = +el.dataset.day, sc = el.closest('.scrim');
      let src = el;
      if (sc && !sc.querySelector('[data-zs-map]')) { closeSheet(sc); src = M ? M.track.querySelector(`.zs-mw[data-mile="${d}"] .zs-m`) : null; }
      claim(d, src);
    },
    'zs-wear': el => wear(el.dataset.id, el),
    'zs-me': () => jumpInPlace(),
    'zs-freeze': () => toast(`${icon('snow', 18)}<span>Заморозка сохранит серию, если пропустишь день. Купить — в Гардеробе, раздел «Бонусы»</span>`, 3600),
  });

  /* ---------- оформление ---------- */
  addCSS(`
.zs-fl { display: inline-block; flex: none; overflow: visible; vertical-align: middle; }
.zs-fl.zs-glow { filter: drop-shadow(0 0 var(--zr) var(--zg)); }
.zs-fl .zs-fo { transform-box: view-box; transform-origin: 16px 29.5px; animation: zs-breath 2.6s ease-in-out infinite; }
.zs-fl .zs-fi { transform-box: view-box; transform-origin: 16px 27.6px; animation: zs-flick 1.4s ease-in-out infinite alternate; }
.zs-fl .zs-lk { transform-box: view-box; transform-origin: 25px 18px; animation: zs-lick 1.8s ease-in-out infinite; }
.zs-fl .zs-lk.d2 { transform-origin: 7px 18px; animation-name: zs-lick2; animation-delay: -.9s; }
.zs-fl.zs-off .zs-fo, .zs-fl.zs-off .zs-fi { animation: none; }
.zs-fl.zs-rb { animation: zs-hue 4.5s linear infinite; }
.zs-fl .zs-sp { transform-box: fill-box; transform-origin: center; animation: zs-spark 1.9s ease-in-out infinite; }
.zs-fl .zs-sp.d1 { animation-delay: -.5s; } .zs-fl .zs-sp.d2 { animation-delay: -1s; } .zs-fl .zs-sp.d3 { animation-delay: -1.45s; }
.pill-streak:not(.lit) .zs-fl:not(.zs-off) { filter: saturate(.5) !important; opacity: .8; animation: none; }
@keyframes zs-breath { 0%, 100% { transform: scale(1, 1); } 50% { transform: scale(.965, 1.06); } }
@keyframes zs-flick { from { transform: scale(1.05, .94) skewX(-3deg); } to { transform: scale(.95, 1.07) skewX(3deg); } }
@keyframes zs-lick { 0%, 100% { transform: rotate(0) scale(1); opacity: .95; } 50% { transform: rotate(8deg) scale(.86, 1.08); opacity: .7; } }
@keyframes zs-lick2 { 0%, 100% { transform: rotate(0) scale(1); opacity: .95; } 50% { transform: rotate(-8deg) scale(.86, 1.08); opacity: .7; } }
@keyframes zs-hue { from { filter: drop-shadow(0 0 var(--zr) var(--zg)) hue-rotate(0deg); } to { filter: drop-shadow(0 0 var(--zr) var(--zg)) hue-rotate(360deg); } }
@keyframes zs-spark { 0%, 100% { transform: scale(.2); opacity: 0; } 45% { transform: scale(1.1); opacity: 1; } }

/* лист «Серия» */
.sheet.zs-sheet { height: 100%; gap: 12px; padding-bottom: 0; }
.zs-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-top: -2px; }
.zs-hero { display: flex; align-items: center; gap: 14px; }
.zs-hfl { width: 76px; height: 76px; flex: none; display: grid; place-items: center; }
.zs-hm { flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: flex-start; gap: 6px; }
.zs-big { display: flex; align-items: baseline; gap: 8px; flex-wrap: wrap; }
.zs-big b { font: 800 46px/1 var(--display); font-variant-numeric: tabular-nums; letter-spacing: -.02em; display: inline-block; }
.zs-big span { font: 700 17px var(--display); color: var(--fg-2); }
.zs-st { display: inline-flex; align-items: center; gap: 6px; font-size: 14px; font-weight: 600; line-height: 1.25; padding: 5px 10px; border-radius: 11px; }
.zs-st.ok { background: var(--green-soft); color: var(--green-ink); }
.zs-st.warn { background: var(--orange-soft); color: var(--orange-ink); }
.zs-st.bad { background: var(--red-soft); color: var(--red-ink); }
.zs-st.ice { background: var(--accent-soft); color: var(--accent-ink); }
.zs-tiles { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
.zs-tile { background: var(--surface); border-radius: 16px; padding: 9px 11px; box-shadow: var(--card-shadow); display: flex; flex-direction: column; gap: 3px; min-width: 0; text-align: left; transition: transform .18s var(--spring); }
button.zs-tile:active { transform: scale(.95); }
.zs-tile span { font-size: 12px; font-weight: 600; color: var(--fg-2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.zs-tile b { font: 800 15px/1.15 var(--display); display: flex; align-items: center; gap: 4px; white-space: nowrap; overflow: hidden; font-variant-numeric: tabular-nums; }
.zs-tile .ic { color: var(--accent); }

/* карта */
.zs-map { flex: 1 1 0; min-height: 300px; position: relative; overflow-y: auto; overflow-x: hidden; overscroll-behavior: contain; -webkit-overflow-scrolling: touch;
  margin: 0 calc(-1 * var(--gr)) 0 calc(-1 * var(--gl));
  -webkit-mask-image: linear-gradient(transparent, #000 26px, #000 calc(100% - 30px), transparent); mask-image: linear-gradient(transparent, #000 26px, #000 calc(100% - 30px), transparent); }
.zs-track { position: relative; width: 100%; }
.zs-path { position: absolute; left: 0; top: 0; overflow: visible; }
.zs-road { fill: none; stroke: var(--surface); stroke-width: 20; stroke-linecap: round; stroke-linejoin: round; }
.zs-dots { fill: none; stroke: var(--fill-2); stroke-width: 4.5; stroke-linecap: round; stroke-dasharray: .1 12; }
.zs-seg { fill: none; stroke-width: 9; stroke-linecap: round; stroke-dasharray: 1 2; stroke-dashoffset: 1.001; opacity: 0; transition: stroke-dashoffset var(--zs-hop, .4s) linear, opacity .12s; }
.zs-seg.on { stroke-dashoffset: 0; opacity: 1; }

.zs-n { position: absolute; width: 40px; height: 40px; margin: -20px 0 0 -20px; border-radius: 50%; display: grid; place-items: center; z-index: 1;
  font: 800 15px var(--display); font-variant-numeric: tabular-nums; background: var(--surface); color: var(--fg-3); box-shadow: var(--card-shadow), inset 0 0 0 1.5px var(--sep); }
.zs-n.on { background: var(--zn); color: #FFFFFF; text-shadow: 0 1px 2px rgba(0, 0, 0, .22); box-shadow: 0 5px 14px -6px var(--zc), inset 0 -3px 0 rgba(0, 0, 0, .12), inset 0 2px 0 rgba(255, 255, 255, .28); }
.zs-n.cur { width: 48px; height: 48px; margin: -24px 0 0 -24px; font-size: 18px; box-shadow: 0 0 0 4px var(--sheet), 0 0 0 7px var(--zc), inset 0 -3px 0 rgba(0, 0, 0, .12); }
.zs-n.cur::after { content: ""; position: absolute; inset: -7px; border-radius: 50%; box-shadow: 0 0 0 3px var(--zc); animation: zs-ring 1.8s ease-out infinite; pointer-events: none; }
.zs-n.next { background: linear-gradient(var(--orange-soft), var(--orange-soft)), var(--surface); color: var(--orange-ink); box-shadow: inset 0 0 0 2.5px var(--orange); }
.zs-n.next::after { content: ""; position: absolute; inset: -5px; border-radius: 50%; border: 2px dashed var(--orange); animation: zs-spin 9s linear infinite; pointer-events: none; }
.zs-n.zs-start { background: linear-gradient(var(--fill-2), var(--fill-2)), var(--surface); color: var(--fg-2); text-shadow: none; box-shadow: inset 0 0 0 1.5px var(--sep); }
.zs-n.zs-start.cur { box-shadow: 0 0 0 4px var(--sheet), 0 0 0 7px var(--fill-2); }
.zs-n.zs-start.cur::after { display: none; }
.zs-tag { position: absolute; transform: translateY(-50%); z-index: 1; font-size: 12px; font-weight: 700; padding: 3px 9px; border-radius: 9px; background: linear-gradient(var(--orange-soft), var(--orange-soft)), var(--sheet); color: var(--orange-ink); white-space: nowrap; pointer-events: none; }
.zs-tag.s { background: linear-gradient(var(--fill), var(--fill)), var(--sheet); color: var(--fg-2); }
.zs-gap { position: absolute; transform: translate(-50%, -50%); z-index: 1; background: var(--sheet); color: var(--fg-2); font-size: 12px; font-weight: 700; padding: 4px 10px; border-radius: 10px; white-space: nowrap; box-shadow: inset 0 0 0 1.5px var(--sep); }
.zs-more { position: absolute; left: 16px; right: 16px; text-align: center; font-size: 13px; color: var(--fg-3); font-weight: 600; }

.zs-m { position: absolute; width: 64px; height: 64px; margin: -32px 0 0 -32px; border-radius: 22px; z-index: 2; display: grid; place-items: center;
  background: var(--surface); box-shadow: var(--card-shadow), inset 0 0 0 1.5px var(--sep); transition: transform .2s var(--spring); }
.zs-m:active { transform: scale(.93); }
.zs-m > svg { width: 46px; height: 46px; }
.zs-m > svg.zs-chest { height: 40px; }
.zs-m-d { position: absolute; left: 50%; bottom: -10px; transform: translateX(-50%); min-width: 30px; height: 20px; padding: 0 7px; border-radius: 10px; font: 800 12px/20px var(--display); font-style: normal; text-align: center;
  background: var(--surface); color: var(--fg-2); box-shadow: var(--card-shadow), inset 0 0 0 1px var(--sep); }
.zs-m.reached .zs-m-d { background: var(--zn); color: #FFFFFF; box-shadow: none; }
.zs-m.ready { background: linear-gradient(var(--gold-soft), var(--gold-soft)), var(--surface); box-shadow: 0 0 0 3px var(--gold), 0 8px 22px -8px var(--gold); }
.zs-m.ready > svg { animation: wiggle 1.1s ease-in-out infinite; }
.zs-m.ready::after { content: ""; position: absolute; inset: -3px; border-radius: 25px; box-shadow: 0 0 0 3px var(--gold); animation: zs-ring 1.6s ease-out infinite; pointer-events: none; }
.zs-m.got > svg { opacity: .5; }
.zs-m.cur { box-shadow: 0 0 0 4px var(--sheet), 0 0 0 7px var(--zc); }
.zs-m.ready.cur { box-shadow: 0 0 0 4px var(--sheet), 0 0 0 7px var(--gold); }
.zs-ok { position: absolute; top: -6px; right: -6px; width: 22px; height: 22px; border-radius: 50%; display: grid; place-items: center; background: var(--green); color: #FFFFFF; box-shadow: 0 0 0 2.5px var(--sheet); }
.zs-lab { position: absolute; z-index: 1; display: flex; flex-direction: column; align-items: flex-start; gap: 1px; min-width: 0; }
.zs-lab.r { align-items: flex-end; text-align: right; }
.zs-lab b { font: 800 15px/1.2 var(--display); }
.zs-lab span { font-size: 13px; line-height: 1.25; color: var(--fg-2); overflow-wrap: anywhere; }
.zs-lab small { display: inline-flex; align-items: center; gap: 3px; margin-top: 2px; font-size: 12px; font-weight: 700; color: var(--fg-3); }
.zs-lab small.ok { color: var(--green-ink); }
.zs-claim { margin-top: 6px; height: 32px; padding: 0 14px; border-radius: 11px; background: var(--gold); color: #1C1C1E; font-size: 14px; font-weight: 700; box-shadow: 0 6px 16px -8px var(--gold); transition: transform .18s var(--spring); }
.zs-claim:active { transform: scale(.94); }

.zs-me { position: absolute; left: 0; top: 0; width: 58px; height: 85px; z-index: 4; transform-origin: 50% 93%; cursor: pointer; will-change: transform; }
.zs-me .chr { width: 100%; height: 100%; }
.zs-pop { animation: zs-pop .5s var(--spring); }

/* листы приза и награды */
.zs-rw { display: flex; flex-direction: column; gap: 8px; }
.zs-pd { display: inline-flex; align-items: center; gap: 5px; font-size: 13px; font-weight: 700; color: var(--orange-ink); background: var(--orange-soft); border-radius: 10px; padding: 4px 10px 4px 7px; }
.zs-reward-art { width: 150px; height: 132px; margin: 6px auto 0; display: grid; place-items: center; }
.zs-reward-art > svg { width: 100%; height: 100%; }
.zs-chips { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; }
.zs-chip { display: inline-flex; align-items: center; gap: 7px; font-weight: 700; font-size: 15px; padding: 6px 12px 6px 6px; border-radius: 14px; background: var(--surface); box-shadow: var(--card-shadow); }
.zs-chip .coin { width: 20px; height: 20px; margin-left: 4px; }
.zs-chip-art { width: 30px; height: 30px; border-radius: 9px; background: var(--surface-2); display: grid; place-items: center; padding: 3px; flex: none; }
.zs-chip-art > svg { width: 100%; height: 100%; }

/* карточка на главной */
.zs-home { display: flex; align-items: center; gap: 12px; padding: 12px 14px; width: 100%; text-align: left; transition: transform .2s var(--spring); }
.zs-home:active { transform: scale(.97); }
.zs-home-art { width: 54px; height: 54px; border-radius: 16px; background: var(--surface-2); flex: none; display: grid; place-items: center; padding: 6px; }
.zs-home-art > svg { width: 100%; height: 100%; }
.zs-home-main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.zs-home-main .mini-h { gap: 4px; }
.zs-home-t { font-weight: 600; font-size: 16px; line-height: 1.2; overflow-wrap: anywhere; }
.zs-home-s { font-size: 13px; color: var(--fg-2); }
.zs-home .bar { margin-top: 5px; }
.zs-home.ready { background: var(--gold-soft); }
.zs-home.ready .zs-home-art { background: var(--surface); }
.zs-home.ready .zs-home-art > svg { animation: wiggle 1.1s ease-in-out infinite; }
.zs-home-go { flex: none; background: var(--gold); color: #1C1C1E; font-weight: 700; font-size: 14px; border-radius: 12px; padding: 8px 12px; }

@keyframes zs-ring { from { transform: scale(1); opacity: .7; } to { transform: scale(1.35); opacity: 0; } }
@keyframes zs-spin { to { transform: rotate(360deg); } }
@keyframes zs-pop { 0% { transform: scale(.7); } 60% { transform: scale(1.12); } 100% { transform: scale(1); } }
@media (prefers-reduced-motion: reduce) {
  .zs-fl, .zs-fl *, .zs-sheet *, .zs-home * { animation: none !important; }
  .zs-seg { transition: none !important; }
}
`);
})();

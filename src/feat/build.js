/* =====================================================================
   Studiare — «Мой участок»: игрок строит и улучшает дом, транспорт и
   то, что летает в небе. Постройки рисуются на сцене между фоном и
   персонажами (главная, гардероб, тесты).
   Картинки — src/packs/zh_build.js (window.ZH_BUILD).
   Состояние — S.ext.build = { house, car, sky } — номер уровня (0 — пусто).
   ===================================================================== */
(() => {
  'use strict';
  const DATA = typeof window !== 'undefined' ? window.ZH_BUILD : null;
  if (!DATA || !DATA.house || !DATA.car || !DATA.sky) return;

  const r1 = v => Math.round(v * 10) / 10;
  const svgIc = (d, s) => `<svg class="ic" width="${s || 15}" height="${s || 15}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${d}</svg>`;
  const IC = {
    house: '<path d="M4 11.5 12 4.5l8 7"/><path d="M6.5 10v9.5h11V10"/><path d="M10.5 19.5v-5h3v5"/>',
    car: '<path d="M3.5 16v-3.2L6 8h12l2.5 4.8V16Z"/><path d="M3.5 12.8h17"/><circle cx="7.5" cy="16.5" r="1.6" fill="currentColor"/><circle cx="16.5" cy="16.5" r="1.6" fill="currentColor"/>',
    sky: '<path d="M12 3a6.5 6.5 0 0 1 6.5 6.5c0 3.6-3.6 6-4.6 7.5h-3.8C9.1 15.5 5.5 13.1 5.5 9.5A6.5 6.5 0 0 1 12 3Z"/><path d="M10.3 17.2l.5 3.3h2.4l.5-3.3"/>',
  };
  const LINES = [
    { id: 'house', name: 'Дом', say: ['Новоселье!', 'Красота! Я тут поживу.', 'Соседи обзавидуются.'] },
    { id: 'car', name: 'Транспорт', say: ['Прокатишь?', 'Чур, я за рулём!', 'Би-бип!'] },
    { id: 'sky', name: 'Небо', say: ['Смотри, в небе!', 'Полетели!', 'Выше облаков!'] },
  ];
  const TOTAL = LINES.reduce((a, l) => a + DATA[l.id].length, 0);

  /* ---------- состояние (лениво) ---------- */
  function st() {
    let b = S.ext.build;
    if (!b || typeof b !== 'object' || Array.isArray(b)) b = S.ext.build = { house: 0, car: 0, sky: 0 };
    for (const l of LINES) b[l.id] = clamp(Math.floor(+b[l.id] || 0), 0, DATA[l.id].length);
    return b;
  }
  const lv = k => clamp(st()[k] || 0, 0, DATA[k].length);
  const builtN = () => LINES.reduce((a, l) => a + lv(l.id), 0);
  function cheapest() {
    let best = null;
    for (const l of LINES) { const n = lv(l.id), it = DATA[l.id][n]; if (it && (!best || it.price < best.it.price)) best = { k: l.id, it, n }; }
    return best;
  }

  /* ---------- слой построек на сцене ---------- */
  function dust(k, it) {
    const b = it.box, w = b[2] - b[0], cx = (b[0] + b[2]) / 2, y = k === 'sky' ? (b[1] + b[3]) / 2 : -2, n = 7;
    return `<g class="zb-dust" fill="#F4EDE0">` + Array.from({ length: n }, (_, i) => {
      const t = i / (n - 1) - 0.5;
      return `<circle cx="${r1(cx + t * w * 0.9)}" cy="${r1(y - (i % 2) * 5)}" r="${r1(5 + (i % 3) * 2 + w * 0.04)}" style="--dx:${r1(t * 22)}px;animation-delay:${r1(Math.abs(t) * 0.16)}s"/>`;
    }).join('') + `</g>`;
  }
  function objSVG(k, i, pop) {
    const it = DATA[k][i];
    const art = it.move === 'fly' ? `<g class="zb-bob">${it.art()}</g>` : it.art();
    const body = `<g${pop ? ' class="zb-pop"' : ''}>${art}</g>${pop ? dust(k, it) : ''}`;
    const moved = it.move === 'fly' ? `<g class="zb-fly" style="--zb-t:${it.t || 16}s">${body}</g>`
      : it.move === 'drift' ? `<g class="zb-drift"><g class="zb-float">${body}</g></g>`
        : it.move === 'float' ? `<g class="zb-float">${body}</g>` : body;
    return `<g class="zb-obj zb-obj-${k}" transform="translate(${it.x} ${it.y})">${moved}</g>`;
  }
  /* o.zbPop — какую линейку только что улучшили (анимация стройки) */
  function layerSVG(o) {
    if (!S) return '';
    const pop = o && o.zbPop;
    const parts = ['sky', 'house', 'car'].map(k => { const n = lv(k); if (k === 'car' && typeof window.ZG_HAS_CAR === 'function' && window.ZG_HAS_CAR()) return ''; return n ? objSVG(k, n - 1, pop === k) : ''; }).join('');
    return parts ? `<svg class="zb-layer" viewBox="0 0 400 220" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${parts}</svg>` : '';
  }
  function thumb(k, i) {
    const it = DATA[k][i], b = it.box, p = 4;
    return `<svg viewBox="${b[0] - p} ${b[1] - p} ${b[2] - b[0] + 2 * p} ${b[3] - b[1] + 2 * p}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${it.art()}</svg>`;
  }

  /* ---------- карточка на главной ---------- */
  function homeCard() {
    if (!S) return '';
    const b = builtN(), nx = cheapest(), can = !!nx && S.coins >= nx.it.price;
    const big = !nx ? 'Всё построено' : b ? esc(nx.it.name) : 'Начни стройку';
    const sub = !nx ? 'Участок мечты готов'
      : can ? `${b ? 'Можно построить' : esc(nx.it.name)} за ${COIN}${nf(nx.it.price)}`
        : `${esc(nx.it.name)} · ${COIN}${nf(nx.it.price)}`;
    return `<button class="card zb-card" data-act="build" aria-label="Мой участок: построено ${b} из ${TOTAL}">
<span class="zb-mini">${sceneSVG(S.scene, 'zb-mini-bg')}${layerSVG()}</span>
<span class="zb-cm"><span class="mini-h">${svgIc(IC.house)}Мой участок<span class="zb-cnt num">${b}/${TOTAL}</span></span>
<span class="zb-big">${big}</span><span class="mini-sub zb-sub">${sub}</span>
<span class="zb-crow"><span class="bar gold"><i style="width:${(b / TOTAL) * 100}%"></i></span><span class="btn btn-sm ${can ? 'btn-primary' : 'btn-tint'} zb-go">${nx ? 'Строить' : 'Смотреть'}</span></span></span>
</button>`;
  }

  /* ---------- лист «Участок» ---------- */
  function lineHTML(l, fresh) {
    const L = DATA[l.id], n = lv(l.id), max = n >= L.length, cur = n ? L[n - 1] : null, nx = max ? null : L[n];
    let btn;
    if (max) btn = `<button class="btn btn-sm zb-buy zb-done" disabled>${icon('check', 17)}Готово</button>`;
    else if (S.coins >= nx.price) btn = `<button class="btn btn-sm btn-primary zb-buy" data-act="zb-up" data-line="${l.id}">${n ? 'Улучшить' : 'Построить'}<span class="zb-price">${COIN}${nf(nx.price)}</span></button>`;
    else btn = `<button class="btn btn-sm btn-soft zb-buy zb-lack" data-act="zb-up" data-line="${l.id}" aria-disabled="true">Не хватает ${nf(nx.price - S.coins)}${COIN}</button>`;
    return `<div class="card zb-line zb-${l.id}${fresh ? ' fresh' : ''}">
<div class="zb-top"><span class="zb-th${max ? ' max' : ''}">${thumb(l.id, max ? n - 1 : n)}<span class="zb-th-tag">${max ? 'макс.' : 'ур. ' + (n + 1)}</span></span>
<span class="zb-main"><span class="zb-kick">${svgIc(IC[l.id], 14)}${l.name} · ${n} из ${L.length}</span><span class="zb-now">${cur ? esc(cur.name) : 'Пока пусто'}</span>
<span class="zb-next">${max ? 'Высший уровень, лучше не бывает' :`${n ? 'Дальше' : 'Первая постройка'}: ${esc(nx.name)}`}</span></span></div>
<div class="zb-foot"><span class="zb-pips" aria-hidden="true">${L.map((_, i) => `<i class="${i < n ? 'on' : i === n ? 'nx' : ''}"></i>`).join('')}</span>${btn}</div></div>`;
  }
  const linesHTML = fresh => LINES.map(l => lineHTML(l, fresh === l.id)).join('');
  const sumText = () => { const b = builtN(); return b ? `Построено ${b} из ${TOTAL}. Всё видно на сцене — на главной, в гардеробе и в тестах.` : 'Строй дом, транспорт и то, что летает. Постройки появятся на сцене за персонажами.'; };

  let changed = false;
  function openBuild() {
    changed = false;
    sheet(`<div class="sheet-h"><h2 class="sheet-title">Участок</h2>${coinPill()}</div>
<div class="zb-stage-wrap" id="zb-stage-wrap">${stageHTML({ cls: 'zb-stage', id: 'zb-stage' })}</div>
<p class="sheet-text" id="zb-sum">${sumText()}</p>
<div class="zb-lines" id="zb-lines">${linesHTML()}</div>
<button class="btn btn-soft" data-act="close">Закрыть</button>`, { onClose: () => { if (changed && !T.on) render(); changed = false; } });
    Snd.play('tap');
  }

  function upgrade(k, el) {
    const l = LINES.find(x => x.id === k); if (!l) return;
    const L = DATA[k], n = lv(k); if (n >= L.length) return;
    const it = L[n];
    if (S.coins < it.price) {
      const d = it.price - S.coins;
      if (el) { el.classList.remove('no'); void el.offsetWidth; el.classList.add('no'); }
      vib(30); Snd.play('tap');
      toast(`${COIN}<span>Не хватает ${nf(d)} ${plural(d, 'монеты', 'монет', 'монет')} — их дают за верные ответы</span>`);
      return;
    }
    addCoins(-it.price);
    st()[k] = n + 1;
    mark('p'); changed = true;
    Snd.play('coin'); vib([12, 40, 18]);
    const wrap = $('#zb-stage-wrap');
    if (wrap) {
      wrap.innerHTML = stageHTML({ cls: 'zb-stage', id: 'zb-stage', zbPop: k, bubble: pick(l.say) });
      $$('.actor', wrap).forEach(a => a.classList.add('jump'));
      setTimeout(() => {
        const box = wrap.getBoundingClientRect(), obj = $('.zb-obj-' + k + ' .zb-pop', wrap), r = obj ? obj.getBoundingClientRect() : box;
        FX.burst(clamp(r.left + r.width / 2, box.left + 20, box.right - 20), clamp(r.top + r.height / 2, box.top + 20, box.bottom - 20), 48);
      }, 220);
    }
    const lines = $('#zb-lines'); if (lines) lines.innerHTML = linesHTML(k);
    const sum = $('#zb-sum'); if (sum) sum.textContent = sumText();
    if (n + 1 >= L.length) {
      setTimeout(() => Snd.play('win'), 260);
      toast(`${icon('star', 18)}<span><b>${esc(it.name)}</b> — вершина линейки «${l.name}»!</span>`, 3200);
    } else toast(`${icon('sparkle', 18)}<span>${n ? 'Улучшено' : 'Построено'}: <b>${esc(it.name)}</b></span>`);
  }

  /* ---------- подключение ---------- */
  HOOK.stage.push(o => layerSVG(o));
  HOOK.home.push(homeCard);
  Object.assign(ACT, {
    build: () => openBuild(),
    'zb-up': el => upgrade(el.dataset.line, el),
  });

  addCSS(`
.zb-layer { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
.stage:has(.zb-obj-car) > .stage-tag { top: 10px; bottom: auto; }

/* живость построек */
.zb-smoke { transform-box: fill-box; transform-origin: 50% 50%; animation: zb-smoke 2.7s ease-out infinite; }
.zb-smoke.zb-d1 { animation-delay: -.9s; }
.zb-smoke.zb-d2 { animation-delay: -1.8s; }
@keyframes zb-smoke { 0% { opacity: 0; transform: translate(0, 6px) scale(.5); } 25% { opacity: .9; } 100% { opacity: 0; transform: translate(4px, -9px) scale(1.35); } }
.zb-flame { transform-box: fill-box; transform-origin: 50% 100%; animation: zb-flame .32s ease-in-out infinite alternate; }
@keyframes zb-flame { from { transform: scale(.92, .84); } to { transform: scale(1.05, 1.1); } }
.zb-kite { transform-box: fill-box; transform-origin: 50% 25%; animation: zb-kite 3.2s ease-in-out infinite; }
@keyframes zb-kite { 0%, 100% { transform: rotate(-7deg); } 50% { transform: rotate(6deg); } }
.zb-prop { transform-box: fill-box; transform-origin: 50% 50%; animation: zb-prop .14s linear infinite alternate; }
@keyframes zb-prop { to { transform: scaleY(.15); } }
.zb-rotor { transform-box: fill-box; transform-origin: 50% 50%; animation: zb-rotor .2s linear infinite alternate; }
@keyframes zb-rotor { to { transform: scaleX(.12); } }
.zb-flag { transform-box: fill-box; transform-origin: 0 50%; animation: zb-flag .9s ease-in-out infinite alternate; }
@keyframes zb-flag { to { transform: scaleX(.78) skewY(7deg); } }
.zb-float { animation: zb-float 4.4s ease-in-out infinite; }
.zb-bob { animation: zb-float 2.6s ease-in-out infinite; }
@keyframes zb-float { 50% { transform: translateY(-5px); } }
.zb-drift { animation: zb-drift 12s ease-in-out infinite alternate; }
@keyframes zb-drift { from { transform: translateX(-12px); } to { transform: translateX(12px); } }
.zb-fly { animation: zb-fly var(--zb-t, 16s) linear infinite; animation-delay: calc(var(--zb-t, 16s) * -.5); }
@keyframes zb-fly { from { transform: translateX(-380px); } to { transform: translateX(220px); } }

/* анимация стройки */
.zb-pop { transform-box: fill-box; transform-origin: 50% 100%; animation: zb-pop .85s cubic-bezier(.2, .7, .3, 1) both; }
.zb-obj-sky .zb-pop { transform-origin: 50% 50%; }
@keyframes zb-pop { 0% { transform: scale(.2); opacity: 0; } 30% { transform: scale(1.14, .86); opacity: 1; } 52% { transform: scale(.94, 1.08) translateY(-7px); } 74% { transform: scale(1.03, .97); } 100% { transform: none; } }
.zb-dust circle { transform-box: fill-box; transform-origin: 50% 50%; opacity: 0; animation: zb-dust 1.05s ease-out both; }
@keyframes zb-dust { 0% { opacity: 0; transform: scale(.3); } 20% { opacity: .95; } 100% { opacity: 0; transform: translate(var(--dx, 0), -12px) scale(1.6); } }

/* карточка на главной */
.zb-card { display: flex; align-items: center; gap: 12px; width: 100%; padding: 12px; text-align: left; }
.zb-mini { position: relative; flex: none; width: 116px; aspect-ratio: 400 / 220; border-radius: 14px; overflow: hidden; background: #8FD3FF; isolation: isolate; }
.zb-mini > svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.zb-cm { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.zb-cnt { margin-left: auto; color: var(--fg-3); font-weight: 700; letter-spacing: 0; }
.zb-big { font: 800 17px/1.2 var(--display); overflow-wrap: anywhere; }
.zb-sub { display: flex; align-items: center; gap: 3px; flex-wrap: wrap; }
.zb-crow { display: flex; align-items: center; gap: 10px; margin-top: 6px; }
.zb-crow .bar { flex: 1; margin: 0; }
.zb-go { flex: none; min-height: 32px; padding: 0 12px; }

/* лист «Участок» */
.zb-stage-wrap .stage { box-shadow: var(--card-shadow); }
.zb-lines { display: flex; flex-direction: column; gap: 10px; }
.zb-line { display: flex; flex-direction: column; gap: 12px; padding: 12px 14px 14px; }
.zb-house { --zb-c: var(--orange); --zb-k: var(--orange-ink); }
.zb-car { --zb-c: var(--accent); --zb-k: var(--accent-ink); }
.zb-sky { --zb-c: var(--purple); --zb-k: var(--purple-ink); }
.zb-line.fresh { animation: zb-flash 1.1s var(--ease); }
@keyframes zb-flash { 25% { background: var(--gold-soft); } }
.zb-top { display: flex; align-items: center; gap: 12px; }
.zb-th { position: relative; flex: none; width: 96px; height: 72px; border-radius: 14px; overflow: hidden; padding: 14px 6px 5px; background: linear-gradient(180deg, var(--accent-soft), var(--fill) 80%); }
.zb-th svg { width: 100%; height: 100%; }
.zb-th-tag { position: absolute; left: 6px; top: 5px; font-size: 10.5px; font-weight: 700; line-height: 1.4; padding: 0 6px; border-radius: 7px; background: var(--surface); color: var(--fg-2); }
.zb-th.max .zb-th-tag { color: var(--green-ink); }
.zb-main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.zb-kick { display: flex; align-items: center; gap: 5px; font-size: 12px; font-weight: 700; letter-spacing: .04em; text-transform: uppercase; color: var(--zb-k); }
.zb-now { font: 800 18px/1.2 var(--display); overflow-wrap: anywhere; }
.zb-next { font-size: 13px; color: var(--fg-2); line-height: 1.3; }
.zb-foot { display: flex; align-items: center; gap: 12px; }
.zb-pips { flex: 1; min-width: 0; display: flex; gap: 4px; }
.zb-pips i { flex: 1; height: 6px; border-radius: 3px; background: var(--fill-2); transition: background-color .4s var(--ease); }
.zb-pips i.on { background: var(--zb-c); }
.zb-pips i.nx { background: var(--zb-c); opacity: .3; }
.zb-buy { flex: none; gap: 6px; min-width: 138px; }
.zb-price { display: inline-flex; align-items: center; gap: 3px; font-weight: 700; padding-left: 6px; border-left: 1px solid rgba(255, 255, 255, .35); }
.zb-lack { color: var(--fg-2); }
.zb-done, .zb-done:disabled { background: var(--green-soft); color: var(--green-ink); opacity: 1; }
.zb-buy.no { animation: zb-shake .42s var(--ease); }
@keyframes zb-shake { 20% { transform: translateX(-6px); } 40% { transform: translateX(5px); } 60% { transform: translateX(-3px); } 80% { transform: translateX(2px); } }

@media (prefers-reduced-motion: reduce) {
  .zb-layer *, .zb-mini *, .zb-th *, .zb-line.fresh, .zb-buy.no { animation: none !important; }
  .zb-dust { display: none; }
}
`);
})();

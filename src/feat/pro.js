/* =====================================================================
   Lexify — скрытая PRO-версия
   Секрет: 10 нажатий подряд на «Lexify …» внизу «Прогресса».
   Состояние: S.ext.pro — включена ли; S.ext.bj = { d, n, bet } — «21»;
   S.ext.mine = { bal, t, rigs:[id], cool, rack } — майнинг-ферма.
   ===================================================================== */
(() => {
  'use strict';
  const isPro = () => !!(S && S.ext && S.ext.pro === true);
  const RM = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const svgI = (inner, s) => `<svg class="ic" width="${s || 22}" height="${s || 22}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${inner}</svg>`;
  const PI = {
    car: '<path d="M3.5 16.5v-3.5l2-4.6A2 2 0 0 1 7.3 7h9.4a2 2 0 0 1 1.8 1.4l2 4.6v3.5"/><path d="M3.5 13h17"/><circle cx="7.5" cy="16.5" r="2"/><circle cx="16.5" cy="16.5" r="2"/>',
    box: '<rect x="3" y="6" width="18" height="12" rx="1.6"/><path d="M7 9v6M10.5 9v6M14 9v6M17.5 9v6"/>',
    gauge: '<path d="M4 17a8 8 0 1 1 16 0"/><path d="m12 17 4-5"/><circle cx="12" cy="17" r="1.2"/>',
    cards: '<rect x="3.5" y="6" width="10.5" height="14.5" rx="2" transform="rotate(-10 8.7 13.2)"/><rect x="10" y="3.5" width="10.5" height="14.5" rx="2"/>',
    chip: '<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3"/>',
    castle: '<path d="M4 20V9l3 2V7l3 2V5l2-1.5L14 5v4l3-2v4l3-2v11Z"/><path d="M10 20v-4h4v4"/>',
    sword: '<path d="M14.5 3.5 20.5 9.5 11 19H5v-6ZM14.5 3.5 17 1l6 6-2.5 2.5M6 14l4 4"/>',
    arena: '<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6Z"/><path d="M9.2 9.2l5.6 5.6M14.8 9.2l-5.6 5.6"/>',
  };
  const BK = s => `<svg class="pm-bk" width="${s || 18}" height="${s || 18}" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 1.5 21.1 6.75v10.5L12 22.5 2.9 17.25V6.75Z" fill="#5E5CE6"/><path d="M12 4.2 18.8 8.1v7.8L12 19.8 5.2 15.9V8.1Z" fill="#8E8CFF"/><path d="M14.6 7.6H9.6v8.8h3.2a2.4 2.4 0 0 0 0-4.8H9.6" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  /* =================== стили =================== */
  addCSS(`
#scr-stats .foot{-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}
/* --- экран открытия --- */
.pro-rv{position:fixed;inset:0;z-index:85;background:#000;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;padding:calc(env(safe-area-inset-top,0px) + 24px) 24px calc(env(safe-area-inset-bottom,0px) + 24px);overflow:hidden;animation:pro-fade .6s ease both;text-align:center}
.pro-rv.out{animation:pro-fade-out .5s ease forwards}
.pro-rv-glow{position:absolute;left:50%;top:38%;width:140vmax;height:140vmax;margin:-70vmax 0 0 -70vmax;background:radial-gradient(circle,rgba(255,200,61,.22) 0,rgba(191,90,242,.12) 18%,rgba(0,0,0,0) 42%);opacity:.25;transform:scale(.6);transition:opacity 2.4s ease,transform 2.4s cubic-bezier(.32,.72,0,1);pointer-events:none}
.pro-rv.lit .pro-rv-glow{opacity:.9;transform:scale(1)}
.pro-rv.hit .pro-rv-glow{opacity:1;animation:pro-breathe 3.2s ease-in-out infinite}
.pro-rv-rays{position:absolute;left:50%;top:38%;width:160vmax;height:160vmax;margin:-80vmax 0 0 -80vmax;background:repeating-conic-gradient(from 0deg,rgba(255,214,107,.08) 0 6deg,rgba(0,0,0,0) 6deg 24deg);-webkit-mask:radial-gradient(circle,#000 0,rgba(0,0,0,0) 45%);mask:radial-gradient(circle,#000 0,rgba(0,0,0,0) 45%);opacity:0;transition:opacity 1.2s ease;animation:pro-rot 40s linear infinite;pointer-events:none}
.pro-rv.hit .pro-rv-rays{opacity:1}
.pro-rv-flash{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none}
.pro-rv.hit .pro-rv-flash{animation:pro-flash .9s ease-out}
.pro-rv-star{position:absolute;width:2px;height:2px;border-radius:50%;background:#fff;opacity:0;animation:pro-tw 3s ease-in-out infinite}
.pro-rv-in{position:relative;display:flex;flex-direction:column;align-items:center;gap:20px;width:100%;max-width:420px}
.pro-rv.shake .pro-rv-in{animation:pro-shake .5s ease}
.pro-rv-t{display:flex;flex-direction:column;align-items:center;gap:4px}
.pro-rv-l1{font:700 24px/1.2 var(--display);letter-spacing:.02em;color:rgba(255,255,255,.92)}
.pro-rv-l1 .ch{display:inline-block;opacity:0;white-space:pre}
.pro-rv.lit .pro-rv-l1 .ch{animation:pro-ch .8s cubic-bezier(.32,.72,0,1) forwards;animation-delay:calc(var(--i) * 55ms)}
.pro-rv-l2{font:900 clamp(40px,13vw,60px)/1.05 var(--display);letter-spacing:-.01em;background:linear-gradient(100deg,#FFF1C4 0,#FFC83D 35%,#FF9F0A 55%,#FFF1C4 75%,#FFC83D 100%);background-size:220% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 22px rgba(255,190,60,.55));opacity:0;transform:scale(1.7);white-space:nowrap}
.pro-rv.hit .pro-rv-l2{animation:pro-slam .75s cubic-bezier(.34,1.56,.64,1) forwards,pro-shine 3.4s linear .8s infinite}
.pro-rv-list{display:flex;flex-direction:column;gap:10px;width:100%;text-align:left}
.pro-rv-it{display:flex;align-items:center;gap:12px;padding:10px 14px;border-radius:16px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08);opacity:0;transform:translateX(-26px);transition:opacity .55s ease,transform .6s cubic-bezier(.34,1.56,.64,1)}
.pro-rv-it.on{opacity:1;transform:none}
.pro-rv-it i{flex:none;display:grid;place-items:center;width:36px;height:36px;border-radius:11px;background:linear-gradient(145deg,#FFD66B,#FF9F0A);color:#1A1200;font-style:normal}
.pro-rv-it span{font:700 16px/1.25 var(--display);color:#fff}
.pro-rv-go{min-height:56px;width:100%;border-radius:20px;background:#fff;color:#000;font:800 18px var(--display);opacity:0;transform:translateY(16px) scale(.96);transition:opacity .5s ease,transform .6s cubic-bezier(.34,1.56,.64,1);pointer-events:none;box-shadow:0 0 0 rgba(255,200,61,0)}
.pro-rv-go.on{opacity:1;transform:none;pointer-events:auto;animation:pro-btn 2.2s ease-in-out infinite}
.pro-rv-go:active{transform:scale(.96)}
@keyframes pro-fade{from{opacity:0}}
@keyframes pro-fade-out{to{opacity:0}}
@keyframes pro-rot{to{transform:rotate(360deg)}}
@keyframes pro-breathe{50%{transform:scale(1.08)}}
@keyframes pro-flash{0%{opacity:.75}100%{opacity:0}}
@keyframes pro-tw{50%{opacity:.8}}
@keyframes pro-shake{20%{transform:translate(-6px,3px)}40%{transform:translate(5px,-4px)}60%{transform:translate(-3px,2px)}80%{transform:translate(2px,-1px)}}
@keyframes pro-ch{from{opacity:0;transform:translateY(16px);filter:blur(10px)}to{opacity:1;transform:none;filter:none}}
@keyframes pro-slam{0%{opacity:0;transform:scale(1.7);filter:blur(14px) drop-shadow(0 0 0 rgba(255,190,60,0))}60%{opacity:1}100%{opacity:1;transform:scale(1);filter:drop-shadow(0 0 22px rgba(255,190,60,.55))}}
@keyframes pro-shine{to{background-position:-220% 0}}
@keyframes pro-btn{50%{box-shadow:0 0 34px rgba(255,200,61,.45)}}
/* --- хаб на главной --- */
.pro-hub{background:linear-gradient(150deg,#1D1D24,#0B0B0F);color:#fff;border-radius:22px;padding:14px;box-shadow:var(--card-shadow);display:flex;flex-direction:column;gap:12px;border:1px solid rgba(255,255,255,.07)}
.pro-hub-h{display:flex;align-items:center;gap:10px}
.pro-badge{font:900 13px var(--display);letter-spacing:.08em;color:#1A1200;background:linear-gradient(120deg,#FFE7A3,#FFC83D 50%,#FF9F0A);border-radius:8px;padding:3px 8px}
.pro-hub-h b{font:800 16px var(--display)}
.pro-hub-h span.s{margin-left:auto;font-size:12px;color:rgba(255,255,255,.55)}
.pro-hub-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(68px,1fr));gap:8px}
.pro-hub-b{display:flex;flex-direction:column;align-items:center;gap:5px;padding:10px 4px;border-radius:16px;background:rgba(255,255,255,.07);color:#fff;transition:transform .18s var(--spring),background-color .18s;min-width:0}
.pro-hub-b:active{transform:scale(.95);background:rgba(255,255,255,.12)}
.pro-hub-b .ic{color:#FFC83D}
.pro-hub-b b{font:700 13px var(--display)}
.pro-hub-b small{font-size:11px;color:rgba(255,255,255,.55);font-variant-numeric:tabular-nums;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
/* --- «21» --- */
.pbj-table{position:relative;border-radius:24px;padding:12px 12px 14px;background:radial-gradient(120% 90% at 50% 40%,#1E8A55 0,#0F5C37 70%,#0B4A2C 100%);color:#fff;box-shadow:inset 0 0 0 3px rgba(0,0,0,.18),inset 0 0 40px rgba(0,0,0,.25);display:flex;flex-direction:column;gap:8px;overflow:hidden}
.pbj-top{display:flex;align-items:flex-end;gap:10px;min-height:96px}
.pbj-dealer{flex:none;width:62px;height:92px}
.pbj-say{position:relative;background:#fff;color:#1C1C1E;border-radius:16px 16px 16px 5px;padding:8px 12px;font-size:14px;font-weight:600;line-height:1.25;margin-bottom:46px;box-shadow:0 4px 14px rgba(0,0,0,.18);animation:pop .34s var(--spring);transform-origin:0 100%}
.pbj-deck{position:absolute;right:14px;top:14px;width:40px;height:56px;border-radius:7px;background:repeating-linear-gradient(45deg,#B3262E 0 4px,#8E1B22 4px 8px);box-shadow:2px 2px 0 #6E1219,4px 4px 0 #4E0C12,0 6px 14px rgba(0,0,0,.3);border:2px solid #fff}
.pbj-lbl{font:700 13px var(--display);color:rgba(255,255,255,.75);display:flex;gap:6px;align-items:center}
.pbj-lbl b{display:inline-grid;place-items:center;min-width:28px;height:22px;padding:0 7px;border-radius:11px;background:rgba(0,0,0,.28);color:#fff;font:800 14px var(--display);font-variant-numeric:tabular-nums}
.pbj-lbl b:empty{display:none}
.pbj-lbl b.bust{background:#FF453A}
.pbj-lbl b.bj{background:#FFC83D;color:#1A1200}
.pbj-hand{display:flex;min-height:80px;padding-left:2px}
.pbj-card{width:54px;height:78px;flex:none;perspective:600px;margin-right:-14px;animation:pbj-in .42s cubic-bezier(.32,.72,0,1) both}
.pbj-flip{position:relative;width:100%;height:100%;transform-style:preserve-3d;transition:transform .5s cubic-bezier(.32,.72,0,1)}
.pbj-card.down .pbj-flip{transform:rotateY(180deg)}
.pbj-face,.pbj-back{position:absolute;inset:0;border-radius:8px;-webkit-backface-visibility:hidden;backface-visibility:hidden;box-shadow:0 2px 6px rgba(0,0,0,.28)}
.pbj-face{background:#fff;color:#1C1C1E;display:grid;place-items:center}
.pbj-card.red .pbj-face{color:#D7263D}
.pbj-back{transform:rotateY(180deg);background:repeating-linear-gradient(45deg,#B3262E 0 4px,#8E1B22 4px 8px);border:2.5px solid #fff}
.pbj-c{position:absolute;display:flex;flex-direction:column;align-items:center;font:800 14px/1 var(--display);gap:1px}
.pbj-c.tl{left:4px;top:4px}.pbj-c.br{right:4px;bottom:4px;transform:rotate(180deg)}
.pbj-c svg{width:10px;height:10px}
.pbj-big{width:24px;height:24px}
.pbj-fc{font:900 22px var(--display);display:flex;flex-direction:column;align-items:center;gap:0}
.pbj-fc svg{width:14px;height:14px}
.pbj-mid{min-height:26px;text-align:center;font:800 18px var(--display);text-shadow:0 1px 3px rgba(0,0,0,.3)}
.pbj-mid.win{color:#FFD66B}.pbj-mid.lose{color:#FFB3AD}
.pbj-mid.pop{animation:pop .4s var(--spring)}
.pbj-ctl{display:flex;flex-direction:column;gap:10px}
.pbj-row{display:flex;gap:8px}.pbj-row>.btn{flex:1;padding:0 8px}
.pbj-bet{display:flex;align-items:center;justify-content:space-between;gap:10px;background:var(--surface);border-radius:18px;padding:10px 12px;box-shadow:var(--card-shadow)}
.pbj-bet-v{font:800 22px var(--display);display:flex;align-items:center;gap:6px;font-variant-numeric:tabular-nums}
.pbj-bet-v small{font:600 12px var(--font);color:var(--fg-2)}
.pbj-chips{display:flex;gap:6px}
.pbj-chip{width:42px;height:42px;border-radius:50%;font:800 12px var(--display);color:#fff;border:3px dashed rgba(255,255,255,.75);box-shadow:0 2px 6px rgba(0,0,0,.25);transition:transform .18s var(--spring)}
.pbj-chip:active:not(:disabled){transform:scale(.9)}
.pbj-chip:disabled{opacity:.35}
.pbj-chip.c10{background:#0A84FF}.pbj-chip.c50{background:#FF375F}.pbj-chip.c100{background:#1C1C1E}.pbj-chip.c500{background:#AF52DE}
.pbj-note{font-size:13px;color:var(--fg-2);text-align:center}
.pbj-closed{text-align:center;padding:18px;display:flex;flex-direction:column;gap:6px}
@keyframes pbj-in{from{opacity:0;transform:translate(150px,-150px) rotate(30deg) scale(.8)}}
/* --- ферма --- */
.pm-bk{flex:none;vertical-align:-3px}
.pm-head{display:flex;flex-direction:column;align-items:center;gap:4px;text-align:center;padding:6px 0 2px}
.pm-bal{font:800 34px var(--display);font-variant-numeric:tabular-nums;display:flex;align-items:center;gap:8px;letter-spacing:-.01em}
.pm-sub{font-size:14px;color:var(--fg-2);font-variant-numeric:tabular-nums}
.pm-rate{display:flex;flex-direction:column;gap:8px}
.pm-rate-h{display:flex;align-items:baseline;justify-content:space-between;gap:8px}
.pm-rate-h b{font:800 22px var(--display);display:flex;align-items:center;gap:5px}
.pm-up{color:var(--green-ink);font-weight:700;font-size:14px}.pm-dn{color:var(--red-ink);font-weight:700;font-size:14px}
.pm-chart{width:100%;height:76px;display:block}
.pm-rack{display:flex;flex-direction:column;gap:10px}
.pm-temp{display:flex;align-items:center;gap:10px;font-size:13px;color:var(--fg-2)}
.pm-temp .bar{flex:1}
.pm-temp.hot{color:var(--red-ink);font-weight:700}
.pm-temp.hot .bar i{background:var(--red)}
.pm-warn{background:var(--red-soft);color:var(--red-ink);border-radius:14px;padding:10px 12px;font-size:14px;font-weight:600;animation:pm-warn 1.6s ease-in-out infinite}
.pm-slots{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;background:#15151A;border-radius:16px;padding:8px;box-shadow:inset 0 2px 8px rgba(0,0,0,.4)}
.pm-slot{aspect-ratio:4/5;border-radius:9px;border:1.5px dashed rgba(255,255,255,.14);display:grid;place-items:center;position:relative;transition:transform .18s var(--spring)}
.pm-slot.on{border:none;background:#22222A}
.pm-slot.on:active{transform:scale(.94)}
.pm-slot svg{width:100%;height:100%}
.pm-hot .pm-slot.on{box-shadow:0 0 10px rgba(255,69,58,.55)}
.pm-fan{transform-box:fill-box;transform-origin:50% 50%;animation:pm-spin .7s linear infinite}
.pm-hot .pm-fan{animation-duration:.22s}
.pm-led{animation:pm-blink 1.3s steps(2,jump-none) infinite}
.pm-hot .pm-led{fill:#FF453A}
.pm-scr{animation:pm-scr 2.4s ease-in-out infinite}
.pm-row-ic{flex:none;width:42px;height:50px;border-radius:10px;background:#15151A;padding:3px}
.pm-row-ic svg{width:100%;height:100%}
.pm-extra{background:linear-gradient(150deg,#1D1D24,#0B0B0F);color:#fff;border-radius:22px;padding:14px;display:flex;flex-direction:column;gap:10px;border:1px solid rgba(255,255,255,.07)}
.pm-extra-h{display:flex;align-items:center;gap:10px}
.pm-extra-h b{font:800 17px var(--display)}
.pm-extra-h span{margin-left:auto;font-size:12px;color:rgba(255,255,255,.55)}
.pm-extra-bal{font:800 26px var(--display);font-variant-numeric:tabular-nums;display:flex;align-items:center;gap:8px}
.pm-extra .pm-slots{grid-template-columns:repeat(12,1fr);padding:6px;gap:4px}
.pm-extra .btn{background:rgba(255,255,255,.1);color:#fff}
@keyframes pm-spin{to{transform:rotate(360deg)}}
@keyframes pm-blink{0%{opacity:1}100%{opacity:.25}}
@keyframes pm-scr{50%{opacity:.7}}
@keyframes pm-warn{50%{opacity:.75}}
@media (prefers-reduced-motion: reduce){
  .pro-rv-l1 .ch,.pro-rv-l2{animation:none!important;opacity:1!important;transform:none!important;filter:none!important}
  .pro-rv-it,.pro-rv-go{transition:none}
  .pro-rv.shake .pro-rv-in,.pro-rv-rays,.pro-rv-star,.pm-fan,.pm-led,.pm-scr,.pm-warn,.pbj-card{animation:none!important}
}
`);

  /* =================== секрет: 10 нажатий =================== */
  let taps = 0, lastTap = 0;
  document.addEventListener('click', e => {
    const f = e.target && e.target.closest && e.target.closest('.foot');
    if (!f || !f.closest('#scr-stats') || !/^Lexify/.test(f.textContent.trim()) || !S) return;
    const now = Date.now();
    taps = now - lastTap < 1500 ? taps + 1 : 1;
    lastTap = now;
    if (taps >= 5 && taps < 10) { toast(`<span>Ещё ${10 - taps}…</span>`, 900); Snd.play('tick'); }
    if (taps >= 10) {
      taps = 0;
      if (isPro()) {
        confirmSheet('Выключить PRO?', 'Гараж, казино и ферма спрячутся. Всё накопленное останется — включить можно тем же секретом.', 'Выключить', () => {
          S.ext.pro = false; mark('p'); render(); toast('<span>PRO выключена. Снова лёгкая версия</span>');
        }, true);
      } else reveal();
    }
  });

  /* =================== музыка открытия =================== */
  function music() {
    Snd.unlock();
    const c = Snd.ctx;
    if (!c) return () => {};
    try {
      const t0 = c.currentTime + 0.06;
      const master = c.createGain(); master.gain.value = 0.85;
      const comp = c.createDynamicsCompressor();
      master.connect(comp); comp.connect(c.destination);
      // ревербератор из затухающего шума
      const len = Math.floor(c.sampleRate * 2.8), ir = c.createBuffer(2, len, c.sampleRate);
      for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
      const rev = c.createConvolver(); rev.buffer = ir;
      const wet = c.createGain(); wet.gain.value = 0.4; rev.connect(wet); wet.connect(master);
      const out = (node, send) => { node.connect(master); if (send) { const s = c.createGain(); s.gain.value = send; node.connect(s); s.connect(rev); } };
      const noiseBuf = (() => { const n = c.createBuffer(1, c.sampleRate * 3, c.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return n; })();
      const env = (g, t, a, peak, hold, rel) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.setValueAtTime(peak, t + a + hold); g.gain.exponentialRampToValueAtTime(0.0001, t + a + hold + rel); };
      // низкий гул с раскрывающимся фильтром
      const dF = c.createBiquadFilter(); dF.type = 'lowpass'; dF.Q.value = 6;
      dF.frequency.setValueAtTime(110, t0); dF.frequency.exponentialRampToValueAtTime(1100, t0 + 2.5); dF.frequency.exponentialRampToValueAtTime(380, t0 + 8);
      const dG = c.createGain(); dG.gain.setValueAtTime(0.0001, t0); dG.gain.exponentialRampToValueAtTime(0.16, t0 + 2.3); dG.gain.setValueAtTime(0.16, t0 + 6.4); dG.gain.exponentialRampToValueAtTime(0.0001, t0 + 8.4);
      dF.connect(dG); out(dG, 0.3);
      [[55, 'sawtooth'], [55.35, 'sawtooth'], [27.5, 'sine'], [82.4, 'triangle']].forEach(([f, ty]) => { const o = c.createOscillator(); o.type = ty; o.frequency.value = f; o.connect(dF); o.start(t0); o.stop(t0 + 8.6); });
      // нарастающий шум
      const rs = c.createBufferSource(); rs.buffer = noiseBuf;
      const rF = c.createBiquadFilter(); rF.type = 'bandpass'; rF.Q.value = 3; rF.frequency.setValueAtTime(250, t0); rF.frequency.exponentialRampToValueAtTime(5200, t0 + 2.55);
      const rG = c.createGain(); rG.gain.setValueAtTime(0.0001, t0); rG.gain.exponentialRampToValueAtTime(0.16, t0 + 2.5); rG.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.62);
      rs.connect(rF); rF.connect(rG); out(rG, 0.5); rs.start(t0); rs.stop(t0 + 2.7);
      // удары
      const kick = (t, peak) => {
        const o = c.createOscillator(), g = c.createGain(); o.type = 'sine';
        o.frequency.setValueAtTime(160, t); o.frequency.exponentialRampToValueAtTime(34, t + 0.55);
        env(g, t, 0.005, peak, 0.05, 1.3); o.connect(g); out(g, 0.35); o.start(t); o.stop(t + 1.5);
      };
      kick(t0 + 0.9, 0.3); kick(t0 + 1.75, 0.4);
      const H = t0 + 2.6;
      kick(H, 1);
      const ns = c.createBufferSource(); ns.buffer = noiseBuf;
      const nF = c.createBiquadFilter(); nF.type = 'highpass'; nF.frequency.value = 900;
      const nG = c.createGain(); env(nG, H, 0.003, 0.35, 0.02, 0.7);
      ns.connect(nF); nF.connect(nG); out(nG, 0.9); ns.start(H); ns.stop(H + 1);
      const boom = c.createOscillator(), bG = c.createGain(); boom.type = 'sine'; boom.frequency.value = 41; env(bG, H, 0.01, 0.5, 0.3, 2); boom.connect(bG); out(bG); boom.start(H); boom.stop(H + 2.5);
      // аккорды: ля минор — фа — соль — ля мажор
      const chords = [[H, 1.2, [110, 261.63, 329.63, 440]], [H + 1.2, 1.2, [87.31, 220, 261.63, 349.23]], [H + 2.4, 1.0, [98, 246.94, 293.66, 392]], [H + 3.4, 2.4, [110, 277.18, 329.63, 440, 554.37]]];
      for (const [t, dur, notes] of chords) {
        const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(900, t); f.frequency.linearRampToValueAtTime(2600, t + dur * 0.6);
        const g = c.createGain(); env(g, t, 0.07, 0.07, dur - 0.1, 0.9); f.connect(g); out(g, 0.6);
        notes.forEach((n, i) => [-7, 7].forEach(dt => { const o = c.createOscillator(); o.type = i === 0 ? 'sawtooth' : 'sawtooth'; o.frequency.value = n; o.detune.value = dt; o.connect(f); o.start(t); o.stop(t + dur + 1.1); }));
      }
      kick(H + 3.4, 0.6);
      // искры сверху
      [880, 1108.73, 1318.51, 1760, 2217.46, 2637].forEach((f, i) => { const o = c.createOscillator(), g = c.createGain(); o.type = 'triangle'; o.frequency.value = f; env(g, H + 3.45 + i * 0.1, 0.01, 0.05, 0.05, 0.9); o.connect(g); out(g, 0.9); o.start(H + 3.4 + i * 0.1); o.stop(H + 4.8 + i * 0.1); });
      let stopped = false;
      return () => {
        if (stopped) return; stopped = true;
        try { const n = c.currentTime; master.gain.cancelScheduledValues(n); master.gain.setValueAtTime(master.gain.value, n); master.gain.linearRampToValueAtTime(0, n + 0.6); setTimeout(() => { try { master.disconnect(); } catch (e) { /* уже */ } }, 900); } catch (e) { /* звук не критичен */ }
      };
    } catch (e) { return () => {}; }
  }

  /* =================== экран открытия =================== */
  const FEATS = [['car', 'Гараж и 20 машин'], ['box', 'Аукционы контейнеров раз в 2 часа'], ['gauge', 'Тюнинг и педаль газа'], ['cards', 'Казино: 21, рулетка, слоты и ещё 7 игр'], ['chip', 'Майнинг-ферма']];
  function reveal() {
    if (document.querySelector('.pro-rv')) return;
    const ov = document.createElement('div');
    ov.className = 'pro-rv'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Вы открыли PRO-версию');
    const stars = Array.from({ length: 40 }, () => `<i class="pro-rv-star" style="left:${(Math.random() * 100).toFixed(1)}%;top:${(Math.random() * 100).toFixed(1)}%;animation-delay:${(Math.random() * 3).toFixed(2)}s"></i>`).join('');
    const l1 = Array.from('Вы открыли').map((ch, i) => `<span class="ch" style="--i:${i}">${ch === ' ' ? ' ' : esc(ch)}</span>`).join('');
    ov.innerHTML = `<div class="pro-rv-glow"></div><div class="pro-rv-rays"></div>${stars}<div class="pro-rv-flash"></div>
<div class="pro-rv-in"><div class="pro-rv-t"><div class="pro-rv-l1">${l1}</div><div class="pro-rv-l2">PRO-версию</div></div>
<div class="pro-rv-list">${FEATS.map(f => `<div class="pro-rv-it"><i>${svgI(PI[f[0]], 20)}</i><span>${esc(f[1])}</span></div>`).join('')}</div>
<button class="pro-rv-go">Войти</button></div>`;
    $('#app').appendChild(ov);
    const stop = music();
    vib(20);
    const at = (ms, fn) => setTimeout(fn, RM() ? Math.min(ms, 400 + ms / 6) : ms);
    at(80, () => ov.classList.add('lit'));
    at(2650, () => {
      ov.classList.add('hit'); if (!RM()) ov.classList.add('shake');
      vib([30, 40, 70]);
      const r = ov.querySelector('.pro-rv-l2').getBoundingClientRect();
      FX.burst(r.left + r.width / 2, r.top + r.height / 2, 90, 'spark');
      setTimeout(() => FX.burst(r.left + r.width / 2, r.top + r.height / 2, 50, 'star'), 160);
      setTimeout(() => FX.burst(r.left + r.width / 2, r.top + r.height / 2, 3, 'ring'), 60);
    });
    ov.querySelectorAll('.pro-rv-it').forEach((el, i) => at(3500 + i * 420, () => { el.classList.add('on'); vib(8); const r = el.getBoundingClientRect(); FX.burst(r.left + 30, r.top + r.height / 2, 12, 'spark'); }));
    // PRO включается сразу, чтобы не потерять её, если приложение закроют
    S.ext.pro = true; mark('p');
    at(5900, () => { ov.querySelector('.pro-rv-go').classList.add('on'); });
    ov.querySelector('.pro-rv-go').addEventListener('click', () => {
      stop(); Snd.play('win'); vib([15, 40, 25]);
      FX.burst(null, window.innerHeight * 0.4, 120, 'confetti');
      ov.classList.add('out');
      setTimeout(() => ov.remove(), 520);
      S.ext.pro = true; mark('p');
      go('home');
      setTimeout(() => toast(`<span class="pro-badge">PRO</span><span>Добро пожаловать. Карточка PRO — на главной</span>`, 3200), 400);
    });
  }

  /* =================== эпичный экран для больших моментов =================== */
  const EPIC_Q = [];
  function epicNow(o) {
    const ov = document.createElement('div');
    ov.className = 'pro-rv epic'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', (o.l1 || '') + ' ' + (o.l2 || ''));
    if (o.hue) ov.style.setProperty('--epic-hue', o.hue);
    const stars = Array.from({ length: 34 }, () => `<i class="pro-rv-star" style="left:${(Math.random() * 100).toFixed(1)}%;top:${(Math.random() * 100).toFixed(1)}%;animation-delay:${(Math.random() * 3).toFixed(2)}s"></i>`).join('');
    const l1 = Array.from(o.l1 || '').map((ch, i) => `<span class="ch" style="--i:${i}">${ch === ' ' ? ' ' : esc(ch)}</span>`).join('');
    ov.innerHTML = `<div class="pro-rv-glow"></div><div class="pro-rv-rays"></div>${stars}<div class="pro-rv-flash"></div>
<div class="pro-rv-in">${o.art ? `<div class="epic-art">${o.art}</div>` : ''}<div class="pro-rv-t"><div class="pro-rv-l1">${l1}</div><div class="pro-rv-l2">${esc(o.l2 || '')}</div>${o.sub ? `<div class="epic-sub">${esc(o.sub)}</div>` : ''}</div>
<div class="pro-rv-list">${(o.items || []).map(f => `<div class="pro-rv-it"><i>${f[0]}</i><span>${esc(f[1])}</span></div>`).join('')}</div>
<button class="pro-rv-go">${esc(o.button || 'Дальше')}</button></div>`;
    $('#app').appendChild(ov);
    const stop = music();
    vib(20);
    const at = (ms, fn) => setTimeout(fn, RM() ? Math.min(ms, 400 + ms / 6) : ms);
    at(80, () => ov.classList.add('lit'));
    at(2650, () => {
      ov.classList.add('hit'); if (!RM()) ov.classList.add('shake');
      vib([30, 40, 70]);
      const r = ov.querySelector('.pro-rv-l2').getBoundingClientRect();
      FX.burst(r.left + r.width / 2, r.top + r.height / 2, 90, 'spark');
      setTimeout(() => FX.burst(r.left + r.width / 2, r.top + r.height / 2, 50, 'star'), 160);
      setTimeout(() => FX.burst(r.left + r.width / 2, r.top + r.height / 2, 3, 'ring'), 60);
    });
    ov.querySelectorAll('.pro-rv-it').forEach((el, i) => at(3400 + i * 380, () => { el.classList.add('on'); vib(8); const r = el.getBoundingClientRect(); FX.burst(r.left + 30, r.top + r.height / 2, 12, 'spark'); }));
    at(3600 + (o.items || []).length * 380, () => ov.querySelector('.pro-rv-go').classList.add('on'));
    ov.querySelector('.pro-rv-go').addEventListener('click', () => {
      stop(); Snd.play('win'); vib([15, 40, 25]);
      FX.burst(null, window.innerHeight * 0.4, 110, 'confetti');
      ov.classList.add('out');
      setTimeout(() => { ov.remove(); if (o.onDone) o.onDone(); }, 520);
    });
  }
  /* показывает сразу или после того, как закроется тест / другой эпичный экран */
  window.epicScreen = o => { EPIC_Q.push(o); };
  setInterval(() => {
    if (!EPIC_Q.length || (typeof T !== 'undefined' && T.on) || document.querySelector('.pro-rv') || document.querySelector('#sheets .scrim')) return;
    epicNow(EPIC_Q.shift());
  }, 700);
  HOOK.streak.push(n => {
    const M = { 7: 'Неделя без пропусков', 14: 'Две недели подряд', 30: 'Месяц подряд', 50: 'Пятьдесят дней', 100: 'Сто дней', 200: 'Двести дней', 365: 'Целый год' };
    if (!M[n]) return;
    window.epicScreen({ l1: 'Серия', l2: n + ' ' + plural(n, 'день', 'дня', 'дней'), sub: M[n], hue: 'orange',
      art: typeof HOOK.flame === 'function' ? `<span class="epic-flame">${HOOK.flame(n, 120)}</span>` : '',
      items: [[icon('flame', 20), 'Огонёк стал ещё круче'], [icon('gift', 20), 'Награда ждёт на карте серии']], button: 'Забрать награду',
      onDone: () => { if (ACT['streak-map']) ACT['streak-map'](); } });
  });

  addCSS(`.epic .epic-art{width:140px;height:150px;margin:0 auto 18px;display:grid;place-items:center;filter:drop-shadow(0 0 30px rgba(255,210,80,.55));animation:epic-pop 1s cubic-bezier(.34,1.56,.64,1) both}
.epic .epic-art svg{width:100%;height:100%}.epic .epic-flame svg{width:120px;height:120px}
.epic .epic-sub{margin-top:8px;font:700 17px var(--display);color:rgba(255,255,255,.82);text-align:center;opacity:0;transition:opacity .6s .4s}
.epic.hit .epic-sub{opacity:1}
@keyframes epic-pop{from{opacity:0;transform:scale(.3) rotate(-14deg)}}`);
  /* =================== хаб на главной =================== */
  HOOK.home.push(() => {
    if (!isPro()) return '';
    const b = (act, ic, name, sub) => `<button class="pro-hub-b" data-act="${act}">${svgI(PI[ic], 24)}<b>${name}</b><small${act === 'mine' ? ' data-pro-bk="3"' : ''}>${sub}</small></button>`;
    const casino = typeof ACT.casino === 'function';
    const left = BJ_DAY - bjState().n;
    const stratOn = typeof window.Strategy === 'object' && window.Strategy && typeof window.Strategy.open === 'function';
    const clashOn = typeof window.ClashGame === 'object' && window.ClashGame && typeof window.ClashGame.open === 'function';
    const arenaOn = typeof window.Arena === 'object' && window.Arena && typeof window.Arena.open === 'function';
    return `<section class="pro-hub"><div class="pro-hub-h"><span class="pro-badge">PRO</span><b>Взрослые игрушки</b><span class="s">${S.ext.mine && mineState().rigs.length ? 'ферма работает' : ''}</span></div><div class="pro-hub-g">
${stratOn ? b('strat-open', 'castle', 'Стратегия', 'покори мир') : ''}
${arenaOn ? b('arena-open', 'arena', 'Арена рас', 'битва за замок') : ''}
${clashOn ? b('clash-open', 'sword', 'Clash', 'эликсир за слова') : ''}
${typeof ACT.garage === 'function' ? b('garage', 'car', 'Гараж', 'машины') : ''}
${typeof ACT.auction === 'function' ? b('auction', 'box', 'Аукцион', 'лоты') : ''}
${casino ? b('casino', 'cards', 'Казино', '10 игр') : b('bj', 'cards', '«21»', left > 0 ? 'ещё ' + left : 'закрыто')}
${b('mine', 'chip', 'Ферма', liveBal().toFixed(3) + ' БК')}
</div></section>`;
  });

  /* игры на словах (модули clash.js / strategy.js) */
  Object.assign(ACT, {
    'strat-open': () => { try { Snd.play('tap'); } catch (e) { /* тихо */ } if (window.Strategy && window.Strategy.open) window.Strategy.open(); },
    'clash-open': () => { try { Snd.play('tap'); } catch (e) { /* тихо */ } if (window.ClashGame && window.ClashGame.open) window.ClashGame.open(); },
    'arena-open': () => { try { Snd.play('tap'); } catch (e) { /* тихо */ } if (window.Arena && window.Arena.open) window.Arena.open(); },
  });

  /* =================== «21» =================== */
  const BJ_DAY = 20, BET_MIN = 10, BET_MAX = 500;
  function bjState() {
    let b = S.ext.bj;
    if (!b || typeof b !== 'object') b = S.ext.bj = { d: '', n: 0, bet: 50 };
    if (b.d !== dayKey()) { b.d = dayKey(); b.n = 0; }
    b.n = Math.max(0, Math.floor(+b.n || 0)); b.bet = clamp(Math.floor(+b.bet || 50), BET_MIN, BET_MAX);
    return b;
  }
  const SUITS = {
    s: '<path d="M12 2.5S3.5 9 3.5 13.6c0 2.6 2 4.4 4.3 4.4 1.4 0 2.6-.6 3.3-1.5-.3 2-1.2 3.6-2.6 4.5h7c-1.4-.9-2.3-2.5-2.6-4.5.7.9 1.9 1.5 3.3 1.5 2.3 0 4.3-1.8 4.3-4.4C20.5 9 12 2.5 12 2.5z"/>',
    h: '<path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 2.9 4.5 6.6 4.5c2.2 0 3.7 1.3 5.4 3.3 1.7-2 3.2-3.3 5.4-3.3 3.7 0 5.7 3.9 4.2 7.3C19.5 16.4 12 21 12 21z"/>',
    d: '<path d="M12 2.5 20 12l-8 9.5L4 12z"/>',
    c: '<circle cx="12" cy="7.3" r="4.3"/><circle cx="7" cy="13.6" r="4.3"/><circle cx="17" cy="13.6" r="4.3"/><path d="M11 13h2l1.7 8.5H9.3z"/>',
  };
  const suit = s => `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${SUITS[s]}</svg>`;
  const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  const SUIT_RU = { s: 'пики', h: 'черви', d: 'бубны', c: 'трефы' };
  const newDeck = () => shuffle([].concat(...['s', 'h', 'd', 'c'].map(s => RANKS.map(r => ({ r, s })))));
  function val(cards) {
    let s = 0, a = 0;
    for (const c of cards) { if (c.r === 'A') { a++; s += 11; } else if (/[JQK]/.test(c.r)) s += 10; else s += +c.r; }
    while (s > 21 && a) { s -= 10; a--; }
    return s;
  }
  function cardHTML(c, down) {
    const red = c.s === 'h' || c.s === 'd', face = /[JQK]/.test(c.r);
    const mid = face ? `<span class="pbj-fc">${c.r === 'J' ? 'В' : c.r === 'Q' ? 'Д' : 'К'}${suit(c.s)}</span>` : `<svg class="pbj-big" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${SUITS[c.s]}</svg>`;
    const rk = c.r === 'J' ? 'В' : c.r === 'Q' ? 'Д' : c.r === 'K' ? 'К' : c.r === 'A' ? 'Т' : c.r;
    return `<div class="pbj-card${red ? ' red' : ''}${down ? ' down' : ''}" aria-label="${down ? 'Карта рубашкой' : esc(rk + ' ' + SUIT_RU[c.s])}"><div class="pbj-flip"><div class="pbj-face"><span class="pbj-c tl">${rk}${suit(c.s)}</span>${mid}<span class="pbj-c br">${rk}${suit(c.s)}</span></div><div class="pbj-back"></div></div></div>`;
  }
  const SAY = {
    greet: ['Садись, раздам по-честному.', 'Сегодня карты тёплые. Проверим?', 'Делай ставку — и поехали.'],
    deal: ['Раздаю.', 'Карты летят!', 'Посмотрим, что тебе выпало.'],
    hit: ['Смело.', 'Ещё одну? Держи.', 'Рискуешь — уважаю.'],
    double: ['Удваиваешь? Храбро!', 'Ставка удвоена — одна карта.'],
    pbust: ['Перебор! Бывает с лучшими.', 'Больше двадцати одного — мимо.', 'Перебор. Карты сегодня вредные.'],
    dbust: ['Ай, у меня перебор!', 'Перестарался… Твоя взяла.', 'Перебор у дилера. Забирай.'],
    win: ['Твоя взяла. Красиво!', 'Ладно-ладно, ты сильнее.', 'Вот это рука!'],
    lose: ['Дом выигрывает. Сегодня.', 'Моя взяла. Реванш?', 'Чуть-чуть не хватило.'],
    push: ['Ничья — ставка вернулась.', 'Поровну. Мир, дружба, карты.'],
    bj: ['Двадцать одно с раздачи! Браво!', 'Блэкджек! Плачу полтора.'],
    dbj: ['У меня двадцать одно. Прости!', 'Блэкджек у дилера. Так бывает.'],
    closed: ['На сегодня всё. Приходи завтра!', 'Стол отдыхает. И тебе советую — поучи слова.'],
  };
  const G = { run: 0, sh: null, deck: [], p: [], d: [], stake: 0, phase: 'bet', busy: false, pending: null, out: null, shownP: 0, shownD: 0, hole: false, dealer: 'mochi' };
  const draw = () => { if (G.deck.length < 15) G.deck = newDeck(); return G.deck.pop(); };
  const payFor = o => (o === 'bj' ? Math.round(G.stake * 2.5) : o === 'win' || o === 'dbust' ? G.stake * 2 : o === 'push' ? G.stake : 0);
  function conclude(o) { G.phase = 'bet'; G.out = o; G.pending = payFor(o); }
  function applyPending() { if (G.pending == null) return null; const v = G.pending; G.pending = null; if (v) addCoins(v); mark('p'); return v; }
  function dealerPlays() { while (val(G.d) < 17) G.d.push(draw()); const p = val(G.p), d = val(G.d); return d > 21 ? 'dbust' : p > d ? 'win' : p < d ? 'lose' : 'push'; }
  const q = s => G.sh && G.sh.querySelector(s);
  function say(kind) {
    const el = q('.pbj-say'); if (!el) return;
    el.textContent = pick(SAY[kind]); el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
    const mood = { win: 'sad', dbust: 'sad', bj: 'wow', lose: 'happy', pbust: 'happy', dbj: 'happy', push: 'idle', closed: 'sleep', double: 'wow' }[kind];
    const ch = q('.pbj-dealer .chr'); if (ch && mood) ch.setAttribute('data-mood', mood);
  }
  function scores() {
    const p = q('[data-sc="p"]'), d = q('[data-sc="d"]'); if (!p || !d) return;
    const pv = val(G.p.slice(0, G.shownP)), dv = val(G.d.slice(0, G.hole ? G.shownD : Math.min(1, G.shownD)));
    p.textContent = G.shownP ? pv : ''; d.textContent = G.shownD ? dv : '';
    p.className = pv > 21 ? 'bust' : pv === 21 && G.shownP === 2 ? 'bj' : '';
    d.className = dv > 21 ? 'bust' : '';
  }
  function putCard(who, i, down) {
    const h = q(`[data-h="${who}"]`); if (!h) return;
    h.insertAdjacentHTML('beforeend', cardHTML((who === 'p' ? G.p : G.d)[i], down));
    if (who === 'p') G.shownP = i + 1; else G.shownD = i + 1;
    Snd.play('flip'); vib(6); scores();
  }
  function showHole() { G.hole = true; const c = q('[data-h="d"] .pbj-card.down'); if (c) c.classList.remove('down'); Snd.play('flip'); scores(); }
  /* последовательность анимаций; на закрытии листа обрывается */
  function seq(steps) {
    const run = G.run;
    let t = 0;
    for (const [wait, fn] of steps) { t += RM() ? Math.min(wait, 120) : wait; setTimeout(() => { if (run === G.run && G.sh) fn(); }, t); }
  }
  function msg(text, cls) { const m = q('.pbj-mid'); if (!m) return; m.className = 'pbj-mid ' + (cls || ''); m.textContent = text; if (cls) { void m.offsetWidth; m.classList.add('pop'); } }
  function finishUI() {
    const o = G.out, v = applyPending(), net = (v || 0) - G.stake;
    const txt = { bj: 'Блэкджек! +' + nf(net), win: 'Победа! +' + nf(net), dbust: 'Перебор у дилера! +' + nf(net), push: 'Ничья — ставка вернулась', lose: 'Проигрыш −' + nf(G.stake), pbust: 'Перебор −' + nf(G.stake), dbj: 'У дилера блэкджек −' + nf(G.stake) }[o];
    const good = o === 'bj' || o === 'win' || o === 'dbust';
    msg(txt, good ? 'win' : o === 'push' ? '' : 'lose');
    say(o);
    if (good) {
      Snd.play(o === 'bj' ? 'win' : 'coin'); vib(o === 'bj' ? [20, 50, 20, 50, 40] : [15, 40, 25]);
      const r = q('.pbj-mid').getBoundingClientRect(); FX.burst(r.left + r.width / 2, r.top, o === 'bj' ? 90 : 40, o === 'bj' ? 'star' : 'spark');
    } else if (o !== 'push') { Snd.play('lose'); vib([30, 30, 30]); }
    G.busy = false; ctl();
  }
  function deal() {
    const b = bjState();
    if (G.busy || G.phase !== 'bet' || b.n >= BJ_DAY) return;
    const bet = Math.min(b.bet, S.coins);
    if (bet < BET_MIN) { toast('Нужно хотя бы 10 монет'); return; }
    addCoins(-bet); G.stake = bet; b.n++; mark('p');
    G.p = [draw()]; G.d = [draw()]; G.p.push(draw()); G.d.push(draw());
    G.shownP = 0; G.shownD = 0; G.hole = false; G.busy = true; G.out = null; G.phase = 'play';
    q('[data-h="p"]').innerHTML = ''; q('[data-h="d"]').innerHTML = ''; scores(); msg('');
    const ch = q('.pbj-dealer .chr'); if (ch) ch.setAttribute('data-mood', 'idle');
    const pv = val(G.p), dv = val(G.d);
    if (pv === 21 || dv === 21) conclude(pv === 21 && dv === 21 ? 'push' : pv === 21 ? 'bj' : 'dbj');
    ctl(); say('deal');
    seq([[150, () => putCard('p', 0)], [320, () => putCard('d', 0)], [320, () => putCard('p', 1)], [320, () => putCard('d', 1, true)],
      [450, () => { if (G.out) { showHole(); seq([[600, finishUI]]); } else { G.busy = false; ctl(); } }]]);
  }
  function hit() {
    if (G.busy || G.phase !== 'play') return;
    G.p.push(draw()); const i = G.p.length - 1, v = val(G.p);
    G.busy = true; ctl(); say('hit');
    if (v > 21) conclude('pbust');
    seq([[60, () => putCard('p', i)], [420, () => {
      if (v > 21) { showHole(); seq([[600, finishUI]]); }
      else if (v === 21) { G.busy = false; stand(); }
      else { G.busy = false; ctl(); }
    }]]);
  }
  function stand() {
    if (G.busy || G.phase !== 'play') return;
    const before = G.d.length;
    conclude(dealerPlays());
    G.busy = true; ctl();
    const steps = [[250, showHole]];
    for (let i = before; i < G.d.length; i++) steps.push([650, () => putCard('d', i)]);
    steps.push([650, finishUI]);
    seq(steps);
  }
  function dbl() {
    if (G.busy || G.phase !== 'play' || G.p.length !== 2 || S.coins < G.stake) return;
    addCoins(-G.stake); G.stake *= 2; mark('p'); say('double');
    G.p.push(draw()); const v = val(G.p);
    G.busy = true; ctl();
    if (v > 21) conclude('pbust');
    seq([[100, () => putCard('p', 2)], [500, () => { if (v > 21) { showHole(); seq([[600, finishUI]]); } else { G.busy = false; stand(); } }]]);
  }
  function ctl() {
    const box = q('.pbj-ctl'); if (!box) return;
    const b = bjState(), left = BJ_DAY - b.n;
    const note = q('.pbj-note'); if (note) note.textContent = `Раздач сегодня: ${b.n} из ${BJ_DAY} · блэкджек платит 3:2`;
    if (G.phase === 'play') {
      const canD = G.p.length === 2 && S.coins >= G.stake;
      box.innerHTML = `<div class="pbj-row"><button class="btn btn-primary" data-bj="hit"${G.busy ? ' disabled' : ''}>Ещё</button><button class="btn btn-soft" data-bj="stand"${G.busy ? ' disabled' : ''}>Хватит</button><button class="btn btn-gold" data-bj="dbl"${G.busy || !canD ? ' disabled' : ''}>Удвоить</button></div>`;
      return;
    }
    if (left <= 0 && !G.busy) {
      box.innerHTML = `<div class="card pbj-closed"><b class="row-title">Стол закрыт до завтра</b><span class="row-sub">${BJ_DAY} раздач за день — хватит азарта. Завтра карты снова твои.</span></div>`;
      return;
    }
    const max = Math.min(BET_MAX, S.coins);
    b.bet = clamp(b.bet, BET_MIN, Math.max(BET_MIN, max));
    box.innerHTML = `<div class="pbj-bet"><div class="pbj-bet-v">${COIN}<span>${nf(b.bet)}</span><small>ставка</small></div><div class="pbj-chips">${[10, 50, 100, 500].map(v => `<button class="pbj-chip c${v}" data-bj="chip" data-v="${v}"${G.busy || b.bet >= max ? ' disabled' : ''} aria-label="Добавить ${v}">${v}</button>`).join('')}</div></div>
<div class="pbj-row"><button class="btn btn-soft" data-bj="min"${G.busy ? ' disabled' : ''}>Сбросить</button><button class="btn btn-primary" style="flex:2" data-bj="deal"${G.busy || S.coins < BET_MIN ? ' disabled' : ''}>${G.out ? 'Ещё раздача' : 'Раздать'}</button></div>`;
  }
  function openBJ() {
    if (!isPro()) return;
    const list = CHAR_LIST.filter(c => CHAR_ART[c.id]);
    const dc = list[Math.floor(seedRand('pbj' + dayKey())() * list.length)] || list[0];
    G.dealer = dc.id; G.run++; G.phase = 'bet'; G.busy = false; G.p = []; G.d = []; G.out = null; G.pending = null; G.shownP = G.shownD = 0;
    const b = bjState();
    const sh = sheet(`<div class="sheet-h"><h2 class="sheet-title">Двадцать одно</h2>${coinPill()}</div>
<div class="pbj-table"><div class="pbj-deck" aria-hidden="true"></div>
<div class="pbj-top"><div class="pbj-dealer">${charSVG(dc.id, {}, { mood: 'happy' })}</div><div class="pbj-say"></div></div>
<div class="pbj-lbl">Дилер ${esc(dc.name)} <b data-sc="d"></b></div><div class="pbj-hand" data-h="d"></div>
<div class="pbj-mid"></div>
<div class="pbj-hand" data-h="p"></div><div class="pbj-lbl">Ты <b data-sc="p"></b></div></div>
<div class="pbj-ctl"></div><p class="pbj-note"></p>
<button class="btn btn-soft" data-act="close">Встать из-за стола</button>`, { onClose: onBJClose });
    G.sh = sh;
    say(b.n >= BJ_DAY ? 'closed' : 'greet');
    if (b.n < BJ_DAY) q('.pbj-dealer .chr').setAttribute('data-mood', 'happy');
    ctl();
    sh.addEventListener('click', e => {
      const el = e.target.closest('[data-bj]'); if (!el || el.disabled) return;
      const a = el.dataset.bj, bb = bjState();
      if (a === 'chip') { bb.bet = Math.min(bb.bet + +el.dataset.v, BET_MAX, Math.max(BET_MIN, S.coins)); Snd.play('tap'); vib(5); mark('p', false); ctl(); }
      else if (a === 'min') { bb.bet = BET_MIN; Snd.play('tap'); ctl(); }
      else if (a === 'deal') deal();
      else if (a === 'hit') hit();
      else if (a === 'stand') stand();
      else if (a === 'dbl') dbl();
    });
  }
  function onBJClose() {
    G.run++; G.sh = null;
    if (G.phase === 'play' && G.pending == null) conclude(dealerPlays());
    const o = G.out, v = applyPending();
    G.busy = false;
    if (v != null && o) {
      const net = v - G.stake;
      toast(`<span>«21»: ${net > 0 ? 'выигрыш +' + nf(net) : net === 0 ? 'ничья, ставка вернулась' : 'ставка проиграна'}</span>`);
    }
    if (UI.tab === 'home' && !UI.lang) render();
  }
  ACT.bj = openBJ;

  /* =================== майнинг-ферма =================== */
  const RIGS = [
    { id: 'laptop', name: 'Старый ноутбук', price: 500, hr: 1, heat: 1, col: '#3A3A44', acc: '#4AD0FF', fans: 1 },
    { id: 'pc', name: 'Игровой ПК', price: 2000, hr: 5, heat: 2, col: '#262935', acc: '#8E8CFF', fans: 1 },
    { id: 'gpu', name: 'Видеокарта «Турбо»', price: 6000, hr: 16, heat: 3, col: '#1E2A22', acc: '#30D158', fans: 2 },
    { id: 'rig', name: 'Майнинг-риг', price: 15000, hr: 45, heat: 5, col: '#33261C', acc: '#FF9F0A', fans: 3 },
    { id: 'rack', name: 'Серверная стойка', price: 40000, hr: 130, heat: 8, col: '#1A1D26', acc: '#0A84FF', fans: 4 },
  ];
  const COOL = [
    { name: 'Без охлаждения', cap: 6, price: 0 },
    { name: 'Кулер', cap: 14, price: 1200 },
    { name: 'Водяное охлаждение', cap: 32, price: 5000 },
    { name: 'Криокамера', cap: 100, price: 18000 },
  ];
  const SHELF_PRICE = 3000, PER_HR = 0.025, CAP_MS = 12 * 3600000, WIN = 1800000;
  const rigById = id => RIGS.find(r => r.id === id);
  function mineState() {
    let m = S.ext.mine;
    if (!m || typeof m !== 'object') m = S.ext.mine = { bal: 0, t: Date.now(), rigs: [], cool: 0, rack: false };
    if (!Array.isArray(m.rigs)) m.rigs = [];
    m.rigs = m.rigs.filter(rigById);
    m.bal = Math.max(0, +m.bal || 0); m.cool = clamp(Math.floor(+m.cool || 0), 0, COOL.length - 1); m.rack = !!m.rack;
    if (!(+m.t > 0) || m.t > Date.now()) m.t = Date.now();
    return m;
  }
  const slots = m => (m.rack ? 12 : 6);
  const heatOf = m => m.rigs.reduce((a, id) => a + rigById(id).heat, 0);
  const hot = m => heatOf(m) > COOL[m.cool].cap;
  const hashOf = m => m.rigs.reduce((a, id) => a + rigById(id).hr, 0) * (hot(m) ? 0.5 : 1);
  const perMs = m => (hashOf(m) * PER_HR) / 3600000;
  function accrue() { const m = mineState(), now = Date.now(); m.bal += Math.min(now - m.t, CAP_MS) * perMs(m); m.t = now; return m; }
  function liveBal() { if (!S || !S.ext || !S.ext.mine) return 0; const m = mineState(); return m.bal + Math.min(Date.now() - m.t, CAP_MS) * perMs(m); }
  const rateAt = w => { const r = seedRand('pro-bk-' + w); r(); return Math.round(100 * (0.6 + 0.8 * r())); };
  const curW = () => Math.floor(Date.now() / WIN);
  const rate = () => rateAt(curW());

  function fan(x, y, r, i) {
    const blade = `<path d="M0 0C${(r * 0.25).toFixed(1)} ${(-r * 0.95).toFixed(1)} ${(r * 0.95).toFixed(1)} ${(-r * 0.65).toFixed(1)} ${(r * 0.85).toFixed(1)} ${(-r * 0.1).toFixed(1)}Z" fill="#9A9AA6"/>`;
    return `<circle cx="${x}" cy="${y}" r="${r + 1}" fill="#0C0C10"/><g transform="translate(${x} ${y})"><g class="pm-fan" style="animation-delay:-${(i * 0.13).toFixed(2)}s">${[0, 90, 180, 270].map(a => `<g transform="rotate(${a})">${blade}</g>`).join('')}<circle r="${(r * 0.28).toFixed(1)}" fill="#3A3A44"/></g></g>`;
  }
  function rigSVG(id, k) {
    const r = rigById(id), led = (x, y, d) => `<circle class="pm-led" cx="${x}" cy="${y}" r="1.3" fill="${r.acc}" style="animation-delay:-${d.toFixed(2)}s"/>`;
    const rs = (k || 0) * 0.37 % 1.3;
    let body = '';
    if (id === 'laptop') body = `<rect x="7" y="10" width="26" height="18" rx="2.5" fill="${r.col}"/><rect class="pm-scr" x="9.5" y="12.5" width="21" height="13" rx="1" fill="${r.acc}" opacity=".85"/><path d="M4 31h32l-3 5H7Z" fill="#55555F"/>${fan(28, 42, 4, k)}${led(9, 42, rs)}`;
    else if (id === 'pc') body = `<rect x="8" y="4" width="24" height="42" rx="3.5" fill="${r.col}"/><rect x="11" y="8" width="18" height="2" rx="1" fill="${r.acc}" opacity=".7"/>${fan(20, 30, 7.5, k)}${led(12, 14, rs)}${led(16, 14, rs + 0.4)}`;
    else if (id === 'gpu') body = `<rect x="4" y="12" width="32" height="26" rx="3.5" fill="${r.col}"/><rect x="4" y="34" width="32" height="4" rx="1" fill="${r.acc}" opacity=".6"/>${fan(13, 24, 7, k)}${fan(27, 24, 7, k + 1)}${led(20, 40, rs)}`;
    else if (id === 'rig') body = `<rect x="3" y="6" width="34" height="38" rx="3" fill="none" stroke="#6A6A76" stroke-width="2"/>${fan(11, 16, 5.5, k)}${fan(29, 16, 5.5, k + 1)}${fan(20, 31, 5.5, k + 2)}${led(7, 41, rs)}${led(11, 41, rs + 0.3)}${led(15, 41, rs + 0.6)}`;
    else body = `<rect x="6" y="2" width="28" height="46" rx="3" fill="${r.col}"/>${[0, 1, 2, 3].map(i => `<rect x="9" y="${5 + i * 10.5}" width="22" height="8.5" rx="1.5" fill="#262A36"/>${fan(26, 9.25 + i * 10.5, 3.3, k + i)}${led(12, 9.25 + i * 10.5, rs + i * 0.21)}${led(16, 9.25 + i * 10.5, rs + i * 0.37 + 0.2)}`).join('')}`;
    return `<svg viewBox="0 0 40 50" aria-hidden="true">${body}</svg>`;
  }
  function slotsHTML(m, act) {
    const n = slots(m);
    return `<div class="pm-slots${hot(m) ? ' pm-hot' : ''}">${Array.from({ length: n }, (_, i) => {
      const id = m.rigs[i];
      if (!id) return '<div class="pm-slot" aria-hidden="true"></div>';
      return act ? `<button class="pm-slot on" data-m="sell" data-i="${i}" aria-label="${esc(rigById(id).name)} — продать">${rigSVG(id, i)}</button>` : `<div class="pm-slot on">${rigSVG(id, i)}</div>`;
    }).join('')}</div>`;
  }
  function chartSVG() {
    const w = curW(), vals = Array.from({ length: 12 }, (_, i) => rateAt(w - 11 + i));
    const lo = Math.min(...vals) - 5, hi = Math.max(...vals) + 5, W = 300, H = 76;
    const pts = vals.map((v, i) => [(i / 11) * (W - 8) + 4, H - 6 - ((v - lo) / (hi - lo)) * (H - 14)]);
    const line = pts.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
    const last = pts[11], up = vals[11] >= vals[10];
    const col = up ? 'var(--green)' : 'var(--red)';
    return { svg: `<svg class="pm-chart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-label="Курс за последние 6 часов"><defs><linearGradient id="pmg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${up ? '#30D158' : '#FF453A'}" stop-opacity=".28"/><stop offset="1" stop-color="${up ? '#30D158' : '#FF453A'}" stop-opacity="0"/></linearGradient></defs><polygon points="4,${H} ${line} ${W - 4},${H}" fill="url(#pmg)"/><polyline points="${line}" fill="none" stroke="${col}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/><circle cx="${last[0]}" cy="${last[1]}" r="4" fill="${col}"/></svg>`, cur: vals[11], prev: vals[10] };
  }
  function mineBody() {
    const m = accrue(), n = slots(m), hc = heatOf(m), cap = COOL[m.cool].cap, isHot = hc > cap;
    const ch = chartSVG(), diff = Math.round(((ch.cur - ch.prev) / ch.prev) * 100);
    const next = Math.ceil(((curW() + 1) * WIN - Date.now()) / 60000);
    const full = m.rigs.length >= n, nextCool = COOL[m.cool + 1];
    return `<div class="pm-head"><div class="pm-bal">${BK(30)}<span data-pro-bk="6">${liveBal().toFixed(6)}</span></div>
<div class="pm-sub">≈ <span data-pro-bkc>${nf(liveBal() * ch.cur)}</span> ${plural(Math.round(liveBal() * ch.cur), 'монета', 'монеты', 'монет')} · ${nf(hashOf(m))} Х/с · ${(hashOf(m) * PER_HR).toFixed(3)} БК в час</div></div>
<button class="btn btn-gold btn-lg" data-m="cash">${COIN}Продать байткоины</button>
<section class="card pm-rate"><div class="pm-rate-h"><span class="row-sub">Курс 1 БК</span><span class="${diff >= 0 ? 'pm-up' : 'pm-dn'}">${diff >= 0 ? '+' : ''}${diff}%</span></div><div class="pm-rate-h"><b>${COIN}${nf(ch.cur)}</b><span class="row-sub">новый курс через ${next} мин</span></div>${ch.svg}</section>
<section class="card pm-rack"><div class="pm-rate-h"><b style="font-size:18px">Стойка</b><span class="row-sub">${m.rigs.length} из ${n} мест</span></div>
<div class="pm-temp${isHot ? ' hot' : ''}"><span>Нагрев</span><div class="bar"><i style="width:${clamp(hc / cap, 0, 1) * 100}%"></i></div><span class="num">${hc}/${cap}</span></div>
${isHot ? `<div class="pm-warn">Перегрев! Добыча вдвое меньше. Поставь охлаждение помощнее или продай что-нибудь.</div>` : ''}
${slotsHTML(m, true)}${m.rigs.length ? '<p class="sub" style="font-size:13px">Нажми на железку, чтобы продать её за полцены.</p>' : '<p class="sub" style="font-size:13px">Пусто и тихо. Начни со старого ноутбука — он ещё ого-го.</p>'}</section>
<section><h2 class="h2">Железо</h2><div class="group">${RIGS.map(r => `<div class="row"><span class="pm-row-ic">${rigSVG(r.id, 0)}</span><div class="row-main"><div class="row-title">${esc(r.name)}</div><div class="row-sub">${r.hr} Х/с · нагрев ${r.heat}</div></div><button class="btn btn-tint btn-sm" data-m="buy" data-id="${r.id}"${full || S.coins < r.price ? ' disabled' : ''}>${COIN}${nf(r.price)}</button></div>`).join('')}</div>${full ? `<p class="sub" style="margin-top:8px">Все места заняты${m.rack ? '' : ' — нужен стеллаж'}.</p>` : ''}</section>
<section><h2 class="h2">Улучшения</h2><div class="group">
<div class="row"><div class="row-main"><div class="row-title">Стеллаж</div><div class="row-sub">${m.rack ? 'Стоит. 12 мест для железа' : 'Ещё 6 мест — всего 12'}</div></div>${m.rack ? `<span class="q-check">${icon('check', 18)}</span>` : `<button class="btn btn-tint btn-sm" data-m="shelf"${S.coins < SHELF_PRICE ? ' disabled' : ''}>${COIN}${nf(SHELF_PRICE)}</button>`}</div>
<div class="row"><div class="row-main"><div class="row-title">${esc(nextCool ? nextCool.name : COOL[m.cool].name)}</div><div class="row-sub">${nextCool ? `Сейчас: ${esc(COOL[m.cool].name.toLowerCase())}, держит нагрев ${cap}. Будет ${nextCool.cap}` : `Держит нагрев до ${cap}. Холоднее не бывает`}</div></div>${nextCool ? `<button class="btn btn-tint btn-sm" data-m="cool"${S.coins < nextCool.price ? ' disabled' : ''}>${COIN}${nf(nextCool.price)}</button>` : `<span class="q-check">${icon('check', 18)}</span>`}</div>
</div></section>
<p class="sub center" style="font-size:13px">Байткоин — игровая валюта фермы. Ферма копит и пока приложение закрыто, но не больше 12 часов — заглядывай почаще. Курс меняется каждые полчаса.</p>
<button class="btn btn-soft" data-act="close">Закрыть</button>`;
  }
  let mineSh = null, mineW = 0;
  function mineRender() { const b = mineSh && mineSh.querySelector('.pro-mine-body'); if (b) { b.innerHTML = mineBody(); mineW = curW(); } }
  function openMine() {
    if (!isPro()) return;
    accrue(); mark('p', false);
    mineSh = sheet(`<div class="sheet-h"><h2 class="sheet-title">Майнинг-ферма</h2>${coinPill()}</div><div class="pro-mine-body" style="display:flex;flex-direction:column;gap:14px"></div>`, { onClose: () => { mineSh = null; mark('p'); if (UI.tab === 'home' && !UI.lang) render(); } });
    mineRender();
    mineSh.addEventListener('click', e => {
      const el = e.target.closest('[data-m]'); if (!el || el.disabled) return;
      const a = el.dataset.m, m = accrue();
      if (a === 'cash') {
        const r = rate(), coins = Math.floor(m.bal * r);
        if (coins < 1) { toast('Пока продавать нечего — ферма ещё копит'); return; }
        m.bal = Math.max(0, m.bal - coins / r); addCoins(coins); mark('p');
        Snd.play('coin'); vib([10, 30, 15]);
        const rr = el.getBoundingClientRect(); FX.burst(rr.left + rr.width / 2, rr.top, 40, 'star');
        toast(`${COIN}<span>Продано по ${nf(r)} · <b>+${nf(coins)}</b></span>`);
        mineRender();
      } else if (a === 'buy') {
        const r = rigById(el.dataset.id); if (!r || m.rigs.length >= slots(m) || S.coins < r.price) return;
        addCoins(-r.price); m.rigs.push(r.id); mark('p'); Snd.play('proof'); vib(15);
        toast(hot(m) ? `<span>«${esc(r.name)}» гудит… и греется. Нужен кулер!</span>` : `<span>«${esc(r.name)}» в стойке и уже майнит</span>`);
        mineRender();
      } else if (a === 'sell') {
        const i = +el.dataset.i, id = m.rigs[i]; if (!id) return;
        const r = rigById(id), half = Math.floor(r.price / 2);
        confirmSheet(`Продать «${r.name}»?`, `Получишь ${nf(half)} монет — половину цены.`, 'Продать', () => {
          const mm = accrue(); if (mm.rigs[i] !== id) return;
          mm.rigs.splice(i, 1); addCoins(half); mark('p'); Snd.play('coin'); mineRender();
        });
      } else if (a === 'shelf') {
        if (m.rack || S.coins < SHELF_PRICE) return;
        addCoins(-SHELF_PRICE); m.rack = true; mark('p'); Snd.play('proof'); toast('<span>Стеллаж собран: теперь 12 мест</span>'); mineRender();
      } else if (a === 'cool') {
        const nc = COOL[m.cool + 1]; if (!nc || S.coins < nc.price) return;
        addCoins(-nc.price); m.cool++; mark('p'); Snd.play('proof'); toast(`<span>Готово: «${esc(nc.name)}» стоит. Прохладно!</span>`); mineRender();
      }
    });
  }
  ACT.mine = openMine;

  /* блок фермы в гараже */
  window.PRO_GARAGE_EXTRA = () => {
    if (!isPro()) return '';
    const m = mineState();
    return `<section class="pm-extra"><div class="pm-extra-h">${svgI(PI.chip, 22)}<b>Майнинг-ферма</b><span>${m.rigs.length ? nf(hashOf(m)) + ' Х/с' + (hot(m) ? ' · перегрев' : '') : 'пока пусто'}</span></div>
<div class="pm-extra-bal">${BK(24)}<span data-pro-bk="6">${liveBal().toFixed(6)}</span></div>
${m.rigs.length ? slotsHTML(m, false) : ''}
<button class="btn btn-sm" data-act="mine">Открыть ферму · курс ${nf(rate())}</button></section>`;
  };

  /* живой счётчик и начисление по времени */
  let lastAcc = Date.now();
  setInterval(() => {
    if (!isPro() || !S.ext.mine) return;
    const els = document.querySelectorAll('[data-pro-bk]');
    if (els.length) {
      const v = liveBal();
      els.forEach(el => { const d = +el.dataset.proBk || 4; el.textContent = v.toFixed(d) + (el.tagName === 'SMALL' ? ' БК' : ''); });
      const c = document.querySelector('[data-pro-bkc]'); if (c) { const n = Math.round(v * rate()); c.textContent = nf(n); if (c.nextSibling && c.nextSibling.nodeType === 3) c.nextSibling.textContent = c.nextSibling.textContent.replace(/^ \S+/, ' ' + plural(n, 'монета', 'монеты', 'монет')); }
    }
    if (mineSh && curW() !== mineW) mineRender();
    if (Date.now() - lastAcc > 30000) { lastAcc = Date.now(); accrue(); mark('p', false); }
  }, 150);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && isPro() && S.ext.mine) { accrue(); mark('p', false); } });
})();

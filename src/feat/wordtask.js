/* =====================================================================
   Lexify — WordTask: общий «словесный вызов».
   Один примитив для разных типов заданий, который дёргают и упражнения
   (карточки/экзамены/боссы), и игры (Clash, Стратегия) — например «переведи
   слово, чтобы заключить союз / получить эликсир / ресурс».

   API:
     window.WordTask.ask({
       lang,              // id языка (по умолчанию S.mainLang)
       type,              // 'choice' | 'type' | 'build' | 'mix' (по умолч. 'mix')
       difficulty,        // 1..4 — больше ложных вариантов/подсказок
       word,              // конкретное слово {w,t,...} (иначе берётся случайное)
       title, reward,     // заголовок и подпись-награда вверху
       onDone,            // (ok:boolean, word) — вызывается после ответа
       allowClose,        // true — можно закрыть крестиком (ответ = неверно)
     })
     window.WordTask.chunk(word) -> массив кусочков (для «собери из кусочков»)
     window.WordTask.norm(s)     -> нормализация для сравнения
   ===================================================================== */
(() => {
  'use strict';

  const norm = s => String(s == null ? '' : s).trim().toLowerCase().replace(/[.,!?;:«»"'()]/g, '').replace(/\s+/g, ' ');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ic = (n, s) => (typeof icon === 'function' ? icon(n, s) : '');
  const play = (n, x) => { try { if (typeof Snd !== 'undefined' && Snd && Snd.play) Snd.play(n, x); } catch (e) { /* тихо */ } };
  const vib = p => { try { if (typeof window !== 'undefined' && typeof window.vib === 'function') window.vib(p); else if (navigator.vibrate) navigator.vibrate(p); } catch (e) { /* тихо */ } };
  const rnd = n => Math.floor(Math.random() * n);
  const pick = a => a[rnd(a.length)];
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* ---------- источник слов ---------- */
  function pool(lang) {
    let list = [];
    try { if (typeof words === 'function') list = (words(lang).list || []).filter(w => w && w.w && w.t); } catch (e) { /* нет */ }
    if (list.length >= 4) return list;
    const out = list.slice();
    const V = (typeof VOCAB !== 'undefined' && VOCAB) ? VOCAB[lang] : null;
    if (V) for (const lv of Object.keys(V)) for (const set of (V[lv] || [])) for (const x of (set.words || [])) {
      if (Array.isArray(x) && x[0] && x[1]) out.push({ w: String(x[0]), t: String(x[1]), n: x[2] || '', e: x[3] || '', et: x[4] || '', p: x[5] || '', lv });
    }
    return out;
  }

  /* ---------- разбиение на кусочки для «собери слово» ---------- */
  const CJK = /[぀-ヿ㐀-鿿가-힯]/;
  const VOW = 'aeiouyàâäáãåæéèêëíîïóòôöõøúùûüýÿœaеёиоуыэюяäöü';
  const isV = c => VOW.indexOf(String(c).toLowerCase()) >= 0;
  function sylTok(tok) {
    if (CJK.test(tok)) return tok.split('').filter(c => c.trim());
    const out = []; let cur = '';
    for (let i = 0; i < tok.length; i++) {
      cur += tok[i];
      if (isV(tok[i]) && tok[i + 1] && !isV(tok[i + 1]) && tok[i + 2] && isV(tok[i + 2])) { out.push(cur); cur = ''; }
    }
    if (cur) out.push(cur);
    const merged = [];
    for (const p of out) { if (merged.length && p.length < 2) merged[merged.length - 1] += p; else merged.push(p); }
    const fin = [];
    for (const p of merged) { if (p.length > 4) { const h = Math.ceil(p.length / 2); fin.push(p.slice(0, h), p.slice(h)); } else fin.push(p); }
    return fin.length ? fin : [tok];
  }
  function chunk(word) {
    const toks = String(word).split(/(\s+)/).filter(t => t.length);
    if (toks.length > 1) { const out = []; for (const t of toks) { if (/^\s+$/.test(t)) continue; out.push(...(t.length > 6 ? sylTok(t) : [t])); } return out.length ? out : [word]; }
    return sylTok(word);
  }

  /* ---------- оверлей ---------- */
  let host = null;
  function ensureHost() {
    if (host) return host;
    host = document.createElement('div'); host.id = 'wordtask';
    (document.getElementById('app') || document.body).appendChild(host);
    return host;
  }
  function close(cb, ok, word) {
    if (!host) return;
    const card = host.querySelector('.wt-card'); if (card) card.classList.add('wt-out');
    host.classList.add('wt-fade');
    setTimeout(() => { if (host) { host.innerHTML = ''; host.className = ''; } if (cb) cb(!!ok, word || null); }, 240);
  }

  function ask(opts) {
    opts = opts || {};
    const lang = opts.lang || (typeof S !== 'undefined' && S && S.mainLang) || 'en';
    const list = pool(lang);
    if (!list.length) { if (opts.onDone) opts.onDone(true, null); return; } // нет слов — не блокируем игру
    const word = opts.word && opts.word.w ? opts.word : pick(list);
    let type = opts.type || 'mix';
    if (type === 'mix') type = pick(['choice', 'type', 'build']);
    if (type === 'build' && CJK.test(word.w) && word.w.length < 2) type = 'choice';
    const diff = Math.max(1, Math.min(4, opts.difficulty || 2));
    const el = ensureHost();
    el.className = 'wt-on';
    const head = `<div class="wt-head"><div class="wt-h-main">${opts.title ? `<div class="wt-title">${esc(opts.title)}</div>` : ''}<div class="wt-prompt" id="wt-prompt"></div>${opts.reward ? `<div class="wt-reward">${esc(opts.reward)}</div>` : ''}</div>${opts.allowClose ? `<button class="wt-x" data-wt="skip" aria-label="Пропустить">${ic('x', 20)}</button>` : ''}</div>`;
    el.innerHTML = `<div class="wt-scrim"></div><div class="wt-card">${head}<div class="wt-body" id="wt-body"></div><div class="wt-foot" id="wt-foot"></div></div>`;
    const done = ok => { play(ok ? 'right' : 'wrong'); vib(ok ? 12 : [20, 30, 20]); markResult(ok); setTimeout(() => close(opts.onDone, ok, word), ok ? 520 : 1100); };
    const markResult = ok => { const c = el.querySelector('.wt-card'); if (c) c.classList.add(ok ? 'wt-ok' : 'wt-bad'); };

    const prompt = el.querySelector('#wt-prompt'), body = el.querySelector('#wt-body'), foot = el.querySelector('#wt-foot');
    const ttsAttr = (() => { try { const l = (typeof langById === 'function') ? langById(lang) : null; return l && l.tts ? ` lang="${esc(l.tts)}"` : ''; } catch (e) { return ''; } })();

    if (type === 'choice') {
      const rev = Math.random() < 0.5;        // rev=true: показываем слово, выбираем перевод
      const key = rev ? 't' : 'w', ask = rev ? 'w' : 't';
      prompt.innerHTML = `<span class="wt-ask"${rev ? ttsAttr : ''}>${esc(word[ask])}</span><span class="wt-sub">${rev ? 'Выбери перевод' : 'Выбери слово'}</span>`;
      const used = new Set([norm(word[key])]), opt = [word[key]];
      for (let i = 0; opt.length < 4 && i < 80; i++) { const v = pick(list)[key], k = norm(v); if (v && !used.has(k)) { used.add(k); opt.push(v); } }
      shuffle(opt);
      body.className = 'wt-body wt-opts';
      body.innerHTML = opt.map(o => `<button class="wt-opt" data-wt="choice" data-ok="${norm(o) === norm(word[key]) ? 1 : 0}"${rev ? '' : ttsAttr}>${esc(o)}</button>`).join('');
      body.addEventListener('click', e => {
        const b = e.target.closest('[data-wt="choice"]'); if (!b || body.dataset.locked) return;
        body.dataset.locked = '1';
        const ok = b.dataset.ok === '1';
        body.querySelectorAll('.wt-opt').forEach(x => { x.disabled = true; if (x.dataset.ok === '1') x.classList.add('ok'); else if (x === b) x.classList.add('bad'); });
        if (!ok) hint(foot, word, rev);
        done(ok);
      });
    } else if (type === 'type') {
      prompt.innerHTML = `<span class="wt-ask">${esc(word.t)}</span><span class="wt-sub">Впиши слово${word.p ? ' · ' + esc(word.p) : ''}</span>`;
      body.className = 'wt-body wt-type';
      body.innerHTML = `<input class="wt-input" id="wt-in" type="text" autocomplete="off" autocapitalize="none" spellcheck="false" inputmode="text"${ttsAttr} placeholder="…" aria-label="Ответ">`;
      foot.innerHTML = `<button class="wt-go" data-wt="checkType">${ic('check', 20)}Проверить</button>`;
      const inp = body.querySelector('#wt-in'); setTimeout(() => { try { inp.focus(); } catch (e) { /* */ } }, 60);
      const checkIt = () => {
        if (body.dataset.locked) return; body.dataset.locked = '1';
        const ok = norm(inp.value) === norm(word.w) || (!!word.w2 && norm(inp.value) === norm(word.w2));
        inp.classList.add(ok ? 'ok' : 'bad'); inp.disabled = true;
        if (!ok) hint(foot, word, false, true); else foot.innerHTML = '';
        done(ok);
      };
      foot.addEventListener('click', e => { if (e.target.closest('[data-wt="checkType"]')) checkIt(); });
      inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); checkIt(); } });
    } else { /* build */
      prompt.innerHTML = `<span class="wt-ask">${esc(word.t)}</span><span class="wt-sub">Собери слово из кусочков</span>`;
      const real = chunk(word.w);
      const tiles = real.map(v => ({ v, real: true }));
      const decoyN = Math.min(diff, 3);
      for (let i = 0; i < decoyN; i++) { const o = pick(list); const oc = chunk(o.w); if (oc.length) { const t = pick(oc); if (t && !tiles.some(x => x.v === t)) tiles.push({ v: t, real: false }); } }
      shuffle(tiles);
      body.className = 'wt-body wt-build';
      body.innerHTML = `<div class="wt-slot" id="wt-slot" aria-label="Собранное слово"></div><div class="wt-tiles" id="wt-tiles">${tiles.map((t, i) => `<button class="wt-tile" data-wt="tile" data-i="${i}" data-v="${esc(t.v)}">${esc(t.v)}</button>`).join('')}</div>`;
      foot.innerHTML = `<button class="wt-go" data-wt="checkBuild">${ic('check', 20)}Готово</button><button class="wt-clear" data-wt="clearBuild" aria-label="Стереть">${ic('back', 18)}</button>`;
      const slot = body.querySelector('#wt-slot');
      const built = [];
      const sync = () => { slot.textContent = built.map(b => b.v).join(''); };
      body.addEventListener('click', e => {
        const t = e.target.closest('[data-wt="tile"]'); if (!t || t.disabled || body.dataset.locked) return;
        built.push({ v: t.dataset.v, el: t }); t.disabled = true; t.classList.add('used'); play('tap'); vib(6); sync();
      });
      foot.addEventListener('click', e => {
        if (e.target.closest('[data-wt="clearBuild"]')) { built.forEach(b => { b.el.disabled = false; b.el.classList.remove('used'); }); built.length = 0; sync(); play('tap'); return; }
        if (e.target.closest('[data-wt="checkBuild"]')) {
          if (body.dataset.locked || !built.length) return; body.dataset.locked = '1';
          const nospace = s => norm(s).replace(/\s+/g, '');   // плитки склеиваются без пробелов — сверяем без них
          const ok = nospace(built.map(b => b.v).join('')) === nospace(word.w);
          slot.classList.add(ok ? 'ok' : 'bad');
          if (!ok) hint(foot, word, false, true); else foot.innerHTML = '';
          done(ok);
        }
      });
    }
  }
  function hint(foot, word, rev, showWord) {
    const right = rev ? word.t : word.w;
    foot.innerHTML = `<div class="wt-hint">${ic('info', 16)}<span>Правильно: <b>${esc(right)}</b>${word.e ? ` · <i>${esc(word.e)}</i>` : ''}</span></div>`;
  }

  /* ---------- стили ---------- */
  const css = `
#wordtask{position:fixed;inset:0;z-index:2000;display:none}
#wordtask.wt-on{display:block}
#wordtask.wt-fade .wt-scrim{opacity:0}
.wt-scrim{position:absolute;inset:0;background:rgba(10,12,20,.55);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);transition:opacity .24s ease}
.wt-card{position:absolute;left:50%;bottom:0;transform:translateX(-50%);width:min(560px,100%);background:var(--surface,#fff);color:var(--fg,#111);border-radius:26px 26px 0 0;padding:18px 18px calc(18px + env(safe-area-inset-bottom,0px));box-shadow:0 -12px 40px rgba(0,0,0,.28);animation:wt-up .32s cubic-bezier(.2,.9,.25,1)}
.wt-card.wt-out{animation:wt-down .22s ease forwards}
@keyframes wt-up{from{transform:translate(-50%,100%)}to{transform:translate(-50%,0)}}
@keyframes wt-down{to{transform:translate(-50%,100%)}}
.wt-card.wt-ok{box-shadow:0 -12px 40px rgba(48,209,88,.3),0 0 0 2px var(--green-ink,#30a14e) inset}
.wt-card.wt-bad{box-shadow:0 -12px 40px rgba(255,69,58,.3),0 0 0 2px var(--red-ink,#e5383b) inset}
.wt-head{display:flex;align-items:flex-start;gap:10px;margin-bottom:14px}
.wt-h-main{flex:1;min-width:0}
.wt-title{font:700 13px var(--display,inherit);color:var(--fg-2,#777);margin-bottom:6px}
.wt-prompt{display:flex;flex-direction:column;gap:3px}
.wt-ask{font:800 26px/1.15 var(--display,inherit);word-break:break-word}
.wt-sub{font-size:13px;color:var(--fg-2,#777)}
.wt-reward{margin-top:6px;font-size:12.5px;font-weight:700;color:var(--gold-ink,#B87D0A)}
.wt-x{flex:none;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:rgba(127,127,127,.14);color:var(--fg,#111);border:0}
.wt-body{margin-bottom:14px}
.wt-opts{display:grid;gap:9px}
.wt-opt{display:flex;align-items:center;justify-content:center;min-height:52px;padding:10px 14px;border-radius:15px;background:var(--sheet-surface,rgba(127,127,127,.09));color:var(--fg,#111);font-size:17px;font-weight:600;border:2px solid transparent;transition:transform .12s,background .15s}
.wt-opt:active{transform:scale(.97)}
.wt-opt.ok{background:var(--green-soft,#dff5e4);border-color:var(--green-ink,#30a14e);color:var(--green-ink,#1c7a3a)}
.wt-opt.bad{background:var(--red-soft,#ffe2e0);border-color:var(--red-ink,#e5383b);color:var(--red-ink,#c0271f)}
.wt-input{width:100%;box-sizing:border-box;padding:14px 16px;border-radius:15px;border:2px solid var(--sep,#ddd);background:var(--sheet-surface,rgba(127,127,127,.06));color:var(--fg,#111);font-size:20px;font-weight:600;text-align:center}
.wt-input.ok{border-color:var(--green-ink,#30a14e)}.wt-input.bad{border-color:var(--red-ink,#e5383b)}
.wt-build .wt-slot{min-height:46px;display:flex;align-items:center;justify-content:center;font:800 24px var(--display,inherit);letter-spacing:1px;border-bottom:2px dashed var(--sep,#ccc);margin-bottom:14px;padding:4px}
.wt-build .wt-slot.ok{color:var(--green-ink,#1c7a3a)}.wt-build .wt-slot.bad{color:var(--red-ink,#c0271f)}
.wt-tiles{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}
.wt-tile{padding:10px 15px;border-radius:13px;background:var(--surface,#fff);box-shadow:0 2px 8px rgba(0,0,0,.1),0 0 0 1px rgba(127,127,127,.14);color:var(--fg,#111);font:700 19px var(--display,inherit);transition:transform .12s,opacity .15s}
.wt-tile:active{transform:scale(.94)}
.wt-tile.used{opacity:.25;pointer-events:none}
.wt-foot{display:flex;gap:10px;align-items:center;min-height:4px}
.wt-go{flex:1;display:flex;align-items:center;justify-content:center;gap:8px;min-height:50px;border-radius:15px;background:var(--accent,#2E6BE6);color:#fff;font-size:16px;font-weight:700;border:0}
.wt-go:active{transform:scale(.98)}
.wt-clear{flex:none;width:50px;height:50px;border-radius:15px;background:rgba(127,127,127,.14);color:var(--fg,#111);display:grid;place-items:center;border:0}
.wt-hint{display:flex;align-items:center;gap:8px;font-size:13.5px;color:var(--fg-2,#555);background:var(--sheet-surface,rgba(127,127,127,.08));padding:10px 12px;border-radius:12px;width:100%}
.wt-hint b{color:var(--fg,#111)}.wt-hint i{font-style:italic;opacity:.8}
`;
  try { if (typeof window.addCSS === 'function') window.addCSS(css); else { const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s); } } catch (e) { /* */ }

  window.WordTask = { ask, chunk, norm, pool };
})();

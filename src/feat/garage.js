/* =====================================================================
   Studiare — «Гараж» и аукционы контейнеров.
   Раз в 2 часа приходит контейнер с машиной, игрок торгуется с ботами
   (персонажи из CHAR_LIST). Выигранные машины — в гараже: тюнинг,
   педаль газа, одна машина стоит на сцене (HOOK.stage).
   Машины и детали — src/packs/zg_cars.js (window.GARAGE = { CARS, TUNE, carSVG }).
   Пока его нет — работает встроенная заглушка из трёх машин.
   Состояние — S.ext.garage = { cars: [{ u, id, tune }], parts: ['cat:id'], sel, last }
   ===================================================================== */
(() => {
  'use strict';
  if (typeof HOOK === 'undefined' || typeof ACT === 'undefined') return;

  const WIN = 2 * 3600000;          // окно контейнера
  const NO_TIMEOUT = true;          // ТЕСТ: контейнер без ожидания, новый лот после каждого аукциона (для релиза — false)
  const TURN = 8000;                // таймер торгов
  const CATS = [['paint', 'Покраска'], ['tint', 'Тонировка'], ['rims', 'Диски'], ['spoiler', 'Спойлер'], ['kit', 'Обвес'], ['neon', 'Неон']];
  const RAR_W = { c: 50, r: 30, e: 15, l: 5 };
  const pro = () => !!(typeof S !== 'undefined' && S && S.ext && S.ext.pro === true);
  const extra = () => { try { return window.PRO_GARAGE_EXTRA ? (window.PRO_GARAGE_EXTRA() || '') : ''; } catch (e) { return ''; } };
  const reduced = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ---------- заглушка, пока нет src/packs/zg_cars.js ---------- */
  const STUB = (() => {
    const CARS = [
      { id: 'zg_stub_hatch', name: 'Пробник Хэтч', cls: 'Городской', base: 1200, rar: 'c', exhaust: [14, 88], wheels: [[62, 86, 14], [180, 86, 14]], col: '#4A90D9', by: 58, roof: [70, 150, 32] },
      { id: 'zg_stub_truck', name: 'Пробник Пикап', cls: 'Внедорожник', base: 3200, rar: 'r', exhaust: [14, 84], wheels: [[58, 83, 17], [184, 83, 17]], col: '#2E9E6A', by: 52, roof: [96, 160, 24] },
      { id: 'zg_stub_sport', name: 'Пробник Спорт', cls: 'Спорткар', base: 7800, rar: 'e', exhaust: [14, 90], wheels: [[60, 87, 13], [186, 87, 13]], col: '#E5383B', by: 66, roof: [84, 156, 44] },
    ];
    const TUNE = {
      paint: [{ id: 'zg_p_red', name: 'Алый', price: 300, color: '#E5383B' }, { id: 'zg_p_blue', name: 'Океан', price: 300, color: '#2F6FE4' }, { id: 'zg_p_black', name: 'Ночь', price: 450, color: '#23262E' }, { id: 'zg_p_gold', name: 'Золото', price: 1200, color: '#E0B23C' }],
      tint: [{ id: 'zg_t_light', name: 'Лёгкая', price: 150, op: 0.55 }, { id: 'zg_t_dark', name: 'Тёмная', price: 300, op: 0.9 }],
      rims: [{ id: 'zg_r_chrome', name: 'Хром', price: 400, color: '#E3E8EF' }, { id: 'zg_r_gold', name: 'Золотые', price: 900, color: '#E0B23C' }],
      spoiler: [{ id: 'zg_s_lip', name: 'Губа', price: 250 }, { id: 'zg_s_wing', name: 'Антикрыло', price: 700 }],
      kit: [{ id: 'zg_k_sport', name: 'Спорт-обвес', price: 800 }],
      neon: [{ id: 'zg_n_blue', name: 'Синий', price: 500, color: '#3AA0FF' }, { id: 'zg_n_pink', name: 'Розовый', price: 650, color: '#FF4FD8' }],
    };
    function carSVG(id, tune) {
      const c = CARS.find(x => x.id === id) || CARS[0]; tune = tune || {};
      const f = k => TUNE[k].find(p => p.id === tune[k]) || null;
      const paint = (f('paint') || {}).color || c.col, tint = f('tint'), rim = (f('rims') || {}).color || '#9AA0AE', neon = f('neon');
      const by = c.by, rl = c.roof[0], rr = c.roof[1], ry = c.roof[2];
      const body = `M12 92 L12 ${by + 10} Q12 ${by} 26 ${by - 2} L${rl - 14} ${by - 2} Q${rl} ${ry} ${rl + 14} ${ry} L${rr - 6} ${ry} Q${rr + 8} ${ry} ${rr + 24} ${by - 2} L216 ${by + 2} Q230 ${by + 4} 230 ${by + 18} L230 92 Z`;
      const glass = `M${rl + 6} ${by - 5} Q${rl + 10} ${ry + 5} ${rl + 18} ${ry + 5} L${rr - 6} ${ry + 5} Q${rr + 4} ${ry + 5} ${rr + 16} ${by - 5} Z`;
      const sp = f('spoiler');
      const spoiler = !sp ? '' : sp.id === 'zg_s_wing'
        ? `<path d="M20 ${by - 2} L22 ${by - 16} M34 ${by - 2} L32 ${by - 16}" stroke="#23262E" stroke-width="3"/><rect x="8" y="${by - 21}" width="36" height="6" rx="3" fill="#23262E"/>`
        : `<path d="M12 ${by + 1} L36 ${by - 3} L36 ${by + 1} Z" fill="#23262E"/>`;
      const kit = f('kit') ? `<rect x="40" y="88" width="160" height="7" rx="3.5" fill="#23262E"/><path d="M206 94 L234 94 L230 88 L210 88 Z" fill="#23262E"/>` : '';
      return `<svg viewBox="0 0 240 110" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">`
        + (neon ? `<ellipse class="car-neon" cx="120" cy="99" rx="104" ry="6" fill="${neon.color}" opacity=".75"/>` : '')
        + `<ellipse cx="120" cy="101" rx="108" ry="5" fill="#000" opacity=".18"/>`
        + `<g class="car-body"><path d="${body}" fill="${paint}"/><path d="${glass}" class="car-glass" fill="${tint ? '#1C2430' : '#BFE3FF'}" opacity="${tint ? tint.op : 0.9}"/>`
        + `<path d="M${(rl + rr) / 2 + 6} ${ry + 5} L${(rl + rr) / 2 + 6} ${by - 5}" stroke="${paint}" stroke-width="4"/>`
        + `<ellipse cx="224" cy="${by + 12}" rx="5" ry="4" fill="#FFF3B0"/><rect x="12" y="${by + 6}" width="6" height="9" rx="2" fill="#FF5A4E"/>${spoiler}${kit}</g>`
        + c.wheels.map(([x, y, r]) => `<g class="car-wheel"><circle cx="${x}" cy="${y}" r="${r}" fill="#1E2026"/><circle cx="${x}" cy="${y}" r="${r * 0.58}" fill="${rim}"/>`
          + [0, 72, 144, 216, 288].map(a => { const t = a * Math.PI / 180; return `<path d="M${x} ${y} L${(x + Math.cos(t) * r * 0.56).toFixed(1)} ${(y + Math.sin(t) * r * 0.56).toFixed(1)}" stroke="#5A5F6B" stroke-width="2"/>`; }).join('')
          + `<circle cx="${x}" cy="${y}" r="${r * 0.16}" fill="#5A5F6B"/></g>`).join('')
        + `</svg>`;
    }
    return { CARS, TUNE, carSVG, stub: true };
  })();
  const GA = () => {
    const g = window.GARAGE;
    return g && Array.isArray(g.CARS) && g.CARS.length && typeof g.carSVG === 'function' ? g : STUB;
  };
  const carById = id => GA().CARS.find(c => c.id === id) || null;
  const tuneList = k => ((GA().TUNE || {})[k] || []);
  const partById = (k, id) => tuneList(k).find(p => p.id === id) || null;
  const carSVG = (id, tune, o) => { try { return GA().carSVG(id, tune || {}, o || {}) || ''; } catch (e) { return ''; } };
  const partColor = p => p && (p.color || p.c || p.hex || p.col || p.glow) || '';

  /* ---------- состояние (лениво) ---------- */
  function st() {
    let g = S.ext.garage;
    if (!g || typeof g !== 'object' || Array.isArray(g)) g = S.ext.garage = {};
    if (!Array.isArray(g.cars)) g.cars = [];
    if (!Array.isArray(g.parts)) g.parts = [];
    g.cars = g.cars.filter(c => c && typeof c === 'object' && typeof c.id === 'string');
    for (const c of g.cars) { if (!c.u) c.u = uid(); if (!c.tune || typeof c.tune !== 'object') c.tune = {}; }
    if (g.sel && !g.cars.some(c => c.u === g.sel)) g.sel = null;
    if (typeof g.last !== 'number') g.last = -1;
    return g;
  }
  const myCars = () => st().cars.filter(c => carById(c.id));
  const selCar = () => { const g = st(); const c = g.sel && g.cars.find(x => x.u === g.sel); return c && carById(c.id) ? c : null; };
  const hasPart = (k, id) => st().parts.includes(k + ':' + id);
  /* машина участка из build.js прячется, когда на сцене машина из гаража */
  window.ZG_HAS_CAR = () => { try { return !!(pro() && selCar()); } catch (e) { return false; } };

  /* ---------- время ---------- */
  const winNow = () => Math.floor(Date.now() / WIN) + (NO_TIMEOUT ? (st().k || 0) * 7919 : 0);
  const leftMs = () => (Math.floor(Date.now() / WIN) + 1) * WIN - Date.now();
  const hmm = ms => { const m = Math.max(0, Math.ceil(ms / 60000)); return Math.floor(m / 60) + ':' + pad2(m % 60); };
  const done = () => !NO_TIMEOUT && st().last === winNow();

  /* ---------- суммы ---------- */
  const stepOf = v => v >= 50000 ? 500 : v >= 10000 ? 100 : v >= 2000 ? 50 : v >= 500 ? 10 : 5;
  const niceUp = v => { const s = stepOf(v); return Math.ceil(v / s) * s; };
  const nextAmt = (cur, p) => { let a = niceUp(cur * (1 + p)); if (a <= cur) a = cur + stepOf(cur); return a; };

  /* ---------- лот окна ---------- */
  function lot(w) {
    const R = seedRand('auction' + w);
    const cars = GA().CARS;
    const tot = cars.reduce((a, c) => a + (RAR_W[c.rar] || 10), 0);
    let x = R() * tot, car = cars[cars.length - 1];
    for (const c of cars) { x -= RAR_W[c.rar] || 10; if (x < 0) { car = c; break; } }
    const m = R(), mood = m < 0.25 ? 'cheap' : m < 0.75 ? 'normal' : 'war';
    const rg = { cheap: [0.5, 0.85], normal: [0.85, 1.25], war: [1.3, 2.5] }[mood];
    const team = (S.team || []);
    let pool = CHAR_LIST.map(c => c.id).filter(id => !team.includes(id));
    if (pool.length < 3) pool = CHAR_LIST.map(c => c.id).filter(id => id !== team[0]);
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); const t = pool[i]; pool[i] = pool[j]; pool[j] = t; }
    const n = Math.min(pool.length, 3 + Math.floor(R() * 3));
    const bots = pool.slice(0, n).map(id => ({ id, cap: Math.round(car.base * (rg[0] + R() * (rg[1] - rg[0]))), out: false }));
    const start = niceUp(car.base * (0.25 + R() * 0.1));
    return { w, car, mood, bots, start };
  }

  /* ---------- характеры ботов (идеи из coach.js) ---------- */
  const TONE_OF = {
    cheer: 'loud', coach: 'loud', bully: 'loud', pirate: 'loud',
    ironic: 'sly', space: 'sly', robot: 'sly', nerd: 'sly',
    royal: 'posh', drama: 'posh',
    care: 'soft', shy: 'soft', sleepy: 'soft', sage: 'soft',
  };
  const CAST = {
    mochi: 'care', cat: 'ironic', bunny: 'cheer', frog: 'cheer', panda: 'sleepy', fox: 'ironic', penguin: 'royal', capy: 'sage', robot: 'robot', dragon: 'coach',
    bear: 'care', axolotl: 'cheer', alien: 'space', dino: 'coach', ogre: 'bully', unicorn: 'drama',
    c1_chick: 'nerd', c1_hamster: 'care', c1_mouse: 'shy', c1_duckling: 'shy', c1_piglet: 'cheer', c1_sheep: 'sleepy', c1_hedgehog: 'nerd', c1_cow: 'nerd', c1_owl: 'nerd',
    c1_koala: 'sleepy', c1_fawn: 'shy', c1_monkey: 'bully', c1_raccoon: 'bully', c1_elephant: 'sage', c1_giraffe: 'royal', c1_redpanda: 'sleepy', c1_tiger: 'coach', c1_lion: 'royal',
    c2_snowman: 'sage', c2_shroom: 'shy', c2_cactus: 'ironic', c2_ghost: 'drama', c2_slime: 'space', c2_pumpkin: 'drama', c2_zombie: 'sleepy', c2_yeti: 'bully', c2_jelly: 'space',
    c2_vamp: 'drama', c2_imp: 'ironic', c2_fairy: 'cheer', c2_turtle: 'sage', c2_gnome: 'coach', c2_cherub: 'drama', c2_golem: 'sage', c2_cybercat: 'robot', c2_phoenix: 'coach',
    c3_toast: 'drama', c3_egg: 'sage', c3_potato: 'sleepy', c3_strawberry: 'shy', c3_snail: 'sage', c3_donut: 'care', c3_ladybug: 'nerd', c3_cupcake: 'care', c3_bee: 'coach',
    c3_sushi: 'sage', c3_boba: 'cheer', c3_avocado: 'care', c3_parrot: 'pirate', c3_flamingo: 'royal', c3_seal: 'cheer', c3_whale: 'pirate', c3_octopus: 'pirate', c3_shark: 'pirate',
  };
  const TONES = ['loud', 'sly', 'posh', 'soft'];
  const toneOf = id => TONE_OF[CAST[id]] || TONES[Math.floor(seedRand('zg' + id)() * TONES.length)];

  const BANK = {
    bid: {
      all: ['{sum}! Кто больше?', 'Даю {sum}.', '{sum} — и по рукам!', 'Ставлю {sum}.'],
      loud: ['Даю {sum} — и ни монетой меньше!', 'Эта тачка моя с детства! {sum}!', '{sum}! Гоните ключи!', 'Ха! {sum}, и я уже за рулём!', '{sum}! Не спорьте со мной!'],
      sly: ['{sum}. Просто чтобы было интереснее.', 'Ну пусть будет {sum}.', '{sum}. Я всё посчитал.', 'Ставлю {sum}, пока вы думаете.'],
      posh: ['{sum}. Для моей коллекции.', 'Я дам {sum}. Это достойно меня.', '{sum}, и подайте машину к крыльцу.', 'Моему гаражу не хватает именно её. {sum}.'],
      soft: ['Можно… {sum}?', 'Ой, а я дам {sum}.', '{sum}. Я долго копил.', 'Тихонько ставлю {sum}.'],
    },
    snipe: { all: ['Опа! В последнюю секунду — {sum}!', 'Не ждали? {sum}!', 'Хоп! {sum}!', 'Тихо подкрался — {sum}!', 'Рано радуетесь! {sum}!'] },
    tease: {
      all: ['{to}, да ты на велосипеде езди!', '{to}, у тебя же даже прав нет!', 'Эй, {to}, это я первый её увидел!', '{to}, ты её даже не заведёшь!', '{to}, тебе бы самокат, а не машину!', '{to}, а парковать где будешь? В шкафу?', 'Ну ты даёшь, {to}!', '{to}, пожалей кошелёк!'],
      loud: ['{to}, отойди от моей ласточки!', 'Да ладно, {to}, серьёзно?!', '{to}, я эту тачку во сне видел!'],
      sly: ['{to}, смело. Не очень умно, но смело.', 'Интересная стратегия, {to}. Проигрышная.', '{to}, ты точно видел цену на рынке?'],
      posh: ['{to}, как невоспитанно — перебивать.', '{to}, это не по-королевски.', 'Ах, {to}, вам бы что-нибудь попроще.'],
      soft: ['{to}, ну зачем ты так…', 'Ой, {to}, а я так хотел…', '{to}, давай по-честному…'],
    },
    reply: { all: ['Сам на велосипеде езди!', 'Это мы ещё посмотрим!', 'Не мешай торговаться!', 'Сейчас как перебью!', 'Ой, всё!', 'Спорим, она будет моей?', 'А у тебя руль игрушечный!', 'Права у меня есть! Почти.'] },
    me: { all: ['Ого, у тебя монет как у дракона!', 'Ты что, слова за монеты учишь? Ну-ну.', 'Не торопись, это наша тачка!', 'Сначала права получи!', 'Ты же ещё на самокате ездишь!', 'Новичок, а туда же!', 'Смотрите, кто пришёл торговаться!', 'Эй, это нечестно — ты умный!'] },
    out: {
      all: ['Пас. Удачи, гонщики!', 'Всё, сдаюсь. Покатаете потом?', 'Пас! Буду ездить на трамвае.', 'Мне хватит. Пас.'],
      loud: ['Всё, я пас. Но я ещё вернусь!', 'Дорого! Ухожу пешком!'],
      sly: ['Не стоит она того. Пас.', 'Пусть переплачивают другие.'],
      posh: ['Это уже неприлично дорого. Пас.', 'Мой дворецкий не одобрит. Ухожу.'],
      soft: ['Мне не хватает… Пас.', 'Ладно, буду копить дальше.'],
    },
    win: { all: ['Моя! Моя ласточка!', 'Ха! Ключи мне, пожалуйста!', 'Продано! Мне! Ура!', 'Я же говорил — эта тачка моя с детства!', 'Всем спасибо, все свободны. Би-бип!', 'Поеду кататься. Кто со мной? Шучу, никто!'] },
    lost: { all: ['Ладно, твоя. Покатаешь?', 'Поздравляю! Но я запомнил.', 'Эх, увели из-под носа!', 'В следующий раз не уступлю!', 'Красиво сыграно. Обидно, но красиво.'] },
    chat: {
      all: ['А колёса там вообще свои?', 'Чую запах новых шин.', 'Говорят, до сотни за три секунды.', 'Главное — чтобы влезла в гараж.', 'Кто-нибудь видел пробег?', 'Я уже придумал ей имя.', 'А гудок у неё громкий?'],
      war: ['Сегодня я никому не уступлю!', 'Хоть все монеты отдам!', 'Это война, друзья!'],
      cheap: ['Что-то вяло торгуемся.', 'Кто-нибудь вообще её хочет?', 'Тише едешь — дешевле купишь.'],
    },
  };
  function say(kind, id, vars) {
    const b = BANK[kind], t = toneOf(id);
    let pool = b.all || [];
    if (b[t] && Math.random() < 0.6) pool = b[t];
    if (kind === 'chat' && A && b[A.lot.mood] && Math.random() < 0.5) pool = b[A.lot.mood];
    return pick(pool).replace(/\{(\w+)\}/g, (_, k) => vars && vars[k] != null ? vars[k] : '');
  }

  /* ---------- кусочки интерфейса ---------- */
  const svgIc = (d, s) => `<svg class="ic" width="${s || 15}" height="${s || 15}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${d}</svg>`;
  const IC = {
    box: '<path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5Z"/><path d="M3 7.5 12 12l9-4.5M12 12v9"/>',
    car: '<path d="M3.5 16v-3.2L6 8h12l2.5 4.8V16Z"/><path d="M3.5 12.8h17"/><circle cx="7.5" cy="16.5" r="1.6" fill="currentColor"/><circle cx="16.5" cy="16.5" r="1.6" fill="currentColor"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  };
  const rarName = r => (typeof RARITY !== 'undefined' && RARITY[r] ? RARITY[r].name : '');
  const avatar = id => charSVG(id, (S.outfits && S.outfits[id]) || {}, { mood: 'idle' }).replace(/viewBox="[^"]*"/, 'viewBox="46 26 148 148"');
  const carBox = (id, tune, cls) => `<div class="zg-car ${cls || ''}">${carSVG(id, tune)}</div>`;
  function nest(svg, x, y, w, h, cls) {
    const m = /^\s*<svg\b([^>]*)>/.exec(svg); if (!m) return '';
    const vb = /viewBox="([^"]*)"/.exec(m[1]);
    return `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${vb ? vb[1] : '0 0 240 110'}" overflow="visible"${cls ? ` class="${cls}"` : ''}>` + svg.slice(m[0].length);
  }

  /* ---------- машина на сцене ---------- */
  let NUID = 0;
  function neonGlow(tune, cx, cy, rx, ry) {
    const p = partById('neon', tune && tune.neon), col = partColor(p);
    if (!col) return '';
    const id = 'zgn' + (++NUID);
    return `<radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity=".9"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient><ellipse class="zg-neon" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${id})"/>`;
  }
  function stageLayer() {
    if (!S || !pro()) return '';
    const c = selCar(); if (!c) return '';
    const svg = carSVG(c.id, c.tune); if (!svg) return '';
    const w = 104, h = w * 110 / 240, x = 352 - w / 2, y = 201 - h * 100 / 110;
    return `<svg class="zg-layer" viewBox="0 0 400 220" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">`
      + neonGlow(c.tune, 352, 201, 56, 7) + nest(svg, x, y, w, h, 'zg-stage-car') + `</svg>`;
  }

  /* ---------- панели ---------- */
  const PANELS = [];
  function panel(cls) {
    const el = document.createElement('div');
    el.className = 'zg-panel ' + cls;
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
    ($('#app') || document.body).appendChild(el);
    PANELS.push(el);
    return el;
  }
  function closePanel(el, cb) {
    if (!el || el._closing) return;
    el._closing = true; el.classList.add('out');
    const i = PANELS.indexOf(el); if (i >= 0) PANELS.splice(i, 1);
    setTimeout(() => { el.remove(); if (cb) cb(); }, 300);
  }
  const topPanel = () => PANELS[PANELS.length - 1] || null;
  function backPanel() {
    const p = topPanel(); if (!p) return false;
    if (p === (A && A.el)) auctionExit(); else garageClose();
    return true;
  }
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || $('#sheets .scrim') || !topPanel()) return;
    e.stopImmediatePropagation(); backPanel();
  });
  window.addEventListener('popstate', e => {
    if ($('#sheets .scrim') || !topPanel()) return;
    e.stopImmediatePropagation(); backPanel();
    try { history.pushState({ studiare: 1 }, ''); } catch (x) { /* нет истории */ }
  });
  const rerenderHome = () => { if (typeof T !== 'undefined' && T.on) return; if (!PANELS.length && !$('#sheets .scrim')) render(); };

  /* =====================================================================
     Аукцион
     ===================================================================== */
  let A = null;

  function openAuction(force) {
    if (A || !pro()) return;
    if (!force && done()) { toast(`${svgIc(IC.clock, 18)}<span>Следующий контейнер через ${hmm(leftMs())}</span>`); return; }
    const L = lot(winNow());
    A = { lot: L, el: panel('zg-auc'), phase: 'pre', cur: L.start, leader: null, endAt: 0, passed: false, tm: new Set(), bidT: 0, loop: 0, lastSec: -1, warned: false, force: !!force };
    A.ava = {}; for (const b of L.bots) A.ava[b.id] = avatar(b.id);
    A.ava.me = avatar(S.team[0]);
    renderAuction();
    Snd.play('tap');
  }
  const later = (fn, ms) => { if (!A) return 0; const me = A; const t = setTimeout(() => { me.tm.delete(t); if (A === me) fn(); }, ms); A.tm.add(t); return t; };
  const botBy = id => A.lot.bots.find(b => b.id === id);
  const whoName = id => id === 'me' ? 'Ты' : charName(id);

  function lotCard() {
    const c = A.lot.car;
    return `<div class="zg-lot card" id="zg-lot">${carBox(c.id, {}, 'zg-lot-car')}<div class="zg-lot-i">
<span class="mini-h">${svgIc(IC.box, 14)}Контейнер</span><b class="zg-lot-name">${esc(c.name)}</b>
<span class="zg-lot-tags">${c.cls ? `<span class="zg-cls">${esc(c.cls)}</span>` : ''}${rarName(c.rar) ? `<span class="rar-tag ${c.rar}">${rarName(c.rar)}</span>` : ''}</span>
<span class="zg-lot-mk">Рынок: ${COIN}<b class="num">${nf(c.base)}</b></span></div></div>`;
  }

  function renderAuction() {
    const L = A.lot, el = A.el;
    const head = `<header class="zg-head"><button class="zg-x" data-act="zg-auc-exit" aria-label="Закрыть">${svgIc(IC.x, 18)}</button><h2 class="zg-title">Аукцион</h2>${coinPill()}</header>`;
    if (A.phase === 'pre') {
      el.innerHTML = `${head}<div class="zg-auc-scroll">${lotCard()}
<div class="card zg-pre"><p class="zg-pre-t">Стартовая ставка ${COIN}<b class="num">${nf(L.start)}</b>. Торги идут по ${TURN / 1000} секунд — каждая ставка заводит таймер заново. Кто последний — тот и забирает контейнер.</p>
<div class="zg-rivals"><span class="mini-h">Соперники</span><div class="zg-rv">${L.bots.map(b => `<span class="zg-rv-i"><span class="zg-ava">${A.ava[b.id]}</span><span>${esc(charName(b.id))}</span></span>`).join('')}</div></div>
<p class="sub">У тебя ${COIN}<b class="num">${nf(S.coins)}</b>. Решай сам, сколько она стоит. Участвовать можно один раз за контейнер.</p></div></div>
<div class="zg-ctrl"><button class="btn btn-primary btn-lg btn-block" data-act="zg-auc-start">Начать торги</button><button class="btn btn-soft btn-block" data-act="zg-auc-exit">Не сейчас</button></div>`;
      return;
    }
    el.innerHTML = `${head}<div class="zg-top" id="zg-top">${lotCard()}</div>
<div class="zg-stat card" id="zg-stat"></div>
<div class="zg-feed" id="zg-feed" role="log" aria-live="polite"></div>
<div class="zg-ctrl" id="zg-ctrl"></div>`;
    updAuction();
  }

  function bidOpts() {
    return [0.05, 0.1, 0.25].map(p => ({ p, amt: nextAmt(A.cur, p) }));
  }
  function updAuction() {
    if (!A || A.phase === 'pre') return;
    const stat = $('#zg-stat', A.el), ctrl = $('#zg-ctrl', A.el);
    const lead = A.leader;
    if (stat) {
      const left = Math.max(0, A.endAt - Date.now());
      stat.innerHTML = `<div class="zg-bid"><span class="zg-bid-l">${lead ? 'Ставка' : 'Старт'}</span><b class="zg-bid-v num">${COIN}${nf(A.cur)}</b></div>
<div class="zg-lead">${lead ? `<span class="zg-ava sm">${A.ava[lead]}</span><span class="zg-lead-n${lead === 'me' ? ' me' : ''}">${esc(lead === 'me' ? 'Ты лидируешь' : charName(lead))}</span>` : '<span class="zg-lead-n">Ставок пока нет</span>'}</div>
<div class="zg-timer${left <= 3000 ? ' hot' : ''}"><i id="zg-tbar" style="transform:scaleX(${A.phase === 'live' ? left / dur() : 0})"></i><span id="zg-tsec" class="num">${A.phase === 'live' ? Math.ceil(left / 1000) : 0}</span></div>`;
    }
    if (ctrl && A.phase === 'live') {
      if (A.passed) { ctrl.innerHTML = `<p class="zg-note">Ты вышел из торгов. Смотрим, кто заберёт…</p>`; return; }
      ctrl.innerHTML = `<div class="zg-bids">${bidOpts().map(o => {
        const dis = lead === 'me' || o.amt > S.coins;
        return `<button class="btn zg-bb${o.p === 0.25 ? ' big' : ''}" data-act="zg-bid" data-p="${o.p}"${dis ? ' disabled' : ''}><span>+${Math.round(o.p * 100)}%</span><small class="num">${nf(o.amt)}</small></button>`;
      }).join('')}</div><button class="btn btn-soft btn-block zg-pass" data-act="zg-pass"${lead === 'me' ? ' disabled' : ''}>${lead === 'me' ? 'Ты лидер — жди' : 'Пас'}</button>`;
    }
  }
  const dur = () => (A && A.passed ? 3000 : TURN);

  function addMsg(who, text, o) {
    o = o || {};
    const feed = A && $('#zg-feed', A.el); if (!feed) return;
    const d = document.createElement('div');
    if (who === 'sys') { d.className = 'zg-msg sys'; d.innerHTML = `<span>${text}</span>`; }
    else {
      d.className = 'zg-msg' + (who === 'me' ? ' me' : '') + (o.snipe ? ' snipe' : '');
      d.innerHTML = `<span class="zg-ava">${A.ava[who] || ''}</span><div class="zg-bub"><b class="zg-who">${esc(whoName(who))}</b><span class="zg-txt">${esc(text)}</span>${o.amt ? `<span class="zg-amt">${COIN}<b class="num">${nf(o.amt)}</b></span>` : ''}</div>`;
    }
    feed.appendChild(d);
    feed.scrollTo({ top: feed.scrollHeight, behavior: reduced() ? 'auto' : 'smooth' });
  }

  function startAuction() {
    if (!A || A.phase !== 'pre') return;
    const g = st(); g.last = winNow(); if (NO_TIMEOUT) g.k = (g.k || 0) + 1; mark('p');
    A.phase = 'live';
    renderAuction();
    addMsg('sys', `Торги открыты · старт ${nf(A.cur)}`);
    A.endAt = Date.now() + TURN;
    A.loop = setInterval(tick, 100);
    later(() => { const b = pick(A.lot.bots); addMsg(b.id, say('chat', b.id)); }, 500 + Math.random() * 900);
    planBots(true);
    rerenderHome();
  }

  function tick() {
    if (!A || A.phase !== 'live') return;
    const left = A.endAt - Date.now();
    const bar = $('#zg-tbar', A.el), sec = $('#zg-tsec', A.el), tm = bar && bar.parentNode;
    if (bar) bar.style.transform = `scaleX(${clamp(left / dur(), 0, 1)})`;
    const s = Math.max(0, Math.ceil(left / 1000));
    if (sec) sec.textContent = s;
    if (tm) tm.classList.toggle('hot', left <= 3000);
    if (s !== A.lastSec) { A.lastSec = s; if (left <= 3000 && left > 0) Snd.play('tick'); }
    if (left <= 2600 && !A.warned && A.leader) { A.warned = true; addMsg('sys', 'Раз… два…'); }
    if (left <= 0) finish();
  }

  function planBots(first) {
    if (!A || A.phase !== 'live') return;
    if (A.bidT) { clearTimeout(A.bidT); A.tm.delete(A.bidT); A.bidT = 0; }
    const min = A.leader ? nextAmt(A.cur, 0.05) : A.cur;
    let gap = 0;
    for (const b of A.lot.bots) {
      if (!b.out && b.cap < min && A.leader !== b.id) {
        b.out = true; gap += 700 + Math.random() * 900;
        later(() => addMsg(b.id, say('out', b.id)), gap);
      }
    }
    const can = A.lot.bots.filter(b => !b.out && b.id !== A.leader && b.cap >= min);
    if (!can.length) return;
    const b = pick(can);
    const left = A.endAt - Date.now(), k = A.passed ? 0.45 : 1;
    let delay, snipe = false;
    if (!first && left > 2500 && Math.random() < 0.18) { snipe = true; delay = left - (250 + Math.random() * 550); }
    else delay = (600 + Math.random() * 2400) * k;
    if (delay > left - 200) { delay = Math.max(100, left - 300 - Math.random() * 300); snipe = true; }
    A.bidT = later(() => { A.bidT = 0; botBid(b, snipe); }, delay);
  }

  function botBid(b, snipe) {
    if (!A || A.phase !== 'live' || b.out || A.leader === b.id) return planBots();
    const r = Math.random(), war = A.lot.mood === 'war';
    const p = r < (war ? 0.35 : 0.55) ? 0.05 : r < (war ? 0.75 : 0.9) ? 0.1 : 0.25;
    let amt = A.leader ? nextAmt(A.cur, p) : (p === 0.05 ? A.cur : nextAmt(A.cur, p - 0.05));
    if (amt > b.cap) amt = A.leader ? nextAmt(A.cur, 0.05) : A.cur;
    if (amt > b.cap) return planBots();
    bid(b.id, amt, snipe);
  }

  function bid(who, amt, snipe) {
    const prev = A.leader;
    A.cur = amt; A.leader = who; A.endAt = Date.now() + dur(); A.warned = false; A.lastSec = -1;
    if (who === 'me') {
      addMsg('me', pick(['Ставлю!', 'Моя ставка.', 'Беру!', 'Поднимаю!']), { amt });
      Snd.play('coin'); vib(10);
      const bots = A.lot.bots.filter(b => !b.out);
      if (bots.length && Math.random() < 0.75) { const t = pick(bots); later(() => addMsg(t.id, say('me', t.id)), 450 + Math.random() * 800); }
    } else {
      const txt = snipe ? say('snipe', who, { sum: nf(amt) }) : prev && prev !== who && Math.random() < 0.45 ? say('tease', who, { to: whoName(prev) === 'Ты' ? 'новичок' : whoName(prev) }) : say('bid', who, { sum: nf(amt) });
      addMsg(who, txt, { amt, snipe });
      Snd.play(snipe ? 'hit' : 'tap');
      if (prev === 'me') vib(18);
      /* перебранка: задетый отвечает, иногда встревает третий */
      if (prev && prev !== 'me' && prev !== who && Math.random() < 0.4) later(() => { const p = botBy(prev); if (p) addMsg(prev, say('reply', prev)); }, 700 + Math.random() * 900);
      else if (Math.random() < 0.25) { const o = A.lot.bots.filter(b => !b.out && b.id !== who); if (o.length) { const t = pick(o); later(() => addMsg(t.id, Math.random() < 0.5 ? say('tease', t.id, { to: whoName(who) }) : say('chat', t.id)), 900 + Math.random() * 1200); } }
    }
    updAuction();
    planBots();
  }

  function playerBid(p) {
    if (!A || A.phase !== 'live' || A.passed || A.leader === 'me') return;
    const amt = nextAmt(A.cur, p);
    if (amt > S.coins) { toast(`${COIN}<span>Не хватает ${nf(amt - S.coins)} ${plural(amt - S.coins, 'монеты', 'монет', 'монет')}</span>`); return; }
    bid('me', amt);
  }
  function playerPass() {
    if (!A || A.phase !== 'live' || A.passed || A.leader === 'me') return;
    A.passed = true;
    addMsg('me', 'Пас. Удачи!');
    Snd.play('tap');
    A.endAt = Math.min(A.endAt, Date.now() + dur());
    updAuction(); planBots();
  }

  function stopAuctionTimers() {
    if (!A) return;
    clearInterval(A.loop); A.loop = 0;
    for (const t of A.tm) clearTimeout(t);
    A.tm.clear(); A.bidT = 0;
  }

  function finish() {
    if (!A || A.phase !== 'live') return;
    stopAuctionTimers();
    A.phase = 'done';
    const L = A.lot, c = L.car, lead = A.leader, ctrl = $('#zg-ctrl', A.el);
    updAuction();
    if (lead === 'me' && S.coins >= A.cur) {
      addMsg('sys', `Продано! Тебе за ${nf(A.cur)}`);
      addCoins(-A.cur);
      const g = st(), u = uid();
      g.cars.push({ u, id: c.id, tune: {}, paid: A.cur, at: Date.now() });
      if (!g.sel) g.sel = u;
      mark('p');
      const losers = L.bots.slice().sort(() => Math.random() - 0.5).slice(0, 2);
      losers.forEach((b, i) => later2(() => addMsg(b.id, say('lost', b.id)), 900 + i * 1100));
      openContainer(c);
      const diff = c.base - A.cur;
      if (ctrl) ctrl.innerHTML = `<div class="zg-res win"><b>Тачка твоя!</b><span>${diff >= 0 ? `Рынок ${nf(c.base)} — выгода ${COIN}<b class="num">${nf(diff)}</b>` : `Переплата ${COIN}<b class="num">${nf(-diff)}</b> — зато какая машина!`}</span></div>
<div class="zg-row2"><button class="btn btn-primary" data-act="zg-auc-garage">В гараж</button><button class="btn btn-soft" data-act="zg-auc-exit">Закрыть</button></div>`;
    } else if (lead && lead !== 'me') {
      addMsg('sys', `Продано! ${esc(charName(lead))} — за ${nf(A.cur)}`);
      later2(() => addMsg(lead, say('win', lead)), 500);
      Snd.play('lose'); vib([30, 50, 30]);
      if (ctrl) ctrl.innerHTML = `<div class="zg-res"><b>Контейнер забрал ${esc(charName(lead))}</b><span>за ${COIN}<b class="num">${nf(A.cur)}</b> · рынок ${nf(c.base)}</span><span class="zg-next">${svgIc(IC.clock, 14)}Следующий контейнер через ${hmm(leftMs())}</span></div><button class="btn btn-soft btn-block" data-act="zg-auc-exit">Закрыть</button>`;
    } else {
      addMsg('sys', 'Никто не дал цену. Контейнер уплыл обратно.');
      Snd.play('lose');
      if (ctrl) ctrl.innerHTML = `<div class="zg-res"><b>Торги не состоялись</b><span class="zg-next">${svgIc(IC.clock, 14)}Следующий контейнер через ${hmm(leftMs())}</span></div><button class="btn btn-soft btn-block" data-act="zg-auc-exit">Закрыть</button>`;
    }
  }
  /* таймеры после конца торгов (не сбрасываются stopAuctionTimers) */
  const later2 = (fn, ms) => { const me = A; setTimeout(() => { if (A === me) fn(); }, ms); };

  function openContainer(c) {
    const top = $('#zg-top', A.el); if (!top) return;
    top.innerHTML = `<div class="zg-cont" id="zg-cont"><div class="zg-cont-in">${carBox(c.id, {}, 'zg-out-car')}</div><span class="zg-door l"></span><span class="zg-door r"></span></div>`;
    const box = $('#zg-cont', A.el);
    Snd.play('drum');
    setTimeout(() => { if (box) box.classList.add('open'); Snd.play('win'); vib([15, 40, 25]); }, reduced() ? 0 : 900);
    setTimeout(() => {
      celebrate({ rar: c.rar || 'c', name: c.name, art: `<div class="zg-cel">${carSVG(c.id, {})}</div>`, label: 'Из контейнера' });
      if (box) { const r = box.getBoundingClientRect(); FX.burst(r.left + r.width / 2, r.top + r.height * 0.7, 18, 'smoke'); }
    }, reduced() ? 300 : 2300);
  }

  function auctionExit() {
    if (!A) return;
    if (A.phase === 'live' && !A.passed && !$('#sheets .scrim')) {
      confirmSheet('Уйти с торгов?', 'Участие в этом контейнере уже засчитано — вернуться не получится.', 'Уйти', () => { if (A && A.phase === 'live') { A.passed = true; closeAuction(); } }, true);
      return;
    }
    closeAuction();
  }
  function closeAuction(cb) {
    if (!A) return;
    stopAuctionTimers();
    const el = A.el; A = null;
    closePanel(el, () => { if (cb) cb(); else rerenderHome(); });
  }

  /* =====================================================================
     Гараж
     ===================================================================== */
  const GV = { el: null, view: null, cat: 'paint', prev: null, pend: null };

  function openGarage() {
    if (GV.el || !pro()) return;
    GV.el = panel('zg-gar');
    const c = selCar() || myCars()[0];
    GV.view = c ? c.u : null; GV.prev = null; GV.pend = null;
    renderGarage();
    Snd.play('tap');
  }
  function garageClose() {
    if (!GV.el) return;
    engStop(true);
    const el = GV.el; GV.el = null;
    closePanel(el, rerenderHome);
  }
  const viewCar = () => { const cs = myCars(); return cs.find(c => c.u === GV.view) || cs[0] || null; };

  function renderGarage() {
    if (!GV.el) return;
    engStop(true);
    const cars = myCars(), c = viewCar(), g = st();
    if (c) GV.view = c.u;
    const head = `<header class="zg-head"><button class="zg-x" data-act="zg-gar-close" aria-label="Закрыть">${svgIc(IC.x, 18)}</button><h2 class="zg-title">Гараж</h2>${coinPill()}</header>`;
    if (!c) {
      GV.el.innerHTML = `${head}<div class="card zg-empty"><div class="zg-cont sm"><div class="zg-cont-in"></div><span class="zg-door l"></span><span class="zg-door r"></span></div>
<h3 class="zg-h3">Пока пусто</h3><p class="sheet-text">Раз в 2 часа в порт приходит контейнер с машиной. Перебей всех на торгах — и тачка твоя.</p>
${done() ? `<p class="zg-next">${svgIc(IC.clock, 14)}Следующий контейнер через ${hmm(leftMs())}</p>` : `<button class="btn btn-primary btn-lg btn-block" data-act="auction">К контейнеру</button>`}</div>${extra()}`;
      return;
    }
    const car = carById(c.id), tune = GV.prev || c.tune, onStage = g.sel === c.u;
    GV.el.innerHTML = `${head}
<div class="zg-show card"><div class="zg-floor"></div>
<div class="zg-showcar" id="zg-showcar"><svg class="zg-glow" viewBox="0 0 240 30" aria-hidden="true">${neonGlow(tune, 120, 12, 112, 10)}</svg>${carBox(c.id, tune, 'zg-big')}</div>
<div class="zg-show-i"><b class="zg-show-n">${esc(car.name)}</b><span class="zg-lot-tags">${car.cls ? `<span class="zg-cls">${esc(car.cls)}</span>` : ''}${rarName(car.rar) ? `<span class="rar-tag ${car.rar}">${rarName(car.rar)}</span>` : ''}${onStage ? '<span class="zg-on">На участке</span>' : ''}</span></div>
<button class="zg-pedal" id="zg-pedal" aria-label="Педаль газа: держи"><span class="zg-pedal-pad"></span><span class="zg-pedal-t">Газ</span></button>
<p class="zg-hint">Держи педаль — мотор заревёт</p></div>
<div class="zg-row2"><button class="btn ${onStage ? 'btn-soft' : 'btn-primary'}" data-act="zg-sel">${onStage ? 'Убрать с участка' : 'На участок'}</button><button class="btn btn-danger" data-act="zg-sell">Продать · ${nf(sellPrice(car))}</button></div>
<section class="zg-tune"><h3 class="h2">Тюнинг</h3>
<div class="zg-tabs" role="tablist">${CATS.map(([k, n]) => `<button role="tab" aria-selected="${GV.cat === k}" data-act="zg-cat" data-id="${k}">${n}</button>`).join('')}</div>
<div class="zg-opts" id="zg-opts">${optsHTML(c)}</div>
<div id="zg-buybar">${buyBar()}</div></section>
${cars.length ? `<section><h3 class="h2">Мои машины · ${cars.length}</h3><div class="zg-list">${cars.map(x => { const k = carById(x.id); return `<button class="zg-li${x.u === c.u ? ' on' : ''}" data-act="zg-view" data-id="${x.u}">${carBox(x.id, x.tune, 'zg-li-car')}<span class="zg-li-n">${esc(k.name)}</span><span class="zg-li-s">${g.sel === x.u ? 'на участке' : esc(k.cls || '')}</span></button>`; }).join('')}</div></section>` : ''}
${done() ? `<p class="zg-next center">${svgIc(IC.clock, 14)}Следующий контейнер через ${hmm(leftMs())}</p>` : `<button class="btn btn-tint btn-block" data-act="auction">${svgIc(IC.box, 16)}Прибыл контейнер — на торги</button>`}
${extra()}`;
    bindPedal();
  }
  const sellPrice = car => Math.round(car.base * 0.6);

  function optsHTML(c) {
    const k = GV.cat, tune = GV.prev || c.tune, list = tuneList(k);
    const opt = (p) => {
      const id = p ? p.id : '', on = (tune[k] || '') === id, own = !p || hasPart(k, p.id), eq = (c.tune[k] || '') === id;
      const t = Object.assign({}, tune, { [k]: p ? p.id : null });
      const col = partColor(p);
      return `<button class="zg-opt${on ? ' on' : ''}" data-act="zg-part" data-id="${esc(id)}" aria-pressed="${on}">${carBox(c.id, t, 'zg-opt-car')}${col ? `<i class="zg-sw" style="background:${esc(col)}"></i>` : ''}
<span class="zg-opt-n">${p ? esc(p.name) : 'Стандарт'}</span><span class="zg-opt-p${own ? ' own' : ''}">${eq ? 'Стоит' : own ? 'Есть' : `${COIN}${nf(p.price)}`}</span></button>`;
    };
    if (!list.length) return '<p class="sub">Деталей пока нет</p>';
    return opt(null) + list.map(opt).join('');
  }
  function buyBar() {
    const p = GV.pend; if (!p) return '';
    const can = S.coins >= p.price;
    return `<div class="zg-buy card"><span class="zg-buy-t">«${esc(p.name)}» — пока примерка</span><div class="zg-row2"><button class="btn ${can ? 'btn-primary' : 'btn-soft'}" data-act="zg-buy" id="zg-buy-btn">${can ? `Купить · ${COIN}${nf(p.price)}` : `Не хватает ${nf(p.price - S.coins)}`}</button><button class="btn btn-soft" data-act="zg-unprev">Вернуть как было</button></div></div>`;
  }
  function refreshTune() {
    const c = viewCar(); if (!c || !GV.el) return;
    const tune = GV.prev || c.tune;
    const sc = $('#zg-showcar', GV.el);
    if (sc) sc.innerHTML = `<svg class="zg-glow" viewBox="0 0 240 30" aria-hidden="true">${neonGlow(tune, 120, 12, 112, 10)}</svg>${carBox(c.id, tune, 'zg-big')}`;
    const o = $('#zg-opts', GV.el); if (o) o.innerHTML = optsHTML(c);
    const b = $('#zg-buybar', GV.el); if (b) b.innerHTML = buyBar();
    $$('.zg-tabs button', GV.el).forEach(x => x.setAttribute('aria-selected', String(x.dataset.id === GV.cat)));
    const li = $('.zg-li.on .zg-car', GV.el); if (li) li.innerHTML = carSVG(c.id, c.tune);
  }

  function pickPart(id) {
    const c = viewCar(); if (!c) return;
    const k = GV.cat, p = id ? partById(k, id) : null;
    if (id && !p) return;
    Snd.play('tap');
    if (!p || hasPart(k, p.id)) {
      c.tune[k] = p ? p.id : null; mark('p');
      GV.prev = null; GV.pend = null;
    } else {
      GV.prev = Object.assign({}, c.tune, { [k]: p.id }); GV.pend = Object.assign({ cat: k }, p);
    }
    refreshTune();
  }
  function buyPart(el) {
    const c = viewCar(), p = GV.pend; if (!c || !p) return;
    if (S.coins < p.price) {
      if (el) { el.classList.remove('zg-no'); void el.offsetWidth; el.classList.add('zg-no'); }
      vib(30); Snd.play('tap');
      toast(`${COIN}<span>Не хватает ${nf(p.price - S.coins)} ${plural(p.price - S.coins, 'монеты', 'монет', 'монет')} — их дают за верные ответы</span>`);
      return;
    }
    addCoins(-p.price);
    st().parts.push(p.cat + ':' + p.id);
    c.tune[p.cat] = p.id;
    GV.prev = null; GV.pend = null;
    mark('p');
    Snd.play('coin'); vib([12, 40, 18]);
    refreshTune();
    const sc = $('#zg-showcar', GV.el);
    if (sc) { const r = sc.getBoundingClientRect(); FX.burst(r.left + r.width / 2, r.top + r.height / 2, 34, 'star'); }
    toast(`${icon('sparkle', 18)}<span>Установлено: <b>${esc(p.name)}</b></span>`);
  }

  /* ---------- педаль газа ---------- */
  const E = { on: false, nodes: null, raf: 0, t0: 0, rpm: 0, lastFx: 0, lastVib: 0, el: null };
  function engSound() {
    if (!S.set.sound) return null;
    Snd.unlock();
    const c = Snd.ctx; if (!c) return null;
    try {
      const t = c.currentTime;
      const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(46, t);
      const o2 = c.createOscillator(); o2.type = 'square'; o2.frequency.setValueAtTime(23, t);
      const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(420, t); lp.Q.value = 5;
      const len = c.sampleRate, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      const nz = c.createBufferSource(); nz.buffer = buf; nz.loop = true;
      const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.setValueAtTime(500, t); bp.Q.value = 0.8;
      const ng = c.createGain(); ng.gain.value = 0.35;
      const o2g = c.createGain(); o2g.gain.value = 0.5;
      const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.15, t + 0.08);
      o.connect(lp); o2.connect(o2g); o2g.connect(lp); lp.connect(g); nz.connect(bp); bp.connect(ng); ng.connect(g); g.connect(c.destination);
      o.frequency.setTargetAtTime(210, t + 0.05, 1.1); o2.frequency.setTargetAtTime(105, t + 0.05, 1.1);
      lp.frequency.setTargetAtTime(2600, t + 0.05, 1.0); bp.frequency.setTargetAtTime(2200, t + 0.05, 1.0);
      g.gain.setTargetAtTime(0.22, t + 0.1, 0.8);
      o.start(t); o2.start(t); nz.start(t);
      return { c, o, o2, lp, bp, g, nz };
    } catch (e) { return null; }
  }
  function engStart(el) {
    if (E.on) return;
    const c = viewCar(); if (!c) return;
    E.on = true; E.t0 = performance.now(); E.el = el;
    E.nodes = engSound();
    const wrap = GV.el && $('#zg-showcar', GV.el);
    if (wrap) wrap.classList.add('rev');
    if (el) el.classList.add('down');
    vib(20);
    if (!E.raf) E.raf = requestAnimationFrame(engLoop);
  }
  function engStop(now) {
    if (E.nodes) {
      const n = E.nodes, t = n.c.currentTime;
      try {
        for (const p of [n.o.frequency, n.o2.frequency, n.lp.frequency, n.bp.frequency, n.g.gain]) p.cancelScheduledValues(t);
        n.o.frequency.setTargetAtTime(40, t, 0.3); n.o2.frequency.setTargetAtTime(20, t, 0.3);
        n.lp.frequency.setTargetAtTime(300, t, 0.3); n.bp.frequency.setTargetAtTime(400, t, 0.3);
        n.g.gain.setTargetAtTime(0.0001, t + (now ? 0 : 0.15), now ? 0.05 : 0.3);
        const end = t + (now ? 0.3 : 1.6); n.o.stop(end); n.o2.stop(end); n.nz.stop(end);
      } catch (e) { /* звук не критичен */ }
      E.nodes = null;
    }
    if (!E.on) return;
    E.on = false;
    if (E.el) E.el.classList.remove('down');
    if (now) { E.rpm = 0; const w = GV.el && $('#zg-showcar', GV.el); if (w) { w.classList.remove('rev'); w.style.removeProperty('--rpm'); } }
  }
  function exhaustPt() {
    const c = viewCar(), car = c && carById(c.id), svg = GV.el && $('#zg-showcar .zg-big svg', GV.el);
    if (!car || !svg) return null;
    const r = svg.getBoundingClientRect(), ex = car.exhaust || [14, 88];
    return [r.left + ex[0] / 240 * r.width, r.top + ex[1] / 110 * r.height];
  }
  function engLoop(ts) {
    E.raf = 0;
    const wrap = GV.el && $('#zg-showcar', GV.el);
    if (E.on) E.rpm = Math.min(1, E.rpm + 0.012 + E.rpm * 0.01); else E.rpm = Math.max(0, E.rpm - 0.03);
    if (wrap) wrap.style.setProperty('--rpm', E.rpm.toFixed(3));
    if (E.on && ts - E.lastFx > 110) {
      E.lastFx = ts;
      const p = exhaustPt();
      if (p) {
        FX.burst(p[0], p[1], 1 + Math.round(E.rpm * 2), 'smoke');
        if (E.rpm > 0.45 && Math.random() < E.rpm * 0.7) FX.burst(p[0], p[1], 2 + Math.round(E.rpm * 4), 'spark');
      }
    }
    if (E.on && ts - E.lastVib > 260) { E.lastVib = ts; vib(8 + Math.round(E.rpm * 10)); }
    if (!E.on && E.rpm <= 0) { if (wrap) wrap.classList.remove('rev'); return; }
    E.raf = requestAnimationFrame(engLoop);
  }
  function bindPedal() {
    const el = GV.el && $('#zg-pedal', GV.el); if (!el) return;
    el.addEventListener('pointerdown', e => { e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (x) { /* без захвата */ } engStart(el); });
    const up = () => engStop(false);
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('lostpointercapture', up);
    el.addEventListener('contextmenu', e => e.preventDefault());
    el.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); engStart(el); } });
    el.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') up(); });
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) engStop(true); });

  function toggleSel() {
    const c = viewCar(); if (!c) return;
    const g = st();
    g.sel = g.sel === c.u ? null : c.u; mark('p');
    Snd.play(g.sel ? 'coin' : 'tap');
    toast(g.sel ? `${svgIc(IC.car, 18)}<span><b>${esc(carById(c.id).name)}</b> теперь стоит на участке</span>` : `<span>Машина уехала в гараж</span>`);
    renderGarage();
  }
  function sellCar() {
    const c = viewCar(); if (!c) return;
    const car = carById(c.id), pr = sellPrice(car);
    confirmSheet(`Продать «${car.name}»?`, `Получишь ${nf(pr)} монет — это 60% рыночной цены. Тюнинг останется в гараже для других машин.`, `Продать за ${nf(pr)}`, () => {
      const g = st();
      g.cars = g.cars.filter(x => x.u !== c.u);
      if (g.sel === c.u) g.sel = null;
      addCoins(pr); mark('p');
      Snd.play('coin'); vib([12, 40, 18]);
      GV.view = null; GV.prev = null; GV.pend = null;
      toast(`${COIN}<span>Продано · <b>+${nf(pr)}</b></span>`);
      renderGarage();
    }, true);
  }

  /* =====================================================================
     Главная: карточка контейнера
     ===================================================================== */
  function homeCard() {
    if (!S || !pro()) return '';
    const n = myCars().length, d = done();
    let L = null; try { L = lot(winNow()); } catch (e) { return ''; }
    const c = L.car;
    return `<div class="card zg-card${d ? ' used' : ''}">
<button class="zg-cm" data-act="${d ? 'garage' : 'auction'}" aria-label="${d ? 'Открыть гараж' : 'Аукцион: прибыл контейнер'}">
<span class="zg-sil">${d ? '<span class="zg-cont sm"><span class="zg-cont-in"></span><span class="zg-door l"></span><span class="zg-door r"></span></span>' : carBox(c.id, {}, 'zg-sil-car')}</span>
<span class="zg-cm-i"><span class="mini-h">${svgIc(IC.box, 14)}Порт</span><span class="zg-big-t">${d ? 'Контейнер разобран' : 'Прибыл контейнер'}</span>
<span class="mini-sub">${d ? `Следующий через <b class="num zg-left">${hmm(leftMs())}</b>` : `${esc(c.cls || 'Машина')} · торги ещё <b class="num zg-left">${hmm(leftMs())}</b>`}</span></span></button>
<div class="zg-card-b">${d ? '' : `<button class="btn btn-sm btn-primary" data-act="auction">Торговаться</button>`}<button class="btn btn-sm btn-tint" data-act="garage">${svgIc(IC.car, 16)}Гараж${n ? ' · ' + n : ''}</button></div></div>`;
  }
  let lastWin = -1;
  setInterval(() => {
    if (!S) return;
    const w = winNow();
    if (lastWin >= 0 && w !== lastWin) { lastWin = w; if (UI.tab === 'home') rerenderHome(); return; }
    lastWin = w;
    const t = hmm(leftMs());
    $$('.zg-left').forEach(x => { if (x.textContent !== t) x.textContent = t; });
  }, 1000);

  /* кнопка в листе «Участок» (build.js) */
  const obuild = ACT.build;
  if (obuild) {
    ACT.build = (...a) => {
      obuild(...a);
      const sh = $('#sheets .scrim:last-child'), lines = sh && $('#zb-lines', sh);
      if (lines && pro()) {
        const n = myCars().length;
        lines.insertAdjacentHTML('afterend', `<button class="card zg-tobuild" data-act="garage"><span class="zg-tb-ic">${svgIc(IC.car, 22)}</span><span class="zg-tb-i"><b>Гараж</b><span>${n ? `${n} ${plural(n, 'машина', 'машины', 'машин')} · тюнинг и педаль газа` : 'Машины из контейнеров с аукциона'}</span></span>${icon('chev', 18)}</button>`);
      }
    };
  }

  /* ---------- подключение ---------- */
  HOOK.stage.push(() => stageLayer());
  HOOK.home.push(homeCard);
  Object.assign(ACT, {
    garage: el => { if (!pro()) return; const s = el && el.closest && el.closest('.scrim'); if (s) closeSheet(s); if (A && A.phase !== 'live') closeAuction(() => openGarage()); else openGarage(); },
    auction: () => { if (!pro()) return; if (GV.el) { const el = GV.el; GV.el = null; engStop(true); closePanel(el); } openAuction(false); },
    'zg-auction': () => ACT.auction(),
    'zg-auc-start': () => startAuction(),
    'zg-auc-exit': () => auctionExit(),
    'zg-auc-garage': () => closeAuction(() => openGarage()),
    'zg-bid': el => playerBid(+el.dataset.p),
    'zg-pass': () => playerPass(),
    'zg-gar-close': () => garageClose(),
    'zg-view': el => { GV.view = el.dataset.id; GV.prev = null; GV.pend = null; Snd.play('tap'); renderGarage(); },
    'zg-cat': el => { GV.cat = el.dataset.id; GV.prev = null; GV.pend = null; Snd.play('tap'); refreshTune(); },
    'zg-part': el => pickPart(el.dataset.id),
    'zg-buy': el => buyPart(el),
    'zg-unprev': () => { GV.prev = null; GV.pend = null; Snd.play('tap'); refreshTune(); },
    'zg-sel': () => toggleSel(),
    'zg-sell': () => sellCar(),
  });
  /* для отладки в консоли: ZG.auction() — открыть аукцион принудительно */
  window.ZG = { auction: () => openAuction(true), garage: () => openGarage(), reset: () => { st().last = -1; mark('p'); rerenderHome(); }, lot: () => lot(winNow()) };

  addCSS(`
.zg-layer { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
.stage:has(.zg-stage-car) > .stage-tag { top: 10px; bottom: auto; }
.zg-neon, .car-neon { animation: zg-neon 1.8s ease-in-out infinite; }
@keyframes zg-neon { 50% { opacity: .35; } }

.zg-car svg { display: block; width: 100%; height: auto; }

/* панели */
.zg-panel { position: fixed; inset: 0; z-index: 45; background: var(--bg); color: var(--fg); display: flex; flex-direction: column; gap: 12px; overflow-x: hidden; overscroll-behavior: contain;
  padding: calc(env(safe-area-inset-top, 0px) + 12px) var(--gr) calc(env(safe-area-inset-bottom, 0px) + 16px) var(--gl); animation: zg-in .42s var(--ease); }
.zg-panel.out { animation: zg-out .3s var(--ease) forwards; pointer-events: none; }
@keyframes zg-in { from { transform: translateY(40px); opacity: 0; } }
@keyframes zg-out { to { transform: translateY(40px); opacity: 0; } }
.zg-gar { overflow-y: auto; -webkit-overflow-scrolling: touch; z-index: 44; }
.zg-panel > * { flex: none; width: 100%; max-width: 560px; margin-left: auto; margin-right: auto; }
.zg-head { display: flex; align-items: center; gap: 10px; }
.zg-title { flex: 1; font: 800 22px/1.2 var(--display); margin: 0; }
.zg-x { width: 36px; height: 36px; border-radius: 18px; display: grid; place-items: center; background: var(--fill); color: var(--fg-2); flex: none; }
.zg-row2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.zg-row2 .btn { padding: 0 10px; font-size: 15px; min-height: 46px; }
.zg-next { display: inline-flex; align-items: center; gap: 5px; color: var(--fg-2); font-size: 14px; justify-content: center; }
.zg-panel .h2 { margin: 6px 0 8px; }

/* лот */
.zg-lot { display: flex; align-items: center; gap: 12px; padding: 10px 12px; }
.zg-lot-car { flex: none; width: 46%; max-width: 220px; }
.zg-lot-i { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px; }
.zg-lot-name { font: 800 18px/1.2 var(--display); overflow-wrap: anywhere; }
.zg-lot-tags { display: flex; flex-wrap: wrap; gap: 5px; align-items: center; }
.zg-lot-tags .rar-tag { font-size: 11.5px; padding: 2px 8px; }
.zg-cls { font-size: 12px; font-weight: 700; color: var(--fg-2); background: var(--fill); border-radius: 8px; padding: 2px 8px; }
.zg-on { font-size: 11.5px; font-weight: 700; color: var(--green-ink); background: var(--green-soft); border-radius: 8px; padding: 2px 8px; }
.zg-lot-mk { display: inline-flex; align-items: center; gap: 4px; font-size: 14px; color: var(--fg-2); }
.zg-lot-mk b { color: var(--fg); }

/* аукцион */
.zg-auc { overflow: hidden; }
.zg-auc-scroll { flex: 1 1 auto; min-height: 0; overflow-y: auto; display: flex; flex-direction: column; gap: 12px; }
.zg-pre { display: flex; flex-direction: column; gap: 12px; padding: 14px; }
.zg-pre-t { margin: 0; font-size: 15px; line-height: 1.4; }
.zg-pre-t b, .zg-pre .sub b { display: inline; }
.zg-pre .sub { margin: 0; line-height: 1.4; }
.zg-pre .coin { width: 15px; height: 15px; vertical-align: -2px; margin-right: 2px; }
.zg-rv { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 8px; }
.zg-rv-i { display: flex; flex-direction: column; align-items: center; gap: 3px; font-size: 12px; font-weight: 600; color: var(--fg-2); width: 56px; text-align: center; }
.zg-rv-i .zg-ava { width: 44px; height: 44px; }
.zg-ava { flex: none; width: 34px; height: 34px; border-radius: 50%; overflow: hidden; background: var(--fill); display: block; }
.zg-ava svg { width: 100%; height: 100%; display: block; }
.zg-ava.sm { width: 26px; height: 26px; }
.zg-stat { display: grid; grid-template-columns: auto 1fr; grid-template-areas: "bid lead" "tm tm"; align-items: center; gap: 8px 12px; padding: 10px 14px; }
.zg-bid { grid-area: bid; display: flex; flex-direction: column; }
.zg-bid-l { font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: .05em; color: var(--fg-2); }
.zg-bid-v { display: inline-flex; align-items: center; gap: 4px; font: 800 26px/1.1 var(--display); }
.zg-bid-v .coin { width: 22px; height: 22px; }
.zg-lead { grid-area: lead; justify-self: end; display: flex; align-items: center; gap: 6px; min-width: 0; font-weight: 700; font-size: 14px; }
.zg-lead-n { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--fg-2); }
.zg-lead-n.me { color: var(--green-ink); }
.zg-timer { grid-area: tm; position: relative; height: 22px; border-radius: 11px; background: var(--fill); overflow: hidden; }
.zg-timer i { position: absolute; inset: 0; background: var(--accent); transform-origin: 0 50%; transition: transform .1s linear, background-color .3s; border-radius: 11px; }
.zg-timer.hot i { background: var(--red); }
.zg-timer span { position: absolute; right: 9px; top: 0; line-height: 22px; font-size: 13px; font-weight: 800; color: var(--fg); }
.zg-timer.hot span { animation: zg-beat .5s ease-in-out infinite alternate; }
@keyframes zg-beat { to { transform: scale(1.18); } }
.zg-feed { flex: 1 1 auto; min-height: 80px; overflow-y: auto; display: flex; flex-direction: column; gap: 8px; padding: 4px 2px; overscroll-behavior: contain; }
.zg-msg { display: flex; align-items: flex-end; gap: 8px; max-width: 88%; animation: zg-msg .34s var(--spring) both; }
@keyframes zg-msg { from { opacity: 0; transform: translateY(10px) scale(.96); } }
.zg-msg.me { align-self: flex-end; flex-direction: row-reverse; }
.zg-bub { background: var(--surface); border-radius: 18px 18px 18px 6px; padding: 7px 12px 8px; box-shadow: var(--card-shadow); display: flex; flex-direction: column; gap: 1px; min-width: 0; }
.zg-msg.me .zg-bub { background: var(--accent); color: var(--on-accent); border-radius: 18px 18px 6px 18px; }
.zg-msg.snipe .zg-bub { box-shadow: 0 0 0 2px var(--orange), var(--card-shadow); }
.zg-who { font-size: 12px; color: var(--fg-2); }
.zg-msg.me .zg-who { color: inherit; opacity: .8; }
.zg-txt { font-size: 15px; line-height: 1.3; overflow-wrap: anywhere; }
.zg-amt { display: inline-flex; align-items: center; gap: 3px; font-size: 14px; font-weight: 800; color: var(--gold-ink); }
.zg-msg.me .zg-amt { color: inherit; }
.zg-amt .coin { width: 15px; height: 15px; }
.zg-msg.sys { align-self: center; max-width: 100%; font-size: 12.5px; font-weight: 700; color: var(--fg-2); background: var(--fill); padding: 4px 12px; border-radius: 12px; }
.zg-ctrl { display: flex; flex-direction: column; gap: 8px; }
.zg-bids { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 8px; }
.zg-bb { flex-direction: column; gap: 0; min-height: 56px; padding: 0 6px; background: var(--accent-soft); color: var(--accent-ink); line-height: 1.15; font-weight: 800; }
.zg-bb small { font-size: 13px; font-weight: 700; opacity: .85; }
.zg-bb.big { background: var(--accent); color: var(--on-accent); }
.zg-pass { min-height: 44px; }
.zg-note { margin: 0; text-align: center; color: var(--fg-2); font-size: 14px; padding: 12px 0; }
.zg-res { display: flex; flex-direction: column; align-items: center; gap: 4px; text-align: center; padding: 4px 0 6px; }
.zg-res b { font: 800 19px/1.2 var(--display); }
.zg-res span { display: inline-flex; align-items: center; gap: 4px; flex-wrap: wrap; justify-content: center; color: var(--fg-2); font-size: 14px; }
.zg-res span b { font: inherit; font-weight: 800; color: var(--fg); }
.zg-res.win > b { color: var(--green-ink); }

/* контейнер */
.zg-cont { position: relative; width: 100%; aspect-ratio: 240 / 110; max-height: 30vh; margin: 0 auto; border-radius: 14px; perspective: 700px; background: #1B1D22;
  box-shadow: inset 0 0 0 6px #B5532F, var(--card-shadow); overflow: visible; }
.zg-cont-in { position: absolute; inset: 6px; border-radius: 9px; overflow: hidden; background: radial-gradient(ellipse at 50% 90%, #3A3D45, #111216 70%); display: grid; place-items: end center; }
.zg-door { position: absolute; top: 0; bottom: 0; width: 50%; background: repeating-linear-gradient(90deg, #C8613A 0 9px, #A9492A 9px 12px); border: 3px solid #8E3B22; transition: transform 1.1s cubic-bezier(.3, .6, .2, 1); backface-visibility: hidden; }
.zg-door.l { left: 0; border-radius: 14px 0 0 14px; transform-origin: 0 50%; }
.zg-door.r { right: 0; border-radius: 0 14px 14px 0; transform-origin: 100% 50%; }
.zg-door::after { content: ""; position: absolute; top: 22%; bottom: 22%; width: 4px; border-radius: 2px; background: #5E2615; }
.zg-door.l::after { right: 8px; } .zg-door.r::after { left: 8px; }
.zg-cont.open .zg-door.l { transform: rotateY(-108deg); }
.zg-cont.open .zg-door.r { transform: rotateY(108deg); }
.zg-out-car { width: 70%; transform: scale(.62) translateY(-8%); filter: brightness(.25); transform-origin: 50% 100%; }
.zg-cont.open .zg-out-car { animation: zg-drive 1.3s .55s cubic-bezier(.25, .7, .25, 1) forwards; }
@keyframes zg-drive { 0% { transform: scale(.62) translateY(-8%); filter: brightness(.25); } 70% { transform: scale(1.18) translateY(6%); filter: brightness(1); } 100% { transform: scale(1.12) translateY(4%); filter: brightness(1); } }
.zg-cont.sm { width: 96px; max-height: none; border-radius: 10px; box-shadow: inset 0 0 0 4px #B5532F; }
.zg-cont.sm .zg-door { border-width: 2px; background: repeating-linear-gradient(90deg, #C8613A 0 5px, #A9492A 5px 7px); }
.zg-cont.sm .zg-door.l { border-radius: 10px 0 0 10px; } .zg-cont.sm .zg-door.r { border-radius: 0 10px 10px 0; }
.zg-cel { width: 100%; }

/* карточка на главной */
.zg-card { display: flex; flex-direction: column; gap: 10px; padding: 12px; }
.zg-cm { display: flex; align-items: center; gap: 12px; width: 100%; text-align: left; color: inherit; }
.zg-sil { flex: none; width: 116px; height: 64px; border-radius: 14px; display: grid; place-items: center; padding: 6px; background: linear-gradient(180deg, var(--fill), var(--fill-2)); color: var(--fg); }
.zg-sil-car { width: 100%; }
.zg-sil-car svg * { fill: currentColor !important; stroke: currentColor !important; }
.zg-sil-car svg [fill="none"] { fill: none !important; }
.zg-sil-car svg { opacity: .78; }
.zg-card:not(.used) .zg-sil-car { animation: zg-peek 3.2s ease-in-out infinite; }
@keyframes zg-peek { 50% { transform: translateX(3px); } }
.zg-cm-i { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.zg-big-t { font: 800 17px/1.2 var(--display); }
.zg-card .mini-sub b { color: var(--fg); }
.zg-card-b { display: flex; gap: 8px; justify-content: flex-end; }
.zg-card-b .btn { gap: 5px; }
.zg-card.used .zg-card-b { margin-top: -4px; }

/* кнопка в листе «Участок» */
.zg-tobuild { display: flex; align-items: center; gap: 12px; width: 100%; padding: 12px 14px; text-align: left; color: inherit; }
.zg-tb-ic { width: 40px; height: 40px; border-radius: 12px; display: grid; place-items: center; background: var(--accent-soft); color: var(--accent-ink); flex: none; }
.zg-tb-i { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 1px; }
.zg-tb-i b { font: 800 17px/1.2 var(--display); }
.zg-tb-i span { font-size: 13px; color: var(--fg-2); }

/* гараж */
.zg-empty { display: flex; flex-direction: column; align-items: center; gap: 10px; padding: 22px 16px; text-align: center; }
.zg-empty .zg-cont.sm { width: 140px; }
.zg-h3 { margin: 4px 0 0; font: 800 20px/1.2 var(--display); }
.zg-show { position: relative; overflow: hidden; padding: 14px 14px 12px; display: flex; flex-direction: column; align-items: center; gap: 8px;
  background: linear-gradient(180deg, var(--surface) 0%, var(--surface-2) 100%); }
.zg-floor { position: absolute; left: 0; right: 0; bottom: 0; height: 46%; background: linear-gradient(180deg, transparent, var(--fill)); pointer-events: none; }
.zg-showcar { position: relative; width: 100%; max-width: 360px; --rpm: 0; }
.zg-glow { position: absolute; left: -4%; width: 108%; bottom: -6%; height: auto; overflow: visible; }
.zg-big { position: relative; }
.zg-showcar.rev .zg-big { transform-origin: 30% 100%; transform: rotate(calc(var(--rpm) * -1.2deg)); transition: transform .3s var(--ease); }
.zg-showcar.rev .car-body { animation: zg-shake .06s linear infinite alternate; }
@keyframes zg-shake { from { transform: translate(0, 0); } to { transform: translate(calc(var(--rpm) * 1.4px + .4px), calc(var(--rpm) * -1.6px - .3px)); } }
.zg-showcar.rev .car-wheel { transform-box: fill-box; transform-origin: 50% 50%; animation: zg-spin .32s linear infinite; }
.zg-showcar.rev[style*="--rpm: 0.5"] .car-wheel, .zg-showcar.rev[style*="--rpm: 0.6"] .car-wheel, .zg-showcar.rev[style*="--rpm: 0.7"] .car-wheel { animation-duration: .16s; }
.zg-showcar.rev[style*="--rpm: 0.8"] .car-wheel, .zg-showcar.rev[style*="--rpm: 0.9"] .car-wheel, .zg-showcar.rev[style*="--rpm: 1"] .car-wheel { animation-duration: .09s; }
@keyframes zg-spin { to { transform: rotate(360deg); } }
.zg-show-i { position: relative; display: flex; flex-direction: column; align-items: center; gap: 4px; text-align: center; }
.zg-show-n { font: 800 20px/1.2 var(--display); }
.zg-pedal { position: relative; margin-top: 4px; width: 92px; height: 112px; border-radius: 22px 22px 30px 30px; background: linear-gradient(180deg, #4A4F5A, #2B2E35); color: #fff;
  box-shadow: 0 8px 0 #17191D, 0 12px 22px rgba(0, 0, 0, .28); touch-action: none; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none;
  transform-origin: 50% 100%; transition: transform .14s var(--ease), box-shadow .14s var(--ease); display: flex; flex-direction: column; align-items: center; justify-content: flex-end; padding-bottom: 12px; }
.zg-pedal-pad { position: absolute; inset: 12px 14px 34px; border-radius: 12px; background: repeating-linear-gradient(180deg, #5C6270 0 6px, #3A3E47 6px 11px); }
.zg-pedal-t { font: 800 14px var(--display); letter-spacing: .08em; text-transform: uppercase; }
.zg-pedal.down { transform: perspective(300px) rotateX(18deg) translateY(5px); box-shadow: 0 3px 0 #17191D, 0 5px 12px rgba(0, 0, 0, .25); }
.zg-pedal:focus-visible { outline: 3px solid var(--accent); outline-offset: 4px; }
.zg-hint { position: relative; margin: 6px 0 0; font-size: 13px; color: var(--fg-2); }
.zg-tune { display: flex; flex-direction: column; gap: 10px; }
.zg-tabs { display: flex; gap: 6px; overflow-x: auto; scrollbar-width: none; margin: 0 calc(-1 * var(--gr)) 0 calc(-1 * var(--gl)); padding: 2px var(--gr) 2px var(--gl); }
.zg-tabs::-webkit-scrollbar { display: none; }
.zg-tabs button { flex: none; min-height: 34px; padding: 0 14px; border-radius: 17px; background: var(--fill); color: var(--fg); font-size: 14px; font-weight: 600; transition: background-color .2s, color .2s; }
.zg-tabs button[aria-selected="true"] { background: var(--fg); color: var(--bg); }
.zg-opts { display: grid; grid-template-columns: repeat(auto-fill, minmax(104px, 1fr)); gap: 8px; }
.zg-opt { position: relative; display: flex; flex-direction: column; gap: 2px; padding: 8px 8px 9px; border-radius: 16px; background: var(--surface); box-shadow: var(--card-shadow); text-align: left; color: inherit; transition: transform .18s var(--spring), box-shadow .2s; }
.zg-opt:active { transform: scale(.96); }
.zg-opt.on { box-shadow: 0 0 0 2.5px var(--accent), var(--card-shadow); }
.zg-opt-car { width: 100%; margin-bottom: 2px; }
.zg-sw { position: absolute; top: 7px; right: 7px; width: 14px; height: 14px; border-radius: 50%; box-shadow: 0 0 0 2px var(--surface), 0 0 0 3px var(--sep); }
.zg-opt-n { font-size: 13.5px; font-weight: 700; line-height: 1.2; overflow-wrap: anywhere; }
.zg-opt-p { display: inline-flex; align-items: center; gap: 3px; font-size: 12.5px; font-weight: 700; color: var(--gold-ink); }
.zg-opt-p.own { color: var(--green-ink); }
.zg-opt-p .coin { width: 13px; height: 13px; }
.zg-buy { display: flex; flex-direction: column; gap: 10px; padding: 12px; animation: zg-msg .34s var(--spring) both; }
.zg-buy-t { font-weight: 700; font-size: 14px; color: var(--fg-2); }
.zg-buy .btn .coin { width: 16px; height: 16px; }
.zg-no { animation: zg-no .42s var(--ease); }
@keyframes zg-no { 20% { transform: translateX(-6px); } 40% { transform: translateX(5px); } 60% { transform: translateX(-3px); } 80% { transform: translateX(2px); } }
.zg-list { display: flex; gap: 10px; overflow-x: auto; scrollbar-width: none; margin: 0 calc(-1 * var(--gr)) 0 calc(-1 * var(--gl)); padding: 2px var(--gr) 6px var(--gl); }
.zg-list::-webkit-scrollbar { display: none; }
.zg-li { flex: none; width: 138px; display: flex; flex-direction: column; gap: 2px; padding: 8px 10px 10px; border-radius: 16px; background: var(--surface); box-shadow: var(--card-shadow); text-align: left; color: inherit; }
.zg-li.on { box-shadow: 0 0 0 2.5px var(--accent), var(--card-shadow); }
.zg-li-n { font-weight: 700; font-size: 14px; line-height: 1.2; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.zg-li-s { font-size: 12px; color: var(--fg-2); }
.zg-gar > .btn { flex: none; }

@media (prefers-reduced-motion: reduce) {
  .zg-panel, .zg-panel.out { animation-duration: .01s; }
  .zg-layer *, .zg-neon, .car-neon, .zg-msg, .zg-sil-car, .zg-timer span, .zg-buy, .zg-showcar.rev .car-body, .zg-showcar.rev .car-wheel { animation: none !important; }
  .zg-door { transition: none; }
  .zg-cont.open .zg-out-car { animation: none; transform: none; filter: none; }
  .zg-showcar.rev .zg-big { transform: none; }
}
`);
})();

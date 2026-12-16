// Проверка контента Studiare без браузера.
//   node tools/check.mjs            — все файлы
//   node tools/check.mjs src/packs/h1.js   — базовые файлы + только этот пакет
// Ищет: дубли id, неизвестные слоты/редкости/костюмы, вещи без графики, битый SVG
// (незакрытые теги, undefined/NaN в разметке), ошибки в грамматике, скинах, анимациях.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import vm from 'node:vm';

const root = new URL('../', import.meta.url);
const read = f => readFileSync(new URL(f, root), 'utf8');
const dir = d => existsSync(new URL(d + '/', root)) ? readdirSync(new URL(d + '/', root)).filter(f => f.endsWith('.js')).sort().map(f => d + '/' + f) : [];
const base = ['src/data.js', 'src/art.js', 'src/pack2.js'];
const only = process.argv[2] ? process.argv[2].replace(/^\.\//, '') : null;
const files = only ? base.concat(base.includes(only) ? [] : [only]) : base.concat(dir('src/packs'), dir('src/grammar'), dir('src/vocab'));

const code = files.map(f => `/* ${f} */\n` + read(f)).join('\n;\n') + '\n;\nglobalThis.__S = { LANGS, SLOTS, ITEMS, ITEM_ART, CHAR_LIST, CHAR_ART, SCENES, SCENE_ART, RARITY, SETS, GRAMMAR, LEVEL_WORDS, VOCAB, VOCAB_TAGS, CARD_SKINS, ANSWER_FX, DANCES, CASES, BOSSES, charSVG, itemThumb, sceneSVG, bossSVG };';
const ctx = vm.createContext({ console, Math, JSON, Array, Object, String, Number, Set, Map, Date });
try { vm.runInContext(code, ctx, { filename: 'studiare-content.js' }); }
catch (e) { console.error('ОШИБКА ЗАГРУЗКИ:', e && e.stack ? e.stack.split('\n').slice(0, 4).join('\n') : e); process.exit(1); }
const S = ctx.__S;

const errors = [], warns = [];
const err = m => errors.push(m), warn = m => warns.push(m);

/* --- проверка SVG-строки на правильность --- */
const VOID_OK = /\/>$/;
function svgOk(where, s) {
  if (typeof s !== 'string') { err(`${where}: не строка`); return; }
  if (/undefined|NaN|\[object /.test(s)) err(`${where}: в разметке есть undefined/NaN/[object]`);
  const re = /<(\/?)([a-zA-Z][\w:-]*)((?:\s+[^\s=>/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'))?)*)\s*(\/?)>/g;
  const stack = []; let m, last = 0;
  while ((m = re.exec(s))) {
    const between = s.slice(last, m.index);
    if (between.includes('<')) { err(`${where}: битый тег около «${s.slice(Math.max(0, m.index - 40), m.index + 10)}»`); return; }
    last = re.lastIndex;
    const [, close, tag, attrs, self] = m;
    if (/\s[\w:-]+=[^"'\s]/.test(attrs)) err(`${where}: атрибут без кавычек в <${tag}>`);
    if (close) { const top = stack.pop(); if (top !== tag) { err(`${where}: </${tag}> закрывает <${top || '—'}>`); return; } }
    else if (!self) stack.push(tag);
  }
  if (s.slice(last).includes('<')) err(`${where}: битый тег в конце`);
  if (stack.length) err(`${where}: не закрыты теги ${stack.join(', ')}`);
  const ids = new Set(), idRe = /\sid="([^"]+)"/g; let im;
  while ((im = idRe.exec(s))) { if (ids.has(im[1])) err(`${where}: id="${im[1]}" повторяется внутри одной картинки (используй префикс u)`); ids.add(im[1]); }
  void VOID_OK;
}

const slotIds = new Set(S.SLOTS.map(x => x.id));
const rar = new Set(Object.keys(S.RARITY));
const setIds = new Set(S.SETS.map(x => x.id));
const uniq = (list, kind) => { const seen = new Set(); for (const x of list) { if (!x || !x.id) { err(`${kind}: запись без id`); continue; } if (seen.has(x.id)) err(`${kind}: повтор id «${x.id}»`); seen.add(x.id); } };

/* --- вещи --- */
uniq(S.ITEMS, 'Вещь');
const outfitAll = {};
for (const it of S.ITEMS) {
  const w = `Вещь ${it.id}`;
  if (!slotIds.has(it.slot)) err(`${w}: неизвестный слот «${it.slot}»`);
  if (!rar.has(it.rar)) err(`${w}: неизвестная редкость «${it.rar}»`);
  if (!it.name || typeof it.name !== 'string') err(`${w}: нет названия`);
  if (!(typeof it.price === 'number' && it.price >= 0 && Math.round(it.price) === it.price)) err(`${w}: цена должна быть целым числом`);
  if (it.price === 0 && !it.boss) err(`${w}: цена 0 бывает только у трофеев боссов`);
  if (it.set && !setIds.has(it.set)) err(`${w}: неизвестный костюм «${it.set}»`);
  if (it.vb && !/^-?[\d.]+ -?[\d.]+ [\d.]+ [\d.]+$/.test(it.vb)) err(`${w}: vb должен быть «minX minY ширина высота»`);
  const a = S.ITEM_ART[it.id];
  if (!a) { err(`${w}: нет ITEM_ART`); continue; }
  if (typeof a === 'object') {
    const ok = ['back', 'strap', 'front', 'legs', 'hip', 'body', 'free', 'over', 'hood', 'sleeve'];
    for (const k of Object.keys(a)) if (!ok.includes(k)) err(`${w}: неизвестный слой «${k}»`);
    if ((it.slot === 'top') && !a.body && !a.over) warn(`${w}: у верха нет слоя body/over`);
    if ((it.slot === 'legs') && !a.legs && !a.hip) warn(`${w}: у низа нет слоя legs/hip`);
  }
  try { svgOk(`${w} (превью)`, S.itemThumb(it.id)); } catch (e) { err(`${w}: превью падает: ${e.message}`); }
  try { svgOk(`${w} (на Мочи)`, S.charSVG('mochi', { [it.slot]: it.id })); } catch (e) { err(`${w}: на персонаже падает: ${e.message}`); }
  outfitAll[it.slot] = it.id;
}

/* --- персонажи --- */
uniq(S.CHAR_LIST, 'Персонаж');
for (const ch of S.CHAR_LIST) {
  const w = `Персонаж ${ch.id}`;
  if (!S.CHAR_ART[ch.id]) { err(`${w}: нет CHAR_ART`); continue; }
  if (!ch.name || !ch.bio) err(`${w}: нужны name и bio`);
  if (!(ch.price >= 0)) err(`${w}: нет цены`);
  try { svgOk(w, S.charSVG(ch.id, {})); svgOk(`${w} (одетый)`, S.charSVG(ch.id, { head: 'cap', eyes: 'specs', neck: 'scarf', feet: 'sneakers', hand: 'balloon', back: 'backpack' })); }
  catch (e) { err(`${w}: падает: ${e.message}`); }
}

/* --- фоны --- */
uniq(S.SCENES, 'Фон');
for (const sc of S.SCENES) {
  const w = `Фон ${sc.id}`;
  if (!S.SCENE_ART[sc.id]) { err(`${w}: нет SCENE_ART`); continue; }
  if (!sc.name || !(sc.price >= 0)) err(`${w}: нужны name и price`);
  try { const svg = S.sceneSVG(sc.id); svgOk(w, svg); if (svg.length > 9000) warn(`${w}: тяжёлый (${svg.length} символов)`); } catch (e) { err(`${w}: падает: ${e.message}`); }
}

/* --- грамматика --- */
const langIds = new Set(S.LANGS.map(l => l.id));
for (const [lang, topics] of Object.entries(S.GRAMMAR)) {
  if (!langIds.has(lang)) err(`Грамматика: неизвестный язык «${lang}»`);
  if (!Array.isArray(topics)) { err(`Грамматика ${lang}: должен быть массив тем`); continue; }
  uniq(topics, `Грамматика ${lang}`);
  for (const t of topics) {
    const w = `Грамматика ${lang}/${t.id}`;
    if (!t.name || !t.rule) err(`${w}: нужны name и rule`);
    if (!Array.isArray(t.qs) || t.qs.length < 10) err(`${w}: нужно минимум 10 вопросов (сейчас ${t.qs ? t.qs.length : 0})`);
    for (const [i, q] of (t.qs || []).entries()) {
      const qw = `${w} #${i + 1}`;
      if (!q.q || !q.a || !Array.isArray(q.o)) { err(`${qw}: нужны q, a, o[]`); continue; }
      if (q.o.length < 2 || q.o.length > 3) err(`${qw}: в o должно быть 2–3 неверных варианта`);
      if (q.o.includes(q.a)) err(`${qw}: правильный ответ повторяется среди неверных`);
      if (new Set(q.o).size !== q.o.length) err(`${qw}: повторы среди неверных вариантов`);
      if (!q.q.includes('___')) warn(`${qw}: в вопросе нет пропуска ___`);
    }
  }
}

/* --- тесты уровня --- */
for (const [lang, lv] of Object.entries(S.LEVEL_WORDS)) {
  if (!langIds.has(lang)) err(`Уровни: неизвестный язык «${lang}»`);
  for (const [k, list] of Object.entries(lv)) {
    if (!['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].includes(k)) err(`Уровни ${lang}: неизвестный уровень «${k}»`);
    if (!Array.isArray(list) || list.length < 10) { err(`Уровни ${lang}/${k}: нужно минимум 10 слов`); continue; }
    const seen = new Set();
    for (const [i, x] of list.entries()) {
      if (!Array.isArray(x) || !x[0] || !x[1]) { err(`Уровни ${lang}/${k} #${i + 1}: нужно [слово, перевод]`); continue; }
      if (seen.has(x[0])) err(`Уровни ${lang}/${k}: повтор «${x[0]}»`); seen.add(x[0]);
    }
  }
}

/* --- словарь по уровням --- */
const vocabCount = {};
for (const [lang, lv] of Object.entries(S.VOCAB)) {
  if (!langIds.has(lang)) err(`Словарь: неизвестный язык «${lang}»`);
  const packIds = new Set(), seenLang = new Map(); let cross = 0, n = 0;
  for (const [k, packs] of Object.entries(lv)) {
    if (!['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].includes(k)) err(`Словарь ${lang}: неизвестный уровень «${k}»`);
    if (!Array.isArray(packs)) { err(`Словарь ${lang}/${k}: должен быть массив наборов`); continue; }
    const seenLv = new Set();
    for (const p of packs) {
      const w = `Словарь ${lang}/${k}/${p && p.id}`;
      if (!p || !p.id || !p.name || !Array.isArray(p.words)) { err(`${w}: нужны id, name, words[]`); continue; }
      if (packIds.has(p.id)) err(`${w}: повтор id набора`); packIds.add(p.id);
      if (!S.VOCAB_TAGS.some(t => t.id === p.tag)) err(`${w}: нужен tag из VOCAB_TAGS (src/data.js), сейчас «${p.tag}»`);
      if (p.words.length < 8) err(`${w}: в наборе меньше 8 слов`);
      for (const x of p.words) {
        if (!Array.isArray(x) || typeof x[0] !== 'string' || typeof x[1] !== 'string' || !x[0].trim() || !x[1].trim()) { err(`${w}: слово должно быть [слово, перевод, заметка?]`); continue; }
        n++;
        const key = x[0].trim().toLowerCase();
        if (seenLv.has(key)) err(`${w}: «${x[0]}» повторяется внутри уровня ${k}`);
        else if (seenLang.has(key) && seenLang.get(key) !== k) cross++;
        seenLv.add(key); if (!seenLang.has(key)) seenLang.set(key, k);
      }
    }
  }
  vocabCount[lang] = n;
  if (cross) warn(`Словарь ${lang}: ${cross} слов встречаются в разных уровнях`);
}

/* --- скины, анимации, танцы --- */
uniq(S.CARD_SKINS, 'Скин');
for (const k of S.CARD_SKINS) {
  if (!rar.has(k.rar)) err(`Скин ${k.id}: редкость`);
  if (k.id !== 'plain' && !(k.css || '').includes('.skin-' + k.id)) err(`Скин ${k.id}: css должен использовать селектор .skin-${k.id}`);
  if (/<\/?style/i.test(k.css || '')) err(`Скин ${k.id}: без тегов <style> в css`);
}
uniq(S.ANSWER_FX, 'Анимация ответа');
for (const f of S.ANSWER_FX) {
  if (f.id === 'basic') continue;
  for (const side of ['yes', 'no']) {
    const x = f[side];
    if (!x || !x.cls || !(x.ms > 0 && x.ms <= 900)) err(`Анимация ${f.id}: ${side} должен быть {cls, ms ≤ 900}`);
    else if (!(f.css || '').includes('.' + x.cls)) err(`Анимация ${f.id}: в css нет класса .${x.cls}`);
  }
}
if (S.DANCES) for (const d of S.DANCES) if (d.id !== 'sway' && d.css !== undefined && !d.css.includes('.dance-' + d.id)) err(`Танец ${d.id}: css должен использовать .dance-${d.id}`);

/* --- итог --- */
const bySlot = {};
for (const it of S.ITEMS) bySlot[it.slot] = (bySlot[it.slot] || 0) + 1;
const bySet = {};
for (const it of S.ITEMS) if (it.set) (bySet[it.set] = bySet[it.set] || []).push(it.slot);
console.log(`Файлы: ${files.length}. Персонажей: ${S.CHAR_LIST.length}. Вещей: ${S.ITEMS.length} (${Object.entries(bySlot).map(([k, v]) => k + ' ' + v).join(', ')}). Фонов: ${S.SCENES.length}.`);
console.log(`Грамматика: ${Object.entries(S.GRAMMAR).map(([k, v]) => `${k} ${v.length} тем/${v.reduce((a, t) => a + (t.qs || []).length, 0)} вопр.`).join(', ') || '—'}. Скинов: ${S.CARD_SKINS.length}. Анимаций ответа: ${S.ANSWER_FX.length}.`);
console.log('Словарь: ' + (Object.entries(vocabCount).map(([k, v]) => k + ' ' + v).join(', ') || '—'));
console.log('Костюмы: ' + S.SETS.map(s => `${s.id} ${(bySet[s.id] || []).length}`).join(', '));
if (warns.length) console.log(`\nПредупреждения (${warns.length}):\n  ` + warns.slice(0, 60).join('\n  '));
if (errors.length) { console.log(`\nОШИБКИ (${errors.length}):\n  ` + errors.slice(0, 120).join('\n  ')); process.exit(1); }
console.log('\nВсё чисто.');

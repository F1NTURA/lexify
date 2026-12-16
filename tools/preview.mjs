// Превью графики пакета в PNG (чтобы посмотреть глазами без браузера).
//   node tools/preview.mjs src/packs/h1.js out.png            — всё новое из пакета
//   node tools/preview.mjs src/packs/h1.js out.png --page 2   — следующая страница (по 24 штуки)
//   node tools/preview.mjs all-chars out.png | all-scenes | all-items:<slot>
// Вещи рисуются на двух персонажах (Мочи и кот) + отдельным превью, как в магазине.
// PNG делает cairosvg (путь к python задаётся STUDIARE_PY, по умолчанию venv из скретчпада).
import { readFileSync, readdirSync, existsSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import vm from 'node:vm';

const root = new URL('../', import.meta.url);
const read = f => readFileSync(new URL(f, root), 'utf8');
const dir = d => existsSync(new URL(d + '/', root)) ? readdirSync(new URL(d + '/', root)).filter(f => f.endsWith('.js')).sort().map(f => d + '/' + f) : [];
const [target, out = 'preview.png'] = process.argv.slice(2);
const page = Math.max(1, +(process.argv[process.argv.indexOf('--page') + 1] || 1) || 1);
if (!target) { console.log('usage: node tools/preview.mjs <src/packs/file.js|all-chars|all-scenes|all-items:slot> out.png [--page N]'); process.exit(1); }

const base = ['src/data.js', 'src/art.js', 'src/pack2.js'];
const ctx = vm.createContext({ console, Math, JSON, Array, Object, String, Number, Set, Map, Date });
const run = (files, extra) => vm.runInContext(files.map(read).join('\n;\n') + (extra || ''), ctx);
const snap = 'globalThis.__ids = { items: ITEMS.map(x => x.id), chars: CHAR_LIST.map(x => x.id), scenes: SCENES.map(x => x.id) };';
const isPack = target.endsWith('.js');
if (isPack) {
  const others = base.includes(target) ? base.filter(f => f !== target) : base;
  run(others, '\n;\n' + snap);
  const before = JSON.parse(JSON.stringify(ctx.__ids));
  vm.runInContext(read(target) + '\n;\n' + snap, ctx);
  ctx.__new = { items: ctx.__ids.items.filter(x => !before.items.includes(x)), chars: ctx.__ids.chars.filter(x => !before.chars.includes(x)), scenes: ctx.__ids.scenes.filter(x => !before.scenes.includes(x)) };
} else {
  run(base.concat(dir('src/packs')), '\n;\n' + snap);
  const [kind, slot] = target.split(':');
  ctx.__new = { items: kind === 'all-items' ? vm.runInContext('ITEMS', ctx).filter(i => !slot || i.slot === slot).map(i => i.id) : [], chars: kind === 'all-chars' ? ctx.__ids.chars : [], scenes: kind === 'all-scenes' ? ctx.__ids.scenes : [] };
}

const { charSVG, itemThumb, sceneSVG, ITEMS, CHAR_LIST, SCENES } = vm.runInContext('({ charSVG, itemThumb, sceneSVG, ITEMS, CHAR_LIST, SCENES })', ctx);
const place = (svg, x, y, w, h) => svg.replace('<svg ', `<svg x="${x}" y="${y}" width="${w}" height="${h}" `);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const label = (x, y, t, size) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="DejaVu Sans, sans-serif" font-size="${size || 13}" fill="#222">${esc(t)}</text>`;
const PER = 24;
const cells = [];
const N = ctx.__new;
for (const id of N.items) {
  const it = ITEMS.find(i => i.id === id);
  const of = { [it.slot]: id };
  cells.push({ w: 300, h: 250, draw: (x, y) => `<rect x="${x + 4}" y="${y + 4}" width="292" height="242" rx="14" fill="#CFE6F7"/>`
    + place(charSVG('mochi', of, { mood: 'idle' }), x + 6, y + 8, 120, 175)
    + place(charSVG('cat', of, { mood: 'happy' }), x + 110, y + 8, 120, 175)
    + `<rect x="${x + 226}" y="${y + 60}" width="66" height="66" rx="10" fill="#fff"/>` + place(itemThumb(id), x + 230, y + 64, 58, 58)
    + label(x + 150, y + 205, `${it.id} · ${it.slot} · ${it.rar}${it.set ? ' · ' + it.set : ''}`, 12) + label(x + 150, y + 226, `${it.name} · ${it.price}`, 13) });
}
for (const id of N.chars) {
  const ch = CHAR_LIST.find(c => c.id === id);
  cells.push({ w: 300, h: 250, draw: (x, y) => `<rect x="${x + 4}" y="${y + 4}" width="292" height="242" rx="14" fill="#CFE6F7"/>`
    + place(charSVG(id, {}, { mood: 'idle' }), x + 10, y + 8, 125, 182)
    + place(charSVG(id, { head: 'cap', eyes: 'specs', neck: 'scarf', feet: 'sneakers', hand: 'balloon' }, { mood: 'happy' }), x + 150, y + 8, 125, 182)
    + label(x + 150, y + 210, id, 12) + label(x + 150, y + 230, `${ch.name} · ${ch.price}`, 13) });
}
for (const id of N.scenes) {
  const sc = SCENES.find(s => s.id === id);
  cells.push({ w: 420, h: 262, draw: (x, y) => place(sceneSVG(id, 'x').replace('preserveAspectRatio="xMidYMax slice" ', ''), x + 10, y + 6, 400, 220)
    + place(charSVG('mochi', {}, {}), x + 170, y + 92, 80, 117) + label(x + 210, y + 250, `${id} · ${sc.name} · ${sc.price}`, 13) });
}
if (!cells.length) { console.log('Нечего показывать: пакет не добавил вещей, персонажей или фонов.'); process.exit(0); }
const pages = Math.ceil(cells.length / PER);
const part = cells.slice((page - 1) * PER, page * PER);
const cw = part[0].w, ch = part[0].h, cols = cw > 350 ? 3 : 4;
const rows = Math.ceil(part.length / cols);
const W = cols * cw, H = rows * ch;
let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><style>.f{display:none}.chr[data-mood="idle"] .f-idle,.chr[data-mood="happy"] .f-happy,.chr[data-mood="sad"] .f-sad,.chr[data-mood="wow"] .f-wow,.chr[data-mood="sleep"] .f-sleep{display:inline}</style><rect width="${W}" height="${H}" fill="#fff"/>`;
part.forEach((c, i) => { svg += c.draw((i % cols) * cw, Math.floor(i / cols) * ch); });
svg += '</svg>';
const svgPath = out.replace(/\.png$/i, '') + '.svg';
writeFileSync(svgPath, svg);
const py = process.env.STUDIARE_PY || '/tmp/claude-1000/-home-vladyslav--claude-spares-spare-63oDZs/1c204cd8-f6c4-4952-8ef8-8bf4b5b0a3e6/scratchpad/venv/bin/python';
try {
  execFileSync(py, ['-c', 'import sys,cairosvg; cairosvg.svg2png(url=sys.argv[1], write_to=sys.argv[2], output_width=int(sys.argv[3]))', svgPath, out, String(Math.min(W, 1400))], { stdio: 'inherit' });
  console.log(`Готово: ${out} — страница ${page} из ${pages} (${part.length} из ${cells.length})`);
} catch (e) { console.log('PNG не получился, SVG лежит здесь: ' + svgPath); process.exit(1); }

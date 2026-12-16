// Сборка Studiare: склеивает src/* в один файл.
//   node build.mjs
// index.html             — самостоятельное приложение (PWA) для любого хостинга
// dist/studiare.html     — та же страница без обёртки <html>, для публикации ссылкой
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from 'node:fs';
import vm from 'node:vm';

const root = new URL('./', import.meta.url);
const src = f => readFileSync(new URL('./src/' + f, root), 'utf8');
const dir = d => existsSync(new URL('./src/' + d + '/', root)) ? readdirSync(new URL('./src/' + d + '/', root)).filter(f => f.endsWith('.js')).sort().map(f => d + '/' + f) : [];
export const SOURCES = ['data.js', 'art.js', 'pack2.js', ...dir('packs'), ...dir('grammar'), ...dir('vocab'), 'app.js', 'app2.js', ...dir('feat'), 'main.js'];

if (process.argv[1] && process.argv[1].endsWith('build.mjs')) {
  const css = src('style.css');
  const body = src('body.html');
  const js = SOURCES.map(f => `/* ===== ${f} ===== */\n` + src(f)).join('\n;\n').replace(/<\/script/gi, '<\\/script');
  for (const f of SOURCES) { try { new vm.Script(src(f), { filename: f }); } catch (e) { console.error('Синтаксическая ошибка в src/' + f + ':', e.message); process.exit(1); } }
  const fonts = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Nunito:wght@700;800;900&family=Pacifico&family=Press+Start+2P&family=Caveat:wght@600;700&family=Playfair+Display:wght@700;800&family=Bungee&display=swap">';
  const page = `<title>Studiare</title>
<meta name="claude:viewport-fit-sides" content="cover">
${fonts}
<style>
${css}
</style>
${body}
<script>
${js}
</script>
`;
  mkdirSync(new URL('./dist/', root), { recursive: true });
  writeFileSync(new URL('./dist/studiare.html', root), page);
  const full = `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#F2F2F7" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#000000" media="(prefers-color-scheme: dark)">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Studiare">
<link rel="manifest" href="manifest.webmanifest">
<script src="firebase-config.js"></script>
<script src="https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js" defer></script>
<script src="https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js" defer></script>
<script src="https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js" defer></script>
<link rel="icon" type="image/png" href="icons/icon-192.png">
<link rel="apple-touch-icon" href="icons/icon-192.png">
<title>Studiare</title>
${fonts}
<style>
:root{padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px);box-sizing:border-box}
${css}
</style>
</head>
<body>
${body}
<script>
${js}
</script>
<script>
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(function () {});
</script>
</body>
</html>
`;
  const outArg = process.argv.indexOf('--out');
  if (outArg > 0) { writeFileSync(process.argv[outArg + 1], full); console.log('→', process.argv[outArg + 1]); process.exit(0); }
  writeFileSync(new URL('./index.html', root), full);
  console.log('index.html', (full.length / 1024).toFixed(0) + ' KB', '· dist/studiare.html', (page.length / 1024).toFixed(0) + ' KB', '·', SOURCES.length, 'files');
}

// Сборка Lexify: склеивает src/* в один файл.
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
  const page = `<title>Lexify</title>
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
  const splash = `<div id="boot-splash" aria-hidden="true"><style>
#boot-splash{position:fixed;inset:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;background:#0A84FF;transition:transform .62s cubic-bezier(.62,0,.3,1),opacity .5s ease .12s;will-change:transform}
#boot-splash.gone{transform:translateY(-100%);opacity:0;pointer-events:none}
#boot-splash .bs-mascot{width:132px;height:132px;transform-origin:center;animation:bs-pop .62s cubic-bezier(.2,1.35,.4,1) both,bs-float 2.6s ease-in-out .62s infinite;transition:transform .55s cubic-bezier(.45,-0.35,.3,1),opacity .4s ease}
#boot-splash.gone .bs-mascot{animation:none;transform:translateY(-190px) scale(1.12);opacity:0}
#boot-splash.gone .bs-word,#boot-splash.gone .bs-dots{opacity:0;transition:opacity .25s ease}
#boot-splash .bs-eye-l{transform-box:fill-box;transform-origin:center;animation:bs-blink 5s ease-in-out 1.6s infinite}
#boot-splash .bs-eye-r{transform-box:fill-box;transform-origin:center;animation:bs-wink 2.9s ease-in-out 1.1s infinite}
#boot-splash .bs-word{font-family:Nunito,system-ui,sans-serif;font-weight:900;font-size:34px;letter-spacing:.5px;color:#fff;opacity:0;animation:bs-rise .5s ease .4s forwards;text-shadow:0 2px 10px rgba(0,0,0,.18)}
#boot-splash .bs-dots{display:flex;gap:7px;opacity:0;animation:bs-rise .5s ease .6s forwards}
#boot-splash .bs-dots i{width:8px;height:8px;border-radius:50%;background:rgba(255,255,255,.85);animation:bs-blink2 1.1s ease-in-out infinite}
#boot-splash .bs-dots i:nth-child(2){animation-delay:.18s}
#boot-splash .bs-dots i:nth-child(3){animation-delay:.36s}
@keyframes bs-pop{0%{transform:scale(.4);opacity:0}60%{transform:scale(1.08);opacity:1}100%{transform:scale(1);opacity:1}}
@keyframes bs-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-9px)}}
@keyframes bs-rise{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
@keyframes bs-blink{0%,93%,100%{transform:scaleY(1)}96%{transform:scaleY(.12)}}
@keyframes bs-wink{0%,84%,100%{transform:scaleY(1)}90%{transform:scaleY(.08)}}
@keyframes bs-blink2{0%,100%{opacity:.35;transform:scale(.8)}50%{opacity:1;transform:scale(1)}}
@media (prefers-reduced-motion:reduce){#boot-splash *{animation-duration:.01s!important;animation-iteration-count:1!important}}
</style>
<svg class="bs-mascot" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" aria-label="Lexify">
<g fill="#7FC98B"><ellipse cx="80" cy="54" rx="11" ry="9" transform="rotate(-20 80 54)"/><ellipse cx="120" cy="54" rx="11" ry="9" transform="rotate(20 120 54)"/></g>
<circle cx="100" cy="112" r="64" fill="#8CD3C0"/>
<ellipse cx="100" cy="130" rx="52" ry="40" fill="#9EDECC"/>
<ellipse cx="64" cy="126" rx="12" ry="8" fill="#F4A6C2"/><ellipse cx="136" cy="126" rx="12" ry="8" fill="#F4A6C2"/>
<g class="bs-eye-l" fill="#1b2430"><ellipse cx="81" cy="106" rx="9" ry="12"/><circle cx="78" cy="101" r="3.2" fill="#fff"/></g>
<g class="bs-eye-r" fill="#1b2430"><ellipse cx="119" cy="106" rx="9" ry="12"/><circle cx="116" cy="101" r="3.2" fill="#fff"/></g>
<path d="M86 126 q14 15 28 0" fill="none" stroke="#1b2430" stroke-width="5" stroke-linecap="round"/>
</svg>
<div class="bs-word">Lexify</div>
<div class="bs-dots"><i></i><i></i><i></i></div></div>`;
  const full = `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#F2F2F7" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#000000" media="(prefers-color-scheme: dark)">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Lexify">
<link rel="manifest" href="manifest.webmanifest">
<script src="firebase-config.js"></script>
<script src="https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js" defer></script>
<script src="https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js" defer></script>
<script src="https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js" defer></script>
<link rel="icon" type="image/png" href="icons/icon-192.png">
<link rel="apple-touch-icon" href="icons/icon-192.png">
<title>Lexify</title>
${fonts}
<style>
:root{padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px);box-sizing:border-box}
${css}
</style>
</head>
<body>
${splash}
${body}
<script>
${js}
</script>
<script>
(function(){var s=document.getElementById('boot-splash');if(!s)return;var done=false;function hide(){if(done)return;done=true;s.classList.add('gone');setTimeout(function(){if(s&&s.parentNode)s.parentNode.removeChild(s);},720);}setTimeout(hide,1500);window.addEventListener('load',function(){setTimeout(hide,350);});})();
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

/* Пакет zt «Тактические фоны»: 3 сцены для линейки «Спецназ» */
(() => {
  'use strict';
  const arr = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const rep = (n, f) => arr(n, f).join('');
  const r1 = v => Math.round(v * 10) / 10;
  const rn = (i, k) => { const x = Math.sin(i * 127.1 + (k || 0) * 311.7) * 43758.5453; return x - Math.floor(x); };
  const fallG = (cls, pts, el) => [0, 1].map(k => `<g class="${cls}${k ? ' d2' : ''}">${pts.filter((_, i) => i % 2 === k).map(el).join('')}</g>`).join('');
  const cloud = (x, y, s, d, c) => `<g class="drift${d ? ' d2' : ''}"><g transform="translate(${x} ${y}) scale(${s})" fill="${c || '#fff'}" opacity=".9"><ellipse rx="30" ry="10"/><ellipse cx="12" cy="-7" rx="17" ry="10"/><ellipse cx="-12" cy="-4" rx="13" ry="8"/></g></g>`;

  /* деревянный ящик */
  const crate = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><rect width="30" height="26" rx="2" fill="#C98B4A" stroke="#8A5A2B" stroke-width="2"/><path d="M2 2l26 22M28 2 2 24" stroke="#A86F36" stroke-width="3"/><rect width="30" height="26" rx="2" fill="none" stroke="#8A5A2B" stroke-width="3"/></g>`;
  /* бочка */
  const barrel = (x, y, c, d) => `<g transform="translate(${x} ${y})"><rect x="-10" y="-28" width="20" height="28" rx="4" fill="${c}"/><path d="M-10-20h20M-10-8h20" stroke="${d}" stroke-width="2.5"/><ellipse cy="-28" rx="10" ry="3" fill="${d}"/></g>`;
  /* контейнер с рёбрами */
  const cont = (x, y, w, h, c, d) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${c}"/><path d="${rep(Math.floor(w / 7) - 1, i => `M${x + 7 + i * 7} ${y + 3}v${h - 6}`)}" stroke="${d}" stroke-width="2"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="none" stroke="${d}" stroke-width="2"/>`;
  /* пальма */
  const lf = a => `<path d="M0 0C10-12 26-12 38-2 24-6 12-4 0 0Z" transform="rotate(${a})"/>`;
  const palm = (x, y, s) => `<g class="wobble d2"><g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0C-2-30 3-52 14-70" fill="none" stroke="#9A6A3C" stroke-width="7" stroke-linecap="round"/><g transform="translate(14 -70)" fill="#4FA85C">${[-50, -12, 24].map(lf).join('')}<g transform="scale(-1 1)">${[-50, -12, 24].map(lf).join('')}</g><circle cx="-3" cy="4" r="4" fill="#7A4A22"/><circle cx="4" cy="5" r="4" fill="#7A4A22"/></g></g></g>`;
  /* бетонный блок */
  const block = (x, y, w) => `<g transform="translate(${x} ${y})"><path d="M0 0h${w}l-4-18h-${w - 8}Z" fill="#9AA3AE"/><path d="M4-18h${w - 8}l-1-4h-${w - 10}Z" fill="#F4F8FC"/><path d="M${w * .3} -4h${w * .4}" stroke="#7D8794" stroke-width="2"/></g>`;

  SCENES.push(
    { id: 'zt_desert', name: 'Пустынный квартал', price: 450 },
    { id: 'zt_port', name: 'Склад у порта', price: 650 },
    { id: 'zt_snowbase', name: 'Заснеженная база', price: 850 },
  );
  SCENES.sort((a, b) => a.price - b.price);

  Object.assign(SCENE_ART, {
    zt_desert: u => sky(u, '#F5B865', '#FFF1D4')
      + `<style>@keyframes ${u}tw{0%{transform:translate(-60px,0) rotate(0)}100%{transform:translate(470px,0) rotate(1080deg)}}.${u}tw{transform-box:fill-box;transform-origin:center;animation:${u}tw 13s linear infinite}</style>`
      + `<circle class="glow" cx="300" cy="44" r="20" fill="#FFE27A"/><circle cx="300" cy="44" r="30" fill="#FFE27A" opacity=".25"/>`
      + cloud(110, 34, .7, 1, '#FFF6E6')
      /* дальние дома */
      + `<path d="M0 120h40v-18h30v18h24v52H0Z" fill="#E7C08A"/><path d="M300 118h30v-14h28v14h42v54H300Z" fill="#E7C08A"/>`
      /* дом с куполом слева */
      + `<rect x="46" y="96" width="92" height="76" fill="#F0CF98"/><rect x="46" y="96" width="92" height="6" fill="#DDB57A"/>`
      + `<path d="M64 96a28 28 0 0 1 56 0Z" fill="#5FA3B8"/><path d="M92 68v-8" stroke="#C9963F" stroke-width="3" stroke-linecap="round"/><circle cx="92" cy="58" r="3" fill="#E2B04A"/><path d="M70 92a22 22 0 0 1 18-20" fill="none" stroke="#8CC4D4" stroke-width="3" stroke-linecap="round"/>`
      + `<path d="M58 172v-34a12 12 0 0 1 24 0v34Z" fill="#7A4E2E"/><path d="M98 124a8 8 0 0 1 16 0v12h-16Z" fill="#5A3A24"/><path d="M122 124a6 6 0 0 1 12 0v12h-12Z" fill="#5A3A24"/>`
      /* стена с аркой справа */
      + `<rect x="250" y="88" width="96" height="84" fill="#EFC892"/><rect x="250" y="88" width="96" height="6" fill="#D9AE73"/>`
      + `<path d="M300 172v-40a18 18 0 0 1 36 0v40Z" fill="#B88350"/><path d="M306 172v-38a12 12 0 0 1 24 0v38Z" fill="#6E4628"/>`
      + `<rect x="262" y="104" width="16" height="18" rx="2" fill="#5A3A24"/><path d="M258 122h24" stroke="#B88350" stroke-width="3"/>`
      /* навес */
      + `<g class="wobble"><path d="M254 132h42l6 14h-54Z" fill="#E4573D"/><path d="${rep(4, i => `M${260 + i * 12} 132l2 14`)}" stroke="#FFF1D4" stroke-width="5"/><path d="M248 146q6 5 9 0q6 5 9 0q6 5 9 0q6 5 9 0q6 5 9 0q6 5 9 0" fill="#E4573D"/></g>`
      + `<path d="M254 132v40M296 132v40" stroke="#8A5A2B" stroke-width="2.5"/>`
      /* навес-тент слева */
      + `<g class="wobble d2"><path d="M136 120l40 10v6l-40-6Z" fill="#3FA796"/><path d="M144 122l2 9M156 125l2 9M168 128l2 8" stroke="#E8F6F2" stroke-width="3"/></g><path d="M176 130v42" stroke="#8A5A2B" stroke-width="2.5"/>`
      + palm(360, 172, .95)
      /* земля */
      + `<rect y="168" width="400" height="52" fill="#E9C487"/><path d="M0 168h400" stroke="#D4A86A" stroke-width="3"/><path d="M40 190q30-6 60 0M290 196q40-7 80 0M150 210q50-5 100 0" fill="none" stroke="#D6AD70" stroke-width="2.5" stroke-linecap="round"/>`
      + crate(14, 146, 1) + crate(40, 152, .78) + crate(22, 124, .8) + crate(340, 146, 1) + crate(318, 154, .7)
      /* перекати-поле */
      + `<g class="${u}tw"><g transform="translate(0 198)" stroke="#A67C3A" stroke-width="1.6" fill="none"><circle r="10" stroke="#B88A45"/><path d="M-10 0h20M0-10v20M-7-7l14 14M7-7l-14 14"/></g></g>`
      /* песок в воздухе */
      + [0, 1].map(k => `<g class="drift${k ? ' d2' : ''}" opacity=".55">${rep(9, i => `<circle cx="${r1(20 + rn(i, k + 1) * 360)}" cy="${r1(60 + rn(i, k + 5) * 100)}" r="${r1(1 + rn(i, k + 9) * 1.4)}" fill="#C9944E"/>`)}</g>`).join(''),

    zt_port: u => sky(u, '#7DB8E6', '#FFE2C2')
      + `<style>@keyframes ${u}boat{0%{transform:translate(-80px,0)}100%{transform:translate(460px,0)}}.${u}boat{animation:${u}boat 27s linear infinite}</style>`
      + cloud(80, 36, .8) + cloud(250, 26, .65, 1)
      + `<g class="${u}boat"><g transform="translate(0 150)"><path d="M-16 6h32l-5 8h-22Z" fill="#2B2B33"/><rect x="-10" y="-6" width="20" height="10" fill="#D2463A"/><path d="M0 6V-16l12 12Z" fill="#F4F4F4"/></g></g>`
      /* маяк вдали */
      + `<path d="M336 132l4-46h10l4 46Z" fill="#F4F4F4"/><path d="M337 118h16M338 104h14" stroke="#E04848" stroke-width="5"/><rect x="338" y="78" width="14" height="9" fill="#3D4A5C"/><path d="M336 78l9-7 9 7Z" fill="#E04848"/><circle class="pulse" cx="345" cy="83" r="7" fill="#FFE27A" opacity=".85"/>`
      /* море */
      + `<rect y="130" width="400" height="40" fill="#3D8FC4"/>`
      + `<g class="waves"><path d="${rep(9, i => `M${i * 48 - 10} 140q12-4 24 0`)}" fill="none" stroke="#A9DCF5" stroke-width="2" stroke-linecap="round"/></g>`
      + `<g class="waves d2"><path d="${rep(8, i => `M${i * 52 + 14} 154q14-4 28 0`)}" fill="none" stroke="#8ACCEE" stroke-width="2" stroke-linecap="round"/><path d="M342 136v12M348 138v8" stroke="#FFE27A" stroke-width="2" opacity=".6"/></g>`
      /* кран */
      + `<g stroke="#F2B233" stroke-width="4" fill="none"><path d="M286 168V50M306 168V50"/><path d="${rep(6, i => `M286 ${60 + i * 18}l20 18`)}" stroke-width="2"/><path d="M220 50h112M234 50l52-22 20 22"/></g><rect x="282" y="40" width="28" height="14" rx="2" fill="#E0962A"/><rect x="290" y="43" width="10" height="7" fill="#CFEAF8"/><rect x="316" y="50" width="16" height="12" fill="#5A6576"/><circle class="pulse d2" cx="296" cy="36" r="3.5" fill="#FF4A3D"/>`
      + `<path d="M232 52v36" stroke="#3D4A5C" stroke-width="1.5"/>` + cont(216, 88, 32, 16, '#3E8E5A', '#2E6C44')
      /* контейнеры слева */
      + cont(10, 112, 60, 28, '#D2463A', '#A33229') + cont(66, 112, 50, 28, '#2F78B8', '#235C8E')
      + cont(20, 84, 56, 28, '#F2B233', '#C98E1F') + cont(-4, 140, 56, 30, '#3E8E5A', '#2E6C44') + cont(54, 140, 62, 30, '#D2463A', '#A33229')
      /* причал */
      + `<rect y="166" width="400" height="54" fill="#9B9590"/><rect y="164" width="400" height="7" fill="#B8B1AA"/><path d="${rep(10, i => `M${i * 44} 171v49`)}" stroke="#8A847F" stroke-width="1.5"/><path d="M0 168h400" stroke="#F2B233" stroke-width="2" stroke-dasharray="14 10"/>`
      + `<rect x="128" y="158" width="10" height="10" rx="2" fill="#3D4A5C"/><path d="M128 160h10" stroke="#5A6576" stroke-width="2"/>`
      + barrel(340, 176, '#2F78B8', '#235C8E') + barrel(362, 180, '#D2463A', '#A33229') + barrel(350, 202, '#3E8E5A', '#2E6C44') + barrel(38, 196, '#F2B233', '#C98E1F')
      + `<g transform="translate(296 184)"><rect width="34" height="5" fill="#B88350"/><rect y="9" width="34" height="5" fill="#B88350"/><rect x="2" y="5" width="4" height="4" fill="#8A5A2B"/><rect x="28" y="5" width="4" height="4" fill="#8A5A2B"/></g>`
      /* чайка */
      + `<g class="drift d2"><path d="M150 62q6-7 12 0q6-7 12 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle cx="162" cy="63" r="2" fill="#fff"/></g><g class="drift"><path d="M196 44q4-5 8 0q4-5 8 0" fill="none" stroke="#F4F8FC" stroke-width="2" stroke-linecap="round"/></g>`,

    zt_snowbase: u => sky(u, '#9FC0DE', '#E9F1F8')
      + cloud(70, 28, .7, 0, '#F2F7FC') + cloud(300, 22, .6, 1, '#F2F7FC')
      + `<path d="M-10 120 40 74l30 26 46-48 52 60 40-30 50 38H-10Z" fill="#C3D3E4"/><path d="M106 52l-14 16 10-2 8 6 6-8 6 2Z" fill="#fff"/><path d="M200 82l-10 9 8-1 6 4 6-4 6 1Z" fill="#fff"/>`
      + `<path d="M230 120l60-56 50 40 70-34v50Z" fill="#B3C6DA"/><path d="M290 64l-14 13 9-2 6 5 6-4 7 2Z" fill="#fff"/>`
      + pine(48, 150, .55, 1) + pine(232, 128, .4, 1)
      /* ангары */
      + `<path d="M40 170v-38a42 38 0 0 1 84 0v38Z" fill="#7C8F86"/><path d="M40 132a42 38 0 0 1 84 0" fill="none" stroke="#fff" stroke-width="7"/><path d="M58 107v63M82 96v74M106 107v63" stroke="#6A7C73" stroke-width="2"/><rect x="62" y="140" width="40" height="30" fill="#4F5E57"/><path d="${rep(4, i => `M62 ${146 + i * 7}h40`)}" stroke="#5E6E66" stroke-width="2"/>`
      + `<path d="M132 170v-24a26 24 0 0 1 52 0v24Z" fill="#8C9C94"/><path d="M132 146a26 24 0 0 1 52 0" fill="none" stroke="#fff" stroke-width="5"/><rect x="146" y="152" width="24" height="18" fill="#56655E"/>`
      /* вышка */
      + `<g stroke="#5E6A78" stroke-width="3" fill="none"><path d="M286 172l8-80M326 172l-8-80"/><path d="M290 150h32M288 162l34-22M292 120h28M290 140l28-20" stroke-width="2"/></g>`
      + `<rect x="284" y="72" width="44" height="22" rx="2" fill="#6E7C8C"/><rect x="290" y="77" width="32" height="10" fill="#CFEAF8"/><path d="M280 72l26-12 26 12Z" fill="#4F5B6B"/><path d="M282 71l24-10 24 10" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M306 60v-10" stroke="#3D4A5C" stroke-width="2"/>`
      + `<circle class="pulse" cx="306" cy="48" r="5" fill="#FF4A3D"/><circle class="blink-slow" cx="306" cy="48" r="10" fill="#FF4A3D" opacity=".3"/>`
      /* забор */
      + `<path d="M190 150h86M190 160h86M340 150h60M340 160h60" stroke="#7D8794" stroke-width="1.5"/><path d="${rep(5, i => `M${194 + i * 20} 146v24`)}${rep(4, i => `M${346 + i * 18} 146v24`)}" stroke="#5E6A78" stroke-width="2.5"/>`
      /* снег на земле */
      + `<rect y="168" width="400" height="52" fill="#F1F6FB"/><path d="M0 170q50-6 100 0t100 0 100 0 100 0v6H0Z" fill="#FFFFFF"/><path d="M30 196q30-5 60 0M300 202q40-6 80 0M160 214q40-4 80 0" fill="none" stroke="#D6E2EE" stroke-width="2.5" stroke-linecap="round"/>`
      + block(8, 186, 42) + block(52, 180, 34) + block(326, 184, 40) + block(352, 204, 44)
      + `<g transform="translate(20 152)"><rect width="16" height="16" fill="#6E7C5A"/><rect y="-2" width="16" height="4" fill="#fff"/></g>`
      /* падающий снег */
      + fallG('snowfall', arr(22, i => [r1(8 + rn(i, 2) * 384), r1(-10 + rn(i, 3) * 150), r1(1.4 + rn(i, 4) * 1.8)]), p => `<circle cx="${p[0]}" cy="${p[1]}" r="${p[2]}" fill="#fff"/>`),
  });
})();

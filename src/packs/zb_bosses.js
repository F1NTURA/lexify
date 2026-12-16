/* =====================================================================
   Пакет zb — ещё четыре босса и их трофеи
   ===================================================================== */
(() => {
  'use strict';
  const shadow = `<ellipse cx="100" cy="200" rx="62" ry="8" fill="#000" opacity=".16"/>`;
  /* спираль из полукругов растущего радиуса вокруг (x, y) */
  const spiral = (x, y, n, k, col, w) => {
    let d = `M${x - k / 2} ${y}`;
    for (let i = 1; i <= n; i++) d += `a${i * k} ${i * k} 0 0 1 ${(i % 2 ? 2 : -2) * i * k} 0`;
    return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
  };
  /* вращение спирали вокруг её центра: невидимый круг задаёт рамку группы */
  const spinSpiral = (x, y, r, n, k, col, w) => `<g class="spin fast"><circle cx="${x}" cy="${y}" r="${r}" fill="none"/>${spiral(x, y, n, k, col, w)}</g>`;

  BOSSES.push(
    { id: 'zb_scroll', name: 'Листалка', hp: 17, taunt: 'Ещё одно видео — и потом учить. Честно-честно!', trophy: 'zb_t_phone' },
    { id: 'zb_typo', name: 'Опечатка', hp: 18, taunt: 'Пишы как хочеш, никто ни заметит!', trophy: 'zb_t_blot' },
    { id: 'zb_false', name: 'Ложный друг', hp: 19, taunt: 'Я похож на знакомое слово. Доверься мне…', trophy: 'zb_t_mask' },
    { id: 'zb_deadline', name: 'Дедлайн', hp: 20, taunt: 'Тик-так! Сдавать через пять минут!', trophy: 'zb_t_alarm' }
  );

  Object.assign(BOSS_ART, {
    /* телефон-гипнотизёр: глаза-спирали, лента и вечное «99+» */
    zb_scroll: () => shadow
      + `<path d="M84 184v12M116 184v12" stroke="#2B2B33" stroke-width="10" stroke-linecap="round"/><ellipse cx="80" cy="198" rx="11" ry="6" fill="#2B2B33"/><ellipse cx="120" cy="198" rx="11" ry="6" fill="#2B2B33"/>`
      + `<path d="M48 124q-24 8-28 34M152 116q24-8 28-40" fill="none" stroke="#2B2B33" stroke-width="10" stroke-linecap="round"/><circle cx="180" cy="72" r="8" fill="#2B2B33"/>`
      + `<rect x="44" y="22" width="112" height="168" rx="24" fill="#2B2B33"/><rect x="53" y="36" width="94" height="142" rx="13" fill="#5E5CE6"/><rect x="86" y="27" width="28" height="5" rx="2.5" fill="#46464F"/>`
      + `<g fill="#7F7DF2"><rect x="62" y="44" width="76" height="12" rx="5"/><rect x="62" y="146" width="76" height="12" rx="5"/><rect x="62" y="164" width="48" height="8" rx="4"/></g>`
      + `<circle cx="78" cy="88" r="17" fill="#fff"/><circle cx="122" cy="88" r="17" fill="#fff"/>`
      + spinSpiral(78, 88, 13, 5, 2.4, '#23232B', 2.6) + spinSpiral(122, 88, 13, 5, 2.4, '#23232B', 2.6)
      + `<path d="M74 114h52q-3 22-26 22t-26-22Z" fill="#23232B"/><ellipse cx="100" cy="129" rx="11" ry="5" fill="#FF7AB6"/><path d="M80 114h40v5H80Z" fill="#fff"/>`
      + `<g class="pulse"><circle cx="154" cy="28" r="15" fill="#FF453A"/><text x="154" y="32.500" text-anchor="middle" font-size="11" font-weight="800" fill="#fff" font-family="Nunito, ui-rounded, system-ui, sans-serif">99+</text></g>`
      + `<g class="floaty"><path d="${HEART}" transform="translate(24 66) scale(.7)" fill="#FF375F"/><path d="${HEART}" transform="translate(34 36) scale(.45)" fill="#FF7AB6"/></g>`,

    /* клякса с пером в макушке, разными глазами и неправильными буквами вокруг */
    zb_typo: () => shadow
      + `<ellipse cx="100" cy="196" rx="54" ry="8" fill="#2E3A8C"/>`
      + `<g fill="#2E3A8C"><rect x="66" y="150" width="15" height="48" rx="7.500"/><rect x="94" y="160" width="14" height="38" rx="7"/><rect x="122" y="150" width="13" height="32" rx="6.500"/><circle cx="128" cy="190" r="6"/>`
      + `<circle cx="100" cy="114" r="62"/><circle cx="48" cy="96" r="16"/><circle cx="152" cy="132" r="14"/><circle cx="138" cy="62" r="18"/>`
      + `<circle cx="26" cy="64" r="6"/><circle cx="176" cy="88" r="5"/><circle cx="180" cy="160" r="7"/><circle cx="20" cy="150" r="4.500"/></g>`
      + `<ellipse cx="70" cy="74" rx="16" ry="8" transform="rotate(-32 70 74)" fill="#4A58B8"/>`
      + `<path d="M136 52 176 4c10 16 2 36-18 46Z" fill="#fff"/><path d="M136 52 170 12" stroke="#C9D1EA" stroke-width="2.500" stroke-linecap="round"/>`
      + `<circle cx="78" cy="108" r="19" fill="#fff"/><circle cx="126" cy="102" r="12" fill="#fff"/><circle cx="84" cy="112" r="8" fill="#23232B"/><circle cx="122" cy="98" r="5.500" fill="#23232B"/>`
      + `<path d="M70 144q6-7 12 0t12 0 12 0 12 0 12 0" fill="none" stroke="#fff" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/>`
      + `<g class="floaty" font-family="Nunito, ui-rounded, system-ui, sans-serif" font-weight="800" fill="#8EA2FF"><text x="14" y="40" font-size="28">ъ</text><text x="168" y="124" font-size="24">ё</text><text x="4" y="122" font-size="20">й</text></g>`,

    /* привидение с доброй маской на палочке, а за ней — хитрый прищур */
    zb_false: () => shadow
      + `<path d="M40 192V110a60 60 0 0 1 120 0v82l-15-12-15 12-15-12-15 12-15-12-15 12-15-12Z" fill="#ECE6FF" stroke="#B9A8F0" stroke-width="4" stroke-linejoin="round"/>`
      + `<path d="M58 72q12-22 34-26" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".8"/>`
      + `<ellipse cx="80" cy="108" rx="8" ry="10" fill="#23232B"/><ellipse cx="116" cy="108" rx="8" ry="10" fill="#23232B"/><circle cx="82" cy="111" r="2.500" fill="#fff"/><circle cx="118" cy="111" r="2.500" fill="#fff"/>`
      + `<path d="M68 101q12-6 24 0V96H68ZM104 101q12-6 24 0V96h-24Z" fill="#ECE6FF"/><path d="M68 101q12-6 24 0M104 101q12-6 24 0" fill="none" stroke="#7A68C9" stroke-width="4" stroke-linecap="round"/>`
      + `<ellipse cx="66" cy="126" rx="9" ry="5" fill="#FFB3C8" opacity=".8"/><ellipse cx="130" cy="126" rx="9" ry="5" fill="#FFB3C8" opacity=".8"/>`
      + `<path d="M86 134q14 8 28-6" fill="none" stroke="#23232B" stroke-width="4" stroke-linecap="round"/>`
      + `<path d="M156 150q18 2 22-14" fill="none" stroke="#ECE6FF" stroke-width="16" stroke-linecap="round"/><path d="M176 140 162 92" stroke="#8A5A2B" stroke-width="5" stroke-linecap="round"/>`
      + `<g transform="rotate(10 160 72)"><path d="M134 64q26-14 52 0-2 22-26 24-24-2-26-24Z" fill="#FFC93C" stroke="#E0A21C" stroke-width="3" stroke-linejoin="round"/><ellipse cx="149" cy="70" rx="6" ry="4.500" fill="#B88500"/><ellipse cx="171" cy="70" rx="6" ry="4.500" fill="#B88500"/><path d="M148 79q12 9 24 0" fill="none" stroke="#B88500" stroke-width="3.500" stroke-linecap="round"/></g>`
      + `<circle cx="176" cy="142" r="9" fill="#ECE6FF" stroke="#B9A8F0" stroke-width="3"/>`,

    /* будильник: звенит, сердится и показывает без одной минуты */
    zb_deadline: () => shadow
      + `<path d="M64 178 50 198M136 178l14 20" stroke="#7A1A14" stroke-width="11" stroke-linecap="round"/>`
      + `<g class="wag" style="transform-origin:100px 50px"><ellipse cx="54" cy="44" rx="27" ry="19" transform="rotate(-32 54 44)" fill="#FFC93C"/><ellipse cx="146" cy="44" rx="27" ry="19" transform="rotate(32 146 44)" fill="#FFC93C"/><rect x="96.500" y="14" width="7" height="34" rx="3.500" fill="#B88500"/><circle cx="100" cy="13" r="8" fill="#FFC93C"/></g>`
      + `<circle cx="100" cy="118" r="74" fill="#E5383B"/><circle cx="100" cy="118" r="70" fill="none" stroke="#B0281E" stroke-width="5"/><circle cx="100" cy="118" r="58" fill="#FFF7E6"/>`
      + Array.from({ length: 12 }, (_, i) => `<path d="M100 66v${i % 3 ? 5 : 9}" transform="rotate(${i * 30} 100 118)" stroke="#C9B48A" stroke-width="${i % 3 ? 3 : 4.500}" stroke-linecap="round"/>`).join('')
      + `<path d="M100 122 98 86M100 122l-10-14" stroke="#33333D" stroke-width="4" stroke-linecap="round"/><circle cx="100" cy="122" r="4.500" fill="#33333D"/>`
      + `<path d="M62 100l20 8M138 100l-20 8" stroke="#7A1A14" stroke-width="6" stroke-linecap="round"/><circle cx="74" cy="118" r="9" fill="#23232B"/><circle cx="126" cy="118" r="9" fill="#23232B"/><circle cx="77" cy="115" r="3" fill="#fff"/><circle cx="129" cy="115" r="3" fill="#fff"/>`
      + `<path d="M80 146q20-16 40 0q-20 22-40 0Z" fill="#7A1A14"/><path d="M86 143h28l-3 5H89Z" fill="#fff"/>`
      + `<g class="pulse" font-family="Nunito, ui-rounded, system-ui, sans-serif" font-weight="900" fill="#E5383B"><text x="4" y="112" font-size="34">!</text><text x="184" y="104" font-size="30">!</text></g>`,
  });

  /* трофеи: не продаются, выпадают только за победу */
  ITEMS.push(
    { id: 'zb_t_phone', slot: 'hand', name: 'Гипнофон', price: 0, rar: 'l', boss: 'zb_scroll', shop: false, vb: '150 136 68 84' },
    { id: 'zb_t_blot', slot: 'neck', name: 'Кулон-клякса', price: 0, rar: 'l', boss: 'zb_typo', shop: false, vb: '80 140 80 72' },
    { id: 'zb_t_mask', slot: 'eyes', name: 'Маска Ложного друга', price: 0, rar: 'l', boss: 'zb_false', shop: false, vb: '56 66 164 60' },
    { id: 'zb_t_alarm', slot: 'watch', name: 'Будильник Дедлайна', price: 0, rar: 'l', boss: 'zb_deadline', shop: false }
  );

  Object.assign(ITEM_ART, {
    zb_t_phone: () => `<g transform="rotate(14 184 178)"><rect x="167" y="146" width="36" height="62" rx="8" fill="#2B2B33"/><rect x="171" y="154" width="28" height="46" rx="4" fill="#5E5CE6"/>`
      + spinSpiral(185, 177, 11, 4, 2.2, '#fff', 2.2) + `<circle cx="201" cy="149" r="5" fill="#FF453A" class="pulse"/></g>`,
    zb_t_blot: () => `<path d="M90 150q30 36 60 0" fill="none" stroke="#2B2B33" stroke-width="3" stroke-linecap="round"/>`
      + `<path d="M120 168c-9 13-14 20-14 27a14 14 0 0 0 28 0c0-7-5-14-14-27Z" fill="#2E3A8C" stroke="#FFC93C" stroke-width="2.500" stroke-linejoin="round"/>`
      + `<ellipse cx="114" cy="190" rx="3" ry="5" transform="rotate(20 114 190)" fill="#6F7FD6"/><circle cx="127" cy="200" r="2.500" fill="#fff"/>`,
    zb_t_mask: () => `<path fill-rule="evenodd" d="M64 90q24-16 56-6 32-10 56 6-1 22-17 28-18 6-39-8-21 14-39 8-16-6-17-28ZM85 100a13 10 0 1 0 26 0a13 10 0 1 0-26 0ZM129 100a13 10 0 1 0 26 0a13 10 0 1 0-26 0Z" fill="#7C3AED" stroke="#FFC93C" stroke-width="3" stroke-linejoin="round"/>`
      + `<circle cx="120" cy="86" r="4.500" fill="#FFC93C"/><path d="M174 92c12-20 28-28 40-26-6 14-22 24-40 26Z" fill="#FF5C8A"/><path d="M176 90q18-12 34-22" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/>`,
    zb_t_alarm: () => `<rect x="-12" y="-5" width="24" height="10" rx="3" fill="#B0281E"/><circle cx="-6.500" cy="-9" r="4" fill="#FFC93C"/><circle cx="6.500" cy="-9" r="4" fill="#FFC93C"/>`
      + `<circle r="9.500" fill="#E5383B"/><circle r="6.800" fill="#FFF7E6"/><path d="M0 0V-4.800M0 0l3 1.600" stroke="#33333D" stroke-width="1.600" stroke-linecap="round"/>`,
  });
})();

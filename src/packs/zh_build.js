/* =====================================================================
   Studiare — пакет zh: «Мой участок» — картинки построек на сцене
   Три линейки улучшений: дом (слева), транспорт (справа на земле), небо.
   Каждая картинка рисуется в локальных координатах:
     дом и транспорт — (0,0) это центр основания на земле, рисунок вверх (y < 0);
     небо — (0,0) это центр предмета.
   x, y — куда поставить точку (0,0) на сцене 400×220; box — рамка рисунка
   [minX, minY, maxX, maxY] в локальных координатах (для превью в списке);
   move — как предмет движется в небе: float (парит), drift (плывёт вбок), fly (пролетает), t — секунд на пролёт.
   Логика и интерфейс — в src/feat/build.js.
   ===================================================================== */
(() => {
  'use strict';

  const r1 = v => Math.round(v * 10) / 10;
  const GROUND = 184;   // основание дома
  const ROAD = 200;     // низ колёс
  /* мягкая тень на земле */
  const sh = (rx, cx) => `<ellipse cx="${cx || 0}" cy="0" rx="${rx}" ry="${r1(rx * 0.11 + 1)}" fill="#000" opacity=".14"/>`;
  const wheel = (x, y, r, hub) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#2B2B33"/><circle cx="${x}" cy="${y}" r="${r1(r * 0.46)}" fill="${hub || '#C9CED8'}"/>`;
  /* дым из трубы: три клуба, анимация zb-smoke (стили — в feat/build.js) */
  const smoke = (x, y) => [0, 1, 2].map(i => `<circle class="zb-smoke zb-d${i}" cx="${r1(x + i * 2.5)}" cy="${y - i * 7}" r="${r1(3 + i * 1.3)}" fill="#fff" opacity="${r1(0.9 - i * 0.2)}"/>`).join('');
  /* окно с переплётом */
  const win = (x, y, w, h, frame) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.5" fill="#BFE6FF" stroke="${frame}" stroke-width="2"/><path d="M${r1(x + w / 2)} ${y}v${h}M${x} ${r1(y + h / 2)}h${w}" stroke="${frame}" stroke-width="1.2"/>`;
  /* окно-арка */
  const arch = (x, y, w, h, fill) => `<path d="M${x} ${y + h}V${y + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V${y + h}Z" fill="${fill}"/>`;
  /* зубцы стены */
  const crenels = (x0, x1, y, n, w, h, fill) => Array.from({ length: n }, (_, i) => `<rect x="${r1(x0 + i * (x1 - x0 - w) / (n - 1))}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`).join('');
  /* бантик на хвосте змея */
  const bow = (cx, cy) => `M${cx - 4} ${cy - 2} ${cx} ${cy} ${cx - 4} ${cy + 2}ZM${cx + 4} ${cy - 2} ${cx} ${cy} ${cx + 4} ${cy + 2}Z`;

  /* ---------- дом: шалаш → … → замок ---------- */
  const house = [
    { id: 'zh_h1', name: 'Шалаш', price: 80, x: 64, y: GROUND, box: [-28, -45, 28, 4],
      art: () => sh(27)
        + `<path d="M-25 0Q-13-18 0-36Q13-18 25 0Z" fill="#C99A5B"/><path d="M0-36Q13-18 25 0H0Z" fill="#000" opacity=".08"/>`
        + `<path d="M0-34-17 0M0-34-8 0M0-34 8 0M0-34 17 0" stroke="#A77840" stroke-width="1.6" opacity=".8"/>`
        + `<path d="M-7-44 5-30M7-44-5-30" stroke="#7A4A22" stroke-width="3" stroke-linecap="round"/>`
        + `<g fill="#5DBB63"><ellipse cx="-9" cy="-29" rx="9" ry="4.5" transform="rotate(-38 -9 -29)"/><ellipse cx="9" cy="-29" rx="9" ry="4.5" transform="rotate(38 9 -29)"/></g>`
        + `<ellipse cx="-15" cy="-14" rx="7" ry="3.5" transform="rotate(-58 -15 -14)" fill="#4AA552"/><ellipse cx="15" cy="-10" rx="6" ry="3" transform="rotate(58 15 -10)" fill="#4AA552"/>`
        + `<path d="M-8 0Q0-24 8 0Z" fill="#4A2E17"/>` },

    { id: 'zh_h2', name: 'Палатка с костром', price: 200, x: 62, y: GROUND, box: [-47, -51, 41, 4],
      art: () => sh(30, -12) + sh(12, 28)
        + `<path d="M-12-42v-7" stroke="#7A4A22" stroke-width="2.5" stroke-linecap="round"/><path d="M-12-50l9 3-9 3Z" fill="#FF453A"/>`
        + `<path d="M-38 0-12-42 14 0Z" fill="#F28C38"/><path d="M-12-42 14 0H2Z" fill="#000" opacity=".1"/>`
        + `<path d="M-12-42-21 0H-3Z" fill="#8C4A14"/><path d="M-12-42-3 0H3Z" fill="#FFB061"/>`
        + `<path d="M-38 0-46 3" stroke="#7A4A22" stroke-width="1.4" stroke-linecap="round"/>`
        + `<circle class="pulse" cx="28" cy="-8" r="10" fill="#FF9F0A" fill-opacity=".22"/>`
        + `<g fill="#9AA0A8"><circle cx="18" cy="-1" r="2.6"/><circle cx="23" cy="0" r="2.6"/><circle cx="33" cy="0" r="2.6"/><circle cx="38" cy="-1" r="2.6"/></g>`
        + `<path d="M19-2 37-7M19-7 37-2" stroke="#7A4A22" stroke-width="4" stroke-linecap="round"/>`
        + `<g class="flicker"><path class="zb-flame" d="M28-4C20-9 23-17 26-24C27-19 30-19 31-23C35-16 36-8 28-4Z" fill="#FF7A1A"/><path class="zb-flame" d="M28-5C24-8 25-12 27-16C28-13 30-13 30-15C32-11 32-7 28-5Z" fill="#FFE27A"/></g>`
        + `<g fill="#FFD23F"><circle class="twinkle" cx="23" cy="-29" r="1.2"/><circle class="twinkle d2" cx="33" cy="-33" r="1"/></g>` },

    { id: 'zh_h3', name: 'Деревянная хижина', price: 450, x: 64, y: GROUND, box: [-35, -55, 35, 4],
      art: () => sh(34)
        + `<rect x="-27" y="-31" width="54" height="31" fill="#B8763E"/>`
        + `<path d="M-27-25H27M-27-19H27M-27-13H27M-27-7H27" stroke="#8E5528" stroke-width="1.5"/>`
        + [-28, -22, -16, -10, -4].map(y => `<circle cx="-28" cy="${y}" r="3" fill="#D9A066" stroke="#8E5528" stroke-width="1.2"/><circle cx="28" cy="${y}" r="3" fill="#D9A066" stroke="#8E5528" stroke-width="1.2"/>`).join('')
        + `<path d="M-34-28 0-53 34-28Z" fill="#7A4424" stroke="#5E3218" stroke-width="3" stroke-linejoin="round"/><path d="M-23-31 0-47 23-31Z" fill="#9A5A30"/>`
        + `<path d="M-15-31 0-41.5 15-31" fill="none" stroke="#7A4424" stroke-width="1.2"/><circle cx="0" cy="-36" r="3.6" fill="#FFE7A8" stroke="#5E3218" stroke-width="1.4"/>`
        + `<rect x="-6" y="-20" width="12" height="20" rx="2" fill="#6B3A1C"/><circle cx="3" cy="-10" r="1.3" fill="#FFD23F"/>`
        + win(-22, -23, 10, 9, '#6B3A1C') + win(12, -23, 10, 9, '#6B3A1C') },

    { id: 'zh_h4', name: 'Домик с трубой', price: 900, x: 64, y: GROUND, box: [-36, -85, 36, 4],
      art: () => sh(35)
        + `<rect x="13" y="-60" width="9" height="26" fill="#B0463A"/><rect x="11.5" y="-63" width="12" height="4" rx="1" fill="#8C3328"/>`
        + smoke(17.5, -67)
        + `<rect x="-28" y="-36" width="56" height="36" fill="#FFE7C2"/><rect x="-28" y="-36" width="56" height="5" fill="#000" opacity=".06"/>`
        + `<path d="M-35-34 0-63 35-34Z" fill="#E5534B" stroke="#B8372F" stroke-width="3" stroke-linejoin="round"/>`
        + `<path d="M-23-40H23M-14-48H14" stroke="#C8433B" stroke-width="1.2"/><circle cx="0" cy="-53" r="4.5" fill="#BFE6FF" stroke="#fff" stroke-width="2"/>`
        + `<rect x="-21" y="-23" width="13" height="23" rx="6.5" fill="#3D7BFF"/><circle cx="-11" cy="-11" r="1.3" fill="#FFD23F"/><rect x="-23" y="-1.5" width="17" height="3" rx="1.5" fill="#C9B8A0"/>`
        + win(2, -28, 19, 14, '#fff')
        + `<rect x="1" y="-13" width="21" height="4" rx="1.5" fill="#8E5528"/><g><circle cx="5" cy="-14" r="2.2" fill="#FF7AB6"/><circle cx="11.5" cy="-14.5" r="2.2" fill="#FFD60A"/><circle cx="18" cy="-14" r="2.2" fill="#FF453A"/></g>` },

    { id: 'zh_h5', name: 'Коттедж с садом', price: 1600, x: 67, y: GROUND, box: [-55, -92, 51, 6],
      art: () => sh(50)
        + `<rect x="-45" y="-24" width="5" height="24" rx="2" fill="#7A4A22"/><circle cx="-42" cy="-32" r="12" fill="#49B567"/><circle cx="-37" cy="-42" r="9" fill="#5DC775"/><circle cx="-47" cy="-39" r="8" fill="#3FA35B"/>`
        + `<rect x="-22" y="-74" width="8" height="24" fill="#9A6A5C"/><rect x="-23.5" y="-77" width="11" height="4" rx="1" fill="#7A4E42"/>` + smoke(-18, -81)
        + `<rect x="-30" y="-50" width="56" height="50" fill="#BFD7F2"/><rect x="-30" y="-27" width="56" height="2.5" fill="#fff" opacity=".85"/>`
        + `<path d="M-37-48-2-74 33-48Z" fill="#4A5A78" stroke="#36435C" stroke-width="3" stroke-linejoin="round"/><circle cx="-2" cy="-58" r="4.2" fill="#FFF3C4" stroke="#fff" stroke-width="1.6"/>`
        + win(-24, -44, 13, 11, '#fff') + win(8, -44, 13, 11, '#fff') + win(-25, -21, 12, 11, '#fff') + win(12, -21, 12, 11, '#fff')
        + `<rect x="-7" y="-21" width="11" height="21" rx="5.5" fill="#E5534B"/><circle cx="1" cy="-10" r="1.2" fill="#FFD23F"/>`
        + `<ellipse cx="34" cy="-5" rx="10" ry="7" fill="#49B567"/><ellipse cx="44" cy="-4" rx="7" ry="5.5" fill="#3FA35B"/><ellipse cx="-27" cy="-4" rx="9" ry="5.5" fill="#49B567"/>`
        + `<g><circle cx="30" cy="-8" r="1.8" fill="#FF7AB6"/><circle cx="36" cy="-10" r="1.8" fill="#FFD60A"/><circle cx="41" cy="-6" r="1.8" fill="#FF7AB6"/><circle cx="46" cy="-8" r="1.8" fill="#fff"/><circle cx="-30" cy="-6" r="1.8" fill="#FFD60A"/><circle cx="-24" cy="-7" r="1.8" fill="#FF7AB6"/></g>`
        + `<path d="M-6 0H4L8 6H-10Z" fill="#E3D3B5"/>`
        + `<path d="M-52-5H-9M7-5H50" stroke="#fff" stroke-width="2"/>`
        + `<g fill="#fff" stroke="#D8D2C4" stroke-width=".8">` + [-51, -45, -39, -33, -27, -21, -15, -9, 6, 12, 18, 24, 30, 36, 42, 48].map(x => `<rect x="${x - 1.5}" y="-9" width="3" height="10" rx="1.5"/>`).join('') + `</g>` },

    { id: 'zh_h6', name: 'Дом с бассейном', price: 2800, x: 68, y: GROUND, box: [-57, -66, 53, 11],
      art: () => sh(50, -4)
        + `<path d="M38 0C40-18 38-36 34-52" fill="none" stroke="#9A6A3C" stroke-width="4.5" stroke-linecap="round"/>`
        + `<g fill="#3FB56A"><ellipse cx="23" cy="-50" rx="13" ry="3.8" transform="rotate(-24 23 -50)"/><ellipse cx="45" cy="-50" rx="13" ry="3.8" transform="rotate(24 45 -50)"/><ellipse cx="29" cy="-58" rx="11" ry="3.4" transform="rotate(-65 29 -58)"/><ellipse cx="40" cy="-58" rx="11" ry="3.4" transform="rotate(-115 40 -58)"/></g>`
        + `<circle cx="33" cy="-50" r="2" fill="#7A4A22"/><circle cx="36.5" cy="-49" r="2" fill="#7A4A22"/>`
        + `<rect x="-24" y="-56" width="46" height="24" fill="#fff"/><rect x="-28" y="-60" width="54" height="5" rx="1.5" fill="#3A3F4B"/>`
        + `<rect x="6" y="-55" width="14" height="22" fill="#C98A4B"/><path d="M10.5-55v22M15.5-55v22" stroke="#A86E37" stroke-width="1"/>`
        + `<rect x="-20" y="-52" width="22" height="15" fill="#8FD3FF" stroke="#3A3F4B" stroke-width="1.6"/><path d="M-9-52v15" stroke="#3A3F4B" stroke-width="1.2"/>`
        + `<rect x="-42" y="-33" width="70" height="33" fill="#F1EFEA"/><rect x="-46" y="-36" width="78" height="5" rx="1.5" fill="#3A3F4B"/>`
        + `<rect x="-38" y="-29" width="32" height="25" fill="#8FD3FF" stroke="#3A3F4B" stroke-width="1.6"/><path d="M-27.3-29v25M-16.6-29v25" stroke="#3A3F4B" stroke-width="1.2"/><path d="M-35-8-28-26" stroke="#fff" stroke-width="2" opacity=".5"/>`
        + `<rect x="4" y="-26" width="13" height="26" fill="#3A3F4B"/><rect x="6" y="-24" width="9" height="22" fill="#8FD3FF" opacity=".75"/>`
        + `<rect x="20" y="-7" width="6" height="7" fill="#C9C1B2"/><circle cx="23" cy="-10" r="5" fill="#49B567"/>`
        + `<rect x="-57" y="-3" width="48" height="13" rx="6" fill="#E8E2D4"/><rect x="-54" y="-1" width="42" height="9" rx="4.5" fill="#3CC3F0"/>`
        + `<g class="waves"><path d="M-44 2.5q3-2 6 0t6 0 6 0" fill="none" stroke="#fff" stroke-width="1.2" opacity=".75"/><path d="M-37 5.5q3-2 6 0t6 0" fill="none" stroke="#fff" stroke-width="1.2" opacity=".6"/></g>`
        + `<path d="M-15-5v7M-12-5v7" stroke="#C9CED8" stroke-width="1.2" stroke-linecap="round"/>` },

    { id: 'zh_h7', name: 'Вилла', price: 4500, x: 68, y: GROUND, box: [-57, -81, 57, 4],
      art: () => sh(55)
        + `<rect x="-51" y="-6" width="2" height="6" fill="#7A4A22"/><ellipse cx="-50" cy="-28" rx="6.5" ry="24" fill="#2E7D5B"/><ellipse cx="-49" cy="-28" rx="3" ry="19" fill="#3C9A6E" opacity=".7"/>`
        + `<rect x="49" y="-6" width="2" height="6" fill="#7A4A22"/><ellipse cx="50" cy="-26" rx="6" ry="22" fill="#2E7D5B"/><ellipse cx="51" cy="-26" rx="2.8" ry="17" fill="#3C9A6E" opacity=".7"/>`
        + `<rect x="-42" y="-44" width="64" height="44" fill="#FFF8EC"/><rect x="-42" y="-44" width="64" height="4" fill="#000" opacity=".05"/>`
        + `<path d="M-46-43-10-56 26-43Z" fill="#D9673B"/><path d="M-36-46.5H16M-24-50.5H4" stroke="#B9502A" stroke-width="1" opacity=".7"/>`
        + arch(-37, -40, 9, 13, '#6FB7E9') + arch(-22, -40, 9, 13, '#6FB7E9') + arch(-7, -40, 9, 13, '#6FB7E9')
        + `<rect x="-24" y="-28" width="13" height="2" rx="1" fill="#C9B79A"/><path d="M-23-27v-5M-20-27v-5M-17.5-27v-5M-15-27v-5M-12-27v-5" stroke="#C9B79A" stroke-width="1"/><rect x="-24" y="-33" width="13" height="1.6" rx=".8" fill="#C9B79A"/>`
        + arch(-37, -20, 9, 15, '#6FB7E9') + arch(-22, -24, 12, 24, '#8E5528') + arch(-5, -20, 9, 15, '#6FB7E9')
        + `<g fill="#FF5FA2"><circle cx="-42" cy="-38" r="3"/><circle cx="-40" cy="-32" r="3.2"/><circle cx="-43" cy="-27" r="2.6"/><circle cx="-39.5" cy="-23" r="2.4"/></g>`
        + `<rect x="16" y="-68" width="26" height="68" fill="#FFF1DA"/><path d="M12-67 29-80 46-67Z" fill="#C75530"/>`
        + arch(24, -60, 10, 14, '#6FB7E9') + arch(24, -36, 10, 14, '#6FB7E9')
        + `<rect x="-14" y="-4" width="7" height="4" rx="1" fill="#C75530"/><circle cx="-10.5" cy="-7" r="3.6" fill="#49B567"/><rect x="8" y="-4" width="7" height="4" rx="1" fill="#C75530"/><circle cx="11.5" cy="-7" r="3.6" fill="#49B567"/>` },

    { id: 'zh_h8', name: 'Замок', price: 7000, x: 68, y: GROUND, box: [-57, -112, 57, 4],
      art: () => sh(56)
        + [-40, 40].map(x => `<rect x="${x - 10}" y="-74" width="20" height="74" fill="#CFC6B6"/><path d="M${x - 13}-73 ${x}-96 ${x + 13}-73Z" fill="#5B6CE0"/>`
          + `<path d="M${x}-96v-9" stroke="#7A6E5E" stroke-width="1.4"/><path class="zb-flag" d="M${x}-105l10 2.5-10 2.5Z" fill="#FF453A"/><rect x="${x - 1.5}" y="-64" width="3" height="8" rx="1.5" fill="#5A4632"/>`).join('')
        + `<rect x="-8" y="-86" width="16" height="22" fill="#D8D0C2"/><path d="M-11-85 0-103 11-85Z" fill="#E5534B"/><path d="M0-103v-8" stroke="#7A6E5E" stroke-width="1.4"/><path class="zb-flag" d="M0-111l9 2.5-9 2.5Z" fill="#FFD60A"/>`
        + `<rect x="-24" y="-66" width="48" height="66" fill="#E2DACB"/>` + crenels(-24, 24, -71, 5, 7, 6, '#E2DACB')
        + `<rect x="-2" y="-80" width="4" height="6" rx="2" fill="#5A4632"/>`
        + arch(-15, -58, 6, 11, '#5A4632') + arch(9, -58, 6, 11, '#5A4632')
        + `<path d="M-18-44h8v14l-4-3-4 3ZM10-44h8v14l-4-3-4 3Z" fill="#E5383B"/><circle cx="-14" cy="-38" r="1.6" fill="#FFD23F"/><circle cx="14" cy="-38" r="1.6" fill="#FFD23F"/>`
        + `<rect x="-54" y="-34" width="108" height="34" fill="#CFC6B6"/>` + crenels(-54, 54, -39, 10, 6.5, 5.5, '#CFC6B6')
        + `<path d="M-46-24h8M-30-14h8M-44-8h8M28-22h8M38-12h8M24-6h8" stroke="#B8AD9B" stroke-width="1.4" stroke-linecap="round"/>`
        + [-48, 48].map(x => `<rect x="${x - 8}" y="-42" width="16" height="42" fill="#D8D0C2"/>` + crenels(x - 8, x + 8, -47, 3, 4.5, 5.5, '#D8D0C2') + arch(x - 2, -32, 4, 8, '#5A4632')).join('')
        + `<path d="M-11 0V-18a11 11 0 0 1 22 0V0Z" fill="#5A4632"/><path d="M-6.5-25V0M-2.2-28.5V0M2.2-28.5V0M6.5-25V0M-11-16H11M-11-8H11" stroke="#3A2C1E" stroke-width="1.3"/>`
        + `<path d="M-13 0V-18a13 13 0 0 1 26 0V0" fill="none" stroke="#B8AD9B" stroke-width="2"/>` },
  ];

  /* ---------- транспорт: самокат → … → лимузин (смотрят влево, к персонажам) ---------- */
  const car = [
    { id: 'zh_c1', name: 'Самокат', price: 70, x: 312, y: ROAD, box: [-22, -31, 17, 4],
      art: () => sh(16, -2)
        + `<path d="M-12-4-15-28" stroke="#FF5C8A" stroke-width="2.6" stroke-linecap="round"/><path d="M-20-28.5H-10" stroke="#2B2B33" stroke-width="3" stroke-linecap="round"/>`
        + `<path d="M7-9.5a5.5 5.5 0 0 1 9 3" fill="none" stroke="#2EC4B6" stroke-width="2" stroke-linecap="round"/>`
        + `<rect x="-12" y="-9" width="24" height="4" rx="2" fill="#2EC4B6"/>`
        + wheel(-12, -4, 4) + wheel(11, -4, 4) },

    { id: 'zh_c2', name: 'Велосипед', price: 180, x: 314, y: ROAD, box: [-24, -29, 24, 4],
      art: () => sh(22)
        + [-14, 14].map(x => `<circle cx="${x}" cy="-9" r="8.5" fill="#fff" fill-opacity=".25" stroke="#2B2B33" stroke-width="2.6"/><path d="M${x}-17v16M${x - 8}-9h16M${x - 5.7}-14.7l11.4 11.4M${x + 5.7}-14.7l-11.4 11.4" stroke="#9AA0A8" stroke-width=".7"/>`).join('')
        + `<path d="M14-9H1L6-22ZM1-9-9-22H6M-9-22-14-9" fill="none" stroke="#3D7BFF" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>`
        + `<path d="M6-22 5-25" stroke="#2B2B33" stroke-width="2"/><path d="M1-26H10" stroke="#2B2B33" stroke-width="3.2" stroke-linecap="round"/>`
        + `<path d="M-9-22-11-27H-16" fill="none" stroke="#2B2B33" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`
        + `<rect x="-24" y="-25" width="10" height="7" rx="1.5" fill="#C99A5B"/><path d="M-24-21.5h10M-19-25v7" stroke="#A77840" stroke-width="1"/>`
        + `<circle cx="1" cy="-9" r="2.6" fill="#8A93A6"/>` },

    { id: 'zh_c3', name: 'Мопед', price: 400, x: 316, y: ROAD, box: [-26, -37, 29, 4],
      art: () => sh(25)
        + `<path d="M2-9C2-21 27-23 27-9Z" fill="#7ED3C9"/><rect x="-12" y="-11" width="16" height="4" rx="2" fill="#5FB8AD"/>`
        + `<path d="M-12-9-17-29C-14-31-10-30-9-26L-6-9Z" fill="#7ED3C9"/><path d="M-23-7C-22-14-11-14-10-7Z" fill="#7ED3C9"/>`
        + `<path d="M5-17.5C7-23 20-24 25-17.5Z" fill="#6B4A2E"/><path d="M8-13H22" stroke="#5FB8AD" stroke-width="1.4" stroke-linecap="round"/>`
        + `<path d="M-19-31H-9" stroke="#2B2B33" stroke-width="2.4" stroke-linecap="round"/><path d="M-11-31-9-35" stroke="#2B2B33" stroke-width="1.2"/><circle cx="-8.5" cy="-35.5" r="1.4" fill="#C9CED8"/>`
        + `<circle cx="-17" cy="-27" r="2.8" fill="#FFF3B0" stroke="#5FB8AD" stroke-width="1"/><circle cx="27" cy="-12" r="1.6" fill="#FF453A"/>`
        + wheel(-16, -6, 6) + wheel(17, -6, 6) },

    { id: 'zh_c4', name: 'Малолитражка', price: 850, x: 320, y: ROAD, box: [-31, -35, 32, 4],
      art: () => sh(31)
        + `<path d="M-29-6C-30-14-27-17-21-18L-14-30C-12-33-9-34-4-34H12C17-34 20-32 22-28L27-18C30-17 31-13 30-6Z" fill="#FFC93C"/>`
        + `<path d="M-14-30C-12-33-9-34-4-34H12C17-34 20-32 22-28" fill="none" stroke="#fff" stroke-width="2.4" opacity=".7"/>`
        + `<path d="M-12-19-8-29C-7-31-6-31-4-31H1.5V-19Z" fill="#BFE6FF"/><path d="M4.5-31H11C14-31 16-30 17-28L20-19H4.5Z" fill="#BFE6FF"/>`
        + `<path d="M3-19V-8" stroke="#D9A200" stroke-width="1"/><path d="M6-16h3" stroke="#B88500" stroke-width="1.4" stroke-linecap="round"/>`
        + `<path d="M-30-6H31" stroke="#9AA0A8" stroke-width="2.4" stroke-linecap="round"/>`
        + `<circle cx="-26" cy="-13" r="2.4" fill="#FFF3B0"/><rect x="27" y="-15" width="3" height="4" rx="1" fill="#FF453A"/>`
        + wheel(-17, -6, 7) + wheel(17, -6, 7) },

    { id: 'zh_c5', name: 'Кабриолет', price: 1500, x: 324, y: ROAD, box: [-38, -31, 38, 4],
      art: () => sh(37)
        + `<rect x="3" y="-27" width="6" height="9" rx="2.5" fill="#5B3A29"/><rect x="14" y="-27" width="6" height="9" rx="2.5" fill="#5B3A29"/>`
        + `<path d="M-3-18-1-24" stroke="#2B2B33" stroke-width="1.8" stroke-linecap="round"/>`
        + `<path d="M-36-8C-37-14-34-16-28-17L-14-18.5-8-20H20C27-20 33-18 35-15C37-12 37-10 36-8Z" fill="#E5383B"/>`
        + `<path d="M-31-13H33" stroke="#fff" stroke-width="1.6" opacity=".55"/><path d="M-4-17V-9M14-19V-9" stroke="#B0281E" stroke-width="1"/>`
        + `<path d="M-9.5-19.5-4.8-28.5H-1.5L-6-19.5Z" fill="#BFE6FF" opacity=".85"/><path d="M-10-19.5-5-29.5" stroke="#8A93A6" stroke-width="1.6" stroke-linecap="round"/>`
        + `<path d="M-37-8H37" stroke="#C9CED8" stroke-width="2.2" stroke-linecap="round"/>`
        + `<circle cx="-34" cy="-13" r="2.2" fill="#FFF3B0"/><rect x="33" y="-15" width="3" height="3.5" rx="1" fill="#FFE27A"/>`
        + wheel(-23, -7, 7, '#E8EBF0') + wheel(23, -7, 7, '#E8EBF0') },

    { id: 'zh_c6', name: 'Внедорожник', price: 2600, x: 328, y: ROAD, box: [-43, -47, 47, 4],
      art: () => sh(42, 2)
        + `<rect x="-14" y="-46" width="42" height="3" rx="1.5" fill="#2B2B33"/><path d="M-10-43V-41M24-43V-41" stroke="#2B2B33" stroke-width="2"/>`
        + `<circle cx="38" cy="-25" r="8" fill="#2B2B33"/><circle cx="38" cy="-25" r="3.2" fill="#9AA0A8"/>`
        + `<path d="M-39-10V-23C-39-26-37-27-34-27L-25-28-17-40C-16-41.5-14-42-12-42H27C30-42 32-40 32-37V-27H34C36-27 37-26 37-24V-10Z" fill="#3F8F5B"/>`
        + `<rect x="-39" y="-16" width="76" height="6" fill="#2F6B45"/>`
        + `<path d="M-15-29-9-38.5H1V-29Z" fill="#BFE6FF"/><rect x="4" y="-38.5" width="11" height="9.5" fill="#BFE6FF"/><rect x="18" y="-38.5" width="10" height="9.5" fill="#BFE6FF"/>`
        + `<path d="M2.5-28V-16M16.5-28V-16" stroke="#2F6B45" stroke-width="1"/>`
        + `<rect x="-42" y="-15" width="6" height="6" rx="2" fill="#2B2B33"/><rect x="35" y="-15" width="5" height="6" rx="2" fill="#2B2B33"/><rect x="-39" y="-24" width="4" height="4" rx="1" fill="#FFF3B0"/>`
        + wheel(-24, -10, 10) + wheel(22, -10, 10) },

    { id: 'zh_c7', name: 'Спорткар', price: 4200, x: 330, y: ROAD, box: [-44, -28, 47, 4],
      art: () => sh(43)
        + `<path d="M33-20 36-26H45V-23L39-19Z" fill="#2B2B33"/>`
        + `<path d="M-42-8C-43-12-40-14-34-15L-12-20C-6-25 2-27 10-27C18-27 24-24 30-20L40-18C43-17 44-14 43-8Z" fill="#FF9F0A"/>`
        + `<path d="M-8-20.5C-3-24.5 3-25.5 9-25.5C15-25.5 19-23.5 23-20.5Z" fill="#2B3350"/><path d="M-2-22.5C1-24 4-24.5 7-24.5" fill="none" stroke="#fff" stroke-width="1.2" opacity=".5"/>`
        + `<path d="M-41-11.5H42" stroke="#fff" stroke-width="1.8" opacity=".85"/><path d="M12-16H22L19-12.5H13Z" fill="#C46F00"/>`
        + `<path d="M-41-13-33-15-34-12.5Z" fill="#FFF3B0"/><rect x="40" y="-15" width="3" height="3" rx="1" fill="#FF453A"/>`
        + wheel(-27, -7, 7.5, '#FFD23F') + wheel(27, -7, 7.5, '#FFD23F') },

    { id: 'zh_c8', name: 'Лимузин', price: 6500, x: 332, y: ROAD, box: [-54, -29, 54, 4],
      art: () => sh(53)
        + `<path d="M-52-8C-53-13-50-15-45-16L-34-17-26-25C-25-26.5-24-27-22-27H38C40-27 41-26.5 42-25L47-17C51-16 53-13 52-8Z" fill="#F4F4F6" stroke="#B9BEC9" stroke-width="1"/>`
        + `<path d="M-25-18-19.5-25H-12V-18Z" fill="#2B3350"/>` + [0, 1, 2, 3, 4].map(i => `<rect x="${r1(-9 + i * 9.5)}" y="-25" width="7.5" height="7" rx="1" fill="#2B3350"/>`).join('') + `<path d="M39-25 44-18H39Z" fill="#2B3350"/>`
        + `<path d="M-10-17V-9M10-18V-9M30-18V-9" stroke="#C9CED8" stroke-width="1"/><path d="M-49-12H50" stroke="#B9BEC9" stroke-width="1.6"/>`
        + `<path d="M-53-8H53" stroke="#9AA0A8" stroke-width="2.2" stroke-linecap="round"/>`
        + `<circle cx="-50" cy="-12.5" r="2" fill="#FFE27A"/><rect x="49" y="-15" width="3" height="3.5" rx="1" fill="#FF453A"/>`
        + `<path d="${STAR}" transform="translate(-44 -17.5) scale(.32)" fill="#9AA0A8"/>`
        + wheel(-37, -7, 7) + wheel(37, -7, 7) },
  ];

  /* ---------- небо: змей → … → НЛО (центр предмета в (0,0)) ---------- */
  const skyLine = [
    { id: 'zh_s1', name: 'Воздушный змей', price: 100, x: 300, y: 70, move: 'float', box: [-14, -19, 14, 44],
      art: () => `<path d="M1 4Q40 52 100 160" fill="none" stroke="#fff" stroke-width=".9" opacity=".8"/>`
        + `<g class="zb-kite"><path d="M0 19q-5 6 0 12t0 12" fill="none" stroke="#5A5F6B" stroke-width=".9"/><path d="${bow(-2.5, 25)}${bow(2.5, 37)}" fill="#FF7AB6"/>`
        + `<path d="M0-17 12-2H0Z" fill="#FF453A"/><path d="M0-17V-2H-12Z" fill="#FFD60A"/><path d="M-12-2H0V19Z" fill="#3D7BFF"/><path d="M0-2H12L0 19Z" fill="#30B158"/>`
        + `<path d="M0-17V19M-12-2H12" stroke="#7A4A22" stroke-width=".8" opacity=".6"/></g>` },

    { id: 'zh_s2', name: 'Воздушный шар', price: 250, x: 300, y: 75, move: 'float', box: [-19, -23, 19, 31],
      art: () => `<path d="M0-22C11-22 18-14 18-5C18 4 10 9 6 15H-6C-10 9-18 4-18-5C-18-14-11-22 0-22Z" fill="#FF5C5C"/>`
        + `<path d="M0-22C-7-19-8 3-4 15H4C8 3 7-19 0-22Z" fill="#FFD60A"/>`
        + `<path d="M-11-19C-17-12-15 2-9 12M11-19C17-12 15 2 9 12" fill="none" stroke="#fff" stroke-width="2" opacity=".5"/>`
        + `<ellipse cx="-9" cy="-12" rx="3" ry="5" transform="rotate(20 -9 -12)" fill="#fff" opacity=".35"/>`
        + `<path d="M-6 15H6L5 18H-5Z" fill="#B0281E"/><path d="M-5 18-4 23M5 18 4 23" stroke="#7A4A22" stroke-width="1"/>`
        + `<path class="flicker" d="M0 22.5c-2-2-1-4 0-5.5 1 1.5 2 3.5 0 5.5Z" fill="#FFB648"/>`
        + `<rect x="-5" y="23" width="10" height="7" rx="1.5" fill="#B8763E"/><path d="M-5 26.5h10" stroke="#8E5528" stroke-width="1"/>` },

    { id: 'zh_s3', name: 'Дирижабль', price: 500, x: 300, y: 70, move: 'drift', box: [-34, -16, 41, 21],
      art: () => `<path d="M24-5 36-15 40-13 34-1ZM24 5 36 15 40 13 34 1Z" fill="#3D7BFF"/>`
        + `<ellipse cx="0" cy="0" rx="33" ry="12.5" fill="#DCE3EE"/>`
        + `<path d="M-16-11.5C-19-4-19 4-16 11.5M0-12.5V12.5M16-11.5C19-4 19 4 16 11.5" fill="none" stroke="#B8C3D4" stroke-width="1"/>`
        + `<path d="M-31 4C-10 9 10 9 31 4" fill="none" stroke="#3D7BFF" stroke-width="3"/><ellipse cx="-6" cy="-6" rx="20" ry="3.5" fill="#fff" opacity=".6"/>`
        + `<path d="M-8 11-6 15M6 11 4 15" stroke="#5A5F6B" stroke-width="1"/><rect x="-10" y="14" width="18" height="6" rx="3" fill="#3D7BFF"/>`
        + `<g fill="#BFE6FF"><circle cx="-6" cy="17" r="1.2"/><circle cx="-1.5" cy="17" r="1.2"/><circle cx="3" cy="17" r="1.2"/></g>`
        + `<ellipse class="zb-prop" cx="10" cy="17" rx="1" ry="4" fill="#5A5F6B"/>` },

    { id: 'zh_s4', name: 'Кукурузник', price: 1000, x: 300, y: 68, move: 'fly', t: 24, box: [-29, -14, 26, 13],
      art: () => `<path d="M-23-2-27-13H-21L-16-4Z" fill="#2A8F47"/><ellipse cx="-21" cy="0" rx="6" ry="1.7" fill="#2A8F47"/>`
        + `<rect x="-5" y="2.5" width="20" height="3.4" rx="1.7" fill="#FFC300"/>`
        + `<path d="M-24-2C-24-6-18-7-10-6L14-5C19-5 22-3 22 0C22 3 19 4 14 4H-10C-18 4-24 2-24-2Z" fill="#30B158"/>`
        + `<path d="M16-5C20-5 22.5-3 22.5 0C22.5 3 20 4 16 4Z" fill="#E8EBF0"/><path d="M-20 0H12" stroke="#FFD60A" stroke-width="1.2"/>`
        + `<circle cx="-9" cy="-7.5" r="2.6" fill="#8A5A2B"/><circle cx="-7.6" cy="-8" r="1" fill="#BFE6FF"/>`
        + `<path d="M-1-9V3M11-9V3" stroke="#7A4A22" stroke-width="1"/><rect x="-5" y="-12.5" width="20" height="3.4" rx="1.7" fill="#FFD60A"/>`
        + `<path d="M6 4 8 9M10 4 8 9" stroke="#5A5F6B" stroke-width="1"/><circle cx="8" cy="9.5" r="2.4" fill="#2B2B33"/>`
        + `<circle cx="23" cy="0" r="1.5" fill="#5A5F6B"/><ellipse class="zb-prop" cx="24" cy="0" rx="1.1" ry="8" fill="#5A5F6B" opacity=".85"/>` },

    { id: 'zh_s5', name: 'Самолёт', price: 1800, x: 300, y: 70, move: 'fly', t: 14, box: [-40, -17, 34, 15],
      art: () => `<path d="M-92 0H-36" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".4"/><path d="M-60 0H-36" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".5"/>`
        + `<path d="M-2-3-10-11H-5L8-3Z" fill="#B8C3D4"/><path d="M-30-3-36-15H-29L-20-3Z" fill="#3D7BFF"/>`
        + `<path d="M-32-4H24C29-4 33-1.5 33 0C33 2 29 4 24 4H-29C-31 4-32 2-32 0Z" fill="#fff"/>`
        + `<path d="M-33 0-38 3H-30L-26 0Z" fill="#3D7BFF"/><path d="M-30 1.6H27" stroke="#3D7BFF" stroke-width="1.2"/>`
        + `<g fill="#2B3350">` + Array.from({ length: 10 }, (_, i) => `<circle cx="${-22 + i * 4.2}" cy="-1" r=".9"/>`).join('') + `<path d="M26-2.5H30.5C31.5-2 32-1.2 32-1H26Z"/></g>`
        + `<path d="M-4 1-16 13H-9L10 1Z" fill="#DCE3EE"/><ellipse cx="-3" cy="8" rx="5" ry="2.2" fill="#8A93A6"/>` },

    { id: 'zh_s6', name: 'Вертолёт', price: 3200, x: 298, y: 74, move: 'float', box: [-31, -22, 45, 15],
      art: () => `<path d="M10-5H40V-1H10Z" fill="#E5383B"/><path d="M37-5 41-13H44V-1H39Z" fill="#B0281E"/>`
        + `<ellipse class="zb-prop" cx="42" cy="-4" rx="1.2" ry="6" fill="#5A5F6B"/>`
        + `<path d="M-14 13H12M-9 7-11 13M5 7 7 13" fill="none" stroke="#5A5F6B" stroke-width="2" stroke-linecap="round"/>`
        + `<path d="M-18 0C-18-10-10-14 0-14C9-14 14-9 14-1C14 5 9 8 1 8H-10C-15 8-18 5-18 0Z" fill="#E5383B"/>`
        + `<path d="M-18 0C-18-8-12-12.5-5-12.5V0Z" fill="#BFE6FF"/><rect x="-1" y="-9" width="8" height="6" rx="2" fill="#BFE6FF"/>`
        + `<path d="M-17 3.5H13" stroke="#fff" stroke-width="1.4" opacity=".7"/><rect x="-2" y="-18" width="4" height="5" fill="#5A5F6B"/>`
        + `<ellipse cx="0" cy="-18.5" rx="30" ry="2" fill="#fff" opacity=".3"/><rect class="zb-rotor" x="-30" y="-19.7" width="60" height="2.4" rx="1.2" fill="#5A5F6B"/><circle cx="0" cy="-18.5" r="2" fill="#2B2B33"/>` },

    { id: 'zh_s7', name: 'НЛО', price: 5500, x: 300, y: 68, move: 'float', box: [-29, -15, 29, 36],
      art: () => `<path class="pulse" d="M-9 6-20 36H20L9 6Z" fill="#B6FFEA" fill-opacity=".45"/>`
        + `<circle cx="0" cy="-7.5" r="3.4" fill="#7ED957"/><circle cx="-1.2" cy="-8" r=".85" fill="#1C1C1E"/><circle cx="1.2" cy="-8" r=".85" fill="#1C1C1E"/>`
        + `<path d="M-1.5-10.6-2.6-12.6M1.5-10.6 2.6-12.6" stroke="#7ED957" stroke-width=".9" stroke-linecap="round"/>`
        + `<path d="M-12-1C-12-19 12-19 12-1Z" fill="#A8F0FF" fill-opacity=".4" stroke="#DFF9FF" stroke-width="1"/><path d="M-7.5-6C-7.5-10-5-12.5-1.5-13" fill="none" stroke="#fff" stroke-width="1.4" opacity=".7"/>`
        + `<ellipse cx="0" cy="1" rx="28" ry="7" fill="#9AA3B5"/><ellipse cx="0" cy="-1" rx="22" ry="3.6" fill="#C9D2E3"/><ellipse cx="0" cy="6.5" rx="10" ry="2.4" fill="#6E7790"/>`
        + [-20, -10, 0, 10, 20].map((x, i) => `<circle class="twinkle${i % 3 ? ' d' + (i % 3 + 1) : ''}" cx="${x}" cy="3.4" r="1.8" fill="${['#FFD60A', '#5EF2FF', '#FF7AB6'][i % 3]}"/>`).join('') },
  ];

  /* единственный глобальный объект пакета (в браузере это window) */
  const G = typeof window !== 'undefined' ? window : globalThis;
  G.ZH_BUILD = { house, car, sky: skyLine };
})();

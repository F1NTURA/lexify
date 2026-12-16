(() => {
  'use strict';
  /* Тактические кейсы подорожали (220→500, 400→1000, 900→2500) — вещи из них дорожают в той же пропорции */
  const k = it => (it.knife ? 2500 / 900 : it.slot === 'hand' ? 1000 / 400 : 500 / 220);
  for (const it of ITEMS) if (it.cs && !it._scaled) { it.price = Math.round((it.price * k(it)) / 10) * 10; it._scaled = 1; }
})();
(() => {
  'use strict';
  /* балаклава — в слот лица, чтобы надевалась вместе со шлемом */
  const b = ITEMS.find(i => i.id === 'zc_balaclava');
  if (b) { b.slot = 'eyes'; b.cover = true; }
})();

'use strict';
/* =====================================================================
   Lexify — данные: языки, стартовые наборы, каталог, фразы, задания
   ===================================================================== */

const LANGS = [
  { id: 'en', name: 'Английский', native: 'English', tts: 'en-US' },
  { id: 'it', name: 'Итальянский', native: 'Italiano', tts: 'it-IT' },
  { id: 'de', name: 'Немецкий', native: 'Deutsch', tts: 'de-DE' },
  { id: 'fr', name: 'Французский', native: 'Français', tts: 'fr-FR' },
  { id: 'es', name: 'Испанский', native: 'Español', tts: 'es-ES' },
  { id: 'pt', name: 'Португальский', native: 'Português', tts: 'pt-PT' },
  { id: 'pl', name: 'Польский', native: 'Polski', tts: 'pl-PL' },
  { id: 'tr', name: 'Турецкий', native: 'Türkçe', tts: 'tr-TR' },
  { id: 'ja', name: 'Японский', native: '日本語', tts: 'ja-JP' },
  { id: 'ko', name: 'Корейский', native: '한국어', tts: 'ko-KR' },
];

/* Стартовые наборы: [слово, перевод, транскрипция?] */
const STARTER = {
  en: [['hello', 'привет'], ['thank you', 'спасибо'], ['please', 'пожалуйста'], ['water', 'вода'], ['house', 'дом'], ['friend', 'друг'], ['time', 'время'], ['book', 'книга'], ['bread', 'хлеб'], ['dog', 'собака'], ['today', 'сегодня'], ['good', 'хороший']],
  it: [['ciao', 'привет'], ['grazie', 'спасибо'], ['per favore', 'пожалуйста'], ['acqua', 'вода'], ['casa', 'дом'], ['amico', 'друг'], ['tempo', 'время'], ['libro', 'книга'], ['pane', 'хлеб'], ['cane', 'собака'], ['oggi', 'сегодня'], ['bene', 'хорошо']],
  de: [['hallo', 'привет'], ['danke', 'спасибо'], ['bitte', 'пожалуйста'], ['Wasser', 'вода'], ['Haus', 'дом'], ['Freund', 'друг'], ['Zeit', 'время'], ['Buch', 'книга'], ['Brot', 'хлеб'], ['Hund', 'собака'], ['heute', 'сегодня'], ['gut', 'хорошо']],
  fr: [['salut', 'привет'], ['merci', 'спасибо'], ['s’il vous plaît', 'пожалуйста'], ['eau', 'вода'], ['maison', 'дом'], ['ami', 'друг'], ['temps', 'время'], ['livre', 'книга'], ['pain', 'хлеб'], ['chien', 'собака'], ['aujourd’hui', 'сегодня'], ['bien', 'хорошо']],
  es: [['hola', 'привет'], ['gracias', 'спасибо'], ['por favor', 'пожалуйста'], ['agua', 'вода'], ['casa', 'дом'], ['amigo', 'друг'], ['tiempo', 'время'], ['libro', 'книга'], ['pan', 'хлеб'], ['perro', 'собака'], ['hoy', 'сегодня'], ['bien', 'хорошо']],
  pt: [['olá', 'привет'], ['obrigado', 'спасибо'], ['por favor', 'пожалуйста'], ['água', 'вода'], ['casa', 'дом'], ['amigo', 'друг'], ['tempo', 'время'], ['livro', 'книга'], ['pão', 'хлеб'], ['cão', 'собака'], ['hoje', 'сегодня'], ['bem', 'хорошо']],
  pl: [['cześć', 'привет'], ['dziękuję', 'спасибо'], ['proszę', 'пожалуйста'], ['woda', 'вода'], ['dom', 'дом'], ['przyjaciel', 'друг'], ['czas', 'время'], ['książka', 'книга'], ['chleb', 'хлеб'], ['pies', 'собака'], ['dzisiaj', 'сегодня'], ['dobrze', 'хорошо']],
  tr: [['merhaba', 'привет'], ['teşekkürler', 'спасибо'], ['lütfen', 'пожалуйста'], ['su', 'вода'], ['ev', 'дом'], ['arkadaş', 'друг'], ['zaman', 'время'], ['kitap', 'книга'], ['ekmek', 'хлеб'], ['köpek', 'собака'], ['bugün', 'сегодня'], ['iyi', 'хороший']],
  ja: [['こんにちは', 'здравствуйте', 'konnichiwa'], ['ありがとう', 'спасибо', 'arigatō'], ['はい', 'да', 'hai'], ['水', 'вода', 'mizu'], ['家', 'дом', 'ie'], ['友達', 'друг', 'tomodachi'], ['時間', 'время', 'jikan'], ['本', 'книга', 'hon'], ['パン', 'хлеб', 'pan'], ['犬', 'собака', 'inu'], ['今日', 'сегодня', 'kyō'], ['いい', 'хороший', 'ii']],
  ko: [['안녕하세요', 'здравствуйте', 'annyeonghaseyo'], ['감사합니다', 'спасибо', 'gamsahamnida'], ['네', 'да', 'ne'], ['물', 'вода', 'mul'], ['집', 'дом', 'jip'], ['친구', 'друг', 'chingu'], ['시간', 'время', 'sigan'], ['책', 'книга', 'chaek'], ['빵', 'хлеб', 'ppang'], ['개', 'собака', 'gae'], ['오늘', 'сегодня', 'oneul'], ['좋아요', 'хорошо', 'joayo']],
};

/* Редкость вещей */
const RARITY = {
  c: { name: 'Обычная' },
  r: { name: 'Редкая' },
  e: { name: 'Эпическая' },
  l: { name: 'Легендарная' },
};

/* Слоты одежды. vb — рамка превью вещи в магазине */
const SLOTS = [
  { id: 'head', name: 'Голова', vb: '14 -58 212 142' },
  { id: 'eyes', name: 'Очки', vb: '50 70 140 62' },
  { id: 'neck', name: 'Шея', vb: '68 138 104 80' },
  { id: 'top', name: 'Верх', vb: '46 132 148 96' },
  { id: 'legs', name: 'Низ', vb: '62 186 116 76' },
  { id: 'belt', name: 'Пояс', vb: '66 180 108 54' },
  { id: 'watch', name: 'Часы', vb: '-17 -17 34 34' },
  { id: 'wrist', name: 'Браслеты', vb: '-17 -17 34 34' },
  { id: 'feet', name: 'Обувь', vb: '74 214 92 62' },
  { id: 'hand', name: 'В руке', vb: '146 142 84 96' },
  { id: 'back', name: 'Спина', vb: '-6 100 252 180' },
  { id: 'wings', name: 'Крылья', vb: '-6 70 252 200' },
  { id: 'aura', name: 'Нимб', vb: '56 -58 128 120' },
];

const ITEMS = [
  /* голова */
  { id: 'cap', slot: 'head', name: 'Кепка', price: 40, rar: 'c', vb: '44 6 190 84' },
  { id: 'beanie', slot: 'head', name: 'Шапка-бини', price: 50, rar: 'c', vb: '44 0 152 86' },
  { id: 'bow', slot: 'head', name: 'Бантик', price: 60, rar: 'c', vb: '128 18 64 52' },
  { id: 'party', slot: 'head', name: 'Колпак', price: 70, rar: 'c', vb: '66 -44 108 114' },
  { id: 'ushanka', slot: 'head', name: 'Ушанка', price: 110, rar: 'r', vb: '34 12 172 114' },
  { id: 'cowboy', slot: 'head', name: 'Ковбойская шляпа', price: 130, rar: 'r', vb: '18 -2 204 86' },
  { id: 'chef', slot: 'head', name: 'Колпак шефа', price: 130, rar: 'r', vb: '64 -22 112 92' },
  { id: 'flowers', slot: 'head', name: 'Венок', price: 150, rar: 'r', vb: '48 30 144 52' },
  { id: 'headphones', slot: 'head', name: 'Наушники', price: 170, rar: 'r', vb: '34 6 172 124' },
  { id: 'tophat', slot: 'head', name: 'Цилиндр', price: 220, rar: 'r', vb: '52 -24 136 96' },
  { id: 'pirate', slot: 'head', name: 'Треуголка', price: 240, rar: 'r', vb: '36 -12 168 84' },
  { id: 'viking', slot: 'head', name: 'Шлем викинга', price: 280, rar: 'e', vb: '36 -8 168 90' },
  { id: 'propeller', slot: 'head', name: 'Кепка с пропеллером', price: 320, rar: 'e', vb: '50 -2 172 90' },
  { id: 'wizard', slot: 'head', name: 'Шляпа мага', price: 380, rar: 'e', vb: '36 -56 168 134' },
  { id: 'halo', slot: 'head', name: 'Нимб', price: 520, rar: 'e', vb: '64 -8 112 48' },
  { id: 'crown', slot: 'head', name: 'Корона', price: 900, rar: 'l', vb: '56 -12 128 80' },
  /* очки */
  { id: 'specs', slot: 'eyes', name: 'Круглые очки', price: 40, rar: 'c' },
  { id: 'shades', slot: 'eyes', name: 'Тёмные очки', price: 80, rar: 'c' },
  { id: 'd3', slot: 'eyes', name: '3D-очки', price: 90, rar: 'c' },
  { id: 'hearts', slot: 'eyes', name: 'Очки-сердечки', price: 130, rar: 'r' },
  { id: 'starglass', slot: 'eyes', name: 'Очки-звёзды', price: 160, rar: 'r' },
  { id: 'monocle', slot: 'eyes', name: 'Монокль', price: 190, rar: 'r' },
  { id: 'ski', slot: 'eyes', name: 'Лыжная маска', price: 230, rar: 'r' },
  { id: 'pixel', slot: 'eyes', name: 'Пиксельные очки', price: 320, rar: 'e' },
  { id: 'vr', slot: 'eyes', name: 'VR-шлем', price: 420, rar: 'e' },
  /* шея */
  { id: 'scarf', slot: 'neck', name: 'Шарф', price: 50, rar: 'c' },
  { id: 'bowtie', slot: 'neck', name: 'Бабочка', price: 50, rar: 'c' },
  { id: 'tie', slot: 'neck', name: 'Галстук', price: 70, rar: 'c' },
  { id: 'bandana', slot: 'neck', name: 'Бандана', price: 90, rar: 'c' },
  { id: 'medal', slot: 'neck', name: 'Медаль', price: 260, rar: 'r' },
  { id: 'chain', slot: 'neck', name: 'Золотая цепь', price: 360, rar: 'e' },
  /* пояс */
  { id: 'leather', slot: 'belt', name: 'Кожаный ремень', price: 40, rar: 'c' },
  { id: 'studs', slot: 'belt', name: 'Ремень с заклёпками', price: 90, rar: 'c' },
  { id: 'rainbow', slot: 'belt', name: 'Радужный ремень', price: 110, rar: 'r' },
  { id: 'bag', slot: 'belt', name: 'Поясная сумка', price: 140, rar: 'r' },
  { id: 'karate', slot: 'belt', name: 'Чёрный пояс', price: 300, rar: 'e' },
  { id: 'champ', slot: 'belt', name: 'Пояс чемпиона', price: 650, rar: 'l' },
  /* часы */
  { id: 'w_classic', slot: 'watch', name: 'Классические часы', price: 60, rar: 'c' },
  { id: 'w_sport', slot: 'watch', name: 'Спортивные часы', price: 80, rar: 'c' },
  { id: 'w_smart', slot: 'watch', name: 'Смарт-часы', price: 190, rar: 'r' },
  { id: 'w_gold', slot: 'watch', name: 'Золотые часы', price: 480, rar: 'e' },
  /* браслеты */
  { id: 'b_beads', slot: 'wrist', name: 'Бусины', price: 30, rar: 'c' },
  { id: 'b_thread', slot: 'wrist', name: 'Фенечка', price: 40, rar: 'c' },
  { id: 'b_spikes', slot: 'wrist', name: 'Браслет с шипами', price: 120, rar: 'r' },
  { id: 'b_neon', slot: 'wrist', name: 'Неоновый браслет', price: 170, rar: 'r' },
  { id: 'b_gold', slot: 'wrist', name: 'Золотой браслет', price: 260, rar: 'e' },
  /* обувь */
  { id: 'flipflops', slot: 'feet', name: 'Сланцы', price: 30, rar: 'c' },
  { id: 'sneakers', slot: 'feet', name: 'Кеды', price: 60, rar: 'c' },
  { id: 'rain', slot: 'feet', name: 'Резиновые сапоги', price: 70, rar: 'c' },
  { id: 'boots', slot: 'feet', name: 'Ботинки', price: 90, rar: 'c' },
  { id: 'valenki', slot: 'feet', name: 'Валенки', price: 120, rar: 'r' },
  { id: 'bunnies', slot: 'feet', name: 'Тапки-зайцы', price: 140, rar: 'r' },
  { id: 'rollers', slot: 'feet', name: 'Ролики', price: 250, rar: 'r', vb: '74 222 92 62' },
  { id: 'goldkicks', slot: 'feet', name: 'Золотые кроссовки', price: 520, rar: 'e' },
  { id: 'rocket', slot: 'feet', name: 'Ракетные ботинки', price: 750, rar: 'l', vb: '70 220 100 72' },
  /* в руке */
  { id: 'balloon', slot: 'hand', name: 'Шарик', price: 40, rar: 'c', vb: '140 26 100 184' },
  { id: 'lollipop', slot: 'hand', name: 'Леденец', price: 50, rar: 'c', vb: '160 126 66 88' },
  { id: 'icecream', slot: 'hand', name: 'Мороженое', price: 60, rar: 'c', vb: '146 154 68 80' },
  { id: 'coffee', slot: 'hand', name: 'Кофе', price: 60, rar: 'c', vb: '146 152 68 76' },
  { id: 'flag', slot: 'hand', name: 'Флажок', price: 70, rar: 'c', vb: '150 102 100 112' },
  { id: 'book', slot: 'hand', name: 'Книга', price: 90, rar: 'c', vb: '146 172 68 68' },
  { id: 'wand', slot: 'hand', name: 'Волшебная палочка', price: 280, rar: 'e', vb: '156 106 86 110' },
  { id: 'sword', slot: 'hand', name: 'Меч', price: 320, rar: 'e', vb: '130 92 110 132' },
  { id: 'trophy', slot: 'hand', name: 'Кубок', price: 480, rar: 'e', vb: '142 150 76 70' },
  /* спина */
  { id: 'backpack', slot: 'back', name: 'Рюкзак', price: 90, rar: 'c', vb: '40 128 160 112' },
  { id: 'cape', slot: 'back', name: 'Плащ героя', price: 220, rar: 'r', vb: '20 136 200 140' },
  { id: 'butterfly', slot: 'back', name: 'Крылья бабочки', price: 340, rar: 'e' },
  { id: 'wings', slot: 'back', name: 'Крылья ангела', price: 420, rar: 'e' },
  { id: 'jetpack', slot: 'back', name: 'Джетпак', price: 580, rar: 'e', vb: '30 132 180 122' },
];

const CHAR_LIST = [
  { id: 'mochi', name: 'Мочи', price: 0, bio: 'Мягкий, как рисовый пирожок. С тобой с первого слова.' },
  { id: 'cat', name: 'Бублик', price: 150, bio: 'Кот. Делает вид, что ему всё равно, но считает твои комбо.' },
  { id: 'bunny', name: 'Зефир', price: 200, bio: 'Заяц. Запоминает слова быстрее, чем ест морковку.' },
  { id: 'frog', name: 'Квак', price: 250, bio: 'Лягушонок. Громко радуется каждому свайпу вправо.' },
  { id: 'panda', name: 'Пончик', price: 350, bio: 'Панда. Учит слова лёжа, но от души.' },
  { id: 'fox', name: 'Рыжик', price: 400, bio: 'Лис. Хитрит во всём, кроме проверок «Докажи!».' },
  { id: 'penguin', name: 'Пинго', price: 500, bio: 'Пингвин. Всегда при параде, даже без бабочки.' },
  { id: 'capy', name: 'Жора', price: 650, bio: 'Капибара. Спокоен, как слово, которое ты уже знаешь.' },
  { id: 'robot', name: 'Болт', price: 900, bio: 'Робот. Считает, что память можно накачать, как батарею.' },
  { id: 'dragon', name: 'Искра', price: 1500, bio: 'Дракончик. Поджигает серии и никогда их не гасит.' },
];

const SCENES = [
  { id: 'meadow', name: 'Лужайка', price: 0 },
  { id: 'classroom', name: 'Класс', price: 100 },
  { id: 'beach', name: 'Пляж', price: 120 },
  { id: 'snow', name: 'Зима', price: 150 },
  { id: 'sunset', name: 'Закат в пустыне', price: 180 },
  { id: 'city', name: 'Ночной город', price: 220 },
  { id: 'sea', name: 'Под водой', price: 300 },
  { id: 'space', name: 'Космос', price: 400 },
];

const BONUSES = [
  { id: 'freeze', name: 'Заморозка серии', price: 120, text: 'Спасает серию, если пропустишь день. Можно держать две.' },
  { id: 'chest', name: 'Сундук', price: 180, text: 'Монеты или случайная вещь. Открывается сразу.' },
];

/* Реплики персонажей */
const PHRASES = {
  start: ['Поехали!', 'Готовность номер один.', 'Разомнём память.', 'Покажи им, кто тут знает слова.'],
  right: ['Есть!', 'Красота!', 'Так держать!', 'Легко!', 'Запомнилось!', 'Вот это память!', 'Ещё одно в копилку.'],
  wrong: ['Ничего, поймаем.', 'Это слово ещё вернётся.', 'Бывает. Смотри внимательно.', 'Вредное слово, согласен.', 'Со второго раза запомним.'],
  again: ['Вот теперь другое дело.', 'Со второй попытки — тоже победа.'],
  combo3: ['Пошла серия!', 'Три подряд!', 'Разгоняемся.'],
  combo6: ['Комбо! Не останавливайся!', 'Монеты удвоились!', 'Вот это серия!'],
  combo10: ['Десять подряд! Я в шоке.', 'Остановите этого гения!', 'Монеты ×3. Держи темп!'],
  proofAsk: ['А докажи!', 'Точно знаешь? Проверим.', 'Минутка честности.'],
  proofOk: ['Проверка пройдена. Уважаю.', 'Честное слово — честная награда.', 'Вопросов нет.'],
  proofFail: ['Ага, попалось! Учим дальше.', 'Свайпнуть вправо легко, а вот знать…', 'Ничего, зато теперь честно.'],
  caught: ['Поймали! Это слово больше не сбежит.', 'Розыск закрыт. Награда твоя.'],
  bought: ['Ого, это мне? Беру!', 'Сидит идеально.', 'Стиль на поле теперь за мной.', 'Спасибо! Буду носить не снимая.'],
  newFriend: ['Привет, команда! Я с вами.', 'Наконец-то меня позвали!'],
  blitzOk: ['Верно!', 'Быстро!', 'Точно!', 'Да!'],
  blitzNo: ['Мимо!', 'Не то!', 'Ловушка!'],
  finishGreat: ['Чистая работа!', 'Вот это сессия!', 'Мне до тебя далеко.'],
  finishOk: ['Хорошая сессия.', 'Шаг за шагом — и слова твои.', 'Продолжаем в том же духе.'],
  finishHard: ['Трудные попались. Завтра они будут легче.', 'Зато теперь ясно, что повторять.'],
  idleNoWords: ['Добавь пару слов — и я покажу, как тут весело.', 'Выбери язык и запиши первое слово.'],
  idleDone: ['План на сегодня закрыт. Но я не против ещё разок.', 'Сегодня всё по красоте. Заглянем в гардероб?', 'Цель дня взята. Можно и новое слово добавить.'],
  idleEmptyDue: ['Повторять пока нечего. Самое время добавить новые слова.', 'Все слова свежие. Подкинь мне новых.'],
};

/* Ежедневные задания */
const QUESTS = {
  cards: { n: 20, r: 30, text: n => `Пройди ${n} карточек` },
  right: { n: 15, r: 30, text: n => `Свайпни вправо ${n} раз` },
  combo: { n: 8, r: 40, text: n => `Собери комбо из ${n}` },
  add: { n: 5, r: 30, text: n => `Добавь ${n} новых слов` },
  promote: { n: 3, r: 35, text: n => `Вытащи ${n} слова из «Не знаю»` },
  blitz: { n: 12, r: 40, text: n => `Набери ${n} очков в «Молнии»` },
  proof: { n: 2, r: 35, text: n => `Пройди ${n} проверки «Докажи!»` },
  perfect: { n: 1, r: 50, text: () => 'Пройди сессию без ошибок' },
};

/* Достижения. test(ctx) → выполнено ли */
const ACHS = [
  { id: 'first', name: 'Первое слово', text: 'Добавь первое слово', r: 10, test: c => c.total >= 1 },
  { id: 'w25', name: 'Словарик', text: '25 слов в коллекции', r: 30, test: c => c.total >= 25 },
  { id: 'w100', name: 'Словарь', text: '100 слов в коллекции', r: 100, test: c => c.total >= 100 },
  { id: 'w300', name: 'Библиотека', text: '300 слов в коллекции', r: 250, test: c => c.total >= 300 },
  { id: 'k10', name: 'Зелёная десятка', text: '10 слов в «Знаю»', r: 50, test: c => c.known >= 10 },
  { id: 'k50', name: 'Зелёная улица', text: '50 слов в «Знаю»', r: 150, test: c => c.known >= 50 },
  { id: 'c10', name: 'В ударе', text: 'Комбо из 10', r: 40, test: c => c.s.bestCombo >= 10 },
  { id: 'c25', name: 'Не остановить', text: 'Комбо из 25', r: 100, test: c => c.s.bestCombo >= 25 },
  { id: 's3', name: 'Три дня подряд', text: 'Серия 3 дня', r: 40, test: c => c.streak >= 3 },
  { id: 's7', name: 'Неделя', text: 'Серия 7 дней', r: 100, test: c => c.streak >= 7 },
  { id: 's30', name: 'Месяц', text: 'Серия 30 дней', r: 400, test: c => c.streak >= 30 },
  { id: 'hunt1', name: 'Охотник', text: 'Поймай слово из розыска', r: 40, test: c => c.s.caught >= 1 },
  { id: 'hunt5', name: 'Шериф', text: 'Поймай 5 слов из розыска', r: 120, test: c => c.s.caught >= 5 },
  { id: 'proof10', name: 'Честное слово', text: 'Пройди 10 проверок «Докажи!»', r: 60, test: c => c.s.proofs >= 10 },
  { id: 'blitz15', name: 'Молния', text: '15 очков в «Молнии»', r: 60, test: c => c.s.blitzBest >= 15 },
  { id: 'style1', name: 'Модник', text: 'Купи первую вещь', r: 20, test: c => c.items >= 1 },
  { id: 'style10', name: 'Стилист', text: 'Собери 10 вещей', r: 80, test: c => c.items >= 10 },
  { id: 'team3', name: 'Компания', text: 'Собери трёх персонажей', r: 80, test: c => c.chars >= 3 },
  { id: 'poly', name: 'Полиглот', text: 'Слова в трёх языках', r: 60, test: c => c.langs >= 3 },
  { id: 'owl', name: 'Сова', text: 'Позанимайся после 23:00', r: 30, test: c => c.s.owl >= 1 },
  { id: 'chest5', name: 'Кладоискатель', text: 'Открой 5 сундуков', r: 60, test: c => c.s.chests >= 5 },
];

const TITLES = [[1, 'Новичок'], [3, 'Ученик'], [5, 'Знаток'], [8, 'Эрудит'], [12, 'Полиглот'], [16, 'Лингвист'], [20, 'Магистр слов'], [25, 'Легенда']];

/* Костюмы: вещи с полем set собираются в комплект. 3+ вещи одного костюма на персонаже — бонус к монетам */
const SETS = [
  { id: 'angel', name: 'Ангел' }, { id: 'demon', name: 'Демон' }, { id: 'pirate', name: 'Пират' },
  { id: 'ninja', name: 'Ниндзя' }, { id: 'space', name: 'Космонавт' }, { id: 'knight', name: 'Рыцарь' },
  { id: 'wizard', name: 'Волшебник' }, { id: 'cowboy', name: 'Ковбой' }, { id: 'rock', name: 'Рок-звезда' },
  { id: 'royal', name: 'Королевский' }, { id: 'street', name: 'Стритвир' }, { id: 'winter', name: 'Зима' },
  { id: 'hero', name: 'Супергерой' }, { id: 'beach', name: 'Пляж' }, { id: 'sport', name: 'Спорт' },
  { id: 'chef', name: 'Шеф' }, { id: 'doctor', name: 'Доктор' }, { id: 'vampire', name: 'Вампир' },
  { id: 'samurai', name: 'Самурай' }, { id: 'disco', name: 'Диско' }, { id: 'tactical', name: 'Спецназ' },
];
/* Грамматика: GRAMMAR[id языка] = [темы]. Заполняется файлами src/grammar/*.js */
const GRAMMAR = {};
/* Скины карточек и анимации ответа. Заполняются src/packs/skins.js */
const CARD_SKINS = [{ id: 'plain', name: 'Классика', price: 0, rar: 'c', css: '', preview: '' }];
const ANSWER_FX = [{ id: 'basic', name: 'Обычный улёт', price: 0, rar: 'c', css: '', yes: null, no: null }];

/* Тесты уровня: LEVEL_WORDS[id языка] = { A1: [[слово, перевод, заметка?], ...], A2, B1, B2, C1 }. Заполняется src/grammar/lv*_words.js */
const LEVEL_WORDS = {};

/* Словарь по уровням: VOCAB[id языка][уровень] = [{ id, name, words: [[слово, перевод, заметка?], ...] }, ...]. Заполняется src/vocab/*.js */
const VOCAB = {};
/* Темы-ситуации для наборов словаря (поле tag у набора) */
const VOCAB_TAGS = [
  { id: 'basics', name: 'Основы' }, { id: 'people', name: 'Люди и семья' }, { id: 'body', name: 'Тело и внешность' },
  { id: 'health', name: 'Здоровье и больница' }, { id: 'home', name: 'Дом и быт' }, { id: 'food', name: 'Еда и кафе' },
  { id: 'shop', name: 'Магазин и покупки' }, { id: 'clothes', name: 'Одежда' }, { id: 'city', name: 'Город и транспорт' },
  { id: 'travel', name: 'Путешествия и отель' }, { id: 'work', name: 'Работа и офис' }, { id: 'business', name: 'Бизнес и экономика' },
  { id: 'money', name: 'Деньги и банк' }, { id: 'study', name: 'Учёба' }, { id: 'tech', name: 'Технологии и интернет' },
  { id: 'nature', name: 'Природа и погода' }, { id: 'sport', name: 'Спорт и хобби' }, { id: 'culture', name: 'Искусство и культура' },
  { id: 'media', name: 'СМИ и новости' }, { id: 'society', name: 'Общество, политика, закон' }, { id: 'science', name: 'Наука' },
  { id: 'emotions', name: 'Чувства и характер' }, { id: 'verbs', name: 'Глаголы и действия' }, { id: 'abstract', name: 'Абстрактные понятия' },
  { id: 'idioms', name: 'Выражения и идиомы' },
];

# Облачный прогресс через Firebase — 5 минут

Без этого приложение тоже работает, но прогресс живёт только в браузере. С Firebase каждый входит через Google, прогресс хранится в облаке и одинаковый на всех устройствах. Бесплатного тарифа Spark хватает с большим запасом.

## 1. Проект

1. Открой https://console.firebase.google.com и войди своим Google-аккаунтом.
2. «Создать проект» → имя, например `studiare` → Google Analytics можно выключить → «Создать».

## 2. Веб-приложение и ключи

1. На главной проекта нажми значок `</>` («Веб»), имя `studiare`, хостинг Firebase не нужен → «Зарегистрировать».
2. Появится блок `const firebaseConfig = { apiKey: "...", authDomain: "...", ... }`.
3. Скопируй значения в файл `firebase-config.js` в корне проекта вместо `null`:

```js
window.FIREBASE_CONFIG = {
  apiKey: "...",
  authDomain: "....firebaseapp.com",
  projectId: "...",
  storageBucket: "....appspot.com",
  messagingSenderId: "...",
  appId: "..."
};
```

Эти ключи не секретные, их можно класть в публичный репозиторий: доступ к данным закрывают правила из шага 4.

## 3. Вход через Google

1. Слева «Build → Authentication» → «Начать».
2. Вкладка «Sign-in method» → «Google» → включить, выбрать почту поддержки → «Сохранить».
3. Вкладка «Settings → Authorized domains» → «Add domain» → `ТВОЙ_НИК.github.io` (адрес GitHub Pages). Для проверки дома можно добавить и `10.43.160.47`.

## 4. База данных и правила

1. Слева «Build → Firestore Database» → «Создать базу данных» → регион `eur3` (Европа) → режим «Production».
2. Вкладка «Rules» → вставь и «Опубликовать» (вместо `ВСТАВЬ_СВОЙ_UID` — свой UID, см. шаг 6; пока не знаешь его — оставь как есть и вернись сюда после первого входа):

```
rules_version = '2';
service cloud.firestore {
  match /databases/{db}/documents {
    function isAdmin() { return request.auth != null && request.auth.uid in ['ВСТАВЬ_СВОЙ_UID']; }
    function isOwner(uid) { return request.auth != null && request.auth.uid == uid; }
    match /users/{uid} { allow read: if isOwner(uid) || isAdmin(); allow write: if isOwner(uid); }
    match /users/{uid}/data/{doc} { allow read: if isOwner(uid) || isAdmin(); allow write: if isOwner(uid); }
    match /users/{uid}/inbox/{msg} { allow read, delete: if isOwner(uid) || isAdmin(); allow create: if isAdmin(); }
    match /users/{uid}/live/{doc} { allow read: if isOwner(uid) || isAdmin(); allow write: if isOwner(uid) || isAdmin(); }
  }
}
```

Что здесь лежит:

- `users/{uid}` — короткая сводка игрока для админки (имя, уровень, монеты, серия, слов, когда был в игре). Пишет сам игрок, не чаще раза в 30 секунд.
- `users/{uid}/data/…` — сам прогресс. Каждый пишет только свой, админ может только читать.
- `users/{uid}/inbox/…` — подарки, сообщения и приколы. Создавать может только админ; игрок забирает и удаляет.
- `users/{uid}/live/…` — «Смотреть экран»: запрос админа (`req`), картинка экрана игрока (`screen`), нажатия админа (`cmd`) и штрихи маркера (`draw`). Игрок может запретить это в «Прогресс → Настройки».

## 5. Готово

Пересобери (`node build.mjs`) и выложи. В приложении: «Прогресс → Данные → Войти через Google». Текущий прогресс загрузится в облако; на другом устройстве войди тем же аккаунтом — всё появится.

## 6. Админка

1. Выложи сайт, открой его и войди через Google: «Прогресс → Данные → Войти через Google».
2. Там же под строкой аккаунта появится «Твой UID: …» и кнопка «Скопировать». Скопируй UID.
3. Впиши его в двух местах:
   - в правилах Firestore (шаг 4) вместо `ВСТАВЬ_СВОЙ_UID` → «Опубликовать». Несколько админов — через запятую: `['uid1', 'uid2']`;
   - в `firebase-config.js`: `window.LEXIFY_ADMINS = ['твой_uid'];`.
4. Пересобери и выложи. В «Прогресс → Данные» под аккаунтом появится «Админка»: список игроков, подарки (монеты, вещи, сундуки), сообщения, приколы, «Всем» и «Смотреть экран».

Список в `firebase-config.js` только показывает кнопку — защищают данные правила Firestore, поэтому без шага с правилами чужой админкой не воспользоваться.

Приколы временные и безобидные, приходят не чаще раза в 2 минуты; игрок может выключить их в «Прогресс → Настройки → Приколы от админа». Подарки приходят всегда.

Проверить админку без Firebase: открой приложение, в консоли браузера выполни `ADMIN_MOCK()` — откроется админка с тестовыми игроками, а все подарки, приколы и «Смотреть экран» применяются к этому же устройству.

## GitHub Pages

1. Репозиторий на GitHub (публичный), в корне лежат `index.html`, `sw.js`, `manifest.webmanifest`, `firebase-config.js`, `icons/`.
2. «Settings → Pages → Build and deployment → Deploy from a branch → main / (root)» → «Save».
3. Через минуту сайт будет по адресу `https://ТВОЙ_НИК.github.io/ИМЯ_РЕПОЗИТОРИЯ/`.

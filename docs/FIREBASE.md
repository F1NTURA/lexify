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
2. Вкладка «Rules» → вставь и «Опубликовать»:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{db}/documents {
    match /users/{uid}/data/{doc} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
  }
}
```

Так каждый читает и пишет только свой прогресс.

## 5. Готово

Пересобери (`node build.mjs`) и выложи. В приложении: «Прогресс → Данные → Войти через Google». Текущий прогресс загрузится в облако; на другом устройстве войди тем же аккаунтом — всё появится.

## GitHub Pages

1. Репозиторий на GitHub (публичный), в корне лежат `index.html`, `sw.js`, `manifest.webmanifest`, `firebase-config.js`, `icons/`.
2. «Settings → Pages → Build and deployment → Deploy from a branch → main / (root)» → «Save».
3. Через минуту сайт будет по адресу `https://ТВОЙ_НИК.github.io/ИМЯ_РЕПОЗИТОРИЯ/`.

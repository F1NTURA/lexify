/* Настройки Firebase для облачного прогресса (вход через Google).
   Эти ключи не секретные: доступ к данным ограничивают правила Firestore
   (каждый видит только свой прогресс, писать «подарки» может только админ). */
window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyCXpsrYOwR7S8xwQwuPpN709AVZnQNtXqA",
  authDomain: "lexify-40bc2.firebaseapp.com",
  projectId: "lexify-40bc2",
  storageBucket: "lexify-40bc2.firebasestorage.app",
  messagingSenderId: "973537067144",
  appId: "1:973537067144:web:6247959f370090e20c5f3d"
};

/* UID админов (через запятую, в кавычках). Свой UID видно в «Прогресс → Данные» после входа.
   Тот же список впиши в правила Firestore (функция isAdmin) — см. docs/FIREBASE.md. */
window.LEXIFY_ADMINS = ["U7mGFgtXR6fMeOp8uIc3fJ2SdDz2"];

/* Web client ID для входа через Google Identity Services (работает в установленном PWA,
   в отличие от popup/redirect). Берётся в Firebase → Auth → Google → Web SDK configuration.
   Для него в Google Cloud → Credentials → этот OAuth-клиент → Authorized JavaScript origins
   должны быть добавлены https://f1ntura.github.io (и http://localhost:8080 для теста). */
window.LEXIFY_GOOGLE_CLIENT_ID = "973537067144-oekrnsbeulk1vn637ggvitg4j6vtqatu.apps.googleusercontent.com";

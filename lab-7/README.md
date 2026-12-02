# Звіт до лабораторної роботи №7
## Тема: Завантаження даних з публічного API та відображення на сторінці
**Мета:** навчитися отримувати JSON із зовнішнього REST API через `fetch()` і показувати отримані дані в інтерфейсі «Акустичної варти».

**Виконав:** студент групи КН-41 Єпішин Олег

**Сайт:** https://wsudik.github.io/kn41-web/lab-7/ (секція «Активні сенсори»)
**Endpoint (MockAPI):** `GET https://6b0e97dc9c7de9cee4068dcb.mockapi.io/api/v1/sensors`
**Код:** [`js/app.js`](./js/app.js)

---

### 1. Тестовий API у MockAPI
На [mockapi.io](https://mockapi.io/projects) створено проєкт **Acoustic Watch** з API prefix `/api/v1` і ресурс **`sensors`** зі схемою `id` (Object ID), `name` (String), `district` (String), `noiseLevel` (Number), `status` (String). Ресурс містить 6 записів із полями `id` (рядок), `name`, `district`, `noiseLevel` (число), `status` (`active` / `inactive`):
```json
[
  { "id": "1", "name": "Сенсор Центр", "district": "Галицький", "noiseLevel": 72, "status": "active" },
  { "id": "2", "name": "Сенсор Сихів", "district": "Сихівський", "noiseLevel": 58, "status": "active" },
  …
]
```
Перед написанням JavaScript endpoint відкрито в адресному рядку браузера: повертається JSON-масив сенсорів.

### 2. Розмітка
```html
<section class="section sensors" id="sensors">
  <h2>Активні сенсори</h2>
  <p class="sensors__state" id="sensors-state">Завантаження даних…</p>
  <div id="sensors-list" class="sensors__list"></div>
</section>
```
Масиву з даними в коді більше немає — сторінка отримує їх під час відкриття.

### 3. Код
```js
const API_URL = "https://6b0e97dc9c7de9cee4068dcb.mockapi.io/api/v1/sensors";

async function loadSensors() {
  try {
    const response = await fetch(API_URL);          // чекаємо HTTP-відповідь (Response)
    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`);
    }
    const sensors = await response.json();          // чекаємо розбір JSON → масив
    renderSensors(sensors);
  } catch (error) {
    console.error("Не вдалося завантажити сенсори:", error);
    // + повідомлення на сторінці
  }
}
```
`renderSensors(sensors)` не містить `fetch()`: отримує готовий масив, очищує `#sensors-list` і для кожного сенсора створює `article.sensor-card` з назвою, районом, рівнем шуму та статусом. Текст вставляється через `textContent`, а не `innerHTML`, бо дані надходять ззовні.

### 4. Результат
![Сенсори з API](https://wsudik.github.io/kn41-web/lab-7/report/01-sensors.png)

DevTools → Network: GET-запит `sensors` зі статусом **200**:

![Network](https://wsudik.github.io/kn41-web/lab-7/report/02-network.png)

### 5. Обробка помилок
Якщо endpoint відповідає неуспішним статусом (перевірено відповіддю 404), `response.ok === false` → `throw` → `catch`: у Console — `Не вдалося завантажити сенсори: Error: HTTP error: 404`, на сторінці — повідомлення «Не вдалося завантажити дані».

![Стан помилки](https://wsudik.github.io/kn41-web/lab-7/report/03-error-state.png)

| Ситуація | Що відбувається |
|---|---|
| Помилка мережі | `fetch()` відхиляє Promise → `catch` |
| HTTP-помилка (404, 500) | відповідь є, але `response.ok === false` → `throw` → `catch` |
| Помилка JavaScript | виняток у коді (неправильний селектор тощо) → `catch` / Console |

### 6. Відповіді на контрольні питання
1. **API** — спосіб, яким одна програма отримує дані або функції іншої (сторінка ↔ сервер).
2. **Endpoint** — конкретна адреса API для певних даних, напр. `GET /api/v1/sensors`.
3. **GET** — отримання даних без їх зміни.
4. `fetch()` повертає **Promise**, який виконується об’єктом `Response`.
5. Об’єкт `Response`: статус, заголовки, тіло (ще не розібране).
6. `response.json()` читає тіло й перетворює JSON на JavaScript-дані.
7. Перший `await` чекає HTTP-відповідь, другий — читання і розбір тіла.
8. `response.ok` — `true` для статусів 200–299.
9. DevTools → **Network** (фільтр Fetch/XHR).
10. `try/catch` перехоплює помилки мережі, HTTP-помилки (через `throw`) і не дає сторінці «зламатися» мовчки.

### Висновок
Сторінка «Акустична варта» більше не містить вбудованого масиву: дані сенсорів завантажуються з REST API через `fetch()` + `async/await`, перевіряється `response.ok`, JSON перетворюється на масив і відображається у вигляді карток. Запит видно в Network зі статусом 200, помилки обробляються в `try/catch`.

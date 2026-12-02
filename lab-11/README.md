# Звіт до лабораторної роботи №11
## Тема: Створення REST API для бази
**Мета:** розширити наявний Express-сервер: реалізувати створення, читання, повне оновлення та видалення датчиків, перевірку вхідних даних і коректні HTTP-відповіді; перевірити API та оновити застосунок на Render.

**Виконав:** студент групи КН-41 Єпішин Олег

**Код сервера:** [`acoustic-watch-server/`](../acoustic-watch-server)
**Публічний URL API (Render):** https://acoustic-watch-server-wd2l.onrender.com

---

### 1. Нова структура
Продовжено проєкт з ЛР10 (без повторного створення):
```text
acoustic-watch-server/
├── src/
│   ├── data/sensors.js              без змін (5 датчиків)
│   ├── routes/sensors.routes.js     НОВИЙ: express.Router() з усіма маршрутами /api/sensors
│   ├── app.js                       НОВИЙ: створення і налаштування Express
│   └── server.js                    лише app.listen(PORT, '0.0.0.0')
├── tests/api-check.mjs              перевірка API (21 запит)
├── package.json  ·  package-lock.json  ·  .gitignore
```
`app.js` підключає `express.json()`, маршрутизатор `app.use('/api/sensors', sensorsRouter)`, обробник 404 після маршрутів і обробник помилок із 4 параметрами останнім (некоректний JSON → 400 `Invalid JSON`, інше → 500). Розділення `app.js` / `server.js` дозволить тестувати застосунок без відкриття порту.

### 2. REST API
| CRUD | Метод | Шлях | Успіх | Помилки |
|---|---|---|---|---|
| Read | GET | `/api/sensors` | 200 масив | — |
| Read | GET | `/api/sensors/:id` | 200 об’єкт | 400 `Invalid sensor ID`, 404 `Sensor not found` |
| Create | POST | `/api/sensors` | **201** новий датчик (id генерує сервер, `nextId`) | 400 `Invalid sensor data` |
| Update | PUT | `/api/sensors/:id` | 200 оновлений датчик (id не змінюється) | 400, 404 |
| Delete | DELETE | `/api/sensors/:id` | **204** без тіла | 400, 404 |

* `validSensor()` перевіряє: `name` і `district` — непорожні рядки, `noiseLevel` — скінченне **число** 0–120 (рядок `"72"` не приймається), `status` — `active` або `inactive`.
* `parseId()` перетворює `req.params.id` на додатне ціле число або повертає `null` → 400.
* `nextId` не дає повторити вже виданий id після видалення.

### 3. Самостійне завдання
**Фільтрація** (`req.query`):
```text
GET /api/sensors?status=active
GET /api/sensors?district=Галицький
GET /api/sensors?status=active&district=Сихівський   ← обидва фільтри одночасно
```
Без фільтрів — повний список; немає збігів — `[]` і 200.

**Статистика** `GET /api/sensors/stats` (зареєстровано **перед** `/:id`, щоб `stats` не стало id):
```json
{ "total": 5, "active": 4, "inactive": 1, "averageNoiseLevel": 66.4 }
```
Порахована через `filter()` і `reduce()`; для порожнього масиву середнє = 0, а не `NaN`.

### 4. Перевірка
Запити з таблиці методички (п. 7.8) виконано скриптом [`tests/api-check.mjs`](../acoustic-watch-server/tests/api-check.mjs) (`npm run check`), який надсилає ті самі HTTP-запити, що й Postman / Thunder Client, і порівнює коди відповідей:

| № | Запит / умова | Очікуваний код | Що перевірено |
|---|---|---|---|
| 1 | GET /api/sensors | 200 | масив |
| 2 | GET /api/sensors/1 | 200 | id = 1 |
| 3 | POST, усі поля правильні | 201 | новий id створено сервером |
| 4 | GET /api/sensors/{id} | 200 | дані збігаються |
| 5 | PUT /api/sensors/{id} | 200 | змінено всі 4 поля |
| 6 | DELETE /api/sensors/{id} | 204 | тіло порожнє |
| 7 | GET /api/sensors/{id} | 404 | Sensor not found |
| 8 | POST з порожнім name | 400 | Invalid sensor data |
| 9 | POST з noiseLevel = "70" | 400 | неправильний тип |
| 10 | PUT зі status = unknown | 400 | заборонений статус |
| 11 | GET /api/sensors/abc | 400 | Invalid sensor ID |
| 12 | GET /api/sensors/999 | 404 | неіснуючий датчик |
| + | POST з noiseLevel = 150, некоректний JSON, 4 запити з фільтрами, /stats, невідомий маршрут | 400 / 200 / 404 | — |

Усі 21 перевірка пройдені:

![npm run check](https://wsudik.github.io/kn41-web/lab-11/report/01-api-check.png)

CRUD-запити з `curl -i`:

![CRUD](https://wsudik.github.io/kn41-web/lab-11/report/02-crud.png)

### 5. Оновлення на Render
Після локальної перевірки зміни збережено в тому самому репозиторії `kn41-web`, а на Render запущено новий deploy (Web Service `acoustic-watch-server`, статус **Live**). Ті самі запити виконано вже до публічного URL **https://acoustic-watch-server-wd2l.onrender.com** — POST повернув 201 і новий датчик із виданим сервером id, DELETE — 204:

![Перевірка на Render](https://wsudik.github.io/kn41-web/lab-11/report/03-render-check.png)

Дані зберігаються лише в пам’яті процесу: після перезапуску або нового deploy масив знову завантажується з `sensors.js`, а зміни через POST/PUT/DELETE зникають. Постійне сховище буде реалізовано через MongoDB у наступній роботі.

### 6. Відповіді на контрольні питання
1. POST створює новий датчик (id дає сервер), PUT повністю замінює поля наявного.
2. 201 Created прямо повідомляє, що ресурс створено.
3. 204 — після успішного DELETE: дію виконано, повертати нічого.
4. `express.json()` розбирає JSON із тіла запиту в `req.body`.
5. `req.params` — частина шляху (`:id`), `req.query` — параметри після `?`, `req.body` — тіло POST/PUT.
6. Параметри URL — рядки; без перевірки `"abc"` або `-1` дали б хибний пошук.
7. `noiseLevel: "70"` — рядок, тому `validSensor()` поверне `false` → 400.
8. Щоб id були унікальними й клієнт не міг підмінити чужий запис.
9. Інакше Express зіставив би `/stats` з `/:id` і повернув 400 `Invalid sensor ID`.
10. Доданий датчик зникне — дані лише в пам’яті процесу.
11. Масив існує тільки на сервері; клієнт отримує дані через HTTP API.
12. База даних (MongoDB) і робота з нею замість масиву в пам’яті.

### Висновок
Express-сервер «Акустичної варти» перетворено на REST API з повним CRUD для ресурсу `sensors`: маршрути винесено в `express.Router()`, налаштування — в `app.js`, додано валідацію, коди 200/201/204/400/404/500, фільтрацію через `req.query` та статистику. Усі сценарії з таблиці перевірок (успішні та помилкові) проходять.

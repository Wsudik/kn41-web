# Звіт до лабораторної роботи №10
## Тема: Створення серверного застосунку на Node.js
**Мета:** навчитися створювати простий серверний застосунок на Node.js та Express, запускати його локально, працювати з HTTP-маршрутами й розгортати сервер в Інтернеті на Render.com.

**Виконав:** студент групи КН-41 Єпішин Олег

**Код сервера:** [`acoustic-watch-server/`](../acoustic-watch-server) (у ЛР11 його розширено; версія `server.js` на момент ЛР10 збережена в [`lab-10/src/server.js`](./src/server.js))
**Публічний URL API (Render):** https://acoustic-watch-server-wd2l.onrender.com

---

### 1. Створення проєкту
Серверну частину додано окремою підпапкою наявного репозиторію `kn41-web` (новий репозиторій не створювався):
```bash
mkdir acoustic-watch-server && cd acoustic-watch-server
npm init -y
npm install express
```
```text
acoustic-watch-server/
├── src/
│   ├── data/sensors.js   масив 5 датчиків (тимчасово замість БД)
│   └── server.js         Express-сервер і маршрути
├── .gitignore            node_modules/, .env
├── package.json
└── package-lock.json
```
`package.json`:
```json
{
  "name": "acoustic-watch-server",
  "type": "module",
  "scripts": {
    "start": "node src/server.js",
    "dev": "node --watch src/server.js"
  },
  "dependencies": { "express": "^5.1.0" }
}
```
`"type": "module"` дозволяє `import/export`; `npm start` — звичайний запуск (його використовує Render), `npm run dev` — перезапуск при змінах файлів (`node --watch`, без nodemon).

### 2. Сервер ([`src/server.js`](./src/server.js))
```js
const PORT = process.env.PORT || 3000;
app.use(express.json());
app.get('/', …)                    // { message: 'Acoustic Watch API is running' }
app.get('/api/sensors', …)         // масив датчиків
app.get('/api/sensors/:id', …)     // Number(req.params.id) + find(); 404 { message: 'Sensor not found' }
app.listen(PORT, '0.0.0.0', …)
```
Порт береться з `process.env.PORT` (на Render його задає платформа), локально — 3000.

**Самостійно реалізовані маршрути:**
| Метод | Маршрут | Результат |
|---|---|---|
| GET | `/api/sensors/active` | лише датчики зі `status: "active"` (оголошено **до** `/:id`, щоб `active` не сприймалося як id) |
| GET | `/api/districts` | перелік районів і кількість датчиків у кожному |
| GET | `/api/districts/:district` | датчики району; 404 `District not found`, якщо такого району немає |
| — | будь-який невідомий шлях | 404 `{ "message": "Route not found" }` |
| — | неочікувана помилка | 500 `{ "message": "Internal server error" }` |

### 3. Локальний запуск і перевірка
```bash
npm run dev
# Server is running on port 3000
```
![npm start](https://wsudik.github.io/kn41-web/lab-10/report/01-npm-start.png)

| Метод | URL | Очікувано | Отримано |
|---|---|---|---|
| GET | `/` | повідомлення про роботу сервера | 200 |
| GET | `/api/sensors` | масив 5 датчиків | 200 |
| GET | `/api/sensors/1` | датчик з id = 1 | 200 |
| GET | `/api/sensors/999` | `Sensor not found` | 404 |
| GET | `/api/sensors/active` | 4 активні датчики | 200 |
| GET | `/api/districts` | 4 райони з кількістю | 200 |
| GET | `/api/districts/Сихівський` | 2 датчики | 200 |

![Перевірка маршрутів](https://wsudik.github.io/kn41-web/lab-10/report/02-routes.png)

### 4. Розгортання на Render.com
Сервіс створено в Render Dashboard (вхід через GitHub): **New → Web Service**, джерело — публічний репозиторій `https://github.com/Wsudik/kn41-web`.

| Поле Render | Значення |
|---|---|
| Name | `acoustic-watch-server` |
| Branch | `main` |
| Root Directory | `acoustic-watch-server` (сервер — підпапка спільного репозиторію) |
| Language | Node |
| Build Command | `npm install` |
| Start Command | `npm start` |
| Instance Type | Free |

Render клонував репозиторій, встановив Node.js (за `"engines": {"node": ">=20"}`), виконав `npm install` (*added 65 packages, found 0 vulnerabilities*) і запустив `npm start`; порт сервіс отримує зі змінної `PORT`. Статус — **Live**, публічна адреса: **https://acoustic-watch-server-wd2l.onrender.com**

| URL | Відповідь |
|---|---|
| [https://acoustic-watch-server-wd2l.onrender.com/](https://acoustic-watch-server-wd2l.onrender.com/) | 200 `{"message":"Acoustic Watch API is running"}` |
| [https://acoustic-watch-server-wd2l.onrender.com/api/sensors](https://acoustic-watch-server-wd2l.onrender.com/api/sensors) | 200, масив 5 датчиків |
| [https://acoustic-watch-server-wd2l.onrender.com/api/sensors/1](https://acoustic-watch-server-wd2l.onrender.com/api/sensors/1) | 200, «Сенсор Центр» |
| [https://acoustic-watch-server-wd2l.onrender.com/api/sensors/999](https://acoustic-watch-server-wd2l.onrender.com/api/sensors/999) | 404 `Sensor not found` |

![Render](https://wsudik.github.io/kn41-web/lab-10/report/03-render.png)

Безкоштовний інстанс засинає після 15 хв без запитів, тож перший запит після паузи може чекати до хвилини. Репозиторій підключено як публічний (Public Git Repository), тому після `git push` новий deploy запускається в Dashboard: **Manual Deploy → Deploy latest commit**.

### 5. Відповіді на контрольні питання
1. Node.js виконує JavaScript поза браузером — тут як серверну програму, що відповідає на HTTP-запити.
2. Express скорочує створення сервера й маршрутів (`app.get(...)`), розбір JSON, коди відповіді — замість ручної роботи з модулем `http`.
3. Маршрут — HTTP-метод + шлях (`GET /api/sensors`).
4. `package.json` описує проєкт: назву, версію, тип модулів, npm-скрипти, залежності.
5. `npm start` — звичайний запуск (`node src/server.js`); `npm run dev` — `node --watch`, перезапуск після змін.
6. 404 — датчика з таким id немає.
7. Хостинг сам задає порт через змінну середовища; жорстке 3000 не працювало б на Render.
8. `localhost` доступний лише на власному комп’ютері; URL Render — публічна адреса в Інтернеті.
9. Render автоматично запускає новий build і deploy з гілки main (Auto-Deploy).

### Висновок
Створено Node.js-проєкт `acoustic-watch-server` з Express: маршрути `GET /`, `/api/sensors`, `/api/sensors/:id` (з обробкою 404) і три самостійні маршрути. Сервер запускається npm-скриптами, порт береться з `process.env.PORT`, код зберігається в підпапці репозиторію.

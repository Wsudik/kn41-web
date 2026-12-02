# Звіт до лабораторної роботи №8
## Тема: Робота з даними з API на TypeScript
**Мета:** описувати структуру даних з API за допомогою `interface`, виконувати `fetch()` з `async/await`, передавати типізований масив `Sensor[]` між функціями та відображати дані на сторінці.

**Виконав:** студент групи КН-41 Єпішин Олег

**Сайт:** https://wsudik.github.io/kn41-web/lab-8/
**Код:** [`src/sensors.ts`](./src/sensors.ts) → [`dist/sensors.js`](./dist/sensors.js) · [`tsconfig.json`](./tsconfig.json) · [`package.json`](./package.json)

---

### 1. Підключення TypeScript
```bash
npm init -y
npm install -D typescript     # dev dependency: потрібен лише для компіляції
npx tsc --init
```
`tsconfig.json` (мінімальна конфігурація з методички + `lib` для DOM-типів):
```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "ES2020",
    "strict": true,
    "rootDir": "./src",
    "outDir": "./dist",
    "lib": ["ES2020", "DOM", "DOM.Iterable"]
  },
  "include": ["src"]
}
```
Структура: `src/sensors.ts` — код студента, `dist/sensors.js` — результат компіляції, який підключено в `index.html`:
```html
<section class="section sensors">
  <h2>Активні сенсори</h2>
  <div id="sensors" class="sensors__list"></div>
</section>
<script type="module" src="./dist/sensors.js"></script>
```

### 2. Тип даних
```ts
interface Sensor {
  id: string;
  name: string;
  district: string;
  noiseLevel: number;
  status: "active" | "inactive";
}
```
`Sensor[]` — масив сенсорів; `status` може мати лише два значення.

### 3. Функції
* `loadSensors(): Promise<void>` — `fetch(API_URL)`, перевірка `response.ok`, `const sensors: Sensor[] = await response.json()`, виклик `renderSensors(sensors)`; помилки — у `catch`.
* `renderSensors(sensors: Sensor[]): void` — `document.querySelector<HTMLDivElement>("#sensors")`, перевірка на `null`, створення `div.sensor-card` для кожного сенсора.
* Допоміжні `strong(text: string, className: string): HTMLElement` і `showState(message: string, isError = false): void`.
* У кінці файлу — `loadSensors();`.

Endpoint — той самий проєкт MockAPI, що й у ЛР7: `GET https://6b0e97dc9c7de9cee4068dcb.mockapi.io/api/v1/sensors`.

### 4. Компіляція
```bash
npx tsc           # src/sensors.ts → dist/sensors.js
npx tsc --watch   # автоматична перекомпіляція під час редагування
```
Компіляція проходить без помилок у режимі `strict`.

### 5. Результат
![Картки з API](https://wsudik.github.io/kn41-web/lab-8/report/01-sensors.png)

Network — запит `sensors` зі статусом 200:

![Network](https://wsudik.github.io/kn41-web/lab-8/report/02-network.png)

Якщо API відповідає помилкою, на сторінці з’являється повідомлення, а в Console — `Помилка: Error: …`:

![Помилка](https://wsudik.github.io/kn41-web/lab-8/report/03-error-state.png)

### Висновок
Завантаження сенсорів переписано на TypeScript: структура відповіді API описана `interface Sensor`, функції мають типізовані параметри й результати (`Sensor[]`, `void`, `Promise<void>`), DOM-елемент отримується з generic-типом `HTMLDivElement` з перевіркою на `null`. Браузер виконує скомпільований `dist/sensors.js`, а дані з API відображаються картками.

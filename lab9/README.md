# Звіт до лабораторної роботи №9
## Тема: Створення простого Angular-застосунку («Todo list»)
### Мета: навчитися створювати простий Angular-застосунок, працювати з компонентом і шаблоном, відображати список даних, обробляти натискання кнопок, виконувати production build та публікувати готовий застосунок через GitHub Pages.

**Опублікований застосунок:** https://wsudik.github.io/kn41-web/lab9/dist/acoustic-watch/browser/

**Код:** [`acoustic-watch/`](./acoustic-watch) · **Workflow збірки та публікації:** [`.github/workflows/deploy.yml`](../.github/workflows/deploy.yml) · [запуски в GitHub Actions](https://github.com/Wsudik/kn41-web/actions)

> Збірку (`npm install`, `ng version`, `ng build`), перевірку production-версії через `http-server` і публікацію виконує GitHub Actions (варіант публікації з п. 15–16 методичних вказівок). Наведені нижче вивід команд і скріншоти отримано саме під час цього запуску.

---
### 1. Встановлення необхідних програм
```bash
node -v
npm -v
npm install -g @angular/cli
ng version
```
Версії середовища:
```text
node -v  ->  v24.22.3
npm -v   ->  11.19.1

Angular CLI       : 22.3.0
Angular           : 22.3.0
Node.js           : 24.22.3
Package Manager   : npm 11.19.1
Operating System  : linux x64

┌───────────────────────────┬───────────────────┬───────────────────┐
│ Package                   │ Installed Version │ Requested Version │
├───────────────────────────┼───────────────────┼───────────────────┤
│ @angular/build            │ 22.3.0            │ ^22.0.0           │
│ @angular/cli              │ 22.3.0            │ ^22.0.0           │
│ @angular/common           │ 22.3.0            │ ^22.0.0           │
│ @angular/compiler         │ 22.3.0            │ ^22.0.0           │
│ @angular/compiler-cli     │ 22.3.0            │ ^22.0.0           │
│ @angular/core             │ 22.3.0            │ ^22.0.0           │
│ @angular/forms            │ 22.3.0            │ ^22.0.0           │
│ @angular/platform-browser │ 22.3.0            │ ^22.0.0           │
│ rxjs                      │ 7.8.2             │ ~7.8.0            │
│ typescript                │ 6.0.3             │ ~6.0.2            │
└───────────────────────────┴───────────────────┴───────────────────┘
```
![ng version](https://wsudik.github.io/kn41-web/lab9/report/05-ng-version.png)

### 2. Створення та запуск проєкту
Структура проєкту відповідає тому, що створює Angular CLI командою нижче: standalone-застосунок без `AppModule`, SSR і SSG.
```bash
ng new acoustic-watch --routing=false --style=css --skip-tests
cd acoustic-watch
ng serve --open        # режим розробки, http://localhost:4200
```
Основні файли:

| Файл | Призначення |
|---|---|
| [`src/app/sensor.ts`](./acoustic-watch/src/app/sensor.ts) | інтерфейс `Sensor` (модель датчика) |
| [`src/app/app.ts`](./acoustic-watch/src/app/app.ts) | логіка компонента: масив `sensors`, методи `addSensor()`, `deleteSensor()`, `toggleStatus()` |
| [`src/app/app.html`](./acoustic-watch/src/app/app.html) | шаблон: форма та список карток через `@for` |
| [`src/app/app.css`](./acoustic-watch/src/app/app.css) | стилі; неактивні датчики напівпрозорі й мають сіру смугу |
| [`src/main.ts`](./acoustic-watch/src/main.ts) | точка запуску (`bootstrapApplication`) |

### 3. Модель датчика
```ts
export interface Sensor {
  id: number;
  name: string;
  district: string;
  noiseLevel: number;
  status: 'active' | 'inactive';
}
```

### 4. Відображення списку та обробка кнопок
```html
@for (sensor of sensors; track sensor.id) {
  <article class="sensor-card" [class.inactive]="sensor.status === 'inactive'">
    <h3>{{ sensor.name }}</h3>
    ...
    <button type="button" (click)="toggleStatus(sensor.id)">Змінити статус</button>
    <button type="button" class="delete-button" (click)="deleteSensor(sensor.id)">Видалити</button>
  </article>
} @empty {
  <p>Датчиків поки немає.</p>
}
```
Поля форми зв'язані з компонентом через `[(ngModel)]` (тому в `imports` компонента підключено `FormsModule`).

### 5. Перевірка роботи (production-версія, відкрита через `http-server`)
```bash
npx http-server dist/acoustic-watch/browser
```
**1) Початковий стан: три датчики**

![Початковий стан](https://wsudik.github.io/kn41-web/lab9/report/01-start.png)

**2) Додано датчик «Сенсор Личаків» (Личаківський, 64 дБ)**

![Додавання](https://wsudik.github.io/kn41-web/lab9/report/02-added.png)

**3) «Змінити статус» для «Сенсор Центр»: active → inactive, картка стала менш яскравою**

![Зміна статусу](https://wsudik.github.io/kn41-web/lab9/report/03-toggled.png)

**4) Статус повернуто на active, «Сенсор Сихів» видалено**

![Видалення](https://wsudik.github.io/kn41-web/lab9/report/04-deleted.png)

Після перевірки на сторінці залишились картки «Сенсор Центр», «Сенсор Левандівка», «Сенсор Личаків»; помилок у консолі браузера немає.

### 6. Production build: `ng build`
```text
$ ng build --base-href ./
✔ Building...
Initial chunk files | Names         |  Raw size | Estimated transfer size
main-OARJQ5TP.js    | main          | 168.86 kB |                47.60 kB
styles-CKA34GAD.css | styles        |  34 bytes |                34 bytes

                    | Initial total | 168.89 kB |                47.64 kB

Application bundle generation complete. [1.461 seconds]

Output location: .../lab9/acoustic-watch/dist/acoustic-watch
```
`--base-href ./` потрібен, щоб застосунок коректно відкривався з підпапки на GitHub Pages (`/kn41-web/lab9/dist/acoustic-watch/browser/`), а не лише з кореня сайту.

![ng build](https://wsudik.github.io/kn41-web/lab9/report/06-ng-build.png)

### 7. Файли в `dist`
Папка `dist/acoustic-watch/browser`:

![dist](https://wsudik.github.io/kn41-web/lab9/report/07-dist.png)

Файл `dist/acoustic-watch/browser/index.html` (стилі вбудовані, скрипт `main-….js` підключено як модуль):

![index.html](https://wsudik.github.io/kn41-web/lab9/report/08-index-html.png)

### 8. Публікація на GitHub Pages
Workflow [`deploy.yml`](../.github/workflows/deploy.yml) при кожному `push` у `main`:
1. встановлює Node.js 24 та залежності (`npm install`);
2. виконує `ng version` і `ng build --base-href ./`;
3. запускає `http-server` і перевіряє production-версію в браузері (скріншоти вище);
4. публікує вміст `dist/acoustic-watch/browser` на GitHub Pages за адресою  
   **https://wsudik.github.io/kn41-web/lab9/dist/acoustic-watch/browser/**

`node_modules/` і `dist/` у репозиторій не додаються (`.gitignore`): залежності відновлюються командою `npm install`, а `dist` створює GitHub Actions.

---
### Контрольні запитання
1. **Що таке Angular?** — фреймворк від Google для створення односторінкових вебзастосунків на TypeScript; застосунок складається з компонентів (клас + HTML-шаблон + стилі).
2. **Для чого потрібен Angular CLI?** — це набір команд `ng` для створення проєкту (`ng new`), генерації компонентів, запуску dev-сервера (`ng serve`) і збірки (`ng build`).
3. **Що робить команда `ng new`?** — створює новий Angular-проєкт: структуру папок, конфігурацію (`angular.json`, `tsconfig.json`, `package.json`), основний компонент і встановлює залежності.
4. **Для чого використовується `ng serve`?** — запускає локальний сервер розробки (`http://localhost:4200`), який автоматично перезбирає й оновлює сторінку після змін у коді.
5. **Що таке компонент Angular?** — будівельний блок інтерфейсу: клас TypeScript з декоратором `@Component`, що містить дані й методи, та пов'язаний з ним HTML-шаблон і CSS-стилі. У цій роботі основний компонент — `App` (`selector: 'app-root'`).
6. **Що робить `@for` у шаблоні?** — повторює HTML-блок для кожного елемента масиву (тут — створює картку для кожного датчика з `sensors`); блок `@empty` показується, коли масив порожній.
7. **Для чого потрібен `track sensor.id`?** — щоб Angular відстежував кожну картку за унікальним `id` і при додаванні/видаленні оновлював лише змінені елементи DOM, а не перемальовував весь список.
8. **Чим `ng serve` відрізняється від `ng build`?** — `ng serve` запускає застосунок у пам'яті для розробки (без оптимізації, з автооновленням), а `ng build` створює оптимізовані статичні файли для публікації на вебсервері.
9. **Для чого створюється папка `dist`?** — у ній зберігається результат production-збірки (HTML, JS, CSS), який можна розмістити на будь-якому статичному хостингу, наприклад GitHub Pages.

---
### Висновок
Створено Angular-застосунок «Акустична варта» з одним standalone-компонентом: список датчиків відображається через `@for`, реалізовано додавання, видалення та перемикання статусу active/inactive з різним візуальним оформленням. Виконано production build (`ng build`), перевірено роботу зібраної версії через `http-server` і опубліковано застосунок на GitHub Pages за допомогою GitHub Actions.

# Звіт до лабораторної роботи №3
## Тема: Адаптивна верстка вебсторінки за допомогою Flexbox, CSS Grid та препроцесора SCSS
**Мета:** набути практичних навичок перетворення створеної HTML/CSS-сторінки на адаптивний інтерфейс із SCSS, Media Queries, Flexbox та CSS Grid.

**Виконав:** студент групи КН-41 Єпішин Олег

**Сайт (GitHub Pages):** https://wsudik.github.io/kn41-web/lab-3/
**Код:** [`scss/`](./scss) · [`index.html`](./index.html) · [`css/main.css`](./css/main.css) (результат компіляції)

---

### 1. Структура проєкту
```text
lab-3/
├── index.html
├── assets/images/hero.svg
├── css/main.css          ← згенерований Sass, вручну не редагується
├── scss/
│   ├── _variables.scss   кольори, відступи, breakpoints, контейнер, радіуси
│   ├── _mixins.scss      respond-to, flex-center, container, flex-stack, responsive-grid, surface
│   ├── _base.scss        box-sizing, body, типографіка, img, поля форм
│   ├── _layout.scss      контейнер, header, hero, секції, сітки, форма, footer
│   ├── _components.scss  навігація, кнопки, картки, warning, таблиця, поля форми
│   └── main.scss         точка входу: лише @use
└── package.json          скрипти Sass
```
HTML-структура з ЛР2 збережена; додано `<meta name="viewport" content="width=device-width, initial-scale=1.0">` (вже був) і змінено шлях до CSS.

### 2. Модулі Sass: `@use` замість `@import`
```scss
// main.scss
@use "variables";
@use "mixins";
@use "base";
@use "layout";
@use "components";
```
У partials змінні та mixins підключаються з простором імен: `@use "variables" as v;` → `v.$color-primary`, `@include m.respond-to(v.$bp-tablet)`.

### 3. Змінні та mixins
* Змінні: 19 кольорів (`$color-primary`, `$color-danger` …), відступи `$space-xs…$space-xl`, `$container-max: 1040px`, `$radius`, breakpoints `$bp-tablet: 768px`, `$bp-desktop: 1024px`.
* Mixins (6): `respond-to($bp)` — media query Mobile First; `flex-center`; `container` — `width: min(100% - 32px, 1040px)`; `flex-stack($direction, $gap)`; `responsive-grid($tablet, $desktop)` — сітка 1 → N → M колонок; `surface($bg)` — рамка, радіус, фон картки.
* Nesting — не глибше 3 рівнів (`.header { &__inner { @include respond-to {…} } }`).

### 4. Flexbox і Grid
| Компонент | Технологія | Mobile → Tablet → Desktop |
|---|---|---|
| header, nav | Flexbox | колонка → рядок (`flex-wrap`) |
| footer, footer nav | Flexbox | колонка → рядок |
| внутрішня структура картки | Flexbox (`flex-direction: column`) | — |
| hero | Grid | 1 колонка → `1.1fr 0.9fr` |
| «Поточний моніторинг» | Grid | **1 → 2 → 5** колонок |
| «Напрями роботи» | Grid | **1 → 2 → 4** колонки |
| форма | Grid | поля 1 → 2 колонки; desktop: `2fr 1fr` (поля + опис) |

Заголовки адаптуються через `clamp()`: `.hero__title { font-size: clamp(1.8rem, 6vw, 3.2rem); }`.
Таблиця має обгортку `.table-wrapper { overflow-x: auto; }` і `min-width: 640px` — гортається лише таблиця, а не сторінка.

### 5. Компіляція SCSS
```bash
npm install          # devDependency: sass
npm run build        # sass --no-source-map scss/main.scss css/main.css
npm run sass         # режим --watch під час розробки
```
Компіляцію виконує також GitHub Actions ([журнал](https://wsudik.github.io/kn41-web/logs/sass.txt)), а згенерований `css/main.css` зберігається в репозиторії.

### 6. Перевірка в DevTools / на різних ширинах
Сторінку перевірено в режимі емуляції пристроїв на 375, 768, 1024 та 1280 px ([журнал перевірки](https://wsudik.github.io/kn41-web/logs/lab-3-responsive.txt)): горизонтального scroll на рівні `body` немає, кількість колонок сіток змінюється згідно з завданням.

![Результати перевірки](https://wsudik.github.io/kn41-web/lab-3/report/05-checks.png)

| Mobile 375 px | Tablet 768 px |
|---|---|
| ![375](https://wsudik.github.io/kn41-web/lab-3/report/01-mobile-375.png) | ![768](https://wsudik.github.io/kn41-web/lab-3/report/02-tablet-768.png) |

Desktop 1280 px:

![1280](https://wsudik.github.io/kn41-web/lab-3/report/04-desktop-1280.png)

### 7. Виконання обов’язкових вимог
| № | Вимога | Виконання |
|---|---|---|
| 1–2 | Проєкт ЛР2, meta viewport | так |
| 3–4 | Стилі в SCSS, модулі `@use` | так, `@import` не використовується |
| 5–8 | `_variables`, `_mixins`, змінні для кольорів/spacing/breakpoints, ≥2 mixins | так, 6 mixins |
| 9 | Nesting ≤ 3 рівнів | так |
| 10–11 | Flexbox ≥ 2, Grid ≥ 2 ділянок | Flexbox: header, nav, footer, картки; Grid: hero, 2 сітки карток, форма |
| 12–18 | Media Queries, hero, 1→2→5, 1→2→4, таблиця, форма, footer | так (див. скріншоти) |
| 19–20 | SCSS компілюється, перевірка на ≥3 ширинах | так, 4 ширини |

### Висновок
Сайт «Акустична варта» переведено на модульну архітектуру SCSS: дизайн-система винесена у змінні, повторювані патерни — у mixins. За підходом Mobile First сторінка коректно перебудовується для mobile, tablet і desktop: одновимірні компоненти зроблено на Flexbox, сітки — на CSS Grid, горизонтального переповнення немає.

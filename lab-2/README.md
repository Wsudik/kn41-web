# Звіт до лабораторної роботи №2
## Тема: Верстка сайту компанії згідно з інструкцією (HTML/CSS)
**Мета:** практично застосувати CSS для оформлення семантичної HTML-структури: підключення зовнішнього CSS, селектори, каскад, specificity, типи блоків і Box Model.

**Виконав:** студент групи КН-41 Єпішин Олег

**Сайт (GitHub Pages):** https://wsudik.github.io/kn41-web/lab-2/
**Код:** [`index.html`](./index.html) · [`css/style.css`](./css/style.css) · [`images/`](./images)

---

### 1. Структура проєкту
```text
lab-2/
├── index.html
├── css/
│   └── style.css
└── images/
    └── hero.svg
```
JavaScript і CSS-фреймворки (Bootstrap, Tailwind) не використовуються.

### 2. Семантична HTML-структура
```text
<body>
├── <header> — логотип «Акустична варта», слоган, <nav>
├── <main>
│   ├── <section class="hero"> — вступ: заголовок, 2 абзаци, кнопка
│   ├── <section id="monitoring"> — поточний моніторинг: об’єкт, рівень, період, точки, статус
│   ├── <section id="services"> — 4 картки <article> «Напрями роботи»
│   ├── <aside id="warning"> — попередження про перевищення
│   ├── <section id="measurements"> — таблиця останніх вимірювань
│   └── <section id="order"> — форма: ім’я, email, тип об’єкта, період, опис, кнопка
└── <footer> — назва, контакти, навігація, рік
```

### 3. Підключення CSS
```html
<link rel="stylesheet" href="css/style.css">
```

### 4. Використані селектори
| Тип | Приклад у `style.css` |
|---|---|
| універсальний | `*, *::before, *::after { box-sizing: border-box; }` |
| елемента | `body`, `p`, `img`, `a` |
| класу | `.card`, `.nav__link`, `.warning__badge` |
| id | `#warning h2` |
| атрибута | `[data-status="ok"]`, `input[type="email"]`, `a[href^="tel:"]` |
| групування | `h1, h2, h3 { … }`, `input, select, textarea, button { font: inherit; }` |

### 5. Каскад і specificity (навмисний конфлікт)
Заголовок «Увага!» отримує колір із трьох правил:
```css
h2              { color: #14213d; }  /* (0,0,1) */
.warning__title { color: #b71c1c; }  /* (0,1,0) */
#warning h2     { color: #e53935; }  /* (1,0,1) — перемагає */
```
У DevTools → Elements → Styles перші два правила перекреслені. Перевірка обчисленого стилю: `#warning h2 → color: rgb(229, 57, 53)`.
Другий приклад: `.status` і `.status--ok` мають однакову specificity (0,1,0), тому перемагає правило, записане пізніше.

### 6. Box Model і display
* Картка вимірювання `.measure-card`: `width: calc((100% - 64px) / 5)`, `height: 132px`, `padding: 16px`, `border: 1px`, `margin-right/bottom: 16px`, `box-sizing: border-box` (рамка і padding входять у задану ширину).
* `display: inline-block` — картки моніторингу та напрямів роботи, пункти меню, половини hero та footer.
* `display: block` — `.logo__title`, `.badge`, `img`, поля форми.
* `display: inline` — зірочка обов’язкового поля `.required`.
* Пробіли між inline-block елементами прибрано через `font-size: 0` у батьківського блока.

### 7. Position, transition, transform
* `.warning { position: relative; }` + `.warning__badge { position: absolute; top: 16px; right: 16px; }` — позначка «72 дБ» у куті попередження.
* `transition` для кнопки, карток і пунктів меню; при наведенні кнопка змінює колір (`#1f8a4c → #146c3a`) і піднімається (`transform: translateY(-2px)`).
* Декоративний елемент датчика `.sensor-icon`: `transform: rotate(45deg) scale(0.9)`, при наведенні на заголовок — `rotate(225deg) scale(1.1)`.

### 8. Результат
![Сторінка на десктопі](https://wsudik.github.io/kn41-web/lab-2/report/01-desktop.png)

Наведення на кнопку (зміна кольору через `transition`):

![Hover кнопки](https://wsudik.github.io/kn41-web/lab-2/report/02-button-hover.png)

### 9. Відповіді на контрольні питання
1. **CSS** відповідає за зовнішній вигляд сторінки: кольори, шрифти, розміри, відступи, розташування.
2. **Способи підключення:** зовнішній файл (`<link>`), внутрішній блок `<style>`, атрибут `style` (inline), а також `@import` усередині CSS.
3. **Селектор елемента** застосовується до всіх тегів цього типу (`p`), **селектор класу** — лише до елементів з атрибутом `class` (`.notice`), і його можна використати багато разів.
4. **id** — унікальний ідентифікатор одного елемента на сторінці: для якорів (`#order`), зв’язку з JS і специфічних стилів.
5. **`*`** вибирає всі елементи (у роботі — для `box-sizing: border-box`).
6. **Селектор атрибута** вибирає елементи за наявністю або значенням атрибута (`input[type="email"]`).
7. **Каскад** — алгоритм вибору фінального значення властивості з кількох правил: важливість, specificity, порядок у коді.
8. **Specificity** — «вага» селектора (id, класи/атрибути/псевдокласи, елементи).
9. Переможе **`#warning`**, бо id має найбільшу specificity.
10. Правило **перекреслене в DevTools**, якщо його перевизначило сильніше або пізніше правило.
11. **margin** — зовнішній відступ (простір між блоками), **padding** — внутрішній (між рамкою і вмістом).
12. **Box Model:** content → padding → border → margin.
13. **block** займає всю ширину й починається з нового рядка; **inline-block** стоїть у рядку, але має width/height і вертикальні відступи; **inline** стоїть у рядку без width/height.
14. **`box-sizing: border-box`** включає padding і border у задану ширину, тож блок не «розростається».
15. Зміна правила може **не діяти**, якщо його перекриває сильніше правило, селектор не відповідає елементу або браузер узяв кешовану версію CSS.

### Висновок
Створено односторінковий сайт «Акустична варта» без фреймворків і JavaScript. На практиці застосовано всі типи селекторів, розібрано конфлікт правил і specificity, Box Model з `box-sizing: border-box`, різні значення `display`, позиціювання `relative/absolute`, плавні переходи `transition` та трансформації `transform`.

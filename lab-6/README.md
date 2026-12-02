# Звіт до лабораторної роботи №6
## Тема: Відображення та фільтрація сенсорів у DOM
**Мета:** навчитися відображати дані сенсорів на сторінці «Акустична варта» та фільтрувати їх за районом і статусом.

**Виконав:** студент групи КН-41 Єпішин Олег

**Сайт:** https://wsudik.github.io/kn41-web/lab-6/ (секція «Активні сенсори»)
**Код:** [`js/app.js`](./js/app.js) · [`index.html`](./index.html) · [`scss/_sensors.scss`](./scss/_sensors.scss)

---

### 1. Розмітка секції
Після «Поточного моніторингу» додано секцію з заголовком, двома фільтрами та порожнім контейнером, який заповнює JavaScript:
```html
<section class="section active-sensors" id="sensors">
  <h2>Активні сенсори</h2>
  <div class="sensor-filters">
    <label>Район <select id="district-filter">…</select></label>
    <label><input type="checkbox" id="critical-filter"> Тільки критичні</label>
  </div>
  <div class="sensor-list"></div>
</section>
```

### 2. Дані
Використано об’єкти `NoiseSensor` із ЛР5 (6 сенсорів у 6 районах). Статус визначає метод `sensor.getStatus()` за правилом ≤ 55 normal, ≤ 70 warning, > 70 critical.

### 3. Реалізація ([`js/app.js`](./js/app.js))
1. `querySelector()` — посилання на `.sensor-list`, `#district-filter`, `#critical-filter`.
2. `createSensorCard(sensor)` — `createElement("article")`, класи `sensor-card` і `sensor-card--${status}`, текст через `textContent` (ID, район, локація, рівень шуму, статус), повертає готову картку.
3. `renderSensors(sensorArray)` — очищує контейнер `replaceChildren()` і додає картки через `append()`.
4. `applyFilters()` — читає `districtFilter.value` і `criticalFilter.checked`, створює новий масив через `filter()` (обидві умови одночасно) і повторно викликає `renderSensors()`.
5. `addEventListener("change", applyFilters)` для select і checkbox; після завантаження — `renderSensors(sensors)`.

Статуси оформлені лівою смугою та кольоровою позначкою: normal — зелений, warning — помаранчевий, critical — червоний. Якщо за умовами сенсорів немає, список порожній (CSS `:empty` показує лише підказку).

### 4. Перевірка
| Умова | Результат |
|---|---|
| Усі райони | NS-01 … NS-06 |
| Район «Галицький» | NS-01 |
| Тільки критичні | NS-03, NS-06 |
| «Шевченківський» + тільки критичні | NS-03 |
| «Галицький» + тільки критичні | порожньо |
| Знову «Усі райони» | NS-01 … NS-06 |

| Усі сенсори | Район «Галицький» |
|---|---|
| ![all](https://wsudik.github.io/kn41-web/lab-6/report/01-all.png) | ![district](https://wsudik.github.io/kn41-web/lab-6/report/02-district.png) |
| **Тільки критичні** | **Шевченківський + критичні** |
| ![critical](https://wsudik.github.io/kn41-web/lab-6/report/03-critical.png) | ![both](https://wsudik.github.io/kn41-web/lab-6/report/04-district-and-critical.png) |

### 5. Відповіді на контрольні питання
1. `document.querySelector()` повертає перший елемент, що відповідає CSS-селектору.
2. `document.createElement()` створює новий HTML-елемент (ще не доданий у DOM).
3. `textContent` задає текст елемента без інтерпретації HTML.
4. Інакше нові картки додавалися б до старих і з’являлися б дублікати.
5. `filter()` повертає новий масив з елементами, для яких колбек повернув `true`.
6. `select.value`.
7. `checkbox.checked` (`true` / `false`).
8. Фільтр лише змінює дані; щоб змінилася сторінка, відфільтрований масив треба заново відобразити.

### Висновок
На сторінці створено секцію «Активні сенсори», картки якої генеруються з JavaScript-об’єктів, а статуси мають різне оформлення. Фільтри за районом і «Тільки критичні» працюють разом через одну функцію `applyFilters()`, що спрацьовує на подію `change`.

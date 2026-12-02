# Звіт до лабораторної роботи №5
## Тема: Проєктування системи класів у JavaScript на прикладі вебпроєкту «Акустична варта»
**Мета:** навчитися переходити від окремих об’єктів і функцій до системи взаємопов’язаних класів: виділяти сутності, визначати стан і поведінку, розподіляти відповідальності, будувати композицію, обґрунтовано використовувати наслідування та інтегрувати модель у вебпроєкт.

**Виконав:** студент групи КН-41 Єпішин Олег

**Сайт:** https://wsudik.github.io/kn41-web/lab-5/ (секція «Датчики мережі» + DevTools → Console)
**Код:** [`js/`](./js)

---

### 1. Що рефакториться
У попередній версії дані були «голими» значеннями та plain objects, а логіку виконували окремі функції, які знали внутрішню структуру об’єкта (перевірка коректності рівня, класифікація статусу за порогами, пошук/фільтрація, обчислення середнього). Ці операції перенесено в класи:
* перевірка рівня → `NoiseSensor.isValidNoiseLevel()` (static);
* класифікація → `sensor.getStatus()` з централізованими межами `NOISE_LIMITS`;
* пошук, фільтрація, середнє → методи `MonitoringSystem`.

### 2. Таблиця класів
| Клас | Стан | Поведінка | Взаємодія |
|---|---|---|---|
| `NoiseSensor` | `id, district, location, noiseLevel, measurements` | `getStatus()`, `updateNoiseLevel()`, `addMeasurement()`, `getLastMeasurement()`; static `isValidNoiseLevel()`, `fromObject()` | містить `NoiseMeasurement[]`, зберігається в `MonitoringSystem` |
| `NoiseMeasurement` | `value, measuredAt` | `isValid()`, `toString()` | належить датчику |
| `MonitoringSystem` | `sensors` | `addSensor()`, `findSensorById()`, `getSensorsByDistrict()`, `getCriticalSensors()`, `getAverageNoiseLevel()` | містить `NoiseSensor[]` |
| `MobileNoiseSensor extends NoiseSensor` | + `batteryLevel` | + `needsCharging()`, static `fromObject()` | «є різновидом» NoiseSensor |

Схема зв’язків:
```text
MonitoringSystem ──sensors──▶ NoiseSensor[] ──measurements──▶ NoiseMeasurement[]
                                   ▲
                          MobileNoiseSensor (extends)
```
Чого класи **не роблять:** `NoiseSensor` не шукає інші датчики і не створює HTML; `MonitoringSystem` не працює з DOM. Картку будує окрема функція `renderSensorCard()` в `app.js` (шар представлення). Окремий клас для району не створювався — район лише рядок без власної поведінки.

### 3. Структура файлів
```text
js/
├── config.js                  NOISE_LIMITS (55 / 70), VALID_RANGE
├── models/
│   ├── NoiseSensor.js
│   ├── NoiseMeasurement.js
│   └── MobileNoiseSensor.js
├── services/
│   └── MonitoringSystem.js
└── app.js                     ініціалізація, рендеринг, форма, експерименти в Console
```
```html
<script type="module" src="./js/app.js"></script>
```

### 4. Ключові рішення
* **Бізнес-правило** (`≤ 55` — normal, `≤ 70` — warning, `> 70` — critical) задане один раз: `export const NOISE_LIMITS = Object.freeze({ normalMax: 55, warningMax: 70 })`. `getStatus()` та `getCriticalSensors()` числа 55/70 не дублюють.
* **static-методи:** `isValidNoiseLevel(value)` не потребує стану конкретного датчика, тому викликається через клас: `NoiseSensor.isValidNoiseLevel(74)`; `fromObject(data)` перевіряє поля і створює екземпляр.
* **Створення екземплярів:** `sensorsData.map((data) => NoiseSensor.fromObject(data))` — `map` перетворює кожен plain object на об’єкт, а фабрика гарантує, що в систему не потрапить запис без обов’язкових полів.
* **`updateNoiseLevel()`** спочатку перевіряє значення static-методом і лише потім змінює стан.
* **Дубль id** у `addSensor()` відхиляється помилкою; додати можна лише `instanceof NoiseSensor`.
* **Порожня система:** `getAverageNoiseLevel()` повертає `null`.
* **Композиція:** `MonitoringSystem → NoiseSensor[]` і `NoiseSensor → NoiseMeasurement[]`; `addMeasurement()` додає вимірювання і оновлює `noiseLevel`, тож статус змінюється автоматично.
* **Наслідування:** `MobileNoiseSensor extends NoiseSensor` — мобільний датчик справді є різновидом датчика; `super(...)` викликається перед роботою з `this`.

### 5. Інтеграція зі сторінкою
Після секції «Поточний моніторинг» додано секцію «Датчики мережі»: картки (ID, район, адреса, рівень, статус) будуються з об’єктів системи й отримують CSS-клас `normal` / `warning` / `critical` за `sensor.getStatus()`. Форма «Нове вимірювання» викликає `sensor.addMeasurement(new NoiseMeasurement(value))` і перемальовує картки.

![Секція датчиків](https://wsudik.github.io/kn41-web/lab-5/report/01-sensors.png)

Після додавання вимірювання 74 dB для NS-01 рівень оновився, статус змінився з `warning` на `critical`:

![Після вимірювання](https://wsudik.github.io/kn41-web/lab-5/report/02-after-measurement.png)

Некоректне значення (250 dB) відхилено без зміни стану:

![Некоректне вимірювання](https://wsudik.github.io/kn41-web/lab-5/report/03-invalid-measurement.png)

### 6. Експерименти в Console
![Console](https://wsudik.github.io/kn41-web/lab-5/report/04-console.png)

* Два екземпляри мають незалежний стан: після `sensorA.updateNoiseLevel(80)` у `sensorB` залишилось 50.
* `sensorA.getStatus === sensorB.getStatus` → `true` (одна функція в `NoiseSensor.prototype`); `Object.hasOwn(sensorA, "noiseLevel")` → `true`; `Object.hasOwn(sensorA, "getStatus")` → `false`.
* Контроль стартових даних (обчислено програмою): NS-01 = warning, NS-02 і NS-03 = critical, середній рівень **71.67 dB**.
* `const fn = sensor.getStatus; fn()` → `TypeError`, бо `this` втрачено.

### 7. Відповіді на контрольні питання
1. Клас — опис структури й поведінки; екземпляр — конкретний об’єкт, створений через `new`.
2. `this.noiseLevel` записується в constructor у кожен об’єкт; `getStatus()` зберігається один раз у прототипі.
3. У `NoiseSensor.prototype`.
4. Екземпляри знаходять метод через прототипний ланцюжок — це та сама функція.
5. Коли операція не залежить від стану об’єкта: `NoiseSensor.isValidNoiseLevel(74)`, `NoiseSensor.fromObject(data)`.
6. static-метод належить класу, а не прототипу, тому через екземпляр він недоступний (`sensor.isValidNoiseLevel` → `undefined`).
7. Стан — дані об’єкта (`noiseLevel`), поведінка — методи, що з ними працюють (`getStatus()`).
8. Композиція — «має» (система має датчики), наслідування — «є різновидом» (мобільний датчик є датчиком).
9. «MobileNoiseSensor **є різновидом** NoiseSensor» — якщо речення звучить правильно, `extends` виправданий.
10. `super()` ініціалізує успадковану частину стану; до нього `this` недоступний.
11. Створення HTML — це представлення, а не поведінка фізичного датчика; так модель не залежить від DOM.
12. Межі доведеться змінювати в кількох місцях, і легко отримати різні правила класифікації.
13. Під час виклику `fn()` `this` = `undefined` (строгий режим модулів) → `TypeError`.
14. Такий клас порушує розподіл відповідальностей: його важко тестувати, змінювати й повторно використовувати.
15. Дані отримують поведінку й перевірку: можна викликати `sensor.getStatus()`, а некоректний запис не створиться.

### Висновок
Дані сенсорів перетворено на систему класів із чіткими відповідальностями: `NoiseSensor` (стан і поведінка датчика), `NoiseMeasurement` (одне вимірювання), `MonitoringSystem` (колекція і агрегація), `MobileNoiseSensor` (наслідування). Правило класифікації централізовано, static-методи використано там, де не потрібен стан. Модель інтегровано зі сторінкою: картки будуються з екземплярів і оновлюються після додавання вимірювань.

"use strict";
/* =============================================================
   Акустична варта — Лабораторна робота №4
   Аналіз серії вимірювань шуму: цикли, функції, функціональні
   вирази, стрілкові функції та консольний звіт.
   Скрипт підключено в <head> з атрибутом defer, тому він
   виконується після завершення розбору HTML.
   ============================================================= */

// ---------- Вихідні дані (не змінюються під час роботи) ----------
const noiseLevels = [
  42, 55, 61, 78, 83, 67, 49, 72, 91, 58, 64, 76,
  53, 47, 88, 69, 74, 82, 95, 51, 71, -1, 85, 63,
  79, 39, 141, 86
];

const warningLevel = 70;
const criticalLevel = 85;
const minValidLevel = 30;
const maxValidLevel = 130;

// =============================================================
// 1. Arrow Functions — невеликі допоміжні операції
// =============================================================

// Один параметр: дужки можна опустити, implicit return
const formatLevel = value => `${value} dB`;

// Кілька параметрів: дужки обов'язкові
const isAbove = (value, threshold) => value > threshold;

// Позиція для людини: індекс масиву + 1
const toPosition = index => index + 1;

// ---------- Експеримент із hoisting (Function Declaration) ----------
// Виклик стоїть ВИЩЕ за текст оголошення findFirstCritical() (розділ 2),
// але працює: Function Declaration піднімається (hoisting) разом із тілом.
const hoistingCheck = findFirstCritical([60, 90], 85, minValidLevel, maxValidLevel);
// hoistingCheck → { value: 90, index: 1, position: 2 }

// =============================================================
// 2. Function Declaration — перевірка коректності та основні пошуки
// =============================================================

// Спільна перевірка коректності: скінченне число в межах [min, max]
function isValidLevel(level, min, max) {
  return Number.isFinite(level) && level >= min && level <= max;
}

// Класифікація коректного значення (три взаємовиключні класи)
function classifyLevel(level, warning, critical) {
  if (level <= warning) {
    return "normal";
  }
  if (level <= critical) {
    return "warning";
  }
  return "critical";
}

// Середнє, мінімум, максимум — лише за коректними значеннями (for...of)
function calculateAverage(data, min, max) {
  let sum = 0;
  let count = 0;

  for (const level of data) {
    if (!isValidLevel(level, min, max)) {
      continue; // некоректний запис не входить у статистику
    }
    sum += level;
    count++;
  }

  return count === 0 ? null : sum / count;
}

function findMinimum(data, min, max) {
  let result = null;

  for (const level of data) {
    if (!isValidLevel(level, min, max)) {
      continue;
    }
    // початкове значення — перший коректний показник
    if (result === null || level < result) {
      result = level;
    }
  }

  return result;
}

function findMaximum(data, min, max) {
  let result = null;

  for (const level of data) {
    if (!isValidLevel(level, min, max)) {
      continue;
    }
    if (result === null || level > result) {
      result = level;
    }
  }

  return result;
}

// Перше критичне вимірювання: цикл for з індексом і break
function findFirstCritical(data, critical, min, max) {
  let found = null;

  for (let i = 0; i < data.length; i++) {
    const level = data[i];
    if (isValidLevel(level, min, max) && isAbove(level, critical)) {
      found = { value: level, index: i, position: toPosition(i) };
      break; // далі шукати не потрібно
    }
  }

  return found;
}

// Відновлення: три коректні безпечні виміри поспіль після першого критичного (while)
function findRecovery(data, startIndex, warning, min, max) {
  if (startIndex === null || startIndex === undefined) {
    return null; // критичного вимірювання не було
  }

  let safeInRow = 0;
  let i = startIndex + 1;

  while (i < data.length) {
    const level = data[i];

    if (isValidLevel(level, min, max) && level <= warning) {
      safeInRow++;
      if (safeInRow === 3) {
        return toPosition(i); // позиція третього безпечного виміру
      }
    } else {
      safeInRow = 0; // серія перервалася — рахуємо заново
    }

    i++; // обов'язково збільшуємо індекс, інакше цикл стане нескінченним
  }

  return null;
}

// Перше коректне вимірювання (do...while)
function findFirstValid(data, min, max) {
  if (data.length === 0) {
    return null; // для порожнього масиву do...while не запускаємо
  }

  let i = 0;
  let found = null;

  // тіло виконується хоча б один раз: перший елемент перевіряємо завжди
  do {
    if (isValidLevel(data[i], min, max)) {
      found = { value: data[i], position: toPosition(i) };
    }
    i++;
  } while (found === null && i < data.length);

  return found;
}

// Некоректні записи (для діагностики вхідних даних)
function findInvalid(data, min, max) {
  const invalid = [];

  for (let i = 0; i < data.length; i++) {
    if (!isValidLevel(data[i], min, max)) {
      invalid.push({ value: data[i], position: toPosition(i) });
    }
  }

  return invalid;
}

// =============================================================
// 3. Function Expression — підрахунок за категоріями
//    Збережена в const, тому доступна ЛИШЕ після цього рядка.
//    Виклик countByCategory(...) вище цього рядка дав би
//    ReferenceError: Cannot access 'countByCategory' before initialization
//    (перевірено в Console, помилковий виклик прибрано з файлу).
// =============================================================
const countByCategory = function (data, warning, critical, min, max) {
  const counts = { total: data.length, valid: 0, invalid: 0, normal: 0, warning: 0, critical: 0 };

  for (const level of data) {
    if (!isValidLevel(level, min, max)) {
      counts.invalid++;
      continue;
    }
    counts.valid++;
    counts[classifyLevel(level, warning, critical)]++;
  }

  return counts;
};

// Функція вищого порядку: отримує алгоритм через параметр і викликає його синхронно
function runAnalysis(data, analyzer) {
  return analyzer(data, warningLevel, criticalLevel, minValidLevel, maxValidLevel);
}

// =============================================================
// 4. Збирання результатів (без console.log всередині обчислень)
// =============================================================
function analyzeSeries(data) {
  const counts = runAnalysis(data, countByCategory); // функцію передано без дужок
  const firstCritical = findFirstCritical(data, criticalLevel, minValidLevel, maxValidLevel);

  return {
    counts,
    average: calculateAverage(data, minValidLevel, maxValidLevel),
    minimum: findMinimum(data, minValidLevel, maxValidLevel),
    maximum: findMaximum(data, minValidLevel, maxValidLevel),
    firstCritical,
    recoveryPosition: findRecovery(
      data,
      firstCritical === null ? null : firstCritical.index,
      warningLevel,
      minValidLevel,
      maxValidLevel
    ),
    firstValid: findFirstValid(data, minValidLevel, maxValidLevel),
    invalid: findInvalid(data, minValidLevel, maxValidLevel)
  };
}

// =============================================================
// 5. Представлення результату в Console
// =============================================================
const formatAverage = value => (value === null ? "немає даних" : `${value.toFixed(2).replace(".", ",")} dB`);
const formatOrMissing = value => (value === null ? "немає даних" : formatLevel(value));

function printReport(title, data) {
  const result = analyzeSeries(data);
  const { counts } = result;
  const exceeded = counts.warning + counts.critical; // перевищення warningLevel

  console.group(title);
  console.log(`Пороги: попередження > ${warningLevel} dB; критичний рівень > ${criticalLevel} dB`);
  console.log(`Усього вимірювань: ${counts.total}`);
  console.log(`Коректних: ${counts.valid}`);
  console.log(`Некоректних: ${counts.invalid}`);

  console.table([
    { "Категорія": "Без перевищення", "Кількість": counts.normal },
    { "Категорія": "Попередження", "Кількість": counts.warning },
    { "Категорія": "Критичні", "Кількість": counts.critical }
  ]);

  console.log(`Середній рівень: ${formatAverage(result.average)}`);
  console.log(`Мінімальний рівень: ${formatOrMissing(result.minimum)}`);
  console.log(`Максимальний рівень: ${formatOrMissing(result.maximum)}`);
  console.log(
    result.firstValid === null
      ? "Перше коректне вимірювання: не знайдено"
      : `Перше коректне вимірювання: ${formatLevel(result.firstValid.value)}, позиція ${result.firstValid.position}`
  );
  console.log(
    result.firstCritical === null
      ? "Перше критичне вимірювання: не знайдено"
      : `Перше критичне вимірювання: ${formatLevel(result.firstCritical.value)}, позиція ${result.firstCritical.position}`
  );
  console.log(
    result.recoveryPosition === null
      ? "Відновлення -- три безпечні вимірювання поспіль: не знайдено"
      : `Відновлення -- три безпечні вимірювання поспіль: так, позиція ${result.recoveryPosition}`
  );

  if (exceeded > 0) {
    console.warn(`Поріг ${warningLevel} dB перевищено у ${exceeded} вимірюваннях.`);
  }

  if (result.invalid.length > 0) {
    const list = result.invalid
      .map(item => `позиція ${item.position} (${item.value} dB)`)
      .join(", ");
    console.error(`Некоректні дані: ${list}.`);
  }

  console.log(buildConclusion(result));
  console.groupEnd();

  return result;
}

// Українська форма слова для числа: 1 вимірювання, 2–4 вимірювання, 5+ вимірювань
const criticalWord = n => {
  const lastTwo = n % 100;
  const last = n % 10;
  if (last === 1 && lastTwo !== 11) return `${n} критичне вимірювання`;
  if (last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14)) return `${n} критичні вимірювання`;
  return `${n} критичних вимірювань`;
};

function buildConclusion(result) {
  const { critical, valid } = result.counts;

  if (valid === 0) {
    return "Висновок: коректних вимірювань немає, аналіз неможливий.";
  }
  if (critical === 0) {
    return "Висновок: критичних вимірювань не зафіксовано.";
  }
  if (result.recoveryPosition === null) {
    return `Висновок: зафіксовано ${criticalWord(critical)}; після першого з них стійкого відновлення не виявлено.`;
  }
  return `Висновок: зафіксовано ${criticalWord(critical)}; стійке відновлення — з позиції ${result.recoveryPosition}.`;
}

// ---------- Основний звіт ----------
printReport("Акустична варта -- звіт моніторингу", noiseLevels);

// ---------- Перевірка на окремих наборах (основний масив не змінюється) ----------
console.groupCollapsed("Перевірка алгоритмів на тестових наборах");
printReport("Тест 1: порожній набір []", []);
printReport("Тест 2: лише некоректні [-1, 141]", [-1, 141]);
printReport("Тест 3: межі класів [70, 85, 86]", [70, 85, 86]);
printReport("Тест 4: серія перервана [90, 60, 65, 75, 50, 55, 62]", [90, 60, 65, 75, 50, 55, 62]);
console.log(`Hoisting: findFirstCritical викликано до оголошення → ${formatLevel(hoistingCheck.value)}, позиція ${hoistingCheck.position}`);
console.groupEnd();

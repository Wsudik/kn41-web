"use strict";
// sensors.ts — ЛР8: робота з даними з API на TypeScript.
// MockAPI → fetch() → response.json() → Sensor[] → renderSensors() → HTML-картки.
// Компіляція: npx tsc  (src/sensors.ts → dist/sensors.js)
// Endpoint ресурсу sensors у MockAPI (той самий проєкт, що й у ЛР7)
const API_URL = "https://6b0e97dc9c7de9cee4068dcb.mockapi.io/api/v1/sensors";
// Відображення: приймає масив Sensor[] і нічого не повертає
function renderSensors(sensors) {
    const container = document.querySelector("#sensors");
    if (!container) {
        return; // querySelector може повернути null — перевіряємо перед роботою
    }
    container.innerHTML = "";
    sensors.forEach((sensor) => {
        const card = document.createElement("div");
        card.className = `sensor-card sensor-card--${sensor.status}`;
        const title = document.createElement("h3");
        title.className = "sensor-card__id";
        title.textContent = sensor.name;
        const district = document.createElement("p");
        district.className = "sensor-card__district";
        district.textContent = `Район: ${sensor.district}`;
        const level = document.createElement("p");
        level.className = "sensor-card__level";
        level.append("Рівень шуму: ", strong(`${sensor.noiseLevel} дБ`, "sensor-card__value"));
        const status = document.createElement("p");
        status.className = "sensor-card__status";
        status.append("Статус: ", strong(sensor.status, `status-pill status-pill--${sensor.status}`));
        card.append(title, district, level, status);
        container.appendChild(card);
    });
}
// Допоміжна функція з типізованими параметрами та результатом
function strong(text, className) {
    const element = document.createElement("strong");
    element.className = className;
    element.textContent = text;
    return element;
}
function showState(message, isError = false) {
    const state = document.querySelector("#sensors-state");
    if (!state) {
        return;
    }
    state.textContent = message;
    state.classList.toggle("sensors__state--error", isError);
}
// Завантаження: асинхронна функція, що після завершення нічого не повертає
async function loadSensors() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) {
            throw new Error(`Не вдалося завантажити сенсори (HTTP ${response.status})`);
        }
        const sensors = await response.json();
        renderSensors(sensors);
        showState(`Завантажено сенсорів: ${sensors.length} (HTTP ${response.status}).`);
    }
    catch (error) {
        console.error("Помилка:", error);
        showState("Не вдалося завантажити дані. Спробуйте оновити сторінку пізніше.", true);
    }
}
loadSensors();

// app.js — ЛР7: завантаження сенсорів із публічного REST API та відображення на сторінці.
// Ланцюжок: API → fetch() → Response → response.json() → масив sensors → renderSensors() → картки.

// Endpoint ресурсу sensors у MockAPI (проєкт «Acoustic Watch», prefix /api/v1)
const API_URL = "https://6b0e97dc9c7de9cee4068dcb.mockapi.io/api/v1/sensors";

const stateMessage = document.querySelector("#sensors-state");

// ---------- Отримання даних: тільки HTTP-запит і розбір JSON ----------
async function loadSensors() {
  try {
    const response = await fetch(API_URL);        // 1-й await: чекаємо HTTP-відповідь (Response)

    if (!response.ok) {                             // статус поза 200–299 — HTTP-помилка
      throw new Error(`HTTP error: ${response.status}`);
    }

    const sensors = await response.json();         // 2-й await: читаємо тіло і перетворюємо JSON
    console.log(`GET ${API_URL} → ${response.status}`, sensors);

    renderSensors(sensors);
    stateMessage.textContent = `Завантажено сенсорів: ${sensors.length} (HTTP ${response.status}).`;
  } catch (error) {
    // Сюди потрапляють і помилки мережі (fetch не отримав відповіді), і HTTP-помилки
    console.error("Не вдалося завантажити сенсори:", error);
    const container = document.querySelector("#sensors-list");
    container.innerHTML = "";
    stateMessage.textContent = "Не вдалося завантажити дані. Спробуйте оновити сторінку пізніше.";
    stateMessage.classList.add("sensors__state--error");
  }
}

// ---------- Відображення: отримує готовий масив, fetch() тут немає ----------
function renderSensors(sensors) {
  const container = document.querySelector("#sensors-list");
  container.innerHTML = "";

  sensors.forEach((sensor) => {
    const card = document.createElement("article");
    card.classList.add("sensor-card", `sensor-card--${sensor.status}`);

    // textContent замість innerHTML: дані прийшли ззовні, тож не вставляємо їх як HTML
    const title = document.createElement("h3");
    title.classList.add("sensor-card__id");
    title.textContent = sensor.name;

    const district = document.createElement("p");
    district.classList.add("sensor-card__district");
    district.textContent = `Район: ${sensor.district}`;

    const level = document.createElement("p");
    level.classList.add("sensor-card__level");
    const value = document.createElement("strong");
    value.classList.add("sensor-card__value");
    value.textContent = `${sensor.noiseLevel} дБ`;
    level.append("Рівень шуму: ", value);

    const status = document.createElement("p");
    status.classList.add("sensor-card__status");
    const pill = document.createElement("span");
    pill.classList.add("status-pill", `status-pill--${sensor.status}`);
    pill.textContent = sensor.status;
    status.append("Статус: ", pill);

    card.append(title, district, level, status);
    container.append(card);
  });
}

loadSensors();

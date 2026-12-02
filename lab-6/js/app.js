// app.js — ЛР6: відображення та фільтрація сенсорів у DOM.
// Дані — готові об'єкти NoiseSensor із попередньої роботи (ЛР5),
// статус береться методом sensor.getStatus().
import { NoiseSensor } from "./models/NoiseSensor.js";
import { MonitoringSystem } from "./services/MonitoringSystem.js";

const sensorsData = [
  { id: "NS-01", district: "Галицький", location: "просп. Свободи, 14", noiseLevel: 52 },
  { id: "NS-02", district: "Франківський", location: "вул. Наукова, 8", noiseLevel: 68 },
  { id: "NS-03", district: "Шевченківський", location: "просп. Чорновола, 21", noiseLevel: 83 },
  { id: "NS-04", district: "Сихівський", location: "вул. Зелена, 102", noiseLevel: 49 },
  { id: "NS-05", district: "Личаківський", location: "вул. Пасічна, 30", noiseLevel: 66 },
  { id: "NS-06", district: "Залізничний", location: "вул. Городоцька, 155", noiseLevel: 86 }
];

const system = new MonitoringSystem();
sensorsData.forEach((data) => system.addSensor(NoiseSensor.fromObject(data)));
const sensors = system.sensors; // масив екземплярів NoiseSensor

// ---------- 1. Пошук потрібних DOM-елементів ----------
const sensorList = document.querySelector(".sensor-list");
const districtFilter = document.querySelector("#district-filter");
const criticalFilter = document.querySelector("#critical-filter");

// ---------- 2. Створення картки одного сенсора ----------
function createSensorCard(sensor) {
  const status = sensor.getStatus();

  const card = document.createElement("article");
  card.classList.add("sensor-card");
  card.classList.add(`sensor-card--${status}`); // різне оформлення для normal / warning / critical

  const head = document.createElement("div");
  head.classList.add("sensor-card__head");

  const title = document.createElement("h3");
  title.classList.add("sensor-card__id");
  title.textContent = sensor.id;

  const statusPill = document.createElement("span");
  statusPill.classList.add("status-pill", `status-pill--${status}`);
  statusPill.textContent = status;

  head.append(title, statusPill);

  const district = document.createElement("p");
  district.classList.add("sensor-card__district");
  district.textContent = `Район: ${sensor.district}`;

  const location = document.createElement("p");
  location.classList.add("sensor-card__location");
  location.textContent = `Локація: ${sensor.location}`;

  const level = document.createElement("p");
  level.classList.add("sensor-card__level");
  const value = document.createElement("strong");
  value.classList.add("sensor-card__value", `sensor-card__value--${status}`);
  value.textContent = `${sensor.noiseLevel} дБ`;
  level.append("Рівень шуму: ", value);

  const statusText = document.createElement("p");
  statusText.classList.add("visually-hidden");
  statusText.textContent = `Статус: ${status}`;

  card.append(head, district, location, level, statusText);
  return card;
}

// ---------- 3. Відображення масиву сенсорів ----------
function renderSensors(sensorArray) {
  sensorList.replaceChildren(); // очищуємо попередні картки

  sensorArray.forEach((sensor) => {
    const card = createSensorCard(sensor);
    sensorList.append(card);
  });
}

// ---------- 4. Фільтрація: район + «Тільки критичні» одночасно ----------
function applyFilters() {
  const selectedDistrict = districtFilter.value;
  const criticalOnly = criticalFilter.checked;

  const filteredSensors = sensors.filter((sensor) => {
    const matchesDistrict =
      selectedDistrict === "all" ||
      sensor.district === selectedDistrict;

    const matchesStatus =
      !criticalOnly ||
      sensor.getStatus() === "critical";

    return matchesDistrict && matchesStatus;
  });

  renderSensors(filteredSensors);
}

// ---------- 5. Обробка зміни фільтрів ----------
districtFilter.addEventListener("change", applyFilters);
criticalFilter.addEventListener("change", applyFilters);

// Після завантаження сторінки показуємо всі сенсори
renderSensors(sensors);

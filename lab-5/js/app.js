// app.js — ініціалізація моделі та інтеграція з вебсторінкою «Акустична варта»
import { NoiseSensor } from "./models/NoiseSensor.js";
import { MobileNoiseSensor } from "./models/MobileNoiseSensor.js";
import { NoiseMeasurement } from "./models/NoiseMeasurement.js";
import { MonitoringSystem } from "./services/MonitoringSystem.js";

// ---------- Початкові дані (plain objects) ----------
const sensorsData = [
  { id: "NS-01", district: "Галицький", location: "просп. Свободи", noiseLevel: 58 },
  { id: "NS-02", district: "Франківський", location: "вул. Наукова", noiseLevel: 74 },
  { id: "NS-03", district: "Шевченківський", location: "просп. Чорновола", noiseLevel: 83 }
];

// map + static-фабрика: кожен plain object перетворюється на екземпляр NoiseSensor
// (fromObject перевіряє обов'язкові поля, тож «битий» запис не потрапить у систему)
const sensors = sensorsData.map((data) => NoiseSensor.fromObject(data));

const system = new MonitoringSystem();
sensors.forEach((sensor) => system.addSensor(sensor));

// Контроль для стартових даних: обчислює програма, а не записано вручну
const startAverage = system.getAverageNoiseLevel();

// Наслідування: мобільний датчик теж є NoiseSensor, тому система його приймає
const mobileSensor = MobileNoiseSensor.fromObject({
  id: "NS-04", district: "Личаківський", location: "вул. Пекарська (мобільний пост)",
  noiseLevel: 49, batteryLevel: 15
});
system.addSensor(mobileSensor);

// ---------- Представлення (DOM). Це НЕ методи NoiseSensor ----------
const STATUS_LABELS = { normal: "норма", warning: "попередження", critical: "критично" };

const sensorList = document.querySelector("#sensor-list");
const summary = document.querySelector("#sensors-summary");
const form = document.querySelector("#measure-form");
const sensorSelect = document.querySelector("#measure-sensor");
const valueInput = document.querySelector("#measure-value");
const message = document.querySelector("#measure-message");

function createElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function renderSensorCard(sensor) {
  const status = sensor.getStatus(); // правила 55/70 тут не дублюються

  const card = createElement("article", `sensor-card ${status}`);
  card.dataset.id = sensor.id;

  const head = createElement("div", "sensor-card__head");
  head.append(
    createElement("h3", "sensor-card__id", sensor.id),
    createElement("span", `status-pill status-pill--${status}`, status)
  );

  const district = createElement("p", "sensor-card__district", `${sensor.district} район`);
  const location = createElement("p", "sensor-card__location", sensor.location);

  const level = createElement("p", "sensor-card__level");
  level.append("Рівень шуму: ", createElement("strong", `sensor-card__value sensor-card__value--${status}`, `${sensor.noiseLevel} дБ`));

  card.append(head, district, location, level);

  if (sensor instanceof MobileNoiseSensor) {
    const battery = createElement(
      "p",
      `sensor-card__battery${sensor.needsCharging() ? " sensor-card__battery--low" : ""}`,
      `Мобільний датчик · батарея ${sensor.batteryLevel}%${sensor.needsCharging() ? " — потрібна зарядка" : ""}`
    );
    card.append(battery);
  }

  const last = sensor.getLastMeasurement();
  if (last) {
    card.append(createElement("p", "sensor-card__history", `Останнє вимірювання: ${last} (усього: ${sensor.measurements.length})`));
  }

  card.title = `Статус: ${STATUS_LABELS[status]}`;
  return card;
}

function renderSummary() {
  const average = system.getAverageNoiseLevel();
  const critical = system.getCriticalSensors();
  summary.textContent =
    `Датчиків: ${system.sensors.length} · середній рівень: ${average === null ? "—" : average.toFixed(2)} дБ · ` +
    `критичних: ${critical.length}${critical.length ? ` (${critical.map((s) => s.id).join(", ")})` : ""}`;
}

function renderSensors() {
  sensorList.replaceChildren(...system.sensors.map(renderSensorCard));
  renderSummary();
}

function fillSensorSelect() {
  sensorSelect.replaceChildren(
    ...system.sensors.map((sensor) => {
      const option = createElement("option", "", `${sensor.id} — ${sensor.district}`);
      option.value = sensor.id;
      return option;
    })
  );
}

// Додавання вимірювання: стан змінюється ЧЕРЕЗ МЕТОД об'єкта, потім — повторний рендеринг
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const sensor = system.findSensorById(sensorSelect.value);
  const value = Number(valueInput.value);

  if (!sensor) {
    message.textContent = "Датчик не знайдено.";
    return;
  }

  const before = { level: sensor.noiseLevel, status: sensor.getStatus() };
  try {
    sensor.addMeasurement(new NoiseMeasurement(value));
    message.textContent = `${sensor.id}: ${before.level} → ${sensor.noiseLevel} дБ, статус ${before.status} → ${sensor.getStatus()}.`;
    message.className = "measure-form__message";
    renderSensors();
  } catch (error) {
    message.textContent = error.message;
    message.className = "measure-form__message measure-form__message--error";
  }
});

fillSensorSelect();
renderSensors();

// ---------- Консольні експерименти (DevTools → Console) ----------
console.group("ЛР5: клас та екземпляр, prototype");
const sensorA = new NoiseSensor("TEST-A", "Галицький", "пл. Ринок", 50);
const sensorB = new NoiseSensor("TEST-B", "Галицький", "пл. Ринок", 50);
sensorA.updateNoiseLevel(80);
console.log("sensorA.noiseLevel =", sensorA.noiseLevel, "| sensorB.noiseLevel =", sensorB.noiseLevel, "(стан незалежний)");
console.log("sensorA.getStatus === sensorB.getStatus →", sensorA.getStatus === sensorB.getStatus);
console.log('Object.hasOwn(sensorA, "noiseLevel") →', Object.hasOwn(sensorA, "noiseLevel"));
console.log('Object.hasOwn(sensorA, "getStatus") →', Object.hasOwn(sensorA, "getStatus"));
console.log('Object.hasOwn(NoiseSensor.prototype, "getStatus") →', Object.hasOwn(NoiseSensor.prototype, "getStatus"));
console.log("NoiseSensor.isValidNoiseLevel(74) →", NoiseSensor.isValidNoiseLevel(74), "| (250) →", NoiseSensor.isValidNoiseLevel(250));
const detached = sensorA.getStatus;
try {
  detached();
} catch (error) {
  console.log("const fn = sensor.getStatus; fn() →", `${error.name}: ${error.message}`, "(this втрачено)");
}
console.groupEnd();

console.group("ЛР5: MonitoringSystem");
console.log("Статуси стартових датчиків:", sensors.map((s) => `${s.id}=${s.getStatus()}`).join(", "));
console.log("Середній рівень стартових даних:", startAverage.toFixed(2), "dB");
console.log('findSensorById("NS-02") →', system.findSensorById("NS-02"));
console.log('findSensorById("NS-99") →', system.findSensorById("NS-99"));
console.log('getSensorsByDistrict("Галицький") →', system.getSensorsByDistrict("Галицький").map((s) => s.id));
console.log("getCriticalSensors() →", system.getCriticalSensors().map((s) => s.id));
console.log("Порожня система → getAverageNoiseLevel():", new MonitoringSystem().getAverageNoiseLevel());
try {
  system.addSensor(NoiseSensor.fromObject(sensorsData[0]));
} catch (error) {
  console.log("Дубль id →", error.message);
}
try {
  system.addSensor({ id: "NS-77" });
} catch (error) {
  console.log("Не NoiseSensor →", error.message);
}
console.log("mobileSensor instanceof NoiseSensor →", mobileSensor instanceof NoiseSensor, "| needsCharging() →", mobileSensor.needsCharging());
console.groupEnd();

// Для перевірки в Console: window.system.findSensorById("NS-01") тощо
window.system = system;

// sensors.ts — ЛР8: робота з даними з API на TypeScript.
// MockAPI → fetch() → response.json() → Sensor[] → renderSensors() → HTML-картки.
// Компіляція: npx tsc  (src/sensors.ts → dist/sensors.js)

// Очікувана структура одного сенсора з API
interface Sensor {
  id: string;
  name: string;
  district: string;
  noiseLevel: number;
  status: "active" | "inactive";
}

// Endpoint ресурсу sensors у MockAPI (той самий проєкт, що й у ЛР7)
const API_URL: string = "https://6b0e97dc9c7de9cee4068dcb.mockapi.io/api/v1/sensors";

// Відображення: приймає масив Sensor[] і нічого не повертає
function renderSensors(sensors: Sensor[]): void {
  const container = document.querySelector<HTMLDivElement>("#sensors");

  if (!container) {
    return; // querySelector може повернути null — перевіряємо перед роботою
  }

  container.innerHTML = "";

  sensors.forEach((sensor: Sensor) => {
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
function strong(text: string, className: string): HTMLElement {
  const element = document.createElement("strong");
  element.className = className;
  element.textContent = text;
  return element;
}

function showState(message: string, isError: boolean = false): void {
  const state = document.querySelector<HTMLParagraphElement>("#sensors-state");
  if (!state) {
    return;
  }
  state.textContent = message;
  state.classList.toggle("sensors__state--error", isError);
}

// Завантаження: асинхронна функція, що після завершення нічого не повертає
async function loadSensors(): Promise<void> {
  try {
    const response: Response = await fetch(API_URL);

    if (!response.ok) {
      throw new Error(`Не вдалося завантажити сенсори (HTTP ${response.status})`);
    }

    const sensors: Sensor[] = await response.json();
    renderSensors(sensors);
    showState(`Завантажено сенсорів: ${sensors.length} (HTTP ${response.status}).`);
  } catch (error) {
    console.error("Помилка:", error);
    showState("Не вдалося завантажити дані. Спробуйте оновити сторінку пізніше.", true);
  }
}

loadSensors();

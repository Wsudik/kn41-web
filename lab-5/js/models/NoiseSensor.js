import { NOISE_LIMITS, VALID_RANGE } from "../config.js";
import { NoiseMeasurement } from "./NoiseMeasurement.js";

// Фізичний датчик шуму в конкретній точці міста
export class NoiseSensor {
  constructor(id, district, location, noiseLevel) {
    if (!NoiseSensor.isValidNoiseLevel(noiseLevel)) {
      throw new Error(`Некоректний рівень шуму для ${id}: ${noiseLevel}`);
    }
    // Власні властивості конкретного екземпляра
    this.id = id;
    this.district = district;
    this.location = location;
    this.noiseLevel = noiseLevel;
    this.measurements = []; // окрема історія для кожного датчика (композиція)
  }

  // Метод живе в NoiseSensor.prototype і спільний для всіх екземплярів
  getStatus() {
    if (this.noiseLevel <= NOISE_LIMITS.normalMax) {
      return "normal";
    }
    if (this.noiseLevel <= NOISE_LIMITS.warningMax) {
      return "warning";
    }
    return "critical";
  }

  // Спочатку перевірка через static-метод, лише потім зміна стану
  updateNoiseLevel(value) {
    if (!NoiseSensor.isValidNoiseLevel(value)) {
      throw new Error(`Некоректний рівень шуму: ${value}`);
    }
    this.noiseLevel = value;
  }

  // Додавання вимірювання оновлює поточний рівень, а отже — і статус
  addMeasurement(measurement) {
    if (!(measurement instanceof NoiseMeasurement)) {
      throw new Error("Очікується об'єкт NoiseMeasurement");
    }
    if (!measurement.isValid()) {
      throw new Error(`Некоректне вимірювання: ${measurement.value}`);
    }
    this.measurements.push(measurement);
    this.updateNoiseLevel(measurement.value);
  }

  getLastMeasurement() {
    return this.measurements.length > 0 ? this.measurements[this.measurements.length - 1] : null;
  }

  // static: перевірка не залежить від стану конкретного датчика
  static isValidNoiseLevel(value) {
    return Number.isFinite(value) && value >= VALID_RANGE.min && value <= VALID_RANGE.max;
  }

  // static-фабрика: plain object → екземпляр NoiseSensor
  static fromObject(data) {
    const required = ["id", "district", "location", "noiseLevel"];
    const missing = required.filter((field) => data[field] === undefined);
    if (missing.length > 0) {
      throw new Error(`Бракує полів: ${missing.join(", ")}`);
    }
    return new NoiseSensor(data.id, data.district, data.location, data.noiseLevel);
  }
}

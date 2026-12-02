import { VALID_RANGE } from "../config.js";

// Одне вимірювання рівня шуму в певний момент часу
export class NoiseMeasurement {
  constructor(value, measuredAt = new Date()) {
    this.value = value;
    this.measuredAt = measuredAt;
  }

  // Чи є значення фізично допустимим
  isValid() {
    return Number.isFinite(this.value)
      && this.value >= VALID_RANGE.min
      && this.value <= VALID_RANGE.max;
  }

  // Короткий підпис для журналу: «10:05 — 61 dB»
  toString() {
    const time = this.measuredAt.toLocaleTimeString("uk-UA", { hour: "2-digit", minute: "2-digit" });
    return `${time} — ${this.value} dB`;
  }
}

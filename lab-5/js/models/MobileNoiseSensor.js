import { NoiseSensor } from "./NoiseSensor.js";

// MobileNoiseSensor Є РІЗНОВИДОМ NoiseSensor: усе, що вміє стаціонарний
// датчик, плюс заряд батареї та перевірка необхідності зарядки.
export class MobileNoiseSensor extends NoiseSensor {
  static LOW_BATTERY = 20; // %, нижче — потрібна зарядка

  constructor(id, district, location, noiseLevel, batteryLevel) {
    super(id, district, location, noiseLevel); // ініціалізує успадковану частину стану
    this.batteryLevel = batteryLevel;          // this доступний лише після super()
  }

  needsCharging() {
    return this.batteryLevel < MobileNoiseSensor.LOW_BATTERY;
  }

  static fromObject(data) {
    const base = NoiseSensor.fromObject(data); // перевірка обов'язкових полів
    return new MobileNoiseSensor(base.id, base.district, base.location, base.noiseLevel, data.batteryLevel);
  }
}

import { NoiseSensor } from "../models/NoiseSensor.js";

// Система моніторингу: містить колекцію NoiseSensor[] (композиція)
// і відповідає за додавання, пошук, фільтрацію та агрегацію.
export class MonitoringSystem {
  constructor() {
    this.sensors = [];
  }

  addSensor(sensor) {
    if (!(sensor instanceof NoiseSensor)) {
      throw new Error("Можна додавати лише об'єкти NoiseSensor");
    }
    if (this.sensors.some((item) => item.id === sensor.id)) {
      throw new Error(`Датчик ${sensor.id} вже існує`); // дубль id відхиляємо
    }
    this.sensors.push(sensor);
  }

  // find → об'єкт або undefined, якщо датчика немає
  findSensorById(id) {
    return this.sensors.find((sensor) => sensor.id === id);
  }

  // filter → новий масив, вихідна колекція не змінюється
  getSensorsByDistrict(district) {
    return this.sensors.filter((sensor) => sensor.district === district);
  }

  // Умова класифікації не дублюється — питаємо сам об'єкт
  getCriticalSensors() {
    return this.sensors.filter((sensor) => sensor.getStatus() === "critical");
  }

  // Для порожньої колекції явно повертаємо null
  getAverageNoiseLevel() {
    if (this.sensors.length === 0) {
      return null;
    }
    const total = this.sensors.reduce((sum, sensor) => sum + sensor.noiseLevel, 0);
    return total / this.sensors.length;
  }
}

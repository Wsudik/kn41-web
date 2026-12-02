// Знімок acoustic-watch-server/src/server.js на момент ЛР10 (у ЛР11 маршрути перенесено в app.js і routes/)
import express from 'express';
import sensors from './data/sensors.js';

const app = express();
const PORT = process.env.PORT || 3000; // на Render порт задає середовище

app.use(express.json());

// Швидка перевірка, що сервер працює
app.get('/', (req, res) => {
  res.json({ message: 'Acoustic Watch API is running' });
});

// Усі датчики
app.get('/api/sensors', (req, res) => {
  res.json(sensors);
});

// Самостійний маршрут 1: лише активні датчики
// (оголошено ДО /api/sensors/:id, інакше "active" сприймався б як id)
app.get('/api/sensors/active', (req, res) => {
  res.json(sensors.filter((item) => item.status === 'active'));
});

// Один датчик за id
app.get('/api/sensors/:id', (req, res) => {
  const sensorId = Number(req.params.id);
  const sensor = sensors.find((item) => item.id === sensorId);

  if (!sensor) {
    return res.status(404).json({ message: 'Sensor not found' });
  }

  res.json(sensor);
});

// Самостійний маршрут 2: перелік районів і кількість датчиків у кожному
app.get('/api/districts', (req, res) => {
  const counts = {};
  sensors.forEach((item) => {
    counts[item.district] = (counts[item.district] || 0) + 1;
  });
  res.json(Object.entries(counts).map(([district, count]) => ({ district, sensors: count })));
});

// Самостійний маршрут 3: датчики одного району (/api/districts/Сихівський)
app.get('/api/districts/:district', (req, res) => {
  const result = sensors.filter((item) => item.district === req.params.district);

  if (result.length === 0) {
    return res.status(404).json({ message: 'District not found' });
  }

  res.json(result);
});

// Невідомий маршрут → 404 у форматі JSON
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Неочікувана помилка → 500
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: 'Internal server error' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server is running on port ${PORT}`);
});

import express from 'express';
import sensorsRouter from './routes/sensors.routes.js';
import sensors from './data/sensors.js';

// app.js створює та налаштовує Express; запуск порту — у server.js
const app = express();

app.use(express.json()); // JSON із тіла POST/PUT → req.body

app.get('/', (req, res) => {
  res.json({ message: 'Acoustic Watch API is running' });
});

app.use('/api/sensors', sensorsRouter);

// Маршрути районів (з ЛР10) читають той самий масив датчиків
app.get('/api/districts', (req, res) => {
  const counts = {};
  sensors.forEach((item) => {
    counts[item.district] = (counts[item.district] || 0) + 1;
  });
  res.json(Object.entries(counts).map(([district, count]) => ({ district, sensors: count })));
});

app.get('/api/districts/:district', (req, res) => {
  const result = sensors.filter((item) => item.district === req.params.district);
  if (result.length === 0) {
    return res.status(404).json({ message: 'District not found' });
  }
  res.json(result);
});

// 404 — після всіх маршрутів
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Обробник помилок (4 параметри) — останнім
app.use((err, req, res, next) => {
  if (err.status === 400 && err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON' });
  }
  console.error(err);
  res.status(500).json({ message: 'Internal server error' });
});

export default app;

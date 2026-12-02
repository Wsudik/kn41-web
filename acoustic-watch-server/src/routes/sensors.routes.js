import { Router } from 'express';
import sensors from '../data/sensors.js';

const router = Router();

// Лічильник ID: після видалення новий датчик не отримає вже виданий номер
let nextId = Math.max(0, ...sensors.map((s) => s.id)) + 1;

const STATUSES = ['active', 'inactive'];

function validSensor(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return false;
  }
  return typeof data.name === 'string' && data.name.trim() !== ''
    && typeof data.district === 'string' && data.district.trim() !== ''
    && typeof data.noiseLevel === 'number'
    && Number.isFinite(data.noiseLevel)
    && data.noiseLevel >= 0 && data.noiseLevel <= 120
    && STATUSES.includes(data.status);
}

function parseId(value) {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

// GET /api/sensors           — усі датчики
// GET /api/sensors?status=active
// GET /api/sensors?district=Галицький
// GET /api/sensors?status=active&district=Сихівський — обидва фільтри одночасно
router.get('/', (req, res) => {
  const { status, district } = req.query;

  const result = sensors.filter((item) => {
    const matchesStatus = status === undefined || item.status === status;
    const matchesDistrict = district === undefined || item.district === district;
    return matchesStatus && matchesDistrict;
  });

  res.json(result); // збігів немає → [] і 200
});

// GET /api/sensors/stats — оголошено ДО /:id, щоб "stats" не трактувалося як ID
router.get('/stats', (req, res) => {
  const active = sensors.filter((item) => item.status === 'active').length;
  const total = sensors.length;
  const sum = sensors.reduce((acc, item) => acc + item.noiseLevel, 0);

  res.json({
    total,
    active,
    inactive: total - active,
    averageNoiseLevel: total === 0 ? 0 : Math.round((sum / total) * 100) / 100
  });
});

// GET /api/sensors/active — маршрут із ЛР10 (теж до /:id)
router.get('/active', (req, res) => {
  res.json(sensors.filter((item) => item.status === 'active'));
});

// GET /api/sensors/:id
router.get('/:id', (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({ message: 'Invalid sensor ID' });
  }

  const sensor = sensors.find((item) => item.id === id);
  if (!sensor) {
    return res.status(404).json({ message: 'Sensor not found' });
  }

  res.json(sensor);
});

// POST /api/sensors — створення (ID генерує сервер)
router.post('/', (req, res) => {
  if (!validSensor(req.body)) {
    return res.status(400).json({ message: 'Invalid sensor data' });
  }

  const { name, district, noiseLevel, status } = req.body;
  const sensor = {
    id: nextId++,
    name: name.trim(),
    district: district.trim(),
    noiseLevel,
    status
  };

  sensors.push(sensor);
  res.status(201).json(sensor);
});

// PUT /api/sensors/:id — повна заміна name, district, noiseLevel, status (id не змінюється)
router.put('/:id', (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({ message: 'Invalid sensor ID' });
  }

  const sensor = sensors.find((item) => item.id === id);
  if (!sensor) {
    return res.status(404).json({ message: 'Sensor not found' });
  }

  if (!validSensor(req.body)) {
    return res.status(400).json({ message: 'Invalid sensor data' });
  }

  const { name, district, noiseLevel, status } = req.body;
  sensor.name = name.trim();
  sensor.district = district.trim();
  sensor.noiseLevel = noiseLevel;
  sensor.status = status;

  res.json(sensor);
});

// DELETE /api/sensors/:id — 204 без тіла відповіді
router.delete('/:id', (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({ message: 'Invalid sensor ID' });
  }

  const index = sensors.findIndex((item) => item.id === id);
  if (index === -1) {
    return res.status(404).json({ message: 'Sensor not found' });
  }

  sensors.splice(index, 1);
  res.status(204).send();
});

export default router;

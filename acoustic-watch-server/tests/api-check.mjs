// Перевірка REST API за таблицею з методички (п. 7.8) + самостійні завдання (п. 8).
// Запуск: BASE_URL=http://localhost:3000 node tests/api-check.mjs
const BASE_URL = (process.env.BASE_URL || 'http://localhost:3000').replace(/\/$/, '');

async function call(method, path, body) {
  const options = { method, headers: {} };
  if (body !== undefined) {
    options.headers['Content-Type'] = 'application/json';
    options.body = typeof body === 'string' ? body : JSON.stringify(body);
  }
  const response = await fetch(BASE_URL + path, options);
  const text = await response.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  return { status: response.status, data, text };
}

const rows = [];
let failed = 0;

async function check(no, title, method, path, body, expected, extra = () => true) {
  const result = await call(method, path, body);
  const ok = result.status === expected && extra(result.data);
  if (!ok) failed++;
  rows.push({ no, title, request: `${method} ${decodeURI(path)}`, expected, got: result.status, ok });
  console.log(`\n${ok ? '✔' : '✘'} ${no}. ${method} ${decodeURI(path)}${body !== undefined ? '  ' + (typeof body === 'string' ? body : JSON.stringify(body)) : ''}`);
  console.log(`   HTTP ${result.status} (очікувано ${expected})`);
  console.log(`   ${result.text === '' ? '(порожнє тіло)' : result.text.length > 300 ? result.text.slice(0, 300) + '…' : result.text}`);
  return result;
}

const newSensor = { name: 'Сенсор Парк', district: 'Галицький', noiseLevel: 54, status: 'active' };
const updated = { name: 'Сенсор Парк Оновлений', district: 'Личаківський', noiseLevel: 63, status: 'inactive' };

console.log(`BASE_URL = ${BASE_URL}`);
await check(0, 'Сервер працює', 'GET', '/', undefined, 200, (d) => d && d.message);
await check(1, 'Отримано масив', 'GET', '/api/sensors', undefined, 200, (d) => Array.isArray(d));
await check(2, 'ID = 1', 'GET', '/api/sensors/1', undefined, 200, (d) => d && d.id === 1);
const created = await check(3, 'Новий id створено сервером', 'POST', '/api/sensors', newSensor, 201, (d) => d && Number.isInteger(d.id));
const id = created.data && created.data.id;
await check(4, 'Дані збігаються', 'GET', `/api/sensors/${id}`, undefined, 200, (d) => d && d.name === newSensor.name);
await check(5, 'Усі чотири поля змінено', 'PUT', `/api/sensors/${id}`, updated, 200,
  (d) => d && d.id === id && d.name === updated.name && d.district === updated.district && d.noiseLevel === updated.noiseLevel && d.status === updated.status);
await check(6, 'Тіло порожнє', 'DELETE', `/api/sensors/${id}`, undefined, 204, (d) => d === null);
await check(7, 'Sensor not found', 'GET', `/api/sensors/${id}`, undefined, 404, (d) => d && d.message === 'Sensor not found');
await check(8, 'POST: порожнє name', 'POST', '/api/sensors', { ...newSensor, name: '' }, 400, (d) => d && d.message === 'Invalid sensor data');
await check(9, 'POST: noiseLevel = "70"', 'POST', '/api/sensors', { ...newSensor, noiseLevel: '70' }, 400);
await check(10, 'PUT: status = unknown', 'PUT', '/api/sensors/1', { ...updated, status: 'unknown' }, 400);
await check(11, 'Invalid sensor ID', 'GET', '/api/sensors/abc', undefined, 400, (d) => d && d.message === 'Invalid sensor ID');
await check(12, 'Неіснуючий датчик', 'GET', '/api/sensors/999', undefined, 404);
await check(13, 'POST: noiseLevel = 150', 'POST', '/api/sensors', { ...newSensor, noiseLevel: 150 }, 400);
await check(14, 'Некоректний JSON', 'POST', '/api/sensors', '{"name": "Сенсор", ', 400, (d) => d && d.message === 'Invalid JSON');
await check(15, 'Фільтр status=active', 'GET', '/api/sensors?status=active', undefined, 200, (d) => Array.isArray(d) && d.length > 0 && d.every((s) => s.status === 'active'));
await check(16, 'Фільтр district', 'GET', `/api/sensors?district=${encodeURIComponent('Галицький')}`, undefined, 200, (d) => Array.isArray(d) && d.every((s) => s.district === 'Галицький'));
await check(17, 'Обидва фільтри', 'GET', `/api/sensors?status=active&district=${encodeURIComponent('Сихівський')}`, undefined, 200, (d) => Array.isArray(d) && d.length === 2);
await check(18, 'Немає збігів → []', 'GET', '/api/sensors?status=inactive&district=X', undefined, 200, (d) => Array.isArray(d) && d.length === 0);
await check(19, 'Статистика', 'GET', '/api/sensors/stats', undefined, 200, (d) => d && d.total === 5 && d.active === 4 && d.inactive === 1 && d.averageNoiseLevel === 66.4);
await check(20, 'Невідомий маршрут', 'GET', '/api/unknown', undefined, 404, (d) => d && d.message === 'Route not found');

console.log('\n№  | Запит                                         | Очікувано | Отримано | Результат');
for (const r of rows) {
  console.log(`${String(r.no).padEnd(3)}| ${r.request.padEnd(46).slice(0, 46)}| ${String(r.expected).padEnd(10)}| ${String(r.got).padEnd(9)}| ${r.ok ? 'OK' : 'FAIL'}`);
}
console.log(`\nУсього перевірок: ${rows.length}, помилок: ${failed}`);
process.exit(failed ? 1 : 0);

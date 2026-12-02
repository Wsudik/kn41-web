// Скріншоти та журнали для звітів ЛР 1–8 і 10–11.
// Сторінки відкриваються через локальний HTTP-сервер (http-server) з кореня репозиторію.
// Запуск: node tools/screenshots-labs.mjs <outDir> <logsDir> [baseUrl]
import { chromium } from 'playwright';
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';

const [, , outDir = '_report', logsDir = '_logs', BASE = 'http://127.0.0.1:8090'] = process.argv;
const launchOptions = process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {};
const browser = await chromium.launch(launchOptions);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const dir = (lab) => { const d = `${outDir}/${lab}`; mkdirSync(d, { recursive: true }); return d; };
mkdirSync(logsDir, { recursive: true });
const summary = [];

async function openPage(url, width = 1280, height = 900) {
  const page = await browser.newPage({ viewport: { width, height } });
  const consoleLines = [];
  const network = [];
  page.on('console', (msg) => {
    const entry = { type: msg.type(), text: msg.text() };
    consoleLines.push(entry);
    if (entry.type === 'table' && msg.args()[0]) {
      msg.args()[0].jsonValue().then((value) => { entry.table = value; }).catch(() => {});
    }
  });
  page.on('pageerror', (err) => consoleLines.push({ type: 'error', text: `Uncaught ${err}` }));
  page.on('response', (res) => network.push({ url: res.url(), status: res.status(), type: res.request().resourceType(), method: res.request().method() }));
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
  return { page, consoleLines, network };
}

// «Термінал» / «DevTools Console» із реальним текстом
async function textShot(title, text, file, theme = 'terminal') {
  const page = await browser.newPage({ viewport: { width: 1000, height: 300 } });
  const isConsole = theme === 'console';
  await page.setContent(`<body style="margin:0;background:${isConsole ? '#ffffff' : '#0c0c0c'}">
    <div style="background:${isConsole ? '#f1f3f4' : '#2b2b2b'};color:${isConsole ? '#333' : '#ddd'};font:13px Segoe UI,Arial;padding:6px 12px;border-bottom:1px solid #ccc">${esc(title)}</div>
    <pre style="margin:0;padding:10px 12px;color:${isConsole ? '#1f1f1f' : '#e5e5e5'};font:13px/1.45 Consolas,'DejaVu Sans Mono',monospace;white-space:pre-wrap">${text}</pre></body>`);
  await page.screenshot({ path: file, fullPage: true });
  await page.close();
}

function asciiTable(rows) {
  const cols = ['(index)', ...Object.keys(rows[0] || {})];
  const data = rows.map((row, i) => [String(i), ...cols.slice(1).map((c) => String(row[c]))]);
  const width = cols.map((c, i) => Math.max(c.length, ...data.map((r) => r[i].length)) + 2);
  const line = (l, m, r) => l + width.map((w) => '─'.repeat(w)).join(m) + r;
  const row = (cells) => '│' + cells.map((c, i) => ` ${c.padEnd(width[i] - 1)}`).join('│') + '│';
  return [line('┌', '┬', '┐'), row(cols), line('├', '┼', '┤'), ...data.map(row), line('└', '┴', '┘')].join('\n');
}

function consoleHtml(lines) {
  let depth = 0;
  const out = [];
  for (const { type, text: rawText, table } of lines) {
    const text = type === 'table' && Array.isArray(table) ? asciiTable(table) : rawText;
    if (type === 'endGroup') { depth = Math.max(0, depth - 1); continue; }
    const pad = '  '.repeat(depth);
    const style = type === 'error' ? 'background:#fff0f0;color:#c5221f'
      : type === 'warning' ? 'background:#fffbe5;color:#5c3c00'
        : type === 'startGroup' || type === 'startGroupCollapsed' ? 'font-weight:bold' : '';
    const icon = type === 'error' ? '✖ ' : type === 'warning' ? '⚠ ' : type.startsWith('startGroup') ? '▼ ' : '';
    const padded = esc(text).split('\n').map((t) => pad + t).join('\n');
    out.push(`<span style="display:block;${style}">${icon ? padded.replace(pad, pad + icon) : padded}</span>`);
    if (type.startsWith('startGroup')) depth++;
  }
  return out.join('');
}

// ---------------- ЛР1: блог «Мої 3 найкращі міста світу» ----------------
{
  const d = dir('lab-1');
  const { page, consoleLines } = await openPage(`${BASE}/lab-1/`, 1100);
  for (const [f, n] of [['index.html', '01-index'], ['city-lviv.html', '02-city-lviv'], ['city-vienna.html', '03-city-vienna'],
    ['city-prague.html', '04-city-prague'], ['form.html', '05-form']]) {
    await page.goto(`${BASE}/lab-1/${f}`, { waitUntil: 'networkidle' });
    await page.screenshot({ path: `${d}/${n}.png`, fullPage: true });
  }
  await page.click('button[type=submit]');
  const invalid = await page.evaluate(() => [...document.querySelectorAll('input:invalid, select:invalid, textarea:invalid')].map((e) => e.name));
  await page.fill('#name', 'Олена');
  await page.fill('#email', 'olena@example.com');
  await page.fill('#city', 'Краків');
  await page.selectOption('#country', 'PL');
  await page.check('#int-history');
  await page.check('#int-food');
  await page.fill('#reason', "Старе місто, Вавель і затишні кав'ярні — дуже схоже на Львів.");
  await page.check('#agree');
  await page.screenshot({ path: `${d}/06-form-filled.png`, fullPage: true });
  await Promise.all([page.waitForURL(/thanks\.html/), page.click('button[type=submit]')]);
  await page.screenshot({ path: `${d}/07-thanks.png` });
  summary.push(`lab-1: порожня форма — невалідні поля: ${[...new Set(invalid)].join(', ')}; після submit: ${decodeURIComponent(page.url())}; помилок у Console: ${consoleLines.filter((l) => l.type === 'error').length}`);
  await page.close();
}

// ---------------- ЛР2: десктопна верстка ----------------
{
  const d = dir('lab-2');
  const { page } = await openPage(`${BASE}/lab-2/`, 1200);
  await page.screenshot({ path: `${d}/01-desktop.png`, fullPage: true });
  await page.hover('.button');
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${d}/02-button-hover.png`, clip: { x: 0, y: 80, width: 1200, height: 320 } });
  const conflict = await page.evaluate(() => {
    const h = document.querySelector('#warning h2');
    return { color: getComputedStyle(h).color, boxSizing: getComputedStyle(document.querySelector('.measure-card')).boxSizing,
      display: getComputedStyle(document.querySelector('.card')).display };
  });
  summary.push(`lab-2: #warning h2 color=${conflict.color}, .measure-card box-sizing=${conflict.boxSizing}, .card display=${conflict.display}`);
  await page.close();
}

// ---------------- ЛР3: адаптивність на 4 ширинах ----------------
{
  const d = dir('lab-3');
  const widths = [[375, 'mobile'], [768, 'tablet'], [1024, 'laptop'], [1280, 'desktop']];
  const lines = [];
  let i = 1;
  for (const [w, name] of widths) {
    const { page } = await openPage(`${BASE}/lab-3/`, w, 800);
    const info = await page.evaluate(() => {
      const cols = (sel) => getComputedStyle(document.querySelector(sel)).gridTemplateColumns.split(' ').length;
      return {
        scrollWidth: document.documentElement.scrollWidth,
        monitoring: cols('.monitoring-grid'),
        services: cols('.services-grid'),
        formFields: cols('.form__fields'),
        nav: getComputedStyle(document.querySelector('.nav')).flexDirection,
        footer: getComputedStyle(document.querySelector('.footer__inner')).flexDirection
      };
    });
    lines.push(`${String(w).padStart(4)}px (${name.padEnd(7)}): scrollWidth=${info.scrollWidth} ${info.scrollWidth <= w ? '(без горизонтального scroll)' : '(OVERFLOW!)'}; monitoring=${info.monitoring} кол.; services=${info.services} кол.; поля форми=${info.formFields} кол.; nav=${info.nav}; footer=${info.footer}`);
    await page.screenshot({ path: `${d}/0${i}-${name}-${w}.png`, fullPage: true });
    await page.close();
    i++;
  }
  writeFileSync(`${logsDir}/lab-3-responsive.txt`, lines.join('\n') + '\n');
  await textShot('Перевірка адаптивності (Playwright, computed styles)', esc(lines.join('\n')), `${d}/05-checks.png`);
  summary.push(...lines.map((l) => `lab-3: ${l}`));
}

// ---------------- ЛР4: консольний звіт ----------------
{
  const d = dir('lab-4');
  const { page, consoleLines } = await openPage(`${BASE}/lab-4/`, 1280);
  // console.table у Playwright приходить як один рядок — додаємо таблицю з тих самих даних
  await textShot('DevTools → Console  (lab-4/js/monitoring.js)', consoleHtml(consoleLines), `${d}/01-console.png`, 'console');
  writeFileSync(`${logsDir}/lab-4-console.txt`, consoleLines.map((l) => `[${l.type}] ${l.text}`).join('\n') + '\n');
  await page.screenshot({ path: `${d}/02-page.png` });
  await page.close();
}

// ---------------- ЛР5: класи + картки + нове вимірювання ----------------
{
  const d = dir('lab-5');
  const { page, consoleLines } = await openPage(`${BASE}/lab-5/`, 1280);
  const section = page.locator('#sensors');
  await section.screenshot({ path: `${d}/01-sensors.png` });
  await page.selectOption('#measure-sensor', 'NS-01');
  await page.fill('#measure-value', '74');
  await page.click('.measure-form__submit');
  await page.waitForTimeout(300);
  await section.screenshot({ path: `${d}/02-after-measurement.png` });
  await page.selectOption('#measure-sensor', 'NS-03');
  await page.fill('#measure-value', '250');
  await page.click('.measure-form__submit');
  await page.waitForTimeout(300);
  await section.screenshot({ path: `${d}/03-invalid-measurement.png` });
  await textShot('DevTools → Console  (lab-5/js/app.js)', consoleHtml(consoleLines), `${d}/04-console.png`, 'console');
  writeFileSync(`${logsDir}/lab-5-console.txt`, consoleLines.map((l) => `[${l.type}] ${l.text}`).join('\n') + '\n');
  await page.close();
}

// ---------------- ЛР6: фільтри ----------------
{
  const d = dir('lab-6');
  const { page } = await openPage(`${BASE}/lab-6/`, 1280);
  const section = page.locator('#sensors');
  const ids = async () => (await page.locator('.sensor-list .sensor-card__id').allTextContents()).join(', ') || '(порожньо)';
  const lines = [];
  await section.screenshot({ path: `${d}/01-all.png` });
  lines.push(`Усі райони, без фільтра статусу → ${await ids()}`);
  await page.selectOption('#district-filter', 'Галицький');
  await section.screenshot({ path: `${d}/02-district.png` });
  lines.push(`Район «Галицький» → ${await ids()}`);
  await page.selectOption('#district-filter', 'all');
  await page.check('#critical-filter');
  await section.screenshot({ path: `${d}/03-critical.png` });
  lines.push(`Тільки критичні → ${await ids()}`);
  await page.selectOption('#district-filter', 'Шевченківський');
  await section.screenshot({ path: `${d}/04-district-and-critical.png` });
  lines.push(`«Шевченківський» + тільки критичні → ${await ids()}`);
  await page.selectOption('#district-filter', 'Галицький');
  await section.screenshot({ path: `${d}/05-empty.png` });
  lines.push(`«Галицький» + тільки критичні → ${await ids()}`);
  await page.uncheck('#critical-filter');
  await page.selectOption('#district-filter', 'all');
  lines.push(`Знову «Усі райони» → ${await ids()}`);
  writeFileSync(`${logsDir}/lab-6-filters.txt`, lines.join('\n') + '\n');
  summary.push(...lines.map((l) => `lab-6: ${l}`));
  await page.close();
}

// ---------------- ЛР7 / ЛР8: дані з API ----------------
for (const lab of ['lab-7', 'lab-8']) {
  const d = dir(lab);
  const listSel = lab === 'lab-7' ? '#sensors-list' : '#sensors';
  const { page, network, consoleLines } = await openPage(`${BASE}/${lab}/`, 1280);
  await page.waitForSelector(`${listSel} .sensor-card`);
  await page.locator('section.sensors').screenshot({ path: `${d}/01-sensors.png` });
  const api = network.filter((n) => n.type === 'fetch');
  const netText = ['Name                         Method  Status  Type   URL',
    ...network.map((n) => `${n.url.split('/').pop().padEnd(28).slice(0, 28)} ${n.method.padEnd(7)} ${String(n.status).padEnd(7)} ${n.type.padEnd(6)} ${n.url}`)].join('\n');
  await textShot(`DevTools → Network  (${lab})`, esc(netText).replace(/^(sensors.*)$/m, '<b style="background:#e8f0fe">$1</b>'), `${d}/02-network.png`, 'console');
  writeFileSync(`${logsDir}/${lab}-network.txt`, netText + '\n');
  summary.push(`${lab}: fetch → ${api.map((a) => `${a.method} ${a.url} ${a.status}`).join('; ')}`);
  await page.close();

  // Перевірка обробки помилки: той самий endpoint відповідає 404
  const errPage = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errConsole = [];
  errPage.on('console', (m) => errConsole.push({ type: m.type(), text: m.text() }));
  await errPage.route('**/api/v1/sensors', (route) => route.fulfill({ status: 404, body: 'Not found' }));
  await errPage.goto(`${BASE}/${lab}/`, { waitUntil: 'networkidle' });
  await errPage.waitForTimeout(300);
  await errPage.locator('section.sensors').screenshot({ path: `${d}/03-error-state.png` });
  await textShot(`DevTools → Console  (${lab}, endpoint повертає 404)`, consoleHtml(errConsole), `${d}/04-error-console.png`, 'console');
  await errPage.close();
}

// ---------------- ЛР10–11: вивід сервера та перевірки API ----------------
for (const [file, title, name] of [
  ['server-start.txt', 'Terminal — npm start (acoustic-watch-server)', 'lab-10/01-npm-start.png'],
  ['lab10-requests.txt', 'Terminal — перевірка маршрутів ЛР10 (curl)', 'lab-10/02-routes.png'],
  ['api-check.txt', 'Terminal — npm run check (21 перевірка REST API)', 'lab-11/01-api-check.png'],
  ['lab11-requests.txt', 'Terminal — CRUD-запити ЛР11 (curl -i)', 'lab-11/02-crud.png'],
  ['render-requests.txt', 'Terminal — запити до https://acoustic-watch-server-wd2l.onrender.com', 'lab-10/03-render.png'],
  ['api-check-render.txt', 'Terminal — BASE_URL=https://acoustic-watch-server-wd2l.onrender.com npm run check', 'lab-11/03-render-check.png']
]) {
  if (existsSync(`${logsDir}/${file}`)) {
    mkdirSync(`${outDir}/${name.split('/')[0]}`, { recursive: true });
    await textShot(title, esc(readFileSync(`${logsDir}/${file}`, 'utf8')), `${outDir}/${name}`);
  }
}

writeFileSync(`${logsDir}/summary.txt`, summary.join('\n') + '\n');
console.log(summary.join('\n'));
await browser.close();

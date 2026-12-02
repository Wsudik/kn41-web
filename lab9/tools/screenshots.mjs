// Скріншоти production-версії, відкритої через локальний HTTP-сервер (http-server),
// та візуалізація виводу команд ng version / ls dist / index.html.
import { chromium } from 'playwright';
import { readFileSync, mkdirSync } from 'node:fs';

const [, , outDir, logsDir] = process.argv;
mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1000, height: 820 } });
const errors = [];
page.on('console', (msg) => { if (msg.type() === 'error') errors.push(msg.text()); });

await page.goto('http://127.0.0.1:8080/');
await page.waitForSelector('.sensor-card');
await page.screenshot({ path: `${outDir}/01-start.png`, fullPage: true });

await page.fill('input[placeholder="Назва датчика"]', 'Сенсор Личаків');
await page.fill('input[placeholder="Район"]', 'Личаківський');
await page.fill('input[placeholder="Рівень шуму, дБ"]', '64');
await page.click('button:has-text("Додати датчик")');
await page.waitForSelector('text=Сенсор Личаків');
await page.screenshot({ path: `${outDir}/02-added.png`, fullPage: true });

await page.locator('.sensor-card').first().locator('button:has-text("Змінити статус")').click();
await page.screenshot({ path: `${outDir}/03-toggled.png`, fullPage: true });

await page.locator('.sensor-card').first().locator('button:has-text("Змінити статус")').click();
await page.locator('.sensor-card').nth(1).locator('button:has-text("Видалити")').click();
await page.screenshot({ path: `${outDir}/04-deleted.png`, fullPage: true });

const cards = await page.locator('.sensor-card h3').allTextContents();
console.log('Картки після перевірки:', cards.join(', '));
console.log('Помилки в консолі браузера:', errors.length ? errors : 'немає');

// "Термінальні" скріншоти з реальним виводом команд
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const terminal = async (title, file, name) => {
  const text = readFileSync(`${logsDir}/${file}`, 'utf8');
  await page.setViewportSize({ width: 1000, height: 400 });
  await page.setContent(`<body style="margin:0;background:#0c0c0c">
    <div style="background:#2b2b2b;color:#ddd;font:13px Segoe UI,Arial;padding:6px 12px">${esc(title)}</div>
    <pre style="margin:0;padding:12px;color:#e5e5e5;font:13px/1.35 Consolas,'DejaVu Sans Mono',monospace;white-space:pre-wrap">${esc(text)}</pre></body>`);
  await page.screenshot({ path: `${outDir}/${name}`, fullPage: true });
};
await terminal('Terminal — ng version', 'ng-version.txt', '05-ng-version.png');
await terminal('Terminal — ng build', 'ng-build.txt', '06-ng-build.png');
await terminal('Terminal — ls -la dist/acoustic-watch/browser', 'dist-listing.txt', '07-dist.png');
await terminal('dist/acoustic-watch/browser/index.html', 'index-html.txt', '08-index-html.png');

await browser.close();

// Renders website/og.html to website/og.png at the social card size.
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const OG_WIDTH = 1200;
const OG_HEIGHT = 630;
const SOURCE = new URL('../website/og.html', import.meta.url);
const TARGET = fileURLToPath(new URL('../website/og.png', import.meta.url));

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: OG_WIDTH, height: OG_HEIGHT } });
  await page.goto(SOURCE.href, { waitUntil: 'load' });
  await page.screenshot({ path: TARGET, clip: { x: 0, y: 0, width: OG_WIDTH, height: OG_HEIGHT } });
  console.log(`Wrote ${TARGET}`);
} finally {
  await browser.close();
}

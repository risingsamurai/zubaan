// Screenshots of the Command Center (desktop 1366x768 and phone 390x844) from an own server (BASE_URL), never port 4000.
import { chromium } from 'playwright';
const BASE = process.env.BASE_URL || '';
if (!BASE || /:4000\b|:4100\b/.test(BASE)) { console.error('Set BASE_URL to your own test server (not 4000/4100).'); process.exit(2); }
(async () => {
  const browser = await chromium.launch();
  for (const [name, vp] of [['desktop', { width: 1366, height: 768 }], ['phone', { width: 390, height: 844 }]] as const) {
    const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: name === 'phone' ? 2 : 1 });
    const page = await ctx.newPage();
    await page.goto(`${BASE}/command`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `docs/screens/command-${name}.png` });
    console.log('saved docs/screens/command-' + name + '.png');
    await ctx.close();
  }
  await browser.close();
})();

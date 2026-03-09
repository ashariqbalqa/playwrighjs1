const dotenv = require('dotenv');
const path = require('path');

// load QA env explicitly
dotenv.config({ path: path.resolve(__dirname, '..', '.env.qa') });

(async () => {
  const { chromium } = require('playwright');

  const base = process.env.BASE_URL || 'https://qa2.myautoleap.com/';
  const email = process.env.EMAIL;
  const password = process.env.PASSWORD;

  if (!email || !password) {
    console.error('EMAIL or PASSWORD not set in .env.qa');
    process.exit(1);
  }

  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext();
  const page = await context.newPage();

  console.log('Navigating to', base);
  await page.goto(base, { waitUntil: 'domcontentloaded' });

  try {
    await page.fill('#login-email', email);
    await page.fill('#login-password', password);
    await Promise.all([
      page.waitForNavigation({ waitUntil: 'networkidle', timeout: 30000 }).catch(() => {}),
      page.click('//button[@type="submit"]')
    ]);
    console.log('Logged in, current URL:', page.url());

    // Navigate to Work Board if not already there
    if (!page.url().includes('#/workboard')) {
      const workBoard = page.locator('text=Work Board').first();
      if ((await workBoard.count()) > 0) {
        await workBoard.click().catch(() => {});
        await page.waitForLoadState('networkidle').catch(() => {});
      }
    }

    // Click Catalog in the left navigation
    const catalog = page.locator('text=Catalog').first();
    await catalog.waitFor({ state: 'visible', timeout: 10000 });
    await catalog.click();
    console.log('Clicked Catalog; current URL:', page.url());
  } catch (e) {
    console.error('Error during scripted actions:', e.message);
  }

  console.log('Script finished — browser will remain open. Waiting for next instruction.');
  await new Promise(() => {});
})();

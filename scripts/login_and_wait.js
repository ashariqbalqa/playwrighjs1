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

  // Fill login form (selectors based on LoginPage.js)
  try {
    await page.fill('#login-email', email);
    await page.fill('#login-password', password);
    await Promise.all([
      page.waitForNavigation({ waitUntil: 'networkidle', timeout: 30000 }).catch(() => {}),
      page.click('//button[@type="submit"]')
    ]);
    console.log('Login attempted, current URL:', page.url());
    // After login, navigate to Work Board via the main menu
    try {
      // Click Catalog/Work Board from left nav — prefer exact text
      const workBoard = page.locator('text=Work Board').first();
      if ((await workBoard.count()) > 0) {
        await workBoard.click({ timeout: 10000 });
      } else {
        // fallback: navigate directly to the route
        await page.goto(new URL('#/workboard', base).toString(), { waitUntil: 'networkidle' }).catch(() => {});
      }
      console.log('Navigated to Work Board, current URL:', page.url());
    } catch (e) {
      console.warn('Could not navigate to Work Board:', e.message);
    }
  } catch (e) {
    console.error('Login flow failed:', e.message);
  }

  console.log('Login script finished — browser will remain open.');
  // Keep process alive until killed
  // eslint-disable-next-line no-empty
  await new Promise(() => {});
})();

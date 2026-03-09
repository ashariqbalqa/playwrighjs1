const dotenv = require('dotenv');
const path = require('path');

// Load QA env explicitly
dotenv.config({ path: path.resolve(__dirname, '..', '.env.qa') });

(async () => {
  const { chromium } = require('playwright');
  const { CatalogPage } = require('../pages/CatalogPage');

  const base = process.env.BASE_URL || 'https://qa2.myautoleap.com/';
  const email = process.env.EMAIL;
  const password = process.env.PASSWORD;
  const slowMo = Number(process.env.SLOWMO || 200);

  if (!email || !password) {
    console.error('EMAIL or PASSWORD not set in .env.qa');
    process.exit(1);
  }

  const browser = await chromium.launch({ headless: false, slowMo });
  const context = await browser.newContext();
  const page = await context.newPage();

  try {
    console.log('Step: navigate to login');
    await page.goto(base, { waitUntil: 'domcontentloaded' });

    console.log('Step: wait for login inputs');
    await page.waitForSelector('#login-email', { timeout: 30000 });
    await page.fill('#login-email', email);
    await page.fill('#login-password', password);

    console.log('Step: submit login');
    await Promise.all([
      page.waitForNavigation({ waitUntil: 'networkidle', timeout: 30000 }).catch(() => {}),
      page.click('//button[@type="submit"]')
    ]);

    console.log('Step: instantiate CatalogPage');
    const catalog = new CatalogPage(page);

    console.log('Step: navigate to Labor in Catalog');
    await catalog.gotoLabor();

    console.log('Step: wait for Add button (longer timeout)');
    const addBtn = page.locator('button:has-text("+ Labor"), button:has-text("Add Labor"), button:has-text("Add"), a:has-text("Add")').first();
    await addBtn.waitFor({ state: 'visible', timeout: 30000 });
    console.log('Step: click Add');
    await addBtn.click();

    console.log('Step: wait for form');
    await page.locator('form').first().waitFor({ state: 'visible', timeout: 30000 });

    const details = {
      name: `AutoLab ${Date.now()}`,
      cost: '50',
      price: '120',
      category: undefined,
      description: 'Automated debug labor ' + new Date().toISOString()
    };

    console.log('Step: fill labor details');
    await catalog.fillLabor(details);

    console.log('Step: click Save');
    const saveBtn = page.locator('form').first().locator('button:has-text("Save"), button:has-text("Create"), button:has-text("Add")').first();
    await saveBtn.waitFor({ state: 'visible', timeout: 30000 });
    await saveBtn.click();

    console.log('Step: wait for toaster');
    const toaster = page.locator('xpath=//div[contains(@class,"toast") or contains(@class,"toaster") or contains(@class,"notification") or @role="alert"]').first();
    await toaster.waitFor({ state: 'visible', timeout: 30000 });
    const txt = (await toaster.innerText()).trim();
    console.log('TOASTER_TEXT:', txt);

    console.log('Labor added. Browser will remain open for inspection.');

    // Keep browser open for manual inspection
    await new Promise(() => {});
  } catch (err) {
    console.error('Error during debug run:', err);
    console.log('Leaving browser open for inspection.');
    await new Promise(() => {});
  }
})();

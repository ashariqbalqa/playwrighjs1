const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '..', '.env.qa') });

(async () => {
  const { chromium } = require('playwright');
  const { CatalogPage } = require('../pages/CatalogPage');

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

  await page.goto(base, { waitUntil: 'domcontentloaded' });
  await page.fill('#login-email', email);
  await page.fill('#login-password', password);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'networkidle', timeout: 30000 }).catch(() => {}),
    page.click('//button[@type="submit"]')
  ]);

  const catalog = new CatalogPage(page);
  await catalog.gotoLabor();
  await catalog.openAdd();

  const details = {
    name: `AutoLab ${Date.now()}`,
    cost: '50',
    price: '120',
    category: undefined,
    description: 'Automated test labor description ' + new Date().toISOString()
  };

  await catalog.fillLabor(details);
  const toaster = await catalog.saveAndGetToaster();
  console.log('Toaster:', toaster);

  console.log('Labor added. Browser will remain open.');
  await new Promise(() => {});
})();

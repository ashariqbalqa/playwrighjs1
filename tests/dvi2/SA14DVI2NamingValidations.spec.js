const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { DashboardPage } = require('../../pages/DashboardPage');
const { CatalogPage } = require('../../pages/CatalogPage');
// Load env with override so EMAIL/PASSWORD come from .env, not system (e.g. Windows USERNAME=HP)
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}`, override: true });

test.setTimeout(180000); // 3 minutes timeout for all tests

// Common setup for all tests - login and navigate to Inspection Checklists
test.beforeEach(async ({ page }) => {
    // Login (waitForURL is now handled inside login method)
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(process.env.EMAIL, process.env.PASSWORD);

    // Navigate to Catalog > Canned Services > Inspection Checklists
    const dashboardPage = new DashboardPage(page);
    await dashboardPage.clickMainHeaderCatalog();

    const catalogPage = new CatalogPage(page);
    await catalogPage.clickCannedServices();
    await catalogPage.clickInspectionChecklists();

    // Wait for inspection checklists to load by waiting for specific element (AutoLeap Certified or A/C Inspection)
    await page.getByText('A/C Inspection').first().waitFor({ state: 'visible', timeout: 15000 });
});

test('SA-1-4 - DVI2.0 Naming Validations @RDTP', async ({ page }) => {
    // All common setup is done in beforeEach, page is already loaded with inspection checklists
    const catalogPage = new CatalogPage(page);

    // Validate all AutoLeap Certified items: at least one exists and each has exact text "AutoLeap Certified"
    const autoLeapCertifiedItems = catalogPage.autoLeapCertifiedItems;
    const count = await autoLeapCertifiedItems.count();
    expect(count).toBeGreaterThan(0);
    for (let i = 0; i < count; i++) {
        await expect(autoLeapCertifiedItems.nth(i)).toHaveText('AutoLeap Certified');
    }
});

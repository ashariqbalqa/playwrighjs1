const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { DashboardPage } = require('../../pages/DashboardPage');
const { CatalogPage } = require('../../pages/CatalogPage');
const { InspectionPage } = require('../../pages/ro/InspectionPage');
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

test('SA_15_16_17 - Interface Modal Displayed For AppTools Inspections @RDTP', async ({ page }) => {
    const catalogPage = new CatalogPage(page);
    const inspectionPage = new InspectionPage(page);

    // Click on A/C Inspection
    await catalogPage.clickACInspection();

    // Assert modal is displayed
    await expect(inspectionPage.modal.first()).toBeVisible();

    // Assert Back button is NOT present (omitted from DOM)
    await expect(inspectionPage.backButton).not.toBeVisible({ timeout: 3000 });

    // Assert Finish Inspection button is NOT present (omitted from DOM)
    await expect(inspectionPage.finishInspectionButton).not.toBeVisible({ timeout: 2000 });

    // Close the modal
    await inspectionPage.closeModal();

    // Assert search bar is present after closing modal
    await expect(catalogPage.searchBar.first()).toBeVisible({ timeout: 5000 });
});

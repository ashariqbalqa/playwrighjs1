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

test('SA_6_7 - Modal Editing Not Available @RDTP', async ({ page }) => {
    const catalogPage = new CatalogPage(page);
    const inspectionPage = new InspectionPage(page);

    // Click on A/C Inspection
    await catalogPage.clickACInspection();

    // Assert modal is displayed
    await expect(inspectionPage.modal.first()).toBeVisible();

    // Assert all form elements in modal are not editable (inputs, textareas, selects)
    const inputCount = await inspectionPage.modalInputs.count();
    for (let i = 0; i < inputCount; i++) {
        const input = inspectionPage.modalInputs.nth(i);
        const isDisabled = await input.isDisabled().catch(() => false);
        const isReadonly = await input.getAttribute('readonly').then(val => val !== null).catch(() => false);
        expect(isDisabled || isReadonly).toBeTruthy();
    }
    const textareaCount = await inspectionPage.modalTextareas.count();
    for (let i = 0; i < textareaCount; i++) {
        const textarea = inspectionPage.modalTextareas.nth(i);
        const isDisabled = await textarea.isDisabled().catch(() => false);
        const isReadonly = await textarea.getAttribute('readonly').then(val => val !== null).catch(() => false);
        expect(isDisabled || isReadonly).toBeTruthy();
    }
    const selectCount = await inspectionPage.modalSelects.count();
    for (let i = 0; i < selectCount; i++) {
        const select = inspectionPage.modalSelects.nth(i);
        const isDisabled = await select.isDisabled().catch(() => false);
        expect(isDisabled).toBeTruthy();
    }
});

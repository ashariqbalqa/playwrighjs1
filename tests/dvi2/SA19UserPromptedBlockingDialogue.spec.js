const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { DashboardPage } = require('../../pages/DashboardPage');
const { CatalogPage } = require('../../pages/CatalogPage');
const { InspectionPage } = require('../../pages/ro/InspectionPage');
const { ROPage } = require('../../pages/ro/ROPage');
// Load env with override so EMAIL/PASSWORD come from .env, not system (e.g. Windows USERNAME=HP)
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}`, override: true });

test.setTimeout(180000); // 3 minutes timeout for all tests

// Common setup for all tests - login and navigate to Inspection Checklists
test.beforeEach(async ({ page }) => {
    // Login (waitForURL is now handled inside login method)
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(process.env.EMAIL, process.env.PASSWORD);
});

// Longer timeout: creates new RO (new tab), then multiple inspection steps
test('SA_19 - User Is Prompted With Blocking Dialogue @RDTP', async ({ page, context }) => {
    test.setTimeout(180000); // 3 minutes timeout

    const roPage = new ROPage(page);
    const inspectionPage = new InspectionPage(page);

    const newPage = await ROPage.createNewROAndGetPage(page, context, expect);
    // Create page objects for new page
    const roPageNew = new ROPage(newPage);
    const inspectionPageNew = new InspectionPage(newPage);

    // Step 2: Click Inspections Tab
    await inspectionPageNew.clickInspectionsTab();

    // Step 3: Click Add Inspection
    await inspectionPageNew.clickAddInspection();

    // Step 4: Click A/C Inspection chevron to expand
    await inspectionPageNew.clickACInspectionChevron();

    // Step 5: Select service by name (ashartest1)
    await inspectionPageNew.selectServiceByName('ashartest1');

    // Step 6: Click Done button
    await inspectionPageNew.clickInspectionChecklistDone();

    // Step 7: Click Add Inspection dropdown
    await inspectionPageNew.clickInspectionDropdown();

    // Step 8: Click Delete button in dropdown
    await inspectionPageNew.clickInspectionDropdownDelete();

    // Step 9: Click Delete button in confirmation popup
    await inspectionPageNew.clickDeletePopupDelete();

    // Step 10: Assert "A/C Inspection" is gone (not present)
    const inspectionLocator = newPage.locator("//div[contains(@class,'inspection-checklist')]//span[contains(@class,'inspection-name') and normalize-space()='A/C Inspection']");
    await expect(inspectionLocator).not.toBeVisible({ timeout: 10000 });
});

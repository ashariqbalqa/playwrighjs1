const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { DashboardPage } = require('../../pages/DashboardPage');
const { CatalogPage } = require('../../pages/CatalogPage');
const { InspectionPage } = require('../../pages/ro/InspectionPage');
const { ReportPage } = require('../../pages/ReportPage');
const { ROPage } = require('../../pages/ro/ROPage');
const { ScreenRO } = require('../../pages/ro/ScreenRO');
const { VehiclePage } = require('../../pages/vehicles/VehiclePage');
const JSONHelper = require('../../utilities/jsonHelper');
const { uploadMultipleImagesSilentByIndex } = require('../../utilities/uploadMultipleImagesByIndex');
const { ToastUtils } = require('../../utilities/toastUtils');
const path = require('path');
// Load env with override so EMAIL/PASSWORD come from .env, not system (e.g. Windows USERNAME=HP)
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}`, override: true });

const jsonHelper = new JSONHelper('dvi/dvi2.json');

test.setTimeout(180000); // 3 minutes timeout for all tests

// Common setup for all tests - login and navigate to Inspection Checklists
test.beforeEach(async ({ page }) => {
    // Login (waitForURL is now handled inside login method)
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(process.env.EMAIL, process.env.PASSWORD);
});

test('Add Inspection Without Customer and Vehicle @RDTP', async ({ page, context }) => {

    const newPage = await ROPage.createNewROAndGetPage(page, context, expect);
    const roPageNew = new ROPage(newPage);
    const vehiclePage = new VehiclePage(newPage);
    const inspectionPageNew = new InspectionPage(newPage);
    const reportPageNew = new ReportPage(newPage);
    // // Step 1: Add New Customer with unique details
    // await roPageNew.clickAddNewCustomer();
    // // Generate unique customer data, wait for RO number, fill and save customer modal (Katalon-equivalent flow)
    // const customerData = await roPageNew.addNewCustomerWithUniqueDetails();

    // // Step 2: Add New Vehicle with unique details (complete manual creation flow)
    // await vehiclePage.addNewVehicleWithUniqueDetails();

    // Step 2: Click Inspections Tab
    await inspectionPageNew.clickInspectionsTab();

    // Step 3: Click Add Inspection
    await inspectionPageNew.clickAddInspection();

    // Step 4: Click A/C Inspection chevron to expand
    await inspectionPageNew.clickACInspectionChevron();

    // Step 5: Assert 0w20 Oil & Filter Service present and click it
    const serviceLocator = newPage.locator("(//p[normalize-space()='0w20 Oil & Filter Service'])[last()]");
    await expect(serviceLocator).toBeVisible({ timeout: 10000 });
    await inspectionPageNew.clickServiceByNameLast('0w20 Oil & Filter Service');

    // Step 6: Click inspection checklist Done button
    await inspectionPageNew.clickInspectionServiceSubmitDone();

    // Step 7: Click Services tab
    await roPageNew.clickServicesTab();

    // Step 8: Click A/C Inspection (inspection name span)
    await inspectionPageNew.clickInspectionByName('A/C Inspection');

    // Configure base path for data files (images-01.jpg ... images-04.jpg in test-data/dvi)
    const basePath = path.join(process.cwd(), 'test-data', 'dvi');

    // Upload images one by one and validate toast message for each upload
    // Note: Not using uploadMultipleImagesSilentByIndex to avoid impacting other tests
    const uploadTileXpath = `(${inspectionPageNew.uploadTileBaseXpath})[1]`;
    const uploadTile = newPage.locator(uploadTileXpath);
    const galleryInput = newPage.locator(inspectionPageNew.galleryInputXpath);

    for (let i = 1; i <= 4; i++) {
        try {
            // Check if empty tile is available
            const hasTile = await uploadTile.waitFor({ state: 'visible', timeout: 5000 }).then(() => true).catch(() => false);
            if (!hasTile) {
                console.log(`No more empty upload tiles found. Stopping loop at index: ${i}`);
                break;
            }

            // Click first available empty tile
            await uploadTile.click();

            // Wait for file input
            await galleryInput.waitFor({ state: 'attached', timeout: 10000 });

            const filePath = path.join(basePath, `images-0${i}.jpg`);
            console.log(`Uploading image index ${i}: ${filePath}`);

            // Upload the image
            await galleryInput.setInputFiles(filePath);

            // Validate toast message appears: "Please select vehicle first!"
            await ToastUtils.verifyToast(newPage, expect, "Alert", "Please select vehicle first!", 10);
            console.log(`✅ Verified toast message for image ${i}: "Please select vehicle first!"`);

            await newPage.waitForTimeout(2000);
        } catch (error) {
            console.error(`Error uploading image at index ${i}:`, error.message);
            throw error;
        }
    }

    // Add technical notes (Katalon: WebUI.setText)
    const technicalNotes = "Automation-Notes Adding";
    await inspectionPageNew.setTechnicalNotes(technicalNotes);

    // Step 9: Click all ticks with 1 second timeout
    await inspectionPageNew.clickAllTicks(1);

    await inspectionPageNew.clickMarkAsCompleteBtn();

    await expect(inspectionPageNew.completedStatusTag).toHaveText('Completed');


});

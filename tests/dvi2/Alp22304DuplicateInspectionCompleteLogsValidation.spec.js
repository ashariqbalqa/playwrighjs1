const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { DashboardPage } = require('../../pages/DashboardPage');
const { CatalogPage } = require('../../pages/CatalogPage');
const { InspectionPage } = require('../../pages/ro/InspectionPage');
const { ReportPage } = require('../../pages/ReportPage');
const { ROPage } = require('../../pages/ro/ROPage');
const { VehiclePage } = require('../../pages/vehicles/VehiclePage');
const { GmailHelper } = require('../../utilities/gmailHelper');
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

test('ALP22304 - Validate Duplicated Completed Log is not Added @RDTP', async ({ page, context }) => {
    test.setTimeout(180000); // 3 minutes timeout

    const technicalNotes = "Automation-Notes Adding For AC Inspection Report Send Test";

    // Step 1: Create new RO
    const newPage = await ROPage.createNewROAndGetPage(page, context, expect);
    const roPageNew = new ROPage(newPage);
    const vehiclePage = new VehiclePage(newPage);
    const inspectionPageNew = new InspectionPage(newPage);
    const reportPageNew = new ReportPage(newPage);

    // Step 2: Add New Customer with unique details
    await roPageNew.clickAddNewCustomer();
    const customerData = await roPageNew.addNewCustomerWithUniqueDetails();

    // Step 3: Add New Vehicle with unique details
    await vehiclePage.addNewVehicleWithUniqueDetails();

    // Step 4: Click Inspections Tab
    await inspectionPageNew.clickInspectionsTab();

    // Step 5: Click Add Inspection
    await inspectionPageNew.clickAddInspection();

    // Step 6: Click A/C Inspection chevron to expand
    await inspectionPageNew.clickACInspectionChevron();

    // Step 7: Assert 0w20 Oil & Filter Service present and click it
    const serviceLocator = newPage.locator("(//p[normalize-space()='0w20 Oil & Filter Service'])[last()]");
    await expect(serviceLocator).toBeVisible({ timeout: 10000 });
    await inspectionPageNew.clickServiceByNameLast('0w20 Oil & Filter Service');

    // Step 8: Click inspection checklist Done button
    await inspectionPageNew.clickInspectionServiceSubmitDone();

    // Step 9: Click Services tab
    await roPageNew.clickServicesTab();

    // Step 10: Click A/C Inspection (inspection name span)
    await inspectionPageNew.clickInspectionByName('A/C Inspection');

    // Step 11: Upload images
    const basePath = path.join(process.cwd(), 'test-data', 'dvi');
    await uploadMultipleImagesSilentByIndex(
        newPage,
        inspectionPageNew.uploadTileBaseXpath,
        inspectionPageNew.galleryInputXpath,
        1,
        4,
        basePath,
        "jpg"
    );

    // Validate that Remove button appears for each uploaded image (indices 1-4)
    const removeButton = newPage.getByText('Remove');
    await expect(removeButton).toHaveCount(4);

    // Step 12: Add technical notes
    await inspectionPageNew.setTechnicalNotes(technicalNotes);

    // Step 13: Click all ticks to mark inspection as OK
    await inspectionPageNew.clickAllTicks(1);

    await inspectionPageNew.clickMarkAsCompleteBtn();

    await inspectionPageNew.closeModal();

    // Step 14: Click on Activity Tab
    await roPageNew.clickActivityTab();

    // Step 15: Validate that 'Completed' status is shown
    await roPageNew.verifyInspectionCompletedLogVisible(expect);

    // Step 16: Store the initial count of completed logs
    const initialCompletedLogsCount = await roPageNew.getInspectionCompletedLogsCount();

    // Step 17: Navigate back to Inspections Tab
    await inspectionPageNew.clickInspectionsTab();

    // Step 18: Click on 'View Inspection' button
    await inspectionPageNew.clickViewInspectionButton();

    // Step 19: Click all ticks again
    await inspectionPageNew.clickAllTicks(1);

    // Step 20: Close modal
    await inspectionPageNew.closeModal();

    // Step 21: Navigate to Activity Tab again
    await roPageNew.clickActivityTab();

    // Step 22: Validate that no new 'Completed' logs are added
    await roPageNew.verifyNoNewCompletedLogsAdded(expect, initialCompletedLogsCount);


});

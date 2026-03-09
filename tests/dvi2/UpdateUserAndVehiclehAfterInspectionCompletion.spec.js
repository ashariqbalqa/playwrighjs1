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

test('Update user after Inspection is Completed @RDTP', async ({ page, context }) => {

    const newPage = await ROPage.createNewROAndGetPage(page, context, expect);
    const roPageNew = new ROPage(newPage);
    const vehiclePage = new VehiclePage(newPage);
    const inspectionPageNew = new InspectionPage(newPage);
    const reportPageNew = new ReportPage(newPage);
    // Step 1: Add New Customer with unique details
    await roPageNew.clickAddNewCustomer();
    // Generate unique customer data, wait for RO number, fill and save customer modal (Katalon-equivalent flow)
    const customerData = await roPageNew.addNewCustomerWithUniqueDetails();

    // Step 2: Add New Vehicle with unique details (complete manual creation flow)
    await vehiclePage.addNewVehicleWithUniqueDetails();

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

    // Use locators from InspectionPage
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

    // Add technical notes (Katalon: WebUI.setText)
    const technicalNotes = "Automation-Notes Adding";
    await inspectionPageNew.setTechnicalNotes(technicalNotes);

    // Step 9: Click all ticks with 1 second timeout
    await inspectionPageNew.clickAllTicks(1);

    await inspectionPageNew.clickMarkAsCompleteBtn();

    await expect(inspectionPageNew.completedStatusTag).toHaveText('Completed');

    // Click estimate customer clear button
    const screenRO = new ScreenRO(newPage);
    await screenRO.clickEstimateCustomerClear();

    const existingCustomerName = 'DVI Automation';
    const existingVehicleName = 'Automation Honda';
    const technicalNotes1 = "Automation - Inspection validations from service tab";

    // Step 1: Search and select existing customer
    await roPageNew.customerInput.click();
    await roPageNew.customerInput.fill(existingCustomerName);

    await newPage.waitForTimeout(1000);

    // Step 2: Press DOWN arrow to select first result
    await roPageNew.customerInput.press('ArrowDown');
    await newPage.waitForTimeout(1500);
    // Step 3: Press ENTER to confirm selection
    await roPageNew.customerInput.press('Enter');
    await newPage.waitForTimeout(2000);
    // Step 4: Search and select existing vehicle
    await roPageNew.vehicleInput.click();

    // Step 5: Create dynamic locator for the vehicle option and click it
    const vehicleOption = newPage.locator(`//span[contains(@class,'inactive-item-name') and normalize-space()='${existingVehicleName}']`);
    await vehicleOption.waitFor({ state: 'visible', timeout: 10000 });
    await vehicleOption.click();

    // Step 6: Verify 'Update vehicle for this Order' text appears
    await inspectionPageNew.verifyUpdateVehicleForOrderText(expect);

    // Step 7: Click Confirm button
    await inspectionPageNew.clickConfirmButton();

    // Step 16: Click on A/C Inspection (inspection name span) to open detail
    await inspectionPageNew.clickInspectionByName('A/C Inspection');

    // Step 17: Validate 'Completed' is shown in detail view (value completed-tag)
    await inspectionPageNew.verifyValueCompletedTagVisible(expect);

    // Step 18: Validate images uploaded earlier are there and all actions performed are intact
    await inspectionPageNew.verifyUploadedImagesAndActionsIntact(expect, 0, technicalNotes);

    // Save test data to JSON
    const timestamp = Date.now();
    const testDataToSave = {
        roNumber: customerData.roNumber,
        customerName: customerData.customerName,
        customerEmail: customerData.customerEmail,
        customerPhone: customerData.customerPhone,
        inspectionType: 'A/C Inspection',
        serviceName: '0w20 Oil & Filter Service',
        technicalNotes: technicalNotes,
        reportStatus: 'Checked & OK',
        imagesUploaded: 4,
        timestamp
    };
    jsonHelper.write('sa_47_ac_inspection_report', testDataToSave);

    console.log(`Test data saved successfully for RO: ${customerData.roNumber}`);
});

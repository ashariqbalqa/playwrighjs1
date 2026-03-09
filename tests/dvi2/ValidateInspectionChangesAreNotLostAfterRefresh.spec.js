const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { DashboardPage } = require('../../pages/DashboardPage');
const { CatalogPage } = require('../../pages/CatalogPage');
const { InspectionPage } = require('../../pages/ro/InspectionPage');
const { ReportPage } = require('../../pages/ReportPage');
const { ROPage } = require('../../pages/ro/ROPage');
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

test('Validate Inspection Changes are Saved on Refresh @RDTP', async ({ page, context }) => {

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

    // Mark inspection as complete so Completed tag appears after refresh
    await inspectionPageNew.clickMarkAsCompleteBtn();
    // Assert Completed status tag is shown
    await expect(inspectionPageNew.completedStatusTag).toHaveText('Completed');

    await inspectionPageNew.clickInspectionsTab();

    // Step 10: Click Add Technician Plus button
    await inspectionPageNew.clickAddTechnicianPlusBtn();

    // Step 11: Click Primary Tech dropdown
    await inspectionPageNew.clickPrimaryTechDropdown();

    // Step 12: Select technician by name
    const techName = 'Ashar Autoleap';
    await inspectionPageNew.selectTechnicianByName(techName);

    // Step 13: Click Add Tech Save button
    await inspectionPageNew.clickAddTechSaveBtn();

    await newPage.waitForTimeout(1000); 
    // Step 14: Refresh page to validate changes persist
    await newPage.reload();

    // Ensure we are on Services tab (inspection list) after reload
    // await roPageNew.clickServicesTab();

    // Step 15: Validate 'Completed' tag is shown in list view
    await inspectionPageNew.verifyStatusTagCompletedListVisible(expect);

    // Step 16: Click on A/C Inspection (inspection name span) to open detail
    await inspectionPageNew.clickInspectionByName('A/C Inspection');

    // Step 17: Validate 'Completed' is shown in detail view (value completed-tag)
    await inspectionPageNew.verifyValueCompletedTagVisible(expect);

    // Step 18: Validate images uploaded earlier are there and all actions performed are intact
    await inspectionPageNew.verifyUploadedImagesAndActionsIntact(expect, 4, technicalNotes);

    // Step 19: Click inspection checklist Done button (close inspection detail)
    await inspectionPageNew.closeModal();

    // Step 20: Click on AA tab (span with class initial font-bold)
    await inspectionPageNew.clickServicesTabAAInitial();

    // Step 21: Validate 'Ashar Autoleap' appears
    await inspectionPageNew.verifyAsharAutoleapVisible(expect);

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
        technicianName: techName,
        reportStatus: 'Checked & OK',
        imagesUploaded: 4,
        timestamp
    };
    jsonHelper.write('validate_inspection_changes_after_refresh', testDataToSave);

    console.log(`Test data saved successfully for RO: ${customerData.roNumber}`);
});

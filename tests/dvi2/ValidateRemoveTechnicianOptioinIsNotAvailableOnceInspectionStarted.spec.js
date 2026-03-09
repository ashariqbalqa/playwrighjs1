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

test('Update/Edit Inspection after Inspection is Completed @RDTP', async ({ page, context }) => {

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

    await inspectionPageNew.clickMarkAsCompleteBtn();

    await expect(inspectionPageNew.completedStatusTag).toHaveText('Completed');
    await inspectionPageNew.clickInspectionsTab();
    // Step 8: Click Add Technician Plus button
    await inspectionPageNew.clickAddTechnicianPlusBtn();

    // Step 9: Click Primary Tech dropdown
    await inspectionPageNew.clickPrimaryTechDropdown();

    // Step 10: Select technician by name
    const techName = 'Ashar Autoleap';
    await inspectionPageNew.selectTechnicianByName(techName);

    // Step 11: Click Add Tech Save button
    await inspectionPageNew.clickAddTechSaveBtn();

    // Step 12: Click Inspection Ellipsis Dropdown (3 dots)
    await inspectionPageNew.clickInspectionEllipsisDropdown();

    // Step 13: Click View as Technician option
    await inspectionPageNew.clickViewAsTechnician();

    // Step 14: Click Dismiss button in Tech App
    await inspectionPageNew.clickTechAppDismiss();

    // Step 15: Assert Service Detail header is present
    await expect(inspectionPageNew.serviceDetailHeader).toBeVisible({ timeout: 10000 });

    // Step 16: Assert A/C Inspection text is present
    await expect(inspectionPageNew.acInspectionText).toBeVisible({ timeout: 10000 });

    // Step 17: Wait for and click Start Inspection button
    await inspectionPageNew.clickStartButton();

    // Step 18: Click Start Unauthorized Service Confirm button (with proper waits)
    await newPage.waitForTimeout(500);
    const confirmButton = newPage.locator("//button[@id='dialog-btn-success']");

    // First confirm click
    const isFirstConfirmVisible = await confirmButton.isVisible().catch(() => false);
    if (isFirstConfirmVisible) {
        await confirmButton.click();
        console.log('✅ Clicked first confirm button');
    }

    // Second confirm click (if needed)
    const isSecondConfirmVisible = await confirmButton.isVisible().catch(() => false);
    if (isSecondConfirmVisible) {
        await confirmButton.click();
        console.log('✅ Clicked second confirm button');
    }

    // Third confirm click (if needed)
    const isThirdConfirmVisible = await confirmButton.isVisible().catch(() => false);
    if (isThirdConfirmVisible) {
        await confirmButton.click();
        console.log('✅ Clicked second confirm button');
    }

    const inspectionTechEditButton = newPage.locator('//button[normalize-space()="Edit"]');
    await inspectionTechEditButton.click();

    // Step 19: Set technician notes
    const technicianNotes = "Automation-Notes Adding For AC Inspection Start Test";
    await inspectionPageNew.setTechnicianNotesTextarea(technicianNotes);

    // Step 20: Upload images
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

    await inspectionPageNew.clicktechInspectionCloseButton();

    // Validate 'Completed' tag is shown (div.status-tag.completed-tag)
    await expect(inspectionPageNew.statusTagCompletedDiv).toBeVisible({ timeout: 10000 });
    await expect(inspectionPageNew.statusTagCompletedDiv).toHaveText('Completed');

    await inspectionPageNew.clickViewAsAdminBtn();

    await inspectionPageNew.verifyStatusTagCompletedListVisible(expect);


    // Step 20: Click on AA tab (span with class initial font-bold)
    await inspectionPageNew.clickServicesTabAAInitial();

    // Step 21: Validate 'Ashar Autoleap' appears
    await inspectionPageNew.verifyAsharAutoleapVisible(expect);

    // Step 22: Validate 'Delete' option is NOT available (inspection started)
    await inspectionPageNew.verifyDeleteOptionNotAvailable(expect);

    // Save test data to JSON
    const timestamp = Date.now();
    const testDataToSave = {
        roNumber: customerData.roNumber,
        customerName: customerData.customerName,
        customerEmail: customerData.customerEmail,
        customerPhone: customerData.customerPhone,
        inspectionType: 'A/C Inspection',
        serviceName: '0w20 Oil & Filter Service',
        technicianNotes: technicianNotes,
        reportStatus: 'Completed',
        imagesUploaded: 4,
        timestamp
    };
    jsonHelper.write('update_inspection_after_completed', testDataToSave);

    console.log(`Test data saved successfully for RO: ${customerData.roNumber}`);
});

const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { DashboardPage } = require('../../pages/DashboardPage');
const { CatalogPage } = require('../../pages/CatalogPage');
const { InspectionPage } = require('../../pages/ro/InspectionPage');
const { ReportPage } = require('../../pages/ReportPage');
const { ROPage } = require('../../pages/ro/ROPage');
const { VehiclePage } = require('../../pages/vehicles/VehiclePage');
const { uploadMultipleImagesSilentByIndex } = require('../../utilities/uploadMultipleImagesByIndex');
const { ToastUtils } = require('../../utilities/toastUtils');
const JSONHelper = require('../../utilities/jsonHelper');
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

test('SA_55 - Start Inspection As Technician Upload Images Add Notes Pass Warning Fail @RDTP', async ({ page, context }) => {
    const newPage = await ROPage.createNewROAndGetPage(page, context, expect);
    const roPageNew = new ROPage(newPage);
    const vehiclePage = new VehiclePage(newPage);
    const inspectionPageNew = new InspectionPage(newPage);
    const reportPageNew = new ReportPage(newPage);

    const techName = 'Ashar Autoleap'
    const technicalNotes = 'Automation-Notes Adding For AC Insception Star Test'

    // Step 1: Add New Customer with unique details
    await roPageNew.clickAddNewCustomer();
    // Generate unique customer data, wait for RO number, fill and save customer modal (Katalon-equivalent flow)
    const customerData = await roPageNew.addNewCustomerWithUniqueDetails();

    // Step 2: Add New Vehicle with unique details (complete manual creation flow)
    await vehiclePage.addNewVehicleWithUniqueDetails();

    // Step 3: Click Inspections Tab
    await inspectionPageNew.clickInspectionsTab();

    // Step 4: Click Add Inspection
    await inspectionPageNew.clickAddInspection();

    // Step 5: Click A/C Inspection chevron to expand
    await inspectionPageNew.clickACInspectionChevron();

    // Step 6: Assert 0w20 Oil & Filter Service present and click it
    const serviceLocator = newPage.locator("(//p[normalize-space()='0w20 Oil & Filter Service'])[last()]");
    await expect(serviceLocator).toBeVisible({ timeout: 10000 });
    await inspectionPageNew.clickServiceByNameLast('0w20 Oil & Filter Service');

    // Step 7: Click inspection checklist Done button
    await inspectionPageNew.clickInspectionServiceSubmitDone();

    // Step 8: Click Add Technician Plus button
    await inspectionPageNew.clickAddTechnicianPlusBtn();

    // Step 9: Click Primary Tech dropdown
    await inspectionPageNew.clickPrimaryTechDropdown();

    // Step 10: Select technician by name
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
    await inspectionPageNew.waitForAndClickStartInspection(30);

    // Step 18: Click Start Unauthorized Service Confirm button (twice with delays)
    await inspectionPageNew.clickStartUnauthorizedServiceConfirm();

    // Step 18a: Click Inspection Start button
    //await inspectionPageNew.clickInspectionStart();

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

    // Validate that Remove button appears for each uploaded image (indices 1-4)
    const removeButton = newPage.getByText('Remove');
    await expect(removeButton).toHaveCount(4);

    // Assert view icon at index 17 is unselected, then click it
    let matched = await inspectionPageNew.waitForIconSrc('view', 17, '/warning.svg', 10);
    expect(matched).toBe(true);
    await inspectionPageNew.clickViewAt(17);

    // Step 12: Click Warning Other Text
    await inspectionPageNew.clickWarningOtherText();

    // Step 13: Click Warning Corrosion on Terminals
    await inspectionPageNew.clickWarningCorrosionText();

    // Step 14: Click Add Canned Notes button
    await inspectionPageNew.clickAddCannedNotesBtn();

    // Step 15: Click Back button
    await inspectionPageNew.clickBackBtn();

    // Step 16: Assert view icon at index 17 is now selected (white)
    matched = await inspectionPageNew.waitForIconSrc('view', 17, '/warning-white.svg', 10);
    expect(matched).toBe(true);

    // Step 17: Assert cross icon at index 18 is unselected, then click it
    matched = await inspectionPageNew.waitForIconSrc('cross', 18, '/cross.svg', 10);
    expect(matched).toBe(true);
    await inspectionPageNew.clickCrossAt(18);

    // Step 18: Click Low Refrigerant Level
    await inspectionPageNew.clickLowRefrigerantLevel();

    // Step 19: Click Refrigerant Leak Detected
    await inspectionPageNew.clickRefrigerantLeakDetected();

    // Set psi inputs to 10 and 15 (inp-btn-wrapper inputs)
    await inspectionPageNew.setRefrigerantPsiValues('10', '15');

    // Step 20: Set notes in textarea
    await inspectionPageNew.setNotesTextarea(technicalNotes);

    // Step 21: Click Done button
    await inspectionPageNew.clickDone();

    // Step 22: Assert cross icon at index 18 is now selected (white)
    matched = await inspectionPageNew.waitForIconSrc('cross', 18, '/cross-white.svg', 10);
    expect(matched).toBe(true);

    // Step 23: Click Preview Report button (opens new tab)
    const [reportPage] = await Promise.all([
        context.waitForEvent('page'),
        inspectionPageNew.clickPreviewReport()
    ]);
    await reportPage.waitForLoadState('load');

    // Step 24: Create InspectionPage instance for the report page
    const inspectionPageReport = new InspectionPage(reportPage);

    // Step 25: Assert report fail header is visible
    await expect(inspectionPageReport.reportFailHeader).toBeVisible();

    // Step 26: Assert report fail 'Requires Immediate Attention' tag is visible
    await expect(inspectionPageReport.reportFailRequireImmediateAction).toBeVisible();

    // Step 27: Click Download Report button
    await inspectionPageReport.clickDownloadReport();

    // Step 28: Verify toast notification
    await ToastUtils.verifyToast(reportPage, expect, "Success", "Downloaded Successfully", 10);

    // Save test data to JSON
    const timestamp = Date.now();
    const testDataToSave = {
        roNumber: customerData.roNumber,
        customerName: customerData.customerName,
        customerEmail: customerData.customerEmail,
        customerPhone: customerData.customerPhone,
        inspectionType: 'A/C Inspection',
        serviceName: '0w20 Oil & Filter Service',
        technicianName: techName,
        technicianNotes: technicianNotes,
        inspectionMode: 'Technician',
        reportStatus: 'Failed - Requires Immediate Attention (with Warning)',
        imagesUploaded: 4,
        warningItems: 1,
        failedItems: 1,
        timestamp
    };
    jsonHelper.write('sa_55_technician_pass_warning_fail', testDataToSave);

    console.log(`Test SA_55 completed successfully for RO: ${customerData.roNumber}`);
});

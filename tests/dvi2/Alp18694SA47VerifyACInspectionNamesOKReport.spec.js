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

test('SA_47 - Verify AC Inspection Names OK Report @RDTP', async ({ page, context }) => {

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

    // Step 10: Click Preview Report button (opens new tab)
    const [reportPage] = await Promise.all([
        context.waitForEvent('page'),
        inspectionPageNew.clickPreviewReport()
    ]);
    await reportPage.waitForLoadState('load');

    // Step 11: Create InspectionPage and ReportPage instances for the report page
    const inspectionPageReport = new InspectionPage(reportPage);
    const reportPageReport = new ReportPage(reportPage);

    // Step 12: Assert report header text is 'Checked & OK'
    const headerText = await inspectionPageReport.getReportHeaderText();
    expect(headerText).toBe('Checked & OK');

    // Step 13: Assert all inspection titles and status badges (get data from page, assert in test)
    const expectedTitles = [
        "A/C System Operation",
        "Pressure and Performance Test",
        "Fan Operation",
        "A/C Caps and Schrader Valves",
        "Compressor",
        "Evaporator",
        "Condenser",
        "A/C Hoses",
        "Misc Hoses",
        "Expansion Valve / Orifice Tube",
        "Receiver / Drier – Accumulator",
        "Cabin Air Filter",
        "Blower Motor",
        "Drive Belts",
        "Hot Water Valve",
        "Dash A/C Controls",
        "Electrical Connections",
        "A/C Refrigerant"
    ];
    const titleTexts = await inspectionPageReport.getInspectionTitleTexts(10);
    expect(titleTexts).toEqual(expectedTitles);
    const statusTexts = await inspectionPageReport.getAllInspectionStatusTexts(10);
    expect(statusTexts.length).toBe(expectedTitles.length);
    expect(statusTexts.every(text => text === 'Checked & OK')).toBeTruthy();

    // Validate report header contains only 'QAAutomationTeam013' and 'Download' button
    await reportPageReport.verifyReportHeaderContent(expect);

    // Step 14: Click Download Report button
    await inspectionPageReport.clickDownloadReport();

    // Step 15: Verify toast notification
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
        technicalNotes: technicalNotes,
        reportStatus: 'Checked & OK',
        imagesUploaded: 4,
        inspectionTitlesVerified: expectedTitles.length,
        timestamp
    };
    jsonHelper.write('sa_47_ac_inspection_report', testDataToSave);

    console.log(`Test data saved successfully for RO: ${customerData.roNumber}`);
});

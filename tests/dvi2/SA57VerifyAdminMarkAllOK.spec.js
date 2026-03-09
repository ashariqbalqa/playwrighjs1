const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { DashboardPage } = require('../../pages/DashboardPage');
const { CatalogPage } = require('../../pages/CatalogPage');
const { InspectionPage } = require('../../pages/ro/InspectionPage');
const { ROPage } = require('../../pages/ro/ROPage');
const { VehiclePage } = require('../../pages/vehicles/VehiclePage');
const { SettingsPage } = require('../../pages/SettingsPage');
const { uploadMultipleImagesSilentByIndex } = require('../../utilities/uploadMultipleImagesByIndex');
const { ToastUtils } = require('../../utilities/toastUtils');
const JSONHelper = require('../../utilities/jsonHelper');
const path = require('path');
const { time } = require('console');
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

test('SA_57 - Verify Admin Can Tick All Heads Of Inspection To OK Btn Mark All @RDTP', async ({ page, context }) => {
    const settingsPage = new SettingsPage(page);
    const dashboardPage = new DashboardPage(page);

    // Step 1: Navigate to Settings and enable 'Allow Mark All Item OK' toggle
    await settingsPage.clickSettingsButton();
    await settingsPage.clickInspectionSettingsNavbar();

    // Enable toggle and Pro level (pass true to enable)
    await settingsPage.clickAllowMarkAllItemOKToggle(true);
    await page.waitForTimeout(1000);
    await settingsPage.clickInspectionLevelPro(true);
    await page.waitForTimeout(1000);
    await settingsPage.clickSettingsSaveButton();

    // Assert success toast message is visible
    await settingsPage.settingsToastSuccessMsg.waitFor({ state: 'visible', timeout: 10000 });
    await expect(settingsPage.settingsToastSuccessMsg).toBeVisible();

    // Step 2: Create new RO
    const newPage = await ROPage.createNewROAndGetPage(page, context, expect);
    const roPageNew = new ROPage(newPage);
    const vehiclePage = new VehiclePage(newPage);
    const inspectionPageNew = new InspectionPage(newPage);

    // Step 3: Add New Customer with unique details
    await roPageNew.clickAddNewCustomer();
    const customerData = await roPageNew.addNewCustomerWithUniqueDetails();

    // Step 4: Add New Vehicle with unique details
    await vehiclePage.addNewVehicleWithUniqueDetails();

    // Step 5: Click Inspections Tab
    await inspectionPageNew.clickInspectionsTab();

    // Step 6: Click Add Inspection
    await inspectionPageNew.clickAddInspection();

    // Step 7: Click A/C Inspection chevron to expand
    await inspectionPageNew.clickACInspectionChevron();

    // Step 8: Assert 0w20 Oil & Filter Service present and click it
    const serviceLocator = newPage.locator("(//p[normalize-space()='0w20 Oil & Filter Service'])[last()]");
    await expect(serviceLocator).toBeVisible({ timeout: 10000 });
    await inspectionPageNew.clickServiceByNameLast('0w20 Oil & Filter Service');

    // Step 9: Click inspection checklist Done button
    await inspectionPageNew.clickInspectionServiceSubmitDone();

    // Step 10: Click Services tab
    await roPageNew.clickServicesTab();

    // Step 11: Click A/C Inspection (inspection name span)
    await inspectionPageNew.clickInspectionByName('A/C Inspection');

    // Step 12: Upload images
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

    // Step 13: Add technical notes
    const technicalNotes = "Automation-Notes Adding - Mark All OK Test";
    await inspectionPageNew.setTechnicalNotes(technicalNotes);

    // Step 14: Click Mark All OK checkbox (new feature enabled in settings)
    await inspectionPageNew.clickMarkAllOKCheckbox('A/C Inspection');

    // Step 15: Click Preview Report button (opens new tab)
    const [reportPage] = await Promise.all([
        context.waitForEvent('page'),
        inspectionPageNew.clickPreviewReport()
    ]);
    await reportPage.waitForLoadState('load');

    // Step 16: Create InspectionPage instance for the report page
    const inspectionPageReport = new InspectionPage(reportPage);

    // Step 17: Assert report header text is 'Checked & OK'
    const headerText = await inspectionPageReport.getReportHeaderText();
    expect(headerText).toBe('Checked & OK');

    // Step 18: Assert all inspection titles and status badges (get data from page, assert in test)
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

    // Step 19: Click Download Report button
    await inspectionPageReport.clickDownloadReport();

    // Step 20: Verify toast notification
    await ToastUtils.verifyToast(reportPage, expect, "Success", "Downloaded Successfully", 10);

    // Step 21: Navigate back to Settings page to disable the toggles
    await page.bringToFront();
    await settingsPage.clickSettingsButton();
    await settingsPage.clickInspectionSettingsNavbar();

    // Step 22: Disable toggle and Pro level (pass false to disable)
    await settingsPage.clickAllowMarkAllItemOKToggle(false);
    await page.waitForTimeout(1000);
    await settingsPage.clickInspectionLevelPro(false);
    await page.waitForTimeout(1000);
    await settingsPage.clickSettingsSaveButton();

    // Step 23: Assert success toast message is visible
    await settingsPage.settingsToastSuccessMsg.waitFor({ state: 'visible', timeout: 10000 });
    await expect(settingsPage.settingsToastSuccessMsg).toBeVisible();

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
        markAllOKFeature: 'Enabled',
        imagesUploaded: 4,
        inspectionTitlesVerified: expectedTitles.length,
        timestamp
    };
    jsonHelper.write('sa_57_admin_mark_all_ok', testDataToSave);

    console.log(`Test SA_57 completed successfully for RO: ${customerData.roNumber}`);
});

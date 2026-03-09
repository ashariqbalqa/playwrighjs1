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

test('ALP22299 - Validate Duplicated InProgress Log is not Added @RDTP', async ({ page, context }) => {
    test.setTimeout(180000); // 3 minutes timeout

    const technicalNotes = "Automation-Notes Adding For AC Inspection Report Send Test";
    const techName = 'Ashar Autoleap'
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

    // Step 21: Click all ticks but fail last (5 second timeout)
    await inspectionPageNew.clickAllTicksButFailLast(5);

    // Step 22: Click Low Refrigerant Level
    await inspectionPageNew.clickLowRefrigerantLevel();

    // Step 23: Click Refrigerant Leak Detected
    await inspectionPageNew.clickRefrigerantLeakDetected();

    // Set psi inputs to 10 and 15 (inp-btn-wrapper inputs)
    await inspectionPageNew.setRefrigerantPsiValues('10', '15');

    // Step 24: Set notes in placeholder textarea
    await inspectionPageNew.setNotesTextarea(technicianNotes);

    await inspectionPageNew.clickDone();

    await inspectionPageNew.clicktechInspectionCloseButton();

    await inspectionPageNew.clickViewAsAdminBtn();

    // Step 14: Click on Activity Tab
    await roPageNew.clickActivityTab();

    // Step 15: Verify single 'In Progress' entry is shown
    const inProgressLog = newPage.locator("//p[contains(text(),'RO#') and contains(text(),'A/C Inspection status changed to') and contains(text(),'In Progress')]");
    await expect(inProgressLog).toBeVisible({ timeout: 10000 });
    const inProgressLogsCount = await inProgressLog.count();
    expect(inProgressLogsCount).toBe(1);
    console.log('✅ Verified: Single In Progress log is shown in Activity Tab');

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

    // Step 22: Verify single 'In Progress' entry is still shown (no duplicates)
    const inProgressLogFinal = newPage.locator("//p[contains(text(),'RO#') and contains(text(),'A/C Inspection status changed to') and contains(text(),'In Progress')]");
    await expect(inProgressLogFinal).toBeVisible({ timeout: 10000 });
    const inProgressLogsFinalCount = await inProgressLogFinal.count();
    expect(inProgressLogsFinalCount).toBe(1);
    console.log('✅ Verified: No duplicate In Progress logs were added');


});

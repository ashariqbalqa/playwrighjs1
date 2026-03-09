const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { DashboardPage } = require('../../pages/DashboardPage');
const { CatalogPage } = require('../../pages/CatalogPage');
const { InspectionPage } = require('../../pages/ro/InspectionPage');
const { ROPage } = require('../../pages/ro/ROPage');
const JSONHelper = require('../../utilities/jsonHelper');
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

test('SA_61 - Inspection Validations From Service Tab @RDTP', async ({ page, context }) => {
    const newPage = await ROPage.createNewROAndGetPage(page, context, expect);
    const roPageNew = new ROPage(newPage);
    const inspectionPageNew = new InspectionPage(newPage);

    // Define existing customer and vehicle to search for
    const existingCustomerName = 'DVI Automation';
    const existingVehicleName = 'Automation Honda';
    const technicalNotes = "Automation - Inspection validations from service tab";

    // Step 1: Search and select existing customer
    await roPageNew.customerInput.click();
    await roPageNew.customerInput.fill(existingCustomerName);

    await newPage.waitForTimeout(2000);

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

    // Step 6: Click Inspections Tab
    await inspectionPageNew.clickInspectionsTab();

    // Step 7: Click Add Inspection
    await inspectionPageNew.clickAddInspection();

    // Step 8: Click A/C Inspection chevron to expand
    await inspectionPageNew.clickACInspectionChevron();

    // Step 9: Verify and select 0w20 Oil & Filter Service
    await inspectionPageNew.selectServiceByNameDynamic('0w20 Oil & Filter Service');

    // Step 10: Click inspection checklist Done button
    await inspectionPageNew.clickInspectionChecklistDone();

    // Step 11: Add Technician
    await inspectionPageNew.clickAddTechnicianPlusBtn();
    await inspectionPageNew.clickPrimaryTechDropdown();
    await inspectionPageNew.selectTechnicianByName('Ashar Autoleap');
    await inspectionPageNew.clickAddTechSaveBtn();

    // Step 12: Click Inspection Ellipsis Dropdown (3 dots)
    await inspectionPageNew.clickInspectionEllipsisDropdown();

    // Step 13: Click View as Technician option
    await inspectionPageNew.clickViewAsTechnician();

    // Step 14: Click Dismiss button in Tech App
    await inspectionPageNew.clickTechAppDismiss();

    // Step 15: Wait for and click Start Inspection button
    await inspectionPageNew.clickTechStartInspectionBtn(30);

    await newPage.waitForTimeout(1000);
    // Step 16: Click Start Unauthorized Service Confirm button
    await inspectionPageNew.clickInspectionStart();

    await inspectionPageNew.clickInspectionStart();

    // Step 17: Set technician notes
    await inspectionPageNew.setTechnicianNotesTextarea(technicalNotes);

    // Step 18: Click all ticks but fail last
    await inspectionPageNew.clickAllTicksButFailLast(10);

    // Step 19: Click Low Refrigerant Level
    await inspectionPageNew.clickLowRefrigerantLevel();

    // Step 20: Click Refrigerant Leak Detected
    await inspectionPageNew.clickRefrigerantLeakDetected();

    // Set psi inputs to 10 and 15 (inp-btn-wrapper inputs)
    await inspectionPageNew.setRefrigerantPsiValues('10', '15');

    // Step 21: Set notes in textarea
    await inspectionPageNew.setNotesTextarea(technicalNotes);

    // Step 22: Click Done button
    await inspectionPageNew.clickDone();

    // Step 23: Click Mark As Complete button
    await inspectionPageNew.clickMarkAsCompleteBtn();

    // Step 24: Click View as Admin
    await inspectionPageNew.clickViewAsAdminBtn();

    await newPage.waitForTimeout(2000);

    // // Step 25: Click Services tab (AL button)
    await inspectionPageNew.clickServicesTabBtn();

    // Step 26: Click Complete button
    await inspectionPageNew.clickServiceCompleteBtn();

    // Step 27: Assert Completed text appears
    await inspectionPageNew.verifyCompletedStatusTextVisible(expect);

    // Save test data to JSON
    const timestamp = Date.now();
    const testDataToSave = {
        existingCustomer: existingCustomerName,
        existingVehicle: existingVehicleName,
        inspectionType: 'A/C Inspection',
        serviceName: '0w20 Oil & Filter Service',
        technicianName: 'Ashar Autoleap',
        technicalNotes: technicalNotes,
        inspectionMode: 'Technician',
        inspectionStatus: 'Completed',
        serviceStatus: 'Completed',
        timestamp
    };
    jsonHelper.write('sa_61_inspection_validations_service_tab', testDataToSave);

    console.log(`Test SA_61 completed successfully - Customer: ${existingCustomerName}, Vehicle: ${existingVehicleName}`);
});

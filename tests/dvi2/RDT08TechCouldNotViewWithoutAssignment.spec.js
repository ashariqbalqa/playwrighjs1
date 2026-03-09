const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { DashboardPage } = require('../../pages/DashboardPage');
const { CatalogPage } = require('../../pages/CatalogPage');
const { InspectionPage } = require('../../pages/ro/InspectionPage');
const { ROPage } = require('../../pages/ro/ROPage');
const { VehiclePage } = require('../../pages/vehicles/VehiclePage');
const JSONHelper = require('../../utilities/jsonHelper');
const { ToastUtils } = require('../../utilities/toastUtils');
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

test('RDT_08 - Tech Could Not View Without Assignment @RDTP', async ({ page, context }) => {
    test.setTimeout(120000); // 3 minutes timeout

    // Step 1: Create new RO
    const newPage = await ROPage.createNewROAndGetPage(page, context, expect);
    const roPageNew = new ROPage(newPage);
    const vehiclePage = new VehiclePage(newPage);
    const inspectionPageNew = new InspectionPage(newPage);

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

    // Step 9: DO NOT assign a technician - this is the key difference
    // The inspection is created but no technician is assigned

    // Step 10: Click Inspection Ellipsis Dropdown (3 dots)
    await inspectionPageNew.clickinspectionEllipsisDropdownWithhoutTech();

    // Step 11: Try to click View as Technician option
    await inspectionPageNew.clickviewAsTechnicianOptionTechNotAssigned();

    // Step 12: Verify that technician view is NOT accessible without assignment
    // This could manifest as:
    // - An error message appears
    // - The view as technician button is disabled
    // - A validation message is shown
    // - The technician app doesn't open

    await ToastUtils.verifyToast(newPage, expect, "Alert", "You are not assigned to any service in the RO", 10);

    // Save test data to JSON
    const timestamp = Date.now();
    const testDataToSave = {
        roNumber: customerData.roNumber,
        customerName: customerData.customerName,
        customerEmail: customerData.customerEmail,
        customerPhone: customerData.customerPhone,
        inspectionType: 'A/C Inspection',
        serviceName: '0w20 Oil & Filter Service',
        technicianAssigned: false,
        viewAsTechnicianAttempted: true,
        expectedBehavior: 'Technician view should be blocked without assignment',
        timestamp
    };
    jsonHelper.write('rdt_08_tech_view_without_assignment', testDataToSave);

    console.log(`Test RDT_08 completed for RO: ${customerData.roNumber}`);
    console.log('Verified: Technician cannot view inspection without being assigned');
});

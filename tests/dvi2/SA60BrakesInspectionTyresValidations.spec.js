const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { DashboardPage } = require('../../pages/DashboardPage');
const { CatalogPage } = require('../../pages/CatalogPage');
const { InspectionPage } = require('../../pages/ro/InspectionPage');
const { ROPage } = require('../../pages/ro/ROPage');
const { VehiclePage } = require('../../pages/vehicles/VehiclePage');
const { uploadMultipleImagesSilentByIndex } = require('../../utilities/uploadMultipleImagesByIndex');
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

test('SA_60 - Brakes Inspection Tyres Validations @RDTP', async ({ page, context }) => {
    const newPage = await ROPage.createNewROAndGetPage(page, context, expect);
    const roPageNew = new ROPage(newPage);
    const vehiclePage = new VehiclePage(newPage);
    const inspectionPageNew = new InspectionPage(newPage);

    const technicalNotes = "Automation-Notes Adding";

    // Step 1: Add New Customer with unique details
    await roPageNew.clickAddNewCustomer();
    const customerData = await roPageNew.addNewCustomerWithUniqueDetails();

    // Step 2: Add New Vehicle with unique details
    await vehiclePage.addNewVehicleWithUniqueDetails();

    // Step 3: Click Inspections Tab
    await inspectionPageNew.clickInspectionsTab();

    // Step 4: Click Add Inspection
    await inspectionPageNew.clickAddInspection();

    // Step 5: Click Brakes Inspection chevron to expand
    await inspectionPageNew.clickBrakesInspectionChevron();

    // Step 6: Click Brakes Automated Brakes Checkbox
    await inspectionPageNew.clickBrakesAutomatedCheckbox();

    // Step 7: Click inspection checklist Done button
    await inspectionPageNew.clickInspectionChecklistDone();

    // Step 8: Assert Brakes Inspection is visible
    await expect(inspectionPageNew.brakesInspectionName).toBeVisible({ timeout: 10000 });

    // Step 9: Click View Inspection button
    await inspectionPageNew.clickViewInspectionBtn();

    // Step 10: Upload images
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

    // Step 11: Set technical notes
    await inspectionPageNew.setTechnicalNotes(technicalNotes);

    // Step 12: Click Passenger Tyre Cross button
    await inspectionPageNew.clickPassengerTyreCross();

    // Step 13: Click Tyre Pressure Low button
    await inspectionPageNew.clickTyrePressureLowBtn();

    // Step 14: Click Tyre Conditions 3/32\" button
    await inspectionPageNew.clickTyreConditions332Btn();

    // Step 15: Set Tyre Pressure to "10"
    await inspectionPageNew.setTyrePressure("10");

    // Step 16: Click Back button to return to Vehicle Overview
    await inspectionPageNew.clickVehicleOverviewBackBtn();

    // Step 17: Assert the added conditions are displayed
    await expect(inspectionPageNew.tenPsiTag).toBeVisible({ timeout: 10000 });
    await expect(inspectionPageNew.tread332Tag).toBeVisible({ timeout: 10000 });
    await expect(inspectionPageNew.tirePressureLowTag).toBeVisible({ timeout: 10000 });

    // Step 18: Click Mark As Complete button
    await inspectionPageNew.clickMarkAsCompleteBtn();

    // Step 19: Assert Brakes Inspection name is displayed
    await expect(inspectionPageNew.brakesInspectionName).toHaveText("Brakes Inspection");

    // Step 20: Assert Completed status tag is displayed
    await expect(inspectionPageNew.completedStatusTag).toHaveText("Completed");

    // Save test data to JSON
    const timestamp = Date.now();
    const testDataToSave = {
        roNumber: customerData.roNumber,
        customerName: customerData.customerName,
        customerEmail: customerData.customerEmail,
        customerPhone: customerData.customerPhone,
        inspectionType: 'Brakes Inspection',
        serviceName: 'Automated Brakes',
        technicalNotes: technicalNotes,
        inspectionStatus: 'Completed',
        tyrePressure: '10 PSI',
        tyreCondition: '3/32"',
        tyreStatus: 'Pressure Low',
        imagesUploaded: 4,
        timestamp
    };
    jsonHelper.write('sa_60_brakes_inspection_tyres', testDataToSave);

    console.log(`Test SA_60 completed successfully for RO: ${customerData.roNumber}`);
});

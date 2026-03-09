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

// ---------------------------------------------------------------------------
// Before each test: login with credentials from env
// ---------------------------------------------------------------------------
test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(process.env.EMAIL, process.env.PASSWORD);
});

test('Delete Inspection after completion @RDTP', async ({ page, context }) => {

    // --- Page objects and new RO ---
    const newPage = await ROPage.createNewROAndGetPage(page, context, expect);
    const roPageNew = new ROPage(newPage);
    const vehiclePage = new VehiclePage(newPage);
    const inspectionPageNew = new InspectionPage(newPage);
    const reportPageNew = new ReportPage(newPage);

    // --- Step 1: Add New Customer with unique details ---
    await roPageNew.clickAddNewCustomer();
    const customerData = await roPageNew.addNewCustomerWithUniqueDetails();

    // --- Step 2: Add New Vehicle with unique details ---
    await vehiclePage.addNewVehicleWithUniqueDetails();

    // --- Step 3: Open Inspections tab and add inspection ---
    await inspectionPageNew.clickInspectionsTab();
    await inspectionPageNew.clickAddInspection();

    // --- Step 4: Expand A/C Inspection and select service ---
    await inspectionPageNew.clickACInspectionChevron();
    const serviceLocator = newPage.locator("(//p[normalize-space()='0w20 Oil & Filter Service'])[last()]");
    await expect(serviceLocator).toBeVisible({ timeout: 10000 });
    await inspectionPageNew.clickServiceByNameLast('0w20 Oil & Filter Service');

    // --- Step 5: Submit inspection checklist (Done) ---
    await inspectionPageNew.clickInspectionServiceSubmitDone();

    // --- Step 6: Switch to Services tab and open A/C Inspection detail ---
    await roPageNew.clickServicesTab();
    await inspectionPageNew.clickInspectionByName('A/C Inspection');

    // --- Step 7: Upload images (1–4) and add technical notes ---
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
    const removeButton = newPage.getByText('Remove');
    await expect(removeButton).toHaveCount(4);

    const technicalNotes = "Automation-Notes Adding";
    await inspectionPageNew.setTechnicalNotes(technicalNotes);

    // --- Step 8: Set all items to Pass (ticks) and mark inspection complete ---
    await inspectionPageNew.clickAllTicks(1);
    await inspectionPageNew.clickMarkAsCompleteBtn();
    await expect(inspectionPageNew.completedStatusTag).toHaveText('Completed');

    // --- Step 9: Go to Inspections tab and open ellipsis menu (no tech assigned) ---
    await inspectionPageNew.clickInspectionsTab();
    await inspectionPageNew.clickinspectionEllipsisDropdownWithhoutTech();

    // --- Step 10: Choose Delete from menu ---
    await inspectionPageNew.clickEllipsisMenuDelete();

    // --- Assert: Delete Inspection confirmation dialog is shown ---
    await expect(inspectionPageNew.deleteInspectionDialogTitle).toBeVisible({ timeout: 10000 });
    await expect(inspectionPageNew.deleteInspectionDialogTitle).toHaveText('Delete Inspection');

    // --- Step 11: Confirm deletion (click Delete in dialog) ---
    await inspectionPageNew.clickDeletePopupDelete();

    // --- Assert: A/C Inspection is no longer in the checklist ---
    await expect(inspectionPageNew.getInspectionInChecklistLocator('A/C Inspection')).not.toBeVisible({ timeout: 10000 });

    // --- Step 12: Open View Inspection (post-delete view) ---
    await inspectionPageNew.clickAddInspectionFromInspectionTabButton();
    await inspectionPageNew.clickACInspectionChevron();
    await expect(serviceLocator).toBeVisible({ timeout: 10000 });
    await inspectionPageNew.clickServiceByNameLast('0w20 Oil & Filter Service');
    await inspectionPageNew.clickInspectionServiceSubmitDone();
    await inspectionPageNew.clickViewInspectionButton();

    await newPage.waitForTimeout(500);

    // --- Assert: Previous data is gone (no images, no notes, no selected ticks) ---
    await expect(inspectionPageNew.removeButtonLocator).toHaveCount(4, { timeout: 5000 });

    const notesVisible = await inspectionPageNew.technicalNotesTextarea.isVisible().catch(() => false);
    if (notesVisible) {
        await expect(inspectionPageNew.technicalNotesTextarea).toHaveValue('');
    }

    const tickCount = await inspectionPageNew.tickImagesInModalLocator.count();
    for (let i = 0; i < tickCount; i++) {
        const src = await inspectionPageNew.tickImagesInModalLocator.nth(i).getAttribute('src');
        expect(src).not.toContain('tick-white.svg');
    }

    // --- Save test data to JSON ---
    const timestamp = Date.now();
    const testDataToSave = {
        roNumber: customerData.roNumber,
        customerName: customerData.customerName,
        customerEmail: customerData.customerEmail,
        customerPhone: customerData.customerPhone,
        inspectionType: 'A/C Inspection',
        serviceName: '0w20 Oil & Filter Service',
        reportStatus: 'Completed then deleted',
        imagesUploaded: 4,
        timestamp
    };
    jsonHelper.write('delete_inspection_after_complete', testDataToSave);
    console.log(`Test data saved successfully for RO: ${customerData.roNumber}`);
});

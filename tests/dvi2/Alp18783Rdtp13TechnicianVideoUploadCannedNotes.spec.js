const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { DashboardPage } = require('../../pages/DashboardPage');
const { CatalogPage } = require('../../pages/CatalogPage');
const { InspectionPage } = require('../../pages/ro/InspectionPage');
const { ReportPage } = require('../../pages/ReportPage');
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

test('RDTP-13 - Start Inspection As Technician Upload Video Add Canned Notes @RDTP', async ({ page, context }) => {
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

    await page.waitForTimeout(500);
    // Step 18: Click Start Unauthorized Service Confirm button (twice with delays)
    await inspectionPageNew.clickStartUnauthorizedServiceConfirm();

    // Step 18a: Click Inspection Start button
    //await inspectionPageNew.clickInspectionStart();

    // Step 19: Set technician notes
    const technicianNotes = "Automation-Notes Adding For AC Inspection Start Test";
    await inspectionPageNew.setTechnicianNotesTextarea(technicianNotes);
    // await inspectionPageNew.addTechnicianCannedNotes();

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

    // Step 21: Click all ticks but fail last
    await inspectionPageNew.clickAllTicksButFailLast(10);

    // Step 22: Click Low Refrigerant Level
    await inspectionPageNew.clickLowRefrigerantLevel();

    // Step 23: Click Refrigerant Leak Detected
    await inspectionPageNew.clickRefrigerantLeakDetected();

    // Set psi inputs to 10 and 15 (inp-btn-wrapper inputs)
    await inspectionPageNew.setRefrigerantPsiValues('10', '15');

    // Step 24: Set notes in textarea
    //await inspectionPageNew.setNotesTextarea(technicalNotes);
    await inspectionPageNew.addTechnicianCannedNotes();

    // In your test file (e.g., RDTP-13-Technician-Video-Upload-Canned-Notes.spec.js)
    const basePathVideo = path.join(process.cwd(), 'test-data', 'dvi');

    // Upload the video-01.mp4 file
    await inspectionPageNew.uploadFailedInspectionVideo('video-01', basePathVideo);

    // Validate video thumbnail is visible (thumbnail with video and attachment count "1")
    const videoThumbnail = newPage.locator(
        'div.thumbnail:has(video):has(span.attachment-count:text("1"))'
    );
    await expect(videoThumbnail).toBeVisible();

    // Or with custom extension
    //await inspectionPageNew.uploadFailedInspectionVideo('video-01', basePathVideo, 'mp4');



    // // Step 26: Click Tech Image Upload Done button
    // await inspectionPageNew.clickTechImageUploadDoneBtn();

    // await page.waitForTimeout(500);

    // Step 27: Click Done button
    await inspectionPageNew.clickDone();

    // Validate entered values and conditions are showing (10 psi, 15 psi, Low Refrigerant Level, Refrigerant Leak Detected)
    await expect(newPage.getByText('10 psi')).toBeVisible();
    await expect(newPage.getByText('15 psi')).toBeVisible();
    await expect(newPage.getByText('Low Refrigerant Level')).toBeVisible();
    await expect(newPage.getByText('Refrigerant Leak Detected')).toBeVisible();

    // Validate count-badge is 1 (gallery/attachment action)
    const countBadge = newPage.locator('div.action:has(img[src*="gallery"]) div.count-badge');
    await expect(countBadge).toHaveText('1');

    await inspectionPageNew.clicktechInspectionCloseButton();
    await inspectionPageNew.clickViewAsAdminBtn();
    
    // Step 1: Click on A/C Inspection
    await inspectionPageNew.clickInspectionByName('A/C Inspection');

    // Step 2: Click on gallery icon with count badge
    await inspectionPageNew.clickGalleryIconWithBadge();

    // Step 3: Click on attachment count (video thumbnail)
    await inspectionPageNew.clickAttachmentCount();

    // Step 4: Validate video source contains mp4
    await inspectionPageNew.verifyVideoSourceContainsMp4(expect);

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
        imagesUploaded: 4,
        failedInspectionImages: 1,
        timestamp
    };
    jsonHelper.write('Technician Upload Video Upload and Canned Notes', testDataToSave);

    console.log(`Test RDTP-13 Technician Upload Video: ${customerData.roNumber}`);
});

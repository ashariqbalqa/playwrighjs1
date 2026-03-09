/**
 * SmokeGlobalSearchExtend Test Suite
 * Migrated from: C:\AutomationProjectsAL\AlpAutomation\testNG-XML-Files\Smoke\SmokeGlobalSearchExtend.xml
 * Java Test Class: C:\AutomationProjectsAL\AlpAutomation\src\test\java\testclasses\TestGlobalSearchExtend.java
 * 
 * Test Sequence (from XML):
 * 1. Launch_Browser
 * 2. Login_With_User (naqeebpdq90_regression_o@gmail.com)
 * 3. Create_Regular_Customer
 * 4. Create_Vehicle_From_Customer_Modal
 * 5. Create_RO_From_Customer_Modal
 * 6. Add_Service_Into_RO
 * 7. Authorize_RO
 * 8. Convert_Estimate_To_Invoice
 * 9. Save_RO_And_Invoice_Numbers
 * 10. Browser_Refresh
 * 11. Payment_And_Finalization
 * 12. Move_To_First_Tab
 * 13. Verify_EstimateNumber_Is_Searchable_In_Global_Search
 * 14. Verify_InvoiceNumber_Is_Searchable_In_Global_Search
 * 15. Close_1st_RO
 * 16. Browser_Refresh_Again
 * 17. Create_2nd_Regular_Customer
 * 18. Create_2nd_Vehicle_From_Customer_Modal
 * 19. Create_2nd_RO_From_Customer_Modal
 * 20. Save_2nd_RO_Number
 * 21. Make_RO_Archive
 * 22. Verify_EstimateNumber2_Is_NotSearchable_For_ArchivedRO_In_Global_Search
 * 23. Quit_Driver (handled by Playwright automatically)
 */

const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { BasePage } = require('../../pages/common/BasePage');
const { ScreenRO } = require('../../pages/ro/ScreenRO');
const DataGenerator = require('../../utilities/DataGenerator');
require('dotenv').config({ path: `.env.${process.env.ENV || 'prod2'}` });

// ==================== TEST DATA GENERATION ====================
// Using DataGenerator for parameterized test data

const dataGen1 = DataGenerator.create();
const customer1Data = dataGen1.getCustomerDataForMethod('regular');
const vehicle1Data = dataGen1.getVehicleData();

const dataGen2 = DataGenerator.create();
const customer2Data = dataGen2.getCustomerDataForMethod('regular');
const vehicle2Data = dataGen2.getVehicleData();

// Generate test data
const testData = {
    // First customer and vehicle
    customer1: customer1Data,
    vehicle1: vehicle1Data,
    
    // Second customer and vehicle
    customer2: customer2Data,
    vehicle2: vehicle2Data,
    
    // RO and Invoice Numbers (populated during test execution)
    estimateNumber: '',
    invoiceNumber: '',
    estimateNumber2: ''
};

console.log('Generated Test Data:', JSON.stringify(testData, null, 2));

// ==================== TEST SUITE ====================

// Single test with multiple steps - ensures browser stays open even if a step fails
// Each step is isolated with try-catch to continue execution on failures
// The browser session persists throughout all steps

test.describe('SmokeGlobalSearchExtend - Extended Global Search Tests', () => {
    test('Complete RO Workflow with Global Search Tests', async ({ browser }, testInfo) => {
        test.setTimeout(600000); // 10 minutes for entire workflow
        
        let page;
        let context;
        let loginPage;
        let basePage;
        let screenRO;
        let roPage; // To track RO tab
        const errors = []; // Track errors without stopping execution

        try {
            // ==================== SETUP: Launch Browser and Login ====================
            await test.step('Setup - Launch Browser and Login', async () => {
                context = await browser.newContext();
                page = await context.newPage();
                loginPage = new LoginPage(page);
                basePage = new BasePage(page);
                screenRO = new ScreenRO(page);

                console.log('\n========== LAUNCHING BROWSER ==========');
                await loginPage.goto();
                await page.waitForLoadState('domcontentloaded');
                await page.waitForTimeout(3000);
                console.log('✓ Browser launched successfully');
                console.log('✓ Navigated to:', process.env.BASE_URL);
                
                console.log('\n========== LOGIN WITH USER ==========');
                await loginPage.login('naqeebpdq90_regression_o@gmail.com', 'AutomationAlUser@123');
                await page.waitForLoadState('domcontentloaded');
                await page.waitForTimeout(5000);
                console.log('✓ Logged in as: naqeebpdq90_regression_o@gmail.com\n');
            });

            // ==================== STEP 1: Create Regular Customer ====================
            await test.step('01 - Create_Regular_Customer', async () => {
                try {
                    console.log('\n===== STEP: Create_Regular_Customer =====');
                    await basePage.CreateCustomerFromAddButtonGlobal('regular', testData.customer1);
                    console.log('✓ Regular Customer Created Successfully\n');
                } catch (error) {
                    errors.push({ step: '01 - Create_Regular_Customer', error: error.message });
                    console.error('✗ FAILED: Create_Regular_Customer -', error.message);
                }
            });

            // ==================== STEP 2: Create Vehicle ====================
            await test.step('02 - Create_Vehicle_From_Customer_Modal', async () => {
                try {
                    console.log('\n===== STEP: Create_Vehicle_From_Customer_Modal =====');
                    await basePage.CreateNewVehicleFromCustomerModal(
                        testData.vehicle1.displayName,
                        testData.vehicle1.year,
                        testData.vehicle1.make,
                        testData.vehicle1.model,
                        testData.vehicle1.vin,
                        testData.vehicle1.licensePlate
                    );
                    console.log('✓ Vehicle Created Successfully\n');
                } catch (error) {
                    errors.push({ step: '02 - Create_Vehicle_From_Customer_Modal', error: error.message });
                    console.error('✗ FAILED: Create_Vehicle_From_Customer_Modal -', error.message);
                }
            });

            // ==================== STEP 3: Create RO ====================
            await test.step('03 - Create_RO_From_Customer_Modal', async () => {
                try {
                    console.log('\n===== STEP: Create_RO_From_Customer_Modal =====');
                    const pagesBefore = context.pages().length;
                    await basePage.CreateROFromNewCustomerModal();
                    await page.waitForTimeout(5000);
                    await context.waitForEvent('page', { timeout: 10000 }).catch(() => {});
                    await page.waitForTimeout(2000);
                    
                    const pages = context.pages();
                    if (pages.length > pagesBefore) {
                        roPage = pages[pages.length - 1];
                        basePage = new BasePage(roPage);
                        screenRO = new ScreenRO(roPage);
                        console.log('✓ Switched to RO page');
                    }
                    console.log('✓ RO Created Successfully\n');
                } catch (error) {
                    errors.push({ step: '03 - Create_RO_From_Customer_Modal', error: error.message });
                    console.error('✗ FAILED: Create_RO_From_Customer_Modal -', error.message);
                }
            });

            // ==================== STEP 4: Add Service ====================
            await test.step('04 - Add_Service_Into_RO', async () => {
                try {
                    console.log('\n===== STEP: Add_Service_Into_RO =====');
                    await basePage.addCannedService('QA001TestCannedService', 1);
                    console.log('✓ Service Added Successfully\n');
                } catch (error) {
                    errors.push({ step: '04 - Add_Service_Into_RO', error: error.message });
                    console.error('✗ FAILED: Add_Service_Into_RO -', error.message);
                }
            });

            // ==================== STEP 5: Authorize RO ====================
            await test.step('05 - Authorize_RO', async () => {
                try {
                    console.log('\n===== STEP: Authorize_RO =====');
                    await basePage.authorizeAllServicesRO();
                    console.log('✓ RO Authorized Successfully\n');
                } catch (error) {
                    errors.push({ step: '05 - Authorize_RO', error: error.message });
                    console.error('✗ FAILED: Authorize_RO -', error.message);
                }
            });

            // ==================== STEP 6: Convert Estimate To Invoice ====================
            await test.step('06 - Convert_Estimate_To_Invoice', async () => {
                try {
                    console.log('\n===== STEP: Convert_Estimate_To_Invoice =====');
                    
                    // Inline conversion from TestNG (not using BasePage method)
                    // Click Invoice toggle button
                    await screenRO.invoiceToggleButton.click();
                    await page.waitForTimeout(3000);
                    console.log('✓ Clicked Invoice Button');
                    
                    // Wait for and click Assign Sales Codes button
                    await screenRO.assignSalesCodesButton.waitFor({ state: 'visible', timeout: 60000 });
                    await page.waitForTimeout(2000);
                    await screenRO.assignSalesCodesButton.click();
                    console.log('✓ Clicked Assign Sales Codes Button');
                    
                    // Wait for and click First Sales Code Detail button
                    await screenRO.firstSalesCodeButton.waitFor({ state: 'visible', timeout: 60000 });
                    await page.waitForTimeout(2000);
                    await screenRO.firstSalesCodeButton.click();
                    console.log('✓ Clicked First Sales Code Detail Button');
                    
                    // Click modal Invoice button
                    await page.waitForTimeout(2000);
                    await screenRO.modalInvoiceButton.click();
                    console.log('✓ Clicked Modal Invoice Button');
                    
                    // Try to cancel send invoice
                    try {
                        await screenRO.cancelSkipSendButton.waitFor({ state: 'visible', timeout: 60000 });
                        await screenRO.cancelSkipSendButton.click();
                        console.log('✓ Cancelled Send Invoice');
                    } catch (e) {
                        console.log('No Send Invoice modal or error:', e.message);
                    }
                    
                    console.log('✓ Converted to Invoice Successfully\n');
                } catch (error) {
                    errors.push({ step: '06 - Convert_Estimate_To_Invoice', error: error.message });
                    console.error('✗ FAILED: Convert_Estimate_To_Invoice -', error.message);
                }
            });

            // ==================== STEP 7: Save RO and Invoice Numbers ====================
            await test.step('07 - Save_RO_And_Invoice_Numbers', async () => {
                try {
                    console.log('\n===== STEP: Save_RO_And_Invoice_Numbers =====');
                    testData.estimateNumber = await screenRO.getRO_OrderNumber();
                    console.log('✓ Saved Estimate Number:', testData.estimateNumber);
                    testData.invoiceNumber = await screenRO.getRO_InvoiceNumber();
                    console.log('✓ Saved Invoice Number:', testData.invoiceNumber);
                    console.log('✓ RO and Invoice Numbers Saved\n');
                } catch (error) {
                    errors.push({ step: '07 - Save_RO_And_Invoice_Numbers', error: error.message });
                    console.error('✗ FAILED: Save_RO_And_Invoice_Numbers -', error.message);
                }
            });

            // ==================== STEP 8: Browser Refresh ====================
            await test.step('08 - Browser_Refresh', async () => {
                try {
                    console.log('\n===== STEP: Browser_Refresh =====');
                    await roPage.reload();
                    await roPage.waitForLoadState('domcontentloaded');
                    await roPage.waitForTimeout(3000);
                    console.log('✓ Page Refreshed Successfully\n');
                } catch (error) {
                    errors.push({ step: '08 - Browser_Refresh', error: error.message });
                    console.error('✗ FAILED: Browser_Refresh -', error.message);
                }
            });

            // ==================== STEP 9: Payment and Finalization ====================
            await test.step('09 - Payment_And_Finalization', async () => {
                try {
                    console.log('\n===== STEP: Payment_And_Finalization =====');
                    await basePage.paymentAndFinalization();
                    console.log('✓ Payment and Finalization Completed\n');
                } catch (error) {
                    errors.push({ step: '09 - Payment_And_Finalization', error: error.message });
                    console.error('✗ FAILED: Payment_And_Finalization -', error.message);
                }
            });

            // ==================== STEP 10: Move To First Tab ====================
            await test.step('10 - Move_To_First_Tab', async () => {
                try {
                    console.log('\n===== STEP: Move_To_First_Tab =====');
                    const pages = context.pages();
                    page = pages[0];
                    await page.bringToFront();
                    basePage = new BasePage(page);
                    console.log('✓ Switched to First Tab\n');
                } catch (error) {
                    errors.push({ step: '10 - Move_To_First_Tab', error: error.message });
                    console.error('✗ FAILED: Move_To_First_Tab -', error.message);
                }
            });

            // ==================== STEP 11: Verify EstimateNumber Searchable ====================
            await test.step('11 - Verify_EstimateNumber_Is_Searchable', async () => {
                try {
                    console.log('\n===== STEP: Verify_EstimateNumber_Is_Searchable =====');
                    await basePage.performGlobalSearch(testData.estimateNumber);
                    console.log('✓ EstimateNumber Search Verified\n');
                } catch (error) {
                    errors.push({ step: '11 - Verify_EstimateNumber_Is_Searchable', error: error.message });
                    console.error('✗ FAILED: Verify_EstimateNumber_Is_Searchable -', error.message);
                }
            });

            // ==================== STEP 12: Verify InvoiceNumber Searchable ====================
            await test.step('12 - Verify_InvoiceNumber_Is_Searchable', async () => {
                try {
                    console.log('\n===== STEP: Verify_InvoiceNumber_Is_Searchable =====');
                    await basePage.performGlobalSearch(testData.invoiceNumber);
                    console.log('✓ InvoiceNumber Search Verified\n');
                } catch (error) {
                    errors.push({ step: '12 - Verify_InvoiceNumber_Is_Searchable', error: error.message });
                    console.error('✗ FAILED: Verify_InvoiceNumber_Is_Searchable -', error.message);
                }
            });

            // ==================== STEP 13: Close 1st RO ====================
            await test.step('13 - Close_1st_RO', async () => {
                try {
                    console.log('\n===== STEP: Close_1st_RO =====');
                    if (roPage && !roPage.isClosed()) {
                        await roPage.close();
                        console.log('✓ RO Tab Closed');
                    }
                    console.log('✓ 1st RO Closed\n');
                } catch (error) {
                    errors.push({ step: '13 - Close_1st_RO', error: error.message });
                    console.error('✗ FAILED: Close_1st_RO -', error.message);
                }
            });

            // ==================== STEP 14: Browser Refresh Again ====================
            await test.step('14 - Browser_Refresh_Again', async () => {
                try {
                    console.log('\n===== STEP: Browser_Refresh_Again =====');
                    await page.reload();
                    await page.waitForLoadState('domcontentloaded');
                    await page.waitForTimeout(3000);
                    console.log('✓ Page Refreshed Again\n');
                } catch (error) {
                    errors.push({ step: '14 - Browser_Refresh_Again', error: error.message });
                    console.error('✗ FAILED: Browser_Refresh_Again -', error.message);
                }
            });

            // ==================== STEP 15: Create 2nd Regular Customer ====================
            await test.step('15 - Create_2nd_Regular_Customer', async () => {
                try {
                    console.log('\n===== STEP: Create_2nd_Regular_Customer =====');
                    await basePage.CreateCustomerFromAddButtonGlobal('regular', testData.customer2);
                    console.log('✓ 2nd Regular Customer Created Successfully\n');
                } catch (error) {
                    errors.push({ step: '15 - Create_2nd_Regular_Customer', error: error.message });
                    console.error('✗ FAILED: Create_2nd_Regular_Customer -', error.message);
                }
            });

            // ==================== STEP 16: Create 2nd Vehicle ====================
            await test.step('16 - Create_2nd_Vehicle_From_Customer_Modal', async () => {
                try {
                    console.log('\n===== STEP: Create_2nd_Vehicle_From_Customer_Modal =====');
                    await basePage.CreateNewVehicleFromCustomerModal(
                        testData.vehicle2.displayName,
                        testData.vehicle2.year,
                        testData.vehicle2.make,
                        testData.vehicle2.model,
                        testData.vehicle2.vin,
                        testData.vehicle2.licensePlate
                    );
                    console.log('✓ 2nd Vehicle Created Successfully\n');
                } catch (error) {
                    errors.push({ step: '16 - Create_2nd_Vehicle_From_Customer_Modal', error: error.message });
                    console.error('✗ FAILED: Create_2nd_Vehicle_From_Customer_Modal -', error.message);
                }
            });

            // ==================== STEP 17: Create 2nd RO ====================
            await test.step('17 - Create_2nd_RO_From_Customer_Modal', async () => {
                try {
                    console.log('\n===== STEP: Create_2nd_RO_From_Customer_Modal =====');
                    const pagesBefore = context.pages().length;
                    await basePage.CreateROFromNewCustomerModal();
                    await page.waitForTimeout(5000);
                    await context.waitForEvent('page', { timeout: 10000 }).catch(() => {});
                    await page.waitForTimeout(2000);
                    
                    const pages = context.pages();
                    if (pages.length > pagesBefore) {
                        roPage = pages[pages.length - 1];
                        basePage = new BasePage(roPage);
                        screenRO = new ScreenRO(roPage);
                        console.log('✓ Switched to 2nd RO page');
                    }
                    console.log('✓ 2nd RO Created Successfully\n');
                } catch (error) {
                    errors.push({ step: '17 - Create_2nd_RO_From_Customer_Modal', error: error.message });
                    console.error('✗ FAILED: Create_2nd_RO_From_Customer_Modal -', error.message);
                }
            });

            // ==================== STEP 18: Save 2nd RO Number ====================
            await test.step('18 - Save_2nd_RO_Number', async () => {
                try {
                    console.log('\n===== STEP: Save_2nd_RO_Number =====');
                    testData.estimateNumber2 = await screenRO.getRO_OrderNumber();
                    console.log('✓ Saved 2nd Estimate Number:', testData.estimateNumber2);
                    console.log('✓ 2nd RO Number Saved\n');
                } catch (error) {
                    errors.push({ step: '18 - Save_2nd_RO_Number', error: error.message });
                    console.error('✗ FAILED: Save_2nd_RO_Number -', error.message);
                }
            });

            // ==================== STEP 19: Make RO Archive ====================
            await test.step('19 - Make_RO_Archive', async () => {
                try {
                    console.log('\n===== STEP: Make_RO_Archive =====');
                    await basePage.archiveRO();
                    console.log('✓ RO Archived Successfully\n');
                } catch (error) {
                    errors.push({ step: '19 - Make_RO_Archive', error: error.message });
                    console.error('✗ FAILED: Make_RO_Archive -', error.message);
                }
            });

            // ==================== STEP 20: Verify Archived RO Not Searchable ====================
            await test.step('20 - Verify_Archived_RO_Not_Searchable', async () => {
                try {
                    console.log('\n===== STEP: Verify_Archived_RO_Not_Searchable =====');
                    const pages = context.pages();
                    page = pages[0];
                    await page.bringToFront();
                    basePage = new BasePage(page);
                    await basePage.performGlobalSearchNotFound(testData.estimateNumber2);
                    console.log('✓ Verified Archived RO Not Found in Search\n');
                } catch (error) {
                    errors.push({ step: '20 - Verify_Archived_RO_Not_Searchable', error: error.message });
                    console.error('✗ FAILED: Verify_Archived_RO_Not_Searchable -', error.message);
                }
            });

        } finally {
            // ==================== CLEANUP: Close Browser ====================
            await test.step('Cleanup - Close Browser', async () => {
                try {
                    console.log('\n========== QUIT DRIVER ==========');
                    if (context && !context._closed) {
                        await context.close();
                    }
                    console.log('✓ Browser closed successfully\n');
                } catch (e) {
                    console.log('Browser already closed or error closing:', e.message);
                }
            });

            // ==================== FINAL REPORT ====================
            if (errors.length > 0) {
                console.error('\n========== TEST FAILURES SUMMARY ==========');
                errors.forEach((err, index) => {
                    console.error(`${index + 1}. ${err.step}: ${err.error}`);
                });
                console.error('==========================================\n');
                throw new Error(`${errors.length} step(s) failed. See summary above.`);
            } else {
                console.log('\n========== ALL STEPS PASSED ==========\n');
            }
        }
    });
});

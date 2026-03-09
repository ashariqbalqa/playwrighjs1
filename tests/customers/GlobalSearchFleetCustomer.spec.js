/**
 * SmokeGlobalSearchFleet Test Suite
 * Migrated from: C:\AutomationProjectsAL\AlpAutomation\testNG-XML-Files\Smoke\SmokeGlobalSearchFleet.xml
 * Java Test Class: C:\AutomationProjectsAL\AlpAutomation\src\test\java\testclasses\TestGlobalSearchFleet.java
 * 
 * Test Sequence (from XML):
 * 1. Launch_Browser
 * 2. Login_With_User
 * 3. Create_Fleet_Customer
 * 4. Create_Vehicle_From_Customer_Modal
 * 5. Create_RO_From_Customer_Modal
 * 6. Convert_Estimate_To_Invoice
 * 7. Save_RO_And_Invoice_Numbers
 * 8. Move_To_First_Tab
 * 9-21. Verify Global Search tests
 * 22. Quit_Driver (handled by Playwright automatically)
 */

const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { BasePage } = require('../../pages/common/BasePage');
const { ScreenRO } = require('../../pages/ro/ScreenRO');
const DataGenerator = require('../../utilities/DataGenerator');
require('dotenv').config({ path: `.env.${process.env.ENV || 'prod2'}` });

// ==================== TEST DATA GENERATION ====================
// Using DataGenerator for parameterized test data

const dataGen = DataGenerator.create();
const customerData = dataGen.getCustomerDataForMethod('fleet');
const vehicleData = dataGen.getVehicleData();

// Global Test Data
const testData = {
    // Customer data (from DataGenerator)
    customer: customerData,
    
    // Vehicle data (from DataGenerator)
    vehicle: vehicleData,
    
    // RO and Invoice Numbers (will be set during test)
    estimateNumber: '',
    invoiceNumber: ''
};

console.log('Generated Test Data:', JSON.stringify(testData, null, 2));

// ==================== TEST SUITE ====================

// Single browser execution pattern: One test with multiple steps
// Each step wrapped in try-catch, execution continues even if a step fails
// Error summary reported at end

test.describe('SmokeGlobalSearchFleet - Fleet Customer and Global Search Tests', () => {
    let page;
    let context;
    let loginPage;
    let basePage;
    let screenRO;

    test('Complete Workflow - All Steps', async ({ browser }) => {
        test.setTimeout(600000); // 10 minutes for complete workflow
        const errors = [];

        try {
            // ==================== SETUP: Launch Browser and Login ====================
            console.log('\n========== LAUNCHING BROWSER ==========');
            context = await browser.newContext();
            page = await context.newPage();
            loginPage = new LoginPage(page);
            basePage = new BasePage(page);
            screenRO = new ScreenRO(page);

            await loginPage.goto();
            await page.waitForLoadState('domcontentloaded');
            await page.waitForTimeout(3000);
            console.log('✓ Browser launched successfully');
            console.log('✓ Navigated to:', process.env.BASE_URL);

            console.log('\n========== LOGIN WITH USER ==========');
            await loginPage.login(process.env.EMAIL, process.env.PASSWORD);
            await page.waitForLoadState('domcontentloaded');
            await page.waitForTimeout(5000);
            console.log('✓ Logged in as:', process.env.EMAIL);

            // ==================== STEP 01: Create Fleet Customer ====================
            await test.step('01 - Create_Fleet_Customer', async () => {
                try {
                    console.log('\n===== STEP: Create_Fleet_Customer =====');
                    await basePage.CreateCustomerFromAddButtonGlobal('fleet', testData.customer);
                    console.log('✓ Fleet Customer Created Successfully');
                } catch (error) {
                    errors.push({ step: '01 - Create_Fleet_Customer', error: error.message });
                    console.error('✗ FAILED: Create_Fleet_Customer -', error.message);
                }
            });

            // ==================== STEP 02: Create Vehicle From Customer Modal ====================
            await test.step('02 - Create_Vehicle_From_Customer_Modal', async () => {
                try {
                    console.log('\n===== STEP: Create_Vehicle_From_Customer_Modal =====');
                    await basePage.CreateNewVehicleFromCustomerModal(
                        testData.vehicle.displayName,
                        testData.vehicle.year,
                        testData.vehicle.make,
                        testData.vehicle.model,
                        testData.vehicle.vin,
                        testData.vehicle.licensePlate
                    );
                    console.log('✓ Vehicle Created Successfully');
                } catch (error) {
                    errors.push({ step: '02 - Create_Vehicle_From_Customer_Modal', error: error.message });
                    console.error('✗ FAILED: Create_Vehicle_From_Customer_Modal -', error.message);
                }
            });

            // ==================== STEP 03: Create RO From Customer Modal ====================
            await test.step('03 - Create_RO_From_Customer_Modal', async () => {
                try {
                    console.log('\n===== STEP: Create_RO_From_Customer_Modal =====');
                    await basePage.CreateROFromNewCustomerModal();
                    console.log('✓ RO Created Successfully');
                } catch (error) {
                    errors.push({ step: '03 - Create_RO_From_Customer_Modal', error: error.message });
                    console.error('✗ FAILED: Create_RO_From_Customer_Modal -', error.message);
                }
            });

            // ==================== STEP 04: Convert Estimate To Invoice ====================
            await test.step('04 - Convert_Estimate_To_Invoice', async () => {
                try {
                    console.log('\n===== STEP: Convert_Estimate_To_Invoice =====');
                    const currentPage = page.context().pages()[1];
                    await currentPage.waitForTimeout(3000);
                    
                    const screenROInstance = new ScreenRO(currentPage);
                    const basePageRO = new BasePage(currentPage);
                    
                    await basePageRO.convertEstimateToInvoice();
                    console.log('✓ Converted to Invoice');
                } catch (error) {
                    errors.push({ step: '04 - Convert_Estimate_To_Invoice', error: error.message });
                    console.error('✗ FAILED: Convert_Estimate_To_Invoice -', error.message);
                }
            });

            // ==================== STEP 05: Save RO and Invoice Numbers ====================
            await test.step('05 - Save_RO_And_Invoice_Numbers', async () => {
                try {
                    console.log('\n===== STEP: Save_RO_And_Invoice_Numbers =====');
                    const currentPage = page.context().pages()[1];
                    await currentPage.waitForTimeout(3000);
                    
                    const screenROInstance = new ScreenRO(currentPage);
                    
                    testData.estimateNumber = await screenROInstance.getRO_OrderNumber();
                    console.log('✓ RO/Estimate Number:', testData.estimateNumber);
                    
                    testData.invoiceNumber = await screenROInstance.getRO_InvoiceNumber();
                    console.log('✓ Invoice Number:', testData.invoiceNumber);
                } catch (error) {
                    errors.push({ step: '05 - Save_RO_And_Invoice_Numbers', error: error.message });
                    console.error('✗ FAILED: Save_RO_And_Invoice_Numbers -', error.message);
                }
            });

            // ==================== STEP 06: Move To First Tab ====================
            await test.step('06 - Move_To_First_Tab', async () => {
                try {
                    console.log('\n===== STEP: Move_To_First_Tab =====');
                    await basePage.switchToTab(0);
                    console.log('✓ Switched back to main tab');
                    await page.waitForTimeout(3000);
                } catch (error) {
                    errors.push({ step: '06 - Move_To_First_Tab', error: error.message });
                    console.error('✗ FAILED: Move_To_First_Tab -', error.message);
                }
            });

            // ==================== GLOBAL SEARCH VERIFICATION TESTS ====================

            await test.step('07 - Verify_FleetName_Is_Searchable_In_Global_Search', async () => {
                try {
                    console.log('\n===== STEP: Verify_FleetName_Is_Searchable_In_Global_Search =====');
                    await basePage.performGlobalSearch(testData.customer.fleetName);
                    console.log('✓ FleetName search successful');
                } catch (error) {
                    errors.push({ step: '07 - Verify_FleetName_Is_Searchable_In_Global_Search', error: error.message });
                    console.error('✗ FAILED: Verify_FleetName_Is_Searchable_In_Global_Search -', error.message);
                }
            });

            await test.step('08 - Verify_DisplayName_Is_Searchable_In_Global_Search', async () => {
                try {
                    console.log('\n===== STEP: Verify_DisplayName_Is_Searchable_In_Global_Search =====');
                    await basePage.performGlobalSearch(testData.customer.displayName);
                    console.log('✓ DisplayName search successful');
                } catch (error) {
                    errors.push({ step: '08 - Verify_DisplayName_Is_Searchable_In_Global_Search', error: error.message });
                    console.error('✗ FAILED: Verify_DisplayName_Is_Searchable_In_Global_Search -', error.message);
                }
            });

            await test.step('09 - Verify_EmailPrimary_Is_Searchable_In_Global_Search', async () => {
                try {
                    console.log('\n===== STEP: Verify_EmailPrimary_Is_Searchable_In_Global_Search =====');
                    await basePage.performGlobalSearch(testData.customer.emailPrimary);
                    console.log('✓ EmailPrimary search successful');
                } catch (error) {
                    errors.push({ step: '09 - Verify_EmailPrimary_Is_Searchable_In_Global_Search', error: error.message });
                    console.error('✗ FAILED: Verify_EmailPrimary_Is_Searchable_In_Global_Search -', error.message);
                }
            });

            await test.step('10 - Verify_EmailSecondary_Is_Searchable_In_Global_Search', async () => {
                try {
                    console.log('\n===== STEP: Verify_EmailSecondary_Is_Searchable_In_Global_Search =====');
                    await basePage.performGlobalSearch(testData.customer.emailSecondary);
                    console.log('✓ EmailSecondary search successful');
                } catch (error) {
                    errors.push({ step: '10 - Verify_EmailSecondary_Is_Searchable_In_Global_Search', error: error.message });
                    console.error('✗ FAILED: Verify_EmailSecondary_Is_Searchable_In_Global_Search -', error.message);
                }
            });

            await test.step('11 - Verify_PhonePrimary_Is_Searchable_In_Global_Search', async () => {
                try {
                    console.log('\n===== STEP: Verify_PhonePrimary_Is_Searchable_In_Global_Search =====');
                    const cleanPhone = testData.customer.phonePrimary.replace(/[^0-9]/g, '');
                    await basePage.performGlobalSearchPhone(cleanPhone, testData.customer.fleetName);
                    console.log('✓ PhonePrimary search successful');
                } catch (error) {
                    errors.push({ step: '11 - Verify_PhonePrimary_Is_Searchable_In_Global_Search', error: error.message });
                    console.error('✗ FAILED: Verify_PhonePrimary_Is_Searchable_In_Global_Search -', error.message);
                }
            });

            await test.step('12 - Verify_PhoneSecondary_Is_Searchable_In_Global_Search', async () => {
                try {
                    console.log('\n===== STEP: Verify_PhoneSecondary_Is_Searchable_In_Global_Search =====');
                    const cleanPhone = testData.customer.phoneSecondary.replace(/[^0-9]/g, '');
                    await basePage.performGlobalSearchPhone(cleanPhone, testData.customer.fleetName);
                    console.log('✓ PhoneSecondary search successful');
                } catch (error) {
                    errors.push({ step: '12 - Verify_PhoneSecondary_Is_Searchable_In_Global_Search', error: error.message });
                    console.error('✗ FAILED: Verify_PhoneSecondary_Is_Searchable_In_Global_Search -', error.message);
                }
            });

            await test.step('13 - Verify_VehicleDisplayName_Is_Searchable_In_Global_Search', async () => {
                try {
                    console.log('\n===== STEP: Verify_VehicleDisplayName_Is_Searchable_In_Global_Search =====');
                    await basePage.performGlobalSearch(testData.vehicle.displayName);
                    console.log('✓ VehicleDisplayName search successful');
                } catch (error) {
                    errors.push({ step: '13 - Verify_VehicleDisplayName_Is_Searchable_In_Global_Search', error: error.message });
                    console.error('✗ FAILED: Verify_VehicleDisplayName_Is_Searchable_In_Global_Search -', error.message);
                }
            });

            await test.step('14 - Verify_Make_Is_Searchable_In_Global_Search', async () => {
                try {
                    console.log('\n===== STEP: Verify_Make_Is_Searchable_In_Global_Search =====');
                    await basePage.performGlobalSearchMakeModel(testData.vehicle.make, testData.vehicle.displayName);
                    console.log('✓ Make search successful');
                } catch (error) {
                    errors.push({ step: '14 - Verify_Make_Is_Searchable_In_Global_Search', error: error.message });
                    console.error('✗ FAILED: Verify_Make_Is_Searchable_In_Global_Search -', error.message);
                }
            });

            await test.step('15 - Verify_Model_Is_Searchable_In_Global_Search', async () => {
                try {
                    console.log('\n===== STEP: Verify_Model_Is_Searchable_In_Global_Search =====');
                    await basePage.performGlobalSearchMakeModel(testData.vehicle.model, testData.vehicle.displayName);
                    console.log('✓ Model search successful');
                } catch (error) {
                    errors.push({ step: '15 - Verify_Model_Is_Searchable_In_Global_Search', error: error.message });
                    console.error('✗ FAILED: Verify_Model_Is_Searchable_In_Global_Search -', error.message);
                }
            });

            await test.step('16 - Verify_LicensePlate_Is_Searchable_In_Global_Search', async () => {
                try {
                    console.log('\n===== STEP: Verify_LicensePlate_Is_Searchable_In_Global_Search =====');
                    await basePage.performGlobalSearch(testData.vehicle.licensePlate);
                    console.log('✓ LicensePlate search successful');
                } catch (error) {
                    errors.push({ step: '16 - Verify_LicensePlate_Is_Searchable_In_Global_Search', error: error.message });
                    console.error('✗ FAILED: Verify_LicensePlate_Is_Searchable_In_Global_Search -', error.message);
                }
            });

            await test.step('17 - Verify_RandomVIN_Is_Searchable_In_Global_Search', async () => {
                try {
                    console.log('\n===== STEP: Verify_RandomVIN_Is_Searchable_In_Global_Search =====');
                    await basePage.performGlobalSearch(testData.vehicle.vin);
                    console.log('✓ RandomVIN search successful');
                } catch (error) {
                    errors.push({ step: '17 - Verify_RandomVIN_Is_Searchable_In_Global_Search', error: error.message });
                    console.error('✗ FAILED: Verify_RandomVIN_Is_Searchable_In_Global_Search -', error.message);
                }
            });

            await test.step('18 - Verify_EstimateNumber_Is_Searchable_In_Global_Search', async () => {
                try {
                    console.log('\n===== STEP: Verify_EstimateNumber_Is_Searchable_In_Global_Search =====');
                    await basePage.performGlobalSearch(testData.estimateNumber);
                    console.log('✓ EstimateNumber search successful');
                } catch (error) {
                    errors.push({ step: '18 - Verify_EstimateNumber_Is_Searchable_In_Global_Search', error: error.message });
                    console.error('✗ FAILED: Verify_EstimateNumber_Is_Searchable_In_Global_Search -', error.message);
                }
            });

            await test.step('19 - Verify_InvoiceNumber_Is_Searchable_In_Global_Search', async () => {
                try {
                    console.log('\n===== STEP: Verify_InvoiceNumber_Is_Searchable_In_Global_Search =====');
                    await basePage.performGlobalSearch(testData.invoiceNumber);
                    console.log('✓ InvoiceNumber search successful');
                } catch (error) {
                    errors.push({ step: '19 - Verify_InvoiceNumber_Is_Searchable_In_Global_Search', error: error.message });
                    console.error('✗ FAILED: Verify_InvoiceNumber_Is_Searchable_In_Global_Search -', error.message);
                }
            });

            // ==================== CLEANUP AND REPORTING ====================
            console.log('\n========== QUIT DRIVER ==========');
            await context.close();
            console.log('✓ Browser closed successfully\n');

            // Final error summary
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

        } catch (error) {
            // Unexpected error outside of test steps
            console.error('\n========== UNEXPECTED ERROR ==========');
            console.error('Error:', error.message);
            console.error('======================================\n');
            
            // Ensure browser cleanup
            try {
                if (context) await context.close();
            } catch (e) {
                console.log('Error closing context:', e.message);
            }
            
            throw error;
        }
    });
});

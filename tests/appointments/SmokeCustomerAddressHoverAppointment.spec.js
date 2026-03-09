/**
 * SmokeCustomerAddressHoverAppointment Test Suite
 * Migrated from: C:\AutomationProjectsAL\AlpAutomation\testNG-XML-Files\Smoke\SmokeCustomerAddressHoverAppointment.xml
 * Java Test Class: C:\AutomationProjectsAL\AlpAutomation\src\test\java\testclasses\TestCustomerAddressHoverAppointment.java
 * 
 * Test Sequence (from XML):
 * 1. GetLastName
 * 2. Launch_Browser
 * 3. Login_With_User
 * 4. Open_settings_From_Header
 * 5. Enabled_Customer_Address_Toggle_Button
 * 6. Open_Calendar
 * 7. Create_New_Customer
 * 8. Schedule_New_Appointment_From_New_Customer_Modal
 * 9. Verify_Created_Appointment_Appears_On_Grid
 * 10. Verify_Customer_Address_Appears_On_Appointment_When_Hover
 * 11. Open_settings_From_Header_Again
 * 12. Disable_Customer_Address_Toggle_Button
 * 13. Open_Calendar_Again
 * 14. Verify_Created_Appointment_Appears_On_Grid_Again
 * 15. Verify_Customer_Address_DoesNot_Appear_On_Appointment_When_Hover_After_Toggle_Is_OFF
 * 16. Quit_Driver
 */

const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { BasePage } = require('../../pages/common/BasePage');
const { CustomerPage } = require('../../pages/customers/CustomerPage');
const { ModalCustomer } = require('../../pages/customers/ModalCustomer');
const { ModalCustomerAddedSuccess } = require('../../pages/customers/ModalCustomerAddedSuccess');
const { ModalAppointment } = require('../../pages/appointments/ModalAppointment');
const { Menu_MainHeader } = require('../../pages/common/Menu_MainHeader');
const { Screen_Settings } = require('../../pages/settings/Screen_Settings');
const { Screen_Calendar } = require('../../pages/calendar/Screen_Calendar');
const DataGenerator = require('../../utilities/DataGenerator');
const JSONHelper = require('../../utilities/jsonHelper');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

// Shared state across all tests
const testData = {
    lastName: '',
    customerFirstName: 'FirstCustomer',
    phone: '1112223333',
    email: 'EmailFirst@test.com',
    address: 'Alabama Street 7 House 21 ',
    zipCode: '20003',
    expectedAddressWithState: 'Alabama Street 7 House 21 Washington District of Columbia 20003 USA'
};

const errors = [];

/**
 * Single test with multiple steps - ensures browser stays open even if a step fails
 * Each step is isolated with try-catch to continue execution on failures
 * The browser session persists throughout all steps
 */
test.describe('SmokeCustomerAddressHoverAppointment', () => {
    test('Complete Customer Address Toggle Workflow', async ({ browser }) => {
        test.setTimeout(600000); // 10 minutes for entire workflow
        
        let page;
        let context;
        let loginPage, basePage, customerPage, modalCustomer, modalCustomerSuccess, modalAppointment, menuMainHeader, screenSettings, screenCalendar, jsonHelper;

        try {
            // ==================== SETUP: Initialize Browser and Page Objects ====================
            await test.step('Setup - Initialize Browser and Page Objects', async () => {
                context = await browser.newContext();
                page = await context.newPage();
                page.setDefaultTimeout(600000);
                
                // Initialize page objects
                loginPage = new LoginPage(page);
                basePage = new BasePage(page);
                customerPage = new CustomerPage(page);
                modalCustomer = new ModalCustomer(page);
                modalCustomerSuccess = new ModalCustomerAddedSuccess(page);
                modalAppointment = new ModalAppointment(page);
                menuMainHeader = new Menu_MainHeader(page);
                screenSettings = new Screen_Settings(page);
                screenCalendar = new Screen_Calendar(page);
                jsonHelper = new JSONHelper('appointments/output/customer-address-hover-appointment.json');
                
                console.log('✓ Browser context and page objects initialized');
            });

            // ==================== TEST 1: GetLastName ====================
            await test.step('01 - GetLastName', async () => {
                try {
                    console.log('\n===== TEST: GetLastName =====');
                    // Generate unique last name using timestamp
                    const timestamp = Date.now();
                    testData.lastName = `${timestamp}`;
                    console.log(`✓ Generated LastName: ${testData.lastName}\n`);
                } catch (error) {
                    errors.push({ step: '01 - GetLastName', error: error.message });
                    console.error('✗ FAILED: GetLastName -', error.message);
                }
            });

            // ==================== TEST 2: Launch_Browser ====================
            await test.step('02 - Launch_Browser', async () => {
        try {
            console.log('\n===== TEST: Launch_Browser =====');
            await loginPage.goto();
            await page.waitForLoadState('domcontentloaded');
            console.log('✓ Browser launched successfully');
            console.log('✓ Navigated to:', process.env.BASE_URL, '\n');
        } catch (error) {
            errors.push({ step: '02 - Launch_Browser', error: error.message });
            console.error('✗ FAILED: Launch_Browser -', error.message);
        }
            });

            // ==================== TEST 3: Login_With_User ====================
            await test.step('03 - Login_With_User', async () => {
        try {
            console.log('\n===== TEST: Login_With_User =====');
            const uniqueUser = 'naqeebbilal@autoleap.com';
            const uniquePassword = 'AutomationAlUser@123';
            
            await loginPage.login(uniqueUser, uniquePassword);
            await page.waitForLoadState('domcontentloaded');
            await page.waitForTimeout(5000);
            console.log('✓ Logged in as:', uniqueUser);
            console.log('✓ USER LOGGED IN\n');
        } catch (error) {
            errors.push({ step: '03 - Login_With_User', error: error.message });
            console.error('✗ FAILED: Login_With_User -', error.message);
        }
            });

            // ==================== TEST 4: Open_settings_From_Header ====================
            await test.step('04 - Open_settings_From_Header', async () => {
        try {
            console.log('\n===== TEST: Open_settings_From_Header =====');
            
            // Click Settings button
            await menuMainHeader.Setting_Button().click();
            console.log('✓ Clicked Settings Button');
            
            // Wait for Customer Address Toggle to be visible
            await screenSettings.SettingsGeneralCustomerAddressToggleButton(30);
            console.log('✓ Settings page loaded\n');
        } catch (error) {
            errors.push({ step: '04 - Open_settings_From_Header', error: error.message });
            console.error('✗ FAILED: Open_settings_From_Header -', error.message);
        }
            });

            // ==================== TEST 5: Enabled_Customer_Address_Toggle_Button ====================
            await test.step('05 - Enabled_Customer_Address_Toggle_Button', async () => {
        try {
            console.log('\n===== TEST: Enabled_Customer_Address_Toggle_Button =====');
            
            // Check if toggle is already ON (check DOM presence)
            try {
                const toggleON = screenSettings.SettingsGeneralCustomerAddressToggleButtonStatusON(7);
                await toggleON.waitFor({ state: 'attached', timeout: 7000 });
                console.log('✓ Customer Address Toggle Button is Already Enabled');
            } catch (e) {
                console.log(e.message);
                console.log('✓ Customer Address Toggle Button is Disabled');
                console.log('✓ Enabling Customer Address Toggle Button......');
                
                // Click the toggle to enable it
                await screenSettings.SettingsGeneralCustomerAddressToggleButton(30).click();
                await page.waitForTimeout(2000);
                
                // Verify it's now ON
                const toggleONAfter = screenSettings.SettingsGeneralCustomerAddressToggleButtonStatusON(7);
                await toggleONAfter.waitFor({ state: 'attached', timeout: 7000 });
                
                // Click Save button
                await screenSettings.General_Settings_Save_button(4).click();
                console.log('✓ Clicked Save Button');
                
                // Click Confirm button
                await screenSettings.General_Settings_Save_Settings_Confirm_Button(6).click();
                console.log('✓ Clicked Confirm Button');
                
                await page.waitForTimeout(2000);
                console.log('✓ Customer Address Toggle Button is Successfully Enabled');
            }
            
            console.log('');
        } catch (error) {
            errors.push({ step: '05 - Enabled_Customer_Address_Toggle_Button', error: error.message });
            console.error('✗ FAILED: Enabled_Customer_Address_Toggle_Button -', error.message);
        }
            });

            // ==================== TEST 6: Open_Calendar ====================
            await test.step('06 - Open_Calendar', async () => {
        try {
            console.log('\n===== TEST: Open_Calendar =====');
            
            // Click Calendar link
            await menuMainHeader.Calender_link().click();
            console.log('✓ Clicked Calendar Link');
            
            // Wait for Calendar Grid to be visible
            await screenCalendar.Calender_Grid(20);
            console.log('✓ Calendar Grid is visible\n');
        } catch (error) {
            errors.push({ step: '06 - Open_Calendar', error: error.message });
            console.error('✗ FAILED: Open_Calendar -', error.message);
        }
            });

            // ==================== TEST 7: Create_New_Customer ====================
            await test.step('07 - Create_New_Customer', async () => {
        try {
            console.log('\n===== TEST: Create_New_Customer =====');
            
            const customerData = {
                firstName: testData.customerFirstName,
                lastName: testData.lastName,
                displayName: `${testData.customerFirstName} ${testData.lastName}`,
                phonePrimary: testData.phone,
                phoneLabel: 'Mobile',
                emailPrimary: testData.email,
                emailLabel: 'Work',
                address: testData.address,
                zipCode: testData.zipCode,
                includeAddress: true
            };
            
            // Use CreateRegularCustomerFromAddButtonWithCustomData_Global method from BasePage
            await basePage.CreateRegularCustomerFromAddButtonWithCustomData_Global(
                customerData.firstName,
                customerData.lastName,
                customerData.displayName,
                customerData.phonePrimary,
                customerData.phoneLabel,
                customerData.emailPrimary,
                customerData.emailLabel,
                customerData.address,
                customerData.zipCode,
                customerData.includeAddress
            );
            
            console.log('✓ Customer Created Successfully\n');
        } catch (error) {
            errors.push({ step: '07 - Create_New_Customer', error: error.message });
            console.error('✗ FAILED: Create_New_Customer -', error.message);
        }
            });

            // ==================== TEST 8: Schedule_New_Appointment_From_New_Customer_Modal ====================
            await test.step('08 - Schedule_New_Appointment_From_New_Customer_Modal', async () => {
        try {
            console.log('\n===== TEST: Schedule_New_Appointment_From_New_Customer_Modal =====');
            
            // Click Schedule Appointment button in the new customer confirmation modal
            await modalCustomerSuccess.ScheduleAppointmentButton.waitFor({ state: 'visible', timeout: 10000 });
            await modalCustomerSuccess.ScheduleAppointmentButton.click();
            console.log('✓ Clicked Schedule Appointment Button');
            
            // Wait for appointment modal title to appear
            await page.waitForTimeout(4000);
            await modalAppointment.waitForModalVisible(8000);
            console.log('✓ Schedule Appointment Modal displayed');
            
            // Click Save button in appointment modal
            await modalCustomer.Customer_Save_Button().click();
            console.log('✓ Clicked Save Button');
            
            // Try to handle non-working hours confirmation dialog
            const confirmed = await modalAppointment.confirmNonWorkingHours(5000);
            if (confirmed) {
                console.log('✓ Confirmed Non-Working Hours');
                await page.waitForTimeout(3000);
            } else {
                console.log('✓ No Non-Working Hours confirmation needed');
                await page.waitForTimeout(3000);
            }
            
            console.log('✓ Appointment Scheduled Successfully\n');
        } catch (error) {
            errors.push({ step: '08 - Schedule_New_Appointment_From_New_Customer_Modal', error: error.message });
            console.error('✗ FAILED: Schedule_New_Appointment_From_New_Customer_Modal -', error.message);
        }
            });

            // ==================== TEST 9: Verify_Created_Appointment_Appears_On_Grid ====================
            await test.step('09 - Verify_Created_Appointment_Appears_On_Grid', async () => {
        try {
            console.log('\n===== TEST: Verify_Created_Appointment_Appears_On_Grid =====');
            
            // Refresh page
            await page.reload();
            console.log('✓ Page refreshed');
            await page.waitForTimeout(3000);
            
            // Wait for calendar grid
            await screenCalendar.Calender_Grid(20);
            console.log('✓ Calendar Grid visible');
            
            await page.waitForTimeout(3000);
            
            // Scroll to calendar element
            const calendarCheckbox = await screenCalendar.Calender_Checkbox_Non_Working_Hours(6);
            await calendarCheckbox.scrollIntoViewIfNeeded();
            await calendarCheckbox.click();
            console.log('✓ Clicked Non-Working Hours checkbox');
            
            await page.waitForTimeout(2000);
            
            // Try to click Appointment Requests checkbox
            try {
                const appointmentRequestsCheckbox = await screenCalendar.Calender_Checkbox_Appointment_Requests(4);
                await appointmentRequestsCheckbox.click({ timeout: 3000 });
                console.log('✓ Clicked Appointment Requests checkbox');
            } catch (e) {
                console.log('✓ Appointment Requests checkbox not found (may not be needed)');
            }
            
            // Wait a bit for the grid to update
            await page.waitForTimeout(8000);
            
            // Verify appointment title appears on grid
            const appointmentTitle = `${testData.customerFirstName} ${testData.lastName}`;
            console.log('🔍 Searching for appointment with title:', appointmentTitle);
            const runtimeXPath = `//*[contains(@class,'fc-event-title')][contains(text(),'${appointmentTitle}')]/ancestor::div[contains(@class,'fc-event')]//div[contains(@class,'main')]`;
            console.log('🔍 Runtime XPath:');
            console.log(runtimeXPath);
            
            const appointmentElement = await screenCalendar.Calender_Grid_Appointment_Title(10, appointmentTitle);
            await appointmentElement.waitFor({ state: 'visible', timeout: 10000 });
            
            console.log('✓ Appointment Appears On Grid\n');
        } catch (error) {
            errors.push({ step: '09 - Verify_Created_Appointment_Appears_On_Grid', error: error.message });
            console.error('✗ FAILED: Verify_Created_Appointment_Appears_On_Grid -', error.message);
        }
            });

            // ==================== TEST 10: Verify_Customer_Address_Appears_On_Appointment_When_Hover ====================
            await test.step('10 - Verify_Customer_Address_Appears_On_Appointment_When_Hover', async () => {
        try {
            console.log('\n===== TEST: Verify_Customer_Address_Appears_On_Appointment_When_Hover =====');
            
            const appointmentTitle = `${testData.customerFirstName} ${testData.lastName}`;
            const appointmentElement = await screenCalendar.Calender_Grid_Appointment_Title(10, appointmentTitle);
            
            // Hover over the appointment
            await appointmentElement.hover();
            console.log('✓ Hovered over appointment');
            
            await page.waitForTimeout(3000);
            
            // Get the tooltip address
            const tooltipAddressElement = await screenCalendar.Calender_Grid_Appointment_Tooltip_Customer_Address(3);
            const actualAddress = await tooltipAddressElement.evaluate(el => el.outerText.trim());
            
            console.log(`✓ Expected Address: ${testData.expectedAddressWithState}`);
            console.log(`✓ Actual Address: ${actualAddress}`);
            
            // Assert the address matches
            expect(actualAddress).toBe(testData.expectedAddressWithState);
            console.log('✓ Customer Address Verified Successfully\n');
        } catch (error) {
            errors.push({ step: '10 - Verify_Customer_Address_Appears_On_Appointment_When_Hover', error: error.message });
            console.error('✗ FAILED: Verify_Customer_Address_Appears_On_Appointment_When_Hover -', error.message);
        }
            });

            // ==================== TEST 11: Open_settings_From_Header_Again ====================
            await test.step('11 - Open_settings_From_Header_Again', async () => {
        try {
            console.log('\n===== TEST: Open_settings_From_Header_Again =====');
            
            // Click Settings button
            await menuMainHeader.Setting_Button().click();
            console.log('✓ Clicked Settings Button');
            
            // Wait for Customer Address Toggle to be visible
            await screenSettings.SettingsGeneralCustomerAddressToggleButton(30);
            console.log('✓ Settings page loaded\n');
        } catch (error) {
            errors.push({ step: '11 - Open_settings_From_Header_Again', error: error.message });
            console.error('✗ FAILED: Open_settings_From_Header_Again -', error.message);
        }
            });

            // ==================== TEST 12: Disable_Customer_Address_Toggle_Button ====================
            await test.step('12 - Disable_Customer_Address_Toggle_Button', async () => {
        try {
            console.log('\n===== TEST: Disable_Customer_Address_Toggle_Button =====');
            
            // Check if toggle is already OFF (check DOM presence)
            try {
                const toggleOFF = screenSettings.SettingsGeneralCustomerAddressToggleButtonStatusOFF(7);
                await toggleOFF.waitFor({ state: 'attached', timeout: 7000 });
                console.log('✓ Customer Address Toggle Button is Already Disabled');
            } catch (e) {
                console.log(e.message);
                console.log('✓ Customer Address Toggle Button is Enabled');
                console.log('✓ Disabling Customer Address Toggle Button......');
                
                // Click the toggle to disable it
                await screenSettings.SettingsGeneralCustomerAddressToggleButton(30).click();
                await page.waitForTimeout(2000);
                
                // Verify it's now OFF
                const toggleOFFAfter = screenSettings.SettingsGeneralCustomerAddressToggleButtonStatusOFF(7);
                await toggleOFFAfter.waitFor({ state: 'attached', timeout: 7000 });
                
                // Click Save button
                await screenSettings.General_Settings_Save_button(4).click();
                console.log('✓ Clicked Save Button');
                
                // Click Confirm button
                await screenSettings.General_Settings_Save_Settings_Confirm_Button(6).click();
                console.log('✓ Clicked Confirm Button');
                
                await page.waitForTimeout(2000);
                console.log('✓ Customer Address Toggle Button is Successfully Disabled');
            }
            
            console.log('');
        } catch (error) {
            errors.push({ step: '12 - Disable_Customer_Address_Toggle_Button', error: error.message });
            console.error('✗ FAILED: Disable_Customer_Address_Toggle_Button -', error.message);
        }
            });

            // ==================== TEST 13: Open_Calendar_Again ====================
            await test.step('13 - Open_Calendar_Again', async () => {
        try {
            console.log('\n===== TEST: Open_Calendar_Again =====');
            
            // Click Calendar link
            await menuMainHeader.Calender_link().click();
            console.log('✓ Clicked Calendar Link');
            
            // Wait for Calendar Grid to be visible
            await screenCalendar.Calender_Grid(20);
            console.log('✓ Calendar Grid is visible\n');
        } catch (error) {
            errors.push({ step: '13 - Open_Calendar_Again', error: error.message });
            console.error('✗ FAILED: Open_Calendar_Again -', error.message);
        }
            });

            // ==================== TEST 14: Verify_Created_Appointment_Appears_On_Grid_Again ====================
            await test.step('14 - Verify_Created_Appointment_Appears_On_Grid_Again', async () => {
        try {
            console.log('\n===== TEST: Verify_Created_Appointment_Appears_On_Grid_Again =====');
            
            // Same logic as STEP 9
            const calendarCheckbox = await screenCalendar.Calender_Checkbox_Non_Working_Hours(6);
            await calendarCheckbox.scrollIntoViewIfNeeded();
            await calendarCheckbox.click();
            console.log('✓ Clicked Non-Working Hours checkbox');
            
            await page.waitForTimeout(2000);
            
            // Try to click Appointment Requests checkbox
            try {
                const appointmentRequestsCheckbox = await screenCalendar.Calender_Checkbox_Appointment_Requests(4);
                await appointmentRequestsCheckbox.click({ timeout: 3000 });
                console.log('✓ Clicked Appointment Requests checkbox');
            } catch (e) {
                console.log('✓ Appointment Requests checkbox not found');
            }
            
            // Wait for grid to update
            await page.waitForTimeout(4000);
            
            // Verify appointment title appears on grid
            const appointmentTitle = `${testData.customerFirstName} ${testData.lastName}`;
            console.log('🔍 Searching for appointment with title:', appointmentTitle);
            const runtimeXPath = `//*[contains(@class,'fc-event-title')][contains(text(),'${appointmentTitle}')]/ancestor::div[contains(@class,'fc-event')]//div[contains(@class,'main')]`;
            console.log('🔍 Runtime XPath:');
            console.log(runtimeXPath);
            
            const appointmentElement = await screenCalendar.Calender_Grid_Appointment_Title(10, appointmentTitle);
            await appointmentElement.waitFor({ state: 'visible', timeout: 10000 });
            
            console.log('✓ Appointment Appears On Grid Again\n');
        } catch (error) {
            errors.push({ step: '14 - Verify_Created_Appointment_Appears_On_Grid_Again', error: error.message });
            console.error('✗ FAILED: Verify_Created_Appointment_Appears_On_Grid_Again -', error.message);
        }
            });

            // ==================== TEST 15: Verify_Customer_Address_DoesNot_Appear_When_Toggle_OFF ====================
            await test.step('15 - Verify_Customer_Address_DoesNot_Appear_When_Toggle_OFF', async () => {
        try {
            console.log('\n===== TEST: Verify_Customer_Address_DoesNot_Appear_On_Appointment_When_Hover_After_Toggle_Is_OFF =====');
            
            const appointmentTitle = `${testData.customerFirstName} ${testData.lastName}`;
            const appointmentElement = await screenCalendar.Calender_Grid_Appointment_Title(10, appointmentTitle);
            
            // Hover over the appointment
            await appointmentElement.hover();
            console.log('✓ Hovered over appointment');
            
            await page.waitForTimeout(3000);
            
            // Get the tooltip address
            const tooltipAddressElement = await screenCalendar.Calender_Grid_Appointment_Tooltip_Customer_Address(3);
            const actualAddress = await tooltipAddressElement.evaluate(el => el.textContent.trim());
            
            console.log(`✓ Expected Address (empty): ""`);
            console.log(`✓ Actual Address: "${actualAddress}"`);
            
            // Assert the address is empty
            expect(actualAddress).toBe('');
            console.log('✓ Customer Address NOT Displayed - Toggle OFF Verified Successfully\n');
        } catch (error) {
            errors.push({ step: '15 - Verify_Customer_Address_DoesNot_Appear_When_Toggle_OFF', error: error.message });
            console.error('✗ FAILED: Verify_Customer_Address_DoesNot_Appear_When_Toggle_OFF -', error.message);
        }
            });

            // ==================== TEST 16: Quit_Driver ====================
            await test.step('16 - Quit_Driver', async () => {
        try {
            console.log('\n===== TEST: Quit_Driver =====');
            // Browser will be automatically closed by Playwright in afterAll
            console.log('✓ Test completed - Browser will be closed in afterAll hook\n');
            
            // Print summary
            const totalTests = 16;
            const failedTests = errors.length;
            const passedTests = totalTests - failedTests;
            
            console.log('\n' + '━'.repeat(80));
            console.log('📊 TEST EXECUTION SUMMARY');
            console.log('━'.repeat(80));
            console.log(`Total Tests:  ${totalTests}`);
            console.log(`Passed:       ${passedTests}`);
            console.log(`Failed:       ${failedTests}`);
            console.log('━'.repeat(80));
            
            if (errors.length === 0) {
                console.log('\n✅ ALL TESTS PASSED');
            } else {
                console.log('\n❌ FAILED TESTS:');
                console.log('━'.repeat(80));
                errors.forEach((err, index) => {
                    console.log(`\n${index + 1}. Test: ${err.step}`);
                    console.log(`   Reason: ${err.error}`);
                });
            }
            
            console.log('━'.repeat(80) + '\n');
        } catch (error) {
            errors.push({ step: '16 - Quit_Driver', error: error.message });
            console.error('✗ FAILED: Quit_Driver -', error.message);
        }
            });

        } finally {
            // ==================== CLEANUP: Close Browser ====================
            await test.step('Cleanup - Close Browser', async () => {
                try {
                    console.log('\n========== QUIT DRIVER ==========');
                    
                    // Save test summary
                    jsonHelper.write('testExecution', {
                        timestamp: new Date().toISOString(),
                        customerName: `${testData.customerFirstName} ${testData.lastName}`,
                        address: testData.address,
                        zipCode: testData.zipCode,
                        expectedAddress: testData.expectedAddressWithState,
                        totalSteps: 16,
                        failedSteps: errors.length,
                        errors: errors
                    });
                    
                    if (context && !context._closed) {
                        await context.close();
                    }
                    console.log('✓ Browser closed successfully\n');
                } catch (e) {
                    console.log('Browser already closed or error closing:', e.message);
                }
            });

            // ==================== FINAL REPORT ====================
            const totalTests = 16;
            const failedTests = errors.length;
            const passedTests = totalTests - failedTests;
            
            console.log('\n' + '='.repeat(80));
            console.log('FINAL TEST EXECUTION REPORT');
            console.log('='.repeat(80));
            console.log(`Total Tests:  ${totalTests}`);
            console.log(`Passed:       ${passedTests}`);
            console.log(`Failed:       ${failedTests}`);
            console.log('='.repeat(80));
            
            if (errors.length > 0) {
                console.error('\nFAILED TESTS DETAILS:');
                console.error('='.repeat(80));
                errors.forEach((err, index) => {
                    console.error(`\n${index + 1}. Test Name: ${err.step}`);
                    console.error(`   Assertion: ${err.error}`);
                });
                console.error('\n' + '='.repeat(80) + '\n');
                throw new Error(`${errors.length} test(s) failed. See details above.`);
            } else {
                console.log('\n✅ ALL TESTS PASSED');
                console.log('='.repeat(80) + '\n');
            }
        }
    });
});

const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { CustomerPage } = require('../../pages/customers/CustomerPage');
const { ModalCustomer } = require('../../pages/customers/ModalCustomer');
const { ModalCustomerAddedSuccess } = require('../../pages/customers/ModalCustomerAddedSuccess');
const { ScreenCustomerCenter } = require('../../pages/customers/ScreenCustomerCenter');
const { ModalVehicle } = require('../../pages/vehicles/ModalVehicle');
const DataGenerator = require('../../utilities/DataGenerator');
require('dotenv').config({ path: `.env.${process.env.ENV || 'prod2'}` });

test.describe('Smoke Customer New Modal Test Suite - Single Browser Execution', () => {
  test('Complete Customer Modal Workflow - All Steps', async ({ browser }) => {
    test.setTimeout(600000); // 10 minutes for entire workflow
    
    let page;
    let context;
    let loginPage;
    let customerPage;
    let modalCustomer;
    let modalCustomerAddedSuccess;
    let screenCustomerCenter;
    let modalVehicle;
    let dataGen;
    
    // Shared variables across steps
    let storedCustomerName;
    let storedVehicleName;
    
    // Error collection array
    const errors = [];

    try {
      // ==================== SETUP: Launch Browser and Login ====================
      context = await browser.newContext();
      page = await context.newPage();
      loginPage = new LoginPage(page);
      customerPage = new CustomerPage(page);
      modalCustomer = new ModalCustomer(page);
      modalCustomerAddedSuccess = new ModalCustomerAddedSuccess(page);
      screenCustomerCenter = new ScreenCustomerCenter(page);
      modalVehicle = new ModalVehicle(page);
      dataGen = DataGenerator.create();

      console.log('\n========== LAUNCHING BROWSER ==========');
      await loginPage.goto();
      console.log('✓ Navigated to:', process.env.BASE_URL);
      await page.waitForLoadState('domcontentloaded');
      await page.waitForTimeout(3000);
      console.log('✓ Browser launched successfully');

      console.log('\n========== LOGIN WITH USER ==========');
      await loginPage.login('naqeebbilal@autoleap.com', 'AutomationAlUser@123');
      await page.waitForLoadState('domcontentloaded');
      await page.waitForTimeout(5000);
      console.log('✓ Logged in as: naqeebbilal@autoleap.com\n');

      // ==================== STEP 1: Create Regular Customer ====================
      await test.step('01 - Create_Regular_Customer', async () => {
        try {
          console.log('\n===== STEP: Create_Regular_Customer =====');
          dataGen.generateNewData();
          await page.waitForTimeout(3000);
          
          await customerPage.add_button.waitFor({ state: 'visible', timeout: 30000 });
          await customerPage.add_button.click();
          console.log('✓ Click on Add Button');
          
          await customerPage.add_customer.waitFor({ state: 'visible', timeout: 30000 });
          await customerPage.add_customer.click();
          console.log('✓ Click on Add Customer Button');
          
          await modalCustomer.RegularCustomer_SelectCustomerOption_Button().waitFor({ state: 'visible', timeout: 30000 });
          await modalCustomer.RegularCustomer_SelectCustomerOption_Button().click();
          console.log('✓ Click Customer option');
          
          await modalCustomer.RegularCustomer_FirstName_Input().click();
          await modalCustomer.RegularCustomer_FirstName_Input().clear();
          await modalCustomer.RegularCustomer_FirstName_Input().fill(dataGen.getValue('Firstname'));
          console.log('✓ Enter Customer First Name');
          
          await modalCustomer.RegularCustomer_LastName_Input().fill(dataGen.getValue('lastname'));
          console.log('✓ Enter Customer Last Name');
          
          await modalCustomer.RegularCustomer_Phone_Input().fill(dataGen.getValue('mobile'));
          console.log('✓ Enter Customer Phone');
          
          await modalCustomer.RegularCustomer_Phone_Label().fill('Mobile');
          console.log('✓ Enter Customer Phone Label');
          
          await modalCustomer.RegularCustomer_Email1_Input().fill(process.env.CUSTOMER_EMAIL || 'testautoleap+1@gmail.com');
          console.log('✓ Enter Customer Email');
          
          await modalCustomer.Customer_Save_Button().waitFor({ state: 'visible', timeout: 30000 });
          await modalCustomer.Customer_Save_Button().click();
          console.log('✓ Click Save Customer Button');
          
          await modalCustomerAddedSuccess.CustomerAddedSuccessfullyText.waitFor({ state: 'visible', timeout: 30000 });
          const isDisplayed = await modalCustomerAddedSuccess.CustomerAddedSuccessfullyText.isVisible();
          expect(isDisplayed).toBeTruthy();
          console.log('✓ Customer Added Successfully');
        } catch (error) {
          errors.push({ step: '01 - Create_Regular_Customer', error: error.message });
          console.error('✗ FAILED: Create_Regular_Customer -', error.message);
        }
      });

      // ==================== STEP 2: Verify "You Can Also Do The Following" Text ====================
      await test.step('02 - Verify_You_Can_Also_Do_The_Following_text', async () => {
        try {
          await modalCustomerAddedSuccess.YouCanAddFollowingText.waitFor({ state: 'visible', timeout: 30000 });
          const isDisplayed = await modalCustomerAddedSuccess.YouCanAddFollowingText.isVisible();
          expect(isDisplayed).toBeTruthy();
          console.log('✓ Verified "You Can Also Do The Following" text is displayed');
        } catch (error) {
          errors.push({ step: '02 - Verify_You_Can_Also_Do_The_Following_text', error: error.message });
          console.error('✗ FAILED: Verify_You_Can_Also_Do_The_Following_text -', error.message);
        }
      });

      // ==================== STEP 3: Verify Add Vehicle Button ====================
      await test.step('03 - Verify_AddVehicle_Button_Is_Displayed', async () => {
        try {
          const isDisplayed = await modalCustomerAddedSuccess.AddVehicleCAM.isVisible();
          expect(isDisplayed).toBeTruthy();
          console.log('✓ Verified Add Vehicle Button is displayed');
        } catch (error) {
          errors.push({ step: '03 - Verify_AddVehicle_Button_Is_Displayed', error: error.message });
          console.error('✗ FAILED: Verify_AddVehicle_Button_Is_Displayed -', error.message);
        }
      });

      // ==================== STEP 4: Verify Create Estimate Button ====================
      await test.step('04 - Verify_CreateEstimate_Button_Is_Displayed', async () => {
        try {
          const isDisplayed = await modalCustomerAddedSuccess.CreateEstimateCAM.isVisible();
          expect(isDisplayed).toBeTruthy();
          console.log('✓ Verified Create Estimate Button is displayed');
        } catch (error) {
          errors.push({ step: '04 - Verify_CreateEstimate_Button_Is_Displayed', error: error.message });
          console.error('✗ FAILED: Verify_CreateEstimate_Button_Is_Displayed -', error.message);
        }
      });

      // ==================== STEP 5: Verify Schedule Appointment Button ====================
      await test.step('05 - Verify_ScheduleAppointment_Is_Displayed', async () => {
        try {
          const isDisplayed = await modalCustomerAddedSuccess.CreateAppointmentCAM.isVisible();
          expect(isDisplayed).toBeTruthy();
          console.log('✓ Verified Schedule Appointment Button is displayed');
        } catch (error) {
          errors.push({ step: '05 - Verify_ScheduleAppointment_Is_Displayed', error: error.message });
          console.error('✗ FAILED: Verify_ScheduleAppointment_Is_Displayed -', error.message);
        }
      });

      // ==================== STEP 6: Verify Add Followup Button ====================
      await test.step('06 - Verify_AddFollowup_Button_Is_Displayed', async () => {
        try {
          const isDisplayed = await modalCustomerAddedSuccess.AddFollowupCAM.isVisible();
          expect(isDisplayed).toBeTruthy();
          console.log('✓ Verified Add Followup Button is displayed');
        } catch (error) {
          errors.push({ step: '06 - Verify_AddFollowup_Button_Is_Displayed', error: error.message });
          console.error('✗ FAILED: Verify_AddFollowup_Button_Is_Displayed -', error.message);
        }
      });

      // ==================== STEP 7: Verify Customer Name Match ====================
      await test.step('07 - Verify_CustomerNameCM_Matches_With_CustomerName_AddVehicle', async () => {
        try {
          const customerNameCM = (await modalCustomerAddedSuccess.getCustomerName()).trim();
          console.log('✓ Got Customer Name from Modal: ' + customerNameCM);
          
          await modalCustomerAddedSuccess.clickAddVehicle();
          console.log('✓ Clicked Add Vehicle button');
          
          await screenCustomerCenter.CustomerNameAddVehicle.waitFor({ state: 'visible', timeout: 30000 });
          await page.waitForTimeout(1000);
          const customerNameAddVehicle = (await screenCustomerCenter.getCustomerNameFromAddVehicleDialog()).trim();
          console.log('✓ Got Customer Name from Add Vehicle Dialog: ' + customerNameAddVehicle);
          
          expect(customerNameAddVehicle).toBe(customerNameCM);
          console.log('✓ Verified Customer Name matches in both modals');
        } catch (error) {
          errors.push({ step: '07 - Verify_CustomerNameCM_Matches', error: error.message });
          console.error('✗ FAILED: Verify_CustomerNameCM_Matches -', error.message);
        }
      });

      // ==================== STEP 8: Add New Vehicle ====================
      await test.step('08 - Add_New_Vehicle', async () => {
        try {
          
          await screenCustomerCenter.vehicle_vin_field.waitFor({ state: 'visible', timeout: 30000 });
          await page.waitForTimeout(1000);
          await screenCustomerCenter.vehicle_vin_field.click();
          console.log('✓ Click on Vehicle VIN field');
          
          await page.waitForTimeout(2000);
          await screenCustomerCenter.vehicle_vin_field.pressSequentially('1C4RDJDG2EC539895', { delay: 100 });
          console.log('✓ Enter Vehicle VIN first time: 1C4RDJDG2EC539895');
          await page.waitForTimeout(2000);
          await screenCustomerCenter.vehicle_vin_list.waitFor({ state: 'visible', timeout: 30000 });
          await page.waitForTimeout(1000);
          await screenCustomerCenter.vehicle_vin_list.click();
          console.log('✓ Click on Vehicle from list');
          
          await page.waitForTimeout(2000);
          
          await modalVehicle.clickVehicleSave();
          console.log('✓ Click on Vehicle Save button');
          
          // Wait 5 seconds after save (matching original Java/TestNG flow)
          await page.waitForTimeout(5000);
          
          // Handle existing vehicle prompt if appears
          await modalVehicle.handleExistingVehiclePrompt();
          
          await page.waitForTimeout(2000);
          console.log('✓ Vehicle Added Successfully');
        } catch (error) {
          errors.push({ step: '08 - Add_New_Vehicle', error: error.message });
          console.error('✗ FAILED: Add_New_Vehicle -', error.message);
        }
      });

      // ==================== STEP 9: Verify Vehicle Added Successfully ====================
      await test.step('09 - Verify_Vehicle_Added_Successfully', async () => {
        try {
          await modalCustomerAddedSuccess.VehicleAddedSuccessfully.waitFor({ state: 'visible', timeout: 30000 });
          await page.waitForTimeout(1000);
          const isDisplayed = await modalCustomerAddedSuccess.VehicleAddedSuccessfully.isVisible();
          expect(isDisplayed).toBeTruthy();
          console.log('✓ Verified Vehicle Added Successfully message is displayed');
        } catch (error) {
          errors.push({ step: '09 - Verify_Vehicle_Added_Successfully', error: error.message });
          console.error('✗ FAILED: Verify_Vehicle_Added_Successfully -', error.message);
        }
      });

      // ==================== STEP 10: Verify Vehicle Name In Customer Modal ====================
      await test.step('10 - Verify_Vehicle_Name_In_Customer_Modal', async () => {
        try {
          await page.waitForTimeout(2000);
          let isDisplayed = false;
          
          try {
            await modalCustomerAddedSuccess.VehicleNameInCustomerModal1.waitFor({ state: 'visible', timeout: 5000 });
            await page.waitForTimeout(1000);
            isDisplayed = await modalCustomerAddedSuccess.VehicleNameInCustomerModal1.isVisible();
            storedVehicleName = (await modalCustomerAddedSuccess.VehicleNameInCustomerModal1.textContent()).trim();
            console.log('✓ Verified Vehicle Name (Format 1) is displayed in Customer Modal: ' + storedVehicleName);
          } catch (e) {
            try {
              await modalCustomerAddedSuccess.VehicleNameInCustomerModal2.waitFor({ state: 'visible', timeout: 5000 });
              await page.waitForTimeout(1000);
              isDisplayed = await modalCustomerAddedSuccess.VehicleNameInCustomerModal2.isVisible();
              storedVehicleName = (await modalCustomerAddedSuccess.VehicleNameInCustomerModal2.textContent()).trim();
              console.log('✓ Verified Vehicle Name (Format 2) is displayed in Customer Modal: ' + storedVehicleName);
            } catch (e2) {
              console.log('✗ Neither vehicle name format found');
            }
          }
          
          expect(isDisplayed).toBeTruthy();
        } catch (error) {
          errors.push({ step: '10 - Verify_Vehicle_Name_In_Customer_Modal', error: error.message });
          console.error('✗ FAILED: Verify_Vehicle_Name_In_Customer_Modal -', error.message);
        }
      });

      // ==================== STEP 11: Verify Customer Profile Side Panel ====================
      await test.step('11 - Verify_CustomerProfile_SidePanel_Via_ModalLink', async () => {
        try {
          await modalCustomerAddedSuccess.OpenCustomerCenterLink.waitFor({ state: 'visible', timeout: 30000 });
          await page.waitForTimeout(1000);
          await modalCustomerAddedSuccess.OpenCustomerCenterLink.click();
          console.log('✓ Clicked on Open Customer Center link');
          
          await screenCustomerCenter.CustomerNameSidePanel.waitFor({ state: 'visible', timeout: 30000 });
          await page.waitForTimeout(1000);
          const isDisplayed = await screenCustomerCenter.CustomerNameSidePanel.isVisible();
          expect(isDisplayed).toBeTruthy();
          console.log('✓ Verified Customer Side Panel is displayed');
          
          await page.waitForTimeout(2000);
        } catch (error) {
          errors.push({ step: '11 - Verify_CustomerProfile_SidePanel', error: error.message });
          console.error('✗ FAILED: Verify_CustomerProfile_SidePanel -', error.message);
        }
      });

      // ==================== STEP 12: Verify Vehicle Profile Side Panel ====================
      await test.step('12 - Verify_VehicleProfile_SidePanel_Via_ModalLink', async () => {
        try {
          await page.waitForTimeout(2000);
          
          await screenCustomerCenter.VehicleTabSidePanel.waitFor({ state: 'visible', timeout: 30000 });
          await page.waitForTimeout(1000);
          await screenCustomerCenter.VehicleTabSidePanel.click();
          console.log('✓ Clicked on Vehicle Tab in Side Panel');
          
          await screenCustomerCenter.VehicleListSidePanel.waitFor({ state: 'visible', timeout: 30000 });
          await page.waitForTimeout(1000);
          await screenCustomerCenter.VehicleListSidePanel.click();
          console.log('✓ Clicked on Vehicle from list in Side Panel');
          
          await screenCustomerCenter.VehicleNameSidePanel.waitFor({ state: 'visible', timeout: 30000 });
          await page.waitForTimeout(1000);
          const isDisplayed = await screenCustomerCenter.VehicleNameSidePanel.isVisible();
          expect(isDisplayed).toBeTruthy();
          console.log('✓ Verified Vehicle Name is displayed in Side Panel');
          
          await page.waitForTimeout(2000);
        } catch (error) {
          errors.push({ step: '12 - Verify_VehicleProfile_SidePanel', error: error.message });
          console.error('✗ FAILED: Verify_VehicleProfile_SidePanel -', error.message);
        }
      });

      // ==================== STEP 13: Verify Scheduled Appointment Opens ====================
      await test.step('13 - Verify_Scheduled_Appointment_Open_Successfully', async () => {
        try {
          await screenCustomerCenter.CloseSidePanel.click();
          console.log('✓ Closed Side Panel');
          
          await page.waitForTimeout(2000);
          
          await modalCustomerAddedSuccess.CreateAppointmentCAM.click();
          console.log('✓ Clicked on Schedule Appointment button');
          
          await screenCustomerCenter.AppointmentTitle.waitFor({ state: 'visible', timeout: 30000 });
          await page.waitForTimeout(1000);
          const isDisplayed = await screenCustomerCenter.AppointmentTitle.isVisible();
          expect(isDisplayed).toBeTruthy();
          console.log('✓ Verified Appointment modal opened successfully');
        } catch (error) {
          errors.push({ step: '13 - Verify_Appointment_Open', error: error.message });
          console.error('✗ FAILED: Verify_Appointment_Open -', error.message);
        }
      });

      // ==================== STEP 14: Verify Appointment Title Matches Customer Name ====================
      await test.step('14 - Verify_Scheduled_Appointment_Title_is_CMCustomerName', async () => {
        try {
          await page.waitForTimeout(2000);
          
          storedCustomerName = (await modalCustomerAddedSuccess.getCustomerName()).trim();
          console.log('✓ Got Customer Name from Modal: ' + storedCustomerName);
          
          const appointmentTitle = await screenCustomerCenter.getAppointmentTitle();
          console.log('✓ Got Appointment Title: ' + appointmentTitle);
          
          expect(appointmentTitle).toBe(storedCustomerName);
          console.log('✓ Verified Appointment Title matches Customer Name');
        } catch (error) {
          errors.push({ step: '14 - Verify_Appointment_Title', error: error.message });
          console.error('✗ FAILED: Verify_Appointment_Title -', error.message);
        }
      });

      // ==================== STEP 15: Verify Appointment Customer Name ====================
      await test.step('15 - Verify_Scheduled_Appointment_CustomerName_is_CMCustomerName', async () => {
        try {
          await page.waitForTimeout(2000);
          
          console.log('✓ Using Stored Customer Name from Modal: ' + storedCustomerName);
          
          const appointmentCustomerName = await screenCustomerCenter.getAppointmentCustomerName();
          console.log('✓ Got Appointment Customer Name: ' + appointmentCustomerName);
          
          expect(appointmentCustomerName).toBe(storedCustomerName);
          console.log('✓ Verified Appointment Customer Name matches');
        } catch (error) {
          errors.push({ step: '15 - Verify_Appointment_CustomerName', error: error.message });
          console.error('✗ FAILED: Verify_Appointment_CustomerName -', error.message);
        }
      });

      // ==================== STEP 16: Verify Appointment Vehicle ====================
      await test.step('16 - Verify_Scheduled_Appointment_Vehicle_is_CMVehicle', async () => {
        try {
          await page.waitForTimeout(2000);
          
          const appointmentVehicleName = (await screenCustomerCenter.getAppointmentVehicleName()).trim();
          console.log('✓ Got Appointment Vehicle Name: ' + appointmentVehicleName);
          console.log('✓ Using Stored Customer Vehicle Name: ' + storedVehicleName);
          
          expect(appointmentVehicleName).toBe(storedVehicleName);
          console.log('✓ Verified Appointment Vehicle matches Customer Vehicle');
        } catch (error) {
          errors.push({ step: '16 - Verify_Appointment_Vehicle', error: error.message });
          console.error('✗ FAILED: Verify_Appointment_Vehicle -', error.message);
        }
      });

      // ==================== STEP 17: Schedule Appointment ====================
      await test.step('17 - Scheduled_Appointment_And_Verify_On_CustomerModal', async () => {
        try {
          await page.waitForTimeout(2000);
          
          await screenCustomerCenter.AppointmentEmailCheckbox.waitFor({ state: 'visible', timeout: 30000 });
          await page.waitForTimeout(1000);
          await screenCustomerCenter.AppointmentEmailCheckbox.click();
          console.log('✓ Unchecked Email notification checkbox');
          
          await page.waitForTimeout(2000);
          
          await screenCustomerCenter.AppointmentPhoneCheckbox.waitFor({ state: 'visible', timeout: 30000 });
          await page.waitForTimeout(1000);
          await screenCustomerCenter.AppointmentPhoneCheckbox.click();
          console.log('✓ Unchecked Phone notification checkbox');
          
          await page.waitForTimeout(2000);
          
          await screenCustomerCenter.AppointmentSave.click();
          console.log('✓ Clicked Save Appointment button');
          
          // Handle non-working hours confirmation if appears
          const nonWorkingHandled = await screenCustomerCenter.confirmNonWorkingHours();
          if (nonWorkingHandled) {
            console.log('✓ Confirmed Non-Working Hours');
          }
          
          await modalCustomerAddedSuccess.AppointmentScheduledSuccessfully.waitFor({ state: 'visible', timeout: 30000 });
          const isDisplayed = await modalCustomerAddedSuccess.AppointmentScheduledSuccessfully.isVisible();
          expect(isDisplayed).toBeTruthy();
          console.log('✓ Verified Appointment Scheduled Successfully');
        } catch (error) {
          errors.push({ step: '17 - Schedule_Appointment', error: error.message });
          console.error('✗ FAILED: Schedule_Appointment -', error.message);
        }
      });

      // ==================== STEP 18: Verify Create Estimate Button ====================
      await test.step('18 - Verify_Create_Estimate_Button_Is_Working', async () => {
        try {
          await page.waitForTimeout(2000);
          
          await modalCustomerAddedSuccess.CreateEstimateCAM.click();
          console.log('✓ Clicked Create Estimate button');
          
          await page.waitForTimeout(2000);
          
          // Wait for new window/tab to open
          const newPagePromise = context.waitForEvent('page');
          const newPage = await newPagePromise;
          await newPage.waitForLoadState('domcontentloaded');
          console.log('✓ New window opened for Create Estimate');
          
          // Switch to new page/tab
          await newPage.waitForTimeout(3000);
          
          // Create a temporary ScreenCustomerCenter instance for the new page
          const newPageScreenCustomerCenter = new ScreenCustomerCenter(newPage);
          
          await newPageScreenCustomerCenter.ROCustomerNameInput.waitFor({ state: 'visible', timeout: 30000 });
          const isDisplayed = await newPageScreenCustomerCenter.ROCustomerNameInput.isVisible();
          expect(isDisplayed).toBeTruthy();
          console.log('✓ Verified RO Customer Name input is displayed');
          
          // Store new page reference for next steps
          page = newPage;
          screenCustomerCenter = newPageScreenCustomerCenter;
        } catch (error) {
          errors.push({ step: '18 - Verify_Create_Estimate_Button', error: error.message });
          console.error('✗ FAILED: Verify_Create_Estimate_Button -', error.message);
        }
      });

      // ==================== STEP 19: Verify Customer Name in RO ====================
      await test.step('19 - Verify_CustomerNameCM_Is_Matching_With_ROCustomerName', async () => {
        try {
          await page.waitForTimeout(2000);
          
          const customerNameCM = dataGen.getValue('Firstname') + ' ' + dataGen.getValue('lastname');
          console.log('✓ Expected Customer Name: ' + customerNameCM);
          
          const roCustomerName = await screenCustomerCenter.getROCustomerName();
          console.log('✓ Got RO Customer Name: ' + roCustomerName);
          
          expect(roCustomerName).toContain(customerNameCM);
          console.log('✓ Verified RO Customer Name contains expected Customer Name');
        } catch (error) {
          errors.push({ step: '19 - Verify_RO_CustomerName', error: error.message });
          console.error('✗ FAILED: Verify_RO_CustomerName -', error.message);
        }
      });

      // ==================== STEP 20: Verify Vehicle Name in RO ====================
      await test.step('20 - Verify_VehicleNameCM_Is_Matching_With_ROVehicleName', async () => {
        try {
          await page.waitForTimeout(2000);
          
          const vehicleNameCM1 = '2014 Dodge Durango Limited';
          const vehicleNameCM2 = '2014 DODGE DURANGO LIMITED';
          console.log('✓ Expected Vehicle Names: ' + vehicleNameCM1 + ' OR ' + vehicleNameCM2);
          
          const roVehicleName = (await screenCustomerCenter.getROVehicleName()).trim();
          console.log('✓ Got RO Vehicle Name: ' + roVehicleName);
          
          // Check if matches either format (case-insensitive)
          const matchesFormat1 = roVehicleName.toLowerCase() === vehicleNameCM1.toLowerCase();
          const matchesFormat2 = roVehicleName === vehicleNameCM2;
          
          expect(matchesFormat1 || matchesFormat2).toBeTruthy();
          console.log('✓ Verified RO Vehicle Name matches expected format');
        } catch (error) {
          errors.push({ step: '20 - Verify_RO_VehicleName', error: error.message });
          console.error('✗ FAILED: Verify_RO_VehicleName -', error.message);
        }
      });

      // ==================== CLEANUP AND ERROR REPORTING ====================
      console.log('\n========== QUIT DRIVER ==========');
      try {
        if (context && !context._closed) {
          await context.close();
        }
        console.log('✓ Browser closed successfully\n');
      } catch (e) {
        console.log('Browser already closed or error closing:', e.message);
      }

      // Report any failures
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
      // Handle any unexpected errors
      console.error('\n========== UNEXPECTED ERROR ==========');
      console.error(error.message);
      console.error('======================================\n');
      throw error;
    }
  });
});

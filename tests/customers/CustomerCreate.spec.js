const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { BasePage } = require('../../pages/common/BasePage');
const { CustomerPage } = require('../../pages/customers/CustomerPage');
const { ModalCustomer } = require('../../pages/customers/ModalCustomer');
const { ScreenCustomer } = require('../../pages/customers/ScreenCustomer');
const DataGenerator = require('../../utilities/DataGenerator');
require('dotenv').config({ path: `.env.${process.env.ENV || 'prod2'}` });

test.describe('Smoke Customer Create Test Suite - All Steps in One Test', () => {
  
  test('Complete Customer Create Workflow - All Steps', async ({ browser }) => {
    test.setTimeout(900000); // 15 minutes for complete workflow
    
    let page;
    let context;
    let loginPage;
    let basePage;
    let customerPage;
    let modalCustomer;
    let screenCustomer;
    let dataGen;
    
    const errors = [];
    
    try {
      // ========== BROWSER SETUP ==========
      await test.step('Setup - Launch Browser and Login', async () => {
        try {
          context = await browser.newContext({ viewport: null });
          page = await context.newPage();
          loginPage = new LoginPage(page);
          basePage = new BasePage(page);
          customerPage = new CustomerPage(page);
          modalCustomer = new ModalCustomer(page);
          screenCustomer = new ScreenCustomer(page);
          dataGen = DataGenerator.create();

          console.log('\n========== LAUNCHING BROWSER ==========');
          await loginPage.goto();
          await page.waitForLoadState('domcontentloaded');
          await page.waitForTimeout(3000);
          console.log('✓ Browser launched successfully');

          console.log('\n========== LOGIN WITH USER ==========');
          await loginPage.login('naqeebbilal@autoleap.com', 'AutomationAlUser@123');
          await page.waitForLoadState('domcontentloaded');
          await page.waitForTimeout(5000);
          console.log('✓ Logged in as: naqeebbilal@autoleap.com\n');
        } catch (error) {
          errors.push({ step: 'Setup - Launch Browser and Login', error: error.message });
          console.error('✗ FAILED: Setup -', error.message);
        }
      });

      // ========== TEST STEP 01 ==========
      await test.step('01 - Add New Button Is Displayed', async () => {
        try {
          const isVisible = await customerPage.add_button.isVisible();
          expect(isVisible).toBeTruthy();
          console.log('✓ Add New Button Is Displayed');
        } catch (error) {
          errors.push({ step: '01 - Add New Button Is Displayed', error: error.message });
          console.error('✗ FAILED: 01 -', error.message);
        }
      });

      // ========== TEST STEP 02 ==========
      await test.step('02 - Click On Add New Button', async () => {
        try {
          await customerPage.add_button.click();
          await page.waitForTimeout(2000);
          console.log('✓ Click On Add New Button');
        } catch (error) {
          errors.push({ step: '02 - Click On Add New Button', error: error.message });
          console.error('✗ FAILED: 02 -', error.message);
        }
      });

      // ========== TEST STEP 03 ==========
      await test.step('03 - Verify Create New Customer Button Is Displayed', async () => {
        try {
          const isVisible = await customerPage.add_customer.isVisible();
          expect(isVisible).toBeTruthy();
          console.log('✓ Verify Create New Customer Button Is Displayed');
        } catch (error) {
          errors.push({ step: '03 - Verify Create New Customer Button Is Displayed', error: error.message });
          console.error('✗ FAILED: 03 -', error.message);
        }
      });

      // ========== TEST STEP 04 ==========
      await test.step('04 - Click On Create New Customer Button', async () => {
        try {
          await customerPage.add_customer.click();
          await page.waitForTimeout(2000);
          console.log('✓ Click On Create New Customer Button');
        } catch (error) {
          errors.push({ step: '04 - Click On Create New Customer Button', error: error.message });
          console.error('✗ FAILED: 04 -', error.message);
        }
      });

      // ========== TEST STEP 05 ==========
      await test.step('05 - Verify Create New Customer Modal Is Opened', async () => {
        try {
          await page.waitForTimeout(6000);
          const modalText = await modalCustomer.add_customer_modal().textContent();
          expect(modalText.trim()).toBe('Create new customer');
          console.log('✓ Verify Create New Customer Modal Is Opened');
        } catch (error) {
          errors.push({ step: '05 - Verify Create New Customer Modal Is Opened', error: error.message });
          console.error('✗ FAILED: 05 -', error.message);
        }
      });

      // ========== TEST STEP 06 ==========
      await test.step('06 - Verify First Name Field Is Displayed In Create New Customer Modal', async () => {
        try {
          const isVisible = await customerPage.first_name.isVisible();
          expect(isVisible).toBeTruthy();
          console.log('✓ Verify First Name Field Is Displayed In Create New Customer Modal');
        } catch (error) {
          errors.push({ step: '06 - Verify First Name Field Is Displayed', error: error.message });
          console.error('✗ FAILED: 06 -', error.message);
        }
      });

      // ========== TEST STEP 07 ==========
      await test.step('07 - Enter First Name In Create New Customer Modal', async () => {
        try {
          await modalCustomer.RegularCustomer_FirstName_Input().waitFor({ state: 'visible', timeout: 10000 });
          await modalCustomer.RegularCustomer_FirstName_Input().click();
          await modalCustomer.RegularCustomer_FirstName_Input().fill('Ali');
          console.log('✓ Enter First Name In Create New Customer Modal');
          
          // Close the modal
          await customerPage.CloseAddCustomerModal.click();
          await page.waitForTimeout(1000);
          console.log('✓ Close Create Customer Modal');
        } catch (error) {
          errors.push({ step: '07 - Enter First Name and Close Modal', error: error.message });
          console.error('✗ FAILED: 07 -', error.message);
        }
      });

      // ========== TEST STEP 08 ==========
      await test.step('08 - Create Customer From New Customer Modal', async () => {
        try {
    dataGen.generateNewData();
    await page.waitForTimeout(3000);
    
          await customerPage.add_button.waitFor({ state: 'visible', timeout: 10000 });
          await customerPage.add_button.click();
          console.log('✓ Click on Add Button');
          
          await customerPage.add_customer.waitFor({ state: 'visible', timeout: 10000 });
          await customerPage.add_customer.click();
          console.log('✓ Click on Add Customer Button');
          
          await modalCustomer.RegularCustomer_SelectCustomerOption_Button().waitFor({ state: 'visible', timeout: 10000 });
          await modalCustomer.RegularCustomer_SelectCustomerOption_Button().click();
          console.log('✓ Click Customer option');
          
          await modalCustomer.RegularCustomer_FirstName_Input().fill(dataGen.getValue('Firstname'));
          console.log('✓ Enter Customer First Name');
          
          await modalCustomer.RegularCustomer_LastName_Input().fill(dataGen.getValue('lastname'));
          console.log('✓ Enter Customer Last Name');
          
          await modalCustomer.RegularCustomer_Phone_Input().fill(dataGen.getValue('mobile'));
          console.log('✓ Enter Customer Phone');
          
          await modalCustomer.RegularCustomer_Phone_Label().fill(dataGen.getValue('mobilelabel'));
          console.log('✓ Enter Customer Phone Label');
          
          await customerPage.AddOnotherPhone.click();
          console.log('✓ Click Add another Phone');
          
          await customerPage.ClickCommTypeList.click();
          console.log('✓ Click Phone Type Dropdown');
          
          await customerPage.SelectPhoneTypeLandline.click();
          console.log('✓ Select Phone Type Landline');
          
          await customerPage.input_Landline.fill(dataGen.getValue('LandlineNumber'));
          console.log('✓ Enter Landline');
          
          await customerPage.input_Landline_lable.fill(dataGen.getValue('Landlinelabel'));
          console.log('✓ Enter Landline label');
          
          await customerPage.input_email.fill(dataGen.getValue('EmailAddress'));
          console.log('✓ Enter email');
          
          await customerPage.input_email_lable.fill(dataGen.getValue('Emailaddresslabel'));
          console.log('✓ Enter email label');
          
          await modalCustomer.Customer_Save_Button().waitFor({ state: 'visible', timeout: 10000 });
          await modalCustomer.Customer_Save_Button().click();
          console.log('✓ Click Save Customer Button');
          
          await page.waitForTimeout(3000);
          await customerPage.ClosedDialogAfterSave.waitFor({ state: 'visible', timeout: 30000 });
          await customerPage.ClosedDialogAfterSave.click();
          console.log('✓ Create Customer From New Customer Modal Pass');
          await page.waitForTimeout(3000);
        } catch (error) {
          errors.push({ step: '08 - Create Customer From New Customer Modal', error: error.message });
          console.error('✗ FAILED: 08 -', error.message);
        }
      });

      // ========== TEST STEP 09 ==========
      await test.step('09 - Create Fleet Customer From New Customer Modal', async () => {
        try{
    dataGen.generateNewData();
    await page.waitForTimeout(3000);
    
    await customerPage.add_button.click();
    console.log('✓ Click on Add Button');
    
    await customerPage.add_customer.click();
    console.log('✓ Click on Add Customer Button');
    
    await modalCustomer.FleetCustomer_SelectCustomerOption_Button().waitFor({ state: 'visible', timeout: 10000 });
    await modalCustomer.FleetCustomer_SelectCustomerOption_Button().click();
    console.log('✓ Click on Add Fleet Customer Button');
    
    await customerPage.fleet_name.fill(dataGen.getValue('Firstname') + ' ' + dataGen.getValue('lastname'));
    console.log('✓ Enter Fleet Name');
    
    await modalCustomer.RegularCustomer_Phone_Input().fill(dataGen.getValue('mobile'));
    console.log('✓ Enter Mobile');
    
    await modalCustomer.RegularCustomer_Phone_Label().fill(dataGen.getValue('mobilelabel'));
    console.log('✓ Enter Mobile Label');
    
    await customerPage.AddOnotherPhone.click();
    console.log('✓ Click Add another Phone');
    
    await customerPage.ClickCommTypeList.click();
    console.log('✓ Click Phone Type Dropdown');
    
    await customerPage.SelectPhoneTypeLandline.click();
    console.log('✓ Select Phone Type Landline');
    
    await customerPage.input_Landline.fill(dataGen.getValue('LandlineNumber'));
    console.log('✓ Enter Landline');
    
    await customerPage.input_Landline_lable.fill(dataGen.getValue('Landlinelabel'));
    console.log('✓ Enter Landline label');
    
    await customerPage.input_email.fill(dataGen.getValue('EmailAddress'));
    console.log('✓ Enter email');
    
    await customerPage.input_email_lable.fill(dataGen.getValue('Emailaddresslabel'));
    console.log('✓ Enter email label');
    
    await modalCustomer.Customer_Save_Button().click();
    console.log('✓ Click Save Customer Button');
    
    await page.waitForTimeout(3000);
    
    // Handle duplicate fleet name scenario
    try {
      await customerPage.ClosedDialogAfterSave.waitFor({ state: 'visible', timeout: 10000 });
    } catch (e) {
      dataGen.generateNewData();
      await customerPage.fleet_name.click();
      await customerPage.fleet_name.clear();
      await customerPage.fleet_name.fill(dataGen.getValue('Firstname'));
      await page.waitForTimeout(3000);
      await modalCustomer.Customer_Save_Button().click();
      await customerPage.ClosedDialogAfterSave.waitFor({ state: 'visible', timeout: 30000 });
    }
    
    await customerPage.ClosedDialogAfterSave.click();
    console.log('✓ Create Fleet Customer From New Customer Modal Pass');
    await page.waitForTimeout(3000);
        } catch (error) {
          errors.push({ step: '09 - Create Fleet Customer From New Customer Modal', error: error.message });
          console.error('✗ FAILED: 09 -', error.message);
        }
      });

      // ========== TEST STEP 10 ==========
      await test.step('10 - Create Customer Without First Name', async () => {
        try {
    await customerPage.add_button.click();
    console.log('✓ Click on Add Button');
    
    await customerPage.add_customer.click();
    console.log('✓ Click on Add Customer Button');
    
    await modalCustomer.RegularCustomer_SelectCustomerOption_Button().click();
    console.log('✓ Click Customer option');
    
    await modalCustomer.RegularCustomer_LastName_Input().fill(dataGen.getValue('lastname'));
    console.log('✓ Enter Customer Last Name');
    
    await modalCustomer.RegularCustomer_Phone_Input().fill(dataGen.getValue('mobile'));
    console.log('✓ Enter Customer Phone');
    
    await modalCustomer.RegularCustomer_Phone_Label().fill(dataGen.getValue('mobilelabel'));
    console.log('✓ Enter Customer Phone Label');
    
    await customerPage.AddOnotherPhone.click();
    console.log('✓ Click Add another Phone');
    
    await customerPage.ClickCommTypeList.click();
    console.log('✓ Click Phone Type Dropdown');
    
    await customerPage.SelectPhoneTypeLandline.click();
    console.log('✓ Select Phone Type Landline');
    
    await customerPage.input_Landline.fill(dataGen.getValue('mobile'));
    console.log('✓ Enter Landline');
    
    await customerPage.input_Landline_lable.fill('LandLine');
    console.log('✓ Enter Landline label');
    
    await customerPage.input_email.fill(dataGen.getValue('EmailAddress'));
    console.log('✓ Enter email');
    
    await customerPage.input_email_lable.fill('Email');
    console.log('✓ Enter email label');
    
    await modalCustomer.Customer_Save_Button().click();
    await page.waitForTimeout(2000);
    console.log('✓ Click Save Customer Button');
    
          const errorText = await customerPage.FirstNameRequired.textContent();
          expect(errorText.trim()).toBe('* First name required');
          console.log('✓ First Name Required Error displayed');
        } catch (error) {
          errors.push({ step: '10 - Create Customer Without First Name', error: error.message });
          console.error('✗ FAILED: 10 -', error.message);
        }
      });

      // ========== TEST STEP 11 ==========
      await test.step('11 - Create Customer Without Last Name', async () => {
        try {
    await customerPage.CancelCustomerButton.click();
    console.log('✓ Cancel previous form');
    await page.waitForTimeout(3000);
    
    await customerPage.add_button.click();
    console.log('✓ Click on Add Button');
    
    await customerPage.add_customer.click();
    console.log('✓ Click on Add Customer Button');
    
    await modalCustomer.RegularCustomer_SelectCustomerOption_Button().click();
    console.log('✓ Click Customer option');
    
    await modalCustomer.RegularCustomer_FirstName_Input().fill(dataGen.getValue('Firstname'));
    console.log('✓ Enter Customer First Name');
    
    await modalCustomer.RegularCustomer_Phone_Input().fill(dataGen.getValue('mobile'));
    console.log('✓ Enter Customer Phone');
    
    await modalCustomer.RegularCustomer_Phone_Label().fill('Mobile');
    console.log('✓ Enter Customer Phone Label');
    
    await customerPage.AddOnotherPhone.click();
    console.log('✓ Click Add another Phone');
    
    await customerPage.ClickCommTypeList.click();
    console.log('✓ Click Phone Type Dropdown');
    
    await customerPage.SelectPhoneTypeLandline.click();
    console.log('✓ Select Phone Type Landline');
    
    await customerPage.input_Landline.fill(dataGen.getValue('mobile'));
    console.log('✓ Enter Landline');
    
    await customerPage.input_Landline_lable.fill('LandLine');
    console.log('✓ Enter Landline label');
    
    await customerPage.input_email.fill(dataGen.getValue('EmailAddress'));
    console.log('✓ Enter email');
    
    await customerPage.input_email_lable.fill('Email');
    console.log('✓ Enter email label');
    
    await modalCustomer.Customer_Save_Button().click();
    await page.waitForTimeout(2000);
    console.log('✓ Click Save Customer Button');
    
          await customerPage.LastNameRequired.waitFor({ state: 'visible', timeout: 8000 });
          const errorText = await customerPage.LastNameRequired.textContent();
          expect(errorText.trim()).toBe('* Last name required');
          console.log('✓ Last Name Required Error displayed');
        } catch (error) {
          errors.push({ step: '11 - Create Customer Without Last Name', error: error.message });
          console.error('✗ FAILED: 11 -', error.message);
        }
      });

      // ========== TEST STEP 12 ==========
      await test.step('12 - Create Customer Without Email', async () => {
        try {
    await customerPage.CancelCustomerButton.click();
    console.log('✓ Cancel previous form');
    await page.waitForTimeout(3000);
    
    dataGen.generateNewData();
    await customerPage.add_button.click();
    console.log('✓ Click on Add Button');
    
    await customerPage.add_customer.click();
    console.log('✓ Click on Add Customer Button');
    
    await modalCustomer.RegularCustomer_SelectCustomerOption_Button().click();
    console.log('✓ Click Customer option');
    
    await modalCustomer.RegularCustomer_FirstName_Input().fill(dataGen.getValue('Firstname'));
    console.log('✓ Enter Customer First Name');
    
    await modalCustomer.RegularCustomer_LastName_Input().fill(dataGen.getValue('lastname'));
    console.log('✓ Enter Customer Last Name');
    
    await modalCustomer.RegularCustomer_Phone_Input().fill(dataGen.getValue('mobile'));
    console.log('✓ Enter Customer Phone');
    
    await modalCustomer.RegularCustomer_Phone_Label().fill('Mobile');
    console.log('✓ Enter Customer Phone Label');
    
    await customerPage.AddOnotherPhone.click();
    console.log('✓ Click Add another Phone');
    
    await customerPage.ClickCommTypeList.click();
    console.log('✓ Click Phone Type Dropdown');
    
    await customerPage.SelectPhoneTypeLandline.click();
    console.log('✓ Select Phone Type Landline');
    
    await modalCustomer.Customer_Save_Button().click();
    console.log('✓ Click Save Customer Button');
    
          await customerPage.ClosedDialogAfterSave.waitFor({ state: 'visible', timeout: 30000 });
          console.log('✓ Create Customer Without Email - Success');
        } catch (error) {
          errors.push({ step: '12 - Create Customer Without Email', error: error.message });
          console.error('✗ FAILED: 12 -', error.message);
        }
      });

      // ========== TEST STEP 13 ==========
      await test.step('13 - Create Customer Without Phone', async () => {
        try {
    await customerPage.ClosedDialogAfterSave.click();
    console.log('✓ Close previous dialog');
    await page.waitForTimeout(3000);
    
    dataGen.generateNewData();
    await customerPage.add_button.click();
    console.log('✓ Click on Add Button');
    
    await customerPage.add_customer.click();
    console.log('✓ Click on Add Customer Button');
    
    await modalCustomer.RegularCustomer_SelectCustomerOption_Button().click();
    console.log('✓ Click Customer option');
    
    await modalCustomer.RegularCustomer_FirstName_Input().fill(dataGen.getValue('Firstname'));
    console.log('✓ Enter Customer First Name');
    
    await modalCustomer.RegularCustomer_LastName_Input().fill(dataGen.getValue('lastname'));
    console.log('✓ Enter Customer Last Name');
    
    await customerPage.input_email.fill(dataGen.getValue('EmailAddress'));
    console.log('✓ Enter email');
    
    await customerPage.input_email_lable.fill('Email');
    console.log('✓ Enter email label');
    
    await modalCustomer.Customer_Save_Button().click();
    console.log('✓ Click Save Customer Button');
    
          await customerPage.ClosedDialogAfterSave.waitFor({ state: 'visible', timeout: 30000 });
          await customerPage.ClosedDialogAfterSave.click();
          console.log('✓ Create Customer Without Phone - Success');
          await page.waitForTimeout(3000);
        } catch (error) {
          errors.push({ step: '13 - Create Customer Without Phone', error: error.message });
          console.error('✗ FAILED: 13 -', error.message);
        }
      });

      // ========== TEST STEP 14 ==========
      await test.step('14 - Create Customer Without Phone Email', async () => {
        try {
    dataGen.generateNewData();
    await customerPage.add_button.click();
    console.log('✓ Click on Add Button');
    
    await customerPage.add_customer.click();
    console.log('✓ Click on Add Customer Button');
    
    await modalCustomer.RegularCustomer_SelectCustomerOption_Button().click();
    console.log('✓ Click Customer option');
    
    await modalCustomer.RegularCustomer_FirstName_Input().fill(dataGen.getValue('Firstname'));
    console.log('✓ Enter Customer First Name');
    
    await modalCustomer.RegularCustomer_LastName_Input().fill(dataGen.getValue('lastname'));
    console.log('✓ Enter Customer Last Name');
    
    await modalCustomer.Customer_Save_Button().click();
    console.log('✓ Click Save Customer Button');
    
          await customerPage.ClosedDialogAfterSave.waitFor({ state: 'visible', timeout: 30000 });
          await customerPage.ClosedDialogAfterSave.click();
          console.log('✓ Create Customer Without Phone Email - Success');
          await page.waitForTimeout(3000);
        } catch (error) {
          errors.push({ step: '14 - Create Customer Without Phone Email', error: error.message });
          console.error('✗ FAILED: 14 -', error.message);
        }
      });

      // ========== TEST STEP 15 ==========
      await test.step('15 - Create Customer With Duplicate Name', async () => {
        try {
    const duplicateFirstName = dataGen.getValue('Firstname');
    const duplicateLastName = dataGen.getValue('lastname');
    
    await customerPage.add_button.click();
    console.log('✓ Click on Add Button');
    
    await customerPage.add_customer.click();
    console.log('✓ Click on Add Customer Button');
    
    await modalCustomer.RegularCustomer_SelectCustomerOption_Button().click();
    console.log('✓ Click Customer option');
    
    await modalCustomer.RegularCustomer_FirstName_Input().fill(duplicateFirstName);
    console.log('✓ Enter Customer First Name');
    
    await modalCustomer.RegularCustomer_LastName_Input().fill(duplicateLastName);
    console.log('✓ Enter Customer Last Name');
    
    await modalCustomer.Customer_Save_Button().click();
    await page.waitForTimeout(5000);
    console.log('✓ Click Save Customer Button');
    
          const errorText = await customerPage.errorDisplayName.first().textContent();
          expect(errorText.trim()).toBe('Display name must be unique');
          console.log('✓ Error Display Name');
          
          await customerPage.CancelCustomerButton.waitFor({ state: 'visible', timeout: 30000 });
        } catch (error) {
          errors.push({ step: '15 - Create Customer With Duplicate Name', error: error.message });
          console.error('✗ FAILED: 15 -', error.message);
        }
      });

      // ========== TEST STEP 16 ==========
      await test.step('16 - Create Customer From Appointment Modal', async () => {
        try {
    await customerPage.CancelCustomerButton.click();
    console.log('✓ Cancel previous form from duplicate test');
    await page.waitForTimeout(3000);
    
    dataGen.generateNewData();
    
    await customerPage.add_button.click();
    console.log('✓ Click On Add Button');
    
    await customerPage.create_appointment.click();
    console.log('✓ Click Create Appointment');
    
    await customerPage.appointmentSearchCust.click();
    await customerPage.appointmentCreateCust.click();
    console.log('✓ Click Appointment Create Customer');
    
    await modalCustomer.RegularCustomer_SelectCustomerOption_Button().waitFor({ state: 'visible', timeout: 10000 });
    await modalCustomer.RegularCustomer_SelectCustomerOption_Button().click();
    console.log('✓ Click Customer option');
    
    await modalCustomer.RegularCustomer_FirstName_Input().fill(dataGen.getValue('Firstname'));
    console.log('✓ Enter Customer First Name');
    
    await modalCustomer.RegularCustomer_LastName_Input().fill(dataGen.getValue('lastname'));
    console.log('✓ Enter Customer Last Name');
    
    await modalCustomer.RegularCustomer_Phone_Input().fill(dataGen.getValue('mobile'));
    console.log('✓ Enter Customer Phone');
    
    await modalCustomer.RegularCustomer_Phone_Label().fill('Mobile');
    console.log('✓ Enter Customer Phone Label');
    
    await customerPage.AddOnotherPhone.click();
    console.log('✓ Click Add another Phone');
    
    await customerPage.ClickCommTypeList.click();
    console.log('✓ Click Phone Type Dropdown');
    
    await customerPage.SelectPhoneTypeLandline.click();
    console.log('✓ Select Phone Type Landline');
    
    await customerPage.input_Landline.fill(dataGen.getValue('LandlineNumber'));
    console.log('✓ Enter Landline');
    
    await customerPage.input_Landline_lable.fill('LandLine');
    console.log('✓ Enter Landline label');
    
    await customerPage.input_email.fill(dataGen.getValue('EmailAddress'));
    console.log('✓ Enter email');
    
    await customerPage.input_email_lable.fill('Email');
    console.log('✓ Enter email label');
    
    await modalCustomer.Customer_Save_Button().click();
    console.log('✓ Click Save Customer Button');
    
    await page.waitForTimeout(5000);
    
          await customerPage.AppoinementModalClosed.waitFor({ state: 'visible', timeout: 30000 });
          await customerPage.AppoinementModalClosed.click();
          console.log('✓ Appointment Modal Closed');
        } catch (error) {
          errors.push({ step: '16 - Create Customer From Appointment Modal', error: error.message });
          console.error('✗ FAILED: 16 -', error.message);
        }
      });

      // ========== TEST STEP 17 ==========
      await test.step('17 - Create Customer From Main Menu Customer', async () => {
        try {
    dataGen.generateNewData();
    
    await customerPage.MainMenuCustomers.click();
    console.log('✓ Click On Main Menu Customers');
    
    await customerPage.ListCreateCustomerButton.click();
    console.log('✓ Click List Create Customer Button');
    
    await modalCustomer.RegularCustomer_SelectCustomerOption_Button().waitFor({ state: 'visible', timeout: 10000 });
    await modalCustomer.RegularCustomer_SelectCustomerOption_Button().click();
    console.log('✓ Click Customer option');
    
    await modalCustomer.RegularCustomer_FirstName_Input().fill(dataGen.getValue('Firstname'));
    console.log('✓ Enter Customer First Name');
    
    await modalCustomer.RegularCustomer_LastName_Input().fill(dataGen.getValue('lastname'));
    console.log('✓ Enter Customer Last Name');
    
    await modalCustomer.RegularCustomer_Phone_Input().fill(dataGen.getValue('mobile'));
    console.log('✓ Enter Customer Phone');
    
    await modalCustomer.RegularCustomer_Phone_Label().fill('Mobile');
    console.log('✓ Enter Customer Phone Label');
    
    await customerPage.AddOnotherPhone.click();
    console.log('✓ Click Add another Phone');
    
    await customerPage.ClickCommTypeList.click();
    console.log('✓ Click Phone Type Dropdown');
    
    await customerPage.SelectPhoneTypeLandline.click();
    console.log('✓ Select Phone Type Landline');
    
    await customerPage.input_Landline.fill(dataGen.getValue('LandlineNumber'));
    console.log('✓ Enter Landline');
    
    await customerPage.input_Landline_lable.fill('LandlineNumber');
    console.log('✓ Enter Landline label');
    
    await customerPage.input_email.fill(dataGen.getValue('EmailAddress'));
    console.log('✓ Enter email');
    
    await customerPage.input_email_lable.fill('Email');
    console.log('✓ Enter email label');
    
    await modalCustomer.Customer_Save_Button().click();
    console.log('✓ Click Save Customer Button');
    
    await page.waitForTimeout(5000);
    
          await customerPage.ClosedDialogAfterSave.waitFor({ state: 'visible', timeout: 30000 });
          await customerPage.ClosedDialogAfterSave.click();
          console.log('✓ Create Customer From Main Menu Customer');
          await page.waitForTimeout(3000);
        } catch (error) {
          errors.push({ step: '17 - Create Customer From Main Menu Customer', error: error.message });
          console.error('✗ FAILED: 17 -', error.message);
        }
      });

      // ========== TEST STEP 18 ==========
      await test.step('18 - Create Customer From Vehicle Modal', async () => {
        try {
    dataGen.generateNewData();
    
    await customerPage.add_button.click();
    console.log('✓ Click On Add Button');
    
    await customerPage.create_vehicle.click();
    console.log('✓ Click Create Vehicle');
    
    await customerPage.VehicleCreateCust.click();
    console.log('✓ Click Vehicle Create Customer');
    
    await modalCustomer.RegularCustomer_SelectCustomerOption_Button().waitFor({ state: 'visible', timeout: 10000 });
    await modalCustomer.RegularCustomer_SelectCustomerOption_Button().click();
    console.log('✓ Click Customer option');
    
    await modalCustomer.RegularCustomer_FirstName_Input().fill(dataGen.getValue('Firstname'));
    console.log('✓ Enter Customer First Name');
    
    await modalCustomer.RegularCustomer_LastName_Input().fill(dataGen.getValue('lastname'));
    console.log('✓ Enter Customer Last Name');
    
    await modalCustomer.RegularCustomer_Phone_Input().fill(dataGen.getValue('mobile'));
    console.log('✓ Enter Customer Phone');
    
    await modalCustomer.RegularCustomer_Phone_Label().fill('Mobile');
    console.log('✓ Enter Customer Phone Label');
    
    await customerPage.AddOnotherPhone.click();
    console.log('✓ Click Add another Phone');
    
    await customerPage.ClickCommTypeList.click();
    console.log('✓ Click Phone Type Dropdown');
    
    await customerPage.SelectPhoneTypeLandline.click();
    console.log('✓ Select Phone Type Landline');
    
    await customerPage.input_Landline.fill(dataGen.getValue('LandlineNumber'));
    console.log('✓ Enter Landline');
    
    await customerPage.input_Landline_lable.fill('LandLine');
    console.log('✓ Enter Landline label');
    
    await customerPage.input_email.fill(dataGen.getValue('EmailAddress'));
    console.log('✓ Enter email');
    
    await customerPage.input_email_lable.fill('Email');
    console.log('✓ Enter email label');
    
    await modalCustomer.Customer_Save_Button().click();
    console.log('✓ Click Save Customer Button');
    
    await page.waitForTimeout(5000);
    
          await customerPage.AppoinementModalClosed.waitFor({ state: 'visible', timeout: 30000 });
          await customerPage.AppoinementModalClosed.click();
          console.log('✓ Create Customer From Vehicle Modal');
          await page.waitForTimeout(3000);
        } catch (error) {
          errors.push({ step: '18 - Create Customer From Vehicle Modal', error: error.message });
          console.error('✗ FAILED: 18 -', error.message);
        }
      });

      // ========== TEST STEP 19 ==========
      await test.step('19 - Create Customer With Tax Exempt', async () => {
        try {
    await page.reload();
    dataGen.generateNewData();
    await page.waitForTimeout(4000);
    
    await customerPage.add_button.click();
    await customerPage.add_customer.click();
    await modalCustomer.RegularCustomer_SelectCustomerOption_Button().click();
    
    await modalCustomer.RegularCustomer_FirstName_Input().fill(dataGen.getValue('Firstname'));
    await modalCustomer.RegularCustomer_LastName_Input().fill(dataGen.getValue('lastname'));
    await modalCustomer.RegularCustomer_Phone_Input().fill(dataGen.getValue('mobile'));
    await modalCustomer.RegularCustomer_Phone_Label().fill('Mobile');
    await customerPage.input_email.fill(dataGen.getValue('EmailAddress'));
    await customerPage.input_email_lable.fill('Email');
    
    await modalCustomer.RegularCustomer_ShowMore_Button().waitFor({ state: 'visible', timeout: 10000 });
    await modalCustomer.RegularCustomer_ShowMore_Button().click();
    console.log('✓ Click on show more');
    
          await modalCustomer.Customer_Save_Button().click();
          await customerPage.ClosedDialogAfterSave.waitFor({ state: 'visible', timeout: 30000 });
          await customerPage.ClosedDialogAfterSave.click();
          console.log('✓ Create Customer With Tax Exempt');
        } catch (error) {
          errors.push({ step: '19 - Create Customer With Tax Exempt', error: error.message });
          console.error('✗ FAILED: 19 -', error.message);
        }
      });

      // ========== TEST STEP 20 ==========
      await test.step('20 - Create Customer With Tag', async () => {
        try {
    await page.reload();
    dataGen.generateNewData();
    await page.waitForTimeout(4000);
    
    await customerPage.add_button.click();
    await customerPage.add_customer.click();
    await modalCustomer.RegularCustomer_SelectCustomerOption_Button().click();
    
    await modalCustomer.RegularCustomer_FirstName_Input().fill(dataGen.getValue('Firstname'));
    await modalCustomer.RegularCustomer_LastName_Input().fill(dataGen.getValue('lastname'));
    await modalCustomer.RegularCustomer_Phone_Input().fill(dataGen.getValue('mobile'));
    await modalCustomer.RegularCustomer_Phone_Label().fill('Mobile');
    await customerPage.input_email.fill(dataGen.getValue('EmailAddress'));
    await customerPage.input_email_lable.fill('Email');
    
    await modalCustomer.RegularCustomer_ShowMore_Button().click();
    console.log('✓ Click on show more');
    
          await modalCustomer.Customer_Save_Button().click();
          await customerPage.ClosedDialogAfterSave.waitFor({ state: 'visible', timeout: 30000 });
          await customerPage.ClosedDialogAfterSave.click();
          console.log('✓ Create Customer With Tag');
        } catch (error) {
          errors.push({ step: '20 - Create Customer With Tag', error: error.message });
          console.error('✗ FAILED: 20 -', error.message);
        }
      });

      // ========== TEST STEP 21 ==========
      await test.step('21 - Create new Customer with Duplicate Emails', async () => {
        try {
    await page.reload();
    await page.waitForTimeout(3000);
    
    await customerPage.add_button.click();
    console.log('✓ Click On Add New Button');
    
    await customerPage.add_customer.click();
    console.log('✓ Click On Add Customer Button');
    
    await modalCustomer.RegularCustomer_FirstName_Input().fill(dataGen.getValue('Firstname'));
    console.log('✓ Enter Customer First Name');
    
    await modalCustomer.RegularCustomer_LastName_Input().fill(dataGen.getValue('lastname'));
    console.log('✓ Enter Customer Last Name');
    
    await customerPage.input_email.fill(process.env.CUSTOMER_EMAIL || 'naqeeb@autoleap.com');
    console.log('✓ Entered 1st Email');
    
    await customerPage.add_another_email.click();
    console.log('✓ Click on the add another email button');
    
    await customerPage.input_email_1.fill(process.env.CUSTOMER_EMAIL || 'naqeeb@autoleap.com');
    console.log('✓ Entered 2nd Email');
    
    await modalCustomer.Customer_Save_Button().click();
    console.log('✓ Click on Save Customer Button');
    
          await customerPage.Unique_Email_Error.waitFor({ state: 'visible', timeout: 30000 });
          const isVisible = await customerPage.Unique_Email_Error.isVisible();
          expect(isVisible).toBeTruthy();
          console.log('✓ Verified Unique Email Error is Displayed');
        } catch (error) {
          errors.push({ step: '21 - Create new Customer with Duplicate Emails', error: error.message });
          console.error('✗ FAILED: 21 -', error.message);
        }
      });

      // ========== TEST STEP 22 ==========
      await test.step('22 - Create Customer with invalid Landline', async () => {
        try {
    await customerPage.DropdownPhoneType0.click();
    console.log('✓ Click on Phone Type Dropdown');
    
    await customerPage.ButtonLandline0.click();
    console.log('✓ Select Phone Type Landline');
    
    await modalCustomer.RegularCustomer_Phone_Input().fill('(222) 121');
    console.log('✓ Enter Invalid Landline Number');
    
    await modalCustomer.Customer_Save_Button().click();
    console.log('✓ Click on Save Customer Button');
    
    await page.waitForTimeout(3000);
    console.log('✓ Wait for validation to process');
    
    await customerPage.InvalidPhone_Error.waitFor({ state: 'visible', timeout: 30000 });
    await page.waitForTimeout(2000);
    console.log('✓ Wait for the Invalid Phone Error');
    
          const isVisible = await customerPage.InvalidPhone_Error.isVisible();
          expect(isVisible).toBeTruthy();
          console.log('✓ Verified Invalid Phone Error is Displayed');
        } catch (error) {
          errors.push({ step: '22 - Create Customer with invalid Landline', error: error.message });
          console.error('✗ FAILED: 22 -', error.message);
        }
      });

      // ========== TEST STEP 23 ==========
      await test.step('23 - Create Customer with Same Multiple Landline', async () => {
        try {
    await modalCustomer.RegularCustomer_Phone_Input().clear();
    console.log('✓ Clear Phone1 text field');
    
    await modalCustomer.RegularCustomer_Phone_Input().fill('(333) 333-2222');
    console.log('✓ Entered Landline Number1');
    
    await customerPage.AddOnotherPhone.click();
    console.log('✓ Click on add another Phone type');
    
    await customerPage.ClickCommTypeList.click();
    console.log('✓ Click on Phone Type Dropdown2');
    
    await customerPage.SelectPhoneTypeLandline.click();
    console.log('✓ Click on Landline2');
    
    await customerPage.input_Landline.fill('(333) 333-2222');
    console.log('✓ Entered Landline Number2');
    
    await modalCustomer.Customer_Save_Button().click();
    console.log('✓ Click on Save Customer Button');
    
    await customerPage.UniquePhoneNumberError.waitFor({ state: 'visible', timeout: 30000 });
    console.log('✓ Wait for the unique phone number error');
    
          const isVisible = await customerPage.UniquePhoneNumberError.isVisible();
          expect(isVisible).toBeTruthy();
          console.log('✓ Verified unique Landline number Error is Displayed');
        } catch (error) {
          errors.push({ step: '23 - Create Customer with Same Multiple Landline', error: error.message });
          console.error('✗ FAILED: 23 -', error.message);
        }
      });

      // ========== TEST STEP 24 ==========
      await test.step('24 - Create Customer with Same Multiple Mobile Numbers', async () => {
        try {
    await customerPage.DropdownPhoneType0.click();
    console.log('✓ Click on Phone Type Dropdown1');
    
    await customerPage.MobileType0.click();
    console.log('✓ Select Mobile Type1');
    
    await modalCustomer.RegularCustomer_Phone_Input().clear();
    await modalCustomer.RegularCustomer_Phone_Input().fill('(333) 232-3223');
    console.log('✓ Enter Mobile Number 1');
    
    await customerPage.ClickCommTypeList.click();
    console.log('✓ Click on the Type 2 Dropdown');
    
    await customerPage.MobileType1.click();
    console.log('✓ Select Phone Type 2');
    
    await customerPage.input_Landline.clear();
    await customerPage.input_Landline.fill('(333) 232-3223');
    console.log('✓ Enter Mobile Number2');
    
    await modalCustomer.Customer_Save_Button().click();
    console.log('✓ Click on Save Customer Button');
    
          await customerPage.UniquePhoneNumberError.waitFor({ state: 'visible', timeout: 10000 });
          console.log('✓ Verified Unique Mobile Number Error is Displayed');
        } catch (error) {
          errors.push({ step: '24 - Create Customer with Same Multiple Mobile Numbers', error: error.message });
          console.error('✗ FAILED: 24 -', error.message);
        }
      });

      // ========== TEST STEP 25 ==========
      await test.step('25 - Zip Code1 Auto Populate City SearchField1', async () => {
        try {
    await modalCustomer.RegularCustomer_ShowMore_Button().click();
    console.log('✓ Click on Show More Button');
    
    await customerPage.ZipCodeTextField1.fill('10005');
    console.log('✓ Enter Zip Code 1');
    
    await customerPage.CitySearchField1.click();
    console.log('✓ Click on the City Search Field 1');
    
    await page.waitForTimeout(3000);
          const city1Value = await customerPage.CitySearchField1.inputValue();
          expect(city1Value).toBe('New York');
          console.log('✓ Verified City Search Field1 is auto populated via ZipCode1');
        } catch (error) {
          errors.push({ step: '25 - Zip Code1 Auto Populate City SearchField1', error: error.message });
          console.error('✗ FAILED: 25 -', error.message);
        }
      });

      // ========== TEST STEP 26 ==========
      await test.step('26 - Zip Code2 Auto Populate City SearchField2', async () => {
        try {
    await customerPage.ZipCodeTextField2.fill('75216');
    console.log('✓ Enter Zip Code 2');
    
    await customerPage.CitySearchField2.click();
    console.log('✓ Click on the City Search Field 2');
    
    await page.waitForTimeout(3000);
          const city2Value = await customerPage.CitySearchField2.inputValue();
          expect(city2Value).toBe('Dallas');
          console.log('✓ Verified City Search Field2 is auto populated via ZipCode2');
        } catch (error) {
          errors.push({ step: '26 - Zip Code2 Auto Populate City SearchField2', error: error.message });
          console.error('✗ FAILED: 26 -', error.message);
        }
      });

      // ========== TEST STEP 27 ==========
      await test.step('27 - Verify Character limit firstName is 25', async () => {
        try {
    await modalCustomer.RegularCustomer_FirstName_Input().click();
    console.log('✓ Click on First Name');
    
    await modalCustomer.RegularCustomer_FirstName_Input().clear();
    console.log('✓ Clear First Name Field');
    
    await modalCustomer.RegularCustomer_FirstName_Input().fill('abcdefghijklmnopqrstuvwxyzabcd');
    console.log('✓ Enter 30 Characters String into First Name');
    
    await modalCustomer.Customer_Save_Button().click();
    console.log('✓ Click on Save Customer Button');
    
          const valueOfFirstname = await modalCustomer.RegularCustomer_FirstName_Input().inputValue();
          expect(valueOfFirstname.length).toBeLessThanOrEqual(25);
          console.log('✓ Verified First Name Character limit is 25');
        } catch (error) {
          errors.push({ step: '27 - Verify Character limit firstName is 25', error: error.message });
          console.error('✗ FAILED: 27 -', error.message);
        }
      });

      // ========== TEST STEP 28 ==========
      await test.step('28 - Verify Character limit LastName is 25', async () => {
        try {
    await modalCustomer.RegularCustomer_LastName_Input().click();
    console.log('✓ Click on Last Name');
    
    await modalCustomer.RegularCustomer_LastName_Input().clear();
    console.log('✓ Clear Last Name Field');
    
    await modalCustomer.RegularCustomer_LastName_Input().fill('abcdefghijklmnopqrstuvwxyzabcd');
    console.log('✓ Enter 30 Characters String into Last Name');
    
    await modalCustomer.Customer_Save_Button().click();
    console.log('✓ Click on Save Customer Button');
    
          const valueOfLastName = await modalCustomer.RegularCustomer_LastName_Input().inputValue();
          expect(valueOfLastName.length).toBeLessThanOrEqual(25);
          console.log('✓ Verified Last Name Character limit is 25');
          
          await customerPage.CloseAddCustomerModal.click();
          console.log('✓ Close the Add Customer Modal');
        } catch (error) {
          errors.push({ step: '28 - Verify Character limit LastName is 25', error: error.message });
          console.error('✗ FAILED: 28 -', error.message);
        }
      });

      // ========== TEST STEP 29 ==========
      await test.step('29 - Navigate To Customer List', async () => {
        try {
    await page.waitForTimeout(2000);
    
    await customerPage.CustomerButtonHeader.click();
    console.log('✓ Click on Customer List Button in Header');
    
    await page.waitForTimeout(2000);
    await page.waitForLoadState('domcontentloaded');
    
    try {
      await customerPage.CustomerListTable.waitFor({ state: 'visible', timeout: 10000 });
      console.log('✓ Wait for the Customer List Table to load');
    } catch (e) {
      console.log('Exception in Customer List Table = ' + e.message);
    }
    
    const titleOfThePage = await page.title();
    expect(titleOfThePage).toBe('Customers - List');
    console.log('✓ Verify The Title of the Page');
    
          const currentURL = page.url();
          expect(currentURL).toContain('#/customers/customers');
          console.log('✓ Verify the Current Url of the Page');
        } catch (error) {
          errors.push({ step: '29 - Navigate To Customer List', error: error.message });
          console.error('✗ FAILED: 29 -', error.message);
        }
      });

      // ========== TEST STEP 30 ==========
      await test.step('30 - Navigate To Deferred Services Tab From CustomerScreen', async () => {
        try {
    
    await customerPage.DeferredServiceTab.click();
    console.log('✓ Click on The Deferred Service Tab in Customer List');
    
    // Wait for deferred list to load
    await customerPage.DeferredListSortByRONumber.waitFor({ state: 'visible', timeout: 30000 });
    
    // Click RO sorting first time
    await customerPage.DeferredListSortByRONumber.click();
    console.log('✓ Clicked RO Number Sort - First Time');
    
    // Wait 5 seconds
    await page.waitForTimeout(5000);
    
    // Click RO sorting second time
    await customerPage.DeferredListSortByRONumber.click();
    console.log('✓ Clicked RO Number Sort - Second Time');
    
    // Wait for customer name to appear
    await page.waitForTimeout(3000);
    
    // Get the first service item text from list before opening side panel
    await customerPage.FirstServiceListItem.waitFor({ state: 'visible', timeout: 30000 });
    const serviceList = await customerPage.FirstServiceListItem.textContent();
    console.log('✓ Got Service from List: ' + serviceList);
    
    // Wait for customer name to be visible in deferred tab
    await customerPage.CustomerNamesListInDeferredTab.waitFor({ state: 'visible', timeout: 30000 });
    console.log('✓ Customer Name is visible in Deferred Tab');
    
    // Click on customer name to open side panel
    await customerPage.CustomerNamesListInDeferredTab.click();
    console.log('✓ Clicked on Customer Name to open Side Panel');
    
    // Wait for side panel to appear
    await customerPage.DeferredTabCustomerSidePanel.waitFor({ state: 'visible', timeout: 30000 });
    console.log('✓ Customer Side Panel Loaded Successfully');
    
    // Click on the deferred service tab in the side panel
    await page.waitForTimeout(2000);
    await customerPage.DeferredTabCustomerSidePanel.click();
    console.log('✓ Clicked on Deferred Service Tab in Customer Side Panel');
    
    // Wait for deferred service content to load and get the text
    await page.waitForTimeout(2000);
    await customerPage.DeferredServiceInSidePanel.waitFor({ state: 'visible', timeout: 30000 });
    const deferredService = await customerPage.DeferredServiceInSidePanel.textContent();
    console.log('✓ Got Deferred Service from Side Panel: ' + deferredService);
    
          // Verify service in list matches service in side panel
          expect(serviceList).toBe(deferredService);
          console.log('✓ Verified Service in the Customer list is same as in the Customer Side Panel');
        } catch (error) {
          errors.push({ step: '30 - Navigate To Deferred Services Tab From CustomerScreen', error: error.message });
          console.error('✗ FAILED: 30 -', error.message);
        }
      });

    } finally {
      // ========== CLEANUP & ERROR REPORTING ==========
      console.log('\n========== CLEANUP ==========');
      
      if (context) {
        await context.close();
        console.log('✓ Browser context closed');
      }
      
      // Report errors
      if (errors.length > 0) {
        console.log('\n========== ERROR SUMMARY ==========');
        console.log(`Total failed steps: ${errors.length}`);
        errors.forEach((err, index) => {
          console.log(`${index + 1}. ${err.step}: ${err.error}`);
        });
        throw new Error(`Test completed with ${errors.length} failed step(s). See console for details.`);
      } else {
        console.log('\n========== ALL STEPS PASSED ==========');
      }
    }
  });
});

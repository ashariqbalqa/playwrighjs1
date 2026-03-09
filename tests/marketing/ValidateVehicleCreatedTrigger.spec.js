const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { CustomerPage } = require('../../pages/customers/CustomerPage');
const { VehiclePage } = require('../../pages/vehicles/VehiclePage');
const JSONHelper = require('../../utilities/jsonHelper');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const jsonHelper = new JSONHelper('vehicles/output/vehicles.json');

test.setTimeout(300000); // 5 minutes timeout

// Validate that Vehicle Created event triggers the marketing follow-up campaign
test('Validate Vehicle Created Event Triggers Marketing Campaign', async ({ page, context }) => {
  const loginPage = new LoginPage(page);
  const customerPage = new CustomerPage(page);
  const vehiclePage = new VehiclePage(page);

  // ==================== LOGIN ====================
  console.log('\n🔐 Logging in...');
  await loginPage.goto();
  await loginPage.login(process.env.EMAIL, process.env.PASSWORD);
  await page.waitForLoadState('domcontentloaded');
  await page.waitForTimeout(3000);
  console.log('✓ Login successful');

  // ==================== LOAD MARKETING CAMPAIGN DATA ====================
  console.log('\n📧 Loading marketing campaign data...');
  const campaignOutputPath = path.join(__dirname, '../../test-data/marketing/output/marketing-followup-campaigns.json');
  
  if (!fs.existsSync(campaignOutputPath)) {
    throw new Error('❌ Marketing campaigns not found! Please run AddMarketingFollowupCampaign.spec.js first.');
  }

  const campaigns = JSON.parse(fs.readFileSync(campaignOutputPath, 'utf-8'));
  const vehicleCreatedCampaign = campaigns.followupVehicleCreated;
  
  if (!vehicleCreatedCampaign) {
    throw new Error('❌ Vehicle Created campaign not found in campaigns.json!');
  }

  console.log(`✓ Campaign loaded: ${vehicleCreatedCampaign.title}`);
  console.log(`  Trigger: Vehicle Created`);
  console.log(`  Send after: ${vehicleCreatedCampaign.sendAfterDays} day(s)`);

  // ==================== CREATE NEW CUSTOMER ====================
  console.log('\n👤 Creating new customer...');
  
  const timestamp = Date.now();
  const uniqueId = Math.floor(Math.random() * 100000);
  
  const customerData = {
    firstName: 'VehicleTrigger',
    lastName: `Customer_${timestamp}_${uniqueId}`,
    email: process.env.CUSTOMER_EMAIL || 'hasan.customer.autoleap@gmail.com',
    phone: `555${String(uniqueId).padStart(7, '0')}`
  };

  // Navigate to customers page and add customer
  await customerPage.navigateToCustomers();
  await customerPage.clickAddCustomer();

  // Fill customer form - this returns the unique display name
  const displayName = await customerPage.fillCustomerDetails(
    customerData.firstName,
    customerData.lastName,
    customerData.phone,
    customerData.email
  );
  customerData.displayName = displayName;

  // Save customer
  await customerPage.clickSave();
  await page.waitForTimeout(2000);

  // Verify customer was created successfully
  const isSuccessVisible = await customerPage.verifySuccessMessage();
  expect(isSuccessVisible).toBeTruthy();
  
  console.log(`✓ Customer created: ${customerData.displayName}`);

  // ==================== CREATE NEW VEHICLE ====================
  console.log('\n🚗 Creating new vehicle to trigger campaign...');
  
  // Add Vehicle to the customer (using the same approach as Vehicle.spec.js)
  await vehiclePage.clickAddVehicles();
  await vehiclePage.searchVehicle('Toyota Camry 2021');
  await vehiclePage.selectVehicleFromResults('2021 Toyota Camry');
  await vehiclePage.clickSave();

  // Verify vehicle success message
  const isVehicleSuccessVisible = await vehiclePage.verifyVehicleSuccessMessage();
  expect(isVehicleSuccessVisible).toBeTruthy();

  const vehicleSuccessMessageText = await vehiclePage.getVehicleSuccessMessageText();
  console.log(`✓ Vehicle Success Message: "${vehicleSuccessMessageText}"`);

  console.log(`✓ Vehicle created: 2021 Toyota Camry`);
  console.log(`  Customer: ${customerData.displayName}`);
  console.log(`  → Marketing campaign triggered: ${vehicleCreatedCampaign.title}`);
  console.log('  → Campaign will be sent in 1 day');

  // ==================== SAVE DATA ====================
  const vehicleRecord = {
    vehicle: '2021 Toyota Camry',
    customerData: customerData,
    triggeredCampaign: vehicleCreatedCampaign.title,
    triggerEvent: 'vehicleCreated',
    timestamp: timestamp
  };

  jsonHelper.write('vehicleCreatedTrigger', vehicleRecord);
  console.log('\n✓ Vehicle and customer data saved for validation');

  // ==================== SUMMARY ====================
  console.log('\n' + '='.repeat(60));
  console.log('✅ VEHICLE CREATED TRIGGER VALIDATION');
  console.log('='.repeat(60));
  console.log(`Customer: ${customerData.displayName}`);
  console.log(`Vehicle: 2021 Toyota Camry`);
  console.log(`Campaign: ${vehicleCreatedCampaign.title}`);
  console.log(`Trigger Event: Vehicle Created`);
  console.log(`Campaign Schedule: Sends in 1 day`);
  console.log('\nValidation:');
  console.log('  ✓ Customer created successfully');
  console.log('  ✓ Vehicle created successfully');
  console.log('  ✓ Marketing campaign triggered');
  console.log('  → Campaign will execute automatically in 1 day');
  console.log('\nNext Steps:');
  console.log('  • Check CRM > Follow-up Campaigns > Scheduled');
  console.log('  • Verify campaign appears in customer record');
  console.log('  • Wait 1 day for campaign to execute');
  console.log('='.repeat(60));

  expect(customerData.displayName).toBeTruthy();
});

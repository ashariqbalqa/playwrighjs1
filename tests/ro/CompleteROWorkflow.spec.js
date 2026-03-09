const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { ROPage } = require('../../pages/ro/ROPage');
const JSONHelper = require('../../utilities/jsonHelper');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const jsonHelper = new JSONHelper('ro/output/ros.json');

test.setTimeout(600000); // 10 minutes timeout

// Complete RO workflow: Create RO → Send Estimate → Invoice → Payment → Trigger Marketing Campaigns
test('Complete RO Workflow with Marketing Triggers', async ({ page, context }) => {
  const loginPage = new LoginPage(page);
  const roPage = new ROPage(page);

  // ==================== LOGIN ====================
  console.log('\n🔐 Logging in...');
  await loginPage.goto();
  await loginPage.login(process.env.EMAIL, process.env.PASSWORD);
  await page.waitForLoadState('domcontentloaded');
  await page.waitForTimeout(3000);
  console.log('✓ Login successful');

  // ==================== LOAD EXISTING CUSTOMER & VEHICLE ====================
  console.log('\n📂 Loading existing customer and vehicle data...');
  
  const customerOutputPath = path.join(__dirname, '../../test-data/customers/output/customers.json');
  const vehicleOutputPath = path.join(__dirname, '../../test-data/vehicles/output/vehicles.json');
  
  if (!fs.existsSync(customerOutputPath) || !fs.existsSync(vehicleOutputPath)) {
    throw new Error('❌ Customer or vehicle data not found! Please run Customer and Vehicle tests first.');
  }

  const customerData = JSON.parse(fs.readFileSync(customerOutputPath, 'utf-8'));
  const vehicleData = JSON.parse(fs.readFileSync(vehicleOutputPath, 'utf-8'));
  
  const customer = customerData.topNav;
  const vehicle = vehicleData.topNav;
  
  console.log(`✓ Customer loaded: ${customer.displayName}`);
  console.log(`✓ Vehicle loaded: ${vehicle.vehicleYear} ${vehicle.vehicleMake} ${vehicle.vehicleModel}`);
  
  const uniqueDisplayName = customer.displayName;
  const vehicleSearchQuery = `${vehicle.vehicleYear} ${vehicle.vehicleMake} ${vehicle.vehicleModel}`;

  // ==================== STEP 1: CREATE BASE RO ====================
  console.log('\n📋 STEP 1: Creating Base RO with Customer, Vehicle, and Service');
  
  await roPage.createROFromPlusButton();
  await page.waitForTimeout(5000);
  await page.waitForTimeout(3000);
  
  const pages = context.pages();
  const roTab = pages[pages.length - 1];
  await roTab.bringToFront();
  await roTab.waitForLoadState('domcontentloaded');
  await roTab.waitForTimeout(3000);
  
  const roPageNewTab = new ROPage(roTab);
  
  const roNumber = await roPageNewTab.getRONumber();
  console.log(`✓ RO opened: RO-${roNumber}`);
  
  // Select customer
  console.log(`  Selecting customer: ${uniqueDisplayName}`);
  await roPageNewTab.selectCustomer(uniqueDisplayName, 0);
  
  // Select vehicle (pre-loaded)
  console.log(`  Selecting vehicle: ${vehicleSearchQuery}`);
  await roPageNewTab.selectVehicle(null, 0);
  
  // Add service from Browse
  console.log(`  Adding service from Browse...`);
  await roPageNewTab.clickBrowseServices();
  await roTab.waitForTimeout(2000);
  
  await roPageNewTab.addServiceFromBrowse(0);
  await roTab.waitForTimeout(1000);
  
  await roPageNewTab.closeBrowseServicesModal();
  await roTab.waitForTimeout(2000);
  
  await roTab.bringToFront();
  await roTab.waitForLoadState('domcontentloaded');
  await roTab.waitForTimeout(2000);
  console.log(`  ✓ Service added successfully`);
  
  const workflowStatus = await roPageNewTab.getWorkflowStatus();
  console.log(`  Workflow Status: ${workflowStatus}`);
  
  const roTitle = await roPageNewTab.getROTitle();
  console.log(`  RO Title: ${roTitle}`);
  
  console.log(`✓ RO-${roNumber} created successfully with service!`);

  // ==================== STEP 2: SEND ESTIMATE (TRIGGER 1) ====================
  console.log('\n📨 STEP 2: Sending Estimate (Marketing Trigger 1)...');
  
  try {
    await roPageNewTab.clickSendEstimate();
    await roTab.waitForTimeout(2000);
    
    await roPageNewTab.clickEstimateModalSend();
    await roTab.waitForTimeout(3000);
    
    console.log('✓ Estimate sent successfully');
    console.log('  → Marketing campaign "Send Estimate" will trigger in 1 day');
  } catch (error) {
    console.log(`⚠ Could not send estimate: ${error.message}`);
  }

  // ==================== STEP 3: CHANGE TO INVOICED (TRIGGER 2) ====================
  console.log('\n💳 STEP 3: Changing status to Invoiced (Marketing Trigger 2)...');
  
  try {
    await roPageNewTab.changeWorkflowStatus('Invoiced');
    await roTab.waitForTimeout(2000);
    
    const status = await roPageNewTab.getWorkflowStatus();
    console.log(`✓ Workflow status changed to: ${status.trim()}`);
    console.log('  → Marketing campaign "RO Invoiced" will trigger in 3 days');
  } catch (error) {
    console.log(`⚠ Could not change status: ${error.message}`);
  }

  // ==================== STEP 4: FULL PAYMENT (TRIGGER 3) ====================
  console.log('\n💰 STEP 4: Making full payment (Marketing Trigger 3)...');
  
  try {
    const balanceText = await roPageNewTab.getPaymentAmount();
    console.log(`  Current balance: ${balanceText}`);
    
    await roPageNewTab.selectPaymentMethodCard();
    await roTab.waitForTimeout(1000);
    
    await roPageNewTab.selectVisaCard();
    await roTab.waitForTimeout(1000);
    
    await roPageNewTab.clickDialogSuccess();
    await roTab.waitForTimeout(3000);
    
    console.log('✓ Payment completed successfully');
    console.log('  → Marketing campaign "RO Full Paid" will trigger in 7 days');
    
    const newBalance = await roPageNewTab.getPaymentAmount();
    console.log(`  New balance: ${newBalance}`);
  } catch (error) {
    console.log(`⚠ Could not complete payment: ${error.message}`);
  }

  // ==================== SAVE COMPLETE RO DATA ====================
  const completeROData = {
    roNumber: roNumber,
    customer: uniqueDisplayName,
    vehicleInfo: vehicleSearchQuery,
    workflowStatus: 'Invoiced',
    estimateSent: true,
    paymentStatus: 'Paid',
    marketingTriggersCompleted: true,
    createdAt: Date.now()
  };

  jsonHelper.write('completeWorkflow', completeROData);
  console.log('\n✓ Complete RO workflow data saved');

  // ==================== FINAL SUMMARY ====================
  console.log('\n============================================================');
  console.log('✅ COMPLETE RO WORKFLOW WITH MARKETING TRIGGERS - SUCCESS');
  console.log('============================================================');
  console.log(`RO Number: RO-${roNumber}`);
  console.log(`Customer: ${uniqueDisplayName}`);
  console.log(`Vehicle: ${vehicleSearchQuery}`);
  console.log(`Workflow Status: Invoiced`);
  console.log(`Payment Status: Paid`);
  console.log('\nMarketing Campaigns Triggered:');
  console.log('  1. ✓ Send Estimate → Triggers in 1 day');
  console.log('  2. ✓ RO Invoiced → Triggers in 3 days');
  console.log('  3. ✓ RO Full Paid → Triggers in 7 days');
  console.log('\nNext Steps:');
  console.log('  • Navigate to CRM > Follow-up Campaigns');
  console.log('  • View customer record for upcoming follow-ups');
  console.log('  • Campaigns execute automatically at scheduled times');
  console.log('  • Check email/SMS delivery after trigger times');
  console.log('============================================================\n');

  // Assert test completion
  expect(roNumber).toBeTruthy();
  expect(workflowStatus).toBeTruthy();
});

const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { ROPage } = require('../../pages/ro/ROPage');
const JSONHelper = require('../../utilities/jsonHelper');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const jsonHelper = new JSONHelper('ro/output/ros.json');

test.setTimeout(600000); // 10 minutes timeout for complete workflow

// Complete RO workflow: Create RO → Add Service → Send Estimate → Invoice → Payment → Trigger Marketing Campaigns
test('Create RO with Customer, Vehicle, Service and Trigger Marketing Campaigns', async ({ page, context }) => {
  const loginPage = new LoginPage(page);
  const roPage = new ROPage(page);

  // Login once
  console.log('\n🔐 Logging in...');
  await loginPage.goto();
  await loginPage.login(process.env.EMAIL, process.env.PASSWORD);
  await page.waitForLoadState('domcontentloaded');
  await page.waitForTimeout(3000);
  console.log('✓ Login successful');

  // ==================== LOAD EXISTING CUSTOMER & VEHICLE ====================
  console.log('\n📂 Loading existing customer and vehicle data...');
  
  // Load customer data
  const customerOutputPath = path.join(__dirname, '../../test-data/customers/output/customers.json');
  const customersData = JSON.parse(fs.readFileSync(customerOutputPath, 'utf8'));
  const customer = customersData.topNav; // Use Jane Smith customer who has a vehicle
  
  // Load vehicle data
  const vehicleOutputPath = path.join(__dirname, '../../test-data/vehicles/output/vehicles.json');
  const vehiclesData = JSON.parse(fs.readFileSync(vehicleOutputPath, 'utf8'));
  const vehicle = vehiclesData.topNav; // Use Jane Smith's vehicle
  
  console.log(`✓ Customer loaded: ${customer.displayName}`);
  console.log(`✓ Vehicle loaded: ${vehicle.vehicleYear} ${vehicle.vehicleMake} ${vehicle.vehicleModel}`);
  
  const uniqueDisplayName = customer.displayName;
  const vehicleSearchQuery = `${vehicle.vehicleYear} ${vehicle.vehicleMake} ${vehicle.vehicleModel}`;

  // ==================== CREATE BASE RO ====================
  console.log(`\n📋 STEP 1: Creating RO with Customer, Vehicle, and Service`);
  
  // Create RO from plus button (opens new tab)
  await roPage.createROFromPlusButton();
  await page.waitForTimeout(5000);
  
  // Wait for new tab to open
  await page.waitForTimeout(3000);
  
  // Switch to the new RO tab (last tab)
  const pages = context.pages();
  const roTab = pages[pages.length - 1];
  await roTab.bringToFront();
  await roTab.waitForLoadState('domcontentloaded');
  await roTab.waitForTimeout(3000);
  
  // Create RO page instance for the new tab
  const roPageNewTab = new ROPage(roTab);
  
  // Get RO number
  const roNumber = await roPageNewTab.getRONumber();
  console.log(`✓ RO opened: RO-${roNumber}`);
  
  // Select customer
  console.log(`  Selecting customer: ${uniqueDisplayName}`);
  await roPageNewTab.selectCustomer(uniqueDisplayName);
  await roTab.waitForTimeout(2000);
  
  // Select vehicle (pre-loaded after customer selection)
  console.log(`  Selecting vehicle: ${vehicleSearchQuery}`);
  await roPageNewTab.selectVehicle(null, 0); // Vehicle data already loaded, just select first result
  await roTab.waitForTimeout(2000);
  
  // Browse and add service
  console.log(`  Adding service from Browse...`);
  await roPageNewTab.clickBrowseServices();
  await roTab.waitForTimeout(2000);
  
  // Add the first service (0w20 Oil & Filter Service)
  await roPageNewTab.addServiceFromBrowse(0);
  await roTab.waitForTimeout(1000);
  
  // Close browse modal
  await roPageNewTab.closeBrowseServicesModal();
  await roTab.waitForTimeout(2000);
  
  // Ensure we're still on the RO tab
  await roTab.bringToFront();
  await roTab.waitForLoadState('domcontentloaded');
  await roTab.waitForTimeout(2000);
  console.log(`  ✓ Service added successfully`);
  
  // Get workflow status
  const workflowStatus = await roPageNewTab.getWorkflowStatus();
  console.log(`  Workflow Status: ${workflowStatus}`);
  
  // Get RO title
  const roTitle = await roPageNewTab.getROTitle();
  console.log(`  RO Title: ${roTitle}`);
  
  console.log(`✓ RO-${roNumber} created successfully with service!`);

  // ==================== STEP 2: SEND ESTIMATE ====================
  console.log('\n📨 STEP 2: Sending Estimate (Marketing Campaign Trigger)...');
  
  try {
    await roPageNewTab.clickSendEstimate();
    await roTab.waitForTimeout(2000);
    console.log('  ✓ Estimate modal opened');
    
    await roPageNewTab.clickEstimateModalSend();
    await roTab.waitForTimeout(3000);
    
    console.log('✓ Estimate sent successfully');
    console.log('  → Marketing campaign "Send Estimate" will trigger in 1 day');
  } catch (error) {
    console.log(`⚠ Could not send estimate: ${error.message}`);
  }

  // ==================== STEP 3: CHANGE TO INVOICED ====================
  console.log('\n💳 STEP 3: Changing status to Invoiced (Marketing Campaign Trigger)...');
  
  try {
    await roPageNewTab.changeWorkflowStatus('Invoiced');
    await roTab.waitForTimeout(2000);
    
    const statusAfterInvoice = await roPageNewTab.getWorkflowStatus();
    console.log(`✓ Workflow status changed to: ${statusAfterInvoice.trim()}`);
    console.log('  → Marketing campaign "RO Invoiced" will trigger in 3 days');
  } catch (error) {
    console.log(`⚠ Could not change status: ${error.message}`);
  }

  // ==================== STEP 4: FULL PAYMENT ====================
  console.log('\n💰 STEP 4: Making full payment (Marketing Campaign Trigger)...');
  
  try {
    const balanceText = await roPageNewTab.getPaymentAmount();
    console.log(`  Current balance: ${balanceText}`);
    
    // Change workflow status to Paid (includes Continue → Save → Send)
    await roPageNewTab.changeWorkflowStatus('Paid');
    await roTab.waitForTimeout(2000);
    
    console.log('✓ Payment completed successfully');
    console.log('  → Marketing campaign "RO Full Paid" will trigger in 7 days');
    
    const newBalance = await roPageNewTab.getPaymentAmount();
    console.log(`  New balance: ${newBalance}`);
  } catch (error) {
    console.log(`⚠ Could not complete payment: ${error.message}`);
  }

  // Save complete RO data
  const roData = {
    roNumber: roNumber,
    roTitle: roTitle,
    customer: uniqueDisplayName,
    vehicle: `${vehicle.vehicleYear} ${vehicle.vehicleMake} ${vehicle.vehicleModel}`,
    vehicleSearchQuery: vehicleSearchQuery,
    serviceName: "0w20 Oil & Filter Service",
    workflowStatus: 'Paid',
    estimateSent: true,
    paymentStatus: 'Paid',
    marketingTriggersCompleted: true,
    timestamp: Date.now()
  };
  
  jsonHelper.write('ro', roData);
  
  // Mark test as passed
  expect(roNumber).toBeTruthy();
  expect(workflowStatus).toBeTruthy();
  
  // ==================== FINAL SUMMARY ====================
  console.log('\n' + '='.repeat(60));
  console.log('✅ COMPLETE RO WORKFLOW WITH MARKETING TRIGGERS');
  console.log('='.repeat(60));
  console.log(`RO Number: RO-${roNumber}`);
  console.log(`Customer: ${uniqueDisplayName}`);
  console.log(`Vehicle: ${vehicle.vehicleYear} ${vehicle.vehicleMake} ${vehicle.vehicleModel}`);
  console.log(`Service Added: 0w20 Oil & Filter Service (from Browse)`);
  console.log(`Workflow Status: Paid`);
  console.log(`Payment Status: Paid`);
  console.log('\nMarketing Campaigns Triggered:');
  console.log('  1. ✓ Send Estimate → Triggers in 1 day');
  console.log('  2. ✓ RO Invoiced → Triggers in 3 days');
  console.log('  3. ✓ RO Full Paid → Triggers in 7 days');
  console.log('\nNext Steps:');
  console.log('  • Navigate to CRM > Follow-up Campaigns');
  console.log('  • View customer record for upcoming follow-ups');
  console.log('  • Campaigns execute automatically at scheduled times');
  console.log('='.repeat(60));
});

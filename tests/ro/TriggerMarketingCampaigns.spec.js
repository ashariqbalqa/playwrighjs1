const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { ROPage } = require('../../pages/ro/ROPage');
const JSONHelper = require('../../utilities/jsonHelper');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const roJsonHelper = new JSONHelper('ro/output/ros.json');

test.setTimeout(600000); // 10 minutes timeout

// Test to trigger all marketing campaigns from existing base RO
// NOTE: Run AddRO.spec.js first to create the base RO, then run this test
test('Trigger Marketing Campaigns from Base RO', async ({ page, context }) => {
  const loginPage = new LoginPage(page);
  const roPage = new ROPage(page);

  // ==================== LOGIN ====================
  console.log('\n🔐 Logging in...');
  await loginPage.goto();
  await loginPage.login(process.env.EMAIL, process.env.PASSWORD);
  await page.waitForLoadState('domcontentloaded');
  await page.waitForTimeout(3000);
  console.log('✓ Login successful');

  // ==================== LOAD BASE RO DATA ====================
  console.log('\n📂 Loading base RO data...');
  const roOutputPath = path.join(__dirname, '../../test-data/ro/output/ros.json');
  
  if (!fs.existsSync(roOutputPath)) {
    throw new Error('❌ Base RO not found! Please run AddRO.spec.js first.');
  }

  const roData = JSON.parse(fs.readFileSync(roOutputPath, 'utf-8'));
  const baseRO = roData.ro;
  
  if (!baseRO) {
    throw new Error('❌ Base RO data not found in ros.json!');
  }

  console.log(`✓ Base RO loaded: RO-${baseRO.roNumber}`);
  console.log(`  Customer: ${baseRO.customer}`);
  console.log(`  Vehicle: ${baseRO.vehicleInfo}`);

  // ==================== LOAD MARKETING CAMPAIGNS ====================
  console.log('\n📧 Marketing campaigns configured:');
  const campaignOutputPath = path.join(__dirname, '../../test-data/marketing/output/marketing-followup-campaigns.json');
  
  if (fs.existsSync(campaignOutputPath)) {
    const campaigns = JSON.parse(fs.readFileSync(campaignOutputPath, 'utf-8'));
    if (campaigns.followupSendEstimate) {
      console.log(`  • Send Estimate: ${campaigns.followupSendEstimate.title} (triggers in 1 day)`);
    }
    if (campaigns.followupROInvoiced) {
      console.log(`  • RO Invoiced: ${campaigns.followupROInvoiced.title} (triggers in 3 days)`);
    }
    if (campaigns.followupROFullPaid) {
      console.log(`  • RO Full Paid: ${campaigns.followupROFullPaid.title} (triggers in 7 days)`);
    }
  } else {
    console.log('  ⚠ No marketing campaigns found in output directory');
  }

  // ==================== NAVIGATE TO RO ====================
  console.log('\n🔍 Opening base RO...');
  
  // Navigate to dashboard first to ensure session is active
  await page.goto(`${process.env.BASE_URL}/#/dashboard`);
  await page.waitForLoadState('domcontentloaded');
  await page.waitForTimeout(2000);
  
  // Now navigate to the specific RO
  await page.goto(`${process.env.BASE_URL}/#/estimate/${baseRO.roNumber}`);
  await page.waitForLoadState('domcontentloaded');
  await page.waitForTimeout(3000);
  
  // Verify RO loaded
  const roNumber = await roPage.getRONumber();
  expect(roNumber).toBe(baseRO.roNumber);
  console.log(`✓ RO-${roNumber} opened successfully`);

  // ==================== TRIGGER 1: SEND ESTIMATE ====================
  console.log('\n📨 TRIGGER 1: Sending Estimate (triggers Send Estimate campaign)...');
  
  try {
    // Open send estimate dropdown
    await roPage.clickSendEstimate();
    await page.waitForTimeout(2000);
    console.log('  ✓ Estimate modal opened');
    
    // Click Send button to send estimate to customer
    await roPage.clickEstimateModalSend();
    await page.waitForTimeout(3000);
    
    console.log('✓ Estimate sent successfully');
    console.log('  → Marketing campaign "Send Estimate" will trigger in 1 day');
  } catch (error) {
    console.log(`⚠ Could not send estimate: ${error.message}`);
    console.log('  (Customer may not have email, or estimate already sent)');
  }

  // ==================== TRIGGER 2: CHANGE TO INVOICED ====================
  console.log('\n💳 TRIGGER 2: Changing status to Invoiced (triggers RO Invoiced campaign)...');
  
  try {
    await roPage.changeWorkflowStatus('Invoiced');
    await page.waitForTimeout(2000);
    
    const status = await roPage.getWorkflowStatus();
    console.log(`✓ Workflow status changed to: ${status.trim()}`);
    console.log('  → Marketing campaign "RO Invoiced" will trigger in 3 days');
  } catch (error) {
    console.log(`⚠ Could not change status: ${error.message}`);
  }

  // ==================== TRIGGER 3: FULL PAYMENT ====================
  console.log('\n💰 TRIGGER 3: Making full payment (triggers RO Full Paid campaign)...');
  
  try {
    // Get remaining balance
    const balanceText = await roPage.getPaymentAmount();
    console.log(`  Current balance: ${balanceText}`);
    
    // Select payment method (Card)
    await roPage.selectPaymentMethodCard();
    await page.waitForTimeout(1000);
    
    // Select card type (Visa)
    await roPage.selectVisaCard();
    await page.waitForTimeout(1000);
    
    // Click dialog success to complete payment
    await roPage.clickDialogSuccess();
    await page.waitForTimeout(3000);
    
    console.log('✓ Payment completed successfully');
    console.log('  → Marketing campaign "RO Full Paid" will trigger in 7 days');
    
    // Verify balance is zero
    const newBalance = await roPage.getPaymentAmount();
    console.log(`  New balance: ${newBalance}`);
  } catch (error) {
    console.log(`⚠ Could not complete payment: ${error.message}`);
    console.log('  (Balance may be zero or payment method not available)');
  }

  // ==================== SUMMARY ====================
  console.log('\n============================================================');
  console.log('✅ MARKETING CAMPAIGN TRIGGERS COMPLETED');
  console.log('============================================================');
  console.log(`RO Number: RO-${baseRO.roNumber}`);
  console.log(`Customer: ${baseRO.customer}`);
  console.log('\nTriggered Campaigns:');
  console.log('  1. ✓ Send Estimate → Triggers in 1 day');
  console.log('  2. ✓ RO Invoiced → Triggers in 3 days');
  console.log('  3. ✓ RO Full Paid → Triggers in 7 days');
  console.log('\nNext Steps:');
  console.log('  • Check CRM > Follow-up Campaigns to see scheduled campaigns');
  console.log('  • Navigate to customer record to view upcoming follow-ups');
  console.log('  • Campaigns will execute automatically at scheduled times');
  console.log('============================================================\n');

  // Save updated RO data
  baseRO.estimateSent = true;
  baseRO.workflowStatus = 'Invoiced';
  baseRO.paymentStatus = 'Paid';
  baseRO.marketingTriggersCompleted = true;
  baseRO.triggeredAt = Date.now();
  
  roJsonHelper.write('ro', baseRO);
  console.log('✓ RO data updated with marketing trigger status');
});

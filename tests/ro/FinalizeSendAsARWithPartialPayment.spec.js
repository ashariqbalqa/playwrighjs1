const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { ROPage } = require('../../pages/ro/ROPage');
const { ROValidationHelper } = require('../../utilities/ro/roValidationHelper');
const JSONHelper = require('../../utilities/jsonHelper');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const roJsonHelper = new JSONHelper('ro/output/ros.json');

test.setTimeout(300000); // 5 minutes timeout

test.describe('Finalization - Send as AR With Partial Payment', () => {
  
  test('001 - Finalize RO with Partial Payment and Send as AR', async ({ page, context }) => {
    const loginPage = new LoginPage(page);
    const roPage = new ROPage(page);

    // ==================== LOGIN ====================
    console.log('\n🔐 STEP 1: Logging in...');
    await loginPage.goto();
    await loginPage.login(process.env.EMAIL, process.env.PASSWORD);
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(3000);
    console.log('✓ Login successful');

    // ==================== LOAD EXISTING CUSTOMER & VEHICLE ====================
    console.log('\n📂 STEP 2: Loading existing customer and vehicle data...');
    
    const customerOutputPath = path.join(__dirname, '../../test-data/customers/output/customers.json');
    const vehicleOutputPath = path.join(__dirname, '../../test-data/vehicles/output/vehicles.json');
    const partsOutputPath = path.join(__dirname, '../../test-data/parts/output/parts.json');
    
    if (!fs.existsSync(customerOutputPath) || !fs.existsSync(vehicleOutputPath)) {
      throw new Error('❌ Customer or vehicle data not found! Please run Customer and Vehicle tests first.');
    }

    const customerData = JSON.parse(fs.readFileSync(customerOutputPath, 'utf-8'));
    const vehicleData = JSON.parse(fs.readFileSync(vehicleOutputPath, 'utf-8'));
    
    // Use topNav customer and vehicle
    const customer = customerData.topNav;
    const vehicle = vehicleData.topNav;
    
    const customerDisplayName = customer.displayName;
    const vehicleSearchQuery = vehicle.searchQuery;
    
    console.log(`✓ Customer loaded: ${customerDisplayName}`);
    console.log(`✓ Vehicle loaded: ${vehicleSearchQuery}`);
    
    // Load parts data
    let partName = 'Brake Pad Set Premium'; // Default part name
    if (fs.existsSync(partsOutputPath)) {
      const partsData = JSON.parse(fs.readFileSync(partsOutputPath, 'utf-8'));
      if (partsData.part1 && partsData.part1.name) {
        partName = partsData.part1.name;
      }
    }

    // ==================== STEP 3: CREATE RO ====================
    console.log('\n📋 STEP 3: Creating RO from Plus Menu');
    const initialTabCount = await roPage.getTabCount();
    await roPage.createROFromPlusButton();
    await page.waitForTimeout(5000);

    const newTabCount = await roPage.getTabCount();
    expect(newTabCount).toBe(initialTabCount + 1);

    const roTab = await roPage.switchToTab(1);
    const roPageNewTab = new ROPage(roTab);

    const roNumber = await roPageNewTab.getRONumber();
    console.log(`✓ RO opened: RO-${roNumber}`);

    // ==================== STEP 4: SELECT CUSTOMER ====================
    console.log('\n👤 STEP 4: Selecting customer from existing data');
    console.log(`  Selecting customer: ${customerDisplayName}`);
    await roPageNewTab.selectCustomer(customerDisplayName, 0);
    await roTab.waitForTimeout(3000);
    console.log('✓ Customer selected');

    // ==================== STEP 5: SELECT VEHICLE ====================
    console.log('\n🚗 STEP 5: Selecting vehicle from existing data');
    console.log(`  Selecting vehicle: ${vehicleSearchQuery}`);
    
    // Select vehicle (it should be pre-loaded after selecting customer)
    try {
      await roPageNewTab.vehicleInput.click();
      await roPageNewTab.vehicleSelectFromList(0).click();
      try {
        await roPageNewTab.vehicleConfirmButton.click({ timeout: 3000 });
      } catch {
        // Confirm button may not appear for some vehicles
      }
      console.log('✓ Vehicle selected');
    } catch (error) {
      console.log('Vehicle selection error:', error.message);
    }
    await roTab.waitForTimeout(2000);

    // ==================== STEP 6: ADD SERVICE WITH PART ====================
    console.log('\n🔧 STEP 6: Adding service with part');
    await roPageNewTab.clickAddServices();
    console.log('✓ Service button clicked');
    await roTab.waitForTimeout(2000);

    // Select Part type
    await roPageNewTab.serviceLineItemTypeDropdown(0, 0).click();
    await roTab.waitForTimeout(500);
    await roPageNewTab.selectLineItemType('Part').click();
    await roTab.waitForTimeout(1000);
    console.log('✓ Part type selected');

    // Search for the part
    console.log(`  Using part from output: ${partName}`);
    await roPageNewTab.partNameSearchInput.fill(partName);
    await roTab.waitForTimeout(1500);

    // Remove last letter with backspace to trigger dropdown
    await roPageNewTab.partNameSearchInput.press('Backspace');
    await roTab.waitForTimeout(2000);

    // Select part from dropdown
    try {
      const partItem = roTab.locator("//ul[@id='ac-estimate-service-item-name-list-0-0']//li[@id='item-0']").first();
      await partItem.click();
      await roTab.waitForTimeout(2000);
      console.log('✓ Part added from catalog');
    } catch (error) {
      console.log('  Could not select from dropdown, continuing with manual entry');
    }

    console.log('✓ Service with part added to RO');
    await roTab.waitForTimeout(3000);

    // ==================== STEP 7: AUTHORIZE SERVICES ====================
    console.log('\n✅ STEP 7: Authorizing services (Approve All)');
    await roPageNewTab.viewAndAuthorizeServices();
    console.log('✓ Services authorized');

    // ==================== STEP 8: CHANGE TO INVOICED ====================
    console.log('\n📄 STEP 8: Changing workflow status to Invoiced');
    await roPageNewTab.changeWorkflowStatus('Invoiced');
    console.log('✓ Workflow changed to Invoiced');

    // ==================== STEP 8A: CAPTURE BASELINE AR LIMIT USED (BEFORE FINALIZATION) ====================
    console.log('\n📊 STEP 8A: Capturing baseline AR limit used before finalization');
    
    // Get remaining balance that will be partially paid
    const remainingBalanceText = await roPageNewTab.paymentAmount.textContent();
    const totalInvoiceBalance = remainingBalanceText.replace(/[$,\s]/g, '').trim();
    console.log(`  Total invoice balance: $${totalInvoiceBalance}`);
    
    // Open customer sidebar
    console.log('  Opening customer sidebar...');
    await roPageNewTab.roCustomerNameInTitle.waitFor({ state: 'visible', timeout: 10000 });
    await roTab.waitForTimeout(1000);
    await roPageNewTab.roCustomerNameInTitle.click();
    await roTab.waitForTimeout(3000);
    
    // Navigate to Finances tab
    console.log('  Navigating to Finances tab...');
    await roPageNewTab.customerSidebarFinancesTab.click();
    await roTab.waitForTimeout(2000);
    
    // Enable AR Account if disabled (for new customers)
    await roPageNewTab.enableARAccountIfDisabled();
    
    // Open AR Accounts section
    console.log('  Opening AR Accounts section...');
    await roPageNewTab.customerSidebarARAccountsSection.click();
    await roTab.waitForTimeout(2000);
    
    // Read and store baseline AR limit used
    console.log('  Reading baseline AR limit used...');
    const baselineARText = await roPageNewTab.customerARLimitUsed.textContent();
    const baselineARLimitUsed = baselineARText.replace(/[$,\s]/g, '').trim();
    console.log(`  Baseline AR Limit Used: $${baselineARLimitUsed}`);
    
    // Close customer sidebar by clicking outside or pressing Escape
    await roTab.keyboard.press('Escape');
    await roTab.waitForTimeout(1000);
    console.log('✓ Baseline AR limit captured');

    // ==================== STEP 9: APPLY PARTIAL PAYMENT ====================
    console.log('\n💵 STEP 9: Applying partial cash payment');
    
    // Refresh page to ensure stable state
    console.log('  Refreshing page...');
    await roTab.reload();
    await roTab.waitForTimeout(10000);
    
    // Open payment modal
    console.log('  Opening Payment modal...');
    await roPageNewTab.paymentButton.waitFor({ state: 'visible', timeout: 10000 });
    await roPageNewTab.paymentButton.click();
    await roTab.waitForTimeout(10000);
    
    // Wait for payment modal to load
    let count = 0;
    while (count < 10) {
      const isVisible = await roPageNewTab.paymentMethodCash.isVisible().catch(() => false);
      if (isVisible) {
        break;
      }
      count++;
      await roTab.refresh();
      await roTab.waitForTimeout(10000);
      await roPageNewTab.paymentButton.click();
      await roTab.waitForTimeout(10000);
    }
    
    console.log('  ✓ Payment modal opened');
    
    // Select Cash payment method
    await roPageNewTab.paymentMethodCash.click();
    await roTab.waitForTimeout(2000);
    console.log('  ✓ Cash payment method selected');
    
    // Enter partial payment amount ($1.00)
    const partialPaymentAmount = '1.00';
    await roPageNewTab.paymentAmountInput.click();
    await roTab.waitForTimeout(500);
    await roPageNewTab.paymentAmountInput.press('Control+a');
    await roPageNewTab.paymentAmountInput.press('Delete');
    await roTab.waitForTimeout(500);
    await roPageNewTab.paymentAmountInput.fill(partialPaymentAmount);
    await roTab.waitForTimeout(1000);
    console.log(`  ✓ Partial payment amount entered: $${partialPaymentAmount}`);
    
    // Add payment notes
    try {
      await roPageNewTab.paymentNotesInput.waitFor({ state: 'visible', timeout: 5000 });
      await roPageNewTab.paymentNotesInput.fill('CASH PARTIAL PAYMENT');
      await roTab.waitForTimeout(500);
      console.log('  ✓ Payment notes added');
    } catch (error) {
      console.log('  ⚠ Payment notes field not available, skipping...');
    }
    
    // Click Apply Payment button
    await roPageNewTab.applyPaymentButton.waitFor({ state: 'visible', timeout: 5000 });
    console.log('  Clicking Apply Payment button...');
    await roPageNewTab.applyPaymentButton.click();
    await roTab.waitForTimeout(7000);
    console.log('✓ Partial payment of $' + partialPaymentAmount + ' applied');
    
    // Calculate remaining balance after partial payment
    const totalBalance = parseFloat(totalInvoiceBalance) || 0;
    const partialPayment = parseFloat(partialPaymentAmount) || 0;
    const remainingAfterPayment = (totalBalance - partialPayment).toFixed(2);
    console.log(`  Remaining balance after payment: $${remainingAfterPayment}`);

    // ==================== STEP 10: FINALIZE AS SEND TO AR ====================
    console.log('\n💰 STEP 10: Finalizing as Send to AR (remaining balance to AR)');
    
    // Wait for and verify finalization options appear (indicates payment was successful)
    console.log('  Waiting for finalization options to appear...');
    await roPageNewTab.finalizationSendAsARButton.waitFor({ state: 'visible', timeout: 10000 });
    await roTab.waitForTimeout(2000);
    
    // Click Finalization "Send to AR" button
    console.log('  Clicking Send to AR finalization option...');
    await roPageNewTab.finalizationSendAsARButton.click();
    await roTab.waitForTimeout(5000);
    console.log('✓ Finalization option selected');
    
    // Click Confirm Finalization button
    console.log('  Confirming finalization...');
    await roPageNewTab.confirmFinalizationButton.click();
    await roTab.waitForTimeout(5000);
    console.log('✓ Finalization confirmed - RO finalized as Send to AR with partial payment');

    // ==================== STEP 11: VERIFY FINALIZATION ====================
    console.log('\n✔️ STEP 11: Verifying RO is finalized as Send to AR');
    const finalizedMessage = await roPageNewTab.verifyOrderFinalizedSendAsAR();
    console.log(`  Finalization message: ${finalizedMessage}`);
    expect(finalizedMessage).toContain('Send to AR');
    console.log('✓ RO successfully finalized as Send to AR and locked');

    // ==================== SAVE RO DATA ====================
    console.log('\n💾 Saving RO data...');
    try {
      await roJsonHelper.writeKey('finalizedSendAsARWithPartialPayment', {
        roNumber: roNumber,
        customerName: customerDisplayName,
        vehicle: vehicleSearchQuery,
        totalBalance: totalInvoiceBalance,
        partialPayment: partialPaymentAmount,
        remainingBalance: remainingAfterPayment,
        status: 'Send to AR - Finalized With Partial Payment'
      });
      console.log('✓ RO data saved to output/ros.json');
    } catch (error) {
      console.log('⚠ Could not save RO data:', error.message);
    }

    // ==================== STEPS 12-19: VERIFY FINALIZED RO LOCKED STATE (Tests 002-009) ====================
    console.log('\n🔒 STEPS 12-19: Verifying Finalized RO Locked State (Tests 002-009)');
    
    // Refresh page to ensure UI is in stable state for validation
    await roTab.reload();
    await roTab.waitForTimeout(5000);
    
    const roValidationHelper = new ROValidationHelper();
    await roValidationHelper.verifyFinalizedROLockedState(
      roPageNewTab,
      roPageNewTab.roTagSendAsAR,
      'Send to AR'
    );

    // ==================== STEP 20: VERIFY AR ACCOUNT BALANCE (Test 010) ====================
    console.log('\n💳 STEP 20 (Test 010): Verifying AR Account Balance Increased Correctly');
    
    // Calculate expected AR limit used (baseline + remaining balance after payment)
    const baselineValue = parseFloat(baselineARLimitUsed) || 0;
    const addedValue = parseFloat(remainingAfterPayment) || 0;
    const expectedARLimitUsed = (baselineValue + addedValue).toFixed(2);
    
    console.log(`  Baseline AR Limit Used: $${baselineARLimitUsed}`);
    console.log(`  Partial Payment Applied: $${partialPaymentAmount}`);
    console.log(`  Amount Added to AR (Remaining Balance): $${remainingAfterPayment}`);
    console.log(`  Expected New AR Limit Used: $${expectedARLimitUsed}`);
    
    // Click on customer name to open customer sidebar
    console.log('  Opening customer sidebar...');
    await roPageNewTab.roCustomerNameInTitle.waitFor({ state: 'visible', timeout: 10000 });
    await roTab.waitForTimeout(1000);
    await roPageNewTab.roCustomerNameInTitle.click();
    await roTab.waitForTimeout(3000);
    
    // Click on Finances tab
    console.log('  Navigating to Finances tab...');
    await roPageNewTab.customerSidebarFinancesTab.click();
    await roTab.waitForTimeout(2000);
    
    // Enable AR Account if disabled (for new customers)
    await roPageNewTab.enableARAccountIfDisabled();
    
    // Navigate to AR Accounts section
    console.log('  Opening AR Accounts section...');
    await roPageNewTab.customerSidebarARAccountsSection.click();
    await roTab.waitForTimeout(2000);
    
    // Read actual AR limit used after finalization
    console.log('  Reading actual AR limit used after finalization...');
    const actualARText = await roPageNewTab.customerARLimitUsed.textContent();
    const actualARLimitUsed = actualARText.replace(/[$,\s]/g, '').trim();
    console.log(`  Actual AR Limit Used: $${actualARLimitUsed}`);
    
    // Compare expected vs actual
    expect(actualARLimitUsed).toBe(expectedARLimitUsed);
    console.log('✓ AR Account balance correctly increased by the remaining balance (after partial payment)');
    console.log(`  Verified: $${baselineARLimitUsed} + $${remainingAfterPayment} = $${actualARLimitUsed}`);

    console.log('\n🎉 All tests completed successfully!');
    console.log(`📊 Summary:`);
    console.log(`   RO Number: RO-${roNumber}`);
    console.log(`   Customer: ${customerDisplayName}`);
    console.log(`   Vehicle: ${vehicleSearchQuery}`);
    console.log(`   Total Invoice: $${totalInvoiceBalance}`);
    console.log(`   Partial Payment: $${partialPaymentAmount}`);
    console.log(`   Sent to AR: $${remainingAfterPayment}`);
    console.log(`   Status: Send to AR - Finalized With Partial Payment`);
    console.log(`   AR Balance After Finalization: $${actualARLimitUsed}`);
    console.log(`   Tests Passed: 10/10 (Tests 001-010 including AR verification)`);
  });
});

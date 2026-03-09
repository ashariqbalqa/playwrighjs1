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

test.describe('Finalization - Send as AR Without Payment', () => {
  
  test('001 - Finalize RO with Send as AR (Without Payment)', async ({ page, context }) => {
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
    
    if (!fs.existsSync(customerOutputPath) || !fs.existsSync(vehicleOutputPath)) {
      throw new Error('❌ Customer or vehicle data not found! Please run Customer and Vehicle tests first.');
    }

    const customerData = JSON.parse(fs.readFileSync(customerOutputPath, 'utf-8'));
    const vehicleData = JSON.parse(fs.readFileSync(vehicleOutputPath, 'utf-8'));
    
    // Use topNav customer and vehicle
    const customer = customerData.topNav;
    const vehicle = vehicleData.topNav;
    
    console.log(`✓ Customer loaded: ${customer.displayName}`);
    console.log(`✓ Vehicle loaded: ${vehicle.vehicleYear} ${vehicle.vehicleMake} ${vehicle.vehicleModel}`);
    
    const customerDisplayName = customer.displayName;
    const vehicleSearchQuery = `${vehicle.vehicleYear} ${vehicle.vehicleMake} ${vehicle.vehicleModel}`;

    // ==================== STEP 3: CREATE RO ====================
    console.log('\n📋 STEP 3: Creating RO from Plus Menu');
    
    await roPage.createROFromPlusButton();
    await page.waitForTimeout(5000);
    await page.waitForTimeout(3000);
    
    // Switch to the new RO tab
    const pages = context.pages();
    const roTab = pages[pages.length - 1];
    await roTab.bringToFront();
    await roTab.waitForLoadState('domcontentloaded');
    await roTab.waitForTimeout(3000);
    
    const roPageNewTab = new ROPage(roTab);
    
    // Handle any announcement dialog
    await roPageNewTab.handleAnnouncementDialog();
    
    // Get RO number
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
    
    // Click Add Services button
    const serviceButton = roTab.locator('(//button[@id="add-canned-service"]/span/span)[2]');
    await serviceButton.click();
    console.log('✓ Service button clicked');
    await roTab.waitForTimeout(2000);

    // Select Part line item type
    try {
      await roPageNewTab.serviceLineItemTypeDropdown(0, 0).click();
      await roPageNewTab.selectLineItemType('Part').click();
      await roTab.waitForTimeout(1000);
      console.log('✓ Part type selected');
    } catch (error) {
      console.log('Line item type selection error:', error.message);
    }

    // Search for a part from the existing parts
    // Read parts from catalog output
    let partName = 'Test Part';
    try {
      const partsOutputPath = path.join(__dirname, '../../test-data/catalog/output/parts.json');
      if (fs.existsSync(partsOutputPath)) {
        const partsData = JSON.parse(fs.readFileSync(partsOutputPath, 'utf-8'));
        // Get any part from the parts data
        const partKeys = Object.keys(partsData);
        if (partKeys.length > 0) {
          const firstPartKey = partKeys[0];
          partName = partsData[firstPartKey].partName || 'Test Part';
          console.log(`  Using part from output: ${partName}`);
        }
      }
    } catch (error) {
      console.log('  Could not read parts, using manual entry');
    }

    // Enter part details manually if part not found
    if (partName === 'Test Part') {
      console.log('  Adding part manually with test data');
      await roPageNewTab.partNameSearchInput.fill('Oil Filter');
      await roTab.waitForTimeout(1000);
      
      // Fill price and quantity manually
      const priceInput = roTab.locator('#estimate-service-item-price-0-0');
      const quantityInput = roTab.locator('#estimate-service-item-count-0-0');
      
      await priceInput.click();
      await priceInput.fill('25.00');
      await priceInput.press('Tab');
      await roTab.waitForTimeout(1000);
      
      await quantityInput.click();
      await quantityInput.fill('1');
      await quantityInput.press('Tab');
      await roTab.waitForTimeout(1000);
      
      console.log('✓ Part details filled manually');
    } else {
      // Search for the part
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
    
    // Get remaining balance that will be added to AR
    const remainingBalanceText = await roPageNewTab.paymentAmount.textContent();
    const remainingBalance = remainingBalanceText.replace(/[$,\s]/g, '').trim();
    console.log(`  Remaining balance to be added to AR: $${remainingBalance}`);
    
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

    // ==================== STEP 9: FINALIZE WITHOUT PAYMENT (SEND TO AR) ====================
    console.log('\n💰 STEP 9: Finalizing as Send to AR without payment');
    await roPageNewTab.finalizeWithoutPaymentSendAsAR();
    console.log('✓ RO finalized as Send to AR without payment');

    // ==================== STEP 10: VERIFY FINALIZATION ====================
    console.log('\n✔️ STEP 10: Verifying RO is finalized as Send to AR');
    const finalizedMessage = await roPageNewTab.verifyOrderFinalizedSendAsAR();
    console.log(`  Finalization message: ${finalizedMessage}`);
    expect(finalizedMessage).toContain('Send to AR');
    console.log('✓ RO successfully finalized as Send to AR and locked');

    // ==================== SAVE RO DATA ====================
    console.log('\n💾 Saving RO data...');
    try {
      await roJsonHelper.writeKey('finalizedSendAsARWithoutPayment', {
        roNumber: roNumber,
        customerName: customerDisplayName,
        vehicle: vehicleSearchQuery,
        status: 'Send to AR - Finalized Without Payment'
      });
      console.log('✓ RO data saved to output/ros.json');
    } catch (error) {
      console.log('⚠ Could not save RO data:', error.message);
    }

    // ==================== STEPS 11-18: VERIFY FINALIZED RO LOCKED STATE (Tests 002-009) ====================
    console.log('\n🔒 STEPS 11-18: Verifying Finalized RO Locked State (Tests 002-009)');
    
    // Refresh page to ensure UI is in stable state for validation
    await roTab.reload();
    await roTab.waitForTimeout(5000);
    
    const roValidationHelper = new ROValidationHelper();
    await roValidationHelper.verifyFinalizedROLockedState(
      roPageNewTab,
      roPageNewTab.roTagSendAsAR,
      'Send to AR'
    );

    // ==================== STEP 19: VERIFY AR ACCOUNT BALANCE (Test 010) ====================
    console.log('\n💳 STEP 19 (Test 010): Verifying AR Account Balance Increased Correctly');
    
    // Calculate expected AR limit used (baseline + remaining balance)
    const baselineValue = parseFloat(baselineARLimitUsed) || 0;
    const addedValue = parseFloat(remainingBalance) || 0;
    const expectedARLimitUsed = (baselineValue + addedValue).toFixed(2);
    
    console.log(`  Baseline AR Limit Used: $${baselineARLimitUsed}`);
    console.log(`  Amount Added (Remaining Balance): $${remainingBalance}`);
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
    console.log('✓ AR Account balance correctly increased by the remaining balance');
    console.log(`  Verified: $${baselineARLimitUsed} + $${remainingBalance} = $${actualARLimitUsed}`);

    console.log('\n🎉 All tests completed successfully!');
    console.log(`📊 Summary:`);
    console.log(`   RO Number: RO-${roNumber}`);
    console.log(`   Customer: ${customerDisplayName}`);
    console.log(`   Vehicle: ${vehicleSearchQuery}`);
    console.log(`   Status: Send to AR - Finalized Without Payment (Full balance to AR)`);
    console.log(`   AR Balance After Finalization: $${actualARLimitUsed}`);
    console.log(`   Tests Passed: 10/10 (Tests 001-010 including AR verification)`);
  });
});

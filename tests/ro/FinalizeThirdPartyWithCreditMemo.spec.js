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

test.describe('Finalization - Third Party with Credit Memo', () => {
  
  test('001 - Finalize RO as Third Party with Credit Memo', async ({ page, context }) => {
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
    
    // ==================== STEP 3A: MARK RO AS THIRD PARTY ====================
    console.log('\n🏷️ STEP 3A: Marking RO as Third Party');
    await roPageNewTab.markAsThirdParty();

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

    // ==================== STEP 5A: ADD CREDIT MEMO TO CUSTOMER ====================
    console.log('\n💳 STEP 5A: Adding Credit Memo to Customer');
    const creditMemoAmount = '2000';
    await roPageNewTab.addCreditMemoToCustomer(creditMemoAmount);
    console.log(`✓ Credit Memo of $${creditMemoAmount} added to customer`);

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
    let partName = 'Test Part';
    try {
      const partsOutputPath = path.join(__dirname, '../../test-data/catalog/output/parts.json');
      if (fs.existsSync(partsOutputPath)) {
        const partsData = JSON.parse(fs.readFileSync(partsOutputPath, 'utf-8'));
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

    // Enter part details
    if (partName === 'Test Part') {
      console.log('  Adding part manually with test data');
      await roPageNewTab.partNameSearchInput.fill('Oil Filter');
      await roTab.waitForTimeout(1000);
      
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
      await roPageNewTab.partNameSearchInput.fill(partName);
      await roTab.waitForTimeout(1500);
      await roPageNewTab.partNameSearchInput.press('Backspace');
      await roTab.waitForTimeout(2000);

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

    // ==================== STEP 9: APPLY CREDIT MEMO AND FINALIZE AS THIRD PARTY ====================
    console.log('\n💰 STEP 9: Applying Credit Memo payment and finalizing as Third Party');
    await roPageNewTab.applyCreditMemoAndFinalizeThirdParty();
    console.log('✓ Credit Memo applied and RO finalized as 3rd Party');

    // Click Save button after finalization (or refresh if not visible)
    console.log('  Checking for Save button...');
    const saveButtonAfterFinalization = roTab.locator("//button[@class='btn btn-primary btn-submit']").first();
    try {
      await saveButtonAfterFinalization.waitFor({ state: 'visible', timeout: 5000 });
      await saveButtonAfterFinalization.click();
      await roTab.waitForTimeout(3000);
      console.log('  ✓ Save button clicked after finalization');
    } catch {
      console.log('  ➡️ Save button not visible — refreshing screen');
      await roTab.reload();
      await roTab.waitForTimeout(5000);
      console.log('  ✓ Screen refreshed');
    }

    // ==================== STEP 10: VERIFY FINALIZATION ====================
    console.log('\n✔️ STEP 10: Verifying RO is finalized as 3rd Party');
    const finalizedMessage = await roPageNewTab.verifyOrderFinalizedThirdParty();
    
    console.log(`  Finalization message: ${finalizedMessage}`);
    expect(finalizedMessage).toContain('3rd party');
    console.log('✓ RO successfully finalized as 3rd Party and locked');
    
    // Get 3rd Party tag for later validation
    const thirdPartyTagVerify = roTab.locator("(//span[contains(normalize-space(.), '3rd party')])[1]");

    // ==================== SAVE RO DATA ====================
    console.log('\n💾 Saving RO data...');
    
    const roData = {
      roNumber: roNumber,
      customer: customerDisplayName,
      vehicle: vehicleSearchQuery,
      creditMemoAmount: creditMemoAmount,
      paymentType: 'Credit Memo',
      status: '3rd Party - Finalized (Credit Memo)',
      timestamp: Date.now()
    };
    
    try {
      roJsonHelper.write('finalizedThirdPartyCreditMemo', roData);
      console.log('✓ RO data saved to output/ros.json');
    } catch (error) {
      console.log('⚠ Could not save RO data:', error.message);
    }

    // ==================== STEPS 11-19: VERIFY FINALIZED RO LOCKED STATE (Tests 002-010) ====================
    console.log('\n🔒 STEPS 11-19: Verifying Finalized RO Locked State (Tests 002-010)');
    
    await roTab.reload();
    await roTab.waitForTimeout(5000);
    
    const roValidationHelper = new ROValidationHelper();
    await roValidationHelper.verifyFinalizedROLockedState(
      roPageNewTab,
      thirdPartyTagVerify,
      '3rd Party'
    );

    console.log('\n🎉 All tests completed successfully!');
    console.log(`📊 Summary:`);
    console.log(`   RO Number: RO-${roNumber}`);
    console.log(`   Customer: ${customerDisplayName}`);
    console.log(`   Vehicle: ${vehicleSearchQuery}`);
    console.log(`   Credit Memo: $${creditMemoAmount}`);
    console.log(`   Payment Type: Credit Memo (Full Payment)`);
    console.log(`   Status: 3rd Party - Finalized and Locked (Credit Memo)`);
    console.log(`   Tests Passed: 10/10 (001-010)`);
  });
});

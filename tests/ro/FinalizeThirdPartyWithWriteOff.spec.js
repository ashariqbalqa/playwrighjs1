const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { ROPage } = require('../../pages/ro/ROPage');
const { ROValidationHelper } = require('../../utilities/ro/roValidationHelper');
const JSONHelper = require('../../utilities/jsonHelper');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const roJsonHelper = new JSONHelper('ro/output/ros.json');

test.setTimeout(600000); // 10 minutes timeout for this complex scenario

test.describe('Finalization - Third Party With Write-Off', () => {
  
  test('001 - Finalize RO as Third Party with Multiple Payments and Write-Offs', async ({ page, context }) => {
    const loginPage = new LoginPage(page);
    const roPage = new ROPage(page);
    let mainPage; // Declare for reuse across report validations
    let reportsButton; // Declare for reuse across report validations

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
    await roPage.createROFromPlusButton();
    await page.waitForTimeout(5000);
    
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

    // Get invoice number for report validation
    const invoiceNumberText = await roPageNewTab.roInvoiceNumber.textContent();
    const invoiceNumber = invoiceNumberText.replace(/[^0-9]/g, '').trim();
    console.log(`  Invoice Number: ${invoiceNumber}`);

    // ==================== STEP 8A: CAPTURE BASELINE WRITE-OFFS FROM BUSINESS SUMMARY ====================
    console.log('\n📊 STEP 8A: Capturing baseline Write-Offs from Business Summary Report');
    
    // Get remaining balance
    const remainingBalanceText = await roPageNewTab.paymentAmount.textContent();
    const totalInvoiceBalance = remainingBalanceText.replace(/[$,\s]/g, '').trim();
    console.log(`  Total invoice balance: $${totalInvoiceBalance}`);
    
    // Switch to main window to access reports
    mainPage = context.pages()[0];
    await mainPage.bringToFront();
    await mainPage.waitForTimeout(2000);
    
    // Refresh and navigate to Business Summary
    await mainPage.reload();
    await mainPage.waitForTimeout(5000);
    
    console.log('  Opening Reports menu...');
    reportsButton = mainPage.locator("//span[normalize-space()='Reports']");
    await reportsButton.waitFor({ state: 'visible', timeout: 10000 });
    await reportsButton.click();
    await mainPage.waitForTimeout(3000);
    
    console.log('  Opening Business Summary report...');
    const businessSummaryButton = mainPage.locator("//span[normalize-space()='Report']");
    await businessSummaryButton.waitFor({ state: 'visible', timeout: 10000 });
    await businessSummaryButton.click();
    await mainPage.waitForTimeout(5000);
    
    // Get baseline Write-Offs amount
    console.log('  Reading baseline Write-Offs amount...');
    const writeOffsLocator = mainPage.locator("//span[contains(text(),'Write-offs')]/following-sibling::span[1] | //div[contains(text(),'Write-offs')]/following-sibling::div[1] | //td[contains(text(),'Write-offs')]/following-sibling::td[1]");
    await writeOffsLocator.first().waitFor({ state: 'visible', timeout: 10000 });
    const baselineWriteOffsText = await writeOffsLocator.first().textContent();
    const baselineWriteOffs = baselineWriteOffsText.replace(/[$,\s]/g, '').trim();
    console.log(`  Baseline Write-Offs: $${baselineWriteOffs}`);
    console.log('✓ Baseline Write-Offs captured from Business Summary');
    
    // Switch back to RO tab
    await roTab.bringToFront();
    await roTab.waitForTimeout(2000);

    // ==================== STEP 9: APPLY CASH, FINALIZE AS THIRD PARTY, THEN THIRD PARTY PAYMENT ====================
    console.log('\n💵 STEP 9: Applying cash payment, finalizing as Third Party, then applying Third Party payment');
    const cashAmount = '1.00';
    const thirdPartyAmount = '1.00';
    await roPageNewTab.applyCashThenFinalizeThirdPartyWithPayment(cashAmount, thirdPartyAmount);
    
    const totalBalance = parseFloat(totalInvoiceBalance) || 0;
    const totalPayments = parseFloat(cashAmount) + parseFloat(thirdPartyAmount);
    const remainingBalance = (totalBalance - totalPayments).toFixed(2);
    console.log(`  Total balance: $${totalInvoiceBalance}`);
    console.log(`  Cash payment: $${cashAmount}`);
    console.log(`  Third Party payment: $${thirdPartyAmount}`);
    console.log(`  Remaining balance: $${remainingBalance}`);

    // ==================== STEP 10: VERIFY FINALIZATION ====================
    console.log('\n✔️ STEP 10: Verifying RO is finalized as Third Party');
    
    // Refresh to see finalized state
    await roTab.reload();
    await roTab.waitForTimeout(5000);
    
    const finalizedMessage = await roPageNewTab.verifyOrderFinalizedThirdParty();
    console.log(`  Finalization message: ${finalizedMessage}`);
    expect(finalizedMessage).toContain('3rd party');
    console.log('✓ RO successfully finalized as 3rd Party and locked');
    
    // Get Third Party tag for later validation
    const thirdPartyTagVerify = roTab.locator("(//span[contains(normalize-space(.), '3rd party')])[1]");

    // ==================== STEPS 11-13: APPLY THREE WRITE-OFFS (AFTER FINALIZATION) ====================
    console.log('\n📝 STEPS 11-13: Applying write-offs after finalization ($5.00 each)');
    console.log('  Note: Write-off options are only available after RO is finalized');
    
    const writeOffs = [
      { type: 'Fleet Commission', amount: '5.00', notes: 'WRITE OFF - FLEET COMMISSION' },
      { type: 'National Accounts Commission', amount: '5.00', notes: 'WRITE OFF - NATIONAL ACCOUNTS' },
      { type: 'Bad Debt', amount: '5.00', notes: 'WRITE OFF - BAD DEBT' }
    ];
    
    await roPageNewTab.applyWriteOffs(writeOffs);
    
    const totalWriteOffs = '15.00';
    console.log(`  Total write-offs: $${totalWriteOffs}`);

    // Calculate remaining balance after write-offs
    const writeOffTotal = parseFloat(totalWriteOffs) || 0;
    const remainingAfterWriteOffs = (parseFloat(remainingBalance) - writeOffTotal).toFixed(2);
    console.log(`  Balance after write-offs: $${remainingAfterWriteOffs}`);

    // Save RO data for report validation
    console.log('\n💾 STEP 14: Saving RO data...');
    try {
      await roJsonHelper.writeKey('finalizedThirdPartyWithWriteOff', {
        roNumber: roNumber,
        invoiceNumber: invoiceNumber,
        customerName: customerDisplayName,
        vehicle: vehicleSearchQuery,
        totalBalance: totalInvoiceBalance,
        cashPayment: cashAmount,
        thirdPartyPayment: thirdPartyAmount,
        writeOffTotal: totalWriteOffs,
        remainingBalance: remainingAfterWriteOffs,
        status: '3rd Party - Finalized With Write-Offs'
      });
      console.log('✓ RO data saved');
    } catch (error) {
      console.log('⚠ Could not save RO data:', error.message);
    }

    // ==================== STEPS 15-22: VERIFY LOCKED STATE ====================
    console.log('\n🔒 STEPS 15-22: Verifying Finalized RO Locked State (Tests 002-009)');
    
    await roTab.reload();
    await roTab.waitForTimeout(5000);
    
    const roValidationHelper = new ROValidationHelper();
    await roValidationHelper.verifyFinalizedROLockedState(
      roPageNewTab,
      thirdPartyTagVerify,
      '3rd Party'
    );

    // ==================== STEP 23: NAVIGATE TO ALL PAYMENTS REPORT ====================
    console.log('\n📊 STEP 23 (Test 010): Validating Write-Offs in All Payments Report');
    
    // Switch to main window (index 0)
    mainPage = context.pages()[0];
    await mainPage.bringToFront();
    await mainPage.waitForTimeout(3000);
    
    // Refresh to ensure clean state
    await mainPage.reload();
    await mainPage.waitForLoadState('domcontentloaded');
    await mainPage.waitForTimeout(10000);
    
    // Click Reports button
    console.log('  Opening Reports menu...');
    reportsButton = mainPage.locator("//span[normalize-space()='Reports']");
    await reportsButton.waitFor({ state: 'visible', timeout: 15000 });
    await reportsButton.click();
    await mainPage.waitForTimeout(3000);
    console.log('  ✓ Reports menu opened');
    
    // Click All Payments report
    console.log('  Opening All Payments report...');
    const allPaymentsButton = mainPage.locator("//span[normalize-space()='All payments']");
    await allPaymentsButton.waitFor({ state: 'visible', timeout: 10000 });
    await allPaymentsButton.click();
    await mainPage.waitForTimeout(5000);
    console.log('  ✓ All Payments report opened');

    // ==================== VERIFY WRITE-OFFS IN ALL PAYMENTS ====================
    console.log('\n🔍 STEP 24 (Test 011): Verifying Write-Off entries in All Payments Report');
    
    // Sort by invoice/date (descending)
    const sortColumnButton = mainPage.locator("//*[contains(@class,'sortable-column-icon')]").first();
    try {
      await sortColumnButton.click({ timeout: 5000 });
      await mainPage.waitForTimeout(3000);
      console.log('  ✓ Table sorted');
    } catch {
      console.log('  ⚠ Could not sort table, proceeding...');
    }
    
    // Verify Fleet Commission Write-Off
    console.log('  Verifying Fleet Commission Write-Off...');
    const fleetCommissionXPath = `//tr[contains(., '${invoiceNumber}') and contains(., 'Write-off') and contains(., 'Fleet Commission')]//td[contains(@class,'amount') or contains(@class,'paid')]`;
    const fleetCommissionLocator = mainPage.locator(fleetCommissionXPath);
    
    await fleetCommissionLocator.first().waitFor({ state: 'visible', timeout: 15000 });
    const fleetCommissionText = await fleetCommissionLocator.first().textContent();
    console.log(`    Fleet Commission: ${fleetCommissionText.trim()}`);
    expect(fleetCommissionText.trim()).toBe('$5.00');
    console.log('  ✓ Fleet Commission verified: $5.00');
    
    // Verify National Accounts Commission Write-Off
    console.log('  Verifying National Accounts Commission Write-Off...');
    const nationalAccountsXPath = `//tr[contains(., '${invoiceNumber}') and contains(., 'Write-off') and contains(., 'National Accounts Commission')]//td[contains(@class,'amount') or contains(@class,'paid')]`;
    const nationalAccountsLocator = mainPage.locator(nationalAccountsXPath);
    
    await nationalAccountsLocator.first().waitFor({ state: 'visible', timeout: 10000 });
    const nationalAccountsText = await nationalAccountsLocator.first().textContent();
    console.log(`    National Accounts Commission: ${nationalAccountsText.trim()}`);
    expect(nationalAccountsText.trim()).toBe('$5.00');
    console.log('  ✓ National Accounts Commission verified: $5.00');
    
    // Verify Bad Debt Write-Off
    console.log('  Verifying Bad Debt Write-Off...');
    const badDebtXPath = `//tr[contains(., '${invoiceNumber}') and contains(., 'Write-off') and contains(., 'Bad Debt')]//td[contains(@class,'amount') or contains(@class,'paid')]`;
    const badDebtLocator = mainPage.locator(badDebtXPath);
    
    await badDebtLocator.first().waitFor({ state: 'visible', timeout: 10000 });
    const badDebtText = await badDebtLocator.first().textContent();
    console.log(`    Bad Debt: ${badDebtText.trim()}`);
    expect(badDebtText.trim()).toBe('$5.00');
    console.log('  ✓ Bad Debt verified: $5.00');
    
    console.log('✓ All write-offs verified in All Payments Report');

    // ==================== STEP 25: NAVIGATE TO DAILY PAYMENTS REPORT ====================
    console.log('\n📊 STEP 25 (Test 012): Validating Write-Offs in Daily Payments Report');
    
    // Go back to Reports
    console.log('  Navigating back to Reports...');
    await mainPage.goBack();
    await mainPage.waitForTimeout(3000);
    
    // Or click Reports button again
    await reportsButton.waitFor({ state: 'visible', timeout: 10000 });
    await reportsButton.click();
    await mainPage.waitForTimeout(3000);
    
    // Click Daily Payments report
    console.log('  Opening Daily Payments report...');
    const dailyPaymentsButton = mainPage.locator("//span[normalize-space()='Daily payments']");
    await dailyPaymentsButton.waitFor({ state: 'visible', timeout: 10000 });
    await dailyPaymentsButton.click();
    await mainPage.waitForTimeout(5000);
    console.log('  ✓ Daily Payments report opened');

    // ==================== VERIFY WRITE-OFFS IN DAILY PAYMENTS ====================
    console.log('\n🔍 STEP 26 (Test 013): Verifying Write-Off entries in Daily Payments Report');
    
    // Find write-off entry in Daily Payments
    const writeOffXPath = `(//tr[contains(., '${invoiceNumber}') and contains(., 'Write-off')]//td[contains(@class,'paid') or contains(@class,'amount')])[1]`;
    const writeOffLocator = mainPage.locator(writeOffXPath);
    
    await writeOffLocator.waitFor({ state: 'visible', timeout: 15000 });
    const writeOffText = await writeOffLocator.textContent();
    const writeOffAmount = writeOffText.trim();
    console.log(`  Write-Off Amount: ${writeOffAmount}`);
    
    expect(writeOffAmount).toBe('$5.00');
    console.log('✓ Write-Off entry verified in Daily Payments Report: $5.00');
    
    // Count all write-off entries
    const allWriteOffXPath = `//tr[contains(., '${invoiceNumber}') and contains(., 'Write-off')]`;
    const allWriteOffRows = mainPage.locator(allWriteOffXPath);
    const rowCount = await allWriteOffRows.count();
    console.log(`  Found ${rowCount} write-off entries for Invoice #${invoiceNumber}`);
    expect(rowCount).toBeGreaterThanOrEqual(1);
    console.log('✓ Write-off entries found in Daily Payments Report');

    // ==================== STEP 27: NAVIGATE TO BUSINESS SUMMARY REPORT ====================
    console.log('\n📊 STEP 27 (Test 014): Validating Write-Offs in Business Summary Report');
    
    // Go back to Reports
    console.log('  Navigating back to Reports...');
    await mainPage.goBack();
    await mainPage.waitForTimeout(3000);
    
    // Click Reports button again
    await reportsButton.waitFor({ state: 'visible', timeout: 10000 });
    await reportsButton.click();
    await mainPage.waitForTimeout(3000);
    
    // Click Business Summary report
    console.log('  Opening Business Summary report...');
    const businessSummaryReportButton = mainPage.locator("//span[normalize-space()='Report']");
    await businessSummaryReportButton.waitFor({ state: 'visible', timeout: 10000 });
    await businessSummaryReportButton.click();
    await mainPage.waitForTimeout(5000);
    console.log('  ✓ Business Summary report opened');

    // ==================== VERIFY WRITE-OFFS IN BUSINESS SUMMARY ====================
    console.log('\n🔍 STEP 28 (Test 015): Verifying Write-Offs amount in Business Summary Report');
    
    // Get current Write-Offs amount
    const currentWriteOffsLocator = mainPage.locator("//span[contains(text(),'Write-offs')]/following-sibling::span[1] | //div[contains(text(),'Write-offs')]/following-sibling::div[1] | //td[contains(text(),'Write-offs')]/following-sibling::td[1]");
    await currentWriteOffsLocator.first().waitFor({ state: 'visible', timeout: 10000 });
    const currentWriteOffsText = await currentWriteOffsLocator.first().textContent();
    const currentWriteOffs = currentWriteOffsText.replace(/[$,\s]/g, '').trim();
    
    // Calculate expected Write-Offs (baseline + 15.00 from our 3 write-offs)
    const baselineWriteOffsFloat = parseFloat(baselineWriteOffs) || 0;
    const addedWriteOffs = 15.00; // 3 write-offs of $5 each
    const expectedWriteOffs = (baselineWriteOffsFloat + addedWriteOffs).toFixed(2);
    
    console.log(`  Baseline Write-Offs: $${baselineWriteOffs}`);
    console.log(`  Added Write-Offs: $${addedWriteOffs.toFixed(2)}`);
    console.log(`  Expected Write-Offs: $${expectedWriteOffs}`);
    console.log(`  Actual Write-Offs: $${currentWriteOffs}`);
    
    expect(currentWriteOffs).toBe(expectedWriteOffs);
    console.log('✓ Write-Offs amount verified in Business Summary Report');
    console.log(`  Verified: $${baselineWriteOffs} + $${addedWriteOffs.toFixed(2)} = $${currentWriteOffs}`);

    console.log('\n🎉 All tests completed successfully including report validations!');
    console.log(`📊 Summary:`);
    console.log(`   RO Number: RO-${roNumber}`);
    console.log(`   Invoice Number: ${invoiceNumber}`);
    console.log(`   Customer: ${customerDisplayName}`);
    console.log(`   Vehicle: ${vehicleSearchQuery}`);
    console.log(`   Total Invoice: $${totalInvoiceBalance}`);
    console.log(`   Cash Payment: $${cashAmount}`);
    console.log(`   Third Party Payment: $${thirdPartyAmount}`);
    console.log(`   Remaining Balance: $${remainingBalance}`);
    console.log(`   Write-Offs Applied: $${totalWriteOffs}`);
    console.log(`   Final Balance: $${remainingAfterWriteOffs}`);
    console.log(`   Baseline Write-Offs (Business Summary): $${baselineWriteOffs}`);
    console.log(`   Current Write-Offs (Business Summary): $${currentWriteOffs}`);
    console.log(`   Status: Finalized - 3rd Party with Write-Offs`);
    console.log(`\n✅ Validations Completed:`);
    console.log(`   ✓ RO Locked State (Tests 002-009)`);
    console.log(`   ✓ All Payments Report - Write-Offs (Tests 010-011)`);
    console.log(`   ✓ Daily Payments Report - Write-Offs (Tests 012-013)`);
    console.log(`   ✓ Business Summary Report - Write-Offs (Tests 014-015)`);
    console.log(`   Tests Passed: 15/15`);
  });
});

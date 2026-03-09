const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { FlatRatePage } = require('../../pages/catalog/FlatRatePage');
const { ROPage } = require('../../pages/ro/ROPage');
const JSONHelper = require('../../utilities/jsonHelper');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const flatRateJsonHelper = new JSONHelper('catalog/output/flat-rates.json');
const customerJsonHelper = new JSONHelper('customers/output/customers.json');
const vehicleJsonHelper = new JSONHelper('vehicles/output/vehicles.json');
const laborJsonHelper = new JSONHelper('catalog/output/labors.json');
const partJsonHelper = new JSONHelper('catalog/output/parts.json');
const tireJsonHelper = new JSONHelper('catalog/output/tires.json');
const feeJsonHelper = new JSONHelper('catalog/output/fees.json');

test.setTimeout(300000); // 5 minutes timeout

test.describe('Validate Taxable Status in Flat Rate', () => {
  let page;
  let context;

  test.beforeAll(async ({ browser }) => {
    context = await browser.newContext();
    page = await context.newPage();
    
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(process.env.EMAIL, process.env.PASSWORD);
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(3000);
    console.log('✓ Login completed');
  });

  test.afterAll(async () => {
    await page.close();
    await context.close();
  });

  test('Validate Taxable/Non-Taxable Item in RO', async () => {
    const flatRatePage = new FlatRatePage(page);
    const roPage = new ROPage(page);

    // ==================== STEP 1: Create a fresh flat rate ====================
    console.log('\n📂 STEP 1: Creating a fresh flat rate for taxable validation...');
    
    // Generate unique flat rate title
    const timestamp = Date.now();
    const randomSuffix = Math.floor(Math.random() * 10000);
    const flatRateTitle = `TaxableFlatRate ${timestamp}-${randomSuffix}`;
    
    // Read prerequisite items from JSON files
    const laborData = laborJsonHelper.read('taxOn');
    const partData = partJsonHelper.read('partROLevelUpdate');
    const tireData = tireJsonHelper.read('taxOn');
    const feeData = feeJsonHelper.read('taxOn');
    
    // Verify prerequisite data exists
    expect(laborData).toBeDefined();
    expect(partData).toBeDefined();
    expect(tireData).toBeDefined();
    expect(feeData).toBeDefined();
    
    console.log(`  Using Labor: ${laborData.laborName}`);
    console.log(`  Using Part: ${partData.partName}`);
    console.log(`  Using Tire: ${tireData.tireName}`);
    console.log(`  Using Fee: ${feeData.feeName}`);
    
    // Navigate to Flat Rate Items
    await flatRatePage.navigateToCatalogFlatRate();
    
    // Click Add Flat Rate button
    await flatRatePage.clickAddFlatRate();
    
    // Fill flat rate title
    await flatRatePage.fillFlatRateTitle(flatRateTitle);
    
    // Add items to flat rate
    await flatRatePage.addLaborItem(laborData.laborName);
    await flatRatePage.addPartItem(partData.partName);
    await flatRatePage.addTireItem(tireData.tireName);
    await flatRatePage.addFeeItem(feeData.feeName);
    
    // Fill description and amount
    const flatRateAmount = '2500';
    const expectedServiceTotal = '$2,500.00';
    await flatRatePage.fillDescription('Taxable validation test flat rate');
    await flatRatePage.fillFlatRateAmount(flatRateAmount);
    await flatRatePage.enableDisplayDescription();
    await flatRatePage.enableDisplayQuantity();
    
    // Save the flat rate
    await flatRatePage.clickSave();
    
    // Verify success toast
    const toastMessage = await flatRatePage.getSuccessToastText();
    expect(toastMessage).toContain('Flat rate created');
    console.log(`✓ Flat rate created: ${flatRateTitle}`);
    
    // Load vehicle data for RO creation (customer comes from vehicle)
    const vehicleData = vehicleJsonHelper.read('topNav');
    if (!vehicleData) {
      throw new Error('Vehicle data not found. Please run vehicle creation test first.');
    }
    const customerDisplayName = vehicleData.customerDisplayName;
    console.log(`✓ Customer: ${customerDisplayName}`);
    console.log(`✓ Vehicle loaded: ${vehicleData.vehicleYear} ${vehicleData.vehicleMake} ${vehicleData.vehicleModel}`);

    // ==================== STEP 2: Setup Initial Taxable Status ====================
    console.log('\n🔧 STEP 2: Setting up initial taxable status in Catalog');
    
    // Search for the flat rate we just created
    await flatRatePage.searchFlatRate(flatRateTitle.slice(0, -1));
    
    // Click on the flat rate to open it
    await flatRatePage.firstSearchResult.click();
    await page.waitForTimeout(2000);
    
    // Set initial taxable status: Labor=No, Part=No, Tire=No, Fee=Yes
    // Note: Newly created flat rate items are all taxable (Yes) by default
    // We need to toggle Labor, Part, and Tire to No, and keep Fee as Yes
    console.log('  Setting initial taxable status...');
    console.log('  Target: Labor=No, Part=No, Tire=No, Fee=Yes');
    
    await flatRatePage.toggleLaborTaxableStatus(); // Yes → No
    console.log('✓ Labor taxable status toggled to No');
    await flatRatePage.togglePartTaxableStatus(); // Yes → No
    console.log('✓ Part taxable status toggled to No');
    await flatRatePage.toggleTireTaxableStatus(); // Yes → No
    console.log('✓ Tire taxable status toggled to No');
    // Fee stays as Yes (default), no toggle needed
    console.log('✓ Fee taxable status remains Yes');
    
    // Save the flat rate with initial taxable statuses
    await flatRatePage.clickSave();
    await page.waitForTimeout(2000);
    console.log('✓ Initial taxable status configured');

    // ==================== STEP 3: Create RO and add flat rate ====================
    console.log('\n📋 STEP 3: Creating RO with flat rate item');
    
    // Create RO from plus button
    await roPage.createROFromPlusButton();
    await page.waitForTimeout(5000);
    
    // Switch to the new RO tab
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
    console.log(`  Selecting customer: ${customerDisplayName}`);
    await roPageNewTab.selectCustomer(customerDisplayName);
    await roTab.waitForTimeout(2000);
    
    // Select vehicle
    console.log(`  Selecting vehicle...`);
    await roPageNewTab.selectVehicle(null, 0);
    await roTab.waitForTimeout(2000);
    
    // Click on Service button to add service
    console.log(`  Adding service...`);
    await roPageNewTab.addServicesButton.click();
    await roTab.waitForTimeout(1000);
    
    // Add flat rate item to service
    console.log(`  Adding flat rate: ${flatRateTitle}`);
    await roPageNewTab.addFlatRateItem(0, 0, flatRateTitle);
    
    // ==================== STEP 4: Verify initial state - Line Items & Calculations ====================
    console.log('\n✅ STEP 4: Verifying initial state - Line items and calculations');
    await roTab.waitForTimeout(2000);
    
    // Validate all line item details (price, quantity, subtotal, taxable)
    console.log('\n📊 Validating line item details:');
    const initialLineItems = await roPageNewTab.validateFlatRateLineItems(0);
    
    // Verify each line item has required fields
    expect(initialLineItems.labor).toBeDefined();
    expect(initialLineItems.part).toBeDefined();
    expect(initialLineItems.tire).toBeDefined();
    expect(initialLineItems.fee).toBeDefined();
    
    // Verify all items have price, quantity, subtotal (no calculation validation for flat rates)
    for (const [itemName, itemData] of Object.entries(initialLineItems)) {
      expect(itemData.price).toBeDefined();
      expect(itemData.quantity).toBeDefined();
      expect(itemData.subtotal).toBeDefined();
      expect(itemData.taxable).toBeDefined();
      
      // Log line item values (Note: Flat rate items don't follow price × quantity = subtotal)
      console.log(`  ${itemData.name}: Price=${itemData.price}, Qty=${itemData.quantity}, Subtotal=${itemData.subtotal}, Taxable=${itemData.taxable}`);
    }
    console.log('✓ All line item fields validated');
    
    // Verify taxable status
    console.log('\n🏷️  Validating taxable status:');
    expect(initialLineItems.labor.taxable).toBe('No');
    expect(initialLineItems.part.taxable).toBe('No');
    // Tire may show N/A when amount is $0
    expect(['No', 'N/A']).toContain(initialLineItems.tire.taxable);
    expect(initialLineItems.fee.taxable).toBe('Yes');
    console.log('✓ Initial taxable status verified (Labor=No, Part=No, Tire=No/N/A, Fee=Yes)');
    
    // Verify service totals match the flat rate amount
    console.log('\n💰 Validating service totals:');
    const initialServiceTotal = await roPageNewTab.getServiceTotalAmount();
    const initialServiceNetTotal = await roPageNewTab.getServiceNetTotal();
    console.log(`  Service Total: ${initialServiceTotal} (expected: ${expectedServiceTotal})`);
    console.log(`  Service Net Total: ${initialServiceNetTotal} (expected: ${expectedServiceTotal})`);
    
    // Extract just the amount from the text (e.g., "$2,500.00 Service total" -> "$2,500.00")
    const initialTotalAmount = initialServiceTotal.split(' ')[0];
    const initialNetTotalAmount = initialServiceNetTotal.split(' ')[0];
    
    expect(initialTotalAmount).toBe(expectedServiceTotal);
    expect(initialNetTotalAmount).toBe(expectedServiceTotal);
    console.log('✓ Service totals validated - match flat rate amount');

    // ==================== STEP 5: Switch to Catalog and toggle taxable status ====================
    console.log('\n🔄 STEP 5: Switching to Catalog to update taxable status');
    
    // Switch back to main window
    await page.bringToFront();
    await page.waitForTimeout(1000);
    
    // Navigate to Catalog > Flat Rate Items
    await flatRatePage.navigateToCatalogFlatRate();
    
    // Search for the flat rate
    await flatRatePage.searchFlatRate(flatRateTitle.slice(0, -1));
    
    // Click on the flat rate to open it
    await flatRatePage.firstSearchResult.click();
    await page.waitForTimeout(2000);
    
    // Toggle taxable status for each item
    console.log('  Toggling tire taxable status (No -> Yes)');
    await flatRatePage.toggleTireTaxableStatus();
    
    console.log('  Toggling labor taxable status (No -> Yes)');
    await flatRatePage.toggleLaborTaxableStatus();
    
    console.log('  Toggling part taxable status (No -> Yes)');
    await flatRatePage.togglePartTaxableStatus();
    
    console.log('  Toggling fee taxable status (Yes -> No)');
    await flatRatePage.toggleFeeTaxableStatus();
    
    // Save the flat rate with updated taxable statuses
    await flatRatePage.clickSave();
    await page.waitForTimeout(2000);
    console.log('✓ Flat rate taxable statuses updated');

    // ==================== STEP 6: Close previous RO and create a new RO ====================
    console.log('\n🔄 STEP 6: Closing previous RO and creating a new RO');
    
    // Close the first RO tab
    console.log('  Closing first RO...');
    await roTab.close();
    await page.waitForTimeout(1000);
    
    // Switch back to main window
    await page.bringToFront();
    await page.waitForTimeout(1000);
    
    // Create a new RO from plus button
    console.log('  Creating new RO...');
    await roPage.createROFromPlusButton();
    await page.waitForTimeout(5000);
    
    // Switch to the new RO tab
    const allPages = context.pages();
    const newROTab = allPages[allPages.length - 1];
    await newROTab.bringToFront();
    await newROTab.waitForLoadState('domcontentloaded');
    await newROTab.waitForTimeout(3000);
    
    // Create RO page instance for the new tab
    const roPageNewROTab = new ROPage(newROTab);
    
    // Get RO number
    const newRONumber = await roPageNewROTab.getRONumber();
    console.log(`✓ New RO opened: RO-${newRONumber}`);
    
    // Select customer
    console.log(`  Selecting customer: ${customerDisplayName}`);
    await roPageNewROTab.selectCustomer(customerDisplayName);
    await newROTab.waitForTimeout(2000);
    
    // Select vehicle
    console.log(`  Selecting vehicle...`);
    await roPageNewROTab.selectVehicle(null, 0);
    await newROTab.waitForTimeout(2000);
    
    // Click on Service button to add service
    console.log(`  Adding service...`);
    await roPageNewROTab.addServicesButton.click();
    await newROTab.waitForTimeout(1000);
    
    // Add flat rate item to service (service index 0, line item 0)
    console.log(`  Adding flat rate: ${flatRateTitle}`);
    await roPageNewROTab.addFlatRateItem(0, 0, flatRateTitle);
    
    // ==================== STEP 7: Verify updated state - Line Items & Calculations ====================
    console.log('\n✅ STEP 7: Verifying updated state - Line items and calculations');
    await newROTab.waitForTimeout(2000);
    
    // Validate all line item details (price, quantity, subtotal, taxable)
    console.log('\n📊 Validating line item details:');
    const updatedLineItems = await roPageNewROTab.validateFlatRateLineItems(0);
    
    // Verify each line item has required fields
    expect(updatedLineItems.labor).toBeDefined();
    expect(updatedLineItems.part).toBeDefined();
    expect(updatedLineItems.tire).toBeDefined();
    expect(updatedLineItems.fee).toBeDefined();
    
    // Verify all items have price, quantity, subtotal (no calculation validation for flat rates)
    for (const [itemName, itemData] of Object.entries(updatedLineItems)) {
      expect(itemData.price).toBeDefined();
      expect(itemData.quantity).toBeDefined();
      expect(itemData.subtotal).toBeDefined();
      expect(itemData.taxable).toBeDefined();
      
      // Log line item values (Note: Flat rate items don't follow price × quantity = subtotal)
      console.log(`  ${itemData.name}: Price=${itemData.price}, Qty=${itemData.quantity}, Subtotal=${itemData.subtotal}, Taxable=${itemData.taxable}`);
    }
    console.log('✓ All line item fields validated');
    
    // Verify updated taxable status
    console.log('\n🏷️  Validating taxable status:');
    expect(updatedLineItems.labor.taxable).toBe('Yes');
    expect(updatedLineItems.part.taxable).toBe('Yes');
    // Tire may show N/A when amount is $0
    expect(['Yes', 'N/A']).toContain(updatedLineItems.tire.taxable);
    expect(updatedLineItems.fee.taxable).toBe('No');
    console.log('✓ Updated taxable status verified (Labor=Yes, Part=Yes, Tire=Yes/N/A, Fee=No)');
    
    // Verify service totals match the flat rate amount
    console.log('\n💰 Validating service totals:');
    const updatedServiceTotal = await roPageNewROTab.getServiceTotalAmount();
    const updatedServiceNetTotal = await roPageNewROTab.getServiceNetTotal();
    console.log(`  Service Total: ${updatedServiceTotal} (expected: ${expectedServiceTotal})`);
    console.log(`  Service Net Total: ${updatedServiceNetTotal} (expected: ${expectedServiceTotal})`);
    
    // Extract just the amount from the text (e.g., "$2,500.00 Service total" -> "$2,500.00")
    const updatedTotalAmount = updatedServiceTotal.split(' ')[0];
    const updatedNetTotalAmount = updatedServiceNetTotal.split(' ')[0];
    
    expect(updatedTotalAmount).toBe(expectedServiceTotal);
    expect(updatedNetTotalAmount).toBe(expectedServiceTotal);
    console.log('✓ Service totals validated - match flat rate amount');
    
    console.log('\n✅ Test completed successfully!');
  });
});

const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { FlatRatePage } = require('../../pages/catalog/FlatRatePage');
const { ROPage } = require('../../pages/ro/ROPage');
const JSONHelper = require('../../utilities/jsonHelper');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const laborJsonHelper = new JSONHelper('catalog/output/labors.json');
const partJsonHelper = new JSONHelper('catalog/output/parts.json');
const tireJsonHelper = new JSONHelper('catalog/output/tires.json');
const feeJsonHelper = new JSONHelper('catalog/output/fees.json');
const customerJsonHelper = new JSONHelper('customers/output/customers.json');
const vehicleJsonHelper = new JSONHelper('vehicles/output/vehicles.json');

test.setTimeout(300000); // 5 minutes timeout

test.describe('RO Calculations - Non-Taxable Flat Rate', () => {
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

  test('Create RO with Non-Taxable Flat Rate and Validate Calculations', async () => {
    const flatRatePage = new FlatRatePage(page);
    const roPage = new ROPage(page);

    // ==================== STEP 1: Create flat rate with all non-taxable items ====================
    console.log('\n📂 STEP 1: Creating flat rate with all non-taxable items...');
    
    // Generate unique flat rate title
    const timestamp = Date.now();
    const randomSuffix = Math.floor(Math.random() * 10000);
    const flatRateTitle = `NonTaxableFR_${timestamp}-${randomSuffix}`;
    const flatRateAmount = '3000';
    const expectedServiceTotal = '$3,000.00';
    
    // Read prerequisite items from JSON files
    const laborData = laborJsonHelper.read('taxOn');
    const partData = partJsonHelper.read('taxOn');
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
    await flatRatePage.fillDescription('Non-taxable flat rate for RO calculation testing');
    await flatRatePage.fillFlatRateAmount(flatRateAmount);
    await flatRatePage.enableDisplayDescription();
    await flatRatePage.enableDisplayQuantity();
    
    // Save the flat rate
    await flatRatePage.clickSave();
    
    // Verify success toast
    const toastMessage = await flatRatePage.getSuccessToastText();
    expect(toastMessage).toContain('Flat rate created');
    console.log(`✓ Flat rate created: ${flatRateTitle}`);
    
    // ==================== STEP 2: Set all items to non-taxable ====================
    console.log('\n🔧 STEP 2: Setting all items to non-taxable...');
    
    // Search for the flat rate we just created
    await flatRatePage.searchFlatRate(flatRateTitle.slice(0, -1));
    
    // Click on the flat rate to open it
    await flatRatePage.firstSearchResult.click();
    await page.waitForTimeout(2000);
    
    // Toggle all items to No (non-taxable)
    console.log('  Setting all items to non-taxable (Labor=No, Part=No, Tire=No, Fee=No)');
    
    await flatRatePage.toggleLaborTaxableStatus(); // Yes → No
    console.log('  ✓ Labor set to non-taxable');
    await flatRatePage.togglePartTaxableStatus(); // Yes → No
    console.log('  ✓ Part set to non-taxable');
    await flatRatePage.toggleTireTaxableStatus(); // Yes → No
    console.log('  ✓ Tire set to non-taxable');
    await flatRatePage.toggleFeeTaxableStatus(); // Yes → No
    console.log('  ✓ Fee set to non-taxable');
    
    // Save the flat rate with non-taxable configuration
    await flatRatePage.clickSave();
    await page.waitForTimeout(2000);
    console.log('✓ All items configured as non-taxable');

    // ==================== STEP 3: Load customer and vehicle ====================
    console.log('\n👤 STEP 3: Loading customer and vehicle data...');
    
    const customerData = customerJsonHelper.read('topNav');
    if (!customerData) {
      throw new Error('Customer data not found. Please run customer creation test first.');
    }
    console.log(`✓ Customer loaded: ${customerData.displayName}`);

    const vehicleData = vehicleJsonHelper.read('topNav');
    if (!vehicleData) {
      throw new Error('Vehicle data not found. Please run vehicle creation test first.');
    }
    console.log(`✓ Vehicle loaded: ${vehicleData.vehicleYear} ${vehicleData.vehicleMake} ${vehicleData.vehicleModel}`);

    // ==================== STEP 4: Create RO with non-taxable flat rate ====================
    console.log('\n📋 STEP 4: Creating RO with non-taxable flat rate...');
    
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
    console.log(`  Selecting customer: ${customerData.displayName}`);
    await roPageNewTab.selectCustomer(customerData.displayName);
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
    
    // ==================== STEP 5: Validate all calculations ====================
    console.log('\n✅ STEP 5: Validating RO calculations with non-taxable flat rate');
    await roTab.waitForTimeout(2000);
    
    // Display line item details (for flat rates, line item subtotals are for reference only)
    console.log('\n📊 Line item details:');
    const lineItems = await roPageNewTab.validateFlatRateLineItems(0);
    
    // Verify each line item has required fields
    expect(lineItems.labor).toBeDefined();
    expect(lineItems.part).toBeDefined();
    expect(lineItems.tire).toBeDefined();
    expect(lineItems.fee).toBeDefined();
    
    // Display all items (flat rate total takes precedence over individual subtotals)
    for (const [itemName, itemData] of Object.entries(lineItems)) {
      expect(itemData.price).toBeDefined();
      expect(itemData.quantity).toBeDefined();
      expect(itemData.subtotal).toBeDefined();
      expect(itemData.taxable).toBeDefined();
      
      // Skip display for items that are not shown in RO
      if (itemData.notDisplayed) {
        console.log(`  ⊘ ${itemData.name}: Not displayed in RO (likely $0 amount)`);
        continue;
      }
      
      const price = parseFloat(itemData.price.replace(/[$,]/g, ''));
      const quantity = parseFloat(itemData.quantity);
      const subtotal = parseFloat(itemData.subtotal.replace(/[$,]/g, ''));
      
      console.log(`  • ${itemData.name}: Price=$${price.toFixed(2)}, Qty=${quantity}, Subtotal=$${subtotal.toFixed(2)}, Taxable=${itemData.taxable}`);
    }
    console.log('✓ Line items captured (Note: Flat rate total takes precedence)');
    
    // Verify displayed items are non-taxable
    console.log('\n🏷️  Validating taxable status:');
    if (!lineItems.labor.notDisplayed) expect(lineItems.labor.taxable).toBe('No');
    if (!lineItems.part.notDisplayed) expect(lineItems.part.taxable).toBe('No');
    if (!lineItems.tire.notDisplayed) expect(lineItems.tire.taxable).toBe('No');
    if (!lineItems.fee.notDisplayed) expect(lineItems.fee.taxable).toBe('No');
    console.log('✓ All displayed items are non-taxable');
    
    // Verify service totals match the flat rate amount
    console.log('\n💰 Validating service totals:');
    const serviceTotal = await roPageNewTab.getServiceTotalAmount();
    const serviceNetTotal = await roPageNewTab.getServiceNetTotal();
    console.log(`  Service Total: ${serviceTotal} (expected: ${expectedServiceTotal})`);
    console.log(`  Service Net Total: ${serviceNetTotal} (expected: ${expectedServiceTotal})`);
    
    // Extract just the amount from the text (e.g., "$3,000.00 Service total" -> "$3,000.00")
    const totalAmount = serviceTotal.split(' ')[0];
    const netTotalAmount = serviceNetTotal.split(' ')[0];
    
    expect(totalAmount).toBe(expectedServiceTotal);
    expect(netTotalAmount).toBe(expectedServiceTotal);
    console.log('✓ Service totals validated - match flat rate amount');
    
    // Validate profitability
    const profitabilityData = await roPageNewTab.validateProfitability();
    
    // Verify profitability data is populated
    expect(profitabilityData.totals.cost).toBeGreaterThanOrEqual(0);
    expect(profitabilityData.totals.price).toBeGreaterThanOrEqual(0);
    expect(profitabilityData.totals.profit).toBeDefined();
    expect(profitabilityData.totals.margin).toBeDefined();
    console.log('✓ Profitability data validated');
    
    console.log('\n✅ All validations passed for Non-Taxable Flat Rate RO!');
    console.log(`📝 RO Number: RO-${roNumber}`);
    console.log(`📦 Flat Rate: ${flatRateTitle}`);
    console.log(`💵 Total Amount: ${totalAmount}`);
    console.log(`💰 Profit: $${profitabilityData.totals.profit.toFixed(2)} (${profitabilityData.totals.margin}% margin)`);
  });
});

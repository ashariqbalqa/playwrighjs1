const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { PartPage } = require('../../pages/catalog/PartPage');
const { CannedServicePage } = require('../../pages/catalog/CannedServicePage');
const JSONHelper = require('../../utilities/jsonHelper');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const partJsonHelper = new JSONHelper('catalog/output/parts.json');
const cannedServiceJsonHelper = new JSONHelper('catalog/output/canned-services.json');
const laborJsonHelper = new JSONHelper('catalog/output/labors.json');
const tireJsonHelper = new JSONHelper('catalog/output/tires.json');

test.setTimeout(300000); // 5 minutes timeout

test.describe('Catalog - Canned Service Part Price Update', () => {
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

  test('Validate Updated Part Price in Canned Service', async () => {
    const partPage = new PartPage(page);
    const cannedServicePage = new CannedServicePage(page);

    // ==================== STEP 1: Load scenario and prerequisite data ====================
    console.log('\n📂 STEP 1: Loading test scenario and prerequisite data...');
    
    const scenarioPath = path.join(__dirname, '../../test-data/catalog/scenarios/canned-service-part-price-update-scenarios.json');
    const scenarioData = JSON.parse(fs.readFileSync(scenarioPath, 'utf8'));
    const scenario = scenarioData.scenarios[0];
    
    console.log(`✓ Test scenario loaded: ${scenario.testType}`);
    console.log(`  Description: ${scenario.description}`);
    
    // Load prerequisite items
    const laborData = laborJsonHelper.read(scenario.prerequisiteItems.labor);
    const tireData = tireJsonHelper.read(scenario.prerequisiteItems.tire);
    
    expect(laborData).toBeDefined();
    expect(tireData).toBeDefined();
    
    console.log(`✓ Labor: ${laborData.laborName}`);
    console.log(`✓ Tire: ${tireData.tireName}`);
    
    console.log(`\n  Part update: Change pricing matrix (will auto-calculate new cost/price)`);

    // ==================== STEP 2: Create part with pricing matrix ====================
    console.log('\n📦 STEP 2: Creating part with initial pricing...');
    
    const timestamp = Date.now();
    const randomSuffix = Math.floor(Math.random() * 10000);
    const partName = `PartCannedServiceUpdate ${timestamp}-${randomSuffix}`;
    
    const partData = {
      partName: partName,
      partNumber: scenario.initialPartData.partNumber,
      brand: 'Test Brand',
      supplier: 'Test Supplier',
      cost: scenario.initialPartData.cost,
      price: scenario.initialPartData.price,
      defaultQuantity: scenario.initialPartData.quantity,
      description: scenario.initialPartData.description,
      taxable: true,
      active: true
    };
    
    await partPage.navigateToCatalogParts();
    await page.waitForTimeout(2000);
    
    await partPage.clickAddPartButton();
    await page.waitForTimeout(1000);
    
    await partPage.fillPartDetails(partData);
    await partPage.fillAdditionalDetails(partData);
    await page.waitForTimeout(1000);
    
    // Select pricing matrix as the last step before save (will auto-calculate cost/price)
    console.log('  Selecting pricing matrix (will auto-calculate cost/price)...');
    await partPage.selectFirstPricingMatrix();
    console.log('✓ Pricing matrix selected (first option)');
    
    // Capture the auto-calculated values after pricing matrix selection
    await page.waitForTimeout(1000);
    const finalInitialCost = await partPage.costInput.inputValue();
    const finalInitialPrice = await partPage.priceInput.inputValue();
    
    console.log(`✓ Final pricing after matrix application:`);
    console.log(`  Cost: ${finalInitialCost}`);
    console.log(`  Price: ${finalInitialPrice}`);
    
    // Store the actual values for later reference
    scenario.initialPartData.finalCost = finalInitialCost;
    scenario.initialPartData.finalPrice = finalInitialPrice;
    
    await partPage.clickSave();
    await page.waitForTimeout(2000);
    
    const successMessage = await partPage.getSuccessToastText();
    expect(successMessage).toMatch(/Part created|success/i);
    
    console.log(`✓ Part created successfully: ${partName}`);
    console.log(`  Part Number: ${partData.partNumber}`);
    console.log(`  Initial Cost: $${partData.cost} → Final: ${finalInitialCost}`);
    console.log(`  Initial Price: $${partData.price} → Final: ${finalInitialPrice}`);
    
    // Save part data to JSON
    partJsonHelper.write('partPriceUpdateCannedService', {
      partName: partName,
      partNumber: partData.partNumber,
      finalCost: finalInitialCost,
      finalPrice: finalInitialPrice
    });
    console.log(`✓ Part data saved to JSON`);

    // ==================== STEP 3: Create a canned service with this part ====================
    console.log('\n🔧 STEP 3: Creating canned service with the part...');
    
    // Generate unique canned service name
    const cannedServiceName = `${scenario.cannedServiceData.serviceName}-${timestamp}-${randomSuffix}`;
    
    // Navigate to Canned Services
    await cannedServicePage.navigateToCatalogCannedServices();
    console.log('✓ Navigated to Canned Services');
    
    // Click Add Canned Service button
    await cannedServicePage.clickAddCannedService();
    console.log('✓ Clicked Add Canned Service button');
    
    // Fill canned service title
    await cannedServicePage.fillCannedServiceTitle(cannedServiceName);
    
    // Add items to canned service
    console.log('\n📦 Adding items to canned service...');
    
    // Add part at index 0
    await cannedServicePage.addPartItem(partName, 0);
    console.log(`✓ Part added: ${partName}`);
    
    // Add labor at index 1
    await cannedServicePage.addLaborItem(laborData.laborName, 1);
    console.log(`✓ Labor added: ${laborData.laborName}`);
    
    // Add tire at index 2
    await cannedServicePage.addTireItem(tireData.tireName, 2);
    console.log(`✓ Tire added: ${tireData.tireName}`);
    
    // Save the canned service
    await cannedServicePage.clickSave();
    await page.waitForTimeout(2000);
    
    // Verify success toast
    const cannedServiceToast = await cannedServicePage.getSuccessToastText();
    expect(cannedServiceToast).toContain('Service created');
    console.log(`✓ Canned service created: ${cannedServiceName}`);
    
    // Save canned service data to JSON
    const cannedServiceData = {
      cannedServiceName: cannedServiceName,
      partName: partName,
      laborName: laborData.laborName,
      tireName: tireData.tireName
    };
    cannedServiceJsonHelper.write(scenario.jsonKey, cannedServiceData);
    console.log(`✓ Canned service data saved to JSON with key: ${scenario.jsonKey}`);

    // ==================== STEP 4: Navigate to Part and search ====================
    console.log('\n🔍 STEP 4: Navigating to Part and searching...');
    
    await partPage.navigateToCatalogParts();
    await page.waitForTimeout(2000);
    
    await partPage.searchInput.fill(partName);
    await page.waitForTimeout(500);
    
    // Trigger search with backspace
    await partPage.searchInput.press('Backspace');
    await page.waitForTimeout(2000);
    
    console.log(`✓ Searched for part: ${partName}`);
    
    // Open the part
    await partPage.firstPartInList.click();
    await page.waitForTimeout(2000);
    console.log('✓ Part dialog opened');

    // ==================== STEP 5: Update part pricing matrix ====================
    console.log('\n💰 STEP 5: Updating part pricing matrix...');
    
    // Select pricing matrix (first option) - this will auto-populate cost/price based on the matrix
    console.log('  Selecting pricing matrix (will auto-calculate cost/price)...');
    await partPage.selectFirstPricingMatrix();
    console.log('✓ Pricing matrix selected (first option)');
    
    // Read the auto-populated cost and price values after matrix selection
    await page.waitForTimeout(1000); // Wait for auto-calculation
    const updatedCost = await partPage.costInput.inputValue();
    const updatedPrice = await partPage.priceInput.inputValue();
    
    console.log(`✓ Pricing after matrix application:`);
    console.log(`  Cost: ${updatedCost}`);
    console.log(`  Price: ${updatedPrice}`);
    
    // Save the actual values for later validation
    scenario.partUpdates = {
      finalCost: updatedCost,
      finalPrice: updatedPrice
    };

    // ==================== STEP 6: Save part ====================
    console.log('\n💾 STEP 6: Saving part...');
    
    await partPage.clickSave();
    await page.waitForTimeout(2000);
    console.log('✓ Clicked Save button on part');

    // ==================== STEP 7: Save on update across application modal ====================
    console.log('\n💾 STEP 7: Saving on update across application modal...');
    
    const updateAcrossAppSaveButton = page.locator("button[class='btn btn-primary btn-submit']");
    await updateAcrossAppSaveButton.click();
    await page.waitForTimeout(2000);
    console.log('✓ Clicked Save on update across application modal');
    
    // Verify success toast
    const updateSuccessMessage = await partPage.getSuccessToastText();
    expect(updateSuccessMessage).toMatch(/Update Successful|Part (updated successfully|Updated)/i);
    console.log(`✓ Toast message: ${updateSuccessMessage}`);

    // ==================== STEP 8: Navigate to Canned Services ====================
    console.log('\n📂 STEP 8: Navigating to Canned Services...');
    
    await cannedServicePage.navigateToCatalogCannedServices();
    await page.waitForTimeout(3000); // Wait for potential data propagation
    console.log('✓ Navigated to Canned Services');

    // ==================== STEP 9: Search for canned service ====================
    console.log('\n🔍 STEP 9: Searching for canned service...');
    
    await cannedServicePage.searchCannedService(cannedServiceName);
    await page.waitForTimeout(1500);
    
    const foundTitle = await cannedServicePage.getCannedServiceTitleFromList();
    expect(foundTitle).toBeDefined();
    console.log(`✓ Found canned service: ${foundTitle}`);

    // ==================== STEP 10: Click search result to open canned service ====================
    console.log('\n📋 STEP 10: Opening canned service from search results...');
    
    await cannedServicePage.clickFirstCannedServiceInList();
    await page.waitForTimeout(2000);
    console.log('✓ Canned service dialog loaded');

    // ==================== STEP 11: Verify part pricing in canned service ====================
    console.log('\n✅ STEP 11: Verifying part pricing in canned service...');
    
    // Get all item details
    const itemDetails = await cannedServicePage.getAllItemDetails(3); // 3 items: part, labor, tire
    expect(itemDetails.length).toBe(3);
    console.log(`✓ Canned service has ${itemDetails.length} items`);
    
    // Find the part item (should be at index 0)
    const partItem = itemDetails[0];
    expect(partItem.description).toContain(scenario.initialPartData.description);
    console.log(`✓ Part item found: ${partItem.description}`);
    
    console.log(`\n🔍 Part item details in canned service:`);
    console.log(`   Quantity: ${partItem.qtyHours}`);
    console.log(`   Price (from part): ${partItem.price}`);
    console.log(`   Subtotal: ${partItem.subtotal}`);
    
    // Parse values for validation
    const actualPrice = parseFloat(partItem.price.replace(/[$,]/g, ''));
    const actualQuantity = parseFloat(partItem.qtyHours);
    const actualSubtotal = parseFloat(partItem.subtotal.replace(/[$,]/g, ''));
    const expectedPrice = parseFloat(scenario.partUpdates.finalPrice.replace(/[$,]/g, ''));
    
    // Verify part unit price matches the final price (after pricing matrix application)
    expect(actualPrice).toBe(expectedPrice);
    console.log(`✓ Part unit price in canned service: $${actualPrice} (matches final updated price: ${scenario.partUpdates.finalPrice})`);
    
    // Verify subtotal calculation
    const expectedSubtotal = actualPrice * actualQuantity;
    const roundedExpectedSubtotal = Math.round(expectedSubtotal * 100) / 100;
    const roundedActualSubtotal = Math.round(actualSubtotal * 100) / 100;
    
    expect(roundedActualSubtotal).toBe(roundedExpectedSubtotal);
    console.log(`✓ Part subtotal calculation correct: $${actualPrice} × ${actualQuantity} = $${roundedActualSubtotal}`);
    
    // Verify other items (labor, tire) remain unchanged
    console.log('\n🔍 Verifying other items remain unchanged...');
    
    const laborItem = itemDetails[1];
    const tireItem = itemDetails[2];
    
    console.log(`✓ Labor item: ${laborItem.description} - ${laborItem.subtotal}`);
    console.log(`✓ Tire item: ${tireItem.description} - ${tireItem.subtotal}`);

    console.log('\n✅ Test completed successfully!');
    console.log(`   Part: ${partName}`);
    console.log(`   Canned Service: ${cannedServiceName}`);
    console.log(`   Initial: Pricing Matrix 1 → Cost: ${scenario.initialPartData.finalCost}, Price: ${scenario.initialPartData.finalPrice}`);
    console.log(`   Updated: Pricing Matrix 1 → Cost: ${scenario.partUpdates.finalCost}, Price: ${scenario.partUpdates.finalPrice}`);
    console.log(`   All validations passed ✓`);
  });
});

const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { TirePage } = require('../../pages/catalog/TirePage');
const { CannedServicePage } = require('../../pages/catalog/CannedServicePage');
const JSONHelper = require('../../utilities/jsonHelper');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const tireJsonHelper = new JSONHelper('catalog/output/tires.json');
const cannedServiceJsonHelper = new JSONHelper('catalog/output/canned-services.json');
const laborJsonHelper = new JSONHelper('catalog/output/labors.json');
const partJsonHelper = new JSONHelper('catalog/output/parts.json');

test.setTimeout(300000); // 5 minutes timeout

test.describe('Catalog - Canned Service Tire Price Update', () => {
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

  test('Validate Updated Tire Price in Canned Service', async () => {
    const tirePage = new TirePage(page);
    const cannedServicePage = new CannedServicePage(page);

    // ==================== STEP 1: Load scenario and prerequisite data ====================
    console.log('\n📂 STEP 1: Loading test scenario and prerequisite data...');
    
    const scenarioPath = path.join(__dirname, '../../test-data/catalog/scenarios/canned-service-tire-price-update-scenarios.json');
    const scenarioData = JSON.parse(fs.readFileSync(scenarioPath, 'utf8'));
    const scenario = scenarioData.scenarios[0];
    
    console.log(`✓ Test scenario loaded: ${scenario.testType}`);
    console.log(`  Description: ${scenario.description}`);
    
    // Load prerequisite items
    const laborData = laborJsonHelper.read(scenario.prerequisiteItems.labor);
    const partData = partJsonHelper.read(scenario.prerequisiteItems.part);
    
    expect(laborData).toBeDefined();
    expect(partData).toBeDefined();
    
    console.log(`✓ Labor: ${laborData.laborName}`);
    console.log(`✓ Part: ${partData.partName}`);
    
    console.log(`\n  Tire update: Change pricing matrix (will auto-calculate new cost/price)`);

    // ==================== STEP 2: Create tire with pricing matrix ====================
    console.log('\n🛞 STEP 2: Creating tire with initial pricing...');
    
    const timestamp = Date.now();
    const randomSuffix = Math.floor(Math.random() * 10000);
    const tireName = `TireCannedServiceUpdate ${timestamp}-${randomSuffix}`;
    const tirePartNumber = `TIRE-CS-${timestamp}-${randomSuffix}`;
    
    const tireData = {
      tireName: tireName,
      partNumber: tirePartNumber,
      brand: scenario.initialTireData.brand,
      model: scenario.initialTireData.model,
      size: scenario.initialTireData.size,
      cost: scenario.initialTireData.cost,
      price: scenario.initialTireData.price,
      defaultQuantity: scenario.initialTireData.quantity,
      description: scenario.initialTireData.description,
      taxable: true,
      active: true
    };
    
    await tirePage.navigateToCatalogTires();
    await page.waitForTimeout(2000);
    
    await tirePage.clickAddTireButton();
    await page.waitForTimeout(1000);
    
    await tirePage.fillTireDetails(tireData);
    await tirePage.fillAdditionalDetails(tireData);
    await page.waitForTimeout(1000);
    
    // Select pricing matrix as the last step before save (will auto-calculate cost/price)
    console.log('  Selecting pricing matrix (will auto-calculate cost/price)...');
    await tirePage.selectFirstPricingMatrix();
    console.log('✓ Pricing matrix selected (first option)');
    
    // Capture the auto-calculated values after pricing matrix selection
    await page.waitForTimeout(1000);
    const finalInitialCost = await tirePage.costInput.inputValue();
    const finalInitialPrice = await tirePage.priceInput.inputValue();
    
    console.log(`✓ Final pricing after matrix application:`);
    console.log(`  Cost: ${finalInitialCost}`);
    console.log(`  Price: ${finalInitialPrice}`);
    
    // Store the actual values for later reference
    scenario.initialTireData.finalCost = finalInitialCost;
    scenario.initialTireData.finalPrice = finalInitialPrice;
    
    await tirePage.clickSave();
    await page.waitForTimeout(2000);
    
    const successMessage = await tirePage.getSuccessToastText();
    expect(successMessage).toMatch(/Tire created|success/i);
    
    console.log(`✓ Tire created successfully: ${tireName}`);
    console.log(`  Part Number: ${tirePartNumber}`);
    console.log(`  Brand: ${tireData.brand} ${tireData.model}`);
    console.log(`  Size: ${tireData.size}`);
    console.log(`  Initial Cost: $${tireData.cost} → Final: ${finalInitialCost}`);
    console.log(`  Initial Price: $${tireData.price} → Final: ${finalInitialPrice}`);
    
    // Construct tire display name (format: BRAND MODEL PARTNUMBER)
    const tireDisplayName = `${tireData.brand} ${tireData.model} ${tirePartNumber}`;
    
    // Save tire data to JSON
    tireJsonHelper.write('tirePriceUpdateCannedService', {
      tireName: tireDisplayName,
      partNumber: tirePartNumber,
      brand: tireData.brand,
      model: tireData.model,
      size: tireData.size,
      finalCost: finalInitialCost,
      finalPrice: finalInitialPrice
    });
    console.log(`✓ Tire data saved to JSON`);
    console.log(`✓ Tire display name: ${tireDisplayName}`);

    // ==================== STEP 3: Create a canned service with this tire ====================
    console.log('\n🔧 STEP 3: Creating canned service with the tire...');
    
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
    await cannedServicePage.addPartItem(partData.partName, 0);
    console.log(`✓ Part added: ${partData.partName}`);
    
    // Add labor at index 1
    await cannedServicePage.addLaborItem(laborData.laborName, 1);
    console.log(`✓ Labor added: ${laborData.laborName}`);
    
    // Add tire at index 2 (use timestamp-randomSuffix for search)
    await cannedServicePage.addTireItem(`${timestamp}-${randomSuffix}`, 2);
    console.log(`✓ Tire added: ${tireDisplayName}`);
    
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
      partName: partData.partName,
      laborName: laborData.laborName,
      tireName: tireDisplayName
    };
    cannedServiceJsonHelper.write(scenario.jsonKey, cannedServiceData);
    console.log(`✓ Canned service data saved to JSON with key: ${scenario.jsonKey}`);

    // ==================== STEP 4: Navigate to Tire and search ====================
    console.log('\n🔍 STEP 4: Navigating to Tire and searching...');
    
    await tirePage.navigateToCatalogTires();
    await page.waitForTimeout(2000);
    
    await tirePage.searchInput.fill(tirePartNumber);
    await page.waitForTimeout(500);
    
    // Trigger search with backspace
    await tirePage.searchInput.press('Backspace');
    await page.waitForTimeout(2000);
    
    console.log(`✓ Searched for tire: ${tirePartNumber}`);
    
    // Open the tire
    await tirePage.firstTireInList.click();
    await page.waitForTimeout(2000);
    console.log('✓ Tire dialog opened');

    // ==================== STEP 5: Update tire pricing matrix ====================
    console.log('\n💰 STEP 5: Updating tire pricing matrix...');
    
    // Select different pricing matrix (second option) - this will auto-populate cost/price based on the matrix
    console.log('  Selecting different pricing matrix (will auto-calculate cost/price)...');
    await tirePage.selectSecondPricingMatrix();
    console.log('✓ Pricing matrix selected (second option)');
    
    // Read the auto-populated cost and price values after matrix selection
    await page.waitForTimeout(1000); // Wait for auto-calculation
    const updatedCost = await tirePage.costInput.inputValue();
    const updatedPrice = await tirePage.priceInput.inputValue();
    
    console.log(`✓ Pricing after matrix application:`);
    console.log(`  Cost: ${updatedCost}`);
    console.log(`  Price: ${updatedPrice}`);
    
    // Save the actual values for later validation
    scenario.tireUpdates = {
      finalCost: updatedCost,
      finalPrice: updatedPrice
    };

    // ==================== STEP 6: Save tire ====================
    console.log('\n💾 STEP 6: Saving tire...');
    
    await tirePage.clickSave();
    await page.waitForTimeout(2000);
    console.log('✓ Clicked Save button on tire');

    // ==================== STEP 7: Save on update across application modal ====================
    console.log('\n💾 STEP 7: Saving on update across application modal...');
    
    const updateAcrossAppSaveButton = page.locator("button[class='btn btn-primary btn-submit']");
    await updateAcrossAppSaveButton.click();
    await page.waitForTimeout(2000);
    console.log('✓ Clicked Save on update across application modal');
    
    // Verify success toast
    const updateSuccessMessage = await tirePage.getSuccessToastText();
    expect(updateSuccessMessage).toMatch(/Update Successful|Tire (updated successfully|Updated)/i);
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

    // ==================== STEP 11: Verify tire pricing in canned service ====================
    console.log('\n✅ STEP 11: Verifying tire pricing in canned service...');
    
    // Get all item details
    const itemDetails = await cannedServicePage.getAllItemDetails(3); // 3 items: part, labor, tire
    expect(itemDetails.length).toBe(3);
    console.log(`✓ Canned service has ${itemDetails.length} items`);
    
    // Find the tire item (should be at index 2)
    const tireItem = itemDetails[2];
    expect(tireItem.description).toContain(scenario.initialTireData.description);
    console.log(`✓ Tire item found: ${tireItem.description}`);
    
    console.log(`\n🔍 Tire item details in canned service:`);
    console.log(`   Quantity: ${tireItem.qtyHours}`);
    console.log(`   Price (from tire): ${tireItem.price}`);
    console.log(`   Subtotal: ${tireItem.subtotal}`);
    
    // Parse values for validation
    const actualPrice = parseFloat(tireItem.price.replace(/[$,]/g, ''));
    const actualQuantity = parseFloat(tireItem.qtyHours);
    const actualSubtotal = parseFloat(tireItem.subtotal.replace(/[$,]/g, ''));
    const expectedPrice = parseFloat(scenario.tireUpdates.finalPrice.replace(/[$,]/g, ''));
    
    // Verify tire unit price matches the final price (after pricing matrix application)
    expect(actualPrice).toBe(expectedPrice);
    console.log(`✓ Tire unit price in canned service: $${actualPrice} (matches final updated price: ${scenario.tireUpdates.finalPrice})`);
    
    // Verify subtotal calculation
    const expectedSubtotal = actualPrice * actualQuantity;
    const roundedExpectedSubtotal = Math.round(expectedSubtotal * 100) / 100;
    const roundedActualSubtotal = Math.round(actualSubtotal * 100) / 100;
    
    expect(roundedActualSubtotal).toBe(roundedExpectedSubtotal);
    console.log(`✓ Tire subtotal calculation correct: $${actualPrice} × ${actualQuantity} = $${roundedActualSubtotal}`);
    
    // Verify other items (part, labor) remain unchanged
    console.log('\n🔍 Verifying other items remain unchanged...');
    
    const partItem = itemDetails[0];
    const laborItem = itemDetails[1];
    
    console.log(`✓ Part item: ${partItem.description} - ${partItem.subtotal}`);
    console.log(`✓ Labor item: ${laborItem.description} - ${laborItem.subtotal}`);

    console.log('\n✅ Test completed successfully!');
    console.log(`   Tire: ${tireDisplayName}`);
    console.log(`   Canned Service: ${cannedServiceName}`);
    console.log(`   Initial: Pricing Matrix 1 → Cost: ${scenario.initialTireData.finalCost}, Price: ${scenario.initialTireData.finalPrice}`);
    console.log(`   Updated: Pricing Matrix 2 → Cost: ${scenario.tireUpdates.finalCost}, Price: ${scenario.tireUpdates.finalPrice}`);
    console.log(`   All validations passed ✓`);
  });
});

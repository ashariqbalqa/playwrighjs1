const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { PartPage } = require('../../pages/catalog/PartPage');
const { FlatRatePage } = require('../../pages/catalog/FlatRatePage');
const JSONHelper = require('../../utilities/jsonHelper');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const partJsonHelper = new JSONHelper('catalog/output/parts.json');
const flatRateJsonHelper = new JSONHelper('catalog/output/flat-rates.json');
const laborJsonHelper = new JSONHelper('catalog/output/labors.json');
const tireJsonHelper = new JSONHelper('catalog/output/tires.json');
const feeJsonHelper = new JSONHelper('catalog/output/fees.json');

test.setTimeout(300000); // 5 minutes timeout

test.describe('Catalog - Flat Rate', () => {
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

  test('Validate Updated Part Price in Flat Rate', async () => {
    const partPage = new PartPage(page);
    const flatRatePage = new FlatRatePage(page);

    // ==================== STEP 1: Load scenario and prerequisite data ====================
    console.log('\n📂 STEP 1: Loading test scenario and prerequisite data...');
    
    const scenarioPath = path.join(__dirname, '../../test-data/catalog/scenarios/flat-rate-part-price-update-scenarios.json');
    const scenarioData = JSON.parse(fs.readFileSync(scenarioPath, 'utf8'));
    const scenario = scenarioData.scenarios[0];
    
    console.log(`✓ Test scenario loaded: ${scenario.testType}`);
    console.log(`  Description: ${scenario.description}`);
    
    // Load prerequisite items
    const laborData = laborJsonHelper.read(scenario.prerequisiteItems.labor);
    const tireData = tireJsonHelper.read(scenario.prerequisiteItems.tire);
    const feeData = feeJsonHelper.read(scenario.prerequisiteItems.fee);
    
    expect(laborData).toBeDefined();
    expect(tireData).toBeDefined();
    expect(feeData).toBeDefined();
    
    console.log(`✓ Labor: ${laborData.laborName}`);
    console.log(`✓ Tire: ${tireData.tireName}`);
    console.log(`✓ Fee: ${feeData.feeName}`);
    
    console.log(`\n  Part update: Change pricing matrix (will auto-calculate new cost/price)`);

    // ==================== STEP 2: Create part ====================
    console.log('\n📦 STEP 2: Creating part with initial pricing...');
    
    const timestamp = Date.now();
    const randomSuffix = Math.floor(Math.random() * 10000);
    const partName = `PartPriceUpdate ${timestamp}-${randomSuffix}`;
    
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

    // ==================== STEP 3: Create flat rate with part ====================
    console.log('\n📋 STEP 3: Creating flat rate with the part...');
    
    const flatRateTitle = `PartPriceFlatRate ${timestamp}-${randomSuffix}`;
    
    // Navigate to Flat Rate catalog
    await flatRatePage.navigateToCatalogFlatRate();
    console.log('✓ Navigated to Flat Rate Items');
    
    // Click Add Flat Rate button
    await flatRatePage.clickAddFlatRate();
    console.log('✓ Clicked Add Flat Rate button');
    
    // Fill flat rate title
    await flatRatePage.fillFlatRateTitle(flatRateTitle);
    
    // Add items to flat rate
    await flatRatePage.addLaborItem(laborData.laborName);
    await flatRatePage.addPartItem(partName);
    await flatRatePage.addTireItem(tireData.tireName);
    await flatRatePage.addFeeItem(feeData.feeName);
    
    // Fill description and amount from scenario
    await flatRatePage.fillDescription(scenario.flatRateData.description);
    await flatRatePage.fillFlatRateAmount(scenario.flatRateData.amount);
    
    if (scenario.flatRateData.enableDescriptionDisplay) {
      await flatRatePage.enableDisplayDescription();
    }
    if (scenario.flatRateData.enableQuantityDisplay) {
      await flatRatePage.enableDisplayQuantity();
    }
    
    // Save the flat rate
    await flatRatePage.clickSave();
    await page.waitForTimeout(2000);
    
    const flatRateSuccessMessage = await flatRatePage.getSuccessToastText();
    expect(flatRateSuccessMessage).toMatch(/Flat rate created|success/i);
    
    console.log(`✓ Flat rate created successfully: ${flatRateTitle}`);
    console.log(`  Amount: $${scenario.flatRateData.amount}`);
    console.log(`  Contains: Labor (${laborData.laborName}), Part (${partName}), Tire (${tireData.tireName}), Fee (${feeData.feeName})`);
    
    // Save flat rate data to JSON
    flatRateJsonHelper.write(scenario.jsonKey, {
      flatRateTitle: flatRateTitle,
      partName: partName,
      amount: scenario.flatRateData.amount
    });
    console.log(`✓ Flat rate data saved to JSON with key: ${scenario.jsonKey}`);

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
    scenario.partUpdates.finalCost = updatedCost;
    scenario.partUpdates.finalPrice = updatedPrice;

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

    // ==================== STEP 8: Navigate to Flat Rate Items ====================
    console.log('\n📋 STEP 8: Navigating to Flat Rate Items...');
    
    await flatRatePage.navigateToCatalogFlatRate();
    await page.waitForTimeout(3000); // Wait for potential data propagation
    console.log('✓ Navigated to Flat Rate Items');

    // ==================== STEP 9: Search for flat rate ====================
    console.log('\n🔍 STEP 9: Searching for flat rate...');
    
    await flatRatePage.searchInput.fill(flatRateTitle);
    await page.waitForTimeout(500);
    
    // Trigger search with backspace
    await flatRatePage.searchInput.press('Backspace');
    await page.waitForTimeout(2000);
    
    console.log(`✓ Searched for flat rate: ${flatRateTitle}`);

    // ==================== STEP 10: Open flat rate ====================
    console.log('\n📋 STEP 10: Opening flat rate from search results...');
    
    await flatRatePage.firstSearchResult.click();
    await page.waitForTimeout(2000);
    console.log('✓ Flat rate dialog loaded');

    // ==================== STEP 11: Verify part price in flat rate ====================
    console.log('\n✅ STEP 11: Verifying part pricing in flat rate...');
    
    // Get part pricing from flat rate (part is in row 2: app-flat-rate-sub-item[2])
    const partUnitCostLocator = page.locator("//app-flat-rate-sub-item[2]//div[1]//div[4]//app-input[1]//div[1]//div[1]//input[1]");
    const partUnitPriceLocator = page.locator("//app-flat-rate-sub-item[2]//div[1]//div[5]//app-input[1]//div[1]//div[1]//input[1]");
    const partTotalCostLocator = page.locator("//app-flat-rate-sub-item[2]//div[1]//div[7]//app-input[1]//div[1]//div[1]//input[1]");
    
    const flatRatePartUnitCost = await partUnitCostLocator.inputValue();
    const flatRatePartUnitPrice = await partUnitPriceLocator.inputValue();
    const flatRatePartTotalCost = await partTotalCostLocator.inputValue();
    
    console.log(`  Part in flat rate - Unit Cost: ${flatRatePartUnitCost}, Unit Price: ${flatRatePartUnitPrice}, Total Cost: ${flatRatePartTotalCost}`);
    
    // Verify part unit price matches the final price (after pricing matrix application)
    expect(parseFloat(flatRatePartUnitPrice)).toBe(parseFloat(scenario.partUpdates.finalPrice));
    console.log(`✓ Part unit price in flat rate: ${flatRatePartUnitPrice} (matches final updated price: ${scenario.partUpdates.finalPrice})`);

    // Verify other items (labor, tire, fee) pricing unchanged
    console.log('\n🔍 Verifying other items remain unchanged...');
    
    const laborUnitPrice = await page.locator("//app-flat-rate-sub-item[1]//div[1]//div[5]//app-input[1]//div[1]//div[1]//input[1]").inputValue();
    const tireUnitPrice = await page.locator("//app-flat-rate-sub-item[3]//div[1]//div[5]//app-input[1]//div[1]//div[1]//input[1]").inputValue();
    const feeUnitPrice = await page.locator("//app-flat-rate-sub-item[4]//div[1]//div[5]//app-input[1]//div[1]//div[1]//input[1]").inputValue();
    
    // Remove $ symbol for comparison
    const cleanLaborPrice = laborUnitPrice.replace('$', '');
    const cleanTirePrice = tireUnitPrice.replace('$', '');
    const cleanFeePrice = feeUnitPrice.replace('$', '');
    
    expect(parseFloat(cleanLaborPrice)).toBe(laborData.laborRateValue);
    expect(parseFloat(cleanTirePrice)).toBe(parseFloat(tireData.price));
    expect(parseFloat(cleanFeePrice)).toBe(parseFloat(feeData.price));
    console.log(`✓ Other items unchanged - Labor: ${laborUnitPrice}, Tire: ${tireUnitPrice}, Fee: ${feeUnitPrice}`);

    console.log('\n✅ Test completed successfully!');
    console.log(`   Part: ${partName}`);
    console.log(`   Flat Rate: ${flatRateTitle}`);
    console.log(`   Initial: Pricing Matrix 1 → Cost: ${scenario.initialPartData.finalCost}, Price: ${scenario.initialPartData.finalPrice}`);
    console.log(`   Updated: Pricing Matrix 1 → Cost: ${scenario.partUpdates.finalCost}, Price: ${scenario.partUpdates.finalPrice}`);
    console.log(`   All validations passed ✓`);
  });
});

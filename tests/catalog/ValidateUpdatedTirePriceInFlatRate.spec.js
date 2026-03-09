const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { TirePage } = require('../../pages/catalog/TirePage');
const { FlatRatePage } = require('../../pages/catalog/FlatRatePage');
const JSONHelper = require('../../utilities/jsonHelper');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const tireJsonHelper = new JSONHelper('catalog/output/tires.json');
const flatRateJsonHelper = new JSONHelper('catalog/output/flat-rates.json');
const laborJsonHelper = new JSONHelper('catalog/output/labors.json');
const partJsonHelper = new JSONHelper('catalog/output/parts.json');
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

  test('Validate Updated Tire Price in Flat Rate', async () => {
    const tirePage = new TirePage(page);
    const flatRatePage = new FlatRatePage(page);

    // ==================== STEP 1: Load scenario and prerequisite data ====================
    console.log('\n📂 STEP 1: Loading test scenario and prerequisite data...');
    
    const scenarioPath = path.join(__dirname, '../../test-data/catalog/scenarios/flat-rate-tire-price-update-scenarios.json');
    const scenarioData = JSON.parse(fs.readFileSync(scenarioPath, 'utf8'));
    const scenario = scenarioData.scenarios[0];
    
    console.log(`✓ Test scenario loaded: ${scenario.testType}`);
    console.log(`  Description: ${scenario.description}`);
    
    // Load prerequisite items
    const laborData = laborJsonHelper.read(scenario.prerequisiteItems.labor);
    const partData = partJsonHelper.read(scenario.prerequisiteItems.part);
    const feeData = feeJsonHelper.read(scenario.prerequisiteItems.fee);
    
    expect(laborData).toBeDefined();
    expect(partData).toBeDefined();
    expect(feeData).toBeDefined();
    
    console.log(`✓ Labor: ${laborData.laborName}`);
    console.log(`✓ Part: ${partData.partName}`);
    console.log(`✓ Fee: ${feeData.feeName}`);
    
    console.log(`\n  Tire update: Change pricing matrix (will auto-calculate new cost/price)`);

    // ==================== STEP 2: Create tire ====================
    console.log('\n🛞 STEP 2: Creating tire with initial pricing...');
    
    const timestamp = Date.now();
    const randomSuffix = Math.floor(Math.random() * 10000);
    const tireName = `TirePriceUpdate ${timestamp}-${randomSuffix}`;
    const tirePartNumber = `TIRE-${timestamp}-${randomSuffix}`;
    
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
    const tireJsonData = {
      tireName: tireDisplayName,
      partNumber: tirePartNumber,
      brand: tireData.brand,
      model: tireData.model,
      size: tireData.size
    };
    tireJsonHelper.write('tirePriceUpdate', tireJsonData);
    console.log(`✓ Tire data saved to JSON`);
    console.log(`✓ Tire display name: ${tireDisplayName}`);

    // ==================== STEP 3: Create flat rate with the tire ====================
    console.log('\n📋 STEP 3: Creating flat rate with the tire...');
    
    const flatRateTitle = `TirePriceFlatRate ${timestamp}-${randomSuffix}`;
    
    // Navigate to Flat Rate catalog
    await flatRatePage.navigateToCatalogFlatRate();
    console.log('✓ Navigated to Flat Rate Items');
    
    // Click Add Flat Rate button
    await flatRatePage.clickAddFlatRate();
    console.log('✓ Clicked Add Flat Rate button');
    
    // Fill flat rate title
    await flatRatePage.fillFlatRateTitle(flatRateTitle);
    
    // Add items to flat rate (use timestamp-randomSuffix for tire search)
    await flatRatePage.addLaborItem(laborData.laborName);
    await flatRatePage.addPartItem(partData.partName);
    await flatRatePage.addTireItem(`${timestamp}-${randomSuffix}`);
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
    expect(flatRateSuccessMessage).toMatch(/Flat rate created|Flat Rate Item created|success/i);
    
    console.log(`✓ Flat rate created successfully: ${flatRateTitle}`);
    console.log(`  Amount: $${scenario.flatRateData.amount}`);
    console.log(`  Contains: Labor (${laborData.laborName}), Part (${partData.partName}), Tire (${tireDisplayName}), Fee (${feeData.feeName})`);
    
    // Save flat rate data to JSON
    const flatRateData = {
      flatRateTitle: flatRateTitle,
      tireName: tireDisplayName,
      amount: scenario.flatRateData.amount
    };
    flatRateJsonHelper.write(scenario.jsonKey, flatRateData);
    console.log(`✓ Flat rate data saved to JSON with key: ${scenario.jsonKey}`);

    // ==================== STEP 4: Navigate to Tire and search ====================
    console.log('\n🔍 STEP 4: Navigating to Tire and searching...');
    
    await tirePage.navigateToCatalogTires();
    await page.waitForTimeout(2000);
    
    // Search for tire using part number (more reliable for search)
    await tirePage.searchAndSelect(tirePartNumber);
    
    console.log(`✓ Searched and opened tire: ${tireDisplayName}`);
    console.log('✓ Tire dialog opened');

    // ==================== STEP 5: Update tire pricing matrix ====================
    console.log('\n💰 STEP 5: Updating tire pricing matrix...');
    
    // Select pricing matrix (second option) - this will auto-populate cost/price based on the matrix
    console.log('  Selecting pricing matrix (will auto-calculate cost/price)...');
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
    scenario.tireUpdates.finalCost = updatedCost;
    scenario.tireUpdates.finalPrice = updatedPrice;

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

    // ==================== STEP 11: Verify tire price in flat rate ====================
    console.log('\n✅ STEP 11: Verifying tire pricing in flat rate...');
    
    // Get tire pricing from flat rate (tire is in row 3: app-flat-rate-sub-item[3])
    const tireUnitCostLocator = page.locator("//app-flat-rate-sub-item[3]//div[1]//div[4]//app-input[1]//div[1]//div[1]//input[1]");
    const tireUnitPriceLocator = page.locator("//app-flat-rate-sub-item[3]//div[1]//div[5]//app-input[1]//div[1]//div[1]//input[1]");
    const tireTotalCostLocator = page.locator("//app-flat-rate-sub-item[3]//div[1]//div[7]//app-input[1]//div[1]//div[1]//input[1]");
    
    const flatRateTireUnitCost = await tireUnitCostLocator.inputValue();
    const flatRateTireUnitPrice = await tireUnitPriceLocator.inputValue();
    const flatRateTireTotalCost = await tireTotalCostLocator.inputValue();
    
    console.log(`  Tire in flat rate - Unit Cost: ${flatRateTireUnitCost}, Unit Price: ${flatRateTireUnitPrice}, Total Cost: ${flatRateTireTotalCost}`);
    
    // Verify tire unit price matches the final price (after pricing matrix application)
    expect(parseFloat(flatRateTireUnitPrice)).toBe(parseFloat(scenario.tireUpdates.finalPrice));
    console.log(`✓ Tire unit price in flat rate: ${flatRateTireUnitPrice} (matches final updated price: ${scenario.tireUpdates.finalPrice})`);

    // Verify other items (labor, part, fee) pricing unchanged
    console.log('\n🔍 Verifying other items remain unchanged...');
    
    const laborUnitPrice = await page.locator("//app-flat-rate-sub-item[1]//div[1]//div[5]//app-input[1]//div[1]//div[1]//input[1]").inputValue();
    const partUnitPrice = await page.locator("//app-flat-rate-sub-item[2]//div[1]//div[5]//app-input[1]//div[1]//div[1]//input[1]").inputValue();
    const feeUnitPrice = await page.locator("//app-flat-rate-sub-item[4]//div[1]//div[5]//app-input[1]//div[1]//div[1]//input[1]").inputValue();
    
    // Remove $ symbol for comparison
    const cleanLaborPrice = laborUnitPrice.replace('$', '');
    const cleanPartPrice = partUnitPrice.replace('$', '');
    const cleanFeePrice = feeUnitPrice.replace('$', '');
    
    expect(parseFloat(cleanLaborPrice)).toBe(laborData.laborRateValue);
    expect(parseFloat(cleanPartPrice)).toBe(parseFloat(partData.price));
    expect(parseFloat(cleanFeePrice)).toBe(parseFloat(feeData.price));
    console.log(`✓ Other items unchanged - Labor: ${laborUnitPrice}, Part: ${partUnitPrice}, Fee: ${feeUnitPrice}`);

    console.log('\n✅ Test completed successfully!');
    console.log(`   Tire: ${tireDisplayName}`);
    console.log(`   Flat Rate: ${flatRateTitle}`);
    console.log(`   Initial: Pricing Matrix 1 → Cost: ${scenario.initialTireData.finalCost}, Price: ${scenario.initialTireData.finalPrice}`);
    console.log(`   Updated: Pricing Matrix 2 → Cost: ${scenario.tireUpdates.finalCost}, Price: ${scenario.tireUpdates.finalPrice}`);
    console.log(`   All validations passed ✓`);
  });
});

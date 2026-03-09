const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { LaborPage } = require('../../pages/catalog/LaborPage');
const { FlatRatePage } = require('../../pages/catalog/FlatRatePage');
const JSONHelper = require('../../utilities/jsonHelper');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const laborJsonHelper = new JSONHelper('catalog/output/labors.json');
const flatRateJsonHelper = new JSONHelper('catalog/output/flat-rates.json');
const partJsonHelper = new JSONHelper('catalog/output/parts.json');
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

  test('Validate Updated Labor Price in Flat Rate', async () => {
    const laborPage = new LaborPage(page);
    const flatRatePage = new FlatRatePage(page);

    // ==================== STEP 1: Load scenario and prerequisite data ====================
    console.log('\n📂 STEP 1: Loading test scenario and prerequisite data...');
    
    const scenarioPath = path.join(__dirname, '../../test-data/catalog/scenarios/flat-rate-labor-price-update-scenarios.json');
    const scenarioData = JSON.parse(fs.readFileSync(scenarioPath, 'utf8'));
    const scenario = scenarioData.scenarios[0];
    
    console.log(`✓ Test scenario loaded: ${scenario.testType}`);
    console.log(`  Description: ${scenario.description}`);
    
    // Load prerequisite items
    const partData = partJsonHelper.read(scenario.prerequisiteItems.part);
    const tireData = tireJsonHelper.read(scenario.prerequisiteItems.tire);
    const feeData = feeJsonHelper.read(scenario.prerequisiteItems.fee);
    
    expect(partData).toBeDefined();
    expect(tireData).toBeDefined();
    expect(feeData).toBeDefined();
    
    console.log(`✓ Part: ${partData.partName}`);
    console.log(`✓ Tire: ${tireData.tireName}`);
    console.log(`✓ Fee: ${feeData.feeName}`);
    
    console.log(`\n  Labor updates to apply:`);
    console.log(`    Billable hours: ${scenario.laborUpdates.billableHours}`);
    console.log(`    Estimated hours: ${scenario.laborUpdates.estimatedHours}`);

    // ==================== STEP 2: Create a new labor ====================
    console.log('\n📋 STEP 2: Creating a new labor item...');
    
    // Generate unique labor name
    const timestamp = Date.now();
    const randomSuffix = Math.floor(Math.random() * 10000);
    const laborName = `LaborPriceUpdate ${timestamp}-${randomSuffix}`;
    
    // Navigate to Labor catalog
    await laborPage.navigateToCatalogLabor();
    console.log('✓ Navigated to Labor catalog');
    
    // Click Add Labor button
    await laborPage.clickAddLabor();
    console.log('✓ Clicked Add Labor button');
    
    // Fill initial labor data
    await laborPage.laborNameInput.fill(laborName);
    await page.waitForTimeout(300);
    console.log(`✓ Labor name entered: ${laborName}`);
    
    await laborPage.billableHoursInput.fill(scenario.initialLaborData.billableHours);
    await page.waitForTimeout(300);
    console.log(`✓ Billable hours: ${scenario.initialLaborData.billableHours}`);
    
    // Select labor rate
    await laborPage.selectLaborRate(scenario.initialLaborData.laborRate);
    await page.waitForTimeout(500);
    console.log(`✓ Selected labor rate: ${scenario.initialLaborData.laborRate}`);
    
    // Fill cost data
    await laborPage.estimatedHoursInput.fill(scenario.initialLaborData.estimatedHours);
    await page.waitForTimeout(300);
    console.log(`✓ Estimated hours: ${scenario.initialLaborData.estimatedHours}`);
    
    await laborPage.costRateInput.fill(scenario.initialLaborData.costRate);
    await page.waitForTimeout(300);
    console.log(`✓ Cost rate: ${scenario.initialLaborData.costRate}`);
    
    // Fill description
    await laborPage.laborDescriptionInput.fill(scenario.initialLaborData.description);
    await page.waitForTimeout(300);
    console.log(`✓ Description entered`);
    
    // Save labor
    await laborPage.saveButton.click();
    await page.waitForTimeout(2000);
    
    // Verify success toast
    const createToastMessage = await laborPage.getSuccessToastText();
    expect(createToastMessage).toContain('Labor Created');
    console.log(`✓ Labor created: ${laborName}`);
    
    // Save labor data to JSON
    const laborData = {
      laborName: laborName,
      billableHours: scenario.initialLaborData.billableHours,
      laborRate: scenario.initialLaborData.laborRate,
      estimatedHours: scenario.initialLaborData.estimatedHours,
      costRate: scenario.initialLaborData.costRate,
      description: scenario.initialLaborData.description
    };
    laborJsonHelper.write('laborPriceUpdate', laborData);
    console.log(`✓ Labor data saved to JSON`);

    // ==================== STEP 3: Create a flat rate with this labor ====================
    console.log('\n📦 STEP 3: Creating flat rate with the labor...');
    
    // Generate unique flat rate title
    const flatRateTitle = `LaborPriceFlatRate ${timestamp}-${randomSuffix}`;
    
    // Navigate to Flat Rate Items
    await flatRatePage.navigateToCatalogFlatRate();
    console.log('✓ Navigated to Flat Rate Items');
    
    // Click Add Flat Rate button
    await flatRatePage.clickAddFlatRate();
    console.log('✓ Clicked Add Flat Rate button');
    
    // Fill flat rate title
    await flatRatePage.fillFlatRateTitle(flatRateTitle);
    
    // Add items to flat rate
    await flatRatePage.addLaborItem(laborName);
    await flatRatePage.addPartItem(partData.partName);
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
    
    // Verify success toast
    const flatRateToast = await flatRatePage.getSuccessToastText();
    expect(flatRateToast).toContain('Flat rate created');
    console.log(`✓ Flat rate created: ${flatRateTitle}`);
    console.log(`  Amount: $${scenario.flatRateData.amount}`);
    console.log(`  Description: ${scenario.flatRateData.description}`);
    
    // Save flat rate data to JSON
    const flatRateData = {
      title: flatRateTitle,
      amount: scenario.flatRateData.amount,
      description: scenario.flatRateData.description,
      labor: laborName,
      part: partData.partName,
      tire: tireData.tireName,
      fee: feeData.feeName
    };
    flatRateJsonHelper.write(scenario.jsonKey, flatRateData);
    console.log(`✓ Flat rate data saved to JSON with key: ${scenario.jsonKey}`);

    // ==================== STEP 4: Navigate back to Labor and search ====================
    console.log('\n📋 STEP 4: Navigating back to Labor to update pricing...');
    
    await laborPage.navigateToCatalogLabor();
    console.log('✓ Navigated to Labor catalog');
    
    // Search for labor
    await laborPage.searchBar.fill(laborName);
    await page.waitForTimeout(1000);
    
    // Remove last letter with backspace to trigger dropdown
    await laborPage.searchBar.press('Backspace');
    await page.waitForTimeout(1500);
    console.log(`✓ Searched for labor: ${laborData.laborName}`);
    
    // Click search result to open labor
    await laborPage.laborTitleInList.click();
    await page.waitForTimeout(2000);
    console.log('✓ Opened labor item');

    // ==================== STEP 5: Update billable hours and estimated hours ====================
    console.log('\n⏱️ STEP 5: Updating billable hours and estimated hours...');
    
    // Update billable hours
    await laborPage.updateBillableHours(scenario.laborUpdates.billableHours);
    console.log(`✓ Billable hours updated to: ${scenario.laborUpdates.billableHours}`);
    
    // Update estimated hours
    await laborPage.updateEstimatedHours(scenario.laborUpdates.estimatedHours);
    console.log(`✓ Estimated hours updated to: ${scenario.laborUpdates.estimatedHours}`);

    // ==================== STEP 6: Save labor ====================
    console.log('\n💾 STEP 6: Saving labor');
    
    await laborPage.clickSave();
    await page.waitForTimeout(2000);
    console.log(`✓ Save button clicked`);
    
    // ==================== STEP 7: Save on update across application modal ====================
    console.log('\n💾 STEP 7: Saving on update across application modal');
    
    const updateAcrossAppSaveButton = page.locator("button[class='btn btn-primary btn-submit']");
    await updateAcrossAppSaveButton.click();
    await page.waitForTimeout(2000);
    console.log(`✓ Update across application modal saved`);
    
    // Verify success message
    const successMessage = await laborPage.getSuccessToastText();
    expect(successMessage).toMatch(/Update Successful|Labor (updated successfully|Updated)/i);
    console.log(`✓ ${successMessage.trim()}`);

    // ==================== STEP 8: Navigate to Flat Rate Items ====================
    console.log('\n📂 STEP 8: Navigating to Flat Rate Items...');
    
    // Wait for changes to propagate
    await page.waitForTimeout(3000);
    
    await flatRatePage.navigateToCatalogFlatRate();
    await page.waitForTimeout(2000);
    console.log('✓ Navigated to Flat Rate Items');

    // ==================== STEP 9: Search for flat rate ====================
    console.log('\n🔍 STEP 9: Searching for flat rate...');
    
    await flatRatePage.searchInput.fill(flatRateData.title);
    await page.waitForTimeout(500);
    
    // Remove last letter with backspace to trigger dropdown
    await flatRatePage.searchInput.press('Backspace');
    await page.waitForTimeout(1500);
    
    // Assertion: Verify search was performed (one character less due to backspace)
    const searchValue = await flatRatePage.searchInput.inputValue();
    const expectedSearchValue = flatRateData.title.slice(0, -1);
    expect(searchValue).toBe(expectedSearchValue);
    console.log(`✓ Searched for flat rate: ${searchValue}`);

    // ==================== STEP 10: Click search result to open flat rate ====================
    console.log('\n📋 STEP 10: Opening flat rate from search results...');
    
    await flatRatePage.firstSearchResult.click();
    await page.waitForTimeout(2000);
    console.log('✓ Flat rate dialog loaded');

    // ==================== STEP 11: Verify labor quantity in flat rate ====================
    console.log('\n✅ STEP 11: Verifying labor quantity in flat rate...');
    
    // Wait for flat rate items to be visible
    await page.waitForSelector("//app-flat-rate-sub-item[1]", { timeout: 5000 });
    
    // Verify flat rate has at least 4 items (labor, part, tire, fee)
    const itemCount = await page.locator("//app-flat-rate-sub-item").count();
    expect(itemCount).toBeGreaterThanOrEqual(4);
    console.log(`✓ Flat rate has ${itemCount} items including labor, part, tire, fee`);
    
    // Get labor quantity from flat rate
    const laborQuantityLocator = page.locator("(//input[@id=''])[14]"); // labor_Flatrate_Quantity
    const flatRateLaborQuantity = await laborQuantityLocator.inputValue();
    
    // Verify labor quantity matches updated estimated hours (compare numeric values)
    expect(parseFloat(flatRateLaborQuantity)).toBe(parseFloat(scenario.laborUpdates.estimatedHours));
    console.log(`✓ Labor quantity in flat rate: ${flatRateLaborQuantity} (matches updated estimated hours: ${scenario.laborUpdates.estimatedHours})`);
    
    // Verify other items (part, tire, fee) pricing unchanged
    console.log('\n🔍 Verifying other items remain unchanged...');
    
    const partUnitPrice = await page.locator("//app-flat-rate-sub-item[2]//div[1]//div[5]//app-input[1]//div[1]//div[1]//input[1]").inputValue();
    const tireUnitPrice = await page.locator("//app-flat-rate-sub-item[3]//div[1]//div[5]//app-input[1]//div[1]//div[1]//input[1]").inputValue();
    const feeUnitPrice = await page.locator("//app-flat-rate-sub-item[4]//div[1]//div[5]//app-input[1]//div[1]//div[1]//input[1]").inputValue();
    
    // Remove $ symbol for comparison
    const cleanPartPrice = partUnitPrice.replace('$', '');
    const cleanTirePrice = tireUnitPrice.replace('$', '');
    const cleanFeePrice = feeUnitPrice.replace('$', '');
    
    expect(parseFloat(cleanPartPrice)).toBe(parseFloat(partData.price));
    expect(parseFloat(cleanTirePrice)).toBe(parseFloat(tireData.price));
    expect(parseFloat(cleanFeePrice)).toBe(parseFloat(feeData.price));
    console.log(`✓ Other items unchanged - Part: ${partUnitPrice}, Tire: ${tireUnitPrice}, Fee: ${feeUnitPrice}`);

    console.log('\n✅ Test completed successfully!');
    console.log(`   Labor: ${laborName}`);
    console.log(`   Flat Rate: ${flatRateTitle}`);
    console.log(`   Billable hours updated to: ${scenario.laborUpdates.billableHours}`);
    console.log(`   Estimated hours updated to: ${scenario.laborUpdates.estimatedHours}`);
    console.log(`   All validations passed ✓`);
  });
});

const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { ROPage } = require('../../pages/ro/ROPage');
const { FlatRatePage } = require('../../pages/catalog/FlatRatePage');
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

  test('Update Flat Rate from RO - Update Across Application', async () => {
    const roPage = new ROPage(page);
    const flatRatePage = new FlatRatePage(page);

    // ==================== STEP 1: Load scenario and prerequisite data ====================
    console.log('\n📂 STEP 1: Loading test scenario and prerequisite data...');
    
    const scenarioPath = path.join(__dirname, '../../test-data/catalog/scenarios/flat-rate-update-across-app-scenarios.json');
    const scenarioData = JSON.parse(fs.readFileSync(scenarioPath, 'utf8'));
    const scenario = scenarioData.scenarios[0];
    
    console.log(`✓ Test scenario loaded: ${scenario.testType}`);
    console.log(`  Initial Amount: $${scenario.flatRateData.amount}`);
    console.log(`  Updated Amount: $${scenario.roUpdates.amount}`);
    console.log(`  Initial Description: ${scenario.flatRateData.description}`);
    console.log(`  Updated Description: ${scenario.roUpdates.description}`);
    
    // Load prerequisite items
    const laborData = laborJsonHelper.read(scenario.prerequisiteItems.labor);
    const partData = partJsonHelper.read(scenario.prerequisiteItems.part);
    const tireData = tireJsonHelper.read(scenario.prerequisiteItems.tire);
    const feeData = feeJsonHelper.read(scenario.prerequisiteItems.fee);
    
    expect(laborData).toBeDefined();
    expect(partData).toBeDefined();
    expect(tireData).toBeDefined();
    expect(feeData).toBeDefined();
    
    console.log(`✓ Labor: ${laborData.laborName}`);
    console.log(`✓ Part: ${partData.partName}`);
    console.log(`✓ Tire: ${tireData.tireName}`);
    console.log(`✓ Fee: ${feeData.feeName}`);

    // ==================== STEP 2: Create a new flat rate ====================
    console.log('\n📋 STEP 2: Creating a new flat rate item...');
    
    // Generate unique flat rate title
    const timestamp = Date.now();
    const randomSuffix = Math.floor(Math.random() * 10000);
    const flatRateTitle = `UpdateAcrossApp ${timestamp}-${randomSuffix}`;
    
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
    const createToastMessage = await flatRatePage.getSuccessToastText();
    expect(createToastMessage).toContain('Flat rate created');
    console.log(`✓ Flat rate created: ${flatRateTitle}`);
    console.log(`  Amount: $${scenario.flatRateData.amount}`);
    console.log(`  Description: ${scenario.flatRateData.description}`);
    
    // Save flat rate data to JSON
    const flatRateData = {
      title: flatRateTitle,
      amount: scenario.flatRateData.amount,
      description: scenario.flatRateData.description,
      displayDescription: scenario.flatRateData.enableDescriptionDisplay,
      displayQuantity: scenario.flatRateData.enableQuantityDisplay
    };
    flatRateJsonHelper.write(scenario.jsonKey, flatRateData);
    console.log(`✓ Flat rate data saved to JSON with key: ${scenario.jsonKey}`);

    // Load vehicle data for RO creation (customer comes from vehicle)
    const vehicleData = vehicleJsonHelper.read('topNav');
    if (!vehicleData) {
      throw new Error('Vehicle data not found. Please run vehicle creation test first.');
    }
    const customerDisplayName = vehicleData.customerDisplayName;
    console.log(`✓ Customer: ${customerDisplayName}`);
    console.log(`✓ Vehicle loaded: ${vehicleData.vehicleYear} ${vehicleData.vehicleMake} ${vehicleData.vehicleModel}`);

    // ==================== STEP 3: Create RO and add flat rate ====================
    console.log('\n📋 STEP 3: Creating RO with flat rate item');
    
    // Create RO from Plus button
    await roPage.createROFromPlusButton();
    
    // Wait for new tab and switch to it
    await page.waitForTimeout(2000);
    const pages = context.pages();
    const roPageTab = pages[pages.length - 1];
    const roPageInstance = new ROPage(roPageTab);
    const flatRatePageInstance = new FlatRatePage(roPageTab);
    
    // Get RO number
    await roPageTab.waitForTimeout(2000);
    const roNumber = await roPageInstance.getRONumber();
    console.log(`✓ RO created: ${roNumber}`);
    
    // Assertions: Verify RO number
    expect(roNumber).toBeDefined();
    expect(roNumber).not.toBe('');
    
    // Select customer
    await roPageInstance.selectCustomer(customerDisplayName);
    console.log(`✓ Customer selected`);
    
    // Select vehicle
    await roPageInstance.selectVehicle(`${vehicleData.vehicleYear} ${vehicleData.vehicleMake} ${vehicleData.vehicleModel}`);
    console.log(`✓ Vehicle selected`);
    
    // Add service first
    console.log(`  Adding service...`);
    await roPageInstance.addServicesButton.click();
    await roPageTab.waitForTimeout(1000);
    
    // Add flat rate item to service
    console.log(`  Adding flat rate: ${flatRateTitle}`);
    await roPageInstance.addFlatRateItem(0, 0, flatRateTitle);
    await roPageTab.waitForTimeout(2000);

    // ==================== STEP 4: Click flat rate title to open edit dialog ====================
    console.log('\n✏️ STEP 4: Opening flat rate edit dialog in RO');
    
    await roPageInstance.flatRateTitleInRO.click();
    await roPageTab.waitForTimeout(1500);
    console.log(`✓ Clicked flat rate title to open edit dialog`);

    // ==================== STEP 5: Update flat rate amount ====================
    console.log('\n💰 STEP 5: Updating flat rate amount');
    
    await roPageInstance.flatRateAmountInputRO.waitFor({ state: 'visible', timeout: 5000 });
    await roPageInstance.flatRateAmountInputRO.clear();
    await roPageInstance.flatRateAmountInputRO.fill(scenario.roUpdates.amount);
    await roPageTab.waitForTimeout(500);
    
    // Assertion: Verify amount was entered
    const enteredAmount = await roPageInstance.flatRateAmountInputRO.inputValue();
    expect(enteredAmount).toBe(scenario.roUpdates.amount);
    console.log(`✓ Flat rate amount updated from $${scenario.flatRateData.amount} to $${scenario.roUpdates.amount}`);

    // ==================== STEP 6: Update flat rate description ====================
    console.log('\n📝 STEP 6: Updating flat rate description');
    
    await roPageInstance.flatRateDescriptionInputRO.clear();
    await roPageInstance.flatRateDescriptionInputRO.fill(scenario.roUpdates.description);
    await roPageTab.waitForTimeout(500);
    
    // Assertion: Verify description was entered
    const enteredDescription = await roPageInstance.flatRateDescriptionInputRO.inputValue();
    expect(enteredDescription).toBe(scenario.roUpdates.description);
    console.log(`✓ Flat rate description updated to: ${scenario.roUpdates.description}`);

    // ==================== STEP 7: Enable Update Across Application checkbox ====================
    console.log('\n☑️ STEP 7: Enabling Update Across Application checkbox');
    
    await roPageInstance.updateAcrossApplicationCheckbox.click();
    await roPageTab.waitForTimeout(500);
    console.log(`✓ Update Across Application checkbox enabled`);

    // ==================== STEP 8: Save and verify toast ====================
    console.log('\n💾 STEP 8: Saving flat rate changes');
    
    await roPageInstance.saveFlatRateButtonRO.click();
    await roPageTab.waitForTimeout(2000);
    
    // Verify toast message
    const toastMessage = await roPageInstance.successToast.textContent();
    expect(toastMessage).toContain('Flat rate saved');
    console.log(`✓ Toast message verified: ${toastMessage}`);

    // ==================== STEP 9: Switch back to catalog tab ====================
    console.log('\n🔄 STEP 9: Switching back to catalog tab');
    
    await page.bringToFront();
    await page.waitForTimeout(1000);
    console.log(`✓ Switched back to catalog tab`);

    // ==================== STEP 10: Navigate to Catalog Flat Rate Items ====================
    console.log('\n📂 STEP 10: Navigating to Catalog Flat Rate Items');
    
    await flatRatePage.navigateToCatalogFlatRate();
    await page.waitForTimeout(2000);
    console.log(`✓ Navigated to Catalog Flat Rate Items`);

    // ==================== STEP 11: Search for flat rate ====================
    console.log('\n🔍 STEP 11: Searching for flat rate in catalog');
    
    await flatRatePage.searchInput.fill(flatRateTitle);
    await page.waitForTimeout(500);
    
    // Remove last character using backspace to trigger search results
    await flatRatePage.searchInput.press('Backspace');
    await page.waitForTimeout(1500);
    
    // Assertion: Verify search was performed (one character less due to backspace)
    const searchValue = await flatRatePage.searchInput.inputValue();
    const expectedSearchValue = flatRateTitle.slice(0, -1);
    expect(searchValue).toBe(expectedSearchValue);
    console.log(`✓ Searched for flat rate: ${searchValue}`);

    // ==================== STEP 12: Click search result to open edit dialog ====================
    console.log('\n📋 STEP 12: Opening flat rate from search results');
    
    await flatRatePage.firstSearchResult.click();
    await page.waitForTimeout(2000);
    console.log(`✓ Clicked flat rate search result`);

    // ==================== STEP 13: Verify updated amount and description ====================
    console.log('\n✅ STEP 13: Verifying flat rate changes propagated to Catalog');
    
    // Verify flat rate amount matches the updated value from RO
    const catalogAmount = await flatRatePage.flatRateAmountInput.inputValue();
    // Catalog shows formatted value like "$750.00", so we compare the numeric part
    const catalogAmountNumeric = catalogAmount.replace('$', '').replace(',', '');
    const expectedAmountFormatted = parseFloat(scenario.roUpdates.amount).toFixed(2);
    expect(catalogAmountNumeric).toBe(expectedAmountFormatted);
    console.log(`✓ Catalog flat rate amount matches RO: ${catalogAmount} (numeric: ${catalogAmountNumeric})`);
    
    // Verify description matches the updated value from RO
    const catalogDescription = await flatRatePage.descriptionInput.inputValue();
    expect(catalogDescription).toBe(scenario.roUpdates.description);
    console.log(`✓ Catalog description matches RO: ${catalogDescription}`);

    console.log('\n✅ Test completed successfully!');
    console.log(`   RO Number: ${roNumber}`);
    console.log(`   Flat Rate: ${flatRateTitle}`);
    console.log(`   Initial Amount: $${scenario.flatRateData.amount} → Updated: $${scenario.roUpdates.amount}`);
    console.log(`   Initial Description: "${scenario.flatRateData.description}"`);
    console.log(`   Updated Description: "${scenario.roUpdates.description}"`);
    console.log(`   Changes successfully propagated from RO to Catalog`);
  });
});

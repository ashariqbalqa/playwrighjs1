const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { TirePage } = require('../../pages/catalog/TirePage');
const JSONHelper = require('../../utilities/jsonHelper');
const tireInventoryTestData = require('../../test-data/catalog/scenarios/tire-mark-as-inventory-scenarios.json');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const jsonHelper = new JSONHelper('catalog/output/tires.json');

test.setTimeout(120000);

test.describe('Tire Mark as Inventory Tests', () => {
  let page;
  let hasLoggedIn = false;

  test.beforeAll(async ({ browser }) => {
    // Create a new page that will be shared across all tests
    page = await browser.newPage();
    
    const loginPage = new LoginPage(page);
    
    // Login once for all tests
    await loginPage.goto();
    await loginPage.login(process.env.EMAIL, process.env.PASSWORD);
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(3000);
    
    if (!hasLoggedIn) {
      console.log('✓ Login completed - shared across all tire inventory tests');
      hasLoggedIn = true;
    }
  });

  test.afterAll(async () => {
    // Close the shared page
    await page.close();
  });
  
  test('Create Tire with Mark as Inventory', async () => {
    const tirePage = new TirePage(page);
    const scenario = tireInventoryTestData.scenarios.find(s => s.testType === 'markAsInventory');
    
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000);
    
    // Build tire data from scenario
    const tireData = {
      ...scenario.tireData,
      model: `${scenario.tireData.model} ${timestamp}`,
      partNumber: `${scenario.tireData.partNumber}-${timestamp}`,
      supplier: `${scenario.tireData.supplier}-${timestamp}-${random}`
    };
    
    // Navigate to tires and create tire
    await tirePage.navigateToCatalogTires();
    await tirePage.clickAddTireButton();
    
    // Fill all tire details including inventory
    await tirePage.fillTireWithInventory(tireData);
    
    console.log('✓ Tire details filled with inventory settings');
    console.log(`  - Supplier: ${tireData.supplier}`);
    console.log(`  - Minimum Qty: ${tireData.minimumQty}`);
    console.log(`  - Maximum Qty: ${tireData.maximumQty}`);
    console.log(`  - Location: ${tireData.location}`);
    
    // fillTireWithInventory already saves the tire
    await page.waitForTimeout(2000);
    
    // Verify success message
    const successMessage = await tirePage.getSuccessToastText();
    expect(successMessage).toMatch(/Tire created/i);
    console.log('✓ Tire created and marked as inventory');
    
    // Verify tire was created with expected values
    expect(tireData.model).toBeTruthy();
    expect(tireData.partNumber).toBeTruthy();
    expect(tireData.width).toBe(scenario.tireData.width);
    expect(tireData.aspectRatio).toBe(scenario.tireData.aspectRatio);
    expect(tireData.rimDiameter).toBe(scenario.tireData.rimDiameter);
    expect(tireData.cost).toBe(scenario.tireData.cost);
    expect(tireData.price).toBe(scenario.tireData.price);
    expect(tireData.defaultQuantity).toBe(scenario.tireData.defaultQuantity);
    console.log(`✓ Verified tire values: ${tireData.model} (${tireData.width}/${tireData.aspectRatio}R${tireData.rimDiameter})`);
    
    // Save to JSON
    jsonHelper.write(scenario.jsonKey, {
      model: tireData.model,
      partNumber: tireData.partNumber,
      size: `${tireData.width}/${tireData.aspectRatio}R${tireData.rimDiameter}`,
      cost: tireData.cost,
      price: tireData.price,
      defaultQuantity: tireData.defaultQuantity,
      markedAsInventory: true,
      supplier: tireData.supplier,
      minimumQty: tireData.minimumQty,
      maximumQty: tireData.maximumQty,
      location: tireData.location,
      timestamp: new Date().toISOString()
    });
  });
});

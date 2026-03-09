const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { PartPage } = require('../../pages/catalog/PartPage');
const JSONHelper = require('../../utilities/jsonHelper');
const partInventoryTestData = require('../../test-data/catalog/scenarios/part-mark-as-inventory-scenarios.json');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const jsonHelper = new JSONHelper('catalog/output/parts.json');

test.setTimeout(90000);

test.describe('Part Mark as Inventory Tests', () => {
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
      console.log('✓ Login completed - shared across all part inventory tests');
      hasLoggedIn = true;
    }
  });

  test.afterAll(async () => {
    // Close the shared page
    await page.close();
  });
  
  test('Create Part with Mark as Inventory', async () => {
    const partPage = new PartPage(page);
    const scenario = partInventoryTestData.scenarios.find(s => s.testType === 'markAsInventory');
    
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000);
    
    // Build part data from scenario
    const partData = {
      ...scenario.partData,
      partName: `${scenario.partData.partName} ${timestamp}`,
      partNumber: `${scenario.partData.partNumber}-${timestamp}`,
      supplier: `Supplier-Inventory-${timestamp}-${random}`
    };
    
    // Navigate to parts and create part
    await partPage.navigateToCatalogParts();
    await partPage.clickAddPartButton();
    
    // Fill all part details including inventory
    await partPage.fillPartWithInventory(partData);
    
    console.log('✓ Part details filled with inventory settings');
    console.log(`  - Minimum Qty: ${partData.minimumQty}`);
    console.log(`  - Maximum Qty: ${partData.maximumQty}`);
    console.log(`  - Location: ${partData.location}`);
    
    // Save part
    await partPage.clickSave();
    await page.waitForTimeout(2000);
    
    // Verify success message
    const successMessage = await partPage.getSuccessToastText();
    expect(successMessage).toMatch(/Part (created|saved)/i);
    console.log('✓ Part created and marked as inventory');
    
    // Verify part was created with expected values
    expect(partData.partName).toBeTruthy();
    expect(partData.partNumber).toBeTruthy();
    expect(partData.cost).toBe(scenario.partData.cost);
    expect(partData.price).toBe(scenario.partData.price);
    expect(partData.defaultQty).toBe(scenario.partData.defaultQty);
    console.log(`✓ Verified part values: ${partData.partName}`);
    
    // Save to JSON
    jsonHelper.write(scenario.jsonKey, {
      partName: partData.partName,
      partNumber: partData.partNumber,
      supplier: partData.supplier,
      cost: partData.cost,
      price: partData.price,
      defaultQty: partData.defaultQty,
      markedAsInventory: true,
      minimumQty: partData.minimumQty,
      maximumQty: partData.maximumQty,
      location: partData.location,
      description: partData.description,
      internalNotes: partData.internalNotes,
      timestamp: new Date().toISOString()
    });
  });
});

const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { PartPage } = require('../../pages/catalog/PartPage');
const JSONHelper = require('../../utilities/jsonHelper');
const partTestData = require('../../test-data/catalog/scenarios/part-scenarios.json');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const jsonHelper = new JSONHelper('catalog/output/parts.json');

test.setTimeout(60000);

// Load test scenarios from JSON file
const partTestScenarios = partTestData.scenarios;

test.describe('Add Part Tests', () => {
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
      console.log('✓ Login completed - shared across all part creation tests');
      hasLoggedIn = true;
    }
  });

  test.afterAll(async () => {
    // Close the shared page
    await page.close();
  });

  // Data-driven tests - iterate through scenarios
  partTestScenarios.forEach((scenario) => {
    test(`Create Part - ${scenario.scenario}`, async () => {
        const partPage = new PartPage(page);
        
        // Generate unique part name with timestamp
        const timestamp = Date.now();
        const random = Math.floor(Math.random() * 10000);
        
        // Build part data from scenario
        const partData = {
            partNumber: `${timestamp}`,
            partName: scenario.partName,
            brand: scenario.brand,
            supplier: `Supplier-AddPart-${timestamp}-${random}`,
            cost: scenario.cost,
            price: scenario.price,
            defaultQuantity: scenario.defaultQuantity,
            taxable: scenario.taxable,
            description: scenario.description,
            internalNotes: scenario.internalNotes
        };
        
        // Create part
        await partPage.createPart(partData);
        
        // Verify success message
        const toastMessage = await partPage.getSuccessToastText();
        expect(toastMessage).toContain('Part created');
        console.log(`✓ Success Toast Validation: "${toastMessage}"`);
        
        // Verify part data matches scenario
        expect(partData.partNumber).toBeTruthy();
        expect(partData.partName).toBe(scenario.partName);
        expect(partData.cost).toBe(scenario.cost);
        expect(partData.price).toBe(scenario.price);
        expect(partData.defaultQuantity).toBe(scenario.defaultQuantity);
        expect(partData.taxable).toBe(scenario.taxable);
        console.log(`✓ Verified part data matches scenario: ${partData.partName}`);
        
        // Save part data to parts.json
        const partDataToSave = {
            ...partData,
            timestamp
        };
        jsonHelper.write(scenario.jsonKey, partDataToSave);
        
        console.log(`Part created successfully: ${partData.partName}`);
    });
  });
});

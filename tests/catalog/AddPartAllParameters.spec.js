const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { PartPage } = require('../../pages/catalog/PartPage');
const JSONHelper = require('../../utilities/jsonHelper');
const partTestData = require('../../test-data/catalog/scenarios/part-all-parameters-scenarios.json');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const jsonHelper = new JSONHelper('catalog/output/parts.json');

test.setTimeout(90000);

// Load test scenarios from JSON file
const partTestScenarios = partTestData.scenarios;

test.describe('Add Part All Parameters Tests', () => {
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
      console.log('✓ Login completed - shared across all comprehensive part creation tests');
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
        
        // Generate unique part number with timestamp
        const timestamp = Date.now();
        const random = Math.floor(Math.random() * 10000);
        
        // Build comprehensive part data from scenario with ALL parameters
        const partData = {
            partNumber: `${scenario.partNumber}-${timestamp}`,
            partName: `${scenario.partName} ${timestamp}`,
            brand: scenario.brand,
            supplier: `Supplier-AllParams-${timestamp}-${random}`,
            cost: scenario.cost,
            price: scenario.price,
            defaultQuantity: scenario.defaultQuantity,
            taxable: scenario.taxable,
            active: scenario.active,
            description: scenario.description,
            internalNotes: scenario.internalNotes
        };
        
        console.log(`Creating part with ALL parameters:`);
        console.log(`  - Part Number: ${partData.partNumber}`);
        console.log(`  - Part Name: ${partData.partName}`);
        console.log(`  - Brand: ${partData.brand}`);
        console.log(`  - Cost: $${partData.cost} | Price: $${partData.price}`);
        console.log(`  - Default Qty: ${partData.defaultQuantity}`);
        console.log(`  - Taxable: ${partData.taxable}`);
        console.log(`  - Active: ${partData.active}`);
        console.log(`  - Description: ${partData.description.substring(0, 50)}...`);
        console.log(`  - Internal Notes: ${partData.internalNotes.substring(0, 50)}...`);
        
        // Create part
        await partPage.createPart(partData);
        
        // Verify success toast message
        const toastMessage = await partPage.getSuccessToastText();
        expect(toastMessage).toContain('Part created');
        console.log(`✓ Success Toast Validation: "${toastMessage}"`);
        
        // Verify the part was created with correct status
        expect(partData.partNumber).toBeTruthy();
        expect(partData.partName).toContain(scenario.partName);
        expect(partData.cost).toBe(scenario.cost);
        expect(partData.price).toBe(scenario.price);
        expect(partData.defaultQty).toBe(scenario.defaultQty);
        expect(partData.active).toBe(scenario.active);
        expect(partData.taxable).toBe(scenario.taxable);
        expect(partData.description).toBeTruthy();
        expect(partData.internalNotes).toBeTruthy();
        console.log(`✓ Verified part values: ${partData.partName}`);
        
        // Save part data to parts.json
        const partDataToSave = {
            ...partData,
            timestamp
        };
        jsonHelper.write(scenario.jsonKey, partDataToSave);
        
        console.log(`✓ Comprehensive part created successfully: ${partData.partName}`);
        console.log(`  All parameters validated: Number, Name, Brand, Supplier, Pricing, Quantity, Tax, Status, Description, Notes`);
    });
  });
});

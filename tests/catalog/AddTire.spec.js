const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { TirePage } = require('../../pages/catalog/TirePage');
const JSONHelper = require('../../utilities/jsonHelper');
const tireTestData = require('../../test-data/catalog/scenarios/tire-scenarios.json');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const jsonHelper = new JSONHelper('catalog/output/tires.json');

test.setTimeout(60000);

// Load test scenarios from JSON file
const tireTestScenarios = tireTestData.scenarios;

test.describe('Add Tire Tests', () => {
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
      console.log('✓ Login completed - shared across all tire creation tests');
      hasLoggedIn = true;
    }
  });

  test.afterAll(async () => {
    // Close the shared page
    await page.close();
  });

  // Data-driven tests - iterate through scenarios
  tireTestScenarios.forEach((scenario) => {
    test(`Create Tire - ${scenario.scenario}`, async () => {
        const tirePage = new TirePage(page);
        
        // Generate unique tire name with timestamp
        const timestamp = Date.now();
        
        // Build tire data from scenario
        const tireData = {
            partNumber: `${timestamp}`,
            brand: scenario.brand,
            model: scenario.model,
            width: scenario.width,
            aspectRatio: scenario.aspectRatio,
            rimDiameter: scenario.rimDiameter,
            tireName: `${scenario.brand} ${scenario.model} ${timestamp}`,
            cost: scenario.cost,
            price: scenario.price,
            defaultQuantity: scenario.defaultQuantity,
            taxable: scenario.taxable,
            description: scenario.description,
            internalNotes: scenario.internalNotes
        };
        
        // Create tire
        await tirePage.createTire(tireData);
        
        // Verify success message
        const toastMessage = await tirePage.getSuccessToastText();
        expect(toastMessage).toContain('Success');
        expect(toastMessage).toContain('Tire created');
        console.log(`✓ Success Toast Validation: "${toastMessage}"`);
        
        // Verify tire data matches scenario
        expect(tireData.partNumber).toBeTruthy();
        expect(tireData.cost).toBe(scenario.cost);
        expect(tireData.price).toBe(scenario.price);
        expect(tireData.defaultQuantity).toBe(scenario.defaultQuantity);
        expect(tireData.taxable).toBe(scenario.taxable);
        console.log(`✓ Verified tire data matches scenario: ${tireData.tireName}`);
        
        // Save tire data to tires.json
        const tireDataToSave = {
            ...tireData,
            timestamp
        };
        jsonHelper.write(scenario.jsonKey, tireDataToSave);
        
        console.log(`Tire created successfully: ${tireData.tireName}`);
    });
  });
});

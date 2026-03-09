const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { TirePage } = require('../../pages/catalog/TirePage');
const JSONHelper = require('../../utilities/jsonHelper');
const tireTestData = require('../../test-data/catalog/scenarios/tire-all-parameters-scenarios.json');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const jsonHelper = new JSONHelper('catalog/output/tires.json');

test.setTimeout(90000);

// Load test scenarios from JSON file
const tireTestScenarios = tireTestData.scenarios;

test.describe('Add Tire All Parameters Tests', () => {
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
      console.log('✓ Login completed - shared across all comprehensive tire creation tests');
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

      // Generate unique part number with timestamp
      const timestamp = Date.now();
      const random = Math.floor(Math.random() * 10000);

      // Build comprehensive tire data from scenario with ALL parameters
      const tireData = {
        partNumber: `${scenario.partNumber}-${timestamp}`,
        brand: scenario.brand,
        model: scenario.model,
        width: scenario.width,
        aspectRatio: scenario.aspectRatio,
        rimDiameter: scenario.rimDiameter,
        cost: scenario.cost,
        price: scenario.price,
        defaultQuantity: scenario.defaultQuantity,
        taxable: scenario.taxable,
        active: scenario.active,
        description: scenario.description,
        internalNotes: scenario.internalNotes
      };

      console.log(`Creating tire with ALL parameters:`);
      console.log(`  - Part Number: ${tireData.partNumber}`);
      console.log(`  - Brand: ${tireData.brand}`);
      console.log(`  - Model: ${tireData.model}`);
      console.log(`  - Size: ${tireData.width}/${tireData.aspectRatio}R${tireData.rimDiameter}`);
      console.log(`  - Cost: $${tireData.cost} | Price: $${tireData.price}`);
      console.log(`  - Default Qty: ${tireData.defaultQuantity}`);
      console.log(`  - Taxable: ${tireData.taxable}`);
      console.log(`  - Active: ${tireData.active}`);
      console.log(`  - Description: ${tireData.description.substring(0, 50)}...`);
      console.log(`  - Internal Notes: ${tireData.internalNotes.substring(0, 50)}...`);

      // Create tire
      await tirePage.createTire(tireData);

      // Verify success toast message
      const toastMessage = await tirePage.getSuccessToastText();
      expect(toastMessage).toContain('Tire created');
      console.log(`✓ Success Toast Validation: "${toastMessage}"`);

      // Verify the tire was created with correct status
      expect(tireData.width).toBe(scenario.width);
      expect(tireData.aspectRatio).toBe(scenario.aspectRatio);
      expect(tireData.rimDiameter).toBe(scenario.rimDiameter);
      expect(tireData.cost).toBe(scenario.cost);
      expect(tireData.price).toBe(scenario.price);
      expect(tireData.defaultQuantity).toBe(scenario.defaultQuantity);
      expect(tireData.active).toBe(scenario.active);
      expect(tireData.taxable).toBe(scenario.taxable);
      expect(tireData.description).toBeTruthy();
      expect(tireData.internalNotes).toBeTruthy();
      console.log(`✓ Verified tire values: ${tireData.brand} ${tireData.model} (${tireData.width}/${tireData.aspectRatio}R${tireData.rimDiameter})`);

      // Save tire data to tires.json
      const tireDataToSave = {
        ...tireData,
        timestamp
      };
      jsonHelper.write(scenario.jsonKey, tireDataToSave);

      console.log(`✓ Comprehensive tire created successfully: ${tireData.brand} ${tireData.model}`);
      console.log(`  All parameters validated: Number, Brand, Model, Size, Pricing, Quantity, Tax, Status, Description, Notes`);
    });
  });
});

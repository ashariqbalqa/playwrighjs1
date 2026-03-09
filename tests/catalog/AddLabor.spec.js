const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { LaborPage } = require('../../pages/catalog/LaborPage');
const JSONHelper = require('../../utilities/jsonHelper');
const laborTestData = require('../../test-data/catalog/scenarios/labor-scenarios.json');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const jsonHelper = new JSONHelper('catalog/output/labors.json');

test.setTimeout(60000);

// Load test scenarios from JSON file
const laborTestScenarios = laborTestData.scenarios;

test.describe('Add Labor Tests', () => {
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
      console.log('✓ Login completed - shared across all labor creation tests');
      hasLoggedIn = true;
    }
  });

  test.afterAll(async () => {
    // Close the shared page
    await page.close();
  });

  // Data-driven tests - iterate through scenarios
  laborTestScenarios.forEach((scenario) => {
    test(`Create Labor - ${scenario.scenario}`, async () => { 
        const laborPage = new LaborPage(page);
        
        // Generate unique labor name with timestamp
        const timestamp = Date.now();
        const random = Math.floor(Math.random() * 10000);
        
        // Build labor data from scenario
        const laborData = {
            laborName: `${scenario.laborName} ${timestamp}-${random}`,
            billableHours: scenario.billableHours,
            laborRate: scenario.laborRate,
            laborRateValue: scenario.laborRateValue,
            estimatedHours: scenario.estimatedHours,
            costRate: scenario.costRate,
            taxable: scenario.taxable,
            description: scenario.description,
            internalNotes: scenario.internalNotes
        };
        
        // Create labor and get calculated values
        const { totalPrice, totalCost } = await laborPage.createLabor(laborData);
        
        // Calculate expected values
        const expectedTotalPrice = parseFloat(laborData.billableHours) * laborData.laborRateValue;
        const expectedTotalCost = parseFloat(laborData.estimatedHours) * parseFloat(laborData.costRate);
        
        // Assert total price calculation
        expect(parseFloat(totalPrice)).toBe(expectedTotalPrice);
        console.log(`✓ Total Price Validation: ${totalPrice} = ${laborData.billableHours} × ${laborData.laborRateValue}`);
        
        // Assert total cost calculation
        expect(parseFloat(totalCost)).toBe(expectedTotalCost);
        console.log(`✓ Total Cost Validation: ${totalCost} = ${laborData.estimatedHours} × ${laborData.costRate}`);
        
        // Verify success toast message
        const toastMessage = await laborPage.getSuccessToastText();
        expect(toastMessage).toContain('Success');
        expect(toastMessage).toContain('Labor Created');
        console.log(`✓ Success Toast Validation: "${toastMessage}"`);
        
        // Verify labor data matches scenario
        expect(laborData.laborName).toContain(scenario.laborName);
        expect(laborData.billableHours).toBe(scenario.billableHours);
        expect(laborData.estimatedHours).toBe(scenario.estimatedHours);
        expect(laborData.laborRateValue).toBe(scenario.laborRateValue);
        expect(laborData.costRate).toBe(scenario.costRate);
        expect(laborData.taxable).toBe(scenario.taxable);
        console.log(`✓ Verified labor data matches scenario: ${laborData.laborName}`);
        
        // Save labor data to labors.json
        const laborDataToSave = {
            ...laborData,
            totalPrice: totalPrice,
            totalCost: totalCost,
            timestamp
        };
        jsonHelper.write(scenario.jsonKey, laborDataToSave);
        
        console.log(`Labor created successfully: ${laborData.laborName}`);
    });
  });
});

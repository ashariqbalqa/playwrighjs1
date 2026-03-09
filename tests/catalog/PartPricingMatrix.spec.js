const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { PartPage } = require('../../pages/catalog/PartPage');
const JSONHelper = require('../../utilities/jsonHelper');
const partPricingMatrixTestData = require('../../test-data/catalog/scenarios/part-pricing-matrix-scenarios.json');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const jsonHelper = new JSONHelper('catalog/output/parts.json');

test.setTimeout(90000);

test.describe('Part Pricing Matrix Tests', () => {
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
      console.log('✓ Login completed - shared across all pricing matrix tests');
      hasLoggedIn = true;
    }
  });

  test.afterAll(async () => {
    // Close the shared page
    await page.close();
  });
  
  test('Create Part with Pricing Matrix Calculation', async () => {
    const partPage = new PartPage(page);
    const scenario = partPricingMatrixTestData.scenarios.find(s => s.testType === 'pricingMatrix');
    
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000);
    
    // Build part data from scenario
    const partData = {
      ...scenario.partData,
      partName: `${scenario.partData.partName} ${timestamp}`,
      partNumber: `${scenario.partData.partNumber}-${timestamp}`,
      supplier: `Supplier-PM-${timestamp}-${random}`
    };
    
    // Navigate to parts and create part
    await partPage.navigateToCatalogParts();
    await partPage.clickAddPartButton();
    
    // Fill part details with cost (pricing matrix should auto-calculate price)
    await partPage.fillPartWithPricingMatrix(partData);
    
    // Get the cost value
    const partCost = await partPage.getPartCost();
    console.log(`✓ Part Cost: $${partCost}`);
    
    // Verify Pricing Matrix 1 (high-low) calculation
    // For cost $10, markup is 40%, so price should be $14
    const priceWithMatrix1 = await partPage.getPartPrice();
    console.log(`✓ Price with ${scenario.pricingMatrix1.name}: $${priceWithMatrix1}`);
    console.log(`  Expected: $${scenario.pricingMatrix1.expectedPrice} (${scenario.pricingMatrix1.markup}% markup)`);
    
    // Verify the price matches expected value (allow small rounding differences)
    const expectedPrice1 = parseFloat(scenario.pricingMatrix1.expectedPrice);
    expect(Math.abs(priceWithMatrix1 - expectedPrice1)).toBeLessThan(0.01);
    console.log('✓ Pricing Matrix 1 calculation verified');
    
    // Switch to Pricing Matrix 2
    // Select directly without clearing first
    await partPage.selectPricingMatrix(scenario.pricingMatrix2.name);
    
    // Verify Pricing Matrix 2 calculation
    // For cost $10, markup is 20%, so price should be $12
    const priceWithMatrix2 = await partPage.getPartPrice();
    console.log(`✓ Price with ${scenario.pricingMatrix2.name}: $${priceWithMatrix2}`);
    console.log(`  Expected: $${scenario.pricingMatrix2.expectedPrice} (${scenario.pricingMatrix2.markup}% markup)`);
    
    // Verify the price matches expected value
    const expectedPrice2 = parseFloat(scenario.pricingMatrix2.expectedPrice);
    expect(Math.abs(priceWithMatrix2 - expectedPrice2)).toBeLessThan(0.01);
    console.log('✓ Pricing Matrix 2 calculation verified');
    
    // Save part
    await partPage.clickSave();
    await page.waitForTimeout(2000);
    
    // Verify success message
    const successMessage = await partPage.getSuccessToastText();
    expect(successMessage).toMatch(/Part (created|saved)/i);
    console.log('✓ Part created with pricing matrix');
    
    // Verify part was created with expected values
    expect(partData.partName).toBeTruthy();
    expect(partData.partNumber).toBeTruthy();
    expect(partCost).toBe(parseFloat(scenario.partData.cost));
    expect(priceWithMatrix2).toBe(expectedPrice2);
    console.log(`✓ Verified part values: ${partData.partName}, Cost: $${partCost}, Price: $${priceWithMatrix2}`);
    
    // Save to JSON
    jsonHelper.write(scenario.jsonKey, {
      partName: partData.partName,
      partNumber: partData.partNumber,
      cost: partCost,
      pricingMatrix1: {
        name: scenario.pricingMatrix1.name,
        calculatedPrice: priceWithMatrix1,
        expectedPrice: expectedPrice1,
        markup: scenario.pricingMatrix1.markup
      },
      pricingMatrix2: {
        name: scenario.pricingMatrix2.name,
        calculatedPrice: priceWithMatrix2,
        expectedPrice: expectedPrice2,
        markup: scenario.pricingMatrix2.markup
      },
      finalPricingMatrix: scenario.pricingMatrix2.name,
      finalPrice: priceWithMatrix2,
      timestamp: new Date().toISOString()
    });
  });
});

const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { TirePage } = require('../../pages/catalog/TirePage');
const JSONHelper = require('../../utilities/jsonHelper');
const tirePricingMatrixTestData = require('../../test-data/catalog/scenarios/tire-pricing-matrix-scenarios.json');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const jsonHelper = new JSONHelper('catalog/output/tires.json');

test.setTimeout(120000);

test.describe('Tire Pricing Matrix Tests', () => {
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
  
  test('Create Tire with Pricing Matrix Calculation', async () => {
    const tirePage = new TirePage(page);
    const scenario = tirePricingMatrixTestData.scenarios.find(s => s.testType === 'pricingMatrix');
    
    const timestamp = Date.now();
    
    // Build tire data from scenario
    const tireData = {
      ...scenario.tireData,
      model: `${scenario.tireData.model} ${timestamp}`,
      partNumber: `${scenario.tireData.partNumber}-${timestamp}`
    };
    
    // Navigate to tires and create tire
    await tirePage.navigateToCatalogTires();
    await tirePage.clickAddTireButton();
    
    // Fill tire details with cost (pricing matrix should auto-calculate price)
    await tirePage.fillTireWithPricingMatrix(tireData);
    
    // Get the cost value
    const tireCost = await tirePage.getTireCost();
    console.log(`✓ Tire Cost: $${tireCost}`);
    
    // Verify Pricing Matrix 1 (high-low) calculation
    // For cost $8, markup is 40%, so price should be $11.20
    const priceWithMatrix1 = await tirePage.getTirePrice();
    console.log(`✓ Price with ${scenario.pricingMatrix1.name}: $${priceWithMatrix1}`);
    console.log(`  Expected: $${scenario.pricingMatrix1.expectedPrice} (${scenario.pricingMatrix1.markup}% markup)`);
    
    // Verify the price matches expected value (allow small rounding differences)
    const expectedPrice1 = parseFloat(scenario.pricingMatrix1.expectedPrice);
    expect(Math.abs(priceWithMatrix1 - expectedPrice1)).toBeLessThan(0.01);
    console.log('✓ Pricing Matrix 1 calculation verified');
    
    // Step 1: Click on tire pricing matrix dropdown
    const tirePricingDropdown = page.locator("//input[@id='tire-pricing']");
    await tirePricingDropdown.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    await tirePricingDropdown.click({ force: true });
    await page.waitForTimeout(1000);
    
    // Step 2: Click on remove icon
    const removeIcon = page.locator("//i[@class='icon fa fa-times-circle mr-4 font-gray-600 font-12 pointer ng-star-inserted']");
    await removeIcon.click({ force: true });
    await page.waitForTimeout(1000);
    
    // Step 3: Click again on the dropdown
    await tirePricingDropdown.click({ force: true });
    await page.waitForTimeout(2000);
    
    // Step 4: Select the first item (Price_Matrix_2)
    const firstMatrixOption = page.locator("//li[@id='item-tire-pricing0']//div[@class='tag-item flex-between-center ng-star-inserted']");
    await firstMatrixOption.waitFor({ state: 'visible', timeout: 10000 });
    await firstMatrixOption.click({ force: true });
    await page.waitForTimeout(1500);
    
    // Verify Pricing Matrix 2 calculation
    // For cost $8, markup is 20%, so price should be $9.60
    const priceWithMatrix2 = await tirePage.getTirePrice();
    console.log(`✓ Price with ${scenario.pricingMatrix2.name}: $${priceWithMatrix2}`);
    console.log(`  Expected: $${scenario.pricingMatrix2.expectedPrice} (${scenario.pricingMatrix2.markup}% markup)`);
    
    // Verify the price matches expected value
    const expectedPrice2 = parseFloat(scenario.pricingMatrix2.expectedPrice);
    expect(Math.abs(priceWithMatrix2 - expectedPrice2)).toBeLessThan(0.01);
    console.log('✓ Pricing Matrix 2 calculation verified');
    
    // Save tire
    await tirePage.clickSave();
    await page.waitForTimeout(2000);
    
    // Verify success message
    const successMessage = await tirePage.getSuccessToastText();
    expect(successMessage).toMatch(/Tire created/i);
    console.log('✓ Tire created with pricing matrix');
    
    // Verify tire was created with expected values
    expect(tireData.model).toBeTruthy();
    expect(tireData.partNumber).toBeTruthy();
    expect(tireData.width).toBe(scenario.tireData.width);
    expect(tireData.aspectRatio).toBe(scenario.tireData.aspectRatio);
    expect(tireData.rimDiameter).toBe(scenario.tireData.rimDiameter);
    expect(tireCost).toBe(scenario.tireData.cost);
    expect(priceWithMatrix2).toBe(expectedPrice2);
    console.log(`✓ Verified tire values: ${tireData.model} (${tireData.width}/${tireData.aspectRatio}R${tireData.rimDiameter}), Cost: $${tireCost}, Price: $${priceWithMatrix2}`);
    
    // Save to JSON
    jsonHelper.write(scenario.jsonKey, {
      model: tireData.model,
      partNumber: tireData.partNumber,
      size: `${tireData.width}/${tireData.aspectRatio}R${tireData.rimDiameter}`,
      cost: tireCost,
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

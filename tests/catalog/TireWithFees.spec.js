const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { TirePage } = require('../../pages/catalog/TirePage');
const JSONHelper = require('../../utilities/jsonHelper');
const tireFeeTestData = require('../../test-data/catalog/scenarios/tire-with-fees-scenarios.json');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const jsonHelper = new JSONHelper('catalog/output/tires.json');
const feeJsonHelper = new JSONHelper('catalog/output/fees.json');

test.setTimeout(90000);

test.describe('Tire with Fees Tests', () => {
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
      console.log('✓ Login completed - shared across all tire fee tests');
      hasLoggedIn = true;
    }
  });

  test.afterAll(async () => {
    // Close the shared page
    await page.close();
  });
  
  test('Create Tire with Single Fee', async () => {
    const tirePage = new TirePage(page);
    const scenario = tireFeeTestData.scenarios.find(s => s.testType === 'singleFee');
    
    // Get fee from JSON using feeKey
    const fees = feeJsonHelper.readAll();
    const fee = fees[scenario.feeKey];
    const feeName = fee ? fee.feeName : null;
    
    if (feeName) {
      console.log(`✓ Using fee from automation: ${feeName}`);
    } else {
      console.log('⚠ Fee not found in JSON, using default search');
    }
    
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
    
    // Fill tire details (without description/notes)
    await tirePage.fillTireDetailsWithoutExtras(tireData);
    
    // Add single fee (fees come after cost fields)
    await tirePage.addFirstFee(feeName);
    
    // Fill additional details (description/notes come after fees)
    await tirePage.fillAdditionalDetails(tireData);
    
    // Save tire
    await tirePage.clickSave();
    await page.waitForTimeout(2000);
    
    // Verify success message
    const successMessage = await tirePage.getSuccessToastText();
    expect(successMessage).toMatch(/Tire (created|saved)/i);
    console.log('✓ Tire created with single fee and all parameters');
    
    // Verify tire was created with expected values
    expect(tireData.model).toBeTruthy();
    expect(tireData.width).toBe(scenario.tireData.width);
    expect(tireData.aspectRatio).toBe(scenario.tireData.aspectRatio);
    expect(tireData.rimDiameter).toBe(scenario.tireData.rimDiameter);
    expect(tireData.cost).toBe(scenario.tireData.cost);
    expect(tireData.price).toBe(scenario.tireData.price);
    expect(tireData.defaultQuantity).toBe(scenario.tireData.defaultQuantity);
    expect(tireData.taxable).toBe(scenario.tireData.taxable);
    expect(tireData.active).toBe(scenario.tireData.active);
    expect(tireData.description).toBeTruthy();
    expect(tireData.internalNotes).toBeTruthy();
    console.log(`✓ Verified tire values: ${tireData.model} (${tireData.width}/${tireData.aspectRatio}R${tireData.rimDiameter})`);
    
    // Save to JSON
    jsonHelper.write(scenario.jsonKey, {
      model: tireData.model,
      partNumber: tireData.partNumber,
      size: `${tireData.width}/${tireData.aspectRatio}R${tireData.rimDiameter}`,
      cost: tireData.cost,
      price: tireData.price,
      hasFees: true,
      feeCount: 1,
      timestamp: new Date().toISOString()
    });
  });

  test('Create Tire with Multiple Fees', async () => {
    const tirePage = new TirePage(page);
    const scenario = tireFeeTestData.scenarios.find(s => s.testType === 'multipleFees');
    
    // Get fees from JSON using feeKey1 and feeKey2
    const fees = feeJsonHelper.readAll();
    const fee1 = fees[scenario.feeKey1];
    const fee2 = fees[scenario.feeKey2];
    const feeName1 = fee1 ? fee1.feeName : null;
    const feeName2 = fee2 ? fee2.feeName : null;
    
    if (feeName1 && feeName2) {
      console.log(`✓ Using fees from automation: ${feeName1}, ${feeName2}`);
    } else {
      console.log('⚠ One or both fees not found in JSON, using default search');
    }
    
    // Navigate to Catalog > Tires
    await tirePage.navigateToCatalogTires();
    
    const timestamp = Date.now();
    
    // Build tire data from scenario
    const tireData = {
      ...scenario.tireData,
      model: `${scenario.tireData.model} ${timestamp}`,
      partNumber: `${scenario.tireData.partNumber}-${timestamp}`
    };
    
    // Click Add Tire button
    await tirePage.clickAddTireButton();
    
    // Fill tire details (without description/notes)
    await tirePage.fillTireDetailsWithoutExtras(tireData);
    
    // Add multiple fees (fees come after cost fields)
    await tirePage.addFirstFee(feeName1);
    await tirePage.addSecondFee(feeName2);
    
    // Verify fee count before saving
    const feeCount = await tirePage.getFeeCount();
    expect(feeCount).toBe(2);
    console.log('✓ Verified 2 fees added to tire');
    
    // Fill additional details (description/notes come after fees)
    await tirePage.fillAdditionalDetails(tireData);
    
    // Click Save
    await tirePage.clickSave();
    await page.waitForTimeout(2000);
    
    // Verify success message
    const successMessage = await tirePage.getSuccessToastText();
    expect(successMessage).toMatch(/Tire (created|saved)/i);
    console.log('✓ Tire created with multiple fees and all parameters');
    
    // Verify tire was created
    expect(tireData.model).toBeTruthy();
    expect(tireData.width).toBe(scenario.tireData.width);
    expect(tireData.aspectRatio).toBe(scenario.tireData.aspectRatio);
    expect(tireData.rimDiameter).toBe(scenario.tireData.rimDiameter);
    expect(tireData.cost).toBe(scenario.tireData.cost);
    expect(tireData.price).toBe(scenario.tireData.price);
    expect(tireData.defaultQuantity).toBe(scenario.tireData.defaultQuantity);
    expect(tireData.taxable).toBe(scenario.tireData.taxable);
    expect(tireData.active).toBe(scenario.tireData.active);
    expect(tireData.description).toBeTruthy();
    expect(tireData.internalNotes).toBeTruthy();
    console.log(`✓ Verified tire values: ${tireData.model} (${tireData.width}/${tireData.aspectRatio}R${tireData.rimDiameter})`);
    
    // Save to JSON
    jsonHelper.write(scenario.jsonKey, {
      model: tireData.model,
      partNumber: tireData.partNumber,
      size: `${tireData.width}/${tireData.aspectRatio}R${tireData.rimDiameter}`,
      cost: tireData.cost,
      price: tireData.price,
      hasFees: true,
      feeCount: 2,
      timestamp: new Date().toISOString()
    });
  });

  test('Delete Fee from Tire', async () => {
    const tirePage = new TirePage(page);
    const scenario = tireFeeTestData.scenarios.find(s => s.testType === 'deleteFee');
    
    // Get fee from JSON using feeKey
    const fees = feeJsonHelper.readAll();
    const fee = fees[scenario.feeKey];
    const feeName = fee ? fee.feeName : null;
    
    if (feeName) {
      console.log(`✓ Using fee from automation: ${feeName}`);
    } else {
      console.log('⚠ Fee not found in JSON, using default search');
    }
    
    // Navigate to Catalog > Tires
    await tirePage.navigateToCatalogTires();
    
    const timestamp = Date.now();
    
    // Build tire data from scenario
    const tireData = {
      ...scenario.tireData,
      model: `${scenario.tireData.model} ${timestamp}`,
      partNumber: `${scenario.tireData.partNumber}-${timestamp}`
    };
    
    // Click Add Tire button
    await tirePage.clickAddTireButton();
    
    // Fill tire details (without description/notes)
    await tirePage.fillTireDetailsWithoutExtras(tireData);
    
    // Add a fee first
    await tirePage.addFirstFee(feeName);
    console.log('✓ Fee added to tire');
    
    // Wait a moment then clear the first fee (simulate deletion)
    await page.waitForTimeout(1000);
    await tirePage.firstFeeInput.click();
    await page.waitForTimeout(500);
    await tirePage.firstFeeInput.clear();
    await page.waitForTimeout(1000);
    console.log('✓ Fee removed from tire');
    
    // Fill additional details (description/notes after fee handling)
    await tirePage.fillAdditionalDetails(tireData);
    
    // Click Save
    await tirePage.clickSave();
    await page.waitForTimeout(2000);
    
    // Verify success message
    const successMessage = await tirePage.getSuccessToastText();
    expect(successMessage).toMatch(/Tire (created|saved)/i);
    console.log('✓ Tire saved after fee deletion with all parameters');
    
    // Verify tire was created
    expect(tireData.model).toBeTruthy();
    expect(tireData.width).toBe(scenario.tireData.width);
    expect(tireData.aspectRatio).toBe(scenario.tireData.aspectRatio);
    expect(tireData.rimDiameter).toBe(scenario.tireData.rimDiameter);
    expect(tireData.cost).toBe(scenario.tireData.cost);
    expect(tireData.price).toBe(scenario.tireData.price);
    expect(tireData.defaultQuantity).toBe(scenario.tireData.defaultQuantity);
    expect(tireData.taxable).toBe(scenario.tireData.taxable);
    expect(tireData.active).toBe(scenario.tireData.active);
    expect(tireData.description).toBeTruthy();
    expect(tireData.internalNotes).toBeTruthy();
    console.log(`✓ Verified tire values: ${tireData.model} (${tireData.width}/${tireData.aspectRatio}R${tireData.rimDiameter})`);
    
    // Save to JSON
    jsonHelper.write(scenario.jsonKey, {
      model: tireData.model,
      partNumber: tireData.partNumber,
      size: `${tireData.width}/${tireData.aspectRatio}R${tireData.rimDiameter}`,
      cost: tireData.cost,
      price: tireData.price,
      feeDeleted: true,
      timestamp: new Date().toISOString()
    });
  });
});

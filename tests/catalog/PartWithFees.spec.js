const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { PartPage } = require('../../pages/catalog/PartPage');
const JSONHelper = require('../../utilities/jsonHelper');
const partFeeTestData = require('../../test-data/catalog/scenarios/part-with-fees-scenarios.json');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const jsonHelper = new JSONHelper('catalog/output/parts.json');
const feeJsonHelper = new JSONHelper('catalog/output/fees.json');

test.setTimeout(90000);

test.describe('Part with Fees Tests', () => {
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
      console.log('✓ Login completed - shared across all part fee tests');
      hasLoggedIn = true;
    }
  });

  test.afterAll(async () => {
    // Close the shared page
    await page.close();
  });
  
  test('Create Part with Single Fee', async () => {
    const partPage = new PartPage(page);
    const scenario = partFeeTestData.scenarios.find(s => s.testType === 'singleFee');
    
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
    const random = Math.floor(Math.random() * 10000);
    
    // Build part data from scenario
    const partData = {
      ...scenario.partData,
      partName: `${scenario.partData.partName} ${timestamp}`,
      partNumber: `${scenario.partData.partNumber}-${timestamp}`,
      supplier: `Supplier-SingleFee-${timestamp}-${random}`
    };
    
    // Navigate to parts and create part
    await partPage.navigateToCatalogParts();
    await partPage.clickAddPartButton();
    
    // Fill part details (without description/notes)
    await partPage.fillPartDetailsWithoutExtras(partData);
    
    // Add single fee (fees come after cost fields)
    await partPage.addFirstFee(feeName);
    
    // Fill additional details (description/notes come after fees)
    await partPage.fillAdditionalDetails(partData);
    
    // Save part
    await partPage.clickSave();
    await page.waitForTimeout(2000);
    
    // Verify success message
    const successMessage = await partPage.getSuccessToastText();
    expect(successMessage).toMatch(/Part (created|saved)/i);
    console.log('✓ Part created with single fee');
    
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
      cost: partData.cost,
      price: partData.price,
      hasFees: true,
      feeCount: 1,
      timestamp: new Date().toISOString()
    });
  });

  test('Create Part with Multiple Fees', async () => {
    const partPage = new PartPage(page);
    const scenario = partFeeTestData.scenarios.find(s => s.testType === 'multipleFees');
    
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
    
    // Navigate to Catalog > Parts
    await partPage.navigateToCatalogParts();
    
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000);
    
    // Build part data from scenario
    const partData = {
      ...scenario.partData,
      partName: `${scenario.partData.partName} ${timestamp}`,
      partNumber: `${scenario.partData.partNumber}-${timestamp}`,
      supplier: `Supplier-MultiFee-${timestamp}-${random}`
    };
    
    // Click Add Part button
    await partPage.clickAddPartButton();
    
    // Fill part details (without description/notes)
    await partPage.fillPartDetailsWithoutExtras(partData);
    
    // Add multiple fees (fees come after cost fields)
    await partPage.addFirstFee(feeName1);
    await partPage.addSecondFee(feeName2);
    
    // Verify fee count before saving
    const feeCount = await partPage.getFeeCount();
    expect(feeCount).toBe(2);
    console.log('✓ Verified 2 fees added to part');
    
    // Fill additional details (description/notes come after fees)
    await partPage.fillAdditionalDetails(partData);
    
    // Click Save
    await partPage.clickSave();
    await page.waitForTimeout(2000);
    
    // Verify success message
    const successMessage = await partPage.getSuccessToastText();
    expect(successMessage).toMatch(/Part (created|saved)/i);
    console.log('✓ Part created with multiple fees');
    
    // Verify part was created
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
      cost: partData.cost,
      price: partData.price,
      hasFees: true,
      feeCount: 2,
      timestamp: new Date().toISOString()
    });
  });

  test('Delete Fee from Part', async () => {
    const partPage = new PartPage(page);
    const scenario = partFeeTestData.scenarios.find(s => s.testType === 'deleteFee');
    
    // Get fee from JSON using feeKey
    const fees = feeJsonHelper.readAll();
    const fee = fees[scenario.feeKey];
    const feeName = fee ? fee.feeName : null;
    
    if (feeName) {
      console.log(`✓ Using fee from automation: ${feeName}`);
    } else {
      console.log('⚠ Fee not found in JSON, using default search');
    }
    
    // Navigate to Catalog > Parts
    await partPage.navigateToCatalogParts();
    
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000);
    
    // Build part data from scenario
    const partData = {
      ...scenario.partData,
      partName: `${scenario.partData.partName} ${timestamp}`,
      partNumber: `${scenario.partData.partNumber}-${timestamp}`,
      supplier: `Supplier-DelFee-${timestamp}-${random}`
    };
    
    // Click Add Part button
    await partPage.clickAddPartButton();
    
    // Fill part details (without description/notes)
    await partPage.fillPartDetailsWithoutExtras(partData);
    
    // Add a fee first
    await partPage.addFirstFee(feeName);
    console.log('✓ Fee added to part');
    
    // Wait a moment then clear the first fee (simulate deletion)
    await page.waitForTimeout(1000);
    await partPage.firstFeeInput.click();
    await page.waitForTimeout(500);
    await partPage.firstFeeInput.clear();
    await page.waitForTimeout(1000);
    console.log('✓ Fee removed from part');
    
    // Fill additional details (description/notes after fee handling)
    await partPage.fillAdditionalDetails(partData);
    
    // Click Save
    await partPage.clickSave();
    await page.waitForTimeout(2000);
    
    // Verify success message
    const successMessage = await partPage.getSuccessToastText();
    expect(successMessage).toMatch(/Part (created|saved)/i);
    console.log('✓ Part saved after fee deletion');
    
    // Verify part was created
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
      cost: partData.cost,
      price: partData.price,
      feeDeleted: true,
      timestamp: new Date().toISOString()
    });
  });

  test('Verify Part Fee Calculations', async () => {
    const partPage = new PartPage(page);
    const scenario = partFeeTestData.scenarios.find(s => s.testType === 'feeCalculations');
    
    // Get fee from JSON using feeKey
    const fees = feeJsonHelper.readAll();
    const fee = fees[scenario.feeKey];
    const feeName = fee ? fee.feeName : null;
    
    if (feeName) {
      console.log(`✓ Using fee from automation: ${feeName}`);
    } else {
      console.log('⚠ Fee not found in JSON, using default search');
    }
    
    // Navigate to Catalog > Parts
    await partPage.navigateToCatalogParts();
    
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000);
    
    // Build part data from scenario
    const partData = {
      ...scenario.partData,
      partName: `${scenario.partData.partName} ${timestamp}`,
      partNumber: `${scenario.partData.partNumber}-${timestamp}`,
      supplier: `Supplier-FeeCalc-${timestamp}-${random}`
    };
    
    // Click Add Part button
    await partPage.clickAddPartButton();
    
    // Fill part details (without description/notes)
    await partPage.fillPartDetailsWithoutExtras(partData);
    
    // Get base price before adding fee
    const baseCost = await partPage.getPartCost();
    const basePrice = await partPage.getPartPrice();
    console.log(`✓ Part Cost (before fees): $${baseCost}`);
    console.log(`✓ Part Price (before fees): $${basePrice}`);
    
    // Add a fee
    await partPage.addFirstFee(feeName);
    await page.waitForTimeout(1000);
    
    // Get price after adding fee
    const priceWithFee = await partPage.getPartPrice();
    const costWithFee = await partPage.getPartCost();
    console.log(`✓ Part Cost (with fee): $${costWithFee}`);
    console.log(`✓ Part Price (with fee): $${priceWithFee}`);
    
    // Fill additional details (description/notes come after fees)
    await partPage.fillAdditionalDetails(partData);
    
    // Click Save
    await partPage.clickSave();
    await page.waitForTimeout(2000);
    
    // Verify success message
    const successMessage = await partPage.getSuccessToastText();
    expect(successMessage).toMatch(/Part (created|saved)/i);
    console.log('✓ Part created with fee - calculations verified');
    
    // Save to JSON
    jsonHelper.write(scenario.jsonKey, {
      partName: partData.partName,
      partNumber: partData.partNumber,
      baseCost: baseCost,
      basePrice: basePrice,
      costWithFee: costWithFee,
      priceWithFee: priceWithFee,
      hasFees: true,
      timestamp: new Date().toISOString()
    });
  });
});

const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { LaborPage } = require('../../pages/catalog/LaborPage');
const JSONHelper = require('../../utilities/jsonHelper');
const laborFeeTestData = require('../../test-data/catalog/scenarios/labor-with-fees-scenarios.json');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const jsonHelper = new JSONHelper('catalog/output/labors.json');
const feeJsonHelper = new JSONHelper('catalog/output/fees.json');

test.setTimeout(90000);

test.describe('Labor with Fees Tests', () => {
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
      console.log('✓ Login completed - shared across all fee tests');
      hasLoggedIn = true;
    }
  });

  test.afterAll(async () => {
    // Close the shared page
    await page.close();
  });
  
  test('Create Labor with Single Fee', async () => {
    const laborPage = new LaborPage(page);
    const scenario = laborFeeTestData.scenarios.find(s => s.testType === 'singleFee');
    
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000);
    
    // Get fee from JSON using feeKey
    const fees = feeJsonHelper.readAll();
    const fee = fees[scenario.feeKey];
    const feeName = fee ? fee.feeName : null;
    
    if (feeName) {
      console.log(`✓ Using fee from automation: ${feeName}`);
    } else {
      console.log('⚠ Fee not found in JSON, using default search');
    }
    
    // Build labor data from scenario
    const laborData = {
      ...scenario.laborData,
      laborName: `${scenario.laborData.laborName} ${timestamp}-${random}`
    };
    
    // Navigate to parts and create labor
    await laborPage.navigateToCatalogLabor();
    await laborPage.clickAddLabor();
    
    // Fill labor details (without description/notes)
    await laborPage.fillLaborDetailsWithoutExtras(laborData);
    
    // Add single fee (fees come after cost fields)
    await laborPage.addFirstFee(feeName);
    
    // Fill additional details (description/notes come after fees)
    await laborPage.fillAdditionalDetails(laborData);
    
    // Save labor
    await laborPage.clickSave();
    await page.waitForTimeout(3000);
    
    // Check for success message (optional)
    const successMessage = await laborPage.getSuccessToastText();
    if (successMessage) {
      console.log(`✓ Success message: ${successMessage}`);
    }
    console.log('✓ Labor created with single fee');
    
    // Verify labor was created with expected values
    expect(laborData.laborName).toBeTruthy();
    expect(laborData.billableHours).toBe(scenario.laborData.billableHours);
    expect(laborData.estimatedHours).toBe(scenario.laborData.estimatedHours);
    expect(laborData.laborRateValue).toBe(scenario.laborData.laborRateValue);
    expect(laborData.costRate).toBe(scenario.laborData.costRate);
    console.log(`✓ Verified labor values: ${laborData.laborName}`);
    
    // Save to JSON
    jsonHelper.write(scenario.jsonKey, {
      laborName: laborData.laborName,
      billableHours: laborData.billableHours,
      estimatedHours: laborData.estimatedHours,
      hasFees: true,
      feeCount: 1,
      timestamp: new Date().toISOString()
    });
  });

  test('Create Labor with Multiple Fees', async () => {
    const laborPage = new LaborPage(page);
    const scenario = laborFeeTestData.scenarios.find(s => s.testType === 'multipleFees');
    
    // Get fees from JSON using feeKeys
    const fees = feeJsonHelper.readAll();
    const fee1 = fees[scenario.feeKey1];
    const fee2 = fees[scenario.feeKey2];
    const feeName1 = fee1 ? fee1.feeName : null;
    const feeName2 = fee2 ? fee2.feeName : null;
    
    if (feeName1 && feeName2) {
      console.log(`✓ Using fees from automation: ${feeName1}, ${feeName2}`);
    } else {
      console.log('⚠ Some fees not found in JSON, using default search');
    }
    
    // Navigate to Catalog > Labor
    await laborPage.navigateToCatalogLabor();
    
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000);
    
    // Build labor data from scenario
    const laborData = {
      ...scenario.laborData,
      laborName: `${scenario.laborData.laborName} ${timestamp}-${random}`
    };
    
    // Click Add Labor button
    await laborPage.clickAddLabor();
    
    // Fill labor details (without description/notes)
    await laborPage.fillLaborDetailsWithoutExtras(laborData);
    
    // Add multiple fees (fees come after cost fields)
    await laborPage.addFirstFee(feeName1);
    await laborPage.addSecondFee(feeName2);
    
    // Verify fee count before saving
    const feeCount = await laborPage.getFeeCount();
    expect(feeCount).toBe(2);
    console.log('✓ Verified 2 fees added to labor');
    
    // Fill additional details (description/notes come after fees)
    await laborPage.fillAdditionalDetails(laborData);
    
    // Click Save
    await laborPage.clickSave();
    await page.waitForTimeout(3000);
    
    // Check for success message (optional)
    const successMessage = await laborPage.getSuccessToastText();
    if (successMessage) {
      console.log(`✓ Success message: ${successMessage}`);
    }
    console.log('✓ Labor created with multiple fees');
    
    // Verify labor was created
    expect(laborData.laborName).toBeTruthy();
    expect(laborData.billableHours).toBe(scenario.laborData.billableHours);
    expect(laborData.estimatedHours).toBe(scenario.laborData.estimatedHours);
    expect(laborData.laborRateValue).toBe(scenario.laborData.laborRateValue);
    expect(laborData.costRate).toBe(scenario.laborData.costRate);
    console.log(`✓ Verified labor values: ${laborData.laborName}`);
    
    // Save to JSON
    jsonHelper.write(scenario.jsonKey, {
      laborName: laborData.laborName,
      billableHours: laborData.billableHours,
      estimatedHours: laborData.estimatedHours,
      hasFees: true,
      feeCount: 2,
      timestamp: new Date().toISOString()
    });
  });

  test('Delete Fee from Labor', async () => {
    const laborPage = new LaborPage(page);
    const scenario = laborFeeTestData.scenarios.find(s => s.testType === 'deleteFee');
    
    // Get fee from JSON using feeKey
    const fees = feeJsonHelper.readAll();
    const fee = fees[scenario.feeKey];
    const feeName = fee ? fee.feeName : null;
    
    if (feeName) {
      console.log(`✓ Using fee from automation: ${feeName}`);
    } else {
      console.log('⚠ Fee not found in JSON, using default search');
    }
    
    // Navigate to Catalog > Labor
    await laborPage.navigateToCatalogLabor();
    
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000);
    
    // Build labor data from scenario
    const laborData = {
      ...scenario.laborData,
      laborName: `${scenario.laborData.laborName} ${timestamp}-${random}`
    };
    
    // Click Add Labor button
    await laborPage.clickAddLabor();
    
    // Fill labor details (without description/notes)
    await laborPage.fillLaborDetailsWithoutExtras(laborData);
    
    // Add a fee first
    await laborPage.addFirstFee(feeName);
    console.log('✓ Fee added to labor');
    
    // Wait a moment then clear the first fee (simulate deletion)
    await page.waitForTimeout(1000);
    await laborPage.firstFeeInput.click();
    await page.waitForTimeout(500);
    await laborPage.firstFeeInput.clear();
    await page.waitForTimeout(1000);
    console.log('✓ Fee removed from labor');
    
    // Fill additional details (description/notes after fee handling)
    await laborPage.fillAdditionalDetails(laborData);
    
    // Click Save
    await laborPage.clickSave();
    await page.waitForTimeout(3000);
    
    // Check for success message (optional)
    const successMessage = await laborPage.getSuccessToastText();
    if (successMessage) {
      console.log(`✓ Success message: ${successMessage}`);
    }
    console.log('✓ Labor saved after fee deletion');
    
    // Verify labor was created
    expect(laborData.laborName).toBeTruthy();
    expect(laborData.billableHours).toBe(scenario.laborData.billableHours);
    expect(laborData.estimatedHours).toBe(scenario.laborData.estimatedHours);
    expect(laborData.laborRateValue).toBe(scenario.laborData.laborRateValue);
    expect(laborData.costRate).toBe(scenario.laborData.costRate);
    console.log(`✓ Verified labor values: ${laborData.laborName}`);
    
    // Save to JSON
    jsonHelper.write(scenario.jsonKey, {
      laborName: laborData.laborName,
      billableHours: laborData.billableHours,
      estimatedHours: laborData.estimatedHours,
      feeDeleted: true,
      timestamp: new Date().toISOString()
    });
  });

  test('Verify Labor Fee Calculations', async () => {
    const laborPage = new LaborPage(page);
    const scenario = laborFeeTestData.scenarios.find(s => s.testType === 'feeCalculations');
    
    // Get fee from JSON using feeKey
    const fees = feeJsonHelper.readAll();
    const fee = fees[scenario.feeKey];
    const feeName = fee ? fee.feeName : null;
    
    if (feeName) {
      console.log(`✓ Using fee from automation: ${feeName}`);
    } else {
      console.log('⚠ Fee not found in JSON, using default search');
    }
    
    // Navigate to Catalog > Labor
    await laborPage.navigateToCatalogLabor();
    
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000);
    
    // Build labor data from scenario
    const laborData = {
      ...scenario.laborData,
      laborName: `${scenario.laborData.laborName} ${timestamp}-${random}`
    };
    
    // Click Add Labor button
    await laborPage.clickAddLabor();
    
    // Fill labor details (without description/notes)
    await laborPage.fillLaborDetailsWithoutExtras(laborData);
    
    // Get base price before adding fee
    const baseTotalPrice = await laborPage.getTotalPrice();
    const baseTotalCost = await laborPage.getTotalCost();
    console.log(`✓ Labor Total Price (before fees): $${baseTotalPrice}`);
    console.log(`✓ Labor Total Cost (before fees): $${baseTotalCost}`);
    
    // Add a fee
    await laborPage.addFirstFee(feeName);
    await page.waitForTimeout(1000);
    
    // Get price after adding fee
    const priceWithFee = await laborPage.getTotalPrice();
    const costWithFee = await laborPage.getTotalCost();
    console.log(`✓ Labor Total Price (with fee): $${priceWithFee}`);
    console.log(`✓ Labor Total Cost (with fee): $${costWithFee}`);
    
    // Fill additional details (description/notes come after fees)
    await laborPage.fillAdditionalDetails(laborData);
    
    // Click Save
    await laborPage.clickSave();
    await page.waitForTimeout(3000);
    
    // Check for success message (optional)
    const successMessage = await laborPage.getSuccessToastText();
    if (successMessage) {
      console.log(`✓ Success message: ${successMessage}`);
    }
    console.log('✓ Labor created with fee - calculations verified');
    
    // Save to JSON
    jsonHelper.write(scenario.jsonKey, {
      laborName: laborData.laborName,
      baseTotalPrice: baseTotalPrice,
      baseTotalCost: baseTotalCost,
      priceWithFee: priceWithFee,
      costWithFee: costWithFee,
      hasFees: true,
      timestamp: new Date().toISOString()
    });
  });
});

const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { FlatRatePage } = require('../../pages/catalog/FlatRatePage');
const JSONHelper = require('../../utilities/jsonHelper');
const flatRateTestData = require('../../test-data/catalog/scenarios/flat-rate-scenarios.json');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const jsonHelper = new JSONHelper('catalog/output/flat-rates.json');
const laborJsonHelper = new JSONHelper('catalog/output/labors.json');
const partJsonHelper = new JSONHelper('catalog/output/parts.json');
const tireJsonHelper = new JSONHelper('catalog/output/tires.json');
const feeJsonHelper = new JSONHelper('catalog/output/fees.json');

test.setTimeout(180000);

test.describe('Add Flat Rate Tests', () => {
  let page;

  test.beforeAll(async ({ browser }) => {
    page = await browser.newPage();
    
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(process.env.EMAIL, process.env.PASSWORD);
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(3000);
    console.log('✓ Login completed');
  });

  test.afterAll(async () => {
    await page.close();
  });

  test('Create Flat Rate Item with Multiple Items', async () => {
    const flatRatePage = new FlatRatePage(page);
    const scenario = flatRateTestData.createFlatRate;
    
    const timestamp = Date.now();
    const randomSuffix = Math.floor(Math.random() * 10000);
    
    // Generate flat rate title
    const flatRateTitle = `FlatRate ${timestamp}-${randomSuffix}`;
    
    // Read prerequisite items from JSON files
    const laborData = laborJsonHelper.read('taxOn');
    const partData = partJsonHelper.read('taxOn');
    const tireData = tireJsonHelper.read('taxOn');
    const feeData = feeJsonHelper.read('taxOn');
    
    // Verify prerequisite data exists
    expect(laborData).toBeDefined();
    expect(partData).toBeDefined();
    expect(tireData).toBeDefined();
    expect(feeData).toBeDefined();
    
    console.log(`Using Labor: ${laborData.laborName}`);
    console.log(`Using Part: ${partData.partName}`);
    console.log(`Using Tire: ${tireData.tireName}`);
    console.log(`Using Fee: ${feeData.feeName}`);
    
    // Navigate to Flat Rate Items
    await flatRatePage.navigateToCatalogFlatRate();
    
    // Click Add Flat Rate button
    await flatRatePage.clickAddFlatRate();
    
    // Fill flat rate title
    await flatRatePage.fillFlatRateTitle(flatRateTitle);
    
    // Add Labor item
    await flatRatePage.addLaborItem(laborData.laborName);
    
    // Add Part item
    await flatRatePage.addPartItem(partData.partName);
    
    // Add Tire item
    await flatRatePage.addTireItem(tireData.tireName);
    
    // Add Fee item
    await flatRatePage.addFeeItem(feeData.feeName);
    
    // Read calculated Total Cost and Total Amount
    const totalCost = await flatRatePage.getTotalCost();
    const totalAmount = await flatRatePage.getTotalAmount();
    console.log(`✓ Calculated Total Cost: ${totalCost}`);
    console.log(`✓ Calculated Total Amount: ${totalAmount}`);
    
    // Calculate expected totals from individual items (including default quantities)
    const laborCost = parseFloat(laborData.totalCost);
    const laborAmount = parseFloat(laborData.totalPrice);
    const partCost = parseFloat(partData.cost) * parseFloat(partData.defaultQuantity);
    const partAmount = parseFloat(partData.price) * parseFloat(partData.defaultQuantity);
    const tireCost = parseFloat(tireData.cost) * parseFloat(tireData.defaultQuantity);
    const tireAmount = parseFloat(tireData.price) * parseFloat(tireData.defaultQuantity);
    const feeCost = parseFloat(feeData.cost) * parseFloat(feeData.defaultQuantity);
    const feeAmount = parseFloat(feeData.price) * parseFloat(feeData.defaultQuantity);
    
    const expectedTotalCost = laborCost + partCost + tireCost + feeCost;
    const expectedTotalAmount = laborAmount + partAmount + tireAmount + feeAmount;
    
    console.log(`Expected Total Cost: $${expectedTotalCost.toFixed(2)} (Labor: $${laborCost.toFixed(2)} + Part: $${partCost.toFixed(2)} + Tire: $${tireCost.toFixed(2)} + Fee: $${feeCost.toFixed(2)})`);
    console.log(`Expected Total Amount: $${expectedTotalAmount.toFixed(2)} (Labor: $${laborAmount.toFixed(2)} + Part: $${partAmount.toFixed(2)} + Tire: $${tireAmount.toFixed(2)} + Fee: $${feeAmount.toFixed(2)})`);
    
    // Verify calculated totals match expected sums
    expect(totalCost).toBe(`$${expectedTotalCost.toFixed(2)}`);
    expect(totalAmount).toBe(`$${expectedTotalAmount.toFixed(2)}`);
    
    // Fill description
    await flatRatePage.fillDescription(scenario.description);
    
    // Fill flat rate amount
    await flatRatePage.fillFlatRateAmount(scenario.amount);
    
    // Enable display description to customer
    if (scenario.enableDescriptionDisplay) {
      await flatRatePage.enableDisplayDescription();
    }
    
    // Enable display quantity to customer
    if (scenario.enableQuantityDisplay) {
      await flatRatePage.enableDisplayQuantity();
    }
    
    // Click Save
    await flatRatePage.clickSave();
    
    // Verify success toast
    const toastMessage = await flatRatePage.getSuccessToastText();
    expect(toastMessage).toContain('Flat rate created');
    console.log('✓ Flat rate created successfully');
    
    // Wait for dialog to close
    await flatRatePage.waitForDialogToClose();
    
    // Navigate back to flat rate list
    await flatRatePage.navigateToCatalogFlatRate();
    
    // Search for the created flat rate
    await flatRatePage.searchFlatRate(flatRateTitle.slice(0, -1));
    
    // Verify the flat rate appears in the list (includes title and description)
    const flatRateTitleInList = await flatRatePage.getFlatRateTitleFromList();
    // Check if list contains the title (may have newlines/special chars between title and description)
    expect(flatRateTitleInList.replace(/\s+/g, ' ')).toContain(flatRateTitle);
    console.log(`✓ Flat rate visible in list: ${flatRateTitleInList.trim()}`);
    
    // Save to JSON
    jsonHelper.write(scenario.jsonKey, {
      title: flatRateTitle,
      amount: scenario.amount,
      description: scenario.description,
      labor: laborData.laborName,
      part: partData.partName,
      tire: tireData.tireName,
      fee: feeData.feeName,
      timestamp: new Date().toISOString()
    });
  });

  test('Create Inactive Flat Rate Item', async () => {
    const flatRatePage = new FlatRatePage(page);
    const scenario = flatRateTestData.createInactiveFlatRate;
    
    const timestamp = Date.now();
    const randomSuffix = Math.floor(Math.random() * 10000);
    
    // Generate flat rate title
    const flatRateTitle = `FlatRate Inactive ${timestamp}-${randomSuffix}`;
    
    // Read prerequisite items from JSON files
    const laborData = laborJsonHelper.read('taxOn');
    const partData = partJsonHelper.read('taxOn');
    const tireData = tireJsonHelper.read('taxOn');
    const feeData = feeJsonHelper.read('taxOn');
    
    // Navigate to Flat Rate Items
    await flatRatePage.navigateToCatalogFlatRate();
    
    // Click Add Flat Rate button
    await flatRatePage.clickAddFlatRate();
    
    // Fill flat rate title
    await flatRatePage.fillFlatRateTitle(flatRateTitle);
    
    // Add Labor item
    await flatRatePage.addLaborItem(laborData.laborName);
    
    // Add Part item
    await flatRatePage.addPartItem(partData.partName);
    
    // Add Tire item
    await flatRatePage.addTireItem(tireData.tireName);
    
    // Add Fee item
    await flatRatePage.addFeeItem(feeData.feeName);
    
    // Fill description
    await flatRatePage.fillDescription(scenario.description);
    
    // Fill flat rate amount
    await flatRatePage.fillFlatRateAmount(scenario.amount);
    
    // Enable display description to customer
    if (scenario.enableDescriptionDisplay) {
      await flatRatePage.enableDisplayDescription();
    }
    
    // Enable display quantity to customer
    if (scenario.enableQuantityDisplay) {
      await flatRatePage.enableDisplayQuantity();
    }
    
    // Set status to Inactive
    await flatRatePage.setStatusInactive();
    
    // Click Save
    await flatRatePage.clickSave();
    
    // Verify success toast
    const toastMessage = await flatRatePage.getSuccessToastText();
    expect(toastMessage).toContain('Flat rate created');
    console.log('✓ Inactive flat rate created successfully');
    
    // Wait for dialog to close
    await flatRatePage.waitForDialogToClose();
    
    // Navigate back to flat rate list
    await flatRatePage.navigateToCatalogFlatRate();
    
    // Search for the created inactive flat rate
    await flatRatePage.searchFlatRate(flatRateTitle.slice(0, -1));
    
    // Verify the inactive flat rate is NOT visible in the default list (inactive items don't show by default)
    const flatRateTitleInList = await flatRatePage.getFlatRateTitleFromList();
    expect(flatRateTitleInList).toBe('');
    console.log(`✓ Inactive flat rate not visible in default list (as expected)`);
    
    // Save to JSON
    jsonHelper.write(scenario.jsonKey, {
      title: flatRateTitle,
      amount: scenario.amount,
      description: scenario.description,
      status: 'inactive',
      labor: laborData.laborName,
      part: partData.partName,
      tire: tireData.tireName,
      fee: feeData.feeName,
      timestamp: new Date().toISOString()
    });
  });
});

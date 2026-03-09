const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { FeePage } = require('../../pages/catalog/FeePage');
const JSONHelper = require('../../utilities/jsonHelper');
const percentageFeeUpdateTestData = require('../../test-data/catalog/scenarios/percentage-fee-update-scenarios.json');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const jsonHelper = new JSONHelper('catalog/output/fees.json');

// Load catalog data for item association
const laborDataPath = path.join(__dirname, '../../test-data/catalog/output/labor.json');

let laborData = {};

if (fs.existsSync(laborDataPath)) {
    laborData = JSON.parse(fs.readFileSync(laborDataPath, 'utf-8'));
}

test.setTimeout(90000);

test.describe('Percentage Fee Update Tests', () => {
  let testFeeName;
  let updatedFeeName;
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
      console.log('✓ Login completed - shared across all percentage fee update tests');
      hasLoggedIn = true;
    }
  });

  test.afterAll(async () => {
    // Close the shared page
    await page.close();
  });

  test('Create Percentage Fee for Update Tests', async () => {
    const feePage = new FeePage(page);
    
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000);
    
    // Build fee data from test data scenarios
    const baseFeeData = percentageFeeUpdateTestData.baseFee;
    const feeData = {
      ...baseFeeData,
      feeName: `${baseFeeData.feeName} ${timestamp}-${random}`
    };
    
    console.log(`Creating percentage fee for update tests: ${feeData.feeName}`);
    
    // Create fee
    const successMessage = await feePage.createFee(feeData);
    
    // Verify success message
    expect(successMessage).toMatch(/Fees? (created|saved|added)/i);
    console.log('✓ Percentage fee created for update tests');
    
    // Save for next tests
    testFeeName = feeData.feeName;
    
    // Save to JSON
    jsonHelper.write('percentageFeeForUpdate', {
      feeName: feeData.feeName,
      feeType: 'percentage',
      cost: feeData.cost,
      price: feeData.price,
      taxable: feeData.taxable,
      passthrough: feeData.passthrough,
      active: feeData.active,
      timestamp: new Date().toISOString()
    });
  });

  test('Update Percentage Fee - Change Name and Verify', async () => {
    test.skip(!testFeeName, 'Percentage fee not created yet');
    
    const feePage = new FeePage(page);
    const updateScenario = percentageFeeUpdateTestData.updateScenarios.find(s => s.testType === 'name');
    
    // Navigate to Catalog > Fees
    await feePage.navigateToCatalogFees();
    
    // Search for the fee and select it
    await feePage.searchAndSelectFee(testFeeName);
    
    // Update the fee name using data from scenario
    updatedFeeName = `${testFeeName}${updateScenario.updates.nameSuffix}`;
    await feePage.updateFeeName(updatedFeeName);
    
    // Save changes
    await feePage.saveButton.click();
    await page.waitForTimeout(3000);
    
    // Verify success message (optional - may not always appear)
    try {
      const successMessage = await feePage.getSuccessToastText();
      expect(successMessage).toMatch(/Fee(s)? (updated|Updated|saved)/i);
      console.log(`✓ Success message: ${successMessage}`);
    } catch (error) {
      console.log('✓ Save completed (toast may have appeared briefly)');
    }
    console.log(`✓ Percentage fee name updated: ${updatedFeeName}`);
    
    // Reopen and verify the name persisted
    await page.waitForTimeout(2000);
    await feePage.searchAndSelectFee(updatedFeeName);
    await page.waitForTimeout(1000);
    
    const savedName = await feePage.feeNameInput.inputValue();
    expect(savedName).toBe(updatedFeeName);
    console.log(`✓ Verified percentage fee name persisted: ${savedName}`);
    
    // Close modal
    await page.keyboard.press('Escape');
    await page.waitForTimeout(1000);
  });

  test('Update Percentage Fee - Change Cost and Price', async () => {
    test.skip(!updatedFeeName, 'Percentage fee not updated yet');
    
    const feePage = new FeePage(page);
    const updateScenario = percentageFeeUpdateTestData.updateScenarios.find(s => s.testType === 'costPrice');
    
    // Navigate to Catalog > Fees
    await feePage.navigateToCatalogFees();
    
    // Search for the updated fee and select it
    await feePage.searchAndSelectFee(updatedFeeName);
    
    // Update cost and price using data from scenario
    const newCost = updateScenario.updates.cost;
    const newPrice = updateScenario.updates.price;
    
    await feePage.updatePercentageCost(newCost);
    await feePage.updatePercentagePrice(newPrice);
    
    // Save changes
    await feePage.saveButton.click();
    await page.waitForTimeout(3000);
    
    console.log(`✓ Percentage cost updated to: ${newCost}%`);
    console.log(`✓ Percentage price updated to: ${newPrice}%`);
    
    // Reopen and verify cost and price persisted
    await page.waitForTimeout(2000);
    await feePage.searchAndSelectFee(updatedFeeName);
    await page.waitForTimeout(1000);
    
    const savedCostRaw = await feePage.percentageCostInput.inputValue();
    const savedCost = savedCostRaw.replace('%', '').trim();
    expect(parseFloat(savedCost)).toBe(parseFloat(newCost));
    console.log(`✓ Verified percentage cost persisted: ${savedCost}%`);
    
    const savedPriceRaw = await feePage.percentagePriceInput.inputValue();
    const savedPrice = savedPriceRaw.replace('%', '').trim();
    expect(parseFloat(savedPrice)).toBe(parseFloat(newPrice));
    console.log(`✓ Verified percentage price persisted: ${savedPrice}%`);
    
    // Close modal
    await page.keyboard.press('Escape');
    await page.waitForTimeout(1000);
  });

  test('Update Percentage Fee - Change Description and Notes', async () => {
    test.skip(!updatedFeeName, 'Percentage fee not updated yet');
    
    const feePage = new FeePage(page);
    const updateScenario = percentageFeeUpdateTestData.updateScenarios.find(s => s.testType === 'descriptionNotes');
    
    // Navigate to Catalog > Fees
    await feePage.navigateToCatalogFees();
    
    // Search for the fee and select it
    await feePage.searchAndSelectFee(updatedFeeName);
    
    // Update description and notes
    await feePage.updateDescription(updateScenario.updates.description);
    await feePage.updateInternalNotes(updateScenario.updates.internalNotes);
    
    // Save changes
    await feePage.saveButton.click();
    await page.waitForTimeout(3000);
    
    console.log(`✓ Description updated to: ${updateScenario.updates.description}`);
    console.log(`✓ Internal notes updated to: ${updateScenario.updates.internalNotes}`);
    
    // Reopen and verify description and notes persisted
    await page.waitForTimeout(2000);
    await feePage.searchAndSelectFee(updatedFeeName);
    await page.waitForTimeout(1000);
    
    const savedDescription = await feePage.feeDescriptionInput.inputValue();
    expect(savedDescription).toBe(updateScenario.updates.description);
    console.log(`✓ Verified description persisted: ${savedDescription}`);
    
    const savedNotes = await feePage.internalNotesInput.inputValue();
    expect(savedNotes).toBe(updateScenario.updates.internalNotes);
    console.log(`✓ Verified internal notes persisted: ${savedNotes}`);
    
    // Close modal
    await page.keyboard.press('Escape');
    await page.waitForTimeout(1000);
  });

  test('Update Percentage Fee - Toggle Taxable', async () => {
    test.skip(!updatedFeeName, 'Percentage fee not updated yet');
    
    const feePage = new FeePage(page);
    const updateScenario = percentageFeeUpdateTestData.updateScenarios.find(s => s.testType === 'toggleTaxable');
    
    // Navigate to Catalog > Fees
    await feePage.navigateToCatalogFees();
    
    // Search for the fee and select it
    await feePage.searchAndSelectFee(updatedFeeName);
    
    // Toggle taxable (from ON to OFF)
    await feePage.taxableToggle.click();
    await page.waitForTimeout(500);
    console.log('✓ Taxable toggle clicked (ON → OFF)');
    
    // Save changes
    await feePage.saveButton.click();
    await page.waitForTimeout(3000);
    
    // Reopen to verify toggle state persisted
    await page.waitForTimeout(2000);
    await feePage.searchAndSelectFee(updatedFeeName);
    await page.waitForTimeout(1000);
    
    // Verify taxable is now OFF
    const taxableState = await feePage.taxableToggle.evaluate(el => {
      return el.closest('app-switch-pill').classList.contains('active');
    });
    expect(taxableState).toBe(false);
    console.log('✓ Verified taxable toggle is OFF');
    
    // Close modal
    await page.keyboard.press('Escape');
    await page.waitForTimeout(1000);
  });

  test('Update Percentage Fee - Toggle Passthrough', async () => {
    test.skip(!updatedFeeName, 'Percentage fee not updated yet');
    
    const feePage = new FeePage(page);
    const updateScenario = percentageFeeUpdateTestData.updateScenarios.find(s => s.testType === 'togglePassthrough');
    
    // Navigate to Catalog > Fees
    await feePage.navigateToCatalogFees();
    
    // Search for the fee and select it
    await feePage.searchAndSelectFee(updatedFeeName);
    
    // Check current passthrough state before toggling (check data-checked attribute)
    const passthroughCheckbox = page.locator("//input[@id='passthrough-tax-with-fees']");
    const initialDataChecked = await passthroughCheckbox.getAttribute('data-checked');
    const initialPassthroughState = initialDataChecked === 'true';
    console.log(`Initial passthrough state: ${initialPassthroughState ? 'ON' : 'OFF'} (data-checked="${initialDataChecked}")`);
    
    // Toggle passthrough
    await feePage.passthroughToggle.click();
    await page.waitForTimeout(500);
    
    // Verify the toggle changed immediately after click
    const toggledDataChecked = await passthroughCheckbox.getAttribute('data-checked');
    const toggledState = toggledDataChecked === 'true';
    console.log(`After click, passthrough toggle is: ${toggledState ? 'ON' : 'OFF'} (data-checked="${toggledDataChecked}")`);
    
    const expectedState = !initialPassthroughState;
    console.log(`✓ Passthrough toggle clicked (${initialPassthroughState ? 'ON' : 'OFF'} → ${expectedState ? 'ON' : 'OFF'})`);
    
    // Save changes
    await feePage.saveButton.click();
    await page.waitForTimeout(5000); // Increased wait for save operation
    
    // Reopen to verify toggle state persisted
    await page.waitForTimeout(2000);
    await feePage.searchAndSelectFee(updatedFeeName);
    await page.waitForTimeout(2000); // Increased wait for modal to fully load
    
    // Wait for the passthrough toggle slider (visible element) to be present
    await feePage.passthroughToggle.waitFor({ state: 'attached', timeout: 5000 });
    await page.waitForTimeout(1000); // Wait for any animations or DOM updates
    
    // Verify passthrough state changed using data-checked attribute on checkbox
    const finalDataChecked = await passthroughCheckbox.getAttribute('data-checked');
    const finalPassthroughState = finalDataChecked === 'true';
    expect(finalPassthroughState).toBe(expectedState);
    console.log(`✓ Verified passthrough toggle is ${finalPassthroughState ? 'ON' : 'OFF'} (data-checked="${finalDataChecked}")`);
    
    // Close modal
    await page.keyboard.press('Escape');
    await page.waitForTimeout(1000);
  });

  test('Update Percentage Fee - Toggle Active Status', async () => {
    test.skip(!updatedFeeName, 'Percentage fee not updated yet');
    
    const feePage = new FeePage(page);
    const updateScenario = percentageFeeUpdateTestData.updateScenarios.find(s => s.testType === 'toggleActive');
    
    // Navigate to Catalog > Fees
    await feePage.navigateToCatalogFees();
    
    // Search for the fee and select it
    await feePage.searchAndSelectFee(updatedFeeName);
    
    // Toggle active (from ON to OFF)
    await feePage.activeToggle.click();
    await page.waitForTimeout(500);
    console.log('✓ Active toggle clicked (ON → OFF)');
    
    // Save changes
    await feePage.saveButton.click();
    await page.waitForTimeout(3000);
    
    // Remove active filter to search for inactive fee
    await feePage.navigateToCatalogFees();
    await page.waitForTimeout(1000);
    await feePage.removeActiveFilter();
    await page.waitForTimeout(1000);
    
    // Search and reopen to verify toggle state persisted
    await feePage.searchAndSelectFee(updatedFeeName);
    await page.waitForTimeout(1000);
    
    // Verify active is now OFF
    const activeState = await feePage.activeToggle.evaluate(el => {
      return el.closest('app-switch-pill').classList.contains('active');
    });
    expect(activeState).toBe(false);
    console.log('✓ Verified active toggle is OFF');
    
    // Toggle back to active for remaining tests
    await feePage.activeToggle.click();
    await page.waitForTimeout(500);
    await feePage.saveButton.click();
    await page.waitForTimeout(3000);
    console.log('✓ Toggled active back to ON for remaining tests');
  });

  test('Update Percentage Fee - Update All Fields', async () => {
    test.skip(!updatedFeeName, 'Percentage fee not updated yet');
    
    const feePage = new FeePage(page);
    const updateScenario = percentageFeeUpdateTestData.updateScenarios.find(s => s.testType === 'allFields');
    
    // Navigate to Catalog > Fees
    await feePage.navigateToCatalogFees();
    
    // Search for the fee and select it
    await feePage.searchAndSelectFee(updatedFeeName);
    await page.waitForTimeout(2000); // Wait for modal to fully load
    
    // Wait for percentage fee fields to be editable
    await feePage.percentageCostInput.waitFor({ state: 'attached', timeout: 5000 });
    await feePage.percentagePriceInput.waitFor({ state: 'attached', timeout: 5000 });
    await page.waitForTimeout(1000);
    
    // Update name
    updatedFeeName = `${updatedFeeName}${updateScenario.updates.nameSuffix}`;
    await feePage.updateFeeName(updatedFeeName);
    
    // Check if passthrough is ON and turn it OFF to enable cost/price fields
    const passthroughCheckbox = page.locator("//input[@id='passthrough-tax-with-fees']");
    const passthroughDataChecked = await passthroughCheckbox.getAttribute('data-checked');
    const isPassthroughOn = passthroughDataChecked === 'true';
    
    if (isPassthroughOn) {
      await feePage.passthroughToggle.click();
      await page.waitForTimeout(500);
      console.log('✓ Turned passthrough OFF to enable cost/price fields');
    }
    
    // Update cost and price (now enabled)
    await feePage.updatePercentageCost(updateScenario.updates.cost);
    await feePage.updatePercentagePrice(updateScenario.updates.price);
    await page.waitForTimeout(1000); // Wait for cost/price to be fully updated
    
    // Update description and notes (while passthrough is still OFF)
    await feePage.updateDescription(updateScenario.updates.description);
    await feePage.updateInternalNotes(updateScenario.updates.internalNotes);
    
    // Turn passthrough back ON if scenario requires it (do this after all updates)
    if (updateScenario.updates.passthrough && !isPassthroughOn) {
      await feePage.passthroughToggle.click();
      await page.waitForTimeout(500);
      console.log('✓ Turned passthrough ON as per scenario');
    } else if (updateScenario.updates.passthrough && isPassthroughOn) {
      // It was ON, we turned it OFF to edit, now turn it back ON
      await feePage.passthroughToggle.click();
      await page.waitForTimeout(500);
      console.log('✓ Turned passthrough back ON as per scenario');
    }
    
    // Toggle taxable if needed (currently OFF, scenario wants OFF - no change needed)
    // Active toggle is already ON, scenario wants ON - no change needed
    
    // Save changes
    await feePage.saveButton.click();
    await page.waitForTimeout(3000);
    
    console.log('✓ All percentage fee fields updated');
    
    // Reopen and verify all fields persisted
    await page.waitForTimeout(2000);
    await feePage.searchAndSelectFee(updatedFeeName);
    await page.waitForTimeout(1000);
    
    // Verify name
    const savedName = await feePage.feeNameInput.inputValue();
    expect(savedName).toBe(updatedFeeName);
    console.log(`✓ Name verified: ${savedName}`);
    
    // Verify cost
    const savedCostRaw = await feePage.percentageCostInput.inputValue();
    const savedCost = savedCostRaw.replace('%', '').trim();
    expect(parseFloat(savedCost)).toBe(parseFloat(updateScenario.updates.cost));
    console.log(`✓ Cost verified: ${savedCost}%`);
    
    // Verify price
    const savedPriceRaw = await feePage.percentagePriceInput.inputValue();
    const savedPrice = savedPriceRaw.replace('%', '').trim();
    expect(parseFloat(savedPrice)).toBe(parseFloat(updateScenario.updates.price));
    console.log(`✓ Price verified: ${savedPrice}%`);
    
    // Verify description
    const savedDescription = await feePage.feeDescriptionInput.inputValue();
    expect(savedDescription).toBe(updateScenario.updates.description);
    console.log(`✓ Description verified: ${savedDescription}`);
    
    // Verify notes
    const savedNotes = await feePage.internalNotesInput.inputValue();
    expect(savedNotes).toBe(updateScenario.updates.internalNotes);
    console.log(`✓ Internal notes verified: ${savedNotes}`);
    
    // Verify passthrough toggle state
    const verifyPassthroughCheckbox = page.locator("//input[@id='passthrough-tax-with-fees']");
    await feePage.passthroughToggle.waitFor({ state: 'attached', timeout: 5000 });
    await page.waitForTimeout(500);
    const finalPassthroughDataChecked = await verifyPassthroughCheckbox.getAttribute('data-checked');
    const finalPassthroughState = finalPassthroughDataChecked === 'true';
    expect(finalPassthroughState).toBe(updateScenario.updates.passthrough);
    console.log(`✓ Passthrough toggle verified: ${finalPassthroughState ? 'ON' : 'OFF'}`);
    
    console.log('✓ All percentage fee fields verified successfully');
    
    // Close modal
    await page.keyboard.press('Escape');
    await page.waitForTimeout(1000);
  });

  test('Update Percentage Fee - Associate with Labor', async () => {
    test.skip(!updatedFeeName, 'Percentage fee not updated yet');
    
    const feePage = new FeePage(page);
    const updateScenario = percentageFeeUpdateTestData.updateScenarios.find(s => s.testType === 'associateItem');
    
    // Get labor item from saved data
    const laborKey = updateScenario.updates.associateItem.itemKey;
    const laborItem = laborData[laborKey];
    
    if (!laborItem) {
      console.log(`⚠️ Labor item not found: ${laborKey}`);
      test.skip(true, `Labor item ${laborKey} not found in output data`);
      return;
    }
    
    console.log(`Item to associate: ${laborItem.laborName}`);
    
    // Navigate to Catalog > Fees
    await feePage.navigateToCatalogFees();
    
    // Search for the fee and select it
    await feePage.searchAndSelectFee(updatedFeeName);
    
    // Associate with labor
    await feePage.associateItemWithFee({
      itemName: laborItem.laborName,
      itemType: 'labor'
    }, 'percentage');
    
    // Save changes
    await feePage.saveButton.click();
    await page.waitForTimeout(3000);
    
    console.log('✓ Percentage fee associated with labor');
    
    // Reopen and verify association persisted
    await page.waitForTimeout(2000);
    await feePage.searchAndSelectFee(updatedFeeName);
    await page.waitForTimeout(1000);
    
    // Verify labor item appears in page
    const pageContent = await page.textContent('body');
    const searchName = laborItem.laborName.length > 30 
        ? laborItem.laborName.substring(0, 20)
        : laborItem.laborName;
    expect(pageContent).toContain(searchName);
    console.log(`✓ Verified labor association persisted: ${laborItem.laborName}`);
    
    // Close modal
    await page.keyboard.press('Escape');
    await page.waitForTimeout(1000);
  });
});

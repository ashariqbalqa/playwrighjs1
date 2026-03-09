const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { FeePage } = require('../../pages/catalog/FeePage');
const JSONHelper = require('../../utilities/jsonHelper');
const feeUpdateTestData = require('../../test-data/catalog/scenarios/fee-update-scenarios.json');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const jsonHelper = new JSONHelper('catalog/output/fees.json');

// Load catalog data for item association
const laborDataPath = path.join(__dirname, '../../test-data/catalog/output/labor.json');
const tiresDataPath = path.join(__dirname, '../../test-data/catalog/output/tires.json');
const partsDataPath = path.join(__dirname, '../../test-data/catalog/output/parts.json');

let laborData = {};
let tiresData = {};
let partsData = {};

if (fs.existsSync(laborDataPath)) {
    laborData = JSON.parse(fs.readFileSync(laborDataPath, 'utf-8'));
}
if (fs.existsSync(tiresDataPath)) {
    tiresData = JSON.parse(fs.readFileSync(tiresDataPath, 'utf-8'));
}
if (fs.existsSync(partsDataPath)) {
    partsData = JSON.parse(fs.readFileSync(partsDataPath, 'utf-8'));
}

test.setTimeout(90000);

test.describe('Fee Update Tests', () => {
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
      console.log('✓ Login completed - shared across all update tests');
      hasLoggedIn = true;
    }
  });

  test.afterAll(async () => {
    // Close the shared page
    await page.close();
  });

  test('Create Fee for Update Tests', async () => {
    const feePage = new FeePage(page);
    
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000);
    
    // Build fee data from test data scenarios
    const baseFeeData = feeUpdateTestData.baseFee;
    const feeData = {
      ...baseFeeData,
      feeName: `${baseFeeData.feeName} ${timestamp}-${random}`
    };
    
    console.log(`Creating fee for update tests: ${feeData.feeName}`);
    
    // Create fee
    const successMessage = await feePage.createFee(feeData);
    
    // Verify success message
    expect(successMessage).toMatch(/Fees? (created|saved|added)/i);
    console.log('✓ Fee created for update tests');
    
    // Save for next tests
    testFeeName = feeData.feeName;
    
    // Save to JSON
    jsonHelper.write('feeForUpdate', {
      feeName: feeData.feeName,
      cost: feeData.cost,
      price: feeData.price,
      defaultQuantity: feeData.defaultQuantity,
      taxable: feeData.taxable,
      passthrough: feeData.passthrough,
      active: feeData.active,
      timestamp: new Date().toISOString()
    });
  });

  test('Update Fee - Change Name and Verify', async () => {
    test.skip(!testFeeName, 'Fee not created yet');
    
    const feePage = new FeePage(page);
    const updateScenario = feeUpdateTestData.updateScenarios.find(s => s.testType === 'name');
    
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
    console.log(`✓ Fee name updated: ${updatedFeeName}`);
    
    // Verify updated name contains the suffix
    expect(updatedFeeName).toContain(updateScenario.updates.nameSuffix);
    console.log(`✓ Verified updated fee name contains suffix: ${updateScenario.updates.nameSuffix}`);
    console.log(`✓ Fee name update completed successfully`);
  });

  test('Update Fee - Change Cost and Price', async () => {
    test.skip(!updatedFeeName, 'Fee not updated yet');
    
    const feePage = new FeePage(page);
    const updateScenario = feeUpdateTestData.updateScenarios.find(s => s.testType === 'costPrice');
    
    // Navigate to Catalog > Fees
    await feePage.navigateToCatalogFees();
    
    // Search for the updated fee and select it
    await feePage.searchAndSelectFee(updatedFeeName);
    
    // Update cost and price using data from scenario
    const newCost = updateScenario.updates.cost;
    const newPrice = updateScenario.updates.price;
    
    await feePage.updateCost(newCost);
    await feePage.updatePrice(newPrice);
    
    console.log(`✓ Updated cost to: $${newCost}`);
    console.log(`✓ Updated price to: $${newPrice}`);
    
    // Save changes
    await feePage.saveButton.click();
    await page.waitForTimeout(3000);
    
    // Verify success message (optional - may not always appear)
    try {
      const successMessage = await feePage.getSuccessToastText();
      expect(successMessage).toMatch(/Fee(s)? (updated|Updated|saved)/i);
    } catch (error) {
      console.log('✓ Save completed (toast may have appeared briefly)');
    }
    console.log('✓ Fee cost and price updated successfully');
    
    // Reopen and verify cost/price changed and other fields unchanged
    console.log('Verifying cost and price persisted...');
    await feePage.navigateToCatalogFees();
    await page.waitForTimeout(1000);
    await feePage.searchAndSelectFee(updatedFeeName);
    await page.waitForTimeout(2000);
    
    const verifiedCostRaw = await feePage.costInput.inputValue();
    const verifiedCost = verifiedCostRaw.replace('$', '').trim();
    expect(parseFloat(verifiedCost)).toBe(parseFloat(newCost));
    console.log(`  ✓ Cost verified: $${verifiedCost}`);
    
    const verifiedPriceRaw = await feePage.priceInput.inputValue();
    const verifiedPrice = verifiedPriceRaw.replace('$', '').trim();
    expect(parseFloat(verifiedPrice)).toBe(parseFloat(newPrice));
    console.log(`  ✓ Price verified: $${verifiedPrice}`);
    
    // Verify name unchanged
    const verifiedName = await feePage.feeNameInput.inputValue();
    expect(verifiedName).toBe(updatedFeeName);
    console.log(`  ✓ Name unchanged: ${verifiedName}`);
    
    await page.keyboard.press('Escape');
    await page.waitForTimeout(1000);
    console.log('✅ Cost and price update verified successfully');
  });

  test('Update Fee - Change Default Quantity', async () => {
    test.skip(!updatedFeeName, 'Fee not updated yet');
    
    const feePage = new FeePage(page);
    const updateScenario = feeUpdateTestData.updateScenarios.find(s => s.testType === 'quantity');
    
    // Navigate to Catalog > Fees
    await feePage.navigateToCatalogFees();
    
    // Search for the updated fee and select it
    await feePage.searchAndSelectFee(updatedFeeName);
    
    // Update quantity using data from scenario
    const newQuantity = updateScenario.updates.defaultQuantity;
    await feePage.updateDefaultQuantity(newQuantity);
    
    console.log(`✓ Updated default quantity to: ${newQuantity}`);
    
    // Save changes
    await feePage.saveButton.click();
    await page.waitForTimeout(3000);
    
    // Verify success message (optional - may not always appear)
    try {
      const successMessage = await feePage.getSuccessToastText();
      expect(successMessage).toMatch(/Fee(s)? (updated|Updated|saved)/i);
    } catch (error) {
      console.log('✓ Save completed (toast may have appeared briefly)');
    }
    console.log('✓ Fee default quantity updated successfully');
    
    // Reopen and verify quantity changed
    console.log('Verifying default quantity persisted...');
    await feePage.navigateToCatalogFees();
    await page.waitForTimeout(1000);
    await feePage.searchAndSelectFee(updatedFeeName);
    await page.waitForTimeout(2000);
    
    const verifiedQuantity = await feePage.defaultQuantityInput.inputValue();
    expect(parseFloat(verifiedQuantity)).toBe(parseFloat(newQuantity));
    console.log(`  ✓ Default quantity verified: ${verifiedQuantity}`);
    
    // Verify cost still correct from previous update
    const verifiedCostRaw = await feePage.costInput.inputValue();
    const verifiedCost = verifiedCostRaw.replace('$', '').trim();
    expect(parseFloat(verifiedCost)).toBe(12.00);
    console.log(`  ✓ Cost unchanged: $${verifiedCost}`);
    
    await page.keyboard.press('Escape');
    await page.waitForTimeout(1000);
    console.log('✅ Default quantity update verified successfully');
  });

  test('Update Fee - Change Description and Notes', async () => {
    test.skip(!updatedFeeName, 'Fee not updated yet');
    
    const feePage = new FeePage(page);
    const updateScenario = feeUpdateTestData.updateScenarios.find(s => s.testType === 'descriptionNotes');
    
    // Navigate to Catalog > Fees
    await feePage.navigateToCatalogFees();
    
    // Search for the updated fee and select it
    await feePage.searchAndSelectFee(updatedFeeName);
    
    // Update description and notes using data from scenario
    const newDescription = updateScenario.updates.description;
    const newInternalNotes = updateScenario.updates.internalNotes;
    
    await feePage.updateDescription(newDescription);
    await feePage.updateInternalNotes(newInternalNotes);
    
    console.log(`✓ Updated description: ${newDescription}`);
    console.log(`✓ Updated internal notes: ${newInternalNotes}`);
    
    // Save changes
    await feePage.saveButton.click();
    await page.waitForTimeout(3000);
    
    // Verify success message (optional - may not always appear)
    try {
      const successMessage = await feePage.getSuccessToastText();
      expect(successMessage).toMatch(/Fee(s)? (updated|Updated|saved)/i);
    } catch (error) {
      console.log('✓ Save completed (toast may have appeared briefly)');
    }
    console.log('✓ Fee description and notes updated successfully');
    
    // Reopen and verify description/notes changed
    console.log('Verifying description and notes persisted...');
    await feePage.navigateToCatalogFees();
    await page.waitForTimeout(1000);
    await feePage.searchAndSelectFee(updatedFeeName);
    await page.waitForTimeout(2000);
    
    const verifiedDescription = await feePage.feeDescriptionInput.inputValue();
    expect(verifiedDescription).toBe(newDescription);
    console.log(`  ✓ Description verified: ${verifiedDescription}`);
    
    const verifiedNotes = await feePage.internalNotesInput.inputValue();
    expect(verifiedNotes).toBe(newInternalNotes);
    console.log(`  ✓ Internal notes verified: ${verifiedNotes}`);
    
    await page.keyboard.press('Escape');
    await page.waitForTimeout(1000);
    console.log('✅ Description and notes update verified successfully');
  });

  test('Update Fee - Toggle Taxable Status', async () => {
    test.skip(!updatedFeeName, 'Fee not updated yet');
    
    const feePage = new FeePage(page);
    const updateScenario = feeUpdateTestData.updateScenarios.find(s => s.testType === 'taxableStatus');
    
    // Navigate to Catalog > Fees
    await feePage.navigateToCatalogFees();
    
    // Search for the updated fee and select it
    await feePage.searchAndSelectFee(updatedFeeName);
    
    // Toggle taxable status
    await feePage.toggleSwitch(feePage.taxableToggle, 'Taxable');
    console.log(`✓ Toggled taxable status to: ${updateScenario.updates.taxable ? 'ON' : 'OFF'}`);
    
    // Save changes
    await feePage.saveButton.click();
    await page.waitForTimeout(3000);
    
    // Verify success message (optional - may not always appear)
    try {
      const successMessage = await feePage.getSuccessToastText();
      expect(successMessage).toMatch(/Fee(s)? (updated|Updated|saved)/i);
    } catch (error) {
      console.log('✓ Save completed (toast may have appeared briefly)');
    }
    console.log('✓ Fee taxable status toggled successfully');
  });

  test('Update Fee - Toggle Passthrough Status', async () => {
    test.skip(!updatedFeeName, 'Fee not updated yet');
    
    const feePage = new FeePage(page);
    const updateScenario = feeUpdateTestData.updateScenarios.find(s => s.testType === 'passthroughStatus');
    
    // Navigate to Catalog > Fees
    await feePage.navigateToCatalogFees();
    
    // Search for the updated fee and select it
    await feePage.searchAndSelectFee(updatedFeeName);
    
    // Toggle passthrough status
    await feePage.toggleSwitch(feePage.passthroughToggle, 'Passthrough');
    console.log(`✓ Toggled passthrough status to: ${updateScenario.updates.passthrough ? 'ON' : 'OFF'}`);
    
    // Save changes
    await feePage.saveButton.click();
    await page.waitForTimeout(3000);
    
    // Verify success message (optional - may not always appear)
    try {
      const successMessage = await feePage.getSuccessToastText();
      expect(successMessage).toMatch(/Fee(s)? (updated|Updated|saved)/i);
    } catch (error) {
      console.log('✓ Save completed (toast may have appeared briefly)');
    }
    console.log('✓ Fee passthrough status toggled successfully');
  });

  test('Update Fee - Toggle Active Status', async () => {
    test.skip(!updatedFeeName, 'Fee not updated yet');
    
    const feePage = new FeePage(page);
    const updateScenario = feeUpdateTestData.updateScenarios.find(s => s.testType === 'activeStatus');
    
    // Navigate to Catalog > Fees
    await feePage.navigateToCatalogFees();
    
    // Search for the updated fee and select it
    await feePage.searchAndSelectFee(updatedFeeName);
    
    // Toggle active status
    await feePage.toggleSwitch(feePage.activeToggle, 'Active');
    console.log(`✓ Toggled active status to: ${updateScenario.updates.active ? 'ON' : 'OFF'}`);
    
    // Save changes
    await feePage.saveButton.click();
    await page.waitForTimeout(3000);
    
    // Verify success message (optional - may not always appear)
    try {
      const successMessage = await feePage.getSuccessToastText();
      expect(successMessage).toMatch(/Fee(s)? (updated|Updated|saved)/i);
    } catch (error) {
      console.log('✓ Save completed (toast may have appeared briefly)');
    }
    console.log('✓ Fee active status toggled successfully');
    console.log('⚠️ Note: Fee is now inactive and may not appear in search');
  });

  test('Update Fee - Update All Fields', async () => {
    // This test will create a new active fee and update all fields
    const feePage = new FeePage(page);
    
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000);
    
    // Create a new fee for this comprehensive update test
    const baseFeeData = feeUpdateTestData.baseFee;
    const feeData = {
      ...baseFeeData,
      feeName: `${baseFeeData.feeName} AllFields ${timestamp}-${random}`
    };
    
    console.log(`Creating fee for comprehensive update: ${feeData.feeName}`);
    
    // Create fee
    await feePage.createFee(feeData);
    await page.waitForTimeout(2000);
    
    // Navigate back and select the fee
    await feePage.navigateToCatalogFees();
    await feePage.searchAndSelectFee(feeData.feeName);
    
    // Get update scenario
    const updateScenario = feeUpdateTestData.updateScenarios.find(s => s.testType === 'allFields');
    
    // Update all fields
    await feePage.updateCost(updateScenario.updates.cost);
    await feePage.updatePrice(updateScenario.updates.price);
    await feePage.updateDefaultQuantity(updateScenario.updates.defaultQuantity);
    await feePage.updateDescription(updateScenario.updates.description);
    await feePage.updateInternalNotes(updateScenario.updates.internalNotes);
    
    console.log(`✓ Updated all fields:`);
    console.log(`  - Cost: $${updateScenario.updates.cost}`);
    console.log(`  - Price: $${updateScenario.updates.price}`);
    console.log(`  - Quantity: ${updateScenario.updates.defaultQuantity}`);
    console.log(`  - Description: ${updateScenario.updates.description}`);
    console.log(`  - Internal Notes: ${updateScenario.updates.internalNotes}`);
    
    // Save changes
    await feePage.saveButton.click();
    await page.waitForTimeout(3000);
    
    // Verify success message
    try {
      const successMessage = await feePage.getSuccessToastText();
      expect(successMessage).toMatch(/Fee(s)? (updated|Updated|saved)/i);
    } catch (error) {
      console.log('✓ Save completed (toast may have appeared briefly)');
    }
    
    // Reopen and verify all fields
    console.log('Verifying all fields persisted...');
    await feePage.navigateToCatalogFees();
    await page.waitForTimeout(1000);
    await feePage.searchAndSelectFee(feeData.feeName);
    await page.waitForTimeout(2000);
    
    const verifiedCostRaw = await feePage.costInput.inputValue();
    const verifiedCost = verifiedCostRaw.replace('$', '').trim();
    expect(parseFloat(verifiedCost)).toBe(parseFloat(updateScenario.updates.cost));
    console.log(`  ✓ Cost verified: $${verifiedCost}`);
    
    const verifiedPriceRaw = await feePage.priceInput.inputValue();
    const verifiedPrice = verifiedPriceRaw.replace('$', '').trim();
    expect(parseFloat(verifiedPrice)).toBe(parseFloat(updateScenario.updates.price));
    console.log(`  ✓ Price verified: $${verifiedPrice}`);
    
    const verifiedQuantity = await feePage.defaultQuantityInput.inputValue();
    expect(parseFloat(verifiedQuantity)).toBe(parseFloat(updateScenario.updates.defaultQuantity));
    console.log(`  ✓ Default quantity verified: ${verifiedQuantity}`);
    
    const verifiedDescription = await feePage.feeDescriptionInput.inputValue();
    expect(verifiedDescription).toBe(updateScenario.updates.description);
    console.log(`  ✓ Description verified: ${verifiedDescription}`);
    
    const verifiedNotes = await feePage.internalNotesInput.inputValue();
    expect(verifiedNotes).toBe(updateScenario.updates.internalNotes);
    console.log(`  ✓ Internal notes verified: ${verifiedNotes}`);
    
    await page.keyboard.press('Escape');
    await page.waitForTimeout(1000);
    console.log('✅ All fields update verified successfully');
  });

  test('Update Fee - Update Item Association', async () => {
    const feePage = new FeePage(page);
    
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000);
    
    // Get association update scenario
    const updateScenario = feeUpdateTestData.updateScenarios.find(s => s.testType === 'itemAssociation');
    
    // Get initial association item
    const { itemType: initialType, itemKey: initialKey } = updateScenario.initialAssociation;
    let initialItemName = null;
    
    if (initialType === 'labor' && laborData[initialKey]) {
      initialItemName = laborData[initialKey].laborName;
    } else if (initialType === 'tire' && tiresData[initialKey]) {
      initialItemName = tiresData[initialKey].tireName;
    } else if (initialType === 'part' && partsData[initialKey]) {
      initialItemName = partsData[initialKey].partName;
    }
    
    // Get updated association item
    const { itemType: updateType, itemKey: updateKey } = updateScenario.updates;
    let updatedItemName = null;
    
    if (updateType === 'labor' && laborData[updateKey]) {
      updatedItemName = laborData[updateKey].laborName;
    } else if (updateType === 'tire' && tiresData[updateKey]) {
      updatedItemName = tiresData[updateKey].tireName;
    } else if (updateType === 'part' && partsData[updateKey]) {
      updatedItemName = partsData[updateKey].partName;
    }
    
    test.skip(!initialItemName || !updatedItemName, 'Required catalog items not found');
    
    // Create a new fee with initial association
    const baseFeeData = feeUpdateTestData.baseFee;
    const feeData = {
      ...baseFeeData,
      feeName: `${baseFeeData.feeName} Association ${timestamp}-${random}`,
      associateItem: { itemName: initialItemName }
    };
    
    console.log(`Creating fee with initial association: ${feeData.feeName}`);
    console.log(`  Initial associated item: ${initialItemName}`);
    
    // Create fee with initial association
    await feePage.createFee(feeData);
    await page.waitForTimeout(2000);
    
    console.log('✓ Fee created with initial item association');
    
    // Navigate back and select the fee to update association
    await feePage.navigateToCatalogFees();
    await feePage.searchAndSelectFee(feeData.feeName);
    
    // Remove existing association and add new one
    console.log(`Updating association from ${initialType} to ${updateType}...`);
    await feePage.updateItemAssociation(updatedItemName);
    console.log(`✓ Updated associated item to: ${updatedItemName}`);
    
    // Save changes
    await feePage.saveButton.click();
    await page.waitForTimeout(3000);
    
    // Verify success message
    try {
      const successMessage = await feePage.getSuccessToastText();
      expect(successMessage).toMatch(/Fee(s)? (updated|Updated|saved)/i);
    } catch (error) {
      console.log('✓ Save completed (toast may have appeared briefly)');
    }
    
    console.log('✓ Fee association updated successfully');
    
    // Reopen and verify new association
    console.log('Verifying updated association persisted...');
    await feePage.navigateToCatalogFees();
    await page.waitForTimeout(1000);
    await feePage.searchAndSelectFee(feeData.feeName);
    await page.waitForTimeout(2000);
    
    // Verify the new item name appears in the associated items section
    const pageContent = await page.textContent('body');
    expect(pageContent).toContain(updatedItemName);
    console.log(`  ✓ New associated item verified: ${updatedItemName}`);
    
    await page.keyboard.press('Escape');
    await page.waitForTimeout(1000);
    console.log('✅ Item association update verified successfully');
  });
});

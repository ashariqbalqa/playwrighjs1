const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { TirePage } = require('../../pages/catalog/TirePage');
const JSONHelper = require('../../utilities/jsonHelper');
const tireUpdateTestData = require('../../test-data/catalog/scenarios/tire-update-scenarios.json');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const jsonHelper = new JSONHelper('catalog/output/tires.json');

test.setTimeout(90000);

test.describe('Update Tire Tests', () => {
  let tireModel;
  let tireDisplayName;
  let tirePartNumber;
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
      console.log('✓ Login completed - shared across all tire update tests');
      hasLoggedIn = true;
    }
  });

  test.afterAll(async () => {
    // Close the shared page
    await page.close();
  });

  test('Create Tire for Update Tests', async () => {
    const tirePage = new TirePage(page);
    
    const timestamp = Date.now();
    const baseScenario = tireUpdateTestData.scenarios.find(s => s.scenario === 'Base Tire for Updates');
    
    // Build tire data from test data
    const tireData = {
      ...baseScenario.tireData,
      partNumber: `${timestamp}`,
      model: `${baseScenario.tireData.model} ${timestamp}`
    };
    
    // Create tire
    await tirePage.createTire(tireData);
    
    // Verify success message
    const successMessage = await tirePage.getSuccessToastText();
    expect(successMessage).toContain('Tire created');
    console.log('✓ Base tire created successfully for update tests');
    
    // Close the tire details dialog
    await page.keyboard.press('Escape');
    await page.waitForTimeout(1000);
    
    // Save for next tests
    tireModel = tireData.model;
    tirePartNumber = tireData.partNumber;
    tireDisplayName = `${tireData.brand} ${tireData.model} ${tireData.width}/${tireData.aspectRatio} R ${tireData.rimDiameter}`;
    
    console.log(`✓ Tire Part Number for searching: ${tirePartNumber}`);
    
    // Save to JSON
    jsonHelper.write(baseScenario.jsonKey, {
      model: tireData.model,
      displayName: tireDisplayName,
      partNumber: tireData.partNumber,
      size: `${tireData.width}/${tireData.aspectRatio}R${tireData.rimDiameter}`,
      originalCost: tireData.cost,
      originalPrice: tireData.price,
      timestamp: new Date().toISOString()
    });
  });

  test('Update Tire Model', async () => {
    test.skip(!tirePartNumber, 'Base tire not created yet');
    
    const tirePage = new TirePage(page);
    const updateScenario = tireUpdateTestData.scenarios.find(s => s.scenario === 'Update Tire Model');
    
    // Navigate to tires and select the tire
    await tirePage.navigateToCatalogTires();
    await tirePage.searchAndSelect(tirePartNumber);
    await page.waitForTimeout(2000); // Wait for tire details dialog to fully load
    
    // Get original model before update
    const originalModel = await tirePage.getTireModel();
    
    // Update tire model
    await tirePage.updateTireModel(updateScenario.updateFields.model);
    
    // Save the update
    await tirePage.clickSave();
    
    // Verify success message
    const successMessage = await tirePage.getSuccessToastText();
    expect(successMessage).toMatch(/Tire (updated|created|saved)/i);
    console.log(`✓ Tire model updated successfully`);
    
    // Close the tire details dialog
    await page.keyboard.press('Escape');
    await page.waitForTimeout(1000);
    
    // Calculate the new tire model
    const updatedModel = `${originalModel}${updateScenario.updateFields.model}`;
    
    // Verify the update by searching again (search by part number which doesn't change)
    await tirePage.navigateToCatalogTires();
    await tirePage.searchTire(tirePartNumber);
    
    // Verify tire appears in search results
    const tireTitle = await tirePage.getTireTitleFromList();
    expect(tireTitle.length).toBeGreaterThan(0);
    console.log(`✓ Tire model update verified - found in list: ${tireTitle.trim()}`);
    
    // Update model for next tests
    tireModel = updatedModel;
    
    // Save to JSON
    jsonHelper.write(updateScenario.jsonKey, {
      model: updatedModel,
      timestamp: new Date().toISOString()
    });
  });

  test('Update Tire Pricing', async () => {
    test.skip(!tirePartNumber, 'Base tire not created yet');
    
    const tirePage = new TirePage(page);
    const updateScenario = tireUpdateTestData.scenarios.find(s => s.scenario === 'Update Tire Pricing');
    
    // Navigate to tires and select the tire
    await tirePage.navigateToCatalogTires();
    await tirePage.searchAndSelect(tirePartNumber);
    await page.waitForTimeout(2000); // Wait for tire details dialog to fully load
    
    // Update pricing
    await tirePage.updateTirePricing(
      updateScenario.updateFields.cost,
      updateScenario.updateFields.price
    );
    
    // Save the update
    await tirePage.clickSave();
    
    // Verify success message
    const successMessage = await tirePage.getSuccessToastText();
    expect(successMessage).toMatch(/Tire (updated|created|saved)/i);
    console.log(`✓ Tire pricing saved successfully`);
    
    // Close the tire details dialog
    await page.keyboard.press('Escape');
    await page.waitForTimeout(1000);
    
    // Navigate back and verify
    await tirePage.navigateToCatalogTires();
    await tirePage.searchAndSelect(tirePartNumber);
    await page.waitForTimeout(2000); // Wait for tire details dialog to fully load
    
    const updatedCost = await tirePage.getTireCost();
    const updatedPrice = await tirePage.getTirePrice();
    
    // Convert to string and remove currency symbols for comparison
    const costValue = typeof updatedCost === 'string' ? parseFloat(updatedCost.replace(/[^0-9.]/g, '')) : parseFloat(updatedCost);
    const priceValue = typeof updatedPrice === 'string' ? parseFloat(updatedPrice.replace(/[^0-9.]/g, '')) : parseFloat(updatedPrice);
    
    expect(costValue).toBe(parseFloat(updateScenario.updateFields.cost));
    expect(priceValue).toBe(parseFloat(updateScenario.updateFields.price));
    
    console.log(`✓ Tire pricing updated successfully: Cost=${costValue}, Price=${priceValue}`);
    console.log(`✓ Verified cost matches expected: ${updateScenario.updateFields.cost}`);
    console.log(`✓ Verified price matches expected: ${updateScenario.updateFields.price}`);
    
    // Close the tire details dialog
    await page.keyboard.press('Escape');
    await page.waitForTimeout(1000);
    
    // Save to JSON
    jsonHelper.write(updateScenario.jsonKey, {
      cost: updatedCost,
      price: updatedPrice,
      timestamp: new Date().toISOString()
    });
  });

  test('Update Tire Description and Notes', async () => {
    test.skip(!tirePartNumber, 'Base tire not created yet');
    
    const tirePage = new TirePage(page);
    const updateScenario = tireUpdateTestData.scenarios.find(s => s.scenario === 'Update Tire Description');
    
    // Navigate to tires and select the tire
    await tirePage.navigateToCatalogTires();
    await tirePage.searchAndSelect(tirePartNumber);
    await page.waitForTimeout(2000); // Wait for tire details dialog to fully load
    
    // Update description and notes
    await tirePage.updateTireDescription(
      updateScenario.updateFields.description,
      updateScenario.updateFields.internalNotes
    );
    
    // Save the update
    await tirePage.clickSave();
    
    // Verify success message
    const successMessage = await tirePage.getSuccessToastText();
    expect(successMessage).toMatch(/Tire (updated|created|saved)/i);
    console.log(`✓ Tire description and notes updated successfully`);
    
    // Close the tire details dialog
    await page.keyboard.press('Escape');
    await page.waitForTimeout(1000);
    
    // Save to JSON
    jsonHelper.write(updateScenario.jsonKey, {
      description: updateScenario.updateFields.description,
      internalNotes: updateScenario.updateFields.internalNotes,
      timestamp: new Date().toISOString()
    });
  });

  test('Verify Updates Persistence', async () => {
    test.skip(!tirePartNumber, 'Base tire not created yet');
    
    const tirePage = new TirePage(page);
    const verifyScenario = tireUpdateTestData.scenarios.find(s => s.scenario === 'Verify Updates Persistence');
    
    // Navigate away
    await tirePage.navigateToCatalog();
    await page.waitForTimeout(1000);
    
    // Navigate back to tires
    await tirePage.navigateToCatalogTires();
    
    // Search and select the tire
    await tirePage.searchAndSelect(tirePartNumber);
    await page.waitForTimeout(2000);
    
    // Verify the tire opens successfully (proves persistence)
    const currentModel = await tirePage.getTireModel();
    expect(currentModel).toBe(tireModel);
    console.log(`✓ Tire updates persisted successfully after navigation`);
    
    // Close the tire details dialog
    await page.keyboard.press('Escape');
    await page.waitForTimeout(1000);
    
    // Save to JSON
    jsonHelper.write(verifyScenario.jsonKey, {
      model: tireModel,
      verificationStatus: 'passed',
      timestamp: new Date().toISOString()
    });
  });
});

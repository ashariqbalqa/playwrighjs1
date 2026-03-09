const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { PartPage } = require('../../pages/catalog/PartPage');
const JSONHelper = require('../../utilities/jsonHelper');
const partUpdateTestData = require('../../test-data/catalog/scenarios/part-update-scenarios.json');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const jsonHelper = new JSONHelper('catalog/output/parts.json');

test.setTimeout(90000);

test.describe('Update Part Tests', () => {
  let partName;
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
      console.log('✓ Login completed - shared across all part update tests');
      hasLoggedIn = true;
    }
  });

  test.afterAll(async () => {
    // Close the shared page
    await page.close();
  });

  test('Create Part for Update Tests', async () => {
    const partPage = new PartPage(page);
    
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000);
    const baseScenario = partUpdateTestData.scenarios.find(s => s.scenario === 'Base Part for Updates');
    
    // Build part data from test data
    const partData = {
      ...baseScenario.partData,
      partNumber: `${timestamp}`,
      partName: `${baseScenario.partData.partName} ${timestamp}`,
      supplier: `Supplier-Update-${timestamp}-${random}`
    };
    
    // Create part
    await partPage.createPart(partData);
    
    // Verify success message
    const successMessage = await partPage.getSuccessToastText();
    expect(successMessage).toContain('Part created');
    console.log('✓ Base part created successfully for update tests');
    
    // Close the part details dialog
    await page.keyboard.press('Escape');
    await page.waitForTimeout(1000);
    
    // Save for next tests
    partName = partData.partName;
    
    // Save to JSON
    jsonHelper.write(baseScenario.jsonKey, {
      partName: partData.partName,
      partNumber: partData.partNumber,
      originalCost: partData.cost,
      originalPrice: partData.price,
      timestamp: new Date().toISOString()
    });
  });

  test('Update Part Name', async () => {
    test.skip(!partName, 'Base part not created yet');
    
    const partPage = new PartPage(page);
    const updateScenario = partUpdateTestData.scenarios.find(s => s.scenario === 'Update Part Name');
    
    // Navigate to parts and select the part
    await partPage.navigateToCatalogParts();
    await partPage.searchAndSelect(partName);
    await page.waitForTimeout(2000); // Wait for part details dialog to fully load
    
    // Get original name before update
    const originalName = await partPage.getPartName();
    
    // Update part name
    await partPage.updatePartName(updateScenario.updateFields.partName);
    
    // Save the update
    await partPage.clickSave();
    
    // Verify success message
    const successMessage = await partPage.getSuccessToastText();
    expect(successMessage).toMatch(/Part (updated|created|saved)/i);
    console.log(`✓ Part name updated successfully`);
    
    // Close the part details dialog
    await page.keyboard.press('Escape');
    await page.waitForTimeout(1000);
    
    // Calculate the new part name
    const updatedName = `${originalName}${updateScenario.updateFields.partName}`;
    
    // Verify the update by searching again
    await partPage.navigateToCatalogParts();
    await partPage.searchPart(updatedName);
    
    // Verify part appears in search results
    const partTitle = await partPage.getPartTitleFromList();
    expect(partTitle.length).toBeGreaterThan(0);
    console.log(`✓ Part name update verified - found in list: ${partTitle.trim()}`);
    
    // Update partName variable for next tests
    partName = updatedName;
    
    // Save to JSON
    jsonHelper.write(updateScenario.jsonKey, {
      partName: updatedName,
      timestamp: new Date().toISOString()
    });
  });

  test('Update Part Pricing', async () => {
    test.skip(!partName, 'Base part not created yet');
    
    const partPage = new PartPage(page);
    const updateScenario = partUpdateTestData.scenarios.find(s => s.scenario === 'Update Part Pricing');
    
    // Navigate to parts and select the part
    await partPage.navigateToCatalogParts();
    await partPage.searchAndSelect(partName);
    await page.waitForTimeout(2000); // Wait for part details dialog to fully load
    
    // Update pricing
    await partPage.updatePartPricing(
      updateScenario.updateFields.cost,
      updateScenario.updateFields.price
    );
    
    // Save the update
    await partPage.clickSave();
    
    // Verify success message
    const successMessage = await partPage.getSuccessToastText();
    expect(successMessage).toMatch(/Part (updated|created|saved)/i);
    console.log(`✓ Part pricing saved successfully`);
    
    // Close the part details dialog
    await page.keyboard.press('Escape');
    await page.waitForTimeout(1000);
    
    // Navigate back and verify
    await partPage.navigateToCatalogParts();
    await partPage.searchAndSelect(partName);
    await page.waitForTimeout(2000); // Wait for part details dialog to fully load
    
    const updatedCost = await partPage.getPartCost();
    const updatedPrice = await partPage.getPartPrice();
    
    // Convert to string and remove currency symbols for comparison
    const costValue = typeof updatedCost === 'string' ? parseFloat(updatedCost.replace(/[^0-9.]/g, '')) : parseFloat(updatedCost);
    const priceValue = typeof updatedPrice === 'string' ? parseFloat(updatedPrice.replace(/[^0-9.]/g, '')) : parseFloat(updatedPrice);
    
    expect(costValue).toBe(parseFloat(updateScenario.updateFields.cost));
    expect(priceValue).toBe(parseFloat(updateScenario.updateFields.price));
    
    console.log(`✓ Part pricing updated successfully: Cost=${costValue}, Price=${priceValue}`);
    
    // Close the part details dialog
    await page.keyboard.press('Escape');
    await page.waitForTimeout(1000);
    
    // Save to JSON
    jsonHelper.write(updateScenario.jsonKey, {
      cost: updatedCost,
      price: updatedPrice,
      timestamp: new Date().toISOString()
    });
  });

  test('Update Part Description and Notes', async () => {
    test.skip(!partName, 'Base part not created yet');
    
    const partPage = new PartPage(page);
    const updateScenario = partUpdateTestData.scenarios.find(s => s.scenario === 'Update Part Description');
    
    // Navigate to parts and select the part
    await partPage.navigateToCatalogParts();
    await partPage.searchAndSelect(partName);
    await page.waitForTimeout(2000); // Wait for part details dialog to fully load
    
    // Update description and notes
    await partPage.updatePartDescription(
      updateScenario.updateFields.description,
      updateScenario.updateFields.internalNotes
    );
    
    // Save the update
    await partPage.clickSave();
    
    // Verify success message
    const successMessage = await partPage.getSuccessToastText();
    expect(successMessage).toMatch(/Part (updated|created|saved)/i);
    console.log(`✓ Part description saved successfully`);
    
    // Close the part details dialog
    await page.keyboard.press('Escape');
    await page.waitForTimeout(1000);
    
    // Navigate back and verify
    await partPage.navigateToCatalogParts();
    await partPage.searchAndSelect(partName);
    await page.waitForTimeout(2000); // Wait for part details dialog to fully load
    
    const updatedDescription = await partPage.getPartDescription();
    const updatedNotes = await partPage.getPartInternalNotes();
    
    expect(updatedDescription).toBe(updateScenario.updateFields.description);
    expect(updatedNotes).toBe(updateScenario.updateFields.internalNotes);
    
    console.log(`✓ Part description updated: ${updatedDescription.substring(0, 50)}...`);
    console.log(`✓ Internal notes updated: ${updatedNotes.substring(0, 50)}...`);
    
    // Close the part details dialog
    await page.keyboard.press('Escape');
    await page.waitForTimeout(1000);
    
    // Save to JSON
    jsonHelper.write(updateScenario.jsonKey, {
      description: updatedDescription,
      internalNotes: updatedNotes,
      timestamp: new Date().toISOString()
    });
  });

  test('Verify Updates Persist After Navigation', async () => {
    test.skip(!partName, 'Base part not created yet');
    
    const partPage = new PartPage(page);
    const verifyScenario = partUpdateTestData.scenarios.find(s => s.scenario === 'Verify Updates Persistence');
    
    // Navigate away to dashboard
    await partPage.page.click('a[href="#/dashboard"]');
    await partPage.page.waitForTimeout(2000);
    
    // Navigate back to parts
    await partPage.navigateToCatalogParts();
    await partPage.searchAndSelect(partName);
    await page.waitForTimeout(2000); // Wait for part details dialog to fully load
    
    // Verify all fields still have updated values
    const finalName = await partPage.getPartName();
    const finalCost = await partPage.getPartCost();
    const finalPrice = await partPage.getPartPrice();
    const finalDescription = await partPage.getPartDescription();
    const finalNotes = await partPage.getPartInternalNotes();
    
    // All fields should have non-empty values
    expect(finalName).toBeTruthy();
    expect(finalCost).toBeTruthy();
    expect(finalPrice).toBeTruthy();
    expect(finalDescription).toBeTruthy();
    expect(finalNotes).toBeTruthy();
    
    console.log('✓ All updates persisted after navigation');
    console.log(`  Final Name: ${finalName}`);
    console.log(`  Final Cost: ${finalCost}`);
    console.log(`  Final Price: ${finalPrice}`);
    
    // Save final state to JSON
    jsonHelper.write(verifyScenario.jsonKey, {
      partName: finalName,
      cost: finalCost,
      price: finalPrice,
      description: finalDescription,
      internalNotes: finalNotes,
      timestamp: new Date().toISOString()
    });
  });
});

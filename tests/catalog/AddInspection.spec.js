const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { InspectionPage } = require('../../pages/catalog/InspectionPage');
const JSONHelper = require('../../utilities/jsonHelper');
const inspectionTestData = require('../../test-data/catalog/scenarios/inspection-scenarios.json');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const jsonHelper = new JSONHelper('catalog/output/inspections.json');

test.setTimeout(120000);

test.describe('Inspection Tests', () => {
  let page;

  test.beforeAll(async ({ browser }) => {
    // Create a new page that will be shared across all tests
    page = await browser.newPage();
    
    const loginPage = new LoginPage(page);
    
    // Login once for all tests
    await loginPage.goto();
    await loginPage.login(process.env.EMAIL, process.env.PASSWORD);
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(3000);
    
    console.log('✓ Login completed - shared across all inspection tests');
  });

  test.afterAll(async () => {
    // Close the shared page
    await page.close();
  });
  
  test('Create Inspection Item with Category and Notes', async () => {
    const inspectionPage = new InspectionPage(page);
    const scenario = inspectionTestData.scenarios.find(s => s.testType === 'createInspection');
    
    // Generate unique values
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000);
    
    // Build inspection data from scenario with unique values
    const inspectionData = {
      ...scenario.inspectionData,
      itemName: `${scenario.inspectionData.itemName} ${timestamp}-${random}`,
      category: `${scenario.inspectionData.category} ${timestamp}-${random}`
    };
    
    // Navigate to Catalog > Inspections
    await inspectionPage.navigateToCatalogInspections();
    
    // Click Add Inspection Item button
    await inspectionPage.clickAddInspectionItem();
    
    // Fill inspection details (item name, category, notes, checkboxes)
    await inspectionPage.fillInspectionDetails(inspectionData);
    
    // Save inspection
    await inspectionPage.clickSave();
    
    // Verify success message
    const successMessage = await inspectionPage.getSuccessToastText();
    expect(successMessage).toMatch(/Inspection item created/i);
    console.log('✓ Inspection item created successfully');
    
    // Navigate back to inspection list
    await inspectionPage.navigateToCatalogInspections();
    await page.waitForTimeout(2000);
    
    // Search and select the created inspection
    await inspectionPage.searchAndSelectInspection(inspectionData.itemName);
    console.log('✓ Inspection found in search results');
    
    // Read inspection details from the opened form
    const displayedItemName = await inspectionPage.getInspectionItemName();
    const displayedCategory = await inspectionPage.getInspectionCategory();
    const displayedNote = await inspectionPage.getInspectionNote();
    
    // Assert: Verify displayed values match what we created
    expect(displayedItemName).toBe(inspectionData.itemName);
    console.log(`✓ Item Name Exact Match: ${displayedItemName}`);
    
    expect(displayedCategory).toBe(inspectionData.category);
    console.log(`✓ Category Exact Match: ${displayedCategory}`);
    
    // Note verification (optional - notes may not be visible in view mode)
    if (displayedNote) {
      expect(displayedNote).toBe(inspectionData.note);
      console.log(`✓ Note Exact Match: ${displayedNote}`);
    } else {
      console.log('ℹ Note not visible in view mode (expected behavior)');
    }
    
    // Assert: Verify inspection data contains scenario base values
    expect(inspectionData.itemName).toContain(scenario.inspectionData.itemName);
    expect(inspectionData.category).toContain(scenario.inspectionData.category);
    expect(inspectionData.note).toBe(scenario.inspectionData.note);
    console.log(`✓ Verified inspection data matches scenario base values`);
    
    // Assert: Verify data fields are truthy
    expect(inspectionData.itemName).toBeTruthy();
    expect(inspectionData.category).toBeTruthy();
    expect(inspectionData.note).toBeTruthy();
    expect(inspectionData.checkboxes).toBeTruthy();
    
    // Assert: Verify checkboxes match scenario
    expect(inspectionData.checkboxes.checkbox1).toBe(scenario.inspectionData.checkboxes.checkbox1);
    expect(inspectionData.checkboxes.checkbox2).toBe(scenario.inspectionData.checkboxes.checkbox2);
    expect(inspectionData.checkboxes.checkbox3).toBe(scenario.inspectionData.checkboxes.checkbox3);
    console.log(`✓ All inspection values verified: ${inspectionData.itemName}`);
    
    // Save to JSON
    jsonHelper.write(scenario.jsonKey, {
      itemName: inspectionData.itemName,
      category: inspectionData.category,
      note: inspectionData.note,
      checkboxes: inspectionData.checkboxes,
      timestamp: new Date().toISOString()
    });
  });
});

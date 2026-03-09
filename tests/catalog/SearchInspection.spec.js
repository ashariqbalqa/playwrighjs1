const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { InspectionPage } = require('../../pages/catalog/InspectionPage');
const JSONHelper = require('../../utilities/jsonHelper');
const inspectionSearchTestData = require('../../test-data/catalog/scenarios/inspection-search-scenarios.json');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const jsonHelper = new JSONHelper('catalog/output/inspections.json');

test.setTimeout(90000);

test.describe('Inspection Search Tests', () => {
  let activeInspectionName;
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
      console.log('✓ Login completed - shared across all search tests');
      hasLoggedIn = true;
    }
  });

  test.afterAll(async () => {
    // Close the shared page
    await page.close();
  });

  test('Create Active Inspection for Search Tests', async () => {
    const inspectionPage = new InspectionPage(page);
    
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000);
    const activeScenario = inspectionSearchTestData.searchScenarios.find(s => s.scenario === 'Active Inspection Search');
    
    // Build active inspection data from test data
    const inspectionData = {
      ...activeScenario.inspectionData,
      itemName: `${activeScenario.inspectionData.itemName} ${timestamp}-${random}`,
      category: `${activeScenario.inspectionData.category} ${timestamp}-${random}`
    };
    
    // Navigate to Catalog > Inspections
    await inspectionPage.navigateToCatalogInspections();
    
    // Click Add Inspection Item button
    await inspectionPage.clickAddInspectionItem();
    
    // Fill inspection details
    await inspectionPage.fillInspectionDetails(inspectionData);
    
    // Save inspection
    await inspectionPage.clickSave();
    
    // Verify success message
    const successMessage = await inspectionPage.getSuccessToastText();
    expect(successMessage).toMatch(/Inspection item created/i);
    console.log('✓ Active inspection created successfully');
    
    // Save for next tests
    activeInspectionName = inspectionData.itemName;
    
    // Save to JSON
    jsonHelper.write(activeScenario.jsonKey, {
      itemName: inspectionData.itemName,
      category: inspectionData.category,
      note: inspectionData.note,
      timestamp: new Date().toISOString()
    });
  });

  test('Search Active Inspection - Should Show Results', async () => {
    test.skip(!activeInspectionName, 'Active inspection not created yet');
    
    const inspectionPage = new InspectionPage(page);
    
    // Navigate to Catalog > Inspections
    await inspectionPage.navigateToCatalogInspections();
    
    // Search for the newly created active inspection
    await inspectionPage.searchInspection(activeInspectionName);
    
    // Should show the inspection in results
    const inspectionTitle = await inspectionPage.getInspectionTitleFromList();
    expect(inspectionTitle.length).toBeGreaterThan(0);
    console.log(`✓ Active inspection found: ${inspectionTitle.trim()}`);
  });

  test('Verify Inspection Does Not Exist - Search Non-Existent Inspection', async () => {
    const inspectionPage = new InspectionPage(page);
    const nonExistentScenario = inspectionSearchTestData.searchScenarios.find(s => s.scenario === 'Non-Existent Inspection');
    
    // Navigate to Catalog > Inspections
    await inspectionPage.navigateToCatalogInspections();
    
    // Search for an inspection that definitely doesn't exist
    const nonExistentInspectionName = `${nonExistentScenario.searchTerm} ${Date.now()}`;
    await inspectionPage.searchInspection(nonExistentInspectionName);
    
    // Should show "No inspection match your search" or no results
    const noResultText = await inspectionPage.getNoResultText();
    
    // Check if we got the no result message or the search returned empty
    if (noResultText.length > 0) {
      expect(noResultText).toContain('No inspection match your search');
      console.log('✓ Confirmed inspection does not exist - No results message shown');
    } else {
      // If no message, verify the title is empty (no results found)
      const inspectionTitle = await inspectionPage.getInspectionTitleFromList();
      expect(inspectionTitle).toBe('');
      console.log('✓ Confirmed inspection does not exist - No results found');
    }
  });
});

const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { InspectionChecklistPage } = require('../../pages/catalog/InspectionChecklistPage');
const JSONHelper = require('../../utilities/jsonHelper');
const checklistSearchTestData = require('../../test-data/catalog/scenarios/inspection-checklist-search-scenarios.json');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const jsonHelper = new JSONHelper('catalog/output/inspection-checklists.json');

test.setTimeout(90000);

test.describe('Inspection Checklist Search Tests', () => {
  let activeChecklistTitle;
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

  test('Create Active Checklist for Search Tests', async () => {
    const checklistPage = new InspectionChecklistPage(page);
    
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000);
    const activeScenario = checklistSearchTestData.searchScenarios.find(s => s.scenario === 'Active Checklist Search');
    
    // Build active checklist data from test data
    const checklistData = {
      ...activeScenario.checklistData,
      title: `${activeScenario.checklistData.title} ${timestamp}-${random}`,
      category: `${activeScenario.checklistData.category} ${timestamp}-${random}`
    };
    
    // Navigate to Catalog > Inspection Checklist
    await checklistPage.navigateToCatalogInspectionChecklist();
    
    // Click Add Checklist button
    await checklistPage.clickAddChecklist();
    
    // Fill checklist details
    await checklistPage.fillChecklistDetails(checklistData);
    
    // Save checklist
    await checklistPage.clickSave();
    
    // Verify success message
    const successMessage = await checklistPage.getSuccessToastText();
    expect(successMessage).toMatch(/Canned inspection created/i);
    console.log('✓ Active checklist created successfully');
    
    // Save for next tests
    activeChecklistTitle = checklistData.title;
    
    // Save to JSON
    jsonHelper.write(activeScenario.jsonKey, {
      title: checklistData.title,
      category: checklistData.category,
      timestamp: new Date().toISOString()
    });
  });

  test('Search Active Checklist - Should Show Results', async () => {
    test.skip(!activeChecklistTitle, 'Active checklist not created yet');
    
    const checklistPage = new InspectionChecklistPage(page);
    
    // Navigate to Catalog > Inspection Checklist
    await checklistPage.navigateToCatalogInspectionChecklist();
    
    // Search for the newly created active checklist
    await checklistPage.searchChecklist(activeChecklistTitle);
    
    // Should show the checklist in results
    const checklistTitle = await checklistPage.getChecklistTitleFromList();
    expect(checklistTitle.length).toBeGreaterThan(0);
    console.log(`✓ Active checklist found: ${checklistTitle.trim()}`);
  });

  test('Verify Checklist Does Not Exist - Search Non-Existent Checklist', async () => {
    const checklistPage = new InspectionChecklistPage(page);
    const nonExistentScenario = checklistSearchTestData.searchScenarios.find(s => s.scenario === 'Non-Existent Checklist');
    
    // Navigate to Catalog > Inspection Checklist
    await checklistPage.navigateToCatalogInspectionChecklist();
    
    // Search for a checklist that definitely doesn't exist
    const nonExistentChecklistTitle = `${nonExistentScenario.searchTerm} ${Date.now()}`;
    await checklistPage.searchChecklist(nonExistentChecklistTitle);
    
    // Should show "No inspection checklist match your search" or no results
    const noResultText = await checklistPage.getNoResultText();
    
    // Check if we got the no result message or the search returned empty
    if (noResultText.length > 0) {
      expect(noResultText).toContain('No inspection checklist match your search');
      console.log('✓ Confirmed checklist does not exist - No results message shown');
    } else {
      // If no message, verify the title is empty (no results found)
      const checklistTitle = await checklistPage.getChecklistTitleFromList();
      expect(checklistTitle).toBe('');
      console.log('✓ Confirmed checklist does not exist - No results found');
    }
  });
});

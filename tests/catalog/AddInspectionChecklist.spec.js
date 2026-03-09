const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { InspectionChecklistPage } = require('../../pages/catalog/InspectionChecklistPage');
const JSONHelper = require('../../utilities/jsonHelper');
const checklistTestData = require('../../test-data/catalog/scenarios/inspection-checklist-scenarios.json');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const jsonHelper = new JSONHelper('catalog/output/inspection-checklists.json');

test.setTimeout(120000);

test.describe('Add Inspection Checklist Tests', () => {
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

  test('Create Inspection Checklist with Category', async () => {
    const checklistPage = new InspectionChecklistPage(page);
    const scenario = checklistTestData.scenarios.find(s => s.testType === 'createChecklist');
    
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000);
    
    // Build checklist data with unique timestamp
    const checklistData = {
      title: `${scenario.checklistData.title} ${timestamp}-${random}`,
      category: `${scenario.checklistData.category} ${timestamp}-${random}`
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
    console.log('✓ Inspection checklist created successfully');
    
    // Navigate back to checklist list
    await checklistPage.navigateToCatalogInspectionChecklist();
    
    // Search for the created checklist
    await checklistPage.searchChecklist(checklistData.title.slice(0, -1));
    
    // Verify the checklist appears in the list
    const checklistTitleInList = await checklistPage.getChecklistTitleFromList();
    expect(checklistTitleInList).toContain(checklistData.title);
    console.log(`✓ Checklist visible in list: ${checklistTitleInList.trim()}`);
    
    // Click on the checklist to open it
    await checklistPage.firstSearchResult.click();
    await page.waitForTimeout(2000);
    
    // Verify the checklist title in the dialog
    const displayedTitle = await checklistPage.getChecklistTitle();
    expect(displayedTitle).toBe(checklistData.title);
    console.log(`✓ Checklist title verified: ${displayedTitle}`);
    
    // Close the dialog
    await checklistPage.closeChecklistDialog();
    
    // Save to JSON
    jsonHelper.write(scenario.jsonKey, {
      title: checklistData.title,
      category: checklistData.category,
      timestamp: new Date().toISOString()
    });
  });
});

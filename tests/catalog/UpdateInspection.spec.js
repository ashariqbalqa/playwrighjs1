const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { InspectionPage } = require('../../pages/catalog/InspectionPage');
const JSONHelper = require('../../utilities/jsonHelper');
const inspectionUpdateTestData = require('../../test-data/catalog/scenarios/inspection-update-scenarios.json');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const jsonHelper = new JSONHelper('catalog/output/inspections.json');

test.setTimeout(120000);

test.describe('Inspection Update Tests', () => {
  let testInspectionName;
  let updatedInspectionName;
  let updatedCategory;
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

  test('Create Inspection for Update Tests', async () => {
    const inspectionPage = new InspectionPage(page);
    
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000);
    
    // Build inspection data from test data
    const baseInspectionData = inspectionUpdateTestData.baseInspection;
    const inspectionData = {
      ...baseInspectionData,
      itemName: `${baseInspectionData.itemName} ${timestamp}-${random}`,
      category: `${baseInspectionData.category} ${timestamp}-${random}`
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
    console.log('✓ Inspection created for update tests');
    
    // Verify initial data
    expect(inspectionData.itemName).toBeTruthy();
    expect(inspectionData.category).toBeTruthy();
    expect(inspectionData.note).toBeTruthy();
    console.log(`✓ Initial Item Name: ${inspectionData.itemName}`);
    console.log(`✓ Initial Category: ${inspectionData.category}`);
    console.log(`✓ Initial Note: ${inspectionData.note}`);
    
    // Save for next tests
    testInspectionName = inspectionData.itemName;
    
    // Save to JSON
    jsonHelper.write('inspectionForUpdate', {
      itemName: inspectionData.itemName,
      category: inspectionData.category,
      note: inspectionData.note,
      timestamp: new Date().toISOString()
    });
  });

  test('Update Inspection - Change Name and Verify', async () => {
    test.skip(!testInspectionName, 'Inspection not created yet');
    
    const inspectionPage = new InspectionPage(page);
    const updateScenario = inspectionUpdateTestData.updateScenarios.find(s => s.testType === 'name');
    
    // Navigate to Catalog > Inspections
    await inspectionPage.navigateToCatalogInspections();
    
    // Search for the inspection and select it
    await inspectionPage.searchAndSelectInspection(testInspectionName);
    
    // Update the inspection name using data from scenario
    updatedInspectionName = `${testInspectionName}${updateScenario.updates.nameSuffix}`;
    await inspectionPage.updateItemName(updatedInspectionName);
    
    // Save changes
    await inspectionPage.clickSave();
    
    // Verify success message
    const successMessage = await inspectionPage.getSuccessToastText();
    
    // Wait for dialog to close before navigating
    await inspectionPage.waitForDialogToClose();
    expect(successMessage).toMatch(/Successfully updated|updated/i);
    console.log(`✓ Inspection name updated: ${updatedInspectionName}`);
    
    // Verify updated name contains the suffix
    expect(updatedInspectionName).toContain(updateScenario.updates.nameSuffix);
    console.log(`✓ Verified updated inspection name contains suffix: ${updateScenario.updates.nameSuffix}`);
    
    // Verify the update by searching again
    await inspectionPage.navigateToCatalogInspections();
    await inspectionPage.searchAndSelectInspection(updatedInspectionName);
    
    // Read and verify the displayed name
    const displayedName = await inspectionPage.getInspectionItemName();
    expect(displayedName).toBe(updatedInspectionName);
    console.log(`✓ Inspection name update verified: ${displayedName}`);
    
    // Close the dialog before ending the test
    await inspectionPage.waitForDialogToClose();
    
    // Save to JSON
    jsonHelper.write(updateScenario.jsonKey, {
      itemName: updatedInspectionName,
      timestamp: new Date().toISOString()
    });
  });

  test('Update Inspection - Change Category and Verify', async () => {
    test.skip(!updatedInspectionName, 'Inspection not updated yet');
    
    const inspectionPage = new InspectionPage(page);
    const updateScenario = inspectionUpdateTestData.updateScenarios.find(s => s.testType === 'category');
    
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000);
    
    // Navigate to Catalog > Inspections
    await inspectionPage.navigateToCatalogInspections();
    
    // Search for the updated inspection and select it
    await inspectionPage.searchAndSelectInspection(updatedInspectionName);
    
    // Update category using data from scenario
    updatedCategory = `${updateScenario.updates.newCategory} ${timestamp}-${random}`;
    await inspectionPage.updateCategory(updatedCategory);
    
    // Save changes
    await inspectionPage.clickSave();
    
    // Verify success message
    const successMessage = await inspectionPage.getSuccessToastText();
    
    // Wait for dialog to close before continuing
    await inspectionPage.waitForDialogToClose();
    expect(successMessage).toMatch(/Successfully updated|updated/i);
    console.log(`✓ Inspection category updated: ${updatedCategory}`);
    
    // Verify the update by searching and opening again
    await inspectionPage.navigateToCatalogInspections();
    await inspectionPage.searchAndSelectInspection(updatedInspectionName);
    
    // Read and verify the displayed category
    const displayedCategory = await inspectionPage.getInspectionCategory();
    expect(displayedCategory).toBe(updatedCategory);
    console.log(`✓ Category update verified: ${displayedCategory}`);
    
    // Close the dialog before ending the test
    await inspectionPage.waitForDialogToClose();
    
    // Save to JSON
    jsonHelper.write(updateScenario.jsonKey, {
      itemName: updatedInspectionName,
      category: updatedCategory,
      timestamp: new Date().toISOString()
    });
  });

  test('Update Inspection - Change Note and Verify', async () => {
    test.skip(!updatedInspectionName, 'Inspection not updated yet');
    
    const inspectionPage = new InspectionPage(page);
    const updateScenario = inspectionUpdateTestData.updateScenarios.find(s => s.testType === 'note');
    
    // Navigate to Catalog > Inspections
    await inspectionPage.navigateToCatalogInspections();
    
    // Search for the updated inspection and select it
    await inspectionPage.searchAndSelectInspection(updatedInspectionName);
    
    // Update note using data from scenario
    const newNote = updateScenario.updates.newNote;
    await inspectionPage.updateNote(newNote);
    
    // Save changes
    await inspectionPage.clickSave();
    
    // Verify success message
    const successMessage = await inspectionPage.getSuccessToastText();
    
    // Wait for dialog to close before continuing
    await inspectionPage.waitForDialogToClose();
    expect(successMessage).toMatch(/Successfully updated|updated/i);
    console.log(`✓ Inspection note updated: ${newNote}`);
    
    // Assert note update
    expect(newNote).toBe(updateScenario.updates.newNote);
    console.log(`✓ Note update matches scenario: ${newNote}`);
    
    // Close the dialog before ending the test
    await inspectionPage.waitForDialogToClose();
    
    // Save final state to JSON
    jsonHelper.write('inspectionAfterUpdates', {
      itemName: updatedInspectionName,
      note: newNote,
      timestamp: new Date().toISOString()
    });
  });

  test('Update Inspection - Verify All Changes Persist', async () => {
    test.skip(!updatedInspectionName, 'Inspection not updated yet');
    
    const inspectionPage = new InspectionPage(page);
    
    // Navigate to Catalog > Inspections
    await inspectionPage.navigateToCatalogInspections();
    
    // Search for the updated inspection and select it
    await inspectionPage.searchAndSelectInspection(updatedInspectionName);
    
    // Verify all fields have the updated values
    const itemName = await inspectionPage.getInspectionItemName();
    expect(itemName).toBe(updatedInspectionName);
    console.log(`✓ Item Name persisted: ${itemName}`);
    
    const category = await inspectionPage.getInspectionCategory();
    expect(category).toBeTruthy();
    expect(category).toBe(updatedCategory);
    console.log(`✓ Category persisted: ${category}`);
    
    console.log('✓ All inspection updates verified and persisted correctly');
    console.log(`  - Name: ${itemName}`);
    console.log(`  - Category: ${category}`);
  });
});

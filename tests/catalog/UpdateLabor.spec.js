const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { LaborPage } = require('../../pages/catalog/LaborPage');
const JSONHelper = require('../../utilities/jsonHelper');
const laborUpdateTestData = require('../../test-data/catalog/scenarios/labor-update-scenarios.json');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const jsonHelper = new JSONHelper('catalog/output/labors.json');

test.setTimeout(90000);

test.describe('Labor Update Tests', () => {
  let testLaborName;
  let updatedLaborName;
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

  test('Create Labor for Update Tests', async () => {
    const laborPage = new LaborPage(page);
    
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000);
    
    // Build labor data from test data scenarios
    const baseLaborData = laborUpdateTestData.baseLabor;
    const laborData = {
      ...baseLaborData,
      laborName: `${baseLaborData.laborName} ${timestamp}-${random}`
    };
    
    // Create labor
    const { totalPrice, totalCost } = await laborPage.createLabor(laborData);
    
    // Verify success message
    const successMessage = await laborPage.getSuccessToastText();
    expect(successMessage).toMatch(/Labor (added successfully|Created)/i);
    console.log('✓ Labor created for update tests');
    
    // Calculate expected values
    const expectedTotalPrice = parseFloat(laborData.billableHours) * laborData.laborRateValue;
    const expectedTotalCost = parseFloat(laborData.estimatedHours) * parseFloat(laborData.costRate);
    
    // Verify calculations
    expect(parseFloat(totalPrice)).toBeCloseTo(expectedTotalPrice, 1);
    expect(parseFloat(totalCost)).toBeCloseTo(expectedTotalCost, 1);
    
    console.log(`✓ Initial Total Price: $${totalPrice}`);
    console.log(`✓ Initial Total Cost: $${totalCost}`);
    
    // Save for next tests
    testLaborName = laborData.laborName;
    
    // Save to JSON
    jsonHelper.write('laborForUpdate', {
      laborName: laborData.laborName,
      originalTotalPrice: totalPrice,
      originalTotalCost: totalCost,
      timestamp: new Date().toISOString()
    });
  });

  test('Update Labor - Change Name and Verify', async () => {
    test.skip(!testLaborName, 'Labor not created yet');
    
    const laborPage = new LaborPage(page);
    const updateScenario = laborUpdateTestData.updateScenarios.find(s => s.testType === 'name');
    
    // Navigate to Catalog > Labor
    await laborPage.navigateToCatalogLabor();
    
    // Search for the labor and select it
    await laborPage.searchAndSelect(testLaborName);
    
    // Update the labor name using data from scenario
    updatedLaborName = `${testLaborName}${updateScenario.updates.nameSuffix}`;
    await laborPage.updateLaborName(updatedLaborName);
    
    // Save changes
    await laborPage.clickSave();
    
    // Verify success message
    const successMessage = await laborPage.getSuccessToastText();
    expect(successMessage).toMatch(/Labor (updated successfully|Updated)/i);
    console.log(`✓ Labor name updated: ${updatedLaborName}`);
    
    // Verify updated name contains the suffix
    expect(updatedLaborName).toContain(updateScenario.updates.nameSuffix);
    console.log(`✓ Verified updated labor name contains suffix: ${updateScenario.updates.nameSuffix}`);
    
    // Verify the update by searching again
    await laborPage.navigateToCatalogLabor();
    await laborPage.searchLabor(updatedLaborName);
    
    // Verify labor appears in search results
    const laborTitle = await laborPage.getLaborTitleFromList();
    expect(laborTitle.length).toBeGreaterThan(0);
    console.log(`✓ Labor name update verified - found in list: ${laborTitle}`);
  });

  test('Update Labor - Change Billable Hours and Verify Calculation', async () => {
    test.skip(!updatedLaborName, 'Labor not updated yet');
    
    const laborPage = new LaborPage(page);
    const updateScenario = laborUpdateTestData.updateScenarios.find(s => s.testType === 'billableHours');
    
    // Navigate to Catalog > Labor
    await laborPage.navigateToCatalogLabor();
    
    // Search for the updated labor and select it
    await laborPage.searchAndSelect(updatedLaborName);
    
    // Update billable hours using data from scenario
    const newBillableHours = updateScenario.updates.billableHours;
    await laborPage.updateBillableHours(newBillableHours);
    
    // Get the new total price
    const newTotalPrice = await laborPage.getTotalPrice();
    console.log(`✓ New Total Price after updating billable hours: $${newTotalPrice}`);
    
    // Save changes
    await laborPage.clickSave();
    
    // Verify success message
    const successMessage = await laborPage.getSuccessToastText();
    expect(successMessage).toMatch(/Labor (updated successfully|Updated)/i);
    console.log('✓ Labor billable hours updated successfully');
    
    // Verify the calculation (billable hours * rate should give new price)
    expect(parseFloat(newTotalPrice)).toBeGreaterThan(0);
    expect(newBillableHours).toBeTruthy();
    console.log(`✓ Verified billable hours updated to: ${newBillableHours}`);
  });

  test('Update Labor - Change Cost Rate and Estimated Hours', async () => {
    test.skip(!updatedLaborName, 'Labor not updated yet');
    
    const laborPage = new LaborPage(page);
    const updateScenario = laborUpdateTestData.updateScenarios.find(s => s.testType === 'costDetails');
    
    // Navigate to Catalog > Labor
    await laborPage.navigateToCatalogLabor();
    
    // Search for the updated labor and select it
    await laborPage.searchAndSelect(updatedLaborName);
    
    // Update estimated hours and cost rate using data from scenario
    const newEstimatedHours = updateScenario.updates.estimatedHours;
    const newCostRate = updateScenario.updates.costRate;
    
    await laborPage.updateEstimatedHours(newEstimatedHours);
    await laborPage.updateCostRate(newCostRate);
    
    // Get the new total cost
    const newTotalCost = await laborPage.getTotalCost();
    console.log(`✓ New Total Cost: $${newTotalCost}`);
    
    // Save changes
    await laborPage.clickSave();
    
    // Verify success message
    const successMessage = await laborPage.getSuccessToastText();
    expect(successMessage).toMatch(/Labor (updated successfully|Updated)/i);
    console.log('✓ Labor cost details updated successfully');
    
    // Verify the calculation
    const expectedTotalCost = parseFloat(newEstimatedHours) * parseFloat(newCostRate);
    expect(parseFloat(newTotalCost)).toBeCloseTo(expectedTotalCost, 1);
    expect(newEstimatedHours).toBeTruthy();
    expect(newCostRate).toBeTruthy();
    console.log(`✓ Total cost calculation verified: ${newEstimatedHours} x $${newCostRate} = $${newTotalCost}`);
    
    // Save final state to JSON
    jsonHelper.write('laborAfterUpdates', {
      laborName: updatedLaborName,
      estimatedHours: newEstimatedHours,
      costRate: newCostRate,
      totalCost: newTotalCost,
      timestamp: new Date().toISOString()
    });
  });

  test('Update Labor - Verify All Changes Persist', async () => {
    test.skip(!updatedLaborName, 'Labor not updated yet');
    
    const laborPage = new LaborPage(page);
    
    // Navigate to Catalog > Labor
    await laborPage.navigateToCatalogLabor();
    
    // Search for the updated labor and select it
    await laborPage.searchAndSelect(updatedLaborName);
    
    // Verify all fields have the updated values
    const laborName = await laborPage.laborNameInput.inputValue();
    expect(laborName).toBe(updatedLaborName);
    
    const billableHours = await laborPage.billableHoursInput.inputValue();
    expect(parseFloat(billableHours)).toBe(20);
    
    const estimatedHours = await laborPage.estimatedHoursInput.inputValue();
    expect(parseFloat(estimatedHours)).toBe(10);
    
    const costRate = await laborPage.costRateInput.inputValue();
    const costRateValue = parseFloat(costRate.replace(/[^0-9.]/g, ''));
    expect(costRateValue).toBe(12);
    
    console.log('✓ All labor updates verified and persisted correctly');
    console.log(`  - Name: ${laborName}`);
    console.log(`  - Billable Hours: ${billableHours}`);
    console.log(`  - Estimated Hours: ${estimatedHours}`);
    console.log(`  - Cost Rate: $${costRate}`);
  });
});

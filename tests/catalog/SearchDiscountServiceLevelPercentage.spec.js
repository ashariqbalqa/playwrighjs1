const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { DiscountPage } = require('../../pages/catalog/DiscountPage');
const JSONHelper = require('../../utilities/jsonHelper');
const scenariosData = require('../../test-data/catalog/scenarios/discount-service-level-percentage-search-scenarios.json');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const jsonHelper = new JSONHelper('catalog/output/discounts.json');

test.setTimeout(120000);

test.describe('Search Service Level Percentage Discount Tests', () => {
  let activeDiscountName;
  let inactiveDiscountName;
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
      console.log('✓ Login completed - shared across all service level percentage discount search tests');
      hasLoggedIn = true;
    }
  });

  test.afterAll(async () => {
    // Close the shared page
    await page.close();
  });

  test('Create Active Service Level Percentage Discount for Search Tests', async () => {
    const discountPage = new DiscountPage(page);
    
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000);
    const activeScenario = scenariosData.searchScenarios.find(s => s.scenario === 'Search Active Service Level Percentage Discount');
    
    // Build active discount data from test data
    const discountData = {
      ...activeScenario.discountData,
      discountName: `${activeScenario.discountData.discountName} ${timestamp}-${random}`
    };

    console.log('\n=== Creating Active Service Level Percentage Discount for Search ===');
    
    // Navigate to Catalog > Discounts
    await discountPage.navigateToCatalogDiscounts();
    await page.waitForTimeout(2000);
    
    // Create service level percentage discount
    await discountPage.addDiscountButton.waitFor({ state: 'visible', timeout: 10000 });
    await discountPage.addDiscountButton.click();
    await page.waitForTimeout(5000);

    // Click on Service Level Discount option
    const serviceLevelOption = page.locator("//span[contains(text(),'Service Level Discount')]");
    await serviceLevelOption.waitFor({ state: 'visible', timeout: 10000 });
    await serviceLevelOption.click();
    await page.waitForTimeout(2000);

    // Fill discount name
    await discountPage.discountNameInput.waitFor({ state: 'visible', timeout: 15000 });
    await discountPage.discountNameInput.clear();
    await discountPage.discountNameInput.fill(discountData.discountName);
    await page.waitForTimeout(500);
    
    // Select percentage radio button
    await page.getByText('Percentage (%)').click();
    await page.waitForTimeout(3000);
    
    // Fill percentage value
    await discountPage.percentageValueInput.waitFor({ state: 'visible', timeout: 10000 });
    await discountPage.percentageValueInput.clear();
    await discountPage.percentageValueInput.fill(discountData.percentageValue);
    await page.waitForTimeout(500);
    
    // Fill max discount
    await discountPage.maxDiscountInput.waitFor({ state: 'visible', timeout: 10000 });
    await discountPage.maxDiscountInput.clear();
    await discountPage.maxDiscountInput.fill(discountData.maxDiscount);
    await page.waitForTimeout(500);
    
    // Select dates
    await discountPage.startDateField.click();
    await page.waitForTimeout(1000);
    await discountPage.selectTodayDate();
    
    await discountPage.endDateField.click();
    await page.waitForTimeout(1000);
    await discountPage.selectTodayDate();
    
    // Fill description and notes
    if (discountData.description) {
      await discountPage.discountDescriptionInput.fill(discountData.description);
      await page.waitForTimeout(500);
    }
    
    if (discountData.internalNotes) {
      await discountPage.internalNotesInput.fill(discountData.internalNotes);
      await page.waitForTimeout(500);
    }
    
    // Save discount
    await discountPage.saveButton.click();
    await page.waitForTimeout(3000);
    
    // Verify success message
    const successMessage = await discountPage.getSuccessToastText();
    expect(successMessage).toMatch(/Success|Discount created/i);
    console.log('✓ Active service level percentage discount created successfully');
    
    // Save for next tests
    activeDiscountName = discountData.discountName;
    
    // Save to JSON
    jsonHelper.write(activeScenario.jsonKey, {
      discountName: discountData.discountName,
      active: true,
      timestamp: new Date().toISOString()
    });
  });

  test('Create Inactive Service Level Percentage Discount for Search Tests', async () => {
    const discountPage = new DiscountPage(page);
    
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000);
    const inactiveScenario = scenariosData.searchScenarios.find(s => s.scenario === 'Search Inactive Service Level Percentage Discount');
    
    // Build inactive discount data from test data
    const discountData = {
      ...inactiveScenario.discountData,
      discountName: `${inactiveScenario.discountData.discountName} ${timestamp}-${random}`
    };

    console.log('\n=== Creating Inactive Service Level Percentage Discount for Search ===');
    
    // Navigate to Catalog > Discounts
    await discountPage.navigateToCatalogDiscounts();
    await page.waitForTimeout(2000);
    
    // Create service level percentage discount
    await discountPage.addDiscountButton.waitFor({ state: 'visible', timeout: 10000 });
    await discountPage.addDiscountButton.click();
    await page.waitForTimeout(5000);

    // Click on Service Level Discount option
    const serviceLevelOption = page.locator("//span[contains(text(),'Service Level Discount')]");
    await serviceLevelOption.waitFor({ state: 'visible', timeout: 10000 });
    await serviceLevelOption.click();
    await page.waitForTimeout(2000);

    // Fill discount name
    await discountPage.discountNameInput.waitFor({ state: 'visible', timeout: 15000 });
    await discountPage.discountNameInput.clear();
    await discountPage.discountNameInput.fill(discountData.discountName);
    await page.waitForTimeout(500);
    
    // Select percentage radio button
    await page.getByText('Percentage (%)').click();
    await page.waitForTimeout(3000);
    
    // Fill percentage value
    await discountPage.percentageValueInput.waitFor({ state: 'visible', timeout: 10000 });
    await discountPage.percentageValueInput.clear();
    await discountPage.percentageValueInput.fill(discountData.percentageValue);
    await page.waitForTimeout(500);
    
    // Fill max discount
    await discountPage.maxDiscountInput.waitFor({ state: 'visible', timeout: 10000 });
    await discountPage.maxDiscountInput.clear();
    await discountPage.maxDiscountInput.fill(discountData.maxDiscount);
    await page.waitForTimeout(500);
    
    // Select dates
    await discountPage.startDateField.click();
    await page.waitForTimeout(1000);
    await discountPage.selectTodayDate();
    
    await discountPage.endDateField.click();
    await page.waitForTimeout(1000);
    await discountPage.selectTodayDate();
    
    // Fill description and notes
    if (discountData.description) {
      await discountPage.discountDescriptionInput.fill(discountData.description);
      await page.waitForTimeout(500);
    }
    
    if (discountData.internalNotes) {
      await discountPage.internalNotesInput.fill(discountData.internalNotes);
      await page.waitForTimeout(500);
    }
    
    // Set to inactive
    const isCurrentlyActive = await discountPage.activeToggle.isChecked();
    if (isCurrentlyActive) {
      await discountPage.activeToggle.click();
      await page.waitForTimeout(500);
    }
    
    // Save discount
    await discountPage.saveButton.click();
    await page.waitForTimeout(3000);
    
    // Verify success message
    const successMessage = await discountPage.getSuccessToastText();
    expect(successMessage).toMatch(/Success|Discount created/i);
    console.log('✓ Inactive service level percentage discount created successfully');
    
    // Save for next tests
    inactiveDiscountName = discountData.discountName;
    
    // Save to JSON
    jsonHelper.write(inactiveScenario.jsonKey, {
      discountName: discountData.discountName,
      active: false,
      timestamp: new Date().toISOString()
    });
  });

  test('Search Active Service Level Percentage Discount - Should Appear with Active Filter', async () => {
    const discountPage = new DiscountPage(page);

    console.log('\n=== Test: Search Active Service Level Percentage Discount ===');
    
    // Navigate to discounts
    await discountPage.navigateToCatalogDiscounts();
    await page.waitForTimeout(2000);

    // Search for active discount (by default, active filter is ON)
    await discountPage.searchAndSelect(activeDiscountName);
    await page.waitForTimeout(2000);

    // Validate the discount modal opened and name matches
    await discountPage.discountNameInput.waitFor({ state: 'visible', timeout: 10000 });
    const discountName = await discountPage.discountNameInput.inputValue();
    expect(discountName).toBe(activeDiscountName);
    console.log(`✓ Active discount found and opened: ${discountName}`);

    // Verify active toggle is ON
    const activeToggle = await discountPage.activeToggle.isChecked();
    expect(activeToggle).toBe(true);
    console.log(`✓ Active toggle verified: ${activeToggle ? 'Active' : 'Inactive'}`);

    // Close the modal
    await discountPage.cancelButton.click();
    await page.waitForTimeout(1000);
    console.log('✓ Active service level percentage discount appears with active filter ON\n');
  });

  test('Search Inactive Service Level Percentage Discount - Should NOT Appear with Active Filter', async () => {
    const discountPage = new DiscountPage(page);

    console.log('\n=== Test: Search Inactive Service Level Percentage Discount (Active Filter ON) ===');
    
    // Navigate to discounts
    await discountPage.navigateToCatalogDiscounts();
    await page.waitForTimeout(2000);

    // Search for inactive discount (by default, only active discounts are shown)
    await discountPage.searchDiscount(inactiveDiscountName);
    await page.waitForTimeout(2000);

    // Should show "No result match"
    const noResultText = await discountPage.getNoResultText();
    expect(noResultText).toContain('No result match');
    console.log('✓ Inactive discount does NOT appear with active filter ON\n');
  });

  test('Search Inactive Service Level Percentage Discount - Should Appear with Active Filter OFF', async () => {
    const discountPage = new DiscountPage(page);

    console.log('\n=== Test: Search Inactive Service Level Percentage Discount (Active Filter OFF) ===');
    
    // Navigate to discounts
    await discountPage.navigateToCatalogDiscounts();
    await page.waitForTimeout(2000);

    // Remove active filter
    await discountPage.removeActiveFilter();
    console.log('✓ Active filter removed');

    // Search for inactive discount and select it
    await discountPage.searchAndSelect(inactiveDiscountName);
    await page.waitForTimeout(2000);

    // Validate the discount modal opened and name matches
    await discountPage.discountNameInput.waitFor({ state: 'visible', timeout: 10000 });
    const discountName = await discountPage.discountNameInput.inputValue();
    expect(discountName).toBe(inactiveDiscountName);
    console.log(`✓ Inactive discount found and opened: ${discountName}`);

    // Verify active toggle is OFF
    const activeToggle = await discountPage.activeToggle.isChecked();
    expect(activeToggle).toBe(false);
    console.log(`✓ Active toggle verified: ${activeToggle ? 'Active' : 'Inactive'}`);

    // Close the modal
    await discountPage.cancelButton.click();
    await page.waitForTimeout(1000);
    console.log('✓ Inactive service level percentage discount appears with active filter OFF\n');
  });

  test('Search Non-Existent Service Level Percentage Discount - Should Show No Results', async () => {
    const discountPage = new DiscountPage(page);
    
    const nonExistentScenario = scenariosData.searchScenarios.find(s => s.scenario === 'Search Non-Existent Service Level Discount');

    console.log('\n=== Test: Search Non-Existent Service Level Percentage Discount ===');
    
    // Navigate to discounts
    await discountPage.navigateToCatalogDiscounts();
    await page.waitForTimeout(2000);

    // Search for a discount that definitely doesn't exist
    const nonExistentDiscountName = `${nonExistentScenario.searchTerm} ${Date.now()}`;
    await discountPage.searchDiscount(nonExistentDiscountName);
    await page.waitForTimeout(2000);

    // Should show "No result match"
    const noResultText = await discountPage.getNoResultText();
    expect(noResultText).toContain('No result match');
    console.log('✓ Confirmed discount does not exist - No results shown');
    console.log('✓ Non-existent service level percentage discount search handled correctly\n');
  });

  test('Search Service Level Percentage Discount by Partial Name', async () => {
    const discountPage = new DiscountPage(page);
    
    const partialSearchScenario = scenariosData.searchScenarios.find(s => s.scenario === 'Search Service Level Discount by Partial Name');

    console.log('\n=== Test: Search Service Level Percentage Discount by Partial Name ===');
    
    // Navigate to discounts
    await discountPage.navigateToCatalogDiscounts();
    await page.waitForTimeout(2000);

    // Search using partial name
    await discountPage.searchDiscount(partialSearchScenario.searchTerm);
    await page.waitForTimeout(2000);

    // Verify at least one matching result appears
    const resultsTable = page.locator("//table//tbody//tr");
    const rowCount = await resultsTable.count();
    
    expect(rowCount).toBeGreaterThan(0);
    console.log(`✓ Found ${rowCount} matching discount(s)`);
    console.log('✓ Partial name search returns matching service level percentage discounts\n');
  });
});

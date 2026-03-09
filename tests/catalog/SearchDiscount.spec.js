const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { DiscountPage } = require('../../pages/catalog/DiscountPage');
const JSONHelper = require('../../utilities/jsonHelper');
const discountSearchTestData = require('../../test-data/catalog/scenarios/discount-search-scenarios.json');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const jsonHelper = new JSONHelper('catalog/output/discounts.json');

test.setTimeout(90000);

test.describe('Discount Search and Filter Tests', () => {
  let inactiveDiscountName;
  let activeDiscountName;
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
    
    // Try to get existing discount from JSON output
    try {
      const discounts = jsonHelper.readAll();
      const inactiveDiscount = Object.values(discounts).find(discount => discount.active === false);
      if (inactiveDiscount) {
        inactiveDiscountName = inactiveDiscount.discountName;
      }
    } catch (error) {
      console.log('No existing inactive discount found in JSON');
    }
  });

  test.afterAll(async () => {
    // Close the shared page
    await page.close();
  });

  test('Create Inactive Discount for Search Tests', async () => {
    const discountPage = new DiscountPage(page);
    
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000);
    const inactiveScenario = discountSearchTestData.searchScenarios.find(s => s.scenario === 'Inactive Discount Search');
    
    // Build inactive discount data from test data
    const discountData = {
      ...inactiveScenario.discountData,
      discountName: `${inactiveScenario.discountData.discountName} ${timestamp}-${random}`
    };
    
    // Create discount
    await discountPage.createPercentageDiscount(discountData);
    
    // Verify success message
    const successMessage = await discountPage.getSuccessToastText();
    expect(successMessage).toMatch(/Discount (created|added successfully)/i);
    console.log('✓ Inactive discount created successfully');
    
    // Save for next tests
    inactiveDiscountName = discountData.discountName;
    
    // Save to JSON
    jsonHelper.write(inactiveScenario.jsonKey, {
      discountName: discountData.discountName,
      active: false,
      timestamp: new Date().toISOString()
    });
  });

  test('Search Inactive Discount - Should Show No Results with Active Filter', async () => {
    test.skip(!inactiveDiscountName, 'Inactive discount not created yet');
    
    const discountPage = new DiscountPage(page);
    
    // Navigate to Catalog > Discounts
    await discountPage.navigateToCatalogDiscounts();
    
    // Search for the inactive discount (by default, only active discounts are shown)
    await discountPage.searchDiscount(inactiveDiscountName);
    
    // Should show "No result match"
    const noResultText = await discountPage.getNoResultText();
    expect(noResultText).toContain('No result match');
    console.log('✓ No results shown for inactive discount with active filter');
  });

  test('Search Inactive Discount - Should Show Results After Unchecking Active Filter', async () => {
    test.skip(!inactiveDiscountName, 'Inactive discount not created yet');
    
    const discountPage = new DiscountPage(page);
    
    // Navigate to Catalog > Discounts
    await discountPage.navigateToCatalogDiscounts();
    
    // Remove active filter by clicking X button
    await discountPage.removeActiveFilter();
    
    // Search for the inactive discount and select it
    await discountPage.searchAndSelect(inactiveDiscountName);
    await page.waitForTimeout(2000);
    
    // Validate the discount modal opened and name matches
    await discountPage.discountNameInput.waitFor({ state: 'visible', timeout: 10000 });
    const discountName = await discountPage.discountNameInput.inputValue();
    expect(discountName).toBe(inactiveDiscountName);
    console.log(`✓ Inactive discount found and opened: ${discountName}`);
    
    // Verify active toggle is OFF for inactive discount
    const activeToggle = await discountPage.activeToggle.isChecked();
    expect(activeToggle).toBe(false);
    console.log(`✓ Active toggle verified: ${activeToggle ? 'Active' : 'Inactive'}`);
    
    // Close the modal
    await discountPage.cancelButton.click();
    await page.waitForTimeout(1000);
  });

  test('Verify Discount Does Not Exist - Search Non-Existent Discount', async () => {
    const discountPage = new DiscountPage(page);
    const nonExistentScenario = discountSearchTestData.searchScenarios.find(s => s.scenario === 'Non-Existent Discount');
    
    // Navigate to Catalog > Discounts
    await discountPage.navigateToCatalogDiscounts();
    
    // Search for a discount that definitely doesn't exist
    const nonExistentDiscountName = `${nonExistentScenario.searchTerm} ${Date.now()}`;
    await discountPage.searchDiscount(nonExistentDiscountName);
    
    // Should show "No result match"
    const noResultText = await discountPage.getNoResultText();
    expect(noResultText).toContain('No result match');
    console.log('✓ Confirmed discount does not exist - No results shown');
  });

  test('Search Active Discount - Should Show Results by Default', async () => {
    const discountPage = new DiscountPage(page);
    
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000);
    const activeScenario = discountSearchTestData.searchScenarios.find(s => s.scenario === 'Active Discount Search');
    
    // Build active discount data from test data
    const discountData = {
      ...activeScenario.discountData,
      discountName: `${activeScenario.discountData.discountName} ${timestamp}-${random}`
    };
    
    // Create discount
    await discountPage.createPercentageDiscount(discountData);
    
    console.log('✓ Active discount created successfully');
    
    // Save for next tests
    activeDiscountName = discountData.discountName;
    
    // Navigate back to discounts page
    await discountPage.navigateToCatalogDiscounts();
    
    // Search for the active discount and select it
    await discountPage.searchAndSelect(activeDiscountName);
    await page.waitForTimeout(2000);
    
    // Validate the discount modal opened and name matches
    await discountPage.discountNameInput.waitFor({ state: 'visible', timeout: 10000 });
    const discountName = await discountPage.discountNameInput.inputValue();
    expect(discountName).toBe(activeDiscountName);
    console.log(`✓ Active discount found and opened by default: ${discountName}`);
    
    // Verify active toggle is ON for active discount
    const activeToggle = await discountPage.activeToggle.isChecked();
    expect(activeToggle).toBe(true);
    console.log(`✓ Active toggle verified: ${activeToggle ? 'Active' : 'Inactive'}`);
    
    // Close the modal
    await discountPage.cancelButton.click();
    await page.waitForTimeout(1000);
    
    // Save to JSON
    jsonHelper.write(activeScenario.jsonKey, {
      discountName: discountData.discountName,
      active: true,
      timestamp: new Date().toISOString()
    });
  });
});

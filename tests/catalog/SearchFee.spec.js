const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { FeePage } = require('../../pages/catalog/FeePage');
const JSONHelper = require('../../utilities/jsonHelper');
const feeSearchTestData = require('../../test-data/catalog/scenarios/fee-search-scenarios.json');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const jsonHelper = new JSONHelper('catalog/output/fees.json');

test.setTimeout(90000);

test.describe('Fee Search and Filter Tests', () => {
  let inactiveFeeName;
  let activeFeeName;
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
    
    // Try to get existing fee from JSON output
    try {
      const fees = jsonHelper.readAll();
      const inactiveFee = Object.values(fees).find(fee => fee.active === false);
      if (inactiveFee) {
        inactiveFeeName = inactiveFee.feeName;
      }
    } catch (error) {
      console.log('No existing inactive fee found in JSON');
    }
  });

  test.afterAll(async () => {
    // Close the shared page
    await page.close();
  });

  test('Create Inactive Fee for Search Tests', async () => {
    const feePage = new FeePage(page);
    
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000);
    const inactiveScenario = feeSearchTestData.searchScenarios.find(s => s.scenario === 'Inactive Fee Search');
    
    // Build inactive fee data from test data
    const feeData = {
      ...inactiveScenario.feeData,
      feeName: `${inactiveScenario.feeData.feeName} ${timestamp}-${random}`
    };
    
    console.log(`Creating inactive fee: ${feeData.feeName}`);
    
    // Create fee
    await feePage.createFee(feeData);
    
    // Verify success message
    const successMessage = await feePage.getSuccessToastText();
    expect(successMessage).toMatch(/Fees? (created|saved|added)/i);
    console.log('✓ Inactive fee created successfully');
    
    // Save for next tests
    inactiveFeeName = feeData.feeName;
    
    // Save to JSON
    jsonHelper.write(inactiveScenario.jsonKey, {
      feeName: feeData.feeName,
      active: false,
      timestamp: new Date().toISOString()
    });
  });

  test('Search Inactive Fee - Should Show No Results with Active Filter', async () => {
    test.skip(!inactiveFeeName, 'Inactive fee not created yet');
    
    const feePage = new FeePage(page);
    
    // Navigate to Catalog > Fees
    await feePage.navigateToCatalogFees();
    
    // Search for the inactive fee (by default, only active fees are shown)
    await feePage.searchFee(inactiveFeeName);
    
    // Should show "No result match"
    const noResultText = await feePage.getNoResultText();
    expect(noResultText).toContain('No result match');
    console.log('✓ No results shown for inactive fee with active filter');
  });

  test('Search Inactive Fee - Should Show Results After Unchecking Active Filter', async () => {
    test.skip(!inactiveFeeName, 'Inactive fee not created yet');
    
    const feePage = new FeePage(page);
    
    // Navigate to Catalog > Fees
    await feePage.navigateToCatalogFees();
    
    // Remove active filter by clicking X button
    await feePage.removeActiveFilter();
    
    // Search for the inactive fee
    await feePage.searchFee(inactiveFeeName);
    
    // Should show the fee in search results
    const feeTitle = await feePage.getFirstSearchResultTitle();
    expect(feeTitle.length).toBeGreaterThan(0);
    console.log(`✓ Inactive fee found: ${feeTitle.trim()}`);
  });

  test('Verify Fee Does Not Exist - Search Non-Existent Fee', async () => {
    const feePage = new FeePage(page);
    const nonExistentScenario = feeSearchTestData.searchScenarios.find(s => s.scenario === 'Non-Existent Fee');
    
    // Navigate to Catalog > Fees
    await feePage.navigateToCatalogFees();
    
    // Search for a fee that definitely doesn't exist
    const nonExistentFeeName = `${nonExistentScenario.searchTerm} ${Date.now()}`;
    await feePage.searchFee(nonExistentFeeName);
    
    // Should show "No result match"
    const noResultText = await feePage.getNoResultText();
    expect(noResultText).toContain('No result match');
    console.log('✓ Confirmed fee does not exist - No results shown');
  });

  test('Search Active Fee - Should Show Results by Default', async () => {
    const feePage = new FeePage(page);
    
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000);
    const activeScenario = feeSearchTestData.searchScenarios.find(s => s.scenario === 'Active Fee Search');
    
    // Build active fee data from test data
    const feeData = {
      ...activeScenario.feeData,
      feeName: `${activeScenario.feeData.feeName} ${timestamp}-${random}`
    };
    
    console.log(`Creating active fee: ${feeData.feeName}`);
    
    // Create active fee
    await feePage.createFee(feeData);
    
    // Verify success
    const successMessage = await feePage.getSuccessToastText();
    expect(successMessage).toMatch(/Fees? (created|saved|added)/i);
    
    // Navigate back to fee list
    await feePage.navigateToCatalogFees();
    
    // Search for the newly created active fee
    await feePage.searchFee(feeData.feeName);
    
    // Should show the fee in search results (active filter is on by default)
    const feeTitle = await feePage.getFirstSearchResultTitle();
    expect(feeTitle.length).toBeGreaterThan(0);
    console.log(`✓ Active fee found by default: ${feeTitle}`);
    
    // Save for potential future tests
    activeFeeName = feeData.feeName;
    
    // Save to JSON
    jsonHelper.write(activeScenario.jsonKey, {
      feeName: feeData.feeName,
      active: true,
      timestamp: new Date().toISOString()
    });
  });
});

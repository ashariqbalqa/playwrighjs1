const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { TirePage } = require('../../pages/catalog/TirePage');
const JSONHelper = require('../../utilities/jsonHelper');
const tireSearchTestData = require('../../test-data/catalog/scenarios/tire-search-scenarios.json');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const jsonHelper = new JSONHelper('catalog/output/tires.json');

test.setTimeout(90000);

test.describe('Tire Search and Filter Tests', () => {
  let inactiveTirePartNumber;
  let activeTirePartNumber;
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
      console.log('✓ Login completed - shared across all tire search tests');
      hasLoggedIn = true;
    }
    
    // Try to get existing tires from JSON output
    try {
      const tires = jsonHelper.readAll();
      
      // Get inactive tire
      if (tires.inactiveTireSearch && tires.inactiveTireSearch.partNumber) {
        inactiveTirePartNumber = tires.inactiveTireSearch.partNumber;
        console.log(`✓ Loaded inactive tire: ${inactiveTirePartNumber}`);
      }
      
      // Get active tire
      if (tires.activeTireSearch && tires.activeTireSearch.partNumber) {
        activeTirePartNumber = tires.activeTireSearch.partNumber;
        console.log(`✓ Loaded active tire: ${activeTirePartNumber}`);
      }
    } catch (error) {
      console.log('No existing tires found in JSON');
    }
  });

  test.afterAll(async () => {
    // Close the shared page
    await page.close();
  });

  test('Create Inactive Tire for Search Tests', async () => {
    const tirePage = new TirePage(page);
    
    const timestamp = Date.now();
    const inactiveScenario = tireSearchTestData.searchScenarios.find(s => s.scenario === 'Inactive Tire Search');
    
    // Build inactive tire data from test data
    const tireData = {
      ...inactiveScenario.tireData,
      partNumber: `${timestamp}`,
      model: `${inactiveScenario.tireData.model} ${timestamp}`
    };
    
    // Create tire
    await tirePage.createTire(tireData);
    
    // Verify success message
    const successMessage = await tirePage.getSuccessToastText();
    expect(successMessage).toContain('Tire created');
    console.log('✓ Inactive tire created successfully');
    
    // Save for next tests
    inactiveTirePartNumber = tireData.partNumber;
    
    // Save to JSON
    jsonHelper.write(inactiveScenario.jsonKey, {
      model: tireData.model,
      partNumber: tireData.partNumber,
      size: `${tireData.width}/${tireData.aspectRatio}R${tireData.rimDiameter}`,
      active: false,
      timestamp: new Date().toISOString()
    });
  });

  test('Search Inactive Tire - Should Show No Results with Active Filter', async () => {
    test.skip(!inactiveTirePartNumber, 'Inactive tire not created yet');
    
    const tirePage = new TirePage(page);
    
    // Navigate to Catalog > Tires
    await tirePage.navigateToCatalogTires();
    
    // Search for the inactive tire (by default, only active tires are shown)
    await tirePage.searchTire(inactiveTirePartNumber);
    
    // Should show "No tire match your search"
    const noResultText = await tirePage.getNoResultText();
    expect(noResultText).toContain('No tire match your search');
    console.log('✓ No results shown for inactive tire with active filter');
  });

  test('Search Inactive Tire - Should Show Results After Unchecking Active Filter', async () => {
    test.skip(!inactiveTirePartNumber, 'Inactive tire not created yet');
    
    const tirePage = new TirePage(page);
    
    // Navigate to Catalog > Tires
    await tirePage.navigateToCatalogTires();
    
    // Uncheck active filter (clicks directly on the filter)
    await tirePage.toggleActiveFilter();
    
    // Wait for filter to apply
    await page.waitForTimeout(2000);
    
    // Search for the inactive tire
    await tirePage.searchTire(inactiveTirePartNumber);
    
    // Wait for search results
    await page.waitForTimeout(2000);
    
    // Should show the tire in results
    const tireTitle = await tirePage.getTireTitleFromList();
    expect(tireTitle.length).toBeGreaterThan(0);
    console.log(`✓ Inactive tire found: ${tireTitle.trim()}`);
  });

  test('Verify Tire Does Not Exist - Search Non-Existent Tire', async () => {
    const tirePage = new TirePage(page);
    const nonExistentScenario = tireSearchTestData.searchScenarios.find(s => s.scenario === 'Non-Existent Tire');
    
    // Navigate to Catalog > Tires
    await tirePage.navigateToCatalogTires();
    
    // Search for a tire that definitely doesn't exist
    const nonExistentTireName = `${nonExistentScenario.searchTerm} ${Date.now()}`;
    await tirePage.searchTire(nonExistentTireName);
    
    // Should show "No tire match your search"
    const noResultText = await tirePage.getNoResultText();
    expect(noResultText).toContain('No tire match your search');
    console.log('✓ Confirmed tire does not exist - No results shown');
  });

  test('Search Active Tire - Should Show Results by Default', async () => {
    const tirePage = new TirePage(page);
    
    const timestamp = Date.now();
    const activeScenario = tireSearchTestData.searchScenarios.find(s => s.scenario === 'Active Tire Search');
    
    // Build active tire data from test data
    const tireData = {
      ...activeScenario.tireData,
      partNumber: `${timestamp}`,
      model: `${activeScenario.tireData.model} ${timestamp}`
    };
    
    // Create active tire
    await tirePage.createTire(tireData);
    
    // Verify success
    const successMessage = await tirePage.getSuccessToastText();
    expect(successMessage).toContain('Tire created');
    
    // Navigate back to tires list
    await tirePage.navigateToCatalogTires();
    
    // Search for the newly created active tire by part number
    await tirePage.searchTire(tireData.partNumber);
    
    // Should show the tire in results (active filter is on by default)
    const tireTitle = await tirePage.getTireTitleFromList();
    expect(tireTitle.length).toBeGreaterThan(0);
    console.log(`✓ Active tire found by default: ${tireTitle}`);
    
    // Save for potential future tests
    activeTirePartNumber = tireData.partNumber;
    
    // Save to JSON
    jsonHelper.write(activeScenario.jsonKey, {
      model: tireData.model,
      partNumber: tireData.partNumber,
      size: `${tireData.width}/${tireData.aspectRatio}R${tireData.rimDiameter}`,
      active: true,
      timestamp: new Date().toISOString()
    });
  });
});

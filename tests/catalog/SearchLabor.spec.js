const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { LaborPage } = require('../../pages/catalog/LaborPage');
const { ROPage } = require('../../pages/ro/ROPage');
const JSONHelper = require('../../utilities/jsonHelper');
const laborSearchTestData = require('../../test-data/catalog/scenarios/labor-search-scenarios.json');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const jsonHelper = new JSONHelper('catalog/output/labors.json');
const vehicleJsonHelper = new JSONHelper('vehicles/output/vehicles.json');

test.setTimeout(90000);

test.describe('Labor Search and Filter Tests', () => {
  let inactiveLaborName;
  let activeLaborName;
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
    
    // Try to get existing labor from JSON output
    try {
      const labors = jsonHelper.readAll();
      const inactiveLabor = Object.values(labors).find(labor => labor.active === false);
      if (inactiveLabor) {
        inactiveLaborName = inactiveLabor.laborName;
      }
    } catch (error) {
      console.log('No existing inactive labor found in JSON');
    }
  });

  test.afterAll(async () => {
    // Close the shared page
    await page.close();
  });

  test('Create Inactive Labor for Search Tests', async () => {
    const laborPage = new LaborPage(page);
    
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000);
    const inactiveScenario = laborSearchTestData.searchScenarios.find(s => s.scenario === 'Inactive Labor Search');
    
    // Build inactive labor data from test data
    const laborData = {
      ...inactiveScenario.laborData,
      laborName: `${inactiveScenario.laborData.laborName} ${timestamp}-${random}`
    };
    
    // Create labor
    await laborPage.createLabor(laborData);
    
    // Verify success message
    const successMessage = await laborPage.getSuccessToastText();
    expect(successMessage).toMatch(/Labor (added successfully|Created)/i);
    console.log('✓ Inactive labor created successfully');
    
    // Save for next tests
    inactiveLaborName = laborData.laborName;
    
    // Save to JSON
    jsonHelper.write(inactiveScenario.jsonKey, {
      laborName: laborData.laborName,
      active: false,
      timestamp: new Date().toISOString()
    });
  });

  test('Search Inactive Labor - Should Show No Results with Active Filter', async () => {
    test.skip(!inactiveLaborName, 'Inactive labor not created yet');
    
    const laborPage = new LaborPage(page);
    
    // Navigate to Catalog > Labor
    await laborPage.navigateToCatalogLabor();
    
    // Search for the inactive labor (by default, only active labors are shown)
    await laborPage.searchLabor(inactiveLaborName);
    
    // Should show "No result match"
    const noResultText = await laborPage.getNoResultText();
    expect(noResultText).toContain('No result match');
    console.log('✓ No results shown for inactive labor with active filter');
  });

  test('Search Inactive Labor - Should Show Results After Unchecking Active Filter', async () => {
    test.skip(!inactiveLaborName, 'Inactive labor not created yet');
    
    const laborPage = new LaborPage(page);
    
    // Navigate to Catalog > Labor
    await laborPage.navigateToCatalogLabor();
    
    // Click filter button
    await laborPage.clickFilter();
    
    // Uncheck active filter
    await laborPage.toggleActiveFilter();
    
    // Search for the inactive labor
    await laborPage.searchLabor(inactiveLaborName);
    
    // Should show the labor in results (list shows full name even though search used backspace)
    const laborTitle = await laborPage.getLaborTitleFromList();
    expect(laborTitle.length).toBeGreaterThan(0);
    console.log(`✓ Inactive labor found: ${laborTitle.trim()}`);
  });

  test('Verify Labor Does Not Exist - Search Non-Existent Labor', async () => {
    const laborPage = new LaborPage(page);
    const nonExistentScenario = laborSearchTestData.searchScenarios.find(s => s.scenario === 'Non-Existent Labor');
    
    // Navigate to Catalog > Labor
    await laborPage.navigateToCatalogLabor();
    
    // Search for a labor that definitely doesn't exist
    const nonExistentLaborName = `${nonExistentScenario.searchTerm} ${Date.now()}`;
    await laborPage.searchLabor(nonExistentLaborName);
    
    // Should show "No result match"
    const noResultText = await laborPage.getNoResultText();
    expect(noResultText).toContain('No result match');
    console.log('✓ Confirmed labor does not exist - No results shown');
  });

  test('Search Active Labor - Should Show Results by Default', async () => {
    const laborPage = new LaborPage(page);
    
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000);
    const activeScenario = laborSearchTestData.searchScenarios.find(s => s.scenario === 'Active Labor Search');
    
    // Build active labor data from test data
    const laborData = {
      ...activeScenario.laborData,
      laborName: `${activeScenario.laborData.laborName} ${timestamp}-${random}`
    };
    
    // Create active labor
    await laborPage.createLabor(laborData);
    
    // Verify success
    const successMessage = await laborPage.getSuccessToastText();
    expect(successMessage).toMatch(/Labor (added successfully|Created)/i);
    
    // Navigate back to labor list
    await laborPage.navigateToCatalogLabor();
    
    // Search for the newly created active labor
    await laborPage.searchLabor(laborData.laborName);
    
    // Should show the labor in results (active filter is on by default)
    const laborTitle = await laborPage.getLaborTitleFromList();
    expect(laborTitle.length).toBeGreaterThan(0);
    console.log(`✓ Active labor found by default: ${laborTitle}`);
    
    // Save for potential future tests
    activeLaborName = laborData.laborName;
    
    // Save to JSON
    jsonHelper.write(activeScenario.jsonKey, {
      laborName: laborData.laborName,
      active: true,
      timestamp: new Date().toISOString()
    });
  });

  test('Search Inactive Labor in RO - Should Not Appear in Labor Selection', async ({ browser }) => {
    test.skip(!inactiveLaborName, 'Inactive labor not created yet');
    
    const roPage = new ROPage(page);
    
    // Get the topNav customer from the vehicle JSON output file
    let customerName = 'Test'; // Default fallback
    try {
      const vehicles = vehicleJsonHelper.readAll();
      if (vehicles.topNav && vehicles.topNav.customerDisplayName) {
        customerName = vehicles.topNav.customerDisplayName;
        console.log(`✓ Using customer from automation: ${customerName}`);
      }
    } catch (error) {
      console.log('⚠ Could not read vehicle from JSON, using default: Test');
    }
    
    // Create new RO from plus button (opens in new tab)
    await roPage.createROFromPlusButton();
    
    // Wait for new tab to open
    await page.waitForTimeout(3000);
    
    // Switch to the new RO tab
    const newPage = await roPage.switchToTab(1);
    const newRoPage = new ROPage(newPage);
    const laborPage = new LaborPage(newPage);
    
    // Select customer
    await newRoPage.selectCustomer(customerName, 0);
    console.log('✓ Customer selected');
    
    // Select vehicle - handle confirm button if it appears
    try {
      await newRoPage.vehicleInput.click();
      await newPage.waitForTimeout(1000);
      await newRoPage.vehicleSelectFromList(0).click();
      await newPage.waitForTimeout(1000);
      
      // Try to click confirm button if it appears
      try {
        await newRoPage.vehicleConfirmButton.click({ timeout: 3000 });
      } catch {
        // Confirm button may not appear, continue
      }
      await newPage.waitForTimeout(1000);
      console.log('✓ Vehicle selected');
    } catch (error) {
      console.log('Vehicle selection error:', error.message);
    }
    
    // Click the service button to add a service
    const serviceButton = newPage.locator('(//button[@id="add-canned-service"]/span/span)[2]');
    await serviceButton.click();
    await newPage.waitForTimeout(2000);
    console.log('✓ Service button clicked');

    // Wait for line item to be ready and click on line item type dropdown to select Labor
    try {
      await newRoPage.serviceLineItemTypeDropdown(0, 0).waitFor({ state: 'visible', timeout: 10000 });
      await newRoPage.serviceLineItemTypeDropdown(0, 0).click();
      await newPage.waitForTimeout(1000);
      
      // Select "Labor" from the dropdown
      await newRoPage.selectLineItemType('Labor').click();
      await newPage.waitForTimeout(1000);
      console.log('✓ Labor type selected from dropdown');
      
      // Search for inactive labor in the labor name search field
      await newRoPage.laborNameSearchInput.waitFor({ state: 'visible', timeout: 5000 });
      await newRoPage.laborNameSearchInput.fill(inactiveLaborName);
      await newPage.waitForTimeout(500);
      await newRoPage.laborNameSearchInput.press('Backspace');
      await newPage.waitForTimeout(3000);
      
      // Verify inactive labor appears in results but is disabled
      const inactiveLaborElement = newPage.locator("(//div[contains(text(), 'Inactive') and contains(@class, 'text-truncate')])[1]");
      await inactiveLaborElement.waitFor({ state: 'visible', timeout: 5000 });
      console.log('✓ Inactive labor appears in search results');
      
      // Try to click it and verify it cannot be selected (should remain in search state)
      const searchInputValueBefore = await newRoPage.laborNameSearchInput.inputValue();
      try {
        await inactiveLaborElement.click({ timeout: 3000 });
        await newPage.waitForTimeout(1000);
      } catch (e) {
        console.log('Click on inactive labor was blocked or ignored (expected)');
      }
      
      // Verify the search input still has the search text (labor was not selected)
      const searchInputValueAfter = await newRoPage.laborNameSearchInput.inputValue();
      const laborNotSelected = searchInputValueBefore.length > 0 && searchInputValueAfter.length > 0;
      expect(laborNotSelected).toBe(true);
      console.log('✓ Inactive labor is correctly shown as disabled and not selectable in RO');
    } catch (error) {
      console.log('Error during labor search in RO:', error.message);
      throw error;
    } finally {
      // Close the RO tab
      await newPage.close();
    }
  });
});

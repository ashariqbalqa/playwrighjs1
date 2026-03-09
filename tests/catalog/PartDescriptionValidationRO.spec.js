const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { PartPage } = require('../../pages/catalog/PartPage');
const { CustomerPage } = require('../../pages/customers/CustomerPage');
const { ROPage } = require('../../pages/ro/ROPage');
const JSONHelper = require('../../utilities/jsonHelper');
const partDescriptionROTestData = require('../../test-data/catalog/scenarios/part-description-ro-scenarios.json');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const jsonHelper = new JSONHelper('catalog/output/parts.json');
const vehicleJsonHelper = new JSONHelper('vehicles/output/vehicles.json');

test.setTimeout(120000);

test.describe('Part Description Validation in RO Tests', () => {
  let page;
  let context;
  let hasLoggedIn = false;

  test.beforeAll(async ({ browser }) => {
    // Create a context that will be shared
    context = await browser.newContext();
    page = await context.newPage();
    
    const loginPage = new LoginPage(page);
    
    // Login once for all tests
    await loginPage.goto();
    await loginPage.login(process.env.EMAIL, process.env.PASSWORD);
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(3000);
    
    if (!hasLoggedIn) {
      console.log('✓ Login completed - shared across all tests');
      hasLoggedIn = true;
    }
  });

  test.afterAll(async () => {
    await page.close();
    await context.close();
  });
  
  test('Verify Part Description Shows in RO', async () => {
    const partPage = new PartPage(page);
    const roPage = new ROPage(page);
    const scenario = partDescriptionROTestData.scenarios.find(s => s.testType === 'partDescriptionRO');
    
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000);
    
    console.log('\n=== Step 1: Create Part with Description ===');
    
    // Build part data from scenario
    const partData = {
      ...scenario.partData,
      partName: `${scenario.partData.partName} ${timestamp}`,
      partNumber: `${scenario.partData.partNumber}-${timestamp}`,
      supplier: `Supplier-DescRO-${timestamp}-${random}`
    };
    // Navigate to parts and create part
    await partPage.navigateToCatalogParts();
    await partPage.clickAddPartButton();
    
    // Fill part details
    await partPage.fillPartDetails(partData);
    
    console.log(`✓ Part Name: ${partData.partName}`);
    console.log(`✓ Description: ${partData.description}`);
    
    // Save part
    await partPage.clickSave();
    await page.waitForTimeout(2000);
    
    // Verify success message
    const successMessage = await partPage.getSuccessToastText();
    expect(successMessage).toMatch(/Part (created|saved)/i);
    console.log('✓ Part created successfully');
    
    console.log('\n=== Step 2: Create RO and Add Part ===');
    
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
    
    // Wait for line item to be ready and click on line item type dropdown to select Part
    try {
      await newRoPage.serviceLineItemTypeDropdown(0, 0).waitFor({ state: 'visible', timeout: 10000 });
      await newRoPage.serviceLineItemTypeDropdown(0, 0).click();
      await newPage.waitForTimeout(1000);
      
      // Select "Part" type
      await newRoPage.selectLineItemType('Part').click();
      await newPage.waitForTimeout(1500);
    } catch (error) {
      console.log('Error selecting line item type:', error.message);
    }
    
    // Search for the part
    await newRoPage.partNameSearchInput.fill(partData.partName);
    await newPage.waitForTimeout(1500);
    
    // Remove last letter with backspace to trigger dropdown
    await newRoPage.partNameSearchInput.press('Backspace');
    await newPage.waitForTimeout(2000);
    
    // Select part from dropdown using correct locator
    const partItem = newPage.locator("//ul[@id='ac-estimate-service-item-name-list-0-0']//li[@id='item-0']").first();
    await partItem.click();
    await newPage.waitForTimeout(2000);
    console.log('✓ Part added to RO');
    
    console.log('\n=== Step 3: Verify Part Description in RO ===');
    // Get the description value from RO
    const roDescription = await newRoPage.serviceItemDescriptionInput(0).inputValue();
    
    console.log(`Expected Description: ${partData.description}`);
    console.log(`Actual Description: ${roDescription}`);
    
    // Verify the description matches
    expect(roDescription).toBe(partData.description);
    console.log('✓ Part description correctly displayed in RO');
    
    // Save to JSON
    jsonHelper.write(scenario.jsonKey, {
      partName: partData.partName,
      partNumber: partData.partNumber,
      description: partData.description,
      roDescription: roDescription,
      descriptionMatches: roDescription === partData.description,
      timestamp: new Date().toISOString()
    });
    
    // Close RO tab
    await newPage.close();
  });
});

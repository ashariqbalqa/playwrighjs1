const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { PartPage } = require('../../pages/catalog/PartPage');
const { ROPage } = require('../../pages/ro/ROPage');
const JSONHelper = require('../../utilities/jsonHelper');
const scenariosData = require('../../test-data/catalog/scenarios/part-ro-level-update-scenarios.json');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const partsJsonHelper = new JSONHelper('catalog/output/parts.json');
const vehicleJsonHelper = new JSONHelper('vehicles/output/vehicles.json');
const scenarios = scenariosData.scenarios;

test.setTimeout(120000);

test.describe('Part RO Level Data Update Tests', () => {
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
      console.log('✓ Login completed - shared across all tests');
      hasLoggedIn = true;
    }
  });

  test.afterAll(async () => {
    // Close the shared page
    await page.close();
  });

  for (const scenario of scenarios) {
    test(`Verify RO Level Price and Quantity Updates for Part`, async () => {
      const partPage = new PartPage(page);
      const roPage = new ROPage(page);
      
      const timestamp = Date.now();
      const random = Math.floor(Math.random() * 10000);

      console.log('\n=== Step 1: Create Part ===');

      // Build part data from scenario
      const partData = {
        ...scenario.partData,
        partName: `${scenario.partData.partName} ${timestamp}`,
        partNumber: `${scenario.partData.partNumber}-${timestamp}`,
        supplier: `Supplier-ROUpdate-${timestamp}-${random}`
      };

      // Navigate to parts and create part
      await partPage.navigateToCatalogParts();
      await partPage.clickAddPartButton();

      // Fill part details
      await partPage.fillPartDetails(partData);

      console.log(`✓ Part Name: ${partData.partName}`);
      console.log(`✓ Part Price: $${partData.price}`);
      console.log(`✓ Default Quantity: ${partData.defaultQty}`);

      // Save part
      await partPage.clickSave();
      await page.waitForTimeout(2000);

      // Verify success message
      const toastMessage = await partPage.getSuccessToastText();
      expect(toastMessage).toContain('Part created');
      console.log('✓ Part created successfully');

      console.log('\n=== Step 2: Create RO and Add Part ===');

      // Get existing customer from vehicle JSON
      let customerName = 'Test';
      try {
        const vehicles = vehicleJsonHelper.readAll();
        if (vehicles.topNav && vehicles.topNav.customerDisplayName) {
          customerName = vehicles.topNav.customerDisplayName;
          console.log(`✓ Using customer from automation: ${customerName}`);
        }
      } catch (error) {
        console.log('⚠ Could not read vehicle from JSON, using default: Test');
      }

      // Create RO
      await roPage.createROFromPlusButton();
      await page.waitForTimeout(3000);
      const newPage = await roPage.switchToTab(1);
      const newRoPage = new ROPage(newPage);

      // Select customer
      await newRoPage.selectCustomer(customerName, 0);
      console.log('✓ Customer selected');

      // Select vehicle with error handling
      try {
        await newRoPage.vehicleInput.click();
        await newRoPage.vehicleSelectFromList(0).click();
        try {
          await newRoPage.vehicleConfirmButton.click({ timeout: 3000 });
        } catch {
          // Confirm button may not appear for some vehicles
        }
        console.log('✓ Vehicle selected');
      } catch (error) {
        console.log('Vehicle selection error:', error.message);
      }

      // Add service
      const serviceButton = newPage.locator('(//button[@id="add-canned-service"]/span/span)[2]');
      await serviceButton.click();
      console.log('✓ Service button clicked');

      // Select Part line item type
      try {
        await newRoPage.serviceLineItemTypeDropdown(0, 0).click();
        await newRoPage.selectLineItemType('Part').click();
        await newPage.waitForTimeout(1000);
      } catch (error) {
        console.log('Line item type selection error:', error.message);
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

      console.log('\n=== Step 3: Verify Initial Values ===');

      // Get initial quantity (from part's default quantity)
      const priceInput = newPage.locator('#estimate-service-item-price-0-0');
      const quantityInput = newPage.locator('#estimate-service-item-count-0-0');
      const subtotalLocator = newRoPage.serviceItemSubtotal(0, 0);

      const initialPrice = await priceInput.inputValue();
      const initialQuantity = await quantityInput.inputValue();
      const initialAmountText = await subtotalLocator.textContent();

      console.log(`Initial Price: ${initialPrice}`);
      console.log(`Initial Quantity: ${initialQuantity}`);
      console.log(`Initial Amount: ${initialAmountText}`);

      // Clean and parse values
      const cleanInitialPrice = parseFloat(initialPrice.replace(/[$,]/g, ''));
      const cleanInitialQuantity = parseFloat(initialQuantity);
      
      // Verify initial price matches part price
      expect(cleanInitialPrice).toBe(parseFloat(partData.price));

      // Calculate expected initial amount
      const expectedInitialAmount = cleanInitialPrice * cleanInitialQuantity;
      const actualInitialAmount = parseFloat(initialAmountText.replace(/[$,\s]/g, ''));
      expect(actualInitialAmount).toBe(expectedInitialAmount);
      console.log('✓ Initial values verified');

      console.log('\n=== Step 4: Update Price at RO Level ===');

      // Update price
      const newPrice = scenario.roUpdates.newPrice;
      await priceInput.click();
      await priceInput.press('Control+a'); // Select all
      await priceInput.fill(newPrice);
      await priceInput.press('Tab'); // Trigger calculation
      await newPage.waitForTimeout(2000);

      // Verify price update
      const updatedPrice = await priceInput.inputValue();
      const cleanUpdatedPrice = parseFloat(updatedPrice.replace(/[$,]/g, ''));
      console.log(`Updated Price: $${cleanUpdatedPrice}`);
      expect(cleanUpdatedPrice).toBe(parseFloat(newPrice));
      console.log('✓ Price updated successfully');

      // Verify amount recalculation after price update
      const amountAfterPriceUpdate = await subtotalLocator.textContent();
      const expectedAmountAfterPrice = cleanUpdatedPrice * cleanInitialQuantity;
      const actualAmountAfterPrice = parseFloat(amountAfterPriceUpdate.replace(/[$,\s]/g, ''));

      console.log(`Expected Amount (after price update): $${expectedAmountAfterPrice.toFixed(2)}`);
      console.log(`Actual Amount (after price update): $${actualAmountAfterPrice.toFixed(2)}`);
      expect(actualAmountAfterPrice).toBe(expectedAmountAfterPrice);
      console.log('✓ Amount recalculated correctly after price update');

      console.log('\n=== Step 5: Update Quantity at RO Level ===');

      // Update quantity
      const newQuantity = scenario.roUpdates.newQuantity;
      await quantityInput.click();
      await quantityInput.press('Control+a'); // Select all
      await quantityInput.fill(newQuantity);
      await quantityInput.press('Tab'); // Trigger calculation
      await newPage.waitForTimeout(2000);

      // Verify quantity update
      const updatedQuantity = await quantityInput.inputValue();
      const cleanUpdatedQuantity = parseFloat(updatedQuantity);
      console.log(`Updated Quantity: ${cleanUpdatedQuantity}`);
      expect(cleanUpdatedQuantity).toBe(parseFloat(newQuantity));
      console.log('✓ Quantity updated successfully');

      // Verify amount recalculation after quantity update
      const amountAfterQuantityUpdate = await subtotalLocator.textContent();
      const expectedAmountAfterQuantity = cleanUpdatedPrice * cleanUpdatedQuantity;
      const actualAmountAfterQuantity = parseFloat(amountAfterQuantityUpdate.replace(/[$,\s]/g, ''));

      console.log(`Expected Amount (after quantity update): $${expectedAmountAfterQuantity.toFixed(2)}`);
      console.log(`Actual Amount (after quantity update): $${actualAmountAfterQuantity.toFixed(2)}`);
      expect(actualAmountAfterQuantity).toBe(expectedAmountAfterQuantity);
      console.log('✓ Amount recalculated correctly after quantity update');

      // Save to JSON
      partsJsonHelper.write(scenario.jsonKey, {
        partName: partData.partName,
        partNumber: partData.partNumber,
        initialPrice: cleanInitialPrice,
        initialQuantity: cleanInitialQuantity,
        initialAmount: actualInitialAmount,
        updatedPrice: cleanUpdatedPrice,
        updatedQuantity: cleanUpdatedQuantity,
        finalAmount: actualAmountAfterQuantity,
        priceUpdateVerified: cleanUpdatedPrice === parseFloat(newPrice),
        quantityUpdateVerified: cleanUpdatedQuantity === parseFloat(newQuantity),
        amountCalculationsCorrect: actualAmountAfterQuantity === expectedAmountAfterQuantity,
        timestamp: new Date().toISOString()
      });

      console.log('✓ Test completed successfully');

      // Close RO tab
      await newPage.close();
    });
  }
});

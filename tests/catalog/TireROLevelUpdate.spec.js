const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { TirePage } = require('../../pages/catalog/TirePage');
const { ROPage } = require('../../pages/ro/ROPage');
const JSONHelper = require('../../utilities/jsonHelper');
const scenariosData = require('../../test-data/catalog/scenarios/tire-ro-level-update-scenarios.json');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const tiresJsonHelper = new JSONHelper('catalog/output/tires.json');
const vehicleJsonHelper = new JSONHelper('vehicles/output/vehicles.json');
const scenarios = scenariosData.scenarios;

test.setTimeout(120000);

test.describe('Tire RO Level Data Update Tests', () => {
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
    test(`Verify RO Level Price and Quantity Updates for Tire`, async () => {
      const tirePage = new TirePage(page);
      const roPage = new ROPage(page);
      
      const timestamp = Date.now();

      console.log('\n=== Step 1: Create Tire ===');

      // Build tire data from scenario
      const tireData = {
        ...scenario.tireData,
        partNumber: `RO-TIRE-${timestamp}`
      };

      // Navigate to tires and create tire
      await tirePage.navigateToCatalogTires();
      await tirePage.clickAddTireButton();

      // Fill tire details
      await tirePage.fillTireDetails(tireData);

      console.log(`✓ Tire: ${tireData.brand} ${tireData.model}`);
      console.log(`✓ Size: ${tireData.width}/${tireData.aspectRatio}R${tireData.rimDiameter}`);
      console.log(`✓ Part Number: ${tireData.partNumber}`);
      console.log(`✓ Tire Price: $${tireData.price}`);
      console.log(`✓ Default Quantity: ${tireData.defaultQuantity}`);

      // Save tire
      await tirePage.clickSave();
      await page.waitForTimeout(2000);

      // Verify success message
      const toastMessage = await tirePage.getSuccessToastText();
      expect(toastMessage).toContain('Tire created');
      console.log('✓ Tire created successfully');

      console.log('\n=== Step 2: Create RO and Add Tire ===');

      // Get existing customer from JSON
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

      // Select Tire line item type
      try {
        await newRoPage.serviceLineItemTypeDropdown(0, 0).click();
        await newPage.waitForTimeout(1000);
        
        // Try to select "Tire - AutoLeap Catalog"
        const tireOption = newPage.locator("//li[contains(@id,'item-estimate-service-item-type-')]//div[contains(text(),'Tire')]").first();
        await tireOption.click();
        await newPage.waitForTimeout(2000);
        console.log('✓ Tire line item type selected');
      } catch (error) {
        console.log('Line item type selection error:', error.message);
        throw error;
      }

      // Wait for the tire name input field to be available and visible
      const tireSearchInput = newPage.locator("//input[@placeholder='Enter tire name*']");
      await tireSearchInput.waitFor({ state: 'visible', timeout: 10000 });
      
      // Search for the tire by model name
      await tireSearchInput.fill(tireData.model);
      await newPage.waitForTimeout(1500);

      // Remove last letter with backspace to trigger dropdown
      await tireSearchInput.press('Backspace');
      await newPage.waitForTimeout(2000);

      // Select tire from dropdown
      const tireItem = newPage.locator("//ul[@id='ac-estimate-service-item-name-list-0-0']//li[@id='item-0']").first();
      await tireItem.click();
      await newPage.waitForTimeout(2000);
      console.log('✓ Tire added to RO');

      console.log('\n=== Step 3: Verify Initial Values ===');

      // Wait for the fields to load after tire is added
      await newPage.waitForTimeout(3000);

      // Get initial quantity (from tire's default quantity)
      const priceInput = newPage.locator('#estimate-service-item-price-0-0');
      const quantityInput = newPage.locator("//input[@id='estimate-service-item-qty-0-0']");
      const subtotalLocator = newRoPage.serviceItemSubtotal(0, 0);

      // Wait for fields to be visible
      await priceInput.waitFor({ state: 'visible', timeout: 10000 });
      await quantityInput.waitFor({ state: 'visible', timeout: 10000 });

      const initialPrice = await priceInput.inputValue();
      const initialQuantity = await quantityInput.inputValue();
      const initialAmountText = await subtotalLocator.textContent();

      console.log(`Initial Price: ${initialPrice}`);
      console.log(`Initial Quantity: ${initialQuantity}`);
      console.log(`Initial Amount: ${initialAmountText}`);

      // Clean and parse values
      const cleanInitialPrice = parseFloat(initialPrice.replace(/[$,]/g, ''));
      const cleanInitialQuantity = parseFloat(initialQuantity);
      
      // Verify initial price matches tire price
      expect(cleanInitialPrice).toBe(parseFloat(tireData.price));
      console.log(`✓ Initial price matches tire price: $${cleanInitialPrice}`);

      // Verify initial quantity matches default quantity
      expect(cleanInitialQuantity).toBe(parseFloat(tireData.defaultQuantity));
      console.log(`✓ Initial quantity matches default: ${cleanInitialQuantity}`);

      // Calculate expected initial amount
      const expectedInitialAmount = cleanInitialPrice * cleanInitialQuantity;
      const actualInitialAmount = parseFloat(initialAmountText.replace(/[$,\s]/g, ''));
      expect(actualInitialAmount).toBe(expectedInitialAmount);
      console.log(`✓ Initial amount calculation verified: $${actualInitialAmount}`);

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
      expect(cleanUpdatedPrice).toBe(parseFloat(newPrice));
      console.log(`✓ Price updated successfully: $${cleanUpdatedPrice}`);

      // Verify amount recalculation after price update
      const amountAfterPriceUpdate = await subtotalLocator.textContent();
      const expectedAmountAfterPrice = cleanUpdatedPrice * cleanInitialQuantity;
      const actualAmountAfterPrice = parseFloat(amountAfterPriceUpdate.replace(/[$,\s]/g, ''));

      expect(actualAmountAfterPrice).toBe(expectedAmountAfterPrice);
      console.log(`✓ Amount recalculated correctly after price update: $${actualAmountAfterPrice.toFixed(2)} (expected: $${expectedAmountAfterPrice.toFixed(2)})`);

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
      expect(cleanUpdatedQuantity).toBe(parseFloat(newQuantity));
      console.log(`✓ Quantity updated successfully: ${cleanUpdatedQuantity}`);

      // Verify amount recalculation after quantity update
      const amountAfterQuantityUpdate = await subtotalLocator.textContent();
      const expectedAmountAfterQuantity = cleanUpdatedPrice * cleanUpdatedQuantity;
      const actualAmountAfterQuantity = parseFloat(amountAfterQuantityUpdate.replace(/[$,\s]/g, ''));

      expect(actualAmountAfterQuantity).toBe(expectedAmountAfterQuantity);
      console.log(`✓ Amount recalculated correctly after quantity update: $${actualAmountAfterQuantity.toFixed(2)} (expected: $${expectedAmountAfterQuantity.toFixed(2)})`);

      // Save to JSON
      tiresJsonHelper.write(scenario.jsonKey, {
        brand: tireData.brand,
        model: tireData.model,
        partNumber: tireData.partNumber,
        size: `${tireData.width}/${tireData.aspectRatio}R${tireData.rimDiameter}`,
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

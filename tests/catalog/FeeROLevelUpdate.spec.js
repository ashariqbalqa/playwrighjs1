const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { FeePage } = require('../../pages/catalog/FeePage');
const { ROPage } = require('../../pages/ro/ROPage');
const JSONHelper = require('../../utilities/jsonHelper');
const scenariosData = require('../../test-data/catalog/scenarios/fee-ro-level-update-scenarios.json');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const feesJsonHelper = new JSONHelper('catalog/output/fees.json');
const vehicleJsonHelper = new JSONHelper('vehicles/output/vehicles.json');
const scenarios = scenariosData.scenarios;

test.setTimeout(120000);

test.describe('Fee RO Level Data Update Tests', () => {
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
    test(`Verify RO Level Price and Quantity Updates for Fee`, async () => {
      const feePage = new FeePage(page);
      const roPage = new ROPage(page);
      
      const timestamp = Date.now();

      console.log('\n=== Step 1: Create Fee ===');

      // Build fee data from scenario
      const feeData = {
        ...scenario.feeData,
        feeName: `${scenario.feeData.feeName} ${timestamp}`
      };

      // Navigate to fees and create fee
      await feePage.navigateToCatalogFees();
      await feePage.clickAddFeeButton();

      // Fill fee details
      await feePage.fillFeeDetails(feeData);

      console.log(`✓ Fee: ${feeData.feeName}`);
      console.log(`✓ Cost: $${feeData.cost}`);
      console.log(`✓ Price: $${feeData.price}`);
      console.log(`✓ Default Quantity: ${feeData.defaultQuantity}`);

      // Save fee
      await feePage.clickSave();
      await page.waitForTimeout(2000);

      // Verify success message
      const toastMessage = await feePage.getSuccessToastText();
      expect(toastMessage).toMatch(/Fees? (created|saved|added)/i);
      console.log('✓ Fee created successfully');

      console.log('\n=== Step 2: Create RO and Add Fee ===');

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

      // Select Fee line item type
      try {
        await newRoPage.serviceLineItemTypeDropdown(0, 0).click();
        await newPage.waitForTimeout(1000);
        
        // Select "Fees" from dropdown
        const feeOption = newPage.locator("//div[normalize-space()='Fees']");
        await feeOption.click();
        await newPage.waitForTimeout(2000);
        console.log('✓ Fee line item type selected');
      } catch (error) {
        console.log('Line item type selection error:', error.message);
        throw error;
      }

      // Wait for the fee name input field to be available and visible
      const feeSearchInput = newPage.locator("//input[@placeholder='Enter fees name*']");
      await feeSearchInput.waitFor({ state: 'visible', timeout: 10000 });
      
      // Search for the fee by name
      await feeSearchInput.fill(feeData.feeName);
      await newPage.waitForTimeout(1500);

      // Remove last letter with backspace to trigger dropdown
      await feeSearchInput.press('Backspace');
      await newPage.waitForTimeout(2000);

      // Select fee from dropdown
      const feeItem = newPage.locator("//span[@class='flex-start-center font-secondary-700 text-truncate width-100p']").first();
      await feeItem.waitFor({ state: 'visible', timeout: 10000 });
      await feeItem.click();
      await newPage.waitForTimeout(2000);
      console.log('✓ Fee added to RO');

      console.log('\n=== Step 3: Verify Initial Values ===');

      // Wait for the fields to load after fee is added
      await newPage.waitForTimeout(3000);

      // Get RO line item fields
      const priceInput = newPage.locator("//input[@id='estimate-service-item-price-0-0']");
      const quantityInput = newPage.locator("//input[@id='estimate-service-item-count-0-0']");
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
      
      // Verify initial price matches fee price
      expect(cleanInitialPrice).toBe(parseFloat(feeData.price));
      console.log(`✓ Initial price matches fee price: $${cleanInitialPrice}`);

      // Verify initial quantity matches default quantity
      expect(cleanInitialQuantity).toBe(parseFloat(feeData.defaultQuantity));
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
      feesJsonHelper.write(scenario.jsonKey, {
        feeName: feeData.feeName,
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

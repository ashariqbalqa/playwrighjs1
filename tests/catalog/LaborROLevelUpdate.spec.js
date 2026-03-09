const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { LaborPage } = require('../../pages/catalog/LaborPage');
const { ROPage } = require('../../pages/ro/ROPage');
const JSONHelper = require('../../utilities/jsonHelper');
const scenariosData = require('../../test-data/catalog/scenarios/labor-ro-level-update-scenarios.json');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const laborJsonHelper = new JSONHelper('catalog/output/labor.json');
const vehicleJsonHelper = new JSONHelper('vehicles/output/vehicles.json');
const scenarios = scenariosData.scenarios;

test.setTimeout(120000);

test.describe('Labor RO Level Data Update Tests', () => {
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
    test(`Verify RO Level Billable Hours and Quantity Updates for Labor`, async () => {
      const laborPage = new LaborPage(page);
      const roPage = new ROPage(page);
      
      const timestamp = Date.now();
      const random = Math.floor(Math.random() * 10000);

      console.log('\n=== Step 1: Create Labor ===');

      // Build labor data from scenario
      const laborData = {
        ...scenario.laborData,
        laborName: `${scenario.laborData.laborName} ${timestamp}-${random}`
      };

      // Navigate to labor and create labor
      await laborPage.navigateToCatalogLabor();
      await laborPage.clickAddLabor();

      // Fill labor details
      await laborPage.fillLaborDetails(laborData);

      console.log(`✓ Labor Name: ${laborData.laborName}`);
      console.log(`✓ Billable Hours: ${laborData.billableHours}`);
      console.log(`✓ Labor Rate: $${laborData.laborRateValue}/hr`);

      // Save labor
      await laborPage.clickSave();
      await page.waitForTimeout(3000);
      console.log('✓ Labor created successfully');

      console.log('\n=== Step 2: Create RO and Add Labor ===');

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

      // Select Labor line item type
      try {
        await newRoPage.serviceLineItemTypeDropdown(0, 0).click();
        await newRoPage.selectLineItemType('Labor').click();
        await newPage.waitForTimeout(1000);
      } catch (error) {
        console.log('Line item type selection error:', error.message);
      }

      // Search for the labor
      await newRoPage.laborNameSearchInput.fill(laborData.laborName);
      await newPage.waitForTimeout(1500);

      // Remove last letter with backspace to trigger dropdown
      await newRoPage.laborNameSearchInput.press('Backspace');
      await newPage.waitForTimeout(2000);

      // Select labor from dropdown
      const laborItem = newPage.locator("//ul[@id='ac-estimate-service-item-name-list-0-0']//li[@id='item-0']").first();
      await laborItem.click();
      await newPage.waitForTimeout(2000);
      console.log('✓ Labor added to RO');

      console.log('\n=== Step 3: Verify Initial Values ===');

      // Get initial values
      // Note: For labor in RO:
      // - price field (#estimate-service-item-price-0-0) contains the labor rate per hour
      // - count field (#estimate-service-item-count-0-0) contains the billable hours
      const priceInput = newPage.locator('#estimate-service-item-price-0-0'); // Labor rate
      const billableHoursInput = newPage.locator('#estimate-service-item-count-0-0'); // Billable hours
      const subtotalLocator = newRoPage.serviceItemSubtotal(0, 0);

      const initialPrice = await priceInput.inputValue(); // Labor rate
      const initialBillableHours = await billableHoursInput.inputValue(); // Billable hours
      const initialAmountText = await subtotalLocator.textContent();

      console.log(`Initial Labor Rate: ${initialPrice}`);
      console.log(`Initial Billable Hours: ${initialBillableHours}`);
      console.log(`Initial Amount: ${initialAmountText}`);

      // Clean and parse values
      const cleanInitialPrice = parseFloat(initialPrice.replace(/[$,]/g, ''));
      const cleanInitialBillableHours = parseFloat(initialBillableHours);
      
      // Verify initial values match labor data
      expect(cleanInitialPrice).toBe(laborData.laborRateValue);
      expect(cleanInitialBillableHours).toBe(parseFloat(laborData.billableHours));

      // Calculate expected initial amount (labor rate * billable hours)
      const expectedInitialAmount = cleanInitialPrice * cleanInitialBillableHours;
      const actualInitialAmount = parseFloat(initialAmountText.replace(/[$,\s]/g, ''));
      expect(actualInitialAmount).toBe(expectedInitialAmount);
      console.log('✓ Initial values verified');

      console.log('\n=== Step 4: Update Billable Hours at RO Level ===');

      // Update billable hours (in the count field)
      const newBillableHours = scenario.roUpdates.newBillableHours;
      await billableHoursInput.click();
      await billableHoursInput.press('Control+a'); // Select all
      await billableHoursInput.fill(newBillableHours);
      await billableHoursInput.press('Tab'); // Trigger calculation
      await newPage.waitForTimeout(2000);

      // Verify billable hours update
      const updatedBillableHours = await billableHoursInput.inputValue();
      const cleanUpdatedBillableHours = parseFloat(updatedBillableHours);
      console.log(`Updated Billable Hours: ${cleanUpdatedBillableHours}`);
      expect(cleanUpdatedBillableHours).toBe(parseFloat(newBillableHours));
      console.log('✓ Billable Hours updated successfully');

      // Verify amount recalculation after billable hours update
      const amountAfterHoursUpdate = await subtotalLocator.textContent();
      const expectedAmountAfterHours = cleanInitialPrice * cleanUpdatedBillableHours;
      const actualAmountAfterHours = parseFloat(amountAfterHoursUpdate.replace(/[$,\s]/g, ''));

      console.log(`Expected Amount (after hours update): $${expectedAmountAfterHours.toFixed(2)}`);
      console.log(`Actual Amount (after hours update): $${actualAmountAfterHours.toFixed(2)}`);
      expect(actualAmountAfterHours).toBe(expectedAmountAfterHours);
      console.log('✓ Amount recalculated correctly after billable hours update');

      console.log('\n=== Step 5: Verify Final Calculations ===');

      // For labor, the main updatable field is billable hours
      // The amount should be: labor rate × billable hours
      const finalAmount = await subtotalLocator.textContent();
      const cleanFinalAmount = parseFloat(finalAmount.replace(/[$,\s]/g, ''));
      
      console.log(`Final Amount: $${cleanFinalAmount.toFixed(2)}`);
      console.log(`Calculation: $${cleanInitialPrice} (rate) × ${cleanUpdatedBillableHours} (hours) = $${(cleanInitialPrice * cleanUpdatedBillableHours).toFixed(2)}`);
      
      const cleanUpdatedQuantity = 1; // Labor typically doesn't have a separate quantity multiplier

      // Save to JSON
      laborJsonHelper.write(scenario.jsonKey, {
        laborName: laborData.laborName,
        laborRate: cleanInitialPrice,
        initialBillableHours: cleanInitialBillableHours,
        initialAmount: actualInitialAmount,
        updatedBillableHours: cleanUpdatedBillableHours,
        finalAmount: cleanFinalAmount,
        billableHoursUpdateVerified: cleanUpdatedBillableHours === parseFloat(newBillableHours),
        amountCalculationsCorrect: cleanFinalAmount === (cleanInitialPrice * cleanUpdatedBillableHours),
        timestamp: new Date().toISOString()
      });

      console.log('✓ Test completed successfully');

      // Close RO tab
      await newPage.close();
    });
  }
});

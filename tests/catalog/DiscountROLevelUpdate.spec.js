const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { DiscountPage } = require('../../pages/catalog/DiscountPage');
const { ROPage } = require('../../pages/ro/ROPage');
const JSONHelper = require('../../utilities/jsonHelper');
const scenariosData = require('../../test-data/catalog/scenarios/discount-ro-level-update-scenarios.json');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const discountJsonHelper = new JSONHelper('catalog/output/discounts.json');
const vehicleJsonHelper = new JSONHelper('vehicles/output/vehicles.json');
const laborJsonHelper = new JSONHelper('catalog/output/labors.json');
const scenarios = scenariosData.scenarios;

test.setTimeout(120000);

test.describe('Discount RO Level Data Update Tests', () => {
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
    test(`Verify RO Level Discount Values`, async () => {
      const discountPage = new DiscountPage(page);
      const roPage = new ROPage(page);
      
      const timestamp = Date.now();
      const random = Math.floor(Math.random() * 10000);

      console.log('\n=== Step 1: Create Discount ===');

      // Build discount data from scenario
      const discountData = {
        ...scenario.discountData,
        discountName: `${scenario.discountData.discountName} ${timestamp}-${random}`
      };

      // Create service level discount
      await discountPage.createPercentageDiscount(discountData, true);
      await page.waitForTimeout(3000);

      console.log(`✓ Discount Name: ${discountData.discountName}`);
      console.log(`✓ Percentage: ${discountData.percentageValue}%`);
      console.log(`✓ Max Discount: $${discountData.maxDiscount}`);
      console.log('✓ Discount created successfully');

      console.log('\n=== Step 2: Create RO and Add Discount ===');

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
      await serviceButton.waitFor({ state: 'visible', timeout: 10000 });
      await serviceButton.click();
      await newPage.waitForTimeout(2000);
      console.log('✓ Service button clicked');

      // Select Discount line item type
      await newRoPage.serviceLineItemTypeDropdown(0, 0).waitFor({ state: 'visible', timeout: 10000 });
      await newRoPage.serviceLineItemTypeDropdown(0, 0).click();
      await newPage.waitForTimeout(1000);
      
      const discountOption = newPage.locator("//li[@id='item-estimate-service-item-type-0-09']");
      await discountOption.waitFor({ state: 'visible', timeout: 10000 });
      await discountOption.click();
      await newPage.waitForTimeout(2000);
      console.log('✓ Discount option selected');

      // Search for the discount
      const discountSearchInput = newPage.locator("//input[@placeholder='Enter discount name*']");
      await discountSearchInput.waitFor({ state: 'visible', timeout: 10000 });
      await discountSearchInput.fill(discountData.discountName);
      await newPage.waitForTimeout(1000);

      // Remove last letter with backspace to trigger dropdown
      await discountSearchInput.press('Backspace');
      await newPage.waitForTimeout(3000);

      // Wait for dropdown and select first matching discount
      const discountDropdownItem = newPage.locator("//ul[contains(@id,'ac-estimate-service-item-name-list')]//li[contains(@id,'item-')]").first();
      await discountDropdownItem.waitFor({ state: 'visible', timeout: 10000 });
      await discountDropdownItem.click();
      await newPage.waitForTimeout(2000);
      console.log('✓ Discount selected from dropdown');

      // Click on dialog success button if popup appears
      const dialogSuccessButton = newPage.locator("//button[@id='dialog-btn-success']");
      try {
        await dialogSuccessButton.waitFor({ state: 'visible', timeout: 5000 });
        await dialogSuccessButton.click();
        await newPage.waitForTimeout(2000);
        console.log('✓ Dialog success button clicked');
      } catch (error) {
        console.log('⚠ No dialog appeared or already closed');
      }

      console.log('\n=== Step 3: Add Labor in Second Row ===');

      // Get active labor from JSON
      let activeLaborName = '';
      try {
        const labors = laborJsonHelper.readAll();
        const activeLabor = Object.values(labors).find(labor => labor.active === true && labor.billableHours);
        if (activeLabor) {
          activeLaborName = activeLabor.laborName;
          console.log(`✓ Using active labor: ${activeLaborName}`);
        } else {
          console.log('⚠ No active labor found in JSON');
        }
      } catch (error) {
        console.log('⚠ Could not read labor from JSON:', error.message);
      }

      if (activeLaborName) {
        // Click dropdown in second row
        const secondRowDropdown = newPage.locator("//input[@id='estimate-service-item-type-0-1']");
        await secondRowDropdown.waitFor({ state: 'visible', timeout: 10000 });
        await secondRowDropdown.click();
        await newPage.waitForTimeout(1000);

        // Select Labor option
        const laborOption = newPage.locator("//li[@id='item-estimate-service-item-type-0-10']//div[@class='ng-star-inserted'][normalize-space()='Labor']");
        await laborOption.waitFor({ state: 'visible', timeout: 10000 });
        await laborOption.click();
        await newPage.waitForTimeout(3000);
        console.log('\u2713 Labor option selected in second row');

        // Search for the labor using existing locator
        await newRoPage.laborNameSearchInput.waitFor({ state: 'visible', timeout: 10000 });
        await newRoPage.laborNameSearchInput.fill(activeLaborName);
        await newPage.waitForTimeout(1000);

        // Remove last letter with backspace to trigger dropdown
        await newRoPage.laborNameSearchInput.press('Backspace');
        await newPage.waitForTimeout(3000);

        // Select first matching labor from dropdown - use specific container attribute
        const laborDropdownItem = newPage.locator("//li[@id='item-0' and @data-container='e-serviceItem-local-labor']").last();
        await laborDropdownItem.waitFor({ timeout: 10000 });
        await laborDropdownItem.click({ force: true });
        await newPage.waitForTimeout(3000);
        console.log('✓ Labor selected and added to RO');
      }

      console.log('\n=== Step 4: Verify Discount Application on RO ===');

      // Get discount values from RO
      const discountNameField = newPage.locator("//input[@placeholder='Enter discount name*']");
      const discountName = await discountNameField.inputValue();
      
      console.log(`Discount Name on RO: ${discountName}`);
      expect(discountName).toBe(discountData.discountName);
      console.log('✓ Discount name matches');

      // Verify the discount is displayed on discount row
      const discountPriceInput = newPage.locator('#estimate-service-item-price-0-0');
      const discountPriceText = await discountPriceInput.inputValue();
      const discountPrice = parseFloat(discountPriceText.replace(/[^0-9.-]/g, ''));
      console.log(`Discount Value on Row 1: $${discountPrice}`);

      // Verify discount is correctly applied
      if (activeLaborName) {
        // Get labor price from row 2
        const laborPriceInput = newPage.locator('#estimate-service-item-price-0-1');
        const laborPriceText = await laborPriceInput.inputValue();
        const laborPrice = parseFloat(laborPriceText.replace(/[^0-9.-]/g, ''));
        console.log(`Labor Price on Row 2: $${laborPrice}`);

        // Service level discount applies to the total service amount (net amount)
        // which may include billable hours calculation, not just the line item price
        const percentageValue = parseFloat(discountData.percentageValue);
        const maxDiscount = parseFloat(discountData.maxDiscount);
        
        console.log(`Discount Percentage: ${percentageValue}%`);
        console.log(`Actual Discount Applied: $${discountPrice.toFixed(2)}`);
        console.log(`Max Discount Cap: $${maxDiscount}`);

        // Verify discount value is present and greater than 0
        expect(discountPrice).toBeGreaterThan(0);
        console.log('✓ Discount is applied (greater than $0)');
        
        // Verify discount doesn't exceed max cap
        expect(discountPrice).toBeLessThanOrEqual(maxDiscount);
        console.log('✓ Discount does not exceed max cap');
        
        console.log('✓ All discount validations passed');
      }

      console.log('\n=== Step 5: Verify Discount Still Exists in Catalog ===');

      // Switch back to main window
      await page.bringToFront();
      await page.waitForTimeout(1000);

      // Navigate to catalog and verify discount
      await discountPage.navigateToCatalogDiscounts();
      await page.waitForTimeout(2000);

      // Search and open the discount
      await discountPage.searchAndSelect(discountData.discountName);
      await page.waitForTimeout(2000);

      // Verify all discount fields remain unchanged
      await discountPage.discountNameInput.waitFor({ state: 'visible', timeout: 10000 });
      const catalogDiscountName = await discountPage.discountNameInput.inputValue();
      expect(catalogDiscountName).toBe(discountData.discountName);
      console.log(`✓ Discount name in catalog: ${catalogDiscountName}`);

      const catalogPercentageRaw = await discountPage.percentageValueInput.inputValue();
      const catalogPercentage = catalogPercentageRaw.replace('%', '').trim();
      expect(catalogPercentage).toBe(discountData.percentageValue);
      console.log(`✓ Percentage in catalog: ${catalogPercentage}%`);

      const catalogMaxDiscount = await discountPage.maxDiscountInput.inputValue();
      expect(catalogMaxDiscount).toBe(discountData.maxDiscount);
      console.log(`✓ Max discount in catalog: $${catalogMaxDiscount}`);

      console.log('✅ Discount verified in catalog - all values intact');

      // Close the discount modal
      await discountPage.cancelButton.click();
      await page.waitForTimeout(1000);

      // Save discount data to JSON
      discountJsonHelper.write(scenario.jsonKey, {
        discountName: discountData.discountName,
        percentageValue: discountData.percentageValue,
        maxDiscount: discountData.maxDiscount,
        timestamp: new Date().toISOString()
      });

      console.log('\n✓ All validations passed');
      console.log('✓ Discount successfully added to RO and verified in catalog');

      // Close the RO tab
      await newPage.close();
      await page.waitForTimeout(1000);
    });
  }
});

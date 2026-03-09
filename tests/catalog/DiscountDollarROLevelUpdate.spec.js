const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { DiscountPage } = require('../../pages/catalog/DiscountPage');
const { ROPage } = require('../../pages/ro/ROPage');
const JSONHelper = require('../../utilities/jsonHelper');
const scenariosData = require('../../test-data/catalog/scenarios/discount-dollar-ro-level-update-scenarios.json');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const discountJsonHelper = new JSONHelper('catalog/output/discounts.json');
const vehicleJsonHelper = new JSONHelper('vehicles/output/vehicles.json');
const laborJsonHelper = new JSONHelper('catalog/output/labors.json');
const scenarios = scenariosData.scenarios;

test.setTimeout(120000);

test.describe('Dollar Discount RO Level Data Update Tests', () => {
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
    test(`Verify RO Level Dollar Discount Values`, async () => {
      const discountPage = new DiscountPage(page);
      const roPage = new ROPage(page);
      
      const timestamp = Date.now();
      const random = Math.floor(Math.random() * 10000);

      console.log('\n=== Step 1: Create Dollar Discount ===');

      // Build discount data from scenario
      const discountData = {
        ...scenario.discountData,
        discountName: `${scenario.discountData.discountName} ${timestamp}-${random}`,
        includeStartDate: true,
        includeEndDate: true
      };

      // Navigate to Catalog > Discounts
      await discountPage.navigateToCatalogDiscounts();
      await page.waitForTimeout(2000);
      
      // Create dollar discount with service level option
      await discountPage.addDiscountButton.waitFor({ state: 'visible', timeout: 10000 });
      await discountPage.addDiscountButton.click();
      await page.waitForTimeout(5000);

      // Click on Service Level Discount
      const serviceLevelOption = page.locator("//span[contains(text(),'Service Level Discount')]");
      await serviceLevelOption.waitFor({ state: 'visible', timeout: 10000 });
      await serviceLevelOption.click();
      await page.waitForTimeout(2000);

      // Wait for discount name field to be visible
      await discountPage.discountNameInput.waitFor({ state: 'visible', timeout: 15000 });
      
      // Fill discount name
      await discountPage.discountNameInput.clear();
      await discountPage.discountNameInput.fill(discountData.discountName);
      await page.waitForTimeout(500);

      // Fill discount amount (default is dollar, no need to select radio button)
      await discountPage.discountAmountInput.clear();
      await discountPage.discountAmountInput.fill(discountData.discountAmount);
      await page.waitForTimeout(500);

      // Select start date (today)
      await discountPage.startDateField.click();
      await page.waitForTimeout(1000);
      // Click again to reopen if it closed
      await discountPage.startDateField.click();
      await page.waitForTimeout(500);
      await discountPage.selectTodayDate();

      // Select end date (today)
      await discountPage.endDateField.click();
      await page.waitForTimeout(1000);
      // Click again to reopen if it closed
      await discountPage.endDateField.click();
      await page.waitForTimeout(500);
      await discountPage.selectTodayDate();

      // Fill description
      if (discountData.description) {
        await discountPage.discountDescriptionInput.fill(discountData.description);
        await page.waitForTimeout(500);
      }

      // Save discount
      await discountPage.saveButton.click();
      await page.waitForTimeout(3000);

      console.log(`✓ Discount Name: ${discountData.discountName}`);
      console.log(`✓ Dollar Amount: $${discountData.discountAmount}`);
      console.log('✓ Dollar discount created successfully');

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

      // Get active labor from JSON first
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

      // Add Labor in first row (row 0)
      if (activeLaborName) {
        await newRoPage.serviceLineItemTypeDropdown(0, 0).waitFor({ state: 'visible', timeout: 10000 });
        await newRoPage.serviceLineItemTypeDropdown(0, 0).click();
        await newPage.waitForTimeout(1000);

        // Select Labor option
        await newRoPage.selectLineItemType('Labor').click();
        await newPage.waitForTimeout(2000);
        console.log('✓ Labor option selected');

        // Search for the labor
        await newRoPage.laborNameSearchInput.waitFor({ state: 'visible', timeout: 10000 });
        await newRoPage.laborNameSearchInput.fill(activeLaborName);
        await newPage.waitForTimeout(1000);

        // Remove last letter with backspace to trigger dropdown
        await newRoPage.laborNameSearchInput.press('Backspace');
        await newPage.waitForTimeout(3000);

        // Select labor from dropdown (row 0)
        const laborItem = newPage.locator("//ul[@id='ac-estimate-service-item-name-list-0-0']//li[@id='item-0']").first();
        await laborItem.waitFor({ state: 'visible', timeout: 10000 });
        await laborItem.click();
        await newPage.waitForTimeout(2000);
        console.log('✓ Labor added to RO in row 1');
      }

      console.log('\n=== Step 3: Add Discount in Second Row ===');

      // Select Discount line item type in row 1
      await newRoPage.serviceLineItemTypeDropdown(0, 1).waitFor({ state: 'visible', timeout: 10000 });
      await newRoPage.serviceLineItemTypeDropdown(0, 1).click();
      await newPage.waitForTimeout(1000);
      
      const discountOptionRow2 = newPage.locator("//div[@class='ng-star-inserted'][normalize-space()='Discount']");
      await discountOptionRow2.waitFor({ state: 'visible', timeout: 10000 });
      await discountOptionRow2.click();
      await newPage.waitForTimeout(2000);
      console.log('✓ Discount option selected');

      // Search for the discount in row 1
      const discountSearchInputRow2 = newPage.locator("//input[@placeholder='Enter discount name*']");
      await discountSearchInputRow2.waitFor({ state: 'visible', timeout: 10000 });
      await discountSearchInputRow2.fill(discountData.discountName);
      await newPage.waitForTimeout(1000);

      // Remove last letter with backspace to trigger dropdown
      await discountSearchInputRow2.press('Backspace');
      await newPage.waitForTimeout(3000);

      // Select discount from dropdown (row 1)
      const discountDropdownItemRow2 = newPage.locator("//ul[@id='ac-estimate-service-item-name-list-0-1']//li//span[@class='flex-start-center font-secondary-700 text-truncate width-100p']").first();
      await discountDropdownItemRow2.waitFor({ state: 'visible', timeout: 10000 });
      await discountDropdownItemRow2.click();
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

      console.log('\n=== Step 4: Verify Dollar Discount Application on RO ===');

      // Verify discount is correctly applied
      if (activeLaborName) {
        // Get labor price from row 1 (row 0)
        const laborPriceInput = newPage.locator('#estimate-service-item-price-0-0');
        const laborPriceText = await laborPriceInput.inputValue();
        const laborPrice = parseFloat(laborPriceText.replace(/[^0-9.-]/g, ''));
        console.log(`Labor Price on Row 1: $${laborPrice}`);

        // Get discount values from RO (row 1)
        const discountNameField = newPage.locator("//input[@placeholder='Enter discount name*']");
        const discountName = await discountNameField.inputValue();
        
        console.log(`Discount Name on RO: ${discountName}`);
        expect(discountName).toBe(discountData.discountName);
        console.log('✓ Discount name matches');

        // Verify the discount is displayed on discount row (row 1)
        const discountPriceInput = newPage.locator('#estimate-service-item-price-0-1');
        const discountPriceText = await discountPriceInput.inputValue();
        const discountPrice = parseFloat(discountPriceText.replace(/[^0-9.-]/g, ''));
        console.log(`Discount Value on Row 2: $${discountPrice}`);

        // Dollar discount is fixed amount
        const dollarAmount = parseFloat(discountData.discountAmount);
        
        console.log(`Dollar Discount Amount: $${dollarAmount}`);
        console.log(`Actual Discount Applied: $${discountPrice.toFixed(2)}`);

        // Verify discount value is present and greater than 0
        expect(discountPrice).toBeGreaterThan(0);
        console.log('✓ Discount is applied (greater than $0)');
        
        // Verify discount equals the fixed dollar amount
        expect(discountPrice).toBe(dollarAmount);
        console.log('✓ Discount matches the fixed dollar amount');
        
        console.log('✓ All dollar discount validations passed');
      }

      console.log('\n=== Step 5: Verify Dollar Discount Still Exists in Catalog ===');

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

      const catalogAmountRaw = await discountPage.discountAmountInput.inputValue();
      const catalogAmount = catalogAmountRaw.replace('$', '').trim();
      expect(catalogAmount).toBe(discountData.discountAmount);
      console.log(`✓ Dollar amount in catalog: $${catalogAmount}`);

      console.log('✅ Dollar discount verified in catalog - all values intact');

      // Close the discount modal
      await discountPage.cancelButton.click();
      await page.waitForTimeout(1000);

      // Save discount data to JSON
      discountJsonHelper.write(scenario.jsonKey, {
        discountName: discountData.discountName,
        discountAmount: discountData.discountAmount,
        timestamp: new Date().toISOString()
      });

      console.log('\n✓ All validations passed');
      console.log('✓ Dollar discount successfully added to RO and verified in catalog');

      // Close the RO tab
      await newPage.close();
      await page.waitForTimeout(1000);
    });
  }
});

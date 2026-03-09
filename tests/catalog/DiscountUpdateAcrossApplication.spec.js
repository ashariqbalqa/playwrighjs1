const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { DiscountPage } = require('../../pages/catalog/DiscountPage');
const { ROPage } = require('../../pages/ro/ROPage');
const JSONHelper = require('../../utilities/jsonHelper');
const scenariosData = require('../../test-data/catalog/scenarios/discount-update-across-app-scenarios.json');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const discountJsonHelper = new JSONHelper('catalog/output/discounts.json');
const vehicleJsonHelper = new JSONHelper('vehicles/output/vehicles.json');
const laborJsonHelper = new JSONHelper('catalog/output/labor.json');
const scenarios = scenariosData.scenarios;

test.setTimeout(120000);

test.describe('Discount Update Across Application Tests', () => {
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
    test(`Verify Discount Update from RO Propagates to Catalog`, async () => {
      const discountPage = new DiscountPage(page);
      const roPage = new ROPage(page);
      
      const timestamp = Date.now();
      const random = Math.floor(Math.random() * 10000);

      console.log('\n=== Step 1: Create Discount in Catalog ===');

      // Build discount data from scenario
      const discountData = {
        ...scenario.discountData,
        discountName: `${scenario.discountData.discountName} ${timestamp}-${random}`
      };

      // Create service level discount
      await discountPage.createPercentageDiscount(discountData, true);
      await page.waitForTimeout(3000);

      console.log(`✓ Discount Name: ${discountData.discountName}`);
      console.log(`✓ Initial Percentage: ${discountData.percentageValue}%`);
      console.log(`✓ Initial Max Discount: $${discountData.maxDiscount}`);
      console.log(`✓ Initial Description: ${discountData.description}`);
      console.log('✓ Discount created successfully in Catalog');

      console.log('\n=== Step 2: Open RO and Add Discount + Labor ===');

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

      // Select vehicle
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

      // Add Discount in first row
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

      // Select discount from dropdown
      const discountDropdownItem = newPage.locator("//ul[contains(@id,'ac-estimate-service-item-name-list')]//li[contains(@id,'item-')]").first();
      await discountDropdownItem.waitFor({ state: 'visible', timeout: 10000 });
      await discountDropdownItem.click();
      await newPage.waitForTimeout(2000);
      console.log('✓ Discount added to RO');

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

      // Add Labor in second row
      let activeLaborName = '';
      try {
        const labors = laborJsonHelper.readAll();
        const activeLabor = Object.values(labors).find(labor => labor.active === true && labor.billableHours);
        if (activeLabor) {
          activeLaborName = activeLabor.laborName;
          console.log(`✓ Using active labor: ${activeLaborName}`);
        }
      } catch (error) {
        console.log('⚠ Could not read labor from JSON');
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

        // Search for the labor
        await newRoPage.laborNameSearchInput.waitFor({ state: 'visible', timeout: 10000 });
        await newRoPage.laborNameSearchInput.fill(activeLaborName);
        await newPage.waitForTimeout(1000);

        // Remove last letter with backspace to trigger dropdown
        await newRoPage.laborNameSearchInput.press('Backspace');
        await newPage.waitForTimeout(3000);

        // Select labor from dropdown
        const laborDropdownItem = newPage.locator("//li[@id='item-0' and @data-container='e-serviceItem-local-labor']").last();
        await laborDropdownItem.waitFor({ timeout: 10000 });
        await laborDropdownItem.click({ force: true });
        await newPage.waitForTimeout(3000);
        console.log('✓ Labor added to RO');
      }

      console.log('\n=== Step 3: Update Discount from RO Modal ===');

      // Create new DiscountPage instance for the RO tab
      const roDiscountPage = new DiscountPage(newPage);

      // Click on discount overlay to open modal in RO
      const discountOverlay = newPage.locator("//div[@class='pl-0 autocomplete-input-wrapper form-group flex-column float-label autocomplete-disabled disabled']//div[@class='input-click-overlay ng-star-inserted']");
      await discountOverlay.waitFor({ state: 'visible', timeout: 10000 });
      await discountOverlay.click();
      await newPage.waitForTimeout(2000);
      console.log('✓ Opened discount modal from RO');

      // Update discount fields in RO modal
      await roDiscountPage.updateDiscountFromRO(scenario.roUpdates);
      await newPage.waitForTimeout(1000);

      // Get updated values from modal
      const updatedPercentage = await roDiscountPage.percentageValueInput.inputValue();
      const updatedMaxDiscount = await roDiscountPage.maxDiscountInput.inputValue();
      const updatedDesc = await roDiscountPage.discountDescriptionInput.inputValue();

      console.log(`✓ Updated Percentage: ${updatedPercentage}%`);
      console.log(`✓ Updated Max Discount: $${updatedMaxDiscount}`);
      console.log(`✓ Updated Description: ${updatedDesc}`);

      // Check "Update Across Application" checkbox
      await roDiscountPage.clickUpdateAcrossApplication();
      await newPage.waitForTimeout(2000);
      console.log('✓ Checked "Update Across Application"');

      // Save the discount using modal save button
      const discountModalSaveButton = newPage.locator("//button[@id='discount-save-btn']");
      await discountModalSaveButton.waitFor({ state: 'visible', timeout: 10000 });
      await discountModalSaveButton.click();
      await newPage.waitForTimeout(3000);
      console.log('✓ Discount saved from RO modal');

      console.log('\n=== Step 4: Verify Updates in Catalog ===');

      // Switch back to main window
      await page.bringToFront();
      await page.waitForTimeout(1000);

      // Navigate to catalog discounts
      await discountPage.navigateToCatalogDiscounts();
      await page.waitForTimeout(2000);

      // Search and select the discount
      await discountPage.searchAndSelect(discountData.discountName);
      await page.waitForTimeout(2000);
      console.log('✓ Opened discount from catalog');

      // Verify updates
      const catalogPercentageRaw = await discountPage.percentageValueInput.inputValue();
      const catalogPercentage = catalogPercentageRaw.replace('%', '').trim();
      const catalogMaxDiscount = await discountPage.maxDiscountInput.inputValue();
      const catalogDesc = await discountPage.discountDescriptionInput.inputValue();

      console.log(`\nCatalog Values After Update:`);
      console.log(`Percentage: ${catalogPercentage}%`);
      console.log(`Max Discount: $${catalogMaxDiscount}`);
      console.log(`Description: ${catalogDesc}`);

      // Assertions - Verify updated fields
      expect(catalogPercentage).toBe(scenario.roUpdates.percentageValue);
      console.log('✓ Percentage value updated correctly in catalog');

      expect(catalogMaxDiscount).toBe(scenario.roUpdates.maxDiscount);
      console.log('✓ Max discount updated correctly in catalog');

      expect(catalogDesc).toBe(scenario.roUpdates.description);
      console.log('✓ Description updated correctly in catalog');

      // Verify unchanged fields
      const catalogDiscountName = await discountPage.discountNameInput.inputValue();
      expect(catalogDiscountName).toBe(discountData.discountName);
      console.log(`✓ Discount name unchanged: ${catalogDiscountName}`);

      const catalogActiveStatus = await discountPage.activeToggle.isChecked();
      expect(catalogActiveStatus).toBe(discountData.active !== false);
      console.log(`✓ Active status unchanged: ${catalogActiveStatus ? 'Active' : 'Inactive'}`);

      // Verify internal notes if they exist in updates
      if (scenario.roUpdates.internalNotes) {
        const catalogNotes = await discountPage.internalNotesInput.inputValue();
        expect(catalogNotes).toBe(scenario.roUpdates.internalNotes);
        console.log(`✓ Internal notes updated: ${catalogNotes}`);
      } else {
        // Verify original notes are preserved
        const catalogNotes = await discountPage.internalNotesInput.inputValue();
        expect(catalogNotes).toBe(discountData.internalNotes || '');
        console.log(`✓ Internal notes unchanged: ${catalogNotes || '(empty)'}`);
      }

      // Close the discount modal
      await discountPage.cancelButton.click();
      await page.waitForTimeout(1000);

      // Save discount data to JSON
      discountJsonHelper.write(scenario.jsonKey, {
        discountName: discountData.discountName,
        initialPercentage: discountData.percentageValue,
        updatedPercentage: scenario.roUpdates.percentageValue,
        initialMaxDiscount: discountData.maxDiscount,
        updatedMaxDiscount: scenario.roUpdates.maxDiscount,
        timestamp: new Date().toISOString()
      });

      console.log('\n✓ All validations passed');
      console.log('✓ Discount updates from RO successfully propagated to Catalog');

      // Close the RO tab
      await newPage.close();
      await page.waitForTimeout(1000);
    });
  }
});

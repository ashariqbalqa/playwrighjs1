const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { DiscountPage } = require('../../pages/catalog/DiscountPage');
const { ROPage } = require('../../pages/ro/ROPage');
const JSONHelper = require('../../utilities/jsonHelper');
const scenariosData = require('../../test-data/catalog/scenarios/discount-dollar-update-across-app-scenarios.json');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const discountJsonHelper = new JSONHelper('catalog/output/discounts.json');
const vehicleJsonHelper = new JSONHelper('vehicles/output/vehicles.json');
const laborJsonHelper = new JSONHelper('catalog/output/labors.json');
const scenarios = scenariosData.scenarios;

test.setTimeout(120000);

test.describe('Dollar Discount Update Across Application Tests', () => {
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
    test(`Verify Dollar Discount Update from RO Propagates to Catalog`, async () => {
      const discountPage = new DiscountPage(page);
      const roPage = new ROPage(page);
      
      const timestamp = Date.now();
      const random = Math.floor(Math.random() * 10000);

      console.log('\n=== Step 1: Create Dollar Discount in Catalog ===');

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

      // Fill discount amount
      await discountPage.discountAmountInput.clear();
      await discountPage.discountAmountInput.fill(discountData.discountAmount);
      await page.waitForTimeout(500);

      // Select dates
      await discountPage.startDateField.click();
      await page.waitForTimeout(1000);
      await discountPage.startDateField.click();
      await page.waitForTimeout(500);
      await discountPage.selectTodayDate();

      await discountPage.endDateField.click();
      await page.waitForTimeout(1000);
      await discountPage.endDateField.click();
      await page.waitForTimeout(500);
      await discountPage.selectTodayDate();

      // Fill description and notes
      if (discountData.description) {
        await discountPage.discountDescriptionInput.fill(discountData.description);
        await page.waitForTimeout(500);
      }

      if (discountData.internalNotes) {
        await discountPage.internalNotesInput.fill(discountData.internalNotes);
        await page.waitForTimeout(500);
      }

      // Save discount
      await discountPage.saveButton.click();
      await page.waitForTimeout(3000);

      console.log(`✓ Discount Name: ${discountData.discountName}`);
      console.log(`✓ Initial Dollar Amount: $${discountData.discountAmount}`);
      console.log(`✓ Initial Description: ${discountData.description}`);
      console.log('✓ Dollar discount created successfully in Catalog');

      console.log('\n=== Step 2: Open RO and Add Discount + Labor ===');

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

      // Get active labor from JSON first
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
        await newPage.waitForTimeout(3000);
        console.log('✓ Labor added to RO in row 1');

        // Wait for second row to appear
        await newPage.waitForTimeout(2000);
      }

      // Add Discount in second row (row 1)
      await newRoPage.serviceLineItemTypeDropdown(0, 1).waitFor({ state: 'visible', timeout: 15000 });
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
      console.log('✓ Discount added to RO in row 2');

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

      console.log('\n=== Step 3: Update Dollar Discount from RO Modal ===');

      // Create new DiscountPage instance for the RO tab
      const roDiscountPage = new DiscountPage(newPage);

      // Click on discount overlay to open modal in RO (now in row 2)
      const discountOverlay = newPage.locator("(//div[@class='pl-0 autocomplete-input-wrapper form-group flex-column float-label autocomplete-disabled disabled']//div[@class='input-click-overlay ng-star-inserted'])[2]");
      await discountOverlay.waitFor({ state: 'visible', timeout: 10000 });
      await discountOverlay.click();
      await newPage.waitForTimeout(2000);
      console.log('✓ Opened discount modal from RO');

      // Update discount fields in RO modal
      await roDiscountPage.updateDiscountFromRO(scenario.roUpdates);
      await newPage.waitForTimeout(1000);

      // Get updated values from modal
      const updatedAmountRaw = await roDiscountPage.discountAmountInput.inputValue();
      const updatedAmount = updatedAmountRaw.replace('$', '').trim();
      const updatedDesc = await roDiscountPage.discountDescriptionInput.inputValue();

      console.log(`✓ Updated Dollar Amount: $${updatedAmount}`);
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
      const catalogAmountRaw = await discountPage.discountAmountInput.inputValue();
      const catalogAmount = catalogAmountRaw.replace('$', '').trim();
      const catalogDesc = await discountPage.discountDescriptionInput.inputValue();

      console.log(`\nCatalog Values After Update:`);
      console.log(`Dollar Amount: $${catalogAmount}`);
      console.log(`Description: ${catalogDesc}`);

      // Assertions - Verify updated fields
      expect(catalogAmount).toBe(scenario.roUpdates.discountAmount);
      console.log('✓ Dollar amount updated correctly in catalog');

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
        initialAmount: discountData.discountAmount,
        updatedAmount: scenario.roUpdates.discountAmount,
        timestamp: new Date().toISOString()
      });

      console.log('\n✓ All validations passed');
      console.log('✓ Dollar discount updates from RO successfully propagated to Catalog');

      // Close the RO tab
      await newPage.close();
      await page.waitForTimeout(1000);
    });
  }
});

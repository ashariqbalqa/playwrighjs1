const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { TirePage } = require('../../pages/catalog/TirePage');
const { ROPage } = require('../../pages/ro/ROPage');
const JSONHelper = require('../../utilities/jsonHelper');
const scenariosData = require('../../test-data/catalog/scenarios/tire-update-across-app-scenarios.json');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const tiresJsonHelper = new JSONHelper('catalog/output/tires.json');
const vehicleJsonHelper = new JSONHelper('vehicles/output/vehicles.json');
const scenarios = scenariosData.scenarios;

test.setTimeout(120000);

test.describe('Tire Update Across Application Tests', () => {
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
    test(`Verify Tire Update from RO Propagates to Catalog`, async () => {
      const tirePage = new TirePage(page);
      const roPage = new ROPage(page);
      
      const timestamp = Date.now();

      console.log('\n=== Step 1: Create Tire in Catalog ===');

      // Build tire data from scenario with unique model name
      const tireData = {
        ...scenario.tireData,
        partNumber: `UAA-TIRE-${timestamp}`,
        model: `UAA ${scenario.tireData.model} ${timestamp}`
      };

      // Navigate to tires and create tire
      await tirePage.navigateToCatalogTires();
      await tirePage.clickAddTireButton();

      // Fill tire details
      await tirePage.fillTireDetails(tireData);

      console.log(`✓ Tire: ${tireData.brand} ${tireData.model}`);
      console.log(`✓ Size: ${tireData.width}/${tireData.aspectRatio}R${tireData.rimDiameter}`);
      console.log(`✓ Initial Cost: $${tireData.cost}`);
      console.log(`✓ Initial Price: $${tireData.price}`);
      console.log(`✓ Initial Default Qty: ${tireData.defaultQuantity}`);
      console.log(`✓ Initial Description: ${tireData.description}`);

      // Save tire
      await tirePage.clickSave();
      await page.waitForTimeout(3000);
      
      // Verify success toast
      const toastText = await tirePage.getSuccessToastText();
      expect(toastText).toContain('Tire created');
      console.log('✓ Tire created successfully in Catalog');

      console.log('\n=== Step 2: Open RO and Add Tire ===');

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

      // Select Tire line item type
      try {
        await newRoPage.serviceLineItemTypeDropdown(0, 0).click();
        await newPage.waitForTimeout(1000);
        
        const tireOption = newPage.locator("//li[contains(@id,'item-estimate-service-item-type-')]//div[contains(text(),'Tire')]").first();
        await tireOption.click();
        await newPage.waitForTimeout(2000);
        console.log('✓ Tire line item type selected');
      } catch (error) {
        console.log('Line item type selection error:', error.message);
      }

      // Search for the tire
      const tireSearchInput = newPage.locator("//input[@placeholder='Enter tire name*']");
      await tireSearchInput.waitFor({ state: 'visible', timeout: 10000 });
      await tireSearchInput.fill(tireData.model);
      await newPage.waitForTimeout(1500);

      // Remove last letter with backspace to trigger dropdown
      await tireSearchInput.press('Backspace');
      await newPage.waitForTimeout(2000);

      // Select tire from dropdown
      const tireItem = newPage.locator("//ul[@id='ac-estimate-service-item-name-list-0-0']//li[@id='item-0']").first();
      await tireItem.click();
      await newPage.waitForTimeout(2000);
      
      // Verify tire was added with initial values in RO line item
      const roLinePriceInput = newPage.locator("//input[@id='estimate-service-item-price-0-0']");
      const roLineQtyInput = newPage.locator("//input[@id='estimate-service-item-qty-0-0']");
      
      const roLineInitialPrice = (await roLinePriceInput.inputValue()).replace(/[$,]/g, '').trim();
      const roLineInitialQty = (await roLineQtyInput.inputValue()).replace(/[$,]/g, '').trim();
      
      expect(parseFloat(roLineInitialPrice)).toBe(parseFloat(tireData.price));
      expect(parseFloat(roLineInitialQty)).toBe(parseFloat(tireData.defaultQuantity));
      console.log('✓ Tire added to RO');

      console.log('\n=== Step 3: Update Tire from RO Modal ===');

      // Create new TirePage instance for the RO tab
      const roTirePage = new TirePage(newPage);

      // Click on tire title to open tire modal in RO
      await roTirePage.tireTitleInRO.click();
      await newPage.waitForTimeout(2000);
      console.log('✓ Opened tire modal from RO');

      // Update tire fields in RO modal
      await roTirePage.updateTireFromRO(scenario.roUpdates);
      await newPage.waitForTimeout(1000);

      // Get updated values from modal
      const updatedCostRaw = await roTirePage.costInput.inputValue();
      const updatedPriceRaw = await roTirePage.priceInput.inputValue();
      const updatedQtyRaw = await roTirePage.defaultQuantityInput.inputValue();
      const updatedDesc = await roTirePage.partDescriptionInput.inputValue();

      // Clean currency formatting (remove $ and format to match expected values)
      const updatedCost = updatedCostRaw.replace(/[$,]/g, '').trim();
      const updatedPrice = updatedPriceRaw.replace(/[$,]/g, '').trim();
      const updatedQty = updatedQtyRaw.replace(/[$,]/g, '').trim();

      console.log(`✓ Updated Cost: ${updatedCostRaw} (cleaned: ${updatedCost})`);
      console.log(`✓ Updated Price: ${updatedPriceRaw} (cleaned: ${updatedPrice})`);
      console.log(`✓ Updated Default Qty: ${updatedQty}`);
      console.log(`✓ Updated Description: ${updatedDesc}`);

      // Verify updated values match what we entered
      expect(parseFloat(updatedCost)).toBe(parseFloat(scenario.roUpdates.cost));
      expect(parseFloat(updatedPrice)).toBe(parseFloat(scenario.roUpdates.price));
      expect(parseFloat(updatedQty)).toBe(parseFloat(scenario.roUpdates.defaultQuantity));
      expect(updatedDesc).toBe(scenario.roUpdates.description);
      console.log('✓ Updated values verified in RO modal');

      // Check "Update Across Application" checkbox
      await roTirePage.updateAcrossApplicationCheckbox.waitFor({ state: 'visible', timeout: 5000 });
      expect(await roTirePage.updateAcrossApplicationCheckbox.isVisible()).toBeTruthy();
      await roTirePage.clickUpdateAcrossApplication();
      console.log('✓ Checked "Update Across Application"');

      // Save the tire
      await roTirePage.tireModalSaveButton.click();
      await newPage.waitForTimeout(3000);
      console.log('✓ Tire saved from RO modal');

      console.log('\n=== Step 4: Verify Updates in Catalog ===');

      // Switch back to main window
      await page.bringToFront();
      await page.waitForTimeout(1000);

      // Navigate to catalog tires
      await tirePage.navigateToCatalogTires();
      await page.waitForTimeout(1000);

      // Search for the tire
      await tirePage.searchInput.fill(tireData.model);
      await page.waitForTimeout(1500);
      
      // Remove last letter with backspace to trigger dropdown
      await tirePage.searchInput.press('Backspace');
      await page.waitForTimeout(2000);

      // Click on the tire to open it
      await tirePage.firstTireInList.click();
      await page.waitForTimeout(2000);
      console.log('✓ Opened tire in catalog');

      // Get values from catalog
      const catalogCostRaw = await tirePage.costInput.inputValue();
      const catalogPriceRaw = await tirePage.priceInput.inputValue();
      const catalogQtyRaw = await tirePage.defaultQuantityInput.inputValue();
      const catalogDesc = await tirePage.partDescriptionInput.inputValue();

      // Clean currency formatting
      const catalogCost = catalogCostRaw.replace(/[$,]/g, '').trim();
      const catalogPrice = catalogPriceRaw.replace(/[$,]/g, '').trim();
      const catalogQty = catalogQtyRaw.replace(/[$,]/g, '').trim();

      console.log('\n=== Verification ===');
      console.log(`Catalog Cost: ${catalogCostRaw} | Expected: ${updatedCostRaw}`);
      console.log(`Catalog Price: ${catalogPriceRaw} | Expected: ${updatedPriceRaw}`);
      console.log(`Catalog Qty: ${catalogQty} | Expected: ${updatedQty}`);
      console.log(`Catalog Desc: ${catalogDesc} | Expected: ${updatedDesc}`);

      // Verify all fields match (compare as floats to handle formatting differences)
      expect(parseFloat(catalogCost)).toBe(parseFloat(updatedCost));
      expect(parseFloat(catalogPrice)).toBe(parseFloat(updatedPrice));
      expect(parseFloat(catalogQty)).toBe(parseFloat(updatedQty));
      expect(catalogDesc).toBe(updatedDesc);
      console.log('✓ All fields verified - Update propagated successfully!');

      // Save to JSON
      tiresJsonHelper.write(scenario.jsonKey, {
        brand: tireData.brand,
        model: tireData.model,
        partNumber: tireData.partNumber,
        size: `${tireData.width}/${tireData.aspectRatio}R${tireData.rimDiameter}`,
        initialCost: tireData.cost,
        initialPrice: tireData.price,
        initialQty: tireData.defaultQuantity,
        initialDesc: tireData.description,
        updatedCost: updatedCost,
        updatedPrice: updatedPrice,
        updatedQty: updatedQty,
        updatedDesc: updatedDesc,
        catalogCost: catalogCost,
        catalogPrice: catalogPrice,
        catalogQty: catalogQty,
        catalogDesc: catalogDesc,
        updatePropagated: catalogCost === updatedCost && catalogPrice === updatedPrice && 
                          catalogQty === updatedQty && catalogDesc === updatedDesc,
        timestamp: new Date().toISOString()
      });

      console.log('✓ Test completed successfully');

      // Close RO tab
      await newPage.close();
    });
  }
});

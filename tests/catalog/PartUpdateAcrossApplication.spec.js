const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { PartPage } = require('../../pages/catalog/PartPage');
const { ROPage } = require('../../pages/ro/ROPage');
const JSONHelper = require('../../utilities/jsonHelper');
const scenariosData = require('../../test-data/catalog/scenarios/part-update-across-app-scenarios.json');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const partsJsonHelper = new JSONHelper('catalog/output/parts.json');
const vehicleJsonHelper = new JSONHelper('vehicles/output/vehicles.json');
const scenarios = scenariosData.scenarios;

test.setTimeout(120000);

test.describe('Part Update Across Application Tests', () => {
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
    test(`Verify Part Update from RO Propagates to Catalog`, async () => {
      const partPage = new PartPage(page);
      const roPage = new ROPage(page);
      
      const timestamp = Date.now();
      const random = Math.floor(Math.random() * 10000);

      console.log('\n=== Step 1: Create Part in Catalog ===');

      // Build part data from scenario
      const partData = {
        ...scenario.partData,
        partName: `${scenario.partData.partName} ${timestamp}`,
        partNumber: `${scenario.partData.partNumber}-${timestamp}`,
        supplier: `Supplier-UpdateAcrossApp-${timestamp}-${random}`
      };

      // Navigate to parts and create part
      await partPage.navigateToCatalogParts();
      await partPage.clickAddPartButton();

      // Fill part details
      await partPage.fillPartDetails(partData);

      console.log(`✓ Part Name: ${partData.partName}`);
      console.log(`✓ Initial Cost: $${partData.cost}`);
      console.log(`✓ Initial Price: $${partData.price}`);
      console.log(`✓ Initial Default Qty: ${partData.defaultQty}`);
      console.log(`✓ Initial Description: ${partData.description}`);

      // Save part
      await partPage.clickSave();
      await page.waitForTimeout(3000);
      console.log('✓ Part created successfully in Catalog');

      console.log('\n=== Step 2: Open RO and Add Part ===');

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

      // Select part from dropdown
      const partItem = newPage.locator("//ul[@id='ac-estimate-service-item-name-list-0-0']//li[@id='item-0']").first();
      await partItem.click();
      await newPage.waitForTimeout(2000);
      console.log('✓ Part added to RO');

      console.log('\n=== Step 3: Update Part from RO Modal ===');

      // Create new PartPage instance for the RO tab
      const roPartPage = new PartPage(newPage);

      // Click on part title to open part modal in RO
      await roPartPage.partTitleInRO.click();
      await newPage.waitForTimeout(2000);
      console.log('✓ Opened part modal from RO');

      // Update part fields in RO modal
      await roPartPage.updatePartFromRO(scenario.roUpdates);
      await newPage.waitForTimeout(1000);

      // Get updated values from modal
      const updatedCost = await roPartPage.costInput.inputValue();
      const updatedPrice = await roPartPage.priceInput.inputValue();
      const updatedQty = await roPartPage.defaultQuantityInput.inputValue();
      const updatedDesc = await roPartPage.partDescriptionInput.inputValue();

      console.log(`✓ Updated Cost: $${updatedCost}`);
      console.log(`✓ Updated Price: $${updatedPrice}`);
      console.log(`✓ Updated Default Qty: ${updatedQty}`);
      console.log(`✓ Updated Description: ${updatedDesc}`);

      // Check "Update Across Application" checkbox
      await roPartPage.clickUpdateAcrossApplication();
      console.log('✓ Checked "Update Across Application"');

      // Save the part
      await roPartPage.clickSave();
      await newPage.waitForTimeout(3000);
      console.log('✓ Part saved from RO modal');

      console.log('\n=== Step 4: Verify Updates in Catalog ===');

      // Switch back to main window
      await page.bringToFront();
      await page.waitForTimeout(1000);

      // Navigate to catalog parts
      await partPage.navigateToCatalogParts();
      await page.waitForTimeout(1000);

      // Search for the part
      await partPage.searchInput.fill(partData.partName);
      await page.waitForTimeout(1500);
      
      // Remove last letter with backspace to trigger dropdown
      await partPage.searchInput.press('Backspace');
      await page.waitForTimeout(2000);

      // Click on the part to open it
      await partPage.firstPartInList.click();
      await page.waitForTimeout(2000);
      console.log('✓ Opened part in catalog');

      // Get values from catalog
      const catalogCost = await partPage.costInput.inputValue();
      const catalogPrice = await partPage.priceInput.inputValue();
      const catalogQty = await partPage.defaultQuantityInput.inputValue();
      const catalogDesc = await partPage.partDescriptionInput.inputValue();

      console.log('\n=== Verification ===');
      console.log(`Catalog Cost: $${catalogCost} | Expected: $${updatedCost}`);
      console.log(`Catalog Price: $${catalogPrice} | Expected: $${updatedPrice}`);
      console.log(`Catalog Qty: ${catalogQty} | Expected: ${updatedQty}`);
      console.log(`Catalog Desc: ${catalogDesc} | Expected: ${updatedDesc}`);

      // Verify all fields match
      expect(catalogCost).toBe(updatedCost);
      expect(catalogPrice).toBe(updatedPrice);
      expect(catalogQty).toBe(updatedQty);
      expect(catalogDesc).toBe(updatedDesc);
      console.log('✓ All fields verified - Update propagated successfully!');

      // Save to JSON
      partsJsonHelper.write(scenario.jsonKey, {
        partName: partData.partName,
        partNumber: partData.partNumber,
        initialCost: partData.cost,
        initialPrice: partData.price,
        initialQty: partData.defaultQty,
        initialDesc: partData.description,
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

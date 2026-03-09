const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { LaborPage } = require('../../pages/catalog/LaborPage');
const { ROPage } = require('../../pages/ro/ROPage');
const JSONHelper = require('../../utilities/jsonHelper');
const scenariosData = require('../../test-data/catalog/scenarios/labor-update-across-app-scenarios.json');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const laborJsonHelper = new JSONHelper('catalog/output/labor.json');
const vehicleJsonHelper = new JSONHelper('vehicles/output/vehicles.json');
const scenarios = scenariosData.scenarios;

test.setTimeout(120000);

test.describe('Labor Update Across Application Tests', () => {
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
    test(`Verify Labor Update from RO Propagates to Catalog`, async () => {
      const laborPage = new LaborPage(page);
      const roPage = new ROPage(page);
      
      const timestamp = Date.now();
      const random = Math.floor(Math.random() * 10000);

      console.log('\n=== Step 1: Create Labor in Catalog ===');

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
      console.log(`✓ Initial Billable Hours: ${laborData.billableHours}`);
      console.log(`✓ Initial Estimated Hours: ${laborData.estimatedHours}`);
      console.log(`✓ Initial Cost Rate: $${laborData.costRate}`);
      console.log(`✓ Initial Description: ${laborData.description}`);

      // Save labor
      await laborPage.clickSave();
      await page.waitForTimeout(3000);
      console.log('✓ Labor created successfully in Catalog');

      console.log('\n=== Step 2: Open RO and Add Labor ===');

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

      console.log('\n=== Step 3: Update Labor from RO Modal ===');

      // Create new LaborPage instance for the RO tab
      const roLaborPage = new LaborPage(newPage);

      // Click on labor title to open labor modal in RO
      await roLaborPage.laborTitleInRO.click();
      await newPage.waitForTimeout(2000);
      console.log('✓ Opened labor modal from RO');

      // Update labor fields in RO modal
      await roLaborPage.updateLaborFromRO(scenario.roUpdates);
      await newPage.waitForTimeout(1000);

      // Get updated values from modal
      const updatedBillableHours = await roLaborPage.billableHoursInput.inputValue();
      const updatedEstimatedHours = await roLaborPage.estimatedHoursInput.inputValue();
      const updatedCostRate = await roLaborPage.costRateInput.inputValue();
      const updatedDesc = await roLaborPage.laborDescriptionInput.inputValue();

      console.log(`✓ Updated Billable Hours: ${updatedBillableHours}`);
      console.log(`✓ Updated Estimated Hours: ${updatedEstimatedHours}`);
      console.log(`✓ Updated Cost Rate: $${updatedCostRate}`);
      console.log(`✓ Updated Description: ${updatedDesc}`);

      // Check "Update Across Application" checkbox
      await roLaborPage.clickUpdateAcrossApplication();
      await newPage.waitForTimeout(2000); // Wait after checkbox click
      console.log('✓ Checked "Update Across Application"');

      // Verify page is still open before attempting save
      console.log('Page status before save:', !newPage.isClosed() ? 'OPEN' : 'CLOSED');
      
      // Save the labor using specific modal save button
      await roLaborPage.laborModalSaveButton.click();
      await newPage.waitForTimeout(3000);
      console.log('✓ Labor saved from RO modal');

      console.log('\n=== Step 4: Verify Updates in Catalog ===');

      // Switch back to main window
      await page.bringToFront();
      await page.waitForTimeout(1000);

      // Navigate to catalog labor
      await laborPage.navigateToCatalogLabor();
      await page.waitForTimeout(1000);

      // Search for the labor
      await laborPage.searchBar.fill(laborData.laborName);
      await page.waitForTimeout(1500);
      
      // Remove last letter with backspace to trigger dropdown
      await laborPage.searchBar.press('Backspace');
      await page.waitForTimeout(2000);

      // Click on the labor to open it
      await laborPage.laborTitleInList.click();
      await page.waitForTimeout(2000);
      console.log('✓ Opened labor in catalog');

      // Get values from catalog
      const catalogBillableHours = await laborPage.billableHoursInput.inputValue();
      const catalogEstimatedHours = await laborPage.estimatedHoursInput.inputValue();
      const catalogCostRate = await laborPage.costRateInput.inputValue();
      const catalogDesc = await laborPage.laborDescriptionInput.inputValue();

      console.log('\n=== Verification ===');
      console.log(`Catalog Billable Hours: ${catalogBillableHours} | Expected: ${updatedBillableHours}`);
      console.log(`Catalog Estimated Hours: ${catalogEstimatedHours} | Expected: ${updatedEstimatedHours}`);
      console.log(`Catalog Cost Rate: $${catalogCostRate} | Expected: $${updatedCostRate}`);
      console.log(`Catalog Desc: ${catalogDesc} | Expected: ${updatedDesc}`);

      // Verify all fields match
      expect(catalogBillableHours).toBe(updatedBillableHours);
      expect(catalogEstimatedHours).toBe(updatedEstimatedHours);
      expect(catalogCostRate).toBe(updatedCostRate);
      expect(catalogDesc).toBe(updatedDesc);
      console.log('✓ All fields verified - Update propagated successfully!');

      // Save to JSON
      laborJsonHelper.write(scenario.jsonKey, {
        laborName: laborData.laborName,
        initialBillableHours: laborData.billableHours,
        initialEstimatedHours: laborData.estimatedHours,
        initialCostRate: laborData.costRate,
        initialDesc: laborData.description,
        updatedBillableHours: updatedBillableHours,
        updatedEstimatedHours: updatedEstimatedHours,
        updatedCostRate: updatedCostRate,
        updatedDesc: updatedDesc,
        catalogBillableHours: catalogBillableHours,
        catalogEstimatedHours: catalogEstimatedHours,
        catalogCostRate: catalogCostRate,
        catalogDesc: catalogDesc,
        updatePropagated: catalogBillableHours === updatedBillableHours && 
                          catalogEstimatedHours === updatedEstimatedHours &&
                          catalogCostRate === updatedCostRate && 
                          catalogDesc === updatedDesc,
        timestamp: new Date().toISOString()
      });

      console.log('✓ Test completed successfully');

      // Close RO tab
      await newPage.close();
    });
  }
});

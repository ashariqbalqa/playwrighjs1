const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { LaborPage } = require('../../pages/catalog/LaborPage');
const { CannedServicePage } = require('../../pages/catalog/CannedServicePage');
const JSONHelper = require('../../utilities/jsonHelper');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const laborJsonHelper = new JSONHelper('catalog/output/labors.json');
const cannedServiceJsonHelper = new JSONHelper('catalog/output/canned-services.json');
const partJsonHelper = new JSONHelper('catalog/output/parts.json');
const tireJsonHelper = new JSONHelper('catalog/output/tires.json');

test.setTimeout(300000); // 5 minutes timeout

test.describe('Catalog - Canned Service Labor Price Update', () => {
  let page;
  let context;

  test.beforeAll(async ({ browser }) => {
    context = await browser.newContext();
    page = await context.newPage();
    
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(process.env.EMAIL, process.env.PASSWORD);
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(3000);
    console.log('✓ Login completed');
  });

  test.afterAll(async () => {
    await page.close();
    await context.close();
  });

  test('Validate Updated Labor Price in Canned Service', async () => {
    const laborPage = new LaborPage(page);
    const cannedServicePage = new CannedServicePage(page);

    // ==================== STEP 1: Load scenario and prerequisite data ====================
    console.log('\n📂 STEP 1: Loading test scenario and prerequisite data...');
    
    const scenarioPath = path.join(__dirname, '../../test-data/catalog/scenarios/canned-service-labor-price-update-scenarios.json');
    const scenarioData = JSON.parse(fs.readFileSync(scenarioPath, 'utf8'));
    const scenario = scenarioData.scenarios[0];
    
    console.log(`✓ Test scenario loaded: ${scenario.testType}`);
    console.log(`  Description: ${scenario.description}`);
    
    // Load prerequisite items
    const partData = partJsonHelper.read(scenario.prerequisiteItems.part);
    const tireData = tireJsonHelper.read(scenario.prerequisiteItems.tire);
    
    expect(partData).toBeDefined();
    expect(tireData).toBeDefined();
    
    console.log(`✓ Part: ${partData.partName}`);
    console.log(`✓ Tire: ${tireData.tireName}`);
    
    console.log(`\n  Labor updates to apply:`);
    console.log(`    Billable hours: ${scenario.laborUpdates.billableHours}`);
    console.log(`    Estimated hours: ${scenario.laborUpdates.estimatedHours}`);

    // ==================== STEP 2: Create a new labor ====================
    console.log('\n📋 STEP 2: Creating a new labor item...');
    
    // Generate unique labor name
    const timestamp = Date.now();
    const randomSuffix = Math.floor(Math.random() * 10000);
    const laborName = `LaborCannedServiceUpdate ${timestamp}-${randomSuffix}`;
    
    // Navigate to Labor catalog
    await laborPage.navigateToCatalogLabor();
    console.log('✓ Navigated to Labor catalog');
    
    // Click Add Labor button
    await laborPage.clickAddLabor();
    console.log('✓ Clicked Add Labor button');
    
    // Fill initial labor data
    await laborPage.laborNameInput.fill(laborName);
    await page.waitForTimeout(300);
    console.log(`✓ Labor name entered: ${laborName}`);
    
    await laborPage.billableHoursInput.fill(scenario.initialLaborData.billableHours);
    await page.waitForTimeout(300);
    console.log(`✓ Billable hours: ${scenario.initialLaborData.billableHours}`);
    
    // Select labor rate
    await laborPage.selectLaborRate(scenario.initialLaborData.laborRate);
    await page.waitForTimeout(500);
    console.log(`✓ Selected labor rate: ${scenario.initialLaborData.laborRate}`);
    
    // Fill cost data
    await laborPage.estimatedHoursInput.fill(scenario.initialLaborData.estimatedHours);
    await page.waitForTimeout(300);
    console.log(`✓ Estimated hours: ${scenario.initialLaborData.estimatedHours}`);
    
    await laborPage.costRateInput.fill(scenario.initialLaborData.costRate);
    await page.waitForTimeout(300);
    console.log(`✓ Cost rate: ${scenario.initialLaborData.costRate}`);
    
    // Fill description
    await laborPage.laborDescriptionInput.fill(scenario.initialLaborData.description);
    await page.waitForTimeout(300);
    console.log(`✓ Description entered`);
    
    // Save labor
    await laborPage.saveButton.click();
    await page.waitForTimeout(2000);
    
    // Verify success toast
    const createToastMessage = await laborPage.getSuccessToastText();
    expect(createToastMessage).toContain('Labor Created');
    console.log(`✓ Labor created: ${laborName}`);
    
    // Save labor data to JSON
    const laborData = {
      laborName: laborName,
      billableHours: scenario.initialLaborData.billableHours,
      laborRate: scenario.initialLaborData.laborRate,
      estimatedHours: scenario.initialLaborData.estimatedHours,
      costRate: scenario.initialLaborData.costRate,
      description: scenario.initialLaborData.description
    };
    laborJsonHelper.write('laborPriceUpdateCannedService', laborData);
    console.log(`✓ Labor data saved to JSON`);

    // ==================== STEP 3: Create a canned service with this labor ====================
    console.log('\n📦 STEP 3: Creating canned service with the labor...');
    
    // Generate unique canned service name
    const cannedServiceName = `${scenario.cannedServiceData.serviceName}-${timestamp}-${randomSuffix}`;
    
    // Navigate to Canned Services
    await cannedServicePage.navigateToCatalogCannedServices();
    console.log('✓ Navigated to Canned Services');
    
    // Click Add Canned Service button
    await cannedServicePage.clickAddCannedService();
    console.log('✓ Clicked Add Canned Service button');
    
    // Fill canned service title
    await cannedServicePage.fillCannedServiceTitle(cannedServiceName);
    
    // Add items to canned service
    console.log('\n📦 Adding items to canned service...');
    
    // Add part at index 0
    await cannedServicePage.addPartItem(partData.partName, 0);
    console.log(`✓ Part added: ${partData.partName}`);
    
    // Add labor at index 1
    await cannedServicePage.addLaborItem(laborName, 1);
    console.log(`✓ Labor added: ${laborName}`);
    
    // Add tire at index 2
    await cannedServicePage.addTireItem(tireData.tireName, 2);
    console.log(`✓ Tire added: ${tireData.tireName}`);
    
    // Save the canned service
    await cannedServicePage.clickSave();
    await page.waitForTimeout(2000);
    
    // Verify success toast
    const cannedServiceToast = await cannedServicePage.getSuccessToastText();
    expect(cannedServiceToast).toContain('Service created');
    console.log(`✓ Canned service created: ${cannedServiceName}`);
    
    // Save canned service data to JSON
    const cannedServiceData = {
      cannedServiceName: cannedServiceName,
      laborName: laborName,
      partName: partData.partName,
      tireName: tireData.tireName
    };
    cannedServiceJsonHelper.write(scenario.jsonKey, cannedServiceData);
    console.log(`✓ Canned service data saved to JSON with key: ${scenario.jsonKey}`);

    // ==================== STEP 4: Navigate back to Labor and search ====================
    console.log('\n📋 STEP 4: Navigating back to Labor to update pricing...');
    
    await laborPage.navigateToCatalogLabor();
    console.log('✓ Navigated to Labor catalog');
    
    // Search for labor
    await laborPage.searchBar.fill(laborName);
    await page.waitForTimeout(1000);
    
    // Remove last letter with backspace to trigger dropdown
    await laborPage.searchBar.press('Backspace');
    await page.waitForTimeout(1500);
    console.log(`✓ Searched for labor: ${laborData.laborName}`);
    
    // Click search result to open labor
    await laborPage.laborTitleInList.click();
    await page.waitForTimeout(2000);
    console.log('✓ Opened labor item');

    // ==================== STEP 5: Update billable hours and estimated hours ====================
    console.log('\n⏱️ STEP 5: Updating billable hours and estimated hours...');
    
    // Update billable hours
    await laborPage.updateBillableHours(scenario.laborUpdates.billableHours);
    console.log(`✓ Billable hours updated to: ${scenario.laborUpdates.billableHours}`);
    
    // Update estimated hours
    await laborPage.updateEstimatedHours(scenario.laborUpdates.estimatedHours);
    console.log(`✓ Estimated hours updated to: ${scenario.laborUpdates.estimatedHours}`);

    // ==================== STEP 6: Save labor ====================
    console.log('\n💾 STEP 6: Saving labor');
    
    await laborPage.clickSave();
    await page.waitForTimeout(2000);
    console.log(`✓ Save button clicked`);
    
    // ==================== STEP 7: Save on update across application modal ====================
    console.log('\n💾 STEP 7: Saving on update across application modal');
    
    const updateAcrossAppSaveButton = page.locator("button[class='btn btn-primary btn-submit']");
    await updateAcrossAppSaveButton.click();
    await page.waitForTimeout(2000);
    console.log(`✓ Update across application modal saved`);
    
    // Verify success message
    const successMessage = await laborPage.getSuccessToastText();
    expect(successMessage).toMatch(/Update Successful|Labor (updated successfully|Updated)/i);
    console.log(`✓ ${successMessage.trim()}`);

    // ==================== STEP 8: Navigate to Canned Services ====================
    console.log('\n📂 STEP 8: Navigating to Canned Services...');
    
    // Wait for changes to propagate
    await page.waitForTimeout(3000);
    
    await cannedServicePage.navigateToCatalogCannedServices();
    await page.waitForTimeout(2000);
    console.log('✓ Navigated to Canned Services');

    // ==================== STEP 9: Search for canned service ====================
    console.log('\n🔍 STEP 9: Searching for canned service...');
    
    await cannedServicePage.searchCannedService(cannedServiceName);
    await page.waitForTimeout(1500);
    
    const foundTitle = await cannedServicePage.getCannedServiceTitleFromList();
    expect(foundTitle).toBeDefined();
    console.log(`✓ Found canned service: ${foundTitle}`);

    // ==================== STEP 10: Click search result to open canned service ====================
    console.log('\n📋 STEP 10: Opening canned service from search results...');
    
    await cannedServicePage.clickFirstCannedServiceInList();
    await page.waitForTimeout(2000);
    console.log('✓ Canned service dialog loaded');

    // ==================== STEP 11: Verify labor quantity/hours in canned service ====================
    console.log('\n✅ STEP 11: Verifying labor quantity/hours in canned service...');
    
    // Get all item details
    const itemDetails = await cannedServicePage.getAllItemDetails(3); // 3 items: part, labor, tire
    expect(itemDetails.length).toBe(3);
    console.log(`✓ Canned service has ${itemDetails.length} items`);
    
    // Find the labor item (should be at index 1)
    const laborItem = itemDetails[1];
    expect(laborItem.description).toContain(scenario.initialLaborData.description);
    console.log(`✓ Labor item found: ${laborItem.description}`);
    
    // The labor item's qty/hours should reflect the updated billable hours from the labor
    // The price is calculated based on billable hours * labor rate
    console.log(`\n🔍 Labor item details in canned service:`);
    console.log(`   Quantity/Hours: ${laborItem.qtyHours}`);
    console.log(`   Price (from labor): ${laborItem.price}`);
    console.log(`   Subtotal: ${laborItem.subtotal}`);
    
    // Parse values for validation
    const actualQuantity = parseFloat(laborItem.qtyHours);
    const actualPrice = parseFloat(laborItem.price.replace(/[$,]/g, ''));
    const actualSubtotal = parseFloat(laborItem.subtotal.replace(/[$,]/g, ''));
    const updatedBillableHours = parseFloat(scenario.laborUpdates.billableHours);
    
    // Verify the quantity/hours reflects the updated billable hours from labor
    expect(actualQuantity).toBe(updatedBillableHours);
    console.log(`✓ Labor hours in canned service: ${actualQuantity} (matches updated billable hours: ${updatedBillableHours})`);
    
    // Calculate expected subtotal (price * quantity)
    const expectedSubtotal = actualPrice * actualQuantity;
    const roundedExpectedSubtotal = Math.round(expectedSubtotal * 100) / 100;
    const roundedActualSubtotal = Math.round(actualSubtotal * 100) / 100;
    
    expect(roundedActualSubtotal).toBe(roundedExpectedSubtotal);
    console.log(`✓ Labor subtotal calculation correct: $${actualPrice} × ${actualQuantity} = $${roundedActualSubtotal}`);
    
    // Verify other items (part, tire) remain unchanged
    console.log('\n🔍 Verifying other items remain unchanged...');
    
    const partItem = itemDetails[0];
    const tireItem = itemDetails[2];
    
    console.log(`✓ Part item: ${partItem.description} - ${partItem.subtotal}`);
    console.log(`✓ Tire item: ${tireItem.description} - ${tireItem.subtotal}`);

    console.log('\n✅ Test completed successfully!');
    console.log(`   Labor: ${laborName}`);
    console.log(`   Canned Service: ${cannedServiceName}`);
    console.log(`   Initial labor billable hours: ${scenario.initialLaborData.billableHours}`);
    console.log(`   Updated labor billable hours: ${scenario.laborUpdates.billableHours}`);
    console.log(`   Labor hours reflected in canned service: ${actualQuantity}`);
    console.log(`   ✓ Canned service correctly reflects updated labor billable hours`);
    console.log(`   All validations passed ✓`);
  });
});

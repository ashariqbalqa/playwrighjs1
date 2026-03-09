const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { ROPage } = require('../../pages/ro/ROPage');
const { CannedServicePage } = require('../../pages/catalog/CannedServicePage');
const JSONHelper = require('../../utilities/jsonHelper');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const cannedServiceJsonHelper = new JSONHelper('catalog/output/canned-services.json');
const customerJsonHelper = new JSONHelper('customers/output/customers.json');
const vehicleJsonHelper = new JSONHelper('vehicles/output/vehicles.json');
const partJsonHelper = new JSONHelper('catalog/output/parts.json');

test.setTimeout(300000); // 5 minutes timeout

test.describe('Catalog - Create Canned Service from RO', () => {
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

  test('Create Canned Service from RO and Search in Catalog', async () => {
    const roPage = new ROPage(page);
    const cannedServicePage = new CannedServicePage(page);

    // ==================== STEP 1: Load scenario and prerequisite data ====================
    console.log('\n📂 STEP 1: Loading test scenario and prerequisite data...');
    
    const scenarioPath = path.join(__dirname, '../../test-data/catalog/scenarios/canned-service-from-ro-scenarios.json');
    const scenarioData = JSON.parse(fs.readFileSync(scenarioPath, 'utf8'));
    const scenario = scenarioData.scenarios[0];
    
    console.log(`✓ Test scenario loaded: ${scenario.testType}`);
    console.log(`  Description: ${scenario.description}`);
    
    // Load prerequisite items
    const vehicleData = vehicleJsonHelper.read(scenario.prerequisiteItems.vehicle);
    const partData = partJsonHelper.read(scenario.prerequisiteItems.part);
    
    expect(vehicleData).toBeDefined();
    expect(partData).toBeDefined();
    
    // Use customer display name from vehicle data (customer-vehicle relationship)
    const customerDisplayName = vehicleData.customerDisplayName;
    
    console.log(`✓ Customer: ${customerDisplayName}`);
    console.log(`✓ Vehicle: ${vehicleData.vehicleYear} ${vehicleData.vehicleMake} ${vehicleData.vehicleModel}`);
    console.log(`✓ Part: ${partData.partName}`);

    // ==================== STEP 2: Create RO from plus button ====================
    console.log('\n➕ STEP 2: Creating RO from plus button...');
    
    await roPage.createROFromPlusButton();
    await page.waitForTimeout(3000);
    const roTab = await roPage.switchToTab(1);
    const roPageNewTab = new ROPage(roTab);
    console.log('✓ RO tab opened');
    
    // Get RO number
    const roNumber = await roPageNewTab.getRONumber();
    console.log(`✓ RO Number: RO-${roNumber}`);

    // ==================== STEP 3: Select customer and vehicle ====================
    console.log('\n👤 STEP 3: Selecting customer and vehicle...');
    
    // Select customer
    await roPageNewTab.selectCustomer(customerDisplayName, 0);
    console.log(`✓ Customer selected: ${customerDisplayName}`);
    
    // Select vehicle
    try {
      await roPageNewTab.vehicleInput.click();
      await roPageNewTab.vehicleSelectFromList(0).click();
      try {
        await roPageNewTab.vehicleConfirmButton.click({ timeout: 3000 });
      } catch {
        // Confirm button may not appear for some vehicles
      }
      console.log('✓ Vehicle selected');
    } catch (error) {
      console.log('⚠ Vehicle selection error:', error.message);
    }

    // ==================== STEP 4: Add service ====================
    console.log('\n🔧 STEP 4: Adding service...');
    
    const serviceButton = roTab.locator('(//button[@id="add-canned-service"]/span/span)[2]');
    await serviceButton.click();
    await roTab.waitForTimeout(2000);
    console.log('✓ Service button clicked');

    // ==================== STEP 5: Select Part line item type ====================
    console.log('\n🔽 STEP 5: Selecting Part line item type...');
    
    await roPageNewTab.serviceLineItemTypeDropdown(0, 0).click();
    await roTab.waitForTimeout(1000);
    console.log('✓ Line item dropdown clicked');
    
    await roPageNewTab.selectLineItemType('Part').click();
    await roTab.waitForTimeout(1500);
    console.log('✓ Part selected from dropdown');

    // ==================== STEP 6: Search and add part ====================
    console.log('\n🔍 STEP 6: Searching for part...');
    
    await roPageNewTab.partNameSearchInput.fill(partData.partName);
    await roTab.waitForTimeout(1500);
    console.log(`✓ Part name entered: ${partData.partName}`);
    
    // Remove last letter with backspace to trigger dropdown
    await roPageNewTab.partNameSearchInput.press('Backspace');
    await roTab.waitForTimeout(2000);
    console.log('✓ Part dropdown triggered');
    
    // Select first part from dropdown
    const partItem = roTab.locator("//ul[@id='ac-estimate-service-item-name-list-0-0']//li[@id='item-0']").first();
    await partItem.click();
    await roTab.waitForTimeout(2000);
    console.log(`✓ Part added: ${partData.partName}`);

    // ==================== STEP 7: Save as canned service ====================
    console.log('\n💾 STEP 7: Saving as canned service...');
    
    // Wait for UI to stabilize after adding part
    await roTab.waitForTimeout(2000);
    
    // Click three dots menu
    const threeDotsButton = roTab.locator("//i[@class='fas fa-ellipsis-v font-gray-35 p-2 ng-star-inserted']");
    await threeDotsButton.click();
    await roTab.waitForTimeout(1000);
    console.log('✓ Three dots menu clicked');
    
    // Click "Save as Canned Service" option
    const saveAsCannedServiceOption = roTab.locator("//span[@class='font-12 ng-star-inserted'][normalize-space()='Save as Canned Service']");
    await saveAsCannedServiceOption.click();
    await roTab.waitForTimeout(1000);
    console.log('✓ Clicked Save as Canned Service option');
    
    // Enter canned service title in the modal
    const timestamp = Date.now();
    const randomSuffix = Math.floor(Math.random() * 10000);
    const cannedServiceName = `${scenario.cannedService.serviceName}-${timestamp}-${randomSuffix}`;
    
    const serviceTitleInput = roTab.locator("//input[@placeholder='Enter canned service name']");
    await serviceTitleInput.clear(); // Clear "untitled" text
    await roTab.waitForTimeout(500);
    await serviceTitleInput.fill(cannedServiceName);
    await roTab.waitForTimeout(1000);
    console.log(`✓ Service title entered in modal: ${cannedServiceName}`);
    
    // Click Save button in the modal
    await roPageNewTab.saveAsCannedServiceButton.click();
    await roTab.waitForTimeout(2000);
    console.log('✓ Canned service saved');

    // ==================== STEP 8: Switch back to main window ====================
    console.log('\n🔄 STEP 8: Switching back to main window...');
    
    await page.bringToFront();
    await page.waitForTimeout(1000);
    console.log('✓ Switched to main window');

    // ==================== STEP 9: Navigate to Catalog → Canned Services ====================
    console.log('\n📂 STEP 9: Navigating to Catalog → Canned Services...');
    
    await cannedServicePage.navigateToCatalogCannedServices();
    await page.waitForTimeout(2000);
    console.log('✓ Navigated to Canned Services');

    // ==================== STEP 10: Search for canned service ====================
    console.log('\n🔍 STEP 10: Searching for canned service...');
    
    await cannedServicePage.searchInput.fill(cannedServiceName);
    await page.waitForTimeout(1500);
    
    // Remove last letter with backspace to trigger search
    await cannedServicePage.searchInput.press('Backspace');
    await page.waitForTimeout(2000);
    
    const foundTitle = await cannedServicePage.getCannedServiceTitleFromList();
    expect(foundTitle).toContain(cannedServiceName);
    console.log(`✓ Found canned service in list: ${foundTitle}`);

    // ==================== STEP 11: Open canned service and verify title ====================
    console.log('\n📋 STEP 11: Opening canned service and verifying title...');
    
    await cannedServicePage.clickFirstCannedServiceInList();
    await page.waitForTimeout(2000);
    console.log('✓ Canned service dialog opened');
    
    // Verify title in dialog
    const titleInDialog = await cannedServicePage.cannedServiceTitleInput.inputValue();
    expect(titleInDialog).toBe(cannedServiceName);
    console.log(`✓ Title verified in dialog: ${titleInDialog}`);
    
    // Save canned service data to JSON
    cannedServiceJsonHelper.write(scenario.jsonKey, {
      cannedServiceName: cannedServiceName,
      partName: partData.partName,
      roNumber: roNumber
    });
    console.log(`✓ Canned service data saved to JSON with key: ${scenario.jsonKey}`);

    console.log(`   Part: ${partData.partName}`);
    console.log(`   All validations passed ✓`);
  });
});

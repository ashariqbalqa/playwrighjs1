const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { ROPage } = require('../../pages/ro/ROPage');
const { FlatRatePage } = require('../../pages/catalog/FlatRatePage');
const JSONHelper = require('../../utilities/jsonHelper');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const flatRateJsonHelper = new JSONHelper('catalog/output/flat-rates.json');
const customerJsonHelper = new JSONHelper('customers/output/customers.json');
const vehicleJsonHelper = new JSONHelper('vehicles/output/vehicles.json');
const laborJsonHelper = new JSONHelper('catalog/output/labors.json');
const partJsonHelper = new JSONHelper('catalog/output/parts.json');
const tireJsonHelper = new JSONHelper('catalog/output/tires.json');
const feeJsonHelper = new JSONHelper('catalog/output/fees.json');

test.setTimeout(300000); // 5 minutes timeout

test.describe('Catalog - Flat Rate', () => {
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

  test('Save Flat Rate as Canned Service from RO', async () => {
    const roPage = new ROPage(page);
    const flatRatePage = new FlatRatePage(page);

    // ==================== STEP 1: Load scenario and prerequisite data ====================
    console.log('\n📂 STEP 1: Loading test scenario and prerequisite data...');
    
    const scenarioPath = path.join(__dirname, '../../test-data/catalog/scenarios/flat-rate-canned-service-scenarios.json');
    const scenarioData = JSON.parse(fs.readFileSync(scenarioPath, 'utf8'));
    const scenario = scenarioData.scenarios[0];
    
    console.log(`✓ Test scenario loaded: ${scenario.testType}`);
    console.log(`  Description: ${scenario.description}`);
    
    // Load prerequisite items
    const laborData = laborJsonHelper.read(scenario.prerequisiteItems.labor);
    const partData = partJsonHelper.read(scenario.prerequisiteItems.part);
    const tireData = tireJsonHelper.read(scenario.prerequisiteItems.tire);
    const feeData = feeJsonHelper.read(scenario.prerequisiteItems.fee);
    
    expect(laborData).toBeDefined();
    expect(partData).toBeDefined();
    expect(tireData).toBeDefined();
    expect(feeData).toBeDefined();
    
    console.log(`✓ Labor: ${laborData.laborName}`);
    console.log(`✓ Part: ${partData.partName}`);
    console.log(`✓ Tire: ${tireData.tireName}`);
    console.log(`✓ Fee: ${feeData.feeName}`);

    // ==================== STEP 2: Create a new flat rate ====================
    console.log('\n📋 STEP 2: Creating a new flat rate item...');
    
    // Generate unique flat rate title
    const timestamp = Date.now();
    const randomSuffix = Math.floor(Math.random() * 10000);
    const flatRateTitle = `CannedServiceFlatRate ${timestamp}-${randomSuffix}`;
    
    // Navigate to Flat Rate Items
    await flatRatePage.navigateToCatalogFlatRate();
    
    // Click Add Flat Rate button
    await flatRatePage.clickAddFlatRate();
    
    // Fill flat rate title
    await flatRatePage.fillFlatRateTitle(flatRateTitle);
    
    // Add items to flat rate
    await flatRatePage.addLaborItem(laborData.laborName);
    await flatRatePage.addPartItem(partData.partName);
    await flatRatePage.addTireItem(tireData.tireName);
    await flatRatePage.addFeeItem(feeData.feeName);
    
    // Fill description and amount from scenario
    await flatRatePage.fillDescription(scenario.flatRateData.description);
    await flatRatePage.fillFlatRateAmount(scenario.flatRateData.amount);
    
    if (scenario.flatRateData.enableDescriptionDisplay) {
      await flatRatePage.enableDisplayDescription();
    }
    if (scenario.flatRateData.enableQuantityDisplay) {
      await flatRatePage.enableDisplayQuantity();
    }
    
    // Save the flat rate
    await flatRatePage.clickSave();
    
    // Verify success toast
    const createToastMessage = await flatRatePage.getSuccessToastText();
    expect(createToastMessage).toContain('Flat rate created');
    console.log(`✓ Flat rate created: ${flatRateTitle}`);
    console.log(`  Amount: $${scenario.flatRateData.amount}`);
    console.log(`  Description: ${scenario.flatRateData.description}`);
    
    // Save flat rate data to JSON
    const flatRateData = {
      title: flatRateTitle,
      amount: scenario.flatRateData.amount,
      description: scenario.flatRateData.description,
      displayDescription: scenario.flatRateData.enableDescriptionDisplay,
      displayQuantity: scenario.flatRateData.enableQuantityDisplay
    };
    flatRateJsonHelper.write(scenario.jsonKey, flatRateData);
    console.log(`✓ Flat rate data saved to JSON with key: ${scenario.jsonKey}`);
    
    // Generate unique canned service name
    const cannedServiceName = `CannedService-${timestamp}-${randomSuffix}`;
    console.log(`✓ Canned Service Name: ${cannedServiceName}`);

    // Load vehicle data for RO creation (customer comes from vehicle)
    const vehicleData = vehicleJsonHelper.read('topNav');
    if (!vehicleData) {
      throw new Error('Vehicle data not found. Please run vehicle creation test first.');
    }
    const customerDisplayName = vehicleData.customerDisplayName;
    console.log(`✓ Customer: ${customerDisplayName}`);
    console.log(`✓ Vehicle loaded: ${vehicleData.vehicleYear} ${vehicleData.vehicleMake} ${vehicleData.vehicleModel}`);

    // ==================== STEP 3: Create RO and add flat rate ====================
    console.log('\n📋 STEP 3: Creating RO with flat rate item');
    
    // Create RO from plus button
    await roPage.createROFromPlusButton();
    await page.waitForTimeout(5000);
    
    // Switch to the new RO tab
    const pages = context.pages();
    const roTab = pages[pages.length - 1];
    await roTab.bringToFront();
    await roTab.waitForLoadState('domcontentloaded');
    await roTab.waitForTimeout(3000);
    
    // Create RO page instance for the new tab
    const roPageNewTab = new ROPage(roTab);
    
    // Get RO number
    const roNumber = await roPageNewTab.getRONumber();
    console.log(`✓ RO opened: RO-${roNumber}`);
    expect(roNumber).toBeDefined();
    expect(roNumber).not.toBe('');
    
    // Select customer
    console.log(`  Selecting customer: ${customerDisplayName}`);
    await roPageNewTab.selectCustomer(customerDisplayName);
    await roTab.waitForTimeout(2000);
    
    // Select vehicle
    console.log(`  Selecting vehicle...`);
    await roPageNewTab.selectVehicle(null, 0);
    await roTab.waitForTimeout(2000);
    
    // Click on Service button to add service
    console.log(`  Adding service...`);
    await roPageNewTab.addServicesButton.click();
    await roTab.waitForTimeout(1000);
    
    // Enter service title (this will be the canned service name)
    console.log(`  Entering service title: ${cannedServiceName}`);
    await roPageNewTab.serviceTitleInput.fill(cannedServiceName);
    await roTab.waitForTimeout(500);
    
    // Verify service title was entered
    const enteredTitle = await roPageNewTab.serviceTitleInput.inputValue();
    expect(enteredTitle).toBe(cannedServiceName);
    
    // Add flat rate item to service
    console.log(`  Adding flat rate: ${flatRateTitle}`);
    await roPageNewTab.addFlatRateItem(0, 0, flatRateTitle);
    await roTab.waitForTimeout(2000);

    // ==================== STEP 4: Save as Canned Service ====================
    console.log('\n💾 STEP 4: Saving as canned service...');
    
    // Click three dots menu
    console.log(`  Opening service menu...`);
    await roPageNewTab.serviceThreeDotsMenu.click();
    await roTab.waitForTimeout(1000);
    
    // Click "Save as Canned Service" option
    console.log(`  Clicking 'Save as Canned Service'...`);
    await roPageNewTab.saveAsCannedServiceOption.click();
    await roTab.waitForTimeout(1000);
    
    // Click "Save" button in dialog
    console.log(`  Clicking Save button...`);
    await roPageNewTab.saveAsCannedServiceButton.click();
    await roTab.waitForTimeout(2000);
    
    // Verify save dialog is closed (button should not be visible)
    const saveButtonVisible = await roPageNewTab.saveAsCannedServiceButton.isVisible().catch(() => false);
    expect(saveButtonVisible).toBe(false);
    console.log('✓ Canned service saved');

    // ==================== STEP 5: Browse and add canned service ====================
    console.log('\n🔍 STEP 5: Browsing and adding canned service...');
    
    // Click Browse button
    console.log(`  Clicking Browse button...`);
    await roPageNewTab.browseCannedServiceButton.click();
    await roTab.waitForTimeout(1000);
    
    // Search for the canned service
    console.log(`  Searching for: ${cannedServiceName}`);
    await roPageNewTab.cannedServiceSearchInput.fill(cannedServiceName);
    await roTab.waitForTimeout(2000); // Wait for search results to filter
    
    // Verify search input was filled
    const searchValue = await roPageNewTab.cannedServiceSearchInput.inputValue();
    expect(searchValue).toBe(cannedServiceName);
    
    // Click Add button
    console.log(`  Clicking Add button...`);
    await roPageNewTab.addCannedServiceButton.click();
    await roTab.waitForTimeout(2000);
    
    // Click Done button
    console.log(`  Clicking Done button...`);
    await roPageNewTab.doneCannedServiceButton.click();
    await roTab.waitForTimeout(2000);
    
    // Verify browse dialog is closed (Done button should not be visible)
    const doneButtonVisible = await roPageNewTab.doneCannedServiceButton.isVisible().catch(() => false);
    expect(doneButtonVisible).toBe(false);
    console.log('✓ Canned service added to RO');

    // ==================== STEP 6: Validate service title ====================
    console.log('\n✅ STEP 6: Validating service title...');
    
    const serviceTitleValue = await roPageNewTab.serviceTitleInput.inputValue();
    console.log(`  Service title: ${serviceTitleValue}`);
    console.log(`  Expected: ${cannedServiceName}`);
    
    expect(serviceTitleValue).toBe(cannedServiceName);
    console.log('✓ Service title validated successfully');
    
    // Save canned service data to JSON
    const cannedServiceData = {
      ...flatRateData,
      cannedServiceName: cannedServiceName,
      savedFromRO: roNumber,
      timestamp: timestamp
    };
    flatRateJsonHelper.write(scenario.jsonKey, cannedServiceData);
    console.log(`✓ Canned service data saved to JSON with key: ${scenario.jsonKey}`);
    
    console.log('\n✅ Test completed successfully!');
    console.log(`   RO Number: ${roNumber}`);
    console.log(`   Flat Rate: ${flatRateTitle}`);
    console.log(`   Canned Service: ${cannedServiceName}`);
    console.log(`   Flat rate saved as canned service and added back to RO`);
  });
});

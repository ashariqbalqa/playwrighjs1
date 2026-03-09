const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { CannedServicePage } = require('../../pages/catalog/CannedServicePage');
const JSONHelper = require('../../utilities/jsonHelper');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

// JSON helpers for reading prerequisite data
const cannedServiceJsonHelper = new JSONHelper('catalog/output/canned-services.json');
const partJsonHelper = new JSONHelper('catalog/output/parts.json');
const laborJsonHelper = new JSONHelper('catalog/output/labors.json');
const tireJsonHelper = new JSONHelper('catalog/output/tires.json');
const flatRateJsonHelper = new JSONHelper('catalog/output/flat-rates.json');
const feeJsonHelper = new JSONHelper('catalog/output/fees.json');

test.setTimeout(300000); // 5 minutes timeout

test.describe('Catalog - Canned Service', () => {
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

  test('Create Canned Service with Part, Labor, Tire, and Flat Rate', async () => {
    const cannedServicePage = new CannedServicePage(page);

    // ==================== STEP 1: Load scenario and prerequisite data ====================
    console.log('\n📂 STEP 1: Loading test scenario and prerequisite data...');
    
    const scenarioPath = path.join(__dirname, '../../test-data/catalog/scenarios/canned-service-scenarios.json');
    const scenarioData = JSON.parse(fs.readFileSync(scenarioPath, 'utf8'));
    const scenario = scenarioData.scenarios.find(s => s.testType === 'createCannedServiceWithAllItems');
    
    console.log(`✓ Test scenario loaded: ${scenario.testType}`);
    console.log(`  Description: ${scenario.description}`);
    
    // Load prerequisite items
    const partData = partJsonHelper.read(scenario.prerequisiteItems.part);
    const laborData = laborJsonHelper.read(scenario.prerequisiteItems.labor);
    const tireData = tireJsonHelper.read(scenario.prerequisiteItems.tire);
    const flatRateData = flatRateJsonHelper.read(scenario.prerequisiteItems.flatRate);
    
    expect(partData).toBeDefined();
    expect(laborData).toBeDefined();
    expect(tireData).toBeDefined();
    expect(flatRateData).toBeDefined();
    
    console.log(`✓ Part: ${partData.partName}`);
    console.log(`✓ Labor: ${laborData.laborName}`);
    console.log(`✓ Tire: ${tireData.tireName}`);
    console.log(`✓ Flat Rate: ${flatRateData.title}`);

    // ==================== STEP 2: Navigate to Canned Services ====================
    console.log('\n📋 STEP 2: Navigating to Canned Services...');
    
    await cannedServicePage.navigateToCatalogCannedServices();

    // ==================== STEP 3: Create new canned service ====================
    console.log('\n🆕 STEP 3: Creating new canned service...');
    
    // Generate unique names
    const timestamp = Date.now();
    const randomSuffix = Math.floor(Math.random() * 10000);
    const cannedServiceName = `${scenario.cannedServiceData.serviceName}-${timestamp}-${randomSuffix}`;
    const categoryName = `${scenario.cannedServiceData.categoryName}-${timestamp}`;
    
    console.log(`  Canned Service Name: ${cannedServiceName}`);
    console.log(`  Category Name: ${categoryName}`);
    
    // Click Add Canned Service button
    await cannedServicePage.clickAddCannedService();
    
    // Fill canned service title
    await cannedServicePage.fillCannedServiceTitle(cannedServiceName);
    
    // Create new category - SKIPPED (not applicable to this test)
    // if (scenario.cannedServiceData.createNewCategory) {
    //   await cannedServicePage.createNewCategory(categoryName);
    // }

    // ==================== STEP 4: Add items to canned service ====================
    console.log('\n📦 STEP 4: Adding items to canned service...');
    
    // Add items based on scenario configuration
    for (const item of scenario.itemsToAdd) {
      switch (item.type) {
        case 'part':
          await cannedServicePage.addPartItem(partData.partName, item.index);
          break;
        case 'labor':
          await cannedServicePage.addLaborItem(laborData.laborName, item.index);
          break;
        case 'tire':
          await cannedServicePage.addTireItem(tireData.tireName, item.index);
          break;
        case 'flatRate':
          await cannedServicePage.addFlatRateItem(flatRateData.title, item.index);
          break;
        case 'fee':
          const feeData = feeJsonHelper.read(scenario.prerequisiteItems.fee);
          await cannedServicePage.addFeeItem(feeData.feeName, item.index);
          break;
        default:
          console.log(`⚠ Unknown item type: ${item.type}`);
      }
    }

    // ==================== STEP 5: Save canned service ====================
    console.log('\n💾 STEP 5: Saving canned service...');
    
    await cannedServicePage.clickSave();
    
    // Wait for success message
    await page.waitForTimeout(2000);
    
    // Verify success toast message
    const toastMessage = await cannedServicePage.getSuccessToastText();
    expect(toastMessage).toContain(scenario.expectedToast);
    console.log(`✓ Success message verified: "${toastMessage}"`);

    // ==================== STEP 6: Save canned service data to JSON ====================
    console.log('\n💾 STEP 6: Saving canned service data to JSON...');
    
    const cannedServiceDataToSave = {
      cannedServiceName: cannedServiceName,
      categoryName: categoryName,
      items: {
        part: partData.partName,
        labor: laborData.laborName,
        tire: tireData.tireName,
        flatRate: flatRateData.title
      },
      timestamp: new Date().toISOString(),
      active: scenario.cannedServiceData.active !== false
    };
    
    cannedServiceJsonHelper.write(scenario.jsonKey, cannedServiceDataToSave);
    console.log(`✓ Canned service data saved to JSON with key: ${scenario.jsonKey}`);

    // ==================== STEP 7: Verify canned service can be found ====================
    console.log('\n🔍 STEP 7: Verifying canned service can be found...');
    
    // Navigate back to canned services list
    await cannedServicePage.navigateToCatalogCannedServices();
    
    // Search for the canned service
    await cannedServicePage.searchCannedService(cannedServiceName);
    
    // Verify it appears in search results
    const foundTitle = await cannedServicePage.getCannedServiceTitleFromList();
    expect(foundTitle).toContain(cannedServiceName);
    console.log(`✓ Canned service found in search: ${foundTitle}`);
    
    console.log('\n✅ Test completed successfully!');
    console.log(`   Canned Service: ${cannedServiceName}`);
    console.log(`   Category: ${categoryName}`);
    console.log(`   Items: Part, Labor, Tire, Flat Rate`);
  });

  test('Create Canned Service with Fee', async () => {
    const cannedServicePage = new CannedServicePage(page);

    // ==================== STEP 1: Load scenario and prerequisite data ====================
    console.log('\n📂 STEP 1: Loading test scenario and prerequisite data...');
    
    const scenarioPath = path.join(__dirname, '../../test-data/catalog/scenarios/canned-service-scenarios.json');
    const scenarioData = JSON.parse(fs.readFileSync(scenarioPath, 'utf8'));
    const scenario = scenarioData.scenarios.find(s => s.testType === 'createCannedServiceWithFee');
    
    console.log(`✓ Test scenario loaded: ${scenario.testType}`);
    console.log(`  Description: ${scenario.description}`);
    
    // Load prerequisite items
    const partData = partJsonHelper.read(scenario.prerequisiteItems.part);
    const laborData = laborJsonHelper.read(scenario.prerequisiteItems.labor);
    const tireData = tireJsonHelper.read(scenario.prerequisiteItems.tire);
    const flatRateData = flatRateJsonHelper.read(scenario.prerequisiteItems.flatRate);
    const feeData = feeJsonHelper.read(scenario.prerequisiteItems.fee);
    
    expect(partData).toBeDefined();
    expect(laborData).toBeDefined();
    expect(tireData).toBeDefined();
    expect(flatRateData).toBeDefined();
    expect(feeData).toBeDefined();
    
    console.log(`✓ Part: ${partData.partName}`);
    console.log(`✓ Labor: ${laborData.laborName}`);
    console.log(`✓ Tire: ${tireData.tireName}`);
    console.log(`✓ Flat Rate: ${flatRateData.title}`);
    console.log(`✓ Fee: ${feeData.feeName}`);

    // ==================== STEP 2: Navigate to Canned Services ====================
    console.log('\n📋 STEP 2: Navigating to Canned Services...');
    
    await cannedServicePage.navigateToCatalogCannedServices();

    // ==================== STEP 3: Create new canned service ====================
    console.log('\n🆕 STEP 3: Creating new canned service with fee...');
    
    // Generate unique names
    const timestamp = Date.now();
    const randomSuffix = Math.floor(Math.random() * 10000);
    const cannedServiceName = `${scenario.cannedServiceData.serviceName}-${timestamp}-${randomSuffix}`;
    const categoryName = `${scenario.cannedServiceData.categoryName}-${timestamp}`;
    
    console.log(`  Canned Service Name: ${cannedServiceName}`);
    console.log(`  Category Name: ${categoryName}`);
    
    // Click Add Canned Service button
    await cannedServicePage.clickAddCannedService();
    
    // Fill canned service title
    await cannedServicePage.fillCannedServiceTitle(cannedServiceName);
    
    // Create new category - SKIPPED (not applicable to this test)
    // if (scenario.cannedServiceData.createNewCategory) {
    //   await cannedServicePage.createNewCategory(categoryName);
    // }

    // ==================== STEP 4: Add items to canned service ====================
    console.log('\n📦 STEP 4: Adding items to canned service...');
    
    // Add items based on scenario configuration
    for (const item of scenario.itemsToAdd) {
      switch (item.type) {
        case 'part':
          await cannedServicePage.addPartItem(partData.partName, item.index);
          break;
        case 'labor':
          await cannedServicePage.addLaborItem(laborData.laborName, item.index);
          break;
        case 'tire':
          await cannedServicePage.addTireItem(tireData.tireName, item.index);
          break;
        case 'flatRate':
          await cannedServicePage.addFlatRateItem(flatRateData.title, item.index);
          break;
        case 'fee':
          await cannedServicePage.addFeeItem(feeData.feeName, item.index);
          break;
        default:
          console.log(`⚠ Unknown item type: ${item.type}`);
      }
    }

    // Print all item details before saving and capture them
    const itemDetails = await cannedServicePage.printAllItemDetails(scenario.itemsToAdd.length);

    // Validate subtotal calculation: Price * Qty/Hours = Subtotal
    console.log('\n✅ Validating subtotal calculations...');
    let totalSubtotals = 0;
    for (const item of itemDetails) {
      // Remove $ signs and parse to float
      const price = parseFloat(item.price.replace(/\$/g, ''));
      const qtyHours = parseFloat(item.qtyHours);
      const subtotal = parseFloat(item.subtotal.replace(/\$/g, ''));
      const expectedSubtotal = price * qtyHours;
      
      // Round to 2 decimal places for comparison
      const roundedExpected = Math.round(expectedSubtotal * 100) / 100;
      const roundedActual = Math.round(subtotal * 100) / 100;
      
      expect(roundedActual).toBe(roundedExpected);
      console.log(`✓ Row ${item.rowIndex + 1}: $${price} × ${qtyHours} = $${roundedActual} ✓`);
      
      totalSubtotals += roundedActual;
    }
    console.log('✓ All subtotal calculations are correct!');

    // ==================== STEP 5: Save canned service ====================
    console.log('\n💾 STEP 5: Saving canned service...');
    
    await cannedServicePage.clickSave();
    
    // Wait for success message
    await page.waitForTimeout(2000);
    
    // Verify success toast message
    const toastMessage = await cannedServicePage.getSuccessToastText();
    expect(toastMessage).toContain(scenario.expectedToast);
    console.log(`✓ Success message verified: "${toastMessage}"`);

    // ==================== STEP 6: Save canned service data to JSON ====================
    console.log('\n💾 STEP 6: Saving canned service data to JSON...');
    
    const cannedServiceDataToSave = {
      cannedServiceName: cannedServiceName,
      categoryName: categoryName,
      items: {
        part: partData.partName,
        labor: laborData.laborName,
        tire: tireData.tireName,
        flatRate: flatRateData.title,
        fee: feeData.feeName
      },
      itemDetails: itemDetails,
      timestamp: new Date().toISOString(),
      active: scenario.cannedServiceData.active !== false
    };
    
    cannedServiceJsonHelper.write(scenario.jsonKey, cannedServiceDataToSave);
    console.log(`✓ Canned service data saved to JSON with key: ${scenario.jsonKey}`);

    // ==================== STEP 7: Verify canned service can be found ====================
    console.log('\n🔍 STEP 7: Verifying canned service can be found...');
    
    // Navigate back to canned services list
    await cannedServicePage.navigateToCatalogCannedServices();
    
    // Search for the canned service
    await cannedServicePage.searchCannedService(cannedServiceName);
    
    // Verify it appears in search results
    const foundTitle = await cannedServicePage.getCannedServiceTitleFromList();
    expect(foundTitle).toContain(cannedServiceName);
    console.log(`✓ Canned service found in search: ${foundTitle}`);
    
    // Extract and validate total price
    const priceMatch = foundTitle.match(/Price:\s*\$?([\d,]+\.?\d*)/);
    if (priceMatch) {
      const totalPrice = parseFloat(priceMatch[1].replace(/,/g, ''));
      const roundedTotal = Math.round(totalPrice * 100) / 100;
      const roundedSubtotals = Math.round(totalSubtotals * 100) / 100;
      
      expect(roundedSubtotals).toBe(roundedTotal);
      console.log(`\n✅ Total price validation: Sum of subtotals ($${roundedSubtotals}) = Total price ($${roundedTotal}) ✓`);
    }
    
    // ==================== STEP 8: Open canned service and validate all values are retained ====================
    console.log('\n📖 STEP 8: Opening canned service and validating all values are retained...');
    
    await cannedServicePage.clickFirstCannedServiceInList();
    await page.waitForTimeout(2000);
    
    // Validate canned service title
    const retainedTitle = await cannedServicePage.getCannedServiceTitle();
    expect(retainedTitle).toBe(cannedServiceName);
    console.log(`✓ Canned service title retained: ${retainedTitle}`);
    
    // Read all item details from the opened canned service
    const retainedItemDetails = await cannedServicePage.getAllItemDetails(scenario.itemsToAdd.length);
    
    // Validate item count
    expect(retainedItemDetails.length).toBe(scenario.itemsToAdd.length);
    console.log(`✓ Item count validated: ${retainedItemDetails.length} items`);
    
    // Validate each item's details are retained
    console.log('\n🔍 Validating retained values...');
    for (let i = 0; i < itemDetails.length; i++) {
      const original = itemDetails[i];
      const retained = retainedItemDetails[i];
      
      // Parse numeric values for comparison
      const originalPrice = parseFloat(original.price.replace(/\$/g, ''));
      const retainedPrice = parseFloat(retained.price.replace(/\$/g, ''));
      const originalQty = parseFloat(original.qtyHours);
      const retainedQty = parseFloat(retained.qtyHours);
      const originalSubtotal = parseFloat(original.subtotal.replace(/\$/g, ''));
      const retainedSubtotal = parseFloat(retained.subtotal.replace(/\$/g, ''));
      
      expect(retained.description).toBe(original.description);
      expect(retained.taxable).toBe(original.taxable);
      expect(retainedPrice).toBe(originalPrice);
      expect(retainedQty).toBe(originalQty);
      expect(retainedSubtotal).toBe(originalSubtotal);
      
      console.log(`✓ Row ${i + 1}: All values retained correctly`);
    }
    console.log('✓ All item details are retained correctly!');
    
    console.log('\n✅ Test completed successfully!');
    console.log(`   Canned Service: ${cannedServiceName}`);
    console.log(`   Category: ${categoryName}`);
    console.log(`   Items: Part, Labor, Tire, Flat Rate, Fee`);
  });

  test('Create Minimal Canned Service (Part and Labor only)', async () => {
    const cannedServicePage = new CannedServicePage(page);

    // ==================== STEP 1: Load scenario and prerequisite data ====================
    console.log('\n📂 STEP 1: Loading test scenario and prerequisite data...');
    
    const scenarioPath = path.join(__dirname, '../../test-data/catalog/scenarios/canned-service-scenarios.json');
    const scenarioData = JSON.parse(fs.readFileSync(scenarioPath, 'utf8'));
    const scenario = scenarioData.scenarios.find(s => s.testType === 'createCannedServiceMinimal');
    
    console.log(`✓ Test scenario loaded: ${scenario.testType}`);
    console.log(`  Description: ${scenario.description}`);
    
    // Load prerequisite items
    const partData = partJsonHelper.read(scenario.prerequisiteItems.part);
    const laborData = laborJsonHelper.read(scenario.prerequisiteItems.labor);
    
    expect(partData).toBeDefined();
    expect(laborData).toBeDefined();
    
    console.log(`✓ Part: ${partData.partName}`);
    console.log(`✓ Labor: ${laborData.laborName}`);

    // ==================== STEP 2: Navigate to Canned Services ====================
    console.log('\n📋 STEP 2: Navigating to Canned Services...');
    
    await cannedServicePage.navigateToCatalogCannedServices();

    // ==================== STEP 3: Create new canned service ====================
    console.log('\n🆕 STEP 3: Creating minimal canned service...');
    
    // Generate unique names
    const timestamp = Date.now();
    const randomSuffix = Math.floor(Math.random() * 10000);
    const cannedServiceName = `${scenario.cannedServiceData.serviceName}-${timestamp}-${randomSuffix}`;
    const categoryName = `${scenario.cannedServiceData.categoryName}-${timestamp}`;
    
    console.log(`  Canned Service Name: ${cannedServiceName}`);
    console.log(`  Category Name: ${categoryName}`);
    
    // Click Add Canned Service button
    await cannedServicePage.clickAddCannedService();
    
    // Fill canned service title
    await cannedServicePage.fillCannedServiceTitle(cannedServiceName);
    
    // Create new category - SKIPPED (not applicable to this test)
    // if (scenario.cannedServiceData.createNewCategory) {
    //   await cannedServicePage.createNewCategory(categoryName);
    // }

    // ==================== STEP 4: Add items to canned service ====================
    console.log('\n📦 STEP 4: Adding items to canned service...');
    
    // Add items based on scenario configuration
    for (const item of scenario.itemsToAdd) {
      switch (item.type) {
        case 'part':
          await cannedServicePage.addPartItem(partData.partName, item.index);
          break;
        case 'labor':
          await cannedServicePage.addLaborItem(laborData.laborName, item.index);
          break;
        default:
          console.log(`⚠ Unknown item type: ${item.type}`);
      }
    }

    // ==================== STEP 5: Save canned service ====================
    console.log('\n💾 STEP 5: Saving canned service...');
    
    await cannedServicePage.clickSave();
    
    // Wait for success message
    await page.waitForTimeout(2000);
    
    // Verify success toast message
    const toastMessage = await cannedServicePage.getSuccessToastText();
    expect(toastMessage).toContain(scenario.expectedToast);
    console.log(`✓ Success message verified: "${toastMessage}"`);

    // ==================== STEP 6: Save canned service data to JSON ====================
    console.log('\n💾 STEP 6: Saving canned service data to JSON...');
    
    const cannedServiceDataToSave = {
      cannedServiceName: cannedServiceName,
      categoryName: categoryName,
      items: {
        part: partData.partName,
        labor: laborData.laborName
      },
      timestamp: new Date().toISOString(),
      active: scenario.cannedServiceData.active !== false
    };
    
    cannedServiceJsonHelper.write(scenario.jsonKey, cannedServiceDataToSave);
    console.log(`✓ Canned service data saved to JSON with key: ${scenario.jsonKey}`);

    // ==================== STEP 7: Verify canned service can be found ====================
    console.log('\n🔍 STEP 7: Verifying canned service can be found...');
    
    // Navigate back to canned services list
    await cannedServicePage.navigateToCatalogCannedServices();
    
    // Search for the canned service
    await cannedServicePage.searchCannedService(cannedServiceName);
    
    // Verify it appears in search results
    const foundTitle = await cannedServicePage.getCannedServiceTitleFromList();
    expect(foundTitle).toContain(cannedServiceName);
    console.log(`✓ Canned service found in search: ${foundTitle}`);
    
    console.log('\n✅ Test completed successfully!');
    console.log(`   Canned Service: ${cannedServiceName}`);
    console.log(`   Category: ${categoryName}`);
    console.log(`   Items: Part, Labor (minimal)`);
  });

  test('Create Canned Service with Non-Taxable Items', async () => {
    const cannedServicePage = new CannedServicePage(page);

    // ==================== STEP 1: Load scenario and prerequisite data ====================
    console.log('\n📂 STEP 1: Loading test scenario and prerequisite data...');
    
    const scenarioPath = path.join(__dirname, '../../test-data/catalog/scenarios/canned-service-scenarios.json');
    const scenarioData = JSON.parse(fs.readFileSync(scenarioPath, 'utf8'));
    const scenario = scenarioData.scenarios.find(s => s.testType === 'createCannedServiceNonTaxable');
    
    console.log(`✓ Test scenario loaded: ${scenario.testType}`);
    console.log(`  Description: ${scenario.description}`);
    
    // Load prerequisite items
    const partData = partJsonHelper.read(scenario.prerequisiteItems.part);
    const laborData = laborJsonHelper.read(scenario.prerequisiteItems.labor);
    const tireData = tireJsonHelper.read(scenario.prerequisiteItems.tire);
    const flatRateData = flatRateJsonHelper.read(scenario.prerequisiteItems.flatRate);
    const feeData = feeJsonHelper.read(scenario.prerequisiteItems.fee);
    
    expect(partData).toBeDefined();
    expect(laborData).toBeDefined();
    expect(tireData).toBeDefined();
    expect(flatRateData).toBeDefined();
    expect(feeData).toBeDefined();
    
    console.log(`✓ Part: ${partData.partName} (Non-Taxable)`);
    console.log(`✓ Labor: ${laborData.laborName} (Non-Taxable)`);
    console.log(`✓ Tire: ${tireData.tireName} (Non-Taxable)`);
    console.log(`✓ Flat Rate: ${flatRateData.title}`);
    console.log(`✓ Fee: ${feeData.feeName} (Non-Taxable)`);

    // ==================== STEP 2: Navigate to Canned Services ====================
    console.log('\n📋 STEP 2: Navigating to Canned Services...');
    
    await cannedServicePage.navigateToCatalogCannedServices();

    // ==================== STEP 3: Create new canned service ====================
    console.log('\n🆕 STEP 3: Creating new canned service with non-taxable items...');
    
    // Generate unique names
    const timestamp = Date.now();
    const randomSuffix = Math.floor(Math.random() * 10000);
    const cannedServiceName = `${scenario.cannedServiceData.serviceName}-${timestamp}-${randomSuffix}`;
    const categoryName = `${scenario.cannedServiceData.categoryName}-${timestamp}`;
    
    console.log(`  Canned Service Name: ${cannedServiceName}`);
    console.log(`  Category Name: ${categoryName}`);
    
    // Click Add Canned Service button
    await cannedServicePage.clickAddCannedService();
    
    // Fill canned service title
    await cannedServicePage.fillCannedServiceTitle(cannedServiceName);
    
    // Create new category - SKIPPED (not applicable to this test)
    // if (scenario.cannedServiceData.createNewCategory) {
    //   await cannedServicePage.createNewCategory(categoryName);
    // }

    // ==================== STEP 4: Add items to canned service ====================
    console.log('\n📦 STEP 4: Adding items to canned service...');
    
    // Add items based on scenario configuration
    for (const item of scenario.itemsToAdd) {
      switch (item.type) {
        case 'part':
          await cannedServicePage.addPartItem(partData.partName, item.index);
          break;
        case 'labor':
          await cannedServicePage.addLaborItem(laborData.laborName, item.index);
          break;
        case 'tire':
          await cannedServicePage.addTireItem(tireData.tireName, item.index);
          break;
        case 'flatRate':
          await cannedServicePage.addFlatRateItem(flatRateData.title, item.index);
          break;
        case 'fee':
          await cannedServicePage.addFeeItem(feeData.feeName, item.index);
          break;
        default:
          console.log(`⚠ Unknown item type: ${item.type}`);
      }
    }

    // Print all item details before saving and capture them
    const itemDetails = await cannedServicePage.printAllItemDetails(scenario.itemsToAdd.length);

    // Validate subtotal calculation: Price * Qty/Hours = Subtotal
    console.log('\n✅ Validating subtotal calculations...');
    let totalSubtotals = 0;
    for (const item of itemDetails) {
      // Remove $ signs and parse to float
      const price = parseFloat(item.price.replace(/\$/g, ''));
      const qtyHours = parseFloat(item.qtyHours);
      const subtotal = parseFloat(item.subtotal.replace(/\$/g, ''));
      const expectedSubtotal = price * qtyHours;
      
      // Round to 2 decimal places for comparison
      const roundedExpected = Math.round(expectedSubtotal * 100) / 100;
      const roundedActual = Math.round(subtotal * 100) / 100;
      
      expect(roundedActual).toBe(roundedExpected);
      console.log(`✓ Row ${item.rowIndex + 1}: $${price} × ${qtyHours} = $${roundedActual} ✓`);
      
      totalSubtotals += roundedActual;
    }
    console.log('✓ All subtotal calculations are correct!');

    // ==================== STEP 5: Save canned service ====================
    console.log('\n💾 STEP 5: Saving canned service...');
    
    await cannedServicePage.clickSave();
    
    // Wait for success message
    await page.waitForTimeout(2000);
    
    // Verify success toast message
    const toastMessage = await cannedServicePage.getSuccessToastText();
    expect(toastMessage).toContain(scenario.expectedToast);
    console.log(`✓ Success message verified: "${toastMessage}"`);

    // ==================== STEP 6: Save canned service data to JSON ====================
    console.log('\n💾 STEP 6: Saving canned service data to JSON...');
    
    const cannedServiceDataToSave = {
      cannedServiceName: cannedServiceName,
      categoryName: categoryName,
      items: {
        part: partData.partName,
        labor: laborData.laborName,
        tire: tireData.tireName,
        flatRate: flatRateData.title,
        fee: feeData.feeName
      },
      itemDetails: itemDetails,
      timestamp: new Date().toISOString(),
      active: scenario.cannedServiceData.active !== false
    };
    
    cannedServiceJsonHelper.write(scenario.jsonKey, cannedServiceDataToSave);
    console.log(`✓ Canned service data saved to JSON with key: ${scenario.jsonKey}`);

    // ==================== STEP 7: Verify canned service can be found ====================
    console.log('\n🔍 STEP 7: Verifying canned service can be found...');
    
    // Navigate back to canned services list
    await cannedServicePage.navigateToCatalogCannedServices();
    
    // Search for the canned service
    await cannedServicePage.searchCannedService(cannedServiceName);
    
    // Verify it appears in search results
    const foundTitle = await cannedServicePage.getCannedServiceTitleFromList();
    expect(foundTitle).toContain(cannedServiceName);
    console.log(`✓ Canned service found in search: ${foundTitle}`);
    
    // Extract and validate total price
    const priceMatch = foundTitle.match(/Price:\s*\$?([\d,]+\.?\d*)/);
    if (priceMatch) {
      const totalPrice = parseFloat(priceMatch[1].replace(/,/g, ''));
      const roundedTotal = Math.round(totalPrice * 100) / 100;
      const roundedSubtotals = Math.round(totalSubtotals * 100) / 100;
      
      expect(roundedSubtotals).toBe(roundedTotal);
      console.log(`\n✅ Total price validation: Sum of subtotals ($${roundedSubtotals}) = Total price ($${roundedTotal}) ✓`);
    }
    
    // ==================== STEP 8: Open canned service and validate all values are retained ====================
    console.log('\n📖 STEP 8: Opening canned service and validating all values are retained...');
    
    await cannedServicePage.clickFirstCannedServiceInList();
    await page.waitForTimeout(2000);
    
    // Validate canned service title
    const retainedTitle = await cannedServicePage.getCannedServiceTitle();
    expect(retainedTitle).toBe(cannedServiceName);
    console.log(`✓ Canned service title retained: ${retainedTitle}`);
    
    // Read all item details from the opened canned service
    const retainedItemDetails = await cannedServicePage.getAllItemDetails(scenario.itemsToAdd.length);
    
    // Validate item count
    expect(retainedItemDetails.length).toBe(scenario.itemsToAdd.length);
    console.log(`✓ Item count validated: ${retainedItemDetails.length} items`);
    
    // Validate each item's details are retained
    console.log('\n🔍 Validating retained values...');
    for (let i = 0; i < itemDetails.length; i++) {
      const original = itemDetails[i];
      const retained = retainedItemDetails[i];
      
      // Parse numeric values for comparison
      const originalPrice = parseFloat(original.price.replace(/\$/g, ''));
      const retainedPrice = parseFloat(retained.price.replace(/\$/g, ''));
      const originalQty = parseFloat(original.qtyHours);
      const retainedQty = parseFloat(retained.qtyHours);
      const originalSubtotal = parseFloat(original.subtotal.replace(/\$/g, ''));
      const retainedSubtotal = parseFloat(retained.subtotal.replace(/\$/g, ''));
      
      expect(retained.description).toBe(original.description);
      expect(retained.taxable).toBe(original.taxable);
      expect(retainedPrice).toBe(originalPrice);
      expect(retainedQty).toBe(originalQty);
      expect(retainedSubtotal).toBe(originalSubtotal);
      
      console.log(`✓ Row ${i + 1}: All values retained correctly (Taxable: ${retained.taxable})`);
    }
    console.log('✓ All item details are retained correctly!');
    
    console.log('\n✅ Test completed successfully!');
    console.log(`   Canned Service: ${cannedServiceName}`);
    console.log(`   Category: ${categoryName}`);
    console.log(`   Items: Part (Non-Tax), Labor (Non-Tax), Tire (Non-Tax), Flat Rate, Fee (Non-Tax)`);
  });

  test('Create Inactive Canned Service', async () => {
    const cannedServicePage = new CannedServicePage(page);

    // ==================== STEP 1: Load scenario and prerequisite data ====================
    console.log('\n📂 STEP 1: Loading test scenario and prerequisite data...');
    
    const scenarioPath = path.join(__dirname, '../../test-data/catalog/scenarios/canned-service-scenarios.json');
    const scenarioData = JSON.parse(fs.readFileSync(scenarioPath, 'utf8'));
    const scenario = scenarioData.scenarios.find(s => s.testType === 'createInactiveCannedService');
    
    console.log(`✓ Test scenario loaded: ${scenario.testType}`);
    console.log(`  Description: ${scenario.description}`);
    
    // Load prerequisite items
    const partData = partJsonHelper.read(scenario.prerequisiteItems.part);
    const laborData = laborJsonHelper.read(scenario.prerequisiteItems.labor);
    const tireData = tireJsonHelper.read(scenario.prerequisiteItems.tire);
    
    expect(partData).toBeDefined();
    expect(laborData).toBeDefined();
    expect(tireData).toBeDefined();
    
    console.log(`✓ Part: ${partData.partName}`);
    console.log(`✓ Labor: ${laborData.laborName}`);
    console.log(`✓ Tire: ${tireData.tireName}`);

    // ==================== STEP 2: Navigate to Canned Services ====================
    console.log('\n📋 STEP 2: Navigating to Canned Services...');
    
    await cannedServicePage.navigateToCatalogCannedServices();

    // ==================== STEP 3: Create new canned service ====================
    console.log('\n🆕 STEP 3: Creating new inactive canned service...');
    
    // Generate unique names
    const timestamp = Date.now();
    const randomSuffix = Math.floor(Math.random() * 10000);
    const cannedServiceName = `${scenario.cannedServiceData.serviceName}-${timestamp}-${randomSuffix}`;
    const categoryName = `${scenario.cannedServiceData.categoryName}-${timestamp}`;
    
    console.log(`  Canned Service Name: ${cannedServiceName}`);
    console.log(`  Category Name: ${categoryName}`);
    
    // Click Add Canned Service button
    await cannedServicePage.clickAddCannedService();
    
    // Fill canned service title
    await cannedServicePage.fillCannedServiceTitle(cannedServiceName);
    
    // Wait for form to fully render
    await page.waitForTimeout(2000);
    
    // Set status to Inactive
    console.log('  Setting status to Inactive...');
    await cannedServicePage.toggleStatus();

    // ==================== STEP 4: Add items to canned service ====================
    console.log('\n📦 STEP 4: Adding items to canned service...');
    
    // Add items based on scenario configuration
    for (const item of scenario.itemsToAdd) {
      switch (item.type) {
        case 'part':
          await cannedServicePage.addPartItem(partData.partName, item.index);
          break;
        case 'labor':
          await cannedServicePage.addLaborItem(laborData.laborName, item.index);
          break;
        case 'tire':
          await cannedServicePage.addTireItem(tireData.tireName, item.index);
          break;
        default:
          console.log(`⚠ Unknown item type: ${item.type}`);
      }
    }

    // Print all item details before saving and capture them
    const itemDetails = await cannedServicePage.printAllItemDetails(scenario.itemsToAdd.length);

    // Validate subtotal calculation: Price * Qty/Hours = Subtotal
    console.log('\n✅ Validating subtotal calculations...');
    let totalSubtotals = 0;
    for (const item of itemDetails) {
      // Remove $ signs and parse to float
      const price = parseFloat(item.price.replace(/\$/g, ''));
      const qtyHours = parseFloat(item.qtyHours);
      const subtotal = parseFloat(item.subtotal.replace(/\$/g, ''));
      const expectedSubtotal = price * qtyHours;
      
      // Round to 2 decimal places for comparison
      const roundedExpected = Math.round(expectedSubtotal * 100) / 100;
      const roundedActual = Math.round(subtotal * 100) / 100;
      
      expect(roundedActual).toBe(roundedExpected);
      console.log(`✓ Row ${item.rowIndex + 1}: $${price} × ${qtyHours} = $${roundedActual} ✓`);
      
      totalSubtotals += roundedActual;
    }
    console.log('✓ All subtotal calculations are correct!');

    // ==================== STEP 5: Save canned service ====================
    console.log('\n💾 STEP 5: Saving inactive canned service...');
    
    await cannedServicePage.clickSave();
    
    // Wait for success message
    await page.waitForTimeout(2000);
    
    // Verify success toast message
    const toastMessage = await cannedServicePage.getSuccessToastText();
    expect(toastMessage).toContain(scenario.expectedToast);
    console.log(`✓ Success message verified: "${toastMessage}"`);

    // ==================== STEP 6: Save canned service data to JSON ====================
    console.log('\n💾 STEP 6: Saving canned service data to JSON...');
    
    const cannedServiceDataToSave = {
      cannedServiceName: cannedServiceName,
      categoryName: categoryName,
      items: {
        part: partData.partName,
        labor: laborData.laborName,
        tire: tireData.tireName
      },
      itemDetails: itemDetails,
      timestamp: new Date().toISOString(),
      active: false
    };
    
    cannedServiceJsonHelper.write(scenario.jsonKey, cannedServiceDataToSave);
    console.log(`✓ Canned service data saved to JSON with key: ${scenario.jsonKey}`);

    // ==================== STEP 7: Verify inactive canned service is NOT found in default search ====================
    console.log('\n🔍 STEP 7: Verifying inactive canned service is NOT in default search...');
    
    // Navigate back to canned services list
    await cannedServicePage.navigateToCatalogCannedServices();
    
    // Search for the canned service (should not appear by default)
    await cannedServicePage.searchCannedService(cannedServiceName);
    await page.waitForTimeout(1500);
    
    // Verify "No result match" appears (inactive items should not be in default search)
    const noResultVisible = await cannedServicePage.noResultText.isVisible();
    expect(noResultVisible).toBe(true);
    
    const noResultText = await cannedServicePage.getNoResultText();
    expect(noResultText).toContain('No result match');
    console.log(`✓ Inactive service correctly hidden from default search: "${noResultText}"`);
    
    console.log('\n✅ Test completed successfully!');
    console.log(`   Canned Service: ${cannedServiceName}`);
    console.log(`   Category: ${categoryName}`);
    console.log(`   Status: Inactive`);
    console.log(`   Items: Part, Labor, Tire (3 items)`);
  });
});

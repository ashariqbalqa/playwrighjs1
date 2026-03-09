const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { CannedServicePage } = require('../../pages/catalog/CannedServicePage');
const JSONHelper = require('../../utilities/jsonHelper');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const cannedServiceJsonHelper = new JSONHelper('catalog/output/canned-services.json');

test.setTimeout(300000); // 5 minutes timeout

test.describe('Catalog - Update Canned Service', () => {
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

  test('Update Canned Service - Change title and quantities', async () => {
    const cannedServicePage = new CannedServicePage(page);

    // ==================== STEP 1: Load scenario and existing canned service ====================
    console.log('\n📂 STEP 1: Loading test scenario and existing canned service data...');
    
    const scenarioPath = path.join(__dirname, '../../test-data/catalog/scenarios/canned-service-update-scenarios.json');
    const scenarioData = JSON.parse(fs.readFileSync(scenarioPath, 'utf8'));
    const scenario = scenarioData.updateCannedService;
    
    console.log(`✓ Test scenario loaded: ${scenario.testType}`);
    console.log(`  Description: ${scenario.description}`);
    
    // Load existing canned service data
    const existingCannedService = cannedServiceJsonHelper.read(scenario.cannedServiceSource);
    expect(existingCannedService).toBeDefined();
    expect(existingCannedService.cannedServiceName).toBeDefined();
    
    console.log(`✓ Loaded existing canned service: ${existingCannedService.cannedServiceName}`);
    console.log(`  Items count: ${existingCannedService.itemDetails ? existingCannedService.itemDetails.length : 'N/A'}`);

    // ==================== STEP 2: Navigate to Canned Services ====================
    console.log('\n📋 STEP 2: Navigating to Canned Services...');
    
    await cannedServicePage.navigateToCatalogCannedServices();

    // ==================== STEP 3: Search for the canned service ====================
    console.log('\n🔍 STEP 3: Searching for existing canned service...');
    
    await cannedServicePage.searchCannedService(existingCannedService.cannedServiceName);
    await page.waitForTimeout(1500);
    
    const foundTitle = await cannedServicePage.getCannedServiceTitleFromList();
    expect(foundTitle).toBeDefined();
    console.log(`✓ Found canned service: ${foundTitle}`);

    // ==================== STEP 4: Open the canned service ====================
    console.log('\n📂 STEP 4: Opening canned service for editing...');
    
    await cannedServicePage.clickFirstCannedServiceInList();
    await page.waitForTimeout(2000);
    
    // Get the current title
    const currentTitle = await cannedServicePage.getCannedServiceTitle();
    console.log(`✓ Opened canned service: ${currentTitle}`);

    // ==================== STEP 5: Capture initial item details ====================
    console.log('\n📊 STEP 5: Capturing initial item details...');
    
    const initialItemDetails = await cannedServicePage.getAllItemDetails(existingCannedService.itemDetails.length);
    console.log(`✓ Captured ${initialItemDetails.length} items`);
    
    console.log('\nInitial Item Details:');
    initialItemDetails.forEach((item, index) => {
      console.log(`  Row ${index + 1}: Qty=${item.qtyHours}, Price=${item.price}, Subtotal=${item.subtotal}`);
    });

    // ==================== STEP 6: Update canned service title ====================
    console.log('\n✏️ STEP 6: Updating canned service title...');
    
    const updatedTitle = existingCannedService.cannedServiceName + scenario.updates.titleSuffix;
    await cannedServicePage.fillCannedServiceTitle(updatedTitle);
    await page.waitForTimeout(500);
    console.log(`✓ Updated title to: ${updatedTitle}`);

    // ==================== STEP 7: Update item quantities ====================
    console.log('\n✏️ STEP 7: Updating item quantities...');
    
    for (const itemUpdate of scenario.updates.items) {
      const rowIndex = itemUpdate.rowIndex;
      const newQuantity = itemUpdate.newQuantity;
      
      // Update quantity using the correct locator pattern
      let qtyLocator;
      if (rowIndex === 4) {
        // Fee row uses different locator
        qtyLocator = page.locator(`//div[5]//app-canned-service-item[1]//div[1]//div[6]//app-input[1]//div[1]//div[1]//input[1]`);
      } else {
        qtyLocator = page.locator(`(//div[@class='table']//app-canned-service-item//div[6]//app-input//input)[${rowIndex + 1}]`);
      }
      
      // Triple-click to select all text, then type new value
      await qtyLocator.click({ clickCount: 3 });
      await page.waitForTimeout(300);
      await qtyLocator.type(newQuantity);
      await page.waitForTimeout(500);
      
      // Click on the title field to blur and trigger calculation
      await cannedServicePage.cannedServiceTitleInput.click();
      await page.waitForTimeout(1500);
      
      console.log(`✓ Updated Row ${rowIndex + 1} quantity to: ${newQuantity}`);
    }

    await page.waitForTimeout(2000);

    // ==================== STEP 8: Capture updated item details ====================
    console.log('\n📊 STEP 8: Capturing updated item details...');
    
    const updatedItemDetails = await cannedServicePage.getAllItemDetails(existingCannedService.itemDetails.length);
    
    console.log('\nUpdated Item Details:');
    updatedItemDetails.forEach((item, index) => {
      console.log(`  Row ${index + 1}:`);
      console.log(`    Qty/Hours: ${item.qtyHours}`);
      console.log(`    Price: ${item.price}`);
      console.log(`    Subtotal: ${item.subtotal}`);
    });

    // ==================== STEP 9: Validate subtotal calculations ====================
    console.log('\n✅ STEP 9: Validating subtotal calculations...');
    
    let totalSubtotals = 0;
    for (const item of updatedItemDetails) {
      const price = parseFloat(item.price.replace(/[$,]/g, ''));
      const qtyHours = parseFloat(item.qtyHours);
      const subtotal = parseFloat(item.subtotal.replace(/[$,]/g, ''));
      const expectedSubtotal = price * qtyHours;
      
      const roundedExpected = Math.round(expectedSubtotal * 100) / 100;
      const roundedActual = Math.round(subtotal * 100) / 100;
      
      expect(roundedActual).toBe(roundedExpected);
      console.log(`✓ Row ${item.rowIndex + 1}: $${price} × ${qtyHours} = $${roundedActual} ✓`);
      
      totalSubtotals += roundedActual;
    }
    console.log(`✓ All subtotal calculations are correct! Total: $${totalSubtotals}`);

    // ==================== STEP 10: Save the updated canned service ====================
    console.log('\n💾 STEP 10: Saving updated canned service...');
    
    await cannedServicePage.clickSave();
    await page.waitForTimeout(2000);
    
    // Verify success toast message
    const toastMessage = await cannedServicePage.getSuccessToastText();
    expect(toastMessage).toContain('Service saved');
    console.log(`✓ Success message verified: "${toastMessage}"`);

    // ==================== STEP 11: Search for the updated canned service ====================
    console.log('\n🔍 STEP 11: Searching for updated canned service...');
    
    // Navigate back to canned services list
    await cannedServicePage.navigateToCatalogCannedServices();
    
    await cannedServicePage.searchCannedService(updatedTitle);
    await page.waitForTimeout(1500);
    
    const updatedFoundTitle = await cannedServicePage.getCannedServiceTitleFromList();
    expect(updatedFoundTitle).toContain(updatedTitle);
    console.log(`✓ Found updated canned service: ${updatedFoundTitle}`);
    
    // Extract and validate total price
    const priceMatch = updatedFoundTitle.match(/Price:\s*\$?([\d,]+\.?\d*)/);
    if (priceMatch) {
      const totalPrice = parseFloat(priceMatch[1].replace(/,/g, ''));
      const roundedTotal = Math.round(totalPrice * 100) / 100;
      const roundedSubtotals = Math.round(totalSubtotals * 100) / 100;
      
      expect(roundedSubtotals).toBe(roundedTotal);
      console.log(`\n✅ Total price validation: Sum of subtotals ($${roundedSubtotals}) = Total price ($${roundedTotal}) ✓`);
    }

    // ==================== STEP 12: Open and verify all updates are retained ====================
    console.log('\n📖 STEP 12: Opening updated canned service and validating retention...');
    
    await cannedServicePage.clickFirstCannedServiceInList();
    await page.waitForTimeout(2000);
    
    // Verify title
    const retainedTitle = await cannedServicePage.getCannedServiceTitle();
    expect(retainedTitle).toBe(updatedTitle);
    console.log(`✓ Title retained: ${retainedTitle}`);
    
    // Verify item details
    const retainedItemDetails = await cannedServicePage.getAllItemDetails(existingCannedService.itemDetails.length);
    expect(retainedItemDetails.length).toBe(updatedItemDetails.length);
    console.log(`✓ Item count retained: ${retainedItemDetails.length} items`);
    
    // Validate each item's details are retained
    console.log('\n🔍 Validating retained values...');
    for (let i = 0; i < updatedItemDetails.length; i++) {
      const updated = updatedItemDetails[i];
      const retained = retainedItemDetails[i];
      
      // Parse numeric values for comparison
      const updatedPrice = parseFloat(updated.price.replace(/\$/g, ''));
      const retainedPrice = parseFloat(retained.price.replace(/\$/g, ''));
      const updatedQty = parseFloat(updated.qtyHours);
      const retainedQty = parseFloat(retained.qtyHours);
      const updatedSubtotal = parseFloat(updated.subtotal.replace(/\$/g, ''));
      const retainedSubtotal = parseFloat(retained.subtotal.replace(/\$/g, ''));
      
      expect(retained.description).toBe(updated.description);
      expect(retained.taxable).toBe(updated.taxable);
      expect(retainedPrice).toBe(updatedPrice);
      expect(retainedQty).toBe(updatedQty);
      expect(retainedSubtotal).toBe(updatedSubtotal);
      
      console.log(`✓ Row ${i + 1}: All updated values retained correctly`);
    }
    console.log('✓ All item details are retained correctly!');

    // ==================== STEP 13: Save updated data to JSON ====================
    console.log('\n💾 STEP 13: Saving updated canned service data to JSON...');
    
    // Calculate original total
    const originalTotal = initialItemDetails.reduce((sum, item) => {
      const subtotal = parseFloat(item.subtotal.replace(/[$,]/g, ''));
      return sum + subtotal;
    }, 0);
    
    const updatedCannedServiceData = {
      cannedServiceName: updatedTitle,
      originalName: existingCannedService.cannedServiceName,
      itemDetails: retainedItemDetails,
      totalPrice: `$${totalSubtotals.toFixed(2)}`,
      lastUpdated: new Date().toISOString()
    };
    
    cannedServiceJsonHelper.write(scenario.jsonKey, updatedCannedServiceData);
    console.log(`✓ Updated canned service data saved to JSON with key: ${scenario.jsonKey}`);
    
    console.log('\n✅ Test completed successfully!');
    console.log(`   Original Name: ${existingCannedService.cannedServiceName}`);
    console.log(`   Updated Name: ${updatedTitle}`);
    console.log(`   Original Total: $${originalTotal.toFixed(2)}`);
    console.log(`   Updated Total: $${totalSubtotals.toFixed(2)}`);
    console.log(`   Items Updated: ${scenario.updates.items.length} quantities changed`);
  });
});

const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { FeePage } = require('../../pages/catalog/FeePage');
const { ROPage } = require('../../pages/ro/ROPage');
const JSONHelper = require('../../utilities/jsonHelper');
const scenariosData = require('../../test-data/catalog/scenarios/percentage-fee-tire-ro-level-update-scenarios.json');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const feesJsonHelper = new JSONHelper('catalog/output/percentage-fees-tire.json');
const vehicleJsonHelper = new JSONHelper('vehicles/output/vehicles.json');
const tireJsonHelper = new JSONHelper('catalog/output/tires.json');
const scenarios = scenariosData.scenarios;

test.setTimeout(120000);

test.describe('Percentage Fee with Tire Association - RO Level Tests', () => {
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
    
    hasLoggedIn = true;
    console.log('✓ Logged in successfully');
  });

  test.afterAll(async () => {
    if (page) {
      await page.close();
    }
  });

  // Generate tests dynamically from scenarios
  for (const scenario of scenarios) {
    test(`${scenario.description}`, async () => {
      test.skip(!hasLoggedIn, 'Login failed');
      
      // Add timestamp to fee name for uniqueness
      const timestamp = Date.now();
      const random = Math.floor(Math.random() * 10000);
      const feeData = {
        ...scenario.feeData,
        feeName: `${scenario.feeData.feeName} ${timestamp}-${random}`
      };
      
      const feePage = new FeePage(page);
      const roPage = new ROPage(page);

      console.log('\n=== Step 1: Create Percentage Fee (No Association Yet) ===');

      // Create fee without association first
      const feeDataWithoutAssociation = { ...feeData };
      delete feeDataWithoutAssociation.associateItem;
      
      await feePage.createFee(feeDataWithoutAssociation);
      console.log(`✓ Percentage fee created successfully: ${feeData.feeName}`);

    console.log('\n=== Step 2: Add Tire to RO (Row 1) ===');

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

    // Get tire from JSON using the tireKey from scenario
    let tireModel = '';
    let tireCost = '100'; // default
    let tirePrice = '150'; // default
    let tireQuantity = '4'; // default
    try {
      const tires = tireJsonHelper.readAll();
      const associatedTire = tires[scenario.tireKey];
      if (associatedTire) {
        tireModel = associatedTire.model;
        // Use catalog values for calculations (current tire values in system)
        tireCost = associatedTire.catalogCost || associatedTire.initialCost || '100';
        tirePrice = associatedTire.catalogPrice || associatedTire.initialPrice || '150';
        tireQuantity = associatedTire.catalogQty || associatedTire.initialQty || '4';
        console.log(`✓ Using tire from JSON: ${tireModel}`);
        console.log(`  Tire catalog cost: $${tireCost}, price: $${tirePrice}, qty: ${tireQuantity}`);
      } else {
        console.log('⚠ Tire not found in JSON, using default');
        tireModel = 'Test Tire';
      }
    } catch (error) {
      console.log('⚠ Could not read tire from JSON, using default');
      tireModel = 'Test Tire';
    }

    // Add service - Row 1: Tire
    const serviceButton = newPage.locator('(//button[@id="add-canned-service"]/span/span)[2]');
    await serviceButton.click();
    console.log('✓ Service button clicked');

    // Select Tire line item type for first row
    try {
      await newRoPage.serviceLineItemTypeDropdown(0, 0).click();
      await newRoPage.selectLineItemType('Tire').click();
      await newPage.waitForTimeout(1000);
      console.log('✓ Tire line item type selected');
    } catch (error) {
      console.log('Line item type selection error:', error.message);
    }

    // Wait for the tire name input field to be available and visible
    const tireSearchInput = newPage.locator("//input[@placeholder='Enter tire name*']");
    await tireSearchInput.waitFor({ state: 'visible', timeout: 10000 });
    
    // Search for the tire by model name
    await tireSearchInput.fill(tireModel);
    await newPage.waitForTimeout(1500);

    // Remove last letter with backspace to trigger dropdown
    await tireSearchInput.press('Backspace');
    await newPage.waitForTimeout(2000);

    // Select tire from dropdown
    const tireItem = newPage.locator("//ul[@id='ac-estimate-service-item-name-list-0-0']//li[@id='item-0']").first();
    await tireItem.click();
    await newPage.waitForTimeout(3000);
    console.log('✓ Tire added to RO in Row 1 with default values');

    console.log('\n=== Step 3: Add Percentage Fee in Row 2 ===');

    // Click dropdown in second row (0-1)
    const secondRowDropdown = newPage.locator("//input[@id='estimate-service-item-type-0-1']");
    await secondRowDropdown.waitFor({ state: 'visible', timeout: 10000 });
    await secondRowDropdown.click();
    await newPage.waitForTimeout(1000);

    // Select Fees option
    const feeOption = newPage.locator("//div[@class='ng-star-inserted'][normalize-space()='Fees']");
    await feeOption.waitFor({ state: 'visible', timeout: 10000 });
    await feeOption.click();
    await newPage.waitForTimeout(2000);
    console.log('✓ Fees line item type selected in Row 2');

    // Wait for the fee name input field to be available and visible
    const feeSearchInput = newPage.locator("//input[@placeholder='Enter fees name*']");
    await feeSearchInput.waitFor({ state: 'visible', timeout: 10000 });
    
    // Search for the fee by name - use full fee name
    await feeSearchInput.fill(feeData.feeName);
    await newPage.waitForTimeout(2000);

    // Press backspace after the last letter to trigger dropdown
    await feeSearchInput.press('Backspace');
    await newPage.waitForTimeout(2000);

    // Select fee from dropdown using row-specific autocomplete list
    const feeItem = newPage.locator("//ul[@id='ac-estimate-service-item-name-list-0-1']//li[@id='item-0']").first();
    await feeItem.waitFor({ state: 'visible', timeout: 10000 });
    await feeItem.click();
    await newPage.waitForTimeout(3000);
    console.log('✓ Percentage fee added to RO in Row 2 (currently $0 - no association yet)');

    console.log('\n=== Step 4: Click on Fee to Open Update Modal and Associate Tire ===');

    // Click on the fee overlay in row 2 to open the update modal
    const feeOverlay = newPage.locator("(//div[contains(@class,'quickbook-comp')]//div[contains(@class,'estimate-canned-types')]//div[contains(@class,'input-click-overlay')])[2]");
    await feeOverlay.waitFor({ state: 'visible', timeout: 10000 });
    await feeOverlay.click();
    await newPage.waitForTimeout(3000);
    console.log('✓ Clicked on fee overlay to open update modal');

    // Click on the 'Select item from RO' search box - tire from RO should appear automatically
    const itemSearchInModal = newPage.locator("//input[@placeholder='Select item from RO']");
    await itemSearchInModal.waitFor({ state: 'visible', timeout: 10000 });
    await itemSearchInModal.click();
    await newPage.waitForTimeout(2000);
    console.log('✓ Clicked on item search - tire from RO should be visible');

    // Verify and select the first item (should be tire from RO)
    const firstSearchItem = newPage.locator("//div[contains(@class,'flex-column')]//p[contains(@class,'search-title')]//strong").first();
    await firstSearchItem.waitFor({ state: 'visible', timeout: 10000 });
    const firstItemText = await firstSearchItem.textContent();
    console.log(`First item in search results: ${firstItemText}`);
    
    // Verify it matches the tire we added (compare first part for flexibility)
    const tireModelShort = tireModel.substring(0, Math.min(20, tireModel.length));
    expect(firstItemText.trim()).toContain(tireModelShort);
    console.log(`✓ Verified first item matches tire from RO: ${tireModel}`);
    
    // Click on the first item to associate it with fee
    await firstSearchItem.click();
    await newPage.waitForTimeout(5000); // Give time for tire association to calculate
    console.log('✓ Associated tire from RO with percentage fee');

    console.log('\n=== Validating Total Fee Cost and Price Calculations ===');
    
    // Use tire values from JSON (catalogCost and catalogPrice are current values in system)
    const tireCostFloat = parseFloat(tireCost);
    const tirePriceFloat = parseFloat(tirePrice);
    const tireQuantityFloat = parseFloat(tireQuantity);
    const totalTireCost = tireCostFloat * tireQuantityFloat;
    const totalTirePrice = tirePriceFloat * tireQuantityFloat;
    
    console.log(`Tire cost (from JSON): $${tireCostFloat}`);
    console.log(`Tire price (from JSON): $${tirePriceFloat}`);
    console.log(`Tire quantity (from JSON): ${tireQuantityFloat}`);
    console.log(`Total tire cost: $${totalTireCost.toFixed(2)} = $${tireCostFloat} × ${tireQuantityFloat}`);
    console.log(`Total tire price: $${totalTirePrice.toFixed(2)} = $${tirePriceFloat} × ${tireQuantityFloat}`);
    
    // Get fee cost and price percentages
    const feeCostPercentage = parseFloat(feeData.cost);
    const feePricePercentage = parseFloat(feeData.price);
    console.log(`Fee cost percentage: ${feeCostPercentage}%`);
    console.log(`Fee price percentage: ${feePricePercentage}%`);
    
    // Get total fee cost and price from modal - wait for values to populate
    const totalFeeCostInput = newPage.locator("//input[@id='fee-total-cost']");
    const totalFeePriceInput = newPage.locator("//input[@id='fee-total-price']");
    
    await totalFeeCostInput.waitFor({ state: 'visible', timeout: 10000 });
    await newPage.waitForTimeout(2000); // Extra wait for calculation
    
    const totalFeeCostText = await totalFeeCostInput.inputValue();
    const actualTotalFeeCost = parseFloat(totalFeeCostText.replace(/[$,]/g, ''));
    console.log(`Actual total fee cost in modal: $${actualTotalFeeCost}`);
    
    // Calculate expected fee cost = fee cost % × total tire cost
    const expectedTotalFeeCost = (feeCostPercentage / 100) * totalTireCost;
    console.log(`Expected total fee cost: $${expectedTotalFeeCost.toFixed(2)} = ${feeCostPercentage}% × $${totalTireCost.toFixed(2)}`);
    
    // Verify fee cost calculation
    expect(actualTotalFeeCost).toBeCloseTo(expectedTotalFeeCost, 2);
    console.log(`✓ Total fee cost verified: $${actualTotalFeeCost} = ${feeCostPercentage}% of total tire cost ($${totalTireCost.toFixed(2)})`);
    
    // Get and verify total fee price
    await totalFeePriceInput.waitFor({ state: 'visible', timeout: 10000 });
    const totalFeePriceText = await totalFeePriceInput.inputValue();
    const actualTotalFeePrice = parseFloat(totalFeePriceText.replace(/[$,]/g, ''));
    console.log(`Actual total fee price in modal: $${actualTotalFeePrice}`);
    
    // Calculate expected fee price
    const expectedFeePrice = totalTirePrice * (feePricePercentage / 100);
    console.log(`Expected total fee price: $${expectedFeePrice.toFixed(2)} = ${feePricePercentage}% of total tire price ($${totalTirePrice.toFixed(2)})`);
    
    // Verify fee price calculation
    expect(actualTotalFeePrice).toBeCloseTo(expectedFeePrice, 2);
    console.log(`✓ Total fee price verified: $${actualTotalFeePrice} = ${feePricePercentage}% of total tire price ($${totalTirePrice.toFixed(2)})`);
    
    // Log summary of calculations
    console.log('\n=== Summary of Calculations ===');
    console.log(`Total Tire Price (Price × Qty): $${tirePriceFloat} × ${tireQuantityFloat} = $${totalTirePrice.toFixed(2)}`);
    console.log(`Total Tire Cost (derived): $${totalTireCost.toFixed(2)}`);
    console.log(`Fee Cost (${feeCostPercentage}% of tire cost): $${actualTotalFeeCost}`);
    console.log(`Fee Price (${feePricePercentage}% of tire price): $${actualTotalFeePrice}`);
    
    // Click Save button in modal
    const saveButton = newPage.locator("//button[@id='fee-save-btn']");
    await saveButton.waitFor({ state: 'visible', timeout: 10000 });
    await saveButton.click();
    await newPage.waitForTimeout(4000);
    console.log('✓ Fee modal saved - percentage fee should now calculate based on tire');

    console.log('\n=== Step 5: Verify Percentage Fee Calculated Values ===');
    console.log('Note: Percentage fee with tire association should show calculated cost and price');

    // Use tire price from JSON for calculations
    const tirePriceForCalc = tirePriceFloat;
    console.log(`Tire price from RO: $${tirePriceForCalc}`);

    // Get fee values from RO (Row 2)
    const feePriceInput = newPage.locator('#estimate-service-item-price-0-1');
    const feeQuantityInput = newPage.locator('#estimate-service-item-count-0-1');
    const feeAmountLocator = newRoPage.serviceItemSubtotal(0, 1);

    // Wait for fee to be populated
    await newPage.waitForTimeout(2000);

    // Get initial fee price, quantity, and amount
    const initialFeePrice = await feePriceInput.inputValue();
    const initialFeeQuantity = await feeQuantityInput.inputValue();
    const initialFeeAmountText = await feeAmountLocator.textContent();

    console.log(`Initial Fee Price: $${initialFeePrice}`);
    console.log(`Initial Fee Quantity: ${initialFeeQuantity}`);
    console.log(`Initial Fee Amount: ${initialFeeAmountText}`);

    // Verify fee price (per unit) = fee price % × tire price (per unit)
    const cleanInitialPrice = parseFloat(initialFeePrice.replace(/[^0-9.-]/g, ''));
    const expectedFeePerUnitPrice = tirePriceForCalc * (feePricePercentage / 100);
    expect(cleanInitialPrice).toBeCloseTo(expectedFeePerUnitPrice, 2);
    console.log(`✓ Fee price (per unit) on RO: $${cleanInitialPrice} = ${feePricePercentage}% of tire price ($${tirePriceForCalc})`);

    // Verify fee quantity matches tire quantity
    const cleanInitialQuantity = parseFloat(initialFeeQuantity);
    expect(cleanInitialQuantity).toBe(tireQuantityFloat);
    console.log(`✓ Fee quantity: ${cleanInitialQuantity} (matches tire quantity)`);

    // Verify fee amount = fee price × fee quantity
    const cleanInitialAmount = parseFloat(initialFeeAmountText.replace(/[^0-9.-]/g, ''));
    const expectedAmount = cleanInitialPrice * cleanInitialQuantity;
    expect(cleanInitialAmount).toBeCloseTo(expectedAmount, 2);
    console.log(`✓ Fee amount on RO: $${cleanInitialAmount} = $${cleanInitialPrice} × ${cleanInitialQuantity}`);

    // Verify fee amount equals modal total fee price
    expect(cleanInitialAmount).toBeCloseTo(actualTotalFeePrice, 2);
    console.log(`✓ Fee amount matches modal total fee price: $${cleanInitialAmount} = $${actualTotalFeePrice.toFixed(2)}`);

    // Save output to JSON
    const outputData = {
      feeName: feeData.feeName,
      feeType: feeData.feeType,
      feeCostPercentage: feeCostPercentage,
      feePricePercentage: feePricePercentage,
      associatedTire: tireModel,
      tirePrice: tirePriceForCalc,
      tireQuantity: tireQuantityFloat,
      totalTirePrice: totalTirePrice,
      totalTireCost: totalTireCost,
      modalTotalFeeCost: actualTotalFeeCost,
      modalTotalFeePrice: actualTotalFeePrice,
      roFeePerUnitPrice: cleanInitialPrice,
      roFeeQuantity: cleanInitialQuantity,
      roFeeAmount: cleanInitialAmount,
      calculations: {
        totalTirePrice: `$${tirePriceForCalc} × ${tireQuantityFloat} = $${totalTirePrice.toFixed(2)}`,
        totalTireCost: `Derived from fee cost: $${actualTotalFeeCost} / ${feeCostPercentage}% = $${totalTireCost.toFixed(2)}`,
        modalFeeCost: `${feeCostPercentage}% × $${totalTireCost.toFixed(2)} = $${actualTotalFeeCost}`,
        modalFeePrice: `${feePricePercentage}% × $${totalTirePrice.toFixed(2)} = $${actualTotalFeePrice}`,
        roFeePerUnitPrice: `${feePricePercentage}% × $${tirePriceForCalc} = $${cleanInitialPrice}`,
        roFeeAmount: `$${cleanInitialPrice} × ${cleanInitialQuantity} = $${cleanInitialAmount}`
      },
      timestamp: new Date().toISOString()
    };

    feesJsonHelper.write(scenario.jsonKey, outputData);
    console.log('✓ Test completed successfully - All validations passed');
  });
  }
});

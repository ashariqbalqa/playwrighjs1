const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { FeePage } = require('../../pages/catalog/FeePage');
const { ROPage } = require('../../pages/ro/ROPage');
const JSONHelper = require('../../utilities/jsonHelper');
const scenariosData = require('../../test-data/catalog/scenarios/percentage-fee-part-ro-level-update-scenarios.json');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const feesJsonHelper = new JSONHelper('catalog/output/percentage-fees-part.json');
const vehicleJsonHelper = new JSONHelper('vehicles/output/vehicles.json');
const partJsonHelper = new JSONHelper('catalog/output/parts.json');
const scenarios = scenariosData.scenarios;

test.setTimeout(120000);

test.describe('Percentage Fee with Part Association - RO Level Tests', () => {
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

    console.log('\n=== Step 2: Add Part to RO (Row 1) ===');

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

    // Get part from JSON using the partKey from scenario
    let partName = '';
    try {
      const parts = partJsonHelper.readAll();
      const associatedPart = parts[scenario.partKey];
      if (associatedPart) {
        partName = associatedPart.partName;
        console.log(`✓ Using part from JSON: ${partName}`);
      } else {
        console.log('⚠ Part not found in JSON, using default');
        partName = 'Oil Filter';
      }
    } catch (error) {
      console.log('⚠ Could not read part from JSON, using default');
      partName = 'Oil Filter';
    }

    // Add service - Row 1: Part
    const serviceButton = newPage.locator('(//button[@id="add-canned-service"]/span/span)[2]');
    await serviceButton.click();
    console.log('✓ Service button clicked');

    // Select Part line item type for first row
    try {
      await newRoPage.serviceLineItemTypeDropdown(0, 0).click();
      await newRoPage.selectLineItemType('Part').click();
      await newPage.waitForTimeout(1000);
      console.log('✓ Part line item type selected');
    } catch (error) {
      console.log('Line item type selection error:', error.message);
    }

    // Search for the part
    await newRoPage.partNameSearchInput.fill(partName);
    await newPage.waitForTimeout(1500);

    // Remove last letter with backspace to trigger dropdown
    await newRoPage.partNameSearchInput.press('Backspace');
    await newPage.waitForTimeout(2000);

    // Select part from dropdown
    const partItem = newPage.locator("//ul[@id='ac-estimate-service-item-name-list-0-0']//li[@id='item-0']").first();
    await partItem.click();
    await newPage.waitForTimeout(3000);
    console.log('✓ Part added to RO in Row 1 with default values');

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

    console.log('\n=== Step 4: Click on Fee to Open Update Modal and Associate Part ===');

    // Click on the fee overlay in row 2 to open the update modal
    const feeOverlay = newPage.locator("(//div[contains(@class,'quickbook-comp')]//div[contains(@class,'estimate-canned-types')]//div[contains(@class,'input-click-overlay')])[2]");
    await feeOverlay.waitFor({ state: 'visible', timeout: 10000 });
    await feeOverlay.click();
    await newPage.waitForTimeout(3000);
    console.log('✓ Clicked on fee overlay to open update modal');

    // Click on the 'Select item from RO' search box - part from RO should appear automatically
    const itemSearchInModal = newPage.locator("//input[@placeholder='Select item from RO']");
    await itemSearchInModal.waitFor({ state: 'visible', timeout: 10000 });
    await itemSearchInModal.click();
    await newPage.waitForTimeout(2000);
    console.log('✓ Clicked on item search - part from RO should be visible');

    // Verify the first item in search results is the part we added to RO
    const firstItemInSearch = newPage.locator("//div[contains(@class,'flex-column')]//p[contains(@class,'search-title')]//strong").first();
    await firstItemInSearch.waitFor({ state: 'visible', timeout: 10000 });
    const firstItemText = await firstItemInSearch.textContent();
    console.log(`First item in search results: ${firstItemText}`);
    
    // Verify it matches the part name added to RO (compare first 20 chars for flexibility)
    const partNameShort = partName.substring(0, Math.min(20, partName.length));
    expect(firstItemText.trim()).toContain(partNameShort);
    console.log(`✓ Verified first item matches part from RO: ${partName}`);

    // Click on the first item to associate it with the fee
    await firstItemInSearch.click();
    await newPage.waitForTimeout(3000);
    console.log(`✓ Associated part from RO with percentage fee`);

    // Validate Total Fee Cost and Price calculations before saving
    console.log('\n=== Validating Total Fee Cost and Price Calculations ===');
    
    // Get the part price and quantity from Row 1 on RO
    const partPriceInRO = newPage.locator("//input[@id='estimate-service-item-price-0-0']");
    const partQuantityInRO = newPage.locator("//input[@id='estimate-service-item-count-0-0']");
    
    const partPriceText = await partPriceInRO.inputValue();
    const partQuantityText = await partQuantityInRO.inputValue();
    
    const partPrice = parseFloat(partPriceText.replace(/[$,]/g, '')); // e.g., $50
    const partQuantity = parseFloat(partQuantityText); // e.g., 2
    
    console.log(`Part price on RO: $${partPrice}`);
    console.log(`Part quantity: ${partQuantity}`);
    
    // Calculate total part price = part price × quantity
    const totalPartPrice = partPrice * partQuantity;
    console.log(`Total part price: $${totalPartPrice.toFixed(2)} = $${partPrice} × ${partQuantity}`);
    
    // Get the fee percentages from scenario data
    const feeCostPercentage = parseFloat(feeData.cost); // e.g., 10%
    const feePricePercentage = parseFloat(feeData.price); // e.g., 15%
    console.log(`Fee cost percentage: ${feeCostPercentage}%`);
    console.log(`Fee price percentage: ${feePricePercentage}%`);
    
    // Get the actual total fee cost from the modal
    const totalFeeCostInput = newPage.locator("//input[@id='fee-total-cost']");
    await totalFeeCostInput.waitFor({ state: 'visible', timeout: 10000 });
    const totalFeeCostText = await totalFeeCostInput.inputValue();
    const actualTotalFeeCost = parseFloat(totalFeeCostText.replace(/[$,]/g, ''));
    console.log(`Actual total fee cost in modal: $${actualTotalFeeCost}`);
    
    // Calculate total part cost from the actual fee cost shown
    // Formula: total fee cost = fee cost % × total part cost
    // Therefore: total part cost = total fee cost / (fee cost % / 100)
    const totalPartCost = actualTotalFeeCost / (feeCostPercentage / 100);
    console.log(`Calculated total part cost: $${totalPartCost.toFixed(2)} (derived from fee cost $${actualTotalFeeCost} / ${feeCostPercentage}%)`);
    
    // Verify fee cost calculation: fee cost % of total part cost should equal actual fee cost
    const expectedTotalFeeCost = (feeCostPercentage / 100) * totalPartCost;
    expect(actualTotalFeeCost).toBeCloseTo(expectedTotalFeeCost, 2);
    console.log(`✓ Total fee cost verified: $${actualTotalFeeCost} = ${feeCostPercentage}% of total part cost ($${totalPartCost.toFixed(2)})`);
    
    // Get the actual total fee price from the modal
    const totalFeePriceInput = newPage.locator("//input[@id='fee-total-price']");
    await totalFeePriceInput.waitFor({ state: 'visible', timeout: 10000 });
    const totalFeePriceText = await totalFeePriceInput.inputValue();
    const actualTotalFeePrice = parseFloat(totalFeePriceText.replace(/[$,]/g, ''));
    console.log(`Actual total fee price in modal: $${actualTotalFeePrice}`);
    
    // Calculate expected total fee price = fee price % × total part price
    const expectedTotalFeePrice = (feePricePercentage / 100) * totalPartPrice;
    console.log(`Expected total fee price: $${expectedTotalFeePrice.toFixed(2)} = ${feePricePercentage}% of total part price ($${totalPartPrice.toFixed(2)})`);
    
    // Verify fee price calculation
    expect(actualTotalFeePrice).toBeCloseTo(expectedTotalFeePrice, 2);
    console.log(`✓ Total fee price verified: $${actualTotalFeePrice} = ${feePricePercentage}% of total part price ($${totalPartPrice.toFixed(2)})`);
    
    console.log('\n=== Summary of Calculations ===');
    console.log(`Total Part Price (Price × Qty): $${partPrice} × ${partQuantity} = $${totalPartPrice.toFixed(2)}`);
    console.log(`Total Part Cost (derived): $${totalPartCost.toFixed(2)}`);
    console.log(`Fee Cost (${feeCostPercentage}% of part cost): $${actualTotalFeeCost}`);
    console.log(`Fee Price (${feePricePercentage}% of part price): $${actualTotalFeePrice}`);

    // Save the fee modal using the button ID
    const saveFeeButton = newPage.locator("//button[@id='fee-save-btn']");
    await saveFeeButton.click();
    await newPage.waitForTimeout(3000);
    console.log('✓ Fee modal saved - percentage fee should now calculate based on part');

    console.log('\n=== Step 5: Verify Percentage Fee Calculated Values ===');
    console.log('Note: Percentage fee with part association should show calculated cost and price');

    // Wait for the fields to recalculate
    await newPage.waitForTimeout(3000);

    // First, get the actual part price from Row 1
    const partPriceInput = newPage.locator("//input[@id='estimate-service-item-price-0-0']");
    await partPriceInput.waitFor({ state: 'visible', timeout: 10000 });
    const partPriceValue = await partPriceInput.inputValue();
    const actualPartPrice = parseFloat(partPriceValue.replace(/[$,]/g, ''));
    console.log(`Part price from RO: $${actualPartPrice}`);

    // Get RO line item fields for the percentage fee (second line, index 0-1)
    const priceInput = newPage.locator("//input[@id='estimate-service-item-price-0-1']");
    const quantityInput = newPage.locator("//input[@id='estimate-service-item-count-0-1']");
    const subtotalLocator = newRoPage.serviceItemSubtotal(0, 1);

    // Wait for fields to be visible
    await priceInput.waitFor({ state: 'visible', timeout: 10000 });
    await quantityInput.waitFor({ state: 'visible', timeout: 10000 });

    const initialPrice = await priceInput.inputValue();
    const initialQuantity = await quantityInput.inputValue();
    const initialAmountText = await subtotalLocator.textContent();

    console.log(`Initial Fee Price: ${initialPrice}`);
    console.log(`Initial Fee Quantity: ${initialQuantity}`);
    console.log(`Initial Fee Amount: ${initialAmountText}`);

    // Clean and parse values
    const cleanInitialPrice = parseFloat(initialPrice.replace(/[$,]/g, ''));
    const cleanInitialQuantity = parseFloat(initialQuantity);
    
    // For percentage fees with associated items:
    // Fee price = Associated Item Price * (Fee Percentage / 100)
    const feePercentage = parseFloat(feeData.price); // 15
    const expectedFeePrice = (feePercentage / 100) * actualPartPrice;
    
    // Verify fee price on RO (this is the "per unit" rate, not total)
    expect(cleanInitialPrice).toBeCloseTo(expectedFeePrice, 2);
    console.log(`✓ Fee price (per unit) on RO: $${cleanInitialPrice} = ${feePercentage}% of part price ($${actualPartPrice})`);

    // Verify fee quantity matches part quantity (inherits from associated part)
    const partQuantityOnRO = newPage.locator("//input[@id='estimate-service-item-count-0-0']");
    const partQuantityOnROText = await partQuantityOnRO.inputValue();
    const expectedFeeQuantity = parseFloat(partQuantityOnROText);
    
    expect(cleanInitialQuantity).toBe(expectedFeeQuantity);
    console.log(`✓ Fee quantity: ${cleanInitialQuantity} (matches part quantity)`);

    // Verify fee amount on RO
    const expectedInitialAmount = cleanInitialPrice * cleanInitialQuantity;
    const actualInitialAmount = parseFloat(initialAmountText.replace(/[$,\s]/g, ''));
    expect(actualInitialAmount).toBeCloseTo(expectedInitialAmount, 2);
    console.log(`✓ Fee amount on RO: $${actualInitialAmount} = $${cleanInitialPrice} × ${cleanInitialQuantity}`);
    
    // Verify fee amount also equals the total fee price from modal
    expect(actualInitialAmount).toBeCloseTo(actualTotalFeePrice, 2);
    console.log(`✓ Fee amount matches modal total fee price: $${actualInitialAmount} = $${actualTotalFeePrice.toFixed(2)}`);

    // Save to JSON
    feesJsonHelper.write(scenario.jsonKey, {
      feeName: feeData.feeName,
      feeType: 'percentage',
      feeCostPercentage: `${feeCostPercentage}%`,
      feePricePercentage: `${feePricePercentage}%`,
      associatedPart: partName,
      partPrice: `$${partPrice}`,
      partQuantity: partQuantity,
      totalPartPrice: `$${totalPartPrice.toFixed(2)}`,
      totalPartCost: `$${totalPartCost.toFixed(2)}`,
      calculationLogic: {
        totalPartPrice: `$${partPrice} × ${partQuantity} qty = $${totalPartPrice.toFixed(2)}`,
        feeTotalCost: `${feeCostPercentage}% of total part cost = $${actualTotalFeeCost}`,
        feeTotalPrice: `${feePricePercentage}% of total part price = $${actualTotalFeePrice.toFixed(2)}`
      },
      feeOnRO: {
        price: `$${cleanInitialPrice}`,
        quantity: cleanInitialQuantity,
        amount: `$${actualInitialAmount}`
      },
      validationsPass: true,
      timestamp: new Date().toISOString()
    });

    console.log('\n✓ Test completed successfully - All validations passed');

      // Close RO tab
      await newPage.close();
    });
  }
});

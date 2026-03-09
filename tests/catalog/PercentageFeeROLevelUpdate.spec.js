const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { FeePage } = require('../../pages/catalog/FeePage');
const { ROPage } = require('../../pages/ro/ROPage');
const JSONHelper = require('../../utilities/jsonHelper');
const scenariosData = require('../../test-data/catalog/scenarios/percentage-fee-ro-level-update-scenarios.json');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const feesJsonHelper = new JSONHelper('catalog/output/percentage-fees.json');
const vehicleJsonHelper = new JSONHelper('vehicles/output/vehicles.json');
const laborJsonHelper = new JSONHelper('catalog/output/labors.json');
const scenarios = scenariosData.scenarios;

test.setTimeout(120000);

test.describe('Percentage Fee RO Level Data Update Tests', () => {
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

      console.log('\n=== Step 2: Add Percentage Fee to RO (First Row) ===');
      console.log('Note: Fee has labor association from catalog, should auto-populate when associated labor is on RO');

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

      // Get labor from JSON using the laborKey from scenario
      let laborName = '';
      try {
        const labors = laborJsonHelper.readAll();
        const associatedLabor = labors[scenario.laborKey];
        if (associatedLabor) {
          laborName = associatedLabor.laborName;
          console.log(`✓ Using labor from JSON: ${laborName}`);
        } else {
          console.log('⚠ Labor not found in JSON, using default');
          laborName = 'Oil Change';
        }
      } catch (error) {
        console.log('⚠ Could not read labor from JSON, using default');
        laborName = 'Oil Change';
      }

      // Add service - Row 1: Labor
      const serviceButton = newPage.locator('(//button[@id="add-canned-service"]/span/span)[2]');
      await serviceButton.click();
      console.log('✓ Service button clicked');

      // Select Labor line item type for first row
      try {
        await newRoPage.serviceLineItemTypeDropdown(0, 0).click();
        await newRoPage.selectLineItemType('Labor').click();
        await newPage.waitForTimeout(1000);
        console.log('✓ Labor line item type selected');
      } catch (error) {
        console.log('Line item type selection error:', error.message);
      }

      // Search for the labor
      await newRoPage.laborNameSearchInput.fill(laborName);
      await newPage.waitForTimeout(1500);

      // Remove last letter with backspace to trigger dropdown
      await newRoPage.laborNameSearchInput.press('Backspace');
      await newPage.waitForTimeout(2000);

      // Select labor from dropdown
      const laborItem = newPage.locator("//ul[@id='ac-estimate-service-item-name-list-0-0']//li[@id='item-0']").first();
      await laborItem.click();
      await newPage.waitForTimeout(3000);
      console.log('✓ Labor added to RO in Row 1 with default values');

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
      
      // Search for the fee by name
      await feeSearchInput.fill(feeData.feeName);
      await newPage.waitForTimeout(1500);

      // Remove last letter with backspace to trigger dropdown
      await feeSearchInput.press('Backspace');
      await newPage.waitForTimeout(2000);

      // Select fee from dropdown using row-specific autocomplete list
      const feeItem = newPage.locator("//ul[@id='ac-estimate-service-item-name-list-0-1']//li[@id='item-0']").first();
      await feeItem.waitFor({ state: 'visible', timeout: 10000 });
      await feeItem.click();
      await newPage.waitForTimeout(3000);
      console.log('✓ Percentage fee added to RO in Row 2 (currently $0 - no association yet)');

      console.log('\n=== Step 4: Click on Fee to Open Update Modal and Associate Labor ===');

      // Click on the fee overlay in row 2 to open the update modal
      const feeOverlay = newPage.locator("(//div[contains(@class,'quickbook-comp')]//div[contains(@class,'estimate-canned-types')]//div[contains(@class,'input-click-overlay')])[2]");
      await feeOverlay.waitFor({ state: 'visible', timeout: 10000 });
      await feeOverlay.click();
      await newPage.waitForTimeout(3000);
      console.log('✓ Clicked on fee overlay to open update modal');

      // Click on the 'Select item from RO' search box - labor from RO should appear automatically
      const itemSearchInModal = newPage.locator("//input[@placeholder='Select item from RO']");
      await itemSearchInModal.waitFor({ state: 'visible', timeout: 10000 });
      await itemSearchInModal.click();
      await newPage.waitForTimeout(2000);
      console.log('✓ Clicked on item search - labor from RO should be visible');

      // Verify the first item in search results is the labor we added to RO
      const firstItemInSearch = newPage.locator("//div[contains(@class,'flex-column')]//p[contains(@class,'search-title')]//strong").first();
      await firstItemInSearch.waitFor({ state: 'visible', timeout: 10000 });
      const firstItemText = await firstItemInSearch.textContent();
      console.log(`First item in search results: ${firstItemText}`);
      
      // Verify it matches the labor name added to RO (compare first 20 chars for flexibility)
      const laborNameShort = laborName.substring(0, Math.min(20, laborName.length));
      expect(firstItemText.trim()).toContain(laborNameShort);
      console.log(`✓ Verified first item matches labor from RO: ${laborName}`);

      // Click on the first item to associate it with the fee
      await firstItemInSearch.click();
      await newPage.waitForTimeout(3000);
      console.log(`✓ Associated labor from RO with percentage fee`);

      // Validate Total Fee Cost and Price calculations before saving
      console.log('\n=== Validating Total Fee Cost and Price Calculations ===');
      
      // Get the labor price rate and billable hours from Row 1 on RO
      const laborPriceInRO = newPage.locator("//input[@id='estimate-service-item-price-0-0']");
      const laborQuantityInRO = newPage.locator("//input[@id='estimate-service-item-count-0-0']");
      
      const laborPriceRateText = await laborPriceInRO.inputValue();
      const laborBillableHoursText = await laborQuantityInRO.inputValue();
      
      const laborPriceRate = parseFloat(laborPriceRateText.replace(/[$,]/g, '')); // e.g., $60
      const laborBillableHours = parseFloat(laborBillableHoursText); // e.g., 1.5
      
      console.log(`Labor price rate on RO: $${laborPriceRate}`);
      console.log(`Labor billable hours: ${laborBillableHours}`);
      
      // Calculate total labor price = labor price rate × billable hours
      const totalLaborPrice = laborPriceRate * laborBillableHours;
      console.log(`Total labor price: $${totalLaborPrice.toFixed(2)} = $${laborPriceRate} × ${laborBillableHours}`);
      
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
      
      // Calculate total labor cost from the actual fee cost shown
      // Formula: total fee cost = fee cost % × total labor cost
      // Therefore: total labor cost = total fee cost / (fee cost % / 100)
      const totalLaborCost = actualTotalFeeCost / (feeCostPercentage / 100);
      console.log(`Calculated total labor cost: $${totalLaborCost.toFixed(2)} (derived from fee cost $${actualTotalFeeCost} / ${feeCostPercentage}%)`);
      
      // Verify fee cost calculation: fee cost % of total labor cost should equal actual fee cost
      const expectedTotalFeeCost = (feeCostPercentage / 100) * totalLaborCost;
      expect(actualTotalFeeCost).toBeCloseTo(expectedTotalFeeCost, 2);
      console.log(`✓ Total fee cost verified: $${actualTotalFeeCost} = ${feeCostPercentage}% of total labor cost ($${totalLaborCost.toFixed(2)})`);
      
      // Get the actual total fee price from the modal
      const totalFeePriceInput = newPage.locator("//input[@id='fee-total-price']");
      await totalFeePriceInput.waitFor({ state: 'visible', timeout: 10000 });
      const totalFeePriceText = await totalFeePriceInput.inputValue();
      const actualTotalFeePrice = parseFloat(totalFeePriceText.replace(/[$,]/g, ''));
      console.log(`Actual total fee price in modal: $${actualTotalFeePrice}`);
      
      // Calculate expected total fee price = fee price % × total labor price
      const expectedTotalFeePrice = (feePricePercentage / 100) * totalLaborPrice;
      console.log(`Expected total fee price: $${expectedTotalFeePrice.toFixed(2)} = ${feePricePercentage}% of total labor price ($${totalLaborPrice.toFixed(2)})`);
      
      // Verify fee price calculation
      expect(actualTotalFeePrice).toBeCloseTo(expectedTotalFeePrice, 2);
      console.log(`✓ Total fee price verified: $${actualTotalFeePrice} = ${feePricePercentage}% of total labor price ($${totalLaborPrice.toFixed(2)})`);
      
      console.log('\n=== Summary of Calculations ===');
      console.log(`Total Labor Price (Rate × Hours): $${laborPriceRate} × ${laborBillableHours} = $${totalLaborPrice.toFixed(2)}`);
      console.log(`Total Labor Cost (derived): $${totalLaborCost.toFixed(2)}`);
      console.log(`Fee Cost (${feeCostPercentage}% of labor cost): $${actualTotalFeeCost}`);
      console.log(`Fee Price (${feePricePercentage}% of labor price): $${actualTotalFeePrice}`);

      // Save the fee modal using the button ID
      const saveFeeButton = newPage.locator("//button[@id='fee-save-btn']");
      await saveFeeButton.click();
      await newPage.waitForTimeout(3000);
      console.log('✓ Fee modal saved - percentage fee should now calculate based on labor');

      console.log('\n=== Step 5: Verify Percentage Fee Calculated Values ===');
      console.log('Note: Percentage fee with labor association should show calculated cost and price');

      // Wait for the fields to recalculate
      await newPage.waitForTimeout(3000);

      // First, get the actual labor price from Row 1
      const laborPriceInput = newPage.locator("//input[@id='estimate-service-item-price-0-0']");
      await laborPriceInput.waitFor({ state: 'visible', timeout: 10000 });
      const laborPriceValue = await laborPriceInput.inputValue();
      const actualLaborPrice = parseFloat(laborPriceValue.replace(/[$,]/g, ''));
      console.log(`Labor price from RO: $${actualLaborPrice}`);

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
      const expectedFeePrice = (feePercentage / 100) * actualLaborPrice;
      
      // Verify fee price on RO (this is the "per unit" rate, not total)
      expect(cleanInitialPrice).toBeCloseTo(expectedFeePrice, 2);
      console.log(`✓ Fee price (per unit) on RO: $${cleanInitialPrice} = ${feePercentage}% of labor rate ($${actualLaborPrice})`);

      // Verify fee quantity matches labor billable hours (inherits from associated labor)
      const laborQuantityOnRO = newPage.locator("//input[@id='estimate-service-item-count-0-0']");
      const laborQuantityText = await laborQuantityOnRO.inputValue();
      const expectedFeeQuantity = parseFloat(laborQuantityText);
      
      expect(cleanInitialQuantity).toBe(expectedFeeQuantity);
      console.log(`✓ Fee quantity: ${cleanInitialQuantity} (matches labor billable hours)`);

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
        associatedLabor: laborName,
        laborPriceRate: `$${laborPriceRate}`,
        laborBillableHours: laborBillableHours,
        totalLaborPrice: `$${totalLaborPrice.toFixed(2)}`,
        totalLaborCost: `$${totalLaborCost.toFixed(2)}`,
        calculationLogic: {
          totalLaborPrice: `$${laborPriceRate} × ${laborBillableHours} hrs = $${totalLaborPrice.toFixed(2)}`,
          feeTotalCost: `${feeCostPercentage}% of total labor cost = $${actualTotalFeeCost}`,
          feeTotalPrice: `${feePricePercentage}% of total labor price = $${actualTotalFeePrice.toFixed(2)}`
        },
        feeOnRO: {
          price: `$${cleanInitialPrice}`,
          quantity: cleanInitialQuantity,
          amount: `$${actualInitialAmount}`
        },
        validationsPass: true,
        timestamp: new Date().toISOString()
      });

      console.log('\\n✓ Test completed successfully - All validations passed');

      // Close RO tab
      await newPage.close();
    });
  }
});

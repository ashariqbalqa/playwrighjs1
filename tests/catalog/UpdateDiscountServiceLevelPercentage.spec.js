const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { DiscountPage } = require('../../pages/catalog/DiscountPage');
const JSONHelper = require('../../utilities/jsonHelper');
const scenariosData = require('../../test-data/catalog/scenarios/discount-service-level-percentage-update-scenarios.json');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const jsonHelper = new JSONHelper('catalog/output/discounts.json');

test.setTimeout(120000);

test.describe('Update Service Level Percentage Discount Tests', () => {
  let testDiscountName;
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
      console.log('✓ Login completed - shared across all service level percentage discount update tests');
      hasLoggedIn = true;
    }
  });

  test.afterAll(async () => {
    // Close the shared page
    await page.close();
  });

  test('Create Service Level Percentage Discount for Update Tests', async () => {
    const discountPage = new DiscountPage(page);
    
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000);
    
    // Build discount data from test scenarios
    const baseDiscountData = scenariosData.baseDiscount;
    const discountData = {
      ...baseDiscountData,
      discountName: `${baseDiscountData.discountName} ${timestamp}-${random}`
    };

    console.log('\n=== Creating Service Level Percentage Discount for Update Tests ===');
    
    // Navigate to Catalog > Discounts
    await discountPage.navigateToCatalogDiscounts();
    await page.waitForTimeout(2000);
    
    // Create service level percentage discount
    await discountPage.addDiscountButton.waitFor({ state: 'visible', timeout: 10000 });
    await discountPage.addDiscountButton.click();
    await page.waitForTimeout(5000);

    // Click on Service Level Discount option
    const serviceLevelOption = page.locator("//span[contains(text(),'Service Level Discount')]");
    await serviceLevelOption.waitFor({ state: 'visible', timeout: 10000 });
    await serviceLevelOption.click();
    await page.waitForTimeout(2000);

    // Fill discount name
    await discountPage.discountNameInput.waitFor({ state: 'visible', timeout: 15000 });
    await discountPage.discountNameInput.clear();
    await discountPage.discountNameInput.fill(discountData.discountName);
    await page.waitForTimeout(500);
    
    // Select percentage radio button
    await page.getByText('Percentage (%)').click();
    await page.waitForTimeout(3000);
    
    // Fill percentage value
    await discountPage.percentageValueInput.waitFor({ state: 'visible', timeout: 10000 });
    await discountPage.percentageValueInput.clear();
    await discountPage.percentageValueInput.fill(discountData.percentageValue);
    await page.waitForTimeout(500);
    
    // Fill max discount
    await discountPage.maxDiscountInput.waitFor({ state: 'visible', timeout: 10000 });
    await discountPage.maxDiscountInput.clear();
    await discountPage.maxDiscountInput.fill(discountData.maxDiscount);
    await page.waitForTimeout(500);
    
    // Select dates
    await discountPage.startDateField.click();
    await page.waitForTimeout(1000);
    await discountPage.selectTodayDate();
    
    await discountPage.endDateField.click();
    await page.waitForTimeout(1000);
    await discountPage.selectTodayDate();
    
    // Fill description and notes
    if (discountData.description) {
      await discountPage.discountDescriptionInput.fill(discountData.description);
      await page.waitForTimeout(500);
    }
    
    if (discountData.internalNotes) {
      await discountPage.internalNotesInput.fill(discountData.internalNotes);
      await page.waitForTimeout(500);
    }
    
    // Save discount
    await discountPage.saveButton.click();
    await page.waitForTimeout(3000);
    
    // Verify success message
    const successMessage = await discountPage.getSuccessToastText();
    expect(successMessage).toMatch(/Success|Discount created/i);
    console.log('✓ Service level percentage discount created successfully');
    console.log(`✓ Discount Name: ${discountData.discountName}`);
    console.log(`✓ Percentage: ${discountData.percentageValue}%`);
    console.log(`✓ Max Discount: $${discountData.maxDiscount}\n`);
    
    // Save for next tests
    testDiscountName = discountData.discountName;
    
    // Save to JSON
    jsonHelper.write('serviceLevelPercentageUpdateBase', {
      discountName: discountData.discountName,
      percentageValue: discountData.percentageValue,
      maxDiscount: discountData.maxDiscount,
      timestamp: new Date().toISOString()
    });
  });

  for (const scenario of scenariosData.updateScenarios) {
    test(`Update Service Level Percentage Discount - ${scenario.scenario}`, async () => {
      const discountPage = new DiscountPage(page);

      console.log(`\n=== Step 1: Open Service Level Percentage Discount for Update - ${scenario.scenario} ===`);
      
      // Navigate to discounts and search for the test discount
      await discountPage.navigateToCatalogDiscounts();
      await page.waitForTimeout(2000);
      
      // If the discount might be inactive (after toggle test), remove active filter
      const activeToggleScenario = scenariosData.updateScenarios.find(s => s.scenario === 'Toggle Service Level Active Status');
      const currentScenarioIndex = scenariosData.updateScenarios.findIndex(s => s.scenario === scenario.scenario);
      const toggleScenarioIndex = scenariosData.updateScenarios.findIndex(s => s.scenario === 'Toggle Service Level Active Status');
      
      if (toggleScenarioIndex >= 0 && currentScenarioIndex > toggleScenarioIndex && activeToggleScenario?.updates?.active === false) {
        await discountPage.removeActiveFilter();
        console.log('✓ Active filter removed (discount is inactive)');
      }
      
      await discountPage.searchAndSelect(testDiscountName);
      await page.waitForTimeout(2000);
      console.log(`✓ Opened discount: ${testDiscountName}`);

      console.log('\n=== Step 2: Update Field(s) ===');
      
      // Update based on scenario type
      if (scenario.updates.percentageValue) {
        await discountPage.percentageValueInput.clear();
        await discountPage.percentageValueInput.fill(scenario.updates.percentageValue);
        await page.waitForTimeout(500);
        console.log(`✓ Updated Percentage Value: ${scenario.updates.percentageValue}%`);
      }
      
      if (scenario.updates.maxDiscount) {
        await discountPage.maxDiscountInput.clear();
        await discountPage.maxDiscountInput.fill(scenario.updates.maxDiscount);
        await page.waitForTimeout(500);
        console.log(`✓ Updated Max Discount: $${scenario.updates.maxDiscount}`);
      }
      
      if (scenario.updates.description) {
        await discountPage.discountDescriptionInput.clear();
        await discountPage.discountDescriptionInput.fill(scenario.updates.description);
        await page.waitForTimeout(500);
        console.log(`✓ Updated Description: ${scenario.updates.description}`);
      }
      
      if (scenario.updates.internalNotes) {
        await discountPage.internalNotesInput.clear();
        await discountPage.internalNotesInput.fill(scenario.updates.internalNotes);
        await page.waitForTimeout(500);
        console.log(`✓ Updated Internal Notes: ${scenario.updates.internalNotes}`);
      }
      
      if (scenario.updates.active !== undefined) {
        const currentStatus = await discountPage.activeToggle.isChecked();
        if (currentStatus !== scenario.updates.active) {
          await discountPage.activeToggle.click();
          await page.waitForTimeout(500);
          console.log(`✓ Updated Active Status: ${scenario.updates.active ? 'Active' : 'Inactive'}`);
        }
      }

      console.log('\n=== Step 3: Save Updates ===');
      
      // Save changes
      await discountPage.saveButton.click();
      await page.waitForTimeout(3000);
      
      // Verify success message
      const successMessage = await discountPage.getSuccessToastText();
      expect(successMessage).toMatch(/Success|Discount (updated|saved)/i);
      console.log(`✓ Success Toast: ${successMessage}`);

      console.log('\n=== Step 4: Verify Updates Persisted ===');
      
      // Reopen discount to verify updates
      await page.waitForTimeout(2000);
      await discountPage.navigateToCatalogDiscounts();
      await page.waitForTimeout(2000);
      
      // If the discount is now inactive (after toggle or still inactive), remove active filter
      if (scenario.updates.active === false || (toggleScenarioIndex >= 0 && currentScenarioIndex > toggleScenarioIndex && activeToggleScenario?.updates?.active === false)) {
        await discountPage.removeActiveFilter();
      }
      
      await discountPage.searchAndSelect(testDiscountName);
      await page.waitForTimeout(2000);

      // Verify each updated field
      if (scenario.updates.percentageValue) {
        const savedPercentageRaw = await discountPage.percentageValueInput.inputValue();
        const savedPercentage = savedPercentageRaw.replace('%', '').trim();
        expect(savedPercentage).toBe(scenario.updates.percentageValue);
        console.log(`✓ Percentage Value verified: ${savedPercentage}%`);
      }
      
      if (scenario.updates.maxDiscount) {
        const savedMaxDiscountRaw = await discountPage.maxDiscountInput.inputValue();
        const savedMaxDiscount = savedMaxDiscountRaw.replace('$', '').trim();
        expect(savedMaxDiscount).toBe(scenario.updates.maxDiscount);
        console.log(`✓ Max Discount verified: $${savedMaxDiscount}`);
      }
      
      if (scenario.updates.description) {
        const savedDescription = await discountPage.discountDescriptionInput.inputValue();
        expect(savedDescription).toBe(scenario.updates.description);
        console.log(`✓ Description verified: ${savedDescription}`);
      }
      
      if (scenario.updates.internalNotes) {
        const savedNotes = await discountPage.internalNotesInput.inputValue();
        expect(savedNotes).toBe(scenario.updates.internalNotes);
        console.log(`✓ Internal Notes verified: ${savedNotes}`);
      }
      
      if (scenario.updates.active !== undefined) {
        const savedActiveStatus = await discountPage.activeToggle.isChecked();
        expect(savedActiveStatus).toBe(scenario.updates.active);
        console.log(`✓ Active Status verified: ${savedActiveStatus ? 'Active' : 'Inactive'}`);
      }

      // Close the discount modal
      await discountPage.cancelButton.click();
      await page.waitForTimeout(1000);

      // Save to JSON
      jsonHelper.write(scenario.jsonKey, {
        discountName: testDiscountName,
        updates: scenario.updates,
        timestamp: new Date().toISOString()
      });

      console.log('\n✓ All validations passed');
      console.log(`✓ Service level percentage discount updated successfully\n`);
    });
  }
});

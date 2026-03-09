const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { DiscountPage } = require('../../pages/catalog/DiscountPage');
const JSONHelper = require('../../utilities/jsonHelper');
const scenariosData = require('../../test-data/catalog/scenarios/discount-service-level-dollar-scenarios.json');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const jsonHelper = new JSONHelper('catalog/output/discounts.json');

test.setTimeout(120000);

test.describe('Add Service Level Dollar Discount Tests', () => {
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
      console.log('✓ Login completed - shared across all service level dollar discount tests');
      hasLoggedIn = true;
    }
  });

  test.afterAll(async () => {
    // Close the shared page
    await page.close();
  });

  for (const scenario of scenariosData.scenarios) {
    test(`Create Service Level Dollar Discount - ${scenario.scenario}`, async () => {
      const discountPage = new DiscountPage(page);
      
      const timestamp = Date.now();
      const random = Math.floor(Math.random() * 10000);

      console.log(`\n=== Step 1: Create Service Level Dollar Discount - ${scenario.scenario} ===`);

      // Build discount data from scenario
      const discountData = {
        ...scenario.discountData,
        discountName: `${scenario.discountData.discountName} ${timestamp}-${random}`
      };

      // Navigate to Catalog > Discounts
      await discountPage.navigateToCatalogDiscounts();
      await page.waitForTimeout(2000);
      
      // Create service level dollar discount
      await discountPage.addDiscountButton.waitFor({ state: 'visible', timeout: 10000 });
      await discountPage.addDiscountButton.click();
      await page.waitForTimeout(5000);

      // Click on Service Level Discount option
      const serviceLevelOption = page.locator("//span[contains(text(),'Service Level Discount')]");
      await serviceLevelOption.waitFor({ state: 'visible', timeout: 10000 });
      await serviceLevelOption.click();
      await page.waitForTimeout(2000);
      console.log('✓ Service Level Discount option selected');

      // Wait for discount name field to be visible
      await discountPage.discountNameInput.waitFor({ state: 'visible', timeout: 15000 });
      
      // Fill discount name
      await discountPage.discountNameInput.clear();
      await discountPage.discountNameInput.fill(discountData.discountName);
      await page.waitForTimeout(500);
      console.log(`✓ Discount Name: ${discountData.discountName}`);

      // Select dollar radio button
      await page.getByText('Dollar ($)').click();
      await page.waitForTimeout(3000);
      console.log('✓ Dollar type selected');

      // Fill discount amount
      await discountPage.discountAmountInput.waitFor({ state: 'visible', timeout: 10000 });
      await discountPage.discountAmountInput.clear();
      await discountPage.discountAmountInput.fill(discountData.discountAmount);
      await page.waitForTimeout(500);
      console.log(`✓ Discount Amount: $${discountData.discountAmount}`);

      // Select dates
      if (discountData.includeStartDate) {
        await discountPage.startDateField.click();
        await page.waitForTimeout(1000);
        await discountPage.startDateField.click();
        await page.waitForTimeout(500);
        await discountPage.selectTodayDate();
        console.log('✓ Start date selected');
      }

      if (discountData.includeEndDate) {
        await discountPage.endDateField.click();
        await page.waitForTimeout(1000);
        await discountPage.endDateField.click();
        await page.waitForTimeout(500);
        await discountPage.selectTodayDate();
        console.log('✓ End date selected');
      }

      // Fill description and notes
      if (discountData.description) {
        await discountPage.discountDescriptionInput.fill(discountData.description);
        await page.waitForTimeout(500);
        console.log(`✓ Description: ${discountData.description}`);
      }

      if (discountData.internalNotes) {
        await discountPage.internalNotesInput.fill(discountData.internalNotes);
        await page.waitForTimeout(500);
        console.log(`✓ Internal Notes: ${discountData.internalNotes}`);
      }

      // Set active/inactive status
      const isCurrentlyActive = await discountPage.activeToggle.isChecked();
      if (discountData.active !== isCurrentlyActive) {
        await discountPage.activeToggle.click();
        await page.waitForTimeout(500);
      }
      console.log(`✓ Active Status: ${discountData.active ? 'Active' : 'Inactive'}`);

      console.log('\n=== Step 2: Save Service Level Dollar Discount ===');
      
      // Save discount
      await discountPage.saveButton.click();
      await page.waitForTimeout(3000);

      // Verify success toast
      const toastMessage = await discountPage.getSuccessToastText();
      expect(toastMessage).toMatch(/Success|Discount created/i);
      console.log(`✓ Success Toast: ${toastMessage}`);

      console.log('\n=== Step 3: Verify Service Level Dollar Discount Persisted ===');
      
      // Reopen discount to verify
      await page.waitForTimeout(2000);
      
      // If discount is inactive, remove active filter before searching
      if (discountData.active === false) {
        await discountPage.navigateToCatalogDiscounts();
        await page.waitForTimeout(2000);
        await discountPage.removeActiveFilter();
      }
      
      await discountPage.searchAndSelect(discountData.discountName);
      await page.waitForTimeout(2000);

      // Verify discount name
      await discountPage.discountNameInput.waitFor({ state: 'visible', timeout: 10000 });
      const savedName = await discountPage.discountNameInput.inputValue();
      expect(savedName).toBe(discountData.discountName);
      console.log(`✓ Discount Name verified: ${savedName}`);

      // Verify discount amount (strip $ if present and compare as numbers)
      const savedAmountRaw = await discountPage.discountAmountInput.inputValue();
      const savedAmount = savedAmountRaw.replace('$', '').trim();
      const expectedAmount = parseFloat(discountData.discountAmount);
      const actualAmount = parseFloat(savedAmount);
      expect(actualAmount).toBe(expectedAmount);
      console.log(`✓ Discount Amount verified: $${savedAmount}`);

      // Verify description
      if (discountData.description) {
        const savedDescription = await discountPage.discountDescriptionInput.inputValue();
        expect(savedDescription).toBe(discountData.description);
        console.log(`✓ Description verified: ${savedDescription}`);
      }

      // Verify internal notes
      if (discountData.internalNotes) {
        const savedNotes = await discountPage.internalNotesInput.inputValue();
        expect(savedNotes).toBe(discountData.internalNotes);
        console.log(`✓ Internal Notes verified: ${savedNotes}`);
      }

      // Verify active status
      const savedActiveStatus = await discountPage.activeToggle.isChecked();
      expect(savedActiveStatus).toBe(discountData.active !== false);
      console.log(`✓ Active Status verified: ${savedActiveStatus ? 'Active' : 'Inactive'}`);

      // Verify start and end dates (if set)
      if (discountData.includeStartDate) {
        const savedStartDate = await discountPage.startDateField.inputValue();
        expect(savedStartDate).toBeTruthy();
        expect(savedStartDate.length).toBeGreaterThan(0);
        console.log(`✓ Start Date verified: ${savedStartDate}`);
      }

      if (discountData.includeEndDate) {
        const savedEndDate = await discountPage.endDateField.inputValue();
        expect(savedEndDate).toBeTruthy();
        expect(savedEndDate.length).toBeGreaterThan(0);
        console.log(`✓ End Date verified: ${savedEndDate}`);
      }

      // Close the discount modal
      await discountPage.cancelButton.click();
      await page.waitForTimeout(1000);

      // Save to JSON
      jsonHelper.write(scenario.jsonKey, {
        discountName: discountData.discountName,
        discountAmount: discountData.discountAmount,
        active: discountData.active !== false,
        timestamp: new Date().toISOString()
      });

      console.log('\n✓ All validations passed');
      console.log(`✓ Service level dollar discount created successfully: ${discountData.discountName}\n`);
    });
  }
});

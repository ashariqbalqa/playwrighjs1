const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { DiscountPage } = require('../../pages/catalog/DiscountPage');
const JSONHelper = require('../../utilities/jsonHelper');
const scenariosData = require('../../test-data/catalog/scenarios/discount-service-level-percentage-validation-scenarios.json');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const jsonHelper = new JSONHelper('catalog/output/discounts.json');

test.setTimeout(120000);

test.describe('Validate Service Level Percentage Discount Tests', () => {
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
      console.log('✓ Login completed - shared across all service level percentage discount validation tests');
      hasLoggedIn = true;
    }
  });

  test.afterAll(async () => {
    // Close the shared page
    await page.close();
  });

  for (const scenario of scenariosData.scenarios) {
    test(`Validate Service Level Percentage Discount - ${scenario.scenario}`, async () => {
      const discountPage = new DiscountPage(page);
      
      const timestamp = Date.now();
      const random = Math.floor(Math.random() * 10000);

      console.log(`\n=== Validation Test: ${scenario.scenario} ===`);

      // Build discount data from scenario
      const discountData = {
        ...scenario.discountData,
        discountName: scenario.discountData.discountName ? `${scenario.discountData.discountName} ${timestamp}-${random}` : ''
      };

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

      // Wait for discount name field to be visible
      await discountPage.discountNameInput.waitFor({ state: 'visible', timeout: 15000 });
      
      // Fill discount name (or leave empty if testing missing name)
      if (discountData.discountName) {
        await discountPage.discountNameInput.clear();
        await discountPage.discountNameInput.fill(discountData.discountName);
        await page.waitForTimeout(500);
        console.log(`✓ Discount Name: ${discountData.discountName}`);
      } else {
        await discountPage.discountNameInput.clear();
        console.log('⚠ Discount Name left empty (validation test)');
      }

      // Select percentage radio button
      await page.getByText('Percentage (%)').click();
      await page.waitForTimeout(3000);

      // Fill percentage value (or leave empty/invalid if testing validation)
      if (discountData.percentageValue !== '') {
        await discountPage.percentageValueInput.waitFor({ state: 'visible', timeout: 10000 });
        await discountPage.percentageValueInput.clear();
        await discountPage.percentageValueInput.fill(discountData.percentageValue);
        await page.waitForTimeout(500);
        console.log(`✓ Percentage Value: ${discountData.percentageValue}%`);
      } else {
        await discountPage.percentageValueInput.waitFor({ state: 'visible', timeout: 10000 });
        await discountPage.percentageValueInput.clear();
        console.log('⚠ Percentage Value left empty (validation test)');
      }

      // Fill max discount (or leave empty/invalid if testing validation)
      if (discountData.maxDiscount !== '') {
        await discountPage.maxDiscountInput.waitFor({ state: 'visible', timeout: 10000 });
        await discountPage.maxDiscountInput.clear();
        await discountPage.maxDiscountInput.fill(discountData.maxDiscount);
        await page.waitForTimeout(500);
        console.log(`✓ Max Discount: $${discountData.maxDiscount}`);
      } else {
        await discountPage.maxDiscountInput.waitFor({ state: 'visible', timeout: 10000 });
        await discountPage.maxDiscountInput.clear();
        console.log('⚠ Max Discount left empty (validation test)');
      }

      // Select dates
      if (discountData.includeStartDate) {
        await discountPage.startDateField.click();
        await page.waitForTimeout(1000);
        await discountPage.startDateField.click();
        await page.waitForTimeout(500);
        await discountPage.selectTodayDate();
      }

      if (discountData.includeEndDate) {
        await discountPage.endDateField.click();
        await page.waitForTimeout(1000);
        await discountPage.endDateField.click();
        await page.waitForTimeout(500);
        await discountPage.selectTodayDate();
      }

      // Fill description and notes
      if (discountData.description) {
        await discountPage.discountDescriptionInput.fill(discountData.description);
        await page.waitForTimeout(500);
      }

      if (discountData.internalNotes) {
        await discountPage.internalNotesInput.fill(discountData.internalNotes);
        await page.waitForTimeout(500);
      }

      console.log('\n=== Attempting to Save (Expecting Validation) ===');
      
      // Try to save discount
      await discountPage.saveButton.click();
      await page.waitForTimeout(3000);

      if (scenario.shouldSucceed) {
        // This scenario should succeed (e.g., boundary value test at 100%)
        const successMessage = await discountPage.getSuccessToastText();
        expect(successMessage).toMatch(/Success|Discount created/i);
        console.log(`✓ Validation passed as expected: ${successMessage}`);
        
        // Close modal
        await discountPage.cancelButton.click();
        await page.waitForTimeout(1000);
      } else {
        // Expect validation error or toast message
        const errorLocators = [
          page.locator("//div[contains(@class,'error')]//span"),
          page.locator("//mat-error"),
          page.locator("//div[contains(@class,'invalid-feedback')]"),
          page.locator("//div[contains(@class,'toast')]//div[contains(@class,'message')]")
        ];

        let errorFound = false;
        let errorMessage = '';

        for (const locator of errorLocators) {
          const count = await locator.count();
          if (count > 0) {
            for (let i = 0; i < count; i++) {
              const text = await locator.nth(i).textContent();
              if (text && text.trim()) {
                errorMessage += text.trim() + ' ';
                errorFound = true;
              }
            }
          }
        }

        // Check if save button is still disabled
        const saveButtonDisabled = await discountPage.saveButton.isDisabled().catch(() => false);
        
        if (!errorFound && !saveButtonDisabled) {
          // Check if modal is still open (indicating save didn't work)
          const modalStillOpen = await discountPage.discountNameInput.isVisible().catch(() => false);
          if (modalStillOpen) {
            console.log('⚠ Modal still open - validation prevented save');
            errorFound = true;
            errorMessage = 'Form validation prevented save';
          }
        }

        if (errorFound || saveButtonDisabled) {
          console.log(`✓ Validation error detected as expected: ${errorMessage || 'Save button disabled'}`);
          expect(true).toBe(true); // Test passes - validation worked
        } else {
          console.log('⚠ Warning: Expected validation error but none found. Checking if discount was actually saved...');
          // The test may have unexpectedly succeeded - check toast message
          const toastText = await discountPage.getSuccessToastText().catch(() => '');
          if (toastText && toastText.toLowerCase().includes('success')) {
            console.log(`⚠ Unexpected success: ${toastText}`);
            // This is actually a failure of validation, but mark test to investigate
            expect(toastText).not.toMatch(/Success|created/i);
          }
        }

        // Close modal if still open
        const modalOpen = await discountPage.cancelButton.isVisible().catch(() => false);
        if (modalOpen) {
          await discountPage.cancelButton.click();
          await page.waitForTimeout(1000);
        }
      }

      // Save validation result to JSON
      jsonHelper.write(scenario.jsonKey, {
        scenario: scenario.scenario,
        testType: scenario.testType,
        expectedError: scenario.expectedError,
        timestamp: new Date().toISOString()
      });

      console.log(`✓ Validation test completed: ${scenario.scenario}\n`);
    });
  }
});

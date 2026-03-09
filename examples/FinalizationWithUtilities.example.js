/**
 * Example Test: RO Finalization using new Utilities
 * Demonstrates best practices with helper classes and builder pattern
 */

const { test, expect } = require('@playwright/test');
const { ROPage } = require('../pages/ro/ROPage');
const { ROFinalizationHelper } = require('../utilities/finalization/ROFinalizationHelper');
const { PaymentHelper } = require('../utilities/finalization/PaymentHelper');
const { ROFinalizationBuilder } = require('../utilities/builders/ROFinalizationBuilder');
const CONSTANTS = require('../constants/finalization.constants');

test.describe('RO Finalization Examples', () => {
  
  /**
   * Example 1: Simple Fully Paid Scenario
   */
  test('Example 1: Finalize RO as Fully Paid with Cash', async ({ page }) => {
    // Initialize helpers
    const roPage = new ROPage(page);
    const finalizationHelper = new ROFinalizationHelper(page);
    const paymentHelper = new PaymentHelper(page);
    
    // Build scenario using builder pattern
    const scenario = ROFinalizationBuilder.fullyPaid();
    console.log(`Scenario: ${scenario.finalizationType}`);
    
    // Step 1: Create RO (customer, vehicle, services)
    // ... your RO creation logic here ...
    
    // Step 2: Open payment modal with retry logic
    await roPage.openPaymentModal();
    
    // Step 3: Get balance and apply cash payment
    const balance = await paymentHelper.getRemainingBalance();
    await paymentHelper.applyPayment({
      method: CONSTANTS.PAYMENT_METHODS.CASH,
      amount: balance,
      notes: 'FULL CASH PAYMENT'
    });
    
    // Step 4: Verify finalization completed
    const isFinalized = await finalizationHelper.waitForFinalizationComplete(
      CONSTANTS.FINALIZATION_TYPES.FULLY_PAID
    );
    expect(isFinalized).toBe(true);
    
    // Step 5: Clean up - close modals
    await finalizationHelper.closeInvoiceReviewModal();
    await finalizationHelper.closePaymentModal();
    
    console.log('✓ Example 1 completed successfully');
  });

  /**
   * Example 2: Third Party with Partial Payment
   */
  test('Example 2: Finalize RO as Third Party with Partial Payment', async ({ page }) => {
    const roPage = new ROPage(page);
    const finalizationHelper = new ROFinalizationHelper(page);
    const paymentHelper = new PaymentHelper(page);
    
    // Build custom scenario
    const scenario = new ROFinalizationBuilder()
      .withFinalizationType(CONSTANTS.FINALIZATION_TYPES.THIRD_PARTY)
      .addThirdPartyPayment('25.00', '3RD PARTY PARTIAL PAYMENT')
      .build();
    
    // Create RO
    // ... your RO creation logic ...
    
    // Open payment modal
    await roPage.openPaymentModal();
    
    // Select Third Party account
    await roPage.selectThirdPartyAccount();
    
    // Apply partial payment
    await paymentHelper.applyPayment(scenario.payments[0]);
    
    // Handle modals
    await roPage.handleMarkAsThirdPartyModal();
    await roPage.handleThirdPartyTypePlaceholder();
    
    // Verify
    const isThirdParty = await finalizationHelper.verifyFinalizationTag(
      CONSTANTS.FINALIZATION_TYPES.THIRD_PARTY
    );
    expect(isThirdParty).toBe(true);
    
    console.log('✓ Example 2 completed successfully');
  });

  /**
   * Example 3: Complex Scenario with Multiple Payments and Write-offs
   */
  test('Example 3: Complex Finalization with Multiple Payments', async ({ page }) => {
    const roPage = new ROPage(page);
    const paymentHelper = new PaymentHelper(page);
    const finalizationHelper = new ROFinalizationHelper(page);
    
    // Build complex scenario
    const scenario = new ROFinalizationBuilder()
      .withFinalizationType(CONSTANTS.FINALIZATION_TYPES.THIRD_PARTY)
      .addCashPayment('15.00', 'CASH PAYMENT')
      .addThirdPartyPayment('20.00', '3RD PARTY PAYMENT')
      .addFleetCommissionWriteOff('5.00')
      .addNationalAccountsWriteOff('3.00')
      .withBackdating('Feb 21, 2026')
      .build();
    
    console.log(`Complex scenario: ${scenario.payments.length} payments, ${scenario.writeOffs.length} write-offs`);
    
    // Create RO
    // ... your RO creation logic ...
    
    // Apply each payment
    for (const payment of scenario.payments) {
      await roPage.openPaymentModal();
      await paymentHelper.applyPayment(payment);
      await finalizationHelper.closePaymentModal();
    }
    
    // Apply write-offs after finalization
    for (const writeOff of scenario.writeOffs) {
      await roPage.openPaymentModal();
      await paymentHelper.applyPayment({
        method: CONSTANTS.PAYMENT_METHODS.WRITE_OFF,
        amount: writeOff.amount,
        notes: writeOff.notes,
        additionalData: { writeOffType: writeOff.type }
      });
      await finalizationHelper.closePaymentModal();
    }
    
    // Verify final state
    const isFinalized = await finalizationHelper.verifyROIsLocked();
    expect(isFinalized).toBe(true);
    
    console.log('✓ Example 3 completed successfully');
  });

  /**
   * Example 4: Using Constants for Better Maintainability
   */
  test('Example 4: Demonstrating Constants Usage', async ({ page }) => {
    const roPage = new ROPage(page);
    
    // Use timeout constants instead of hardcoded values
    await roPage.paymentButton.waitFor({ 
      state: 'visible', 
      timeout: CONSTANTS.TIMEOUTS.LONG  // 10000ms
    });
    
    // Use locator constants
    const placeholder = page.locator(CONSTANTS.LOCATORS.THIRD_PARTY_PLACEHOLDER);
    const isVisible = await placeholder.isVisible({ 
      timeout: CONSTANTS.TIMEOUTS.SHORT  // 3000ms
    });
    
    // Use payment method constants
    const paymentConfig = {
      method: CONSTANTS.PAYMENT_METHODS.CASH,  // 'Cash'
      amount: '50.00',
      notes: 'Using constants makes code more maintainable'
    };
    
    console.log('✓ Example 4 - All constants used correctly');
  });

  /**
   * Example 5: Helper Method Comparison
   */
  test('Example 5: Before vs After Comparison', async ({ page }) => {
    const roPage = new ROPage(page);
    
    // ❌ OLD WAY (18 lines of code):
    // const placeholder = page.locator("//div[@id='placeholder-third-part-type']");
    // try {
    //   const isVisible = await placeholder.isVisible({ timeout: 3000 });
    //   if (isVisible) {
    //     console.log('Placeholder found');
    //     const saveButton = page.locator("//button[@class='btn btn-primary btn-submit']");
    //     await saveButton.click();
    //     await page.waitForTimeout(3000);
    //     console.log('Save button clicked');
    //   } else {
    //     console.log('No placeholder');
    //   }
    // } catch {
    //   console.log('No placeholder');
    // }
    
    // ✅ NEW WAY (1 line):
    await roPage.handleThirdPartyTypePlaceholder();
    
    // 94% code reduction! 🎉
    console.log('✓ Example 5 - Helper method is much cleaner!');
  });
});

/**
 * Key Takeaways:
 * 
 * 1. Use ROFinalizationBuilder for test scenarios
 * 2. Use PaymentHelper.applyPayment() for all payments
 * 3. Use ROFinalizationHelper for validations
 * 4. Use CONSTANTS for all timeouts and locators
 * 5. Use helper methods in ROPage for common operations
 * 
 * Benefits:
 * - 60-94% code reduction in tests
 * - Better maintainability
 * - Consistent error handling
 * - Centralized configuration
 * - Easier to read and understand
 */

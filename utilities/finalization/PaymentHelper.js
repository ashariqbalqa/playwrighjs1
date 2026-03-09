/**
 * Payment Helper Utility
 * Centralized payment operations and amount calculations
 */

const CONSTANTS = require('../../constants/finalization.constants');

class PaymentHelper {
  constructor(page) {
    this.page = page;
  }

  /**
   * Apply payment with specified method and amount
   * Base method for all payment operations
   * @param {Object} paymentConfig - Payment configuration
   * @param {string} paymentConfig.method - Payment method (Cash, Check, Credit Card, etc.)
   * @param {string} paymentConfig.amount - Payment amount
   * @param {string} paymentConfig.notes - Optional payment notes
   * @param {Object} paymentConfig.additionalData - Additional payment-specific data
   * @returns {Promise<boolean>} True if payment was applied successfully
   */
  async applyPayment(paymentConfig) {
    const { method, amount, notes, additionalData } = paymentConfig;
    
    console.log(`  Applying ${method} payment: $${amount}`);
    
    try {
      // Select payment method
      await this.selectPaymentMethod(method);
      
      // Fill payment amount
      await this.fillAmount(amount);
      
      // Add notes if provided
      if (notes) {
        await this.addNotes(notes);
      }
      
      // Handle method-specific operations
      if (additionalData) {
        await this.handleAdditionalPaymentData(method, additionalData);
      }
      
      // Click Apply Payment button
      await this.clickApplyPayment();
      
      console.log(`  ✓ ${method} payment applied successfully`);
      return true;
    } catch (error) {
      console.log(`  ✗ Failed to apply ${method} payment: ${error.message}`);
      throw error;
    }
  }

  /**
   * Select payment method from available options
   * @param {string} method - Payment method name
   */
  async selectPaymentMethod(method) {
    console.log(`  Selecting ${method} payment method...`);
    
    let methodLocator;
    switch (method) {
      case CONSTANTS.PAYMENT_METHODS.CASH:
        methodLocator = "//div[contains(@class,'payment-method-card')]//p[normalize-space()='Cash']";
        break;
      case CONSTANTS.PAYMENT_METHODS.CHECK:
        methodLocator = "//div[contains(@class,'payment-method-card')]//p[normalize-space()='Check']";
        break;
      case CONSTANTS.PAYMENT_METHODS.CREDIT_CARD:
        methodLocator = "//div[contains(@class,'payment-method-card')]//p[normalize-space()='Credit Card']";
        break;
      case CONSTANTS.PAYMENT_METHODS.THIRD_PARTY:
        methodLocator = "//div[contains(@class,'payment-method-card')]//p[normalize-space()='3rd Party']";
        break;
      case CONSTANTS.PAYMENT_METHODS.CREDIT_MEMO:
        methodLocator = "//button[contains(@class,'btn-credit-memo')]";
        break;
      case CONSTANTS.PAYMENT_METHODS.WRITE_OFF:
        methodLocator = "//div[contains(@class,'payment-method-card')]//p[normalize-space()='Write-Off']";
        break;
      default:
        throw new Error(`Unknown payment method: ${method}`);
    }
    
    const paymentMethodElement = this.page.locator(methodLocator);
    await paymentMethodElement.waitFor({ state: 'visible', timeout: CONSTANTS.TIMEOUTS.LONG });
    await paymentMethodElement.click();
    console.log(`  ✓ ${method} payment method selected`);
  }

  /**
   * Fill payment amount field
   * @param {string} amount - Amount to fill
   */
  async fillAmount(amount) {
    const amountInput = this.page.locator(CONSTANTS.LOCATORS.PAYMENT_AMOUNT_INPUT);
    await amountInput.waitFor({ state: 'visible', timeout: CONSTANTS.TIMEOUTS.MEDIUM });
    
    await amountInput.click();
    await amountInput.press('Control+a');
    await amountInput.press('Delete');
    await amountInput.fill(amount);
    
    // Verify amount was filled
    const filledValue = await amountInput.inputValue();
    if (filledValue === amount) {
      console.log(`  ✓ Payment amount filled: $${amount}`);
    } else {
      throw new Error(`Amount mismatch: Expected ${amount}, got ${filledValue}`);
    }
  }

  /**
   * Add payment notes
   * @param {string} notes - Notes to add
   */
  async addNotes(notes) {
    try {
      const notesInput = this.page.locator("//textarea[@id='payment-notes']");
      await notesInput.waitFor({ state: 'visible', timeout: CONSTANTS.TIMEOUTS.MEDIUM });
      await notesInput.fill(notes);
      console.log(`  ✓ Payment notes added: ${notes}`);
    } catch {
      console.log('  ⚠ Payment notes field not available, skipping...');
    }
  }

  /**
   * Handle additional payment-specific data
   * @param {string} method - Payment method
   * @param {Object} additionalData - Additional data specific to payment method
   */
  async handleAdditionalPaymentData(method, additionalData) {
    switch (method) {
      case CONSTANTS.PAYMENT_METHODS.WRITE_OFF:
        await this.selectWriteOffAccount(additionalData.writeOffType);
        break;
      case CONSTANTS.PAYMENT_METHODS.CHECK:
        if (additionalData.checkNumber) {
          await this.fillCheckNumber(additionalData.checkNumber);
        }
        break;
      // Add more method-specific handlers as needed
      default:
        console.log('  No additional data to handle');
    }
  }

  /**
   * Select write-off account type
   * @param {string} writeOffType - Type of write-off account
   */
  async selectWriteOffAccount(writeOffType) {
    console.log(`  Selecting write-off account: ${writeOffType}`);
    
    const dropdown = this.page.locator("//div[@id='write-off-account-dropdown']");
    await dropdown.click();
    
    let accountLocator;
    switch (writeOffType) {
      case CONSTANTS.WRITE_OFF_TYPES.FLEET_COMMISSION:
        accountLocator = "//li[contains(text(),'Fleet Commission')]";
        break;
      case CONSTANTS.WRITE_OFF_TYPES.NATIONAL_ACCOUNTS:
        accountLocator = "//li[contains(text(),'National Accounts')]";
        break;
      case CONSTANTS.WRITE_OFF_TYPES.BAD_DEBT:
        accountLocator = "//li[contains(text(),'Bad Debt')]";
        break;
      default:
        throw new Error(`Unknown write-off type: ${writeOffType}`);
    }
    
    const accountOption = this.page.locator(accountLocator);
    await accountOption.waitFor({ state: 'visible', timeout: CONSTANTS.TIMEOUTS.MEDIUM });
    await accountOption.click();
    console.log(`  ✓ Write-off account selected: ${writeOffType}`);
  }

  /**
   * Fill check number for check payments
   * @param {string} checkNumber - Check number
   */
  async fillCheckNumber(checkNumber) {
    const checkInput = this.page.locator("//input[@id='check-number']");
    await checkInput.waitFor({ state: 'visible', timeout: CONSTANTS.TIMEOUTS.MEDIUM });
    await checkInput.fill(checkNumber);
    console.log(`  ✓ Check number filled: ${checkNumber}`);
  }

  /**
   * Click Apply Payment button
   */
  async clickApplyPayment() {
    const applyButton = this.page.locator("//button[contains(@class,'btn-apply-payment')]");
    await applyButton.waitFor({ state: 'visible', timeout: CONSTANTS.TIMEOUTS.MEDIUM });
    await applyButton.click();
    
    // Wait for payment to be processed
    await this.page.waitForLoadState('networkidle');
    console.log('  ✓ Apply Payment clicked');
  }

  /**
   * Get current remaining balance
   * @returns {Promise<string>} Cleaned balance amount
   */
  async getRemainingBalance() {
    const balanceElement = this.page.locator("//div[contains(@class,'payment-remaining-balance')]");
    await balanceElement.waitFor({ state: 'visible', timeout: CONSTANTS.TIMEOUTS.MEDIUM });
    const balanceText = await balanceElement.textContent();
    const cleaned = balanceText.replace(/[$,\s]/g, '').trim();
    console.log(`  Remaining balance: $${cleaned}`);
    return cleaned;
  }

  /**
   * Calculate partial payment amount
   * @param {string} totalBalance - Total balance
   * @param {number} percentage - Percentage to pay (0-100)
   * @returns {string} Partial payment amount
   */
  calculatePartialPayment(totalBalance, percentage) {
    const total = parseFloat(totalBalance);
    const partial = (total * (percentage / 100)).toFixed(2);
    console.log(`  Calculated ${percentage}% of $${totalBalance} = $${partial}`);
    return partial;
  }
}

module.exports = { PaymentHelper };

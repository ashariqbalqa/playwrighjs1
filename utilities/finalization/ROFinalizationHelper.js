/**
 * RO Finalization Helper Utility
 * Centralized finalization operations and validation methods
 */

const CONSTANTS = require('../../constants/finalization.constants');

class ROFinalizationHelper {
  constructor(page) {
    this.page = page;
  }

  /**
   * Close invoice review modal if it appears
   * @returns {Promise<boolean>} True if modal was closed, false if not present
   */
  async closeInvoiceReviewModal() {
    try {
      const cancelButton = this.page.locator(CONSTANTS.LOCATORS.INVOICE_REVIEW_CANCEL);
      await cancelButton.waitFor({ state: 'visible', timeout: CONSTANTS.TIMEOUTS.MEDIUM });
      await cancelButton.click();
      await cancelButton.waitFor({ state: 'hidden', timeout: CONSTANTS.TIMEOUTS.MEDIUM });
      console.log('  ✓ Closed invoice review modal');
      return true;
    } catch {
      console.log('  ➡️ Invoice review modal not visible — continuing');
      return false;
    }
  }

  /**
   * Close payment modal
   * @returns {Promise<boolean>} True if modal was closed, false if already closed
   */
  async closePaymentModal() {
    try {
      const closeButton = this.page.locator(CONSTANTS.LOCATORS.CLOSE_MODAL_BUTTON).first();
      await closeButton.waitFor({ state: 'visible', timeout: CONSTANTS.TIMEOUTS.MEDIUM });
      await closeButton.click();
      console.log('  ✓ Closed payment modal');
      return true;
    } catch {
      console.log('  ➡️ Payment modal already closed — continuing');
      return false;
    }
  }

  /**
   * Verify RO finalization tag is visible
   * @param {string} finalizationType - Type of finalization (Fully Paid, Send to AR, 3rd Party)
   * @returns {Promise<boolean>} True if tag is visible
   */
  async verifyFinalizationTag(finalizationType) {
    let tagLocator;
    switch (finalizationType) {
      case CONSTANTS.FINALIZATION_TYPES.FULLY_PAID:
        tagLocator = "//div[contains(@class,'priority-tag finalized-payment')]//span[contains(text(),'Fully Paid')]";
        break;
      case CONSTANTS.FINALIZATION_TYPES.SEND_AS_AR:
        tagLocator = "//div[contains(@class,'priority-tag finalized-payment')]//span[contains(text(),'Send to AR')]";
        break;
      case CONSTANTS.FINALIZATION_TYPES.THIRD_PARTY:
        tagLocator = "//div[contains(@class,'priority-tag finalized-payment')]//span[contains(text(),'3rd Party')]";
        break;
      default:
        throw new Error(`Unknown finalization type: ${finalizationType}`);
    }

    const tag = this.page.locator(tagLocator);
    const isVisible = await tag.isVisible({ timeout: CONSTANTS.TIMEOUTS.LONG });
    
    if (isVisible) {
      console.log(`  ✓ ${finalizationType} tag is visible`);
      return true;
    } else {
      console.log(`  ✗ ${finalizationType} tag is NOT visible`);
      return false;
    }
  }

  /**
   * Verify RO is in locked state (finalized)
   * @returns {Promise<boolean>} True if RO is locked
   */
  async verifyROIsLocked() {
    try {
      const lockIcon = this.page.locator("//i[contains(@class,'fa-lock')]");
      const isLocked = await lockIcon.isVisible({ timeout: CONSTANTS.TIMEOUTS.MEDIUM });
      
      if (isLocked) {
        console.log('  ✓ RO is locked (finalized)');
        return true;
      } else {
        console.log('  ✗ RO is NOT locked');
        return false;
      }
    } catch {
      console.log('  ✗ Could not verify lock status');
      return false;
    }
  }

  /**
   * Calculate remaining balance after payment
   * @param {string} totalBalance - Total balance amount
   * @param {string} paymentAmount - Payment amount
   * @returns {string} Remaining balance (e.g., "35.00")
   */
  calculateRemainingBalance(totalBalance, paymentAmount) {
    const remaining = (parseFloat(totalBalance) - parseFloat(paymentAmount)).toFixed(2);
    console.log(`  Calculated remaining balance: $${remaining}`);
    return remaining;
  }

  /**
   * Verify payment was applied successfully
   * @param {string} expectedRemainingBalance - Expected remaining balance after payment
   * @returns {Promise<boolean>} True if balance matches expected
   */
  async verifyPaymentApplied(expectedRemainingBalance) {
    try {
      const balanceLocator = this.page.locator("//div[contains(@class,'payment-remaining-balance')]");
      await balanceLocator.waitFor({ state: 'visible', timeout: CONSTANTS.TIMEOUTS.MEDIUM });
      const balanceText = await balanceLocator.textContent();
      const actualBalance = balanceText.replace(/[$,\s]/g, '').trim();
      
      if (actualBalance === expectedRemainingBalance) {
        console.log(`  ✓ Payment verified: Balance is $${actualBalance}`);
        return true;
      } else {
        console.log(`  ✗ Payment mismatch: Expected $${expectedRemainingBalance}, Got $${actualBalance}`);
        return false;
      }
    } catch {
      console.log('  ⚠ Could not verify payment balance');
      return false;
    }
  }

  /**
   * Wait for finalization to complete
   * Waits for finalization tag and locked state
   * @param {string} finalizationType - Expected finalization type
   * @returns {Promise<boolean>} True if finalization completed successfully
   */
  async waitForFinalizationComplete(finalizationType) {
    console.log(`  Waiting for ${finalizationType} finalization to complete...`);
    
    try {
      // Wait for finalization tag
      await this.verifyFinalizationTag(finalizationType);
      
      // Wait for locked state
      await this.verifyROIsLocked();
      
      console.log(`  ✓ ${finalizationType} finalization completed successfully`);
      return true;
    } catch (error) {
      console.log(`  ✗ Finalization verification failed: ${error.message}`);
      return false;
    }
  }
}

module.exports = { ROFinalizationHelper };

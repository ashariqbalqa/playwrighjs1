/**
 * Finalization Constants
 * Centralized configuration for timeouts, delays, and retry settings
 */

module.exports = {
  // Timeout configurations (in milliseconds)
  TIMEOUTS: {
    // Element visibility timeouts
    SHORT: 3000,        // Quick checks (modals, placeholders)
    MEDIUM: 5000,       // Standard element waits
    LONG: 10000,        // Complex operations (payment modal, dropdowns)
    EXTRA_LONG: 15000,  // Page loads and heavy operations
    
    // Operation delays
    DELAY_SHORT: 500,   // Brief pause after input
    DELAY_MEDIUM: 1000, // Standard operation delay
    DELAY_LONG: 2000,   // After important actions
    DELAY_RELOAD: 5000, // After page reload
    DELAY_PAYMENT: 7000, // After payment application
  },

  // Retry configurations
  RETRY: {
    PAYMENT_MODAL: 10,  // Max retries for opening payment modal
    DEFAULT: 3,         // Default retry attempts
  },

  // Finalization types
  FINALIZATION_TYPES: {
    FULLY_PAID: 'Fully Paid',
    SEND_AS_AR: 'Send as AR',
    THIRD_PARTY: '3rd Party',
  },

  // Payment methods
  PAYMENT_METHODS: {
    CASH: 'Cash',
    CHECK: 'Check',
    CREDIT_CARD: 'Credit Card',
    THIRD_PARTY: '3rd Party',
    CREDIT_MEMO: 'Credit Memo',
    WRITE_OFF: 'Write-Off',
  },

  // Write-off account types
  WRITE_OFF_TYPES: {
    FLEET_COMMISSION: 'Fleet Commission',
    NATIONAL_ACCOUNTS: 'National Accounts Commission',
    BAD_DEBT: 'Bad Debt',
  },

  // XPath locators (centralized for easier maintenance)
  LOCATORS: {
    THIRD_PARTY_PLACEHOLDER: "//div[@id='placeholder-third-part-type']",
    MARK_AS_THIRD_PARTY_MODAL: "//div[contains(@class,'p-dialog')]//span[contains(text(),'Mark RO as 3rd party')]",
    SAVE_BUTTON: "//button[@class='btn btn-primary btn-submit']",
    THIRD_PARTY_DROPDOWN: "//div[@id='placeholder-settlement-option-third-party-dd' and normalize-space()='3rd party account']",
    THIRD_PARTY_ACCOUNT_OPTION: "//li[@id='item-settlement-option-third-party-dd0']",
    PAYMENT_AMOUNT_INPUT: "//input[@id='payment-amount']",
    INVOICE_REVIEW_CANCEL: "//button[contains(@class,'btn-secondary')]//span[normalize-space()='Cancel']",
    CLOSE_MODAL_BUTTON: "//button[contains(@class,'p-dialog-header-close')]",
  },

  // Default values
  DEFAULTS: {
    PARTIAL_PAYMENT: '1.00',
    CREDIT_MEMO_AMOUNT: '2000',
  },
};

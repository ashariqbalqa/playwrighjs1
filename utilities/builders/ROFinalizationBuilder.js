/**
 * RO Finalization Builder
 * Test data builder pattern for creating RO finalization scenarios
 */

const CONSTANTS = require('../../constants/finalization.constants');

class ROFinalizationBuilder {
  constructor() {
    this.reset();
  }

  /**
   * Reset builder to default state
   */
  reset() {
    this.config = {
      finalizationType: null,
      payments: [],
      writeOffs: [],
      creditMemos: [],
      backdating: null,
      validations: [],
    };
    return this;
  }

  /**
   * Set finalization type
   * @param {string} type - Finalization type (Fully Paid, Send to AR, 3rd Party)
   */
  withFinalizationType(type) {
    this.config.finalizationType = type;
    return this;
  }

  /**
   * Add a payment to the scenario
   * @param {Object} payment - Payment configuration
   */
  addPayment(payment) {
    this.config.payments.push({
      method: payment.method || CONSTANTS.PAYMENT_METHODS.CASH,
      amount: payment.amount || null, // null = full balance
      notes: payment.notes || '',
      additionalData: payment.additionalData || {},
    });
    return this;
  }

  /**
   * Add cash payment (helper method)
   * @param {string} amount - Payment amount (null = full balance)
   * @param {string} notes - Payment notes
   */
  addCashPayment(amount = null, notes = 'CASH PAYMENT') {
    return this.addPayment({
      method: CONSTANTS.PAYMENT_METHODS.CASH,
      amount,
      notes,
    });
  }

  /**
   * Add third party payment (helper method)
   * @param {string} amount - Payment amount (null = full balance)
   * @param {string} notes - Payment notes
   */
  addThirdPartyPayment(amount = null, notes = '3RD PARTY PAYMENT') {
    return this.addPayment({
      method: CONSTANTS.PAYMENT_METHODS.THIRD_PARTY,
      amount,
      notes,
    });
  }

  /**
   * Add credit card payment (helper method)
   * @param {string} amount - Payment amount
   * @param {string} notes - Payment notes
   */
  addCreditCardPayment(amount = null, notes = 'CREDIT CARD PAYMENT') {
    return this.addPayment({
      method: CONSTANTS.PAYMENT_METHODS.CREDIT_CARD,
      amount,
      notes,
    });
  }

  /**
   * Add check payment (helper method)
   * @param {string} amount - Payment amount
   * @param {string} checkNumber - Check number
   * @param {string} notes - Payment notes
   */
  addCheckPayment(amount = null, checkNumber = '12345', notes = 'CHECK PAYMENT') {
    return this.addPayment({
      method: CONSTANTS.PAYMENT_METHODS.CHECK,
      amount,
      notes,
      additionalData: { checkNumber },
    });
  }

  /**
   * Add write-off
   * @param {Object} writeOff - Write-off configuration
   */
  addWriteOff(writeOff) {
    this.config.writeOffs.push({
      type: writeOff.type || CONSTANTS.WRITE_OFF_TYPES.FLEET_COMMISSION,
      amount: writeOff.amount,
      notes: writeOff.notes || `WRITE OFF - ${writeOff.type}`,
    });
    return this;
  }

  /**
   * Add fleet commission write-off (helper method)
   * @param {string} amount - Write-off amount
   */
  addFleetCommissionWriteOff(amount) {
    return this.addWriteOff({
      type: CONSTANTS.WRITE_OFF_TYPES.FLEET_COMMISSION,
      amount,
      notes: 'WRITE OFF - FLEET COMMISSION',
    });
  }

  /**
   * Add national accounts write-off (helper method)
   * @param {string} amount - Write-off amount
   */
  addNationalAccountsWriteOff(amount) {
    return this.addWriteOff({
      type: CONSTANTS.WRITE_OFF_TYPES.NATIONAL_ACCOUNTS,
      amount,
      notes: 'WRITE OFF - NATIONAL ACCOUNTS',
    });
  }

  /**
   * Add bad debt write-off (helper method)
   * @param {string} amount - Write-off amount
   */
  addBadDebtWriteOff(amount) {
    return this.addWriteOff({
      type: CONSTANTS.WRITE_OFF_TYPES.BAD_DEBT,
      amount,
      notes: 'WRITE OFF - BAD DEBT',
    });
  }

  /**
   * Add credit memo
   * @param {string} amount - Credit memo amount
   */
  addCreditMemo(amount = CONSTANTS.DEFAULTS.CREDIT_MEMO_AMOUNT) {
    this.config.creditMemos.push({
      amount,
      notes: 'CREDIT MEMO',
    });
    return this;
  }

  /**
   * Enable backdating
   * @param {string} date - Backdate to this date (format: 'MMM DD, YYYY')
   */
  withBackdating(date) {
    this.config.backdating = {
      enabled: true,
      date,
    };
    return this;
  }

  /**
   * Add validation to perform after finalization
   * @param {string} validationType - Type of validation to perform
   */
  addValidation(validationType) {
    this.config.validations.push(validationType);
    return this;
  }

  /**
   * Build and return the configuration
   * @returns {Object} Complete finalization configuration
   */
  build() {
    // Validate configuration
    if (!this.config.finalizationType) {
      throw new Error('Finalization type must be set');
    }

    const built = { ...this.config };
    this.reset(); // Reset for next use
    return built;
  }

  /**
   * Build a fully paid scenario (helper method)
   * @returns {Object} Fully paid configuration
   */
  static fullyPaid() {
    return new ROFinalizationBuilder()
      .withFinalizationType(CONSTANTS.FINALIZATION_TYPES.FULLY_PAID)
      .addCashPayment(null, 'FULL PAYMENT')
      .build();
  }

  /**
   * Build a send to AR scenario (helper method)
   * @returns {Object} Send to AR configuration
   */
  static sendToAR() {
    return new ROFinalizationBuilder()
      .withFinalizationType(CONSTANTS.FINALIZATION_TYPES.SEND_AS_AR)
      .build();
  }

  /**
   * Build a third party scenario (helper method)
   * @returns {Object} Third party configuration
   */
  static thirdParty() {
    return new ROFinalizationBuilder()
      .withFinalizationType(CONSTANTS.FINALIZATION_TYPES.THIRD_PARTY)
      .build();
  }

  /**
   * Build a third party with partial payment scenario (helper method)
   * @param {string} partialAmount - Partial payment amount
   * @returns {Object} Third party with partial payment configuration
   */
  static thirdPartyWithPartialPayment(partialAmount = CONSTANTS.DEFAULTS.PARTIAL_PAYMENT) {
    return new ROFinalizationBuilder()
      .withFinalizationType(CONSTANTS.FINALIZATION_TYPES.THIRD_PARTY)
      .addThirdPartyPayment(partialAmount, '3RD PARTY PARTIAL PAYMENT')
      .build();
  }

  /**
   * Build a complex scenario with multiple payments and write-offs
   * @returns {Object} Complex scenario configuration
   */
  static complexScenario() {
    return new ROFinalizationBuilder()
      .withFinalizationType(CONSTANTS.FINALIZATION_TYPES.THIRD_PARTY)
      .addCashPayment('10.00', 'CASH PAYMENT')
      .addThirdPartyPayment('20.00', '3RD PARTY PAYMENT')
      .addFleetCommissionWriteOff('5.00')
      .addNationalAccountsWriteOff('3.00')
      .build();
  }
}

module.exports = { ROFinalizationBuilder };

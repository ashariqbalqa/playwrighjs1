const { expect } = require('@playwright/test');

/**
 * RO Validation Helper
 * Shared validation functions for RO finalization tests
 */
class ROValidationHelper {
  
  /**
   * Verify finalized RO is locked by checking all disabled states
   * Tests 002-009 (excluding Test 003 which is scenario-specific)
   * 
   * @param {ROPage} roPage - RO Page object
   * @param {Locator} expectedPaymentTagLocator - Payment tag locator (roTagFullyPaid or roTagSendAsAR)
   * @param {string} expectedPaymentTagName - Display name of the payment tag (e.g., "Fully Paid" or "Send to AR")
   */
  async verifyFinalizedROLockedState(roPage, expectedPaymentTagLocator, expectedPaymentTagName) {
    console.log('\n📋 VALIDATING FINALIZED RO LOCKED STATE (Tests 002-009)');
    
    // ==================== TEST 002: VERIFY FINALIZED TAG ====================
    console.log('\n🏷️ Test 002: Verifying Finalized Tag');
    
    await roPage.roTagFinalized.waitFor({ state: 'visible', timeout: 10000 });
    const finalizedTagVisible = await roPage.roTagFinalized.isVisible();
    expect(finalizedTagVisible).toBe(true);
    console.log('✓ Finalized tag is displayed on RO');

    // ==================== TEST 003: VERIFY PAYMENT TAG (SCENARIO-SPECIFIC) ====================
    console.log(`\n🏷️ Test 003: Verifying ${expectedPaymentTagName} Tag`);
    
    await expectedPaymentTagLocator.waitFor({ state: 'visible', timeout: 10000 });
    const paymentTagVisible = await expectedPaymentTagLocator.isVisible();
    expect(paymentTagVisible).toBe(true);
    console.log(`✓ ${expectedPaymentTagName} tag is displayed on RO`);

    // ==================== TEST 004: VERIFY ADD SERVICES DISABLED ====================
    console.log('\n🚫 Test 004: Verifying Add Services is Disabled');
    
    const addServiceDisabled = await roPage.addServiceManuallyButton.getAttribute('disabled');
    expect(addServiceDisabled).not.toBeNull();
    console.log('✓ Add Services button is disabled after finalization');

    // ==================== TEST 005: VERIFY SERVICE FIELDS DISABLED ====================
    console.log('\n🚫 Test 005: Verifying Service Fields are Disabled');
    
    // Wait for service fields to be present in DOM
    await roPage.page.waitForTimeout(3000);
    
    // Check service input fields have 'disabled' class
    await roPage.serviceItem1Type.waitFor({ state: 'attached', timeout: 10000 });
    const typeClass = await roPage.serviceItem1Type.getAttribute('class');
    expect(typeClass).toContain('disabled');
    console.log('  ✓ Type field is disabled');
    
    await roPage.serviceItem1Price.waitFor({ state: 'attached', timeout: 10000 });
    const priceClass = await roPage.serviceItem1Price.getAttribute('class');
    expect(priceClass).toContain('disabled');
    console.log('  ✓ Price field is disabled');
    
    await roPage.serviceItem1Qty.waitFor({ state: 'attached', timeout: 10000 });
    const qtyClass = await roPage.serviceItem1Qty.getAttribute('class');
    expect(qtyClass).toContain('disabled');
    console.log('  ✓ Quantity field is disabled');
    
    await roPage.serviceItem1Description.waitFor({ state: 'attached', timeout: 10000 });
    const descClass = await roPage.serviceItem1Description.getAttribute('class');
    expect(descClass).toContain('disabled');
    console.log('  ✓ Description field is disabled');
    
    console.log('✓ All service item fields are properly disabled');

    // ==================== TEST 006: VERIFY TECHNICIAN NOT DISABLED ====================
    console.log('\n✅ Test 006: Verifying Technician Assignment is NOT Disabled');
    
    await roPage.addTechnicianIcon.waitFor({ state: 'attached', timeout: 10000 });
    const techClass = await roPage.addTechnicianIcon.getAttribute('class');
    expect(techClass).not.toContain('not-allowed');
    console.log('✓ Technician assignment is still available after finalization');

    // ==================== TEST 007: VERIFY AUTHORIZATION DISABLED ====================
    console.log('\n🚫 Test 007: Verifying Authorization is Disabled');
    
    // Click View Authorization to open the modal
    await roPage.viewAuthorizationButton.waitFor({ state: 'visible', timeout: 10000 });
    await roPage.viewAuthorizationButton.click();
    await roPage.page.waitForTimeout(2000);
    
    // Check if the Authorize button inside the modal is disabled
    // Locate the visible (not hidden) button element inside the dialog/modal with disabled attribute
    const authorizeButtonInModal = roPage.page.locator("//div[contains(@class,'p-dialog')]//button[@disabled and not(@hidden)]//span[contains(text(),'Authorize')]/parent::button");
    await authorizeButtonInModal.waitFor({ state: 'attached', timeout: 10000 });
    const authDisabled = await authorizeButtonInModal.getAttribute('disabled');
    expect(authDisabled).not.toBeNull(); // disabled="" attribute should be present
    console.log('✓ Authorize button in modal is disabled after finalization');
    
    // Refresh the page to close modal and prepare for next step
    await roPage.page.reload();
    await roPage.page.waitForTimeout(5000);

    // ==================== TEST 008: VERIFY APPOINTMENT DISABLED ====================
    console.log('\n🚫 Test 008: Verifying Appointment is Disabled');
    
    await roPage.appointmentButton.waitFor({ state: 'attached', timeout: 10000 });
    const isAppointmentEnabled = await roPage.appointmentButton.isEnabled();
    expect(isAppointmentEnabled).toBeFalsy(); // Should NOT be clickable
    console.log('✓ Appointment button is disabled after finalization');

    // ==================== TEST 009: VERIFY SERVICE DELETE BUTTON DISABLED ====================
    console.log('\n🚫 Test 009: Verifying Service Delete Button is Disabled');
    
    await roPage.serviceDeleteButton.waitFor({ state: 'attached', timeout: 10000 });
    const deleteButtonParentClass = await roPage.serviceDeleteButton.evaluate(el => {
      return el.closest('.disabled-estimate-field') !== null;
    });
    expect(deleteButtonParentClass).toBeTruthy(); // Delete button should have disabled-estimate-field parent
    console.log('✓ Service delete button is disabled after finalization');
    
    console.log('\n✅ All finalized RO locked state validations passed (Tests 002-010)');
  }
}

module.exports = { ROValidationHelper };

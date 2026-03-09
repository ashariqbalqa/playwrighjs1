/**
 * ModalAppointment Page Object
 * Appointment modal elements for scheduling appointments
 */

class ModalAppointment {
  constructor(page) {
    this.page = page;
  }

  /**
   * Appointment Modal Title/Heading Box
   * @returns {Locator}
   */
  AppointmentModalTitle() {
    return this.page.locator('//div[contains(@class, "add-dialog")]//div[contains(@class, "heading-box")]');
  }

  /**
   * Confirm Button for Non-Working Hours Dialog
   * @returns {Locator}
   */
  ConfirmNonWorkingHoursButton() {
    return this.page.locator('//button[contains(text(), "Confirm")]');
  }

  /**
   * Save Button in Appointment Modal
   * Uses the Customer_Save_Button from ModalCustomer
   * @returns {Locator}
   */
  SaveButton() {
    return this.page.locator("//button[contains(@class,'btn btn-primary')]//span[text()='Save']");
  }

  /**
   * Wait for appointment modal to be visible
   * @param {number} timeout - Timeout in milliseconds
   */
  async waitForModalVisible(timeout = 8000) {
    await this.AppointmentModalTitle().waitFor({ state: 'visible', timeout });
  }

  /**
   * Click Confirm button for non-working hours
   * @param {number} timeout - Timeout in milliseconds
   */
  async confirmNonWorkingHours(timeout = 5000) {
    try {
      await this.ConfirmNonWorkingHoursButton().waitFor({ state: 'visible', timeout });
      await this.ConfirmNonWorkingHoursButton().click();
      return true;
    } catch (e) {
      return false;
    }
  }

  /**
   * Appointment Save Button
   * Original Selenium @FindBy: //button[@id='btn-save']
   */
  get Appointment_Button_save() {
    return this.page.locator("//button[@id='btn-save']");
  }

  /**
   * Non-Working Hours Confirmation Button in Dialog
   * Original Selenium locator: //div[contains(@class,'p-dialog-content')]//button[@id='dialog-btn-success']
   */
  AppointmentNonWorkingHoursConfirmation_Button() {
    return this.page.locator("//div[contains(@class,'p-dialog-content')]//button[@id='dialog-btn-success']");
  }

  /**
   * Appointment Toast Message
   * Original Selenium @FindBy: //*[@id='toast-container']
   */
  get Appointment_toast() {
    return this.page.locator("//*[@id='toast-container']");
  }

  // ==================== Additional Appointment Elements from Modal_Appointment.java ====================

  // --- Calendar and Date/Time Elements ---

  /**
   * Calendar date input elements
   * Returns list of date input fields in dialog
   */
  get calendarDateInputs() {
    return this.page.locator("//div[contains(@class,'p-dialog')]//input[contains(@class,'inputtext')]");
  }

  /**
   * Set specific date in calendar
   * @param {string} date - Date to select
   */
  setDate(date) {
    return this.page.locator(`//a[contains(@class,'state-default')][contains(text(),'${date}')]`);
  }

  /**
   * Start time selector
   */
  get startTime() {
    return this.page.locator("//div[contains(@class,'p-dialog')]//span[@id='start-time']");
  }

  /**
   * End time selector
   */
  get endTime() {
    return this.page.locator("//div[contains(@class,'p-dialog')]//span[@id='end-time']");
  }

  // --- Customer Elements ---

  /**
   * Customer input field in appointment modal
   */
  get appointmentModalCustomerInput() {
    return this.page.locator("//div[contains(@class,'p-dialog')]//input[@id='ac-appt-customer']");
  }

  /**
   * Customer select list items
   */
  get appointmentModalCustomerSelect() {
    return this.page.locator("//div[contains(@class,'p-dialog')]//li[contains(@id,'item-ac-appt-customer')]");
  }

  /**
   * Appointment modal customer name with explicit wait
   * @param {number} timeout - Timeout in milliseconds
   */
  async appointmentModalCustomerName(timeout = 30000) {
    const locator = this.page.locator("//*[contains(@class,'add-appointment')]//input[@id='ac-appt-customer']");
    await locator.waitFor({ state: 'visible', timeout });
    return locator;
  }

  // --- Vehicle Elements ---

  /**
   * Vehicle input field in appointment modal
   */
  get appointmentModalVehicleInput() {
    return this.page.locator("//div[contains(@class,'p-dialog')]//input[@id='d-appt-vehicle']");
  }

  /**
   * Vehicle select list items
   */
  get appointmentModalVehicleSelect() {
    return this.page.locator("(//div[contains(@class,'p-dialog')]//ul[@id='d-appt-vehicle-list']//li[contains(@id,'item')])");
  }

  /**
   * Vehicle clear button
   */
  get appointmentModalVehicleClearButton() {
    return this.page.locator("(//div[contains(@class,'p-dialog')]//i[@id='appt-remove-vehicle'])");
  }

  /**
   * Vehicle icon label (active)
   */
  get appointmentModalVehicleIconLabel() {
    return this.page.locator("(//div[contains(@class,'p-dialog')]//div[@class='icon vehicle-icon active'])");
  }

  /**
   * Appointment modal vehicle name with explicit wait
   * @param {number} timeout - Timeout in milliseconds
   */
  async appointmentModalVehicleName(timeout = 30000) {
    const locator = this.page.locator("//*[contains(@class,'add-appointment')]//input[@id='d-appt-vehicle']");
    await locator.waitFor({ state: 'visible', timeout });
    return locator;
  }

  /**
   * Inactive vehicle VIN in appointment modal
   */
  get inactiveVehicleVINAppointmentModal() {
    return this.page.locator("(//*[@class='add-dialog']//*[contains(@class,'in-active-list')]//span[contains(@class,'inactive-item-number')]/span[3])[1]");
  }

  // --- RO (Repair Order) Elements ---

  /**
   * RO dropdown icon
   */
  get roDropdown() {
    return this.page.locator("(//div[contains(@class,'p-dialog')]//div[@id='d-open-d-appt-ro']/i)[2]");
  }

  /**
   * RO select list items
   */
  get roSelect() {
    return this.page.locator("//li[contains(@id,'item-d-appt-ro')]");
  }

  /**
   * Add RO (Repair Order) button
   */
  get addROButton() {
    return this.page.locator("(//div[contains(@class,'p-dialog')]//div[contains(@id,'btn-appt-create-repair-order')][contains(text(),'Add Repair Order')])");
  }

  /**
   * Create RO confirmation button in dialog
   */
  get createROConfirmationButton() {
    return this.page.locator("//div[contains(@class,'p-dialog')]//button[contains(@id,'dialog-btn-success')]");
  }

  // --- Technician Assignment ---

  /**
   * Assign technician dropdown
   */
  get assignTechnicianDropdown() {
    return this.page.locator("//div[contains(@class,'p-dialog')]//p[contains(@class,'multiselect-view-text')][contains(text(),'Select technicians')]");
  }

  /**
   * Select technician by name
   * @param {string} technicianName - Name of technician to select
   */
  selectTechnician(technicianName) {
    return this.page.locator(`//div[contains(@class,'p-dialog')]//ul[@id='ms-appt-technician-list']//span[contains(text(),'${technicianName}')]`);
  }

  // --- Notes ---

  /**
   * Appointment notes textarea
   */
  get appointmentNotesInput() {
    return this.page.locator("//div[contains(@class,'p-dialog')]//textarea[contains(@id,'appt-notes')]");
  }

  // --- Source Campaign ---

  /**
   * Source campaign dropdown input
   */
  get appointmentModalSourceCampaignDropdown() {
    return this.page.locator("//div[contains(@class,'p-dialog')]//input[@placeholder='SELECT SOURCE CAMPAIGN']");
  }

  /**
   * Campaign list item by campaign name
   * @param {string} campaignName - Name of campaign to select
   */
  appointmentModalCampaignList(campaignName) {
    return this.page.locator(`//div[contains(@class,'add-dialog')]//ul[@class='source-suggestions-local-list']//span[contains(text(),'${campaignName}')]`);
  }

  // --- Customer Confirmation Options ---

  /**
   * Customer confirmation option
   */
  get appointmentModalCustomerConfirmation() {
    return this.page.locator("//div[contains(@class,'add-dialog')]//span[text()='Customer Confirmation']");
  }

  /**
   * Manually confirm option
   */
  get appointmentModalManuallyConfirm() {
    return this.page.locator("//div[contains(@class,'add-dialog')]//span[text()='Manually Confirm']");
  }

  /**
   * Confirmation status - Confirm radio button
   */
  get appointmentModalConfirmationStatusConfirm() {
    return this.page.locator("//div[contains(@class,'add-dialog')]//app-radio-button[@id='status-confirm']//span[contains(@class,'ui-radiobutton-icon ui-clickable')]");
  }

  /**
   * Confirmation status - Cancel radio button
   */
  get appointmentModalConfirmationStatusCancel() {
    return this.page.locator("//div[contains(@class,'add-dialog')]//app-radio-button[@id='status-decline']//span[contains(@class,'ui-radiobutton-icon ui-clickable')]");
  }

  // --- Contact Method Checkboxes ---

  /**
   * Email contact checkbox
   */
  get appointmentModalEmailCheckbox() {
    return this.page.locator("//div[contains(@class,'add-dialog')]//p-checkbox[@id='appt-contact-email']/div");
  }

  /**
   * SMS contact checkbox
   * Note: Original Java has typo in xpath (starts with 'F')
   */
  get appointmentModalSMSCheckbox() {
    return this.page.locator("//p-checkbox[@id='appt-contact-phone']/div");
  }

  // --- Dialog Action Buttons ---

  /**
   * Save button in appointment modal
   */
  get appointmentModalSaveButton() {
    return this.page.locator("//div[contains(@class,'add-dialog')]//button[@id='btn-save']");
  }

  /**
   * Cancel button in appointment modal
   */
  get appointmentModalCancelButton() {
    return this.page.locator("//div[contains(@class,'add-dialog')]//button[@id='btn-cancel']");
  }

  /**
   * Cancel button for non-working hours dialog
   */
  get appointmentNonWorkingHoursCancelButton() {
    return this.page.locator("//div[contains(@class,'p-dialog-content')]//button[@id='dialog-btn-cancel']");
  }
}

module.exports = { ModalAppointment };

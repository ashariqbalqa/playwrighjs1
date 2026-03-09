class ScreenCustomerCenter {
  constructor(page) {
    this.page = page;
    
    // Vehicle-related elements in Customer Center
    this.vehicle_vin_f = page.locator("(//*[@id='ac-vehicle'])[1]");
    this.vehicle_vin_field = page.locator("//input[@id='ac-vehicle']");
    this.vehicle_vin_list = page.locator("//*[@id='ac-vehicle-list']//*[@id='item-0']");
    
    // Vehicle Exists Dialog
    this.cc_vehicle_exists = page.locator("//span[@class='hover-underline pointer vin-exist']");
    this.cc_vehicle_exists_select_vehicle = page.locator("(//*[contains(@class,'columns vehicle-card-title')]//*[@class='p-radiobutton-box'])[1]");
    this.cc_vehicle_exists_create_vehicle = page.locator("//button[@id='duplicate-vehicle-btn-cancel']");
    
    // Customer Side Panel - Personal Info
    this.CustomerNameSidePanel = page.locator("//*[@id=\"sidebar-tab-personal\"]//input[@id='customer-update-firstname']");
    this.CloseSidePanel = page.locator("//*[@id=\"customer-sidebar\"]//*[@id=\"sidebar-close-icon\"]");
    
    // Customer Side Panel - Vehicles Tab
    this.VehicleTabSidePanel = page.locator("//*[@id=\"customer-sidebar\"]//*[contains(text(),'Vehicles')]");
    this.VehicleListSidePanel = page.locator("//*[@class='vehicle-side-list']//*[contains(@class,'side-vehicle-name')]");
    this.VehicleNameSidePanel = page.locator("//*[@id=\"sidebar-tab-vehicle\"]//input[@id='vehicle-fleet-name0']");
    
    // Appointment Elements
    this.AppointmentTitle = page.locator("//*[@class='add-dialog']//input[@id='appt-title']");
    this.AppointmentCustomerName = page.locator("//*[@class='add-dialog']//input[@id='ac-appt-customer']");
    this.AppointmentVehicleName = page.locator("//*[@class='add-dialog']//input[@id='d-appt-vehicle']");
    this.AppointmentEmailCheckbox = page.locator("(//*[@id='appt-contact-email']//div[contains(@class,'p-checkbox')])[2]");
    this.AppointmentPhoneCheckbox = page.locator("(//*[@id='appt-contact-phone']//div[contains(@class,'p-checkbox')])[2]");
    this.AppointmentSave = page.locator("//*[@id='btn-save']");
    this.AppointmentConfirmNonWorking = page.locator("//*[@id='dialog-btn-success']");
    
    // Repair Order (RO) Elements
    this.ROCustomerNameInput = page.locator("//input[@id='estimate-customer']");
    this.ROVehicleNameInput = page.locator("//input[@id='estimate-vehicle']");
    
    // Add Vehicle Dialog from Customer Modal
    this.CustomerNameAddVehicle = page.locator("//input[@id='ac-customer']");
  }

  async enterVehicleVIN(vin) {
    await this.vehicle_vin_field.waitFor({ state: 'visible', timeout: 30000 });
    await this.vehicle_vin_field.click();
    await this.vehicle_vin_field.clear();
    await this.vehicle_vin_field.fill(vin);
  }

  async selectVehicleFromList() {
    await this.vehicle_vin_list.waitFor({ state: 'visible', timeout: 30000 });
    await this.vehicle_vin_list.click();
  }

  async handleExistingVehicle() {
    try {
      await this.cc_vehicle_exists_select_vehicle.waitFor({ state: 'visible', timeout: 10000 });
      await this.cc_vehicle_exists_select_vehicle.click();
      await this.page.waitForTimeout(2000);
      await this.cc_vehicle_exists_create_vehicle.click();
      return true;
    } catch (e) {
      // No existing vehicle dialog appeared
      return false;
    }
  }

  async getCustomerNameFromSidePanel() {
    await this.CustomerNameSidePanel.waitFor({ state: 'visible', timeout: 30000 });
    return await this.CustomerNameSidePanel.inputValue();
  }

  async closeSidePanel() {
    await this.CloseSidePanel.waitFor({ state: 'visible', timeout: 10000 });
    await this.CloseSidePanel.click();
  }

  async openVehicleTab() {
    await this.VehicleTabSidePanel.waitFor({ state: 'visible', timeout: 30000 });
    await this.VehicleTabSidePanel.click();
  }

  async clickVehicleInList() {
    await this.VehicleListSidePanel.waitFor({ state: 'visible', timeout: 30000 });
    await this.VehicleListSidePanel.click();
  }

  async getVehicleNameFromSidePanel() {
    await this.VehicleNameSidePanel.waitFor({ state: 'visible', timeout: 30000 });
    return await this.VehicleNameSidePanel.inputValue();
  }

  async getAppointmentTitle() {
    await this.AppointmentTitle.waitFor({ state: 'visible', timeout: 30000 });
    return await this.AppointmentTitle.inputValue();
  }

  async getAppointmentCustomerName() {
    await this.AppointmentCustomerName.waitFor({ state: 'visible', timeout: 30000 });
    return await this.AppointmentCustomerName.inputValue();
  }

  async getAppointmentVehicleName() {
    await this.AppointmentVehicleName.waitFor({ state: 'visible', timeout: 30000 });
    return await this.AppointmentVehicleName.inputValue();
  }

  async uncheckAppointmentEmailCheckbox() {
    await this.AppointmentEmailCheckbox.waitFor({ state: 'visible', timeout: 30000 });
    await this.AppointmentEmailCheckbox.click();
  }

  async uncheckAppointmentPhoneCheckbox() {
    await this.AppointmentPhoneCheckbox.waitFor({ state: 'visible', timeout: 30000 });
    await this.AppointmentPhoneCheckbox.click();
  }

  async saveAppointment() {
    await this.AppointmentSave.click();
  }

  async confirmNonWorkingHours() {
    try {
      await this.AppointmentConfirmNonWorking.waitFor({ state: 'visible', timeout: 10000 });
      await this.AppointmentConfirmNonWorking.click();
      return true;
    } catch (e) {
      // No non-working hours dialog appeared
      return false;
    }
  }

  async getROCustomerName() {
    await this.ROCustomerNameInput.waitFor({ state: 'visible', timeout: 30000 });
    return await this.ROCustomerNameInput.inputValue();
  }

  async getROVehicleName() {
    await this.ROVehicleNameInput.waitFor({ state: 'visible', timeout: 30000 });
    return await this.ROVehicleNameInput.inputValue();
  }

  async getCustomerNameFromAddVehicleDialog() {
    await this.CustomerNameAddVehicle.waitFor({ state: 'visible', timeout: 30000 });
    return await this.CustomerNameAddVehicle.inputValue();
  }

  async switchToNewWindow(page, windowIndex = 1) {
    // Wait for new window/tab to open
    await page.waitForTimeout(2000);
    const pages = page.context().pages();
    if (pages.length > windowIndex) {
      return pages[windowIndex];
    }
    throw new Error(`Window at index ${windowIndex} not found`);
  }

  // ==================== Additional Elements from Screen_CustomerCenter.java ====================

  // --- Vehicle List Container and Cards ---

  /**
   * Vehicle list container
   * Original Java @FindBy: //*[@class='vehicle-list-container']
   */
  get vehicleListContainer() {
    return this.page.locator("//*[@class='vehicle-list-container']");
  }

  /**
   * Vehicle name on vehicle card 1
   * Original Java @FindBy: (//*[@class='vehicle-list-container']//*[contains(@class,'vehicle-card')]//*[contains(@class,'activeTitle vehicle-title')])[1]
   */
  get vehicleNameOnVehicleCard1() {
    return this.page.locator("(//*[@class='vehicle-list-container']//*[contains(@class,'vehicle-card')]//*[contains(@class,'activeTitle vehicle-title')])[1]");
  }

  // --- Vehicle History Elements ---

  /**
   * Vehicle history icon on vehicle card 1
   * Original Java @FindBy: (//*[@class='vehicle-list-container']//*[contains(@class,'history')])[1]
   */
  get vehicleHistoryOnVehicleCard1() {
    return this.page.locator("(//*[@class='vehicle-list-container']//*[contains(@class,'history')])[1]");
  }

  /**
   * Vehicle history previous owner
   * Original Java @FindBy: //*[@class='vehicle-history-dialog']//*[contains(@class,'transfer-users')]
   */
  get vehicleHistoryPreviousOwner() {
    return this.page.locator("//*[@class='vehicle-history-dialog']//*[contains(@class,'transfer-users')]");
  }

  /**
   * Vehicle history current owner
   * Original Java @FindBy: //*[@class='vehicle-history-dialog']//*[contains(@class,'transfer-vehicle')]//div[@class='info-content']
   */
  get vehicleHistoryCurrentOwner() {
    return this.page.locator("//*[@class='vehicle-history-dialog']//*[contains(@class,'transfer-vehicle')]//div[@class='info-content']");
  }

  /**
   * Vehicle history close dialogue button
   * Original Java @FindBy: //*[@class='vehicle-history-dialog']//button[contains(text(),'Close')]
   */
  get vehicleHistoryCloseDialogueButton() {
    return this.page.locator("//*[@class='vehicle-history-dialog']//button[contains(text(),'Close')]");
  }

  // --- Customer Name and Title ---

  /**
   * Customer name title in customer center
   * Original Java @FindBy: //*[contains(@class,'customer-name')]//span[contains(@class,'customer-name')]
   */
  get customerNameTitle() {
    return this.page.locator("//*[contains(@class,'customer-name')]//span[contains(@class,'customer-name')]");
  }

  // --- History Tab Elements ---

  /**
   * History tab in customer center
   * Original Java @FindBy: //*[contains(@class,'customer-tab-wrapper')]//*[contains(@class,'history-tab')]
   */
  get historyTab() {
    return this.page.locator("//*[contains(@class,'customer-tab-wrapper')]//*[contains(@class,'history-tab')]");
  }

  /**
   * History tab vehicle transferred text
   * Original Java @FindBy: //*[@class='customer-history-wrapper']//*[contains(text(),'Vehicle transferred')]
   */
  get historyTabVehicleTransferredText() {
    return this.page.locator("//*[@class='customer-history-wrapper']//*[contains(text(),'Vehicle transferred')]");
  }

  /**
   * History tab vehicle transferred status message
   * Original Java @FindBy: //*[@class='customer-history-wrapper']//*[@class='vehicle-status']
   */
  get historyTabVehicleTransferredStatusMessage() {
    return this.page.locator("//*[@class='customer-history-wrapper']//*[@class='vehicle-status']");
  }

  // --- Search and Menu Elements ---

  /**
   * Search customer input field
   * Original Java method: search_customer()
   * Locator: //input[@id='customer-list-search']
   */
  get searchCustomer() {
    return this.page.locator("//input[@id='customer-list-search']");
  }

  /**
   * Dotted menu in customer center
   * Original Java @FindBy: //*[@id='btn-']
   */
  get dottedMenuCustomerCenter() {
    return this.page.locator("//*[@id='btn-']");
  }

  /**
   * Estimate button in customer center (from dotted menu)
   * Original Java @FindBy: //*[@id='item-0']//*[contains(text(),'Estimate')]
   */
  get estimateButtonCustomerCenter() {
    return this.page.locator("//*[@id='item-0']//*[contains(text(),'Estimate')]");
  }

  // --- Orders Tab Elements ---

  /**
   * Orders/Invoice tab in customer center
   * Original Java @FindBy: //div[contains(@class,'customer-tab-card')]//p[contains(text(),'Invoices')]
   * This locator finds the Orders tab which shows invoices and estimates
   */
  get CustomererCenter_orders_tab_invoice() {
    return this.page.locator("//div[contains(@class,'customer-tab-card')]//p[contains(text(),'Invoices')]");
  }

  /**
   * Find order row by RO number in orders list
   * Original Java method: Orders_List_Row_OrderNumber(int Timeout, String RONumber)
   * @param {string} roNumber - The RO number to find
   * @param {number} timeout - Timeout in seconds (default 10)
   */
  Orders_List_Row_OrderNumber(roNumber, timeout = 10000) {
    return this.page.locator(`//*[contains(@class,'estimete-grid-row')]//*[contains(@class,'ro-code')]//*[contains(text(),'${roNumber}')]`);
  }

  /**
   * Find 2nd customer name in orders list
   * Original Java method: Orders_List_Row_2ndCustomerName(int Timeout)
   * @param {number} timeout - Timeout in seconds (default 10)
   */
  Orders_List_Row_2ndCustomerName(timeout = 10000) {
    return this.page.locator("//*[contains(@class,'estimete-grid-row')]//*[contains(@class,'customer')]//*[contains(text(),'2ndCustomer')]");
  }

  /**
   * Find Mazda vehicle in orders list
   * Original Java method: Orders_List_Row_VehicleNameMazda(int Timeout)
   * @param {number} timeout - Timeout in seconds (default 10)
   */
  Orders_List_Row_VehicleNameMazda(timeout = 10000) {
    return this.page.locator("//*[contains(@class,'estimete-grid-row')]//*[contains(@class,'vehicle ng')]//*[contains(text(),'Mazda')]");
  }

  // --- Helper Methods for New Elements ---

  /**
   * Click vehicle history icon on first vehicle card
   */
  async clickVehicleHistory() {
    await this.vehicleHistoryOnVehicleCard1.waitFor({ state: 'visible', timeout: 30000 });
    await this.vehicleHistoryOnVehicleCard1.click();
  }

  /**
   * Get vehicle history previous owner text
   */
  async getVehicleHistoryPreviousOwner() {
    await this.vehicleHistoryPreviousOwner.waitFor({ state: 'visible', timeout: 30000 });
    return await this.vehicleHistoryPreviousOwner.textContent();
  }

  /**
   * Get vehicle history current owner text
   */
  async getVehicleHistoryCurrentOwner() {
    await this.vehicleHistoryCurrentOwner.waitFor({ state: 'visible', timeout: 30000 });
    return await this.vehicleHistoryCurrentOwner.textContent();
  }

  /**
   * Close vehicle history dialog
   */
  async closeVehicleHistoryDialog() {
    await this.vehicleHistoryCloseDialogueButton.waitFor({ state: 'visible', timeout: 30000 });
    await this.vehicleHistoryCloseDialogueButton.click();
  }

  /**
   * Get customer name from title
   */
  async getCustomerNameTitle() {
    await this.customerNameTitle.waitFor({ state: 'visible', timeout: 30000 });
    return await this.customerNameTitle.textContent();
  }

  /**
   * Click history tab
   */
  async clickHistoryTab() {
    await this.historyTab.waitFor({ state: 'visible', timeout: 30000 });
    await this.historyTab.click();
  }

  /**
   * Search for a customer
   * @param {string} customerName - Name to search for
   */
  async searchForCustomer(customerName) {
    await this.searchCustomer.waitFor({ state: 'visible', timeout: 30000 });
    await this.searchCustomer.click();
    await this.searchCustomer.clear();
    await this.searchCustomer.fill(customerName);
  }

  /**
   * Click dotted menu and select estimate
   */
  async clickEstimateFromMenu() {
    await this.dottedMenuCustomerCenter.waitFor({ state: 'visible', timeout: 30000 });
    await this.dottedMenuCustomerCenter.click();
    await this.page.waitForTimeout(1000);
    await this.estimateButtonCustomerCenter.waitFor({ state: 'visible', timeout: 10000 });
    await this.estimateButtonCustomerCenter.click();
  }
}

module.exports = { ScreenCustomerCenter };

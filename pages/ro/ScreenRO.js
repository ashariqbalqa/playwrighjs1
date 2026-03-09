class ScreenRO {
  constructor(page) {
    this.page = page;
  }

  /**
   * Get RO Order Number element
   * From Screen_RO.java - Line 27-30
   * Returns the locator for dynamic wait, pass timeout as needed
   */
  RO_Order_Number(timeout = 10) {
    return this.page.locator("//div[@id='estimate-title-text']/span");
  }

  /**
   * Get RO Invoice Number element
   * From Screen_RO.java - Line 163-166
   * Returns the locator for dynamic wait, pass timeout as needed
   */
  RO_Invoice_Number(timeout = 10) {
    return this.page.locator("//div[@id='estimate-title-text']//span[contains(text(),'(Invoice#')]");
  }

  /**
   * Get RO Order Number text (cleaned)
   * Extracts just the RO number (e.g., "39803" from "RO #39803  (Invoice# 17034)")
   */
  async getRO_OrderNumber() {
    await this.RO_Order_Number().waitFor({ state: 'visible', timeout: 10000 });
    const text = await this.RO_Order_Number().textContent();
    // Extract just the RO number before any invoice text
    const match = text.match(/RO\s*#?\s*(\d+)/i);
    return match ? match[1].trim() : text.replace('#', '').trim();
  }

  /**
   * Get RO Invoice Number text (cleaned)
   * Extracts just the invoice number (e.g., "17034" from "(Invoice# 17034)")
   */
  async getRO_InvoiceNumber() {
    await this.RO_Invoice_Number().waitFor({ state: 'visible', timeout: 10000 });
    const text = await this.RO_Invoice_Number().textContent();
    // Extract just the invoice number
    const match = text.match(/Invoice\s*#?\s*(\d+)/i);
    return match ? match[1].trim() : text.replace('#', '').replace(/[()]/g, '').trim();
  }

  // ==================== RO Creation and Navigation Elements ====================
  
  /**
   * Create Estimate button from customer success modal
   */
  get createEstimateButton() {
    return this.page.locator("//*[@class='customer-add-successfully']//*[contains(text(),'Create Estimate')]");
  }

  // ==================== Invoice Conversion Elements ====================
  
  /**
   * Invoice toggle button (ESTIMATE/INVOICE switch)
   */
  get invoiceToggleButton() {
    return this.page.locator("//*[@class='switch-btn-label']/span[contains(text(),'INVOICE')]");
  }

  /**
   * Authorize modal Approve button
   */
  get authorizeModalApproveButton() {
    return this.page.locator("//button[@class='btn btn-border mr-2'][normalize-space()='Approve']");
  }

  /**
   * Modal Invoice submit button
   */
  get modalInvoiceSubmitButton() {
    return this.page.locator("//button[@class='btn btn-primary btn-submit']");
  }

  /**
   * Cancel send invoice button
   */
  get cancelSendInvoiceButton() {
    return this.page.locator("//button[contains(text(),'Cancel')]");
  }

  /**
   * Mileage update Yes button
   */
  get mileageYesButton() {
    return this.page.locator("//button[contains(text(),'Yes')]");
  }

  /**
   * Invoice button (for converting estimate to invoice)
   * Original Selenium XPath from ObjectsROCreate.java: Invoice toggle
   */
  get invoiceButton() {
    return this.page.locator("//span[text()='INVOICE']").first();
  }

  /**
   * Assign Sales Codes button
   * Original Selenium XPath from ObjectsFleetManagementExtend.java
   */
  get assignSalesCodesButton() {
    return this.page.locator("//*[contains(text(),'Assign All Sales Codes')]").first();
  }

  /**
   * First sales code detail button
   */
  get firstSalesCodeButton() {
    return this.page.locator("(//*[contains(@class,'sales-code-detail')])[1]");
  }

  /**
   * Modal Invoice button (in modal dialog)
   * Original Selenium XPath from Screen_Inventory.java: RO_Modal_Invoice_Button
   */
  get modalInvoiceButton() {
    return this.page.locator("(//button//span[contains(text(),'Invoice')])[1]").first();
  }

  /**
   * Cancel/Skip send invoice button (generic)
   * Original Selenium XPath from ObjectsFleetManagementExtend.java
   */
  get cancelSkipSendButton() {
    return this.page.locator("//*[@id='send-dialog-btn-cancel']").first();
  }

  // ==================== Services Tab Elements ====================
  
  /**
   * Services Tab button
   * Original Selenium XPath from Screen_RO.java: Services_Tab_Button()
   */
  get servicesTabButton() {
    return this.page.locator("//span[contains(@class,'tab')][contains(text(),'Services')]").first();
  }

  /**
   * Browse button (for browsing services)
   * Original Selenium XPath from ObjectsCustomerCenter.java: ro_browse
   */
  get browseButton() {
    return this.page.locator("(//*[@id='add-canned-service'])[1]").first();
  }

  /**
   * Internal Services tab (AutoLeap services)
   * Original Selenium XPath from ObjectsCustomerCenter.java: ro_internal_services_tab
   */
  get internalServicesTab() {
    return this.page.locator("//p[contains(@class,'service-tab')][contains(text(),'AutoLeap')]").first();
  }

  /**
   * Service search input
   * Original Selenium XPath from ObjectsCustomerCenter.java: ro_search_services
   */
  get serviceSearchInput() {
    return this.page.locator("//input[@id='canned-service-dialog-search']").first();
  }

  /**
   * Get Add Service button by index
   * Original Selenium XPath from ObjectsDeferredServices.java: ro_add_multi_services
   * @param {number} index - 1-based index of the service to add (Playwright uses 0-based index)
   */
  getAddServiceButton(index = 1) {
    return this.page.locator("//div[text()=' Add ']").nth(index - 1);
  }

  /**
   * Done button for canned service modal
   * Original Selenium XPath from ObjectsCustomerCenter.java: ro_add_services_done
   */
  get closeModalButton() {
    return this.page.locator("//button[contains(@id,'canned-service-btn-done')]").first();
  }

  // ==================== Authorization Elements ====================
  
  /**
   * Authorize button
   * Original Selenium XPath from ObjectsCustomerCenter.java: ro_authorize
   */
  get authorizeButton() {
    return this.page.locator("//button[@id='btn-estimate-view-authorization']").first();
  }

  /**
   * Approve All button
   * Original Selenium XPath from ObjectsCustomerCenter.java: ro_authorize_approve_All_service
   */
  get approveAllButton() {
    return this.page.locator("(//button[contains(@class,'btn btn')][contains(text(),'Approve')])[1]").first();
  }

  /**
   * Proceed to Authorize button
   * Original Selenium XPath from ObjectsCustomerCenter.java: ro_authorize_confirm
   */
  get proceedToAuthorizeButton() {
    return this.page.locator("//*[@class='service-authorization-dialog-footer']//*[contains(text(),'Authorize')]").first();
  }

  // ==================== Payment and Finalization Elements ====================
  
  /**
   * Payment & Finalization button
   * Original Selenium XPath from Screen_RO.java
   */
  get paymentFinalizationButton() {
    return this.page.locator("//*[@id='btn-estimate-add-payment']").first();
  }

  /**
   * Remaining balance element
   * Original Selenium XPath from Screen_RO.java
   */
  get remainingBalanceElement() {
    return this.page.locator("//*[@class='add-payment']//*[contains(text(),'Remaining balance')]/../div[2]").first();
  }

  /**
   * Cash payment button
   * Original Selenium XPath from Screen_RO.java
   */
  get cashButton() {
    return this.page.locator("//*[@class='add-payment']//*[@id='payment-method-Cash']").first();
  }

  /**
   * Payment amount input
   * Original Selenium XPath from Screen_RO.java: PaymentAmountInputField
   */
  get paymentInput() {
    return this.page.locator("//*[@class='add-payment']//input[@id='payment-amount']").first();
  }

  /**
   * Apply Payment button
   * Original Selenium XPath from Screen_RO.java
   */
  get applyPaymentButton() {
    return this.page.locator("//*[@class='add-payment']//button[@id='payment-btn-save']").first();
  }

  /**
   * Fully Paid button
   * Original Selenium XPath from Screen_RO.java: PaymentFinalization_Modal_Fully_Paid_Button
   */
  get fullyPaidButton() {
    return this.page.locator("//*[@class='add-payment']//button//*[contains(text(),'Fully paid')]").first();
  }

  /**
   * Confirm Finalization button
   * Original Selenium XPath from Screen_RO.java: PaymentFinalization_Modal_Confirm_Finalization_Button
   */
  get confirmFinalizationButton() {
    return this.page.locator("//*[@class='add-payment']//button[contains(text(),'Confirm finalization')]").first();
  }

  /**
   * Cancel Review button (send invoice review)
   */
  get cancelReviewButton() {
    return this.page.locator("//button[contains(text(), 'Cancel') or contains(text(), 'Skip')]").first();
  }

  // ==================== Archive Elements ====================
  
  /**
   * Ellipsis menu button (3 dots)
   * Original Selenium XPath from Screen_RO.java
   */
  get ellipsisMenuButton() {
    return this.page.locator("//div[contains(@class,'mx-2 ellipses')]//i[contains(@class,'fas fa-ellipsis-v')]").first();
  }

  /**
   * Archive option in menu
   * Original Selenium XPath from Screen_RO.java
   */
  get archiveOption() {
    return this.page.locator("//li[@id='item-d-action2']").first();
  }

  /**
   * Confirm Archive button
   * Original Selenium XPath from ObjectsROCreate.java
   */
  get confirmArchiveButton() {
    return this.page.locator("//*[@id='dialog-btn-success']").first();
  }

  // ==================== Vehicle Selection Elements ====================

  /**
   * Select Vehicle field in RO
   * Original Selenium @FindBy: //input[@id="estimate-vehicle"]
   */
  get SelectVehicleRO() {
    return this.page.locator("//input[@id='estimate-vehicle']");
  }

  /**
   * Add Vehicle button in RO
   * Original Selenium locator: //div[@id='estimate-add-vehicle']
   * Returns the locator for dynamic wait, pass timeout as needed
   */
  AddVehicle_button() {
    return this.page.locator("//div[@id='estimate-add-vehicle']");
  }

  // ==================== Appointment Elements ====================

  /**
   * Create Appointment button in RO
   * Original Selenium locator: //button[@id='btn-estimate-add-appointment']
   */
  CreateAppointmentButton() {
    return this.page.locator("//button[@id='btn-estimate-add-appointment']");
  }

  /**
   * RO Customer Selected Field (to open side panel)
   * Original Selenium locator: //input[@id='estimate-customer']/following-sibling::div
   */
  get RO_Customer_Selected_Field() {
    return this.page.locator("//input[@id='estimate-customer']/following-sibling::div");
  }

  // ==================== Additional RO Elements from Screen_RO.java ====================

  // --- Priority and Tags ---
  
  /** RO Priority label */
  get roPriorityLabel() {
    return this.page.locator("//span[contains(@class,'priority-color-name')]");
  }

  /** RO Priority list item by priority name */
  roPriorityListSelect(priority) {
    return this.page.locator(`//li[contains(@id,'item-priority-dropdown')]//span[text()='${priority}']`);
  }

  /** RO Priority edit button */
  roPriorityEditButton(priority) {
    return this.page.locator(`//li[contains(@id,'item-priority-dropdown')]//span[text()='${priority}']/parent::div/parent::div//i[contains(@class,'fas fa-edit')]`);
  }

  /** RO Priority edit input */
  get roPriorityEditInput() {
    return this.page.locator("//input[contains(@id,'add-new-priority-dropdown')]");
  }

  /** RO Priority edit save button */
  get roPriorityEditSaveButton() {
    return this.page.locator("//button[contains(@id,'add-new-btn-priority-dropdown')]");
  }

  /** RO Priority edit cancel button */
  get roPriorityEditCancelButton() {
    return this.page.locator("//button[contains(@id,'add-new-btn-priority-dropdown')]/parent::div/button[text()='Cancel']");
  }

  /** RO Priority tooltip */
  get roPriorityToolTip() {
    return this.page.locator("//div[contains(@class,'tooltip-right')]");
  }

  /** RO Title text */
  get roTitleText() {
    return this.page.locator("//div[@id='estimate-title-text']/p[contains(@class,'estimate-title')]");
  }

  /** Add tags button */
  get addTagsButton() {
    return this.page.locator("//*[@id='estimate-create-tags']/span");
  }

  /** Tags list */
  get tagsList() {
    return this.page.locator("//div[@class='tag-item flex-between-center ng-star-inserted']");
  }

  /** Tag label by name */
  tagLabel(tagName) {
    return this.page.locator(`(//span[contains(@class,'app-tag-label')][text()='${tagName}'])[1]`);
  }

  // --- Customer Fields ---

  /** RO Customer name text input */
  get roCustomerNameInput() {
    return this.page.locator("//input[@id='estimate-customer']");
  }

  /** RO Customer name icon */
  get roCustomerNameIcon() {
    return this.page.locator("//*[starts-with(@class, 'fal fa-user')and contains(@class, 'left-icon')]");
  }

  /** RO Customer name in title */
  get roCustomerNameInTitle() {
    return this.page.locator("//*[@id='estimate-title-text']/p");
  }

  /** RO Add new customer name */
  get roAddNewCustomerName() {
    return this.page.locator("//div[@id='est-add-customer']");
  }

  // --- Vehicle Fields ---

  /** RO Vehicle name search list */
  get roVehicleNameSearchList() {
    return this.page.locator("//ul[contains(@id,'e-serviceItem-local-source')]//li[contains(@id,'item')]");
  }

  /** Vehicle clear button */
  get vehicleClearButton() {
    return this.page.locator("//app-auto-complete[@id='estimate-vehicle']/following-sibling::i[@id='estimate-customer-clear']");
  }

  /** Customer clear button */
  get estimateCustomerClear() {
    return this.page.locator("//i[@id='estimate-customer-clear']").nth(0);
  }

  /**
   * Click estimate customer clear button
   * Clears the customer field in RO
   */
  async clickEstimateCustomerClear() {
    await this.estimateCustomerClear.waitFor({ state: 'visible', timeout: 10000 });
    await this.estimateCustomerClear.click();
  }

  // --- Payment and Status Fields ---

  /** RO Payment amount text */
  get roPaymentAmountText() {
    return this.page.locator("//span[@id='est-remaining-balance']");
  }

  /** Workflow status text */
  get workflowStatusText() {
    return this.page.locator("//span[@id='est-workflow-status']");
  }

  /** Workflow status list */
  get workflowStatusList() {
    return this.page.locator("//ul[@id='est-workflow-status-list']/span");
  }

  // --- Notes Fields ---

  /** Recommendations notes label */
  get recommendationsNotesLabel() {
    return this.page.locator("//*[contains(text(),'Recommendations for customer')]");
  }

  /** Recommendations notes input */
  get recommendationsNotesInput() {
    return this.page.locator("//textarea[@placeholder='Recommendations for customer']");
  }

  /** Shop notes input */
  get shopNotesInput() {
    return this.page.locator("//textarea[@placeholder='Shop notes (internal)']");
  }

  /** Shop notes label */
  get shopNotesLabel() {
    return this.page.locator("//span[text()='Shop notes (internal)']");
  }

  /** Service notes input */
  get serviceNotesInput() {
    return this.page.locator("//div[contains(@class,'service-notes app-input')]");
  }

  // --- Dialog and Button Elements ---

  /** Dialog success button */
  get dialogSuccessButton() {
    return this.page.locator("//div[contains(@class,'p-dialog')]//button[@id='dialog-btn-success']");
  }

  /** Save changes dialogue save button */
  get saveChangesDialogueSaveButton() {
    return this.page.locator("//*[@id='dialog-btn-success']");
  }

  /** Add services panel button */
  get addServicesPanelButton() {
    return this.page.locator("(//div[contains(@class,'ui-g-12 service-card')])[1]");
  }

  /** Add services title input */
  get addServicesTitleInput() {
    return this.page.locator("//input[@id='service-title0']");
  }

  // --- Service Line Items ---

  /** Service line item input */
  get serviceLineItemInput() {
    return this.page.locator("//input[contains(@id,'estimate-service-item-type')]");
  }

  /** Select line item type by name */
  selectLineItemType(serviceLineName) {
    return this.page.locator(`//li[contains(@id,'item-estimate-service-item-type-')]//div[contains(text(),'${serviceLineName}')]`);
  }

  /** Enter line item name (Other) */
  get enterLineItemNameOther() {
    return this.page.locator("//textarea[contains(@id,'Vestimate-service-item-name')]");
  }

  /** Service item price input */
  get serviceItemPriceInput() {
    return this.page.locator("//input[contains(@id,'estimate-service-item-price-')]");
  }

  /** Service item quantity input */
  get serviceItemQuantityInput() {
    return this.page.locator("//input[contains(@id,'estimate-service-item-count-')]");
  }

  /** Service item taxable dropdown */
  get serviceItemTaxableDropdown() {
    return this.page.locator("//span[contains(@id,'d-estimate-service-item-taxable-')]");
  }

  /** Service item taxable dropdown select by option */
  serviceItemTaxableDropdownSelect(option) {
    return this.page.locator(`//li[contains(@id,'item-d-estimate-service-item-taxable-')]//span[contains(text(),'${option}')]`);
  }

  // --- Send and Preview Elements ---

  /** RO Send estimates option dropdown */
  get roSendEstimatesOptionDropdown() {
    return this.page.locator("//i[@id='app-divider-dropdown-icon-up']");
  }

  /** RO Send estimates option select */
  get roSendEstimatesOptionSelect() {
    return this.page.locator("//div[@id='item-estimate']/span[text()='estimate']");
  }

  /** Customer estimate preview link */
  get customerEstimatePreviewLink() {
    return this.page.locator("//*[contains(text(),'Customer preview')]");
  }

  /** Send estimates deposit request option */
  get sendEstimatesDepositRequestOption() {
    return this.page.locator("//div[@id='item-estimate']/span[text()='Estimate deposit request']");
  }

  /** RO Send button */
  get roSendButton() {
    return this.page.locator("//div[@class='btn-text']//*[contains(text(),'Send')]");
  }

  // --- Follow-up Elements ---

  /** RO Upcoming follow-up view all button */
  get roUpcomingFollowUpViewAllButton() {
    return this.page.locator("//p[contains(text(),'UPCOMING FOLLOW-UPS')]/following-sibling::a[contains(text(),'View all')]");
  }

  /** RO Upcoming follow-up campaign button by name */
  roUpcomingFollowUpCampaignButton(campaignName) {
    return this.page.locator(`(//span[contains(@class,'inner-accordian-text')][contains(text(),'${campaignName}')])[1]`);
  }

  // --- Payment Elements ---

  /** Undo payment icon */
  get undoPaymentIcon() {
    return this.page.locator("//*[contains(@class,'payment')]//i[contains(@class,'undo')]");
  }

  /** Proceed button in dialog */
  get proceedButton() {
    return this.page.locator("//*[contains(@class,'dialog')]//button[contains(text(),'Proceed')]");
  }

  /** Refund successful toaster */
  get refundSuccessfulToaster() {
    return this.page.locator("//*[contains(@class,'toast-description')][contains(text(),'Refund successful')]");
  }

  // --- Discount and Fee Elements ---

  /** RO subtotal amount */
  get roSubTotalAmount() {
    return this.page.locator("//*[contains(text(),'Subtotal')]/../div[2]");
  }

  /** RO add discount button */
  get roAddDiscountButton() {
    return this.page.locator("//*[contains(@class,'estimate-total')]//*[contains(text(),'Add Discount')]");
  }

  /** RO fee dropdown */
  get roFeeDropdown() {
    return this.page.locator("//*[contains(@class,'estimate-total')]//*[contains(text(),'RO Fees')]");
  }

  /** Delete RO fee button */
  get deleteRoFeeButton() {
    return this.page.locator("//*[contains(@class,'estimate-body-right')]//*[contains(@class,'fa fa-trash')]");
  }

  /** Delete RO fee confirm */
  get deleteRoFeeConfirm() {
    return this.page.locator("//button[@id='dialog-btn-success'][contains(text(),'Delete')]");
  }

  /** RO add discount 30 percent */
  get roAddDiscount30Percent() {
    return this.page.locator("(//*[contains(@class,'estimate-total')]//*[@class='overlay-cotent display-block']//*[contains(text(),'30')])[1]");
  }

  /** RO order discount input */
  get roOrderDiscountInput() {
    return this.page.locator("//input[@id='order-discount-input']");
  }

  /** RO order discount amount */
  get roOrderDiscount() {
    return this.page.locator("//*[contains(text(),'Order Discount')]/../../div[2]");
  }

  // --- Cost Elements ---

  /** RO part cost */
  get roPartCost() {
    return this.page.locator("(//*[@class='profitability-amount']//*[contains(@class,'cost text')])[1]");
  }

  /** RO labor cost */
  get roLaborCost() {
    return this.page.locator("(//*[@class='profitability-amount']//*[contains(@class,'cost text')])[2]");
  }

  /** RO tire cost */
  get roTireCost() {
    return this.page.locator("(//*[@class='profitability-amount']//*[contains(@class,'cost text')])[3]");
  }

  // --- Labor Summary Elements ---

  /** Labor summary total hours */
  get laborSummaryTotalHours() {
    return this.page.locator("//*[@id='labor-summary-total-hours']");
  }

  /** Labor summary total hours value */
  get laborSummaryTotalHoursValue() {
    return this.page.locator("//*[@id='labor-summary-total-hours-value']");
  }

  /** Labor summary total hours estimated */
  get laborSummaryTotalHoursEstimated() {
    return this.page.locator("//*[@id='labor-summary-total-hrs-estimated']");
  }

  /** Labor summary total hours estimated value */
  get laborSummaryTotalHoursEstimatedValue() {
    return this.page.locator("//*[@id='labor-summary-total-hrs-estimated-value']");
  }

  /** Labor summary total hours worked */
  get laborSummaryTotalHoursWorked() {
    return this.page.locator("//*[@id='labor-summary-total-hrs-worked']");
  }

  /** Labor summary total hours worked value */
  get laborSummaryTotalHoursWorkedValue() {
    return this.page.locator("//*[@id='labor-summary-total-hrs-worked-value']");
  }

  /** Labor summary view details */
  get laborSummaryViewDetails() {
    return this.page.locator("//*[@id='labor-summary-view-details']");
  }

  // --- RO Header/Footer Elements ---

  /** RO header chevron up icon */
  get roHeaderChevronUpIcon() {
    return this.page.locator("//div[@class='estimate-header-left']//i[contains(@class,'chevron-up')]");
  }

  /** RO header chevron down icon */
  get roHeaderChevronDownIcon() {
    return this.page.locator("(//div[@class='estimate-header-left']//i[contains(@class,'chevron-down')])[2]");
  }

  /** RO header generic details */
  get roHeaderGenericDetails() {
    return this.page.locator("//div[contains(@class,'estimate-body-left')]/div[contains(@class,'ui-g-12 p-0 ng-star-inserted')]");
  }

  /** RO service chevron up icon */
  get roServiceChevronUpIcon() {
    return this.page.locator("//div[contains(@id,'serviceId')]//i[contains(@class,'chevron-up')]");
  }

  /** RO service chevron down icon */
  get roServiceChevronDownIcon() {
    return this.page.locator("//div[contains(@id,'serviceId')]//i[contains(@class,'chevron-down')]");
  }

  /** RO service body details */
  get roServiceBodyDetails() {
    return this.page.locator("//div[contains(@class,'service-card')]//div[contains(@class,'service-body')]");
  }

  /** RO service footer details */
  get roServiceFooterDetails() {
    return this.page.locator("//div[contains(@class,'service-card')]//div[contains(@class,'service-footer')]");
  }

  // --- Additional Elements ---

  /** Inactive vehicle VIN */
  get inactiveVehicleVIN() {
    return this.page.locator("//*[contains(@class,'in-active-list')]//span[contains(@class,'inactive-item-number')]/span[3]");
  }

  /** RO appointments list item */
  get roAppointmentsListItem() {
    return this.page.locator("//*[@class='estimate-appointments']//a[contains(@class,'appointment')]");
  }

  /** Side panel create estimate button */
  get sidePanelCreateEstimateButton() {
    return this.page.locator("(//*[contains(@class,'sidebar-container')]//button[contains(@id,'-btn-estimate-')])[1]");
  }
}

module.exports = { ScreenRO };

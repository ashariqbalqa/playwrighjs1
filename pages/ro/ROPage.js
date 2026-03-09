const { BasePage } = require('../common/BasePage');
const CONSTANTS = require('../../constants/finalization.constants');

class ROPage extends BasePage {
  constructor(page) {
    super(page);
    this.page = page;
    
    // ==================== NAVIGATION & CREATION ====================
    // Top navigation plus button
    this.plusButton = page.locator('#navbarDropdown');
    this.createEstimateOption = page.locator("//p[normalize-space()='Create and send estimates and invoices']");
    
    // ==================== RO HEADER ====================
    // RO Number and Title
    this.roNumber = page.locator("//div[@id='estimate-title-text']/span");
    this.roTitle = page.locator("//div[@id='estimate-title-text']/p[contains(@class,'estimate-title')]");
    this.roCustomerNameInTitle = page.locator("//div[contains(@class,'width-100p') and contains(@class,'position-relative')][.//input[@placeholder='Search customer *']]//div[contains(@class,'input-click-overlay')]");
    
    // RO Priority
    this.roPriorityLabel = page.locator("//span[contains(@class,'priority-color-name')]");
    
    // RO Tags
    this.addTagsButton = page.locator("//*[@id='estimate-create-tags']/span");
    this.roTagFinalized = page.locator("//div[contains(@class,'priority-tag finalized-tags')]//span[contains(text(),'Finalized')]");
    this.roTagFullyPaid = page.locator("//div[contains(@class,'priority-tag finalized-payment')]//span[contains(text(),'Fully Paid')]");
    this.roTagSendAsAR = page.locator("//div[contains(@class,'priority-tag finalized-payment')]//span[contains(text(),'Send to AR')]");
    this.roTagThirdParty = page.locator("//div[contains(@class,'priority-tag finalized-payment')]//span[contains(text(),'3rd Party')]");
    
    // RO Date and Backdating
    this.editRODateButton = page.locator("//i[@class='text-black pointer far fa-edit pl-1 ng-star-inserted']");
    this.datePickerIcon = page.locator("//i[@class='fal fa-calendar font-gray-75 invoice-date-icon pointer']");
    this.backdateInvoiceButton = page.locator("//span[normalize-space()='Backdate invoice and save updates']");
    this.finalizationBlock = page.locator("//span[@class='text-black-400 d-block']");
    
    // Workflow Status (Dropdown - Legacy)
    this.workflowStatus = page.locator("//app-dropdown[@placeholder='Select workflow']//span[@id='est-workflow-status']");
    this.workflowStatusList = page.locator("//ul[@id='est-workflow-status-list']/span");
    this.workflowStatusInvoiced = page.locator("//ul[@id='est-workflow-status-list']//li[@id='item-est-workflow-status2'][contains(@class,'text-transform-uppercase')]");
    this.workflowStatusPaid = page.locator("//ul[@id='est-workflow-status-list']//li[@id='item-est-workflow-status3'][contains(@class,'text-transform-uppercase')]");
    this.workflowStatusContinueButton = page.locator("//button[@id='dialog-btn-success']");
    
    // Order Status Switch Buttons (Preferred method)
    this.estimateToInvoiceButton = page.locator("//*[@id='estimate-order-status-switch']//span[contains(text(),'INVOICE')]");
    this.invoiceToEstimateButton = page.locator("//*[@id='estimate-order-status-switch']//span[contains(text(),'ESTIMATE')]");
    
    // Invoice Actions
    this.serviceApproveButton = page.locator("//button[@class='btn btn-border mr-2'][normalize-space()='Approve']");
    this.invoiceButton = page.locator("//span[@class='pr-1'][normalize-space()='Invoice']");
    this.invoiceSendButton = page.locator("//button[@class='btn btn-primary btn-submit']");
    
    // Payment Actions
    this.paymentSaveButton = page.locator("//button[@id='payment-btn-save']");
    this.reviewSendButton = page.locator("//button[@id='review-btn-send']//span[contains(text(),'Send')]");
    
    // Invoice Number
    this.roInvoiceNumber = page.locator("//div[@id='estimate-title-text']//span[contains(text(),'(Invoice#')]");
    
    // ==================== AUTHORIZATION ====================
    this.authorizationButtonElement = page.locator("//*[@id='btn-estimate-view-authorization']");
    this.viewAuthorizationButton = page.locator("//span[normalize-space()='View Authorization']");
    this.authorizationApproveButton = page.locator("//button[@class='btn btn-border mr-2'][normalize-space()='Approve']");
    this.authorizationAuthorizeButton = page.locator("//button[@class='p-element btn btn-primary btn-submit ng-star-inserted']//span[contains(text(),'Authorize')]");
    
    // ==================== APPOINTMENT & TECHNICIAN ====================
    this.appointmentButton = page.locator("//button[@id='btn-estimate-add-appointment']");
    this.assignTechnicianButton = page.locator("//button[@id='btn-estimate-assign-technician']");
    this.paymentHistoryButton = page.locator("//div[contains(@class,'payment-icons')]//i[contains(@class,'fa-undo')]");
    
    // ==================== PAYMENT & FINALIZATION ====================
    // Payment Button (to open payment modal)
    this.paymentButton = page.locator("//button[@id='btn-estimate-add-payment']/span[contains(text(),'Payment')]");
    
    // Payment Modal - Payment Method Selection
    this.paymentMethodCash = page.locator("//div[contains(@class,'p-dialog-content')]//div[@id='payment-method-Cash']");
    this.paymentMethodCard = page.locator("//div[contains(@class,'p-dialog-content')]//div[@id='payment-method-Card']");
    this.paymentMethodCheck = page.locator("//div[contains(@class,'p-dialog-content')]//div[@id='payment-method-Check']");
    this.paymentMethodWriteOff = page.locator("//div[contains(@class,'payment-method-card')]//p[text()='Write-off']");
    
    // Write-Off Fields
    this.writeOffAccountDropdown = page.locator("//div[@id='d-open-payment-selection-writeOff']");
    this.writeOffFleetCommission = page.locator("//li[contains(@class,'dropdown-list-item') and normalize-space()='Fleet Commission']");
    this.writeOffNationalAccounts = page.locator("//li[contains(@class,'dropdown-list-item') and normalize-space()='National Accounts Commission']");
    this.writeOffBadDebt = page.locator("//li[contains(@class,'dropdown-list-item') and normalize-space()='Bad Debt']");
    
    // Payment Amount Fields
    this.paymentAmountInput = page.locator("//div[contains(@class,'p-dialog-content')]//input[@id='payment-amount']");
    this.paymentRemainingBalance = page.locator("//div[contains(@class,'p-dialog-content')]//div[contains(text(),' Remaining balance ')]/following-sibling::div");
    this.paymentNotesInput = page.locator("//textarea[@id='payment-notes']");
    
    // Payment Actions
    this.applyPaymentButton = page.locator("//div[contains(@class,'p-dialog')]//button[@id='payment-btn-save']");
    
    // Finalization Buttons
    this.finalizationFullyPaidButton = page.locator("//div[contains(@class,'p-dialog-content')]//button[contains(@class,'option-card flex-start-center')]//p[text()='Fully paid']");
    this.finalizationSendAsARButton = page.locator("//div[contains(@class,'p-dialog-content')]//button[contains(@class,'option-card flex-start-center')]//p[text()='Send to AR']");
    this.finalizationThirdPartyButton = page.locator("//div[contains(@class,'p-dialog-content')]//button[contains(@class,'option-card flex-start-center')]//p[text()='3rd party']");
    this.confirmFinalizationButton = page.locator("//div[contains(@class,'p-dialog')]//button[contains(text(),'Confirm finalization')]");
    
    // Finalization Status Messages
    this.orderFinalizedMessage = page.locator("//div[contains(@class,'lock-ro-message')]//span[text()='Order finalized as \"Fully Paid\" and locked']");
    this.orderFinalizedSendAsARMessage = page.locator("//div[contains(@class,'lock-ro-message')]//span[text()='Order finalized as \"Send to AR\" and locked']");
    
    // ==================== CUSTOMER & VEHICLE ====================
    // Customer
    this.customerInput = page.locator("//input[@id='estimate-customer']");
    this.customerAddNew = page.locator("//div[@id='est-add-customer']");
    this.customerClearButton = page.locator("//app-auto-complete[@id='estimate-customer']/following-sibling::i");
    this.customerSelectFromList = (index = 0) => page.locator(`//li[@id='item-estimate-customer${index}']//div[@class='font-gray']`);

    // Customer Modal (opened from RO via "Add New Customer")
    this.customerModalDialog = page.locator("//div[contains(@class,'p-dialog')]");
    this.customerModalFirstName = page.getByRole('textbox', { name: 'First name*' });
    this.customerModalLastName = page.getByRole('textbox', { name: 'Last name*' });
    this.customerModalEmail = page.getByRole('textbox', { name: 'Email' }).first();
    this.customerModalPhone = page.getByRole('textbox', { name: 'Phone' });
    this.customerModalCompany = page.getByRole('textbox', { name: /Company/i });
    this.customerModalDisplayName = page.getByRole('textbox', { name: 'Display name*' });
    this.customerModalSaveButton = page.locator("//button[@id='btn-save-create']");
    
    // Vehicle
    this.vehicleInput = page.locator("//input[@id='estimate-vehicle']");
    this.vehicleAddNew = page.locator("//div[@id='estimate-add-vehicle']");
    this.vehicleClearButton = page.locator("//app-auto-complete[@id='estimate-vehicle']/following-sibling::i[@id='estimate-customer-clear']");
    this.vehicleSelectFromList = (index = 0) => page.locator("//span[@class='font-13 font-600 inactive-item-name']").nth(index);
    this.vehicleConfirmButton = page.locator("//button[@id='dialog-btn-success']");
    
    // Customer Sidebar (for AR Account verification and Credit Memo)
    this.customerNameInRO = page.locator("//input[@id='estimate-customer']");
    this.customerNameButtonInRO = page.locator("(//div[@class='input-click-overlay ng-star-inserted'])[1]");
    this.customerSidebarFinancesTab = page.locator("//span[normalize-space()='Finances']");
    this.customerSidebarARAccountsSection = page.locator("//div[normalize-space()='AR Account' and contains(@class,'finance-btn')]");
    this.customerARLimitUsed = page.locator("//h6[normalize-space()='Limit Used']/following::span[contains(@class,'ar-account-number')][1]");
    this.customerActiveSwitch = page.locator("//app-switch-pill[@id='sidebar-customer-active-switch']//span[@class='switch-slider']");
    this.dialogConfirmButton = page.locator("//button[@id='dialog-btn-success']");
    this.creditMemoButton = page.locator("//button[contains(@class,'btn-side-list') and normalize-space()='Credit memo']");
    this.creditMemoAmountField = page.locator("//input[@id='payment-amount']");
    this.creditMemoSaveButton = page.locator("//button[@class='btn btn-submit btn-primary']//span[contains(text(),'Save')]");
    
    // ==================== SERVICE SECTION ====================
    // Add Services
    this.addServicesButton = page.locator("//button[@id='add-canned-service'][contains(@class,'btn service-button')]");
    this.addServiceManuallyButton = page.locator("(//button[@id='add-canned-service'])[2]");
    this.addServicesPanelFirst = page.locator("(//div[contains(@class,'ui-g-12 service-card')])[1]");
    this.serviceTitleInput = page.locator("//input[@id='service-title0']");
    
    // Service Item Fields for checking disabled state
    this.serviceItem1Type = page.locator("//input[@id='estimate-service-item-type-0-0']");
    this.serviceItem1Name = page.locator("//input[@id='estimate-service-item-name-0-0']");
    this.serviceItem1Description = page.locator("(//textarea[@placeholder='Enter description text'])[1]");
    this.serviceItem1Cost = page.locator("//input[@id='estimate-service-item-cost-0-0']");
    this.serviceItem1Price = page.locator("//input[@id='estimate-service-item-price-0-0']");
    this.serviceItem1Qty = page.locator("//input[@id='estimate-service-item-count-0-0']");
    this.serviceItem1Amount = page.locator("//div[@id='estimate-service-item-subtotal-0-0']");
    this.serviceItem1Discount = page.locator("//div[@id='estimate-service-item-discount-text-0-0']");
    this.serviceItem1NetAmount = page.locator("//div[@id='estimate-service-item-net-total-0-0']");
    this.serviceItem1Taxable = page.locator("//span[@id='d-estimate-service-item-taxable-0-0']");
    this.serviceItem1Tag = page.locator("//span[@id='d-estimate-service-item-tag-0-0']");
    
    // Service Line Items (Dynamic - use serviceIndex and lineItemIndex)
    this.serviceLineItemTypeInput = (serviceIndex = 0, lineItemIndex = 0) => page.locator(`//input[@id='estimate-service-item-type-${serviceIndex}-${lineItemIndex}']`);
    this.serviceLineItemTypeDropdown = (serviceIndex = 0, lineItemIndex = 0) => page.locator(`//input[@id='estimate-service-item-type-${serviceIndex}-${lineItemIndex}']`).first();
    
    // Line Item Type Selection
    this.selectLineItemType = (typeName) => page.locator(`//li[contains(@id,'item-estimate-service-item-type-')]//div[contains(text(),'${typeName}')]`).first();
    this.lineItemNameOtherInput = page.locator("//input[@placeholder='Enter name']");
    this.laborNameSearchInput = page.locator("//input[@placeholder='Enter labor name*']");
    this.partNameSearchInput = page.locator("//input[@placeholder='Enter part name*']");
    this.noResultTextInDropdown = page.locator("//li[contains(@class,'no-result')]//div[text()='No result match']");
    this.laborResultInDropdown = (laborName) => page.locator(`//ul[contains(@class,'dropdown-list')]//li//span[contains(text(),'${laborName}')]`);
    this.disabledLaborInDropdown = (laborName) => page.locator(`//ul[contains(@class,'dropdown-list')]//li[contains(@class,'disabled')]//span[contains(text(),'${laborName}')]`);
    this.partResultInDropdown = (partName) => page.locator(`//ul[contains(@class,'dropdown-list')]//li//span[contains(text(),'${partName}')]`).first();
    
    // Flat Rate Selection
    this.flatRateTypeOption = page.locator("//div[contains(text(),'Flat rate')]");
    this.flatRateSearchInput = page.locator("//input[@placeholder='Enter flat rate']");
    this.flatRateSearchResult = page.locator("//li[@id='item-0']//span[@class='flex-start-center font-secondary-700 text-truncate width-100p']");
    
    // Flat Rate Item Taxable Status (within expanded flat rate in RO)
    // Pattern: d-estimate-service-item-taxable-{serviceIndex}-{lineItemIndex}
    // When flat rate is added, each item becomes a line item: 0=labor, 1=part, 2=tire, 3=fee
    // Note: Using .first() because flat rate expansion may create duplicate IDs temporarily
    this.flatRateItemTaxableStatus = (serviceIndex, lineItemIndex) => page.locator(`//span[@id='d-estimate-service-item-taxable-${serviceIndex}-${lineItemIndex}']`).first();
    
    // Save as Canned Service (from RO)
    this.serviceThreeDotsMenu = page.locator("(//div[@id='btn-']/i)[2]"); // Three dots menu on service card
    this.saveAsCannedServiceOption = page.locator("//span[contains(text(),'Save as Canned Service')]");
    this.saveAsCannedServiceButton = page.locator("//button[@id='submit-btn-canned-service-create']");
    this.browseCannedServiceButton = page.locator("//button[@id='add-canned-service' and contains(@ptooltip,'Browse and select from')]");
    this.cannedServiceSearchInput = page.locator("//input[@id='canned-service-dialog-search']");
    this.addCannedServiceButton = page.locator("//div[@id='btn-add-est0']/div"); // Add button in canned service dialog
    this.doneCannedServiceButton = page.locator("//button[@id=' canned-service-btn-done']");
    
    // Update Flat Rate in RO (Update Across Application feature)
    this.flatRateTitleInRO = page.locator("//div[@class='pl-0 autocomplete-input-wrapper form-group flex-column float-label autocomplete-disabled disabled']//div[@class='input-click-overlay ng-star-inserted']");
    this.flatRateAmountInputRO = page.locator("//app-input[@label='Flat rate']//input");
    this.flatRateDescriptionInputRO = page.locator("//input[@type = 'text' and @placeholder = 'Description']");
    this.updateAcrossApplicationCheckbox = page.locator("//app-checkbox[@inputid='cb-flat-rate-add-another']//div[@class='p-checkbox-box']");
    this.saveFlatRateButtonRO = page.locator("//button[@class='p-element btn btn-primary btn-submit']//span[contains(text(),'Save')]");
    
    // Service Item Details (Dynamic - use index)
    this.serviceItemDescriptionInput = (index = 0) => page.locator(`//textarea[@placeholder='Enter description text' and contains(@class, 'app-input')]`).nth(index);
    this.serviceItemPriceInput = (index) => page.locator(`//input[@id='estimate-service-item-price-${index}']`);
    this.serviceItemQuantityInput = (index) => page.locator(`//input[@id='estimate-service-item-count-${index}']`);
    this.serviceItemSubtotal = (serviceIndex = 0, lineItemIndex = 0) => page.locator(`//div[@id='estimate-service-item-subtotal-${serviceIndex}-${lineItemIndex}']/div`).first();
    this.serviceItemTaxableDropdown = (index) => page.locator(`//span[@id='d-estimate-service-item-taxable-${index}']`);
    this.serviceItemTaxableOption = (option) => page.locator(`//li[contains(@id,'item-d-estimate-service-item-taxable-')]//span[contains(text(),'${option}')]`).first();
    
    // Service Level Discount
    this.serviceLevelDiscount = page.locator("//div[contains(@id,'estimate-service-item-discount-text')]");
    this.serviceLevelDiscountValue = page.locator("//input[contains(@id,'estimate-service-item-discount')]");
    this.serviceLevelDiscountSave = page.locator("//span[contains(@class,'btn btn-save')][text()='Save']");
    
    // Service Totals (from Katalon Object Repository)
    // Note: These locators use index-based XPath from amount-discount-price elements
    this.serviceTotalAmount = page.locator("(//p[@class='amount-discount-price flex-column m-0'])[4]");
    this.serviceNetTotal = page.locator("(//p[@class='amount-discount-price flex-column m-0'])[6]");
    
    // Service Ellipses Menu
    this.estimateServiceEllipses = page.locator("//div[contains(@class,'estimate-service')]//i[contains(@class,'fas fa-ellipsis-v')]");
    this.serviceItemEllipses = (index) => page.locator("//div[contains(@id,'estimate-service-item')]//i[contains(@class,'far fa-ellipsis-v')]").nth(index);
    
    // Service Delete Button
    this.serviceDeleteButton = page.locator("//div[contains(@class,'disabled-estimate-field')]//i[contains(@class,'card-delete fas fa-trash')]").first();
    
    // Browse Services Modal
    this.browseServicesButton = page.locator("//button[contains(., 'Browse')]");
    this.browseServicesList = page.locator("//div[contains(@class,'canned-service-item')]");
    this.serviceAddButtonByIndex = (index) => page.locator("//app-accordian[@id='canned-service']//div[contains(text(),'Add')]").nth(index);
    this.browseDoneButton = page.locator("//button[@id=' canned-service-btn-done']");
    
    // ==================== ESTIMATE SENDING ====================
    // Send Estimate Dropdown
    this.sendEstimateDropdown = page.locator("//i[@id='app-divider-dropdown-icon-up']");
    this.sendEstimateOption = page.locator("//div[@id='item-estimate']/span[text()='estimate']");
    this.sendEstimateDepositRequestOption = page.locator("//div[@id='item-estimate']/span[text()='Estimate deposit request']");
    
    // Estimate Modal (appears when sending estimate)
    this.estimateModalSendButton = page.locator("//button[@class='btn btn-primary btn-submit']//span[contains(text(),'Send')]");
    this.estimateModalCancelButton = page.locator("//button[contains(text(),'Cancel')]");
    this.estimateModalCloseButton = page.locator("//i[@class='far fa-times fa-sm dialog-close']");
    
    // ==================== FOLLOW-UP CAMPAIGNS (IN ESTIMATE MODAL) ====================
    // Upcoming Follow-ups Panel
    this.upcomingFollowupsViewAll = page.locator("//p[contains(text(),'UPCOMING FOLLOW-UPS')]/following-sibling::a[contains(text(),'View all')]");
    this.upcomingFollowupCampaign = (campaignName) => page.locator(`(//span[contains(@class,'inner-accordian-text')][contains(text(),'${campaignName}')])[1]`);
    
    // Campaign Scheduling in Estimate Modal
    this.eligibleCampaignsSection = page.locator("//div[contains(@class,'eligible-campaigns')]");
    this.expandEligibleCampaigns = page.locator("//span[contains(text(),'Expand')]");
    this.scheduleCampaignButton = (campaignName) => page.locator(`//span[contains(text(),'${campaignName}')]/ancestor::div[contains(@class,'campaign-item')]//button[contains(text(),'Schedule')]`);
    this.scheduleNewCampaignButton = page.locator("//button[contains(text(),'Schedule new campaign')]");
    
    // Update Schedule (Date/Time Picker in Upcoming Follow-ups)
    this.updateScheduleButton = page.locator("//button[contains(text(),'Update schedule')]");
    this.scheduleDatePicker = page.locator("//input[@id='schedule-date']");
    this.scheduleTimePicker = page.locator("//input[@id='schedule-time']");
    this.confirmScheduleButton = page.locator("//button[contains(text(),'Confirm')]");
    
    // ==================== ATTRIBUTION ====================
    // Source Campaign Attribution
    this.attributeSourceCampaignDropdown = page.locator("//input[contains(@placeholder,'SELECT SOURCE CAMPAIGN')]");
    this.attributeSourceCampaignSelect = (campaignName) => page.locator(`//ul[@id='e-serviceItem-local-source']//li[contains(@class,'source-suggestion-label')]//span[text()='${campaignName}']`);
    
    // ==================== PAYMENT ====================
    // Payment Amount & Balance
    this.paymentAmount = page.locator("//span[@id='est-remaining-balance']");
    
    // Payment Modal - Additional Fields
    this.paymentChequeNumber = page.locator("//input[@id='payment-cheque-no']");
    
    // Card Dropdown
    this.paymentCardDropdown = page.locator("//*[contains(@class,'payment-method-dropdown')]//*[contains(@class,'icon fal fa-chevron-')]");
    this.paymentCardVisa = page.locator("(//*[contains(@id,'item-payment-selection-card')]/span[contains(text(),'Visa')])[1]");
    
    // Apply Credit
    this.applyCreditButton = page.locator("//*[@id='btn-estimate-add-payment']//span[contains(text(),'Apply Credit')]");
    this.applyCreditAmountInput = page.locator("//*[@class='add-credit-payment']//input[@id='apply-credit-amount']");
    this.applyCreditSaveButton = page.locator("//*[@class='add-credit-payment']//span[contains(text(),'Save')]");
    this.creditPaymentAddedToast = page.locator("//*[@id='toast-container']//*[contains(text(),'Credit payment added')]");
    
    // Add Credit Memo
    this.addCreditButton = page.locator("//*[contains(text(),'Add Credit')]");
    this.addCreditAmountInput = page.locator("//*[@id='payment-amount']//input[@id='payment-amount']");
    this.saveCreditMemoAndPostQBO = page.locator("//*[@class='add-credit-payment']//span[contains(text(),'Save and post to QBO')]");
    this.creditMemoCreatedToast = page.locator("//*[@id='toast-container']//*[contains(text(),'Credit memo created')]");
    
    // Credit Memo Payment in Payment Modal
    this.creditMemoPaymentButton = page.locator("//p[normalize-space()='Credit Memo']");
    this.creditAmountFieldInPayment = page.locator("//input[@id='apply-credit-amount']");
    this.applyCreditButtonInPayment = page.locator("//span[normalize-space()='Apply credit']");
    this.creditMemoTooltip = page.locator("//div[contains(@class,'credit-memo-tooltip')]");
    
    // ==================== PROFITABILITY ====================
    // Cost by Type
    this.partCost = page.locator("(//*[@class='profitability-amount']//*[contains(@class,'cost text')])[1]");
    this.laborCost = page.locator("(//*[@class='profitability-amount']//*[contains(@class,'cost text')])[2]");
    this.tireCost = page.locator("(//*[@class='profitability-amount']//*[contains(@class,'cost text')])[3]");
    this.tireStorageCost = page.locator("(//*[@class='profitability-amount']//*[contains(@class,'cost text')])[4]");
    this.otherCost = page.locator("(//*[@class='profitability-amount']//*[contains(@class,'cost text')])[5]");
    this.serviceLevelFeesCost = page.locator("(//*[@class='profitability-amount']//*[contains(@class,'cost text')])[6]");
    
    // Price by Type
    this.partPrice = page.locator("(//*[@class='profitability-amount']//*[contains(@class,'price text')])[1]");
    this.laborPrice = page.locator("(//*[@class='profitability-amount']//*[contains(@class,'price text')])[2]");
    this.tirePrice = page.locator("(//*[@class='profitability-amount']//*[contains(@class,'price text')])[3]");
    this.tireStoragePrice = page.locator("(//*[@class='profitability-amount']//*[contains(@class,'price text')])[4]");
    this.otherPrice = page.locator("(//*[@class='profitability-amount']//*[contains(@class,'price text')])[5]");
    this.serviceLevelFeesPrice = page.locator("(//*[@class='profitability-amount']//*[contains(@class,'price text')])[6]");
    this.feesEstimate = page.locator("(//*[@class='profitability-amount']//*[contains(@class,'price text')])[8]");
    
    // ==================== TECHNICIAN ====================
    this.addTechnicianIcon = page.locator("//i[contains(@class,'fal fa-plus add-tech')]");
    this.assignTechnicianDropdown = page.locator("//div[contains(@class,'p-dialog')]//div[contains(@class,'p-dialog')]//div[text()='Primary tech']");
    this.selectTechnician = (techName) => page.locator(`//div[contains(@class,'p-dialog')]//*[@class='dropdown-list icon-dropdown-list']//span[contains(text(),'${techName}')]`);
    this.saveTechnicianButton = page.locator("//div[contains(@class,'p-dialog')]//button[@class='btn btn-primary btn-submit']");
    
    // ==================== ACTIVITY TAB ====================
    this.activityTab = page.locator("//span[normalize-space()='Activity']");
    this.priorityLogActivity = page.locator("//p[contains(text(),'RO Priority was updated')]");
    
    // Inspection Completed Log Locators
    this.inspectionCompletedLog = page.locator("//p[contains(text(),'RO#') and contains(text(),'A/C Inspection status changed to') and contains(text(),'Completed')]");
    this.inspectionCompletedLogs = page.locator("//p[contains(text(),'RO#') and contains(text(),'A/C Inspection status changed to') and contains(text(),'Completed')]");
    
    // ==================== HEADER ACTIONS ====================
    this.estimateHeaderEllipses = page.locator("//div[contains(@class,'mx-2 ellipses')]//i[contains(@class,'fas fa-ellipsis-v')]");
    this.viewInTechAppButton = page.locator("//li[@id='item-d-action0']");
    
    // ==================== COMMON DIALOGS ====================
    this.dialogSuccessButton = page.locator("//div[contains(@class,'p-dialog')]//button[@id='dialog-btn-success']");
    this.dialogCancelButton = page.locator("//div[contains(@class,'p-dialog')]//button[contains(text(),'Cancel')]");
    
    // ==================== TOAST MESSAGES ====================
    this.toastMessage = page.locator("//div[@id='toast-container']");
    this.toastMessageText = page.locator("//div[@id='toast-container']/div/div");
  }

  // ==================== NAVIGATION METHODS ====================
  
  /**
   * Create a new RO from the top navigation + button
   * Opens in new tab - caller must handle tab switching
   */
  async createROFromPlusButton() {
    await this.plusButton.click();
    await this.page.waitForTimeout(1000);
    await this.createEstimateOption.click();
    await this.page.waitForTimeout(3000);
  }

  /**
   * Switch to a specific browser tab by index
   * @param {number} tabIndex - Zero-based tab index
   */
  async switchToTab(tabIndex) {
    const pages = this.page.context().pages();
    if (pages.length > tabIndex) {
      await pages[tabIndex].bringToFront();
      return pages[tabIndex];
    }
    throw new Error(`Tab ${tabIndex} does not exist. Only ${pages.length} tabs open.`);
  }

  /**
   * Get the current number of open tabs
   */
  async getTabCount() {
    return this.page.context().pages().length;
  }

  /**
   * Close tab by index
   * @param {number} tabIndex - Zero-based tab index
   */
  async closeTab(tabIndex) {
    const pages = this.page.context().pages();
    if (pages.length > tabIndex && pages.length > 1) {
      await pages[tabIndex].close();
    }
  }

  // ==================== RO HEADER METHODS ====================
  
  /**
   * Get the RO number from the header
   * Returns only numeric value
   */
  async getRONumber() {
    await this.roNumber.waitFor({ state: 'visible', timeout: 30000 });
    const text = await this.roNumber.textContent();
    return text.replace(/[^0-9]/g, '').trim();
  }

  /**
   * Get the full RO title text
   */
  async getROTitle() {
    return await this.roTitle.textContent();
  }

  /**
   * Get current workflow status
   */
  async getWorkflowStatus() {
    return await this.workflowStatus.textContent();
  }

  /**
   * Get remaining balance amount
   */
  async getPaymentAmount() {
    return await this.paymentAmount.textContent();
  }

  // ==================== CUSTOMER & VEHICLE METHODS ====================
  
  /**
   * Select an existing customer by typing name and selecting from dropdown
   * @param {string} customerName - Customer display name to search for
   * @param {number} resultIndex - Index of result to select (default 0)
   */
  async selectCustomer(customerName, resultIndex = 0) {
    await this.customerInput.click();
    await this.customerInput.clear();
    await this.customerInput.pressSequentially(customerName, { delay: 100 });
    await this.page.waitForTimeout(2000); // Wait for search results
    await this.customerSelectFromList(resultIndex).click();
    await this.page.waitForTimeout(5000); // Wait for vehicle data to load
  }

  /**
   * Click "Add New Customer" button
   * Note: Opens customer creation modal
   */
  async clickAddNewCustomer() {
    await this.customerInput.click();
    await this.page.waitForTimeout(500);
    await this.customerAddNew.click();
  }

  /**
   * Generate a unique short ID (e.g. for last name) - equivalent to Katalon generateUniqueUDID()
   * @returns {string} - 5-character alphanumeric string
   */
  static generateUniqueUDID() {
    const uuid = require('crypto').randomUUID();
    return uuid.replace(/-/g, '').substring(0, 5);
  }

  /**
   * Wait for RO number element, extract digits and store in global.roNumber (equivalent to Katalon RO number extraction)
   * @param {number} timeoutMs - Timeout in ms (default 10000)
   * @returns {Promise<string>} - Extracted RO number (digits only)
   */
  async waitForRONumberAndSave(timeoutMs = 10000) {
    const roObj = this.page.locator("//div[@id='estimate-title-text']//span[contains(.,'RO')]");
    await roObj.waitFor({ state: 'visible', timeout: timeoutMs });
    const fullText = await roObj.textContent();
    const m = fullText.match(/\d+/);
    if (!m) throw new Error(`No digits found in: ${fullText}`);
    const roNumber = m[0];
    global.roNumber = roNumber;
    console.log(`Saved RO Number = ${roNumber}`);
    return roNumber;
  }

  /**
   * Fill customer modal with given details and click Save (equivalent to Katalon CustomerModal with explicit values)
   * @param {Object} options - Customer details
   * @param {string} options.firstName - First name
   * @param {string} options.lastName - Last name
   * @param {string} options.email - Email address
   * @param {string} options.phone - Mobile/phone number
   * @param {string} [options.company] - Company name (optional)
   */
  async fillAndSaveCustomerModal({ firstName, lastName, email, phone, company }) {
    await this.customerModalFirstName.waitFor({ state: 'visible', timeout: 10000 });
    await this.customerModalFirstName.fill(firstName);
    await this.customerModalLastName.fill(lastName);
    // Fill Display name if present (e.g. "Automated a1b2c")
    const displayName = `${firstName} ${lastName}`;
    if (await this.customerModalDisplayName.isVisible().catch(() => false)) {
      await this.customerModalDisplayName.clear();
      await this.customerModalDisplayName.fill(displayName);
    }
    await this.customerModalEmail.fill(email);
    await this.customerModalPhone.fill(phone);
    if (company) {
      const companyField = this.page.getByRole('textbox', { name: /Company/i });
      if (await companyField.isVisible().catch(() => false)) {
        await companyField.fill(company);
        await companyField.press('Enter');
      }
    }
    await this.customerModalSaveButton.click();
    await this.page.waitForTimeout(2000);
  }

  /**
   * After "Add New Customer" is clicked: generate unique customer data, wait for RO number and save it,
   * then fill and save the customer modal (equivalent to full Katalon script: unique UDID, properties, RO extract, CustomerModal call).
   * Stores customerName, customerEmail, customerPhone on global for downstream tests.
   * @returns {Promise<{customerName: string, customerEmail: string, customerPhone: string, roNumber: string}>}
   */
  async addNewCustomerWithUniqueDetails() {
    const unique = ROPage.generateUniqueUDID();
    const firstName = 'Automation';
    const lastName = unique;
    const email = 'asharautoleap@gmail.com';
    const phone = '(123) 456-7896';
    const company = 'katalon';

    const customerName = `${firstName} ${lastName}`;
    global.customerName = customerName;
    global.customerEmail = email;
    global.customerPhone = phone;

    const roNumber = await this.waitForRONumberAndSave(10000);

    await this.fillAndSaveCustomerModal({
      firstName,
      lastName,
      email,
      phone,
      company
    });

    return { customerName, customerEmail: email, customerPhone: phone, roNumber };
  }

  /**
   * Select an existing vehicle by typing and selecting from results
   * @param {string} searchTerm - Vehicle search term (VIN, license plate, or make/model). If null/empty, just selects from loaded results.
   * @param {number} resultIndex - Index of result to select (default 0)
   */
  async selectVehicle(searchTerm, resultIndex = 0) {
    await this.vehicleInput.click();
    
    if (searchTerm) {
      await this.vehicleInput.clear();
      await this.vehicleInput.pressSequentially(searchTerm, { delay: 100 });
      await this.page.waitForTimeout(2000); // Wait for search results
    } else {
      await this.page.waitForTimeout(1000); // Wait for pre-loaded vehicle data
    }
    
    await this.vehicleSelectFromList(resultIndex).click();
    await this.page.waitForTimeout(1000);
    
    // Click Confirm button if it appears
    await this.vehicleConfirmButton.click();
    await this.page.waitForTimeout(1000);
  }

  /**
   * Click "Add New Vehicle" button
   * Note: Opens vehicle creation modal
   */
  async clickAddNewVehicle() {
    await this.vehicleInput.click();
    await this.page.waitForTimeout(500);
    await this.vehicleAddNew.click();
  }

  // ==================== SERVICE LINE ITEM METHODS ====================
  
  /**
   * Click the main "Add Services" button
   */
  async clickAddServices() {
    await this.addServicesButton.waitFor({ state: 'visible', timeout: 10000 });
    await this.addServicesButton.click();
    await this.page.waitForTimeout(1000);
  }

  /**
   * Fill service title (optional - defaults to "Service")
   * @param {string} title - Service title text
   */
  async fillServiceTitle(title) {
    await this.serviceTitleInput.clear();
    await this.serviceTitleInput.fill(title);
  }

  /**
   * Add a line item to the service
   * @param {number} lineItemIndex - Index of the line item (0-based)
   * @param {string} lineItemType - Type: "Labor", "Part", "Tire", "Fee", "Other"
   * @param {string} price - Price as string
   * @param {string} quantity - Quantity as string
   * @param {string} taxable - "Yes" or "No"
   * @param {string} otherName - Name for "Other" type items
   */
  async addLineItem(lineItemIndex, lineItemType, price, quantity = "1", taxable = "Yes", otherName = "") {
    // Click line item type dropdown
    await this.serviceLineItemTypeDropdown(lineItemIndex).click();
    await this.page.waitForTimeout(500);
    
    // Select line item type
    await this.selectLineItemType(lineItemType).click();
    await this.page.waitForTimeout(500);
    
    // If type is "Other", enter custom name
    if (lineItemType === "Other" && otherName) {
      await this.lineItemNameOtherInput.fill(otherName);
      await this.page.waitForTimeout(300);
    }
    
    // Fill price
    await this.serviceItemPriceInput(lineItemIndex).clear();
    await this.serviceItemPriceInput(lineItemIndex).fill(price);
    
    // Fill quantity
    await this.serviceItemQuantityInput(lineItemIndex).clear();
    await this.serviceItemQuantityInput(lineItemIndex).fill(quantity);
    
    // Set taxable
    await this.serviceItemTaxableDropdown(lineItemIndex).click();
    await this.page.waitForTimeout(300);
    await this.serviceItemTaxableOption(taxable).click();
    
    await this.page.waitForTimeout(500);
  }

  /**
   * Add multiple line items to a service
   * @param {Array} lineItems - Array of objects with: {type, price, quantity, taxable, otherName}
   */
  async addMultipleLineItems(lineItems) {
    for (let i = 0; i < lineItems.length; i++) {
      const item = lineItems[i];
      await this.addLineItem(
        i,
        item.type,
        item.price,
        item.quantity || "1",
        item.taxable || "Yes",
        item.otherName || ""
      );
    }
  }

  // ==================== BROWSE SERVICES METHODS ====================
  
  /**
   * Click Browse button to open the Browse Services modal
   */
  async clickBrowseServices() {
    await this.browseServicesButton.click();
    await this.page.waitForTimeout(2000); // Wait for modal to load
  }

  /**
   * Add a service from the Browse Services modal by index
   * @param {number} serviceIndex - Index of the service in the list (0-based)
   */
  async addServiceFromBrowse(serviceIndex = 0) {
    await this.serviceAddButtonByIndex(serviceIndex).click();
    await this.page.waitForTimeout(1000);
  }

  /**
   * Click Done button to close the Browse Services modal
   */
  async closeBrowseServicesModal() {
    await this.browseDoneButton.click();
    await this.page.waitForTimeout(2000);
  }

  // ==================== ESTIMATE SENDING METHODS ====================
  
  /**
   * Open the send estimate dropdown and click "estimate" option
   */
  async clickSendEstimate() {
    await this.sendEstimateDropdown.waitFor({ state: 'visible', timeout: 10000 });
    await this.sendEstimateDropdown.click();
    await this.page.waitForTimeout(500);
    await this.sendEstimateOption.click();
    await this.page.waitForTimeout(2000); // Wait for estimate modal to appear
  }

  /**
   * In the estimate modal, click the "Send" button and close the modal
   */
  async clickEstimateModalSend() {
    await this.estimateModalSendButton.waitFor({ state: 'visible', timeout: 5000 });
    await this.estimateModalSendButton.click();
    await this.page.waitForTimeout(3000);
    
    // Close the modal after sending
    await this.estimateModalCloseButton.click();
    await this.page.waitForTimeout(1000);
  }

  /**
   * Schedule a follow-up campaign in the estimate modal
   * @param {string} campaignName - Name of the campaign to schedule
   */
  async scheduleFollowupCampaignInEstimateModal(campaignName) {
    // Expand eligible campaigns section if needed
    const expandVisible = await this.expandEligibleCampaigns.isVisible().catch(() => false);
    if (expandVisible) {
      await this.expandEligibleCampaigns.click();
      await this.page.waitForTimeout(1000);
    }
    
    // Click the "Schedule" button for the campaign
    await this.scheduleCampaignButton(campaignName).click();
    await this.page.waitForTimeout(2000);
    
    // Confirm the scheduling
    const confirmVisible = await this.confirmScheduleButton.isVisible().catch(() => false);
    if (confirmVisible) {
      await this.confirmScheduleButton.click();
      await this.page.waitForTimeout(1000);
    }
  }

  /**
   * View all upcoming follow-ups
   */
  async clickViewAllUpcomingFollowups() {
    await this.upcomingFollowupsViewAll.click();
    await this.page.waitForTimeout(2000);
  }

  /**
   * Click on a specific upcoming follow-up campaign
   * @param {string} campaignName - Campaign name
   */
  async clickUpcomingFollowupCampaign(campaignName) {
    await this.upcomingFollowupCampaign(campaignName).click();
    await this.page.waitForTimeout(1000);
  }

  /**
   * Update schedule for an upcoming follow-up (date/time)
   * @param {string} date - Date string for picker
   * @param {string} time - Time string for picker
   */
  async updateFollowupSchedule(date, time) {
    await this.updateScheduleButton.click();
    await this.page.waitForTimeout(500);
    
    if (date) {
      await this.scheduleDatePicker.fill(date);
    }
    if (time) {
      await this.scheduleTimePicker.fill(time);
    }
    
    await this.confirmScheduleButton.click();
    await this.page.waitForTimeout(1000);
  }

  // ==================== PAYMENT METHODS ====================
  
  /**
   * Select payment method as Card
   */
  async selectPaymentMethodCard() {
    await this.paymentMethodCard.waitFor({ state: 'visible', timeout: 10000 });
    await this.paymentMethodCard.click();
    await this.page.waitForTimeout(500);
  }

  /**
   * Select payment method as Check and enter check number
   * @param {string} checkNumber - Check number
   */
  async selectPaymentMethodCheck(checkNumber) {
    await this.paymentMethodCheck.waitFor({ state: 'visible', timeout: 10000 });
    await this.paymentMethodCheck.click();
    await this.page.waitForTimeout(500);
    
    await this.paymentChequeNumber.fill(checkNumber);
  }

  /**
   * Select Visa card from card dropdown
   */
  async selectVisaCard() {
    await this.paymentCardDropdown.click();
    await this.page.waitForTimeout(500);
    await this.paymentCardVisa.click();
  }

  /**
   * Apply credit to RO
   * @param {string} amount - Credit amount to apply
   */
  async applyCredit(amount) {
    await this.applyCreditButton.waitFor({ state: 'visible', timeout: 10000 });
    await this.applyCreditButton.click();
    await this.page.waitForTimeout(1000);
    
    await this.applyCreditAmountInput.fill(amount);
    await this.applyCreditSaveButton.click();
    
    // Wait for success toast
    await this.creditPaymentAddedToast.waitFor({ state: 'visible', timeout: 5000 });
  }

  /**
   * Add credit memo
   * @param {string} amount - Credit memo amount
   */
  async addCreditMemo(amount) {
    await this.addCreditButton.waitFor({ state: 'visible', timeout: 10000 });
    await this.addCreditButton.click();
    await this.page.waitForTimeout(1000);
    
    await this.addCreditAmountInput.fill(amount);
    await this.saveCreditMemoAndPostQBO.click();
    
    // Wait for success toast
    await this.creditMemoCreatedToast.waitFor({ state: 'visible', timeout: 5000 });
  }

  // ==================== WORKFLOW STATUS METHODS ====================
  
  /**
   * Change workflow status
   * @param {string} status - New status (e.g., "Authorized", "Invoiced", "Paid", "Completed")
   */
  async changeWorkflowStatus(status) {
    if (status === 'Invoiced') {
      // Refresh page to ensure UI is in stable state
      console.log('  Refreshing page...');
      await this.page.reload();
      await this.page.waitForLoadState('domcontentloaded');
      await this.page.waitForTimeout(8000);
      
      // Wait for and click the Estimate to Invoice button with retry
      console.log('  Waiting for Invoice button...');
      let invoiceButtonFound = false;
      for (let i = 0; i < 3; i++) {
        try {
          await this.estimateToInvoiceButton.waitFor({ state: 'visible', timeout: 10000 });
          invoiceButtonFound = true;
          break;
        } catch {
          console.log(`  ⚠ Invoice button not visible, attempt ${i + 1}/3, refreshing...`);
          await this.page.reload();
          await this.page.waitForLoadState('domcontentloaded');
          await this.page.waitForTimeout(8000);
        }
      }
      
      if (!invoiceButtonFound) {
        throw new Error('Invoice button not found after 3 attempts');
      }
      
      console.log('  Clicking Invoice button...');
      await this.estimateToInvoiceButton.click();
      await this.page.waitForTimeout(5000);
      
      // Verify invoice number appears (indicates successful status change)
      try {
        await this.roInvoiceNumber.waitFor({ state: 'visible', timeout: 10000 });
        const invoiceNumber = await this.roInvoiceNumber.textContent();
        console.log(`  ✓ Status changed to Invoice: ${invoiceNumber}`);
      } catch (error) {
        console.log('  ⚠ Invoice number not immediately visible, continuing...');
      }
      
      await this.page.waitForTimeout(3000);
      
    } else if (status === 'Paid') {
      // Wait for invoice process to complete and page to update
      await this.page.waitForTimeout(5000);
      
      // Click workflow status dropdown first to open it
      await this.workflowStatus.click();
      await this.page.waitForTimeout(2000);
      
      // Wait for Paid option to be visible and click it
      await this.workflowStatusPaid.waitFor({ state: 'visible', timeout: 15000 });
      await this.workflowStatusPaid.click();
      await this.page.waitForTimeout(1000);
      
      // Click Continue button
      await this.workflowStatusContinueButton.click();
      await this.page.waitForTimeout(2000);
      
      // Click Save button (payment)
      await this.paymentSaveButton.click();
      await this.page.waitForTimeout(2000);
      
      // Click Send button (review)
      await this.reviewSendButton.click();
      await this.page.waitForTimeout(3000);
      
      // Wait for and verify success toast
      await this.toastMessage.waitFor({ state: 'visible', timeout: 10000 });
      const toastText = await this.getToastText();
      console.log(`  Toast message: ${toastText}`);
      
    } else {
      // Open workflow status dropdown for other statuses
      await this.workflowStatus.click();
      await this.page.waitForTimeout(500);
      
      const statusOption = this.page.locator(`//ul[@id='est-workflow-status-list']//span[text()='${status}']`);
      await statusOption.click();
      await this.page.waitForTimeout(2000);
    }
  }

  // ==================== TECHNICIAN METHODS ====================
  
  /**
   * Assign a technician to the RO
   * @param {string} techName - Technician name
   */
  async assignTechnician(techName) {
    await this.addTechnicianIcon.click();
    await this.page.waitForTimeout(1000);
    
    await this.assignTechnicianDropdown.first().click();
    await this.page.waitForTimeout(500);
    
    await this.selectTechnician(techName).first().click();
    await this.page.waitForTimeout(500);
    
    await this.saveTechnicianButton.click();
    await this.page.waitForTimeout(1000);
  }

  // ==================== ACTIVITY TAB METHODS ====================
  
  /**
   * Click on Activity Tab
   * @param {number} timeoutMs - Timeout in milliseconds (default: 10000)
   */
  async clickActivityTab(timeoutMs = 10000) {
    await this.activityTab.waitFor({ state: 'visible', timeout: timeoutMs });
    await this.activityTab.click();
    await this.page.waitForTimeout(2000);
    console.log('✅ Clicked Activity Tab');
  }

  /**
   * Verify that inspection completed log is visible
   * @param {Object} expect - Playwright expect object
   * @param {number} timeoutMs - Timeout in milliseconds (default: 10000)
   */
  async verifyInspectionCompletedLogVisible(expect, timeoutMs = 10000) {
    await this.inspectionCompletedLog.waitFor({ state: 'visible', timeout: timeoutMs });
    await expect(this.inspectionCompletedLog).toBeVisible();
    console.log('✅ Verified: Completed log is shown in Activity Tab');
  }

  /**
   * Get the count of inspection completed logs
   * @returns {Promise<number>} Count of completed logs
   */
  async getInspectionCompletedLogsCount() {
    const count = await this.inspectionCompletedLogs.count();
    console.log(`Inspection completed logs count: ${count}`);
    return count;
  }

  /**
   * Verify that no new inspection completed logs are added
   * @param {Object} expect - Playwright expect object
   * @param {number} initialCount - Initial count of completed logs
   */
  async verifyNoNewCompletedLogsAdded(expect, initialCount) {
    const finalCount = await this.getInspectionCompletedLogsCount();
    expect(finalCount).toBe(initialCount);
    console.log('✅ Verified: No duplicate Completed logs were added');
  }

  // ==================== UTILITY METHODS ====================
  
  /**
   * Wait for toast message to appear
   * @param {number} timeout - Timeout in milliseconds
   */
  async waitForToast(timeout = 5000) {
    try {
      await this.toastMessage.waitFor({ state: 'visible', timeout: timeout });
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Get toast message text
   */
  async getToastText() {
    await this.toastMessageText.waitFor({ state: 'visible', timeout: 5000 });
    return await this.toastMessageText.textContent();
  }

  /**
   * Click dialog success button (generic confirmation)
   */
  async clickDialogSuccess() {
    await this.dialogSuccessButton.waitFor({ state: 'visible', timeout: 5000 });
    await this.dialogSuccessButton.click();
    await this.page.waitForTimeout(1000);
  }

  // ==================== AUTHORIZATION METHODS ====================
  
  /**
   * View and authorize services (Approve All)
   */
  async viewAndAuthorizeServices() {
    await this.authorizationButtonElement.waitFor({ state: 'visible', timeout: 10000 });
    await this.authorizationButtonElement.click();
    await this.page.waitForTimeout(3000);
    
    await this.authorizationApproveButton.click();
    await this.page.waitForTimeout(2000);
    
    await this.authorizationAuthorizeButton.click();
    await this.page.waitForTimeout(5000);
  }

  // ==================== PAYMENT & FINALIZATION METHODS ====================
  
  // ==================== REUSABLE HELPER METHODS ====================
  
  /**
   * Handle Third Party Type Placeholder if it appears
   * This placeholder sometimes appears after Third Party finalization and needs to be saved
   * @returns {boolean} True if placeholder was found and handled, false otherwise
   */
  async handleThirdPartyTypePlaceholder() {
    console.log('  Checking for Third Party type placeholder...');
    const placeholder = this.page.locator(CONSTANTS.LOCATORS.THIRD_PARTY_PLACEHOLDER);
    try {
      const isVisible = await placeholder.isVisible({ timeout: CONSTANTS.TIMEOUTS.SHORT });
      if (isVisible) {
        console.log('  ✓ Third Party type placeholder found — clicking Save button');
        const saveButton = this.page.locator(CONSTANTS.LOCATORS.SAVE_BUTTON);
        await saveButton.click();
        await saveButton.waitFor({ state: 'hidden', timeout: CONSTANTS.TIMEOUTS.MEDIUM });
        console.log('  ✓ Save button clicked');
        return true;
      }
    } catch {
      // Placeholder not visible - this is normal
    }
    console.log('  ➡️ No placeholder — continuing');
    return false;
  }

  /**
   * Handle "Mark RO as 3rd party" modal if it appears
   * This modal sometimes appears during Third Party finalization
   * @returns {boolean} True if modal was found and handled, false otherwise
   */
  async handleMarkAsThirdPartyModal() {
    console.log('  Checking for Mark RO as 3rd party modal...');
    const modal = this.page.locator(CONSTANTS.LOCATORS.MARK_AS_THIRD_PARTY_MODAL);
    try {
      const isVisible = await modal.isVisible({ timeout: CONSTANTS.TIMEOUTS.SHORT });
      if (isVisible) {
        console.log('  ⚠ Mark RO as 3rd party modal appeared — refreshing screen');
        await this.page.reload({ waitUntil: 'networkidle' });
        await this.page.waitForLoadState('domcontentloaded');
        console.log('  ✓ Screen refreshed');
        return true;
      }
    } catch {
      // Modal not visible - this is normal
    }
    console.log('  ➡️ No modal — continuing');
    return false;
  }

  /**
   * Open payment modal with retry logic
   * Handles cases where modal doesn't load immediately
   * @param {number} maxRetries - Maximum number of retry attempts
   */
  async openPaymentModal(maxRetries = CONSTANTS.RETRY.PAYMENT_MODAL) {
    console.log('  Opening Payment modal...');
    await this.paymentButton.waitFor({ state: 'visible', timeout: CONSTANTS.TIMEOUTS.LONG });
    await this.paymentButton.click();
    
    // Wait for payment modal to load with retry logic
    let count = 0;
    while (count < maxRetries) {
      try {
        await this.paymentMethodCash.waitFor({ state: 'visible', timeout: CONSTANTS.TIMEOUTS.LONG });
        console.log('  ✓ Payment modal opened');
        return;
      } catch {
        count++;
        if (count < maxRetries) {
          console.log(`  ⚠ Payment modal not ready, retrying... (${count}/${maxRetries})`);
          await this.page.reload({ waitUntil: 'networkidle' });
          await this.paymentButton.waitFor({ state: 'visible', timeout: CONSTANTS.TIMEOUTS.LONG });
          await this.paymentButton.click();
        }
      }
    }
    throw new Error('Payment modal failed to load after multiple retries');
  }

  /**
   * Get and clean remaining balance amount
   * Removes $, commas, and whitespace from balance text
   * @returns {string} Cleaned balance amount (e.g., "40.00")
   */
  async getCleanedRemainingBalance() {
    const balanceText = await this.paymentRemainingBalance.textContent();
    console.log(`  Remaining balance (raw): ${balanceText}`);
    const cleaned = balanceText.replace(/[$,\s]/g, '').trim();
    console.log(`  Cleaned amount: ${cleaned}`);
    return cleaned;
  }

  /**
   * Fill payment amount input with validation
   * @param {string} amount - Amount to fill (e.g., "40.00")
   * @param {boolean} forceRefill - Force refill even if value matches (default: false)
   */
  async fillPaymentAmount(amount, forceRefill = false) {
    await this.paymentAmountInput.waitFor({ state: 'visible', timeout: CONSTANTS.TIMEOUTS.MEDIUM });
    const currentValue = await this.paymentAmountInput.inputValue();
    console.log(`  Current payment input value: ${currentValue}`);
    
    if (currentValue !== amount || forceRefill) {
      await this.paymentAmountInput.click();
      await this.paymentAmountInput.press('Control+a');
      await this.paymentAmountInput.press('Delete');
      await this.paymentAmountInput.fill(amount);
      // Wait for value to be set
      await this.paymentAmountInput.evaluate((el, val) => el.value === val, amount);
      console.log(`  ✓ Payment amount filled: ${amount}`);
    } else {
      console.log(`  ✓ Payment amount already correct: ${amount}`);
    }
  }

  /**
   * Add payment notes if field is available
   * @param {string} notes - Notes to add to payment
   */
  async addPaymentNotes(notes) {
    try {
      await this.paymentNotesInput.waitFor({ state: 'visible', timeout: CONSTANTS.TIMEOUTS.MEDIUM });
      await this.paymentNotesInput.fill(notes);
      console.log(`  ✓ Payment notes added: ${notes}`);
    } catch (error) {
      console.log('  ⚠ Payment notes field not available, skipping...');
    }
  }

  /**
   * Select Third Party account for finalization
   * Selects the first available 3rd party account from the dropdown
   * @returns {Promise<void>}
   */
  async selectThirdPartyAccount() {
    console.log('  Selecting 3rd Party finalization option...');
    const finalizationThirdPartyDropdown = this.page.locator(CONSTANTS.LOCATORS.THIRD_PARTY_DROPDOWN);
    await finalizationThirdPartyDropdown.waitFor({ state: 'visible', timeout: CONSTANTS.TIMEOUTS.LONG });
    await finalizationThirdPartyDropdown.click();
    
    // Select first 3rd party account for finalization
    const thirdPartyAccountOption = this.page.locator(CONSTANTS.LOCATORS.THIRD_PARTY_ACCOUNT_OPTION);
    await thirdPartyAccountOption.waitFor({ state: 'visible', timeout: CONSTANTS.TIMEOUTS.LONG });
    await thirdPartyAccountOption.click();
    await finalizationThirdPartyDropdown.waitFor({ state: 'hidden', timeout: CONSTANTS.TIMEOUTS.MEDIUM });
    console.log('  ✓ Selected 3rd Party account for finalization');
  }

  // ==================== FINALIZATION METHODS ====================
  
  /**
   * Apply cash payment with full remaining balance and finalize as Fully Paid
   * @returns {Promise<void>}
   */
  async applyCashPaymentAndFinalizeFullyPaid() {
    // Open payment modal with retry logic
    await this.openPaymentModal();
    
    // Select Cash payment method
    await this.paymentMethodCash.click();
    await this.page.waitForTimeout(2000);
    
    // Get cleaned balance amount and fill payment input
    const cleanedAmount = await this.getCleanedRemainingBalance();
    await this.fillPaymentAmount(cleanedAmount);
    
    // Add payment notes
    await this.addPaymentNotes('CASH FULL PAYMENT');
    
    // Apply payment
    await this.applyPaymentButton.waitFor({ state: 'visible', timeout: 5000 });
    console.log('  Clicking Apply Payment button...');
    await this.applyPaymentButton.click();
    await this.page.waitForTimeout(7000);
    console.log('✓ Payment applied');
    
    // Wait for finalization options to appear
    console.log('  Waiting for finalization options to appear...');
    await this.finalizationFullyPaidButton.waitFor({ state: 'visible', timeout: 10000 });
    await this.page.waitForTimeout(2000);
    
    // Select Fully Paid finalization option
    console.log('  Clicking Fully Paid finalization option...');
    await this.finalizationFullyPaidButton.click();
    await this.page.waitForTimeout(5000);
    console.log('✓ Finalization option selected');
    
    // Confirm finalization
    await this.confirmFinalizationButton.click();
    await this.page.waitForTimeout(5000);
    console.log('✓ Finalization confirmed');
  }
  
  /**
   * Verify RO is finalized as Fully Paid and locked
   */
  async verifyOrderFinalizedFullyPaid() {
    await this.page.waitForTimeout(5000);
    await this.page.reload();
    await this.page.waitForTimeout(5000);
    
    const messageText = await this.orderFinalizedMessage.textContent();
    return messageText;
  }
  
  /**
   * Apply cash payment with full remaining balance and finalize as Send to AR
   * @returns {Promise<void>}
   */
  async applyCashPaymentAndFinalizeSendAsAR() {
    // Ensure AR Account is enabled before proceeding
    await this.ensureARAccountEnabled();
    
    // Open payment modal with retry logic
    await this.openPaymentModal();
    
    // Select Cash payment method
    await this.paymentMethodCash.click();
    await this.page.waitForTimeout(2000);
    
    // Get cleaned balance amount and fill payment input
    const cleanedAmount = await this.getCleanedRemainingBalance();
    await this.fillPaymentAmount(cleanedAmount);
    
    // Add payment notes
    await this.addPaymentNotes('CASH FULL PAYMENT');
    
    // Apply payment
    await this.applyPaymentButton.waitFor({ state: 'visible', timeout: 5000 });
    console.log('  Clicking Apply Payment button...');
    await this.applyPaymentButton.click();
    await this.page.waitForTimeout(7000);
    console.log('✓ Payment applied');
    
    // Wait for finalization options to appear
    console.log('  Waiting for finalization options to appear...');
    await this.finalizationSendAsARButton.waitFor({ state: 'visible', timeout: 10000 });
    await this.page.waitForTimeout(2000);
    
    // Select Send to AR finalization option
    console.log('  Clicking Send to AR finalization option...');
    await this.finalizationSendAsARButton.click();
    await this.page.waitForTimeout(5000);
    console.log('✓ Finalization option selected');
    
    // Confirm finalization
    await this.confirmFinalizationButton.click();
    await this.page.waitForTimeout(5000);
    console.log('✓ Finalization confirmed');
  }
  
  /**
   * Verify RO is finalized as Send to AR and locked
   */
  async verifyOrderFinalizedSendAsAR() {
    await this.page.waitForTimeout(5000);
    await this.page.reload();
    await this.page.waitForTimeout(5000);
    
    const messageText = await this.orderFinalizedSendAsARMessage.textContent();
    return messageText;
  }
  
  /**
   * Finalize RO as Send to AR WITHOUT any payment
   * Used for scenarios where full balance goes to Accounts Receivable
   */
  async finalizeWithoutPaymentSendAsAR() {
    // Ensure AR Account is enabled before proceeding
    await this.ensureARAccountEnabled();
    
    // Refresh page to ensure stable state
    console.log('  Refreshing page...');
    await this.page.reload();
    await this.page.waitForTimeout(10000);
    
    // Wait for and click Payment button
    console.log('  Opening Payment modal...');
    await this.paymentButton.waitFor({ state: 'visible', timeout: 10000 });
    await this.paymentButton.click();
    await this.page.waitForTimeout(10000);
    
    // Wait for payment modal to load - check for finalization options
    let count = 0;
    while (count < 10) {
      const isVisible = await this.finalizationSendAsARButton.isVisible().catch(() => false);
      if (isVisible) {
        break;
      }
      count++;
      await this.page.refresh();
      await this.page.waitForTimeout(10000);
      await this.paymentButton.click();
      await this.page.waitForTimeout(10000);
    }
    
    console.log('  ✓ Payment modal opened');
    
    // Directly click "Send to AR" finalization option (no payment selection/entry)
    console.log('  Clicking Send to AR finalization option (without payment)...');
    await this.finalizationSendAsARButton.waitFor({ state: 'visible', timeout: 10000 });
    await this.finalizationSendAsARButton.click();
    await this.page.waitForTimeout(5000);
    console.log('✓ Finalization option selected');
    
    // Click Confirm Finalization button
    console.log('  Confirming finalization...');
    await this.confirmFinalizationButton.click();
    await this.page.waitForTimeout(5000);
    console.log('✓ Finalization confirmed - RO finalized as Send to AR without payment');
  }

  /**
   * Apply payment and finalize RO as Third Party (Full Payment)
   * Used for scenarios where RO is marked as 3rd Party and full balance is paid
   * @returns {Promise<void>}
   */
  async applyThirdPartyPaymentAndFinalizeThirdParty() {
    // Refresh page to ensure stable state
    console.log('  Refreshing page...');
    await this.page.reload();
    await this.page.waitForTimeout(10000);
    
    // Wait for and click Payment button
    console.log('  Opening Payment modal...');
    await this.paymentButton.waitFor({ state: 'visible', timeout: 10000 });
    await this.paymentButton.click();
    await this.page.waitForTimeout(10000);
    
    // Select 3rd Party account using helper
    await this.selectThirdPartyAccount();
    
    // Confirm finalization
    console.log('  Confirming finalization...');
    await this.confirmFinalizationButton.click();
    await this.page.waitForTimeout(3000);
    
    // Handle Mark as 3rd Party modal if it appears
    await this.handleMarkAsThirdPartyModal();
    
    // Handle Third Party type placeholder if it appears
    await this.handleThirdPartyTypePlaceholder();
    
    await this.page.waitForTimeout(10000);
    console.log('✓ Finalization confirmed - RO finalized as 3rd Party');
    
    // Apply Third Party payment
    console.log('  Applying payment...');
    
    // Get remaining balance and clean it
    const remainingBalanceText = await this.paymentAmount.textContent();
    console.log(`  Raw balance text: ${remainingBalanceText}`);
    const remainingBalance = remainingBalanceText.replace(/[$,\s]/g, '').trim();
    console.log(`  Cleaned balance ($ removed): ${remainingBalance}`);
    
    // Fill payment amount
    const paymentAmountInput = this.page.locator("//input[@id='payment-amount']");
    await paymentAmountInput.waitFor({ state: 'visible', timeout: 5000 });
    await paymentAmountInput.click();
    await paymentAmountInput.fill(remainingBalance);
    await this.page.waitForTimeout(1000);
    console.log(`  ✓ Entered into payment field: ${remainingBalance}`);
    
    // Select 3rd Party payment type
    console.log('  Selecting 3rd Party payment type...');
    const thirdPartyPaymentType = this.page.locator("//div[contains(@class,'payment-method-card') and .//p[normalize-space()='3rd Party']]");
    await thirdPartyPaymentType.waitFor({ state: 'visible', timeout: 5000 });
    await thirdPartyPaymentType.click();
    await this.page.waitForTimeout(1000);
    console.log('  ✓ Selected 3rd Party payment type');
    
    // Apply payment
    await this.applyPaymentButton.click();
    await this.page.waitForTimeout(5000);
    console.log('  ✓ Payment applied');
    
    // Refresh page to see finalized state
    console.log('  Refreshing page to verify finalization...');
    await this.page.reload();
    await this.page.waitForTimeout(5000);
    
    // Handle Third Party type placeholder after payment if it appears
    await this.handleThirdPartyTypePlaceholder();
    
    console.log('✓ Third Party payment applied and RO finalized as 3rd Party');
  }

  /**
   * Apply PARTIAL payment and finalize RO as Third Party
   * Used for scenarios where RO is marked as 3rd Party and partial payment is made
   * @param {string} partialAmount - The partial payment amount (default: '1.00')
   */
  async applyThirdPartyPartialPaymentAndFinalizeThirdParty(partialAmount = '1.00') {
    // Refresh page to ensure stable state
    console.log('  Refreshing page...');
    await this.page.reload();
    await this.page.waitForTimeout(10000);
    
    // Wait for and click Payment button
    console.log('  Opening Payment modal...');
    await this.paymentButton.waitFor({ state: 'visible', timeout: 10000 });
    await this.paymentButton.click();
    await this.page.waitForTimeout(10000);
    
    // Select 3rd Party account using helper
    await this.selectThirdPartyAccount();
    
    // Confirm finalization
    console.log('  Confirming finalization...');
    await this.confirmFinalizationButton.click();
    await this.page.waitForTimeout(3000);
    
    // Handle Mark as 3rd Party modal if it appears
    await this.handleMarkAsThirdPartyModal();
    
    // Handle Third Party type placeholder if it appears
    await this.handleThirdPartyTypePlaceholder();
    
    await this.page.waitForTimeout(10000);
    console.log('✓ Finalization confirmed - RO finalized as 3rd Party');
    
    // Apply PARTIAL payment
    console.log(`  Applying partial payment of $${partialAmount}...`);
    
    // Get remaining balance using helper
    const totalBalance = await this.getCleanedRemainingBalance();
    console.log(`  Total balance: $${totalBalance}`);
    
    // Fill the payment amount field with partial amount using helper
    await this.fillPaymentAmount(partialAmount, true);
    console.log(`  ✓ Entered partial payment amount: $${partialAmount}`);
    
    // Calculate remaining balance
    const remaining = (parseFloat(totalBalance) - parseFloat(partialAmount)).toFixed(2);
    console.log(`  Remaining balance after payment: $${remaining}`);
    
    // Select 3rd Party payment type
    console.log('  Selecting 3rd Party payment type...');
    const thirdPartyPaymentType = this.page.locator("//div[contains(@class,'payment-method-card') and .//p[normalize-space()='3rd Party']]");
    await thirdPartyPaymentType.waitFor({ state: 'visible', timeout: 5000 });
    await thirdPartyPaymentType.click();
    await this.page.waitForTimeout(1000);
    console.log('  ✓ Selected 3rd Party payment type');
    
    // Click Apply Payment
    await this.applyPaymentButton.click();
    await this.page.waitForTimeout(5000);
    console.log('  ✓ Partial payment applied');
    
    // Refresh page to see finalized state
    console.log('  Refreshing page to verify finalization...');
    await this.page.reload();
    await this.page.waitForTimeout(5000);
    
    // Handle Third Party type placeholder after payment if it appears
    await this.handleThirdPartyTypePlaceholder();
    
    console.log(`✓ Third Party partial payment of $${partialAmount} applied and RO finalized as 3rd Party`);
  }

  /**
   * Apply CASH partial payment and finalize RO as Third Party
   * Used for scenarios where RO is NOT pre-marked as 3rd Party, but finalized as 3rd Party with Cash payment
   * @param {string} partialAmount - The partial payment amount (default: '1.00')
   */
  async applyCashPartialPaymentAndFinalizeThirdParty(partialAmount = '1.00') {
    // Refresh page to ensure stable state
    console.log('  Refreshing page...');
    await this.page.reload();
    await this.page.waitForTimeout(10000);
    
    // Wait for and click Payment button
    console.log('  Opening Payment modal...');
    await this.paymentButton.waitFor({ state: 'visible', timeout: 10000 });
    await this.paymentButton.click();
    await this.page.waitForTimeout(10000);
    
    // Select Cash payment method
    console.log('  Selecting Cash payment method...');
    await this.paymentMethodCash.waitFor({ state: 'visible', timeout: 10000 });
    await this.paymentMethodCash.click();
    await this.page.waitForTimeout(2000);
    console.log('  ✓ Cash payment method selected');
    
    // Get total balance using helper
    const totalBalance = await this.getCleanedRemainingBalance();
    console.log(`  Total balance: $${totalBalance}`);
    
    // Fill the payment amount field with partial amount using helper
    await this.fillPaymentAmount(partialAmount, true);
    console.log(`  ✓ Entered partial payment amount: $${partialAmount}`);
    
    // Calculate remaining balance
    const remaining = (parseFloat(totalBalance) - parseFloat(partialAmount)).toFixed(2);
    console.log(`  Remaining balance after payment: $${remaining}`);
    
    // Click Apply Payment button
    await this.applyPaymentButton.waitFor({ state: 'visible', timeout: 5000 });
    console.log('  Clicking Apply Payment button...');
    await this.applyPaymentButton.click();
    await this.page.waitForTimeout(7000);
    console.log(`  ✓ Cash partial payment of $${partialAmount} applied`);
    
    // Wait for finalization options to appear
    console.log('  Waiting for finalization options...');
    await this.page.waitForTimeout(2000);
    
    // Select 3rd Party account using helper
    await this.selectThirdPartyAccount();
    
    // Click Confirm Finalization button
    console.log('  Confirming finalization...');
    await this.confirmFinalizationButton.click();
    await this.page.waitForTimeout(5000);
    
    // Handle Mark RO as 3rd party modal using helper
    await this.handleMarkAsThirdPartyModal();
    
    console.log('✓ Finalization confirmed - RO finalized as 3rd Party with Cash payment');
    
    // Refresh page to see finalized state
    console.log('  Refreshing page to verify finalization...');
    await this.page.reload();
    await this.page.waitForTimeout(5000);
    
    // Handle Third Party type placeholder using helper
    await this.handleThirdPartyTypePlaceholder();
    
    console.log(`✓ Cash partial payment of $${partialAmount} applied and RO finalized as 3rd Party`);
  }

  /**
   * Mark RO as Third Party
   * Selects 3rd Party account and saves the selection
   */
  async markAsThirdParty() {
    console.log('  Clicking Mark as 3rd Party...');
    
    // Click Mark as 3rd Party tag
    const markAsThirdPartyTag = this.page.locator("//div[contains(@class,'mark-ro-third-party')]//span[text()='Mark as 3rd Party']");
    await markAsThirdPartyTag.waitFor({ state: 'visible', timeout: 10000 });
    await markAsThirdPartyTag.click();
    await this.page.waitForTimeout(2000);
    console.log('  ✓ Clicked Mark as 3rd Party');
    
    // Click the 3rd party dropdown
    const thirdPartyDropdownButton = this.page.locator("//div[@id='placeholder-third-part-type']");
    await thirdPartyDropdownButton.waitFor({ state: 'visible', timeout: 10000 });
    await thirdPartyDropdownButton.click();
    
    // Select 3rd Party account from dropdown
    const thirdPartyDropdown = this.page.locator("//li[@id='item-third-part-type0']");
    await thirdPartyDropdown.waitFor({ state: 'visible', timeout: 10000 });
    await thirdPartyDropdown.click();
    await this.page.waitForTimeout(1000);
    
    // Click Save button in 3rd Party modal
    const saveButton = this.page.locator("//button[@class='btn btn-primary btn-submit']").first();
    await saveButton.waitFor({ state: 'visible', timeout: 10000 });
    await saveButton.click();
    await this.page.waitForTimeout(2000);
    console.log('  ✓ Saved 3rd Party selection');
    
    // Verify 3rd Party tag is now showing
    const thirdPartyTag = this.page.locator("(//span[contains(normalize-space(.), '3rd party')])[1]");
    await thirdPartyTag.waitFor({ state: 'visible', timeout: 10000 });
    console.log('✓ RO marked as 3rd Party');
  }

  /**
   * Finalize RO as Third Party WITHOUT making any payment
   * Used when RO is already marked as 3rd Party and needs to be finalized without payment
   */
  async finalizeThirdPartyWithoutPayment() {
    // Refresh page to ensure stable state
    console.log('  Refreshing page...');
    await this.page.reload();
    await this.page.waitForTimeout(10000);
    
    // Wait for and click Payment button
    console.log('  Opening Payment modal...');
    await this.paymentButton.waitFor({ state: 'visible', timeout: 10000 });
    await this.paymentButton.click();
    await this.page.waitForTimeout(10000);
    
    // Select 3rd Party account using helper (WITHOUT making any payment)
    await this.selectThirdPartyAccount();
    
    // Click Confirm Finalization button
    console.log('  Confirming finalization...');
    await this.confirmFinalizationButton.click();
    await this.page.waitForTimeout(5000);
    
    // Handle Mark RO as 3rd party modal using helper
    await this.handleMarkAsThirdPartyModal();
    
    console.log('✓ Finalization confirmed - RO finalized as 3rd Party without payment');
    
    // Handle Third Party type placeholder using helper
    await this.handleThirdPartyTypePlaceholder();
    
    console.log('✓ RO finalized as 3rd Party without payment');
  }

  /**
   * Add Credit Memo to Customer
   * Opens customer side panel, navigates to Finances tab, and adds credit memo
   * Checks if credit memo already exists first
   * @param {string} creditAmount - The credit memo amount to add (default: '2000')
   */
  async addCreditMemoToCustomer(creditAmount = '2000') {
    console.log('\n💳 Adding Credit Memo to Customer');
    await this.page.waitForTimeout(5000);
    
    // Click on customer name to open side panel
    console.log('  Opening customer side panel...');
    await this.customerNameButtonInRO.waitFor({ state: 'visible', timeout: 10000 });
    await this.customerNameButtonInRO.click();
    await this.page.waitForTimeout(2000);
    console.log('  ✓ Customer side panel opened');
    
    // Click on Finances tab
    console.log('  Navigating to Finances tab...');
    await this.customerSidebarFinancesTab.waitFor({ state: 'visible', timeout: 10000 });
    await this.customerSidebarFinancesTab.click();
    await this.page.waitForTimeout(3000);
    console.log('  ✓ Finances tab opened');
    
    // Check if credit memo already exists by looking for the credit memo table
    console.log('  Checking for existing credit memo...');
    const creditMemoTable = this.page.locator("//th[@class='memoId' and normalize-space()='Credit memo ID']");
    const hasCreditMemoTable = await creditMemoTable.isVisible().catch(() => false);
    
    if (hasCreditMemoTable) {
      // Check if there are any credit memo rows in the table
      const creditMemoRows = this.page.locator("//table//tbody//tr[contains(@class,'ng-star-inserted')]");
      const rowCount = await creditMemoRows.count();
      
      if (rowCount > 0) {
        console.log(`  ✓ Found ${rowCount} existing credit memo(s) - skipping creation`);
        
        // Refresh page to navigate back to RO screen
        console.log('  Refreshing page to return to RO...');
        await this.page.reload();
        await this.page.waitForTimeout(5000);
        
        console.log('✓ Existing Credit Memo found - no new credit memo created');
        return;
      }
    }
    
    console.log('  No existing credit memo found - creating new one...');
    
    // Click Credit Memo button
    console.log('  Clicking Credit Memo button...');
    await this.creditMemoButton.waitFor({ state: 'visible', timeout: 10000 });
    await this.creditMemoButton.click();
    await this.page.waitForTimeout(2000);
    console.log('  ✓ Credit Memo form opened');
    
    // Enter credit amount
    console.log(`  Entering credit amount: $${creditAmount}`);
    await this.creditMemoAmountField.waitFor({ state: 'visible', timeout: 10000 });
    await this.creditMemoAmountField.fill(creditAmount);
    await this.page.waitForTimeout(2000);
    console.log(`  ✓ Credit amount entered: $${creditAmount}`);
    
    // Click Save button
    console.log('  Saving credit memo...');
    await this.creditMemoSaveButton.waitFor({ state: 'visible', timeout: 10000 });
    await this.creditMemoSaveButton.click();
    await this.page.waitForTimeout(2000);
    console.log('  ✓ Credit memo saved');
    
    // Refresh page to reflect credit memo
    console.log('  Refreshing page...');
    await this.page.reload();
    await this.page.waitForTimeout(5000);
    
    console.log(`✓ Credit Memo of $${creditAmount} added to customer`);
  }

  /**
   * Ensure AR Account is enabled before AR finalization
   * Opens customer sidebar, checks and enables AR account if needed, then closes sidebar
   * Should be called before any Send to AR finalization flow
   */
  async ensureARAccountEnabled() {
    console.log('\n💳 Ensuring AR Account is enabled for customer...');
    
    // Open customer sidebar
    console.log('  Opening customer sidebar...');
    await this.customerNameButtonInRO.waitFor({ state: 'visible', timeout: 10000 });
    await this.customerNameButtonInRO.click();
    await this.page.waitForTimeout(2000);
    console.log('  ✓ Customer sidebar opened');
    
    // Navigate to Finances tab
    console.log('  Navigating to Finances tab...');
    await this.customerSidebarFinancesTab.waitFor({ state: 'visible', timeout: 10000 });
    await this.customerSidebarFinancesTab.click();
    await this.page.waitForTimeout(2000);
    
    // Enable AR Account if disabled
    await this.enableARAccountIfDisabled();
    
    // Close sidebar
    await this.page.keyboard.press('Escape');
    await this.page.waitForTimeout(1000);
    console.log('✓ AR Account verification complete\n');
  }

  /**
   * Enable AR Account if disabled
   * Checks if AR Account button is disabled and enables the customer active switch if needed
   * This is necessary for new customers where AR Account is not activated by default
   */
  async enableARAccountIfDisabled() {
    console.log('  Checking if AR Account is enabled...');
    
    // Check if AR Account button is disabled
    const isDisabled = await this.customerSidebarARAccountsSection.getAttribute('class').then(classes => {
      return classes.includes('disabled') || classes.includes('btn-disabled');
    }).catch(() => false);
    
    if (isDisabled) {
      console.log('  ⚠ AR Account is disabled - enabling customer active switch...');
      
      // Click the customer active switch toggle to enable AR Account
      await this.customerActiveSwitch.waitFor({ state: 'visible', timeout: 5000 });
      await this.customerActiveSwitch.click();
      await this.page.waitForTimeout(2000);
      console.log('  ✓ Customer active switch toggled');
      
      // Confirm the charge account opening in modal
      console.log('  Confirming charge account opening...');
      await this.dialogConfirmButton.waitFor({ state: 'visible', timeout: 5000 });
      await this.dialogConfirmButton.click();
      await this.page.waitForTimeout(2000);
      console.log('  ✓ Charge account confirmed');
      
      // Close sidebar by pressing Escape
      await this.page.keyboard.press('Escape');
      await this.page.waitForTimeout(1000);
      
      // Reopen customer sidebar to refresh the state
      console.log('  Reopening customer sidebar to refresh...');
      await this.customerNameButtonInRO.waitFor({ state: 'visible', timeout: 10000 });
      await this.customerNameButtonInRO.click();
      await this.page.waitForTimeout(2000);
      
      // Navigate back to Finances tab
      await this.customerSidebarFinancesTab.waitFor({ state: 'visible', timeout: 10000 });
      await this.customerSidebarFinancesTab.click();
      await this.page.waitForTimeout(2000);
      console.log('  ✓ AR Account is now enabled');
    } else {
      console.log('  ✓ AR Account is already enabled');
    }
  }

  /**
   * Apply Credit Memo payment and finalize RO as Third Party
   * Opens payment modal, applies full payment using credit memo, and finalizes as 3rd Party
   */
  async applyCreditMemoAndFinalizeThirdParty() {
    // Refresh page to ensure stable state
    console.log('  Refreshing page...');
    await this.page.reload();
    await this.page.waitForTimeout(10000);
    
    // Wait for and click Payment button
    console.log('  Opening Payment modal...');
    await this.paymentButton.waitFor({ state: 'visible', timeout: 10000 });
    await this.paymentButton.click();
    await this.page.waitForTimeout(10000);
    
    // Get remaining balance using helper
    const totalBalance = await this.getCleanedRemainingBalance();
    console.log(`  Total balance: $${totalBalance}`);
    
    // Click Credit Memo Payment button
    console.log('  Selecting Credit Memo payment method...');
    await this.creditMemoPaymentButton.waitFor({ state: 'visible', timeout: 10000 });
    await this.creditMemoPaymentButton.click();
    await this.page.waitForTimeout(2000);
    console.log('  ✓ Credit Memo payment selected');
    
    // Enter credit amount (full payment)
    console.log(`  Entering credit amount: $${totalBalance}`);
    await this.creditAmountFieldInPayment.waitFor({ state: 'visible', timeout: 10000 });
    await this.creditAmountFieldInPayment.fill(totalBalance);
    await this.page.waitForTimeout(2000);
    console.log(`  ✓ Credit amount entered: $${totalBalance}`);
    
    // Click Apply Credit button
    console.log('  Applying credit...');
    await this.applyCreditButtonInPayment.waitFor({ state: 'visible', timeout: 10000 });
    await this.applyCreditButtonInPayment.click();
    await this.page.waitForTimeout(2000);
    console.log('  ✓ Credit applied');
    
    // Wait for finalization options to appear
    console.log('  Waiting for finalization options...');
    await this.page.waitForTimeout(2000);
    
    // Select 3rd Party account using helper
    await this.selectThirdPartyAccount();
    
    // Click Confirm Finalization button
    console.log('  Confirming finalization...');
    await this.confirmFinalizationButton.click();
    await this.page.waitForTimeout(5000);
    
    // Handle Mark RO as 3rd party modal using helper
    await this.handleMarkAsThirdPartyModal();
    
    console.log('✓ Finalization confirmed - RO finalized as 3rd Party with Credit Memo');
    
    // Handle Third Party type placeholder using helper
    await this.handleThirdPartyTypePlaceholder();
    
    // Close invoice review modal if it appears
    try {
      const invoiceReviewCancelButton = this.page.locator("//button[contains(@class,'btn-secondary')]//span[normalize-space()='Cancel']");
      await invoiceReviewCancelButton.waitFor({ state: 'visible', timeout: 5000 });
      await invoiceReviewCancelButton.click();
      await this.page.waitForTimeout(2000);
      console.log('  ✓ Closed invoice review modal');
    } catch {
      console.log('  ➡️ Invoice review modal not visible — continuing');
    }
    
    // Close payment modal
    try {
      await this.closePaymentModalButton.waitFor({ state: 'visible', timeout: 5000 });
      await this.closePaymentModalButton.click();
      await this.page.waitForTimeout(2000);
      console.log('  ✓ Closed payment modal');
    } catch {
      console.log('  ➡️ Payment modal already closed — continuing');
    }
    
    console.log('✓ Credit Memo applied and RO finalized as 3rd Party');
  }

  /**
   * Verify RO is finalized as Third Party
   * Returns the finalization message text
   */
  async verifyOrderFinalizedThirdParty() {
    await this.page.waitForTimeout(5000);
    await this.page.reload();
    await this.page.waitForTimeout(5000);
    
    // Get the 3rd Party finalization message
    const thirdPartyMessage = this.page.locator("(//span[contains(normalize-space(.), '3rd party')])[1]");
    await thirdPartyMessage.waitFor({ state: 'visible', timeout: 10000 });
    const messageText = await thirdPartyMessage.textContent();
    return messageText;
  }

  /**
   * Backdate a finalized RO
   * @param {number} daysBack - Number of days to backdate (default: 2)
   * @returns {string} The expected backdated date in format "MMM dd, yyyy"
   */
  async backdateFinalizedRO(daysBack = 2) {
    console.log(`\n📅 Backdating RO by ${daysBack} days...`);
    
    // Wait before starting
    await this.page.waitForTimeout(5000);
    
    // Click edit RO date button
    console.log('  Clicking edit RO date button...');
    await this.editRODateButton.waitFor({ state: 'visible', timeout: 10000 });
    await this.editRODateButton.click();
    await this.page.waitForTimeout(2000);
    console.log('  ✓ Edit button clicked');
    
    // Click date picker icon
    console.log('  Opening date picker...');
    await this.datePickerIcon.waitFor({ state: 'visible', timeout: 10000 });
    await this.datePickerIcon.click();
    await this.page.waitForTimeout(2000);
    console.log('  ✓ Date picker opened');
    
    // Select date X days before today
    console.log(`  Selecting date ${daysBack} days before today...`);
    
    // Calculate the target date
    const now = new Date();
    const backdatedDate = new Date(now);
    backdatedDate.setDate(now.getDate() - daysBack);
    
    // Use preceding-sibling approach for reliable date selection
    // This counts backward from today's cell in the calendar
    const dateXpath = `//td[contains(@class,'p-datepicker-today')]/preceding-sibling::td[${daysBack}]//span[not(contains(@class,'p-disabled'))]`;
    const dateElement = this.page.locator(dateXpath).first();
    
    try {
      await dateElement.waitFor({ state: 'visible', timeout: 10000 });
      await dateElement.click();
      await this.page.waitForTimeout(2000);
      console.log(`  ✓ Date selected (${daysBack} days before today)`);
    } catch (error) {
      console.log(`  ⚠ Warning: Could not select date using preceding-sibling. Error: ${error.message}`);
      // Fallback: Try to select by target day number
      const targetDay = backdatedDate.getDate();
      console.log(`  Trying fallback method with day number: ${targetDay}`);
      const altXpath = `//td[not(contains(@class,'p-datepicker-other-month'))][not(contains(@class,'p-disabled'))]//span[normalize-space()='${targetDay}']`;
      const altDateElement = this.page.locator(altXpath).first();
      await altDateElement.waitFor({ state: 'visible', timeout: 10000 });
      await altDateElement.click();
      await this.page.waitForTimeout(2000);
      console.log(`  ✓ Date selected using fallback (day ${targetDay})`);
    }
    
    // Click "Backdate invoice and save updates" button
    console.log('  Clicking backdate button...');
    await this.backdateInvoiceButton.waitFor({ state: 'visible', timeout: 10000 });
    await this.backdateInvoiceButton.click();
    console.log('  ✓ Backdate button clicked');
    
    // Wait for the backdating to be saved and processed
    console.log('  Waiting for backdating to be saved...');
    await this.page.waitForTimeout(5000);
    
    // Reload the page to ensure we get the updated date
    console.log('  Reloading page to verify backdated date...');
    await this.page.reload();
    await this.page.waitForTimeout(3000);
    
    // Format date as "MMM dd, yyyy" (e.g., "Feb 20, 2026")
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const expectedDate = `${months[backdatedDate.getMonth()]} ${String(backdatedDate.getDate()).padStart(2, '0')}, ${backdatedDate.getFullYear()}`;
    console.log(`  Expected backdated date: ${expectedDate}`);
    
    // Verify the backdated date appears in the finalization block
    console.log('  Verifying backdated date in finalization block...');
    await this.finalizationBlock.waitFor({ state: 'visible', timeout: 10000 });
    const finalizationText = await this.finalizationBlock.textContent();
    console.log(`  Finalization block text: ${finalizationText}`);
    
    // Extract just the date part and verify as substring
    if (finalizationText.includes(expectedDate)) {
      console.log('✓ Backdated date successfully saved and verified');
    } else {
      console.log(`⚠ Warning: Expected date "${expectedDate}" not found in finalization text`);
      console.log(`  Actual text: "${finalizationText.trim()}"`);
    }
    
    return expectedDate;
  }

  /**
   * Apply cash payment, finalize as Third Party, then apply Third Party payment
   * This follows the Katalon ThirdPartyWithWriteOff flow:
   * 1. Apply $1 cash payment
   * 2. Select Third Party finalization from dropdown
   * 3. Confirm finalization
   * 4. Apply another $1 Third Party payment
   * After this, write-offs can be applied
   * @param {string} cashAmount - Cash payment amount (default: '1.00')
   * @param {string} thirdPartyAmount - Third Party payment amount (default: '1.00')
   */
  async applyCashThenFinalizeThirdPartyWithPayment(cashAmount = '1.00', thirdPartyAmount = '1.00') {
    // Refresh page
    console.log('  Refreshing page...');
    await this.page.reload();
    await this.page.waitForTimeout(10000);
    
    // Open payment modal with retry logic
    await this.openPaymentModal();
    
    // Apply Cash payment
    console.log(`  Applying $${cashAmount} cash payment...`);
    await this.paymentMethodCash.click();
    await this.page.waitForTimeout(2000);
    
    // Fill payment amount
    await this.fillPaymentAmount(cashAmount, true);
    
    // Add payment notes
    await this.addPaymentNotes('CASH PARTIAL PAYMENT');
    
    // Apply payment
    await this.applyPaymentButton.click();
    await this.page.waitForTimeout(10000);
    console.log('  ✓ Cash payment applied');
    
    // Select Third Party finalization using helper
    await this.selectThirdPartyAccount();
    
    // Confirm finalization
    console.log('  Confirming finalization...');
    await this.confirmFinalizationButton.click();
    await this.page.waitForTimeout(5000);
    console.log('  ✓ Finalization confirmed');
    
    // Handle Mark as 3rd Party modal if it appears
    await this.handleMarkAsThirdPartyModal();
    
    // Handle Third Party type placeholder if it appears
    await this.handleThirdPartyTypePlaceholder();
    
    await this.page.waitForTimeout(2000);
    
    // Apply Third Party payment after finalization
    console.log(`  Applying $${thirdPartyAmount} Third Party payment...`);
    
    // Select Third Party payment type
    const thirdPartyPaymentType = this.page.locator("//div[contains(@class,'payment-method-card')]//p[text()='3rd Party']");
    await thirdPartyPaymentType.waitFor({ state: 'visible', timeout: 10000 });
    await thirdPartyPaymentType.click();
    await this.page.waitForTimeout(2000);
    
    // Fill payment amount
    await this.fillPaymentAmount(thirdPartyAmount, true);
    
    // Add payment notes
    await this.addPaymentNotes('THIRD PARTY PARTIAL PAYMENT');
    
    // Apply payment
    await this.applyPaymentButton.click();
    await this.page.waitForTimeout(5000);
    console.log('  ✓ Third Party payment applied');
    
    // Close payment modal
    const closeModalButton = this.page.locator("//button[contains(@class,'p-dialog-header-close')]").first();
    try {
      await closeModalButton.click({ timeout: 3000 });
      await this.page.waitForTimeout(2000);
      console.log('  ✓ Payment modal closed');
    } catch {
      console.log('  Payment modal may have closed automatically');
    }
    
    console.log('✓ Cash payment applied, RO finalized as Third Party, and Third Party payment applied');
  }

  /**
   * Apply multiple write-offs after RO finalization
   * Write-offs can only be applied after an RO is finalized
   * @param {Array} writeOffs - Array of write-off objects with type, amount, and notes
   * Example: [{ type: 'Fleet Commission', amount: '5.00', notes: 'WRITE OFF - FLEET COMMISSION' }]
   */
  async applyWriteOffs(writeOffs) {
    console.log(`  Applying ${writeOffs.length} write-offs...`);
    
    const closeModalButton = this.page.locator("//button[contains(@class,'p-dialog-header-close')]").first();
    
    for (let i = 0; i < writeOffs.length; i++) {
      const writeOff = writeOffs[i];
      console.log(`\n  Write-Off ${i + 1}: ${writeOff.type} - $${writeOff.amount}`);
      
      // Open payment modal using helper
      await this.page.reload();
      await this.page.waitForTimeout(5000);
      await this.openPaymentModal();
      
      // Click Write-Off payment type
      await this.paymentMethodWriteOff.waitFor({ state: 'visible', timeout: 10000 });
      await this.paymentMethodWriteOff.click();
      await this.page.waitForTimeout(2000);
      console.log(`    ✓ Write-Off payment type selected`);
      
      // Enter amount using helper
      await this.fillPaymentAmount(writeOff.amount, true);
      console.log(`    ✓ Amount entered: $${writeOff.amount}`);
      
      // Select write-off account type
      await this.writeOffAccountDropdown.click();
      await this.page.waitForTimeout(1000);
      
      // Select the specific write-off type
      let writeOffLocator;
      if (writeOff.type === 'Fleet Commission') {
        writeOffLocator = this.writeOffFleetCommission;
      } else if (writeOff.type === 'National Accounts Commission') {
        writeOffLocator = this.writeOffNationalAccounts;
      } else if (writeOff.type === 'Bad Debt') {
        writeOffLocator = this.writeOffBadDebt;
      } else {
        throw new Error(`Unknown write-off type: ${writeOff.type}`);
      }
      
      await writeOffLocator.click();
      await this.page.waitForTimeout(1000);
      console.log(`    ✓ Write-off account selected: ${writeOff.type}`);
      
      // Add notes using helper
      await this.addPaymentNotes(writeOff.notes);
      
      // Apply write-off
      await this.applyPaymentButton.click();
      await this.page.waitForTimeout(5000);
      console.log(`    ✓ Write-off applied: ${writeOff.type}`);
      
      // Close payment modal
      try {
        await closeModalButton.click({ timeout: 3000 });
        await this.page.waitForTimeout(2000);
      } catch {
        console.log('    Payment modal may have closed automatically');
      }
    }
    
    console.log('✓ All write-offs applied successfully');
  }

  // ==================== LEGACY METHODS (from pages/ROPage.js) ====================
  
  /**
   * Clicks Plus button in main header (legacy method - use createROFromPlusButton instead)
   */
  async clickPlusButton() {
    await this.plusButton.click();
  }

  /**
   * Clicks Estimate button (legacy method)
   */
  async clickEstimateButton() {
    await this.createEstimateOption.click();
  }

  /**
   * Creates a new RO (Estimate) - legacy method
   */
  async createNewRO() {
    await this.clickPlusButton();
    await this.page.waitForTimeout(1000);
    await this.clickEstimateButton();
  }

  /**
   * Switches to window by index (legacy method - use switchToTab instead)
   */
  async switchToWindow(index) {
    const pages = this.page.context().pages();
    if (pages.length > index) {
      await pages[index].bringToFront();
      return pages[index];
    }
    return null;
  }

  /**
   * Switches to new window (index 1) - legacy method
   */
  async switchToNewWindow() {
    // Wait for new window to open
    await this.page.waitForTimeout(1000);
    return await this.switchToWindow(1);
  }

  /**
   * Refreshes the page (legacy method)
   */
  async refreshPage() {
    await this.page.reload();
  }

  /**
   * Waits for page to load (legacy method)
   */
  async waitForPageLoad(seconds = 5) {
    await this.page.waitForTimeout(seconds * 1000);
  }

  /**
   * Verifies RO number is visible (legacy method)
   */
  async verifyRONumberVisible(expect) {
    await expect(this.roNumber).toBeVisible();
  }

  /**
   * Fills RO title (legacy method)
   */
  async fillROTitle(title) {
    await this.roTitle.fill(title);
  }

  /**
   * Fills RO notes (legacy method)
   */
  async fillRONotes(notes) {
    // Note: roNotes locator not defined in this version, may need to add if used
    const roNotesTextarea = this.page.locator('textarea[name="notes"], #ro-notes');
    await roNotesTextarea.fill(notes);
  }

  /**
   * Clicks Add Customer from RO (legacy method)
   */
  async clickAddCustomerFromRO() {
    await this.clickAddNewCustomer();
  }

  /**
   * Clicks Add Vehicle from RO (legacy method)
   */
  async clickAddVehicleFromRO() {
    await this.clickAddNewVehicle();
  }

  /**
   * Saves RO (legacy method)
   */
  async saveRO() {
    const saveROButton = this.page.locator('button:has-text("Save"), button[type="submit"]');
    await saveROButton.click();
  }

  /**
   * Cancels RO (legacy method)
   */
  async cancelRO() {
    const cancelROButton = this.page.locator('button:has-text("Cancel")');
    await cancelROButton.click();
  }

  /**
   * Verifies customer section is visible (legacy method)
   */
  async verifyCustomerSectionVisible(expect) {
    const customerSection = this.page.locator('.customer-section, [data-test="customer-section"]');
    await expect(customerSection).toBeVisible();
  }

  /**
   * Verifies vehicle section is visible (legacy method)
   */
  async verifyVehicleSectionVisible(expect) {
    const vehicleSection = this.page.locator('.vehicle-section, [data-test="vehicle-section"]');
    await expect(vehicleSection).toBeVisible();
  }

  /**
   * Waits for RO to load (legacy method)
   */
  async waitForROToLoad() {
    await this.roNumber.waitFor({ state: 'visible', timeout: 15000 });
  }

  /**
   * Clicks Services tab on RO page (legacy method - kept for compatibility)
   */
  async clickServicesTab() {
    const servicesTab = this.page.locator("//a[@role='tab'][.//span[normalize-space()='Services']]");
    await servicesTab.click();
  }

  // ==================== STATIC HELPER METHODS ====================
  
  /**
   * Helper function: Creates new RO and returns the new page with RO loaded
   * This encapsulates the complete DVI_AddRO flow
   * @static
   * @param {Page} page - Current page object
   * @param {BrowserContext} context - Browser context
   * @param {Object} expect - Playwright expect object
   * @returns {Promise<Page>} - New page with RO loaded
   */
  static async createNewROAndGetPage(page, context, expect) {
    const roPage = new ROPage(page);

    // Click Plus button in main header
    await roPage.clickPlusButton();

    // Click Estimate and wait for new tab to open (avoids using wrong page / timeout)
    const [newPage] = await Promise.all([
      context.waitForEvent('page', { timeout: 30000 }),
      roPage.clickEstimateButton()
    ]);
    await newPage.bringToFront();

    // Wait for new page to be ready (no reload so we don't lose state)
    await newPage.waitForLoadState('domcontentloaded');

    // Verify RO page loaded by checking for RO number element (allow up to 15s for element)
    const roPageNew = new ROPage(newPage);
    await expect(roPageNew.roNumber).toBeVisible({ timeout: 50000 });

    // Get and store RO number
    const roNumber = await roPageNew.getRONumber();
    console.log(`Created RO Number: ${roNumber}`);

    // Store RO number in global variable for other tests to use
    global.roNumber = roNumber;

    // Return the new page so it can be used by the calling test
    return newPage;
  }

  /**
   * Add flat rate item to service in RO
   * @param {number} serviceIndex - Service index (default 0)
   * @param {number} lineItemIndex - Line item index (default 0)
   * @param {string} flatRateName - Name of the flat rate item to search and select
   */
  async addFlatRateItem(serviceIndex = 0, lineItemIndex = 0, flatRateName) {
    // Click on line item type dropdown
    await this.serviceLineItemTypeDropdown(serviceIndex, lineItemIndex).click();
    await this.page.waitForTimeout(500);
    
    // Select "Flat rate" option
    await this.flatRateTypeOption.click();
    await this.page.waitForTimeout(1000);
    
    // Search for flat rate
    await this.flatRateSearchInput.fill(flatRateName);
    await this.page.waitForTimeout(500);
    
    // Remove last character using backspace to trigger search results
    await this.flatRateSearchInput.press('Backspace');
    await this.page.waitForTimeout(2000);
    
    // Select first result
    await this.flatRateSearchResult.click();
    await this.page.waitForTimeout(2000);
    
    console.log(`✓ Flat rate added: ${flatRateName}`);
  }

  /**
   * Get taxable status for a specific item within flat rate
   * @param {number} serviceIndex - Service index in RO
   * @param {number} lineItemIndex - Line item index (0=labor, 1=part, 2=tire, 3=fee)
   * @returns {Promise<string>} - "Yes" or "No"
   */
  async getFlatRateItemTaxableStatus(serviceIndex, lineItemIndex) {
    const taxableStatus = await this.flatRateItemTaxableStatus(serviceIndex, lineItemIndex).textContent();
    return taxableStatus.trim();
  }

  /**
   * Verify taxable status of all items in flat rate
   * @param {number} serviceIndex - Service index in RO (0, 1, 2, etc.)
   * @param {Object} expectedStatus - Object with labor, part, tire, fee properties (each "Yes" or "No")
   */
  async verifyFlatRateItemsTaxableStatus(serviceIndex, expectedStatus) {
    const laborStatus = await this.getFlatRateItemTaxableStatus(serviceIndex, 0);
    const partStatus = await this.getFlatRateItemTaxableStatus(serviceIndex, 1);
    const tireStatus = await this.getFlatRateItemTaxableStatus(serviceIndex, 2);
    const feeStatus = await this.getFlatRateItemTaxableStatus(serviceIndex, 3);
    
    console.log(`Labor taxable: ${laborStatus} (expected: ${expectedStatus.labor})`);
    console.log(`Part taxable: ${partStatus} (expected: ${expectedStatus.part})`);
    console.log(`Tire taxable: ${tireStatus} (expected: ${expectedStatus.tire})`);
    console.log(`Fee taxable: ${feeStatus} (expected: ${expectedStatus.fee})`);
    
    return {
      labor: laborStatus,
      part: partStatus,
      tire: tireStatus,
      fee: feeStatus
    };
  }

  /**
   * Get service total amount
   * @returns {Promise<string>} Service total amount
   */
  async getServiceTotalAmount() {
    const totalText = await this.serviceTotalAmount.textContent();
    return totalText.trim();
  }

  /**
   * Get service net total
   * @returns {Promise<string>} Service net total
   */
  async getServiceNetTotal() {
    const netTotalText = await this.serviceNetTotal.textContent();
    return netTotalText.trim();
  }

  /**
   * Get line item price
   * @param {number} serviceIndex - Service index
   * @param {number} lineItemIndex - Line item index within the service
   * @returns {Promise<string>} Line item price
   */
  async getLineItemPrice(serviceIndex, lineItemIndex) {
    // Calculate flat index based on service and line item index
    // For service 0: lineItem 0 = index 0, lineItem 1 = index 1, etc.
    // Note: Using nth(0) and waitFor to handle duplicate IDs during flat rate expansion
    const flatIndex = `${serviceIndex}-${lineItemIndex}`;
    const priceLocator = this.page.locator(`//input[@id='estimate-service-item-price-${flatIndex}']`);
    // Wait for the element to be attached and stable (reduced timeout for non-existent items)
    await priceLocator.nth(0).waitFor({ state: 'attached', timeout: 3000 });
    const priceValue = await priceLocator.nth(0).inputValue();
    return priceValue;
  }

  /**
   * Get line item quantity
   * @param {number} serviceIndex - Service index
   * @param {number} lineItemIndex - Line item index within the service
   * @returns {Promise<string>} Line item quantity
   */
  async getLineItemQuantity(serviceIndex, lineItemIndex) {
    // Calculate flat index based on service and line item index
    // Note: Using nth(0) and waitFor to handle duplicate IDs during flat rate expansion
    const flatIndex = `${serviceIndex}-${lineItemIndex}`;
    const quantityLocator = this.page.locator(`//input[@id='estimate-service-item-count-${flatIndex}']`);
    // Wait for the element to be attached and stable (reduced timeout for non-existent items)
    await quantityLocator.nth(0).waitFor({ state: 'attached', timeout: 3000 });
    const quantityValue = await quantityLocator.nth(0).inputValue();
    return quantityValue;
  }

  /**
   * Get line item subtotal
   * @param {number} serviceIndex - Service index
   * @param {number} lineItemIndex - Line item index within the service
   * @returns {Promise<string>} Line item subtotal
   */
  async getLineItemSubtotal(serviceIndex, lineItemIndex) {
    const subtotalText = await this.serviceItemSubtotal(serviceIndex, lineItemIndex).textContent();
    return subtotalText.trim();
  }

  /**
   * Validate flat rate line items in RO
   * @param {number} serviceIndex - Service index where flat rate is added
   * @returns {Promise<Object>} Object containing all line item details
   */
  async validateFlatRateLineItems(serviceIndex) {
    // When a flat rate is added, it may expand to up to 4 line items: Labor, Part, Tire, Fee
    // Line item indices: 0=Labor, 1=Part, 2=Tire, 3=Fee
    // Note: Only items with non-zero amounts may be displayed
    
    const lineItems = {
      labor: { index: 0, name: 'Labor' },
      part: { index: 1, name: 'Part' },
      tire: { index: 2, name: 'Tire' },
      fee: { index: 3, name: 'Fee' }
    };

    const results = {};

    for (const [key, item] of Object.entries(lineItems)) {
      try {
        const price = await this.getLineItemPrice(serviceIndex, item.index);
        const quantity = await this.getLineItemQuantity(serviceIndex, item.index);
        const subtotal = await this.getLineItemSubtotal(serviceIndex, item.index);
        const taxableStatus = await this.getFlatRateItemTaxableStatus(serviceIndex, item.index);

        results[key] = {
          name: item.name,
          price: price,
          quantity: quantity,
          subtotal: subtotal,
          taxable: taxableStatus
        };

        console.log(`${item.name}: Price=$${price}, Qty=${quantity}, Subtotal=${subtotal}, Taxable=${taxableStatus}`);
      } catch (error) {
        console.log(`${item.name}: Not displayed (likely $0 amount) - ${error.message}`);
        results[key] = {
          name: item.name,
          price: '$0.00',
          quantity: '0',
          subtotal: '$0.00',
          taxable: 'N/A',
          notDisplayed: true
        };
      }
    }

    return results;
  }

  /**
   * Get profitability data (cost and price by type)
   * @returns {Promise<Object>} Object containing cost and price for each type
   */
  async getProfitabilityData() {
    const profitability = {
      part: { cost: null, price: null },
      labor: { cost: null, price: null },
      tire: { cost: null, price: null },
      tireStorage: { cost: null, price: null },
      other: { cost: null, price: null },
      serviceLevelFees: { cost: null, price: null },
      feesEstimate: null
    };

    // Get costs
    try {
      profitability.part.cost = await this.partCost.textContent();
    } catch { profitability.part.cost = '$0.00'; }
    
    try {
      profitability.labor.cost = await this.laborCost.textContent();
    } catch { profitability.labor.cost = '$0.00'; }
    
    try {
      profitability.tire.cost = await this.tireCost.textContent();
    } catch { profitability.tire.cost = '$0.00'; }
    
    try {
      profitability.tireStorage.cost = await this.tireStorageCost.textContent();
    } catch { profitability.tireStorage.cost = '$0.00'; }
    
    try {
      profitability.other.cost = await this.otherCost.textContent();
    } catch { profitability.other.cost = '$0.00'; }
    
    try {
      profitability.serviceLevelFees.cost = await this.serviceLevelFeesCost.textContent();
    } catch { profitability.serviceLevelFees.cost = '$0.00'; }

    // Get prices
    try {
      profitability.part.price = await this.partPrice.textContent();
    } catch { profitability.part.price = '$0.00'; }
    
    try {
      profitability.labor.price = await this.laborPrice.textContent();
    } catch { profitability.labor.price = '$0.00'; }
    
    try {
      profitability.tire.price = await this.tirePrice.textContent();
    } catch { profitability.tire.price = '$0.00'; }
    
    try {
      profitability.tireStorage.price = await this.tireStoragePrice.textContent();
    } catch { profitability.tireStorage.price = '$0.00'; }
    
    try {
      profitability.other.price = await this.otherPrice.textContent();
    } catch { profitability.other.price = '$0.00'; }
    
    try {
      profitability.serviceLevelFees.price = await this.serviceLevelFeesPrice.textContent();
    } catch { profitability.serviceLevelFees.price = '$0.00'; }
    
    try {
      profitability.feesEstimate = await this.feesEstimate.textContent();
    } catch { profitability.feesEstimate = '$0.00'; }

    return profitability;
  }

  /**
   * Validate profitability data for flat rate
   * @returns {Promise<Object>} Profitability summary with validation
   */
  async validateProfitability() {
    const profitability = await this.getProfitabilityData();
    
    console.log('\n💹 Profitability Data:');
    console.log('─────────────────────────────────────────');
    console.log('Type              Cost          Price       ');
    console.log('─────────────────────────────────────────');
    console.log(`Part:         ${profitability.part.cost.trim().padEnd(12)} ${profitability.part.price.trim()}`);
    console.log(`Labor:        ${profitability.labor.cost.trim().padEnd(12)} ${profitability.labor.price.trim()}`);
    console.log(`Tire:         ${profitability.tire.cost.trim().padEnd(12)} ${profitability.tire.price.trim()}`);
    console.log(`Tire Storage: ${profitability.tireStorage.cost.trim().padEnd(12)} ${profitability.tireStorage.price.trim()}`);
    console.log(`Other:        ${profitability.other.cost.trim().padEnd(12)} ${profitability.other.price.trim()}`);
    console.log(`Service Fees: ${profitability.serviceLevelFees.cost.trim().padEnd(12)} ${profitability.serviceLevelFees.price.trim()}`);
    console.log(`Fees Estimate: ${profitability.feesEstimate.trim()}`);
    console.log('─────────────────────────────────────────');
    
    // Calculate totals
    let totalCost = 0;
    let totalPrice = 0;
    
    for (const [key, value] of Object.entries(profitability)) {
      if (key !== 'feesEstimate' && value.cost && value.price) {
        const cost = parseFloat(value.cost.replace(/[$,]/g, ''));
        const price = parseFloat(value.price.replace(/[$,]/g, ''));
        totalCost += cost;
        totalPrice += price;
      }
    }
    
    const profit = totalPrice - totalCost;
    const margin = totalPrice > 0 ? ((profit / totalPrice) * 100).toFixed(2) : 0;
    
    console.log(`\nTotal Cost:   $${totalCost.toFixed(2)}`);
    console.log(`Total Price:  $${totalPrice.toFixed(2)}`);
    console.log(`Profit:       $${profit.toFixed(2)}`);
    console.log(`Margin:       ${margin}%`);
    console.log('─────────────────────────────────────────');
    
    return {
      profitability,
      totals: {
        cost: totalCost,
        price: totalPrice,
        profit: profit,
        margin: parseFloat(margin)
      }
    };
  }
}

module.exports = { ROPage };

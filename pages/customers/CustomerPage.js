class CustomerPage {
  constructor(page) {
    this.page = page;
    
    // Navigation
    this.customersMenuItem = page.locator('a[href="#/customers/customers"]');
    this.addCustomerButton = page.locator("//span[@class='font-bold']");
    
    // Top Navigation Quick Add
    this.plusButton = page.locator('#navbarDropdown');
    this.customerQuickAddOption = page.locator('.ui-g-4').first();
    
    // Customer Form Fields
    this.firstNameInput = page.locator("//div[@class='add-dialog']//input[@id='first-name']");
    this.lastNameInput = page.locator("//div[@class='add-dialog']//input[@id='last-name']");
    this.displayNameInput = page.locator("//div[@class='add-dialog']//input[@id='display-name']");
    this.phoneInput = page.locator("//div[@class='add-dialog']//input[@id='phone-0']");
    this.emailInput = page.locator("//div[@class='add-dialog']//input[@id='email-0']");
    
    // Buttons
    this.saveButton = page.locator("//span[normalize-space()='Save']");
    
    // Success Message
    this.successMessage = page.locator("//div[@class='col-12 status pl-0 mb-2']");
    this.successDialog = page.locator('.p-dialog-content');
    this.closeDialogButton = page.locator("//button//*[contains(@class,'dialog-header-close')]");
    
    // From ObjectsCustomerCreate.java - Line by line mapping
    this.add_button = page.locator("//i[contains(@class,'fas fa-plus-circle')]");
    this.add_customer = page.locator("//*[@id='add-menu-item-Customer']");
    this.create_appointment = page.locator("#add-menu-item-Appointment");
    this.create_vehicle = page.locator("#add-menu-item-Vehicle");
    
    this.appointmentSearchCust = page.locator("//input[@id='ac-appt-customer']");
    this.appointmentCreateCust = page.locator("//*[@id='btn-appt-create-customer']");
    this.VehicleCreateCust = page.locator("//span[@id='create-customer']");
    
    this.first_name = page.locator("//div[@class='add-dialog']//input[@id='first-name']");
    this.input_fleet_name = page.locator("//*[@class='add-dialog']//input[@id='fleet-name']");
    this.CompanyNameDropdown = page.locator("//input[@id='company-name-dropdown']");
    this.SelectCompanyNameDropdown = page.locator("//li[@id='item-company-name-dropdown0']");
    
    this.AddOnotherPhone = page.locator("//span[text()='Add another phone']");
    this.ClickCommTypeList = page.locator("//*[@id='d-open-phone-type-1']");
    this.SelectPhoneTypeLandline = page.locator("//li[@id='item-phone-type-11']");
    this.DropdownPhoneType0 = page.locator("//*[@id='d-open-phone-type-0']");
    this.ButtonLandline0 = page.locator("//*[@id='item-phone-type-01']");
    
    this.PhoneTextField = page.locator("//div[@class='add-dialog']//input[@id='phone-0']");
    this.input_Landline = page.locator("//div[@class='add-dialog']//input[@id='phone-1']");
    this.input_Landline_lable = page.locator("//div[@class='add-dialog']//input[@id='phone-label-1']");
    this.input_email = page.locator("//div[@class='add-dialog']//input[@id='email-0']");
    this.input_email_1 = page.locator("//div[@class='add-dialog']//input[@id='email-1']");
    this.add_another_email = page.locator("//*[contains(text(),'Add another email')]");
    this.input_email_lable = page.locator("//input[@id='email-label-0']");
    
    this.SaveAppointmentButton = page.locator("//button[@id='btn-save']");
    this.CancelCustomerButton = page.locator("//button[@id='btn-cancel']");
    this.ClosedDialogAfterSave = page.locator("//button//*[contains(@class,'dialog-header-close')]");
    
    this.FirstNameRequired = page.locator("(//*[@class='add-dialog']//div[@id='error-first-name'])[1]");
    this.LastNameRequired = page.locator("(//div[@id='error-last-name'])[1]");
    this.input_displayName = page.locator("//div[@class='add-dialog']//input[@id='display-name']");
    this.errorDisplayName = page.locator("//div[@class='add-dialog']//div[@id='error-display-name']");
    
    this.CompanyName = page.locator("//div[@class='add-dialog']//input[@id='company-name-dropdown']");
    this.CompanyNameOpt = page.locator("//p[contains(@class,'customer-name-suggestion')]");
    
    this.AppointmentTitle = page.locator("/html/body/p-dynamicdialog/div[2]/div/app-add-dialog/div/div/div[1]/div/div[2]/div[1]/div/div");
    this.AppoinementModalClosed = page.locator("//div[@class='width-45']//i[1]");
    
    this.MainMenuCustomers = page.locator("//a[@href='#/customers/customers']");
    this.ListCreateCustomerButton = page.locator("(//*[@class='flex-end-center']//button[contains(@class,'btn btn-primary btn-submit')])[2]");
    
    this.Clickonshowmore = page.locator("//span[text()=' Show More ']");
    this.ClicTaxExempt = page.locator("//*[@id='tax-exempt']/div/label/span");
    this.ClicTaxExemptDropdown = page.locator("//*[@id='placeholder-tax-exempt-reason']");
    this.SelectTaxExemptReason = page.locator("//*[@id='item-tax-exempt-reason0']");
    
    this.SelectAddTag = page.locator("//div[@id='btn-add-customer-update-tags']/span");
    this.SelectTag = page.locator("//div[contains(@class,'tag-item')]//span[contains(text(),'automation')]");
    this.SelectTagTextBox = page.locator("(//input[contains(@placeholder,'Select tag')])[1]");
    this.CreateTagButton = page.locator("(//span[contains(text(),'Create Tag')])[2]");
    this.SaveTagCheckbox = page.locator("(//label[contains(text(),'Save for future use')])[1]");
    this.SaveTagButton = page.locator("//button[@id='add-new-btn-ac-customer-update-tags']");
    this.SelectAddVehicle = page.locator("//div[@class='box pointer']//i[@class='fal fa-cars']");
    
    // Create Customer From Main Modal
    this.fleet_customer = page.locator("//span[text()='Fleet']");
    this.fleet_name = page.locator("//*[@class='add-dialog']//input[@id='fleet-name']");
    this.Unique_Email_Error = page.locator("//*[@class='add-dialog']//*[@id='error-email-1'][contains(text(),' Add a unique email ')]");
    this.InvalidPhone_Error = page.locator("//*[@class='add-dialog']//*[@id='error-phone-0' and contains(@class,'app-input-error')]");
    
    this.addAnotherPhone = page.locator("//*[@class='add-dialog']//*[@id='add-another-phone']");
    this.DropdownPhoneType1 = page.locator("//*[@class='add-dialog']//*[@id='d-open-phone-type-1']");
    this.ButtonLandline1 = page.locator("//*[@class='add-dialog']//*[@id='item-phone-type-11']");
    this.PhoneTextField2 = page.locator("//*[@class='add-dialog']//*[@id='phone-1']");
    this.UniquePhoneNumberError = page.locator("//*[@class='add-dialog']//*[@id='error-phone-1'][contains(text(),'number')]");
    
    this.MobileType0 = page.locator("//*[@class='add-dialog']//*[@id='item-phone-type-00']");
    this.MobileType1 = page.locator("//*[@class='add-dialog']//*[@id='item-phone-type-10']");
    
    this.ShowMoreButton = page.locator("//*[contains(text(),'Show More')]");
    this.ZipCodeTextField1 = page.locator("//*[@class='add-dialog']//input[@id='zip-1']");
    this.CitySearchField1 = page.locator("//*[@class='add-dialog']//input[@id='city-1']");
    this.ZipCodeTextField2 = page.locator("//*[@class='add-dialog']//input[@id='zip-2']");
    this.CitySearchField2 = page.locator("//*[@class='add-dialog']//input[@id='city-2']");
    
    this.CloseAddCustomerModal = page.locator("//*[@id='close-dialog-icon']");
    this.CustomerButtonHeader = page.locator("//*[@id='main-nav-customers']//*[@href='#/customers/customers']");
    this.CustomerTabButton = page.locator("//*[@class='sec-navbar-link' and @href='#/customers/customers']");
    this.CustomerListTable = page.locator("//*[@class='customer-list-content ui-g-12 border-top-0']");
    
    this.DeferredServiceTab = page.locator("//*[@href='#/customers/deferred-list']");
    this.ServiceList = page.locator("//*[@class='truncate']");
    this.FirstServiceListItem = page.locator("(//*[@id='deferred-service-name'])[1]");
    this.CustomerNamesListInDeferredTab = page.locator("(//*[contains(@class,'deferred-grid-row')]//td)[5]");
    this.DeferredTabCustomerSidePanel = page.locator("//*[contains(@class,'sidebar-container')]//*[contains(@class,'title')][contains(text(),'Deferred')]");
    this.DeferredServiceInSidePanel = page.locator("(//*[@class='deferred-service']//p[contains(text(),'A')])[2]");
    this.SideBarCloseButton = page.locator("(//*[@class='sidebar-wrapper']//i[@id='sidebar-close-icon'])[2]");
    this.DeferredListSortByRONumber = page.locator("//*[contains(@class,'deferred-list')]//th[contains(text(),'RO')]");
  }

  async navigateToCustomers() {
    await this.customersMenuItem.click();
    await this.page.waitForURL('**/customers/customers', { timeout: 30000 });
  }

  async clickAddCustomer() {
    await this.addCustomerButton.waitFor({ state: 'visible', timeout: 10000 });
    await this.page.waitForTimeout(3000);
    await this.addCustomerButton.click({ force: true });
    await this.page.waitForTimeout(2000);
    await this.firstNameInput.waitFor({ state: 'visible', timeout: 10000 });
  }

  async fillCustomerDetails(firstName, lastName, phone, email) {
    await this.firstNameInput.fill(firstName);
    await this.lastNameInput.fill(lastName);
    
    const timestamp = Date.now();
    const uniqueDisplayName = `${firstName}${lastName}_${timestamp}`;
    
    await this.displayNameInput.clear();
    await this.displayNameInput.fill(uniqueDisplayName);
    
    await this.phoneInput.fill(phone);
    await this.emailInput.fill(email);
    
    return uniqueDisplayName;
  }

  async clickSave() {
    // Scroll into view and wait for button
    await this.saveButton.scrollIntoViewIfNeeded({ timeout: 10000 }).catch(() => {});
    await this.page.waitForTimeout(1000); // Wait for any validation/enable logic
    await this.saveButton.click({ force: true, timeout: 30000 });
    await this.page.waitForTimeout(2000);
  }

  async verifySuccessMessage() {
    await this.page.waitForTimeout(2000);
    const dialogVisible = await this.successDialog.isVisible().catch(() => false);
    if (dialogVisible) {
      return true;
    }
    await this.successMessage.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
    return await this.successMessage.isVisible().catch(() => false);
  }

  async getSuccessMessageText() {
    await this.successMessage.waitFor({ state: 'visible', timeout: 10000 });
    await this.page.waitForTimeout(3000);
    return await this.successMessage.textContent();
  }

  async closeSuccessDialog() {
    if (await this.closeDialogButton.isVisible()) {
      await this.closeDialogButton.click();
      await this.page.waitForTimeout(500);
    }
  }

  async createCustomer(firstName, lastName, phone, email) {
    await this.navigateToCustomers();
    await this.clickAddCustomer();
    const displayName = await this.fillCustomerDetails(firstName, lastName, phone, email);
    await this.clickSave();
    return displayName;
  }

  async clickPlusButton() {
    await this.plusButton.waitFor({ state: 'visible', timeout: 10000 });
    await this.plusButton.click();
  }

  async clickCustomerQuickAdd() {
    await this.customerQuickAddOption.waitFor({ state: 'visible', timeout: 10000 });
    await this.customerQuickAddOption.click();
    await this.firstNameInput.waitFor({ state: 'visible', timeout: 10000 });
  }

  async createCustomerFromTopNav(firstName, lastName, phone, email) {
    await this.clickPlusButton();
    await this.clickCustomerQuickAdd();
    const displayName = await this.fillCustomerDetails(firstName, lastName, phone, email);
    await this.clickSave();
    return displayName;
  }
}

module.exports = { CustomerPage };

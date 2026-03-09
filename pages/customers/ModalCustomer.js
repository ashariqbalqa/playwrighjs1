class ModalCustomer {
  constructor(page) {
    this.page = page;
  }

  // From Modal_Customer.java - Methods with dynamic locators
  
  add_customer_modal() {
    return this.page.locator("//div[@class='add-dialog']//div[@class='heading-box']");
  }

  RegularCustomer_SelectCustomerOption_Button() {
    return this.page.locator("//div[@class='add-dialog']//div[@id='0-first']");
  }

  RegularCustomer_FirstName_Input() {
    return this.page.locator("//div[@class='add-dialog']//input[@id='first-name']");
  }

  RegularCustomer_LastName_Input() {
    return this.page.locator("//div[@class='add-dialog']//input[@id='last-name']");
  }

  RegularCustomer_CompanyName_Input() {
    return this.page.locator("//div[@class='add-dialog']//input[@id='company-name-dropdown']");
  }

  // Company Name Creation Flow Elements
  CompanyName_CreateButton() {
    return this.page.locator('#create-btn-company-name-dropdown');
  }

  CompanyName_CreateNewInput() {
    return this.page.getByRole('textbox', { name: 'Create New' });
  }

  CompanyName_SaveButton() {
    return this.page.locator('#add-new-btn-company-name-dropdown');
  }

  CompanyName_CreatedToast() {
    return this.page.getByText('Company created');
  }

  RegularCustomer_DisplayName_Input() {
    return this.page.locator("//div[@class='add-dialog']//input[@id='display-name']");
  }

  RegularCustomer_DisplayNamSuggestion_Input() {
    return this.page.locator("//div[@class='add-dialog']//p[contains(@class,'customer-name-suggestion')]");
  }

  RegularCustomer_Phone_Input() {
    return this.page.locator("//div[@class='add-dialog']//input[@id='phone-0']");
  }

  RegularCustomer_Phone2_Input() {
    return this.page.locator("//div[@class='add-dialog']//input[@id='phone-1']");
  }

  Add_Another_Phone_Button() {
    return this.page.locator("//div[@class='add-dialog']//span[@id='add-another-phone']");
  }

  Add_Another_Email_Button() {
    return this.page.locator("//div[@class='add-dialog']//span[@id='add-another-email']");
  }

  RegularCustomer_Phone_Label() {
    return this.page.locator("//div[@class='add-dialog']//input[@id='phone-label-0']");
  }

  RegularCustomer_Email1_Input() {
    return this.page.locator("//div[@class='add-dialog']//input[@id='email-0']");
  }

  RegularCustomer_Email2_Input() {
    return this.page.locator("//div[@class='add-dialog']//input[@id='email-1']");
  }

  RegularCustomer_Email1_Label() {
    return this.page.locator("//div[@class='add-dialog']//input[@id='email-label-0']");
  }

  Customer_Save_Button() {
    return this.page.locator("//div[contains(@class,'dialog')]//button[contains(@id,'btn-save')]");
  }

  Customer_Cancel_Button() {
    return this.page.locator("//div[@class='add-dialog']//button[@id='btn-cancel']");
  }

  RegularCustomer_CustomerUpdateSave_Button() {
    return this.page.locator("//button[@id='customer-update-btn-save']");
  }

  VehicleNameInSuccessModal() {
    return this.page.locator("(//*[contains(@class,'customer-add')]//*[contains(@class,'row vehicle')]//div[contains(@class,'heading')])[1]");
  }

  RegularCustomer_CustomerAddedSuccessfully_Text() {
    return this.page.locator("//*[contains(@class,'p-dialog-content')]//*[contains(text(),'Customer added  successfully!')]");
  }

  CustomerCreated_Toaster() {
    return this.page.locator("//*[contains(@id,'toast-container')]//*[contains(text(),'Customer created')]");
  }

  RegularCustomer_ShowMore_Button() {
    return this.page.locator("//div[contains(@class,'p-dialog-content')]//span[contains(text(),'Show More')]");
  }

  RegularCustomer_AddTag_Button() {
    return this.page.locator("//div[contains(@class,'p-dialog')]//div[@id='customer-add-tags']/span");
  }

  RegularCustomer_CreateTag_Button() {
    return this.page.locator("(//div[contains(@class,'p-dialog')]//span[contains(text(),'Create Tag')])[1]");
  }

  RegularCustomer_TagName_Input() {
    return this.page.locator("//div[contains(@class,'p-dialog')]//input[@id='ac-']");
  }

  RegularCustomer_TagName0() {
    return this.page.locator("//div[contains(@class,'p-dialog-content')]//*[@id='item-ac-0']");
  }

  RegularCustomer_SaveForFuture_Checkbox() {
    return this.page.locator("(//div[contains(@class,'p-dialog')]//p-checkbox//label[contains(text(),'Save for future use')]/preceding-sibling::div)[2]");
  }

  RegularCustomer_TagSave_Button() {
    return this.page.locator("//div[contains(@class,'p-dialog')]//button[@id='add-new-btn-ac-']");
  }

  RegularCustomer_TagCancel_Input() {
    return this.page.locator("//div[contains(@class,'p-dialog-content')]//button[@id='add-new-btn-ac-']/preceding-sibling::button[text()='Cancel']");
  }

  FleetCustomer_SelectCustomerOption_Button() {
    return this.page.locator("//div[@class='add-dialog']//div[@id='1-first']");
  }

  RegularCustomer_Address_1_Input() {
    return this.page.locator("//*[contains(@class,'add-customer-form')]//input[contains(@id,'address-1')]");
  }

  RegularCustomer_Zip_1_Input() {
    return this.page.locator("//*[contains(@class,'add-customer-form')]//input[@id='zip-1']");
  }

  RegularCustomer_City_1_Input() {
    return this.page.locator("//*[contains(@class,'add-customer-form')]//input[@id='city-1']");
  }
}

module.exports = { ModalCustomer };

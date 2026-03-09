class ScreenCustomer {
  constructor(page) {
    this.page = page;
  }

  // From Screen_Customer.java - Methods for customer screen interactions

  /**
   * RO List Priority Data by priority name
   * Original Java method: ROListPriority_Data(String Priority)
   * Locator: //td[contains(@class,'priority')]//a[contains(text(),'Priority')]
   */
  async ROListPriority_Data(priority, timeout = 10000) {
    const locator = this.page.locator(`//td[contains(@class,'priority')]//a[contains(text(),'${priority}')]`);
    await locator.waitFor({ state: 'visible', timeout });
    return locator;
  }

  async Merge_Customers_button(timeout = 10000) {
    const locator = this.page.locator("//button[contains(@class,'merge-customer')]");
    await locator.waitFor({ state: 'visible', timeout });
    return locator;
  }

  async Search_Customer_input_Field(timeout = 10000) {
    const locator = this.page.locator("//input[@id='customer-list-search']");
    await locator.waitFor({ state: 'visible', timeout });
    return locator;
  }

  async Search_Customer_No_Result_Found(timeout = 10000) {
    const locator = this.page.locator("(//*[@id='customer-list-search-list']//*[contains(text(),'No customers match your search')])[1]");
    await locator.waitFor({ state: 'visible', timeout });
    return locator;
  }

  async Search_Customer_Result_FirstCustomer(timeout = 10000) {
    const locator = this.page.locator("//*[@id='customer-list-search-list']//*[contains(text(),'FirstCustomer')]");
    await locator.waitFor({ state: 'visible', timeout });
    return locator;
  }

  async Customer_Row_VehicleCount(timeout = 10000) {
    const locator = this.page.locator("//*[contains(@class,'customer-list-body')]//td[contains(@class,'vehicleCount')]");
    await locator.waitFor({ state: 'visible', timeout });
    return locator;
  }

  async Customer_Row_VehiclesDetails(timeout = 10000) {
    const locator = this.page.locator("//*[@class='ui-table-tbody']//*[contains(@class,'vehicle ')]");
    await locator.waitFor({ state: 'visible', timeout });
    return locator;
  }

  async Customer_Row_ROCount(timeout = 10000) {
    const locator = this.page.locator("//*[contains(@class,'customer-list-body')]//td[contains(@class,'roCount')]");
    await locator.waitFor({ state: 'visible', timeout });
    return locator;
  }

  // Customer List Row Elements for verification
  async Customer_Row_Name_ByDisplayName(displayName, timeout = 10000) {
    const locator = this.page.locator(`//td[@class='customer-name']//span[contains(text(),'${displayName}')]`);
    await locator.waitFor({ state: 'visible', timeout });
    return locator;
  }

  async Customer_Row_FirstResult_Name(timeout = 10000) {
    const locator = this.page.locator("(//td[@class='customer-name']//span)[1]");
    await locator.waitFor({ state: 'visible', timeout });
    return locator;
  }

  async Customer_Row_FirstResult_Type(timeout = 10000) {
    const locator = this.page.locator("(//td[@class='customer-type'])[1]");
    await locator.waitFor({ state: 'visible', timeout });
    return locator;
  }

  async Customer_Row_FirstResult_Phone(timeout = 10000) {
    const locator = this.page.locator("(//td[contains(@class,'phoneNumber')])[1]");
    await locator.waitFor({ state: 'visible', timeout });
    return locator;
  }

  async Customer_Row_FirstResult_Email(timeout = 10000) {
    const locator = this.page.locator("(//td[contains(@class,'emailAddress')])[1]");
    await locator.waitFor({ state: 'visible', timeout });
    return locator;
  }

  async Customer_Row_FirstResult_Address(timeout = 10000) {
    const locator = this.page.locator("(//td[contains(@class,'address')])[1]");
    await locator.waitFor({ state: 'visible', timeout });
    return locator;
  }

  async Customer_Row_FirstResult_Company(timeout = 10000) {
    const locator = this.page.locator("(//td[contains(@class,'companyName') or contains(@class,'company-name') or contains(@class,'company')])[1]");
    await locator.waitFor({ state: 'visible', timeout });
    return locator;
  }

  // Customer Side Panel Elements
  async CustomerSidePanel_Container(timeout = 10000) {
    const locator = this.page.locator("//*[@id='customer-sidebar']");
    await locator.waitFor({ state: 'visible', timeout });
    return locator;
  }

  async CustomerSidePanel_PersonalInfoTab(timeout = 10000) {
    const locator = this.page.locator("//*[@id='customer-sidebar']//*[contains(text(),'Personal Info')]");
    await locator.waitFor({ state: 'visible', timeout });
    return locator;
  }

  async CustomerSidePanel_EditButton(timeout = 10000) {
    const locator = this.page.locator("//*[@id='customer-sidebar']//button[@id='customer-sidebar-edit-btn']");
    await locator.waitFor({ state: 'visible', timeout });
    return locator;
  }

  async CustomerSidePanel_FirstName_Input(timeout = 10000) {
    const locator = this.page.locator("//*[@id='sidebar-tab-personal']//input[@id='customer-update-firstname']");
    await locator.waitFor({ state: 'visible', timeout });
    return locator;
  }

  async CustomerSidePanel_LastName_Input(timeout = 10000) {
    const locator = this.page.locator("//*[@id='sidebar-tab-personal']//input[@id='customer-update-lastname']");
    await locator.waitFor({ state: 'visible', timeout });
    return locator;
  }

  async CustomerSidePanel_DisplayName_Input(timeout = 10000) {
    const locator = this.page.locator("//*[@id='sidebar-tab-personal']//input[@id='customer-update-displayname']");
    await locator.waitFor({ state: 'visible', timeout });
    return locator;
  }

  async CustomerSidePanel_FleetName_Input(timeout = 10000) {
    const locator = this.page.locator("//*[@id='sidebar-tab-personal']//input[@id='fleet-name']");
    await locator.waitFor({ state: 'visible', timeout });
    return locator;
  }

  async CustomerSidePanel_Phone_Input(timeout = 10000) {
    const locator = this.page.locator("//*[@id='sidebar-tab-personal']//input[@id='phone-0']");
    await locator.waitFor({ state: 'visible', timeout });
    return locator;
  }

  async CustomerSidePanel_Email_Input(timeout = 10000) {
    const locator = this.page.locator("//*[@id='sidebar-tab-personal']//input[@id='email-0']");
    await locator.waitFor({ state: 'visible', timeout });
    return locator;
  }

  async CustomerSidePanel_SaveButton(timeout = 10000) {
    const locator = this.page.locator("//*[@id='customer-sidebar']//button[@id='customer-sidebar-save-btn']");
    await locator.waitFor({ state: 'visible', timeout });
    return locator;
  }

  async CustomerSidePanel_CancelButton(timeout = 10000) {
    const locator = this.page.locator("//*[@id='customer-sidebar']//button[@id='customer-sidebar-cancel-btn']");
    await locator.waitFor({ state: 'visible', timeout });
    return locator;
  }

  async CustomerSidePanel_CloseIcon(timeout = 10000) {
    const locator = this.page.locator("//*[@id='customer-sidebar']//*[@id='sidebar-close-icon']");
    await locator.waitFor({ state: 'visible', timeout });
    return locator;
  }

  async CustomerSidePanel_CustomerType_Display(timeout = 10000) {
    const locator = this.page.locator("//*[@id='sidebar-tab-personal']//*[contains(@class,'customer-type')]");
    await locator.waitFor({ state: 'visible', timeout });
    return locator;
  }
}

module.exports = { ScreenCustomer };

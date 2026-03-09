class ModalCustomerAddedSuccess {
  constructor(page) {
    this.page = page;
    
    // Modal Text Elements
    this.YouCanAddFollowingText = page.locator("//*[@class='customer-add-successfully']//*[contains(text(),'You can also do the following')]");
    
    // Action Buttons in Customer Added Successfully Modal
    this.AddVehicleCAM = page.locator("//*[@class='customer-add-successfully']//*[contains(text(),'Add Vehicles')]");
    this.CreateEstimateCAM = page.locator("//*[@class='customer-add-successfully']//*[contains(text(),'Create Estimate')]");
    this.CreateAppointmentCAM = page.locator("//*[@class='customer-add-successfully']//*[contains(text(),'Schedule Appointment')]");
    this.ScheduleAppointmentButton = page.locator("//*[@class='heading'][contains(text(),'Schedule Appointment')]");
    this.AddFollowupCAM = page.locator("//*[@class='customer-add-successfully']//*[contains(text(),'Add')]/br/..");
    
    // Success Messages
    this.CustomerAddedSuccessfullyText = page.locator("//*[contains(@class,'p-dialog-content')]//*[contains(text(),'Customer added  successfully!')]");
    this.VehicleAddedSuccessfully = page.locator("//*[contains(text(),'Vehicle added  successfully')]");
    this.AppointmentScheduledSuccessfully = page.locator("//*[@class='customer-add-successfully']//*[contains(text(),'Appointment scheduled successfully!')]");
    
    // Customer Name in Modal
    this.CustomerNameInModal = page.locator("//*[contains(@class,'row customer')]//*[@class='heading']");
    
    // Vehicle Name in Customer Modal (2 variations based on format)
    this.VehicleNameInCustomerModal1 = page.locator("//*[@class='customer-add-successfully']//*[contains(text(),'2014 Dodge Durango Limited')]");
    this.VehicleNameInCustomerModal2 = page.locator("//*[@class='customer-add-successfully']//*[contains(text(),'2014 DODGE')]");
    
    // Customer Center Link
    this.OpenCustomerCenterLink = page.locator("(//*[@class='customer-add-successfully']//*[contains(@class,'far fa-edit pointer')])[1]");
    
    // Close Modal
    this.CloseModal = page.locator("//*[contains(@class,'pi pi-times')]");
  }

  async clickAddVehicle() {
    await this.AddVehicleCAM.waitFor({ state: 'visible', timeout: 10000 });
    await this.AddVehicleCAM.click();
  }

  async clickCreateEstimate() {
    await this.CreateEstimateCAM.waitFor({ state: 'visible', timeout: 10000 });
    await this.CreateEstimateCAM.click();
  }

  async clickScheduleAppointment() {
    await this.CreateAppointmentCAM.waitFor({ state: 'visible', timeout: 10000 });
    await this.CreateAppointmentCAM.click();
  }

  async clickAddFollowup() {
    await this.AddFollowupCAM.waitFor({ state: 'visible', timeout: 10000 });
    await this.AddFollowupCAM.click();
  }

  async getCustomerName() {
    await this.CustomerNameInModal.waitFor({ state: 'visible', timeout: 10000 });
    return await this.CustomerNameInModal.textContent();
  }

  async openCustomerCenter() {
    await this.OpenCustomerCenterLink.waitFor({ state: 'visible', timeout: 10000 });
    await this.OpenCustomerCenterLink.click();
  }

  async closeModal() {
    await this.CloseModal.click();
  }

  async verifyYouCanAddFollowingTextDisplayed() {
    return await this.YouCanAddFollowingText.isVisible();
  }

  async verifyAddVehicleButtonDisplayed() {
    return await this.AddVehicleCAM.isVisible();
  }

  async verifyCreateEstimateButtonDisplayed() {
    return await this.CreateEstimateCAM.isVisible();
  }

  async verifyScheduleAppointmentButtonDisplayed() {
    return await this.CreateAppointmentCAM.isVisible();
  }

  async verifyAddFollowupButtonDisplayed() {
    return await this.AddFollowupCAM.isVisible();
  }
}

module.exports = { ModalCustomerAddedSuccess };

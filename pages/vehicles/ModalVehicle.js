class ModalVehicle {
  constructor(page) {
    this.page = page;
    
    // Vehicle Form Input Fields (from Modal_Vehicle.java) - EXACT XPaths
    this.vehicleVinAppt_Button = page.locator("(//div[contains(@class,'p-dialog-content')]//*[contains(@id,'ac-vehicle')])[2]");
    this.AddVehicle_Button = page.locator("//div[contains(@class,'p-dialog-content')]//div[@id='create-vehicle']");
    this.VehicleSave_button = page.locator("//div[contains(@class,'p-dialog-content')]//*[@id='btn-save']");
    
    // Exists Vehicle Dialog - EXACT XPaths from Java (ObjectsCustomerCenter.java)
    this.ExistsVehicle_Select = page.locator("(//*[contains(@class,'columns vehicle-card-title')]//*[@class='p-radiobutton-box'])[1]");
    this.ExistsVehicleCreate_button = page.locator("//button[@id='duplicate-vehicle-btn-cancel']");
    
    // Vehicle Duplication Modal
    this.Vehicle_Duplication_Modal = page.locator("//*[contains(@class,'dialog')]//*[contains(text(),'Vehicle duplication')]");
    this.Vehicle_Duplication_Change_Update_Button = page.locator("//*[contains(@class,'dialog')]//button[contains(text(),'Change & update')]");
    
    // Vehicle Save Additional Buttons
    this.UpdateCarfaxButton = page.locator("//button[contains(text(),'Update (Carfax)')]");
    this.SaveMotorButton = page.locator("//button[contains(text(),'Save (MOTOR)')]");
  }

  // Vehicle Form Input Methods (returns locators) - EXACT XPaths from Modal_Vehicle.java
  Year_Input() {
    return this.page.locator("//div[contains(@class,'p-dialog-content')]//input[@id='v-year']");
  }

  Make_Input() {
    return this.page.locator("//div[contains(@class,'p-dialog-content')]//input[@id='v-make']");
  }

  Make_Model() {
    return this.page.locator("//div[contains(@class,'p-dialog-content')]//input[@id='v-model']");
  }

  VinToAuthorize_Input() {
    return this.page.locator("//div[contains(@class,'p-dialog-content')]//input[@placeholder='VIN']");
  }

  LicensePlate_Input() {
    return this.page.locator("//div[contains(@class,'p-dialog-content')]//input[@id='v-license']");
  }

  VehicleName_Select() {
    return this.page.locator("//div[contains(@class,'p-dialog-content')]//input[@id='v-fleet-vehicle-name']");
  }

  async clickVehicleSave() {
    await this.VehicleSave_button.waitFor({ state: 'visible', timeout: 10000 });
    await this.VehicleSave_button.click();
  }

  async handleExistingVehiclePrompt() {
    try {
      // Wait up to 30 seconds for duplication prompt (matching Java original)
      await this.ExistsVehicle_Select.waitFor({ state: 'visible', timeout: 30000 });
      await this.page.waitForTimeout(2000);
      await this.ExistsVehicle_Select.click();
      await this.page.waitForTimeout(2000);
      await this.ExistsVehicleCreate_button.waitFor({ state: 'visible', timeout: 30000 });
      await this.page.waitForTimeout(2000);
      await this.ExistsVehicleCreate_button.click();
      console.log('Vehicle Already Exists - Selected Existing Vehicle');
      return true;
    } catch (e) {
      // No existing vehicle prompt appeared - new vehicle created
      console.log('Vehicle Added Successfully - No Duplication');
      return false;
    }
  }

  async handleSaveMotorButton() {
    try {
      // Check if Save (MOTOR) button appears after vehicle save
      await this.SaveMotorButton.waitFor({ state: 'visible', timeout: 10000 });
      console.log('✓ Save (MOTOR) button is visible');
      await this.page.waitForTimeout(1000);
      await this.SaveMotorButton.click();
      console.log('✓ Clicked Save (MOTOR) button');
      return true;
    } catch (e) {
      // Save (MOTOR) button did not appear
      console.log('✓ Save (MOTOR) button not present - skipping');
      return false;
    }
  }

  async isVehicleDuplicationModalDisplayed() {
    try {
      await this.Vehicle_Duplication_Modal.waitFor({ state: 'visible', timeout: 5000 });
      return true;
    } catch (e) {
      return false;
    }
  }

  async clickChangeAndUpdate() {
    await this.Vehicle_Duplication_Change_Update_Button.waitFor({ state: 'visible', timeout: 10000 });
    await this.Vehicle_Duplication_Change_Update_Button.click();
  }
}

module.exports = { ModalVehicle };

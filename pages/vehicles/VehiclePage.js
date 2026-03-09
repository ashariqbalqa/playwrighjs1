const VehicleDataGenerator = require('../../utilities/vehicleDataGenerator');

class VehiclePage {
  constructor(page) {
    this.page = page;
    
    // Top Navigation Quick Add
    this.plusButton = page.locator('#navbarDropdown');
    this.vehicleQuickAddOption = page.locator('.Vehicle > .ui-g-4');
    
    // Buttons
    this.addVehiclesButton = page.getByText('Add Vehicles');
    this.saveButton = page.locator('#btn-save');
    this.cancelButton = page.getByRole('button', { name: 'Cancel' });
    
    // Customer Search (for top nav flow)
    this.customerSearchInput = page.getByRole('textbox', { name: 'Search customer *' });
    
    // Vehicle Search
    this.vehicleSearchInput = page.getByRole('textbox', { name: 'Search license plate, VIN, or' });
    
    // Create Manually Button
    this.createManuallyButton = page.locator('#create-vehicle');
    
    // Form Fields (after vehicle selected or manual creation)
    this.yearInput = page.getByRole('textbox', { name: 'Year *' });
    this.makeInput = page.getByRole('textbox', { name: 'Make *' });
    this.modelInput = page.getByRole('textbox', { name: 'Model *' });
    this.vinInput = page.locator('input#v-vin').last();
    this.licensePlateInput = page.getByRole('textbox', { name: 'License Plate' });
    this.registrationStateInput = page.locator('input[placeholder*="Registration State"], input[name="registrationState"]');
    this.engineInput = page.getByRole('textbox', { name: 'Engine' });
    this.transmissionDropdown = page.locator('span:has-text("Transmission"), [id*="transmission"]').first();
    this.transmissionAutomaticOption = page.locator('li:has-text("Automatic")').first();
    this.transmissionManualOption = page.locator('li:has-text("Manual")').first();
    this.mileageInput = page.getByRole('textbox', { name: 'Mileage' });
    this.unitsDropdown = page.locator('span:has-text("Units"), [id*="units"]').first();
    this.milesUnitOption = page.locator('li:has-text("Miles")').first();
    this.kilometersUnitOption = page.locator('li:has-text("Kilometers")').first();
    this.vehicleNameInputclick = page.locator("//div[contains(@class,'p-dialog')]//app-input[@id='v-fleet-vehicle-name']//label");
    this.vehicleNameInput = page.locator("//div[contains(@class,'p-dialog')]//input[@id='v-fleet-vehicle-name']")
    
    // Vehicle Button in RO
    this.vehicleButton = page.locator('button:has-text("Vehicle"), [class*="vehicle-button"]');
    this.addVehicleButton = page.locator('#estimate-add-vehicle');
    
    // Matching Vehicles Dialog
    this.matchingVehiclesRadioButton = page.locator('input[type="radio"][name*="matching"], input[type="radio"][name*="vehicle"]').first();
    this.createNewVehicleButton = page.locator('button:has-text("Create New Vehicle"), button:has-text("Create new vehicle")');
    
    // Success Message
    this.vehicleSuccessMessage = page.locator("text=Vehicle added successfully!");
    this.vehicleCreatedAlert = page.locator('text=Vehicle created');
    this.toasterMessage = page.locator('.p-toast-message-content, .p-toast-detail, [role="alert"]');
  }

  async clickAddVehicles() {
    await this.addVehiclesButton.waitFor({ state: 'visible', timeout: 10000 });
    await this.addVehiclesButton.click();
    await this.vehicleSearchInput.waitFor({ state: 'visible', timeout: 10000 });
  }

  async searchVehicle(searchTerm) {
    // Ensure input is ready and interactable
    await this.vehicleSearchInput.waitFor({ state: 'visible', timeout: 15000 });
    await this.vehicleSearchInput.click(); // Ensure it's focused
    await this.vehicleSearchInput.fill(''); // Clear any existing text
    await this.vehicleSearchInput.pressSequentially(searchTerm);
    await this.page.waitForTimeout(2000); // Wait for search results to load
  }

  async selectVehicleFromResults(vehicleText) {
    // Use a more flexible text match instead of strict regex
    const vehicleOption = this.page.getByRole('listitem').filter({ hasText: vehicleText }).first();
    await vehicleOption.waitFor({ state: 'visible', timeout: 10000 });
    await vehicleOption.click();
    // Wait for year input to be populated (indicates form is ready)
    await this.yearInput.waitFor({ state: 'visible', timeout: 10000 });
  }

  async fillVehicleDetails(vin = '', licensePlate = '', mileage = '') {
    if (vin) {
      await this.vinInput.fill(vin);
    }
    if (licensePlate) {
      await this.licensePlateInput.fill(licensePlate);
    }
    if (mileage) {
      await this.mileageInput.fill(mileage);
    }
  }

  async clickSave() {
    await this.saveButton.click();
    await this.page.waitForTimeout(2000); // Wait for save operation
  }

  async verifyVehicleSuccessMessage() {
    try {
      await this.vehicleSuccessMessage.waitFor({ state: 'visible', timeout: 10000 });
      return true;
    } catch {
      return false;
    }
  }

  async getVehicleSuccessMessageText() {
    await this.vehicleSuccessMessage.waitFor({ state: 'visible', timeout: 10000 });
    return await this.vehicleSuccessMessage.textContent();
  }

  async verifyVehicleCreatedAlert() {
    try {
      await this.vehicleCreatedAlert.waitFor({ state: 'visible', timeout: 5000 });
      return true;
    } catch {
      return false;
    }
  }

  async verifyToasterMessage() {
    try {
      await this.toasterMessage.waitFor({ state: 'visible', timeout: 10000 });
      return true;
    } catch {
      return false;
    }
  }

  async getToasterMessageText() {
    await this.toasterMessage.waitFor({ state: 'visible', timeout: 10000 });
    return await this.toasterMessage.textContent();
  }

  async addVehicle(searchTerm, vehicleText, vin = '', licensePlate = '', mileage = '') {
    await this.clickAddVehicles();
    await this.searchVehicle(searchTerm);
    await this.selectVehicleFromResults(vehicleText);
    await this.fillVehicleDetails(vin, licensePlate, mileage);
    await this.clickSave();
  }

  async clickPlusButtonForVehicle() {
    await this.plusButton.waitFor({ state: 'visible', timeout: 10000 });
    await this.plusButton.click();
  }

  async clickVehicleQuickAdd() {
    await this.vehicleQuickAddOption.waitFor({ state: 'visible', timeout: 10000 });
    await this.vehicleQuickAddOption.click();
    // Wait for the modal to be ready
    await this.customerSearchInput.waitFor({ state: 'visible', timeout: 10000 });
  }

  async searchAndSelectCustomer(customerName) {
    await this.customerSearchInput.pressSequentially(customerName);
    await this.page.waitForTimeout(2000); // Wait for search results to load
    
    // Select the first matching customer from results
    const customerOption = this.page.getByRole('listitem').filter({ hasText: customerName }).first();
    await customerOption.waitFor({ state: 'visible', timeout: 10000 });
    await customerOption.click();
    await this.page.waitForTimeout(3000); // Wait for modal transition
    
    // Wait for vehicle search field to be ready
    await this.vehicleSearchInput.waitFor({ state: 'visible', timeout: 15000 });
  }

  async addVehicleFromTopNav(customerName, searchTerm, vehicleText, vin = '', licensePlate = '', mileage = '') {
    await this.clickPlusButtonForVehicle();
    await this.clickVehicleQuickAdd();
    await this.searchAndSelectCustomer(customerName);
    await this.searchVehicle(searchTerm);
    await this.selectVehicleFromResults(vehicleText);
    await this.fillVehicleDetails(vin, licensePlate, mileage);
    await this.clickSave();
  }

  // ==================== MANUAL VEHICLE CREATION METHODS ====================

  /**
   * Click Vehicle button in RO page
   */
  async clickVehicleButton() {
    await this.vehicleButton.waitFor({ state: 'visible', timeout: 10000 });
    await this.vehicleButton.click();
    await this.page.waitForTimeout(2000);
  }

  /**
   * Click Add Vehicle button
   */
  async clickAddVehicleButton() {
    await this.addVehicleButton.waitFor({ state: 'visible', timeout: 10000 });
    await this.page.waitForTimeout(2000);
    await this.addVehicleButton.click();
    await this.page.waitForTimeout(2000);
  }

  /**
   * Click Create Manually button
   */
  async clickCreateManually() {
    // await this.vehicleSearchInput.click();
    // await this.page.waitForTimeout(500);
    await this.createManuallyButton.waitFor({ state: 'visible', timeout: 10000 });
    await this.createManuallyButton.click();
    await this.page.waitForTimeout(1000);
  }

  /**
   * Fill complete vehicle details manually
   * @param {Object} vehicleData - Vehicle data object
   */
  async fillCompleteVehicleDetails(vehicleData) {
    // Fill Year
    if (vehicleData.year) {
      await this.yearInput.click();
      await this.yearInput.fill(vehicleData.year);
    }

    // Fill Make
    if (vehicleData.make) {
      await this.makeInput.click();
      await this.makeInput.fill(vehicleData.make);
    }

    // Fill Model
    if (vehicleData.model) {
      await this.modelInput.click(); // Click another field to trigger model field
      await this.modelInput.fill(vehicleData.model);
    }

    // // Fill VIN
    // if (vehicleData.vin) {
    //   await this.vinInput.click();
    //   await this.vinInput.fill(vehicleData.vin);
    // }

    // // Fill License Plate
    // if (vehicleData.licensePlate) {
    //   await this.licensePlateInput.click();
    //   await this.licensePlateInput.fill(vehicleData.licensePlate);
    // }

    // // Fill Registration State
    // if (vehicleData.registrationState) {
    //   await this.registrationStateInput.click();
    //   await this.registrationStateInput.fill(vehicleData.registrationState);
    // }

    // // Fill Engine
    // if (vehicleData.engine) {
    //   await this.engineInput.click();
    //   await this.engineInput.fill(vehicleData.engine);
    // }

    // // Select Transmission
    // if (vehicleData.transmission) {
    //   await this.transmissionDropdown.click();
    //   await this.page.waitForTimeout(500);
    //   if (vehicleData.transmission.toLowerCase() === 'automatic') {
    //     await this.transmissionAutomaticOption.click();
    //   } else if (vehicleData.transmission.toLowerCase() === 'manual') {
    //     await this.transmissionManualOption.click();
    //   }
    // }

    // // Fill Mileage
    // if (vehicleData.mileage) {
    //   await this.mileageInput.click();
    //   await this.mileageInput.fill(vehicleData.mileage);
    // }

    // // Select Units (Miles)
    // if (vehicleData.units || !vehicleData.units) {
    //   await this.unitsDropdown.click();
    //   await this.page.waitForTimeout(500);
    //   await this.milesUnitOption.click();
    // }

    // Fill Vehicle Name
    if (vehicleData.vehicleName) {
      await this.vehicleNameInputclick.click();
      await this.vehicleNameInput.fill(vehicleData.vehicleName);
    }

    await this.page.waitForTimeout(1000);
  }

  /**
   * Handle matching vehicles dialog if it appears
   */
  async handleMatchingVehiclesDialog() {
    try {
      // Check if matching vehicles dialog appears
      const isDialogVisible = await this.matchingVehiclesRadioButton.isVisible({ timeout: 5000 }).catch(() => false);
      
      if (isDialogVisible) {
        console.log('Matching vehicles found for other customers - creating new vehicle');
        await this.matchingVehiclesRadioButton.click();
        await this.page.waitForTimeout(500);
        await this.createNewVehicleButton.click();
        await this.page.waitForTimeout(2000);
      } else {
        console.log('Unique Vehicle VIN - no matching vehicles dialog');
      }
    } catch (error) {
      console.log('No matching vehicles dialog appeared');
    }
  }

  /**
   * Add a new vehicle with unique details (complete flow from RO page)
   * This method replicates the Katalon test flow
   */
  async addNewVehicleWithUniqueDetails() {
    // Generate unique vehicle data
    const vehicleData = VehicleDataGenerator.generateCompleteVehicleData();
    
    // Store in global for reference
    global.vehicleYear = vehicleData.year;
    global.vehicleModel = vehicleData.model;
    global.vehicleVin = vehicleData.vin;
    global.vehicleLicensePlate = vehicleData.licensePlate;
    global.vehicleName = vehicleData.vehicleName;
    global.registrationState = vehicleData.registrationState;
    global.vehicleMake = vehicleData.make;
    global.vehicleMileage = vehicleData.mileage;
    global.vehicleEngine = vehicleData.engine;
    global.vehicleTransmission = vehicleData.transmission;
    
    console.log('Creating vehicle with data:', vehicleData);
    
    // Step 1: Click Vehicle button
    //await this.clickVehicleButton();
    
    // Step 2: Click Add Vehicle button
    await this.clickAddVehicleButton();
    
    // Step 3: Click Create Manually
    await this.clickCreateManually();
    
    // Step 4: Fill all vehicle details
    await this.fillCompleteVehicleDetails(vehicleData);
    
    // Step 5: Click Save
    await this.clickSave();

    await this.verifyVehicleSuccessMessage();
    
    // Step 6: Wait for save operation
    //await this.page.waitForTimeout(5000);
    
    // Step 7: Handle matching vehicles dialog if it appears
    //await this.handleMatchingVehiclesDialog();
    
    console.log(`Vehicle created: ${vehicleData.year} ${vehicleData.make} ${vehicleData.model}`);
    console.log(`Vehicle Name: ${vehicleData.vehicleName}`);
    
    return vehicleData;
  }
}

module.exports = { VehiclePage };

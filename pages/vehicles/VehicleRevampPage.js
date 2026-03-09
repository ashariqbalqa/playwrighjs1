const { expect } = require("@playwright/test");

/**
 * Vehicle Revamp Page Object Model
 * Used for Vehicle Experience Revamp flows (e.g. customer search, edit validation).
 */
class VehicleRevampPage {
  constructor(page) {
    this.page = page;

    // Customer list search - id exists on both wrapper and input; use second match (input at index 1)
    this.customerListSearch = page.locator("#customer-list-search").nth(1);

    // Customer row: td.fullname containing the customer name (e.g. "Vehicle Revamp")
    this.customerRowByName = (name) =>
      page.locator("td.fullname").filter({ hasText: name }).locator("div.pointer");

    // Vehicles tab in tabview
    this.vehiclesTab = page.locator("span.p-tabview-title").filter({ hasText: "Vehicles" });

    // Edit Vehicle Details button (icon with tooltip)
    this.editVehicleButton = page.locator('[ptooltip="Edit Vehicle Details"]');

    // Customers list (p-table.customers-list) - wait for visible after navigateToCustomers before search
    this.customersTable = page.locator("p-table.customers-list");

    // UV002: Vehicle name dropdown (expand to show vehicle name input)
    this.sideVehicleNameDropdown = page.locator("div.side-vehicle-name");
    // Vehicle name input (exposed to customers)
    this.vehicleNameInput = page.locator("#vehicle-fleet-name0");
    // Save vehicle button
    this.vehicleSaveButton = page.locator("#vehicle-update-btn-save0");
    // Vehicle name display text (p inside side-vehicle-name) for validation
    this.sideVehicleNameText = page.locator("div.side-vehicle-name p.font-16");
    // Vehicle name in table (td.vehicle cell)
    this.vehicleNameInTable = page.locator("td.vehicle div");
    // Sidebar close button
    this.sidebarCloseButton = page.locator("#sidebar-close-icon");

    // UV003: Vehicle details read-only fields (make/model/year/VIN - not editable)
    this.vehicleYearInput = page.locator("#vehicle-update-year0");
    this.vehicleMakeInput = page.locator("#vehicle-update-make0");
    this.vehicleModelInput = page.locator("#vehicle-update-model0");
    this.vehicleVinInput = page.locator("#vehicle-update-vin0");
    // Year/make/model are inside a wrapper with pointer-events-none (not editable)
    this.vehicleYearInputWrapper = page.locator(".pointer-events-none #vehicle-update-year0");
    this.vehicleMakeInputWrapper = page.locator(".pointer-events-none #vehicle-update-make0");
    this.vehicleModelInputWrapper = page.locator(".pointer-events-none #vehicle-update-model0");

    // UV0045: Edit Vehicle modal – content is inside a PrimeNG dialog (div[role="dialog"]), NOT an iframe.
    // Match only the dialog that contains the vehicle detail body (avoids matching other dialogs when multiple are present).
    this.editModalDialog = page.locator('div[role="dialog"]').filter({ has: page.locator(".vehicle-detail-container__body") });
    this.editModalContainer = this.editModalDialog.locator(".vehicle-detail-container__body");
    // Field inputs: use input/textarea so we match the form control, not the wrapper component (ids can appear on both)
    this.editYearInput = this.editModalContainer.locator("input#year-dropdown");
    this.editMakeInput = this.editModalContainer.locator("input#make-dropdown");
    this.editModelInput = this.editModalContainer.locator("input#model-dropdown");
    this.editTrimInput = this.editModalContainer.locator("input#trim-dropdown");
    this.editVinBoxes = this.editModalContainer.locator("app-vin-input input.vin-box");
    // Make dropdown options (visible when make-dropdown is opened) – list items in dialog/overlay
    this.editMakeDropdownOptions = this.editModalDialog.locator("li[id^='item-make-dropdown']");
    this.editLicensePlateInput = this.editModalContainer.locator('input[formcontrolname="licensePlate"]');
    this.editRegistrationStateInput = this.editModalContainer.locator("input#registrationState");
    this.editEngineInput = this.editModalContainer.locator("input#engine-dropdown");
    this.editMileageInput = this.editModalContainer.locator("#mileage-Input");
    this.editUnitsInput = this.editModalContainer.locator("input#units-dropdown");
    this.editTransmissionInput = this.editModalContainer.locator("input#transmission-dropdown");
    this.editDriveTypeInput = this.editModalContainer.locator("input#drive-type-dropdown");
    // Color: revamp modal uses .custom-color-input and input.input-text-input with placeholder "Select color" (no id)
    this.editColorInput = this.editModalContainer.locator(".form-field.color-field input.input-text-input");
    this.editNotesTextarea = this.editModalContainer.locator('textarea[formcontrolname="notes"]');
    // Add Tags button in edit modal (icon-button with "Add Tags" text)
    this.editAddTagsButton = this.editModalContainer.locator("button.icon-button").filter({ hasText: "Add Tags" });
    // Update Vehicle button in edit modal (in .footer-actions, sibling to body — scope to dialog)
    this.editUpdateVehicleButton = this.editModalDialog.locator("button.btn.primary-btn").filter({ hasText: "Update Vehicle" });
    // Add Vehicle button – on the page (vehicle side list), NOT inside the Edit Vehicle dialog; opens New Vehicle modal
    this.addVehicleButton = page.locator("#vehicle-update-btn-add");
    // Edit modal close button (X icon in header)
    this.editModalCloseButton = this.editModalDialog.locator(".fal.fa-times.vehicle-detail-container__close");

    // UV0045: New Vehicle modal – container (Add New Vehicle dialog; different from Edit modal)
    this.newVehicleModalContainer = page.locator(".vehicle-add-container");
    // Wait for modal by header or section inside this container
    this.newModalSearchByLicenseSection = this.newVehicleModalContainer.locator("h3.form-section__title").filter({ hasText: "Search by License Plate" });
    this.newModalSpecifyDetailsSection = this.newVehicleModalContainer.locator("h3.form-section__title").filter({ hasText: "Specify Vehicle Details" });
    // UV0045: Expected label texts to validate in New Vehicle modal (excludes Mileage, Units, Drive Type, Color, Notes, Add Tags)
    this.expectedNewModalLabelTexts = [
      "Year",
      "Make",
      "Model",
      "Trim",
      "VIN",
      "License Plate",
      "Registration State/Province",
      "Engine",
    ];
  }

  /**
   * Wait for customers list table to be visible (call after navigateToCustomers, before searchCustomerAndPressEnter).
   * Uses p-table.customers-list from the customers list page.
   * @param {number} timeout - Wait timeout in ms
   */
  async waitForCustomersTable(timeout = 10000) {
    await this.customersTable.waitFor({ state: "visible", timeout });
  }

  /**
   * Click the sidebar close button. Waits for button visible (max 1s), then clicks.
   */
  async clickSidebarClose() {
    await this.sidebarCloseButton.waitFor({ state: "visible", timeout: 1000 });
    await this.sidebarCloseButton.click();
  }

  /**
   * Click customer row by name (e.g. "Vehicle Revamp"). Waits for row visible (max 1s), then clicks.
   * @param {string} name - Customer display name
   */
  async clickCustomerRowByName(name) {
    await this.customerRowByName(name).waitFor({ state: "visible", timeout: 1000 });
    await this.customerRowByName(name).click();
  }

  /**
   * Click Vehicles tab. Waits for tab visible (max 1s), then clicks.
   */
  async clickVehiclesTab() {
    await this.vehiclesTab.waitFor({ state: "visible", timeout: 1000 });
    await this.vehiclesTab.click();
  }

  /**
   * Wait for customer row by name to be visible (e.g. after search).
   * @param {string} name - Customer display name (e.g. 'Vehicle Revamp')
   * @param {number} timeout - Wait timeout in ms
   */
  async waitForCustomerRowByName(name, timeout = 20000) {
    await this.customerRowByName(name).waitFor({ state: "visible", timeout });
  }

  /**
   * Wait for customer list search field to be visible.
   * @param {number} timeout - Wait timeout in ms
   * @returns {Promise<Locator>} The customer list search locator
   */
  async waitForCustomerListSearch(timeout = 10000) {
    await this.customerListSearch.waitFor({ state: "visible", timeout });
    return this.customerListSearch;
  }

  /**
   * Search for a customer by name, then press Enter.
   * Small waits between actions so it works when not running in debug.
   * @param {string} searchText - Text to search (e.g. 'Vehicle Revamp')
   * @param {number} timeout - Wait timeout for search field
   * @param {number} actionDelayMs - Delay in ms between actions (default 200)
   */
  async searchCustomerAndPressEnter(searchText, timeout = 10000, actionDelayMs = 300) {
    await this.waitForCustomerListSearch(timeout);
    await this.customerListSearch.clear();
    await this.page.waitForTimeout(actionDelayMs);
    await this.customerListSearch.fill(searchText);
    await this.page.waitForTimeout(actionDelayMs);
    // Remove first character from left side: go to start then press Backspace
    //await this.customerListSearch.press("Home");
    await this.page.waitForTimeout(1000);
    await this.customerListSearch.press("Backspace");
    await this.page.waitForTimeout(1500);
    await this.customerListSearch.press("Enter");
  }

  /**
   * Search for a customer by display name (fills only; no Enter).
   * @param {string} customerDisplayName - Display name to search
   * @param {number} timeout - Wait timeout for search field
   */
  async searchCustomer(customerDisplayName, timeout = 10000) {
    await this.waitForCustomerListSearch(timeout);
    await this.customerListSearch.clear();
    await this.customerListSearch.fill(customerDisplayName);
  }

  // --- UV0045: Edit Vehicle modal and New Vehicle modal ---

  /**
   * Click Edit Vehicle Details button to open Edit Vehicle modal. Waits for button visible (max 1s), then clicks.
   */
  async clickEditVehicleButton() {
    await this.editVehicleButton.waitFor({ state: "visible", timeout: 1000 });
    await this.editVehicleButton.click();
  }

  /**
   * Wait for Edit Vehicle modal to be visible (year dropdown present).
   * @param {number} timeout - Wait timeout in ms (default 5000)
   */
  async waitForEditModalVisible(timeout = 5000) {
    await this.editYearInput.waitFor({ state: "visible", timeout });
  }

  /**
   * Fill Mileage in Edit Vehicle modal. Waits for mileage input visible (max 1s), then fills value.
   * @param {string} value - Mileage value to enter
   */
  async fillEditMileage(value) {
    await this.editMileageInput.waitFor({ state: "visible", timeout: 1000 });
    await this.editMileageInput.fill(value);
  }

  /**
   * Open Make dropdown and select a random option. Waits for make input (1s), clicks to open, then selects random visible option.
   */
  async selectEditMakeRandom() {
    await this.editMakeInput.waitFor({ state: "visible", timeout: 1000 });
    await this.editMakeInput.click();
    await this.page.waitForTimeout(300);
    await this.editMakeDropdownOptions.first().waitFor({ state: "visible", timeout: 5000 });
    const count = await this.editMakeDropdownOptions.count();
    const idx = count > 0 ? Math.floor(Math.random() * count) : 0;
    await this.editMakeDropdownOptions.nth(idx).click();
  }

  /**
   * Fill Year in Edit Vehicle modal (autocomplete). Waits for year input (1s), then fills and optionally selects first match.
   * @param {string} value - Year value (e.g. "2022")
   */
  async fillEditYear(value) {
    await this.editYearInput.waitFor({ state: "visible", timeout: 1000 });
    await this.editYearInput.clear();
    await this.editYearInput.fill(value);
    await this.page.waitForTimeout(400);
    const yearOption = this.editModalDialog.locator("li[id^='item-year-dropdown']").filter({ hasText: value }).first();
    if (await yearOption.isVisible().catch(() => false)) await yearOption.click();
  }

  /**
   * Fill Model in Edit Vehicle modal (autocomplete input). Waits for model input (1s), then fills value.
   * @param {string} value - Model value (e.g. "118i")
   */
  async fillEditModel(value) {
    await this.editModelInput.waitFor({ state: "visible", timeout: 1000 });
    await this.editModelInput.clear();
    await this.editModelInput.fill(value);
    await this.page.waitForTimeout(400);
    const modelOption = this.editModalDialog.locator("li[id^='item-model-dropdown']").first();
    if (await modelOption.isVisible().catch(() => false)) await modelOption.click();
  }

  /**
   * Fill VIN in Edit Vehicle modal (17 single-char boxes). Waits for first box visible (1s), then fills each of 17 characters.
   * @param {string} vin17 - Exactly 17-character VIN (no I, O, Q)
   */
  async fillEditVin(vin17) {
    const normalized = String(vin17).replace(/\s/g, "").toUpperCase();
    if (normalized.length !== 17) throw new Error("VIN must be 17 characters");
    await this.editVinBoxes.first().waitFor({ state: "visible", timeout: 1000 });
    for (let i = 0; i < 17; i++) {
      await this.editVinBoxes.nth(i).fill(normalized[i]);
    }
  }

  /**
   * Click Update Vehicle button in Edit Vehicle modal. Waits for button visible (max 1s), then clicks.
   */
  async clickUpdateVehicle() {
    await this.editUpdateVehicleButton.waitFor({ state: "visible", timeout: 2000 });
    await this.editUpdateVehicleButton.click();
  }

  /**
   * Close Edit Vehicle modal by clicking the close (X) button. Waits for button visible (max 1s), then clicks.
   */
  async clickEditModalCloseButton() {
    await this.editModalCloseButton.waitFor({ state: "visible", timeout: 1000 });
    await this.editModalCloseButton.click();
  }

  /**
   * Get VIN string from the 17 VIN box inputs in Edit modal.
   * @returns {Promise<string>} 17-character VIN
   */
  async getEditVinValue() {
    const boxes = this.editVinBoxes;
    const count = await boxes.count();
    let vin = "";
    for (let i = 0; i < count && i < 17; i++) {
      vin += (await boxes.nth(i).inputValue()) || "";
    }
    return vin;
  }

  /**
   * Wait for all Edit Vehicle modal form fields to be visible (throws on timeout if any is missing).
   * @param {number} timeout - Wait timeout in ms (default 5000)
   */
  async waitForEditModalFieldsVisible(timeout = 5000) {
    await Promise.all([
      this.editYearInput.waitFor({ state: "visible", timeout }),
      this.editMakeInput.waitFor({ state: "visible", timeout }),
      this.editModelInput.waitFor({ state: "visible", timeout }),
      this.editTrimInput.waitFor({ state: "visible", timeout }),
      this.editVinBoxes.first().waitFor({ state: "visible", timeout }),
      this.editLicensePlateInput.waitFor({ state: "visible", timeout }),
      this.editRegistrationStateInput.waitFor({ state: "visible", timeout }),
      this.editEngineInput.waitFor({ state: "visible", timeout }),
      this.editMileageInput.waitFor({ state: "visible", timeout }),
      this.editUnitsInput.waitFor({ state: "visible", timeout }),
      this.editTransmissionInput.waitFor({ state: "visible", timeout }),
      this.editDriveTypeInput.waitFor({ state: "visible", timeout }),
      this.editColorInput.waitFor({ state: "visible", timeout }),
      this.editNotesTextarea.waitFor({ state: "visible", timeout }),
      this.editAddTagsButton.waitFor({ state: "visible", timeout }),
    ]);
  }

  /**
   * Capture all Edit Vehicle modal field values (for comparison with New Vehicle modal).
   * Waits for all form fields to be visible within timeout; throws if any element is not visible.
   * @param {number} timeout - Wait timeout in ms for visibility of all fields (default 5000)
   * @returns {Promise<Object>} Object with keys: year, make, model, trim, vin, licensePlate, registrationState, engine, mileage, units, transmission, driveType, color, notes; addTagsPresent boolean
   */
  async getEditModalFieldValues(timeout = 5000) {
    await this.waitForEditModalFieldsVisible(timeout);
    const vin = await this.getEditVinValue();
    return {
      year: await this.editYearInput.inputValue(),
      make: await this.editMakeInput.inputValue(),
      model: await this.editModelInput.inputValue(),
      trim: await this.editTrimInput.inputValue(),
      vin,
      licensePlate: await this.editLicensePlateInput.inputValue(),
      registrationState: await this.editRegistrationStateInput.inputValue(),
      engine: await this.editEngineInput.inputValue(),
      mileage: await this.editMileageInput.inputValue(),
      units: await this.editUnitsInput.inputValue(),
      transmission: await this.editTransmissionInput.inputValue(),
      driveType: await this.editDriveTypeInput.inputValue(),
      color: await this.editColorInput.inputValue(),
      notes: await this.editNotesTextarea.inputValue(),
      addTagsPresent: await this.editAddTagsButton.isVisible(),
    };
  }

  /**
   * Get only the pre-filled fields from Edit modal (Year, Make, Model, Registration State/Province, Mileage, VIN).
   * Year/Make/Model from inputs #year-dropdown, #make-dropdown, #model-dropdown; VIN from 17 vin-box inputs.
   * @param {number} timeout - Wait timeout in ms (default 5000)
   * @returns {Promise<{ year: string, make: string, model: string, registrationState: string, mileage: string, vin: string }>}
   */
  async getEditModalPrefilledFieldValues(timeout = 5000) {
    await this.editYearInput.waitFor({ state: "visible", timeout });
    await this.editMakeInput.waitFor({ state: "visible", timeout });
    await this.editModelInput.waitFor({ state: "visible", timeout });
    await this.editRegistrationStateInput.waitFor({ state: "visible", timeout });
    await this.editMileageInput.waitFor({ state: "visible", timeout });
    await this.editVinBoxes.first().waitFor({ state: "visible", timeout });
    const vin = await this.getEditVinValue();
    return {
      year: (await this.editYearInput.inputValue()).trim(),
      make: (await this.editMakeInput.inputValue()).trim(),
      model: (await this.editModelInput.inputValue()).trim(),
      registrationState: (await this.editRegistrationStateInput.inputValue()).trim(),
      mileage: (await this.editMileageInput.inputValue()).trim(),
      vin: vin.trim(),
    };
  }

  /**
   * Assert that Year, Make, Model, Registration State/Province, Mileage, and VIN are pre-filled in Edit modal.
   * Make/Year/Model are validated from dropdown inputs (#year-dropdown, #make-dropdown, #model-dropdown); VIN from 17 vin-boxes.
   * @param {Object} expect - Playwright expect
   * @param {number} timeout - Wait timeout in ms for fields (default 5000)
   */
  async expectEditModalPrefilledFields(expect, timeout = 5000) {
    const values = await this.getEditModalPrefilledFieldValues(timeout);
    expect(values.year.length, "Year should be pre-filled").toBeGreaterThan(0);
    expect(values.make.length, "Make (dropdown) should be pre-filled").toBeGreaterThan(0);
    expect(values.model.length, "Model should be pre-filled").toBeGreaterThan(0);
    expect(values.registrationState.length, "Registration State/Province should be pre-filled").toBeGreaterThan(0);
    expect(values.mileage.length, "Mileage should be pre-filled").toBeGreaterThan(0);
    expect(values.vin.length, "VIN should be pre-filled").toBe(17);
  }

  /**
   * Click the Add Vehicle button in the Edit modal (opens New Vehicle modal).
   * @param {number} timeout - Wait timeout in ms (default 5000)
   */
  async clickAddVehicleButton(timeout = 5000) {
    await this.addVehicleButton.waitFor({ state: "visible", timeout });
    await this.addVehicleButton.click();
  }

  /**
   * Wait for New Vehicle modal to be visible (Add New Vehicle container, then a known section inside it).
   * @param {number} timeout - Wait timeout in ms (default 5000)
   */
  async waitForNewVehicleModalVisible(timeout = 5000) {
    await this.newVehicleModalContainer.waitFor({ state: "visible", timeout });
    await Promise.race([
      this.newModalSearchByLicenseSection.waitFor({ state: "visible", timeout }),
      this.newModalSpecifyDetailsSection.waitFor({ state: "visible", timeout }),
    ]);
  }

  /**
   * Assert that the New Vehicle modal shows all expected labels (Year, Make, Model, Trim, VIN, License Plate,
   * Registration State/Province, Engine, Transmission). Scoped to .vehicle-add-container so only this modal is checked.
   * @param {number} timeout - Assertion timeout per label in ms (default 5000)
   */
  async expectNewModalHasAllLabels(timeout = 5000) {
    for (const labelText of this.expectedNewModalLabelTexts) {
      await expect(this.newVehicleModalContainer.getByText(labelText, { exact: false }).first()).toBeVisible({ timeout });
    }
  }

  // --- UV001/UV002/UV003: Edit button, vehicle name, inline editing assertions ---

  /**
   * Assert Edit Vehicle Details button is visible. Waits for button visible (max 1s), then asserts.
   * @param {Object} expect - Playwright expect
   */
  async expectEditVehicleButtonVisible(expect) {
    await this.editVehicleButton.waitFor({ state: "visible", timeout: 1000 });
    await expect(this.editVehicleButton).toBeVisible();
  }

  /**
   * Click side vehicle name dropdown to expand and show vehicle name input. Waits for dropdown visible (max 1s), then clicks.
   */
  async clickSideVehicleNameDropdown() {
    await this.sideVehicleNameDropdown.first().waitFor({ state: "visible", timeout: 1000 });
    await this.sideVehicleNameDropdown.first().click();
  }

  /**
   * Wait for vehicle details (year input) to be visible (e.g. after expanding vehicle name). Optional timeout.
   * @param {number} timeout - Wait timeout in ms (default 5000)
   */
  async waitForVehicleDetailsVisible(timeout = 5000) {
    await this.vehicleYearInput.waitFor({ state: "visible", timeout });
  }

  /**
   * Assert VIN input is disabled. Waits for element visible (max 1s), then asserts.
   * @param {Object} expect - Playwright expect
   */
  async expectVehicleVinDisabled(expect) {
    await this.vehicleVinInput.waitFor({ state: "visible", timeout: 1000 });
    await expect(this.vehicleVinInput).toBeDisabled();
  }

  /**
   * Assert Year/Make/Model read-only wrappers are visible. Waits for each visible (max 1s), then asserts.
   * @param {Object} expect - Playwright expect
   */
  async expectVehicleYearMakeModelWrappersVisible(expect) {
    await this.vehicleYearInputWrapper.waitFor({ state: "visible", timeout: 1000 });
    await this.vehicleMakeInputWrapper.waitFor({ state: "visible", timeout: 1000 });
    await this.vehicleModelInputWrapper.waitFor({ state: "visible", timeout: 1000 });
    await expect(this.vehicleYearInputWrapper).toBeVisible();
    await expect(this.vehicleMakeInputWrapper).toBeVisible();
    await expect(this.vehicleModelInputWrapper).toBeVisible();
  }

  /**
   * Get current vehicle name input value. Waits for input visible (max 1s), then returns value.
   * @returns {Promise<string>}
   */
  async getVehicleNameInputValue() {
    await this.vehicleNameInput.waitFor({ state: "visible", timeout: 1000 });
    return this.vehicleNameInput.inputValue();
  }

  /**
   * Fill vehicle name input. Waits for input visible (max 1s), then fills.
   * @param {string} value - New vehicle name
   */
  async fillVehicleName(value) {
    await this.vehicleNameInput.waitFor({ state: "visible", timeout: 1000 });
    await this.vehicleNameInput.fill(value);
  }

  /**
   * Click Save vehicle button. Waits for button visible (max 1s), then clicks.
   */
  async clickVehicleSaveButton() {
    await this.vehicleSaveButton.waitFor({ state: "visible", timeout: 1000 });
    await this.vehicleSaveButton.click();
  }

  /**
   * Assert side vehicle name text contains given text. Waits for element visible (max 1s), then asserts.
   * @param {Object} expect - Playwright expect
   * @param {string} text - Expected text
   */
  async expectSideVehicleNameText(expect, text) {
    await this.sideVehicleNameText.first().waitFor({ state: "visible", timeout: 1000 });
    await expect(this.sideVehicleNameText.first()).toContainText(text);
  }

  /**
   * Assert vehicle name in table contains given text. Waits for element visible (max 1s), then asserts.
   * @param {Object} expect - Playwright expect
   * @param {string} text - Expected text
   */
  async expectVehicleNameInTable(expect, text) {
    await this.vehicleNameInTable.first().waitFor({ state: "visible", timeout: 1000 });
    await expect(this.vehicleNameInTable.first()).toContainText(text);
  }
}

module.exports = { VehicleRevampPage };

const { BasePage } = require('../common/BasePage');

class LaborPage extends BasePage {
  constructor(page) {
    super(page);
    
    // Navigation
    this.laborTab = page.locator('a[href="#/catalog/labor"]:has-text("Labor")');
    this.addLaborButton = page.locator('button:has-text("Labor")');
    
    // Labor form fields
    this.laborNameInput = page.getByRole('textbox', { name: 'Add labor name*' });
    this.billableHoursField = page.locator("//app-input[@id='labor-billable-hours']/div");
    this.billableHoursManuallyEnteredLabel = page.locator("//app-input[@id='labor-billable-hours']/div/label");
    this.billableHoursInput = page.getByRole('textbox', { name: 'Billable hours*' });
    this.laborRateDropdown = page.getByText('Labor rate* Labor rate*');
    this.totalPriceInput = page.getByRole('textbox', { name: 'Total price' });
    this.laborRateInput = page.locator("//input[@id='labor-rate']");
    this.pricingMatrixFirstOption = page.locator("//li[@id='item-labor-bill-rates0']");
    
    // Cost section
    this.estimatedHoursInput = page.getByRole('textbox', { name: 'Estimated hours*' });
    this.costRateInput = page.getByRole('textbox', { name: 'Rate*' });
    this.totalCostInput = page.getByRole('textbox', { name: 'Total cost' });
    
    // Optional fields
    this.laborDescriptionInput = page.getByRole('textbox', { name: 'Labor description' });
    this.internalNotesInput = page.getByRole('textbox', { name: 'Internal notes' });
    
    // Tax toggle
    this.taxToggle = page.locator('//app-switch-pill[@id="labor-taxable"]//span[@class="switch-slider"]');
    
    // Status toggle (Active/Inactive)
    this.statusToggle = page.locator('//app-switch-pill[@id="labor-status"]//span[@class="switch-slider"]');
    
    // Buttons
    this.saveButton = page.getByRole('button', { name: 'Save' });
    this.cancelButton = page.getByRole('button', { name: 'Cancel' });
    this.saveAcrossApplicationButton = page.locator("//div[@class='update-canned-service-dialog-footer flex-end-center']//button[@class='btn btn-primary btn-submit']");
    
    // Success message
    this.successToastText = page.locator('[role="alert"] .ng-star-inserted, [role="alert"] div');
    
    // Search and filter elements
    this.searchBar = page.getByRole('textbox', { name: 'Search labor' });
    this.filterButton = page.locator('button:has-text("Filter"), button[aria-label*="filter"]');
    this.activeFilterCheckbox = page.locator('//div[@class="filter-text .w-110 text-overflow-ellipsis"]//span[@class="ng-star-inserted"][normalize-space()="Active"]');
    this.noResultText = page.locator('//div[@class="app-body mt-58"]//li[4]//div[1]//div[1]');
    this.laborTitleInList = page.locator('//span[@class="text-truncate font-12 highlighted-title"]').first();
    this.laborListItem = page.locator('//span[@class="text-truncate font-12 highlighted-title"]').first();
    
    // Fee selectors
    this.firstFeeInput = page.locator("(//input[@placeholder='Search Fee'])[1]");
    this.secondFeeInput = page.locator("(//input[@placeholder='Search Fee'])[2]");
    this.feeDropdownFirstOption = page.locator("//li[@id='item-0']").first();
    this.feeDropdownSecondOption = page.locator("//li[@id='item-0']").last();
    this.addAnotherFeeButton = page.locator("//p[contains(normalize-space(), 'Add another fees')]");
    
    // RO Labor Modal selectors
    this.laborTitleInRO = page.locator("//div[@class='pl-0 autocomplete-input-wrapper form-group flex-column float-label autocomplete-disabled disabled']//div[@class='input-click-overlay ng-star-inserted']");
    this.updateAcrossApplicationCheckbox = page.locator("//label[contains(text(),'Also update labor across application')]");
    this.laborModalSaveButton = page.locator("(//button[contains(@class,'btn-submit') and .//span[normalize-space()='Save']])[2]");
    this.laborUpdateConfirmSaveButton = page.locator("(.//*[normalize-space(text()) and normalize-space(.)='Cancel'])[2]/following::button[1]");
  }

  async navigateToCatalogLabor() {
    await this.navigateToCatalog();
    await this.laborTab.click();
    await this.page.waitForURL(/.*#\/catalog\/labor/);
    await this.page.waitForTimeout(1000);
  }

  async clickAddLabor() {
    await this.addLaborButton.click();
    await this.page.waitForTimeout(1000);
  }

  async selectLaborRate(rateOption) {
    // Click to open dropdown
    await this.laborRateDropdown.click();
    await this.page.waitForTimeout(500);
    
    // Select first option or specific option
    if (rateOption === 'first') {
      await this.page.locator('#item-labor-bill-rates0').click();
    } else {
      await this.page.locator(`li:has-text("${rateOption}")`).first().click();
    }
    
    await this.page.waitForTimeout(500);
  }

  async fillLaborDetails(laborData) {
    // Fill labor name
    await this.laborNameInput.fill(laborData.laborName);
    await this.page.waitForTimeout(300);
    
    // Fill billable hours
    await this.billableHoursInput.fill(laborData.billableHours);
    await this.page.waitForTimeout(300);
    
    // Select labor rate
    await this.selectLaborRate(laborData.laborRate || 'first');
    await this.page.waitForTimeout(500);
    
    // Fill estimated hours
    await this.estimatedHoursInput.fill(laborData.estimatedHours);
    await this.page.waitForTimeout(300);
    
    // Fill cost rate - clear first then fill
    await this.costRateInput.click();
    await this.page.keyboard.press('Control+A');
    await this.costRateInput.fill(laborData.costRate);
    await this.page.keyboard.press('Tab'); // Trigger calculation
    await this.page.waitForTimeout(1500);
    
    // Note: Fees should be added here before description/notes
    // Use addFirstFee() and addSecondFee() methods if needed
    
    // Optional: Fill description
    if (laborData.description) {
      await this.laborDescriptionInput.fill(laborData.description);
      await this.page.waitForTimeout(300);
    }
    
    // Optional: Fill internal notes
    if (laborData.internalNotes) {
      await this.internalNotesInput.fill(laborData.internalNotes);
      await this.page.waitForTimeout(300);
    }
    
    // Handle tax toggle if specified
    if (laborData.taxable !== undefined && laborData.taxable === false) {
      await this.taxToggle.click();
      await this.page.waitForTimeout(500);
    }
    
    // Handle status toggle if specified (default is active/true)
    if (laborData.active !== undefined && laborData.active === false) {
      await this.statusToggle.click();
      await this.page.waitForTimeout(500);
    }
  }

  async fillLaborDetailsWithoutExtras(laborData) {
    // Fill basic info, rates, and cost only (no description/notes)
    // This allows fees to be added before description/notes
    
    // Fill labor name
    await this.laborNameInput.fill(laborData.laborName);
    await this.page.waitForTimeout(300);
    
    // Fill billable hours
    await this.billableHoursInput.fill(laborData.billableHours);
    await this.page.waitForTimeout(300);
    
    // Select labor rate
    await this.selectLaborRate(laborData.laborRate || 'first');
    await this.page.waitForTimeout(500);
    
    // Fill estimated hours
    await this.estimatedHoursInput.fill(laborData.estimatedHours);
    await this.page.waitForTimeout(300);
    
    // Fill cost rate - clear first then fill
    await this.costRateInput.click();
    await this.page.keyboard.press('Control+A');
    await this.costRateInput.fill(laborData.costRate);
    await this.page.keyboard.press('Tab'); // Trigger calculation
    await this.page.waitForTimeout(1500);
    
    // Stop here - fees come next, then description/notes
  }

  async fillAdditionalDetails(laborData) {
    // Fill description, notes, and status after fees
    
    // Optional: Fill description
    if (laborData.description) {
      await this.laborDescriptionInput.fill(laborData.description);
      await this.page.waitForTimeout(300);
    }
    
    // Optional: Fill internal notes
    if (laborData.internalNotes) {
      await this.internalNotesInput.fill(laborData.internalNotes);
      await this.page.waitForTimeout(300);
    }
    
    // Handle tax toggle if specified
    if (laborData.taxable !== undefined && laborData.taxable === false) {
      await this.taxToggle.click();
      await this.page.waitForTimeout(500);
    }
    
    // Handle status toggle if specified (default is active/true)
    if (laborData.active !== undefined && laborData.active === false) {
      await this.statusToggle.click();
      await this.page.waitForTimeout(500);
    }
  }

  async getTotalPrice() {
    const totalPrice = await this.totalPriceInput.inputValue();
    return totalPrice.replace(/[^0-9.]/g, ''); // Remove $ and commas
  }

  async getTotalCost() {
    // Wait for total cost to be calculated
    await this.page.waitForTimeout(1000);
    
    // Wait for the field to have a non-zero value
    let totalCost = await this.totalCostInput.inputValue();
    let attempts = 0;
    while ((!totalCost || totalCost === '$0.00' || totalCost === '0') && attempts < 5) {
      await this.page.waitForTimeout(500);
      totalCost = await this.totalCostInput.inputValue();
      attempts++;
    }
    
    return totalCost.replace(/[^0-9.]/g, ''); // Remove $ and commas
  }

  async clickSave() {
    await this.saveButton.click();
    await this.page.waitForTimeout(2000);
  }

  async getSuccessToastText() {
    await this.page.waitForTimeout(2000);
    // Get the last toast (most recent one)
    const toasts = await this.page.locator('[role="alert"]').all();
    if (toasts.length > 0) {
      const text = await toasts[toasts.length - 1].textContent();
      return text.trim();
    }
    return '';
  }

  async createLabor(laborData) {
    // Navigate to Catalog > Labor
    await this.navigateToCatalogLabor();
    
    // Click Add Labor button
    await this.clickAddLabor();
    
    // Fill labor details
    await this.fillLaborDetails(laborData);
    
    // Get calculated values before saving
    const totalPrice = await this.getTotalPrice();
    const totalCost = await this.getTotalCost();
    
    // Click Save
    await this.clickSave();
    
    return { totalPrice, totalCost };
  }

  async searchLabor(laborName) {
    await this.searchBar.fill(laborName);
    await this.page.waitForTimeout(500);
    
    // Remove last character using backspace to trigger search results
    await this.searchBar.press('Backspace');
    await this.page.waitForTimeout(2000);
  }

  async searchAndSelect(laborName) {
    // Type the full labor name
    await this.searchBar.fill(laborName);
    await this.page.waitForTimeout(500);
    
    // Remove last character using backspace to trigger search results
    await this.searchBar.press('Backspace');
    await this.page.waitForTimeout(2000);
    
    // Click on the first search result
    await this.clickFirstLaborInList();
  }

  async clickFilter() {
    await this.filterButton.click();
    await this.page.waitForTimeout(500);
  }

  async toggleActiveFilter() {
    await this.activeFilterCheckbox.click();
    await this.page.waitForTimeout(1000);
  }

  async getNoResultText() {
    try {
      await this.page.waitForTimeout(2000);
      await this.noResultText.waitFor({ timeout: 5000, state: 'visible' });
      const text = await this.noResultText.textContent();
      return text ? text.trim() : '';
    } catch (error) {
      console.log('No result text element not found');
      return '';
    }
  }

  async getLaborTitleFromList() {
    try {
      await this.laborTitleInList.waitFor({ timeout: 5000 });
      return await this.laborTitleInList.textContent();
    } catch {
      return '';
    }
  }

  async clickFirstLaborInList() {
    await this.laborListItem.click();
    await this.page.waitForTimeout(2000);
  }

  async updateLaborName(newName) {
    await this.laborNameInput.click();
    await this.page.keyboard.press('Control+A');
    await this.laborNameInput.fill(newName);
    await this.page.waitForTimeout(300);
  }

  async updateBillableHours(hours) {
    await this.billableHoursInput.click();
    await this.page.keyboard.press('Control+A');
    await this.billableHoursInput.fill(hours);
    await this.page.keyboard.press('Tab');
    await this.page.waitForTimeout(1000);
  }

  async updateEstimatedHours(hours) {
    await this.estimatedHoursInput.click();
    await this.page.keyboard.press('Control+A');
    await this.estimatedHoursInput.fill(hours);
    await this.page.keyboard.press('Tab');
    await this.page.waitForTimeout(1000);
  }

  async updateCostRate(rate) {
    await this.costRateInput.click();
    await this.page.keyboard.press('Control+A');
    await this.costRateInput.fill(rate);
    await this.page.keyboard.press('Tab');
    await this.page.waitForTimeout(1500);
  }

  async isLaborActive() {
    // Check if the toggle is in active state
    const taxToggleState = await this.taxToggle.getAttribute('class');
    return taxToggleState?.includes('active') || false;
  }

  // Fee management methods
  async addFirstFee(feeName = null) {
    // Fee input appears after cost fields
    await this.firstFeeInput.waitFor({ state: 'visible', timeout: 5000 });
    await this.firstFeeInput.click();
    await this.page.waitForTimeout(500);
    
    if (feeName) {
      // Use specific fee name from automation
      await this.firstFeeInput.fill(feeName);
      await this.page.waitForTimeout(1500);
      await this.page.keyboard.press('Backspace'); // Trigger dropdown
      await this.page.waitForTimeout(2000);
    } else {
      // Legacy behavior: search for "fee"
      await this.firstFeeInput.fill('fee');
      await this.page.waitForTimeout(2000);
      await this.page.keyboard.press('Space');
      await this.page.waitForTimeout(2000);
    }
    
    // Select first fee from dropdown
    await this.feeDropdownFirstOption.click();
    await this.page.waitForTimeout(1000);
    console.log(`✓ First fee added${feeName ? ': ' + feeName : ''}`);
  }

  async addSecondFee(feeName = null) {
    // Click "Add another Fee" button to reveal second fee input
    await this.addAnotherFeeButton.waitFor({ state: 'visible', timeout: 5000 });
    await this.addAnotherFeeButton.click();
    await this.page.waitForTimeout(1000);
    
    // Second fee input appears after clicking the button
    await this.secondFeeInput.waitFor({ state: 'visible', timeout: 5000 });
    await this.secondFeeInput.click();
    await this.page.waitForTimeout(500);
    
    if (feeName) {
      // Use specific fee name from automation
      await this.secondFeeInput.fill(feeName);
      await this.page.waitForTimeout(1500);
      await this.page.keyboard.press('Backspace'); // Trigger dropdown
      await this.page.waitForTimeout(2000);
    } else {
      // Legacy behavior: search for "fee"
      await this.secondFeeInput.fill('fee');
      await this.page.waitForTimeout(2000);
      await this.page.keyboard.press('Space');
      await this.page.waitForTimeout(2000);
    }
    
    // Select first fee from second dropdown (use last() since there are now 2 dropdowns)
    await this.feeDropdownSecondOption.click();
    await this.page.waitForTimeout(1000);
    console.log(`✓ Second fee added${feeName ? ': ' + feeName : ''}`);
  }

  async getFeeCount() {
    // Count filled fee inputs
    const firstFeeValue = await this.firstFeeInput.inputValue().catch(() => '');
    const secondFeeValue = await this.secondFeeInput.inputValue().catch(() => '');
    
    let count = 0;
    if (firstFeeValue && firstFeeValue.length > 0) count++;
    if (secondFeeValue && secondFeeValue.length > 0) count++;
    
    return count;
  }
  
  async updateLaborFromRO(updateData) {
    // Update billable hours
    if (updateData.billableHours) {
      await this.billableHoursInput.click();
      await this.page.waitForTimeout(300);
      await this.billableHoursInput.press('Control+a');
      await this.billableHoursInput.fill(updateData.billableHours);
      await this.page.waitForTimeout(300);
    }
    
    // Update estimated hours
    if (updateData.estimatedHours) {
      await this.estimatedHoursInput.click();
      await this.page.waitForTimeout(300);
      await this.estimatedHoursInput.press('Control+a');
      await this.estimatedHoursInput.fill(updateData.estimatedHours);
      await this.page.waitForTimeout(300);
    }
    
    // Update cost rate
    if (updateData.costRate) {
      await this.costRateInput.click();
      await this.page.waitForTimeout(300);
      await this.costRateInput.press('Control+a');
      await this.costRateInput.fill(updateData.costRate);
      await this.page.waitForTimeout(300);
    }
    
    // Update description
    if (updateData.description) {
      await this.laborDescriptionInput.click();
      await this.page.waitForTimeout(300);
      await this.laborDescriptionInput.press('Control+a');
      await this.laborDescriptionInput.fill(updateData.description);
      await this.page.waitForTimeout(300);
    }
  }
  
  async clickUpdateAcrossApplication() {
    await this.updateAcrossApplicationCheckbox.click();
    await this.page.waitForTimeout(500);
  }
}

module.exports = { LaborPage };

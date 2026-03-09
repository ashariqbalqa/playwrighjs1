class CatalogPage {
  constructor(page) {
    this.page = page;

    // Canned Services link in catalog menu
    this.cannedServicesLink = page.locator('a[href="#/catalog/services"]');

    this.inspectionChecklistsLink = page.getByRole('link', { name: 'Inspection checklists' })
    // All elements displaying "AutoLeap Certified" (inspection checklist type)
    this.autoLeapCertifiedItems = page.getByText('AutoLeap Certified', { exact: true });

    // A/C Inspection item - using first() to target the clickable element with hover-underline pointer class
    this.acInspectionItem = page.getByText('A/C Inspection').first();

    // Other inspection items
    this.brakesInspectionItem = page.getByText('Brakes Inspection').first();
    this.tyresInspectionItem = page.getByText('Tyres Inspection').first();

    // Modal elements
    this.modal = page.locator('.modal, [role="dialog"], .modal-content');
    this.modalInputs = page.locator('.modal input, [role="dialog"] input, .modal-content input');
    this.modalTextareas = page.locator('.modal textarea, [role="dialog"] textarea, .modal-content textarea');
    this.modalSelects = page.locator('.modal select, [role="dialog"] select, .modal-content select');

    // AppTools Inspections
    this.appToolsInspections = page.locator('[data-source="apptools"], .apptools-inspection');

    // Search bar
    this.searchBar = page.getByRole('textbox', { name: 'Search inspection checklist' });
  }

  // Clicks the Canned Services link to navigate to the services catalog.
  async clickCannedServices() {
    await this.cannedServicesLink.click();
  }

  // Clicks the Canned Services link to navigate to the services catalog.
  async clickInspectionChecklists() {
    await this.inspectionChecklistsLink.click();
  }

  // Clicks on A/C Inspection item
  async clickACInspection() {
    await this.acInspectionItem.click();
  }

  // Clicks on any inspection by name
  async clickInspectionByName(inspectionName) {
    await this.page.getByText(inspectionName).first().click();
  }

  // Clicks on Brakes Inspection item
  async clickBrakesInspection() {
    await this.brakesInspectionItem.click();
  }

  // Clicks on Tyres Inspection item
  async clickTyresInspection() {
    await this.tyresInspectionItem.click();
  }

  // Verifies AppTools inspections are displayed
  async verifyAppToolsInspectionsDisplayed(expect) {
    const count = await this.appToolsInspections.count();
    expect(count).toBeGreaterThan(0);
  }

  // Waits for inspection checklist to be visible
  async waitForInspectionChecklistVisible(inspectionName) {
    await this.page.getByText(inspectionName).first().waitFor({ state: 'visible', timeout: 15000 });
  }

  // Verifies search bar is present
  async verifySearchBarPresent(expect) {
    await expect(this.searchBar.first()).toBeVisible({ timeout: 5000 });
  }

  // Verifies that a modal is visible
  async verifyModalIsVisible(expect) {
    await expect(this.modal.first()).toBeVisible();
  }

  // Verifies that all input, textarea, and select elements in the modal are not editable (disabled or readonly)
  async verifyModalElementsNotEditable(expect) {
    // Check all inputs
    const inputCount = await this.modalInputs.count();
    for (let i = 0; i < inputCount; i++) {
      const input = this.modalInputs.nth(i);
      const isDisabled = await input.isDisabled().catch(() => false);
      const isReadonly = await input.getAttribute('readonly').then(val => val !== null).catch(() => false);
      expect(isDisabled || isReadonly).toBeTruthy();
    }

    // Check all textareas
    const textareaCount = await this.modalTextareas.count();
    for (let i = 0; i < textareaCount; i++) {
      const textarea = this.modalTextareas.nth(i);
      const isDisabled = await textarea.isDisabled().catch(() => false);
      const isReadonly = await textarea.getAttribute('readonly').then(val => val !== null).catch(() => false);
      expect(isDisabled || isReadonly).toBeTruthy();
    }

    // Check all selects
    const selectCount = await this.modalSelects.count();
    for (let i = 0; i < selectCount; i++) {
      const select = this.modalSelects.nth(i);
      const isDisabled = await select.isDisabled().catch(() => false);
      expect(isDisabled).toBeTruthy();
    }
  }
}

module.exports = { CatalogPage };
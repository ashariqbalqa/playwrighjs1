class DashboardPage {
  constructor(page) {
    this.page = page;

    // Plus button (navbar dropdown trigger)
    this.plusButton = page.locator("//a[@id='navbarDropdown']/i");
    // Estimate & Invoice option in plus menu
    this.estimateInvoiceOption = page.locator("//p[@id='add-menu-item-Estimate & Invoice']");
    // Main header link to Catalog > Labor
    this.mainHeaderCatalogLink = page.locator('a[href="#/catalog/labor"]');
  }

  // Clicks the Plus button in the navbar to open the dropdown menu.
  async clickPlusButton() {
    await this.plusButton.click();
  }

  // Clicks the main header Catalog (Labor) link to navigate to the labor catalog.
  async clickMainHeaderCatalog() {
    await this.mainHeaderCatalogLink.click();
  }
}

module.exports = { DashboardPage };
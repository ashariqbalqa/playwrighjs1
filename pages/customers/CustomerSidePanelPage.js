/**
 * CustomerSidePanelPage Page Object
 * Side panel elements that appear when clicking on customer field in RO
 */

class CustomerSidePanelPage {
  constructor(page) {
    this.page = page;
  }

  /**
   * Side Panel Create Estimate Button
   * Original Selenium locator: (//*[contains(@class,'sidebar-container')]//button[contains(@id,'-btn-estimate-')])[1]
   */
  get SidePanel_Create_Estimate_Button() {
    return this.page.locator("(//*[contains(@class,'sidebar-container')]//button[contains(@id,'-btn-estimate-')])[1]");
  }
}

module.exports = { CustomerSidePanelPage };

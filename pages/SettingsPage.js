class SettingsPage {
  constructor(page) {
    this.page = page;

    // Settings button in header/navbar
    this.settingsButton = page.locator("(//a[@href='#/settings/company'])[1]");

    // Inspection Settings in navbar
    this.inspectionSettingsNavbar = page.locator("//span[@class='item-label' and normalize-space()='Inspection Settings']");

    // Allow Mark All Item OK Toggle
    this.allowMarkAllItemOKToggle = page.locator("(//span[@class='toggle-slider'])[1]");

    // Inspection Level Pro
    this.inspectionLevelPro = page.locator("//div[@class='p-radiobutton-box']");

    // Settings Save button
    this.settingsSaveButton = page.locator("//button[contains(@class,'app-btn-primary') and normalize-space()='Save']");

    // Success toast message
    this.settingsToastSuccessMsg = page.locator("//div[@class='toast-title' and normalize-space(text())='Success']");
  }

  /**
   * Clicks the Settings button in the header/navbar.
   */
  async clickSettingsButton() {
    await this.settingsButton.click();
    console.log('✅ Clicked Settings button');
  }

  /**
   * Clicks the Inspection Settings in the navbar.
   */
  async clickInspectionSettingsNavbar() {
    await this.inspectionSettingsNavbar.click();
    console.log('✅ Clicked Inspection Settings navbar');
  }

  /**
   * Clicks the Allow Mark All Item OK Toggle.
   * @param {boolean} enable - If true, enables the toggle; if false, disables it; if undefined, just clicks
   */
  async clickAllowMarkAllItemOKToggle(enable) {
    if (enable !== undefined) {
      // Check current state
      const toggleInput = this.page.locator("(//span[@class='toggle-slider']/preceding-sibling::input)[1]");
      const isCurrentlyEnabled = await toggleInput.isChecked();
      
      // Only click if we need to change the state
      if ((enable && !isCurrentlyEnabled) || (!enable && isCurrentlyEnabled)) {
        await this.allowMarkAllItemOKToggle.click();
        console.log(`✅ ${enable ? 'Enabled' : 'Disabled'} Allow Mark All Item OK Toggle`);
      } else {
        console.log(`✅ Allow Mark All Item OK Toggle already ${enable ? 'enabled' : 'disabled'}`);
      }
    } else {
      await this.allowMarkAllItemOKToggle.click();
      console.log('✅ Clicked Allow Mark All Item OK Toggle');
    }
  }

  /**
   * Clicks the Inspection Level Pro toggle.
   * @param {boolean} enable - If true, enables Pro level; if false, disables it; if undefined, just clicks
   */
  async clickInspectionLevelPro(enable) {
    if (enable !== undefined) {
      // Check current state - Pro radio button is selected if it has 'p-highlight' class
      const isCurrentlyEnabled = await this.inspectionLevelPro.evaluate(el => el.classList.contains('p-highlight'));
      
      // Only click if we need to change the state
      if ((enable && !isCurrentlyEnabled) || (!enable && isCurrentlyEnabled)) {
        await this.inspectionLevelPro.click();
        console.log(`✅ ${enable ? 'Enabled' : 'Disabled'} Inspection Level Pro`);
      } else {
        console.log(`✅ Inspection Level Pro already ${enable ? 'enabled' : 'disabled'}`);
      }
    } else {
      await this.inspectionLevelPro.click();
      console.log('✅ Clicked Inspection Level Pro toggle');
    }
  }

  /**
   * Clicks the Settings Save button.
   */
  async clickSettingsSaveButton() {
    await this.settingsSaveButton.click();
    console.log('✅ Clicked Settings Save button');
  }

  /**
   * Verifies the Settings success toast message is present.
   * @param {object} expect - Playwright expect object
   * @param {number} timeoutSeconds - Timeout in seconds (default: 10)
   */
  async verifySettingsToastSuccessMsg(expect, timeoutSeconds = 10) {
    await this.settingsToastSuccessMsg.waitFor({ state: 'visible', timeout: timeoutSeconds * 1000 });
    await expect(this.settingsToastSuccessMsg).toBeVisible();
    console.log('✅ Verified Settings success toast message');
  }
}

module.exports = { SettingsPage };

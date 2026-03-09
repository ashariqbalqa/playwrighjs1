/**
 * Screen_Settings Page Object
 * Settings page elements
 * Migrated from: C:\AutomationProjectsAL\AlpAutomation\src\test\java\Pages\Screen_Settings.java
 */

class Screen_Settings {
    constructor(page) {
        this.page = page;
    }

    /**
     * Customer Address Toggle Button (Generic - just the element)
     * @param {number} timeout - Wait timeout in seconds
     * @returns {Locator} - The toggle element
     */
    SettingsGeneralCustomerAddressToggleButton(timeout = 30) {
        const xpath = "//*[@id='display-customer-address']//label[contains(@class,'switch')]";
        return this.page.locator(`xpath=${xpath}`);
    }

    /**
     * Verify Customer Address Toggle is ON
     * @param {number} timeout - Wait timeout in seconds
     * @returns {Locator} - Returns element if found (throws if not found)
     */
    SettingsGeneralCustomerAddressToggleButtonStatusON(timeout = 7) {
        const xpath = "//*[@id='display-customer-address']//input[@data-checked='true']";
        return this.page.locator(`xpath=${xpath}`);
    }

    /**
     * Verify Customer Address Toggle is OFF
     * @param {number} timeout - Wait timeout in seconds
     * @returns {Locator} - Returns element if found (throws if not found)
     */
    SettingsGeneralCustomerAddressToggleButtonStatusOFF(timeout = 7) {
        const xpath = "//*[@id='display-customer-address']//input[@data-checked='false']";
        return this.page.locator(`xpath=${xpath}`);
    }

    /**
     * General Settings Save Button
     * @param {number} timeout - Wait timeout in seconds
     * @returns {Locator}
     */
    General_Settings_Save_button(timeout = 4) {
        const xpath = "//*[contains(@class,'general-setting')]//button[contains(text(),'Save')]";
        return this.page.locator(`xpath=${xpath}`);
    }

    /**
     * Save Settings Confirmation Button
     * @param {number} timeout - Wait timeout in seconds
     * @returns {Locator}
     */
    General_Settings_Save_Settings_Confirm_Button(timeout = 6) {
        const xpath = "//button[@id='dialog-btn-success']";
        return this.page.locator(`xpath=${xpath}`);
    }

    /**
     * Generic toggle button for any setting with id
     * @param {string} toggleId - The ID of the toggle input (e.g., 'display-customer-address')
     * @returns {Locator}
     */
    getToggleButton(toggleId) {
        const xpath = `//*[@id='${toggleId}']//label[contains(@class,'switch')]`;
        return this.page.locator(`xpath=${xpath}`);
    }

    /**
     * Generic toggle status checker for ON state
     * @param {string} toggleId - The ID of the toggle input
     * @returns {Locator}
     */
    getToggleStatusON(toggleId) {
        const xpath = `//*[@id='${toggleId}']//input[@data-checked='true']`;
        return this.page.locator(`xpath=${xpath}`);
    }

    /**
     * Generic toggle status checker for OFF state
     * @param {string} toggleId - The ID of the toggle input
     * @returns {Locator}
     */
    getToggleStatusOFF(toggleId) {
        const xpath = `//*[@id='${toggleId}']//input[@data-checked='false']`;
        return this.page.locator(`xpath=${xpath}`);
    }
}

module.exports = { Screen_Settings };

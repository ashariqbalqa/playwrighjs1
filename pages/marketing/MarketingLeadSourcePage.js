const { BasePage } = require('../common/BasePage');

class MarketingLeadSourcePage extends BasePage {
    constructor(page) {
        super(page);
        
        // Navigation
        this.crmMenu = page.locator('a:has-text("CRM")');
        this.leadSourceLink = page.locator('a[href="#/marketing/lead"]:has-text("Lead source")');
        
        // Lead Source List Page
        this.addLeadSourceButton = page.locator('//button[contains(@class,"ml-1 btn")]/span[contains(text(),"Add new lead source")]');
        this.leadSourceSearchInput = page.locator('//input[@id="group-list-search"]');
        
        // Lead Source Modal
        this.nameInput = page.locator('//div[contains(@class,"p-dialog")]//input[@id="name"]');
        this.categoryDropdownIcon = page.locator('//div[contains(@class,"p-dialog")]//i[contains(@class,"icon fal fa-chevron-down")]');
        this.createCategoryButton = page.locator('//div[contains(@class,"p-dialog")]//span[contains(@id,"create-btn-category-name-dropdown")]');
        this.newCategoryInput = page.locator('//div[contains(@class,"p-dialog")]//input[contains(@id,"add-new-category-name-dropdown")]');
        this.categorySaveButton = page.locator('//div[contains(@class,"p-dialog")]//button[contains(@id,"add-new-btn-category-name-dropdown")]');
        
        // Toggles
        this.showOnAppointmentToggle = page.locator('//div[contains(@class,"p-dialog")]//p[contains(text(),"Show lead source on appointment request form")]/parent::div//label[contains(@class,"switch switch-pill switch-success")]');
        this.activeToggle = page.locator('//div[contains(@class,"p-dialog")]//p[contains(text(),"Active")]/parent::div//label[contains(@class,"switch switch-pill switch-success")]');
        
        // Buttons
        this.createLeadSourceButton = page.locator('//div[contains(@class,"p-dialog")]//button[contains(@id,"payment-btn-save")]');
        this.copyLinkTextbox = page.locator('//div[contains(@class,"p-dialog")]//input[contains(@name,"previewLink")]');
        this.saveButton = page.locator('//div[contains(@class,"p-dialog")]//button[contains(@id,"payment-btn-save")]');
        
        // List Elements
        this.firstLeadSourceName = page.locator('(//td[contains(@class,"lead-name")]//span)[1]');
    }

    async navigateToMarketingLeadSource() {
        await this.crmMenu.click();
        await this.page.waitForLoadState('domcontentloaded');
        await this.page.waitForTimeout(2000);
        await this.leadSourceLink.click();
        await this.page.waitForLoadState('domcontentloaded');
        await this.page.waitForTimeout(2000);
    }

    async createLeadSource(leadSourceData) {
        // Click Add Lead Source button
        await this.addLeadSourceButton.click();
        await this.page.waitForTimeout(2000);
        
        // Fill lead source name
        await this.nameInput.fill(leadSourceData.name);
        await this.page.waitForTimeout(500);
        
        // Create category
        await this.categoryDropdownIcon.click();
        await this.page.waitForTimeout(500);
        
        await this.createCategoryButton.click();
        await this.page.waitForTimeout(500);
        
        await this.newCategoryInput.fill(leadSourceData.category);
        await this.page.waitForTimeout(500);
        
        await this.categorySaveButton.click();
        await this.page.waitForTimeout(1000);
        
        // Toggle show on appointment if specified
        if (leadSourceData.showOnAppointment) {
            await this.showOnAppointmentToggle.click();
            await this.page.waitForTimeout(500);
        }
        
        // Toggle active status
        await this.activeToggle.click();
        await this.page.waitForTimeout(500);
        
        // Click Create Lead Source button
        await this.createLeadSourceButton.click();
        await this.page.waitForTimeout(3000);
        
        // Get the copy link (optional)
        let copyLink = '';
        try {
            copyLink = await this.copyLinkTextbox.inputValue();
        } catch (error) {
            console.log('Could not retrieve copy link');
        }
        
        // Click Save button
        await this.saveButton.click();
        await this.page.waitForTimeout(3000);
        
        return copyLink;
    }

    async searchLeadSource(leadSourceName) {
        await this.leadSourceSearchInput.fill(leadSourceName);
        await this.page.waitForTimeout(2000);
    }

    async getSuccessToastText() {
        await this.page.waitForTimeout(2000);
        const toasts = await this.page.locator('[role="alert"]').all();
        for (const toast of toasts) {
            const text = await toast.textContent();
            const trimmedText = text.trim();
            if (trimmedText.includes('Success')) {
                return trimmedText;
            }
        }
        if (toasts.length > 0) {
            const text = await toasts[toasts.length - 1].textContent();
            return text.trim();
        }
        return '';
    }
}

module.exports = { MarketingLeadSourcePage };

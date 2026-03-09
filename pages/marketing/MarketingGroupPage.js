const { BasePage } = require('../common/BasePage');

class MarketingGroupPage extends BasePage {
    constructor(page) {
        super(page);
        
        // Navigation
        this.crmMenu = page.locator('a:has-text("CRM")');
        this.groupsLink = page.locator('a[href="#/marketing/group"]:has-text("Groups")');
        
        // Group List Page
        this.addGroupButton = page.locator('//button[contains(@class,"btn-primary btn-submit")]/span[contains(text(),"Group")]');
        this.groupSearchInput = page.locator('//input[@id="group-list-search"]');
        
        // Group Modal - Step 1 (Basic Info)
        this.groupNameInput = page.locator('//input[@id="group-name"]');
        this.groupTypeDropdown = page.locator('//div[@id="d-open-group-markup"]');
        this.groupTypeCustomerList = page.locator('//li[@id="item-group-markup0"]');
        this.groupTypeServicesList = page.locator('//li[@id="item-group-markup1"]');
        this.groupDescriptionInput = page.locator('//input[@placeholder="Description"]');
        this.nextButton = page.locator('//button[@id="group-save-btn"]');
        this.cancelButton = page.locator('//button[@id="group-cancel-btn"]');
        
        // Customer Selection - Step 2
        this.allCustomersTab = page.locator('//span[@class="sec-navbar-link"][contains(text(),"All")]');
        this.selectedCustomersTab = page.locator('//span[@class="sec-navbar-link"][contains(text(),"Selected")]');
        this.unselectedCustomersTab = page.locator('//span[@class="sec-navbar-link"][contains(text(),"Unselected")]');
        this.allCustomersCheckbox = page.locator('(//span[@class="custom-checkbox custom-checkbox-green"])[1]');
        this.firstCustomerCheckbox = page.locator('(//span[@class="custom-checkbox custom-checkbox-green"])[2]');
        this.firstCustomerName = page.locator('(//td[contains(@class,"fullname")])[1]');
        
        // Save/Confirm
        this.saveButton = page.locator('//div[@class="stepper-count"]//span[contains(text(),"Save")]');
        this.confirmButton = page.locator('//div[contains(@class,"confirm-dismiss-dialog")]//button[@id="dialog-btn-success"]');
        
        // Group List Elements
        this.firstGroupName = page.locator('(//td[contains(@class,"group-name")]//span[contains(@tooltipstyleclass,"list-tooltip")])[1]');
        this.firstGroupType = page.locator('(//span[contains(@class,"hover-underline pointer")])[1]');
        this.firstGroupDescription = page.locator('(//td[contains(@class,"group-description")]//span[contains(@tooltipstyleclass,"list-tooltip")])[1]');
    }

    async navigateToMarketingGroups() {
        await this.crmMenu.click();
        await this.page.waitForLoadState('domcontentloaded');
        await this.page.waitForTimeout(2000);
        await this.groupsLink.click();
        await this.page.waitForLoadState('domcontentloaded');
        await this.page.waitForTimeout(2000);
    }

    async createCustomerListGroup(groupData) {
        // Click Add Group button
        await this.addGroupButton.click();
        await this.page.waitForTimeout(2000);
        
        // Fill group name
        await this.groupNameInput.fill(groupData.name);
        await this.page.waitForTimeout(500);
        
        // Select group type
        await this.groupTypeDropdown.click();
        await this.page.waitForTimeout(500);
        
        if (groupData.type === 'customer-list') {
            await this.groupTypeCustomerList.click();
        } else if (groupData.type === 'services-list') {
            await this.groupTypeServicesList.click();
        }
        await this.page.waitForTimeout(500);
        
        // Fill description
        await this.groupDescriptionInput.fill(groupData.description);
        await this.page.waitForTimeout(500);
        
        // Click Next button
        await this.nextButton.click();
        await this.page.waitForTimeout(3000);
        
        // Customer selection step
        if (groupData.selectFirstCustomer) {
            // Deselect all customers first
            await this.allCustomersCheckbox.click();
            await this.page.waitForTimeout(1000);
            
            // Select first customer
            await this.firstCustomerCheckbox.click();
            await this.page.waitForTimeout(1000);
        }
        
        // Click Save button
        await this.saveButton.click();
        await this.page.waitForTimeout(2000);
        
        // Confirm the save action
        await this.confirmButton.click();
        await this.page.waitForTimeout(3000);
    }

    async searchGroup(groupName) {
        await this.groupSearchInput.fill(groupName);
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

module.exports = { MarketingGroupPage };

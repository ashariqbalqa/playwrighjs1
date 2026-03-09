const { BasePage } = require('../common/BasePage');

class MarketingPromotionalCampaignPage extends BasePage {
    constructor(page) {
        super(page);
        
        // Navigation
        this.crmMenu = page.locator('a:has-text("CRM")');
        this.dashboardMenu = page.locator('a[href="#/dashboard"].nav-link');
        this.promotionalCampaignLink = page.locator('//a[normalize-space()="Promotional campaign"]');
        
        // Campaign List Page
        this.addCampaignButton = page.locator('//button[contains(@class,"btn-primary btn-submit")]//span[contains(text(),"Campaign")]');
        this.searchCampaignInput = page.locator('//input[@id="campaign-list-search"]');
        
        // Step 1: Campaign Details
        this.campaignNameInput = page.locator('//input[@id="part-total-price" and @placeholder="Enter Campaign name"]');
        this.campaignTypeDropdown = page.locator('//div[contains(@class,"app-body")]//div[@id="d-open-campaign-type"]');
        this.selectCampaignTypeEmail = page.locator('//div[contains(@class,"app-body")]//li[contains(@class,"item1 dropdown-list-item")]');
        this.selectCampaignTypeSMS = page.locator('//div[contains(@class,"app-body")]//li[contains(@class,"item0 dropdown-list-item")]');
        this.objectiveInput = page.locator('//input[@id="objective"]');
        this.saveButton = page.locator('//button[contains(@class,"btn-primary btn-submit mr-2")]//span[contains(text(),"Save")]');
        
        // Step 2: Template Selection
        this.searchTemplateInput = page.locator('//input[@id="template-list-search"]');
        this.selectTemplateRadio = page.locator('//input[@type="radio"][@name="radio"]');
        
        // Step 3: Groups Selection
        this.groupTab = page.locator('//p[normalize-space()="GROUP"]');
        this.searchGroupInput = page.locator('//input[contains(@placeholder,"Search group")]');
        this.selectGroupCheckbox = page.locator('//input[@type="checkbox"][@id="group-checkbox"]');
        
        // Step 4: Launch
        this.launchNowRadio = page.locator('//input[@type="radio"][@value="now"]');
        this.scheduleLaterRadio = page.locator('//input[@type="radio"][@value="later"]');
        this.saveDraftButton = page.locator('//button[contains(@class,"btn-border")]//span[contains(text(),"Save as draft")]');
        this.launchButton = page.locator('//button[contains(@class,"btn-primary")]//span[contains(text(),"Launch")]');
        this.closeButton = page.locator('//button[contains(@class,"btn")]//span[contains(text(),"Close")]');
        
        // Campaign Status Badge
        this.campaignStatusBadge = page.locator('//span[contains(@class,"badge badge-pill")]');
    }

    async navigateToPromotionalCampaign() {
        await this.crmMenu.click();
        await this.page.waitForLoadState('domcontentloaded');
        await this.page.waitForTimeout(2000);
        
        // Wait for promotional campaign link to be visible
        await this.page.waitForSelector('//a[normalize-space()="Promotional campaign"]', { timeout: 10000 }).catch(() => null);
        
        await this.promotionalCampaignLink.click();
        await this.page.waitForLoadState('domcontentloaded');
        await this.page.waitForTimeout(2000);
    }

    async createPromotionalCampaign(campaignData) {
        // Click Add Campaign button
        await this.addCampaignButton.click();
        await this.page.waitForTimeout(2000);
        
        // Step 1: Campaign Details
        await this.campaignNameInput.fill(campaignData.name);
        await this.page.waitForTimeout(500);
        
        // Select campaign type (Email or SMS)
        await this.campaignTypeDropdown.click();
        await this.page.waitForTimeout(500);
        
        if (campaignData.type === 'email') {
            await this.selectCampaignTypeEmail.click();
        } else if (campaignData.type === 'sms') {
            await this.selectCampaignTypeSMS.click();
        }
        await this.page.waitForTimeout(500);
        
        // Enter objective
        await this.objectiveInput.fill(campaignData.objective);
        await this.page.waitForTimeout(500);
        
        // Click Save to go to Template step
        await this.saveButton.click();
        await this.page.waitForTimeout(2000);
        
        // Step 2: Select Template
        if (campaignData.templateName) {
            await this.searchTemplateInput.fill(campaignData.templateName);
            await this.page.waitForTimeout(500);
            
            // Remove last character to trigger search results
            await this.searchTemplateInput.press('Backspace');
            await this.page.waitForTimeout(1500);
            
            // Wait for search results to populate and click on the first template
            const templateSelector = `(//span[contains(@class,'search-item d-flex')]//b)[1]`;
            await this.page.waitForSelector(templateSelector, { timeout: 10000 });
            await this.page.waitForTimeout(1000);
            
            // Click on the first template
            await this.page.locator(templateSelector).click();
            await this.page.waitForTimeout(1000);
        }
        
        // Click Save to go to Groups step
        await this.saveButton.click();
        await this.page.waitForTimeout(2000);
        
        // Step 3: Select Group
        if (campaignData.groupName) {
            // Click on GROUP tab
            await this.groupTab.waitFor({ state: 'visible', timeout: 10000 });
            await this.groupTab.click();
            await this.page.waitForTimeout(1000);
            
            // Wait for search input to be visible
            await this.searchGroupInput.waitFor({ state: 'visible', timeout: 10000 });
            await this.searchGroupInput.click();
            await this.page.waitForTimeout(500);
            
            await this.searchGroupInput.fill(campaignData.groupName);
            await this.page.waitForTimeout(500);
            
            // Remove last character to trigger search results
            await this.searchGroupInput.press('Backspace');
            await this.page.waitForTimeout(1500);
            
            // Wait for search results to populate and click on the first group
            const groupSelector = `//ul[@id='e-serviceItem-local-labor']/li[contains(@id,'item')]`;
            await this.page.waitForSelector(groupSelector, { timeout: 10000 });
            await this.page.waitForTimeout(1000);
            
            // Click on the first group
            await this.page.locator(groupSelector).first().click();
            await this.page.waitForTimeout(1000);
        }
        
        // Click Save after selecting groups - this saves campaign as Draft
        await this.saveButton.click();
        await this.page.waitForTimeout(3000);
        
        // Campaign is now saved as Draft
        // Navigate to Dashboard and back to Promotional Campaign for search
        await this.dashboardMenu.click();
        await this.page.waitForLoadState('domcontentloaded');
        await this.page.waitForTimeout(2000);
        
        // Navigate back to Promotional Campaign
        await this.crmMenu.click();
        await this.page.waitForLoadState('domcontentloaded');
        await this.page.waitForTimeout(2000);
        await this.promotionalCampaignLink.click();
        await this.page.waitForLoadState('domcontentloaded');
        await this.page.waitForTimeout(2000);
    }

    async searchCampaign(campaignName) {
        await this.searchCampaignInput.fill(campaignName);
        await this.page.waitForTimeout(2000);
    }

    async getCampaignStatus() {
        await this.page.waitForTimeout(2000);
        const statusElement = await this.campaignStatusBadge.first();
        const isVisible = await statusElement.isVisible().catch(() => false);
        
        if (isVisible) {
            return await statusElement.textContent();
        }
        return '';
    }

    async getSuccessToastText() {
        await this.page.waitForTimeout(2000);
        const toasts = await this.page.locator('[role="alert"]').all();
        for (const toast of toasts) {
            const text = await toast.textContent();
            const trimmedText = text.trim();
            if (trimmedText.includes('Success') || trimmedText.includes('launched') || trimmedText.includes('created') || trimmedText.includes('saved')) {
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

module.exports = { MarketingPromotionalCampaignPage };

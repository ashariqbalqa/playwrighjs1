const { BasePage } = require('../common/BasePage');

class MarketingFollowupCampaignPage extends BasePage {
    constructor(page) {
        super(page);
        
        // Navigation
        this.crmMenu = page.locator("a:has-text('CRM')");
        this.followupCampaignLink = page.locator("//a[@href='#/marketing/followup-campaign'][contains(text(),'Follow-up campaigns')]");
        this.dashboardMenu = page.locator("a[href='#/dashboard'].nav-link");
        
        // Campaign List Page
        this.createFollowupCampaignButton = page.locator("//button[contains(@class,'btn')]//span[contains(text(),'Follow-up Campaign')]");
        this.searchCampaignInput = page.locator("//input[@placeholder='Search follow-up campaigns']");
        
        // Campaign Details
        this.campaignTitleInput = page.locator("//input[@placeholder='Campaign description']");
        this.campaignObjectiveInput = page.locator("//input[@placeholder='Campaign objective']");
        
        // Customer Type Selection
        this.customerTypeRegular = page.locator("//div[@id='0-first']//span[text()='Regular']");
        this.customerTypeFleet = page.locator("//div[@id='1-first']//span[text()='Fleet']");
        this.customerTypeBoth = page.locator("//div[@id='2-first']//span[text()='Both']");
        
        // Contact Selection
        this.contactPrimary = page.locator("//div[@id='0-first']//span[text()='Primary']");
        this.contactAll = page.locator("//div[@id='1-first']//span[text()='All']");
        
        // Event Selection
        this.eventSendEstimate = page.locator("//div[@id='0-first']//span[text()='Send estimate']");
        this.eventROInvoiced = page.locator("//div[@id='1-first']//span[text()='RO invoiced']");
        this.eventROFullPaid = page.locator("//div[@id='2-first']//span[text()='RO full paid']");
        this.eventCustomerCreated = page.locator("//div[@id='3-first']//span[text()='Customer created']");
        this.eventVehicleCreated = page.locator("//div[@id='4-first']//span[text()='Vehicle created']");
        
        // Send Follow-up After
        this.sendFollowupCustomDaysInput = page.locator("//input[@placeholder='Enter days']");
        
        // Conditions (optional)
        this.conditionsServiceNameInput = page.locator("//input[@placeholder='Enter upto 5 search terms for service name']");
        
        // Authorization Status
        this.authStatusPending = page.locator("//app-switch-button[@id='campaign-earch-auth']//div[@id='0-first']");
        this.authStatusApproved = page.locator("//app-switch-button[@id='campaign-earch-auth']//div[@id='1-first']");
        this.authStatusDeferred = page.locator("//app-switch-button[@id='campaign-earch-auth']//div[@id='2-first']");
        this.authStatusDeclined = page.locator("//app-switch-button[@id='campaign-earch-auth']//div[@id='3-first']");
        
        // Campaign Type
        this.campaignTypeDropdown = page.locator("//div[contains(@class,'pl-0 selected-value')]");
        this.campaignTypeEmail = page.locator("//div[@class='dropdown-list-wrapper width-100p bottom-list show']//li[@id='item-1']");
        this.campaignTypeSMS = page.locator("//div[@class='dropdown-list-wrapper width-100p bottom-list show']//li[@id='item-0']");
        
        // Template Selection
        this.templateSearchInput = page.locator("//input[@id='template-list-search']");
        this.templateSearchSelect = page.locator("//li[contains(@id,'item-template-list-search0')]");
        
        // Action Buttons
        this.saveButton = page.locator("//button[contains(@class,'btn')]//span[contains(text(),'Save')]");
        this.launchButton = page.locator("//button[contains(@class,'btn-primary')]//span[contains(text(),'Launch')]");
        this.confirmLaunchButton = page.locator("//div[contains(@class,'p-dialog')]//button[@id='dialog-btn-success']");
        this.pauseButton = page.locator("//button[contains(@class,'btn')]//span[contains(text(),'Pause')]");
        this.confirmPauseButton = page.locator("//div[contains(@class,'p-dialog')]//button[contains(@class,'btn btn-primary')]");
        
        // Status Badges
        this.statusBadge = page.locator("//span[@class='badge-al']//span");
        
        // Campaign Link (dynamic) - Click on campaign row or title
        this.getCampaignLink = (campaignName) =>  page.locator(`//div[contains(@class,'campaign-search-item')]//p[contains(normalize-space(),'${campaignName}')]`).first();
        
        // Profile & Logout
        this.profileMenu = page.locator("//div[contains(@class,'profile-img')]").first();
        this.signOutButton = page.locator("//button[contains(@class,'submit')][contains(text(),'Logout')]");
    }

    async navigateToFollowupCampaign() {
        try {
            await this.crmMenu.waitFor({ state: 'visible', timeout: 5000 });
            await this.crmMenu.click();
            await this.page.waitForLoadState('domcontentloaded');
            await this.page.waitForTimeout(2000);
            
            await this.followupCampaignLink.waitFor({ state: 'visible', timeout: 5000 });
            await this.followupCampaignLink.click();
            await this.page.waitForLoadState('domcontentloaded');
            await this.page.waitForTimeout(2000);
        } catch (error) {
            console.log('✗ Failed to navigate to Follow-up Campaign page:', error.message);
            throw error;
        }
    }

    async createFollowupCampaign(campaignData) {
        // Click Create Follow-up Campaign button
        await this.createFollowupCampaignButton.click();
        await this.page.waitForTimeout(2000);
        
        // Enter campaign title and objective
        await this.campaignTitleInput.fill(campaignData.title);
        await this.page.waitForTimeout(500);
        
        await this.campaignObjectiveInput.fill(campaignData.objective);
        await this.page.waitForTimeout(500);
        
        // Select Customer Type
        switch(campaignData.customerType) {
            case 'regular':
                await this.customerTypeRegular.click();
                break;
            case 'fleet':
                await this.customerTypeFleet.click();
                break;
            case 'both':
                await this.customerTypeBoth.click();
                break;
        }
        await this.page.waitForTimeout(500);
        
        // Select Contact
        if (campaignData.contact === 'primary') {
            await this.contactPrimary.click();
        } else {
            await this.contactAll.click();
        }
        await this.page.waitForTimeout(500);
        
        // Select Event
        switch(campaignData.event) {
            case 'sendEstimate':
                await this.eventSendEstimate.click();
                break;
            case 'roInvoiced':
                await this.eventROInvoiced.click();
                break;
            case 'roFullPaid':
                await this.eventROFullPaid.click();
                break;
            case 'customerCreated':
                await this.eventCustomerCreated.click();
                break;
            case 'vehicleCreated':
                await this.eventVehicleCreated.click();
                break;
        }
        await this.page.waitForTimeout(1000);
        
        // Enter custom days for send follow-up after
        await this.sendFollowupCustomDaysInput.fill(campaignData.sendAfterDays.toString());
        await this.page.waitForTimeout(500);
        
        // Optional: Add service name condition (only for estimate-related events)
        if (campaignData.serviceName) {
            await this.conditionsServiceNameInput.fill(campaignData.serviceName);
            await this.page.waitForTimeout(1500);
            
            // Select first service from list
            const serviceSelector = "//div[contains(@class,'service-item-details search-item')]";
            await this.page.waitForSelector(serviceSelector, { timeout: 10000 });
            await this.page.locator(serviceSelector).first().click();
            await this.page.waitForTimeout(1000);
        }
        
        // Select Authorization Status (if specified)
        if (campaignData.authorizationStatus) {
            switch(campaignData.authorizationStatus) {
                case 'pending':
                    await this.authStatusPending.click();
                    break;
                case 'approved':
                    await this.authStatusApproved.click();
                    break;
                case 'deferred':
                    await this.authStatusDeferred.click();
                    break;
                case 'declined':
                    await this.authStatusDeclined.click();
                    break;
            }
            await this.page.waitForTimeout(500);
        }
        
        // Select Campaign Type and Template
        await this.campaignTypeDropdown.click();
        await this.page.waitForTimeout(500);
        
        if (campaignData.type === 'email') {
            await this.campaignTypeEmail.click();
        } else {
            await this.campaignTypeSMS.click();
        }
        await this.page.waitForTimeout(1000);
        
        // Search and select template
        if (campaignData.templateName) {
            await this.templateSearchInput.fill(campaignData.templateName);
            await this.page.waitForTimeout(500);
            
            // Remove last character to trigger search
            await this.templateSearchInput.press('Backspace');
            await this.page.waitForTimeout(1500);
            
            await this.templateSearchSelect.click();
            await this.page.waitForTimeout(1000);
        }
        
        // Save campaign (creates Draft status)
        await this.saveButton.click();
        await this.page.waitForTimeout(3000);
        
        // Navigate to Dashboard and back for search
        await this.dashboardMenu.click();
        await this.page.waitForLoadState('domcontentloaded');
        await this.page.waitForTimeout(2000);
        
        await this.crmMenu.click();
        await this.page.waitForLoadState('domcontentloaded');
        await this.page.waitForTimeout(2000);
        
        await this.followupCampaignLink.click();
        await this.page.waitForLoadState('domcontentloaded');
        await this.page.waitForTimeout(2000);
    }

    async searchCampaign(campaignName) {
        try {
            await this.searchCampaignInput.waitFor({ state: 'visible', timeout: 5000 });
            await this.searchCampaignInput.pressSequentially(campaignName);
            await this.page.keyboard.press('Enter');
            await this.page.waitForTimeout(2000);
        } catch (error) {
            console.log(`✗ Failed to search for campaign '${campaignName}':`, error.message);
            throw error;
        }
    }

   async getCampaignStatus() {
    try {
        // Better: Wait for status badge to appear with timeout
        await this.statusBadge.first().waitFor({ 
            state: 'visible', 
            timeout: 5000 
        });
        
        // Get the status text
        const statusText = await this.statusBadge.first().textContent();
        return statusText?.trim() || '';
        
    } catch (error) {
        // Element didn't appear within timeout
        console.log('✗ Campaign status badge not found:', error.message);
        return '';
    }
}

    async getSuccessToastText() {
        try {
            await this.page.locator("[role='alert']").first().waitFor({ 
                state: 'visible', 
                timeout: 5000 
            });
            
            const toasts = await this.page.locator("[role='alert']").all();
            for (const toast of toasts) {
                const text = await toast.textContent();
                const trimmedText = text.trim();
                if (trimmedText.includes('Success') || trimmedText.includes('saved') || trimmedText.includes('created') || trimmedText.includes('draft')) {
                    return trimmedText;
                }
            }
            if (toasts.length > 0) {
                const text = await toasts[toasts.length - 1].textContent();
                return text.trim();
            }
            return '';
        } catch (error) {
            console.log('✗ Toast notification not found:', error.message);
            return '';
        }
    }

    async openCampaign(campaignName) {
        try {
            const campaignLink = this.getCampaignLink(campaignName);
            await campaignLink.waitFor({ state: 'visible', timeout: 10000 });
            await campaignLink.click();
            await this.page.waitForLoadState('domcontentloaded');
            await this.page.waitForTimeout(3000);
        } catch (error) {
            console.log(`✗ Failed to open campaign '${campaignName}':`, error.message);
            throw error;
        }
    }

    async launchCampaignWithConfirm() {
        try {
            await this.launchButton.waitFor({ state: 'visible', timeout: 10000 });
            await this.launchButton.click();
            await this.page.waitForTimeout(2000);
            
            await this.confirmLaunchButton.waitFor({ state: 'visible', timeout: 10000 });
            await this.confirmLaunchButton.click();
            await this.page.waitForTimeout(5000);
        } catch (error) {
            console.log('✗ Failed to launch campaign:', error.message);
            throw error;
        }
    }

    async pauseCampaignWithConfirm() {
        try {
            await this.pauseButton.waitFor({ state: 'visible', timeout: 5000 });
            await this.pauseButton.click();
            await this.page.waitForTimeout(2000);
            
            await this.confirmPauseButton.waitFor({ state: 'visible', timeout: 5000 });
            await this.confirmPauseButton.click();
            await this.page.waitForTimeout(3000);
            return true;
        } catch (error) {
            console.log('✗ Failed to pause campaign:', error.message);
            return false;
        }
    }

    async signOut() {
        try {
            await this.profileMenu.waitFor({ state: 'visible', timeout: 5000 });
            await this.profileMenu.click();
            await this.page.waitForTimeout(1000);
            
            await this.signOutButton.waitFor({ state: 'visible', timeout: 5000 });
            await this.signOutButton.click();
            await this.page.waitForTimeout(3000);
        } catch (error) {
            console.log('✗ Failed to sign out:', error.message);
            throw error;
        }
    }
}

module.exports = { MarketingFollowupCampaignPage };

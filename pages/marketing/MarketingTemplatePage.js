const { BasePage } = require('../common/BasePage');

class MarketingTemplatePage extends BasePage {
    constructor(page) {
        super(page);
        
        // Navigation
        this.crmMenu = page.locator('a:has-text("CRM")');
        this.marketingMenu = page.locator('a.sec-navbar-link:has-text("Marketing")');
        this.templatesLink = page.locator('a.sec-navbar-link:has-text("Templates")');
        
        // Template List Page
        this.addTemplateButton = page.locator('button.btn-primary.btn-submit:has-text("Template")');
        this.templateSearchInput = page.locator('input#template-list-search');
        
        // Template Type Modal
        this.emailTypeOption = page.locator('p:has-text("Email")').first();
        this.smsTypeOption = page.locator('p:has-text("SMS")').first();
        this.followUpCampaignOption = page.locator('p:has-text("Follow-up")').first();
        this.promotionalCampaignOption = page.locator('p:has-text("Promotional")').first();
        this.createButton = page.locator('button:has-text("Create")');
        
        // Template Form Fields
        this.titleInput = page.locator('//input[@id="template-name"]');
        this.followupEventDropdown = page.locator('//div[@id="placeholder-follow-event-type"]');
        this.emailSubjectInput = page.locator('input#template-subject');
        this.campaignTextArea = page.locator('//textarea[@id="Vtemplate-text"]');
        
        // Followup Event Options
        this.followupEventSendEstimate = page.locator('//span[contains(text(),"Send estimate")]');
        this.followupEventROInvoiced = page.locator('//span[contains(text(),"RO invoiced")]');
        this.followupEventROFullPaid = page.locator('//span[contains(text(),"RO full paid")]');
        this.followupEventCustomerCreated = page.locator('//span[contains(text(),"Customer created")]');
        this.followupEventVehicleCreated = page.locator('//span[contains(text(),"Vehicle created")]');
        
        // Tag Buttons (Customer Tags)
        this.tagFirstName = page.locator('//span[contains(@class,"badge badge-pill")][contains(text(),"First name")]');
        this.tagLastName = page.locator('//span[contains(@class,"badge badge-pill")][contains(text(),"Last name")]');
        this.tagEmail = page.locator('//span[contains(@class,"badge badge-pill")][contains(text(),"Email")]');
        this.tagPhone = page.locator('//span[contains(@class,"badge badge-pill")][contains(text(),"Phone")]');
        
        // Shop Tags
        this.tagShopName = page.locator('//span[contains(@class,"badge badge-pill")][contains(text(),"Shop Name")]');
        this.tagContactNumber = page.locator('//span[contains(@class,"badge badge-pill")][contains(text(),"Contact Number")]');
        this.tagShopEmail = page.locator('//span[contains(@class,"badge badge-pill")][contains(text(),"Shop Email")]');
        this.tagAppointmentRequest = page.locator('//span[contains(@class,"badge badge-pill")][contains(text(),"Appointment Request")]');
        
        // Event Tags
        this.tagEstimateSendDate = page.locator('//span[contains(@class,"badge badge-pill")][contains(text(),"Estimate send date")]');
        this.tagRONumber = page.locator('//span[contains(@class,"badge badge-pill")][contains(text(),"RO #")]');
        this.tagROName = page.locator('//span[contains(@class,"badge badge-pill")][contains(text(),"RO name")]');
        this.tagVehicleYMM = page.locator('//span[contains(@class,"badge badge-pill")][contains(text(),"Vehicle YMM")]');
        this.tagROInvoiceDate = page.locator('//span[contains(@class,"badge badge-pill")][contains(text(),"RO invoice date")]');
        this.tagDeferredServicesLink = page.locator('//span[contains(@class,"badge badge-pill")][contains(text(),"Deferred service link")]');
        this.tagCustomerCreationDate = page.locator('//span[contains(@class,"badge badge-pill")][contains(text(),"Customer creation date")]');
        this.tagVehicleCreationDate = page.locator('//span[contains(@class,"badge badge-pill")][contains(text(),"Vehicle creation date")]');
        
        // Promotional Template Options
        this.promotionalTemplateDefault = page.locator('div.p-dialog-content p:has-text("Default")');
        this.promotionalTemplateFestive = page.locator('div.p-dialog-content p:has-text("Festive")');
        this.promotionalTemplateAnnouncement = page.locator('div.p-dialog-content p:has-text("Announcement")');
        this.promotionalTemplateModern = page.locator('div.p-dialog-content p:has-text("Modern")');
        this.promotionalTemplateProductsServices = page.locator('div.p-dialog-content p:has-text("Products & Services")');
        this.promotionalTemplateNewsletter = page.locator('div.p-dialog-content p:has-text("Newsletter")');
        this.promotionalTemplateClassic = page.locator('div.p-dialog-content p:has-text("Classic")');
        
        // Preview & Save
        this.sendPreviewEmailInput = page.locator('input#template-test-email');
        this.sendPreviewButton = page.locator('button:has-text("Send preview")');
        this.saveButton = page.locator('button#template-save-btn');
        this.cancelButton = page.getByRole('button', { name: 'Cancel' });
        
        // Status toggles
        this.activeToggle = page.locator('#template-active');
    }

    async navigateToMarketingTemplates() {
        // Direct navigation to marketing templates page
        await this.page.goto(`${this.page.url().split('#')[0]}#/marketing/template`);
        await this.page.waitForLoadState('domcontentloaded');
        await this.page.waitForTimeout(3000);
    }

    async selectFollowupEvent(eventType) {
        await this.followupEventDropdown.click();
        await this.page.waitForTimeout(500);
        
        switch(eventType.toLowerCase()) {
            case 'send estimate':
                await this.followupEventSendEstimate.click();
                break;
            case 'ro invoiced':
                await this.followupEventROInvoiced.click();
                break;
            case 'ro full paid':
                await this.followupEventROFullPaid.click();
                break;
            case 'customer created':
                await this.followupEventCustomerCreated.click();
                break;
            case 'vehicle created':
                await this.followupEventVehicleCreated.click();
                break;
            default:
                await this.followupEventSendEstimate.click();
        }
        await this.page.waitForTimeout(500);
    }

    async insertCustomerTags(templateData) {
        // Add template text
        await this.campaignTextArea.fill(templateData.campaignText);
        await this.page.keyboard.press('Enter');
        
        // Insert First Name tag if specified
        if (templateData.useFirstNameTag) {
            await this.tagFirstName.click();
            await this.page.keyboard.press('Enter');
        }
        
        // Insert Last Name tag if specified
        if (templateData.useLastNameTag) {
            await this.tagLastName.click();
            await this.page.keyboard.press('Enter');
        }
        
        // Insert Email tag if specified
        if (templateData.useEmailTag) {
            await this.tagEmail.click();
            await this.page.keyboard.press('Enter');
        }
    }

    async insertShopTags(templateData) {
        // Insert Shop Name tag
        if (templateData.useShopNameTag) {
            await this.tagShopName.click();
            await this.page.keyboard.press('Enter');
        }
        
        // Insert Shop Contact Number
        if (templateData.useContactNumberTag) {
            await this.tagContactNumber.click();
            await this.page.keyboard.press('Enter');
        }
    }

    async insertEventTags(templateData) {
        // Scroll down to see event tags
        await this.page.keyboard.press('PageDown');
        await this.page.waitForTimeout(500);
        
        // Insert Event-specific tags
        if (templateData.useEstimateSendDateTag) {
            await this.tagEstimateSendDate.click();
            await this.page.keyboard.press('Enter');
        }
        
        if (templateData.useVehicleYMMTag) {
            await this.tagVehicleYMM.click();
            await this.page.keyboard.press('Enter');
        }
        
        if (templateData.useRONumberTag) {
            await this.tagRONumber.click();
            await this.page.keyboard.press('Enter');
        }
        
        if (templateData.useRONameTag) {
            await this.tagROName.click();
            await this.page.keyboard.press('Enter');
        }
        
        if (templateData.useROInvoiceDateTag) {
            await this.tagROInvoiceDate.click();
            await this.page.keyboard.press('Enter');
        }
        
        if (templateData.useDeferredServicesLinkTag) {
            await this.tagDeferredServicesLink.click();
            await this.page.keyboard.press('Enter');
        }
        
        if (templateData.useCustomerCreationDateTag) {
            await this.tagCustomerCreationDate.click();
            await this.page.keyboard.press('Enter');
        }
        
        if (templateData.useVehicleCreationDateTag) {
            await this.tagVehicleCreationDate.click();
            await this.page.keyboard.press('Enter');
        }
    }

    async selectPromotionalTemplate(templateStyle) {
        switch(templateStyle.toLowerCase()) {
            case 'default':
                await this.promotionalTemplateDefault.click();
                break;
            case 'festive':
                await this.promotionalTemplateFestive.click();
                break;
            case 'announcement':
                await this.promotionalTemplateAnnouncement.click();
                break;
            case 'modern':
                await this.promotionalTemplateModern.click();
                break;
            case 'products & services':
            case 'products and services':
                await this.promotionalTemplateProductsServices.click();
                break;
            case 'newsletter':
                await this.promotionalTemplateNewsletter.click();
                break;
            case 'classic':
                await this.promotionalTemplateClassic.click();
                break;
            default:
                await this.promotionalTemplateDefault.click();
        }
        await this.page.waitForTimeout(500);
    }

    async createFollowupEmailTemplate(templateData) {
        // Click Add Template button
        await this.addTemplateButton.click();
        await this.page.waitForTimeout(2000);
        
        // Select Email type
        await this.emailTypeOption.click();
        await this.page.waitForTimeout(1000);
        
        // Select Follow-up campaign type
        await this.followUpCampaignOption.click();
        await this.page.waitForTimeout(1000);
        
        // Click Create button
        await this.createButton.click();
        await this.page.waitForTimeout(2000);
        
        // Fill template title
        await this.titleInput.fill(templateData.title);
        await this.page.waitForTimeout(500);
        
        // Select followup event
        await this.selectFollowupEvent(templateData.followupEvent);
        
        // Fill email subject
        await this.emailSubjectInput.fill(templateData.emailSubject);
        await this.page.waitForTimeout(500);
        
        // Insert customer tags
        await this.insertCustomerTags(templateData);
        
        // Insert shop tags
        await this.insertShopTags(templateData);
        
        // Insert event tags
        await this.insertEventTags(templateData);
        
        // Send preview email if specified
        if (templateData.sendPreviewEmail) {
            await this.page.keyboard.press('PageDown');
            await this.sendPreviewEmailInput.fill(templateData.previewEmail);
            await this.sendPreviewButton.click();
            await this.page.waitForTimeout(3000);
        }
        
        // Click Save
        await this.saveButton.click();
        await this.page.waitForTimeout(2000);
        
        // Handle any potential confirmation dialogs
        const confirmButton = this.page.locator('button:has-text("OK"), button:has-text("Confirm"), button:has-text("Yes")');
        const isConfirmVisible = await confirmButton.isVisible().catch(() => false);
        if (isConfirmVisible) {
            await confirmButton.click();
            await this.page.waitForTimeout(1000);
        }
    }

    async createPromotionalEmailTemplate(templateData) {
        // Click Add Template button
        await this.addTemplateButton.click();
        await this.page.waitForTimeout(2000);
        
        // Select Email type
        await this.emailTypeOption.click();
        await this.page.waitForTimeout(1000);
        
        // Select Promotional campaign type
        await this.promotionalCampaignOption.click();
        await this.page.waitForTimeout(2000);
        
        // Select promotional template style
        await this.selectPromotionalTemplate(templateData.promotionalStyle);
        
        // Click Create button
        await this.createButton.click();
        await this.page.waitForTimeout(2000);
        
        // Fill template title
        await this.titleInput.fill(templateData.title);
        await this.page.waitForTimeout(500);
        
        // Fill email subject - different locators for different template styles
        const isDefaultTemplate = templateData.promotionalStyle.toLowerCase() === 'default';
        
        if (isDefaultTemplate) {
            // Default template uses standard subject input
            await this.emailSubjectInput.fill(templateData.emailSubject);
        } else {
            // Other templates have specific subject inputs - use generic locator that matches any template-subject-* input
            const subjectInput = this.page.locator('//input[starts-with(@id, "template-subject-")]').first();
            await subjectInput.waitFor({ state: 'visible', timeout: 10000 });
            await subjectInput.fill(templateData.emailSubject);
        }
        await this.page.waitForTimeout(500);
        
        // Only Default template allows campaign text and tags
        if (isDefaultTemplate) {
            // Insert customer tags
            await this.insertCustomerTags(templateData);
            
            // Insert shop tags
            await this.insertShopTags(templateData);
        }
        
        // Send preview email if specified
        if (templateData.sendPreviewEmail) {
            await this.page.keyboard.press('PageDown');
            await this.sendPreviewEmailInput.fill(templateData.previewEmail);
            await this.sendPreviewButton.click();
            await this.page.waitForTimeout(3000);
        }
        
        // Click Save
        await this.saveButton.click();
        await this.page.waitForTimeout(2000);
        
        // Handle any potential confirmation dialogs
        const confirmButton = this.page.locator('button:has-text("OK"), button:has-text("Confirm"), button:has-text("Yes")');
        const isConfirmVisible = await confirmButton.isVisible().catch(() => false);
        if (isConfirmVisible) {
            await confirmButton.click();
            await this.page.waitForTimeout(1000);
        }
    }

    async createFollowupSMSTemplate(templateData) {
        // Click Add Template button
        await this.addTemplateButton.click();
        await this.page.waitForTimeout(2000);
        
        // Select SMS type
        await this.smsTypeOption.click();
        await this.page.waitForTimeout(1000);
        
        // Select Follow-up campaign type
        await this.followUpCampaignOption.click();
        await this.page.waitForTimeout(1000);
        
        // Click Create button
        await this.createButton.click();
        await this.page.waitForTimeout(2000);
        
        // Fill template title
        await this.titleInput.fill(templateData.title);
        await this.page.waitForTimeout(500);
        
        // Select followup event
        await this.selectFollowupEvent(templateData.followupEvent);
        
        // Fill SMS campaign text
        if (templateData.campaignText) {
            await this.campaignTextArea.click();
            await this.page.waitForTimeout(500);
            await this.campaignTextArea.fill(templateData.campaignText);
            await this.page.waitForTimeout(1000);
        } else {
            // Legacy approach: Insert tags individually
            await this.insertCustomerTags(templateData);
            await this.insertShopTags(templateData);
            await this.insertEventTags(templateData);
        }
        
        // Click Save (no preview email for SMS)
        await this.saveButton.click();
        await this.page.waitForTimeout(2000);
        
        // Handle any potential confirmation dialogs
        const confirmButton = this.page.locator('button:has-text("OK"), button:has-text("Confirm"), button:has-text("Yes")');
        const isConfirmVisible = await confirmButton.isVisible().catch(() => false);
        if (isConfirmVisible) {
            await confirmButton.click();
            await this.page.waitForTimeout(1000);
        }
    }

    async searchTemplate(templateName, clickResult = false) {
        // Fill the search input
        await this.templateSearchInput.fill(templateName);
        await this.page.waitForTimeout(500);
        // Press backspace to trigger search results
        await this.templateSearchInput.press('Backspace');
        await this.page.waitForTimeout(3000); // Wait for search results to populate
        
        // Optionally click on the search result to open template details
        if (clickResult) {
            const searchResult = this.page.locator("//div[@class='data-box w-100 pl-2']").first();
            const resultExists = await searchResult.isVisible().catch(() => false);
            if (resultExists) {
                await searchResult.click();
                await this.page.waitForTimeout(3000); // Wait for template detail page to load
            }
        }
    }

    async verifyTemplateInList(templateName) {
        try {
            // Search for the template
            await this.searchTemplate(templateName);
            
            // Look for the template in the list
            const templateRow = this.page.locator(`//td[contains(text(),"${templateName}")]`);
            const isVisible = await templateRow.isVisible({ timeout: 5000 }).catch(() => false);
            
            return isVisible;
        } catch (error) {
            return false;
        }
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

module.exports = { MarketingTemplatePage };

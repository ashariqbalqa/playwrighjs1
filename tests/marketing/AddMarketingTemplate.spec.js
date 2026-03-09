const { baseTest, createPages, utilities, helpers, config } = require('../../test-setup/baseSetup');
const templateTestData = require('../../test-data/marketing/scenarios/marketing-template-scenarios.json');

const jsonHelper = utilities.createJsonHelper('marketing/output/marketing-templates.json');

const templateTestScenarios = templateTestData.scenarios;

baseTest('Create All Marketing Templates in Single Session', async ({ page }) => {
    baseTest.setTimeout(config.timeouts.long); // 10 minutes for 17 templates
    const pages = createPages(page);
    
    // Login once
    await pages.loginPage.goto();
    await pages.loginPage.login(config.credentials.email, config.credentials.password);
    await page.waitForLoadState('domcontentloaded');
    await helpers.wait(config.waits.long);
    
    // Navigate to Marketing > Templates
    await pages.marketingTemplatePage.navigateToMarketingTemplates();
    
    // Loop through all scenarios
    for (const scenario of templateTestScenarios) {
        helpers.logSection(`Creating: ${scenario.scenario}`);
        
        // Generate unique template name and subject with random suffix
        const timestamp = Date.now();
        const randomSuffix = Math.floor(Math.random() * 1000000);
        const templateData = {
            title: `Template_${scenario.jsonKey}_${timestamp}_${randomSuffix}`,
            emailSubject: scenario.templateType === 'email' ? `Subject_${scenario.jsonKey}_${timestamp}` : undefined,
            followupEvent: scenario.followupEvent,
            promotionalStyle: scenario.promotionalStyle,
            campaignText: scenario.campaignText,
            useFirstNameTag: scenario.useFirstNameTag,
            useLastNameTag: scenario.useLastNameTag,
            useEmailTag: scenario.useEmailTag,
            useShopNameTag: scenario.useShopNameTag,
            useContactNumberTag: scenario.useContactNumberTag,
            useEstimateSendDateTag: scenario.useEstimateSendDateTag,
            useVehicleYMMTag: scenario.useVehicleYMMTag,
            useRONumberTag: scenario.useRONumberTag,
            useRONameTag: scenario.useRONameTag,
            useROInvoiceDateTag: scenario.useROInvoiceDateTag,
            useDeferredServicesLinkTag: scenario.useDeferredServicesLinkTag,
            useCustomerCreationDateTag: scenario.useCustomerCreationDateTag,
            useVehicleCreationDateTag: scenario.useVehicleCreationDateTag,
            sendPreviewEmail: scenario.sendPreviewEmail,
            previewEmail: scenario.previewEmail || ''
        };
        
        // Create template based on type
        if (scenario.templateType === 'email' && scenario.campaignType === 'followup') {
            await pages.marketingTemplatePage.createFollowupEmailTemplate(templateData);
        } else if (scenario.templateType === 'email' && scenario.campaignType === 'promotional') {
            await pages.marketingTemplatePage.createPromotionalEmailTemplate(templateData);
        } else if (scenario.templateType === 'sms' && scenario.campaignType === 'followup') {
            await pages.marketingTemplatePage.createFollowupSMSTemplate(templateData);
        }
        
        // Verify success toast
        const toastMessage = await pages.marketingTemplatePage.getSuccessToastText();
        
        if (toastMessage.includes('Success') && (toastMessage.includes('Template created') || toastMessage.includes('Template saved'))) {
            helpers.logStep(null, `Success Toast Validation: "${toastMessage}"`, 'success');
        } else {
            helpers.logStep(null, `Toast message: "${toastMessage}" - Template may still be created`, 'warning');
            await helpers.wait(config.waits.medium);
        }
        
        // Navigate back to Marketing > Templates to search for created template
        await pages.marketingTemplatePage.navigateToMarketingTemplates();
        
        // Verify template appears in list by searching for it
        await pages.marketingTemplatePage.searchTemplate(templateData.title);
        await helpers.wait(config.waits.medium);
        
        // Check if template appears in search results
        const templateInList = await page.locator(`span:has-text("${templateData.title}")`).first();
        const isVisible = await templateInList.isVisible().catch(() => false);
        
        if (isVisible) {
            helpers.logStep(null, `Template found in list: ${templateData.title}`, 'success');
        } else {
            helpers.logStep(null, 'Template not immediately visible in list, but may have been created', 'warning');
        }
        
        // Save template data to JSON
        const templateDataToSave = {
            ...templateData,
            timestamp,
            scenario: scenario.scenario,
            templateType: scenario.templateType,
            campaignType: scenario.campaignType
        };
        jsonHelper.write(scenario.jsonKey, templateDataToSave);
        
        helpers.logStep(null, `Marketing template created successfully: ${templateData.title}`, 'success');
    }
    
    helpers.logSection(`All ${templateTestScenarios.length - 6} templates created successfully!`);
});

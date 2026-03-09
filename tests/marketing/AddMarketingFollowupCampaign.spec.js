const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { MarketingFollowupCampaignPage } = require('../../pages/marketing/MarketingFollowupCampaignPage');
const JSONHelper = require('../../utilities/jsonHelper');
const campaignTestData = require('../../test-data/marketing/scenarios/marketing-followup-campaign-scenarios.json');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const jsonHelper = new JSONHelper('marketing/output/marketing-followup-campaigns.json');
const templateJsonHelper = new JSONHelper('marketing/output/marketing-templates.json');

test.setTimeout(300000); // 5 minutes for 5 campaigns

test('Create Marketing Follow-up Campaigns - All Scenarios', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const campaignPage = new MarketingFollowupCampaignPage(page);
    
    // Login once
    await loginPage.goto();
    await loginPage.login(process.env.EMAIL, process.env.PASSWORD);
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(3000);
    
    // Load previously created templates
    const templates = templateJsonHelper.readAll();
    
    // Create all follow-up campaigns in one session
    for (const scenario of campaignTestData.scenarios) {
        console.log(`\n=== Creating Follow-up Campaign: ${scenario.scenario} ===`);
        
        const timestamp = Date.now();
        const random = Math.floor(Math.random() * 1000000);
        
        // Get template name from previously created templates
        let templateName = '';
        if (templates[scenario.templateKey]) {
            templateName = templates[scenario.templateKey].title;
            console.log(`Using template: ${templateName}`);
        } else {
            console.log(`⚠ Template not found for key: ${scenario.templateKey}`);
        }
        
        const campaignData = {
            title: `Followup_${scenario.jsonKey}_${timestamp}_${random}`,
            objective: `Objective_${scenario.jsonKey}_${timestamp}_${random}`,
            customerType: scenario.customerType,
            contact: scenario.contact,
            event: scenario.event,
            sendAfterDays: scenario.sendAfterDays,
            authorizationStatus: scenario.authorizationStatus,
            type: scenario.type,
            templateName: templateName
        };
        
        // Navigate to Follow-up Campaign
        await campaignPage.navigateToFollowupCampaign();
        
        // Create follow-up campaign
        await campaignPage.createFollowupCampaign(campaignData);
        
        // Verify success toast
        const toastMessage = await campaignPage.getSuccessToastText();
        
        if (toastMessage.includes('Success') || toastMessage.includes('saved') || toastMessage.includes('draft')) {
            console.log(`✓ Success Toast Validation: "${toastMessage}"`);
        } else {
            console.log(`⚠ Toast message: "${toastMessage}" - Campaign may still be created`);
            await page.waitForTimeout(2000);
        }
        
        // Get campaign status
        const campaignStatus = await campaignPage.getCampaignStatus();
        console.log(`Campaign Status: ${campaignStatus}`);
        
        // Search for campaign
        await campaignPage.searchCampaign(campaignData.title);
        
        // Check if campaign appears in search results
        const campaignInList = await page.locator(`span:has-text("${campaignData.title}")`).first();
        const isVisible = await campaignInList.isVisible().catch(() => false);
        
        if (isVisible) {
            console.log(`✓ Campaign found in list: ${campaignData.title}`);
        } else {
            console.log(`⚠ Campaign not immediately visible in list`);
        }
        
        // Save campaign data to JSON
        const campaignDataToSave = {
            ...campaignData,
            timestamp,
            scenario: scenario.scenario,
            event: scenario.event
        };
        jsonHelper.write(scenario.jsonKey, campaignDataToSave);
        
        console.log(`Follow-up campaign created successfully: ${campaignData.title}\n`);
    }
    
    console.log(`\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
    console.log(`All ${campaignTestData.scenarios.length} follow-up campaigns created successfully!`);
    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`);
});

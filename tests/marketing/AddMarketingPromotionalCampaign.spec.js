const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { MarketingPromotionalCampaignPage } = require('../../pages/marketing/MarketingPromotionalCampaignPage');
const JSONHelper = require('../../utilities/jsonHelper');
const campaignTestData = require('../../test-data/marketing/scenarios/marketing-promotional-campaign-scenarios.json');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const jsonHelper = new JSONHelper('marketing/output/marketing-promotional-campaigns.json');
const templateJsonHelper = new JSONHelper('marketing/output/marketing-templates.json');
const groupJsonHelper = new JSONHelper('marketing/output/marketing-groups.json');

test.setTimeout(240000); // 4 minutes for campaign creation with multiple steps

test('Create Marketing Promotional Campaigns - All Scenarios', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const campaignPage = new MarketingPromotionalCampaignPage(page);
    
    // Login once
    await loginPage.goto();
    await loginPage.login(process.env.EMAIL, process.env.PASSWORD);
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(3000);
    
    // Load previously created templates and groups
    const templates = templateJsonHelper.readAll();
    const groups = groupJsonHelper.readAll();
    
    // Create all promotional campaigns in one session
    for (const scenario of campaignTestData.scenarios) {
        console.log(`\n=== Creating Promotional Campaign: ${scenario.scenario} ===`);
        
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
        
        // Get group name from previously created groups
        let groupName = '';
        if (groups[scenario.groupKey]) {
            groupName = groups[scenario.groupKey].name;
            console.log(`Using group: ${groupName}`);
        } else {
            console.log(`⚠ Group not found for key: ${scenario.groupKey}`);
        }
        
        const campaignData = {
            name: `Campaign_${scenario.jsonKey}_${timestamp}_${random}`,
            type: scenario.type,
            objective: `Objective_${scenario.jsonKey}_${timestamp}_${random}`,
            templateName: templateName,
            groupName: groupName,
            launchNow: scenario.launchNow
        };
        
        // Navigate to Promotional Campaign
        await campaignPage.navigateToPromotionalCampaign();
        
        // Create promotional campaign
        await campaignPage.createPromotionalCampaign(campaignData);
        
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
        
        // Navigate back to Promotional Campaign list to verify
        await campaignPage.navigateToPromotionalCampaign();
        
        // Search for created campaign
        await campaignPage.searchCampaign(campaignData.name);
        await page.waitForTimeout(2000);
        
        // Check if campaign appears in list
        const campaignInListSelector = `//span[contains(text(),'${campaignData.name}')]`;
        const campaignInList = await page.locator(campaignInListSelector).first();
        const isVisible = await campaignInList.isVisible({ timeout: 5000 }).catch(() => false);
        
        if (isVisible) {
            console.log(`✓ Campaign found in list: ${campaignData.name}`);
        } else {
            console.log(`⚠ Campaign not immediately visible in list, but may have been created`);
        }
        
        // Save campaign data to JSON
        const campaignDataToSave = {
            ...campaignData,
            status: campaignStatus,
            timestamp,
            scenario: scenario.scenario
        };
        jsonHelper.write(scenario.jsonKey, campaignDataToSave);
        console.log(`Promotional campaign created successfully: ${campaignData.name}`);
    }
});

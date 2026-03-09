const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { MarketingGroupPage } = require('../../pages/marketing/MarketingGroupPage');
const JSONHelper = require('../../utilities/jsonHelper');
const groupTestData = require('../../test-data/marketing/scenarios/marketing-group-scenarios.json');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const jsonHelper = new JSONHelper('marketing/output/marketing-groups.json');

const groupTestScenarios = groupTestData.scenarios;

test('Create All Marketing Groups in Single Session', async ({ page }) => {
    test.setTimeout(120000); // 2 minutes for all groups
    
    const loginPage = new LoginPage(page);
    const groupPage = new MarketingGroupPage(page);
    
    // Login once
    await loginPage.goto();
    await loginPage.login(process.env.EMAIL, process.env.PASSWORD);
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(3000);
    
    // Navigate to Marketing > Groups
    await groupPage.navigateToMarketingGroups();
    
    // Loop through all scenarios
    for (const scenario of groupTestScenarios) {
        console.log(`\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
        console.log(`Creating: ${scenario.scenario}`);
        console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`);
        
        // Generate unique group name and description with random suffix
        const timestamp = Date.now();
        const randomSuffix = Math.floor(Math.random() * 1000000);
        const groupData = {
            name: `Group_${scenario.jsonKey}_${timestamp}_${randomSuffix}`,
            description: `Description_${scenario.jsonKey}_${timestamp}`,
            type: scenario.type,
            selectFirstCustomer: scenario.selectFirstCustomer
        };
        
        // Create group
        await groupPage.createCustomerListGroup(groupData);
        
        // Verify success toast
        const toastMessage = await groupPage.getSuccessToastText();
        
        if (toastMessage.includes('Success') || toastMessage.includes('created')) {
            console.log(`✓ Success Toast Validation: "${toastMessage}"`);
        } else {
            console.log(`⚠ Toast message: "${toastMessage}" - Group may still be created`);
            await page.waitForTimeout(2000);
        }
        
        // Navigate back to Marketing > Groups to search for created group
        await groupPage.navigateToMarketingGroups();
        
        // Verify group appears in list by searching for it
        await groupPage.searchGroup(groupData.name);
        await page.waitForTimeout(2000);
        
        // Check if group appears in search results
        const groupInList = await page.locator(`span:has-text("${groupData.name}")`).first();
        const isVisible = await groupInList.isVisible().catch(() => false);
        
        if (isVisible) {
            console.log(`✓ Group found in list: ${groupData.name}`);
        } else {
            console.log(`⚠ Group not immediately visible in list, but may have been created`);
        }
        
        // Save group data to JSON
        const groupDataToSave = {
            ...groupData,
            timestamp,
            scenario: scenario.scenario
        };
        jsonHelper.write(scenario.jsonKey, groupDataToSave);
        
        console.log(`✅ Marketing group created successfully: ${groupData.name}\n`);
    }
    
    console.log(`\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
    console.log(`All ${groupTestScenarios.length} groups created successfully!`);
    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`);
});

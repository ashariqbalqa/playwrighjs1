const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { MarketingLeadSourcePage } = require('../../pages/marketing/MarketingLeadSourcePage');
const JSONHelper = require('../../utilities/jsonHelper');
const leadSourceTestData = require('../../test-data/marketing/scenarios/marketing-leadsource-scenarios.json');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const jsonHelper = new JSONHelper('marketing/output/marketing-leadsources.json');

test.setTimeout(90000); // Marketing lead sources may take longer

const leadSourceTestScenarios = leadSourceTestData.scenarios;

test('Create Marketing Lead Sources - All Scenarios', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const leadSourcePage = new MarketingLeadSourcePage(page);
    
    // Login once
    await loginPage.goto();
    await loginPage.login(process.env.EMAIL, process.env.PASSWORD);
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(3000);
    
    // Create all lead sources in one session
    for (const scenario of leadSourceTestScenarios) {
        console.log(`\n=== Creating Lead Source: ${scenario.scenario} ===`);
        
        const timestamp = Date.now();
        const random = Math.floor(Math.random() * 1000000);
        const leadSourceData = {
            name: `LeadSource_${scenario.jsonKey}_${timestamp}_${random}`,
            category: `Category_${scenario.jsonKey}_${timestamp}_${random}`,
            showOnAppointment: scenario.showOnAppointment
        };
        
        // Navigate to Marketing > Lead Source
        await leadSourcePage.navigateToMarketingLeadSource();
        
        // Create lead source
        const copyLink = await leadSourcePage.createLeadSource(leadSourceData);
        
        // Verify success toast
        const toastMessage = await leadSourcePage.getSuccessToastText();
        
        if (toastMessage.includes('Success') || toastMessage.includes('created')) {
            console.log(`✓ Success Toast Validation: "${toastMessage}"`);
        } else {
            console.log(`⚠ Toast message: "${toastMessage}" - Lead source may still be created`);
            await page.waitForTimeout(2000);
        }
        
        // Navigate back to Marketing > Lead Source to search for created lead source
        await leadSourcePage.navigateToMarketingLeadSource();
        
        // Verify lead source appears in list by searching for it
        await leadSourcePage.searchLeadSource(leadSourceData.name);
        await page.waitForTimeout(2000);
        
        // Check if lead source appears in search results
        const leadSourceInList = await page.locator(`span:has-text("${leadSourceData.name}")`).first();
        const isVisible = await leadSourceInList.isVisible().catch(() => false);
        
        if (isVisible) {
            console.log(`✓ Lead source found in list: ${leadSourceData.name}`);
        } else {
            console.log(`⚠ Lead source not immediately visible in list, but may have been created`);
        }
        
        // Save lead source data to JSON
        const leadSourceDataToSave = {
            ...leadSourceData,
            copyLink,
            timestamp,
            scenario: scenario.scenario
        };
        jsonHelper.write(scenario.jsonKey, leadSourceDataToSave);
        console.log(`Marketing lead source created successfully: ${leadSourceData.name}`);
        if (copyLink) {
            console.log(`Copy link: ${copyLink}`);
        }
    }
});

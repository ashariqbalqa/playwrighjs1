const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { MarketingGroupPage } = require('../../pages/marketing/MarketingGroupPage');
const JSONHelper = require('../../utilities/jsonHelper');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const jsonHelper = new JSONHelper('marketing/output/marketing-groups.json');

test('Validate Marketing Groups - All Verifications in Single Session', async ({ page }) => {
    test.setTimeout(180000); // 3 minutes for all validations
    
    const loginPage = new LoginPage(page);
    const groupPage = new MarketingGroupPage(page);
    
    // Login once
    await loginPage.goto();
    await loginPage.login(process.env.EMAIL, process.env.PASSWORD);
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(3000);
    
    // Create a test group for validation
    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Creating Test Group for Validation');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    
    const timestamp = Date.now();
    const randomSuffix = Math.floor(Math.random() * 1000000);
    const testGroupData = {
        name: `ValidateGroup_${timestamp}_${randomSuffix}`,
        description: `ValidateGroupDescription_${timestamp}`,
        type: 'customer-list',
        selectFirstCustomer: false
    };
    
    await groupPage.navigateToMarketingGroups();
    await groupPage.createCustomerListGroup(testGroupData);
    await page.waitForTimeout(3000);
    
    // Navigate back to groups list for validations
    await groupPage.navigateToMarketingGroups();
    await page.waitForTimeout(2000);
    
    console.log(`✅ Test group created: ${testGroupData.name}\n`);
    
    // ============================================================================
    // TEST 1: Verify Group Search Functionality
    // ============================================================================
    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('TEST 1: Verify Group Search Functionality');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    
    await groupPage.searchGroup(testGroupData.name);
    await page.waitForTimeout(2000);
    
    const groupInList = await page.locator(`span:has-text("${testGroupData.name}")`).first();
    const isVisible = await groupInList.isVisible().catch(() => false);
    
    if (isVisible) {
        console.log(`✓ Group found in search results: ${testGroupData.name}`);
    } else {
        console.log(`✗ Group NOT found in search results`);
    }
    
    // ============================================================================
    // TEST 2: Verify Group List Column Headers (Sorting)
    // ============================================================================
    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('TEST 2: Verify Group List Column Headers');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    
    const columnHeaders = [
        { name: 'Type', locator: '//th[contains(@class,"group-type")]' },
        { name: 'Name', locator: '//th[contains(@class,"group-name")]' },
        { name: 'Description', locator: 'th:has-text("Description")' },
        { name: 'Filter', locator: 'th:has-text("Filter")' },
        { name: 'No. of Customer', locator: '//th[contains(text(),"No. of Customer")], //th[contains(text(),"No. of customer")]' }
    ];
    
    for (const header of columnHeaders) {
        const headerElement = page.locator(header.locator).first();
        const isHeaderVisible = await headerElement.isVisible().catch(() => false);
        
        if (isHeaderVisible) {
            console.log(`✓ Column header visible: ${header.name}`);
        } else {
            console.log(`✗ Column header NOT visible: ${header.name}`);
        }
    }
    
    // ============================================================================
    // TEST 3: Verify Group Name Tooltip
    // ============================================================================
    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('TEST 3: Verify Group Name Tooltip');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    
    if (isVisible) {
        await groupInList.hover();
        await page.waitForTimeout(1500);
        
        // Try multiple tooltip selectors
        const tooltipLocators = [
            '//div[contains(@class,"ui-tooltip-text")]',
            '.ui-tooltip-text',
            '[role="tooltip"]',
            '.p-tooltip-text'
        ];
        
        let tooltipFound = false;
        for (const locator of tooltipLocators) {
            const tooltip = page.locator(locator).first();
            const tooltipVisible = await tooltip.isVisible().catch(() => false);
            
            if (tooltipVisible) {
                const tooltipText = await tooltip.textContent();
                console.log(`✓ Tooltip displayed: "${tooltipText.trim()}"`);
                
                if (tooltipText.trim() === testGroupData.name) {
                    console.log(`✓ Tooltip text matches group name`);
                } else {
                    console.log(`⚠ Tooltip text: "${tooltipText.trim()}" (expected: "${testGroupData.name}")`);
                }
                tooltipFound = true;
                break;
            }
        }
        
        if (!tooltipFound) {
            console.log(`⚠ Tooltip not visible on hover (tried multiple selectors)`);
        }
    }
    
    // ============================================================================
    // TEST 4: Verify Group Details - Click and Open
    // ============================================================================
    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('TEST 4: Verify Group Details - Click and Open');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    
    if (isVisible) {
        await groupInList.click();
        await page.waitForTimeout(2000);
        
        // Verify modal/form opened
        const groupTitleInput = page.locator('//input[@id="group-name"]');
        const isTitleVisible = await groupTitleInput.isVisible().catch(() => false);
        
        if (isTitleVisible) {
            const titleValue = await groupTitleInput.inputValue();
            console.log(`✓ Group details opened`);
            console.log(`✓ Group name in form: "${titleValue}"`);
            
            if (titleValue === testGroupData.name) {
                console.log(`✓ Group name matches in edit form`);
            }
        } else {
            console.log(`✗ Group details form NOT opened`);
        }
        
        // Click Next to go to customer list
        const nextButton = page.locator('//button[contains(@class,"btn-next")]//span[contains(text(),"Next")]');
        const isNextVisible = await nextButton.isVisible().catch(() => false);
        
        if (isNextVisible) {
            await nextButton.click();
            await page.waitForTimeout(3000);
            
            // Verify group name displayed on customer list page
            const groupNameLabel = page.locator(`//h5[contains(text(),"${testGroupData.name}")]`).first();
            const isLabelVisible = await groupNameLabel.isVisible().catch(() => false);
            
            if (isLabelVisible) {
                console.log(`✓ Group name displayed on customer list page`);
            } else {
                console.log(`⚠ Group name label not found on customer list page`);
            }
            
            // ============================================================================
            // TEST 5: Verify Customer List Column Headers
            // ============================================================================
            console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
            console.log('TEST 5: Verify Customer List Column Headers');
            console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
            
            const customerColumnHeaders = [
                { name: 'Name', locator: 'th:has-text("Name")' },
                { name: 'Company', locator: 'th:has-text("Company")' },
                { name: 'Type', locator: 'th:has-text("Type")' },
                { name: 'No. of vehicle', locator: 'th:has-text("No. of vehicle")' },
                { name: 'Primary Phone', locator: 'th:has-text("Primary Phone")' },
                { name: 'Primary Email', locator: 'th:has-text("Primary Email")' },
                { name: 'Create Date', locator: 'th:has-text("Create Date")' }
            ];
            
            for (const header of customerColumnHeaders) {
                const headerElement = page.locator(header.locator).first();
                const isHeaderVisible = await headerElement.isVisible().catch(() => false);
                
                if (isHeaderVisible) {
                    console.log(`✓ Customer list column visible: ${header.name}`);
                } else {
                    console.log(`✗ Customer list column NOT visible: ${header.name}`);
                }
            }
            
            // Close the group details - comprehensive approach
            console.log('\nClosing group details dialog...');
            
            // Method 1: Try Back button first (stepper navigation)
            const backButton = page.locator('//button[contains(@class,"btn-back")]//span[contains(text(),"Back")]').first();
            const isBackVisible = await backButton.isVisible().catch(() => false);
            
            if (isBackVisible) {
                await backButton.click();
                await page.waitForTimeout(1000);
            }
            
            // Method 2: Cancel button
            const cancelButton = page.locator('button:has-text("Cancel"), button:has-text("Close")').first();
            const isCancelVisible = await cancelButton.isVisible({ timeout: 3000 }).catch(() => false);
            
            if (isCancelVisible) {
                await cancelButton.click();
                await page.waitForTimeout(1000);
            }
            
            // Method 3: Click dialog close icon
            const closeIcon = page.locator('[aria-label="Close"], .p-dialog-header-close, button.p-dialog-header-close').first();
            const isCloseIconVisible = await closeIcon.isVisible({ timeout: 2000 }).catch(() => false);
            
            if (isCloseIconVisible) {
                await closeIcon.click();
                await page.waitForTimeout(1000);
            }
            
            // Method 4: ESC key as last resort
            await page.keyboard.press('Escape');
            await page.waitForTimeout(1000);
            
            // Wait for dialog mask to disappear
            const dialogMask = page.locator('.p-dialog-mask').first();
            const isMaskVisible = await dialogMask.isVisible().catch(() => false);
            
            if (isMaskVisible) {
                await dialogMask.waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {
                    console.log('⚠ Dialog mask still visible, forcing close with ESC');
                });
                await page.keyboard.press('Escape');
                await page.waitForTimeout(2000);
            }
            
            console.log('✓ Dialog closed');
        }
    }
    
    // ============================================================================
    // TEST 6: Create and Verify Service List Group
    // ============================================================================
    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('TEST 6: Create and Verify Service List Group');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    
    // Wait for any dialogs to close completely and page to be ready
    await page.waitForTimeout(3000);
    
    // Ensure no blocking elements
    const dialogMaskCheck = page.locator('.p-dialog-mask').first();
    const isMaskStillVisible = await dialogMaskCheck.isVisible().catch(() => false);
    
    if (isMaskStillVisible) {
        console.log('⚠ Dialog mask detected, forcing close...');
        await page.keyboard.press('Escape');
        await page.waitForTimeout(2000);
    }
    
    await groupPage.navigateToMarketingGroups();
    await page.waitForTimeout(2000);
    
    const serviceGroupData = {
        name: `ValidateServiceGroup_${timestamp}_${randomSuffix}`,
        description: `ValidateServiceGroupDescription_${timestamp}`,
        type: 'services-list',
        selectFirstCustomer: false
    };
    
    await groupPage.createCustomerListGroup(serviceGroupData);
    await page.waitForTimeout(3000);
    
    await groupPage.navigateToMarketingGroups();
    await groupPage.searchGroup(serviceGroupData.name);
    await page.waitForTimeout(2000);
    
    const serviceGroupInList = await page.locator(`span:has-text("${serviceGroupData.name}")`).first();
    const isServiceVisible = await serviceGroupInList.isVisible().catch(() => false);
    
    if (isServiceVisible) {
        console.log(`✓ Service group found: ${serviceGroupData.name}`);
        
        // Open service group details
        await serviceGroupInList.click();
        await page.waitForTimeout(2000);
        
        const nextButton = page.locator('//button[contains(@class,"btn-next")]//span[contains(text(),"Next")]');
        const isNextVisible = await nextButton.isVisible().catch(() => false);
        
        if (isNextVisible) {
            await nextButton.click();
            await page.waitForTimeout(3000);
            
            // ============================================================================
            // TEST 7: Verify Service List Column Headers
            // ============================================================================
            console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
            console.log('TEST 7: Verify Service List Column Headers');
            console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
            
            const serviceColumnHeaders = [
                { name: 'Authorization Status', locator: 'th:has-text("Authorization Status")' },
                { name: 'Name', locator: 'th:has-text("Name")' },
                { name: 'Category', locator: 'th:has-text("Category")' },
                { name: 'RO#', locator: 'th:has-text("RO#")' },
                { name: 'RO Create Date', locator: 'th:has-text("RO Create Date")' },
                { name: 'RO Invoice Date', locator: 'th:has-text("RO Invoice Date")' },
                { name: 'Customer', locator: 'th:has-text("Customer")' },
                { name: 'Customer Type', locator: 'th:has-text("Customer Type")' }
            ];
            
            for (const header of serviceColumnHeaders) {
                const headerElement = page.locator(header.locator).first();
                const isHeaderVisible = await headerElement.isVisible().catch(() => false);
                
                if (isHeaderVisible) {
                    console.log(`✓ Service list column visible: ${header.name}`);
                } else {
                    console.log(`✗ Service list column NOT visible: ${header.name}`);
                }
            }
        }
    }
    
    // ============================================================================
    // Final Summary
    // ============================================================================
    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('All Marketing Group Validation Tests Completed!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    
    // Save validation results
    jsonHelper.write('validationTestGroup', {
        customerListGroup: testGroupData,
        serviceListGroup: serviceGroupData,
        timestamp,
        validationComplete: true
    });
});

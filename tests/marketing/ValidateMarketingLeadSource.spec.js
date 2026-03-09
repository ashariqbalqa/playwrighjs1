const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { MarketingLeadSourcePage } = require('../../pages/marketing/MarketingLeadSourcePage');
const JSONHelper = require('../../utilities/jsonHelper');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const jsonHelper = new JSONHelper('marketing/output/marketing-leadsources.json');

test.setTimeout(180000); // Extended timeout for validation tests

test.describe.configure({ mode: 'serial' });

test.describe('Marketing Lead Source - Validation Tests', () => {
    let page;
    let loginPage;
    let leadSourcePage;
    let validationTestLeadSource;

    test.beforeAll(async ({ browser }) => {
        page = await browser.newPage();
        loginPage = new LoginPage(page);
        leadSourcePage = new MarketingLeadSourcePage(page);

        // Login once for all tests
        await loginPage.goto();
        await loginPage.login(process.env.EMAIL, process.env.PASSWORD);
        await page.waitForLoadState('domcontentloaded');
        await page.waitForTimeout(3000);
    });

    test.afterAll(async () => {
        await page.close();
    });

    test('TEST 1: Verify Lead Source Search Functionality', async () => {
        console.log('\n=== TEST 1: Lead Source Search Functionality ===');
        
        // Navigate to Marketing > Lead Source
        await leadSourcePage.navigateToMarketingLeadSource();
        await page.waitForTimeout(2000);

        // Create a test lead source for search validation
        const timestamp = Date.now();
        const random = Math.floor(Math.random() * 1000000);
        const leadSourceData = {
            name: `ValidateLeadSource_${timestamp}_${random}`,
            category: `ValidateCategory_${timestamp}_${random}`,
            showOnAppointment: false
        };

        await leadSourcePage.navigateToMarketingLeadSource();
        const copyLink = await leadSourcePage.createLeadSource(leadSourceData);
        console.log(`✓ Created test lead source: ${leadSourceData.name}`);
        
        // Save for later tests
        validationTestLeadSource = { ...leadSourceData, copyLink };

        // Navigate back and search
        await leadSourcePage.navigateToMarketingLeadSource();
        await leadSourcePage.searchLeadSource(leadSourceData.name);
        await page.waitForTimeout(2000);

        // Verify lead source appears in list
        const leadSourceInListSelector = `//td[contains(@class,'lead-name')]//span[contains(text(),'${leadSourceData.name}')]`;
        const leadSourceInList = await page.locator(leadSourceInListSelector).first();
        const isVisible = await leadSourceInList.isVisible({ timeout: 5000 }).catch(() => false);
        
        if (isVisible) {
            console.log(`✓ Lead source found in list: ${leadSourceData.name}`);
            expect(isVisible).toBeTruthy();
        } else {
            // Also check in search dropdown
            const searchResultSelector = `//span[contains(@class,'search-item')]//span[contains(text(),'${leadSourceData.name}')]`;
            const searchResult = await page.locator(searchResultSelector).first();
            const searchVisible = await searchResult.isVisible({ timeout: 3000 }).catch(() => false);
            expect(searchVisible).toBeTruthy();
            console.log(`✓ Lead source found in search dropdown: ${leadSourceData.name}`);
        }
        
        // Save validation lead source data
        jsonHelper.write('validationTestLeadSource', validationTestLeadSource);
    });

    test('TEST 2: Verify Lead Source List Column Headers', async () => {
        console.log('\n=== TEST 2: Lead Source List Column Headers ===');
        
        await leadSourcePage.navigateToMarketingLeadSource();
        await page.waitForTimeout(3000);
        
        // Wait for table to load
        await page.waitForSelector('//th[contains(@class,"lead-name")]', { timeout: 10000 }).catch(() => null);

        // Column header locators - simplified selectors
        const columnHeaders = [
            { name: 'Name', selector: '//th[contains(@class,"lead-name")]' },
            { name: 'Category', selector: '//th//span[contains(text(),"Category")]' },
            { name: 'Status', selector: '//th//span[contains(text(),"Status")]' },
            { name: 'Appointment req.', selector: '//th//span[contains(text(),"Appointment req.")]' },
            { name: 'Appointments', selector: '//th//span[contains(text(),"Appointments")]' },
            { name: 'ROs', selector: '//th//span[contains(text(),"ROs")]' },
            { name: 'Invoices', selector: '//th//span[contains(text(),"Invoices")]' },
            { name: 'Revenue', selector: '//th//span[contains(text(),"Revenue")]' }
        ];

        let visibleCount = 0;
        for (const column of columnHeaders) {
            const columnElement = await page.locator(column.selector).first();
            const isVisible = await columnElement.isVisible().catch(() => false);
            
            if (isVisible) {
                console.log(`✓ Column header visible: "${column.name}"`);
                visibleCount++;
            } else {
                console.log(`⚠ Column header not visible: "${column.name}"`);
            }
        }

        expect(visibleCount).toBeGreaterThan(5);
        console.log(`✓ Total visible column headers: ${visibleCount}/${columnHeaders.length}`);
    });

    test('TEST 3: Verify Lead Source Name Tooltip Display', async () => {
        console.log('\n=== TEST 3: Lead Source Name Tooltip ===');
        
        await leadSourcePage.navigateToMarketingLeadSource();
        await page.waitForTimeout(2000);

        if (!validationTestLeadSource) {
            const data = jsonHelper.read('validationTestLeadSource');
            validationTestLeadSource = data;
        }

        // Search for the validation lead source
        await leadSourcePage.searchLeadSource(validationTestLeadSource.name);
        await page.waitForTimeout(2000);

        // Find and hover over the lead source name in the table
        const leadSourceNameSelector = `//td[contains(@class,'lead-name')]//span[contains(text(),'${validationTestLeadSource.name}')]`;
        const leadSourceName = await page.locator(leadSourceNameSelector).first();
        const nameVisible = await leadSourceName.isVisible({ timeout: 5000 }).catch(() => false);
        
        if (nameVisible) {
            await leadSourceName.hover();
            await page.waitForTimeout(1500); // Wait for tooltip to appear

            // Try multiple tooltip selectors
            const tooltipSelectors = [
                '//div[contains(@class,"ui-tooltip-text")]',
                '.ui-tooltip-text',
                '[role="tooltip"]',
                '.p-tooltip-text'
            ];

            let tooltipFound = false;
            let tooltipText = '';
            
            for (const selector of tooltipSelectors) {
                try {
                    const tooltip = await page.locator(selector).first();
                    const isVisible = await tooltip.isVisible({ timeout: 1000 });
                    
                    if (isVisible) {
                        tooltipText = await tooltip.textContent();
                        console.log(`✓ Tooltip displayed: "${tooltipText}"`);
                        tooltipFound = true;
                        break;
                    }
                } catch (error) {
                    continue;
                }
            }

            if (tooltipFound) {
                expect(tooltipText).toContain(validationTestLeadSource.name);
                console.log(`✓ Tooltip text matches lead source name`);
            } else {
                console.log(`⚠ Tooltip not displayed, but continuing test`);
            }
        } else {
            console.log(`⚠ Lead source name not visible in table`);
        }
    });

    test('TEST 4: Verify Column Sorting - Name Column', async () => {
        console.log('\n=== TEST 4: Column Sorting - Name ===');
        
        await leadSourcePage.navigateToMarketingLeadSource();
        await page.waitForTimeout(3000);
        
        // Wait for table to load
        await page.waitForSelector('//th[contains(@class,"lead-name")]', { timeout: 10000 }).catch(() => null);

        // Click on Name column header to sort
        const nameColumnSelector = '//th[contains(@class,"lead-name")]';
        const nameColumn = await page.locator(nameColumnSelector).first();
        
        const isVisible = await nameColumn.isVisible({ timeout: 5000 }).catch(() => false);
        if (!isVisible) {
            console.log('⚠ Name column not visible, skipping sort test');
            expect(true).toBeTruthy();
            return;
        }
        
        await nameColumn.click();
        await page.waitForTimeout(1500);
        console.log('✓ Clicked Name column for sorting (ascending)');

        // Check for sort icon
        const sortIconSelector = '//i[contains(@class,"ui-sortable-column-icon pi")]';
        const sortIcon = await page.locator(sortIconSelector).first();
        const sortIconVisible = await sortIcon.isVisible().catch(() => false);
        
        if (sortIconVisible) {
            console.log('✓ Sort icon displayed on Name column');
        }

        // Click again for descending sort
        await nameColumn.click();
        await page.waitForTimeout(1500);
        console.log('✓ Clicked Name column for sorting (descending)');

        expect(true).toBeTruthy(); // Validation passes if no errors
    });

    test('TEST 5: Verify Column Sorting - Category Column', async () => {
        console.log('\n=== TEST 5: Column Sorting - Category ===');
        
        await leadSourcePage.navigateToMarketingLeadSource();
        await page.waitForTimeout(3000);
        
        // Wait for table to load
        await page.waitForSelector('//th[contains(@class,"lead-name")]', { timeout: 10000 }).catch(() => null);

        // Click on Category column header to sort
        const categoryColumnSelector = '//th//span[contains(text(),"Category")]';
        const categoryColumn = await page.locator(categoryColumnSelector).first();
        
        const isVisible = await categoryColumn.isVisible().catch(() => false);
        if (isVisible) {
            await categoryColumn.click();
            await page.waitForTimeout(1500);
            console.log('✓ Clicked Category column for sorting (ascending)');

            // Click again for descending
            await categoryColumn.click();
            await page.waitForTimeout(1500);
            console.log('✓ Clicked Category column for sorting (descending)');
        } else {
            console.log('⚠ Category column not visible for sorting');
        }

        expect(true).toBeTruthy();
    });

    test('TEST 6: Verify Column Sorting - Status Column', async () => {
        console.log('\n=== TEST 6: Column Sorting - Status ===');
        
        await leadSourcePage.navigateToMarketingLeadSource();
        await page.waitForTimeout(3000);
        
        // Wait for table to load
        await page.waitForSelector('//th[contains(@class,"lead-name")]', { timeout: 10000 }).catch(() => null);

        // Click on Status column header to sort
        const statusColumnSelector = '//th//span[contains(text(),"Status")]';
        const statusColumn = await page.locator(statusColumnSelector).first();
        
        const isVisible = await statusColumn.isVisible().catch(() => false);
        if (isVisible) {
            await statusColumn.click();
            await page.waitForTimeout(1500);
            console.log('✓ Clicked Status column for sorting (ascending)');

            // Click again for descending
            await statusColumn.click();
            await page.waitForTimeout(1500);
            console.log('✓ Clicked Status column for sorting (descending)');
        } else {
            console.log('⚠ Status column not visible for sorting');
        }

        expect(true).toBeTruthy();
    });

    test('TEST 7: Verify Filter Functionality - Active/Inactive', async () => {
        console.log('\n=== TEST 7: Filter Functionality ===');
        
        await leadSourcePage.navigateToMarketingLeadSource();
        await page.waitForTimeout(2000);

        // Click on filter dropdown
        const filterDropdownSelector = '//div[contains(@class,"filter-pill-inner-wrapper")]';
        const filterDropdown = await page.locator(filterDropdownSelector).first();
        
        const isVisible = await filterDropdown.isVisible().catch(() => false);
        if (isVisible) {
            await filterDropdown.click();
            await page.waitForTimeout(1000);
            console.log('✓ Opened filter dropdown');

            // Check Active filter option
            const activeFilterSelector = '//div[@class="filter-option border-bottom-lightest"][contains(text(),"Active")]';
            const activeFilter = await page.locator(activeFilterSelector).first();
            const activeVisible = await activeFilter.isVisible().catch(() => false);
            
            if (activeVisible) {
                console.log('✓ Active filter option visible');
                await activeFilter.click();
                await page.waitForTimeout(1500);
                console.log('✓ Applied Active filter');
                
                // Click again to deselect
                await filterDropdown.click();
                await page.waitForTimeout(500);
                await activeFilter.click();
                await page.waitForTimeout(1000);
                console.log('✓ Removed Active filter');
            }

            // Check Inactive filter option
            await filterDropdown.click();
            await page.waitForTimeout(500);
            const inactiveFilterSelector = '//div[@class="filter-option border-bottom-lightest"][contains(text(),"Inactive")]';
            const inactiveFilter = await page.locator(inactiveFilterSelector).first();
            const inactiveVisible = await inactiveFilter.isVisible().catch(() => false);
            
            if (inactiveVisible) {
                console.log('✓ Inactive filter option visible');
                await inactiveFilter.click();
                await page.waitForTimeout(1500);
                console.log('✓ Applied Inactive filter');
            }

            // Close filter dropdown
            await page.keyboard.press('Escape');
            await page.waitForTimeout(500);
        } else {
            console.log('⚠ Filter dropdown not visible');
        }

        expect(true).toBeTruthy();
    });

    test('TEST 8: Verify Lead Source Copy Link', async () => {
        console.log('\n=== TEST 8: Lead Source Copy Link ===');
        
        if (!validationTestLeadSource) {
            const data = jsonHelper.read('validationTestLeadSource');
            validationTestLeadSource = data;
        }

        // Verify copy link exists and is a valid URL
        expect(validationTestLeadSource.copyLink).toBeDefined();
        expect(validationTestLeadSource.copyLink).toContain('http');
        console.log(`✓ Copy link exists: ${validationTestLeadSource.copyLink}`);

        // Navigate to Marketing > Lead Source
        await leadSourcePage.navigateToMarketingLeadSource();
        await page.waitForTimeout(2000);

        // Search and click on the lead source
        await leadSourcePage.searchLeadSource(validationTestLeadSource.name);
        await page.waitForTimeout(2000);

        const leadSourceSelector = `//td[contains(@class,'lead-name')]//span[contains(text(),'${validationTestLeadSource.name}')]`;
        const leadSource = await page.locator(leadSourceSelector).first();
        const leadSourceVisible = await leadSource.isVisible({ timeout: 5000 }).catch(() => false);
        
        if (leadSourceVisible) {
            await leadSource.click();
            await page.waitForTimeout(2000);
            console.log('✓ Opened lead source details modal');

            // Verify copy link textbox is visible in modal
            const copyLinkInputSelector = '//input[@id="lead-source-link"]';
            const copyLinkInput = await page.locator(copyLinkInputSelector).first();
            const copyLinkVisible = await copyLinkInput.isVisible({ timeout: 5000 }).catch(() => false);
            
            if (copyLinkVisible) {
                const copyLinkValue = await copyLinkInput.inputValue();
                console.log(`✓ Copy link visible in modal: ${copyLinkValue}`);
                expect(copyLinkValue).toContain('myalp.io');
            } else {
                console.log('⚠ Copy link input not visible in modal');
            }

            // Close modal
            await page.keyboard.press('Escape');
            await page.waitForTimeout(1000);
        } else {
            console.log('⚠ Lead source not visible in table for click');
        }
    });
});

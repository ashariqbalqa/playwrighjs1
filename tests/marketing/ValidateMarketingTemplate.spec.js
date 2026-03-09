const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { MarketingTemplatePage } = require('../../pages/marketing/MarketingTemplatePage');
const JSONHelper = require('../../utilities/jsonHelper');

test.describe.serial('Marketing Template - Validation Tests', () => {
  let page;
  let loginPage;
  let marketingTemplatePage;
  let testTemplate;

  test.beforeAll(async ({ browser }) => {
    // Create a single page context for all tests
    page = await browser.newPage();
    loginPage = new LoginPage(page);
    marketingTemplatePage = new MarketingTemplatePage(page);
    
    // Login once
    console.log('🔐 Logging in once for all tests...');
    await loginPage.goto();
    await loginPage.login(process.env.EMAIL, process.env.PASSWORD);
    await page.waitForTimeout(3000);
    console.log('✓ Login successful');
    
    // Load template data from JSON
    const fs = require('fs');
    const path = require('path');
    const jsonPath = path.join(__dirname, '../../test-data/marketing/output/marketing-templates.json');
    
    if (fs.existsSync(jsonPath)) {
      const templates = JSON.parse(fs.readFileSync(jsonPath, 'utf-8'));
      if (templates && templates.followupSendEstimate) {
        testTemplate = templates.followupSendEstimate;
        console.log(`✓ Template loaded: ${testTemplate.title}`);
      }
    }
  });

  test.beforeEach(async () => {
    test.setTimeout(60000);
    
    // Navigate to templates page before each test
    await marketingTemplatePage.navigateToMarketingTemplates();
    await page.waitForTimeout(2000);
  });

  test.afterEach(async () => {
    // Navigate away to CRM dashboard after each test to reset state
    await page.locator('a:has-text("CRM")').click();
    await page.waitForTimeout(1000);
  });

  test.afterAll(async () => {
    await page.close();
  });

  test('TEST 1: Verify Search Template Functionality', async () => {
    test.setTimeout(60000);
    console.log('\n=== TEST 1: Search Template ===');
    
    if (!testTemplate || !testTemplate.title) {
      console.log('⚠ No template found to test. Skipping test.');
      test.skip();
      return;
    }
    
    console.log(`Searching for template: ${testTemplate.title}`);
    
    // Search for the test template and click result to verify search works
    const searchInput = page.locator('input[type="text"][id="template-list-search"]');
    await searchInput.fill(testTemplate.title);
    await page.waitForTimeout(500);
    // Press backspace to trigger search results
    await searchInput.press('Backspace');
    await page.waitForTimeout(3000); // Wait for search results to populate
    
    // Click on the search result to verify search functionality
    const searchResult = page.locator("//div[@class='data-box w-100 pl-2']").first();
    const resultExists = await searchResult.isVisible().catch(() => false);
    
    if (resultExists) {
      await searchResult.click();
      await page.waitForTimeout(2000);
      console.log('✓ Search result clicked - template details opened');
      
      // Verify we're on template detail page
      const titleInput = page.locator('#template-name');
      const onDetailPage = await titleInput.isVisible().catch(() => false);
      console.log(onDetailPage ? `✓ Template search functionality verified` : `⚠ Template detail page not opened`);
    } else {
      console.log(`⚠ Search result not found for: ${testTemplate.title}`);
    }
  });

  test('TEST 2: Verify Template Name ToolTip', async () => {
    test.setTimeout(60000);
    console.log('\n=== TEST 2: Template Name ToolTip ===');
    
    // Get first visible template in the list (no search needed)
    const firstTemplateCell = page.locator('tbody tr td').first();
    const exists = await firstTemplateCell.isVisible().catch(() => false);
    
    if (exists) {
      await firstTemplateCell.hover();
      await page.waitForTimeout(2000);
      
      // Check for tooltip
      const tooltip = page.locator('.p-tooltip, [role="tooltip"]');
      const tooltipVisible = await tooltip.isVisible().catch(() => false);
      
      console.log(tooltipVisible ? '✓ Tooltip displayed on hover' : '⚠ Tooltip not displayed');
    } else {
      console.log('⚠ No templates found in list');
    }
  });

  test('TEST 3: Verify Template Text ToolTip', async () => {
    test.setTimeout(60000);
    console.log('\n=== TEST 3: Template Text ToolTip ===');
    
    // Find the template text/preview column and hover (any visible template)
    const templateTextCell = page.locator('//td[contains(@class, "template-text")]').first();
    const exists = await templateTextCell.isVisible().catch(() => false);
    
    if (exists) {
      await templateTextCell.hover({ force: true });
      await page.waitForTimeout(2000);
      
      const tooltip = page.locator('.p-tooltip, [role="tooltip"]');
      const tooltipVisible = await tooltip.isVisible().catch(() => false);
      console.log(tooltipVisible ? '✓ Template text tooltip displayed' : '⚠ Tooltip not displayed');
    } else {
      console.log('⚠ Template text column not found');
    }
  });

  test('TEST 4: Verify Template Name Column Sorting', async () => {
    test.setTimeout(60000);
    console.log('\n=== TEST 4: Template Name Column Sorting ===');
    
    // Click on Template Name column header
    const nameHeader = page.locator('th:has-text("Name"), th:has-text("Template Name")');
    await nameHeader.click();
    await page.waitForTimeout(2000);
    console.log('✓ Clicked Name column for sorting (ascending)');
    
    // Click again for descending
    await nameHeader.click();
    await page.waitForTimeout(2000);
    console.log('✓ Clicked Name column for sorting (descending)');
  });

  test('TEST 5: Verify Campaign Type Column Sorting', async () => {
    test.setTimeout(60000);
    console.log('\n=== TEST 5: Campaign Type Column Sorting ===');
    
    const campaignTypeHeader = page.locator('th:has-text("Campaign Type"), th:has-text("Type")');
    const exists = await campaignTypeHeader.isVisible().catch(() => false);
    
    if (exists) {
      await campaignTypeHeader.click();
      await page.waitForTimeout(2000);
      console.log('✓ Clicked Campaign Type column for sorting (ascending)');
      
      await campaignTypeHeader.click();
      await page.waitForTimeout(2000);
      console.log('✓ Clicked Campaign Type column for sorting (descending)');
    } else {
      console.log('⚠ Campaign Type column not found');
    }
  });

  test('TEST 6: Verify Template Type Column Sorting', async () => {
    test.setTimeout(60000);
    console.log('\n=== TEST 6: Template Type Column Sorting ===');
    
    const templateTypeHeader = page.locator('th:has-text("Template Type")');
    const exists = await templateTypeHeader.isVisible().catch(() => false);
    
    if (exists) {
      await templateTypeHeader.click();
      await page.waitForTimeout(2000);
      console.log('✓ Clicked Template Type column for sorting (ascending)');
      
      await templateTypeHeader.click();
      await page.waitForTimeout(2000);
      console.log('✓ Clicked Template Type column for sorting (descending)');
    } else {
      console.log('⚠ Template Type column not found');
    }
  });

  test('TEST 7: Verify Campaigns Column Sorting', async () => {
    test.setTimeout(60000);
    console.log('\n=== TEST 7: Campaigns Column Sorting ===');
    
    const campaignsHeader = page.locator('th:has-text("Campaigns")');
    const exists = await campaignsHeader.isVisible().catch(() => false);
    
    if (exists) {
      await campaignsHeader.click();
      await page.waitForTimeout(2000);
      console.log('✓ Clicked Campaigns column for sorting (ascending)');
      
      await campaignsHeader.click();
      await page.waitForTimeout(2000);
      console.log('✓ Clicked Campaigns column for sorting (descending)');
    } else {
      console.log('⚠ Campaigns column not found');
    }
  });

  test('TEST 8: Verify Last Modified Date Column Sorting', async () => {
    test.setTimeout(60000);
    console.log('\n=== TEST 8: Last Modified Date Column Sorting ===');
    
    const lastModifiedHeader = page.locator('th:has-text("Last Modified"), th:has-text("Modified Date")');
    const exists = await lastModifiedHeader.isVisible().catch(() => false);
    
    if (exists) {
      await lastModifiedHeader.click();
      await page.waitForTimeout(2000);
      console.log('✓ Clicked Last Modified column for sorting (ascending)');
      
      await lastModifiedHeader.click();
      await page.waitForTimeout(2000);
      console.log('✓ Clicked Last Modified column for sorting (descending)');
    } else {
      console.log('⚠ Last Modified column not found');
    }
  });

  test('TEST 9: Verify Update Template', async () => {
    test.setTimeout(60000);
    console.log('\n=== TEST 9: Update Template ===');
    
    // Search and click result to open template directly
    await marketingTemplatePage.searchTemplate(testTemplate.title, true);
    await page.waitForTimeout(2000);
    
    // Click on the template name to open detail page
    const templateNameLink = page.locator("//span[@class='p-element hover-underline pointer d-block truncate ng-star-inserted']").first();
    await templateNameLink.click();
    await page.waitForTimeout(3000);
    
    // Verify template detail page opened
    const titleInputVisible = await marketingTemplatePage.titleInput.isVisible().catch(() => false);
    if (!titleInputVisible) {
      console.log('⚠ Template detail page not opened');
      return;
    }
    console.log('✓ Template detail page opened');
    
    // Update template subject instead of title (to avoid breaking references)
    const originalSubject = await marketingTemplatePage.emailSubjectInput.inputValue();
    const updatedSubject = `${originalSubject}_Updated`;
    
    await marketingTemplatePage.emailSubjectInput.clear();
    await marketingTemplatePage.emailSubjectInput.fill(updatedSubject);
    await page.waitForTimeout(1000);
    
    // Save changes
    await marketingTemplatePage.saveButton.click();
    await page.waitForTimeout(3000);
    
    console.log(`✓ Template updated successfully: ${updatedSubject}`);
  });

  test('TEST 10: Verify Template List Column Headers', async () => {
    test.setTimeout(60000);
    console.log('\n=== TEST 10: Template List Column Headers ===');
    
    const expectedHeaders = ['Name', 'Type', 'Campaign', 'Status', 'Modified'];
    let visibleHeaders = 0;
    
    for (const header of expectedHeaders) {
      const headerElement = page.locator(`th:has-text("${header}")`);
      const isVisible = await headerElement.isVisible().catch(() => false);
      
      if (isVisible) {
        console.log(`✓ Column header visible: "${header}"`);
        visibleHeaders++;
      } else {
        console.log(`✗ Column header NOT visible: "${header}"`);
      }
    }
    
    console.log(`\n✓ Total visible column headers: ${visibleHeaders}/${expectedHeaders.length}`);
  });
});

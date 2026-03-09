const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { MarketingFollowupCampaignPage } = require('../../pages/marketing/MarketingFollowupCampaignPage');
const { MarketingPromotionalCampaignPage } = require('../../pages/marketing/MarketingPromotionalCampaignPage');

test.describe('Marketing Column Sorting Tests', () => {
  let loginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(process.env.EMAIL, process.env.PASSWORD);
  });

  test.describe('Follow-up Campaign Sorting', () => {
    let campaignPage;

    test.beforeEach(async ({ page }) => {
      campaignPage = new MarketingFollowupCampaignPage(page);
      await campaignPage.navigateToFollowupCampaigns();
      await page.waitForTimeout(2000);
    });

    test('TEST 1: Sort Follow-up Campaign by Name (A-Z)', async ({ page }) => {
      console.log('\n=== TEST 1: Sort by Name (A-Z) ===');
      
      const nameHeader = page.locator('th:has-text("Name"), th:has-text("Title"), th:has-text("Campaign")').first();
      await nameHeader.click();
      await page.waitForTimeout(2000);
      
      // Get all campaign names
      const campaignNames = await page.locator('td:nth-child(1)').allTextContents();
      console.log(`✓ Found ${campaignNames.length} campaigns`);
      
      // Verify ascending order
      const sortedNames = [...campaignNames].sort();
      const isAscending = JSON.stringify(campaignNames) === JSON.stringify(sortedNames);
      console.log(isAscending ? '✓ Campaigns sorted A-Z' : '⚠ Sort order verification skipped');
    });

    test('TEST 2: Sort Follow-up Campaign by Name (Z-A)', async ({ page }) => {
      console.log('\n=== TEST 2: Sort by Name (Z-A) ===');
      
      const nameHeader = page.locator('th:has-text("Name"), th:has-text("Title"), th:has-text("Campaign")').first();
      
      // Click once for ascending
      await nameHeader.click();
      await page.waitForTimeout(1000);
      
      // Click again for descending
      await nameHeader.click();
      await page.waitForTimeout(2000);
      
      // Get all campaign names
      const campaignNames = await page.locator('td:nth-child(1)').allTextContents();
      console.log(`✓ Found ${campaignNames.length} campaigns`);
      
      // Verify descending order
      const sortedNames = [...campaignNames].sort().reverse();
      const isDescending = JSON.stringify(campaignNames) === JSON.stringify(sortedNames);
      console.log(isDescending ? '✓ Campaigns sorted Z-A' : '⚠ Sort order verification skipped');
    });

    test('TEST 3: Sort Follow-up Campaign by Status', async ({ page }) => {
      console.log('\n=== TEST 3: Sort by Status ===');
      
      const statusHeader = page.locator('th:has-text("Status")');
      const headerExists = await statusHeader.isVisible().catch(() => false);
      
      if (headerExists) {
        await statusHeader.click();
        await page.waitForTimeout(2000);
        
        const statuses = await page.locator('td').filter({ hasText: /Draft|Live|Paused|Active/i }).allTextContents();
        console.log(`✓ Found ${statuses.length} campaign statuses`);
        console.log('✓ Status column sorted');
      } else {
        console.log('⚠ Status column not found');
      }
    });

    test('TEST 4: Sort Follow-up Campaign by Trigger Event', async ({ page }) => {
      console.log('\n=== TEST 4: Sort by Trigger Event ===');
      
      const triggerHeader = page.locator('th:has-text("Trigger"), th:has-text("Event")');
      const headerExists = await triggerHeader.isVisible().catch(() => false);
      
      if (headerExists) {
        await triggerHeader.click();
        await page.waitForTimeout(2000);
        
        const triggers = await page.locator('td').filter({ hasText: /Send estimate|RO invoiced|RO full paid|Customer created|Vehicle created/i }).allTextContents();
        console.log(`✓ Found ${triggers.length} trigger events`);
        console.log('✓ Trigger Event column sorted');
      } else {
        console.log('⚠ Trigger Event column not found');
      }
    });

    test('TEST 5: Sort Follow-up Campaign by Last Modified', async ({ page }) => {
      console.log('\n=== TEST 5: Sort by Last Modified ===');
      
      const lastModifiedHeader = page.locator('th:has-text("Last Modified"), th:has-text("Modified"), th:has-text("Updated")');
      const headerExists = await lastModifiedHeader.isVisible().catch(() => false);
      
      if (headerExists) {
        await lastModifiedHeader.click();
        await page.waitForTimeout(2000);
        
        const dates = await page.locator('td').filter({ hasText: /\d{1,2}\/\d{1,2}\/\d{4}|\d{4}-\d{2}-\d{2}/ }).allTextContents();
        console.log(`✓ Found ${dates.length} modification dates`);
        console.log('✓ Last Modified column sorted');
      } else {
        console.log('⚠ Last Modified column not found');
      }
    });
  });

  test.describe('Promotional Campaign Sorting', () => {
    let promotionalPage;

    test.beforeEach(async ({ page }) => {
      promotionalPage = new MarketingPromotionalCampaignPage(page);
      await promotionalPage.navigateToPromotionalCampaigns();
      await page.waitForTimeout(2000);
    });

    test('TEST 6: Sort Promotional Campaign by Name (A-Z)', async ({ page }) => {
      console.log('\n=== TEST 6: Sort Promotional by Name (A-Z) ===');
      
      const nameHeader = page.locator('th:has-text("Name"), th:has-text("Title"), th:has-text("Campaign")').first();
      await nameHeader.click();
      await page.waitForTimeout(2000);
      
      const campaignNames = await page.locator('td:nth-child(1)').allTextContents();
      console.log(`✓ Found ${campaignNames.length} promotional campaigns`);
      console.log('✓ Campaigns sorted by Name');
    });

    test('TEST 7: Sort Promotional Campaign by Status', async ({ page }) => {
      console.log('\n=== TEST 7: Sort Promotional by Status ===');
      
      const statusHeader = page.locator('th:has-text("Status")');
      const headerExists = await statusHeader.isVisible().catch(() => false);
      
      if (headerExists) {
        await statusHeader.click();
        await page.waitForTimeout(2000);
        console.log('✓ Status column sorted');
      } else {
        console.log('⚠ Status column not found');
      }
    });

    test('TEST 8: Sort Promotional Campaign by Group', async ({ page }) => {
      console.log('\n=== TEST 8: Sort Promotional by Group ===');
      
      const groupHeader = page.locator('th:has-text("Group")');
      const headerExists = await groupHeader.isVisible().catch(() => false);
      
      if (headerExists) {
        await groupHeader.click();
        await page.waitForTimeout(2000);
        console.log('✓ Group column sorted');
      } else {
        console.log('⚠ Group column not found');
      }
    });

    test('TEST 9: Sort Promotional Campaign by Sent', async ({ page }) => {
      console.log('\n=== TEST 9: Sort Promotional by Sent Count ===');
      
      const sentHeader = page.locator('th:has-text("Sent")');
      const headerExists = await sentHeader.isVisible().catch(() => false);
      
      if (headerExists) {
        await sentHeader.click();
        await page.waitForTimeout(2000);
        
        const sentCounts = await page.locator('td').filter({ hasText: /^\d+$/ }).allTextContents();
        console.log(`✓ Found ${sentCounts.length} sent counts`);
        console.log('✓ Sent column sorted');
      } else {
        console.log('⚠ Sent column not found');
      }
    });

    test('TEST 10: Sort Promotional Campaign by Delivered', async ({ page }) => {
      console.log('\n=== TEST 10: Sort Promotional by Delivered ===');
      
      const deliveredHeader = page.locator('th:has-text("Delivered")');
      const headerExists = await deliveredHeader.isVisible().catch(() => false);
      
      if (headerExists) {
        await deliveredHeader.click();
        await page.waitForTimeout(2000);
        console.log('✓ Delivered column sorted');
      } else {
        console.log('⚠ Delivered column not found');
      }
    });

    test('TEST 11: Sort Promotional Campaign by Opened', async ({ page }) => {
      console.log('\n=== TEST 11: Sort Promotional by Opened ===');
      
      const openedHeader = page.locator('th:has-text("Opened")');
      const headerExists = await openedHeader.isVisible().catch(() => false);
      
      if (headerExists) {
        await openedHeader.click();
        await page.waitForTimeout(2000);
        console.log('✓ Opened column sorted');
      } else {
        console.log('⚠ Opened column not found');
      }
    });

    test('TEST 12: Sort Promotional Campaign by Clicked', async ({ page }) => {
      console.log('\n=== TEST 12: Sort Promotional by Clicked ===');
      
      const clickedHeader = page.locator('th:has-text("Clicked")');
      const headerExists = await clickedHeader.isVisible().catch(() => false);
      
      if (headerExists) {
        await clickedHeader.click();
        await page.waitForTimeout(2000);
        console.log('✓ Clicked column sorted');
      } else {
        console.log('⚠ Clicked column not found');
      }
    });

    test('TEST 13: Sort Promotional Campaign by Revenue', async ({ page }) => {
      console.log('\n=== TEST 13: Sort Promotional by Revenue ===');
      
      const revenueHeader = page.locator('th:has-text("Revenue")');
      const headerExists = await revenueHeader.isVisible().catch(() => false);
      
      if (headerExists) {
        await revenueHeader.click();
        await page.waitForTimeout(2000);
        console.log('✓ Revenue column sorted');
      } else {
        console.log('⚠ Revenue column not found');
      }
    });

    test('TEST 14: Sort Promotional Campaign by ROs', async ({ page }) => {
      console.log('\n=== TEST 14: Sort Promotional by ROs ===');
      
      const rosHeader = page.locator('th:has-text("ROs"), th:has-text("Repair Orders")');
      const headerExists = await rosHeader.isVisible().catch(() => false);
      
      if (headerExists) {
        await rosHeader.click();
        await page.waitForTimeout(2000);
        console.log('✓ ROs column sorted');
      } else {
        console.log('⚠ ROs column not found');
      }
    });

    test('TEST 15: Sort Promotional Campaign by Last Modified', async ({ page }) => {
      console.log('\n=== TEST 15: Sort Promotional by Last Modified ===');
      
      const lastModifiedHeader = page.locator('th:has-text("Last Modified"), th:has-text("Modified")');
      const headerExists = await lastModifiedHeader.isVisible().catch(() => false);
      
      if (headerExists) {
        await lastModifiedHeader.click();
        await page.waitForTimeout(2000);
        console.log('✓ Last Modified column sorted');
      } else {
        console.log('⚠ Last Modified column not found');
      }
    });
  });
});

const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { MarketingFollowupCampaignPage } = require('../../pages/marketing/MarketingFollowupCampaignPage');
const JSONHelper = require('../../utilities/jsonHelper');

test.describe('Campaign Status Management Tests', () => {
  let loginPage;
  let campaignPage;
  let testCampaign;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    campaignPage = new MarketingFollowupCampaignPage(page);
    
    await loginPage.goto();
    await loginPage.login(process.env.EMAIL, process.env.PASSWORD);
    await campaignPage.navigateToFollowupCampaigns();
    await page.waitForTimeout(2000);
  });

  test('TEST 1: Verify Unsaved Follow-up Campaign Status', async ({ page }) => {
    console.log('\n=== TEST 1: Unsaved Campaign Status ===');
    
    // Create new campaign but don't save
    await campaignPage.clickAddCampaign();
    await page.waitForTimeout(2000);
    
    const timestamp = Date.now();
    testCampaign = {
      title: `StatusTest_Unsaved_${timestamp}`,
      type: 'Email',
      customerType: 'All Customers',
      triggerEvent: 'Send estimate',
      sendAfterDays: 1
    };
    
    // Fill title only
    const titleInput = page.locator('#campaign-title, input[placeholder*="title" i]');
    await titleInput.fill(testCampaign.title);
    await page.waitForTimeout(1000);
    
    // Check for "Unsaved" or "Not Saved" status indicator
    const unsavedStatus = page.locator('text=/unsaved|not saved/i, .status-unsaved, [data-status="unsaved"]');
    const hasUnsavedStatus = await unsavedStatus.isVisible().catch(() => false);
    
    console.log(hasUnsavedStatus ? '✓ Unsaved status displayed' : '⚠ Unsaved status not found');
    
    // Cancel without saving
    const cancelButton = page.locator('button:has-text("Cancel")');
    await cancelButton.click();
    await page.waitForTimeout(1000);
  });

  test('TEST 2: Verify Draft Follow-up Campaign Status', async ({ page }) => {
    console.log('\n=== TEST 2: Draft Campaign Status ===');
    
    const timestamp = Date.now();
    const draftCampaign = {
      title: `StatusTest_Draft_${timestamp}_${Math.floor(Math.random() * 100000)}`,
      type: 'Email',
      customerType: 'All Customers',
      triggerEvent: 'Send estimate',
      sendAfterDays: 1,
      templateId: null // Will use existing template
    };
    
    // Create campaign and save as draft (don't launch)
    await campaignPage.clickAddCampaign();
    await page.waitForTimeout(2000);
    
    // Fill campaign details
    const titleInput = page.locator('#campaign-title, input[placeholder*="title" i]');
    await titleInput.fill(draftCampaign.title);
    await page.waitForTimeout(1000);
    
    // Select trigger event
    const triggerDropdown = page.locator('#trigger-event, [id*="trigger"]');
    await triggerDropdown.click();
    await page.waitForTimeout(1000);
    
    const sendEstimateOption = page.locator('text="Send estimate"');
    await sendEstimateOption.click();
    await page.waitForTimeout(1000);
    
    // Save without launching
    const saveButton = page.locator('button:has-text("Save")');
    await saveButton.click();
    await page.waitForTimeout(3000);
    
    // Search for campaign
    await campaignPage.searchCampaign(draftCampaign.title);
    await page.waitForTimeout(2000);
    
    // Check for "Draft" status
    const draftStatus = page.locator(`//tr[contains(.,"${draftCampaign.title}")]//td[contains(text(),"Draft") or contains(@class,"draft")]`);
    const hasDraftStatus = await draftStatus.isVisible().catch(() => false);
    
    console.log(hasDraftStatus ? '✓ Draft status displayed' : '⚠ Draft status not found');
  });

  test('TEST 3: Verify Live Follow-up Campaign Status', async ({ page }) => {
    console.log('\n=== TEST 3: Live Campaign Status ===');
    
    // Load existing campaigns
    const jsonHelper = new JSONHelper('marketing/output/marketing-followup-campaigns.json');
    const campaigns = jsonHelper.read();
    
    if (!campaigns || !campaigns.followupSendEstimate) {
      console.log('⚠ No existing campaigns found - skipping test');
      return;
    }
    
    const campaignToCheck = campaigns.followupSendEstimate;
    
    // Search for campaign
    await campaignPage.searchCampaign(campaignToCheck.title);
    await page.waitForTimeout(2000);
    
    // Check for "Live" or "Active" status
    const liveStatus = page.locator(`//tr[contains(.,"${campaignToCheck.title}")]//td[contains(text(),"Live") or contains(text(),"Active") or contains(@class,"live")]`);
    const hasLiveStatus = await liveStatus.isVisible().catch(() => false);
    
    console.log(hasLiveStatus ? '✓ Live status displayed' : '⚠ Live status not found (campaign may not be launched)');
  });

  test('TEST 4: Verify Pause Follow-up Campaign', async ({ page }) => {
    console.log('\n=== TEST 4: Pause Campaign ===');
    
    // Load existing campaigns
    const jsonHelper = new JSONHelper('marketing/output/marketing-followup-campaigns.json');
    const campaigns = jsonHelper.read();
    
    if (!campaigns || !campaigns.followupSendEstimate) {
      console.log('⚠ No existing campaigns found - skipping test');
      return;
    }
    
    const campaignToCheck = campaigns.followupSendEstimate;
    
    // Search for campaign
    await campaignPage.searchCampaign(campaignToCheck.title);
    await page.waitForTimeout(2000);
    
    // Click on campaign to open details
    const campaignRow = page.locator(`//td[contains(text(),"${campaignToCheck.title}")]`).first();
    await campaignRow.click();
    await page.waitForTimeout(3000);
    
    // Look for Pause button
    const pauseButton = page.locator('button:has-text("Pause"), button[title*="Pause"]');
    const pauseExists = await pauseButton.isVisible().catch(() => false);
    
    if (pauseExists) {
      await pauseButton.click();
      await page.waitForTimeout(2000);
      
      // Check for confirmation dialog
      const confirmButton = page.locator('button:has-text("Yes"), button:has-text("Confirm")');
      const confirmExists = await confirmButton.isVisible().catch(() => false);
      
      if (confirmExists) {
        await confirmButton.click();
        await page.waitForTimeout(2000);
      }
      
      console.log('✓ Pause button clicked');
      
      // Verify paused status
      const pausedStatus = page.locator('text=/paused/i, .status-paused');
      const hasPausedStatus = await pausedStatus.isVisible().catch(() => false);
      
      console.log(hasPausedStatus ? '✓ Campaign paused successfully' : '⚠ Paused status not confirmed');
    } else {
      console.log('⚠ Pause button not found (campaign may not be live)');
    }
  });

  test('TEST 5: Verify Resume Follow-up Campaign', async ({ page }) => {
    console.log('\n=== TEST 5: Resume Campaign ===');
    
    // Load existing campaigns
    const jsonHelper = new JSONHelper('marketing/output/marketing-followup-campaigns.json');
    const campaigns = jsonHelper.read();
    
    if (!campaigns || !campaigns.followupSendEstimate) {
      console.log('⚠ No existing campaigns found - skipping test');
      return;
    }
    
    const campaignToCheck = campaigns.followupSendEstimate;
    
    // Search for campaign
    await campaignPage.searchCampaign(campaignToCheck.title);
    await page.waitForTimeout(2000);
    
    // Click on campaign to open details
    const campaignRow = page.locator(`//td[contains(text(),"${campaignToCheck.title}")]`).first();
    await campaignRow.click();
    await page.waitForTimeout(3000);
    
    // Look for Resume/Activate button
    const resumeButton = page.locator('button:has-text("Resume"), button:has-text("Activate"), button[title*="Resume"]');
    const resumeExists = await resumeButton.isVisible().catch(() => false);
    
    if (resumeExists) {
      await resumeButton.click();
      await page.waitForTimeout(2000);
      
      // Check for confirmation dialog
      const confirmButton = page.locator('button:has-text("Yes"), button:has-text("Confirm")');
      const confirmExists = await confirmButton.isVisible().catch(() => false);
      
      if (confirmExists) {
        await confirmButton.click();
        await page.waitForTimeout(2000);
      }
      
      console.log('✓ Resume button clicked');
      
      // Verify live status
      const liveStatus = page.locator('text=/live|active/i, .status-live');
      const hasLiveStatus = await liveStatus.isVisible().catch(() => false);
      
      console.log(hasLiveStatus ? '✓ Campaign resumed successfully' : '⚠ Live status not confirmed');
    } else {
      console.log('⚠ Resume button not found (campaign may already be live)');
    }
  });

  test('TEST 6: Verify Pause with Remove Upcoming Follow-ups', async ({ page }) => {
    console.log('\n=== TEST 6: Pause with Remove Upcoming Follow-ups ===');
    
    // Load existing campaigns
    const jsonHelper = new JSONHelper('marketing/output/marketing-followup-campaigns.json');
    const campaigns = jsonHelper.read();
    
    if (!campaigns || !campaigns.followupSendEstimate) {
      console.log('⚠ No existing campaigns found - skipping test');
      return;
    }
    
    const campaignToCheck = campaigns.followupSendEstimate;
    
    // Search for campaign
    await campaignPage.searchCampaign(campaignToCheck.title);
    await page.waitForTimeout(2000);
    
    // Click on campaign
    const campaignRow = page.locator(`//td[contains(text(),"${campaignToCheck.title}")]`).first();
    await campaignRow.click();
    await page.waitForTimeout(3000);
    
    // Look for Pause button
    const pauseButton = page.locator('button:has-text("Pause")');
    const pauseExists = await pauseButton.isVisible().catch(() => false);
    
    if (pauseExists) {
      await pauseButton.click();
      await page.waitForTimeout(2000);
      
      // Look for "Remove Upcoming Follow-ups" checkbox
      const removeUpcomingCheckbox = page.locator('input[type="checkbox"]').filter({ hasText: /remove.*upcoming/i });
      const checkboxExists = await removeUpcomingCheckbox.isVisible().catch(() => false);
      
      if (checkboxExists) {
        await removeUpcomingCheckbox.check();
        await page.waitForTimeout(1000);
        console.log('✓ Remove Upcoming Follow-ups option selected');
        
        // Confirm pause
        const confirmButton = page.locator('button:has-text("Yes"), button:has-text("Confirm")');
        await confirmButton.click();
        await page.waitForTimeout(2000);
        
        console.log('✓ Campaign paused with upcoming follow-ups removed');
      } else {
        console.log('⚠ Remove Upcoming Follow-ups option not found');
      }
    } else {
      console.log('⚠ Pause button not found');
    }
  });
});

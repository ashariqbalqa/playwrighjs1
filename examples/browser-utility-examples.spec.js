/**
 * Browser Utility Integration Examples
 * This file demonstrates various ways to use the Browser Utility in your tests
 */

const { test: playwrightTest, expect } = require('@playwright/test');
const { test: customTest } = require('../utilities/fixtures');
const { BrowserUtility } = require('../utilities/browserUtility');
const path = require('path');
const fs = require('fs');

// ============================================================================
// EXAMPLE 1: Standard Test (No Changes Needed)
// Browser preferences are automatically applied via playwright.config.js
// ============================================================================

playwrightTest('Example 1: Standard test with automatic browser config', async ({ page }) => {
  // All browser preferences are already applied!
  // - Downloads enabled
  // - Popups blocked
  // - Notifications disabled
  // - Anti-bot detection disabled
  // - Print to PDF configured
  
  await page.goto('https://example.com');
  
  // Verify anti-automation is disabled
  const webdriverUndefined = await page.evaluate(() => navigator.webdriver === undefined);
  expect(webdriverUndefined).toBeTruthy();
  console.log('✅ Anti-automation detection disabled');
});

// ============================================================================
// EXAMPLE 2: Test with Download Functionality
// ============================================================================

playwrightTest('Example 2: Test with file download', async ({ page }) => {
  // Ensure download directory exists
  BrowserUtility.ensureDownloadDirectory();
  
  // Navigate to page with download
  await page.goto('https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf');
  
  // Wait for download
  const downloadPromise = page.waitForEvent('download');
  // In real test, you would click a download button:
  // await page.click('button:has-text("Download")');
  
  const download = await downloadPromise;
  const downloadPath = await download.path();
  
  console.log(`✅ File downloaded to: ${downloadPath}`);
  expect(downloadPath).toBeTruthy();
});

// ============================================================================
// EXAMPLE 3: Using Custom Fixtures with Download Helper
// ============================================================================

customTest('Example 3: Using custom fixtures', async ({ customPage, downloadHelper }) => {
  await customPage.goto('https://example.com');
  
  const downloadPath = downloadHelper.getDownloadPath();
  console.log(`✅ Downloads will be saved to: ${downloadPath}`);
  
  // In a real test with download:
  // await customPage.click('#download-button');
  // const download = await downloadHelper.waitForDownload(30000);
});

// ============================================================================
// EXAMPLE 4: PDF Generation
// ============================================================================

playwrightTest('Example 4: Generate PDF from page', async ({ page }) => {
  await page.goto('https://example.com');
  
  // Save page as PDF
  const pdfFilename = `example-page-${Date.now()}.pdf`;
  const pdfPath = await BrowserUtility.savePDF(page, pdfFilename);
  
  // Verify PDF was created
  expect(fs.existsSync(pdfPath)).toBeTruthy();
  console.log(`✅ PDF saved: ${pdfPath}`);
  
  // Get file size
  const stats = fs.statSync(pdfPath);
  console.log(`   File size: ${(stats.size / 1024).toFixed(2)} KB`);
});

// ============================================================================
// EXAMPLE 5: Screenshot with Browser Utility
// ============================================================================

playwrightTest('Example 5: Take screenshot', async ({ page }) => {
  await page.goto('https://example.com');
  
  const screenshotFilename = `example-screenshot-${Date.now()}.png`;
  const screenshotPath = await BrowserUtility.takeScreenshot(page, screenshotFilename);
  
  expect(fs.existsSync(screenshotPath)).toBeTruthy();
  console.log(`✅ Screenshot saved: ${screenshotPath}`);
});

// ============================================================================
// EXAMPLE 6: Manual Browser Setup (Full Control)
// ============================================================================

playwrightTest('Example 6: Manual browser setup', async () => {
  // Complete control over browser lifecycle
  const { browser, context, page } = await BrowserUtility.setupBrowser();
  
  try {
    await page.goto('https://example.com');
    
    // Verify all configurations are applied
    const userAgent = await page.evaluate(() => navigator.userAgent);
    console.log(`✅ User Agent: ${userAgent}`);
    
    const viewport = page.viewportSize();
    console.log(`✅ Viewport: ${viewport.width}x${viewport.height}`);
    
    // Your test logic here
    expect(page.url()).toContain('example.com');
    
  } finally {
    // Clean up
    await BrowserUtility.closeBrowser(browser);
  }
});

// ============================================================================
// EXAMPLE 7: Verify Chrome Preferences
// ============================================================================

playwrightTest('Example 7: Verify browser configuration', async ({ page }) => {
  await page.goto('https://example.com');
  
  // Check viewport
  const viewport = page.viewportSize();
  expect(viewport.width).toBe(1920);
  expect(viewport.height).toBe(1080);
  console.log(`✅ Viewport configured: ${viewport.width}x${viewport.height}`);
  
  // Check navigator properties (anti-bot features)
  const checks = await page.evaluate(() => {
    return {
      webdriverUndefined: navigator.webdriver === undefined,
      hasChrome: typeof window.chrome !== 'undefined',
      pluginsLength: navigator.plugins.length,
      language: navigator.language
    };
  });
  
  expect(checks.webdriverUndefined).toBeTruthy();
  expect(checks.hasChrome).toBeTruthy();
  expect(checks.pluginsLength).toBeGreaterThan(0);
  
  console.log('✅ Anti-bot features verified:');
  console.log(`   - navigator.webdriver: undefined ✓`);
  console.log(`   - window.chrome: present ✓`);
  console.log(`   - navigator.plugins: ${checks.pluginsLength} ✓`);
  console.log(`   - navigator.language: ${checks.language} ✓`);
});

// ============================================================================
// EXAMPLE 8: Test with Multiple Pages
// ============================================================================

playwrightTest('Example 8: Multiple pages with same config', async ({ context }) => {
  // Create multiple pages, all inherit browser config
  const page1 = await context.newPage();
  const page2 = await context.newPage();
  
  await page1.goto('https://example.com');
  await page2.goto('https://www.iana.org/domains/reserved');
  
  console.log('✅ Multiple pages created with consistent config');
  console.log(`   - Page 1: ${page1.url()}`);
  console.log(`   - Page 2: ${page2.url()}`);
  
  await page1.close();
  await page2.close();
});

// ============================================================================
// EXAMPLE 9: Integration with Existing Test Pattern
// ============================================================================

playwrightTest('Example 9: Real-world test pattern', async ({ page }) => {
  // Simulates typical test structure used in your project
  
  // 1. Navigate
  await page.goto(process.env.BASE_URL || 'https://example.com');
  await page.waitForLoadState('domcontentloaded');
  
  // 2. Interact with page
  const title = await page.title();
  console.log(`✅ Page loaded: ${title}`);
  
  // 3. Take screenshot on important step (using utility)
  if (process.env.SCREENSHOTS === 'true') {
    await BrowserUtility.takeScreenshot(page, 'test-step-verification.png');
  }
  
  // 4. Verify expectations
  expect(page.url()).toBeTruthy();
  
  console.log('✅ Test completed with browser utility integration');
});

// ============================================================================
// EXAMPLE 10: Download with Verification
// ============================================================================

playwrightTest('Example 10: Download with file verification', async ({ page }) => {
  BrowserUtility.ensureDownloadDirectory();
  const downloadPath = BrowserUtility.getDownloadPath();
  
  console.log(`✅ Download directory ready: ${downloadPath}`);
  console.log(`   Directory exists: ${fs.existsSync(downloadPath)}`);
  
  // In a real test, you would:
  // 1. Click download button
  // 2. Wait for download
  // 3. Verify file exists
  // 4. Optionally check file contents
  
  // Example verification code:
  /*
  const downloadPromise = page.waitForEvent('download');
  await page.click('button#download-report');
  const download = await downloadPromise;
  
  const filePath = path.join(downloadPath, download.suggestedFilename());
  await download.saveAs(filePath);
  
  expect(fs.existsSync(filePath)).toBeTruthy();
  const stats = fs.statSync(filePath);
  expect(stats.size).toBeGreaterThan(0);
  
  console.log(`✅ File downloaded and verified: ${filePath}`);
  */
});

// ============================================================================
// HELPER: Display Browser Configuration
// ============================================================================

playwrightTest.describe('Browser Configuration Info', () => {
  playwrightTest('Display all browser configurations', async ({ page }) => {
    await page.goto('https://example.com');
    
    console.log('\n' + '='.repeat(60));
    console.log('BROWSER UTILITY CONFIGURATION');
    console.log('='.repeat(60));
    
    // Launch options
    const launchOptions = BrowserUtility.getChromeLaunchOptions();
    console.log('\n📋 Chrome Launch Arguments:');
    launchOptions.args.forEach((arg, index) => {
      console.log(`   ${index + 1}. ${arg}`);
    });
    
    // Context options
    const contextOptions = BrowserUtility.getBrowserContextOptions();
    console.log('\n📋 Browser Context Options:');
    console.log(`   - Accept Downloads: ${contextOptions.acceptDownloads}`);
    console.log(`   - Viewport: ${contextOptions.viewport.width}x${contextOptions.viewport.height}`);
    console.log(`   - Locale: ${contextOptions.locale}`);
    console.log(`   - Timezone: ${contextOptions.timezoneId}`);
    
    // Chrome preferences
    const prefs = BrowserUtility.getChromePreferences();
    console.log('\n📋 Chrome Preferences:');
    Object.keys(prefs).forEach(key => {
      const value = typeof prefs[key] === 'string' && prefs[key].length > 50 
        ? prefs[key].substring(0, 50) + '...' 
        : prefs[key];
      console.log(`   - ${key}: ${JSON.stringify(value)}`);
    });
    
    // File paths
    console.log('\n📂 File Locations:');
    console.log(`   - Downloads: ${BrowserUtility.getDownloadPath()}`);
    console.log(`   - Screenshots: ${path.join(process.cwd(), 'test-output', 'screenshots')}`);
    
    console.log('\n' + '='.repeat(60) + '\n');
  });
});

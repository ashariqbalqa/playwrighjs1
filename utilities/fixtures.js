const { test: base } = require('@playwright/test');
const { BrowserUtility } = require('./browserUtility');

/**
 * Custom Playwright fixtures with browser utility integration
 * Use these fixtures in your tests for automatic browser configuration
 */
const test = base.extend({
  /**
   * Custom browser fixture with all Chrome preferences
   */
  customBrowser: async ({}, use) => {
    BrowserUtility.ensureDownloadDirectory();
    const isHeadless = process.env.HEADLESS === 'true';
    const browser = await BrowserUtility.launchBrowser(isHeadless);
    await use(browser);
    await BrowserUtility.closeBrowser(browser);
  },

  /**
   * Custom context fixture with all browser preferences applied
   */
  customContext: async ({ customBrowser }, use) => {
    const isHeadless = process.env.HEADLESS === 'true';
    const context = await BrowserUtility.createContext(customBrowser, isHeadless);
    await use(context);
    await context.close();
  },

  /**
   * Custom page fixture with all configurations
   */
  customPage: async ({ customContext }, use) => {
    const isHeadless = process.env.HEADLESS === 'true';
    const page = await customContext.newPage();
    await BrowserUtility.configurePageSettings(page, isHeadless);
    await use(page);
    await page.close();
  },

  /**
   * Download helper fixture
   */
  downloadHelper: async ({ customPage }, use) => {
    const helper = {
      waitForDownload: async (timeout = 30000) => {
        return await BrowserUtility.waitForDownload(customPage, timeout);
      },
      getDownloadPath: () => {
        return BrowserUtility.getDownloadPath();
      }
    };
    await use(helper);
  },

  /**
   * PDF helper fixture
   */
  pdfHelper: async ({ customPage }, use) => {
    const helper = {
      savePDF: async (filename) => {
        return await BrowserUtility.savePDF(customPage, filename);
      }
    };
    await use(helper);
  },

  /**
   * Screenshot helper fixture
   */
  screenshotHelper: async ({ customPage }, use) => {
    const helper = {
      takeScreenshot: async (filename) => {
        return await BrowserUtility.takeScreenshot(customPage, filename);
      }
    };
    await use(helper);
  }
});

module.exports = { test };

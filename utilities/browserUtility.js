const path = require('path');
const { chromium } = require('@playwright/test');

/**
 * Browser Utility for Playwright
 * Provides centralized Chrome browser configuration with all preferences and arguments
 */
class BrowserUtility {
  /**
   * Get Chrome launch options with all preferences
   * Equivalent to Selenium ChromeOptions setup
   * @param {boolean} headless - Optional: Force headless mode (default: from env or false)
   */
  static getChromeLaunchOptions(headless = null) {
    const downloadPath = path.join(process.cwd(), 'test-output', 'export');
    
    // Determine headless mode: parameter > environment > default (false)
    const isHeadless = headless !== null ? headless : (process.env.HEADLESS === 'true');
    
    // Detect OS for platform-specific flags
    const isMac = process.platform === 'darwin';
    
    // Base arguments for both modes
    const baseArgs = [
      '--test-type',
      '--kiosk-printing',
      '--safebrowsing-disable-download-protection',
      '--safebrowsing-disable-extension-blacklist',
      '--lang=en-US',
      // Device scale factor: Mac uses device-scale-factor, others use force-device-scale-factor
      ...(isMac ? ['--device-scale-factor=1'] : ['--force-device-scale-factor=0.9']),
      '--disable-infobars',
      '--disable-extensions',
      '--disable-dev-shm-usage',
      '--ignore-certificate-errors',
      '--disable-search-engine-choice-screen',
      '--disable-notifications',
      '--disable-software-rasterizer',
      '--disable-popup-blocking',
      '--disable-blink-features=AutomationControlled',
      '--disable-features=IsolateOrigins,site-per-process',
      '--disable-web-security',
      '--disable-features=VizDisplayCompositor'
    ];
    
    // Headed mode specific arguments - truly maximize
    const headedArgs = [
      '--start-maximized'
    ];
    
    // Headless mode specific arguments - use large window
    const headlessArgs = [
      '--window-size=1920,1080',
      '--disable-gpu',
      '--no-sandbox'
    ];
    
    // Combine arguments based on mode
    const args = isHeadless 
      ? [...baseArgs, ...headlessArgs]
      : [...baseArgs, ...headedArgs];
    
    const options = {
      headless: isHeadless,
      channel: 'chrome', // Use installed Chrome instead of Chromium
      args: args,
      ignoreDefaultArgs: ['--enable-automation'],
      downloadsPath: downloadPath,
      // Additional options for stability
      slowMo: isHeadless ? 0 : parseInt(process.env.SLOW_MO || '0'),
      devtools: process.env.DEVTOOLS === 'true' && !isHeadless
    };
    
    // Only print in main process (not in each worker)
    if (process.env.TEST_WORKER_INDEX === undefined) {
      console.log(`\n📐 Browser launch config - Headless: ${isHeadless}`);
      console.log(`   --start-maximized: ${args.includes('--start-maximized') ? '✅' : '❌'}`);
      console.log(`   Viewport will be: null (natural size)\n`);
    }
    
    return options;
  }

  /**
   * Get browser context options with download and permission settings
   * Equivalent to Chrome preferences (prefs)
   * @param {boolean} headless - Optional: Headless mode (affects viewport)
   */
  static getBrowserContextOptions(headless = null) {
    const downloadPath = path.join(process.cwd(), 'test-output', 'export');
    const isHeadless = headless !== null ? headless : (process.env.HEADLESS === 'true');
    
    return {
      acceptDownloads: true,
      viewport: null, // No fixed viewport - let browser maximize naturally
      permissions: [], // Disable notifications and other permissions
      geolocation: { longitude: 0, latitude: 0 },
      locale: 'en-US',
      timezoneId: 'America/New_York',
      // Handle downloads automatically
      recordVideo: process.env.RECORD_VIDEO === 'true' ? {
        dir: path.join(process.cwd(), 'test-output', 'videos'),
        size: { width: 1920, height: 1080 }
      } : undefined
    };
  }

  /**
   * Get additional Chrome preferences as experimental options
   * These are passed to the browser via CDP (Chrome DevTools Protocol)
   */
  static getChromePreferences() {
    const downloadPath = path.join(process.cwd(), 'test-output', 'export');
    
    return {
      'download.default_directory': downloadPath,
      'download.prompt_for_download': false,
      'download.directory_upgrade': true,
      'profile.default_content_settings.popups': 0,
      'printing.print_preview_sticky_settings.appState': JSON.stringify({
        recentDestinations: [{
          id: 'Save as PDF',
          origin: 'local',
          account: ''
        }],
        selectedDestinationId: 'Save as PDF',
        version: 2
      }),
      'profile.default_content_setting_values.notifications': 2,
      'profile.default_content_setting_values.automatic_downloads': 1,
      'plugins.plugins_disabled': ['Chrome PDF Viewer'],
      'plugins.always_open_pdf_externally': true,
      'safebrowsing.enabled': false,
      'safebrowsing.disable_download_protection': true
    };
  }

  /**
   * Launch browser with all configured options
   * @param {boolean} headless - Optional: Force headless mode
   * @returns {Promise<Browser>} Configured browser instance
   */
  static async launchBrowser(headless = null) {
    const launchOptions = this.getChromeLaunchOptions(headless);
    const isHeadless = launchOptions.headless;
    
    console.log(`🚀 Launching browser in ${isHeadless ? 'HEADLESS' : 'HEADED'} mode...`);
    if (!isHeadless && launchOptions.devtools) {
      console.log('   DevTools will open automatically');
    }
    
    const browser = await chromium.launch(launchOptions);
    return browser;
  }

  /**
   * Launch browser in headless mode
   * @returns {Promise<Browser>} Configured browser instance
   */
  static async launchHeadless() {
    return await this.launchBrowser(true);
  }

  /**
   * Launch browser in headed mode (with UI)
   * @returns {Promise<Browser>} Configured browser instance
   */
  static async launchHeaded() {
    return await this.launchBrowser(false);
  }

  /**
   * Create browser context with all configured options
   * @param {Browser} browser - Browser instance
   * @param {boolean} headless - Optional: Headless mode
   * @returns {Promise<BrowserContext>} Configured browser context
   */
  static async createContext(browser, headless = null) {
    const isHeadless = headless !== null ? headless : (process.env.HEADLESS === 'true');
    const contextOptions = this.getBrowserContextOptions(isHeadless);
    const context = await browser.newContext(contextOptions);
    
    // Apply Chrome preferences via CDP
    await this.applyChromePreferences(context);
    
    return context;
  }

  /**
   * Apply Chrome preferences using Chrome DevTools Protocol
   * @param {BrowserContext} context - Browser context
   */
  static async applyChromePreferences(context) {
    const prefs = this.getChromePreferences();
    
    // Create a CDP session for the first page to set preferences
    const pages = context.pages();
    if (pages.length === 0) {
      await context.newPage();
    }
    
    const page = context.pages()[0];
    const client = await page.context().newCDPSession(page);
    
    // Set download behavior
    await client.send('Page.setDownloadBehavior', {
      behavior: 'allow',
      downloadPath: prefs['download.default_directory']
    });
    
    // Disable notifications
    await client.send('Browser.grantPermissions', {
      permissions: [],
      origin: '*'
    });
    
    return client;
  }

  /**
   * Setup browser with page for testing
   * This is the main method to use in tests
   * @param {boolean} headless - Optional: Force headless mode
   * @returns {Promise<{browser: Browser, context: BrowserContext, page: Page}>}
   */
  static async setupBrowser(headless = null) {
    const isHeadless = headless !== null ? headless : (process.env.HEADLESS === 'true');
    const browser = await this.launchBrowser(isHeadless);
    const context = await this.createContext(browser, isHeadless);
    const page = await context.newPage();
    
    // Additional page setup
    await this.configurePageSettings(page, isHeadless);
    
    return { browser, context, page };
  }

  /**
   * Setup browser in headless mode
   * @returns {Promise<{browser: Browser, context: BrowserContext, page: Page}>}
   */
  static async setupHeadless() {
    return await this.setupBrowser(true);
  }

  /**
   * Setup browser in headed mode (with UI)
   * @returns {Promise<{browser: Browser, context: BrowserContext, page: Page}>}
   */
  static async setupHeaded() {
    return await this.setupBrowser(false);
  }

  /**
   * Configure additional page-level settings
   * @param {Page} page - Page instance
   * @param {boolean} headless - Optional: Headless mode
   */
  static async configurePageSettings(page, headless = null) {
    const isHeadless = headless !== null ? headless : (process.env.HEADLESS === 'true');
    
    // Set user agent to avoid bot detection
    await page.setExtraHTTPHeaders({
      'Accept-Language': 'en-US,en;q=0.9'
    });
    
    // Override navigator.webdriver property
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'webdriver', {
        get: () => undefined
      });
      
      // Mock chrome runtime
      window.chrome = {
        runtime: {}
      };
      
      // Mock plugins
      Object.defineProperty(navigator, 'plugins', {
        get: () => [1, 2, 3, 4, 5]
      });
    });
    
    // Do NOT set viewport - let browser use natural maximized size from --start-maximized
    // This applies to both headed and headless modes
  }

  /**
   * Cleanup browser resources
   * @param {Browser} browser - Browser instance to close
   */
  static async closeBrowser(browser) {
    if (browser) {
      await browser.close();
    }
  }

  /**
   * Get download path
   * @returns {string} Download directory path
   */
  static getDownloadPath() {
    return path.join(process.cwd(), 'test-output', 'export');
  }

  /**
   * Ensure download directory exists
   */
  static ensureDownloadDirectory() {
    const fs = require('fs');
    const downloadPath = this.getDownloadPath();
    
    if (!fs.existsSync(downloadPath)) {
      fs.mkdirSync(downloadPath, { recursive: true });
    }
    
    return downloadPath;
  }

  /**
   * Wait for download to complete
   * @param {Page} page - Page instance
   * @param {number} timeout - Timeout in milliseconds
   * @returns {Promise<Download>} Download object
   */
  static async waitForDownload(page, timeout = 30000) {
    const downloadPromise = page.waitForEvent('download', { timeout });
    const download = await downloadPromise;
    
    // Wait for download to complete
    const downloadPath = await download.path();
    console.log(`Download completed: ${downloadPath}`);
    
    return download;
  }

  /**
   * Save PDF of current page
   * @param {Page} page - Page instance
   * @param {string} filename - Output filename
   * @returns {Promise<Buffer>} PDF buffer
   */
  static async savePDF(page, filename) {
    const pdfPath = path.join(this.getDownloadPath(), filename);
    
    await page.pdf({
      path: pdfPath,
      format: 'A4',
      printBackground: true,
      margin: {
        top: '10mm',
        right: '10mm',
        bottom: '10mm',
        left: '10mm'
      }
    });
    
    console.log(`PDF saved: ${pdfPath}`);
    return pdfPath;
  }

  /**
   * Take screenshot
   * @param {Page} page - Page instance
   * @param {string} filename - Output filename
   * @returns {Promise<Buffer>} Screenshot buffer
   */
  static async takeScreenshot(page, filename) {
    const screenshotPath = path.join(process.cwd(), 'test-output', 'screenshots', filename);
    const fs = require('fs');
    const dir = path.dirname(screenshotPath);
    
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    
    await page.screenshot({
      path: screenshotPath,
      fullPage: true
    });
    
    console.log(`Screenshot saved: ${screenshotPath}`);
    return screenshotPath;
  }
}

module.exports = { BrowserUtility };

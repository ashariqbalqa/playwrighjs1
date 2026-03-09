/**
 * ═══════════════════════════════════════════════════════════════════════════
 * BASE PAGE SETUP - Centralized Test Configuration
 * ═══════════════════════════════════════════════════════════════════════════
 * 
 * This module provides a centralized configuration hub for all Playwright tests.
 * It eliminates boilerplate code by providing pre-configured imports, utilities,
 * helper functions, and page object factories.
 * 
 * BENEFITS:
 * ✓ Reduces test file boilerplate by 60-90%
 * ✓ Centralizes all imports in one place
 * ✓ Provides consistent utilities and helpers across all tests
 * ✓ Simplifies test maintenance and updates
 * ✓ Standardizes logging and common operations
 * 
 * USAGE:
 * ```javascript
 * const { baseTest, createPages, utilities, helpers, config } = require('../../test-setup/baseSetup');
 * 
 * baseTest.describe('My Test Suite', () => {
 *     baseTest('My Test', async ({ page }) => {
 *         const pages = createPages(page);
 *         await pages.basePage.launchBrowser(config.baseURL);
 *         await helpers.login(page, config.credentials.email, config.credentials.password);
 *     });
 * });
 * ```
 * 
 * @module baseSetup
 */

// ═══════════════════════════════════════════════════════════════════════════
// CORE IMPORTS
// ═══════════════════════════════════════════════════════════════════════════
const { test: baseTest, expect } = require('@playwright/test');
const { faker } = require('@faker-js/faker');
const fs = require('fs');
const path = require('path');

// Environment configuration with fallback
const tester = process.env.TESTER;
const envName = process.env.ENV || 'qa2';
const envPath = tester ? `Environment/${tester}/.env.${envName}` : `.env.${envName}`;
// Only print in main process (not in each worker)
if (process.env.TEST_WORKER_INDEX === undefined) {
  console.log(`Loading environment from: ${envPath}`);
}
require('dotenv').config({ path: envPath });

// ═══════════════════════════════════════════════════════════════════════════
// PAGE OBJECT IMPORTS
// ═══════════════════════════════════════════════════════════════════════════

// Common Pages
const { BasePage } = require('../pages/common/BasePage');
const { LoginPage } = require('../pages/common/LoginPage');
const { MainHeaderObjects } = require('../pages/common/MainHeaderObjects');

// Customer Pages
const { CustomerPage } = require('../pages/customers/CustomerPage');
const { ModalCustomer } = require('../pages/customers/ModalCustomer');
const { ScreenCustomer } = require('../pages/customers/ScreenCustomer');
const { ScreenCustomerCenter } = require('../pages/customers/ScreenCustomerCenter');
const { ModalCustomerAddedSuccess } = require('../pages/customers/ModalCustomerAddedSuccess');

// Vehicle Pages
const { VehiclePage } = require('../pages/vehicles/VehiclePage');
const { ModalVehicle } = require('../pages/vehicles/ModalVehicle');

// RO Pages
const { ROPage } = require('../pages/ro/ROPage');
const { ScreenRO } = require('../pages/ro/ScreenRO');

// Catalog Pages
const { DiscountPage } = require('../pages/catalog/DiscountPage');
const { FeePage } = require('../pages/catalog/FeePage');
const { LaborPage } = require('../pages/catalog/LaborPage');
const { PartPage } = require('../pages/catalog/PartPage');
const { TirePage } = require('../pages/catalog/TirePage');

// Marketing Pages
const { MarketingFollowupCampaignPage } = require('../pages/marketing/MarketingFollowupCampaignPage');
const { MarketingPromotionalCampaignPage } = require('../pages/marketing/MarketingPromotionalCampaignPage');
const { MarketingTemplatePage } = require('../pages/marketing/MarketingTemplatePage');
const { MarketingGroupPage } = require('../pages/marketing/MarketingGroupPage');
const { MarketingLeadSourcePage } = require('../pages/marketing/MarketingLeadSourcePage');

// ═══════════════════════════════════════════════════════════════════════════
// UTILITY IMPORTS
// ═══════════════════════════════════════════════════════════════════════════
const JSONHelper = require('../utilities/jsonHelper');
const { GmailHelper } = require('../utilities/gmailHelper');
const { BrowserUtility } = require('../utilities/browserUtility');
const loginUsingGoogleSheet = require('../pages/common/LoginPageUsingGoogleSheet');

// ═══════════════════════════════════════════════════════════════════════════
// PAGE OBJECT FACTORY
// ═══════════════════════════════════════════════════════════════════════════

/**
 * @typedef {Object} PageObjects
 * @property {BasePage} basePage
 * @property {LoginPage} loginPage
 * @property {MainHeaderObjects} mainHeader
 * @property {CustomerPage} customerPage
 * @property {ModalCustomer} modalCustomer
 * @property {ScreenCustomer} screenCustomer
 * @property {ScreenCustomerCenter} screenCustomerCenter
 * @property {ModalCustomerAddedSuccess} modalCustomerSuccess
 * @property {VehiclePage} vehiclePage
 * @property {ModalVehicle} modalVehicle
 * @property {ROPage} roPage
 * @property {ScreenRO} screenRO
 * @property {DiscountPage} discountPage
 * @property {FeePage} feePage
 * @property {LaborPage} laborPage
 * @property {PartPage} partPage
 * @property {TirePage} tirePage
 * @property {MarketingFollowupCampaignPage} marketingFollowupCampaignPage
 * @property {MarketingPromotionalCampaignPage} marketingPromotionalCampaignPage
 * @property {MarketingTemplatePage} marketingTemplatePage
 * @property {MarketingGroupPage} marketingGroupPage
 * @property {MarketingLeadSourcePage} marketingLeadSourcePage
 */

/**
 * Create all page objects for a given Playwright page
 * This factory eliminates the need to manually instantiate page objects in each test
 * 
 * @param {import('@playwright/test').Page} page - Playwright page object
 * @returns {PageObjects} Object containing all initialized page objects
 * 
 * @example
 * const pages = createPages(page);
 * await pages.loginPage.login('user@example.com', 'password');
 * await pages.customerPage.navigateToCustomers();
 * 
 */
function createPages(page) {
    return {
        // Common
        basePage: new BasePage(page),
        loginPage: new LoginPage(page),
        mainHeader: new MainHeaderObjects(page),
        
        // Customers
        customerPage: new CustomerPage(page),
        modalCustomer: new ModalCustomer(page),
        screenCustomer: new ScreenCustomer(page),
        screenCustomerCenter: new ScreenCustomerCenter(page),
        modalCustomerSuccess: new ModalCustomerAddedSuccess(page),
        
        // Vehicles
        vehiclePage: new VehiclePage(page),
        modalVehicle: new ModalVehicle(page),
        
        // RO
        roPage: new ROPage(page),
        screenRO: new ScreenRO(page),
        
        // Catalog
        discountPage: new DiscountPage(page),
        feePage: new FeePage(page),
        laborPage: new LaborPage(page),
        partPage: new PartPage(page),
        tirePage: new TirePage(page),
        
        // Marketing
        marketingFollowupCampaignPage: new MarketingFollowupCampaignPage(page),
        marketingPromotionalCampaignPage: new MarketingPromotionalCampaignPage(page),
        marketingTemplatePage: new MarketingTemplatePage(page),
        marketingGroupPage: new MarketingGroupPage(page),
        marketingLeadSourcePage: new MarketingLeadSourcePage(page)
    };
}

// ═══════════════════════════════════════════════════════════════════════════
// UTILITIES OBJECT
// ═══════════════════════════════════════════════════════════════════════════

/**
 * @typedef {Object} Utilities
 * @property {import('@faker-js/faker').Faker} faker - Faker instance for test data generation
 * @property {typeof import('fs')} fs - Node.js file system module
 * @property {typeof import('path')} path - Node.js path module
 * @property {typeof expect} expect - Playwright expect for assertions
 * @property {() => GmailHelper} createGmailHelper - Factory function to create Gmail helper
 * @property {(filePath: string) => JSONHelper} createJsonHelper - Factory function to create JSON helper
 * @property {() => BrowserUtility} createBrowserUtility - Factory function to create browser utility
 * @property {(key: string, defaultValue?: string) => string} getEnv - Get environment variable
 * @property {() => string} getCurrentEnv - Get current environment name
 */

/**
 * Centralized utilities object providing common tools and factories
 * Access: utilities.faker, utilities.createGmailHelper(), etc.
 * @type {Utilities}
 */
const utilities = {
    // Direct access to faker for test data generation
    faker: faker,
    
    // File system utilities
    fs: fs,
    path: path,
    
    // Playwright test utilities
    expect: expect,
    
    /**
     * Create a Gmail helper instance
     * @returns {GmailHelper} Configured Gmail helper
     * @example
     * const gmailHelper = utilities.createGmailHelper();
     * await gmailHelper.searchEmails('subject:Test');
     */
    createGmailHelper: () => new GmailHelper(),
    
    /**
     * Create a JSON helper instance
     * @param {string} filePath - Path to JSON file (relative to project root)
     * @returns {JSONHelper} Configured JSON helper
     * @example
     * const jsonHelper = utilities.createJsonHelper('test-data/customers.json');
     * const data = jsonHelper.read('customer1');
     */
    createJsonHelper: (filePath) => new JSONHelper(filePath),
    
    /**
     * Create a Browser utility instance
     * @returns {BrowserUtility} Configured browser utility
     * @example
     * const browserUtil = utilities.createBrowserUtility();
     */
    createBrowserUtility: () => new BrowserUtility(),
    
    /**
     * Get environment variable value
     * @param {string} key - Environment variable key
     * @param {string} defaultValue - Default value if key not found
     * @returns {string} Environment variable value
     */
    getEnv: (key, defaultValue = '') => process.env[key] || defaultValue,
    
    /**
     * Get current environment name (qa, qa2, prod, prod2)
     * @returns {string} Current environment
     */
    getCurrentEnv: () => process.env.ENV || 'qa'
};

// ═══════════════════════════════════════════════════════════════════════════
// CONFIGURATION CONSTANTS
// ═══════════════════════════════════════════════════════════════════════════

/**
 * @typedef {Object} Config
 * @property {string} baseURL - Base URL for application
 * @property {Object} timeouts - Timeout configurations in milliseconds
 * @property {number} timeouts.default - Default timeout (30s)
 * @property {number} timeouts.long - Long timeout (10 min)
 * @property {number} timeouts.veryLong - Very long timeout (60 min)
 * @property {number} timeouts.short - Short timeout (10s)
 * @property {number} timeouts.navigation - Navigation timeout (2 min)
 * @property {Object} credentials - User credentials from environment
 * @property {string} credentials.email - User email
 * @property {string} credentials.password - User password
 * @property {Object} paths - Test data and output paths
 * @property {string} paths.testData - Test data directory
 * @property {string} paths.testOutput - Test output directory
 * @property {string} paths.screenshots - Screenshots directory
 * @property {string} paths.videos - Videos directory
 * @property {Object} waits - Common wait times in milliseconds
 * @property {number} waits.short - Short wait (1s)
 * @property {number} waits.medium - Medium wait (2s)
 * @property {number} waits.long - Long wait (5s)
 * @property {number} waits.veryLong - Very long wait (10s)
 */

/**
 * Centralized configuration object
 * Access: config.baseURL, config.defaultTimeout, config.credentials, etc.
 * @type {Config}
 */
const config = {
    // Base URL from environment
    baseURL: process.env.BASE_URL || 'https://qa2.myautoleap.com',
    
    // Timeout configurations (in milliseconds)
    timeouts: {
        default: 30000,        // 30 seconds
        long: 600000,          // 10 minutes
        veryLong: 3600000,     // 60 minutes (1 hour)
        short: 10000,          // 10 seconds
        navigation: 120000     // 2 minutes for page navigation
    },
    
    // Credentials from environment
    credentials: {
        email: process.env.EMAIL || '',
        password: process.env.PASSWORD || ''
    },
    
    // Test data paths
    paths: {
        testData: 'test-data',
        testOutput: 'test-output',
        screenshots: 'test-results/screenshots',
        videos: 'test-results/videos'
    },
    
    // Common wait times
    waits: {
        short: 1000,
        medium: 2000,
        long: 5000,
        veryLong: 10000
    }
};

// ═══════════════════════════════════════════════════════════════════════════
// HELPER FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════

/**
 * @typedef {Object} Helpers
 * @property {(message: string, status?: string) => void} logStep - Log a test step with line number
 * @property {(title: string) => void} logSection - Log a section header
 * @property {(page: import('@playwright/test').Page, email?: string, password?: string) => Promise<void>} login - Complete login flow
 * @property {(page: import('@playwright/test').Page, pages: Object, moduleName?: string, env?: string) => Promise<{success: boolean, credentials: Object, credentialSource: string}>} loginWithGoogleSheet - Login using Google Sheets with fallback to env config
 * @property {() => string} generateReferenceNo - Generate unique reference number (YYMMDDHHMMSS)
 * @property {(includeTime?: boolean) => string} generateTimestamp - Generate timestamp string
 * @property {(overrides?: Object) => Object} generateCustomerData - Generate random customer data
 * @property {(overrides?: Object) => Object} generateVehicleData - Generate random vehicle data
 * @property {(overrides?: Object) => Object} generateROData - Generate random RO/Estimate data
 * @property {(milliseconds: number, reason?: string) => Promise<void>} wait - Wait for specific duration
 * @property {(date: Date|string, format?: string) => string} formatDate - Format date for display
 * @property {(operation: Function, maxRetries?: number, delayMs?: number) => Promise<any>} retry - Retry operation with exponential backoff
 * @property {(page: import('@playwright/test').Page, name: string) => Promise<void>} screenshot - Take screenshot with automatic naming
 * @property {(page: import('@playwright/test').Page) => {captureFailure: (stepName: string, error: Error) => Promise<void>, captureWarning: (stepName: string, message: string) => void, getSummary: () => Object, logSummary: () => Object}} createFailureTracker - Create failure/warning tracker for continue-on-failure behavior
 * @property {(page: import('@playwright/test').Page, tabIndex: number) => Promise<import('@playwright/test').Page>} switchToTab - Switch to specific browser tab
 * @property {(page: import('@playwright/test').Page) => Promise<void>} closeExtraTabs - Close all tabs except first one
 */

/**
 * Collection of helper functions for common test operations
 * @type {Helpers}
 */
const helpers = {
    
    /**
     * Log a test step with consistent formatting (includes line number)
     * @param {string} message - Step description
     * @param {string} status - Status: 'success', 'error', 'warning', 'info'
     * 
     * @example
     * helpers.logStep('User logged in successfully', 'success');
     * helpers.logStep('Failed to load page', 'error');
     */
    logStep: (message, status = 'info') => {
        const icons = {
            success: '✓',
            error: '✗',
            warning: '⚠',
            info: 'ℹ'
        };
        const icon = icons[status] || 'ℹ';
        
        // Get caller's file name and line number from stack trace
        const stack = new Error().stack;
        const { fileName, lineNumber } = helpers._extractFileInfo(stack);
        
        console.log(`${icon} -->[${lineNumber}:${fileName}]-[${message}]-[Status:${status}]`);
    },
    
    /**
     * Log a section header with consistent formatting
     * @param {string} title - Section title
     * 
     * @example
     * helpers.logSection('Customer Creation');
     */
    logSection: (title) => {
        const line = '═'.repeat(60);
        console.log(`\n${line}`);
        console.log(`  ${title}`);
        console.log(`${line}\n`);
    },
    
    /**
     * Complete login flow with a single function call
     * @param {import('@playwright/test').Page} page - Playwright page object
     * @param {string} email - User email
     * @param {string} password - User password
     * 
     * @example
     * await helpers.login(page, 'user@example.com', 'password123');
     */
    login: async (page, email = config.credentials.email, password = config.credentials.password) => {
        const loginPage = new LoginPage(page);
        const basePage = new BasePage(page);
        
        await basePage.launchBrowser(config.baseURL);
        await loginPage.login(email, password);
        helpers.logStep('Login successful', 'success');
    },
    
    /**
     * Universal Login Helper - Handles all login scenarios with Google Sheets fallback
     * Attempts to fetch credentials from Google Sheets first, then falls back to env config
     * 
     * @param {import('@playwright/test').Page} page - Playwright page object
     * @param {Object} pages - Page objects (from createPages)
     * @param {string} moduleName - Module name to get credentials for (default: 'DEFAULT')
     * @param {string} env - Environment to use: 'QA', 'APP', 'QA2', etc. (optional)
     * @returns {Promise<Object>} - { success: boolean, credentials: object, credentialSource: string }
     * 
     * @example
     * const loginResult = await helpers.loginWithGoogleSheet(page, pages, 'MARKETING');
     * console.log(loginResult.credentialSource); // 'Google Sheets' or 'Environment Config'
     */
    loginWithGoogleSheet: async (page, pages, moduleName = 'DEFAULT', env = null) => {
        return await loginUsingGoogleSheet(page, pages, helpers, config, moduleName, env);
    },
    
    /**
     * Generate a unique reference number
     * Format: YYMMDDHHMMSS (e.g., 241231235959)
     * @returns {string} Reference number
     * 
     * @example
     * const refNo = helpers.generateReferenceNo(); // '241231235959'
     */
    generateReferenceNo: () => {
        return new Date().toISOString().replace(/[-:T]/g, '').slice(2, 14);
    },
    
    /**
     * Generate a timestamp string
     * @param {boolean} includeTime - Include time in timestamp
     * @returns {string} Timestamp string
     * 
     * @example
     * const timestamp = helpers.generateTimestamp(); // '2024-12-31'
     * const fullTimestamp = helpers.generateTimestamp(true); // '2024-12-31_23:59:59'
     */
    generateTimestamp: (includeTime = false) => {
        const now = new Date();
        const date = now.toISOString().split('T')[0];
        if (!includeTime) return date;
        const time = now.toTimeString().split(' ')[0].replace(/:/g, '-');
        return `${date}_${time}`;
    },
    
    /**
     * Generate random customer data using Faker
     * @param {Object} overrides - Override specific fields
     * @returns {Object} Customer data object
     * 
     * @example
     * const customer = helpers.generateCustomerData();
     * const customer = helpers.generateCustomerData({ firstName: 'John' });
     */
    generateCustomerData: (overrides = {}) => {
        const timestamp = Date.now();
        return {
            firstName: faker.person.firstName(),
            lastName: faker.person.lastName(),
            displayName: `AUTO_${timestamp}`,
            company: faker.company.name(),
            phonePrimary: faker.phone.number('##########'),
            phoneSecondary: faker.phone.number('##########'),
            emailPrimary: `auto_test_${timestamp}@example.com`,
            emailSecondary: `auto_test2_${timestamp}@example.com`,
            address: faker.location.streetAddress(),
            city: faker.location.city(),
            state: faker.location.state({ abbreviated: true }),
            zipCode: faker.location.zipCode('#####'),
            ...overrides
        };
    },
    
    /**
     * Generate random vehicle data using Faker
     * @param {Object} overrides - Override specific fields
     * @returns {Object} Vehicle data object
     * 
     * @example
     * const vehicle = helpers.generateVehicleData();
     * const vehicle = helpers.generateVehicleData({ make: 'Toyota' });
     */
    generateVehicleData: (overrides = {}) => {
        const timestamp = Date.now();
        const year = faker.date.past({ years: 10 }).getFullYear();
        const makes = ['Toyota', 'Honda', 'Ford', 'Chevrolet', 'Nissan', 'BMW', 'Mercedes', 'Audi'];
        const make = faker.helpers.arrayElement(makes);
        
        return {
            year: year.toString(),
            make: make,
            model: faker.vehicle.model(),
            vin: faker.vehicle.vin(),
            licensePlate: faker.vehicle.vrm(),
            displayName: `AUTO_${make}_${timestamp}`,
            color: faker.vehicle.color(),
            mileage: faker.number.int({ min: 1000, max: 200000 }),
            ...overrides
        };
    },
    
    /**
     * Generate random RO/Estimate data
     * @param {Object} overrides - Override specific fields
     * @returns {Object} RO data object
     * 
     * @example
     * const ro = helpers.generateROData();
     */
    generateROData: (overrides = {}) => {
        const timestamp = Date.now();
        return {
            referenceNo: helpers.generateReferenceNo(),
            description: `Automation Test RO - ${timestamp}`,
            promisedDate: faker.date.future().toISOString().split('T')[0],
            notes: faker.lorem.sentence(),
            ...overrides
        };
    },
    
    /**
     * Wait for a specific duration
     * @param {number} milliseconds - Duration in milliseconds
     * @param {string} reason - Optional reason for waiting (for logging)
     * 
     * @example
     * await helpers.wait(2000, 'Waiting for modal to close');
     */
    wait: async (milliseconds, reason = '') => {
        if (reason) helpers.logStep(`Waiting ${milliseconds}ms: ${reason}`, 'info');
        await new Promise(resolve => setTimeout(resolve, milliseconds));
    },
    
    /**
     * Format date for display
     * @param {Date|string} date - Date to format
     * @param {string} format - Format: 'short', 'long', 'iso'
     * @returns {string} Formatted date string
     * 
     * @example
     * const formatted = helpers.formatDate(new Date(), 'short'); // '12/31/2024'
     */
    formatDate: (date, format = 'short') => {
        const d = new Date(date);
        if (format === 'iso') return d.toISOString();
        if (format === 'long') return d.toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        });
        return d.toLocaleDateString('en-US'); // short format
    },
    
    /**
     * Retry an operation with exponential backoff
     * @param {Function} operation - Async function to retry
     * @param {number} maxRetries - Maximum number of retries
     * @param {number} delayMs - Initial delay in milliseconds
     * @returns {Promise<any>} Result of the operation
     * 
     * @example
     * const result = await helpers.retry(async () => {
     *     return await someFlakyOperation();
     * }, 3, 1000);
     */
    retry: async (operation, maxRetries = 3, delayMs = 1000) => {
        for (let i = 0; i < maxRetries; i++) {
            try {
                return await operation();
            } catch (error) {
                if (i === maxRetries - 1) throw error;
                helpers.logStep(`Retry ${i + 1}/${maxRetries} after ${delayMs}ms`, 'warning');
                await helpers.wait(delayMs);
                delayMs *= 2; // Exponential backoff
            }
        }
    },
    
    /**
     * Take a screenshot with automatic naming
     * @param {import('@playwright/test').Page} page - Playwright page object
     * @param {string} name - Screenshot name
     * @returns {Promise<void>}
     * 
     * @example
     * await helpers.screenshot(page, 'customer-created');
     */
    screenshot: async (page, name) => {
        const timestamp = helpers.generateTimestamp(true);
        const filename = `${name}_${timestamp}.png`;
        const filepath = path.join(config.paths.screenshots, filename);
        await page.screenshot({ path: filepath, fullPage: true });
        helpers.logStep(`Screenshot saved: ${filename}`, 'info');
    },
    
    /**
     * Extract file and line info from stack trace
     * @param {string} stack - Stack trace string
     * @returns {Object} Object with fileName and lineNumber
     * @private
     */
    _extractFileInfo: (stack) => {
        const stackLines = stack.split('\n');
        let callerLine = '';
        
        // Find the first stack frame that is NOT from baseSetup.js and has a valid file path
        for (let i = 2; i < stackLines.length; i++) {
            const line = stackLines[i];
            // Skip frames from baseSetup.js and look for actual test files
            if (!line.includes('baseSetup.js') && 
                (line.includes('.spec.js') || line.includes('.js') || line.includes('.ts'))) {
                // Ensure it has a file path pattern (contains : followed by line:column)
                if (line.match(/:\d+:\d+/)) {
                    callerLine = line;
                    break;
                }
            }
        }
        
        // Fallback to first non-baseSetup frame if no spec file found
        if (!callerLine) {
            for (let i = 2; i < stackLines.length; i++) {
                const line = stackLines[i];
                if (!line.includes('baseSetup.js') && line.match(/:\d+:\d+/)) {
                    callerLine = line;
                    break;
                }
            }
        }
        
        // Final fallback to stackLines[2] if still nothing found
        if (!callerLine) {
            callerLine = stackLines[2] || '';
        }
        
        // Extract line number
        const lineMatch = callerLine.match(/:(\d+):\d+\)?$/);
        const lineNumber = lineMatch ? lineMatch[1].padStart(4, '0') : '????';
        
        // Extract file name (get the part after last \ or /)
        const fileMatch = callerLine.match(/([^\\\/]+\.(?:js|ts|spec\.js))/);
        const fileName = fileMatch ? fileMatch[1] : 'unknown';
        
        return { fileName, lineNumber };
    },

    /**
     * Create a failure/warning tracker for continue-on-failure behavior
     * Note: Screenshots are automatically captured by Playwright on test failure
     * @param {import('@playwright/test').Page} page - Playwright page object
     * @returns {Object} Tracker with captureFailure, captureWarning and getSummary methods
     * 
     * @example
     * const tracker = helpers.createFailureTracker(page);
     * try {
     *     await someOperation();
     * } catch (error) {
     *     await tracker.captureFailure('Step_Name', error);
     * }
     * tracker.captureWarning('Step_Name', 'Warning message');
     * const summary = tracker.getSummary();
     */
    createFailureTracker: (page) => {
        const failures = [];
        const warnings = [];
        let stepCounter = 0;
        
        return {
            /**
             * Capture a failure with error details
             * Note: Screenshots are automatically captured by Playwright on test failure
             * @param {string} stepName - Name of the failed step
             * @param {Error} error - The error object
             * @returns {Promise<void>}
             */
            captureFailure: async (stepName, error) => {
                stepCounter++;
                
                // Capture the file and line where this failure was recorded
                const captureStack = new Error().stack;
                const fileInfo = helpers._extractFileInfo(captureStack);
                
                // Record failure details with location info
                // Note: Screenshots are automatically captured by Playwright on test failure
                failures.push({
                    step: stepCounter,
                    name: stepName,
                    error: error.message,
                    stack: error.stack,
                    timestamp: new Date().toISOString(),
                    fileName: fileInfo.fileName,
                    lineNumber: fileInfo.lineNumber,
                    type: 'failure'
                });
                
                helpers.logStep(`❌ Failure recorded: ${stepName}`, 'error');
            },
            
            /**
             * Capture a warning with message details
             * @param {string} stepName - Name of the step with warning
             * @param {string|Error} messageOrError - Warning message or error object
             * @returns {void}
             */
            captureWarning: (stepName, messageOrError) => {
                stepCounter++;
                
                // Capture the file and line where this warning was recorded
                const captureStack = new Error().stack;
                const fileInfo = helpers._extractFileInfo(captureStack);
                
                const message = typeof messageOrError === 'string' 
                    ? messageOrError 
                    : messageOrError.message;
                
                // Record warning details with location info
                warnings.push({
                    step: stepCounter,
                    name: stepName,
                    message: message,
                    timestamp: new Date().toISOString(),
                    fileName: fileInfo.fileName,
                    lineNumber: fileInfo.lineNumber,
                    type: 'warning'
                });
                
                helpers.logStep(`⚠️ Warning recorded: ${stepName}`, 'warning');
            },
            
            /**
             * Get summary of failures and warnings
             * @returns {Object} Summary object with failures, warnings arrays and counts
             */
            getSummary: () => {
                return {
                    totalFailures: failures.length,
                    totalWarnings: warnings.length,
                    totalIssues: failures.length + warnings.length,
                    failures: failures,
                    warnings: warnings,
                    hasFailures: failures.length > 0,
                    hasWarnings: warnings.length > 0,
                    hasIssues: (failures.length + warnings.length) > 0
                };
            },
            
            /**
             * Log failure and warning summary to console
             * @returns {Object} Summary object
             */
            logSummary: () => {
                const summary = {
                    totalFailures: failures.length,
                    totalWarnings: warnings.length,
                    totalIssues: failures.length + warnings.length,
                    failures: failures,
                    warnings: warnings,
                    hasFailures: failures.length > 0,
                    hasWarnings: warnings.length > 0,
                    hasIssues: (failures.length + warnings.length) > 0
                };
                
                if (summary.hasIssues) {
                    helpers.logSection('TEST ISSUES SUMMARY');
                    
                    if (summary.hasFailures) {
                        helpers.logStep(`Total Failures: ${summary.totalFailures}`, 'error');
                        
                        summary.failures.forEach((failure, index) => {
                            const lineNum = failure.lineNumber || '????';
                            const fileName = failure.fileName || 'unknown';
                            
                            console.log(`✗ -->[${lineNum}:${fileName}]-[\nFailure #${index + 1}:]-[Status:error]`);
                            console.log(`✗ -->[${lineNum}:${fileName}]-[  Step: ${failure.name}]-[Status:error]`);
                            console.log(`✗ -->[${lineNum}:${fileName}]-[  Error: ${failure.error}]-[Status:error]`);
                            console.log(`✗ -->[${lineNum}:${fileName}]-[  Time: ${failure.timestamp}]-[Status:error]`);
                        });
                    }
                    
                    if (summary.hasWarnings) {
                        console.log(''); // Add spacing between failures and warnings
                        helpers.logStep(`Total Warnings: ${summary.totalWarnings}`, 'warning');
                        
                        summary.warnings.forEach((warning, index) => {
                            const lineNum = warning.lineNumber || '????';
                            const fileName = warning.fileName || 'unknown';
                            
                            console.log(`⚠ -->[${lineNum}:${fileName}]-[\nWarning #${index + 1}:]-[Status:warning]`);
                            console.log(`⚠ -->[${lineNum}:${fileName}]-[  Step: ${warning.name}]-[Status:warning]`);
                            console.log(`⚠ -->[${lineNum}:${fileName}]-[  Message: ${warning.message}]-[Status:warning]`);
                            console.log(`⚠ -->[${lineNum}:${fileName}]-[  Time: ${warning.timestamp}]-[Status:warning]`);
                        });
                    }
                    
                    console.log(''); // Add spacing before final summary
                    if (summary.hasFailures && summary.hasWarnings) {
                        helpers.logStep(`⚠️  Test completed with ${summary.totalFailures} failure(s) and ${summary.totalWarnings} warning(s)`, 'warning');
                    } else if (summary.hasFailures) {
                        helpers.logStep(`⚠️  Test completed with ${summary.totalFailures} failure(s)`, 'warning');
                    } else {
                        helpers.logStep(`⚠️  Test completed with ${summary.totalWarnings} warning(s)`, 'warning');
                    }
                } else {
                    helpers.logStep('✅ No failures or warnings recorded', 'success');
                }
                
                return summary;
            },
            
            /**
             * Get failures array
             * @returns {Array} Array of failure objects
             */
            getFailures: () => failures,
            
            /**
             * Get warnings array
             * @returns {Array} Array of warning objects
             */
            getWarnings: () => warnings,
            
            /**
             * Get failure count
             * @returns {number} Number of failures
             */
            getCount: () => failures.length,
            
            /**
             * Get warning count
             * @returns {number} Number of warnings
             */
            getWarningCount: () => warnings.length,
            
            /**
             * Get total issue count (failures + warnings)
             * @returns {number} Total number of issues
             */
            getTotalCount: () => failures.length + warnings.length
        };
    },
    
    /**
     * Switch to a specific browser tab
     * @param {import('@playwright/test').Page} page - Current page object
     * @param {number} tabIndex - Tab index to switch to (0-based)
     * @returns {Promise<import('@playwright/test').Page>} New page object
     * 
     * @example
     * const newPage = await helpers.switchToTab(page, 1);
     */
    switchToTab: async (page, tabIndex) => {
        const pages = page.context().pages();
        if (pages.length <= tabIndex) {
            throw new Error(`Tab ${tabIndex} does not exist. Total tabs: ${pages.length}`);
        }
        await pages[tabIndex].bringToFront();
        await helpers.wait(config.waits.medium);
        helpers.logStep(`Switched to tab ${tabIndex}`, 'success');
        return pages[tabIndex];
    },
    
    /**
     * Close all tabs except the first one
     * @param {import('@playwright/test').Page} page - Current page object
     * @returns {Promise<void>}
     * 
     * @example
     * await helpers.closeExtraTabs(page);
     */
    closeExtraTabs: async (page) => {
        const pages = page.context().pages();
        for (let i = pages.length - 1; i > 0; i--) {
            await pages[i].close();
        }
        helpers.logStep(`Closed ${pages.length - 1} extra tabs`, 'success');
    }
};

// ═══════════════════════════════════════════════════════════════════════════
// EXPORTS
// ═══════════════════════════════════════════════════════════════════════════

module.exports = {
    // Core Playwright test framework
    baseTest,
    expect,
    
    // Factory function
    createPages,
    
    // Utilities
    utilities,
    
    // Configuration
    config,
    
    // Helpers
    helpers,
    
    // Direct class exports for advanced usage
    classes: {
        // Common
        BasePage,
        LoginPage,
        MainHeaderObjects,
        
        // Customers
        CustomerPage,
        ModalCustomer,
        ScreenCustomer,
        ScreenCustomerCenter,
        ModalCustomerAddedSuccess,
        
        // Vehicles
        VehiclePage,
        ModalVehicle,
        
        // RO
        ROPage,
        ScreenRO,
        
        // Catalog
        DiscountPage,
        FeePage,
        LaborPage,
        PartPage,
        TirePage,
        
        // Marketing
        MarketingFollowupCampaignPage,
        MarketingPromotionalCampaignPage,
        MarketingTemplatePage,
        MarketingGroupPage,
        MarketingLeadSourcePage,
        
        // Utilities
        JSONHelper,
        GmailHelper,
        BrowserUtility
    }
};

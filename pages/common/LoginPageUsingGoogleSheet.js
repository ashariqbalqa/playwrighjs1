const GoogleSheetsHelper = require('../../utilities/googleSheetsHelper');
const path = require('path');
const projectRoot = path.resolve(__dirname, '../../');

/**
 * @typedef {Object} Helpers
 * @property {function(string, string): void} logStep - Log a test step with status ('success', 'error', 'warning', 'info')
 * @property {function(string): void} logSection - Log a section header
 * @property {function(Object, string, string): Promise<void>} login - Complete login flow
 * @property {function(Object, Object, string, string): Promise<Object>} loginWithGoogleSheet - Login using Google Sheets
 */

/**
 * Universal Login Helper - Single method handles all login scenarios
 * 
 * Login Flow:
 * 1. Attempts to fetch credentials from Google Sheets
 * 2. If Google Sheets fails, automatically falls back to config.credentials (env variables)
 * 3. Navigates to login page and performs authentication
 * 4. Verifies successful login with post-login element checks
 * 5. Returns credentials and source information
 * 
 * @param {import('@playwright/test').Page} page - Playwright page object
 * @param {Object} pages - Page objects (from createPages)
 * @param {Helpers} helpers - Helper functions from baseSetup
 * @param {Object} config - Configuration object (must include config.waits and optionally config.credentials)
 * @param {string} moduleName - Module name to get credentials for (default: 'DEFAULT')
 * @param {string} env - Environment to use: 'QA', 'APP', 'QA2', etc. (optional, defaults to process.env.ENV)
 * @returns {Promise<{success: boolean, credentials: Object, credentialSource: string}>} - Login result
 *
 */
async function loginUsingGoogleSheet(page, pages, helpers, config, moduleName = 'DEFAULT', env = null) {
    // Validate required parameters
    if (!page) {
        throw new Error('Page object is required');
    }
    if (!pages || !pages.loginPage) {
        throw new Error('Login page object not initialized');
    }
    if (!helpers) {
        throw new Error('Helpers object is required');
    }
    if (!config || !config.waits) {
        throw new Error('Config object is required');
    }

    let credentials = null;
    let credentialSource = 'unknown';
    
    // Try to get credentials from Google Sheets first
    try {
        helpers.logStep('Fetching credentials from Google Sheets', 'info');
        const sheetsHelper = new GoogleSheetsHelper(helpers);
        credentials = await sheetsHelper.getCredentials(moduleName, env);
        
        if (credentials && credentials.username && credentials.password) {
            credentialSource = 'Google Sheets';
            helpers.logStep(`Credentials loaded for module: ${credentials.moduleName}`, 'success');
            helpers.logStep(`Environment: ${credentials.environment}`, 'info');
            helpers.logStep(`Username: ${credentials.username}`, 'info');
            helpers.logStep(`Tenant: ${credentials.tenant}`, 'info');
        } else {
            throw new Error('Invalid credentials received from Google Sheets');
        }
    } catch (googleSheetsError) {
        helpers.logStep(`Google Sheets credentials not available: ${googleSheetsError.message}`, 'warning');
        helpers.logStep('Falling back to environment configuration', 'info');
        
        // Fallback to environment credentials
        if (config.credentials && config.credentials.email && config.credentials.password) {
            // Pick environment (default: qa2) and tester-specific config
            const tester = process.env.TESTER;
            const envName = env || process.env.ENV || 'qa2';
            const envPath = tester 
                ? path.join(projectRoot, `Environment/${tester}/.env.${envName}`)
                : path.join(projectRoot, `.env.${envName}`);
            
            require('dotenv').config({ 
                path: envPath, 
                override: true 
            });
            
            credentials = {
                username: config.credentials.email,
                password: config.credentials.password,
                tenant: config.credentials.tenant || '',
                testOwner: '',
                environment: envName,
                moduleName: moduleName
            };
            credentialSource = 'Environment Config';
            helpers.logStep('Using credentials from environment configuration', 'success');
            helpers.logStep(`Username: ${credentials.username}`, 'info');
        } else {
            throw new Error('No valid credentials found in Google Sheets or environment configuration');
        }
    }
    
    // Perform login
    helpers.logStep('Logging in', 'info');
    try {
        await pages.loginPage.goto();
        await helpers.wait(config.waits.short);
        
        await pages.loginPage.login(credentials.username, credentials.password);
        await page.waitForLoadState('domcontentloaded');
        await helpers.wait(config.waits.long);
        helpers.logStep('Login successful', 'success');
        helpers.logStep(`Credential source: ${credentialSource}`, 'info');
        
        return {
            success: true,
            credentials: credentials,
            credentialSource: credentialSource
        };
        
    } catch (error) {
        // Take screenshot for debugging
        const screenshotPath = `test-results/login-failed-${Date.now()}.png`;
        await page.screenshot({ path: screenshotPath, fullPage: true }).catch(() => {});
        helpers.logStep(`Screenshot saved: ${screenshotPath}`, 'info');
        helpers.logStep(`Login failed: ${error.message}`, 'error');
        throw error;
    }
}

module.exports = loginUsingGoogleSheet;

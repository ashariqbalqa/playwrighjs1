const { test, expect } = require('@playwright/test');
const LoginPage = require('../pages/LoginPage');
const GoogleSheetsHelper = require('../utilities/googleSheetsHelper');

test.describe('Example: Using Google Sheets for Credentials', () => {
    let page;
    let loginPage;
    let sheetsHelper;

    test.beforeAll(async () => {
        sheetsHelper = new GoogleSheetsHelper();
    });

    test.beforeEach(async ({ browser }) => {
        page = await browser.newPage();
        loginPage = new LoginPage(page);
    });

    test.afterEach(async () => {
        await page.close();
    });

    test('Login using credentials from Google Sheets', async () => {
        // Get credentials from Google Sheets
        const credentials = await sheetsHelper.getCredentials('CatalogPart');
        
        console.log('Using credentials from Google Sheets:');
        console.log(`  Username: ${credentials.username}`);
        console.log(`  Tenant: ${credentials.tenant}`);
        console.log(`  Environment: ${credentials.environment}`);
        
        // Use the credentials to login
        await loginPage.navigateToLoginPage();
        await loginPage.login(credentials.username, credentials.password);
        
        // Verify login was successful
        // Add your verification logic here
        expect(page.url()).toContain('dashboard'); // Example assertion
    });
});

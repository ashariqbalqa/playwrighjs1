const path = require('path');
const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/common/LoginPage');

// Load .env from project root (path relative to this file) so workers always find it; override so system USERNAME (e.g. HP) is not used
const envFile = path.join(__dirname, '..', `.env.${process.env.ENV || 'prod'}`);
require('dotenv').config({ path: envFile, override: true });

test.setTimeout(60000);

test.describe('Login Tests', () => {
  test('Login - Valid Credentials', async ({ page }) => {
    const loginPage = new LoginPage(page);

    // Use only EMAIL from .env (never USERNAME - on Windows USERNAME is the system user e.g. HP)
    const loginEmail = process.env.EMAIL;
    const loginPassword = process.env.PASSWORD;
    if (!loginEmail || !loginPassword) {
      throw new Error(`Missing credentials. Set EMAIL and PASSWORD in ${envFile} (project root).`);
    }

    // Navigate to login page
    await loginPage.goto();
    console.log(`Testing login with: ${loginEmail}`);

    // Perform login with credentials from .env
    await loginPage.login(loginEmail, loginPassword);

    // Wait for dashboard (proceed as soon as URL is ready, no fixed delay)
    await expect(page).toHaveURL(/.*#\/dashboard/, { timeout: 15000 });
    console.log('✓ Successfully logged in and redirected to dashboard');
    
    // Verify dashboard elements are visible
    const isDashboardVisible = await page.locator('app-dashboard').isVisible().catch(() => false);
    expect(isDashboardVisible).toBeTruthy();
    console.log('✓ Dashboard page loaded successfully');
  });

  test('Login - Invalid Credentials', async ({ page }) => {
    const loginPage = new LoginPage(page);
    
    // Navigate to login page
    await loginPage.goto();
    
    // Attempt login with invalid credentials
    await loginPage.login('invalid@email.com', 'wrongpassword');
    
    // Wait for error message
    await page.waitForTimeout(2000);
    
    // Verify we're still on login page (login failed)
    const currentUrl = page.url();
    expect(currentUrl).toContain('login');
    console.log('✓ Login correctly failed with invalid credentials');
  });
});

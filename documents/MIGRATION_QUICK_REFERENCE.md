# Katalon to Playwright - Quick Reference Guide

Quick reference for manually refining auto-generated test code during migration.

---

## 🔄 Common Conversions

### Variable Declarations

```javascript
// ❌ Generated (Groovy syntax)
const TestSuit= ModuleName ?: 'Unknown'
const UserName
const Password

// ✅ Corrected (JavaScript)
const testSuite = moduleName || 'Unknown';
let userName;
let password;
```

### String Interpolation

```javascript
// ❌ Generated (Groovy syntax)
// Using GoogleSheet Credentials Username: ${UserName}

// ✅ Corrected (JavaScript)
console.log(`Using GoogleSheet Credentials Username: ${userName}`);
```

### Conditional Assignment (Elvis Operator)

```javascript
// ❌ Generated (Groovy)
const value = someVar ?: 'default'

// ✅ Corrected (JavaScript)
const value = someVar || 'default';
// or
const value = someVar ?? 'default'; // null/undefined only
```

---

## 🌐 Page Navigation

```javascript
// ❌ Generated
await page.goto(GlobalVariable.applicationURL)

// ✅ Corrected
await page.goto(process.env.APPLICATION_URL);
// or
await page.goto('/'); // Uses baseURL from playwright.config.js
```

---

## ⏱️ Waits & Delays

### Replace Hard Delays

```javascript
// ❌ Generated (anti-pattern)
await page.waitForTimeout(10 * 1000)

// ✅ Use explicit waits
await page.waitForLoadState('networkidle');
await expect(page.locator('#dashboard')).toBeVisible();
await page.waitForURL('**/dashboard');
```

### Wait for Element

```javascript
// ❌ Katalon way
WebUI.waitForElementPresent(object, 10)

// ✅ Playwright way
await page.locator('#element').waitFor({ state: 'visible' });
// or
await expect(page.locator('#element')).toBeVisible();
```

### Wait for URL

```javascript
// ❌ Generated
misc.waitForUrl("/dashboard")

// ✅ Corrected
await page.waitForURL('**/dashboard');
// or
await expect(page).toHaveURL(/.*dashboard/);
```

---

## 🎯 Locators & Selectors

### Fix Page Object References

```javascript
// ❌ Generated (incorrect reference)
await pageDashboardPage.dashboardLabel.click()

// ✅ Corrected (proper page object)
const dashboardPage = new DashboardPage(page);
await dashboardPage.dashboardLabel.click();
```

### Improve Locator Quality

```javascript
// ❌ Brittle locators
page.locator('#element')
page.locator('//div[@class="something"]')

// ✅ Semantic locators (preferred)
page.getByRole('button', { name: 'Sign in' })
page.getByLabel('Username')
page.getByPlaceholder('Enter username')
page.getByText('Dashboard')
page.getByTestId('dashboard-label') // Best - if data-testid exists
```

---

## ✅ Assertions

### Text Assertions

```javascript
// ❌ Generated
const labelText = await page.locator('#label').textContent()
expect(labelText).toBe('Dashboard')

// ✅ Better (auto-waiting)
await expect(page.locator('#label')).toHaveText('Dashboard');
```

### Visibility Assertions

```javascript
// ❌ Manual visibility check
const isVisible = await element.isVisible();
expect(isVisible).toBe(true);

// ✅ Direct assertion
await expect(element).toBeVisible();
await expect(element).toBeHidden();
```

### Value Assertions

```javascript
// ❌ Get then assert
const value = await input.inputValue();
expect(value).toBe('expected');

// ✅ Direct assertion
await expect(input).toHaveValue('expected');
```

---

## 📝 Form Interactions

### Text Input

```javascript
// ❌ Generated
await loginPage.inputloginEmail.fill(UserName)

// ✅ Corrected
await loginPage.emailInput.fill(userName);
```

### Click Actions

```javascript
// ❌ Generated
await loginPage.buttonSignIn.click()

// ✅ Corrected (semantic locator)
await page.getByRole('button', { name: 'Sign in' }).click();
// or with page object
await loginPage.signInButton.click();
```

### Dropdowns

```javascript
// ❌ Katalon way
WebUI.selectOptionByValue(dropdown, 'value')

// ✅ Playwright way
await page.locator('#dropdown').selectOption('value');
// or by label
await page.locator('#dropdown').selectOption({ label: 'Label Text' });
```

### Checkboxes

```javascript
// ❌ Katalon
WebUI.check(checkbox)
WebUI.uncheck(checkbox)

// ✅ Playwright
await page.locator('#checkbox').check();
await page.locator('#checkbox').uncheck();
// or conditional
await page.locator('#checkbox').setChecked(true);
```

---

## 🔑 Credentials & Configuration

### Google Sheets Integration

```javascript
// ❌ Generated (incorrect call)
const credentials = GoogleSheetUtility.getCredentials(TestSuit)

// ✅ Corrected (using existing implementation)
import { getCredentials } from '../../google-sheets/GoogleSheetsAPI.js';

const credentials = await getCredentials(testSuite);
if (credentials?.username && credentials?.password) {
    userName = credentials.username.trim();
    password = credentials.password.trim();
}
```

### Environment Variables

```javascript
// ❌ Generated
UserName = GlobalVariable.username
Password = GlobalVariable.password

// ✅ Corrected
userName = process.env.USERNAME;
password = process.env.PASSWORD;
```

---

## 🛠️ Utility Functions

### Common Utility Patterns

```javascript
// Need to create these in utilities/ folder:

// utilities/commonUtils.js
export function generateRandomString(length) {
    return Math.random().toString(36).substring(2, length + 2);
}

// utilities/dataFactory.js  
export function writeGlobalProperty(key, value) {
    // Store in test context or global state
}

export function readGlobalProperty(key) {
    // Retrieve from test context or global state
}

// utilities/helpers.js
export function screenResolution() {
    // Return screen resolution info
    return `${screen.width}x${screen.height}`;
}

export async function waitForUrl(page, urlPattern) {
    await page.waitForURL(urlPattern);
}
```

### Using Utilities

```javascript
// ❌ Generated (undefined functions)
DataFactory.writeGlogalProperty('ScreenResolution', misc.ScreenResolution())

// ✅ Create and import utilities
import { writeGlobalProperty } from '../../utilities/dataFactory.js';
import { screenResolution } from '../../utilities/helpers.js';

writeGlobalProperty('ScreenResolution', screenResolution());
```

---

## 📦 Page Objects

### Page Object Structure

```javascript
// pages/LoginPage.js
import BasePage from './BasePage.js';

class LoginPage extends BasePage {
    constructor(page) {
        super(page);
        
        // ✅ Use semantic locators where possible
        this.emailInput = page.getByPlaceholder('Username');
        this.passwordInput = page.getByPlaceholder('Password');
        this.signInButton = page.getByRole('button', { name: 'Sign in' });
        
        // or with data-testid (best practice)
        this.dashboardLabel = page.getByTestId('dashboard-label');
    }
    
    // Add reusable methods
    async login(username, password) {
        await this.emailInput.fill(username);
        await this.passwordInput.fill(password);
        await this.signInButton.click();
        await this.page.waitForURL('**/dashboard');
    }
    
    async verifyLoginSuccess() {
        await expect(this.dashboardLabel).toHaveText('Dashboard');
    }
}

export default LoginPage;
```

### Using Page Objects

```javascript
// ❌ Generated (incorrect)
await loginPage.inputloginEmail.fill(UserName)
await loginPage.inputloginPassword.fill(Password)
await loginPage.buttonSignIn.click()

// ✅ Corrected (using methods)
const loginPage = new LoginPage(page);
await loginPage.login(userName, password);
await loginPage.verifyLoginSuccess();
```

---

## 🧪 Test Structure

### Complete Test Template

```javascript
import { test, expect } from '@playwright/test';
import LoginPage from '../pages/LoginPage.js';
import { getCredentials } from '../google-sheets/GoogleSheetsAPI.js';

test.describe('Login Tests', () => {
    test.beforeEach(async ({ page }) => {
        // Setup before each test
        await page.goto('/');
    });
    
    test('Login with valid credentials', async ({ page }) => {
        // Arrange
        const loginPage = new LoginPage(page);
        const credentials = await getCredentials('Login');
        
        // Act
        await loginPage.login(credentials.username, credentials.password);
        
        // Assert
        await expect(page).toHaveURL(/.*dashboard/);
        await expect(loginPage.dashboardLabel).toHaveText('Dashboard');
    });
    
    test.afterEach(async ({ page }, testInfo) => {
        // Cleanup or screenshot on failure
        if (testInfo.status !== 'passed') {
            await page.screenshot({ 
                path: `screenshots/${testInfo.title}.png`,
                fullPage: true 
            });
        }
    });
});
```

---

## 🎨 Browser Preferences

```javascript
// ❌ Generated (Katalon specific)
BrowserPreference.setChromeOptions(TestSuit)
WebUI.openBrowser('')
WebUI.maximizeWindow()

// ✅ Playwright config (playwright.config.js)
use: {
    viewport: { width: 1920, height: 1080 },
    launchOptions: {
        args: ['--start-maximized']
    }
}

// Or in test
test.use({ 
    viewport: { width: 1920, height: 1080 } 
});
```

---

## 📸 Screenshots & Debugging

```javascript
// Take screenshot
await page.screenshot({ path: 'screenshot.png', fullPage: true });

// Debug with inspector
await page.pause(); // Opens Playwright Inspector

// Console logging
console.log('Debug info:', await element.textContent());

// Trace viewer (already in playwright.config.js)
// Run with: npx playwright test --trace on
```

---

## 🔧 Common Fixes Checklist

### Per Test File:

- [ ] Fix Groovy syntax (`def` → `const`/`let`, `?:` → `||`)
- [ ] Fix string interpolation (`$var` → `` `${var}` ``)
- [ ] Import required page objects
- [ ] Initialize page objects correctly
- [ ] Replace `GlobalVariable` with `process.env`
- [ ] Replace hard delays with explicit waits
- [ ] Fix page object property names (camelCase)
- [ ] Use semantic locators where possible
- [ ] Add proper assertions with auto-waiting
- [ ] Implement utility functions or import them
- [ ] Handle credentials properly (Google Sheets or env)
- [ ] Add test description and tags
- [ ] Remove commented Katalon code

---

## 📚 Resources

- [Playwright Locators](https://playwright.dev/docs/locators)
- [Playwright Assertions](https://playwright.dev/docs/test-assertions)
- [Best Practices](https://playwright.dev/docs/best-practices)
- [Page Object Model](https://playwright.dev/docs/pom)

---

## 🚀 Quick Commands

```bash
# Run single test
npx playwright test tests/login/login_happyPath.spec.js

# Run with UI mode
npx playwright test --ui

# Run headed (see browser)
npx playwright test --headed

# Debug mode
npx playwright test --debug

# Generate code
npx playwright codegen https://your-app.com
```

---

_Quick Reference v1.0 - February 10, 2026_

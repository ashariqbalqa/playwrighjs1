# SuperTest Fixture

The `superTest` fixture provides a centralized way to manage all common imports, page objects, and utilities in your Playwright tests.

## Features

- **Pre-initialized Page Objects**: All page objects are automatically initialized and ready to use
- **Common Utilities**: Faker, GmailHelper, and JSONHelper are readily available
- **Helper Functions**: Common operations like login, generate reference numbers, etc.
- **Clean Test Code**: Reduces boilerplate code in each test file

## Usage

### Basic Usage

```javascript
const { test, expect } = require('../../../fixtures/superTest');

test.describe('My Test Suite', () => {
    test('My test case', async ({ superTest }) => {
        // Destructure what you need
        const { page, pages, utilities, helpers } = superTest;
        
        // Login
        await helpers.login();
        
        // Use page objects
        await pages.customerPage.navigateToCustomers();
        
        // Use utilities
        const email = utilities.faker.internet.email();
        
        // Rest of your test...
    });
});
```

## Available Objects

### Pages
- `pages.loginPage` - LoginPage instance
- `pages.customerPage` - CustomerPage instance
- `pages.vehiclePage` - VehiclePage instance
- `pages.roPage` - ROPage instance
- `pages.marketingTemplatePage` - MarketingTemplatePage instance
- `pages.marketingFollowupCampaignPage` - MarketingFollowupCampaignPage instance
- `pages.modalCustomer` - ModalCustomer instance

### Utilities
- `utilities.faker` - Faker instance for generating test data
- `utilities.gmailHelper` - GmailHelper instance for email operations
- `utilities.jsonHelper(filePath)` - Function to create JSONHelper instance

### Helpers
- `helpers.login(email, password)` - Login to the application
- `helpers.generateReferenceNo()` - Generate a reference number based on timestamp
- `helpers.getTimestamp()` - Get current timestamp

### Core Objects
- `page` - Playwright Page object
- `context` - Playwright BrowserContext object
- `expect` - Playwright expect assertion library

## Example

```javascript
const { test, expect } = require('../../../fixtures/superTest');

test.describe('Customer Management', () => {
    test('Create new customer', async ({ superTest }) => {
        const { page, pages, utilities, helpers } = superTest;
        const { faker } = utilities;
        const { customerPage } = pages;
        
        // Login
        await helpers.login();
        
        // Generate customer data
        const customerData = {
            name: faker.person.fullName(),
            email: faker.internet.email(),
            phone: faker.phone.number()
        };
        
        // Create customer
        await customerPage.navigateToCustomers();
        await customerPage.createCustomer(customerData);
        
        // Verify
        await expect(page.locator('.success-message')).toBeVisible();
    });
});
```

## Benefits

1. **Reduced Boilerplate**: No need to import and initialize page objects in every test
2. **Consistency**: All tests use the same initialized objects
3. **Maintainability**: Changes to page objects are automatically reflected in all tests
4. **Cleaner Code**: Focus on test logic rather than setup code
5. **Type Safety**: All objects are properly typed and documented
